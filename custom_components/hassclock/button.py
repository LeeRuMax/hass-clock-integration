"""Button platform for HassClock (Snooze, Dismiss, Skip Next, Test)."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import build_device_info
from .const import DOMAIN
from .coordinator import HassClockCoordinator


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback
) -> None:
    coord: HassClockCoordinator = hass.data[DOMAIN][entry.entry_id]
    entities: list[ButtonEntity] = [
        HassClockActionButton(coord, "snooze", "Snooze", "mdi:alarm-snooze", coord.async_snooze),
        HassClockActionButton(coord, "dismiss", "Dismiss", "mdi:alarm-off", coord.async_dismiss),
        HassClockActionButton(coord, "skip_next", "Skip next", "mdi:skip-next", coord.async_skip_next),
    ]
    if not coord.is_companion:
        entities.append(
            HassClockActionButton(coord, "test", "Test alarm", "mdi:play-circle-outline", coord.async_test_alarm)
        )
    async_add_entities(entities)


class HassClockActionButton(ButtonEntity):
    _attr_has_entity_name = True

    def __init__(
        self, coord: HassClockCoordinator, key: str, name: str, icon: str, handler
    ) -> None:
        self._coord = coord
        self._handler = handler
        self._attr_unique_id = f"{coord.entry.entry_id}_{key}"
        self._attr_name = name
        self._attr_icon = icon
        self._attr_device_info = build_device_info(coord)

    async def async_press(self) -> None:
        await self._handler()
