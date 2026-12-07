"""Unit tests for HassClock Home Assistant integration (dual-mode)."""

from __future__ import annotations

import asyncio
from datetime import datetime, time, timedelta, timezone
import json
from pathlib import Path
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.util import dt as dt_util

from custom_components.hassclock.const import (
    CONF_ALARM_TIME,
    CONF_DAYS,
    CONF_FROST_OFFSET_MINUTES,
    CONF_FROST_THRESHOLD,
    CONF_LIGHTS,
    CONF_MEDIA_PLAYER,
    CONF_MEDIA_URI,
    CONF_MODE,
    CONF_NAME,
    CONF_PERSON_ENTITY,
    CONF_PRE_ALARM_MINUTES,
    CONF_SKIP_CONDITION_ENTITY,
    CONF_SKIP_CONDITION_STATE,
    CONF_SNOOZE_MINUTES,
    CONF_VOLUME_RAMP_SECONDS,
    CONF_WEATHER_TEMP_ENTITY,
    CONF_WEBHOOK_ID,
    CONF_WORKDAY_ENTITY,
    EVENT_HASSCLOCK_ACTION,
    EVENT_HASSCLOCK_ALARM,
    MODE_COMPANION,
    MODE_STANDALONE,
    PHASE_MAIN_ALARM,
    PHASE_NONE,
    PHASE_PRE_ALARM,
    STATUS_DISMISSED,
    STATUS_IDLE,
    STATUS_PRE_ALARM,
    STATUS_RINGING,
    STATUS_SKIPPED,
    STATUS_SNOOZED,
)
from custom_components.hassclock.coordinator import (
    HassClockCoordinator,
    compute_next_trigger,
    evaluate_weather_offset,
    interpolate_sunrise_rgb,
)


class _FakeState:
    def __init__(self, state: str, attributes: dict[str, Any] | None = None) -> None:
        self.state = state
        self.attributes = dict(attributes or {})


class _FakeStates:
    def __init__(self) -> None:
        self._map: dict[str, _FakeState] = {}

    def set(self, entity_id: str, state: str, attributes: dict[str, Any] | None = None) -> None:
        self._map[entity_id] = _FakeState(state, attributes)

    def get(self, entity_id: str) -> _FakeState | None:
        return self._map.get(entity_id)


class _FakeBus:
    def __init__(self) -> None:
        self.events: list[tuple[str, dict[str, Any]]] = []

    def async_fire(self, event_type: str, event_data: dict[str, Any]) -> None:
        self.events.append((event_type, dict(event_data)))


class _FakeServices:
    def __init__(self) -> None:
        self.calls: list[tuple[str, str, dict[str, Any]]] = []

    async def async_call(
        self, domain: str, service: str, service_data: dict[str, Any] | None = None
    ) -> None:
        self.calls.append((domain, service, dict(service_data or {})))


class _FakeHass:
    def __init__(self) -> None:
        self.states = _FakeStates()
        self.bus = _FakeBus()
        self.services = _FakeServices()
        self.data: dict[str, Any] = {}

    def async_create_task(self, coro: Any) -> asyncio.Task[Any]:
        return asyncio.create_task(coro)


# ----------------------------------------------------------------------
# Pure helper tests
# ----------------------------------------------------------------------


def test_sunrise_rgb_curve_bounds() -> None:
    assert interpolate_sunrise_rgb(0.0) == (255, 0, 0)
    assert interpolate_sunrise_rgb(1.0) == (255, 167, 0)
    mid = interpolate_sunrise_rgb(0.5)
    assert mid == (255, 103, 0)
    # Clamping out-of-range inputs
    assert interpolate_sunrise_rgb(-0.5) == (255, 0, 0)
    assert interpolate_sunrise_rgb(2.0) == (255, 167, 0)


def test_weather_frost_offset() -> None:
    assert evaluate_weather_offset(None, 0.0, 15) == 0
    assert evaluate_weather_offset(3.5, 0.0, 15) == 0
    assert evaluate_weather_offset(0.0, 0.0, 15) == 15
    assert evaluate_weather_offset(-4.2, 0.0, 15) == 15
    assert evaluate_weather_offset(-5.0, 0.0, 0) == 0


def test_compute_next_trigger_weekdays_and_frost() -> None:
    # Friday 2026-12-04 08:00 UTC -> next Mon-Fri 07:00 is Monday 2026-12-07 07:00
    now = datetime(2026, 12, 4, 8, 0, tzinfo=timezone.utc)
    nxt = compute_next_trigger(7, 0, [1, 2, 3, 4, 5], now)
    assert nxt == datetime(2026, 12, 7, 7, 0, tzinfo=timezone.utc)

    # With 15m frost offset -> 06:45
    nxt_frost = compute_next_trigger(7, 0, [1, 2, 3, 4, 5], now, early_offset_minutes=15)
    assert nxt_frost == datetime(2026, 12, 7, 6, 45, tzinfo=timezone.utc)

    # With skip_until past Monday 07:00 -> Tuesday 2026-12-08 07:00
    skip_until = datetime(2026, 12, 7, 7, 1, tzinfo=timezone.utc)
    nxt_skip = compute_next_trigger(7, 0, [1, 2, 3, 4, 5], now, skip_until=skip_until)
    assert nxt_skip == datetime(2026, 12, 8, 7, 0, tzinfo=timezone.utc)


