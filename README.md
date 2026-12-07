# HassClock for Home Assistant

[![Validate](https://github.com/LeeRuMax/hass-clock-integration/actions/workflows/validate.yml/badge.svg)](https://github.com/LeeRuMax/hass-clock-integration/actions/workflows/validate.yml)
[![HACS Custom](https://img.shields.io/badge/HACS%20%2F%20Marketplace-Custom-41BDF5.svg)](https://github.com/LeeRuMax/hass-clock-integration)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A **dual-mode, mutually complementary** smart alarm clock integration for Home Assistant — with a built-in custom Lovelace dashboard card (`custom:hassclock-card`), native **Home Assistant Voice / Assist** intents, and **5 built-in languages** (English, Dutch, German, French, Spanish).

Designed to pair seamlessly with the open-source Android app **[HassClock (`LeeRuMax/hass-clock`)](https://github.com/LeeRuMax/hass-clock)** — while **both parts also work 100% independently**!

<p align="center">
  <img src="docs/screenshots/card-overview-dark.png" alt="HassClock Lovelace card in dark mode showing Phone Companion and Standalone HA alarm" width="420" />
  <img src="docs/screenshots/card-ringing-light.png" alt="HassClock Lovelace card in light mode showing live ringing Snooze/Dismiss banner" width="420" />
</p>

---

## Table of Contents
1. [How HassClock Works (3 Ways to Use It)](#how-hassclock-works-3-ways-to-use-it)
2. [Installation](#installation)
3. [Mode 1 — Phone Companion (Paired with Android App)](#mode-1--phone-companion-paired-with-android-app)
4. [Mode 2 — Standalone Home Assistant Alarm (No App Required)](#mode-2--standalone-home-assistant-alarm-no-app-required)
5. [Custom Lovelace Card (`custom:hassclock-card`)](#custom-lovelace-card-customhassclock-card)
6. [Home Assistant Voice & Assist](#home-assistant-voice--assist)
7. [Entities, Events & Services](#entities-events--services)
8. [Automation & Node-RED Recipes](#automation--node-red-recipes)
9. [Supported Languages](#supported-languages)
10. [FAQ & Troubleshooting](#faq--troubleshooting)

---

## How HassClock Works (3 Ways to Use It)

Both **[HassClock Android](https://github.com/LeeRuMax/hass-clock)** and **HassClock for Home Assistant** (`LeeRuMax/hass-clock-integration`) stand completely on their own — and unlock bidirectional dashboard & voice control when paired together:

| Capability | Android App Only ([`hass-clock`](https://github.com/LeeRuMax/hass-clock)) | HA Integration Only (`hass-clock-integration`) | Paired Together (Best of Both) |
| --- | :---: | :---: | :---: |
| Works offline / on vacation (local phone alarm + DND off) | Yes | — | Yes |
| Direct HA wake-up lights, Music Assistant, Spotify & NFC | Yes | — | Yes |
| 3-phase smart alarm natively inside Home Assistant | — | Yes | Yes |
| Native HA entities (`switch.*`, `time.*`, `sensor.*`, `binary_sensor.*`) | — | Yes | Yes (auto-synced per phone alarm!) |
| Built-in Lovelace card (`custom:hassclock-card`) | — | Yes | Yes (edit phone & HA alarms!) |
| Edit phone alarms from HA dashboards & automations | — | — | **Yes (bidirectional webhook)** |
| Works for non-admin HA household members | Yes | Yes | **Yes (native HA webhook)** |
| Home Assistant Voice / Assist intents & `assist_satellite` | — | Yes | Yes |

> **100% Backwards-Compatible:** Already using [HassClock Android](https://github.com/LeeRuMax/hass-clock) without this integration? Nothing breaks — direct HA control, `input_datetime` next-alarm sync, and custom webhooks continue to work unchanged.

---

## Installation

### Option 1 — Home Assistant Marketplace (HA 2026.11+) / HACS (Recommended)
1. Open **Marketplace** (or **HACS**) → **Custom repositories**.
2. Add `https://github.com/LeeRuMax/hass-clock-integration` with category **Integration**.
3. Install **HassClock** and restart Home Assistant.
4. Go to **Settings → Devices & Services → Add Integration → HassClock**.

### Option 2 — Manual
1. Copy `custom_components/hassclock` from this repository into `/config/custom_components/hassclock`.
2. Restart Home Assistant.
3. Go to **Settings → Devices & Services → Add Integration → HassClock**.

The custom Lovelace card (`custom:hassclock-card`) is **automatically served and registered** on startup — you do *not* need to manually add a Lovelace resource.

---

## Mode 1 — Phone Companion (Paired with Android App)

Requires **[HassClock Android `v0.5.5+` (recommended `v0.6.0+`)](https://github.com/LeeRuMax/hass-clock/releases)**.

### Setup (2 minutes)
1. In Home Assistant: **Settings → Devices & Services → Add Integration → HassClock → HassClock Phone Companion**.
2. Enter the device or person name (e.g. `Alex`) and optionally select their `person.*` entity.
3. Open the newly created device and copy the value of **`sensor.hassclock_<name>_companion_webhook_id`** (e.g. `hassclock_a1b2c3...`).
4. In the **HassClock** Android app: open **Settings → HA Companion Webhook**, paste the webhook ID (or full `https://.../api/webhook/...` URL) and tap **OK**.
5. Done! All alarms on the phone immediately appear in Home Assistant as native `switch.*` and `time.*` entities and in `custom:hassclock-card`.

### How Bidirectional Sync Works
- **Phone → Home Assistant:** Whenever you change an alarm, open the app, or an alarm transitions (`pre_alarm`, `ringing`, `snoozed`, `dismissed`, `bedtime_on`, `bedtime_off`), the phone POSTs to your native HA webhook. HA updates all entities and fires the official `hassclock_alarm` bus event.
- **Home Assistant → Phone:** When you toggle an alarm, change its time, skip the next occurrence, or create/delete an alarm in HA (via dashboard card, Voice, or automation), HA applies an immediate optimistic update and queues the command. The phone picks it up on its next sync (every 15 minutes, when opened, or immediately via `hassclock_alarm_action` while ringing for instant Snooze/Dismiss!) and confirms back to HA.
- **Non-Admin Safe:** Because pairing uses a native Home Assistant **Webhook**, non-admin household members get full bidirectional sync and HA event triggers without needing admin tokens.

---

## Mode 2 — Standalone Home Assistant Alarm (No App Required)

Create as many independent smart alarms as you like (e.g. *Guest Room*, *Kids Room*, *Bedroom*):

1. Go to **Settings → Devices & Services → Add Integration → HassClock → Standalone Home Assistant Alarm**.
2. Configure the alarm time, repeat days, wake-up lights, sunrise duration, speaker (`media_player`), alarm sound (pick visually in the card from **Music Assistant**, **Spotify**, **Radio Browser**, or **local `/media` audio files** — **no Music Assistant required!**), target volume, and optional `person.*` / `binary_sensor.workday_sensor` gates.
3. Click **Configure** on the entry at any time to fine-tune:
   - **Phase 1 — Pre-alarm Sunrise:** Smooth 5-stop deep-red → warm-amber RGB ramp (or 2200 K → 4000 K Kelvin ramp on color-temp lights) + optional `pre_script`.
   - **Phase 2 — Main Alarm:** Soft volume fade-in on **any** HA `media_player` (Google Cast, Sonos, ESPHome, Apple TV, VLC, DLNA — **Music Assistant is completely optional**, and automatically used when available, while local HA `/media` files play natively via `media_player.play_media`), optional `main_script`, and optional delayed voice briefing via **`tts.speak`** or **`assist_satellite.announce`**.
   - **Phase 3 — Anti-Oversleep Escalation:** After *N* minutes of ringing without dismissal, pushes lights to 100% brightness and boosts speaker volume.
   - **Smart Condition Gates:** Skip automatically when the linked person is away, on non-workdays, or whenever a custom condition entity matches a state (e.g. `input_select.house_mode = Holiday,Away`).
   - **Frost Early-Wake Offset:** Link any outdoor temperature sensor; if temperature is at or below your threshold (e.g. `0 °C`), the alarm automatically wakes you *N* minutes earlier (e.g. 15 minutes for scraping the windshield).
   - **10-Second Test Button:** Press `button.hassclock_<name>_test_alarm` (or click **Test alarm (10s)** in the card) to verify playback and auto-stop after 10 seconds.

---

## Custom Lovelace Cards (5 Dedicated Cards)

`hass-clock-integration` automatically registers **5 separate, independent Lovelace cards** (all 5-language localized in EN, NL, DE, FR, ES with visual card editors) — pick only the cards you want on each dashboard:

| Card | Type | Built on HA Native + HassClock |
| --- | --- | --- |
| **HassClock Alarms** | `custom:hassclock-card` | Full alarm list, mobile-safe inline time stepper, **expandable full settings editor** (speaker, volume, **visual Media Browser** for Music Assistant / Spotify / local HA `/media` files / Radio Browser / Phone ringtone, wake-up lights, sunrise duration, repeat days, snooze, skip condition, ring/dismiss actions), **device physical-button settings**, ringing Snooze/Dismiss banner, and + Add / Test alarm. |
| **HassClock Bedtime Routine** | `custom:hassclock-bedtime-card` | Live **Sleep Mode ON/OFF** button, schedule overview (`23:00 → 07:00`, sleep duration, days, schedule switch), and expandable full **Bedtime Settings** drawer (times, days, synced wake alarm, phone sleep effects, Samsung Modes & Routines bridge, HA bedtime/wake actions, sleep sound & auto-stop timer). |
| **HassClock Timers** | `custom:hassclock-timers-card` | Controls **all native Home Assistant `timer.*` entities** directly (`start`, `pause`, `+1m`, `cancel`, quick presets) **and** shows synced HassClock phone timers side by side. |
| **HassClock World Clock** | `custom:hassclock-worldclock-card` | Auto-discovers **native HA `worldclock` sensors**, synced cities from HassClock Android, and custom IANA timezones, with live day/night icon, offset, and `+ Add city` sync. |
| **HassClock Stopwatch** | `custom:hassclock-stopwatch-card` | Smooth centisecond stopwatch with lap/split table — works 100% standalone or synced with HassClock Android. |

<p align="center">
  <img src="docs/screenshots/card-settings-drawer-dark.png" alt="Full inline alarm settings editor (speaker, volume, wake-up lights, actions)" width="420" />
  <img src="docs/screenshots/card-bedtime-dark.png" alt="HassClock Bedtime Routine card with Sleep Mode toggle and schedule editor" width="420" />
</p>
<p align="center">
  <img src="docs/screenshots/card-timers-dark.png" alt="HassClock Timers card controlling native HA timer entities and phone timers" width="420" />
  <img src="docs/screenshots/card-worldclock-dark.png" alt="HassClock World Clock card" width="420" />
</p>
<p align="center">
  <img src="docs/screenshots/card-stopwatch-dark.png" alt="HassClock Stopwatch card with lap splits" width="420" />
</p>

### Adding Any Card (Visual Editor)
1. Open any Home Assistant dashboard → **Edit dashboard** → **Add card**.
2. Search for **HassClock** — choose **HassClock Alarms**, **HassClock Bedtime Routine**, **HassClock Timers**, **HassClock World Clock**, or **HassClock Stopwatch**.
3. Zero YAML required: every card auto-discovers its entities!

### `custom:hassclock-card` (Alarms) Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `string` | **Required** | `custom:hassclock-card` |
| `title` | `string` | `"HassClock"` | Header title. Set to `""` to hide the header. |
| `entities` | `list[string]` | `[]` | Specific `sensor.hassclock_*_status` entities to display. Leave empty to auto-discover all HassClock devices. |
| `compact` | `boolean` | `false` | Tighter padding and smaller font size for mobile or dense dashboards. |
| `show_add_button` | `boolean` | `true` | Show the **+ Add alarm to phone** inline form (with weekday picker) on Phone Companion devices. |
| `show_skip_button` | `boolean` | `true` | Show the 1-tap **Skip next** icon button on each alarm row. |
| `show_test_button` | `boolean` | `true` | Show the **Test alarm (10s)** button on Standalone HA alarms. |
| `show_meta` | `boolean` | `true` | Show repeat days, label, speaker name, and sunrise icon under each alarm time. |
| `show_delete_button` | `boolean` | `false` | Show a trash button on Phone Companion alarms to delete them from HA. |

### YAML Examples (All 5 Cards)

**Alarms (zero-config auto-discovery with full settings editing):**
```yaml
type: custom:hassclock-card
title: Alarm Clocks
```

**Bedtime Routine (Sleep Mode toggle, schedule, phone effects & HA actions):**
```yaml
type: custom:hassclock-bedtime-card
title: Bedtime Routine
```

**Timers (native HA `timer.*` + synced phone timers + quick presets):**
```yaml
type: custom:hassclock-timers-card
title: Timers
show_phone_timers: true
show_presets: true
```

**World Clock (native HA `worldclock` + synced phone cities + extra IANA zones):**
```yaml
type: custom:hassclock-worldclock-card
title: World Clock
cities:
  - Europe/London
  - America/New_York
  - Asia/Tokyo
```

**Stopwatch (standalone or synced):**
```yaml
type: custom:hassclock-stopwatch-card
title: Stopwatch
```

---

## Home Assistant Voice & Assist

HassClock integrates with **Home Assistant Voice / Assist** in three complementary ways:

### 1. Built-in Assist Intents (No LLM Required!)
The integration automatically registers 5 native Home Assistant intents with localized spoken responses in **EN, NL, DE, FR, and ES**:
- `HassClockSetAlarm` — set or create an alarm for a given hour & minute
- `HassClockNextAlarm` — ask when the next alarm will ring
- `HassClockSnooze` — snooze an active alarm
- `HassClockDismiss` — stop/dismiss an active alarm
- `HassClockSkipNext` — skip the next scheduled alarm

To activate voice phrases in your language, copy the matching file from [`docs/voice/custom_sentences/`](docs/voice/custom_sentences/) into `/config/custom_sentences/<lang>/hassclock.yaml` and restart Home Assistant (or reload Conversation):

| Language | File | Example Phrases |
| --- | --- | --- |
| English | [`en/hassclock.yaml`](docs/voice/custom_sentences/en/hassclock.yaml) | *"Set my alarm for 7:30"*, *"When is my next alarm?"*, *"Snooze my alarm"*, *"Skip tomorrow's alarm"* |
| Nederlands | [`nl/hassclock.yaml`](docs/voice/custom_sentences/nl/hassclock.yaml) | *"Zet mijn wekker op 7 uur 30"*, *"Hoe laat gaat mijn volgende wekker?"*, *"Sluimer mijn wekker"*, *"Sla de wekker van morgen over"* |
| Deutsch | [`de/hassclock.yaml`](docs/voice/custom_sentences/de/hassclock.yaml) | *"Stelle meinen Wecker auf 7 Uhr 30"*, *"Wann klingelt mein nächster Wecker?"*, *"Wecker schlummern"* |
| Français | [`fr/hassclock.yaml`](docs/voice/custom_sentences/fr/hassclock.yaml) | *"Règle mon réveil à 7 heures 30"*, *"Quand est mon prochain réveil ?"*, *"Répéter le réveil"* |
| Español | [`es/hassclock.yaml`](docs/voice/custom_sentences/es/hassclock.yaml) | *"Pon mi alarma a las 7 y 30"*, *"¿Cuándo es mi próxima alarma?"*, *"Posponer la alarma"* |

### 2. LLM Conversation Agents (OpenAI / Mistral / Ollama / Gemini)
Expose your HassClock entities (`switch.hassclock_*`, `time.hassclock_*`, `sensor.hassclock_*_next_alarm`, `button.hassclock_*`) under **Settings → Voice Assistants → Expose**. LLM-backed assistants immediately understand natural questions like *"Am I supposed to wake up before 8 tomorrow?"* or *"Turn off the guest room alarm"*.

### 3. Assist Satellite Announcements (HA Voice PE / ESPHome)
In Standalone HA Alarm options, select any `assist_satellite.*` entity under **Assist Satellite** + enter a message such as `Good morning {name}, it is {time}.` to announce your morning greeting directly through Home Assistant Voice PE or ESPHome voice satellites.

---

## Entities, Events & Services

### Entities Created per Device
| Entity | Mode | Description |
| --- | --- | --- |
| `sensor.hassclock_<name>_status` | Both | `idle`, `pre_alarm`, `ringing`, `snoozed`, `dismissed`, `skipped` (attributes include full `alarms[]`, `next_alarm`, `pending_commands`, `last_sync`, `dynamic_offset_minutes`). |
| `sensor.hassclock_<name>_next_alarm` | Both | Timestamp of the next alarm trigger. |
| `sensor.hassclock_<name>_active_phase` | Both | `none`, `pre_alarm`, `main_alarm`, `escalation`. |
| `sensor.hassclock_<name>_snooze_count` | Both | Number of snoozes in the current wake session. |
| `binary_sensor.hassclock_<name>_ringing` | Both | `on` while the alarm is actively ringing. |
| `button.hassclock_<name>_snooze` / `_dismiss` / `_skip_next` | Both | One-press control buttons. |
| `sensor.hassclock_<name>_companion_webhook_id` | Companion | Diagnostic sensor holding the webhook ID to paste into the Android app. |
| `binary_sensor.hassclock_<name>_bedtime_mode` | Companion | Read-only mirror of Android Bedtime / Sleep Mode state. |
| `switch.hassclock_<name>_bedtime_mode` | Both | Bidirectional Sleep / Bedtime mode toggle switch (full bedtime config in attributes). |
| `switch.hassclock_<name>_alarm_*` & `time.hassclock_<name>_*_time` | Companion | Dynamically created & removed to mirror every alarm on the phone! |
| `switch.hassclock_<name>_alarm` & `time.hassclock_<name>_time` | Standalone | Master enable switch and alarm time picker. |
| `button.hassclock_<name>_test_alarm` | Standalone | Plays a 10-second audio test and stops automatically. |

### Event: `hassclock_alarm`
Fired on the Home Assistant event bus for both Companion phones and Standalone HA alarms on every lifecycle transition:
- `event`: `pre_alarm`, `ringing`, `snoozed`, `dismissed`, `bedtime_on`, `bedtime_off`
- Payload fields: `entry_id`, `name`, `mode`, `event`, `person`, `device_name`, `alarm_id`, `next_alarm`, `bedtime_active`

### Services
| Service | Description |
| --- | --- |
| `hassclock.create_alarm` | Queue a new alarm on a Companion phone (`entry_id`, `hour`, `minute`, `days`, `label`, `enabled`). |
| `hassclock.set_alarm` | Toggle, reschedule, rename, or skip an alarm (both modes). |
| `hassclock.delete_alarm` | Remove an alarm from a Companion phone (`entry_id`, `alarm_id`). |
| `hassclock.set_bedtime` | Toggle Sleep Mode on/off or update bedtime schedule, phone effects, HA actions & sleep sound (both modes). |
| `hassclock.update_settings` | Update device settings (physical HA button, person entity, DND off). |
| `hassclock.timer_action` | Start, pause, cancel, or delete synced companion phone timers. |
| `hassclock.world_clock_action` | Add or remove synced world clock cities. |
| `hassclock.stopwatch_action` | Start, pause, lap, or reset the HassClock stopwatch. |
| `hassclock.snooze` | Snooze an active alarm (also fires `hassclock_alarm_action` for live phone WS listeners). |
| `hassclock.dismiss` | Dismiss an active alarm. |
| `hassclock.test_alarm` | Run a 10-second audio test on a Standalone alarm. |

---

## Automation & Node-RED Recipes

### Turn on coffee machine when any HassClock alarm is dismissed
```yaml
alias: Morning coffee on alarm dismiss
trigger:
  - platform: event
    event_type: hassclock_alarm
    event_data:
      event: dismissed
action:
  - service: switch.turn_on
    target:
      entity_id: switch.coffee_machine
```

### Turn off phone Do Not Disturb for the person whose alarm rings (HA Companion App)
```yaml
alias: Disable DND when Alex's alarm rings
trigger:
  - platform: event
    event_type: hassclock_alarm
    event_data:
      event: ringing
      person: person.alex
action:
  - service: notify.mobile_app_alex_phone
    data:
      message: command_dnd
      data:
        command: "off"
```

### Node-RED
Add a **Home Assistant `events: all`** (`server-events`) node with Event Type `hassclock_alarm`. Inspect `msg.payload.event.event` (`"ringing"`, `"dismissed"`, `"pre_alarm"`, etc.) and `msg.payload.event.person`.

---

## Supported Languages

Both **HassClock for Home Assistant** (config flow, options, Lovelace card, card editor, Voice intents, custom sentences) and **[HassClock Android `v0.6.0+`](https://github.com/LeeRuMax/hass-clock)** are fully translated into **5 languages**:

- **English** (`en` — default)
- **Nederlands** (`nl`)
- **Deutsch** (`de`)
- **Français** (`fr`)
- **Español** (`es`)

---

## FAQ & Troubleshooting

- **I don't see `custom:hassclock-card` in the card picker after installing.**
  Hard-refresh your browser (`Ctrl+Shift+R` / clear HA app cache) after restarting Home Assistant. The card is auto-served from `/hassclock_static/hassclock-card.js`.
- **I edited a phone alarm in Home Assistant — how fast does it reach my phone?**
  Changes sync immediately the next time the phone checks in (every 15 minutes in the background, instantly whenever you open HassClock, and immediately on any alarm event). A small amber `1 queued` badge stays visible on the card until the phone confirms back.
- **Does a non-admin Home Assistant user work?**
  Yes! Both the HassClock Android app (`v0.5.2+`) and this integration's webhook pairing work 100% for non-admin users.
- **Do I need the Android app to use this integration (or vice versa)?**
  No — both work completely independently.

---

## Credits & License

Inspired by smart-alarm concepts from the Home Assistant community (including sunrise ramps, condition gates, and weather-based early wake offsets seen in projects like [ha-smart-wake](https://github.com/vitals5/ha-smart-wake)), built from scratch as a clean-room dual-mode integration for [HassClock](https://github.com/LeeRuMax/hass-clock).

Licensed under the [MIT License](LICENSE).
