"""Time platform for HassClock (Standalone time entity + dynamic per-phone-alarm time entities)."""

from __future__ import annotations

from datetime import time

from homeassistant.components.time import TimeEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import build_device_info
from .const import DOMAIN
from .coordinator import HassClockCoordinator


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coord: HassClockCoordinator = hass.data[DOMAIN][entry.entry_id]
    if not coord.is_companion:
        async_add_entities([HassClockStandaloneTime(coord)])
        return

    known_ids: set[str] = set()

    @callback
    def _sync_phone_times() -> None:
        new_entities: list[TimeEntity] = []
        for aid in list(coord.phone_alarms.keys()):
            if aid not in known_ids:
                known_ids.add(aid)
                new_entities.append(HassClockPhoneAlarmTime(coord, aid))
        if new_entities:
            async_add_entities(new_entities)

    _sync_phone_times()
    entry.async_on_unload(coord.add_alarm_list_listener(_sync_phone_times))


class HassClockStandaloneTime(TimeEntity):
    _attr_has_entity_name = True
    _attr_name = "Alarm time"
    _attr_icon = "mdi:clock-outline"

    def __init__(self, coord: HassClockCoordinator) -> None:
        self._coord = coord
        self._attr_unique_id = f"{coord.entry.entry_id}_time"
        self._attr_device_info = build_device_info(coord)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._coord.add_listener(self._handle_update))

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()

    @property
    def native_value(self) -> time:
        return time(self._coord.standalone_hour, self._coord.standalone_minute)

    async def async_set_value(self, value: time) -> None:
        await self._coord.async_set_standalone_time(value)


class HassClockPhoneAlarmTime(TimeEntity):
    """Bidirectional time entity synced to a specific alarm in HassClock Android."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:clock-edit-outline"

    def __init__(self, coord: HassClockCoordinator, alarm_id: str) -> None:
        self._coord = coord
        self._alarm_id = alarm_id
        self._attr_unique_id = f"{coord.entry.entry_id}_alarm_time_{alarm_id}"
        self._attr_device_info = build_device_info(coord)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._coord.add_listener(self._handle_update))

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()

    @property
    def available(self) -> bool:
        return self._alarm_id in self._coord.phone_alarms

    @property
    def name(self) -> str:
        rec = self._coord.phone_alarms.get(self._alarm_id)
        if not rec:
            return f"Alarm time {self._alarm_id[:6]}"
        return f"{rec.label or 'Alarm'} time"

    @property
    def native_value(self) -> time | None:
        rec = self._coord.phone_alarms.get(self._alarm_id)
        return time(rec.hour, rec.minute) if rec else None

    async def async_set_value(self, value: time) -> None:
        await self._coord.async_queue_command(
            {
                "type": "set_time",
                "alarm_id": self._alarm_id,
                "hour": value.hour,
                "minute": value.minute,
            }
        )
