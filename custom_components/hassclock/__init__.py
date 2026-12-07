"""HassClock Home Assistant integration — Dual-mode (Phone Companion + Standalone HA Alarm)."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

from aiohttp import web
import voluptuous as vol

from homeassistant.components import frontend, webhook
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.device_registry import DeviceInfo

from .const import (
    CARD_URL,
    CARD_URL_BASE,
    CONF_MODE,
    CONF_WEBHOOK_ID,
    DOMAIN,
    MODE_COMPANION,
    PLATFORMS,
    VERSION,
)
from .coordinator import HassClockCoordinator

_LOGGER = logging.getLogger(__name__)
_STATIC_REGISTERED_KEY = f"{DOMAIN}_static_registered"
_SERVICES_REGISTERED_KEY = f"{DOMAIN}_services_registered"


def build_device_info(coordinator: HassClockCoordinator) -> DeviceInfo:
    """Return consistent HA DeviceInfo for a HassClock entry."""
    model = (
        f"HassClock Phone ({coordinator.device_name or 'Android'})"
        if coordinator.is_companion
        else "HassClock Standalone Alarm"
    )
    return DeviceInfo(
        identifiers={(DOMAIN, coordinator.entry.entry_id)},
        name=f"HassClock {coordinator.name}",
        manufacturer="HassClock",
        model=model,
        sw_version=coordinator.app_version or VERSION,
    )


async def _async_register_frontend(hass: HomeAssistant) -> None:
    """Serve and auto-register the custom Lovelace card (hassclock-card.js)."""
    if hass.data.get(_STATIC_REGISTERED_KEY):
        return
    www_dir = Path(__file__).parent / "www"
    if not www_dir.exists():
        return
    try:
        if hasattr(hass.http, "async_register_static_paths"):
            await hass.http.async_register_static_paths(
                [StaticPathConfig(CARD_URL_BASE, str(www_dir), cache_headers=False)]
            )
        else:
            hass.http.register_static_path(CARD_URL_BASE, str(www_dir), False)
        frontend.add_extra_js_url(hass, CARD_URL)
        hass.data[_STATIC_REGISTERED_KEY] = True
        _LOGGER.debug("Registered HassClock Lovelace card at %s", CARD_URL)
    except Exception as err:  # noqa: BLE001
        _LOGGER.warning("Could not register HassClock Lovelace card static path: %s", err)


def _resolve_coordinator(hass: HomeAssistant, entry_id: str | None) -> HassClockCoordinator | None:
    entries: dict[str, HassClockCoordinator] = hass.data.get(DOMAIN, {})
    if entry_id and entry_id in entries:
        return entries[entry_id]
    # Prefer companion entry when entry_id omitted
    for coord in entries.values():
        if coord.is_companion:
            return coord
    return next(iter(entries.values()), None)


async def _async_register_services(hass: HomeAssistant) -> None:
    if hass.data.get(_SERVICES_REGISTERED_KEY):
        return

    async def handle_create_alarm(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord or not coord.is_companion:
            return
        await coord.async_queue_command(
            {
                "type": "create_alarm",
                "hour": int(call.data.get("hour", 7)),
                "minute": int(call.data.get("minute", 0)),
                "days": list(call.data.get("days", [1, 2, 3, 4, 5])),
                "label": str(call.data.get("label", "")),
                "enabled": bool(call.data.get("enabled", True)),
            }
        )

    async def handle_delete_alarm(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord or not coord.is_companion:
            return
        await coord.async_queue_command(
            {"type": "delete_alarm", "alarm_id": str(call.data["alarm_id"])}
        )

    async def handle_set_alarm(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord:
            return
        patch = {k: v for k, v in call.data.items() if k not in ("entry_id", "alarm_id")}
        if not patch:
            return
        if coord.is_companion:
            aid = str(call.data.get("alarm_id") or "")
            if not aid:
                return
            # Use compact legacy commands for simple single-field edits (keeps protocol v1 compatibility),
            # and full update_alarm for rich/multi-field alarm settings edits!
            if set(patch.keys()) == {"enabled"}:
                await coord.async_queue_command({"type": "set_enabled", "alarm_id": aid, "enabled": bool(patch["enabled"])})
            elif set(patch.keys()) == {"hour", "minute"}:
                await coord.async_queue_command({"type": "set_time", "alarm_id": aid, "hour": int(patch["hour"]), "minute": int(patch["minute"])})
            elif set(patch.keys()) == {"label"}:
                await coord.async_queue_command({"type": "set_label", "alarm_id": aid, "label": str(patch["label"])})
            elif set(patch.keys()) == {"skip_next"}:
                await coord.async_queue_command({"type": "skip_next", "alarm_id": aid, "skip": bool(patch["skip_next"])})
            else:
                await coord.async_queue_command({"type": "update_alarm", "alarm_id": aid, **patch})
        else:
            await coord.async_update_standalone_alarm(patch)

    async def handle_update_settings(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord:
            return
        patch = {k: v for k, v in call.data.items() if k != "entry_id"}
        if patch:
            await coord.async_update_settings(patch)

    async def handle_timer_action(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord or not coord.is_companion:
            return
        action = str(call.data.get("action") or "start").lower()
        cmd: dict[str, Any] = {"type": f"timer_{action}"}
        for k in ("timer_id", "duration_sec", "label"):
            if k in call.data:
                cmd[k] = call.data[k]
        await coord.async_queue_command(cmd)

    async def handle_world_clock_action(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord:
            return
        await coord.async_world_clock_action(
            str(call.data.get("action") or "add").lower(),
            str(call.data.get("zone_id") or ""),
            str(call.data.get("city") or ""),
        )

    async def handle_stopwatch_action(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord:
            return
        await coord.async_stopwatch_action(str(call.data.get("action") or "start").lower())

    async def handle_set_bedtime(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if not coord:
            return
        patch = {k: v for k, v in call.data.items() if k != "entry_id"}
        if patch:
            await coord.async_update_bedtime(patch)

    async def handle_snooze(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if coord:
            await coord.async_snooze()

    async def handle_dismiss(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if coord:
            await coord.async_dismiss()

    async def handle_test(call: ServiceCall) -> None:
        coord = _resolve_coordinator(hass, call.data.get("entry_id"))
        if coord:
            await coord.async_test_alarm()

    hass.services.async_register(DOMAIN, "create_alarm", handle_create_alarm)
    hass.services.async_register(
        DOMAIN,
        "delete_alarm",
        handle_delete_alarm,
        schema=vol.Schema({vol.Optional("entry_id"): cv.string, vol.Required("alarm_id"): cv.string}),
    )
    hass.services.async_register(DOMAIN, "set_alarm", handle_set_alarm)
    hass.services.async_register(DOMAIN, "update_settings", handle_update_settings)
    hass.services.async_register(DOMAIN, "timer_action", handle_timer_action)
    hass.services.async_register(DOMAIN, "world_clock_action", handle_world_clock_action)
    hass.services.async_register(DOMAIN, "stopwatch_action", handle_stopwatch_action)
    hass.services.async_register(DOMAIN, "set_bedtime", handle_set_bedtime)
    hass.services.async_register(DOMAIN, "snooze", handle_snooze)
    hass.services.async_register(DOMAIN, "dismiss", handle_dismiss)
    hass.services.async_register(DOMAIN, "test_alarm", handle_test)
    hass.data[_SERVICES_REGISTERED_KEY] = True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up a HassClock config entry (Companion or Standalone)."""
    hass.data.setdefault(DOMAIN, {})
    await _async_register_frontend(hass)
    await _async_register_services(hass)

    coordinator = HassClockCoordinator(hass, entry)
    await coordinator.async_load()
    hass.data[DOMAIN][entry.entry_id] = coordinator

    # Register native HA webhook for Companion mode (works for admin & non-admin phones!)
    if entry.data.get(CONF_MODE, MODE_COMPANION) == MODE_COMPANION and coordinator.webhook_id:
        async def _handle_webhook(
            hass_inner: HomeAssistant, webhook_id: str, request: web.Request
        ) -> web.Response:
            try:
                payload: dict[str, Any] = await request.json()
            except Exception:  # noqa: BLE001
                return web.json_response({"ok": False, "error": "invalid_json"}, status=400)
            result = await coordinator.async_handle_webhook(payload)
            return web.json_response(result)

        webhook.async_register(
            hass,
            DOMAIN,
            f"HassClock ({coordinator.name})",
            coordinator.webhook_id,
            _handle_webhook,
            allowed_methods=["POST"],
        )

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_reload_entry))
    return True


async def _async_reload_entry(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a HassClock config entry cleanly."""
    coordinator: HassClockCoordinator | None = hass.data.get(DOMAIN, {}).get(entry.entry_id)
    if coordinator and coordinator.is_companion and coordinator.webhook_id:
        webhook.async_unregister(hass, coordinator.webhook_id)
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok and coordinator:
        await coordinator.async_unload()
        hass.data[DOMAIN].pop(entry.entry_id, None)
    return unload_ok
