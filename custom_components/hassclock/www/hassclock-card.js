/**
 * HassClock Custom Lovelace Card Suite — v0.4.0
 * Auto-registered by the `hassclock` Home Assistant integration.
 *
 * Registers 5 dedicated, independent Lovelace cards (all in 5 languages: EN, NL, DE, FR, ES):
 *   1. custom:hassclock-card            — Alarms + Full Settings Editor (speaker, visual media browser, lights, buttons, actions)
 *   2. custom:hassclock-timers-card     — Timers (native HA timer.* entities + paired phone timers)
 *   3. custom:hassclock-worldclock-card — World Clock (native HA worldclock + paired phone cities + custom)
 *   4. custom:hassclock-stopwatch-card  — Stopwatch (standalone + synced laps)
 *   5. custom:hassclock-bedtime-card    — Bedtime Routine & Sleep Mode (live toggle, schedule, phone sleep effects, HA actions & sleep sound)
 */

const I18N = {
  en: {
    days: ["M", "T", "W", "T", "F", "S", "S"],
    once: "Once", every_day: "Every day", weekdays: "Weekdays", weekend: "Weekend",
    in_dhm: (d, h, m) => `In ${d}d ${h}h ${m}m`, in_hm: (h, m) => `In ${h}h ${m}m`, in_m: (m) => `In ${m}m`,
    alarm_ringing: "Alarm ringing", pre_alarm: "Sunrise pre-alarm active",
    snooze: "Snooze", dismiss: "Dismiss", skipped: "Skipped",
    skip_next: "Skip next occurrence", restore_next: "Restore next occurrence",
    delete_alarm: "Delete alarm", edit_time: "Tap to change time", edit_settings: "Alarm settings",
    device_settings: "Device & button settings", save: "Save", add: "Add", cancel: "Cancel",
    waiting_sync: "Waiting for first sync from HassClock Android app...",
    label_placeholder: "Label (optional)", add_alarm_btn: "Add alarm to phone", test_alarm_btn: "Test alarm (10s)",
    phone: "Phone", ha_badge: "HA", bedtime: "Bedtime", pending_sync: (n) => `${n} queued`,
    status_idle: "Idle", status_pre_alarm: "Pre-alarm", status_ringing: "Ringing",
    status_snoozed: "Snoozed", status_dismissed: "Dismissed", status_skipped: "Skipped",
    no_devices: "No HassClock devices found yet. Add HassClock in Settings → Devices & Services.",
    // Full alarm settings labels
    lbl_label: "Label", lbl_days: "Repeat days", lbl_speaker: "Speaker", lbl_phone_speaker: "Phone (local speaker)",
    lbl_volume: "Volume", lbl_sound: "Sound / Music", lbl_sound_uri: "Media / Playlist URI",
    btn_browse: "Browse…", btn_select: "Select", btn_apply: "Apply",
    tab_speaker_lib: "Speaker library", tab_ha_media: "HA Media & Radio", tab_phone_tone: "Phone tone", tab_custom_url: "Custom URL",
    lbl_phone_tone: "Phone alarm ringtone", lbl_no_sound: "None (lights / script only)",
    lbl_loading: "Loading media…", lbl_empty_folder: "No playable audio items in this folder.",
    lbl_back: "Back", lbl_filter_media: "Filter playlists, radio or files…",
    lbl_local_media: "Local Media (/media)", lbl_radio_browser: "Radio Browser",
    lbl_custom_name: "Display name (optional)", lbl_custom_url_ph: "https://… or spotify:playlist:…",
    lbl_phone_tone_hint: "Uses your Android phone's built-in alarm ringtone or local phone audio file (configure custom ringtone in the HassClock Android app).",
    lbl_speaker_no_browse: "This speaker has no built-in library — browse local HA /media files or Radio Browser instead (works without Music Assistant!).",
    lbl_phone_media_hint: "Tip: HA /media files play on any HA speaker. On Phone speaker, local ringtones/audio are picked in the HassClock app (stream URLs also play on phone).",
    lbl_wakeup: "Wake-up sunrise light",
    lbl_sunrise_min: "Sunrise (min)", lbl_lights: "Wake-up lights", lbl_snooze_min: "Snooze (min)",
    lbl_only_home: "Only ring when home", lbl_skip_entity: "Auto-skip entity", lbl_skip_state: "Skip state(s)",
    lbl_on_ring: "Action on ring", lbl_on_dismiss: "Action on dismiss", lbl_none: "None",
    // Device settings
    lbl_person: "Person", lbl_dnd_off: "Turn off phone DND when alarm rings",
    lbl_phys_btn: "Physical HA button (snooze / dismiss)", lbl_btn_entity: "Button entity",
    lbl_click1: "1× click", lbl_click2: "2× click", lbl_long: "Long press",
    act_off: "Off", act_snooze: "Snooze", act_snooze5: "5m snooze", act_dismiss: "Dismiss",
    // Timers card
    timers_title: "Timers", no_timers: "No timers found. Create a timer helper in HA or start a quick timer below.",
    start: "Start", pause: "Pause", resume: "Resume", reset: "Reset", stop: "Stop",
    quick_timer: "Quick timer", custom_min: "Minutes", target_label: "Target",
    ha_timer_badge: "HA Timer", phone_timer_badge: "Phone", active: "Running", paused: "Paused",
    // World clock card
    worldclock_title: "World Clock", add_city: "Add city", same_time: "Local time",
    no_cities: "No world clocks configured yet. Add a city below.",
    // Stopwatch card
    stopwatch_title: "Stopwatch", lap: "Lap", lap_col: "Lap", split_col: "Split", total_col: "Total",
    // Bedtime card
    bedtime_title: "Bedtime Routine", sleep_mode: "Sleep Mode", sleep_mode_on: "Active", sleep_mode_off: "Off",
    turn_on: "Turn on", turn_off: "Turn off", bedtime_schedule: "Schedule", bedtime_settings: "Bedtime settings",
    lbl_bedtime_time: "Bedtime", lbl_wake_time: "Wake up", lbl_wake_alarm: "Synced wake-up alarm",
    lbl_sleep_dur_hm: (h, m) => m > 0 ? `${h}h ${m}m` : `${h}h`,
    lbl_phone_effects: "Phone sleep effects", lbl_dnd: "Do Not Disturb", lbl_grayscale: "Grayscale",
    lbl_dark_mode: "Dark mode", lbl_dim_wallpaper: "Dim wallpaper", lbl_suppress_aod: "Suppress AOD",
    lbl_samsung_bridge: "Samsung Modes & Routines bridge",
    lbl_ha_bedtime: "HA action at bedtime", lbl_ha_wake: "HA action at wake-up",
    lbl_sleep_sound: "Sleep sound (speaker / URI)", lbl_sleep_timer_min: "Auto-stop (min)",
    // Visual editor
    ed_title: "Card title (leave blank to hide header)",
    ed_entities: "Entities (comma-separated, leave blank for auto-discover)",
    ed_compact: "Compact layout",
    ed_show_add: 'Show "+ Add alarm" button on phone devices',
    ed_show_skip: 'Show "Skip next" button on each alarm',
    ed_show_test: 'Show "Test alarm" button on standalone HA alarms',
    ed_show_meta: "Show details (days, speaker, sunrise light)",
    ed_show_delete: "Show delete button on phone alarms",
    ed_show_phone_timers: "Include synced HassClock phone timers",
    ed_show_presets: "Show quick timer presets",
    ed_cities: "Extra IANA timezones (comma-separated, e.g. America/New_York, Asia/Tokyo)",
    ed_entry: "Sync with HassClock status sensor (optional)",
  },
  nl: {
    days: ["M", "D", "W", "D", "V", "Z", "Z"],
    once: "Eenmalig", every_day: "Elke dag", weekdays: "Werkdagen", weekend: "Weekend",
    in_dhm: (d, h, m) => `Over ${d} d ${h} u ${m} min`, in_hm: (h, m) => `Over ${h} u ${m} min`, in_m: (m) => `Over ${m} min`,
    alarm_ringing: "Wekker gaat af", pre_alarm: "Zonsopgang actief",
    snooze: "Sluimer", dismiss: "Uit", skipped: "Overgeslagen",
    skip_next: "Volgende overslaan", restore_next: "Overslaan ongedaan maken",
    delete_alarm: "Wekker verwijderen", edit_time: "Tik om tijd te wijzigen", edit_settings: "Wekkerinstellingen",
    device_settings: "Apparaat- & knopinstellingen", save: "Opslaan", add: "Toevoegen", cancel: "Annuleer",
    waiting_sync: "Wacht op eerste synchronisatie van de HassClock-app...",
    label_placeholder: "Naam (optioneel)", add_alarm_btn: "Wekker op telefoon toevoegen", test_alarm_btn: "Test wekker (10s)",
    phone: "Telefoon", ha_badge: "HA", bedtime: "Bedtijd", pending_sync: (n) => `${n} in wachtrij`,
    status_idle: "Inactief", status_pre_alarm: "Zonsopgang", status_ringing: "Gaat af",
    status_snoozed: "Gesluimerd", status_dismissed: "Uitgezet", status_skipped: "Overgeslagen",
    no_devices: "Nog geen HassClock-apparaten gevonden. Voeg HassClock toe via Instellingen → Apparaten en diensten.",
    lbl_label: "Naam", lbl_days: "Herhaaldagen", lbl_speaker: "Speaker", lbl_phone_speaker: "Telefoon (eigen speaker)",
    lbl_volume: "Volume", lbl_sound: "Geluid / Muziek", lbl_sound_uri: "Media / Afspeellijst URI",
    btn_browse: "Bladeren…", btn_select: "Kies", btn_apply: "Toepassen",
    tab_speaker_lib: "Speaker-bibliotheek", tab_ha_media: "HA Media & Radio", tab_phone_tone: "Telefoontoon", tab_custom_url: "Eigen URL",
    lbl_phone_tone: "Telefoon-wekkertoon", lbl_no_sound: "Geen (alleen lampen / script)",
    lbl_loading: "Media laden…", lbl_empty_folder: "Geen afspeelbare audio in deze map.",
    lbl_back: "Terug", lbl_filter_media: "Filter afspeellijsten, radio of bestanden…",
    lbl_local_media: "Lokale media (/media)", lbl_radio_browser: "Radio Browser",
    lbl_custom_name: "Weergavenaam (optioneel)", lbl_custom_url_ph: "https://… of spotify:playlist:…",
    lbl_phone_tone_hint: "Gebruikt de wekkertoon of een lokaal audiobestand op je telefoon (eigen beltoon kies je in de HassClock Android-app).",
    lbl_speaker_no_browse: "Deze speaker heeft geen eigen bibliotheek — kies lokale HA /media-bestanden of Radio Browser (werkt zonder Music Assistant!).",
    lbl_phone_media_hint: "Tip: HA /media-bestanden werken op elke HA-speaker. Op de telefoonspeaker kies je lokale geluiden in de HassClock-app (stream-URL's werken ook op telefoon).",
    lbl_wakeup: "Wake-up zonsopgang",
    lbl_sunrise_min: "Zonsopgang (min)", lbl_lights: "Wake-up lampen", lbl_snooze_min: "Sluimer (min)",
    lbl_only_home: "Alleen thuis afgaan", lbl_skip_entity: "Auto-overslaan entiteit", lbl_skip_state: "Overslaan bij waarde",
    lbl_on_ring: "Actie bij afgaan", lbl_on_dismiss: "Actie bij uitzetten", lbl_none: "Geen",
    lbl_person: "Persoon", lbl_dnd_off: "Niet storen op telefoon uit bij wekker",
    lbl_phys_btn: "Fysieke HA-knop (sluimer / stop)", lbl_btn_entity: "Knop-entiteit",
    lbl_click1: "1× klik", lbl_click2: "2× klik", lbl_long: "Lang drukken",
    act_off: "Uit", act_snooze: "Sluimer", act_snooze5: "5m sluimer", act_dismiss: "Stop",
    timers_title: "Timers", no_timers: "Geen timers gevonden. Maak een timer-helper in HA of start hieronder een snelle timer.",
    start: "Start", pause: "Pauze", resume: "Hervat", reset: "Reset", stop: "Stop",
    quick_timer: "Snelle timer", custom_min: "Minuten", target_label: "Doel",
    ha_timer_badge: "HA Timer", phone_timer_badge: "Telefoon", active: "Loopt", paused: "Gepauzeerd",
    worldclock_title: "Wereldklok", add_city: "Stad toevoegen", same_time: "Lokale tijd",
    no_cities: "Nog geen wereldklokken ingesteld. Voeg hieronder een stad toe.",
    stopwatch_title: "Stopwatch", lap: "Ronde", lap_col: "Ronde", split_col: "Tussentijd", total_col: "Totaal",
    bedtime_title: "Bedroutine", sleep_mode: "Slaapstand", sleep_mode_on: "Actief", sleep_mode_off: "Uit",
    turn_on: "Aanzetten", turn_off: "Uitzetten", bedtime_schedule: "Schema", bedtime_settings: "Bedroutine-instellingen",
    lbl_bedtime_time: "Bedtijd", lbl_wake_time: "Wakker", lbl_wake_alarm: "Gekoppelde wekker",
    lbl_sleep_dur_hm: (h, m) => m > 0 ? `${h}u ${m}m` : `${h}u`,
    lbl_phone_effects: "Slaapeffecten telefoon", lbl_dnd: "Niet storen", lbl_grayscale: "Grijstinten",
    lbl_dark_mode: "Donkere modus", lbl_dim_wallpaper: "Achtergrond dimmen", lbl_suppress_aod: "Always-On uit",
    lbl_samsung_bridge: "Samsung Standen & Routines brug",
    lbl_ha_bedtime: "HA-actie bij bedtijd", lbl_ha_wake: "HA-actie bij wakker worden",
    lbl_sleep_sound: "Slaapgeluid (speaker / URI)", lbl_sleep_timer_min: "Auto-stop (min)",
    ed_title: "Kaarttitel (leeg laten om titel te verbergen)",
    ed_entities: "Entiteiten (komma-gescheiden, leeg = automatisch vinden)",
    ed_compact: "Compacte weergave",
    ed_show_add: 'Knop "+ Wekker toevoegen" op telefoons tonen',
    ed_show_skip: 'Knop "Volgende overslaan" bij elke wekker tonen',
    ed_show_test: 'Knop "Test wekker" bij zelfstandige HA-wekkers tonen',
    ed_show_meta: "Details tonen (dagen, speaker, wake-up light)",
    ed_show_delete: "Verwijderknop bij telefoonwekkers tonen",
    ed_show_phone_timers: "Gesyncte HassClock telefoontimers meesturen",
    ed_show_presets: "Snelle timer-presets tonen",
    ed_cities: "Extra IANA-tijdzones (komma-gescheiden, bijv. America/New_York, Asia/Tokyo)",
    ed_entry: "Koppel aan HassClock status-sensor (optioneel)",
  },
  de: {
    days: ["M", "D", "M", "D", "F", "S", "S"],
    once: "Einmalig", every_day: "Täglich", weekdays: "Werktags", weekend: "Wochenende",
    in_dhm: (d, h, m) => `In ${d} T ${h} Std ${m} Min`, in_hm: (h, m) => `In ${h} Std ${m} Min`, in_m: (m) => `In ${m} Min`,
    alarm_ringing: "Wecker klingelt", pre_alarm: "Sonnenaufgang aktiv",
    snooze: "Schlummern", dismiss: "Aus", skipped: "Übersprungen",
    skip_next: "Nächsten überspringen", restore_next: "Wiederherstellen",
    delete_alarm: "Wecker löschen", edit_time: "Tippen zum Ändern", edit_settings: "Weckereinstellungen",
    device_settings: "Geräte- & Tasteneinstellungen", save: "Speichern", add: "Hinzufügen", cancel: "Abbrechen",
    waiting_sync: "Warte auf erste Synchronisation der HassClock-App...",
    label_placeholder: "Bezeichnung (optional)", add_alarm_btn: "Wecker auf Smartphone hinzufügen", test_alarm_btn: "Wecker testen (10s)",
    phone: "Telefon", ha_badge: "HA", bedtime: "Schlafenszeit", pending_sync: (n) => `${n} ausstehend`,
    status_idle: "Bereit", status_pre_alarm: "Sonnenaufgang", status_ringing: "Klingelt",
    status_snoozed: "Schlummert", status_dismissed: "Beendet", status_skipped: "Übersprungen",
    no_devices: "Noch keine HassClock-Geräte gefunden.",
    lbl_label: "Bezeichnung", lbl_days: "Tage", lbl_speaker: "Lautsprecher", lbl_phone_speaker: "Telefon (lokal)",
    lbl_volume: "Lautstärke", lbl_sound: "Ton / Musik", lbl_sound_uri: "Medien / Playlist URI",
    btn_browse: "Durchsuchen…", btn_select: "Wählen", btn_apply: "Übernehmen",
    tab_speaker_lib: "Lautsprecher", tab_ha_media: "HA Medien & Radio", tab_phone_tone: "Telefonton", tab_custom_url: "Eigene URL",
    lbl_phone_tone: "Telefon-Weckton", lbl_no_sound: "Keiner (nur Licht / Skript)",
    lbl_loading: "Medien werden geladen…", lbl_empty_folder: "Keine Audiodateien in diesem Ordner.",
    lbl_back: "Zurück", lbl_filter_media: "Playlists, Radio oder Dateien filtern…",
    lbl_local_media: "Lokale Medien (/media)", lbl_radio_browser: "Radio Browser",
    lbl_custom_name: "Anzeigename (optional)", lbl_custom_url_ph: "https://… oder spotify:playlist:…",
    lbl_phone_tone_hint: "Verwendet den Weckton oder lokale Audiodateien deines Smartphones (eigene Töne wählst du in der HassClock-App).",
    lbl_speaker_no_browse: "Dieser Lautsprecher hat keine eigene Bibliothek — wähle lokale HA /media-Dateien oder Radio Browser (funktioniert ohne Music Assistant!).",
    lbl_phone_media_hint: "Tipp: HA /media-Dateien spielen auf jedem HA-Lautsprecher. Auf dem Smartphone wählst du lokale Töne in der HassClock-App.",
    lbl_wakeup: "Sonnenaufgangslicht",
    lbl_sunrise_min: "Sonnenaufgang (Min)", lbl_lights: "Aufwachlichter", lbl_snooze_min: "Schlummern (Min)",
    lbl_only_home: "Nur zu Hause klingeln", lbl_skip_entity: "Überspringen-Entität", lbl_skip_state: "Zustand",
    lbl_on_ring: "Aktion beim Klingeln", lbl_on_dismiss: "Aktion beim Stoppen", lbl_none: "Keine",
    lbl_person: "Person", lbl_dnd_off: "Nicht stören bei Wecker deaktivieren",
    lbl_phys_btn: "Physische HA-Taste", lbl_btn_entity: "Tasten-Entität",
    lbl_click1: "1× Klick", lbl_click2: "2× Klick", lbl_long: "Lang drücken",
    act_off: "Aus", act_snooze: "Schlummern", act_snooze5: "5m Schlummern", act_dismiss: "Stopp",
    timers_title: "Timer", no_timers: "Keine Timer gefunden.",
    start: "Start", pause: "Pause", resume: "Weiter", reset: "Reset", stop: "Stopp",
    quick_timer: "Schnelltimer", custom_min: "Minuten", target_label: "Ziel",
    ha_timer_badge: "HA Timer", phone_timer_badge: "Telefon", active: "Läuft", paused: "Pausiert",
    worldclock_title: "Weltuhr", add_city: "Stadt hinzufügen", same_time: "Ortszeit",
    no_cities: "Noch keine Weltuhren konfiguriert.",
    stopwatch_title: "Stoppuhr", lap: "Runde", lap_col: "Runde", split_col: "Zwischenzeit", total_col: "Gesamt",
    bedtime_title: "Schlafenszeit", sleep_mode: "Schlafmodus", sleep_mode_on: "Aktiv", sleep_mode_off: "Aus",
    turn_on: "Einschalten", turn_off: "Ausschalten", bedtime_schedule: "Zeitplan", bedtime_settings: "Schlafenszeit-Einstellungen",
    lbl_bedtime_time: "Schlafenszeit", lbl_wake_time: "Aufwachen", lbl_wake_alarm: "Gekoppelter Wecker",
    lbl_sleep_dur_hm: (h, m) => m > 0 ? `${h} Std ${m} Min` : `${h} Std`,
    lbl_phone_effects: "Smartphone-Schlafeffekte", lbl_dnd: "Nicht stören", lbl_grayscale: "Graustufen",
    lbl_dark_mode: "Dunkelmodus", lbl_dim_wallpaper: "Hintergrund dimmen", lbl_suppress_aod: "AOD aus",
    lbl_samsung_bridge: "Samsung Modi & Routinen Brücke",
    lbl_ha_bedtime: "HA-Aktion beim Schlafengehen", lbl_ha_wake: "HA-Aktion beim Aufwachen",
    lbl_sleep_sound: "Schlafgeräusch (Lautsprecher / URI)", lbl_sleep_timer_min: "Auto-Stopp (Min)",
    ed_title: "Kartentitel", ed_entities: "Entitäten (kommagetrennt, leer = auto)", ed_compact: "Kompakt",
    ed_show_add: '"+ Wecker hinzufügen" anzeigen', ed_show_skip: '"Überspringen" anzeigen',
    ed_show_test: '"Wecker testen" anzeigen', ed_show_meta: "Details anzeigen", ed_show_delete: "Löschen anzeigen",
    ed_show_phone_timers: "Telefon-Timer einschließen", ed_show_presets: "Schnell-Presets anzeigen",
    ed_cities: "Zusätzliche IANA-Zeitzonen", ed_entry: "Mit HassClock-Sensor synchronisieren (optional)",
  },
  fr: {
    days: ["L", "M", "M", "J", "V", "S", "D"],
    once: "Une fois", every_day: "Tous les jours", weekdays: "Semaine", weekend: "Week-end",
    in_dhm: (d, h, m) => `Dans ${d} j ${h} h ${m} min`, in_hm: (h, m) => `Dans ${h} h ${m} min`, in_m: (m) => `Dans ${m} min`,
    alarm_ringing: "Réveil en cours", pre_alarm: "Aube active",
    snooze: "Répéter", dismiss: "Arrêter", skipped: "Ignoré",
    skip_next: "Ignorer le prochain", restore_next: "Rétablir",
    delete_alarm: "Supprimer", edit_time: "Modifier l'heure", edit_settings: "Paramètres du réveil",
    device_settings: "Paramètres appareil & bouton", save: "Enregistrer", add: "Ajouter", cancel: "Annuler",
    waiting_sync: "En attente de synchronisation de HassClock...",
    label_placeholder: "Libellé (optionnel)", add_alarm_btn: "Ajouter un réveil", test_alarm_btn: "Tester (10s)",
    phone: "Téléphone", ha_badge: "HA", bedtime: "Coucher", pending_sync: (n) => `${n} en attente`,
    status_idle: "Inactif", status_pre_alarm: "Aube", status_ringing: "Sonne",
    status_snoozed: "Reporté", status_dismissed: "Arrêté", status_skipped: "Ignoré",
    no_devices: "Aucun appareil HassClock trouvé.",
    lbl_label: "Libellé", lbl_days: "Jours", lbl_speaker: "Enceinte", lbl_phone_speaker: "Téléphone (local)",
    lbl_volume: "Volume", lbl_sound: "Son / Musique", lbl_sound_uri: "URI média / playlist",
    btn_browse: "Parcourir…", btn_select: "Choisir", btn_apply: "Appliquer",
    tab_speaker_lib: "Bibliothèque", tab_ha_media: "Médias HA & Radio", tab_phone_tone: "Sonnerie", tab_custom_url: "URL perso",
    lbl_phone_tone: "Sonnerie du téléphone", lbl_no_sound: "Aucun (lumières / script seul)",
    lbl_loading: "Chargement…", lbl_empty_folder: "Aucun média audio dans ce dossier.",
    lbl_back: "Retour", lbl_filter_media: "Filtrer playlists, radio ou fichiers…",
    lbl_local_media: "Médias locaux (/media)", lbl_radio_browser: "Radio Browser",
    lbl_custom_name: "Nom affiché (optionnel)", lbl_custom_url_ph: "https://… ou spotify:playlist:…",
    lbl_phone_tone_hint: "Utilise la sonnerie ou un fichier audio local de votre téléphone (configurable dans l'app Android HassClock).",
    lbl_speaker_no_browse: "Cette enceinte n'a pas de bibliothèque intégrée — choisissez vos fichiers locaux /media ou Radio Browser (sans Music Assistant !).",
    lbl_phone_media_hint: "Astuce : les fichiers /media fonctionnent sur toute enceinte HA. Sur téléphone, choisissez un son local dans l'app HassClock.",
    lbl_wakeup: "Simulateur d'aube",
    lbl_sunrise_min: "Aube (min)", lbl_lights: "Lumières d'éveil", lbl_snooze_min: "Répétition (min)",
    lbl_only_home: "Seulement à la maison", lbl_skip_entity: "Entité d'ignorance", lbl_skip_state: "État",
    lbl_on_ring: "Action à la sonnerie", lbl_on_dismiss: "Action à l'arrêt", lbl_none: "Aucune",
    lbl_person: "Personne", lbl_dnd_off: "Désactiver NPD à la sonnerie",
    lbl_phys_btn: "Bouton physique HA", lbl_btn_entity: "Entité bouton",
    lbl_click1: "1× clic", lbl_click2: "2× clic", lbl_long: "Appui long",
    act_off: "Désactivé", act_snooze: "Répéter", act_snooze5: "5m", act_dismiss: "Arrêter",
    timers_title: "Minuteurs", no_timers: "Aucun minuteur trouvé.",
    start: "Démarrer", pause: "Pause", resume: "Reprendre", reset: "Réinit.", stop: "Arrêter",
    quick_timer: "Minuteur rapide", custom_min: "Minutes", target_label: "Cible",
    ha_timer_badge: "Minuteur HA", phone_timer_badge: "Téléphone", active: "En cours", paused: "En pause",
    worldclock_title: "Horloge mondiale", add_city: "Ajouter une ville", same_time: "Heure locale",
    no_cities: "Aucune horloge mondiale configurée.",
    stopwatch_title: "Chronomètre", lap: "Tour", lap_col: "Tour", split_col: "Interm.", total_col: "Total",
    bedtime_title: "Routine du coucher", sleep_mode: "Mode Sommeil", sleep_mode_on: "Actif", sleep_mode_off: "Désactivé",
    turn_on: "Activer", turn_off: "Désactiver", bedtime_schedule: "Horaire", bedtime_settings: "Paramètres du coucher",
    lbl_bedtime_time: "Coucher", lbl_wake_time: "Réveil", lbl_wake_alarm: "Alarme de réveil liée",
    lbl_sleep_dur_hm: (h, m) => m > 0 ? `${h}h ${m}m` : `${h}h`,
    lbl_phone_effects: "Effets sommeil téléphone", lbl_dnd: "Ne pas déranger", lbl_grayscale: "Niveaux de gris",
    lbl_dark_mode: "Mode sombre", lbl_dim_wallpaper: "Assombrir fond", lbl_suppress_aod: "Couper AOD",
    lbl_samsung_bridge: "Pont Samsung Modes & Routines",
    lbl_ha_bedtime: "Action HA au coucher", lbl_ha_wake: "Action HA au réveil",
    lbl_sleep_sound: "Son sommeil (enceinte / URI)", lbl_sleep_timer_min: "Arrêt auto (min)",
    ed_title: "Titre de la carte", ed_entities: "Entités (virgules, vide = auto)", ed_compact: "Compact",
    ed_show_add: 'Afficher "+ Ajouter"', ed_show_skip: 'Afficher "Ignorer"',
    ed_show_test: 'Afficher "Tester"', ed_show_meta: "Afficher détails", ed_show_delete: "Afficher supprimer",
    ed_show_phone_timers: "Inclure les minuteurs du téléphone", ed_show_presets: "Afficher raccourcis",
    ed_cities: "Fuseaux IANA supplémentaires", ed_entry: "Synchroniser avec un capteur HassClock (optionnel)",
  },
  es: {
    days: ["L", "M", "X", "J", "V", "S", "D"],
    once: "Una vez", every_day: "Todos los días", weekdays: "Laborables", weekend: "Fin de semana",
    in_dhm: (d, h, m) => `En ${d} d ${h} h ${m} min`, in_hm: (h, m) => `En ${h} h ${m} min`, in_m: (m) => `En ${m} min`,
    alarm_ringing: "Alarma sonando", pre_alarm: "Amanecer activo",
    snooze: "Posponer", dismiss: "Apagar", skipped: "Omitida",
    skip_next: "Omitir próxima", restore_next: "Restaurar",
    delete_alarm: "Eliminar", edit_time: "Cambiar hora", edit_settings: "Ajustes de alarma",
    device_settings: "Ajustes de dispositivo y botón", save: "Guardar", add: "Añadir", cancel: "Cancelar",
    waiting_sync: "Esperando sincronización de HassClock...",
    label_placeholder: "Etiqueta (opcional)", add_alarm_btn: "Añadir alarma", test_alarm_btn: "Probar (10s)",
    phone: "Teléfono", ha_badge: "HA", bedtime: "Descanso", pending_sync: (n) => `${n} en cola`,
    status_idle: "Inactivo", status_pre_alarm: "Amanecer", status_ringing: "Sonando",
    status_snoozed: "Pospuesta", status_dismissed: "Apagada", status_skipped: "Omitida",
    no_devices: "No se encontraron dispositivos HassClock.",
    lbl_label: "Etiqueta", lbl_days: "Días", lbl_speaker: "Altavoz", lbl_phone_speaker: "Teléfono (local)",
    lbl_volume: "Volumen", lbl_sound: "Sonido / Música", lbl_sound_uri: "URI media / playlist",
    btn_browse: "Explorar…", btn_select: "Elegir", btn_apply: "Aplicar",
    tab_speaker_lib: "Biblioteca", tab_ha_media: "Medios HA y Radio", tab_phone_tone: "Tono móvil", tab_custom_url: "URL propia",
    lbl_phone_tone: "Tono de alarma del móvil", lbl_no_sound: "Ninguno (solo luces / script)",
    lbl_loading: "Cargando medios…", lbl_empty_folder: "No hay archivos de audio en esta carpeta.",
    lbl_back: "Atrás", lbl_filter_media: "Filtrar listas, radio o archivos…",
    lbl_local_media: "Medios locales (/media)", lbl_radio_browser: "Radio Browser",
    lbl_custom_name: "Nombre visible (opcional)", lbl_custom_url_ph: "https://… o spotify:playlist:…",
    lbl_phone_tone_hint: "Usa el tono de alarma o un audio local del teléfono (se configura en la app Android HassClock).",
    lbl_speaker_no_browse: "Este altavoz no tiene biblioteca propia — elige archivos locales /media o Radio Browser (funciona sin Music Assistant).",
    lbl_phone_media_hint: "Consejo: los archivos /media se reproducen en cualquier altavoz HA. En el teléfono elige tonos locales en la app HassClock.",
    lbl_wakeup: "Luz de amanecer",
    lbl_sunrise_min: "Amanecer (min)", lbl_lights: "Luces", lbl_snooze_min: "Posponer (min)",
    lbl_only_home: "Solo en casa", lbl_skip_entity: "Entidad omitir", lbl_skip_state: "Estado",
    lbl_on_ring: "Acción al sonar", lbl_on_dismiss: "Acción al apagar", lbl_none: "Ninguna",
    lbl_person: "Persona", lbl_dnd_off: "Desactivar No molestar al sonar",
    lbl_phys_btn: "Botón físico HA", lbl_btn_entity: "Entidad botón",
    lbl_click1: "1× clic", lbl_click2: "2× clic", lbl_long: "Pulsación larga",
    act_off: "Desactivado", act_snooze: "Posponer", act_snooze5: "5m", act_dismiss: "Apagar",
    timers_title: "Temporizadores", no_timers: "No hay temporizadores.",
    start: "Iniciar", pause: "Pausa", resume: "Reanudar", reset: "Reiniciar", stop: "Detener",
    quick_timer: "Temporizador rápido", custom_min: "Minutos", target_label: "Destino",
    ha_timer_badge: "Temporizador HA", phone_timer_badge: "Teléfono", active: "Activo", paused: "En pausa",
    worldclock_title: "Reloj mundial", add_city: "Añadir ciudad", same_time: "Hora local",
    no_cities: "Aún no hay relojes mundiales.",
    stopwatch_title: "Cronómetro", lap: "Vuelta", lap_col: "Vuelta", split_col: "Parcial", total_col: "Total",
    bedtime_title: "Rutina de descanso", sleep_mode: "Modo Sueño", sleep_mode_on: "Activo", sleep_mode_off: "Apagado",
    turn_on: "Activar", turn_off: "Desactivar", bedtime_schedule: "Horario", bedtime_settings: "Ajustes de descanso",
    lbl_bedtime_time: "Dormir", lbl_wake_time: "Despertar", lbl_wake_alarm: "Alarma sincronizada",
    lbl_sleep_dur_hm: (h, m) => m > 0 ? `${h}h ${m}m` : `${h}h`,
    lbl_phone_effects: "Efectos en el teléfono", lbl_dnd: "No molestar", lbl_grayscale: "Escala de grises",
    lbl_dark_mode: "Modo oscuro", lbl_dim_wallpaper: "Atenuar fondo", lbl_suppress_aod: "Ocultar AOD",
    lbl_samsung_bridge: "Puente Samsung Modos y Rutinas",
    lbl_ha_bedtime: "Acción HA al dormir", lbl_ha_wake: "Acción HA al despertar",
    lbl_sleep_sound: "Sonido descanso (altavoz / URI)", lbl_sleep_timer_min: "Auto-apagado (min)",
    ed_title: "Título de la tarjeta", ed_entities: "Entidades (comas, vacío = auto)", ed_compact: "Compacto",
    ed_show_add: 'Mostrar "+ Añadir"', ed_show_skip: 'Mostrar "Omitir"',
    ed_show_test: 'Mostrar "Probar"', ed_show_meta: "Mostrar detalles", ed_show_delete: "Mostrar eliminar",
    ed_show_phone_timers: "Incluir temporizadores del teléfono", ed_show_presets: "Mostrar accesos rápidos",
    ed_cities: "Zonas horarias IANA extra", ed_entry: "Sincronizar con sensor HassClock (opcional)",
  },
};

