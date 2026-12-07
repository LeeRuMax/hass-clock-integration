# HassClock for Home Assistant

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://github.com/hacs/integration)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A **dual-mode, mutually complementary** smart alarm clock ecosystem for Home Assistant — with a built-in custom Lovelace dashboard card (`custom:hassclock-card`).

Both parts work **100% independently** *and* **complement each other bidirectionally** when paired:

| Mode | Needs Android App? | Needs Home Assistant? | What it does |
| --- | :---: | :---: | --- |
| **Standalone HA Alarm** | No | Yes | Full 3-phase smart alarm inside Home Assistant: sunrise light ramp, soft volume fade-in on any `media_player` (with automatic Music Assistant support), workday/person/skip-condition gates, frost-weather early-wake offset, delayed TTS briefing, anti-oversleep escalation, and a 10s Test button. |
| **Phone Companion** | Yes ([HassClock](https://github.com/LeeRuMax/hass-clock) `v0.5.5+`) | Yes | Creates a dedicated HA device per phone with a native HA webhook (works for non-admin users too!), exposes every phone alarm as native `switch.*` and `time.*` entities, fires `hassclock_alarm` bus events, and syncs edits made in HA dashboards right back to the phone. |
| **HassClock Android alone** | Yes | No | Works completely offline (e.g. on vacation), disables Do Not Disturb locally on Android when an alarm rings, and rings natively with phone fallback. |

---

## Built-in Custom Lovelace Card

`ha-hassclock` automatically registers **`custom:hassclock-card`** — no separate frontend resource setup required.

Features:
- **Zero-config auto-discovery** (or pick specific HassClock devices in the visual card editor)
- Shows both **Phone Companion** and **Standalone HA** alarms in one unified card
- **Live ringing banner** with one-tap **Snooze** and **Dismiss** buttons
- Inline **time editing**, **enable/disable toggles**, **Skip Next**, **+ Add alarm** (Phone Companion), and **Test alarm** (Standalone)
- Responsive dark/light theme using native Home Assistant CSS variables

### Minimal Dashboard YAML
```yaml
type: custom:hassclock-card
title: Alarm Clocks
```

Or add **HassClock** directly through the Home Assistant visual dashboard editor (**Add card → HassClock**).

---

## Installation

### Option 1 — HACS / Home Assistant Marketplace (Recommended)
1. Open **HACS** (or **Home Assistant Marketplace**) → **Custom repositories**.
2. Add `https://github.com/LeeRuMax/ha-hassclock` as category **Integration**.
3. Install **HassClock** and restart Home Assistant.
4. Go to **Settings → Devices & Services → Add Integration → HassClock**.

### Option 2 — Manual
1. Copy `custom_components/hassclock` into your Home Assistant `/config/custom_components/hassclock` directory.
2. Restart Home Assistant.
3. Add **HassClock** under **Settings → Devices & Services**.

---

## Pairing with HassClock Android (`v0.5.5+`)

1. In Home Assistant, add a **HassClock** integration entry and choose **Phone Companion**.
2. Open the newly created device and copy the value of `sensor.hassclock_<name>_webhook_id`.
3. In the **HassClock** Android app (**Settings → Home Assistant Companion Webhook**), paste that webhook ID (or full webhook URL).
4. Tap **Sync now**. Your phone's alarms immediately appear as native HA entities and in `custom:hassclock-card`.

Because pairing uses a native Home Assistant **Webhook** (`/api/webhook/<id>`), it works securely for **both admin and non-admin** household users without needing an admin long-lived token.

---

## Entities Created

### Shared (both modes)
- `sensor.hassclock_<name>_status` (`idle`, `pre_alarm`, `ringing`, `snoozed`, `dismissed`, `skipped`) — includes rich attributes (`alarms`, `entry_id`, `mode`, `pending_commands`, `last_sync`, `device_name`, `dynamic_offset_minutes`)
- `sensor.hassclock_<name>_next_alarm` (`timestamp`)
- `sensor.hassclock_<name>_active_phase` (`none`, `pre_alarm`, `main_alarm`, `escalation`)
- `sensor.hassclock_<name>_snooze_count`
- `binary_sensor.hassclock_<name>_ringing`
- `button.hassclock_<name>_snooze`
- `button.hassclock_<name>_dismiss`
- `button.hassclock_<name>_skip_next`

### Phone Companion additions
- `sensor.hassclock_<name>_webhook_id` (diagnostic)
- `binary_sensor.hassclock_<name>_bedtime`
- Dynamic `switch.*` and `time.*` entities for every alarm on the phone

### Standalone HA Alarm additions
- `switch.hassclock_<name>_alarm`
- `time.hassclock_<name>_time`
- `button.hassclock_<name>_test_alarm`

---

## Events & Automations

Whenever an alarm transitions state (either from a paired phone or from a standalone HA alarm), `ha-hassclock` fires a **`hassclock_alarm`** event on the Home Assistant event bus:

```yaml
trigger:
  - platform: event
    event_type: hassclock_alarm
    event_data:
      event: ringing
action:
  - service: script.morning_routine
```

Supported `event` values: `pre_alarm`, `ringing`, `snoozed`, `dismissed`, `bedtime_on`, `bedtime_off`.

Event payload fields: `entry_id`, `name`, `mode`, `event`, `person`, `device_name`, `alarm_id`, `next_alarm`, `bedtime_active`.

---

## Services

| Service | Description |
| --- | --- |
| `hassclock.create_alarm` | Queue a new alarm on a companion phone (`hour`, `minute`, `days`, `label`, `enabled`). |
| `hassclock.set_alarm` | Toggle, reschedule, rename, or skip an alarm (both companion & standalone). |
| `hassclock.delete_alarm` | Delete an alarm from a companion phone. |
| `hassclock.snooze` | Snooze an active alarm (also emits `hassclock_alarm_action` for live phone WS listeners). |
| `hassclock.dismiss` | Dismiss an active alarm. |
| `hassclock.test_alarm` | Trigger a 10-second test sequence on a standalone alarm. |

---

## Credits & Inspiration

Inspired by the Home Assistant smart alarm community — including concepts such as multi-phase sunrise wake-up, weather-based early-wake offsets, and condition gates seen in projects like [ha-smart-wake](https://github.com/vitals5/ha-smart-wake) — built from the ground up as a clean-room dual-mode integration for [HassClock](https://github.com/LeeRuMax/hass-clock).

## License

MIT — see [LICENSE](LICENSE).
