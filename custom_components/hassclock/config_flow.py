"""Config & Options flow for HassClock (Companion Phone OR Standalone HA Alarm)."""

from __future__ import annotations

import secrets
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    CONF_ALARM_TIME,
    CONF_DAYS,
    CONF_ESCALATION_MINUTES,
    CONF_FROST_OFFSET_MINUTES,
    CONF_FROST_THRESHOLD,
    CONF_LIGHTS,
    CONF_MAIN_SCRIPT,
    CONF_MAX_SNOOZES,
    CONF_MEDIA_PLAYER,
    CONF_MEDIA_TYPE,
    CONF_MEDIA_URI,
    CONF_MODE,
    CONF_NAME,
    CONF_PERSON_ENTITY,
    CONF_PRE_ALARM_MINUTES,
    CONF_PRE_SCRIPT,
    CONF_SKIP_CONDITION_ENTITY,
    CONF_SKIP_CONDITION_STATE,
    CONF_SNOOZE_MINUTES,
    CONF_TARGET_VOLUME,
    CONF_TTS_DELAY_SECONDS,
    CONF_TTS_ENTITY,
    CONF_TTS_MESSAGE,
    CONF_VOLUME_RAMP_SECONDS,
    CONF_WEATHER_TEMP_ENTITY,
    CONF_WEBHOOK_ID,
    CONF_WORKDAY_ENTITY,
    DOMAIN,
    MODE_COMPANION,
    MODE_STANDALONE,
)


def _generate_webhook_id() -> str:
    return f"hassclock_{secrets.token_hex(16)}"


class HassClockConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for HassClock."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Step 1: choose Companion Phone or Standalone HA Alarm."""
        if user_input is not None:
            mode = user_input[CONF_MODE]
            if mode == MODE_STANDALONE:
                return await self.async_step_standalone()
            return await self.async_step_companion()

        schema = vol.Schema(
            {
                vol.Required(CONF_MODE, default=MODE_COMPANION): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[
                            selector.SelectOptionDict(
                                value=MODE_COMPANION,
                                label="HassClock Phone Companion (bidirectional app sync)",
                            ),
                            selector.SelectOptionDict(
                                value=MODE_STANDALONE,
                                label="Standalone Home Assistant Alarm (3-phase wake-up)",
                            ),
                        ],
                        mode=selector.SelectSelectorMode.LIST,
                    )
                )
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema)

    async def async_step_companion(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configure a HassClock Android phone companion device."""
        if user_input is not None:
            name = user_input[CONF_NAME].strip()
            webhook_id = _generate_webhook_id()
            return self.async_create_entry(
                title=f"{name} (Phone)",
                data={
                    CONF_MODE: MODE_COMPANION,
                    CONF_NAME: name,
                    CONF_PERSON_ENTITY: user_input.get(CONF_PERSON_ENTITY, ""),
                    CONF_WEBHOOK_ID: webhook_id,
                },
            )

        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default="Phone"): str,
                vol.Optional(CONF_PERSON_ENTITY, default=""): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="person")
                ),
            }
        )
        return self.async_show_form(step_id="companion", data_schema=schema)

    async def async_step_standalone(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configure a standalone 3-phase smart alarm clock natively inside Home Assistant."""
        if user_input is not None:
            name = user_input[CONF_NAME].strip()
            raw_time = str(user_input.get(CONF_ALARM_TIME, "07:00:00"))
            hhmm = ":".join(raw_time.split(":")[:2])
            days = [int(d) for d in (user_input.get(CONF_DAYS) or ["1", "2", "3", "4", "5"])]
            return self.async_create_entry(
                title=name,
                data={
                    CONF_MODE: MODE_STANDALONE,
                    CONF_NAME: name,
                    CONF_ALARM_TIME: hhmm,
                    CONF_DAYS: days,
                    CONF_LIGHTS: user_input.get(CONF_LIGHTS, []),
                    CONF_PRE_ALARM_MINUTES: int(user_input.get(CONF_PRE_ALARM_MINUTES, 15)),
                    CONF_MEDIA_PLAYER: user_input.get(CONF_MEDIA_PLAYER, ""),
                    CONF_MEDIA_URI: user_input.get(CONF_MEDIA_URI, ""),
                    CONF_MEDIA_TYPE: user_input.get(CONF_MEDIA_TYPE, "playlist"),
                    CONF_TARGET_VOLUME: float(user_input.get(CONF_TARGET_VOLUME, 0.45)),
                    CONF_VOLUME_RAMP_SECONDS: int(user_input.get(CONF_VOLUME_RAMP_SECONDS, 20)),
                    CONF_PERSON_ENTITY: user_input.get(CONF_PERSON_ENTITY, ""),
                    CONF_WORKDAY_ENTITY: user_input.get(CONF_WORKDAY_ENTITY, ""),
                    CONF_SNOOZE_MINUTES: 9,
                    CONF_MAX_SNOOZES: 3,
                    CONF_ESCALATION_MINUTES: 0,
                },
            )

        schema = vol.Schema(
            {
                vol.Required(CONF_NAME, default="Bedroom"): str,
                vol.Required(CONF_ALARM_TIME, default="07:00:00"): selector.TimeSelector(),
                vol.Optional(
                    CONF_DAYS, default=["1", "2", "3", "4", "5"]
                ): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[
                            selector.SelectOptionDict(value="1", label="Mon"),
                            selector.SelectOptionDict(value="2", label="Tue"),
                            selector.SelectOptionDict(value="3", label="Wed"),
                            selector.SelectOptionDict(value="4", label="Thu"),
                            selector.SelectOptionDict(value="5", label="Fri"),
                            selector.SelectOptionDict(value="6", label="Sat"),
                            selector.SelectOptionDict(value="7", label="Sun"),
                        ],
                        multiple=True,
                        mode=selector.SelectSelectorMode.DROPDOWN,
                    )
                ),
                vol.Optional(CONF_LIGHTS, default=[]): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="light", multiple=True)
                ),
                vol.Optional(CONF_PRE_ALARM_MINUTES, default=15): selector.NumberSelector(
                    selector.NumberSelectorConfig(min=0, max=60, step=1, mode="box")
                ),
                vol.Optional(CONF_MEDIA_PLAYER, default=""): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="media_player")
                ),
                vol.Optional(CONF_MEDIA_URI, default=""): str,
                vol.Optional(CONF_TARGET_VOLUME, default=0.45): selector.NumberSelector(
                    selector.NumberSelectorConfig(min=0.05, max=1.0, step=0.05, mode="slider")
                ),
                vol.Optional(CONF_PERSON_ENTITY, default=""): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="person")
                ),
                vol.Optional(CONF_WORKDAY_ENTITY, default=""): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="binary_sensor")
                ),
            }
        )
        return self.async_show_form(step_id="standalone", data_schema=schema)

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return HassClockOptionsFlow(config_entry)


