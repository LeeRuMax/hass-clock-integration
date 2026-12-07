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
                    "speaker": str(c._cfg("media_player", "") or ""),
                    "wake_up_light": bool(c._cfg("lights", [])),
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
            "alarms": alarms,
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