# ----------------------------------------------------------------------
# Companion Mode tests (Phone <-> HA bidirectional webhook)
# ----------------------------------------------------------------------


def test_companion_webhook_sync_events_and_bidirectional_queue() -> None:
    async def _run() -> None:
        hass = _FakeHass()
        entry = ConfigEntry(
            entry_id="comp_1",
            title="HassClock Alex",
            data={
                CONF_MODE: MODE_COMPANION,
                CONF_NAME: "Alex",
                CONF_WEBHOOK_ID: "test_hook_123",
                CONF_PERSON_ENTITY: "person.alex",
            },
        )
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()

        # 1. Phone sends initial sync with 2 alarms
        res = await coord.async_handle_webhook(
            {
                "protocol": 1,
                "event": "sync",
                "device_name": "Pixel 9",
                "app_version": "0.5.5",
                "bedtime_active": False,
                "next_alarm": {
                    "has_alarm": True,
                    "alarm_id": "a1",
                    "iso": "2026-12-08T07:00:00+00:00",
                    "time": "07:00",
                    "label": "Work",
                },
                "alarms": [
                    {"id": "a1", "hour": 7, "minute": 0, "days": [1, 2, 3, 4, 5], "enabled": True, "label": "Work"},
                    {"id": "a2", "hour": 9, "minute": 30, "days": [6, 7], "enabled": False, "label": "Weekend"},
                ],
            }
        )
        assert res == {"ok": True, "commands": []}
        assert set(coord.phone_alarms.keys()) == {"a1", "a2"}
        assert coord.device_name == "Pixel 9"
        assert coord.next_alarm_dt == datetime(2026, 12, 8, 7, 0, tzinfo=timezone.utc)
        assert hass.bus.events == []  # pure sync should not fire lifecycle event

        # 2. User edits alarm in HA dashboard (toggle off + change time) -> optimistic + queued
        await coord.async_queue_command({"type": "set_enabled", "alarm_id": "a1", "enabled": False})
        await coord.async_queue_command({"type": "set_time", "alarm_id": "a2", "hour": 8, "minute": 45})
        assert coord.phone_alarms["a1"].enabled is False
        assert coord.phone_alarms["a2"].formatted_time == "08:45"
        assert len(coord.pending_commands) == 2

        # 3. Phone checks in with old alarms[] -> HA preserves optimistic state & drains commands
        res2 = await coord.async_handle_webhook(
            {
                "event": "sync",
                "alarms": [
                    {"id": "a1", "hour": 7, "minute": 0, "enabled": True},
                    {"id": "a2", "hour": 9, "minute": 30, "enabled": False},
                ],
            }
        )
        assert res2["ok"] is True
        assert len(res2["commands"]) == 2
        assert res2["commands"][0]["type"] == "set_enabled"
        assert res2["commands"][1]["type"] == "set_time"
        assert coord.pending_commands == []
        # Optimistic state was NOT clobbered while commands were in flight
        assert coord.phone_alarms["a1"].enabled is False

        # 4. Phone rings -> fires official hassclock_alarm bus event
        await coord.async_handle_webhook({"event": "ringing", "active_alarm_id": "a2"})
        assert coord.status == STATUS_RINGING
        assert coord.active_phase == PHASE_MAIN_ALARM
        assert coord.is_ringing is True
        assert hass.bus.events[-1][0] == EVENT_HASSCLOCK_ALARM
        assert hass.bus.events[-1][1]["event"] == "ringing"
        assert hass.bus.events[-1][1]["person"] == "person.alex"

        # 5. Snooze from HA -> fires instant hassclock_alarm_action AND queues command
        await coord.async_snooze()
        assert hass.bus.events[-1][0] == EVENT_HASSCLOCK_ACTION
        assert hass.bus.events[-1][1]["action"] == "snooze"
        assert coord.pending_commands[-1]["type"] == "snooze"

        # 6. Dismiss from phone -> resets snooze count & fires dismissed
        await coord.async_handle_webhook({"event": "dismissed", "active_alarm_id": "a2"})
        assert coord.status == STATUS_DISMISSED
        assert coord.snooze_count == 0
        assert hass.bus.events[-1] == (
            EVENT_HASSCLOCK_ALARM,
            {
                "entry_id": "comp_1",
                "name": "Alex",
                "mode": MODE_COMPANION,
                "event": "dismissed",
                "person": "person.alex",
                "device_name": "Pixel 9",
                "alarm_id": "a2",
                "next_alarm": "2026-12-08T07:00:00+00:00",
                "bedtime_active": False,
            },
        )

    asyncio.run(_run())


# ----------------------------------------------------------------------
# Standalone HA Alarm Mode tests
# ----------------------------------------------------------------------