class HassClockOptionsFlow(OptionsFlow):
    """Allow tuning standalone or companion options from the HA UI."""

    def __init__(self, entry: ConfigEntry) -> None:
        self._entry = entry

    def _cur(self, key: str, default: Any = "") -> Any:
        return self._entry.options.get(key, self._entry.data.get(key, default))

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(title="", data=user_input)

        if self._entry.data.get(CONF_MODE, MODE_COMPANION) == MODE_COMPANION:
            schema = vol.Schema(
                {
                    vol.Optional(
                        CONF_PERSON_ENTITY, default=self._cur(CONF_PERSON_ENTITY, "")
                    ): selector.EntitySelector(selector.EntitySelectorConfig(domain="person")),
                }
            )
            return self.async_show_form(step_id="init", data_schema=schema)

        schema = vol.Schema(
            {
                vol.Optional(
                    CONF_LIGHTS, default=self._cur(CONF_LIGHTS, [])
                ): selector.EntitySelector(
                    selector.EntitySelectorConfig(domain="light", multiple=True)
                ),
                vol.Optional(
                    CONF_PRE_ALARM_MINUTES, default=int(self._cur(CONF_PRE_ALARM_MINUTES, 15))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=0, max=60, step=1)),
                vol.Optional(
                    CONF_MEDIA_PLAYER, default=self._cur(CONF_MEDIA_PLAYER, "")
                ): selector.EntitySelector(selector.EntitySelectorConfig(domain="media_player")),
                vol.Optional(CONF_MEDIA_URI, default=self._cur(CONF_MEDIA_URI, "")): str,
                vol.Optional(
                    CONF_TARGET_VOLUME, default=float(self._cur(CONF_TARGET_VOLUME, 0.45))
                ): selector.NumberSelector(
                    selector.NumberSelectorConfig(min=0.05, max=1.0, step=0.05, mode="slider")
                ),
                vol.Optional(
                    CONF_VOLUME_RAMP_SECONDS, default=int(self._cur(CONF_VOLUME_RAMP_SECONDS, 20))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=0, max=120, step=5)),
                vol.Optional(
                    CONF_SNOOZE_MINUTES, default=int(self._cur(CONF_SNOOZE_MINUTES, 9))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=1, max=30, step=1)),
                vol.Optional(
                    CONF_MAX_SNOOZES, default=int(self._cur(CONF_MAX_SNOOZES, 3))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=0, max=10, step=1)),
                vol.Optional(
                    CONF_ESCALATION_MINUTES, default=int(self._cur(CONF_ESCALATION_MINUTES, 0))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=0, max=30, step=1)),
                vol.Optional(
                    CONF_WEATHER_TEMP_ENTITY, default=self._cur(CONF_WEATHER_TEMP_ENTITY, "")
                ): selector.EntitySelector(selector.EntitySelectorConfig(domain="sensor")),
                vol.Optional(
                    CONF_FROST_THRESHOLD, default=float(self._cur(CONF_FROST_THRESHOLD, 0.0))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=-15, max=10, step=0.5)),
                vol.Optional(
                    CONF_FROST_OFFSET_MINUTES, default=int(self._cur(CONF_FROST_OFFSET_MINUTES, 0))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=0, max=45, step=5)),
                vol.Optional(
                    CONF_TTS_ENTITY, default=self._cur(CONF_TTS_ENTITY, "")
                ): selector.EntitySelector(selector.EntitySelectorConfig(domain="tts")),
                vol.Optional(CONF_TTS_MESSAGE, default=self._cur(CONF_TTS_MESSAGE, "")): str,
                vol.Optional(
                    CONF_TTS_DELAY_SECONDS, default=int(self._cur(CONF_TTS_DELAY_SECONDS, 15))
                ): selector.NumberSelector(selector.NumberSelectorConfig(min=0, max=120, step=5)),
                vol.Optional(
                    CONF_SKIP_CONDITION_ENTITY, default=self._cur(CONF_SKIP_CONDITION_ENTITY, "")
                ): str,
                vol.Optional(
                    CONF_SKIP_CONDITION_STATE, default=self._cur(CONF_SKIP_CONDITION_STATE, "")
                ): str,
                vol.Optional(
                    CONF_PRE_SCRIPT, default=self._cur(CONF_PRE_SCRIPT, "")
                ): selector.EntitySelector(selector.EntitySelectorConfig(domain="script")),
                vol.Optional(
                    CONF_MAIN_SCRIPT, default=self._cur(CONF_MAIN_SCRIPT, "")
                ): selector.EntitySelector(selector.EntitySelectorConfig(domain="script")),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
