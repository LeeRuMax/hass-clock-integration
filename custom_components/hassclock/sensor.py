"""Sensor platform for HassClock."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import build_device_info
from .const import DOMAIN
from .coordinator import HassClockCoordinator


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coord: HassClockCoordinator = hass.data[DOMAIN][entry.entry_id]
    entities: list[SensorEntity] = [
        HassClockStatusSensor(coord),
        HassClockNextAlarmSensor(coord),
        HassClockPhaseSensor(coord),
        HassClockSnoozeCountSensor(coord),
    ]
    if coord.is_companion and coord.webhook_id:
        entities.append(HassClockWebhookSensor(coord))
    async_add_entities(entities)


class _HassClockBaseSensor(SensorEntity):
    _attr_has_entity_name = True

    def __init__(self, coord: HassClockCoordinator, key: str, name: str, icon: str) -> None:
        self._coord = coord
        self._attr_unique_id = f"{coord.entry.entry_id}_{key}"
        self._attr_name = name
        self._attr_icon = icon
        self._attr_device_info = build_device_info(coord)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._coord.add_listener(self._handle_update))

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()


class HassClockStatusSensor(_HassClockBaseSensor):
    """Real-time alarm status + full alarm list attribute for the Lovelace card."""

    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "status", "Status", "mdi:alarm")

    @property
    def native_value(self) -> str:
        return self._coord.status

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        c = self._coord
        alarms = (
            [a.to_dict() for a in sorted(c.phone_alarms.values(), key=lambda x: (x.hour, x.minute))]
            if c.is_companion
            else [
                {
                    "id": c.entry.entry_id,
                    "hour": c.standalone_hour,
                    "minute": c.standalone_minute,
                    "time": f"{c.standalone_hour:02d}:{c.standalone_minute:02d}",
                    "days": list(c._cfg("days", [1, 2, 3, 4, 5, 6, 7])),
                    "enabled": c.standalone_enabled,
                    "label": c.name,
                    "skip_next": bool(c.standalone_skip_until),
                    "speaker_type": "ha_speaker" if c._cfg("media_player", "") else "phone",
                    "speaker": str(c._cfg("media_player", "") or ""),
                    "speaker_entity_id": str(c._cfg("media_player", "") or ""),
                    "volume": round(float(c._cfg("target_volume", 0.45) or 0.45) * 100),
                    "volume_ramp_seconds": int(c._cfg("volume_ramp_seconds", 20) or 0),
                    "sound_uri": str(c._cfg("media_uri", "") or ""),
                    "sound_title": str(c._cfg("media_title", "") or ""),
                    "sound_media_type": str(c._cfg("media_type", "music") or "music"),
                    "wake_up_light": bool(c._cfg("lights", [])) and int(c._cfg("pre_alarm_minutes", 15) or 0) > 0,
                    "wake_up_duration": int(c._cfg("pre_alarm_minutes", 15) or 15),
                    "wake_up_lights": list(c._cfg("lights", []) or []),
                    "snooze_minutes": int(c._cfg("snooze_minutes", 9) or 9),
                    "only_when_home": bool(c._cfg("person_entity", "")),
                    "skip_condition_entity": str(c._cfg("skip_condition_entity", "") or ""),
                    "skip_condition_state": str(c._cfg("skip_condition_state", "") or ""),
                    "ha_on_ring_entity": str(c._cfg("main_script", "") or ""),
                    "ha_on_dismiss_entity": str(c._cfg("pre_script", "") or ""),
                    "dynamic_offset_minutes": c.dynamic_offset_minutes,
                }
            ]
        )
        return {
            "entry_id": c.entry.entry_id,
            "mode": c.mode,
            "name": c.name,
            "person": c.person_entity,
            "device_name": c.device_name,
            "bedtime_active": c.bedtime_active,
            "active_phase": c.active_phase,
            "snooze_count": c.snooze_count,
            "next_alarm": c.next_alarm_dt.isoformat() if c.next_alarm_dt else None,
            "last_sync": c.last_sync.isoformat() if c.last_sync else None,
            "pending_commands": len(c.pending_commands),
            "dynamic_offset_minutes": c.dynamic_offset_minutes,
            "alarms": alarms,
            "device_settings": dict(c.device_settings),
            "timers": list(c.phone_timers),
            "world_clocks": list(c.world_clocks),
            "stopwatch": dict(c.stopwatch),
            "bedtime": dict(c.bedtime),
        }


class HassClockNextAlarmSensor(_HassClockBaseSensor):
    _attr_device_class = SensorDeviceClass.TIMESTAMP

    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "next_alarm", "Next alarm", "mdi:alarm-check")

    @property
    def native_value(self) -> datetime | None:
        return self._coord.next_alarm_dt

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return dict(self._coord.next_alarm_meta)


class HassClockPhaseSensor(_HassClockBaseSensor):
    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "active_phase", "Active phase", "mdi:weather-sunset-up")

    @property
    def native_value(self) -> str:
        return self._coord.active_phase


class HassClockSnoozeCountSensor(_HassClockBaseSensor):
    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "snooze_count", "Snooze count", "mdi:alarm-snooze")

    @property
    def native_value(self) -> int:
        return self._coord.snooze_count


class HassClockWebhookSensor(_HassClockBaseSensor):
    """Diagnostic sensor exposing the copyable HA webhook path for HassClock Android setup."""

    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "webhook_id", "Companion webhook ID", "mdi:webhook")

    @property
    def native_value(self) -> str:
        return self._coord.webhook_id

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "webhook_path": f"/api/webhook/{self._coord.webhook_id}",
            "tip": "Paste this webhook ID (or full http://<ha>:8123/api/webhook/<id> URL) in HassClock Android -> Settings -> HA Companion Webhook.",
        }