def test_standalone_pre_alarm_ring_snooze_dismiss_and_conditions() -> None:
    async def _run() -> None:
        hass = _FakeHass()
        hass.states.set("person.alex", "home")
        hass.states.set("binary_sensor.workday", "on")
        hass.states.set("input_boolean.holiday", "off")
        hass.states.set("sensor.outdoor_temp", "-2.0")
        hass.states.set("light.bedroom", "off", {"supported_color_modes": ["rgb"]})
        hass.states.set("media_player.bedroom", "idle", {"mass_player_type": "player"})

        entry = ConfigEntry(
            entry_id="std_1",
            title="HassClock Bedroom",
            data={
                CONF_MODE: MODE_STANDALONE,
                CONF_NAME: "Bedroom",
                CONF_ALARM_TIME: "07:00",
                CONF_DAYS: [1, 2, 3, 4, 5],
                CONF_LIGHTS: ["light.bedroom"],
                CONF_PRE_ALARM_MINUTES: 15,
                CONF_MEDIA_PLAYER: "media_player.bedroom",
                CONF_MEDIA_URI: "spotify://playlist/wake",
                CONF_VOLUME_RAMP_SECONDS: 0,
                CONF_SNOOZE_MINUTES: 9,
                CONF_PERSON_ENTITY: "person.alex",
                CONF_WORKDAY_ENTITY: "binary_sensor.workday",
                CONF_SKIP_CONDITION_ENTITY: "input_boolean.holiday",
                CONF_SKIP_CONDITION_STATE: "on",
                CONF_WEATHER_TEMP_ENTITY: "sensor.outdoor_temp",
                CONF_FROST_THRESHOLD: 0.0,
                CONF_FROST_OFFSET_MINUTES: 15,
            },
        )

        # Start Monday 2026-12-07 at 06:25 UTC (alarm 07:00 minus 15m frost = 06:45; pre-alarm 06:30)
        dt_util._now_override = datetime(2026, 12, 7, 6, 25, tzinfo=timezone.utc)
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()
        assert coord.dynamic_offset_minutes == 15
        assert coord.next_alarm_dt == datetime(2026, 12, 7, 6, 45, tzinfo=timezone.utc)

        # Tick at 06:31 -> enters pre-alarm sunrise ramp
        dt_util._now_override = datetime(2026, 12, 7, 6, 31, tzinfo=timezone.utc)
        await coord._async_standalone_tick(dt_util._now_override)
        assert coord.status == STATUS_PRE_ALARM
        assert coord.active_phase == PHASE_PRE_ALARM
        assert hass.bus.events[-1][1]["event"] == "pre_alarm"

        # Tick at 06:45:05 -> main alarm MUST fire (must not jump to tomorrow!)
        dt_util._now_override = datetime(2026, 12, 7, 6, 45, 5, tzinfo=timezone.utc)
        await coord._async_standalone_tick(dt_util._now_override)
        assert coord.status == STATUS_RINGING
        assert coord.active_phase == PHASE_MAIN_ALARM
        # Music Assistant play_media should have been called automatically
        assert any(d == "music_assistant" and s == "play_media" for d, s, _ in hass.services.calls)

        # Snooze -> stops media and sets snooze timer 9m ahead
        await coord.async_snooze()
        assert coord.status == STATUS_SNOOZED
        assert coord.snooze_count == 1
        assert any(d == "media_player" and s == "media_stop" for d, s, _ in hass.services.calls)

        # Tick 10m later -> re-triggers ringing
        dt_util._now_override = datetime(2026, 12, 7, 6, 55, 5, tzinfo=timezone.utc)
        await coord._async_standalone_tick(dt_util._now_override)
        assert coord.status == STATUS_RINGING

        # Dismiss -> stops media and advances next_alarm to Tuesday 06:45
        await coord.async_dismiss()
        assert coord.status == STATUS_DISMISSED
        assert coord.snooze_count == 0
        assert coord.next_alarm_dt == datetime(2026, 12, 8, 6, 45, tzinfo=timezone.utc)

        # Condition gate: holiday=on skips alarm
        hass.states.set("input_boolean.holiday", "on")
        ok, reason = coord._standalone_conditions_pass()
        assert ok is False
        assert "holiday" in reason

        # Time edit works cleanly
        await coord.async_set_standalone_time(time(7, 30))
        assert coord.standalone_hour == 7
        assert coord.standalone_minute == 30

        await coord.async_unload()
        dt_util._now_override = None

    asyncio.run(_run())


def test_manifest_and_translations_valid_json() -> None:
    base = Path(__file__).resolve().parent.parent
    files = [
        base / "hacs.json",
        base / "custom_components" / "hassclock" / "manifest.json",
        base / "custom_components" / "hassclock" / "strings.json",
        base / "custom_components" / "hassclock" / "translations" / "en.json",
        base / "custom_components" / "hassclock" / "translations" / "nl.json",
    ]
    for path in files:
        data = json.loads(path.read_text(encoding="utf-8"))
        assert isinstance(data, dict)
    manifest = json.loads((base / "custom_components/hassclock/manifest.json").read_text(encoding="utf-8"))
    assert manifest["domain"] == "hassclock"
    assert manifest["config_flow"] is True
    assert "webhook" in manifest["dependencies"]
