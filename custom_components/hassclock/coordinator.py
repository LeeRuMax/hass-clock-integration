"""Dual-mode coordinator for HassClock (Phone Companion + Standalone HA Alarm)."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, time, timedelta
import logging
from typing import Any
import uuid

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, HomeAssistant, callback
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import (
    CONF_ALARM_TIME,
    CONF_ASSIST_SATELLITE,
    CONF_DAYS,
    CONF_ESCALATION_MINUTES,
    CONF_FROST_OFFSET_MINUTES,
    CONF_FROST_THRESHOLD,
    CONF_LIGHTS,
    CONF_MAIN_SCRIPT,
    CONF_MAX_SNOOZES,
    CONF_MEDIA_PLAYER,
    CONF_MEDIA_TYPE,
    CONF_MEDIA_URI,
    CONF_MODE,
    CONF_NAME,
    CONF_PERSON_ENTITY,
    CONF_PRE_ALARM_MINUTES,
    CONF_PRE_SCRIPT,
    CONF_SKIP_CONDITION_ENTITY,
    CONF_SKIP_CONDITION_STATE,
    CONF_SNOOZE_MINUTES,
    CONF_TARGET_VOLUME,
    CONF_TTS_DELAY_SECONDS,
    CONF_TTS_ENTITY,
    CONF_TTS_MESSAGE,
    CONF_VOLUME_RAMP_SECONDS,
    CONF_WEATHER_TEMP_ENTITY,
    CONF_WEBHOOK_ID,
    CONF_WORKDAY_ENTITY,
    DOMAIN,
    EVENT_HASSCLOCK_ACTION,
    EVENT_HASSCLOCK_ALARM,
    MODE_COMPANION,
    MODE_STANDALONE,
    PHASE_ESCALATION,
    PHASE_MAIN_ALARM,
    PHASE_NONE,
    PHASE_PRE_ALARM,
    STATUS_DISMISSED,
    STATUS_IDLE,
    STATUS_PRE_ALARM,
    STATUS_RINGING,
    STATUS_SKIPPED,
    STATUS_SNOOZED,
    STORAGE_VERSION,
    SUNRISE_RGB_STOPS,
)

_LOGGER = logging.getLogger(__name__)


def interpolate_sunrise_rgb(fraction: float) -> tuple[int, int, int]:
    """Interpolate smoothly across the 5-stop sunrise RGB curve (0.0 .. 1.0)."""
    f = max(0.0, min(1.0, float(fraction)))
    stops = SUNRISE_RGB_STOPS
    scaled = f * (len(stops) - 1)
    idx = min(int(scaled), len(stops) - 2)
    local = scaled - idx
    r1, g1, b1 = stops[idx]
    r2, g2, b2 = stops[idx + 1]
    return (
        round(r1 + (r2 - r1) * local),
        round(g1 + (g2 - g1) * local),
        round(b1 + (b2 - b1) * local),
    )


def evaluate_weather_offset(
    temp_c: float | None,
    frost_threshold: float,
    frost_offset_minutes: int,
) -> int:
    """Return early-wake offset in minutes when outdoor temperature is at or below frost threshold."""
    if temp_c is None or frost_offset_minutes <= 0:
        return 0
    return int(frost_offset_minutes) if temp_c <= frost_threshold else 0


def compute_next_trigger(
    hour: int,
    minute: int,
    repeat_days: list[int] | set[int],
    now: datetime,
    skip_until: datetime | None = None,
    early_offset_minutes: int = 0,
) -> datetime:
    """Compute the next local trigger datetime for an alarm schedule (days: 1=Mon..7=Sun)."""
    effective_now = skip_until if (skip_until is not None and skip_until > now) else now
    candidate = effective_now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if early_offset_minutes > 0:
        candidate = candidate - timedelta(minutes=early_offset_minutes)
    if candidate <= effective_now:
        candidate = candidate + timedelta(days=1)
    days = {int(d) for d in repeat_days if 1 <= int(d) <= 7}
    if not days:
        return candidate
    for _ in range(8):
        if candidate.isoweekday() in days:
            return candidate
        candidate = candidate + timedelta(days=1)
    return candidate


@dataclass
class PhoneAlarmRecord:
    """Mirror of an alarm synced from the HassClock Android app."""

    alarm_id: str
    hour: int
    minute: int
    days: list[int] = field(default_factory=list)
    enabled: bool = True
    label: str = ""
    skip_next: bool = False
    speaker: str = ""
    speaker_entity_id: str = ""
    wake_up_light: bool = False
    wake_up_duration: int = 15
    volume: int = 65
    sound_title: str = ""

    @property
    def formatted_time(self) -> str:
        return f"{self.hour:02d}:{self.minute:02d}"

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.alarm_id,
            "hour": self.hour,
            "minute": self.minute,
            "time": self.formatted_time,
            "days": list(self.days),
            "enabled": self.enabled,
            "label": self.label,
            "skip_next": self.skip_next,
            "speaker": self.speaker,
            "speaker_entity_id": self.speaker_entity_id,
            "wake_up_light": self.wake_up_light,
            "wake_up_duration": self.wake_up_duration,
            "volume": self.volume,
            "sound_title": self.sound_title,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> PhoneAlarmRecord:
        return cls(
            alarm_id=str(data.get("id") or data.get("alarm_id") or ""),
            hour=max(0, min(23, int(data.get("hour", 7)))),
            minute=max(0, min(59, int(data.get("minute", 0)))),
            days=[int(d) for d in (data.get("days") or []) if 1 <= int(d) <= 7],
            enabled=bool(data.get("enabled", True)),
            label=str(data.get("label") or ""),
            skip_next=bool(data.get("skip_next", False)),
            speaker=str(data.get("speaker") or ""),
            speaker_entity_id=str(data.get("speaker_entity_id") or ""),
            wake_up_light=bool(data.get("wake_up_light", False)),
            wake_up_duration=int(data.get("wake_up_duration", 15)),
            volume=int(data.get("volume", 65)),
            sound_title=str(data.get("sound_title") or ""),
        )


class HassClockCoordinator:
    """Manages state, bidirectional webhook sync, and standalone 3-phase alarm execution."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.mode: str = entry.data.get(CONF_MODE, MODE_COMPANION)
        self.name: str = entry.data.get(CONF_NAME, entry.title)
        self.webhook_id: str = entry.data.get(CONF_WEBHOOK_ID, "")
        self.person_entity: str = entry.options.get(
            CONF_PERSON_ENTITY, entry.data.get(CONF_PERSON_ENTITY, "")
        )

        # Shared observable state
        self.status: str = STATUS_IDLE
        self.active_phase: str = PHASE_NONE
        self.bedtime_active: bool = False
        self.snooze_count: int = 0
        self.active_alarm_id: str = ""
        self.device_name: str = ""
        self.app_version: str = ""
        self.last_sync: datetime | None = None
        self.next_alarm_dt: datetime | None = None
        self.next_alarm_meta: dict[str, Any] = {}
        self.dynamic_offset_minutes: int = 0

        # Companion mode state
        self.phone_alarms: dict[str, PhoneAlarmRecord] = {}
        self.pending_commands: list[dict[str, Any]] = []

        # Standalone mode state
        raw_time = str(self._cfg(CONF_ALARM_TIME, "07:00"))
        parts = raw_time.split(":")
        self.standalone_hour: int = max(0, min(23, int(parts[0]))) if len(parts) >= 2 else 7
        self.standalone_minute: int = max(0, min(59, int(parts[1]))) if len(parts) >= 2 else 0
        self.standalone_enabled: bool = True
        self.standalone_skip_until: datetime | None = None
        self._snooze_until: datetime | None = None
        self._pre_alarm_started_for: str = ""
        self._main_alarm_started_for: str = ""
        self._running_tasks: set[asyncio.Task[Any]] = set()
        self._tick_unsub: CALLBACK_TYPE | None = None

        self._listeners: list[Callable[[], None]] = []
        self._alarm_list_listeners: list[Callable[[], None]] = []
        self._store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}"
        )

    def _cfg(self, key: str, default: Any = None) -> Any:
        if key in self.entry.options:
            return self.entry.options[key]
        return self.entry.data.get(key, default)

    @property
    def is_ringing(self) -> bool:
        return self.status == STATUS_RINGING

    @property
    def is_companion(self) -> bool:
        return self.mode == MODE_COMPANION

    def add_listener(self, cb: Callable[[], None]) -> CALLBACK_TYPE:
        self._listeners.append(cb)

        def _remove() -> None:
            if cb in self._listeners:
                self._listeners.remove(cb)

        return _remove

    def add_alarm_list_listener(self, cb: Callable[[], None]) -> CALLBACK_TYPE:
        self._alarm_list_listeners.append(cb)

        def _remove() -> None:
            if cb in self._alarm_list_listeners:
                self._alarm_list_listeners.remove(cb)

        return _remove

    @callback
    def _notify(self, alarms_changed: bool = False) -> None:
        for cb in list(self._listeners):
            cb()
        if alarms_changed:
            for cb in list(self._alarm_list_listeners):
                cb()

    async def async_load(self) -> None:
        """Load persisted state from HA storage and start scheduler if standalone."""
        stored = await self._store.async_load()
        if isinstance(stored, dict):
            self.status = stored.get("status", STATUS_IDLE)
            if self.status == STATUS_RINGING:
                # Never resume stale ringing state across an HA restart
                self.status = STATUS_IDLE
            self.bedtime_active = bool(stored.get("bedtime_active", False))
            self.device_name = str(stored.get("device_name") or "")
            self.app_version = str(stored.get("app_version") or "")
            self.person_entity = str(stored.get("person_entity") or self.person_entity)
            self.pending_commands = list(stored.get("pending_commands") or [])
            self.next_alarm_meta = dict(stored.get("next_alarm_meta") or {})
            if stored.get("next_alarm_iso"):
                self.next_alarm_dt = dt_util.parse_datetime(stored["next_alarm_iso"])
            if stored.get("last_sync_iso"):
                self.last_sync = dt_util.parse_datetime(stored["last_sync_iso"])
            for raw in stored.get("phone_alarms") or []:
                rec = PhoneAlarmRecord.from_dict(raw)
                if rec.alarm_id:
                    self.phone_alarms[rec.alarm_id] = rec
            if "standalone_enabled" in stored:
                self.standalone_enabled = bool(stored["standalone_enabled"])
            if "standalone_hour" in stored:
                self.standalone_hour = int(stored["standalone_hour"])
            if "standalone_minute" in stored:
                self.standalone_minute = int(stored["standalone_minute"])
            if stored.get("standalone_skip_until"):
                self.standalone_skip_until = dt_util.parse_datetime(
                    stored["standalone_skip_until"]
                )

        if self.mode == MODE_STANDALONE:
            self._recompute_standalone_next()
            self._tick_unsub = async_track_time_interval(
                self.hass, self._async_standalone_tick, timedelta(seconds=15)
            )
        self._notify(alarms_changed=bool(self.phone_alarms))

    async def async_unload(self) -> None:
        if self._tick_unsub is not None:
            self._tick_unsub()
            self._tick_unsub = None
        for task in list(self._running_tasks):
            task.cancel()
        self._running_tasks.clear()

    async def _async_save(self) -> None:
        await self._store.async_save(
            {
                "status": self.status,
                "bedtime_active": self.bedtime_active,
                "device_name": self.device_name,
                "app_version": self.app_version,
                "person_entity": self.person_entity,
                "pending_commands": self.pending_commands,
                "next_alarm_iso": self.next_alarm_dt.isoformat() if self.next_alarm_dt else None,
                "next_alarm_meta": self.next_alarm_meta,
                "last_sync_iso": self.last_sync.isoformat() if self.last_sync else None,
                "phone_alarms": [a.to_dict() for a in self.phone_alarms.values()],
                "standalone_enabled": self.standalone_enabled,
                "standalone_hour": self.standalone_hour,
                "standalone_minute": self.standalone_minute,
                "standalone_skip_until": (
                    self.standalone_skip_until.isoformat()
                    if self.standalone_skip_until
                    else None
                ),
            }
        )

    # ------------------------------------------------------------------
    # Companion Mode (Phone <-> Home Assistant bidirectional webhook)
    # ------------------------------------------------------------------

    async def async_handle_webhook(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Process an incoming JSON payload from HassClock Android and return pending HA commands."""
        event = str(payload.get("event") or "sync").lower()
        self.last_sync = dt_util.now()
        if payload.get("device_name"):
            self.device_name = str(payload["device_name"])
        if payload.get("app_version"):
            self.app_version = str(payload["app_version"])
        if payload.get("person"):
            self.person_entity = str(payload["person"])
        if "bedtime_active" in payload:
            self.bedtime_active = bool(payload["bedtime_active"])
        self.active_alarm_id = str(payload.get("active_alarm_id") or "")

        # Update status & active phase from phone lifecycle event
        if event == "pre_alarm":
            self.status = STATUS_PRE_ALARM
            self.active_phase = PHASE_PRE_ALARM
        elif event == "ringing":
            self.status = STATUS_RINGING
            self.active_phase = PHASE_MAIN_ALARM
        elif event == "snoozed":
            self.status = STATUS_SNOOZED
            self.active_phase = PHASE_NONE
            self.snooze_count += 1
        elif event == "dismissed":
            self.status = STATUS_DISMISSED
            self.active_phase = PHASE_NONE
            self.snooze_count = 0
        elif event == "bedtime_on":
            self.bedtime_active = True
        elif event == "bedtime_off":
            self.bedtime_active = False
        elif event == "sync" and self.status == STATUS_DISMISSED:
            self.status = STATUS_IDLE

        # Parse next alarm
        next_obj = payload.get("next_alarm") if isinstance(payload.get("next_alarm"), dict) else payload
        if next_obj.get("has_alarm") and next_obj.get("iso"):
            self.next_alarm_dt = dt_util.parse_datetime(str(next_obj["iso"]))
            self.next_alarm_meta = {
                "alarm_id": next_obj.get("alarm_id", ""),
                "time": next_obj.get("time", ""),
                "label": next_obj.get("label", ""),
                "speaker": next_obj.get("speaker", ""),
                "wake_up_light": bool(next_obj.get("wake_up_light", False)),
            }
        elif "has_alarm" in next_obj and not next_obj.get("has_alarm"):
            self.next_alarm_dt = None
            self.next_alarm_meta = {}

        # Sync full alarm list (only when no pending un-acknowledged mutations would be clobbered)
        alarms_changed = False
        raw_alarms = payload.get("alarms")
        if isinstance(raw_alarms, list) and not self.pending_commands:
            new_map: dict[str, PhoneAlarmRecord] = {}
            for item in raw_alarms:
                if not isinstance(item, dict):
                    continue
                rec = PhoneAlarmRecord.from_dict(item)
                if rec.alarm_id:
                    new_map[rec.alarm_id] = rec
            if set(new_map.keys()) != set(self.phone_alarms.keys()):
                alarms_changed = True
            self.phone_alarms = new_map

        # Drain queued commands to return to the phone
        commands_to_send = list(self.pending_commands)
        self.pending_commands.clear()

        await self._async_save()
        self._notify(alarms_changed=alarms_changed)

        # Fire official HA bus event for all automations & Node-RED (works for non-admin phones!)
        if event in ("pre_alarm", "ringing", "snoozed", "dismissed", "bedtime_on", "bedtime_off"):
            self.hass.bus.async_fire(
                EVENT_HASSCLOCK_ALARM,
                {
                    "entry_id": self.entry.entry_id,
                    "name": self.name,
                    "mode": self.mode,
                    "event": event,
                    "person": self.person_entity,
                    "device_name": self.device_name,
                    "alarm_id": self.active_alarm_id,
                    "next_alarm": self.next_alarm_dt.isoformat() if self.next_alarm_dt else None,
                    "bedtime_active": self.bedtime_active,
                },
            )

        return {"ok": True, "commands": commands_to_send}

    async def async_queue_command(self, cmd: dict[str, Any]) -> None:
        """Queue a bidirectional command for the companion phone and apply optimistic HA update."""
        cmd_with_id = {"id": uuid.uuid4().hex[:8], **cmd}
        ctype = str(cmd.get("type", "")).lower()
        aid = str(cmd.get("alarm_id") or "")
        alarms_changed = False

        if ctype == "set_enabled" and aid in self.phone_alarms:
            self.phone_alarms[aid].enabled = bool(cmd.get("enabled", True))
        elif ctype == "set_time" and aid in self.phone_alarms:
            self.phone_alarms[aid].hour = max(0, min(23, int(cmd.get("hour", 7))))
            self.phone_alarms[aid].minute = max(0, min(59, int(cmd.get("minute", 0))))
            self.phone_alarms[aid].skip_next = False
        elif ctype == "set_label" and aid in self.phone_alarms:
            self.phone_alarms[aid].label = str(cmd.get("label") or "")
        elif ctype == "skip_next" and aid in self.phone_alarms:
            self.phone_alarms[aid].skip_next = bool(cmd.get("skip", True))
        elif ctype == "create_alarm":
            new_id = aid or uuid.uuid4().hex
            cmd_with_id["alarm_id"] = new_id
            self.phone_alarms[new_id] = PhoneAlarmRecord(
                alarm_id=new_id,
                hour=max(0, min(23, int(cmd.get("hour", 7)))),
                minute=max(0, min(59, int(cmd.get("minute", 0)))),
                days=[int(d) for d in (cmd.get("days") or [1, 2, 3, 4, 5])],
                enabled=bool(cmd.get("enabled", True)),
                label=str(cmd.get("label") or ""),
            )
            alarms_changed = True
        elif ctype == "delete_alarm" and aid in self.phone_alarms:
            del self.phone_alarms[aid]
            alarms_changed = True
        elif ctype in ("snooze", "dismiss"):
            # Also fire instant HA event for HassClock Android's live ringing WebSocket listener!
            self.hass.bus.async_fire(
                EVENT_HASSCLOCK_ACTION,
                {"action": ctype, "entry_id": self.entry.entry_id, "person": self.person_entity},
            )

        self.pending_commands.append(cmd_with_id)
        await self._async_save()
        self._notify(alarms_changed=alarms_changed)

    # ------------------------------------------------------------------
    # Standalone HA Alarm Mode (runs 100% natively in Home Assistant)
    # ------------------------------------------------------------------

    def _read_weather_offset(self) -> int:
        temp_ent = str(self._cfg(CONF_WEATHER_TEMP_ENTITY, "") or "").strip()
        if not temp_ent:
            return 0
        st = self.hass.states.get(temp_ent)
        if not st:
            return 0
        try:
            temp_val = float(st.state)
        except (TypeError, ValueError):
            return 0
        return evaluate_weather_offset(
            temp_val,
            float(self._cfg(CONF_FROST_THRESHOLD, 0.0)),
            int(self._cfg(CONF_FROST_OFFSET_MINUTES, 0)),
        )

    def _recompute_standalone_next(self) -> None:
        if not self.standalone_enabled:
            self.next_alarm_dt = None
            self.dynamic_offset_minutes = 0
            return
        now = dt_util.now()
        if self.standalone_skip_until and self.standalone_skip_until <= now:
            self.standalone_skip_until = None
        self.dynamic_offset_minutes = self._read_weather_offset()
        days = self._cfg(CONF_DAYS, [1, 2, 3, 4, 5, 6, 7])
        self.next_alarm_dt = compute_next_trigger(
            self.standalone_hour,
            self.standalone_minute,
            days,
            now,
            skip_until=self.standalone_skip_until,
            early_offset_minutes=self.dynamic_offset_minutes,
        )
        self.next_alarm_meta = {
            "time": f"{self.standalone_hour:02d}:{self.standalone_minute:02d}",
            "label": self.name,
            "speaker": self._cfg(CONF_MEDIA_PLAYER, ""),
            "wake_up_light": bool(self._cfg(CONF_LIGHTS, [])),
            "dynamic_offset_minutes": self.dynamic_offset_minutes,
        }

    def _standalone_conditions_pass(self) -> tuple[bool, str]:
        person = str(self._cfg(CONF_PERSON_ENTITY, "") or "").strip()
        if person:
            pst = self.hass.states.get(person)
            if pst and pst.state != "home":
                return False, f"person {person} is {pst.state}"
        workday = str(self._cfg(CONF_WORKDAY_ENTITY, "") or "").strip()
        if workday:
            wst = self.hass.states.get(workday)
            if wst and wst.state == "off":
                return False, "not a workday"
        skip_ent = str(self._cfg(CONF_SKIP_CONDITION_ENTITY, "") or "").strip()
        skip_val = str(self._cfg(CONF_SKIP_CONDITION_STATE, "") or "").strip()
        if skip_ent and skip_val:
            sst = self.hass.states.get(skip_ent)
            allowed = {v.strip().lower() for v in skip_val.split(",") if v.strip()}
            if sst and sst.state.lower() in allowed:
                return False, f"skip condition {skip_ent}={sst.state}"
        return True, ""

    async def async_set_standalone_enabled(self, enabled: bool) -> None:
        self.standalone_enabled = enabled
        if not enabled:
            self.standalone_skip_until = None
            await self.async_dismiss()
        self._recompute_standalone_next()
        await self._async_save()
        self._notify()

    async def async_set_standalone_time(self, value: time) -> None:
        self.standalone_hour = value.hour
        self.standalone_minute = value.minute
        self.standalone_skip_until = None
        self._recompute_standalone_next()
        await self._async_save()
        self._notify()

    async def async_skip_next(self, alarm_id: str | None = None) -> None:
        if self.is_companion:
            target_id = alarm_id or (self.next_alarm_meta.get("alarm_id") if self.next_alarm_meta else "")
            if target_id:
                cur = self.phone_alarms.get(target_id)
                want_skip = not cur.skip_next if cur else True
                await self.async_queue_command({"type": "skip_next", "alarm_id": target_id, "skip": want_skip})
            return
        now = dt_util.now()
        if self.standalone_skip_until and self.standalone_skip_until > now:
            self.standalone_skip_until = None
        elif self.next_alarm_dt:
            self.standalone_skip_until = self.next_alarm_dt + timedelta(minutes=1)
        self._recompute_standalone_next()
        await self._async_save()
        self._notify()

    async def _async_standalone_tick(self, now: datetime) -> None:
        if not self.standalone_enabled:
            return
        # Handle snooze re-trigger
        if self.status == STATUS_SNOOZED and self._snooze_until and now >= self._snooze_until:
            self._snooze_until = None
            await self._async_start_main_alarm(is_test=False)
            return

        if self.status in (STATUS_RINGING, STATUS_SNOOZED):
            return

        # 1. Check whether the currently scheduled trigger just fell due BEFORE advancing it
        scheduled = self.next_alarm_dt
        if scheduled is not None and scheduled <= now <= scheduled + timedelta(minutes=2):
            key = scheduled.strftime("%Y-%m-%dT%H:%M")
            if self._main_alarm_started_for != key:
                self._main_alarm_started_for = key
                ok, reason = self._standalone_conditions_pass()
                if ok:
                    self._recompute_standalone_next()
                    await self._async_start_main_alarm(is_test=False)
                    return
                _LOGGER.info("HassClock %s alarm skipped (%s)", self.name, reason)
                self.status = STATUS_SKIPPED
                self._recompute_standalone_next()
                self._notify()
                return

        # 2. Recompute next trigger (picks up weather frost offset changes or past triggers)
        self._recompute_standalone_next()
        nxt = self.next_alarm_dt
        if nxt is None:
            return

        # Reset transient dismissed/skipped status back to idle once the alarm window passes
        if self.status in (STATUS_DISMISSED, STATUS_SKIPPED) and (nxt - now) > timedelta(minutes=5):
            self.status = STATUS_IDLE
            self._notify()

        # 3. Check sunrise pre-alarm window
        key = nxt.strftime("%Y-%m-%dT%H:%M")
        pre_min = int(self._cfg(CONF_PRE_ALARM_MINUTES, 15) or 0)
        lights = list(self._cfg(CONF_LIGHTS, []) or [])
        if pre_min > 0 and lights and self._pre_alarm_started_for != key:
            pre_start = nxt - timedelta(minutes=pre_min)
            if pre_start <= now < nxt:
                ok, reason = self._standalone_conditions_pass()
                if ok:
                    self._pre_alarm_started_for = key
                    await self._async_start_pre_alarm(pre_min)
                else:
                    _LOGGER.info("HassClock %s pre-alarm skipped (%s)", self.name, reason)
                    self._pre_alarm_started_for = key
                    self.status = STATUS_SKIPPED
                    self._notify()

    async def _async_start_pre_alarm(self, duration_minutes: int) -> None:
        self.status = STATUS_PRE_ALARM
        self.active_phase = PHASE_PRE_ALARM
        self._notify()
        self.hass.bus.async_fire(
            EVENT_HASSCLOCK_ALARM,
            {"entry_id": self.entry.entry_id, "name": self.name, "mode": self.mode, "event": "pre_alarm"},
        )
        pre_script = str(self._cfg(CONF_PRE_SCRIPT, "") or "").strip()
        if pre_script:
            await self.hass.services.async_call("script", "turn_on", {"entity_id": pre_script})
        task = self.hass.async_create_task(self._async_sunrise_ramp(duration_minutes))
        self._track_task(task)

    async def _async_sunrise_ramp(self, duration_minutes: int) -> None:
        lights = list(self._cfg(CONF_LIGHTS, []) or [])
        if not lights or duration_minutes <= 0:
            return
        total_sec = max(10, duration_minutes * 60)
        steps = max(5, min(30, total_sec // 20))
        step_sec = total_sec / steps
        for i in range(steps + 1):
            if self.status not in (STATUS_PRE_ALARM, STATUS_RINGING):
                return
            frac = i / steps
            brightness = max(3, min(255, round(3 + frac * 252)))
            rgb = list(interpolate_sunrise_rgb(frac))
            for eid in lights:
                st = self.hass.states.get(eid)
                modes = set((st.attributes.get("supported_color_modes") or []) if st else [])
                svc_data: dict[str, Any] = {
                    "entity_id": eid,
                    "brightness": brightness,
                    "transition": max(1, round(step_sec)),
                }
                if modes & {"rgb", "rgbw", "rgbww", "hs", "xy"}:
                    svc_data["rgb_color"] = rgb
                elif "color_temp" in modes:
                    kelvin = round(2200 + frac * 1800)
                    svc_data["color_temp_kelvin"] = kelvin
                try:
                    await self.hass.services.async_call("light", "turn_on", svc_data)
                except Exception as err:  # noqa: BLE001
                    _LOGGER.debug("HassClock sunrise step failed on %s: %s", eid, err)
            if i < steps:
                await asyncio.sleep(step_sec)

    async def _async_start_main_alarm(self, is_test: bool = False) -> None:
        self.status = STATUS_RINGING
        self.active_phase = PHASE_MAIN_ALARM
        self._notify()
        self.hass.bus.async_fire(
            EVENT_HASSCLOCK_ALARM,
            {
                "entry_id": self.entry.entry_id,
                "name": self.name,
                "mode": self.mode,
                "event": "ringing",
                "person": self.person_entity,
                "test": is_test,
            },
        )
        main_script = str(self._cfg(CONF_MAIN_SCRIPT, "") or "").strip()
        if main_script and not is_test:
            await self.hass.services.async_call("script", "turn_on", {"entity_id": main_script})

        player = str(self._cfg(CONF_MEDIA_PLAYER, "") or "").strip()
        media_uri = str(self._cfg(CONF_MEDIA_URI, "") or "").strip()
        media_type = str(self._cfg(CONF_MEDIA_TYPE, "playlist") or "playlist").strip()
        target_vol = float(self._cfg(CONF_TARGET_VOLUME, 0.45) or 0.45)
        ramp_sec = int(self._cfg(CONF_VOLUME_RAMP_SECONDS, 20) or 0)

        if player and media_uri:
            start_vol = min(0.08, target_vol) if ramp_sec > 0 else target_vol
            await self.hass.services.async_call(
                "media_player", "volume_set", {"entity_id": player, "volume_level": start_vol}
            )
            pst = self.hass.states.get(player)
            is_ma = bool(pst and pst.attributes.get("mass_player_type"))
            if is_ma:
                await self.hass.services.async_call(
                    "music_assistant",
                    "play_media",
                    {
                        "entity_id": player,
                        "media_id": media_uri,
                        "media_type": media_type,
                        "enqueue": "replace",
                    },
                )
            else:
                await self.hass.services.async_call(
                    "media_player",
                    "play_media",
                    {
                        "entity_id": player,
                        "media_content_id": media_uri,
                        "media_content_type": media_type,
                    },
                )
            if ramp_sec > 0:
                self._track_task(
                    self.hass.async_create_task(
                        self._async_volume_ramp(player, start_vol, target_vol, ramp_sec)
                    )
                )

        # Optional delayed TTS or Assist Satellite voice announcement
        tts_ent = str(self._cfg(CONF_TTS_ENTITY, "") or "").strip()
        assist_sat = str(self._cfg(CONF_ASSIST_SATELLITE, "") or "").strip()
        tts_msg = str(self._cfg(CONF_TTS_MESSAGE, "") or "").strip()
        if tts_msg and not is_test and (assist_sat or (tts_ent and player)):
            delay_s = int(self._cfg(CONF_TTS_DELAY_SECONDS, 15) or 15)
            self._track_task(
                self.hass.async_create_task(
                    self._async_delayed_tts(tts_ent, player, tts_msg, delay_s, assist_sat)
                )
            )

        # Optional escalation phase (anti-oversleep)
        esc_min = int(self._cfg(CONF_ESCALATION_MINUTES, 0) or 0)
        if esc_min > 0 and not is_test:
            self._track_task(self.hass.async_create_task(self._async_escalation(esc_min)))

        if is_test:
            self._track_task(self.hass.async_create_task(self._async_auto_stop_test()))

    async def _async_volume_ramp(
        self, player: str, start_vol: float, target_vol: float, duration_s: int
    ) -> None:
        steps = max(4, min(20, duration_s // 2))
        for i in range(1, steps + 1):
            await asyncio.sleep(duration_s / steps)
            if self.status != STATUS_RINGING:
                return
            vol = round(start_vol + (target_vol - start_vol) * (i / steps), 3)
            await self.hass.services.async_call(
                "media_player", "volume_set", {"entity_id": player, "volume_level": vol}
            )

    async def _async_delayed_tts(
        self,
        tts_entity: str,
        player: str,
        template: str,
        delay_s: int,
        assist_satellite: str = "",
    ) -> None:
        await asyncio.sleep(max(1, delay_s))
        if self.status != STATUS_RINGING:
            return
        now_str = dt_util.now().strftime("%H:%M")
        rendered = template.replace("{name}", self.name).replace("{time}", now_str)
        if assist_satellite:
            await self.hass.services.async_call(
                "assist_satellite",
                "announce",
                {"entity_id": assist_satellite, "message": rendered},
            )
            return
        if tts_entity and player:
            await self.hass.services.async_call(
                "tts",
                "speak",
                {"entity_id": tts_entity, "media_player_entity_id": player, "message": rendered},
            )

    async def _async_escalation(self, delay_min: int) -> None:
        await asyncio.sleep(delay_min * 60)
        if self.status != STATUS_RINGING:
            return
        self.active_phase = PHASE_ESCALATION
        self._notify()
        for eid in list(self._cfg(CONF_LIGHTS, []) or []):
            try:
                await self.hass.services.async_call(
                    "light", "turn_on", {"entity_id": eid, "brightness": 255}
                )
            except Exception:  # noqa: BLE001
                pass
        player = str(self._cfg(CONF_MEDIA_PLAYER, "") or "").strip()
        if player:
            esc_vol = min(0.95, float(self._cfg(CONF_TARGET_VOLUME, 0.45) or 0.45) + 0.25)
            await self.hass.services.async_call(
                "media_player", "volume_set", {"entity_id": player, "volume_level": esc_vol}
            )

    async def _async_auto_stop_test(self) -> None:
        await asyncio.sleep(10)
        if self.status == STATUS_RINGING:
            await self.async_dismiss()

    async def async_snooze(self) -> None:
        if self.is_companion:
            await self.async_queue_command({"type": "snooze"})
            return
        max_snz = int(self._cfg(CONF_MAX_SNOOZES, 3) or 3)
        if max_snz > 0 and self.snooze_count >= max_snz:
            return
        self._cancel_tasks()
        player = str(self._cfg(CONF_MEDIA_PLAYER, "") or "").strip()
        if player:
            await self.hass.services.async_call("media_player", "media_stop", {"entity_id": player})
        snz_min = int(self._cfg(CONF_SNOOZE_MINUTES, 9) or 9)
        self.snooze_count += 1
        self.status = STATUS_SNOOZED
        self.active_phase = PHASE_NONE
        self._snooze_until = dt_util.now() + timedelta(minutes=snz_min)
        self.hass.bus.async_fire(
            EVENT_HASSCLOCK_ALARM,
            {"entry_id": self.entry.entry_id, "name": self.name, "mode": self.mode, "event": "snoozed"},
        )
        await self._async_save()
        self._notify()

    async def async_dismiss(self) -> None:
        if self.is_companion:
            await self.async_queue_command({"type": "dismiss"})
            return
        self._cancel_tasks()
        player = str(self._cfg(CONF_MEDIA_PLAYER, "") or "").strip()
        if player and self.status == STATUS_RINGING:
            await self.hass.services.async_call("media_player", "media_stop", {"entity_id": player})
        self.status = STATUS_DISMISSED
        self.active_phase = PHASE_NONE
        self.snooze_count = 0
        self._snooze_until = None
        self._recompute_standalone_next()
        self.hass.bus.async_fire(
            EVENT_HASSCLOCK_ALARM,
            {"entry_id": self.entry.entry_id, "name": self.name, "mode": self.mode, "event": "dismissed"},
        )
        await self._async_save()
        self._notify()

    async def async_test_alarm(self) -> None:
        if self.is_companion:
            return
        await self._async_start_main_alarm(is_test=True)

    def _track_task(self, task: asyncio.Task[Any]) -> None:
        self._running_tasks.add(task)
        task.add_done_callback(self._running_tasks.discard)

    def _cancel_tasks(self) -> None:
        for t in list(self._running_tasks):
            t.cancel()
        self._running_tasks.clear()
