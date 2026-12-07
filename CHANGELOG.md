# Changelog

All notable changes to **HassClock for Home Assistant** (`LeeRuMax/hass-clock-integration`) are documented here.

## [0.2.1] - 2026-12-07
### Fixed
- **Mobile-safe time editing in `custom:hassclock-card`:** Replaced native `<input type="time">` (which fails to open in some Android Companion App WebViews) with a built-in inline time stepper (`−/+` hours & minutes + Save/Cancel) and standard `<select>` dropdowns in the **+ Add alarm** form — consistent 24-hour display across Android, iOS, desktop, and wall tablets.

## [0.2.0] - 2026-12-07
### Added
- **Home Assistant Voice / Assist support:**
  - Native `intent.py` with 5 intents: `HassClockSetAlarm`, `HassClockNextAlarm`, `HassClockSnooze`, `HassClockDismiss`, `HassClockSkipNext` (localized spoken replies in EN, NL, DE, FR, ES).
  - Ready-to-use `docs/voice/custom_sentences/{en,nl,de,fr,es}/hassclock.yaml` voice phrase packs.
  - Optional **`assist_satellite.announce`** support in Standalone HA Alarm mode for Home Assistant Voice PE and ESPHome satellites.
- **5 full languages across integration, card, editor & voice:** English (`en`), Dutch (`nl`), German (`de`), French (`fr`), and Spanish (`es`), including translated config-flow mode & weekday selectors.
- **Lovelace Card (`custom:hassclock-card`) upgrades:**
  - Full 5-language UI and visual editor.
  - Crisp inline SVG icons (zero OS-dependent emojis), dark-mode time-picker fix, animated ringing pulse, sunrise pre-alarm banner, frost-offset badge, and day-of-week pills inside the inline **+ Add alarm** form.
  - New config options: `compact`, `show_skip_button`, `show_test_button`, `show_meta`, `show_delete_button`.
- **Complete documentation & screenshots:** Full README with 3-mode comparison matrix, cross-links to [LeeRuMax/hass-clock](https://github.com/LeeRuMax/hass-clock), complete Lovelace card guide, Voice/Assist guide, automation recipes, and dark/light screenshots.

### Changed
- Renamed repository from `ha-hassclock` to **`LeeRuMax/hass-clock-integration`** for clarity alongside `LeeRuMax/hass-clock`.

## [0.1.0] - 2026-12-07
- Initial public release: dual-mode Phone Companion + Standalone 3-phase HA Alarm integration, auto-registered `custom:hassclock-card`, local brand icon assets, and bidirectional webhook protocol (`protocol: 1`).
