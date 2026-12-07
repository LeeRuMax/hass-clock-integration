"""Switch platform for HassClock (Bedtime switch + Standalone enable switch + per-phone-alarm switches)."""

from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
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
        async_add_entities([HassClockStandaloneSwitch(coord), HassClockBedtimeSwitch(coord)])
        return

    async_add_entities([HassClockBedtimeSwitch(coord)])
    known_ids: set[str] = set()

    @callback
    def _sync_phone_switches() -> None:
        new_entities: list[SwitchEntity] = []
        for aid in list(coord.phone_alarms.keys()):
            if aid not in known_ids:
                known_ids.add(aid)
                new_entities.append(HassClockPhoneAlarmSwitch(coord, aid))
        if new_entities:
            async_add_entities(new_entities)

    _sync_phone_switches()
    entry.async_on_unload(coord.add_alarm_list_listener(_sync_phone_switches))


class HassClockStandaloneSwitch(SwitchEntity):
    _attr_has_entity_name = True
    _attr_name = "Enabled"
    _attr_icon = "mdi:alarm"

    def __init__(self, coord: HassClockCoordinator) -> None:
        self._coord = coord
        self._attr_unique_id = f"{coord.entry.entry_id}_enabled"
        self._attr_device_info = build_device_info(coord)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._coord.add_listener(self._handle_update))

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()

    @property
    def is_on(self) -> bool:
        return self._coord.standalone_enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._coord.async_set_standalone_enabled(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._coord.async_set_standalone_enabled(False)


class HassClockBedtimeSwitch(SwitchEntity):
    """Bidirectional Sleep / Bedtime mode switch (Companion phone & Standalone HA)."""

    _attr_has_entity_name = True
    _attr_name = "Bedtime mode"
    _attr_icon = "mdi:weather-night"

    def __init__(self, coord: HassClockCoordinator) -> None:
        self._coord = coord
        self._attr_unique_id = f"{coord.entry.entry_id}_bedtime_switch"
        self._attr_device_info = build_device_info(coord)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(self._coord.add_listener(self._handle_update))

    @callback
    def _handle_update(self) -> None:
        self.async_write_ha_state()

    @property
    def is_on(self) -> bool:
        return self._coord.bedtime_active

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return dict(self._coord.bedtime)

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._coord.async_set_bedtime_active(True)

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._coord.async_set_bedtime_active(False)


class HassClockPhoneAlarmSwitch(SwitchEntity):
    """Bidirectional switch synced to a specific alarm in HassClock Android."""

    _attr_has_entity_name = True
    _attr_icon = "mdi:alarm"

    def __init__(self, coord: HassClockCoordinator, alarm_id: str) -> None:
        self._coord = coord
        self._alarm_id = alarm_id
        self._attr_unique_id = f"{coord.entry.entry_id}_alarm_sw_{alarm_id}"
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
            return f"Alarm {self._alarm_id[:6]}"
        return f"Alarm {rec.label or rec.formatted_time}"

    @property
    def is_on(self) -> bool:
        rec = self._coord.phone_alarms.get(self._alarm_id)
        return bool(rec and rec.enabled)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        rec = self._coord.phone_alarms.get(self._alarm_id)
        return rec.to_dict() if rec else {}

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._coord.async_queue_command(
            {"type": "set_enabled", "alarm_id": self._alarm_id, "enabled": True}
        )

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._coord.async_queue_command(
            {"type": "set_enabled", "alarm_id": self._alarm_id, "enabled": False}
        )
