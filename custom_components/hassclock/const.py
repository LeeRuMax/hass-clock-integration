"""Constants for the HassClock Home Assistant integration."""

from __future__ import annotations

DOMAIN = "hassclock"
VERSION = "0.4.0"

# Modes: both work completely standalone AND complement each other bidirectionally
MODE_COMPANION = "companion"    # Syncs bidirectionally with HassClock Android app via webhook
MODE_STANDALONE = "standalone"  # Runs full 3-phase smart alarm clock natively inside Home Assistant

# Config keys
CONF_MODE = "mode"
CONF_NAME = "name"
CONF_WEBHOOK_ID = "webhook_id"
CONF_PERSON_ENTITY = "person_entity"

# Standalone alarm config keys
CONF_ALARM_TIME = "alarm_time"
CONF_DAYS = "days"
CONF_LIGHTS = "lights"
CONF_PRE_ALARM_MINUTES = "pre_alarm_minutes"
CONF_MEDIA_PLAYER = "media_player"
CONF_MEDIA_URI = "media_uri"
CONF_MEDIA_TITLE = "media_title"
CONF_MEDIA_TYPE = "media_type"
CONF_TARGET_VOLUME = "target_volume"
CONF_VOLUME_RAMP_SECONDS = "volume_ramp_seconds"
CONF_SNOOZE_MINUTES = "snooze_minutes"
CONF_MAX_SNOOZES = "max_snoozes"
CONF_ESCALATION_MINUTES = "escalation_minutes"
CONF_TTS_ENTITY = "tts_entity"
CONF_ASSIST_SATELLITE = "assist_satellite"
CONF_TTS_MESSAGE = "tts_message"
CONF_TTS_DELAY_SECONDS = "tts_delay_seconds"
CONF_WORKDAY_ENTITY = "workday_entity"
CONF_SKIP_CONDITION_ENTITY = "skip_condition_entity"
CONF_SKIP_CONDITION_STATE = "skip_condition_state"
CONF_WEATHER_TEMP_ENTITY = "weather_temp_entity"
CONF_FROST_THRESHOLD = "frost_threshold"
CONF_FROST_OFFSET_MINUTES = "frost_offset_minutes"
CONF_PRE_SCRIPT = "pre_script"
CONF_MAIN_SCRIPT = "main_script"
CONF_PHYSICAL_BUTTON_ENTITY = "physical_button_entity"
CONF_PHYSICAL_BUTTON_SINGLE = "physical_button_single"
CONF_PHYSICAL_BUTTON_DOUBLE = "physical_button_double"
CONF_PHYSICAL_BUTTON_LONG = "physical_button_long"

# Alarm statuses & phases
STATUS_IDLE = "idle"
STATUS_PRE_ALARM = "pre_alarm"
STATUS_RINGING = "ringing"
STATUS_SNOOZED = "snoozed"
STATUS_DISMISSED = "dismissed"
STATUS_SKIPPED = "skipped"

PHASE_NONE = "none"
PHASE_PRE_ALARM = "pre_alarm"
PHASE_MAIN_ALARM = "main_alarm"
PHASE_ESCALATION = "escalation"

# Home Assistant events fired by this integration
EVENT_HASSCLOCK_ALARM = "hassclock_alarm"          # Outbound to HA automations / Node-RED
EVENT_HASSCLOCK_ACTION = "hassclock_alarm_action"  # Inbound to HassClock Android WS listener while ringing

# Lovelace custom card URL
CARD_URL_BASE = "/hassclock_static"
CARD_FILENAME = "hassclock-card.js"
CARD_URL = f"{CARD_URL_BASE}/{CARD_FILENAME}?v={VERSION}"

# Default standalone sunrise RGB stops (deep red -> warm amber)
SUNRISE_RGB_STOPS: tuple[tuple[int, int, int], ...] = (
    (255, 0, 0),
    (255, 77, 0),
    (255, 103, 0),
    (255, 129, 0),
    (255, 167, 0),
)

PLATFORMS: tuple[str, ...] = (
    "sensor",
    "binary_sensor",
    "switch",
    "time",
    "button",
)

STORAGE_VERSION = 1
