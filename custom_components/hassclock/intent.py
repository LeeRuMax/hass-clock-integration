"""Home Assistant Assist / Voice intent handlers for HassClock (EN, NL, DE, FR, ES)."""

from __future__ import annotations

from datetime import time as dt_time
from typing import Any

import voluptuous as vol

from homeassistant.core import HomeAssistant
from homeassistant.helpers import intent
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .coordinator import HassClockCoordinator

INTENT_SET_ALARM = "HassClockSetAlarm"
INTENT_NEXT_ALARM = "HassClockNextAlarm"
INTENT_SNOOZE = "HassClockSnooze"
INTENT_DISMISS = "HassClockDismiss"
INTENT_SKIP_NEXT = "HassClockSkipNext"

_SPEECH: dict[str, dict[str, str]] = {
    "en": {
        "no_clock": "No HassClock alarm clock is configured yet.",
        "set_ok": "Alarm for {name} set to {time}.",
        "next_ok": "The next alarm for {name} is at {time}.",
        "next_none": "No upcoming alarm is scheduled for {name}.",
        "snooze_ok": "Snoozed the alarm for {name}.",
        "dismiss_ok": "Dismissed the alarm for {name}.",
        "skip_ok": "Skipped the next alarm for {name}.",
    },
    "nl": {
        "no_clock": "Er is nog geen HassClock-wekker ingesteld.",
        "set_ok": "De wekker van {name} staat nu op {time}.",
        "next_ok": "De volgende wekker van {name} gaat om {time}.",
        "next_none": "Er staat geen volgende wekker gepland voor {name}.",
        "snooze_ok": "De wekker van {name} is gesluimerd.",
        "dismiss_ok": "De wekker van {name} is uitgezet.",
        "skip_ok": "De volgende wekker van {name} wordt overgeslagen.",
    },
    "de": {
        "no_clock": "Es ist noch kein HassClock-Wecker eingerichtet.",
        "set_ok": "Der Wecker für {name} wurde auf {time} gestellt.",
        "next_ok": "Der nächste Wecker für {name} klingelt um {time}.",
        "next_none": "Für {name} ist kein nächster Wecker geplant.",
        "snooze_ok": "Der Wecker für {name} wurde in den Schlummermodus versetzt.",
        "dismiss_ok": "Der Wecker für {name} wurde ausgeschaltet.",
        "skip_ok": "Der nächste Wecker für {name} wird übersprungen.",
    },
    "fr": {
        "no_clock": "Aucun réveil HassClock n'est encore configuré.",
        "set_ok": "Le réveil de {name} est réglé sur {time}.",
        "next_ok": "Le prochain réveil de {name} est prévu à {time}.",
        "next_none": "Aucun prochain réveil n'est programmé pour {name}.",
        "snooze_ok": "Le réveil de {name} a été reporté.",
        "dismiss_ok": "Le réveil de {name} a été arrêté.",
        "skip_ok": "Le prochain réveil de {name} sera ignoré.",
    },
    "es": {
        "no_clock": "Todavía no hay ningún despertador HassClock configurado.",
        "set_ok": "La alarma de {name} se ha configurado a las {time}.",
        "next_ok": "La próxima alarma de {name} es a las {time}.",
        "next_none": "No hay ninguna alarma programada para {name}.",
        "snooze_ok": "La alarma de {name} se ha pospuesto.",
        "dismiss_ok": "La alarma de {name} se ha apagado.",
        "skip_ok": "Se omitirá la próxima alarma de {name}.",
    },
}


def _lang_code(language: str | None) -> str:
    code = (language or "en").lower().split("-")[0].split("_")[0]
    return code if code in _SPEECH else "en"


def _say(language: str | None, key: str, **kwargs: Any) -> str:
    template = _SPEECH[_lang_code(language)][key]
    return template.format(**kwargs)


def _match_coordinator(
    hass: HomeAssistant, name_hint: str | None, prefer_ringing: bool = False
) -> HassClockCoordinator | None:
    entries: dict[str, HassClockCoordinator] = hass.data.get(DOMAIN, {})
    if not entries:
        return None
    coords = list(entries.values())
    if name_hint:
        q = name_hint.strip().lower()
        for c in coords:
            if c.name.lower() == q or q in c.name.lower():
                return c
    if prefer_ringing:
        for c in coords:
            if c.is_ringing:
                return c
    # Prefer coordinator with an upcoming alarm, otherwise first entry
    with_next = [c for c in coords if c.next_alarm_dt is not None]
    if with_next:
        with_next.sort(key=lambda c: c.next_alarm_dt)  # type: ignore[arg-type, return-value]
        return with_next[0]
    return coords[0]


async def async_setup_intents(hass: HomeAssistant) -> None:
    """Register HassClock Assist / Voice intents."""
    intent.async_register(hass, HassClockSetAlarmIntent())
    intent.async_register(hass, HassClockNextAlarmIntent())
    intent.async_register(hass, HassClockSnoozeIntent())
    intent.async_register(hass, HassClockDismissIntent())
    intent.async_register(hass, HassClockSkipNextIntent())