const POPULAR_CITIES = [
  ["Europe/Amsterdam", "Amsterdam"], ["Europe/London", "London"], ["Europe/Dublin", "Dublin"],
  ["Europe/Berlin", "Berlin"], ["Europe/Paris", "Paris"], ["Europe/Madrid", "Madrid"],
  ["Europe/Rome", "Rome"], ["Europe/Zurich", "Zurich"], ["Europe/Stockholm", "Stockholm"],
  ["Europe/Athens", "Athens"], ["America/New_York", "New York"], ["America/Chicago", "Chicago"],
  ["America/Denver", "Denver"], ["America/Los_Angeles", "Los Angeles"], ["America/Toronto", "Toronto"],
  ["America/Sao_Paulo", "São Paulo"], ["Asia/Dubai", "Dubai"], ["Asia/Kolkata", "Mumbai"],
  ["Asia/Bangkok", "Bangkok"], ["Asia/Singapore", "Singapore"], ["Asia/Tokyo", "Tokyo"],
  ["Asia/Seoul", "Seoul"], ["Australia/Sydney", "Sydney"], ["Pacific/Auckland", "Auckland"],
];

const SVG = {
  alarm: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22A9,9 0 0,0 21,13A9,9 0 0,0 12,4M12.5,8H11V14L15.75,16.85L16.5,15.62L12.5,13.25V8M7.88,3.39L6.6,1.86L2,5.71L3.29,7.24L7.88,3.39M22,5.72L17.4,1.86L16.11,3.39L20.71,7.25L22,5.72Z"/></svg>`,
  timer: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M15,1H9V3H15M11,14H13V8H11M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20Z"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,19.93C7.05,19.44 4,16.08 4,12C4,11.38 4.08,10.79 4.21,10.21L9,15V16A2,2 0 0,0 11,18M17.9,17.39C17.64,16.58 16.9,16 16,16H15V13A1,1 0 0,0 14,12H8V10H10A1,1 0 0,0 11,9V7H13A2,2 0 0,0 15,5V4.59C17.93,5.78 20,8.65 20,12C20,14.08 19.2,15.97 17.9,17.39Z"/></svg>`,
  stopwatch: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" style="vertical-align:-2px"><path d="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" style="vertical-align:-2px"><path d="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95Z"/></svg>`,
  bedtime: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95Z"/></svg>`,
  skip: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M16,18H18V6H16M6,18L14.5,12L6,6V18Z"/></svg>`,
  tune: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z"/></svg>`,
  gear: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z"/></svg>`,
  sync: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" style="vertical-align:-2px"><path d="M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z"/></svg>`,
  edit: `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"/></svg>`,
  music: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12,3V13.55C11.41,13.21 10.73,13 10,13A4,4 0 0,0 6,17A4,4 0 0,0 10,21A4,4 0 0,0 14,17V7H18V3H12Z"/></svg>`,
  folder: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/></svg>`,
  radio: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M20,6A2,2 0 0,1 22,8V20A2,2 0 0,1 20,22H4A2,2 0 0,1 2,20V8C2,7.15 2.53,6.42 3.28,6.13L15.71,1L16.47,2.83L8.83,6H20M7,12A3,3 0 0,0 4,15A3,3 0 0,0 7,18A3,3 0 0,0 10,15A3,3 0 0,0 7,12M20,12V10H12V12H20M20,16V14H12V16H20Z"/></svg>`,
};

