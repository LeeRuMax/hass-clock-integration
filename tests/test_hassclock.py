"""Unit tests for HassClock Home Assistant integration (dual-mode + voice + 5 languages)."""

from __future__ import annotations

import asyncio
from datetime import datetime, time, timezone
import json
from pathlib import Path
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers import intent as ha_intent
from homeassistant.util import dt as dt_util

from custom_components.hassclock.const import (
    CONF_ALARM_TIME,
    CONF_ASSIST_SATELLITE,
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
    CONF_TTS_DELAY_SECONDS,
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
    PHASE_MAIN_ALARM,
    PHASE_PRE_ALARM,
    STATUS_DISMISSED,
    STATUS_PRE_ALARM,
    STATUS_RINGING,
    STATUS_SNOOZED,
)
from custom_components.hassclock.coordinator import (
    HassClockCoordinator,
    compute_next_trigger,
    evaluate_weather_offset,
    interpolate_sunrise_rgb,
)
from custom_components.hassclock.intent import (
    HassClockDismissIntent,
    HassClockNextAlarmIntent,
    HassClockSetAlarmIntent,
    HassClockSkipNextIntent,
    HassClockSnoozeIntent,
    async_setup_intents,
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
        self, domain: str, service: str, service_data: dict[str, Any] | None = None, **kwargs: Any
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


def test_sunrise_rgb_curve_bounds() -> None:
    assert interpolate_sunrise_rgb(0.0) == (255, 0, 0)
    assert interpolate_sunrise_rgb(1.0) == (255, 167, 0)
    assert interpolate_sunrise_rgb(0.5) == (255, 103, 0)
    assert interpolate_sunrise_rgb(-0.5) == (255, 0, 0)
    assert interpolate_sunrise_rgb(2.0) == (255, 167, 0)


def test_weather_frost_offset() -> None:
    assert evaluate_weather_offset(None, 0.0, 15) == 0
    assert evaluate_weather_offset(3.5, 0.0, 15) == 0
    assert evaluate_weather_offset(0.0, 0.0, 15) == 15
    assert evaluate_weather_offset(-4.2, 0.0, 15) == 15
    assert evaluate_weather_offset(-5.0, 0.0, 0) == 0


def test_compute_next_trigger_weekdays_and_frost() -> None:
    now = datetime(2026, 12, 4, 8, 0, tzinfo=timezone.utc)
    assert compute_next_trigger(7, 0, [1, 2, 3, 4, 5], now) == datetime(
        2026, 12, 7, 7, 0, tzinfo=timezone.utc
    )
    assert compute_next_trigger(7, 0, [1, 2, 3, 4, 5], now, early_offset_minutes=15) == datetime(
        2026, 12, 7, 6, 45, tzinfo=timezone.utc
    )
    skip_until = datetime(2026, 12, 7, 7, 1, tzinfo=timezone.utc)
    assert compute_next_trigger(7, 0, [1, 2, 3, 4, 5], now, skip_until=skip_until) == datetime(
        2026, 12, 8, 7, 0, tzinfo=timezone.utc
    )


def test_companion_webhook_sync_events_and_bidirectional_queue() -> None:
    async def _run() -> None:
        hass = _FakeHass()
        entry = ConfigEntry(
            entry_id="comp_1",
            title="Alex (Phone)",
            data={
                CONF_MODE: MODE_COMPANION,
                CONF_NAME: "Alex",
                CONF_WEBHOOK_ID: "test_hook_123",
                CONF_PERSON_ENTITY: "person.alex",
            },
        )
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()

        res = await coord.async_handle_webhook(
            {
                "protocol": 1,
                "event": "sync",
                "device_name": "Pixel 9",
                "app_version": "0.6.0",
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
        assert coord.next_alarm_dt == datetime(2026, 12, 8, 7, 0, tzinfo=timezone.utc)
        assert hass.bus.events == []

        await coord.async_queue_command({"type": "set_enabled", "alarm_id": "a1", "enabled": False})
        await coord.async_queue_command({"type": "set_time", "alarm_id": "a2", "hour": 8, "minute": 45})
        assert coord.phone_alarms["a1"].enabled is False
        assert coord.phone_alarms["a2"].formatted_time == "08:45"

        res2 = await coord.async_handle_webhook(
            {
                "event": "sync",
                "alarms": [
                    {"id": "a1", "hour": 7, "minute": 0, "enabled": True},
                    {"id": "a2", "hour": 9, "minute": 30, "enabled": False},
                ],
            }
        )
        assert len(res2["commands"]) == 2
        assert coord.pending_commands == []
        assert coord.phone_alarms["a1"].enabled is False

        await coord.async_handle_webhook({"event": "ringing", "active_alarm_id": "a2"})
        assert coord.status == STATUS_RINGING
        assert hass.bus.events[-1][0] == EVENT_HASSCLOCK_ALARM

        await coord.async_snooze()
        assert hass.bus.events[-1][0] == EVENT_HASSCLOCK_ACTION
        assert coord.pending_commands[-1]["type"] == "snooze"

        await coord.async_handle_webhook({"event": "dismissed", "active_alarm_id": "a2"})
        assert coord.status == STATUS_DISMISSED
        assert coord.snooze_count == 0

        # Protocol v2: full update_alarm (speaker, volume, lights, days), update_settings (button), world clock, timer, stopwatch
        await coord.async_queue_command(
            {
                "type": "update_alarm",
                "alarm_id": "a1",
                "speaker_entity_id": "media_player.bedroom",
                "speaker": "Bedroom Speaker",
                "volume": 55,
                "wake_up_light": True,
                "wake_up_duration": 20,
                "wake_up_lights": ["light.bedroom_lamp"],
                "snooze_minutes": 7,
            }
        )
        assert coord.phone_alarms["a1"].speaker_entity_id == "media_player.bedroom"
        assert coord.phone_alarms["a1"].volume == 55
        assert coord.phone_alarms["a1"].wake_up_lights == ["light.bedroom_lamp"]
        assert coord.phone_alarms["a1"].snooze_minutes == 7

        await coord.async_update_settings(
            {
                "physical_button_enabled": True,
                "physical_button_entity": "event.bedroom_button",
                "physical_button_single": "snooze",
                "physical_button_long": "dismiss",
            }
        )
        assert coord.device_settings["physical_button_entity"] == "event.bedroom_button"

        await coord.async_world_clock_action("add", "Asia/Tokyo", "Tokyo")
        assert any(c["zone_id"] == "Asia/Tokyo" for c in coord.world_clocks)
        await coord.async_queue_command({"type": "timer_start", "timer_id": "t_tmp", "duration_sec": 120, "label": "Tea"})
        assert any(t["id"] == "t_tmp" for t in coord.phone_timers)
        await coord.async_queue_command({"type": "timer_delete", "timer_id": "t_tmp"})
        assert not any(t["id"] == "t_tmp" for t in coord.phone_timers)
        await coord.async_stopwatch_action("start")
        assert coord.stopwatch["running"] is True
        await coord.async_stopwatch_action("lap")
        assert len(coord.stopwatch["laps"]) == 1
        await coord.async_stopwatch_action("reset")
        assert coord.stopwatch["running"] is False and coord.stopwatch["laps"] == []

    asyncio.run(_run())


def test_standalone_pre_alarm_ring_snooze_dismiss_and_assist_satellite() -> None:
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
            title="Bedroom",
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
                CONF_ASSIST_SATELLITE: "assist_satellite.bedroom_voice",
                CONF_TTS_MESSAGE: "Good morning {name}, it is {time}.",
                CONF_TTS_DELAY_SECONDS: 1,
            },
        )

        dt_util._now_override = datetime(2026, 12, 7, 6, 25, tzinfo=timezone.utc)
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()
        assert coord.dynamic_offset_minutes == 15
        assert coord.next_alarm_dt == datetime(2026, 12, 7, 6, 45, tzinfo=timezone.utc)

        dt_util._now_override = datetime(2026, 12, 7, 6, 31, tzinfo=timezone.utc)
        await coord._async_standalone_tick(dt_util._now_override)
        assert coord.status == STATUS_PRE_ALARM
        assert coord.active_phase == PHASE_PRE_ALARM

        dt_util._now_override = datetime(2026, 12, 7, 6, 45, 5, tzinfo=timezone.utc)
        await coord._async_standalone_tick(dt_util._now_override)
        assert coord.status == STATUS_RINGING
        assert coord.active_phase == PHASE_MAIN_ALARM
        assert any(d == "music_assistant" and s == "play_media" for d, s, _ in hass.services.calls)

        # Wait slightly over 1s so delayed assist_satellite.announce fires
        await asyncio.sleep(1.1)
        assert any(
            d == "assist_satellite"
            and s == "announce"
            and data["entity_id"] == "assist_satellite.bedroom_voice"
            and "Bedroom" in data["message"]
            for d, s, data in hass.services.calls
        )

        await coord.async_snooze()
        assert coord.status == STATUS_SNOOZED
        assert coord.snooze_count == 1

        dt_util._now_override = datetime(2026, 12, 7, 6, 55, 5, tzinfo=timezone.utc)
        await coord._async_standalone_tick(dt_util._now_override)
        assert coord.status == STATUS_RINGING

        await coord.async_dismiss()
        assert coord.status == STATUS_DISMISSED
        assert coord.next_alarm_dt == datetime(2026, 12, 8, 6, 45, tzinfo=timezone.utc)

        hass.states.set("input_boolean.holiday", "on")
        ok, reason = coord._standalone_conditions_pass()
        assert ok is False and "holiday" in reason

        await coord.async_set_standalone_time(time(7, 30))
        assert (coord.standalone_hour, coord.standalone_minute) == (7, 30)

        await coord.async_unload()
        dt_util._now_override = None

    asyncio.run(_run())


def test_voice_intents_all_five_languages() -> None:
    async def _run() -> None:
        hass = _FakeHass()
        entry = ConfigEntry(
            entry_id="std_voice",
            title="Bedroom",
            data={
                CONF_MODE: MODE_STANDALONE,
                CONF_NAME: "Bedroom",
                CONF_ALARM_TIME: "07:00",
                CONF_DAYS: [1, 2, 3, 4, 5, 6, 7],
            },
        )
        dt_util._now_override = datetime(2026, 12, 7, 6, 0, tzinfo=timezone.utc)
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()
        hass.data[DOMAIN] = {"std_voice": coord}

        await async_setup_intents(hass)
        assert len(ha_intent._registered) >= 5  # type: ignore[attr-defined]

        # Test localized responses across all 5 languages
        set_h = HassClockSetAlarmIntent()
        next_h = HassClockNextAlarmIntent()
        skip_h = HassClockSkipNextIntent()
        snooze_h = HassClockSnoozeIntent()
        dismiss_h = HassClockDismissIntent()

        for lang, expected_word in [
            ("en", "07:15"),
            ("nl", "staat nu op 07:15"),
            ("de", "wurde auf 07:15"),
            ("fr", "réglé sur 07:15"),
            ("es", "configurado a las 07:15"),
        ]:
            r = await set_h.async_handle(
                ha_intent.Intent(hass, {"hour": {"value": 7}, "minute": {"value": 15}}, lang)
            )
            assert expected_word in r.speech["plain"]["speech"]

        r_next = await next_h.async_handle(ha_intent.Intent(hass, {}, "nl"))
        assert "07:15" in r_next.speech["plain"]["speech"]

        r_skip = await skip_h.async_handle(ha_intent.Intent(hass, {}, "en"))
        assert "Skipped" in r_skip.speech["plain"]["speech"]

        r_snz = await snooze_h.async_handle(ha_intent.Intent(hass, {}, "de"))
        assert "Schlummermodus" in r_snz.speech["plain"]["speech"]

        r_dis = await dismiss_h.async_handle(ha_intent.Intent(hass, {}, "fr"))
        assert "arrêté" in r_dis.speech["plain"]["speech"]

        await coord.async_unload()
        dt_util._now_override = None

    asyncio.run(_run())


def test_standalone_local_media_source_and_non_ma_speaker() -> None:
    """Verify HA /media files work with standard media_player.play_media (no Music Assistant needed)."""
    async def _run() -> None:
        hass = _FakeHass()
        # Standard non-MA speaker (Google Cast / Sonos / ESPHome / VLC)
        hass.states.set("media_player.living_cast", "idle", {"friendly_name": "Living Room Cast"})
        # Also verify MA speaker uses native media_player.play_media for media-source://
        hass.states.set("media_player.bedroom_ma", "idle", {"mass_player_type": "player"})

        entry = ConfigEntry(
            entry_id="std_local",
            title="Local Audio",
            data={
                CONF_MODE: MODE_STANDALONE,
                CONF_NAME: "Local Audio",
                CONF_ALARM_TIME: "07:00",
                CONF_DAYS: [1, 2, 3, 4, 5, 6, 7],
                CONF_MEDIA_PLAYER: "media_player.living_cast",
                CONF_MEDIA_URI: "media-source://media_source/local/birds.mp3",
                CONF_VOLUME_RAMP_SECONDS: 0,
            },
        )
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()
        await coord._async_start_main_alarm()
        play_calls = [(d, s, data) for d, s, data in hass.services.calls if s == "play_media"]
        assert play_calls == [
            (
                "media_player",
                "play_media",
                {
                    "entity_id": "media_player.living_cast",
                    "media_content_id": "media-source://media_source/local/birds.mp3",
                    "media_content_type": "music",
                },
            )
        ]

        # Now update via card service to MA speaker + local media-source + title
        hass.services.calls.clear()
        await coord.async_update_standalone_alarm(
            {
                "speaker_entity_id": "media_player.bedroom_ma",
                "sound_uri": "media-source://media_source/local/chimes.mp3",
                "sound_title": "Morning Chimes",
                "sound_media_type": "playlist",  # even if stale default, media-source:// must force music + media_player.play_media
            }
        )
        assert coord._cfg("media_title") == "Morning Chimes"
        await coord._async_start_main_alarm()
        play_calls2 = [(d, s, data) for d, s, data in hass.services.calls if s == "play_media"]
        assert play_calls2 == [
            (
                "media_player",
                "play_media",
                {
                    "entity_id": "media_player.bedroom_ma",
                    "media_content_id": "media-source://media_source/local/chimes.mp3",
                    "media_content_type": "music",
                },
            )
        ]
        await coord.async_unload()

    asyncio.run(_run())


def test_bedtime_bidirectional_companion_and_standalone_switch() -> None:
    """Verify Protocol v2 bedtime payload ingest, switch toggle, and update_bedtime commands."""
    from custom_components.hassclock.switch import HassClockBedtimeSwitch

    async def _run() -> None:
        hass = _FakeHass()
        entry = ConfigEntry(
            entry_id="comp_bed",
            title="Alex (Phone)",
            data={
                CONF_MODE: MODE_COMPANION,
                CONF_NAME: "Alex",
                CONF_WEBHOOK_ID: "hook_bed",
            },
        )
        coord = HassClockCoordinator(hass, entry)
        await coord.async_load()
        sw = HassClockBedtimeSwitch(coord)

        # 1. Phone pushes bedtime payload via webhook
        await coord.async_handle_webhook(
            {
                "protocol": 2,
                "event": "sync",
                "bedtime_active": False,
                "bedtime": {
                    "enabled": True,
                    "active": False,
                    "bedtime_hour": 22,
                    "bedtime_minute": 45,
                    "wake_hour": 6,
                    "wake_minute": 30,
                    "days": [1, 2, 3, 4, 5],
                    "wake_alarm_enabled": True,
                    "enable_dnd": True,
                    "enable_grayscale": True,
                    "samsung_routine_bridge": True,
                    "ha_bedtime_entity": "script.goodnight",
                    "ha_wake_entity": "script.goodmorning",
                    "sleep_sound_title": "Rain Sounds",
                    "sleep_timer_minutes": 45,
                },
            }
        )
        assert sw.is_on is False
        assert coord.bedtime["bedtime_hour"] == 22
        assert coord.bedtime["bedtime_minute"] == 45
        assert coord.bedtime["sleep_sound_title"] == "Rain Sounds"
        assert sw.extra_state_attributes["ha_bedtime_entity"] == "script.goodnight"

        # 2. Turn on Bedtime switch from HA -> queues set_bedtime_active + fires event
        await sw.async_turn_on()
        assert sw.is_on is True
        assert coord.bedtime["active"] is True
        assert coord.pending_commands[-1]["type"] == "set_bedtime_active"
        assert coord.pending_commands[-1]["active"] is True
        assert hass.bus.events[-1][0] == EVENT_HASSCLOCK_ALARM
        assert hass.bus.events[-1][1]["event"] == "bedtime_on"

        # 3. Update bedtime schedule from HA -> queues update_bedtime
        await coord.async_update_bedtime(
            {"bedtime_hour": 23, "bedtime_minute": 15, "enable_grayscale": False, "sleep_timer_minutes": 20}
        )
        assert coord.bedtime["bedtime_hour"] == 23
        assert coord.bedtime["enable_grayscale"] is False
        assert coord.pending_commands[-1]["type"] == "update_bedtime"

        # 4. Standalone bedtime toggle also triggers configured HA bedtime/wake entity
        std_entry = ConfigEntry(
            entry_id="std_bed",
            title="Bedroom",
            data={CONF_MODE: MODE_STANDALONE, CONF_NAME: "Bedroom", CONF_ALARM_TIME: "07:00"},
        )
        std_coord = HassClockCoordinator(hass, std_entry)
        await std_coord.async_load()
        await std_coord.async_update_bedtime(
            {"enabled": True, "ha_bedtime_entity": "script.sleep_house", "ha_wake_entity": "scene.morning"}
        )
        std_sw = HassClockBedtimeSwitch(std_coord)
        await std_sw.async_turn_on()
        assert std_sw.is_on is True
        assert ("script", "turn_on", {"entity_id": "script.sleep_house"}) in hass.services.calls
        await std_sw.async_turn_off()
        assert std_sw.is_on is False
        assert ("scene", "turn_on", {"entity_id": "scene.morning"}) in hass.services.calls
        await std_coord.async_unload()

    asyncio.run(_run())


def test_manifest_and_all_five_translations_valid_and_complete() -> None:
    base = Path(__file__).resolve().parent.parent
    strings = json.loads((base / "custom_components/hassclock/strings.json").read_text(encoding="utf-8"))
    manifest = json.loads((base / "custom_components/hassclock/manifest.json").read_text(encoding="utf-8"))
    assert manifest["domain"] == "hassclock"
    assert manifest["version"] == "0.4.0"
    assert "hass-clock-integration" in manifest["documentation"]

    def _keys(d: dict[str, Any], prefix: str = "") -> set[str]:
        out: set[str] = set()
        for k, v in d.items():
            p = f"{prefix}.{k}" if prefix else k
            if isinstance(v, dict):
                out |= _keys(v, p)
            else:
                out.add(p)
        return out

    expected_keys = _keys(strings)
    for lang in ("en", "nl", "de", "fr", "es"):
        tr_path = base / "custom_components" / "hassclock" / "translations" / f"{lang}.json"
        tr = json.loads(tr_path.read_text(encoding="utf-8"))
        assert _keys(tr) == expected_keys, f"Key mismatch in translations/{lang}.json"
        sent_path = base / "docs" / "voice" / "custom_sentences" / lang / "hassclock.yaml"
        assert sent_path.exists() and f'language: "{lang}"' in sent_path.read_text(encoding="utf-8")