class HassClockSetAlarmIntent(intent.IntentHandler):
    """Set or create a HassClock alarm via voice."""

    intent_type = INTENT_SET_ALARM
    description = "Set or create a HassClock alarm for a given hour and minute."
    slot_schema = {
        vol.Required("hour"): vol.All(vol.Coerce(int), vol.Range(min=0, max=23)),
        vol.Optional("minute", default=0): vol.All(vol.Coerce(int), vol.Range(min=0, max=59)),
        vol.Optional("name"): str,
        vol.Optional("label"): str,
    }

    async def async_handle(self, intent_obj: intent.Intent) -> intent.IntentResponse:
        slots = self.async_validate_slots(intent_obj.slots)
        hour = int(slots["hour"]["value"])
        minute = int(slots.get("minute", {}).get("value", 0))
        name_hint = slots.get("name", {}).get("value")
        label = slots.get("label", {}).get("value") or ""

        resp = intent_obj.create_response()
        coord = _match_coordinator(intent_obj.hass, name_hint)
        if not coord:
            resp.async_set_speech(_say(intent_obj.language, "no_clock"))
            return resp

        if coord.is_companion:
            await coord.async_queue_command(
                {
                    "type": "create_alarm",
                    "hour": hour,
                    "minute": minute,
                    "days": [],
                    "label": label,
                    "enabled": True,
                }
            )
        else:
            await coord.async_set_standalone_time(dt_time(hour, minute))
            if not coord.standalone_enabled:
                await coord.async_set_standalone_enabled(True)

        resp.async_set_speech(
            _say(intent_obj.language, "set_ok", name=coord.name, time=f"{hour:02d}:{minute:02d}")
        )
        return resp


class HassClockNextAlarmIntent(intent.IntentHandler):
    """Ask when the next HassClock alarm is scheduled."""

    intent_type = INTENT_NEXT_ALARM
    description = "Report the time of the next scheduled HassClock alarm."
    slot_schema = {vol.Optional("name"): str}

    async def async_handle(self, intent_obj: intent.Intent) -> intent.IntentResponse:
        slots = self.async_validate_slots(intent_obj.slots)
        name_hint = slots.get("name", {}).get("value")
        resp = intent_obj.create_response()
        coord = _match_coordinator(intent_obj.hass, name_hint)
        if not coord:
            resp.async_set_speech(_say(intent_obj.language, "no_clock"))
            return resp

        if coord.next_alarm_dt is None:
            resp.async_set_speech(_say(intent_obj.language, "next_none", name=coord.name))
            return resp

        local_dt = (
            dt_util.as_local(coord.next_alarm_dt)
            if hasattr(dt_util, "as_local")
            else coord.next_alarm_dt
        )
        resp.async_set_speech(
            _say(
                intent_obj.language,
                "next_ok",
                name=coord.name,
                time=local_dt.strftime("%H:%M"),
            )
        )
        return resp


class HassClockSnoozeIntent(intent.IntentHandler):
    """Snooze a ringing HassClock alarm via voice."""

    intent_type = INTENT_SNOOZE
    description = "Snooze the active or specified HassClock alarm."
    slot_schema = {vol.Optional("name"): str}

    async def async_handle(self, intent_obj: intent.Intent) -> intent.IntentResponse:
        slots = self.async_validate_slots(intent_obj.slots)
        name_hint = slots.get("name", {}).get("value")
        resp = intent_obj.create_response()
        coord = _match_coordinator(intent_obj.hass, name_hint, prefer_ringing=True)
        if not coord:
            resp.async_set_speech(_say(intent_obj.language, "no_clock"))
            return resp
        await coord.async_snooze()
        resp.async_set_speech(_say(intent_obj.language, "snooze_ok", name=coord.name))
        return resp


class HassClockDismissIntent(intent.IntentHandler):
    """Dismiss a ringing HassClock alarm via voice."""

    intent_type = INTENT_DISMISS
    description = "Dismiss or stop the active or specified HassClock alarm."
    slot_schema = {vol.Optional("name"): str}

    async def async_handle(self, intent_obj: intent.Intent) -> intent.IntentResponse:
        slots = self.async_validate_slots(intent_obj.slots)
        name_hint = slots.get("name", {}).get("value")
        resp = intent_obj.create_response()
        coord = _match_coordinator(intent_obj.hass, name_hint, prefer_ringing=True)
        if not coord:
            resp.async_set_speech(_say(intent_obj.language, "no_clock"))
            return resp
        await coord.async_dismiss()
        resp.async_set_speech(_say(intent_obj.language, "dismiss_ok", name=coord.name))
        return resp


class HassClockSkipNextIntent(intent.IntentHandler):
    """Skip the next occurrence of a HassClock alarm via voice."""

    intent_type = INTENT_SKIP_NEXT
    description = "Skip the next scheduled occurrence of a HassClock alarm."
    slot_schema = {vol.Optional("name"): str}

    async def async_handle(self, intent_obj: intent.Intent) -> intent.IntentResponse:
        slots = self.async_validate_slots(intent_obj.slots)
        name_hint = slots.get("name", {}).get("value")
        resp = intent_obj.create_response()
        coord = _match_coordinator(intent_obj.hass, name_hint)
        if not coord:
            resp.async_set_speech(_say(intent_obj.language, "no_clock"))
            return resp
        await coord.async_skip_next()
        resp.async_set_speech(_say(intent_obj.language, "skip_ok", name=coord.name))
        return resp