function getDict(hass) {
  const raw = (hass?.locale?.language || hass?.language || "en").toLowerCase().split(/[-_]/)[0];
  return I18N[raw] || I18N.en;
}
function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function pad2(n) { return String(Math.floor(Math.max(0, Number(n) || 0))).padStart(2, "0"); }
function numOptions(max, selected) {
  let out = "";
  for (let i = 0; i < max; i++) out += `<option value="${i}" ${i === selected ? "selected" : ""}>${pad2(i)}</option>`;
  return out;
}
function getHassClockStatusEntities(hass, filterEntities = []) {
  if (!hass?.states) return [];
  if (Array.isArray(filterEntities) && filterEntities.length > 0) {
    return filterEntities.map((eid) => hass.states[eid]).filter(Boolean);
  }
  return Object.values(hass.states)
    .filter((s) => s.entity_id.startsWith("sensor.") && typeof s.attributes?.entry_id === "string" && Array.isArray(s.attributes?.alarms))
    .sort((a, b) => (a.attributes.name || "").localeCompare(b.attributes.name || ""));
}
function listEntitiesByDomain(hass, domains, excludePattern = null) {
  if (!hass?.states) return [];
  return Object.values(hass.states)
    .filter((s) => domains.some((d) => s.entity_id.startsWith(d + ".")))
    .filter((s) => !excludePattern || !excludePattern.test(s.entity_id))
    .map((s) => ({ id: s.entity_id, name: s.attributes?.friendly_name || s.entity_id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
function parseDurationSec(str) {
  if (!str) return 0;
  const parts = String(str).split(":").map(Number);
  if (parts.length === 3 && parts.every(Number.isFinite)) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}
function fmtHms(totalSec) {
  const s = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(sec)}` : `${pad2(m)}:${pad2(sec)}`;
}
function fmtStopwatch(ms) {
  const total = Math.max(0, Math.floor(ms));
  const h = Math.floor(total / 3600000);
  const m = Math.floor((total % 3600000) / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const cs = Math.floor((total % 1000) / 10);
  return h > 0 ? `${pad2(h)}:${pad2(m)}:${pad2(s)}.${pad2(cs)}` : `${pad2(m)}:${pad2(s)}.${pad2(cs)}`;
}

const SHARED_CSS = `
  ha-card { color: var(--primary-text-color); }
  .card-header { display: flex; align-items: center; gap: 8px; font-weight: 600; }
  .card-header svg { color: var(--primary-color, #03a9f4); flex-shrink: 0; }
  .device-block {
    border: 1px solid var(--divider-color, rgba(255,255,255,0.12));
    border-radius: 12px; background: var(--secondary-background-color, rgba(128,128,128,0.06));
  }
  .chip {
    display: inline-flex; align-items: center; gap: 4px; font-size: 0.7rem;
    padding: 2px 7px; border-radius: 999px; background: rgba(3,169,244,0.16);
    color: var(--primary-color, #03a9f4); font-weight: 500;
  }
  .chip-warn { background: rgba(255,167,38,0.18); color: #ffa726; }
  .chip-night { background: rgba(126,87,194,0.2); color: #b39ddb; }
  .chip-frost { background: rgba(41,182,246,0.2); color: #29b6f6; }
  .chip-sync { background: rgba(255,167,38,0.2); color: #ffa726; }
  .chip-green { background: rgba(76,175,80,0.2); color: #66bb6a; }
  .icon-btn {
    display: inline-flex; align-items: center; justify-content: center;
    background: transparent; border: 1px solid var(--divider-color, rgba(255,255,255,0.16));
    border-radius: 8px; color: var(--secondary-text-color);
    width: 31px; height: 28px; cursor: pointer; padding: 0;
  }
  .icon-btn:hover { border-color: var(--primary-color, #03a9f4); color: var(--primary-text-color); }
  .icon-btn.active { border-color: #ffa726; color: #ffa726; background: rgba(255,167,38,0.14); }
  .icon-btn.open { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); background: rgba(3,169,244,0.14); }
  .icon-btn.icon-danger:hover { border-color: #ef5350; color: #ef5350; }
  .btn {
    border: 1px solid var(--divider-color, rgba(255,255,255,0.2)); background: transparent;
    color: var(--primary-text-color); border-radius: 8px; padding: 6px 11px;
    cursor: pointer; font-weight: 500; font-size: 0.82rem; font-family: inherit;
  }
  .btn:hover { border-color: var(--primary-color, #03a9f4); }
  .btn-primary, .btn-snooze { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
  .btn-dismiss, .btn-danger { background: #ef5350; color: #fff; border-color: transparent; }
  .btn-link { background: transparent; border: none; color: var(--primary-color, #03a9f4); cursor: pointer; font-size: 0.84rem; font-weight: 500; padding: 2px 0; }
  .empty-row { font-size: 0.85rem; color: var(--secondary-text-color); padding: 10px 2px; }
  .switch { position: relative; display: inline-block; width: 42px; height: 24px; }
  .switch input { opacity: 0; width: 0; height: 0; }
  .slider { position: absolute; cursor: pointer; inset: 0; background-color: rgba(150,150,150,0.35); transition: 0.2s; border-radius: 24px; }
  .slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 3px; bottom: 3px; background-color: #fff; transition: 0.2s; border-radius: 50%; }
  input:checked + .slider { background-color: var(--primary-color, #03a9f4); }
  input:checked + .slider:before { transform: translateX(18px); }
  .day-pills { display: flex; gap: 4px; flex-wrap: wrap; }
  .day-pill {
    width: 27px; height: 27px; border-radius: 50%; border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
    background: transparent; color: var(--secondary-text-color); font-size: 0.72rem; font-weight: 600; cursor: pointer; padding: 0;
  }
  .day-pill.on { background: var(--primary-color, #03a9f4); border-color: transparent; color: #fff; }
  select, input[type="text"], input[type="number"] {
    background: var(--card-background-color, rgba(0,0,0,0.2));
    border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
    color: var(--primary-text-color); border-radius: 8px; padding: 6px 8px; font-family: inherit; font-size: 0.84rem;
  }
`;

// ============================================================================
// 1. CUSTOM:HASSCLOCK-CARD (Alarms + Full Settings Editor + Device Button Settings)
// ============================================================================

class HassClockCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._addingFor = null;
    this._addHour = 7;
    this._addMinute = 30;
    this._addLabel = "";
    this._addDays = new Set([1, 2, 3, 4, 5]);
    this._editingTime = null;     // { entryId, alarmId, hour, minute }
    this._editingAlarm = null;    // { entryId, alarmId, draft }
    this._editingDevice = null;   // { entryId, draft }
    this._mb = this._newMbState();
    this._lastSig = "";
  }

  _newMbState() {
    return { open: false, tab: "speaker", loading: false, error: "", note: "", filter: "", stack: [], items: [] };
  }

  _inferSoundSource(uri) {
    const u = String(uri || "").trim();
    if (!u) return "system_alarm";
    if (/^(spotify:|https?:\/\/open\.spotify\.com)/i.test(u)) return "spotify";
    return "music_assistant";
  }

  _normalizeMediaType(item) {
    const id = String(item?.id || "");
    const raw = String(item?.type || "").toLowerCase();
    const cls = String(item?.media_class || "").toLowerCase();
    if (id.startsWith("media-source://")) return "music";
    if (["playlist", "track", "album", "artist", "radio", "podcast", "audiobook", "music"].includes(raw)) return raw;
    if (["playlist", "track", "album", "artist", "podcast", "music"].includes(cls)) return cls;
    return "music";
  }

  _soundBadge(uri) {
    const u = String(uri || "").trim().toLowerCase();
    if (!u) return "";
    if (u.startsWith("media-source://radio_browser") || u.startsWith("radiobrowser://")) return "Radio";
    if (u.startsWith("media-source://media_source")) return "HA /media";
    if (u.startsWith("media-source://")) return "HA Media";
    if (u.startsWith("spotify:") || u.includes("open.spotify.com")) return "Spotify";
    if (u.startsWith("library://")) return "Music Assistant";
    if (u.startsWith("http://") || u.startsWith("https://")) return "Stream";
    return "";
  }

  _friendlySoundSummary(draft, isCompanion, t) {
    const uri = String(draft.sound_uri || "").trim();
    const title = String(draft.sound_title || "").trim();
    const src = String(draft.sound_source || "").toLowerCase();
    if ((!uri && !title) || (src === "system_alarm" && (!uri || uri.startsWith("content://")))) {
      return {
        title: title || (isCompanion ? t.lbl_phone_tone : t.lbl_no_sound),
        badge: isCompanion ? t.phone : "",
        hasCustom: Boolean(uri && !uri.startsWith("content://")),
      };
    }
    let display = title;
    if (!display && uri) {
      try {
        display = decodeURIComponent(uri.replace(/^media-source:\/\/media_source\/local\//i, "").replace(/^.*\//, ""));
      } catch {
        display = uri;
      }
      if (!display || display.length > 48) display = uri.slice(0, 48);
    }
    return { title: display, badge: this._soundBadge(uri), hasCustom: Boolean(uri) };
  }

  _filterAudioItems(children) {
    if (!Array.isArray(children)) return [];
    const skipCls = new Set(["image", "video", "camera", "tv_show", "movie", "season", "episode"]);
    const skipId = /^media-source:\/\/(camera|image|image_upload|frigate|ai_task|tts)\b/i;
    return children
      .filter((c) => {
        const cid = String(c?.media_content_id || "");
        const cls = String(c?.media_class || "").toLowerCase();
        if (skipCls.has(cls) || skipId.test(cid)) return false;
        return Boolean(c?.can_play || c?.can_expand);
      })
      .map((c) => ({
        title: String(c.title || c.media_content_id || ""),
        id: String(c.media_content_id || ""),
        type: String(c.media_content_type || ""),
        media_class: String(c.media_class || ""),
        can_play: Boolean(c.can_play),
        can_expand: Boolean(c.can_expand),
        thumbnail: String(c.thumbnail || ""),
      }));
  }

  async _loadMediaBrowser(node = null) {
    if (!this._editingAlarm || !this._hass) return;
    const t = getDict(this._hass);
    const mb = this._mb;
    const speakerEid = String(this._editingAlarm.draft.speaker_entity_id || "");
    mb.loading = true;
    mb.error = "";
    mb.filter = "";
    if (!node) mb.stack = [];
    this._render();

    try {
      if (mb.tab === "speaker" && speakerEid) {
        const msg = { type: "media_player/browse_media", entity_id: speakerEid };
        if (node) {
          msg.media_content_id = node.id;
          msg.media_content_type = node.type;
        }
        const res = await this._hass.callWS(msg);
        const items = this._filterAudioItems(res?.children || []);
        if (!node && items.length === 0) {
          // Plain non-MA speaker (Cast / Nest / ESPHome / etc.) -> gracefully switch to HA Media & Radio!
          mb.tab = "ha_media";
          mb.note = t.lbl_speaker_no_browse;
          mb.loading = false;
          await this._loadMediaBrowser(null);
          return;
        }
        mb.items = items;
      } else if (mb.tab === "ha_media") {
        const msg = { type: "media_source/browse_media" };
        if (node) msg.media_content_id = node.id;
        try {
          const res = await this._hass.callWS(msg);
          mb.items = this._filterAudioItems(res?.children || []);
        } catch {
          if (!node) {
            mb.items = [
              { title: t.lbl_local_media, id: "media-source://media_source", type: "directory", media_class: "directory", can_play: false, can_expand: true, thumbnail: "" },
              { title: t.lbl_radio_browser, id: "media-source://radio_browser", type: "directory", media_class: "directory", can_play: false, can_expand: true, thumbnail: "" },
            ];
          } else {
            mb.items = [];
          }
        }
      }
    } catch (err) {
      if (mb.tab === "speaker" && !node) {
        mb.tab = "ha_media";
        mb.note = t.lbl_speaker_no_browse;
        mb.loading = false;
        await this._loadMediaBrowser(null);
        return;
      }
      mb.items = [];
      mb.error = err?.message || String(err || "Failed to load media");
    }
    mb.loading = false;
    this._render();
  }

  _renderMediaListHtml(t) {
    const mb = this._mb;
    const q = (mb.filter || "").trim().toLowerCase();
    const visible = q ? mb.items.filter((it) => it.title.toLowerCase().includes(q)) : mb.items;
    if (mb.loading) return `<div class="mb-status">${esc(t.lbl_loading)}</div>`;
    if (mb.error) return `<div class="mb-status mb-err">${esc(mb.error)}</div>`;
    if (visible.length === 0) return `<div class="mb-status">${esc(t.lbl_empty_folder)}</div>`;

    return visible.slice(0, 80).map((it) => {
      const idx = mb.items.indexOf(it);
      const isRadio = it.id.includes("radio") || it.media_class === "radio";
      const thumb = it.thumbnail
        ? `<img class="mb-thumb" src="${esc(it.thumbnail)}" alt="" loading="lazy" />`
        : `<span class="mb-ico">${it.can_expand && !it.can_play ? SVG.folder : isRadio ? SVG.radio : SVG.music}</span>`;
      const rowAct = it.can_expand ? "mb_expand" : "mb_pick";
      const pickBtn = it.can_play && it.can_expand
        ? `<button type="button" class="btn btn-primary mb-pick-btn" data-action="mb_pick" data-idx="${idx}">${esc(t.btn_select)}</button>`
        : "";
      const chev = it.can_expand ? `<span class="mb-chev">›</span>` : "";
      return `
        <div class="mb-item">
          <button type="button" class="mb-row-btn" data-action="${rowAct}" data-idx="${idx}">
            ${thumb}
            <span class="mb-title">${esc(it.title)}</span>
            ${chev}
          </button>
          ${pickBtn}
        </div>
      `;
    }).join("");
  }

  _renderMediaBrowser(isCompanion, draft, t) {
    const mb = this._mb;
    const hasSpeaker = Boolean(draft.speaker_entity_id);
    const tabs = [];
    if (hasSpeaker) tabs.push(["speaker", t.tab_speaker_lib]);
    tabs.push(["ha_media", t.tab_ha_media]);
    if (isCompanion) tabs.push(["phone", t.tab_phone_tone]);
    tabs.push(["custom", t.tab_custom_url]);

    const tabBar = tabs.map(([id, lbl]) =>
      `<button type="button" class="mb-tab ${mb.tab === id ? "on" : ""}" data-action="mb_tab" data-tab="${id}">${esc(lbl)}</button>`
    ).join("");

    let body = "";
    if (mb.tab === "phone") {
      body = `
        <div class="mb-panel">
          <div class="mb-hint">${esc(t.lbl_phone_tone_hint)}</div>
          <button type="button" class="btn btn-primary" data-action="mb_use_phone_tone">${esc(t.lbl_phone_tone)}</button>
        </div>
      `;
    } else if (mb.tab === "custom") {
      body = `
        <div class="mb-panel">
          <input type="text" id="mb_custom_title" value="${esc(draft.sound_title || "")}" placeholder="${esc(t.lbl_custom_name)}" />
          <input type="text" id="mb_custom_uri" value="${esc(draft.sound_uri || "")}" placeholder="${esc(t.lbl_custom_url_ph)}" />
          <div class="mb-custom-acts">
            <button type="button" class="btn btn-primary" data-action="mb_apply_custom">${esc(t.btn_apply)}</button>
          </div>
        </div>
      `;
    } else {
      const curFolder = mb.stack.length > 0 ? mb.stack[mb.stack.length - 1].title : "";
      const nav = mb.stack.length > 0
        ? `<div class="mb-nav"><button type="button" class="btn mb-back-btn" data-action="mb_back">← ${esc(t.lbl_back)}</button><span class="mb-crumb">${esc(curFolder)}</span></div>`
        : "";
      const noteText = mb.note || (!hasSpeaker && isCompanion && mb.tab === "ha_media" ? t.lbl_phone_media_hint : "");
      const noteHtml = noteText ? `<div class="mb-note">${esc(noteText)}</div>` : "";
      const filterHtml = mb.items.length > 5
        ? `<input type="text" class="mb-filter" value="${esc(mb.filter || "")}" placeholder="${esc(t.lbl_filter_media)}" />`
        : "";
      body = `${noteHtml}${nav}${filterHtml}<div class="mb-list">${this._renderMediaListHtml(t)}</div>`;
    }

    return `
      <div class="mb-box">
        <div class="mb-tabs">${tabBar}</div>
        ${body}
      </div>
    `;
  }

  static getConfigElement() { return document.createElement("hassclock-card-editor"); }
  static getStubConfig() {
    return { title: "HassClock", entities: [], compact: false, show_add_button: true, show_skip_button: true, show_test_button: true, show_meta: true, show_delete_button: false };
  }

  setConfig(config) {
    this._config = {
      title: config.title !== undefined ? config.title : "HassClock",
      entities: Array.isArray(config.entities) ? config.entities : [],
      compact: Boolean(config.compact),
      show_add_button: config.show_add_button !== false,
      show_skip_button: config.show_skip_button !== false,
      show_test_button: config.show_test_button !== false,
      show_meta: config.show_meta !== false,
      show_delete_button: Boolean(config.show_delete_button),
    };
    this._lastSig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    // Never clobber an open settings drawer while user is actively typing/selecting
    if (this._editingAlarm || this._editingDevice) return;
    const sig = this._computeSignature();
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this._render();
    }
  }

  getCardSize() {
    const count = getHassClockStatusEntities(this._hass, this._config.entities).length || 1;
    return this._config.compact ? Math.max(2, count * 2) : Math.max(3, count * 3);
  }

  _computeSignature() {
    const ents = getHassClockStatusEntities(this._hass, this._config.entities);
    const lang = this._hass?.locale?.language || this._hass?.language || "en";
    return lang + "|" + JSON.stringify(ents.map((s) => [s.entity_id, s.state, s.attributes.pending_commands, s.attributes.bedtime_active, s.attributes.next_alarm, s.attributes.dynamic_offset_minutes, s.attributes.alarms, s.attributes.device_settings])) +
      "|" + String(this._addingFor || "") + "|" + JSON.stringify(this._editingTime) + "|" + Boolean(this._editingAlarm) + "|" + Boolean(this._editingDevice) + "|" + Array.from(this._addDays).sort().join(",");
  }

  _callService(service, data) {
    if (this._hass) this._hass.callService("hassclock", service, data);
  }

  _formatCountdown(iso) {
    if (!iso) return "";
    const diffMs = Date.parse(iso) - Date.now();
    if (!Number.isFinite(diffMs) || diffMs <= 0) return "";
    const totalMin = Math.ceil(diffMs / 60000);
    const d = Math.floor(totalMin / 1440), h = Math.floor((totalMin % 1440) / 60), m = totalMin % 60;
    const t = getDict(this._hass);
    return d > 0 ? t.in_dhm(d, h, m) : h > 0 ? t.in_hm(h, m) : t.in_m(m);
  }

  _formatDays(days) {
    const t = getDict(this._hass);
    if (!Array.isArray(days) || days.length === 0) return t.once;
    if (days.length === 7) return t.every_day;
    const sorted = [...days].sort((a, b) => a - b);
    if (sorted.join(",") === "1,2,3,4,5") return t.weekdays;
    if (sorted.join(",") === "6,7") return t.weekend;
    return sorted.map((d) => t.days[d - 1] || "").join(" ");
  }

  _renderAlarmDrawer(entryId, isCompanion, draft, t) {
    const players = listEntitiesByDomain(this._hass, ["media_player"]);
    const lights = listEntitiesByDomain(this._hass, ["light"], /(_led|_led_ring|_drum_light|_indicator)$/);
    const actions = listEntitiesByDomain(this._hass, ["script", "scene", "input_boolean"]);
    const skipEnts = listEntitiesByDomain(this._hass, ["input_select", "input_boolean", "binary_sensor", "calendar"]);
    const selLights = new Set(draft.wake_up_lights || []);
    const daySet = new Set(draft.days || []);

    const dayPills = t.days.map((lbl, i) => `<button type="button" class="day-pill ${daySet.has(i + 1) ? "on" : ""}" data-action="ed_day" data-day="${i + 1}">${esc(lbl)}</button>`).join("");
    const lightChips = lights.slice(0, 40).map((l) =>
      `<button type="button" class="light-chip ${selLights.has(l.id) ? "on" : ""}" data-action="ed_light" data-eid="${esc(l.id)}">${esc(l.name)}</button>`
    ).join("");

    return `
      <div class="drawer">
        <div class="drawer-grid">
          <label class="field">
            <span>${esc(t.lbl_label)}</span>
            <input type="text" id="ed_label" value="${esc(draft.label || "")}" />
          </label>
          <div class="field field-wide">
            <span>${esc(t.lbl_days)}</span>
            <div class="day-pills">${dayPills}</div>
          </div>
          <label class="field">
            <span>${esc(t.lbl_speaker)}</span>
            <select id="ed_speaker">
              <option value="" ${!draft.speaker_entity_id ? "selected" : ""}>${esc(isCompanion ? t.lbl_phone_speaker : t.lbl_none)}</option>
              ${players.map((p) => `<option value="${esc(p.id)}" ${draft.speaker_entity_id === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span>${esc(t.lbl_volume)}: <strong id="ed_vol_lbl">${Number(draft.volume ?? 65)}%</strong></span>
            <input type="range" id="ed_volume" min="5" max="100" step="5" value="${Number(draft.volume ?? 65)}" />
          </label>
          <div class="field field-wide">
            <span>${esc(t.lbl_sound)}</span>
            ${(() => {
              const s = this._friendlySoundSummary(draft, isCompanion, t);
              return `
                <div class="sound-picker-row">
                  <div class="sound-current">
                    <span class="sound-ico">${SVG.music}</span>
                    <span class="sound-name">${esc(s.title)}</span>
                    ${s.badge ? `<span class="chip">${esc(s.badge)}</span>` : ""}
                  </div>
                  <div class="sound-btns">
                    <button type="button" class="btn ${this._mb.open ? "btn-primary" : ""}" data-action="mb_toggle">${esc(t.btn_browse)}</button>
                    ${s.hasCustom ? `<button type="button" class="icon-btn" title="${esc(t.cancel)}" data-action="mb_clear">✕</button>` : ""}
                  </div>
                </div>
                ${this._mb.open ? this._renderMediaBrowser(isCompanion, draft, t) : ""}
              `;
            })()}
          </div>
          <label class="field check-row">
            <input type="checkbox" id="ed_wakeup" ${draft.wake_up_light ? "checked" : ""} />
            <span>${esc(t.lbl_wakeup)}</span>
          </label>
          <label class="field">
            <span>${esc(t.lbl_sunrise_min)}</span>
            <input type="number" id="ed_sunrise_min" min="1" max="60" value="${Number(draft.wake_up_duration ?? 15)}" />
          </label>
          ${lights.length > 0 ? `<div class="field field-wide"><span>${esc(t.lbl_lights)} (${selLights.size})</span><div class="light-chips">${lightChips}</div></div>` : ""}
          <label class="field">
            <span>${esc(t.lbl_snooze_min)}</span>
            <input type="number" id="ed_snooze_min" min="1" max="60" value="${Number(draft.snooze_minutes ?? 9)}" />
          </label>
          <label class="field check-row">
            <input type="checkbox" id="ed_only_home" ${draft.only_when_home ? "checked" : ""} />
            <span>${esc(t.lbl_only_home)}</span>
          </label>
          <label class="field">
            <span>${esc(t.lbl_skip_entity)}</span>
            <select id="ed_skip_entity">
              <option value="">${esc(t.lbl_none)}</option>
              ${skipEnts.map((e) => `<option value="${esc(e.id)}" ${draft.skip_condition_entity === e.id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span>${esc(t.lbl_skip_state)}</span>
            <input type="text" id="ed_skip_state" value="${esc(draft.skip_condition_state || "")}" placeholder="Holiday,Away" />
          </label>
          <label class="field">
            <span>${esc(t.lbl_on_ring)}</span>
            <select id="ed_on_ring">
              <option value="">${esc(t.lbl_none)}</option>
              ${actions.map((e) => `<option value="${esc(e.id)}" ${draft.ha_on_ring_entity === e.id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span>${esc(t.lbl_on_dismiss)}</span>
            <select id="ed_on_dismiss">
              <option value="">${esc(t.lbl_none)}</option>
              ${actions.map((e) => `<option value="${esc(e.id)}" ${draft.ha_on_dismiss_entity === e.id ? "selected" : ""}>${esc(e.name)}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="drawer-actions">
          <button type="button" class="btn btn-primary" data-action="save_alarm_drawer" data-entry="${esc(entryId)}">${esc(t.save)}</button>
          <button type="button" class="btn" data-action="cancel_alarm_drawer">${esc(t.cancel)}</button>
        </div>
      </div>
    `;
  }

  _renderDeviceDrawer(entryId, isCompanion, draft, t) {
    const persons = listEntitiesByDomain(this._hass, ["person"]);
    const buttons = listEntitiesByDomain(this._hass, ["event", "input_button"]).concat(
      listEntitiesByDomain(this._hass, ["sensor"]).filter((s) => s.id.endsWith("_action"))
    );
    const actOpts = (cur) => [
      ["off", t.act_off], ["snooze", t.act_snooze], ["snooze_short", t.act_snooze5], ["dismiss", t.act_dismiss],
    ].map(([v, lbl]) => `<option value="${v}" ${(cur || "off") === v ? "selected" : ""}>${esc(lbl)}</option>`).join("");

    return `
      <div class="drawer">
        <div class="drawer-title">${esc(t.device_settings)}</div>
        <div class="drawer-grid">
          <label class="field">
            <span>${esc(t.lbl_person)}</span>
            <select id="dev_person">
              <option value="">${esc(t.lbl_none)}</option>
              ${persons.map((p) => `<option value="${esc(p.id)}" ${draft.person_entity === p.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
            </select>
          </label>
          ${isCompanion ? `<label class="field check-row"><input type="checkbox" id="dev_dnd" ${draft.turn_off_dnd_on_alarm !== false ? "checked" : ""} /><span>${esc(t.lbl_dnd_off)}</span></label>` : ""}
          <label class="field check-row field-wide">
            <input type="checkbox" id="dev_btn_en" ${draft.physical_button_enabled ? "checked" : ""} />
            <span>${esc(t.lbl_phys_btn)}</span>
          </label>
          <label class="field field-wide">
            <span>${esc(t.lbl_btn_entity)}</span>
            <select id="dev_btn_ent">
              <option value="">${esc(t.lbl_none)}</option>
              ${buttons.map((b) => `<option value="${esc(b.id)}" ${draft.physical_button_entity === b.id ? "selected" : ""}>${esc(b.name)}</option>`).join("")}
            </select>
          </label>
          <label class="field"><span>${esc(t.lbl_click1)}</span><select id="dev_btn_1">${actOpts(draft.physical_button_single)}</select></label>
          <label class="field"><span>${esc(t.lbl_click2)}</span><select id="dev_btn_2">${actOpts(draft.physical_button_double)}</select></label>
          <label class="field"><span>${esc(t.lbl_long)}</span><select id="dev_btn_long">${actOpts(draft.physical_button_long)}</select></label>
        </div>
        <div class="drawer-actions">
          <button type="button" class="btn btn-primary" data-action="save_dev_drawer" data-entry="${esc(entryId)}">${esc(t.save)}</button>
          <button type="button" class="btn" data-action="cancel_dev_drawer">${esc(t.cancel)}</button>
        </div>
      </div>
    `;
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const entities = getHassClockStatusEntities(this._hass, this._config.entities);
    const title = esc(this._config.title || "");
    const compact = this._config.compact;

    const deviceBlocks = entities.map((stateObj) => {
      const a = stateObj.attributes || {};
      const entryId = a.entry_id || "";
      const isCompanion = a.mode === "companion";
      const status = stateObj.state || "idle";
      const isRinging = status === "ringing";
      const isPreAlarm = status === "pre_alarm";
      const alarms = Array.isArray(a.alarms) ? a.alarms : [];
      const countdown = this._formatCountdown(a.next_alarm);
      const pending = Number(a.pending_commands || 0);
      const frostOffset = Number(a.dynamic_offset_minutes || 0);
      const devDrawerOpen = this._editingDevice && this._editingDevice.entryId === entryId;

      const banner = isRinging
        ? `<div class="ringing-banner"><div class="ringing-text"><span class="pulse-dot"></span><strong>${esc(t.alarm_ringing)}</strong></div><div class="ringing-actions"><button class="btn btn-snooze" data-action="snooze" data-entry="${esc(entryId)}">${esc(t.snooze)}</button><button class="btn btn-dismiss" data-action="dismiss" data-entry="${esc(entryId)}">${esc(t.dismiss)}</button></div></div>`
        : isPreAlarm
        ? `<div class="prealarm-banner"><div class="ringing-text">${SVG.sun}<strong>${esc(t.pre_alarm)}</strong></div><button class="btn" data-action="dismiss" data-entry="${esc(entryId)}">${esc(t.dismiss)}</button></div>`
        : "";

      const alarmRows = alarms.length === 0
        ? `<div class="empty-row">${esc(t.waiting_sync)}</div>`
        : alarms.map((al) => {
            const enabled = Boolean(al.enabled);
            const skipNext = Boolean(al.skip_next);
            const hour = Number.isFinite(Number(al.hour)) ? Number(al.hour) : 7;
            const minute = Number.isFinite(Number(al.minute)) ? Number(al.minute) : 0;
            const timeStr = `${pad2(hour)}:${pad2(minute)}`;
            const isEdTime = this._editingTime && this._editingTime.entryId === entryId && this._editingTime.alarmId === String(al.id);
            const isEdAlarm = this._editingAlarm && this._editingAlarm.entryId === entryId && this._editingAlarm.alarmId === String(al.id);

            const daysText = this._formatDays(al.days);
            const spkName = al.speaker || (al.speaker_entity_id ? (this._hass?.states?.[al.speaker_entity_id]?.attributes?.friendly_name || al.speaker_entity_id) : "");
            const metaParts = [daysText, al.label && al.label.toLowerCase() !== daysText.toLowerCase() ? al.label : "", spkName].filter(Boolean);
            const metaHtml = this._config.show_meta
              ? `<div class="alarm-meta">${esc(metaParts.join(" · "))}${al.wake_up_light ? ` · <span class="sun-icon">${SVG.sun}</span>` : ""}</div>`
              : "";

            const stepperHtml = isEdTime
              ? `<div class="time-stepper">
                  <div class="step-group"><button type="button" class="step-btn" data-action="step_h" data-delta="-1">−</button><span class="step-val">${pad2(this._editingTime.hour)}</span><button type="button" class="step-btn" data-action="step_h" data-delta="1">+</button></div>
                  <span class="step-colon">:</span>
                  <div class="step-group"><button type="button" class="step-btn" data-action="step_m" data-delta="-5">−5</button><button type="button" class="step-btn" data-action="step_m" data-delta="-1">−</button><span class="step-val">${pad2(this._editingTime.minute)}</span><button type="button" class="step-btn" data-action="step_m" data-delta="1">+</button><button type="button" class="step-btn" data-action="step_m" data-delta="5">+5</button></div>
                  <div class="step-actions"><button type="button" class="btn btn-primary" data-action="save_time">${esc(t.save)}</button><button type="button" class="btn" data-action="cancel_time">${esc(t.cancel)}</button></div>
                </div>`
              : "";

            const drawerHtml = isEdAlarm ? this._renderAlarmDrawer(entryId, isCompanion, this._editingAlarm.draft, t) : "";

            return `
              <div class="alarm-wrap">
                <div class="alarm-row ${enabled ? "" : "disabled"}">
                  <div class="alarm-left">
                    <div class="time-wrap">
                      <button type="button" class="time-btn ${isEdTime ? "editing" : ""}" title="${esc(t.edit_time)}" data-action="open_time" data-entry="${esc(entryId)}" data-alarm="${esc(al.id)}" data-hour="${hour}" data-minute="${minute}"><span>${esc(timeStr)}</span><span class="edit-ico">${SVG.edit}</span></button>
                      ${skipNext ? `<span class="chip chip-warn">${esc(t.skipped)}</span>` : ""}
                    </div>
                    ${metaHtml}
                  </div>
                  <div class="alarm-right">
                    <button class="icon-btn ${isEdAlarm ? "open" : ""}" title="${esc(t.edit_settings)}" data-action="open_alarm_drawer" data-entry="${esc(entryId)}" data-alarm="${esc(al.id)}">${SVG.tune}</button>
                    ${isCompanion && this._config.show_delete_button ? `<button class="icon-btn icon-danger" title="${esc(t.delete_alarm)}" data-action="delete_alarm" data-entry="${esc(entryId)}" data-alarm="${esc(al.id)}">${SVG.trash}</button>` : ""}
                    ${this._config.show_skip_button ? `<button class="icon-btn ${skipNext ? "active" : ""}" title="${esc(skipNext ? t.restore_next : t.skip_next)}" data-action="skip_next" data-entry="${esc(entryId)}" data-alarm="${esc(al.id)}" data-skip="${skipNext ? "false" : "true"}">${SVG.skip}</button>` : ""}
                    <label class="switch"><input type="checkbox" ${enabled ? "checked" : ""} data-action="toggle" data-entry="${esc(entryId)}" data-alarm="${esc(al.id)}" /><span class="slider"></span></label>
                  </div>
                </div>
                ${stepperHtml}
                ${drawerHtml}
              </div>
            `;
          }).join("");

      const dayPills = t.days.map((lbl, i) => `<button type="button" class="day-pill ${this._addDays.has(i + 1) ? "on" : ""}" data-action="toggle_day" data-day="${i + 1}">${esc(lbl)}</button>`).join("");
      const addForm = this._addingFor === entryId
        ? `<div class="add-form"><div class="add-row"><div class="select-time"><select class="add-hour">${numOptions(24, this._addHour)}</select><span>:</span><select class="add-minute">${numOptions(60, this._addMinute)}</select></div><input type="text" class="add-label" value="${esc(this._addLabel)}" placeholder="${esc(t.label_placeholder)}" /></div><div class="add-row"><div class="day-pills">${dayPills}</div><div class="add-btns"><button class="btn btn-primary" data-action="confirm_add" data-entry="${esc(entryId)}">${esc(t.add)}</button><button class="btn" data-action="cancel_add">${esc(t.cancel)}</button></div></div></div>`
        : "";
      const footerActions = isCompanion
        ? (this._config.show_add_button ? `<button class="btn-link" data-action="open_add" data-entry="${esc(entryId)}">+ ${esc(t.add_alarm_btn)}</button>` : "")
        : (this._config.show_test_button ? `<button class="btn-link" data-action="test_alarm" data-entry="${esc(entryId)}">▶ ${esc(t.test_alarm_btn)}</button>` : "");

      return `
        <div class="device-block">
          <div class="device-header">
            <div class="device-title-row">
              <span class="device-name">${esc(a.name || stateObj.entity_id)}</span>
              <span class="chip">${esc(isCompanion ? t.phone : t.ha_badge)}</span>
              ${a.bedtime_active ? `<span class="chip chip-night">${SVG.moon} ${esc(t.bedtime)}</span>` : ""}
              ${frostOffset > 0 ? `<span class="chip chip-frost">-${frostOffset}m</span>` : ""}
              ${pending > 0 ? `<span class="chip chip-sync">${SVG.sync} ${esc(t.pending_sync(pending))}</span>` : ""}
            </div>
            <div class="device-right">
              <span class="device-sub">${esc(countdown || (t[`status_${status}`] || status))}</span>
              <button class="icon-btn ${devDrawerOpen ? "open" : ""}" title="${esc(t.device_settings)}" data-action="open_dev_drawer" data-entry="${esc(entryId)}">${SVG.gear}</button>
            </div>
          </div>
          ${devDrawerOpen ? this._renderDeviceDrawer(entryId, isCompanion, this._editingDevice.draft, t) : ""}
          ${banner}
          <div class="alarm-list">${alarmRows}</div>
          ${addForm}
          ${footerActions ? `<div class="device-footer">${footerActions}</div>` : ""}
        </div>
      `;
    }).join("");

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_CSS}
        ha-card { padding: ${compact ? "12px" : "16px"}; }
        .card-header { font-size: ${compact ? "1.02rem" : "1.15rem"}; margin-bottom: ${compact ? "8px" : "12px"}; }
        .device-block { padding: ${compact ? "9px 10px" : "12px"}; margin-bottom: ${compact ? "8px" : "12px"}; }
        .device-block:last-child { margin-bottom: 0; }
        .device-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: ${compact ? "5px" : "8px"}; }
        .device-title-row, .device-right { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .device-name { font-weight: 600; font-size: ${compact ? "0.92rem" : "0.98rem"}; }
        .device-sub { font-size: 0.78rem; color: var(--secondary-text-color); white-space: nowrap; }
        .sun-icon { color: #ffa726; }
        @keyframes hc-pulse { 0% { box-shadow: 0 0 0 0 rgba(239,83,80,0.55); } 70% { box-shadow: 0 0 0 8px rgba(239,83,80,0); } 100% { box-shadow: 0 0 0 0 rgba(239,83,80,0); } }
        .ringing-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: rgba(244,67,54,0.16); border: 1px solid rgba(244,67,54,0.45); border-radius: 10px; padding: 10px 12px; margin-bottom: 10px; }
        .prealarm-banner { display: flex; align-items: center; justify-content: space-between; gap: 8px; background: rgba(255,167,38,0.15); border: 1px solid rgba(255,167,38,0.42); border-radius: 10px; padding: 8px 12px; margin-bottom: 10px; color: #ffa726; }
        .ringing-text { display: flex; align-items: center; gap: 8px; }
        .pulse-dot { width: 10px; height: 10px; border-radius: 50%; background: #ef5350; animation: hc-pulse 1.5s infinite; }
        .ringing-actions { display: flex; gap: 6px; }
        .alarm-wrap { border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .alarm-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: ${compact ? "6px 0" : "9px 0"}; }
        .alarm-row.disabled { opacity: 0.5; }
        .alarm-left { min-width: 0; flex: 1; }
        .time-wrap { display: flex; align-items: center; gap: 8px; }
        .time-btn { display: inline-flex; align-items: center; gap: 6px; background: transparent; border: 1px solid transparent; border-radius: 8px; color: var(--primary-text-color); font-size: ${compact ? "1.3rem" : "1.52rem"}; font-weight: 600; font-family: inherit; font-variant-numeric: tabular-nums; padding: 1px 6px 1px 2px; cursor: pointer; letter-spacing: -0.02em; }
        .time-btn:hover, .time-btn.editing { border-color: var(--primary-color, #03a9f4); background: rgba(3,169,244,0.08); }
        .edit-ico { opacity: 0.35; display: inline-flex; align-items: center; color: var(--secondary-text-color); }
        .time-btn:hover .edit-ico, .time-btn.editing .edit-ico { opacity: 0.9; color: var(--primary-color, #03a9f4); }
        .time-stepper { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 8px 10px; margin-bottom: 8px; border-radius: 10px; background: var(--card-background-color, rgba(0,0,0,0.18)); border: 1px solid var(--primary-color, #03a9f4); }
        .step-group { display: inline-flex; align-items: center; gap: 4px; }
        .step-btn { min-width: 28px; height: 28px; border-radius: 7px; border: 1px solid var(--divider-color, rgba(255,255,255,0.2)); background: transparent; color: var(--primary-text-color); font-size: 0.8rem; font-weight: 600; cursor: pointer; padding: 0 6px; }
        .step-val { min-width: 26px; text-align: center; font-weight: 700; font-size: 1.05rem; font-variant-numeric: tabular-nums; }
        .step-colon { font-weight: 700; opacity: 0.6; }
        .step-actions { display: flex; gap: 6px; margin-left: auto; }
        .alarm-meta { font-size: 0.78rem; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-left: 2px; }
        .alarm-right { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
        .drawer { margin: 4px 0 10px; padding: 12px; border-radius: 10px; background: var(--card-background-color, rgba(0,0,0,0.22)); border: 1px solid var(--primary-color, #03a9f4); }
        .drawer-title { font-weight: 600; font-size: 0.88rem; margin-bottom: 10px; color: var(--primary-color, #03a9f4); }
        .drawer-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 10px; }
        .field { display: flex; flex-direction: column; gap: 4px; font-size: 0.78rem; color: var(--secondary-text-color); }
        .field-wide { grid-column: 1 / -1; }
        .check-row { flex-direction: row; align-items: center; gap: 8px; color: var(--primary-text-color); cursor: pointer; padding-top: 4px; }
        .light-chips { display: flex; flex-wrap: wrap; gap: 5px; max-height: 110px; overflow-y: auto; padding-top: 2px; }
        .light-chip { border: 1px solid var(--divider-color, rgba(255,255,255,0.2)); background: transparent; color: var(--secondary-text-color); border-radius: 999px; padding: 3px 9px; font-size: 0.74rem; cursor: pointer; }
        .light-chip.on { background: rgba(255,167,38,0.2); border-color: #ffa726; color: #ffa726; font-weight: 500; }
        .sound-picker-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; border-radius: 8px; border: 1px solid var(--divider-color, rgba(255,255,255,0.2)); background: var(--card-background-color, rgba(0,0,0,0.2)); }
        .sound-current { display: flex; align-items: center; gap: 7px; min-width: 0; flex: 1; }
        .sound-ico { color: var(--primary-color, #03a9f4); display: inline-flex; flex-shrink: 0; }
        .sound-name { color: var(--primary-text-color); font-size: 0.84rem; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .sound-btns { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
        .mb-box { margin-top: 6px; padding: 8px; border-radius: 9px; border: 1px solid var(--divider-color, rgba(255,255,255,0.16)); background: var(--secondary-background-color, rgba(0,0,0,0.22)); display: flex; flex-direction: column; gap: 7px; }
        .mb-tabs { display: flex; flex-wrap: wrap; gap: 4px; }
        .mb-tab { border: 1px solid var(--divider-color, rgba(255,255,255,0.18)); background: transparent; color: var(--secondary-text-color); border-radius: 7px; padding: 4px 8px; font-size: 0.74rem; font-weight: 500; cursor: pointer; font-family: inherit; }
        .mb-tab.on { background: var(--primary-color, #03a9f4); border-color: transparent; color: #fff; }
        .mb-note { font-size: 0.74rem; color: var(--secondary-text-color); padding: 4px 6px; border-radius: 6px; background: rgba(3,169,244,0.1); }
        .mb-nav { display: flex; align-items: center; gap: 8px; }
        .mb-back-btn { padding: 3px 8px; font-size: 0.75rem; }
        .mb-crumb { font-size: 0.78rem; font-weight: 600; color: var(--primary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .mb-filter { width: 100%; box-sizing: border-box; font-size: 0.8rem !important; padding: 5px 8px !important; }
        .mb-list { display: flex; flex-direction: column; gap: 3px; max-height: 220px; overflow-y: auto; }
        .mb-item { display: flex; align-items: center; gap: 5px; }
        .mb-row-btn { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; text-align: left; background: transparent; border: 1px solid transparent; border-radius: 7px; padding: 5px 6px; color: var(--primary-text-color); cursor: pointer; font-family: inherit; font-size: 0.82rem; }
        .mb-row-btn:hover { background: rgba(3,169,244,0.12); border-color: rgba(3,169,244,0.3); }
        .mb-thumb { width: 26px; height: 26px; border-radius: 5px; object-fit: cover; flex-shrink: 0; }
        .mb-ico { width: 26px; height: 26px; border-radius: 5px; background: rgba(3,169,244,0.14); color: var(--primary-color, #03a9f4); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .mb-title { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .mb-chev { color: var(--secondary-text-color); font-size: 1rem; padding-left: 4px; }
        .mb-pick-btn { padding: 4px 8px; font-size: 0.74rem; flex-shrink: 0; }
        .mb-status { font-size: 0.8rem; color: var(--secondary-text-color); padding: 10px 4px; text-align: center; }
        .mb-err { color: #ef5350; }
        .mb-panel { display: flex; flex-direction: column; gap: 7px; padding: 4px 2px; }
        .mb-hint { font-size: 0.76rem; color: var(--secondary-text-color); line-height: 1.35; }
        .mb-custom-acts { display: flex; justify-content: flex-end; }
        .drawer-actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 12px; padding-top: 8px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .device-footer { margin-top: 8px; padding-top: 6px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .add-form { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .add-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: space-between; }
        .select-time { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; }
        .add-label { flex: 1; min-width: 110px; }
        .add-btns { display: flex; gap: 6px; }
      </style>
      <ha-card>
        ${title ? `<div class="card-header">${SVG.alarm}<span>${title}</span></div>` : ""}
        ${entities.length === 0 ? `<div class="empty-row">${esc(t.no_devices)}</div>` : deviceBlocks}
      </ha-card>
    `;
    this._bindEvents();
  }

  _findDevice(entryId) {
    return getHassClockStatusEntities(this._hass, this._config.entities).find((s) => s.attributes?.entry_id === entryId);
  }

  _syncAlarmDraftFromDom() {
    const r = this.shadowRoot;
    if (!r || !this._editingAlarm) return;
    const d = this._editingAlarm.draft;
    const val = (id) => r.getElementById(id)?.value;
    const chk = (id) => Boolean(r.getElementById(id)?.checked);
    if (r.getElementById("ed_label")) d.label = val("ed_label");
    if (r.getElementById("ed_speaker")) d.speaker_entity_id = val("ed_speaker");
    if (r.getElementById("ed_volume")) d.volume = Number(val("ed_volume"));
    if (r.getElementById("ed_sound_uri")) d.sound_uri = val("ed_sound_uri");
    if (r.getElementById("ed_wakeup")) d.wake_up_light = chk("ed_wakeup");
    if (r.getElementById("ed_sunrise_min")) d.wake_up_duration = Number(val("ed_sunrise_min"));
    if (r.getElementById("ed_snooze_min")) d.snooze_minutes = Number(val("ed_snooze_min"));
    if (r.getElementById("ed_only_home")) d.only_when_home = chk("ed_only_home");
    if (r.getElementById("ed_skip_entity")) d.skip_condition_entity = val("ed_skip_entity");
    if (r.getElementById("ed_skip_state")) d.skip_condition_state = val("ed_skip_state");
    if (r.getElementById("ed_on_ring")) d.ha_on_ring_entity = val("ed_on_ring");
    if (r.getElementById("ed_on_dismiss")) d.ha_on_dismiss_entity = val("ed_on_dismiss");
  }

  _bindEvents() {
    const root = this.shadowRoot;
    if (!root) return;

    root.querySelectorAll('input[data-action="toggle"]').forEach((el) => {
      el.addEventListener("change", (ev) => {
        const t = ev.currentTarget;
        this._callService("set_alarm", { entry_id: t.dataset.entry, alarm_id: t.dataset.alarm, enabled: t.checked });
      });
    });

    const volSlider = root.getElementById("ed_volume");
    if (volSlider) {
      volSlider.addEventListener("input", (e) => {
        const lbl = root.getElementById("ed_vol_lbl");
        if (lbl) lbl.textContent = `${e.target.value}%`;
      });
    }
    const spkSel = root.getElementById("ed_speaker");
    if (spkSel) {
      spkSel.addEventListener("change", () => {
        this._syncAlarmDraftFromDom();
        if (this._mb.open) {
          this._mb.note = "";
          this._mb.tab = this._editingAlarm.draft.speaker_entity_id ? "speaker" : "ha_media";
          this._loadMediaBrowser(null);
        }
      });
    }
    const mbFilter = root.querySelector(".mb-filter");
    if (mbFilter) {
      mbFilter.addEventListener("input", (e) => {
        this._mb.filter = e.target.value;
        const listEl = root.querySelector(".mb-list");
        if (listEl) {
          listEl.innerHTML = this._renderMediaListHtml(getDict(this._hass));
          this._bindMediaListButtons(listEl);
        }
      });
    }
    const addHourEl = root.querySelector(".add-hour");
    if (addHourEl) addHourEl.addEventListener("change", (e) => { this._addHour = Number(e.target.value); });
    const addMinEl = root.querySelector(".add-minute");
    if (addMinEl) addMinEl.addEventListener("change", (e) => { this._addMinute = Number(e.target.value); });
    const addLblEl = root.querySelector(".add-label");
    if (addLblEl) addLblEl.addEventListener("input", (e) => { this._addLabel = e.target.value; });

    root.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        const act = b.dataset.action;
        const entryId = b.dataset.entry;

        if (act === "snooze" || act === "dismiss" || act === "test_alarm") {
          this._callService(act, { entry_id: entryId });
        } else if (act === "skip_next") {
          this._callService("set_alarm", { entry_id: entryId, alarm_id: b.dataset.alarm, skip_next: b.dataset.skip === "true" });
        } else if (act === "delete_alarm") {
          this._callService("delete_alarm", { entry_id: entryId, alarm_id: b.dataset.alarm });
        } else if (act === "open_time") {
          const aid = b.dataset.alarm;
          this._editingAlarm = null;
          this._editingTime = (this._editingTime && this._editingTime.entryId === entryId && this._editingTime.alarmId === aid)
            ? null : { entryId, alarmId: aid, hour: Number(b.dataset.hour) || 0, minute: Number(b.dataset.minute) || 0 };
          this._render();
        } else if (act === "step_h" && this._editingTime) {
          this._editingTime.hour = (this._editingTime.hour + Number(b.dataset.delta) + 24) % 24;
          this._render();
        } else if (act === "step_m" && this._editingTime) {
          this._editingTime.minute = (this._editingTime.minute + Number(b.dataset.delta) + 60) % 60;
          this._render();
        } else if (act === "save_time" && this._editingTime) {
          const ed = this._editingTime;
          this._editingTime = null;
          this._callService("set_alarm", { entry_id: ed.entryId, alarm_id: ed.alarmId, hour: ed.hour, minute: ed.minute });
          this._render();
        } else if (act === "cancel_time") {
          this._editingTime = null;
          this._render();
        } else if (act === "open_alarm_drawer") {
          const aid = b.dataset.alarm;
          this._editingTime = null;
          this._editingDevice = null;
          this._mb = this._newMbState();
          if (this._editingAlarm && this._editingAlarm.entryId === entryId && this._editingAlarm.alarmId === aid) {
            this._editingAlarm = null;
          } else {
            const dev = this._findDevice(entryId);
            const al = (dev?.attributes?.alarms || []).find((x) => String(x.id) === String(aid)) || {};
            this._editingAlarm = { entryId, alarmId: aid, draft: JSON.parse(JSON.stringify(al)) };
          }
          this._render();
        } else if (act === "mb_toggle" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          if (this._mb.open) {
            this._mb.open = false;
            this._render();
          } else {
            this._mb = this._newMbState();
            this._mb.open = true;
            this._mb.tab = this._editingAlarm.draft.speaker_entity_id ? "speaker" : "ha_media";
            this._loadMediaBrowser(null);
          }
        } else if (act === "mb_clear" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          this._editingAlarm.draft.sound_source = "system_alarm";
          this._editingAlarm.draft.sound_uri = "";
          this._editingAlarm.draft.sound_title = "";
          this._mb.open = false;
          this._render();
        } else if (act === "mb_tab" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          this._mb.tab = b.dataset.tab;
          this._mb.note = "";
          this._mb.error = "";
          this._mb.stack = [];
          this._mb.filter = "";
          if (this._mb.tab === "speaker" || this._mb.tab === "ha_media") {
            this._loadMediaBrowser(null);
          } else {
            this._render();
          }
        } else if (act === "mb_back" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          this._mb.stack.pop();
          const prev = this._mb.stack.length > 0 ? this._mb.stack[this._mb.stack.length - 1] : null;
          this._loadMediaBrowser(prev);
        } else if (act === "mb_expand" && this._editingAlarm) {
          this._handleMediaAction("mb_expand", Number(b.dataset.idx));
        } else if (act === "mb_pick" && this._editingAlarm) {
          this._handleMediaAction("mb_pick", Number(b.dataset.idx));
        } else if (act === "mb_use_phone_tone" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          this._editingAlarm.draft.sound_source = "system_alarm";
          this._editingAlarm.draft.sound_uri = "";
          this._editingAlarm.draft.sound_title = "";
          this._mb.open = false;
          this._render();
        } else if (act === "mb_apply_custom" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          const uri = String(root.getElementById("mb_custom_uri")?.value || "").trim();
          const title = String(root.getElementById("mb_custom_title")?.value || "").trim();
          this._editingAlarm.draft.sound_uri = uri;
          this._editingAlarm.draft.sound_title = title;
          this._editingAlarm.draft.sound_source = this._inferSoundSource(uri);
          this._editingAlarm.draft.sound_media_type = uri.startsWith("media-source://") || uri.startsWith("http") ? "music" : "playlist";
          this._mb.open = false;
          this._render();
        } else if (act === "ed_day" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          const d = Number(b.dataset.day);
          const set = new Set(this._editingAlarm.draft.days || []);
          if (set.has(d)) set.delete(d); else set.add(d);
          this._editingAlarm.draft.days = Array.from(set).sort((x, y) => x - y);
          this._render();
        } else if (act === "ed_light" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          const eid = b.dataset.eid;
          const set = new Set(this._editingAlarm.draft.wake_up_lights || []);
          if (set.has(eid)) set.delete(eid); else set.add(eid);
          this._editingAlarm.draft.wake_up_lights = Array.from(set);
          this._render();
        } else if (act === "save_alarm_drawer" && this._editingAlarm) {
          this._syncAlarmDraftFromDom();
          const { entryId: eId, alarmId, draft } = this._editingAlarm;
          const spkEid = String(draft.speaker_entity_id || "");
          const spkName = spkEid ? (this._hass?.states?.[spkEid]?.attributes?.friendly_name || spkEid) : "Phone";
          const soundUri = String(draft.sound_uri || "");
          const soundSrc = draft.sound_source || this._inferSoundSource(soundUri);
          this._editingAlarm = null;
          this._mb = this._newMbState();
          this._callService("set_alarm", {
            entry_id: eId,
            alarm_id: alarmId,
            label: draft.label || "",
            days: draft.days || [],
            speaker_type: spkEid ? "ha_speaker" : "phone",
            speaker_entity_id: spkEid,
            speaker: spkName,
            volume: Number(draft.volume ?? 65),
            sound_source: soundSrc,
            sound_uri: soundUri,
            sound_title: String(draft.sound_title || ""),
            sound_media_type: String(draft.sound_media_type || (soundUri.startsWith("media-source://") ? "music" : "playlist")),
            wake_up_light: Boolean(draft.wake_up_light),
            wake_up_duration: Number(draft.wake_up_duration ?? 15),
            wake_up_lights: draft.wake_up_lights || [],
            snooze_minutes: Number(draft.snooze_minutes ?? 9),
            only_when_home: Boolean(draft.only_when_home),
            skip_condition_entity: draft.skip_condition_entity || "",
            skip_condition_state: draft.skip_condition_state || "",
            ha_on_ring_entity: draft.ha_on_ring_entity || "",
            ha_on_dismiss_entity: draft.ha_on_dismiss_entity || "",
          });
          this._render();
        } else if (act === "cancel_alarm_drawer") {
          this._editingAlarm = null;
          this._mb = this._newMbState();
          this._render();
        } else if (act === "open_dev_drawer") {
          this._editingAlarm = null;
          if (this._editingDevice && this._editingDevice.entryId === entryId) {
            this._editingDevice = null;
          } else {
            const dev = this._findDevice(entryId);
            const ds = dev?.attributes?.device_settings || {};
            this._editingDevice = { entryId, draft: { person_entity: dev?.attributes?.person || "", ...ds } };
          }
          this._render();
        } else if (act === "save_dev_drawer" && this._editingDevice) {
          const eId = this._editingDevice.entryId;
          const payload = {
            entry_id: eId,
            person_entity: root.getElementById("dev_person")?.value || "",
            physical_button_enabled: Boolean(root.getElementById("dev_btn_en")?.checked),
            physical_button_entity: root.getElementById("dev_btn_ent")?.value || "",
            physical_button_single: root.getElementById("dev_btn_1")?.value || "snooze",
            physical_button_double: root.getElementById("dev_btn_2")?.value || "snooze_short",
            physical_button_long: root.getElementById("dev_btn_long")?.value || "dismiss",
          };
          if (root.getElementById("dev_dnd")) payload.turn_off_dnd_on_alarm = Boolean(root.getElementById("dev_dnd").checked);
          this._editingDevice = null;
          this._callService("update_settings", payload);
          this._render();
        } else if (act === "cancel_dev_drawer") {
          this._editingDevice = null;
          this._render();
        } else if (act === "open_add") {
          this._addingFor = entryId; this._addHour = 7; this._addMinute = 30; this._addLabel = ""; this._addDays = new Set([1, 2, 3, 4, 5]);
          this._render();
        } else if (act === "cancel_add") {
          this._addingFor = null; this._render();
        } else if (act === "toggle_day") {
          const d = Number(b.dataset.day);
          if (this._addDays.has(d)) this._addDays.delete(d); else this._addDays.add(d);
          this._render();
        } else if (act === "confirm_add") {
          this._callService("create_alarm", { entry_id: entryId, hour: this._addHour, minute: this._addMinute, days: Array.from(this._addDays).sort((x, y) => x - y), label: String(this._addLabel || "").trim(), enabled: true });
          this._addingFor = null; this._render();
        }
      });
    });
  }

  _bindMediaListButtons(listEl) {
    listEl.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        this._handleMediaAction(b.dataset.action, Number(b.dataset.idx));
      });
    });
  }

  _handleMediaAction(act, idx) {
    if (!this._editingAlarm) return;
    const item = this._mb.items[idx];
    if (!item) return;
    this._syncAlarmDraftFromDom();
    if (act === "mb_expand") {
      this._mb.stack.push(item);
      this._loadMediaBrowser(item);
    } else if (act === "mb_pick") {
      this._editingAlarm.draft.sound_uri = item.id;
      this._editingAlarm.draft.sound_title = item.title;
      this._editingAlarm.draft.sound_media_type = this._normalizeMediaType(item);
      this._editingAlarm.draft.sound_source = this._inferSoundSource(item.id);
      this._mb.open = false;
      this._render();
    }
  }
}

class HassClockCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._config = {}; this._hass = null; }
  setConfig(c) { this._config = { ...c }; this._render(); }
  set hass(h) { const p = this._hass?.language; this._hass = h; if (p !== h?.language) this._render(); }
  _emit() { this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })); }
  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const title = this._config.title !== undefined ? this._config.title : "HassClock";
    const ents = (this._config.entities || []).join(", ");
    this.shadowRoot.innerHTML = `
      <style>.ed{display:flex;flex-direction:column;gap:10px;padding:8px 0}label{display:flex;flex-direction:column;gap:4px;font-size:.85rem}input[type=text]{padding:8px;border-radius:8px;border:1px solid var(--divider-color,#444);background:var(--card-background-color,transparent);color:var(--primary-text-color)}.row{flex-direction:row;align-items:center;gap:8px;cursor:pointer}</style>
      <div class="ed">
        <label>${esc(t.ed_title)}<input id="title" type="text" value="${esc(title)}" /></label>
        <label>${esc(t.ed_entities)}<input id="entities" type="text" value="${esc(ents)}" placeholder="sensor.hassclock_phone_status" /></label>
        <label class="row"><input id="compact" type="checkbox" ${this._config.compact ? "checked" : ""} />${esc(t.ed_compact)}</label>
        <label class="row"><input id="showAdd" type="checkbox" ${this._config.show_add_button !== false ? "checked" : ""} />${esc(t.ed_show_add)}</label>
        <label class="row"><input id="showSkip" type="checkbox" ${this._config.show_skip_button !== false ? "checked" : ""} />${esc(t.ed_show_skip)}</label>
        <label class="row"><input id="showTest" type="checkbox" ${this._config.show_test_button !== false ? "checked" : ""} />${esc(t.ed_show_test)}</label>
        <label class="row"><input id="showMeta" type="checkbox" ${this._config.show_meta !== false ? "checked" : ""} />${esc(t.ed_show_meta)}</label>
        <label class="row"><input id="showDel" type="checkbox" ${this._config.show_delete_button ? "checked" : ""} />${esc(t.ed_show_delete)}</label>
      </div>`;
    this.shadowRoot.getElementById("title").addEventListener("change", (e) => { this._config = { ...this._config, title: e.target.value }; this._emit(); });
    this.shadowRoot.getElementById("entities").addEventListener("change", (e) => { this._config = { ...this._config, entities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }; this._emit(); });
    [["compact", "compact"], ["showAdd", "show_add_button"], ["showSkip", "show_skip_button"], ["showTest", "show_test_button"], ["showMeta", "show_meta"], ["showDel", "show_delete_button"]].forEach(([id, key]) => {
      this.shadowRoot.getElementById(id).addEventListener("change", (e) => { this._config = { ...this._config, [key]: e.target.checked }; this._emit(); });
    });
  }
}

// ============================================================================
// 2. CUSTOM:HASSCLOCK-TIMERS-CARD (Native HA timer.* + Paired Phone Timers)
// ============================================================================

class HassClockTimersCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._ticker = null;
    this._customMin = 10;
    this._quickTarget = "";
    this._lastSig = "";
  }
  static getConfigElement() { return document.createElement("hassclock-timers-card-editor"); }
  static getStubConfig() { return { title: "Timers", entities: [], show_phone_timers: true, show_presets: true }; }
  setConfig(c) {
    this._config = {
      title: c.title !== undefined ? c.title : "Timers",
      entities: Array.isArray(c.entities) ? c.entities : [],
      show_phone_timers: c.show_phone_timers !== false,
      show_presets: c.show_presets !== false,
    };
    this._lastSig = "";
    this._render();
  }
  connectedCallback() {
    this._ticker = setInterval(() => this._updateLiveCounters(), 1000);
  }
  disconnectedCallback() {
    if (this._ticker) { clearInterval(this._ticker); this._ticker = null; }
  }
  set hass(hass) {
    this._hass = hass;
    const sig = this._sig();
    if (sig !== this._lastSig) { this._lastSig = sig; this._render(); }
  }
  getCardSize() { return 3; }

  _getHaTimers() {
    if (!this._hass?.states) return [];
    const filter = this._config.entities || [];
    if (filter.length > 0) return filter.map((e) => this._hass.states[e]).filter(Boolean);
    return Object.values(this._hass.states)
      .filter((s) => s.entity_id.startsWith("timer."))
      .sort((a, b) => (a.attributes?.friendly_name || a.entity_id).localeCompare(b.attributes?.friendly_name || b.entity_id));
  }
  _getPhoneTimers() {
    if (!this._config.show_phone_timers) return [];
    const out = [];
    getHassClockStatusEntities(this._hass).forEach((s) => {
      if (s.attributes?.mode !== "companion") return;
      (s.attributes.timers || []).forEach((tm) => {
        out.push({ entry_id: s.attributes.entry_id, device_name: s.attributes.name, ...tm });
      });
    });
    return out;
  }
  _sig() {
    return (this._hass?.language || "en") + "|" +
      JSON.stringify(this._getHaTimers().map((t) => [t.entity_id, t.state, t.attributes.finishes_at, t.attributes.remaining, t.attributes.duration])) +
      "|" + JSON.stringify(this._getPhoneTimers());
  }
  _haRemainingSec(st) {
    if (st.state === "active" && st.attributes?.finishes_at) {
      return Math.max(0, Math.ceil((Date.parse(st.attributes.finishes_at) - Date.now()) / 1000));
    }
    if (st.state === "paused") return parseDurationSec(st.attributes?.remaining);
    return parseDurationSec(st.attributes?.duration);
  }
  _phoneRemainingSec(tm) {
    if (tm.state === "running" && tm.ends_at_ms > 0) return Math.max(0, Math.ceil((tm.ends_at_ms - Date.now()) / 1000));
    return Number(tm.remaining_sec ?? tm.duration_sec ?? 0);
  }
  _updateLiveCounters() {
    if (!this.shadowRoot || !this._hass) return;
    this.shadowRoot.querySelectorAll("[data-ha-rem]").forEach((el) => {
      const st = this._hass.states[el.dataset.haRem];
      if (st && st.state === "active") el.textContent = fmtHms(this._haRemainingSec(st));
    });
    this.shadowRoot.querySelectorAll("[data-ph-ends]").forEach((el) => {
      const ends = Number(el.dataset.phEnds || 0);
      if (ends > 0) el.textContent = fmtHms(Math.max(0, Math.ceil((ends - Date.now()) / 1000)));
    });
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const title = esc(this._config.title || "");
    const haTimers = this._getHaTimers();
    const phoneTimers = this._getPhoneTimers();
    const companions = getHassClockStatusEntities(this._hass).filter((s) => s.attributes?.mode === "companion");

    const targets = [
      ...haTimers.map((s) => ({ val: `ha:${s.entity_id}`, lbl: `${s.attributes?.friendly_name || s.entity_id} (HA)` })),
      ...companions.map((s) => ({ val: `ph:${s.attributes.entry_id}`, lbl: `${s.attributes.name} (${t.phone})` })),
    ];
    if (!this._quickTarget && targets.length > 0) this._quickTarget = targets[0].val;

    const haRows = haTimers.map((s) => {
      const rem = this._haRemainingSec(s);
      const isAct = s.state === "active";
      const isPaused = s.state === "paused";
      return `
        <div class="tm-row ${isAct ? "running" : ""}">
          <div class="tm-left">
            <div class="tm-head"><span class="tm-name">${esc(s.attributes?.friendly_name || s.entity_id)}</span><span class="chip">${esc(t.ha_timer_badge)}</span></div>
            <div class="tm-time" data-ha-rem="${esc(s.entity_id)}">${esc(fmtHms(rem))}</div>
          </div>
          <div class="tm-actions">
            ${isAct
              ? `<button class="btn" data-act="ha_add" data-eid="${esc(s.entity_id)}">+1m</button><button class="btn" data-act="ha_pause" data-eid="${esc(s.entity_id)}">${esc(t.pause)}</button><button class="btn btn-danger" data-act="ha_cancel" data-eid="${esc(s.entity_id)}">${esc(t.stop)}</button>`
              : isPaused
              ? `<button class="btn btn-primary" data-act="ha_start" data-eid="${esc(s.entity_id)}">${esc(t.resume)}</button><button class="btn" data-act="ha_cancel" data-eid="${esc(s.entity_id)}">${esc(t.reset)}</button>`
              : `<button class="btn btn-primary" data-act="ha_start" data-eid="${esc(s.entity_id)}">${esc(t.start)}</button>`}
          </div>
        </div>`;
    }).join("");

    const phRows = phoneTimers.map((tm) => {
      const rem = this._phoneRemainingSec(tm);
      const isRun = tm.state === "running";
      return `
        <div class="tm-row ${isRun ? "running" : ""}">
          <div class="tm-left">
            <div class="tm-head"><span class="tm-name">${esc(tm.label || fmtHms(tm.duration_sec))}</span><span class="chip chip-green">${esc(tm.device_name || t.phone_timer_badge)}</span></div>
            <div class="tm-time" data-ph-ends="${isRun ? tm.ends_at_ms : 0}">${esc(fmtHms(rem))}</div>
          </div>
          <div class="tm-actions">
            ${isRun
              ? `<button class="btn" data-act="ph_pause" data-entry="${esc(tm.entry_id)}" data-tid="${esc(tm.id)}">${esc(t.pause)}</button><button class="btn btn-danger" data-act="ph_cancel" data-entry="${esc(tm.entry_id)}" data-tid="${esc(tm.id)}">${esc(t.stop)}</button>`
              : `<button class="btn btn-primary" data-act="ph_start" data-entry="${esc(tm.entry_id)}" data-tid="${esc(tm.id)}" data-dur="${Number(tm.duration_sec || 300)}">${esc(t.start)}</button>`}
            <button class="icon-btn icon-danger" title="${esc(t.delete_alarm)}" data-act="ph_delete" data-entry="${esc(tm.entry_id)}" data-tid="${esc(tm.id)}">${SVG.trash}</button>
          </div>
        </div>`;
    }).join("");

    const presetsHtml = this._config.show_presets && targets.length > 0
      ? `<div class="preset-box">
          <div class="preset-top">
            <span class="preset-lbl">${esc(t.quick_timer)}</span>
            <select id="tm_target">${targets.map((x) => `<option value="${esc(x.val)}" ${x.val === this._quickTarget ? "selected" : ""}>${esc(x.lbl)}</option>`).join("")}</select>
          </div>
          <div class="preset-btns">
            ${[3, 5, 10, 15, 30].map((m) => `<button class="btn" data-act="preset" data-min="${m}">${m}m</button>`).join("")}
            <input type="number" id="tm_custom_min" min="1" max="360" value="${this._customMin}" style="width:58px" />
            <button class="btn btn-primary" data-act="preset_custom">${esc(t.start)}</button>
          </div>
        </div>`
      : "";

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_CSS}
        ha-card { padding: 16px; }
        .card-header { font-size: 1.15rem; margin-bottom: 12px; }
        .tm-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; margin-bottom: 8px; border-radius: 12px; border: 1px solid var(--divider-color, rgba(255,255,255,0.12)); background: var(--secondary-background-color, rgba(128,128,128,0.06)); }
        .tm-row.running { border-color: var(--primary-color, #03a9f4); background: rgba(3,169,244,0.08); }
        .tm-head { display: flex; align-items: center; gap: 6px; margin-bottom: 2px; }
        .tm-name { font-size: 0.86rem; font-weight: 600; }
        .tm-time { font-size: 1.45rem; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
        .tm-actions { display: flex; gap: 6px; flex-wrap: wrap; }
        .preset-box { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.1)); display: flex; flex-direction: column; gap: 8px; }
        .preset-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
        .preset-lbl { font-size: 0.82rem; font-weight: 600; color: var(--secondary-text-color); }
        .preset-btns { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      </style>
      <ha-card>
        ${title ? `<div class="card-header">${SVG.timer}<span>${title}</span></div>` : ""}
        ${haRows || phRows ? (haRows + phRows) : `<div class="empty-row">${esc(t.no_timers)}</div>`}
        ${presetsHtml}
      </ha-card>`;

    const tgt = this.shadowRoot.getElementById("tm_target");
    if (tgt) tgt.addEventListener("change", (e) => { this._quickTarget = e.target.value; });
    const cMin = this.shadowRoot.getElementById("tm_custom_min");
    if (cMin) cMin.addEventListener("change", (e) => { this._customMin = Math.max(1, Number(e.target.value) || 5); });

    this.shadowRoot.querySelectorAll("button[data-act]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        const a = b.dataset.act;
        if (!this._hass) return;
        if (a === "ha_start") this._hass.callService("timer", "start", { entity_id: b.dataset.eid });
        else if (a === "ha_pause") this._hass.callService("timer", "pause", { entity_id: b.dataset.eid });
        else if (a === "ha_cancel") this._hass.callService("timer", "cancel", { entity_id: b.dataset.eid });
        else if (a === "ha_add") this._hass.callService("timer", "change", { entity_id: b.dataset.eid, duration: "00:01:00" });
        else if (a === "ph_start") this._hass.callService("hassclock", "timer_action", { entry_id: b.dataset.entry, action: "start", timer_id: b.dataset.tid, duration_sec: Number(b.dataset.dur) });
        else if (a === "ph_pause") this._hass.callService("hassclock", "timer_action", { entry_id: b.dataset.entry, action: "pause", timer_id: b.dataset.tid });
        else if (a === "ph_cancel") this._hass.callService("hassclock", "timer_action", { entry_id: b.dataset.entry, action: "cancel", timer_id: b.dataset.tid });
        else if (a === "ph_delete") this._hass.callService("hassclock", "timer_action", { entry_id: b.dataset.entry, action: "delete", timer_id: b.dataset.tid });
        else if (a === "preset" || a === "preset_custom") {
          const mins = a === "preset" ? Number(b.dataset.min) : this._customMin;
          const tVal = this._quickTarget || "";
          if (tVal.startsWith("ha:")) {
            this._hass.callService("timer", "start", { entity_id: tVal.slice(3), duration: fmtHms(mins * 60).padStart(8, "00:") });
          } else if (tVal.startsWith("ph:")) {
            this._hass.callService("hassclock", "timer_action", { entry_id: tVal.slice(3), action: "start", duration_sec: mins * 60, label: `${mins}m` });
          }
        }
      });
    });
  }
}

class HassClockTimersCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._config = {}; this._hass = null; }
  setConfig(c) { this._config = { ...c }; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  _emit() { this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })); }
  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    this.shadowRoot.innerHTML = `
      <style>.ed{display:flex;flex-direction:column;gap:10px;padding:8px 0}label{display:flex;flex-direction:column;gap:4px;font-size:.85rem}input[type=text]{padding:8px;border-radius:8px;border:1px solid var(--divider-color,#444);background:var(--card-background-color,transparent);color:var(--primary-text-color)}.row{flex-direction:row;align-items:center;gap:8px}</style>
      <div class="ed">
        <label>${esc(t.ed_title)}<input id="title" type="text" value="${esc(this._config.title ?? "Timers")}" /></label>
        <label>${esc(t.ed_entities)}<input id="entities" type="text" value="${esc((this._config.entities || []).join(", "))}" placeholder="timer.kitchen, timer.oven" /></label>
        <label class="row"><input id="ph" type="checkbox" ${this._config.show_phone_timers !== false ? "checked" : ""} />${esc(t.ed_show_phone_timers)}</label>
        <label class="row"><input id="pr" type="checkbox" ${this._config.show_presets !== false ? "checked" : ""} />${esc(t.ed_show_presets)}</label>
      </div>`;
    this.shadowRoot.getElementById("title").addEventListener("change", (e) => { this._config = { ...this._config, title: e.target.value }; this._emit(); });
    this.shadowRoot.getElementById("entities").addEventListener("change", (e) => { this._config = { ...this._config, entities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }; this._emit(); });
    this.shadowRoot.getElementById("ph").addEventListener("change", (e) => { this._config = { ...this._config, show_phone_timers: e.target.checked }; this._emit(); });
    this.shadowRoot.getElementById("pr").addEventListener("change", (e) => { this._config = { ...this._config, show_presets: e.target.checked }; this._emit(); });
  }
}

// ============================================================================
// 3. CUSTOM:HASSCLOCK-WORLDCLOCK-CARD (Native HA worldclock + Synced Cities)
// ============================================================================

class HassClockWorldClockCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._ticker = null;
    this._adding = false;
    this._localCities = [];
    this._lastSig = "";
  }
  static getConfigElement() { return document.createElement("hassclock-worldclock-card-editor"); }
  static getStubConfig() { return { title: "World Clock", cities: ["Europe/London", "America/New_York", "Asia/Tokyo"], entry_entity: "" }; }
  setConfig(c) {
    this._config = {
      title: c.title !== undefined ? c.title : "World Clock",
      cities: Array.isArray(c.cities) ? c.cities : [],
      entry_entity: c.entry_entity || "",
    };
    this._lastSig = "";
    this._render();
  }
  connectedCallback() { this._ticker = setInterval(() => this._tickTimes(), 1000); }
  disconnectedCallback() { if (this._ticker) { clearInterval(this._ticker); this._ticker = null; } }
  set hass(hass) {
    this._hass = hass;
    const sig = this._sig();
    if (sig !== this._lastSig) { this._lastSig = sig; this._render(); }
  }
  getCardSize() { return 3; }

  _getPrimaryStatus() {
    if (!this._hass) return null;
    if (this._config.entry_entity && this._hass.states[this._config.entry_entity]) return this._hass.states[this._config.entry_entity];
    return getHassClockStatusEntities(this._hass)[0] || null;
  }
  _collectCities() {
    const map = new Map();
    // 1. Native HA worldclock sensors (attributes.time_zone)
    if (this._hass?.states) {
      Object.values(this._hass.states).forEach((s) => {
        if (s.entity_id.startsWith("sensor.") && typeof s.attributes?.time_zone === "string") {
          const z = s.attributes.time_zone;
          if (!map.has(z)) map.set(z, { zone_id: z, city: s.attributes.friendly_name || z.split("/").pop().replace(/_/g, " "), source: "ha", removable: false });
        }
      });
    }
    // 2. Synced cities from HassClock coordinator(s)
    const primary = this._getPrimaryStatus();
    if (primary) {
      (primary.attributes?.world_clocks || []).forEach((c) => {
        if (c.zone_id && !map.has(c.zone_id)) map.set(c.zone_id, { zone_id: c.zone_id, city: c.city || c.zone_id.split("/").pop().replace(/_/g, " "), source: "sync", entry_id: primary.attributes.entry_id, removable: true });
      });
    }
    // 3. Configured card cities + local additions
    [...(this._config.cities || []), ...this._localCities].forEach((z) => {
      if (z && !map.has(z)) map.set(z, { zone_id: z, city: z.split("/").pop().replace(/_/g, " "), source: "card", removable: this._localCities.includes(z) });
    });
    return Array.from(map.values());
  }
  _sig() {
    const p = this._getPrimaryStatus();
    return (this._hass?.language || "en") + "|" + JSON.stringify(p?.attributes?.world_clocks || []) + "|" + JSON.stringify(this._config.cities) + "|" + JSON.stringify(this._localCities) + "|" + this._adding;
  }
  _formatZone(zoneId) {
    const now = new Date();
    try {
      const timeStr = new Intl.DateTimeFormat("en-GB", { timeZone: zoneId, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
      const hourNum = Number(timeStr.split(":")[0]);
      const localParts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
      const targetParts = new Intl.DateTimeFormat("en-CA", { timeZone: zoneId, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
      const toMin = (pts) => {
        const g = (tp) => Number(pts.find((x) => x.type === tp)?.value || 0);
        return Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute")) / 60000;
      };
      const diffMin = Math.round(toMin(targetParts) - toMin(localParts));
      const diffH = diffMin / 60;
      const t = getDict(this._hass);
      const offset = diffMin === 0 ? t.same_time : `${diffH > 0 ? "+" : ""}${Number.isInteger(diffH) ? diffH : diffH.toFixed(1)}h`;
      const isNight = hourNum < 6 || hourNum >= 21;
      return { timeStr, offset, isNight };
    } catch {
      return { timeStr: "--:--", offset: "", isNight: false };
    }
  }
  _tickTimes() {
    if (!this.shadowRoot) return;
    this.shadowRoot.querySelectorAll("[data-zone]").forEach((el) => {
      const info = this._formatZone(el.dataset.zone);
      el.textContent = info.timeStr;
    });
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const title = esc(this._config.title || "");
    const cities = this._collectCities();
    const primary = this._getPrimaryStatus();

    const rows = cities.map((c) => {
      const info = this._formatZone(c.zone_id);
      return `
        <div class="wc-row">
          <div class="wc-left">
            <div class="wc-city">${esc(c.city)} ${info.isNight ? `<span class="night-ico">${SVG.moon}</span>` : `<span class="sun-ico">${SVG.sun}</span>`}</div>
            <div class="wc-sub">${esc(info.offset)} · ${esc(c.zone_id)}</div>
          </div>
          <div class="wc-right">
            <span class="wc-time" data-zone="${esc(c.zone_id)}">${esc(info.timeStr)}</span>
            ${c.removable ? `<button class="icon-btn icon-danger" data-wc="rm" data-zone="${esc(c.zone_id)}" data-entry="${esc(c.entry_id || "")}">${SVG.trash}</button>` : ""}
          </div>
        </div>`;
    }).join("");

    const addPanel = this._adding
      ? `<div class="wc-add"><select id="wc_pick">${POPULAR_CITIES.map(([z, n]) => `<option value="${esc(z)}">${esc(n)} (${esc(z)})</option>`).join("")}</select><button class="btn btn-primary" data-wc="confirm_add">${esc(t.add)}</button><button class="btn" data-wc="cancel_add">${esc(t.cancel)}</button></div>`
      : `<div class="wc-footer"><button class="btn-link" data-wc="open_add">+ ${esc(t.add_city)}</button></div>`;

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_CSS}
        ha-card { padding: 16px; }
        .card-header { font-size: 1.15rem; margin-bottom: 12px; }
        .wc-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; margin-bottom: 8px; border-radius: 12px; border: 1px solid var(--divider-color, rgba(255,255,255,0.12)); background: var(--secondary-background-color, rgba(128,128,128,0.06)); }
        .wc-city { font-weight: 600; font-size: 0.96rem; display: flex; align-items: center; gap: 6px; }
        .wc-sub { font-size: 0.76rem; color: var(--secondary-text-color); }
        .wc-right { display: flex; align-items: center; gap: 8px; }
        .wc-time { font-size: 1.5rem; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
        .sun-ico { color: #ffa726; } .night-ico { color: #b39ddb; }
        .wc-footer { margin-top: 4px; }
        .wc-add { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
        .wc-add select { flex: 1; min-width: 150px; }
      </style>
      <ha-card>
        ${title ? `<div class="card-header">${SVG.globe}<span>${title}</span></div>` : ""}
        ${rows || `<div class="empty-row">${esc(t.no_cities)}</div>`}
        ${addPanel}
      </ha-card>`;

    this.shadowRoot.querySelectorAll("button[data-wc]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        const act = b.dataset.wc;
        if (act === "open_add") { this._adding = true; this._render(); }
        else if (act === "cancel_add") { this._adding = false; this._render(); }
        else if (act === "confirm_add") {
          const z = this.shadowRoot.getElementById("wc_pick")?.value;
          const city = POPULAR_CITIES.find((x) => x[0] === z)?.[1] || z?.split("/").pop();
          this._adding = false;
          if (primary && this._hass) {
            this._hass.callService("hassclock", "world_clock_action", { entry_id: primary.attributes.entry_id, action: "add", zone_id: z, city });
          } else if (z && !this._localCities.includes(z)) {
            this._localCities.push(z);
          }
          this._render();
        } else if (act === "rm") {
          const z = b.dataset.zone;
          if (b.dataset.entry && this._hass) {
            this._hass.callService("hassclock", "world_clock_action", { entry_id: b.dataset.entry, action: "remove", zone_id: z });
          } else {
            this._localCities = this._localCities.filter((x) => x !== z);
            this._render();
          }
        }
      });
    });
  }
}

class HassClockWorldClockCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._config = {}; this._hass = null; }
  setConfig(c) { this._config = { ...c }; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  _emit() { this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })); }
  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    this.shadowRoot.innerHTML = `
      <style>.ed{display:flex;flex-direction:column;gap:10px;padding:8px 0}label{display:flex;flex-direction:column;gap:4px;font-size:.85rem}input[type=text]{padding:8px;border-radius:8px;border:1px solid var(--divider-color,#444);background:var(--card-background-color,transparent);color:var(--primary-text-color)}</style>
      <div class="ed">
        <label>${esc(t.ed_title)}<input id="title" type="text" value="${esc(this._config.title ?? "World Clock")}" /></label>
        <label>${esc(t.ed_cities)}<input id="cities" type="text" value="${esc((this._config.cities || []).join(", "))}" placeholder="Europe/London, America/New_York" /></label>
        <label>${esc(t.ed_entry)}<input id="entry" type="text" value="${esc(this._config.entry_entity || "")}" placeholder="sensor.hassclock_phone_status" /></label>
      </div>`;
    this.shadowRoot.getElementById("title").addEventListener("change", (e) => { this._config = { ...this._config, title: e.target.value }; this._emit(); });
    this.shadowRoot.getElementById("cities").addEventListener("change", (e) => { this._config = { ...this._config, cities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }; this._emit(); });
    this.shadowRoot.getElementById("entry").addEventListener("change", (e) => { this._config = { ...this._config, entry_entity: e.target.value.trim() }; this._emit(); });
  }
}

// ============================================================================
// 4. CUSTOM:HASSCLOCK-STOPWATCH-CARD (Standalone + Synced Stopwatch & Laps)
// ============================================================================

class HassClockStopwatchCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._local = { running: false, elapsed_ms: 0, started_at_ms: 0, laps: [] };
    this._raf = null;
    this._lastSig = "";
  }
  static getConfigElement() { return document.createElement("hassclock-stopwatch-card-editor"); }
  static getStubConfig() { return { title: "Stopwatch", entry_entity: "" }; }
  setConfig(c) {
    this._config = { title: c.title !== undefined ? c.title : "Stopwatch", entry_entity: c.entry_entity || "" };
    this._lastSig = "";
    this._render();
  }
  disconnectedCallback() { if (this._raf) { cancelAnimationFrame(this._raf); this._raf = null; } }
  set hass(hass) {
    this._hass = hass;
    const sig = this._sig();
    if (sig !== this._lastSig) { this._lastSig = sig; this._render(); }
  }
  getCardSize() { return 3; }

  _getStatusEntity() {
    if (!this._hass) return null;
    if (this._config.entry_entity && this._hass.states[this._config.entry_entity]) return this._hass.states[this._config.entry_entity];
    return getHassClockStatusEntities(this._hass)[0] || null;
  }
  _state() {
    const ent = this._getStatusEntity();
    return ent?.attributes?.stopwatch ? ent.attributes.stopwatch : this._local;
  }
  _sig() {
    const sw = this._state();
    return (this._hass?.language || "en") + "|" + JSON.stringify(sw);
  }
  _currentMs(sw) {
    const el = Number(sw.elapsed_ms || 0);
    if (sw.running && Number(sw.started_at_ms || 0) > 0) return el + Math.max(0, Date.now() - Number(sw.started_at_ms));
    return el;
  }
  _startLoop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    const tick = () => {
      const sw = this._state();
      const disp = this.shadowRoot?.getElementById("sw_disp");
      if (disp) disp.textContent = fmtStopwatch(this._currentMs(sw));
      if (sw.running) this._raf = requestAnimationFrame(tick);
      else this._raf = null;
    };
    this._raf = requestAnimationFrame(tick);
  }
  _dispatch(action) {
    const ent = this._getStatusEntity();
    if (ent && this._hass) {
      this._hass.callService("hassclock", "stopwatch_action", { entry_id: ent.attributes.entry_id, action });
      return;
    }
    const now = Date.now(), cur = this._currentMs(this._local);
    if (action === "start" && !this._local.running) { this._local.running = true; this._local.started_at_ms = now; }
    else if (action === "pause" && this._local.running) { this._local.running = false; this._local.elapsed_ms = cur; this._local.started_at_ms = 0; }
    else if (action === "lap" && (this._local.running || cur > 0)) { this._local.laps = [...this._local.laps, cur]; }
    else if (action === "reset") { this._local = { running: false, elapsed_ms: 0, started_at_ms: 0, laps: [] }; }
    this._render();
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const title = esc(this._config.title || "");
    const sw = this._state();
    const laps = Array.isArray(sw.laps) ? sw.laps : [];
    const cur = this._currentMs(sw);

    const lapRows = laps.length > 0
      ? `<div class="lap-table"><div class="lap-hdr"><span>${esc(t.lap_col)}</span><span>${esc(t.split_col)}</span><span>${esc(t.total_col)}</span></div>${
          laps.map((tot, idx) => ({ num: idx + 1, split: idx === 0 ? tot : Math.max(0, tot - laps[idx - 1]), tot })).reverse()
            .map((r) => `<div class="lap-row"><span>#${r.num}</span><span>+${esc(fmtStopwatch(r.split))}</span><span>${esc(fmtStopwatch(r.tot))}</span></div>`).join("")
        }</div>`
      : "";

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_CSS}
        ha-card { padding: 16px; }
        .card-header { font-size: 1.15rem; margin-bottom: 12px; }
        .sw-box { text-align: center; padding: 14px 10px; border-radius: 12px; border: 1px solid var(--divider-color, rgba(255,255,255,0.12)); background: var(--secondary-background-color, rgba(128,128,128,0.06)); }
        .sw-disp { font-size: 2.3rem; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; margin-bottom: 14px; }
        .sw-btns { display: flex; justify-content: center; gap: 8px; }
        .lap-table { margin-top: 12px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.1)); padding-top: 8px; max-height: 150px; overflow-y: auto; }
        .lap-hdr, .lap-row { display: grid; grid-template-columns: 1fr 1fr 1fr; font-size: 0.8rem; padding: 4px 6px; font-variant-numeric: tabular-nums; }
        .lap-hdr { color: var(--secondary-text-color); font-weight: 600; }
      </style>
      <ha-card>
        ${title ? `<div class="card-header">${SVG.stopwatch}<span>${title}</span></div>` : ""}
        <div class="sw-box">
          <div class="sw-disp" id="sw_disp">${esc(fmtStopwatch(cur))}</div>
          <div class="sw-btns">
            <button class="btn ${sw.running ? "btn-danger" : "btn-primary"}" data-sw="${sw.running ? "pause" : "start"}">${esc(sw.running ? t.pause : t.start)}</button>
            <button class="btn" data-sw="lap" ${!sw.running && cur === 0 ? "disabled" : ""}>${esc(t.lap)}</button>
            <button class="btn" data-sw="reset" ${cur === 0 && laps.length === 0 ? "disabled" : ""}>${esc(t.reset)}</button>
          </div>
          ${lapRows}
        </div>
      </ha-card>`;

    this.shadowRoot.querySelectorAll("button[data-sw]").forEach((b) => {
      b.addEventListener("click", (e) => this._dispatch(e.currentTarget.dataset.sw));
    });
    if (sw.running) this._startLoop();
  }
}

class HassClockStopwatchCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._config = {}; this._hass = null; }
  setConfig(c) { this._config = { ...c }; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  _emit() { this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })); }
  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    this.shadowRoot.innerHTML = `
      <style>.ed{display:flex;flex-direction:column;gap:10px;padding:8px 0}label{display:flex;flex-direction:column;gap:4px;font-size:.85rem}input[type=text]{padding:8px;border-radius:8px;border:1px solid var(--divider-color,#444);background:var(--card-background-color,transparent);color:var(--primary-text-color)}</style>
      <div class="ed">
        <label>${esc(t.ed_title)}<input id="title" type="text" value="${esc(this._config.title ?? "Stopwatch")}" /></label>
        <label>${esc(t.ed_entry)}<input id="entry" type="text" value="${esc(this._config.entry_entity || "")}" placeholder="sensor.hassclock_phone_status" /></label>
      </div>`;
    this.shadowRoot.getElementById("title").addEventListener("change", (e) => { this._config = { ...this._config, title: e.target.value }; this._emit(); });
    this.shadowRoot.getElementById("entry").addEventListener("change", (e) => { this._config = { ...this._config, entry_entity: e.target.value.trim() }; this._emit(); });
  }
}

// ============================================================================
// 5. CUSTOM:HASSCLOCK-BEDTIME-CARD (Bidirectional Bedtime Routine & Sleep Mode)
// ============================================================================

class HassClockBedtimeCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._editing = null; // { entryId, draft }
    this._lastSig = "";
  }
  static getConfigElement() { return document.createElement("hassclock-bedtime-card-editor"); }
  static getStubConfig() { return { title: "Bedtime Routine", entities: [], compact: false }; }
  setConfig(c) {
    this._config = {
      title: c.title !== undefined ? c.title : "Bedtime Routine",
      entities: Array.isArray(c.entities) ? c.entities : [],
      compact: Boolean(c.compact),
    };
    this._lastSig = "";
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    const sig = this._sig();
    if (sig !== this._lastSig) { this._lastSig = sig; this._render(); }
  }
  getCardSize() { return 3; }

  _getDevices() {
    return getHassClockStatusEntities(this._hass, this._config.entities);
  }
  _sig() {
    if (!this._hass) return "";
    const devs = this._getDevices().map((s) => `${s.entity_id}:${s.attributes.bedtime_active}:${s.attributes.pending_commands}:${JSON.stringify(s.attributes.bedtime || {})}`);
    return (this._hass.language || "en") + "|" + devs.join(";") + "|" + JSON.stringify(this._editing);
  }
  _fmtDays(days, t) {
    const arr = Array.isArray(days) ? [...new Set(days.map(Number))].sort((a, b) => a - b) : [];
    if (arr.length === 0) return t.once;
    if (arr.length === 7) return t.every_day;
    if (arr.length === 5 && arr.every((d, i) => d === i + 1)) return t.weekdays;
    if (arr.length === 2 && arr[0] === 6 && arr[1] === 7) return t.weekend;
    return arr.map((d) => t.days[d - 1] || "").join(" ");
  }
  _sleepDuration(bh, bm, wh, wm, t) {
    const start = bh * 60 + bm;
    const end = wh * 60 + wm;
    const diff = end > start ? end - start : (24 * 60 - start) + end;
    return t.lbl_sleep_dur_hm(Math.floor(diff / 60), diff % 60);
  }
  _defaultBedtime(attrs) {
    const b = attrs.bedtime || {};
    return {
      enabled: Boolean(b.enabled),
      active: Boolean(attrs.bedtime_active ?? b.active),
      bedtime_hour: Number.isFinite(Number(b.bedtime_hour)) ? Number(b.bedtime_hour) : 23,
      bedtime_minute: Number.isFinite(Number(b.bedtime_minute)) ? Number(b.bedtime_minute) : 0,
      wake_hour: Number.isFinite(Number(b.wake_hour)) ? Number(b.wake_hour) : 7,
      wake_minute: Number.isFinite(Number(b.wake_minute)) ? Number(b.wake_minute) : 0,
      days: Array.isArray(b.days) ? b.days.map(Number) : [1, 2, 3, 4, 5, 6, 7],
      wake_alarm_enabled: b.wake_alarm_enabled !== false,
      enable_dnd: b.enable_dnd !== false,
      enable_grayscale: b.enable_grayscale !== false,
      enable_dark_mode: b.enable_dark_mode !== false,
      enable_dim_wallpaper: b.enable_dim_wallpaper !== false,
      suppress_ambient_display: b.suppress_ambient_display !== false,
      samsung_routine_bridge: b.samsung_routine_bridge !== false,
      ha_bedtime_entity: String(b.ha_bedtime_entity || ""),
      ha_wake_entity: String(b.ha_wake_entity || ""),
      sleep_sound_uri: String(b.sleep_sound_uri || ""),
      sleep_sound_title: String(b.sleep_sound_title || ""),
      sleep_sound_media_type: String(b.sleep_sound_media_type || "playlist"),
      sleep_sound_speaker_entity_id: String(b.sleep_sound_speaker_entity_id || ""),
      sleep_sound_speaker_name: String(b.sleep_sound_speaker_name || ""),
      sleep_timer_minutes: Number.isFinite(Number(b.sleep_timer_minutes)) ? Number(b.sleep_timer_minutes) : 30,
    };
  }
  _renderDrawer(entryId, isCompanion, t) {
    const d = this._editing.draft;
    const speakers = listEntitiesByDomain(this._hass, ["media_player"]);
    const actions = listEntitiesByDomain(this._hass, ["script", "scene", "input_boolean"]);
    const dayPills = t.days.map((lbl, idx) => {
      const day = idx + 1;
      const on = d.days.includes(day);
      return `<button type="button" class="day-pill ${on ? "on" : ""}" data-bed-day="${day}">${esc(lbl)}</button>`;
    }).join("");
    const phoneEffects = isCompanion ? `
      <div class="bed-sec-lbl">${esc(t.lbl_phone_effects)}</div>
      <div class="bed-chk-grid">
        <label class="bed-chk"><input type="checkbox" data-bed-k="enable_dnd" ${d.enable_dnd ? "checked" : ""} />${esc(t.lbl_dnd)}</label>
        <label class="bed-chk"><input type="checkbox" data-bed-k="enable_grayscale" ${d.enable_grayscale ? "checked" : ""} />${esc(t.lbl_grayscale)}</label>
        <label class="bed-chk"><input type="checkbox" data-bed-k="enable_dark_mode" ${d.enable_dark_mode ? "checked" : ""} />${esc(t.lbl_dark_mode)}</label>
        <label class="bed-chk"><input type="checkbox" data-bed-k="enable_dim_wallpaper" ${d.enable_dim_wallpaper ? "checked" : ""} />${esc(t.lbl_dim_wallpaper)}</label>
        <label class="bed-chk"><input type="checkbox" data-bed-k="suppress_ambient_display" ${d.suppress_ambient_display ? "checked" : ""} />${esc(t.lbl_suppress_aod)}</label>
        <label class="bed-chk"><input type="checkbox" data-bed-k="samsung_routine_bridge" ${d.samsung_routine_bridge ? "checked" : ""} />${esc(t.lbl_samsung_bridge)}</label>
      </div>` : "";
    return `
      <div class="bed-drawer">
        <div class="bed-grid-2">
          <div class="bed-field">
            <label>${esc(t.lbl_bedtime_time)}</label>
            <div class="time-row">
              <select data-bed-num="bedtime_hour">${numOptions(24, d.bedtime_hour)}</select>
              <span>:</span>
              <select data-bed-num="bedtime_minute">${numOptions(60, d.bedtime_minute)}</select>
            </div>
          </div>
          <div class="bed-field">
            <label>${esc(t.lbl_wake_time)}</label>
            <div class="time-row">
              <select data-bed-num="wake_hour">${numOptions(24, d.wake_hour)}</select>
              <span>:</span>
              <select data-bed-num="wake_minute">${numOptions(60, d.wake_minute)}</select>
            </div>
          </div>
        </div>
        <div class="bed-field">
          <label>${esc(t.lbl_days)}</label>
          <div class="day-pills">${dayPills}</div>
        </div>
        ${isCompanion ? `<label class="bed-chk"><input type="checkbox" data-bed-k="wake_alarm_enabled" ${d.wake_alarm_enabled ? "checked" : ""} />${esc(t.lbl_wake_alarm)}</label>` : ""}
        ${phoneEffects}
        <div class="bed-grid-2">
          <div class="bed-field">
            <label>${esc(t.lbl_ha_bedtime)}</label>
            <select data-bed-str="ha_bedtime_entity">
              <option value="">${esc(t.lbl_none)}</option>
              ${actions.map((a) => `<option value="${esc(a.id)}" ${d.ha_bedtime_entity === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
            </select>
          </div>
          <div class="bed-field">
            <label>${esc(t.lbl_ha_wake)}</label>
            <select data-bed-str="ha_wake_entity">
              <option value="">${esc(t.lbl_none)}</option>
              ${actions.map((a) => `<option value="${esc(a.id)}" ${d.ha_wake_entity === a.id ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
            </select>
          </div>
        </div>
        ${isCompanion ? `
          <div class="bed-grid-2">
            <div class="bed-field">
              <label>${esc(t.lbl_sleep_sound)}</label>
              <select data-bed-str="sleep_sound_speaker_entity_id">
                <option value="">${esc(t.lbl_phone_speaker)}</option>
                ${speakers.map((sp) => `<option value="${esc(sp.id)}" ${d.sleep_sound_speaker_entity_id === sp.id ? "selected" : ""}>${esc(sp.name)}</option>`).join("")}
              </select>
            </div>
            <div class="bed-field">
              <label>${esc(t.lbl_sleep_timer_min)}</label>
              <input type="number" min="0" max="240" data-bed-num="sleep_timer_minutes" value="${d.sleep_timer_minutes}" />
            </div>
          </div>
          <div class="bed-grid-2">
            <div class="bed-field">
              <label>${esc(t.lbl_custom_name)}</label>
              <input type="text" data-bed-str="sleep_sound_title" value="${esc(d.sleep_sound_title)}" placeholder="Brown noise / Rain" />
            </div>
            <div class="bed-field">
              <label>${esc(t.lbl_sound_uri)}</label>
              <input type="text" data-bed-str="sleep_sound_uri" value="${esc(d.sleep_sound_uri)}" placeholder="spotify:playlist:… / media-source://…" />
            </div>
          </div>` : ""}
        <div class="bed-drawer-btns">
          <button type="button" class="btn btn-primary" data-bed-act="save" data-entry="${esc(entryId)}">${esc(t.save)}</button>
          <button type="button" class="btn" data-bed-act="cancel">${esc(t.cancel)}</button>
        </div>
      </div>`;
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const title = esc(this._config.title || "");
    const devices = this._getDevices();

    const blocks = devices.map((st) => {
      const attrs = st.attributes || {};
      const entryId = attrs.entry_id || "";
      const isCompanion = attrs.mode === "companion";
      const pending = Number(attrs.pending_commands || 0);
      const bed = this._defaultBedtime(attrs);
      const active = bed.active;
      const bedTimeStr = `${pad2(bed.bedtime_hour)}:${pad2(bed.bedtime_minute)}`;
      const wakeTimeStr = `${pad2(bed.wake_hour)}:${pad2(bed.wake_minute)}`;
      const durStr = this._sleepDuration(bed.bedtime_hour, bed.bedtime_minute, bed.wake_hour, bed.wake_minute, t);
      const isOpen = this._editing && this._editing.entryId === entryId;

      const pills = [];
      if (isCompanion && bed.enable_dnd) pills.push(t.lbl_dnd);
      if (isCompanion && bed.enable_grayscale) pills.push(t.lbl_grayscale);
      if (isCompanion && bed.samsung_routine_bridge) pills.push("Samsung Routines");
      if (bed.ha_bedtime_entity) pills.push(bed.ha_bedtime_entity.split(".").pop());
      if (bed.sleep_sound_title) pills.push(bed.sleep_sound_title);

      return `
        <div class="device-block bed-block ${active ? "bed-active" : ""}">
          <div class="dev-top">
            <div class="dev-left">
              <span class="dev-name">${esc(attrs.name || st.entity_id)}</span>
              <span class="chip">${esc(isCompanion ? t.phone : t.ha_badge)}</span>
              ${pending > 0 ? `<span class="chip chip-sync">${SVG.sync}${esc(t.pending_sync(pending))}</span>` : ""}
            </div>
            <button type="button" class="icon-btn ${isOpen ? "open" : ""}" title="${esc(t.bedtime_settings)}" data-bed-act="toggle_edit" data-entry="${esc(entryId)}">${SVG.gear}</button>
          </div>

          <div class="sleep-hero ${active ? "on" : ""}">
            <div class="sleep-hero-left">
              <span class="sleep-ico">${SVG.bedtime}</span>
              <div>
                <div class="sleep-title">${esc(t.sleep_mode)}</div>
                <div class="sleep-sub">${esc(active ? t.sleep_mode_on : t.sleep_mode_off)}</div>
              </div>
            </div>
            <button type="button" class="btn ${active ? "btn-night-on" : "btn-primary"}" data-bed-act="toggle_active" data-entry="${esc(entryId)}" data-next="${active ? "0" : "1"}">${esc(active ? t.turn_off : t.turn_on)}</button>
          </div>

          <div class="sched-row">
            <div class="sched-info">
              <div class="sched-times">
                <span>${esc(bedTimeStr)}</span>
                <span class="sched-arrow">→</span>
                <span>${esc(wakeTimeStr)}</span>
                <span class="chip chip-night">${esc(durStr)}</span>
              </div>
              <div class="sched-meta">
                <span>${esc(this._fmtDays(bed.days, t))}</span>
                ${pills.length ? `<span>· ${esc(pills.slice(0, 3).join(" · "))}</span>` : ""}
              </div>
            </div>
            <label class="switch" title="${esc(t.bedtime_schedule)}">
              <input type="checkbox" ${bed.enabled ? "checked" : ""} data-bed-sched="${esc(entryId)}" />
              <span class="slider"></span>
            </label>
          </div>

          ${isOpen ? this._renderDrawer(entryId, isCompanion, t) : ""}
        </div>`;
    }).join("");

    this.shadowRoot.innerHTML = `
      <style>
        ${SHARED_CSS}
        ha-card { padding: ${this._config.compact ? "12px" : "16px"}; }
        .card-header { font-size: 1.15rem; margin-bottom: 12px; }
        .card-header svg { color: #b39ddb; }
        .bed-block { padding: 12px; margin-bottom: 10px; transition: border-color .2s, background .2s; }
        .bed-block:last-child { margin-bottom: 0; }
        .bed-block.bed-active { border-color: rgba(179,157,219,0.55); background: rgba(126,87,194,0.10); }
        .dev-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
        .dev-left { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .dev-name { font-weight: 600; font-size: 0.95rem; }
        .sleep-hero {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          padding: 10px 12px; border-radius: 10px; margin-bottom: 10px;
          background: var(--card-background-color, rgba(0,0,0,0.18));
          border: 1px solid var(--divider-color, rgba(255,255,255,0.10));
        }
        .sleep-hero.on { border-color: rgba(179,157,219,0.55); background: rgba(126,87,194,0.18); }
        .sleep-hero-left { display: flex; align-items: center; gap: 10px; }
        .sleep-ico {
          width: 36px; height: 36px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center;
          background: rgba(126,87,194,0.18); color: #b39ddb; flex-shrink: 0;
        }
        .sleep-hero.on .sleep-ico { background: #7e57c2; color: #fff; }
        .sleep-title { font-weight: 600; font-size: 0.95rem; }
        .sleep-sub { font-size: 0.78rem; color: var(--secondary-text-color); }
        .sleep-hero.on .sleep-sub { color: #d1c4e9; font-weight: 500; }
        .btn-night-on { background: #7e57c2; color: #fff; border-color: transparent; }
        .sched-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 2px 2px 0; }
        .sched-times { display: flex; align-items: center; gap: 6px; font-size: 1.25rem; font-weight: 700; font-variant-numeric: tabular-nums; flex-wrap: wrap; }
        .sched-arrow { font-size: 0.95rem; color: var(--secondary-text-color); font-weight: 400; }
        .sched-meta { font-size: 0.76rem; color: var(--secondary-text-color); margin-top: 3px; display: flex; gap: 4px; flex-wrap: wrap; }
        .bed-drawer {
          margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.12));
          display: flex; flex-direction: column; gap: 10px;
        }
        .bed-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .bed-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
        .bed-field label, .bed-sec-lbl { font-size: 0.76rem; font-weight: 600; color: var(--secondary-text-color); }
        .bed-field select, .bed-field input { width: 100%; box-sizing: border-box; }
        .time-row { display: flex; align-items: center; gap: 4px; }
        .time-row select { flex: 1; }
        .bed-chk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; }
        .bed-chk { display: flex; align-items: center; gap: 6px; font-size: 0.82rem; cursor: pointer; }
        .bed-drawer-btns { display: flex; gap: 8px; justify-content: flex-end; margin-top: 4px; }
      </style>
      <ha-card>
        ${title ? `<div class="card-header">${SVG.bedtime}<span>${title}</span></div>` : ""}
        ${blocks || `<div class="empty-row">${esc(t.no_devices)}</div>`}
      </ha-card>`;

    this.shadowRoot.querySelectorAll("button[data-bed-act]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        const act = b.dataset.bedAct;
        const entryId = b.dataset.entry || "";
        if (!this._hass) return;
        if (act === "toggle_active") {
          this._hass.callService("hassclock", "set_bedtime", { entry_id: entryId, active: b.dataset.next === "1" });
        } else if (act === "toggle_edit") {
          if (this._editing && this._editing.entryId === entryId) {
            this._editing = null;
          } else {
            const dev = devices.find((s) => s.attributes?.entry_id === entryId);
            this._editing = { entryId, draft: this._defaultBedtime(dev?.attributes || {}) };
          }
          this._render();
        } else if (act === "cancel") {
          this._editing = null;
          this._render();
        } else if (act === "save" && this._editing) {
          const d = this._editing.draft;
          const spId = d.sleep_sound_speaker_entity_id || "";
          const spState = spId && this._hass.states[spId];
          const payload = {
            entry_id: entryId,
            bedtime_hour: Number(d.bedtime_hour),
            bedtime_minute: Number(d.bedtime_minute),
            wake_hour: Number(d.wake_hour),
            wake_minute: Number(d.wake_minute),
            days: [...d.days],
            wake_alarm_enabled: Boolean(d.wake_alarm_enabled),
            enable_dnd: Boolean(d.enable_dnd),
            enable_grayscale: Boolean(d.enable_grayscale),
            enable_dark_mode: Boolean(d.enable_dark_mode),
            enable_dim_wallpaper: Boolean(d.enable_dim_wallpaper),
            suppress_ambient_display: Boolean(d.suppress_ambient_display),
            samsung_routine_bridge: Boolean(d.samsung_routine_bridge),
            ha_bedtime_entity: d.ha_bedtime_entity || "",
            ha_wake_entity: d.ha_wake_entity || "",
            sleep_sound_speaker_entity_id: spId,
            sleep_sound_speaker_name: spState?.attributes?.friendly_name || "",
            sleep_sound_title: d.sleep_sound_title || "",
            sleep_sound_uri: d.sleep_sound_uri || "",
            sleep_timer_minutes: Number(d.sleep_timer_minutes) || 0,
          };
          this._editing = null;
          this._hass.callService("hassclock", "set_bedtime", payload);
          this._render();
        }
      });
    });

    this.shadowRoot.querySelectorAll("input[data-bed-sched]").forEach((inp) => {
      inp.addEventListener("change", (ev) => {
        if (!this._hass) return;
        this._hass.callService("hassclock", "set_bedtime", {
          entry_id: ev.currentTarget.dataset.bedSched,
          enabled: ev.currentTarget.checked,
        });
      });
    });

    if (this._editing) {
      this.shadowRoot.querySelectorAll("button[data-bed-day]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          const day = Number(ev.currentTarget.dataset.bedDay);
          const set = new Set(this._editing.draft.days);
          if (set.has(day)) set.delete(day); else set.add(day);
          this._editing.draft.days = [...set].sort((a, b) => a - b);
          this._render();
        });
      });
      this.shadowRoot.querySelectorAll("input[data-bed-k]").forEach((el) => {
        el.addEventListener("change", (ev) => { this._editing.draft[ev.currentTarget.dataset.bedK] = ev.currentTarget.checked; });
      });
      this.shadowRoot.querySelectorAll("[data-bed-num]").forEach((el) => {
        el.addEventListener("change", (ev) => { this._editing.draft[ev.currentTarget.dataset.bedNum] = Number(ev.currentTarget.value); });
      });
      this.shadowRoot.querySelectorAll("[data-bed-str]").forEach((el) => {
        el.addEventListener("change", (ev) => { this._editing.draft[ev.currentTarget.dataset.bedStr] = ev.currentTarget.value; });
      });
    }
  }
}

class HassClockBedtimeCardEditor extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: "open" }); this._config = {}; this._hass = null; }
  setConfig(c) { this._config = { ...c }; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  _emit() { this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })); }
  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    this.shadowRoot.innerHTML = `
      <style>.ed{display:flex;flex-direction:column;gap:10px;padding:8px 0}label{display:flex;flex-direction:column;gap:4px;font-size:.85rem}input[type=text]{padding:8px;border-radius:8px;border:1px solid var(--divider-color,#444);background:var(--card-background-color,transparent);color:var(--primary-text-color)}.row{flex-direction:row;align-items:center;gap:8px}</style>
      <div class="ed">
        <label>${esc(t.ed_title)}<input id="title" type="text" value="${esc(this._config.title ?? "Bedtime Routine")}" /></label>
        <label>${esc(t.ed_entities)}<input id="entities" type="text" value="${esc((this._config.entities || []).join(", "))}" placeholder="sensor.hassclock_phone_status" /></label>
        <label class="row"><input id="compact" type="checkbox" ${this._config.compact ? "checked" : ""} />${esc(t.ed_compact)}</label>
      </div>`;
    this.shadowRoot.getElementById("title").addEventListener("change", (e) => { this._config = { ...this._config, title: e.target.value }; this._emit(); });
    this.shadowRoot.getElementById("entities").addEventListener("change", (e) => { this._config = { ...this._config, entities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }; this._emit(); });
    this.shadowRoot.getElementById("compact").addEventListener("change", (e) => { this._config = { ...this._config, compact: e.target.checked }; this._emit(); });
  }
}

// ============================================================================
// REGISTER ALL 5 CUSTOM CARDS & EDITORS
// ============================================================================

const CARD_DEFS = [
  ["hassclock-card", HassClockCard, "hassclock-card-editor", HassClockCardEditor, "HassClock Alarms", "Manage HassClock Android & standalone HA alarms with full speaker, light, and button settings."],
  ["hassclock-timers-card", HassClockTimersCard, "hassclock-timers-card-editor", HassClockTimersCardEditor, "HassClock Timers", "Control native Home Assistant timer.* entities alongside synced HassClock phone timers."],
  ["hassclock-worldclock-card", HassClockWorldClockCard, "hassclock-worldclock-card-editor", HassClockWorldClockCardEditor, "HassClock World Clock", "Display native HA worldclock sensors, synced phone cities, and custom timezones."],
  ["hassclock-stopwatch-card", HassClockStopwatchCard, "hassclock-stopwatch-card-editor", HassClockStopwatchCardEditor, "HassClock Stopwatch", "Interactive stopwatch with laps — works standalone or synced with HassClock Android."],
  ["hassclock-bedtime-card", HassClockBedtimeCard, "hassclock-bedtime-card-editor", HassClockBedtimeCardEditor, "HassClock Bedtime Routine", "Toggle Sleep Mode and edit Bedtime schedule, phone sleep effects, HA actions & sleep sound."],
];

window.customCards = window.customCards || [];
for (const [tag, cls, edTag, edCls, name, description] of CARD_DEFS) {
  if (!customElements.get(tag)) customElements.define(tag, cls);
  if (!customElements.get(edTag)) customElements.define(edTag, edCls);
  if (!window.customCards.some((c) => c.type === tag)) {
    window.customCards.push({ type: tag, name, description, preview: true });
  }
}
