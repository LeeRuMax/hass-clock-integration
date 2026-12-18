"""Dual-mode coordinator for HassClock (Phone Companion + Standalone HA Alarm, protocol v2)."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, time, timedelta
import logging
import time as py_time
from typing import Any
import uuid

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import CALLBACK_TYPE, Event, HomeAssistant, callback
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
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
    CONF_MEDIA_TITLE,
    CONF_MEDIA_TYPE,
    CONF_MEDIA_URI,
    CONF_MODE,
    CONF_NAME,
    CONF_PERSON_ENTITY,
    CONF_PHYSICAL_BUTTON_DOUBLE,
    CONF_PHYSICAL_BUTTON_ENTITY,
    CONF_PHYSICAL_BUTTON_LONG,
    CONF_PHYSICAL_BUTTON_SINGLE,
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


def _classify_button_press(event_type: str) -> str:
    ev = (event_type or "").lower()
    if any(k in ev for k in ("double", "2_press", "multi_press_2")):
        return "double"
    if any(k in ev for k in ("long", "hold")):
        return "long"
    return "single"


@dataclass
class PhoneAlarmRecord:
    """Full mirror of an alarm synced from the HassClock Android app (protocol v1 & v2)."""

    alarm_id: str
    hour: int
    minute: int
    days: list[int] = field(default_factory=list)
    enabled: bool = True
    label: str = ""
    skip_next: bool = False
    speaker_type: str = "phone"
    speaker: str = ""
    speaker_entity_id: str = ""
    volume: int = 65
    volume_ramp_seconds: int = 15
    sound_source: str = "system_alarm"
    sound_uri: str = ""
    sound_title: str = ""
    sound_media_type: str = "playlist"
    shuffle: bool = False
    wake_up_light: bool = False
    wake_up_duration: int = 15
    wake_up_lights: list[str] = field(default_factory=list)
    wake_up_areas: list[str] = field(default_factory=list)
    wake_up_ct_enabled: bool = True
    wake_up_start_kelvin: int = 2200
    wake_up_end_kelvin: int = 4000
    snooze_minutes: int = 9
    pre_alarm_minutes: int = 0
    only_when_home: bool = False
    skip_condition_entity: str = ""
    skip_condition_state: str = ""
    ha_on_ring_entity: str = ""
    ha_on_dismiss_entity: str = ""
    nfc_tag_id: str = ""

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
            "speaker_type": self.speaker_type,
            "speaker": self.speaker,
            "speaker_entity_id": self.speaker_entity_id,
            "volume": self.volume,
            "volume_ramp_seconds": self.volume_ramp_seconds,
            "sound_source": self.sound_source,
            "sound_uri": self.sound_uri,
            "sound_title": self.sound_title,
            "sound_media_type": self.sound_media_type,
            "shuffle": self.shuffle,
            "wake_up_light": self.wake_up_light,
            "wake_up_duration": self.wake_up_duration,
            "wake_up_lights": list(self.wake_up_lights),
            "wake_up_areas": list(self.wake_up_areas),
            "wake_up_ct_enabled": self.wake_up_ct_enabled,
            "wake_up_start_kelvin": self.wake_up_start_kelvin,
            "wake_up_end_kelvin": self.wake_up_end_kelvin,
            "snooze_minutes": self.snooze_minutes,
            "pre_alarm_minutes": self.pre_alarm_minutes,
            "only_when_home": self.only_when_home,
            "skip_condition_entity": self.skip_condition_entity,
            "skip_condition_state": self.skip_condition_state,
            "ha_on_ring_entity": self.ha_on_ring_entity,
            "ha_on_dismiss_entity": self.ha_on_dismiss_entity,
            "nfc_tag_id": self.nfc_tag_id,
        }

    def apply_patch(self, patch: dict[str, Any]) -> None:
        if "hour" in patch:
            self.hour = max(0, min(23, int(patch["hour"])))
        if "minute" in patch:
            self.minute = max(0, min(59, int(patch["minute"])))
        if "days" in patch and isinstance(patch["days"], list):
            self.days = [int(d) for d in patch["days"] if 1 <= int(d) <= 7]
        if "enabled" in patch:
            self.enabled = bool(patch["enabled"])
        if "label" in patch:
            self.label = str(patch["label"] or "")
        if "skip_next" in patch:
            self.skip_next = bool(patch["skip_next"])
        if "speaker_type" in patch:
            self.speaker_type = str(patch["speaker_type"] or "phone")
        if "speaker" in patch:
            self.speaker = str(patch["speaker"] or "")
        if "speaker_entity_id" in patch:
            self.speaker_entity_id = str(patch["speaker_entity_id"] or "")
            if self.speaker_entity_id and "speaker_type" not in patch:
                self.speaker_type = "ha_speaker"
            elif not self.speaker_entity_id and "speaker_type" not in patch:
                self.speaker_type = "phone"
        if "volume" in patch:
            self.volume = max(5, min(100, int(patch["volume"])))
        if "volume_ramp_seconds" in patch:
            self.volume_ramp_seconds = max(0, min(120, int(patch["volume_ramp_seconds"])))
        if "sound_source" in patch:
            self.sound_source = str(patch["sound_source"] or "system_alarm")
        if "sound_uri" in patch:
            self.sound_uri = str(patch["sound_uri"] or "")
        if "sound_title" in patch:
            self.sound_title = str(patch["sound_title"] or "")
        if "sound_media_type" in patch:
            self.sound_media_type = str(patch["sound_media_type"] or "playlist")
        if "shuffle" in patch:
            self.shuffle = bool(patch["shuffle"])
        if "wake_up_light" in patch:
            self.wake_up_light = bool(patch["wake_up_light"])
        if "wake_up_duration" in patch:
            self.wake_up_duration = max(1, min(60, int(patch["wake_up_duration"])))
        if "wake_up_lights" in patch and isinstance(patch["wake_up_lights"], list):
            self.wake_up_lights = [str(x) for x in patch["wake_up_lights"] if str(x).strip()]
        if "wake_up_areas" in patch and isinstance(patch["wake_up_areas"], list):
            self.wake_up_areas = [str(x) for x in patch["wake_up_areas"] if str(x).strip()]
        if "wake_up_ct_enabled" in patch:
            self.wake_up_ct_enabled = bool(patch["wake_up_ct_enabled"])
        if "wake_up_start_kelvin" in patch:
            self.wake_up_start_kelvin = max(1800, min(6500, int(patch["wake_up_start_kelvin"])))
        if "wake_up_end_kelvin" in patch:
            self.wake_up_end_kelvin = max(1800, min(6500, int(patch["wake_up_end_kelvin"])))
        if "snooze_minutes" in patch:
            self.snooze_minutes = max(1, min(60, int(patch["snooze_minutes"])))
        if "pre_alarm_minutes" in patch:
            self.pre_alarm_minutes = max(0, min(120, int(patch["pre_alarm_minutes"])))
        if "only_when_home" in patch:
            self.only_when_home = bool(patch["only_when_home"])
        if "skip_condition_entity" in patch:
            self.skip_condition_entity = str(patch["skip_condition_entity"] or "")
        if "skip_condition_state" in patch:
            self.skip_condition_state = str(patch["skip_condition_state"] or "")
        if "ha_on_ring_entity" in patch:
            self.ha_on_ring_entity = str(patch["ha_on_ring_entity"] or "")
        if "ha_on_dismiss_entity" in patch:
            self.ha_on_dismiss_entity = str(patch["ha_on_dismiss_entity"] or "")
        if "nfc_tag_id" in patch:
            self.nfc_tag_id = str(patch["nfc_tag_id"] or "")

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> PhoneAlarmRecord:
        rec = cls(
            alarm_id=str(data.get("id") or data.get("alarm_id") or ""),
            hour=max(0, min(23, int(data.get("hour", 7)))),
            minute=max(0, min(59, int(data.get("minute", 0)))),
        )
        rec.apply_patch(data)
        return rec


class HassClockCoordinator:
    """Manages state, bidirectional protocol v2 webhook sync, and standalone 3-phase alarm execution."""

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

        # Protocol v2 shared state (Companion & Standalone)
        self.phone_alarms: dict[str, PhoneAlarmRecord] = {}
        self.pending_commands: list[dict[str, Any]] = []
        self.device_settings: dict[str, Any] = {
            "turn_off_dnd_on_alarm": True,
            "person_entity": self.person_entity,
            "physical_button_enabled": bool(self._cfg(CONF_PHYSICAL_BUTTON_ENTITY, "")),
            "physical_button_entity": str(self._cfg(CONF_PHYSICAL_BUTTON_ENTITY, "") or ""),
            "physical_button_single": str(self._cfg(CONF_PHYSICAL_BUTTON_SINGLE, "snooze") or "snooze"),
            "physical_button_double": str(self._cfg(CONF_PHYSICAL_BUTTON_DOUBLE, "snooze_short") or "snooze_short"),
            "physical_button_long": str(self._cfg(CONF_PHYSICAL_BUTTON_LONG, "dismiss") or "dismiss"),
            "physical_button_timers": True,
        }
        self.phone_timers: list[dict[str, Any]] = []
        self.world_clocks: list[dict[str, Any]] = []
        self.stopwatch: dict[str, Any] = {
            "running": False,
            "elapsed_ms": 0,
            "started_at_ms": 0,
            "laps": [],
        }
        self.bedtime: dict[str, Any] = {
            "enabled": False,
            "active": False,
            "bedtime_hour": 23,
            "bedtime_minute": 0,
            "wake_hour": 7,
            "wake_minute": 0,
            "days": [1, 2, 3, 4, 5, 6, 7],
            "wake_alarm_enabled": True,
            "enable_dnd": True,
            "enable_grayscale": True,
            "enable_dark_mode": True,
            "enable_dim_wallpaper": True,
            "suppress_ambient_display": True,
            "samsung_routine_bridge": True,
            "ha_bedtime_entity": "",
            "ha_wake_entity": "",
            "sleep_sound_uri": "",
            "sleep_sound_title": "",
            "sleep_sound_media_type": "playlist",
            "sleep_sound_speaker_entity_id": "",
            "sleep_sound_speaker_name": "",
            "sleep_timer_minutes": 30,
        }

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
        self._btn_unsub: CALLBACK_TYPE | None = None

        self._listeners: list[Callable[[], None]] = []
        self._alarm_list_listeners: list[Callable[[], None]] = []
        self._last_ringing_speaker: str = ""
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
                self.status = STATUS_IDLE
            self.bedtime_active = bool(stored.get("bedtime_active", False))
            self.device_name = str(stored.get("device_name") or "")
            self.app_version = str(stored.get("app_version") or "")
            self.person_entity = str(stored.get("person_entity") or self.person_entity)
            self.pending_commands = list(stored.get("pending_commands") or [])
            self.next_alarm_meta = dict(stored.get("next_alarm_meta") or {})
            if isinstance(stored.get("device_settings"), dict):
                self.device_settings.update(stored["device_settings"])
            if isinstance(stored.get("phone_timers"), list):
                self.phone_timers = list(stored["phone_timers"])
            if isinstance(stored.get("world_clocks"), list):
                self.world_clocks = list(stored["world_clocks"])
            if isinstance(stored.get("stopwatch"), dict):
                self.stopwatch.update(stored["stopwatch"])
            if isinstance(stored.get("bedtime"), dict):
                self.bedtime.update(stored["bedtime"])
            self.bedtime["active"] = self.bedtime_active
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
            self._setup_standalone_button_listener()
        self._notify(alarms_changed=bool(self.phone_alarms))

    def _setup_standalone_button_listener(self) -> None:
        if self._btn_unsub is not None:
            self._btn_unsub()
            self._btn_unsub = None
        btn_ent = str(
            self.device_settings.get("physical_button_entity")
            or self._cfg(CONF_PHYSICAL_BUTTON_ENTITY, "")
            or ""
        ).strip()
        if not btn_ent or not self.device_settings.get("physical_button_enabled", True):
            return

        async def _on_button(event: Event) -> None:
            if not self.is_ringing:
                return
            new_st = event.data.get("new_state")
            if new_st is None or new_st.state in ("unknown", "unavailable", ""):
                return
            ev_type = str(new_st.attributes.get("event_type") or new_st.state or "")
            press = _classify_button_press(ev_type)
            action = str(self.device_settings.get(f"physical_button_{press}", "off") or "off").lower()
            if action == "dismiss":
                await self.async_dismiss()
            elif action in ("snooze", "snooze_short"):
                await self.async_snooze(override_minutes=5 if action == "snooze_short" else None)

        self._btn_unsub = async_track_state_change_event(self.hass, [btn_ent], _on_button)

    async def async_unload(self) -> None:
        if self._tick_unsub is not None:
            self._tick_unsub()
            self._tick_unsub = None
        if self._btn_unsub is not None:
            self._btn_unsub()
            self._btn_unsub = None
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
                "device_settings": self.device_settings,
                "phone_timers": self.phone_timers,
                "world_clocks": self.world_clocks,
                "stopwatch": self.stopwatch,
                "bedtime": self.bedtime,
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
    # Companion Mode (Phone <-> Home Assistant bidirectional webhook v2)
    # ------------------------------------------------------------------

    async def async_handle_webhook(self, payload: dict[str, Any]) -> dict[str, Any]:
        """Process incoming JSON from HassClock Android (protocol v1/v2) and return pending commands."""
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

        if event == "pre_alarm":
            self.status = STATUS_PRE_ALARM
            self.active_phase = PHASE_PRE_ALARM
        elif event == "ringing":
            self.status = STATUS_RINGING
            self.active_phase = PHASE_MAIN_ALARM
            self._last_ringing_speaker = self._resolve_companion_speaker(self.active_alarm_id)
        elif event == "snoozed":
            self.status = STATUS_SNOOZED
            self.active_phase = PHASE_NONE
            self.snooze_count += 1
            await self._async_stop_companion_speaker(self.active_alarm_id)
        elif event == "dismissed":
            self.status = STATUS_DISMISSED
            self.active_phase = PHASE_NONE
            self.snooze_count = 0
            await self._async_stop_companion_speaker(self.active_alarm_id)
        elif event == "bedtime_on":
            self.bedtime_active = True
            self.bedtime["active"] = True
        elif event == "bedtime_off":
            self.bedtime_active = False
            self.bedtime["active"] = False
        elif event == "sync" and self.status == STATUS_DISMISSED:
            self.status = STATUS_IDLE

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

        alarms_changed = False
        if not self.pending_commands:
            raw_alarms = payload.get("alarms")
            if isinstance(raw_alarms, list):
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

            if isinstance(payload.get("device_settings"), dict):
                self.device_settings.update(payload["device_settings"])
            if isinstance(payload.get("timers"), list):
                self.phone_timers = [dict(t) for t in payload["timers"] if isinstance(t, dict)]
            if isinstance(payload.get("world_clocks"), list):
                self.world_clocks = [dict(c) for c in payload["world_clocks"] if isinstance(c, dict)]
            if isinstance(payload.get("stopwatch"), dict):
                self.stopwatch.update(payload["stopwatch"])
            if isinstance(payload.get("bedtime"), dict):
                self._apply_bedtime_patch(payload["bedtime"])
        self.bedtime["active"] = self.bedtime_active

        commands_to_send = list(self.pending_commands)
        self.pending_commands.clear()

        await self._async_save()
        self._notify(alarms_changed=alarms_changed)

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
        elif ctype == "set_days" and aid in self.phone_alarms and isinstance(cmd.get("days"), list):
            self.phone_alarms[aid].days = [int(d) for d in cmd["days"] if 1 <= int(d) <= 7]
        elif ctype == "skip_next" and aid in self.phone_alarms:
            self.phone_alarms[aid].skip_next = bool(cmd.get("skip", True))
        elif ctype == "update_alarm" and aid in self.phone_alarms:
            self.phone_alarms[aid].apply_patch(cmd)
        elif ctype == "update_settings":
            for k in (
                "turn_off_dnd_on_alarm",
                "person_entity",
                "physical_button_enabled",
                "physical_button_entity",
                "physical_button_single",
                "physical_button_double",
                "physical_button_long",
                "physical_button_timers",
            ):
                if k in cmd:
                    self.device_settings[k] = cmd[k]
            if "person_entity" in cmd:
                self.person_entity = str(cmd["person_entity"] or "")
        elif ctype == "create_alarm":
            new_id = aid or uuid.uuid4().hex
            cmd_with_id["alarm_id"] = new_id
            rec = PhoneAlarmRecord(
                alarm_id=new_id,
                hour=max(0, min(23, int(cmd.get("hour", 7)))),
                minute=max(0, min(59, int(cmd.get("minute", 0)))),
                days=[int(d) for d in (cmd.get("days") or [1, 2, 3, 4, 5])],
                enabled=bool(cmd.get("enabled", True)),
                label=str(cmd.get("label") or ""),
            )
            rec.apply_patch(cmd)
            self.phone_alarms[new_id] = rec
            alarms_changed = True
        elif ctype == "delete_alarm" and aid in self.phone_alarms:
            del self.phone_alarms[aid]
            alarms_changed = True
        elif ctype == "world_clock_add":
            zid = str(cmd.get("zone_id") or "").strip()
            city = str(cmd.get("city") or zid.split("/")[-1].replace("_", " ")).strip()
            if zid and not any(c.get("zone_id") == zid for c in self.world_clocks):
                self.world_clocks.append({"id": zid, "city": city, "zone_id": zid})
        elif ctype == "world_clock_remove":
            zid = str(cmd.get("zone_id") or "").strip()
            self.world_clocks = [c for c in self.world_clocks if c.get("zone_id") != zid]
        elif ctype == "timer_start":
            tid = str(cmd.get("timer_id") or uuid.uuid4().hex[:8])
            cmd_with_id["timer_id"] = tid
            dur = max(1, int(cmd.get("duration_sec", 300)))
            lbl = str(cmd.get("label") or "")
            now_ms = int(py_time.time() * 1000)
            updated = False
            for t in self.phone_timers:
                if t.get("id") == tid:
                    t.update({"state": "running", "duration_sec": dur, "remaining_sec": dur, "ends_at_ms": now_ms + dur * 1000})
                    if lbl:
                        t["label"] = lbl
                    updated = True
                    break
            if not updated:
                self.phone_timers.append({
                    "id": tid,
                    "label": lbl,
                    "duration_sec": dur,
                    "remaining_sec": dur,
                    "state": "running",
                    "ends_at_ms": now_ms + dur * 1000,
                })
        elif ctype == "timer_pause":
            tid = str(cmd.get("timer_id") or "")
            now_ms = int(py_time.time() * 1000)
            for t in self.phone_timers:
                if t.get("id") == tid:
                    rem = max(0, round((int(t.get("ends_at_ms", 0)) - now_ms) / 1000)) if t.get("state") == "running" else int(t.get("remaining_sec", 0))
                    t.update({"state": "paused", "remaining_sec": rem, "ends_at_ms": 0})
        elif ctype == "timer_cancel":
            tid = str(cmd.get("timer_id") or "")
            for t in self.phone_timers:
                if t.get("id") == tid:
                    t.update({"state": "idle", "remaining_sec": int(t.get("duration_sec", 0)), "ends_at_ms": 0})
        elif ctype == "timer_delete":
            tid = str(cmd.get("timer_id") or "")
            if tid:
                self.phone_timers = [t for t in self.phone_timers if t.get("id") != tid]
        elif ctype == "stopwatch_action":
            self._apply_stopwatch_action(str(cmd.get("action") or ""))
        elif ctype == "set_bedtime_active":
            act = bool(cmd.get("active", False))
            self.bedtime_active = act
            self.bedtime["active"] = act
        elif ctype == "update_bedtime":
            self._apply_bedtime_patch(cmd)
            if "active" in cmd:
                self.bedtime_active = bool(cmd["active"])
                self.bedtime["active"] = self.bedtime_active
        elif ctype in ("snooze", "dismiss"):
            self.hass.bus.async_fire(
                EVENT_HASSCLOCK_ACTION,
                {"action": ctype, "entry_id": self.entry.entry_id, "person": self.person_entity},
            )

        self.pending_commands.append(cmd_with_id)
        await self._async_save()
        self._notify(alarms_changed=alarms_changed)

    def _apply_stopwatch_action(self, action: str) -> None:
        now_ms = int(py_time.time() * 1000)
        act = action.lower()
        sw = self.stopwatch
        running = bool(sw.get("running", False))
        elapsed = int(sw.get("elapsed_ms", 0))
        started = int(sw.get("started_at_ms", 0))
        current_total = elapsed + max(0, now_ms - started) if (running and started > 0) else elapsed

        if act == "start" and not running:
            sw["running"] = True
            sw["started_at_ms"] = now_ms
        elif act == "pause" and running:
            sw["running"] = False
            sw["elapsed_ms"] = current_total
            sw["started_at_ms"] = 0
        elif act == "lap" and (running or current_total > 0):
            laps = list(sw.get("laps") or [])
            laps.append(current_total)
            sw["laps"] = laps[-50:]
        elif act == "reset":
            sw["running"] = False
            sw["elapsed_ms"] = 0
            sw["started_at_ms"] = 0
            sw["laps"] = []

    async def async_stopwatch_action(self, action: str) -> None:
        if self.is_companion:
            await self.async_queue_command({"type": "stopwatch_action", "action": action})
            return
        self._apply_stopwatch_action(action)
        await self._async_save()
        self._notify()

    def _apply_bedtime_patch(self, patch: dict[str, Any]) -> None:
        """Apply partial bedtime configuration updates with bounds clamping."""
        bool_keys = (
            "enabled",
            "active",
            "wake_alarm_enabled",
            "enable_dnd",
            "enable_grayscale",
            "enable_dark_mode",
            "enable_dim_wallpaper",
            "suppress_ambient_display",
            "samsung_routine_bridge",
        )
        str_keys = (
            "ha_bedtime_entity",
            "ha_wake_entity",
            "sleep_sound_uri",
            "sleep_sound_title",
            "sleep_sound_media_type",
            "sleep_sound_speaker_entity_id",
            "sleep_sound_speaker_name",
        )
        for k in bool_keys:
            if k in patch:
                self.bedtime[k] = bool(patch[k])
        for k in str_keys:
            if k in patch:
                self.bedtime[k] = str(patch[k] or "")
        if "bedtime_hour" in patch:
            self.bedtime["bedtime_hour"] = max(0, min(23, int(patch["bedtime_hour"])))
        if "bedtime_minute" in patch:
            self.bedtime["bedtime_minute"] = max(0, min(59, int(patch["bedtime_minute"])))
        if "wake_hour" in patch:
            self.bedtime["wake_hour"] = max(0, min(23, int(patch["wake_hour"])))
        if "wake_minute" in patch:
            self.bedtime["wake_minute"] = max(0, min(59, int(patch["wake_minute"])))
        if "days" in patch and isinstance(patch["days"], list):
            self.bedtime["days"] = sorted({int(d) for d in patch["days"] if 1 <= int(d) <= 7})
        if "sleep_timer_minutes" in patch:
            self.bedtime["sleep_timer_minutes"] = max(0, min(240, int(patch["sleep_timer_minutes"])))

    async def _async_trigger_ha_entity(self, entity_id: str) -> None:
        eid = (entity_id or "").strip()
        if not eid or "." not in eid:
            return
        domain = eid.split(".", 1)[0]
        try:
            if domain == "script":
                await self.hass.services.async_call("script", "turn_on", {"entity_id": eid}, blocking=False)
            elif domain == "scene":
                await self.hass.services.async_call("scene", "turn_on", {"entity_id": eid}, blocking=False)
            else:
                await self.hass.services.async_call("homeassistant", "turn_on", {"entity_id": eid}, blocking=False)
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("HassClock bedtime action %s failed: %s", eid, err)

    async def async_set_bedtime_active(self, active: bool) -> None:
        """Toggle Sleep / Bedtime mode on a Companion phone or Standalone HA entry."""
        desired = bool(active)
        if self.is_companion:
            await self.async_queue_command({"type": "set_bedtime_active", "active": desired})
        else:
            self.bedtime_active = desired
            self.bedtime["active"] = desired
            await self._async_save()
            self._notify()
            action_ent = self.bedtime.get("ha_bedtime_entity" if desired else "ha_wake_entity", "")
            if action_ent:
                await self._async_trigger_ha_entity(str(action_ent))
        self.hass.bus.async_fire(
            EVENT_HASSCLOCK_ALARM,
            {
                "entry_id": self.entry.entry_id,
                "name": self.name,
                "mode": self.mode,
                "event": "bedtime_on" if desired else "bedtime_off",
                "person": self.person_entity,
                "device_name": self.device_name,
                "alarm_id": "",
                "next_alarm": self.next_alarm_dt.isoformat() if self.next_alarm_dt else None,
                "bedtime_active": self.bedtime_active,
            },
        )

    async def async_update_bedtime(self, patch: dict[str, Any]) -> None:
        """Update bedtime schedule, effects, sound, or active state (Companion & Standalone)."""
        if not patch:
            return
        if set(patch.keys()) == {"active"}:
            await self.async_set_bedtime_active(bool(patch["active"]))
            return
        if self.is_companion:
            await self.async_queue_command({"type": "update_bedtime", **patch})
            return
        self._apply_bedtime_patch(patch)
        if "active" in patch:
            self.bedtime_active = bool(patch["active"])
            self.bedtime["active"] = self.bedtime_active
        await self._async_save()
        self._notify()

    async def async_world_clock_action(self, action: str, zone_id: str, city: str = "") -> None:
        zid = zone_id.strip()
        if not zid:
            return
        c_name = (city or zid.split("/")[-1].replace("_", " ")).strip()
        if self.is_companion:
            if action == "add":
                await self.async_queue_command({"type": "world_clock_add", "zone_id": zid, "city": c_name})
            elif action == "remove":
                await self.async_queue_command({"type": "world_clock_remove", "zone_id": zid})
            return
        if action == "add" and not any(c.get("zone_id") == zid for c in self.world_clocks):
            self.world_clocks.append({"id": zid, "city": c_name, "zone_id": zid})
        elif action == "remove":
            self.world_clocks = [c for c in self.world_clocks if c.get("zone_id") != zid]
        await self._async_save()
        self._notify()

    async def async_update_settings(self, settings_patch: dict[str, Any]) -> None:
        if self.is_companion:
            await self.async_queue_command({"type": "update_settings", **settings_patch})
            return
        for k in (
            "turn_off_dnd_on_alarm",
            "person_entity",
            "physical_button_enabled",
            "physical_button_entity",
            "physical_button_single",
            "physical_button_double",
            "physical_button_long",
            "physical_button_timers",
        ):
            if k in settings_patch:
                self.device_settings[k] = settings_patch[k]
        if "person_entity" in settings_patch:
            self.person_entity = str(settings_patch["person_entity"] or "")
        # Persist key options to ConfigEntry options too when available
        new_opts = dict(self.entry.options)
        if "person_entity" in settings_patch:
            new_opts[CONF_PERSON_ENTITY] = self.person_entity
        if "physical_button_entity" in settings_patch:
            new_opts[CONF_PHYSICAL_BUTTON_ENTITY] = str(settings_patch["physical_button_entity"] or "")
        if "physical_button_single" in settings_patch:
            new_opts[CONF_PHYSICAL_BUTTON_SINGLE] = str(settings_patch["physical_button_single"] or "snooze")
        if "physical_button_double" in settings_patch:
            new_opts[CONF_PHYSICAL_BUTTON_DOUBLE] = str(settings_patch["physical_button_double"] or "snooze_short")
        if "physical_button_long" in settings_patch:
            new_opts[CONF_PHYSICAL_BUTTON_LONG] = str(settings_patch["physical_button_long"] or "dismiss")
        if hasattr(self.hass, "config_entries") and hasattr(self.hass.config_entries, "async_update_entry"):
            self.hass.config_entries.async_update_entry(self.entry, options=new_opts)
        else:
            self.entry.options = new_opts
        self._setup_standalone_button_listener()
        await self._async_save()
        self._notify()

    async def async_update_standalone_alarm(self, patch: dict[str, Any]) -> None:
        """Allow full standalone alarm settings editing directly from the Lovelace card."""
        if "enabled" in patch:
            self.standalone_enabled = bool(patch["enabled"])
            if not self.standalone_enabled:
                self.standalone_skip_until = None
                await self.async_dismiss()
        if "hour" in patch:
            self.standalone_hour = max(0, min(23, int(patch["hour"])))
            self.standalone_skip_until = None
        if "minute" in patch:
            self.standalone_minute = max(0, min(59, int(patch["minute"])))
            self.standalone_skip_until = None
        if patch.get("skip_next") is True:
            await self.async_skip_next()
        elif patch.get("skip_next") is False:
            self.standalone_skip_until = None

        new_opts = dict(self.entry.options)
        opt_map = {
            "days": (CONF_DAYS, lambda v: [int(d) for d in v if 1 <= int(d) <= 7]),
            "speaker_entity_id": (CONF_MEDIA_PLAYER, lambda v: str(v or "")),
            "sound_uri": (CONF_MEDIA_URI, lambda v: str(v or "")),
            "sound_title": (CONF_MEDIA_TITLE, lambda v: str(v or "")),
            "sound_media_type": (CONF_MEDIA_TYPE, lambda v: str(v or "music")),
            "volume": (CONF_TARGET_VOLUME, lambda v: round(max(5, min(100, int(v))) / 100.0, 2)),
            "volume_ramp_seconds": (CONF_VOLUME_RAMP_SECONDS, lambda v: max(0, min(120, int(v)))),
            "wake_up_lights": (CONF_LIGHTS, lambda v: [str(x) for x in v if str(x).strip()]),
            "wake_up_duration": (CONF_PRE_ALARM_MINUTES, lambda v: max(0, min(60, int(v)))),
            "snooze_minutes": (CONF_SNOOZE_MINUTES, lambda v: max(1, min(30, int(v)))),
            "skip_condition_entity": (CONF_SKIP_CONDITION_ENTITY, lambda v: str(v or "")),
            "skip_condition_state": (CONF_SKIP_CONDITION_STATE, lambda v: str(v or "")),
            "ha_on_ring_entity": (CONF_MAIN_SCRIPT, lambda v: str(v or "")),
            "ha_on_dismiss_entity": (CONF_PRE_SCRIPT, lambda v: str(v or "")),
        }
        changed_opts = False
        for key, (conf_key, conv) in opt_map.items():
            if key in patch:
                new_opts[conf_key] = conv(patch[key])
                changed_opts = True
        if "wake_up_light" in patch and not patch["wake_up_light"]:
            new_opts[CONF_PRE_ALARM_MINUTES] = 0
            changed_opts = True
        if changed_opts:
            if hasattr(self.hass, "config_entries") and hasattr(self.hass.config_entries, "async_update_entry"):
                self.hass.config_entries.async_update_entry(self.entry, options=new_opts)
            else:
                self.entry.options = new_opts

        self._recompute_standalone_next()
        await self._async_save()
        self._notify()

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
        if self.status == STATUS_SNOOZED and self._snooze_until and now >= self._snooze_until:
            self._snooze_until = None
            await self._async_start_main_alarm(is_test=False)
            return

        if self.status in (STATUS_RINGING, STATUS_SNOOZED):
            return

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

        self._recompute_standalone_next()
        nxt = self.next_alarm_dt
        if nxt is None:
            return

        if self.status in (STATUS_DISMISSED, STATUS_SKIPPED) and (nxt - now) > timedelta(minutes=5):
            self.status = STATUS_IDLE
            self._notify()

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
            domain = main_script.split(".")[0] if "." in main_script else "script"
            svc = "turn_on" if domain in ("script", "scene", "input_boolean", "switch") else "turn_on"
            await self.hass.services.async_call(domain, svc, {"entity_id": main_script})

        player = str(self._cfg(CONF_MEDIA_PLAYER, "") or "").strip()
        media_uri = str(self._cfg(CONF_MEDIA_URI, "") or "").strip()
        media_type = str(self._cfg(CONF_MEDIA_TYPE, "") or "").strip()
        target_vol = float(self._cfg(CONF_TARGET_VOLUME, 0.45) or 0.45)
        ramp_sec = int(self._cfg(CONF_VOLUME_RAMP_SECONDS, 20) or 0)

        if player and media_uri:
            start_vol = min(0.08, target_vol) if ramp_sec > 0 else target_vol
            await self.hass.services.async_call(
                "media_player", "volume_set", {"entity_id": player, "volume_level": start_vol}
            )
            pst = self.hass.states.get(player)
            is_ma = bool(pst and pst.attributes.get("mass_player_type"))
            is_media_source = media_uri.startswith("media-source://")
            is_audio_file = any(media_uri.lower().endswith(ext) for ext in (".mp3", ".wav", ".ogg", ".flac", ".m4a", ".aac"))
            eff_type = media_type
            if not eff_type or (eff_type == "playlist" and (is_media_source or is_audio_file)):
                eff_type = "music" if (is_media_source or is_audio_file or media_uri.startswith(("http://", "https://"))) else "playlist"
            if is_ma and not is_media_source:
                await self.hass.services.async_call(
                    "music_assistant",
                    "play_media",
                    {
                        "entity_id": player,
                        "media_id": media_uri,
                        "media_type": eff_type,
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
                        "media_content_type": eff_type,
                    },
                )
            if ramp_sec > 0:
                self._track_task(
                    self.hass.async_create_task(
                        self._async_volume_ramp(player, start_vol, target_vol, ramp_sec)
                    )
                )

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

    def _resolve_companion_speaker(self, alarm_id: str) -> str:
        """Return the HA media_player entity_id for a companion alarm, if configured as ha_speaker."""
        rec = self.phone_alarms.get(alarm_id) if alarm_id else None
        if rec and rec.speaker_type == "ha_speaker" and rec.speaker_entity_id:
            return rec.speaker_entity_id.strip()
        return self._last_ringing_speaker

    async def _async_stop_companion_speaker(self, alarm_id: str) -> None:
        """Stop the HA speaker started by a companion alarm (with a 3s retry for slow-starting players like Music Assistant)."""
        player = self._resolve_companion_speaker(alarm_id)
        self._last_ringing_speaker = ""
        if not player:
            return
        try:
            await self.hass.services.async_call("media_player", "media_stop", {"entity_id": player})
        except Exception as err:  # noqa: BLE001
            _LOGGER.warning("HassClock (%s): failed to stop speaker %s: %s", self.name, player, err)

        async def _retry_stop() -> None:
            try:
                await asyncio.sleep(3)
                if self.status in (STATUS_DISMISSED, STATUS_SNOOZED, STATUS_IDLE) and self.hass.states.is_state(player, "playing"):
                    await self.hass.services.async_call("media_player", "media_stop", {"entity_id": player})
            except asyncio.CancelledError:
                return
            except Exception as err:  # noqa: BLE001
                _LOGGER.debug("HassClock (%s): retry stop on %s failed: %s", self.name, player, err)

        self._track_task(self.hass.async_create_task(_retry_stop()))

    async def async_snooze(self, override_minutes: int | None = None) -> None:
        if self.is_companion:
            await self._async_stop_companion_speaker(self.active_alarm_id)
            await self.async_queue_command({"type": "snooze"})
            return
        max_snz = int(self._cfg(CONF_MAX_SNOOZES, 3) or 3)
        if max_snz > 0 and self.snooze_count >= max_snz:
            return
        self._cancel_tasks()
        player = str(self._cfg(CONF_MEDIA_PLAYER, "") or "").strip()
        if player:
            await self.hass.services.async_call("media_player", "media_stop", {"entity_id": player})
        snz_min = override_minutes if override_minutes is not None else int(self._cfg(CONF_SNOOZE_MINUTES, 9) or 9)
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
            await self._async_stop_companion_speaker(self.active_alarm_id)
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
