"""Binary sensor platform for HassClock."""

from __future__ import annotations

from homeassistant.components.binary_sensor import BinarySensorEntity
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
    entities: list[BinarySensorEntity] = [HassClockRingingBinarySensor(coord)]
    if coord.is_companion:
        entities.append(HassClockBedtimeBinarySensor(coord))
    async_add_entities(entities)


class _HassClockBaseBinary(BinarySensorEntity):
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


class HassClockRingingBinarySensor(_HassClockBaseBinary):
    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "ringing", "Ringing", "mdi:alarm-light")

    @property
    def is_on(self) -> bool:
        return self._coord.is_ringing


class HassClockBedtimeBinarySensor(_HassClockBaseBinary):
    def __init__(self, coord: HassClockCoordinator) -> None:
        super().__init__(coord, "bedtime", "Bedtime mode", "mdi:weather-night")

    @property
    def is_on(self) -> bool:
        return self._coord.bedtime_active
