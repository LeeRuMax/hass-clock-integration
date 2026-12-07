"""Lightweight stubs so unit tests run fast with zero external deps."""

from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
import sys
import types
from typing import Any

# Ensure repository root is on sys.path
REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))


def _ensure_stubs() -> None:
    if "aiohttp" not in sys.modules:
        aiohttp = types.ModuleType("aiohttp")
        web = types.ModuleType("aiohttp.web")
        web.Request = Any  # type: ignore[attr-defined]
        web.Response = Any  # type: ignore[attr-defined]
        web.json_response = lambda data, status=200: (status, data)  # type: ignore[attr-defined]
        aiohttp.web = web  # type: ignore[attr-defined]
        sys.modules["aiohttp"] = aiohttp
        sys.modules["aiohttp.web"] = web

    if "voluptuous" not in sys.modules:
        vol = types.ModuleType("voluptuous")
        vol.Schema = lambda s: s  # type: ignore[attr-defined]
        vol.Optional = lambda k, default=None: k  # type: ignore[attr-defined]
        vol.Required = lambda k, default=None: k  # type: ignore[attr-defined]
        vol.All = lambda *a: a  # type: ignore[attr-defined]
        vol.Coerce = lambda t: t  # type: ignore[attr-defined]
        vol.Range = lambda **kw: kw  # type: ignore[attr-defined]
        sys.modules["voluptuous"] = vol

    if "homeassistant" in sys.modules:
        return

    ha = types.ModuleType("homeassistant")
    sys.modules["homeassistant"] = ha

    # homeassistant.components
    comps = types.ModuleType("homeassistant.components")
    frontend = types.ModuleType("homeassistant.components.frontend")
    frontend.add_extra_js_url = lambda hass, url: None  # type: ignore[attr-defined]
    webhook = types.ModuleType("homeassistant.components.webhook")
    webhook.async_register = lambda *a, **kw: None  # type: ignore[attr-defined]
    webhook.async_unregister = lambda *a, **kw: None  # type: ignore[attr-defined]
    http = types.ModuleType("homeassistant.components.http")
    http.StaticPathConfig = lambda *a, **kw: (a, kw)  # type: ignore[attr-defined]
    switch_mod = types.ModuleType("homeassistant.components.switch")

    class SwitchEntity:  # noqa: D101
        def async_write_ha_state(self) -> None:
            pass

    switch_mod.SwitchEntity = SwitchEntity  # type: ignore[attr-defined]
    comps.frontend = frontend  # type: ignore[attr-defined]
    comps.webhook = webhook  # type: ignore[attr-defined]
    comps.http = http  # type: ignore[attr-defined]
    comps.switch = switch_mod  # type: ignore[attr-defined]
    sys.modules["homeassistant.components"] = comps
    sys.modules["homeassistant.components.frontend"] = frontend
    sys.modules["homeassistant.components.webhook"] = webhook
    sys.modules["homeassistant.components.http"] = http
    sys.modules["homeassistant.components.switch"] = switch_mod

    # homeassistant.config_entries
    ce = types.ModuleType("homeassistant.config_entries")

    class ConfigEntry:  # noqa: D101
        def __init__(
            self,
            entry_id: str = "test_entry",
            title: str = "Test",
            data: dict[str, Any] | None = None,
            options: dict[str, Any] | None = None,
        ) -> None:
            self.entry_id = entry_id
            self.title = title
            self.data = dict(data or {})
            self.options = dict(options or {})

    ce.ConfigEntry = ConfigEntry  # type: ignore[attr-defined]
    sys.modules["homeassistant.config_entries"] = ce

    # homeassistant.core
    core = types.ModuleType("homeassistant.core")
    core.CALLBACK_TYPE = Any  # type: ignore[attr-defined]
    core.Event = Any  # type: ignore[attr-defined]
    core.HomeAssistant = Any  # type: ignore[attr-defined]
    core.ServiceCall = Any  # type: ignore[attr-defined]
    core.callback = lambda fn: fn  # type: ignore[attr-defined]
    sys.modules["homeassistant.core"] = core

    # homeassistant.helpers
    helpers = types.ModuleType("homeassistant.helpers")
    cv = types.ModuleType("homeassistant.helpers.config_validation")
    cv.string = str  # type: ignore[attr-defined]
    dev_reg = types.ModuleType("homeassistant.helpers.device_registry")
    dev_reg.DeviceInfo = dict  # type: ignore[attr-defined]
    ent_plat = types.ModuleType("homeassistant.helpers.entity_platform")
    ent_plat.AddEntitiesCallback = Any  # type: ignore[attr-defined]

    intent_mod = types.ModuleType("homeassistant.helpers.intent")

    class _IntentResponse:
        def __init__(self, language: str = "en") -> None:
            self.language = language
            self.speech: dict[str, Any] = {}

        def async_set_speech(self, text: str) -> None:
            self.speech = {"plain": {"speech": text}}

    class _Intent:
        def __init__(self, hass: Any, slots: dict[str, Any], language: str = "en") -> None:
            self.hass = hass
            self.slots = slots
            self.language = language

        def create_response(self) -> _IntentResponse:
            return _IntentResponse(self.language)

    class _IntentHandler:
        intent_type: str = ""
        slot_schema: dict[str, Any] = {}

        def async_validate_slots(self, slots: dict[str, Any]) -> dict[str, Any]:
            return slots

    intent_mod._registered = []  # type: ignore[attr-defined]
    intent_mod.async_register = lambda hass, handler: intent_mod._registered.append(handler)  # type: ignore[attr-defined]
    intent_mod.Intent = _Intent  # type: ignore[attr-defined]
    intent_mod.IntentResponse = _IntentResponse  # type: ignore[attr-defined]
    intent_mod.IntentHandler = _IntentHandler  # type: ignore[attr-defined]

    helpers.config_validation = cv  # type: ignore[attr-defined]
    helpers.device_registry = dev_reg  # type: ignore[attr-defined]
    helpers.intent = intent_mod  # type: ignore[attr-defined]
    sys.modules["homeassistant.helpers"] = helpers
    sys.modules["homeassistant.helpers.config_validation"] = cv
    sys.modules["homeassistant.helpers.device_registry"] = dev_reg
    sys.modules["homeassistant.helpers.entity_platform"] = ent_plat
    sys.modules["homeassistant.helpers.intent"] = intent_mod

    # homeassistant.helpers.event
    ev = types.ModuleType("homeassistant.helpers.event")
    ev.async_track_time_interval = lambda hass, action, interval: (lambda: None)  # type: ignore[attr-defined]
    ev.async_track_state_change_event = lambda hass, entities, action: (lambda: None)  # type: ignore[attr-defined]
    sys.modules["homeassistant.helpers.event"] = ev

    # homeassistant.helpers.storage
    storage = types.ModuleType("homeassistant.helpers.storage")

    class Store:  # noqa: D101
        def __init__(self, hass: Any, version: int, key: str) -> None:
            self.hass = hass
            self.version = version
            self.key = key
            self._data: Any = None

        async def async_load(self) -> Any:
            return self._data

        async def async_save(self, data: Any) -> None:
            self._data = data

        def __class_getitem__(cls, item: Any) -> type[Store]:
            return cls

    storage.Store = Store  # type: ignore[attr-defined]
    sys.modules["homeassistant.helpers.storage"] = storage

    # homeassistant.util & homeassistant.util.dt
    util = types.ModuleType("homeassistant.util")
    dt_mod = types.ModuleType("homeassistant.util.dt")
    dt_mod._now_override = None  # type: ignore[attr-defined]

    def _now() -> datetime:
        if dt_mod._now_override is not None:  # type: ignore[attr-defined]
            return dt_mod._now_override  # type: ignore[attr-defined]
        return datetime.now(timezone.utc)

    def _parse_datetime(value: str) -> datetime | None:
        try:
            return datetime.fromisoformat(value)
        except ValueError:
            return None

    dt_mod.now = _now  # type: ignore[attr-defined]
    dt_mod.parse_datetime = _parse_datetime  # type: ignore[attr-defined]
    dt_mod.as_local = lambda dt: dt  # type: ignore[attr-defined]
    util.dt = dt_mod  # type: ignore[attr-defined]
    sys.modules["homeassistant.util"] = util
    sys.modules["homeassistant.util.dt"] = dt_mod


_ensure_stubs()
