/**
 * HassClock Custom Lovelace Card (`custom:hassclock-card`) — v0.2.1
 * Auto-registered by the `hassclock` Home Assistant integration.
 *
 * Supports both HassClock Android Phone Companion (bidirectional sync) and
 * Standalone Home Assistant 3-phase alarms in 5 languages (EN, NL, DE, FR, ES).
 * Uses a built-in inline time stepper (no flaky native <input type="time"> in mobile WebViews).
 */

const I18N = {
  en: {
    days: ["M", "T", "W", "T", "F", "S", "S"],
    once: "Once",
    every_day: "Every day",
    weekdays: "Weekdays",
    weekend: "Weekend",
    in_dhm: (d, h, m) => `In ${d}d ${h}h ${m}m`,
    in_hm: (h, m) => `In ${h}h ${m}m`,
    in_m: (m) => `In ${m}m`,
    alarm_ringing: "Alarm ringing",
    pre_alarm: "Sunrise pre-alarm active",
    snooze: "Snooze",
    dismiss: "Dismiss",
    skipped: "Skipped",
    skip_next: "Skip next occurrence",
    restore_next: "Restore next occurrence",
    delete_alarm: "Delete alarm",
    edit_time: "Tap to change time",
    save: "Save",
    waiting_sync: "Waiting for first sync from HassClock Android app...",
    label_placeholder: "Label (optional)",
    add: "Add",
    cancel: "Cancel",
    add_alarm_btn: "Add alarm to phone",
    test_alarm_btn: "Test alarm (10s)",
    phone: "Phone",
    ha_badge: "HA",
    bedtime: "Bedtime",
    pending_sync: (n) => `${n} queued`,
    status_idle: "Idle",
    status_pre_alarm: "Pre-alarm",
    status_ringing: "Ringing",
    status_snoozed: "Snoozed",
    status_dismissed: "Dismissed",
    status_skipped: "Skipped",
    no_devices: "No HassClock devices found yet. Add HassClock in Settings → Devices & Services.",
    ed_title: "Card title (leave blank to hide header)",
    ed_entities: "Status entities (comma-separated, leave blank for auto-discover)",
    ed_compact: "Compact layout",
    ed_show_add: 'Show "+ Add alarm" button on phone devices',
    ed_show_skip: 'Show "Skip next" button on each alarm',
    ed_show_test: 'Show "Test alarm" button on standalone HA alarms',
    ed_show_meta: "Show details (days, speaker, sunrise light)",
    ed_show_delete: "Show delete button on phone alarms",
  },
  nl: {
    days: ["M", "D", "W", "D", "V", "Z", "Z"],
    once: "Eenmalig",
    every_day: "Elke dag",
    weekdays: "Werkdagen",
    weekend: "Weekend",
    in_dhm: (d, h, m) => `Over ${d} d ${h} u ${m} min`,
    in_hm: (h, m) => `Over ${h} u ${m} min`,
    in_m: (m) => `Over ${m} min`,
    alarm_ringing: "Wekker gaat af",
    pre_alarm: "Zonsopgang actief",
    snooze: "Sluimer",
    dismiss: "Uit",
    skipped: "Overgeslagen",
    skip_next: "Volgende overslaan",
    restore_next: "Overslaan ongedaan maken",
    delete_alarm: "Wekker verwijderen",
    edit_time: "Tik om tijd te wijzigen",
    save: "Opslaan",
    waiting_sync: "Wacht op eerste synchronisatie van de HassClock-app...",
    label_placeholder: "Naam (optioneel)",
    add: "Toevoegen",
    cancel: "Annuleer",
    add_alarm_btn: "Wekker op telefoon toevoegen",
    test_alarm_btn: "Test wekker (10s)",
    phone: "Telefoon",
    ha_badge: "HA",
    bedtime: "Bedtijd",
    pending_sync: (n) => `${n} in wachtrij`,
    status_idle: "Inactief",
    status_pre_alarm: "Zonsopgang",
    status_ringing: "Gaat af",
    status_snoozed: "Gesluimerd",
    status_dismissed: "Uitgezet",
    status_skipped: "Overgeslagen",
    no_devices: "Nog geen HassClock-apparaten gevonden. Voeg HassClock toe via Instellingen → Apparaten en diensten.",
    ed_title: "Kaarttitel (leeg laten om titel te verbergen)",
    ed_entities: "Status-entiteiten (komma-gescheiden, leeg = automatisch vinden)",
    ed_compact: "Compacte weergave",
    ed_show_add: 'Knop "+ Wekker toevoegen" op telefoons tonen',
    ed_show_skip: 'Knop "Volgende overslaan" bij elke wekker tonen',
    ed_show_test: 'Knop "Test wekker" bij zelfstandige HA-wekkers tonen',
    ed_show_meta: "Details tonen (dagen, speaker, wake-up light)",
    ed_show_delete: "Verwijderknop bij telefoonwekkers tonen",
  },
  de: {
    days: ["M", "D", "M", "D", "F", "S", "S"],
    once: "Einmalig",
    every_day: "Täglich",
    weekdays: "Werktags",
    weekend: "Wochenende",
    in_dhm: (d, h, m) => `In ${d} T ${h} Std ${m} Min`,
    in_hm: (h, m) => `In ${h} Std ${m} Min`,
    in_m: (m) => `In ${m} Min`,
    alarm_ringing: "Wecker klingelt",
    pre_alarm: "Sonnenaufgang aktiv",
    snooze: "Schlummern",
    dismiss: "Aus",
    skipped: "Übersprungen",
    skip_next: "Nächsten überspringen",
    restore_next: "Wiederherstellen",
    delete_alarm: "Wecker löschen",
    edit_time: "Tippen zum Ändern der Zeit",
    save: "Speichern",
    waiting_sync: "Warte auf erste Synchronisation der HassClock-App...",
    label_placeholder: "Bezeichnung (optional)",
    add: "Hinzufügen",
    cancel: "Abbrechen",
    add_alarm_btn: "Wecker auf Smartphone hinzufügen",
    test_alarm_btn: "Wecker testen (10s)",
    phone: "Telefon",
    ha_badge: "HA",
    bedtime: "Schlafenszeit",
    pending_sync: (n) => `${n} ausstehend`,
    status_idle: "Bereit",
    status_pre_alarm: "Sonnenaufgang",
    status_ringing: "Klingelt",
    status_snoozed: "Schlummert",
    status_dismissed: "Beendet",
    status_skipped: "Übersprungen",
    no_devices: "Noch keine HassClock-Geräte gefunden. Füge HassClock unter Einstellungen → Geräte & Dienste hinzu.",
    ed_title: "Kartentitel (leer lassen zum Ausblenden)",
    ed_entities: "Status-Entitäten (kommagetrennt, leer = automatisch)",
    ed_compact: "Kompakte Ansicht",
    ed_show_add: 'Schaltfläche "+ Wecker hinzufügen" anzeigen',
    ed_show_skip: 'Schaltfläche "Überspringen" pro Wecker anzeigen',
    ed_show_test: 'Schaltfläche "Wecker testen" bei HA-Weckern anzeigen',
    ed_show_meta: "Details anzeigen (Tage, Lautsprecher, Licht)",
    ed_show_delete: "Löschen-Schaltfläche bei Telefonweckern anzeigen",
  },
  fr: {
    days: ["L", "M", "M", "J", "V", "S", "D"],
    once: "Une fois",
    every_day: "Tous les jours",
    weekdays: "Semaine",
    weekend: "Week-end",
    in_dhm: (d, h, m) => `Dans ${d} j ${h} h ${m} min`,
    in_hm: (h, m) => `Dans ${h} h ${m} min`,
    in_m: (m) => `Dans ${m} min`,
    alarm_ringing: "Réveil en cours",
    pre_alarm: "Simulateur d'aube actif",
    snooze: "Répéter",
    dismiss: "Arrêter",
    skipped: "Ignoré",
    skip_next: "Ignorer le prochain",
    restore_next: "Rétablir le prochain",
    delete_alarm: "Supprimer le réveil",
    edit_time: "Appuyer pour modifier l'heure",
    save: "Enregistrer",
    waiting_sync: "En attente de la première synchronisation de l'application HassClock...",
    label_placeholder: "Libellé (optionnel)",
    add: "Ajouter",
    cancel: "Annuler",
    add_alarm_btn: "Ajouter un réveil au téléphone",
    test_alarm_btn: "Tester le réveil (10s)",
    phone: "Téléphone",
    ha_badge: "HA",
    bedtime: "Coucher",
    pending_sync: (n) => `${n} en attente`,
    status_idle: "Inactif",
    status_pre_alarm: "Aube",
    status_ringing: "Sonne",
    status_snoozed: "Reporté",
    status_dismissed: "Arrêté",
    status_skipped: "Ignoré",
    no_devices: "Aucun appareil HassClock trouvé. Ajoutez HassClock dans Paramètres → Appareils et services.",
    ed_title: "Titre de la carte (vide pour masquer)",
    ed_entities: "Entités de statut (séparées par des virgules, vide = auto)",
    ed_compact: "Affichage compact",
    ed_show_add: 'Afficher "+ Ajouter un réveil" sur les téléphones',
    ed_show_skip: 'Afficher "Ignorer" sur chaque réveil',
    ed_show_test: 'Afficher "Tester le réveil" sur les réveils HA',
    ed_show_meta: "Afficher les détails (jours, enceinte, lumière)",
    ed_show_delete: "Afficher le bouton supprimer sur les téléphones",
  },
  es: {
    days: ["L", "M", "X", "J", "V", "S", "D"],
    once: "Una vez",
    every_day: "Todos los días",
    weekdays: "Laborables",
    weekend: "Fin de semana",
    in_dhm: (d, h, m) => `En ${d} d ${h} h ${m} min`,
    in_hm: (h, m) => `En ${h} h ${m} min`,
    in_m: (m) => `En ${m} min`,
    alarm_ringing: "Alarma sonando",
    pre_alarm: "Amanecer activo",
    snooze: "Posponer",
    dismiss: "Apagar",
    skipped: "Omitida",
    skip_next: "Omitir la próxima",
    restore_next: "Restaurar la próxima",
    delete_alarm: "Eliminar alarma",
    edit_time: "Toca para cambiar la hora",
    save: "Guardar",
    waiting_sync: "Esperando la primera sincronización desde la app HassClock...",
    label_placeholder: "Etiqueta (opcional)",
    add: "Añadir",
    cancel: "Cancelar",
    add_alarm_btn: "Añadir alarma al teléfono",
    test_alarm_btn: "Probar alarma (10s)",
    phone: "Teléfono",
    ha_badge: "HA",
    bedtime: "Descanso",
    pending_sync: (n) => `${n} en cola`,
    status_idle: "Inactivo",
    status_pre_alarm: "Amanecer",
    status_ringing: "Sonando",
    status_snoozed: "Pospuesta",
    status_dismissed: "Apagada",
    status_skipped: "Omitida",
    no_devices: "Aún no hay dispositivos HassClock. Añade HassClock en Ajustes → Dispositivos y servicios.",
    ed_title: "Título de la tarjeta (vacío para ocultar)",
    ed_entities: "Entidades de estado (separadas por comas, vacío = automático)",
    ed_compact: "Diseño compacto",
    ed_show_add: 'Mostrar "+ Añadir alarma" en teléfonos',
    ed_show_skip: 'Mostrar "Omitir próxima" en cada alarma',
    ed_show_test: 'Mostrar "Probar alarma" en alarmas HA',
    ed_show_meta: "Mostrar detalles (días, altavoz, luz)",
    ed_show_delete: "Mostrar botón eliminar en teléfonos",
  },
};

const SVG_ALARM = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22A9,9 0 0,0 21,13A9,9 0 0,0 12,4M12.5,8H11V14L15.75,16.85L16.5,15.62L12.5,13.25V8M7.88,3.39L6.6,1.86L2,5.71L3.29,7.24L7.88,3.39M22,5.72L17.4,1.86L16.11,3.39L20.71,7.25L22,5.72Z"/></svg>`;
const SVG_SUN = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" style="vertical-align:-2px" aria-hidden="true"><path d="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z"/></svg>`;
const SVG_MOON = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" style="vertical-align:-2px" aria-hidden="true"><path d="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95Z"/></svg>`;
const SVG_SKIP = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M16,18H18V6H16M6,18L14.5,12L6,6V18Z"/></svg>`;
const SVG_TRASH = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z"/></svg>`;
const SVG_SYNC = `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" style="vertical-align:-2px" aria-hidden="true"><path d="M12,18A6,6 0 0,1 6,12C6,11 6.25,10.03 6.7,9.2L5.24,7.74C4.46,8.97 4,10.43 4,12A8,8 0 0,0 12,20V23L16,19L12,15M12,4V1L8,5L12,9V6A6,6 0 0,1 18,12C18,13 17.75,13.97 17.3,14.8L18.76,16.26C19.54,15.03 20,13.57 20,12A8,8 0 0,0 12,4Z"/></svg>`;
const SVG_EDIT = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z"/></svg>`;

function getDict(hass) {
  const raw = (hass?.locale?.language || hass?.language || "en").toLowerCase().split(/[-_]/)[0];
  return I18N[raw] || I18N.en;
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function numOptions(max, selected) {
  let out = "";
  for (let i = 0; i < max; i++) {
    out += `<option value="${i}" ${i === selected ? "selected" : ""}>${pad2(i)}</option>`;
  }
  return out;
}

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
    this._editing = null; // { entryId, alarmId, hour, minute }
    this._lastSig = "";
  }

  static getConfigElement() {
    return document.createElement("hassclock-card-editor");
  }

  static getStubConfig() {
    return {
      title: "HassClock",
      entities: [],
      compact: false,
      show_add_button: true,
      show_skip_button: true,
      show_test_button: true,
      show_meta: true,
      show_delete_button: false,
    };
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
    const sig = this._computeSignature();
    if (sig !== this._lastSig) {
      this._lastSig = sig;
      this._render();
    }
  }

  getCardSize() {
    const count = this._getStatusEntities().length || 1;
    return this._config.compact ? Math.max(2, count * 2) : Math.max(3, count * 3);
  }

  _t() {
    return getDict(this._hass);
  }

  _getStatusEntities() {
    if (!this._hass) return [];
    const configured = this._config.entities || [];
    if (configured.length > 0) {
      return configured.map((eid) => this._hass.states[eid]).filter(Boolean);
    }
    return Object.values(this._hass.states)
      .filter(
        (s) =>
          s.entity_id.startsWith("sensor.") &&
          s.attributes &&
          typeof s.attributes.entry_id === "string" &&
          Array.isArray(s.attributes.alarms) &&
          (s.attributes.mode === "companion" || s.attributes.mode === "standalone")
      )
      .sort((a, b) => (a.attributes.name || "").localeCompare(b.attributes.name || ""));
  }

  _computeSignature() {
    const ents = this._getStatusEntities();
    const lang = this._hass?.locale?.language || this._hass?.language || "en";
    return (
      lang +
      "|" +
      JSON.stringify(
        ents.map((s) => [
          s.entity_id,
          s.state,
          s.attributes.pending_commands,
          s.attributes.bedtime_active,
          s.attributes.next_alarm,
          s.attributes.dynamic_offset_minutes,
          s.attributes.alarms,
        ])
      ) +
      "|" +
      String(this._addingFor || "") +
      "|" +
      JSON.stringify(this._editing) +
      "|" +
      Array.from(this._addDays).sort().join(",")
    );
  }

  _callService(service, data) {
    if (!this._hass) return;
    this._hass.callService("hassclock", service, data);
  }

  _formatCountdown(iso) {
    if (!iso) return "";
    const diffMs = Date.parse(iso) - Date.now();
    if (!Number.isFinite(diffMs) || diffMs <= 0) return "";
    const totalMin = Math.ceil(diffMs / 60000);
    const d = Math.floor(totalMin / 1440);
    const h = Math.floor((totalMin % 1440) / 60);
    const m = totalMin % 60;
    const t = this._t();
    return d > 0 ? t.in_dhm(d, h, m) : h > 0 ? t.in_hm(h, m) : t.in_m(m);
  }

  _formatDays(days) {
    const t = this._t();
    if (!Array.isArray(days) || days.length === 0) return t.once;
    if (days.length === 7) return t.every_day;
    const sorted = [...days].sort((a, b) => a - b);
    if (sorted.join(",") === "1,2,3,4,5") return t.weekdays;
    if (sorted.join(",") === "6,7") return t.weekend;
    return sorted.map((d) => t.days[d - 1] || "").join(" ");
  }

  _formatStatus(status) {
    const t = this._t();
    return t[`status_${status}`] || status;
  }

  _escape(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = this._t();
    const entities = this._getStatusEntities();
    const title = this._escape(this._config.title || "");
    const compact = this._config.compact;

    const deviceBlocks = entities
      .map((stateObj) => {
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

        const banner = isRinging
          ? `
            <div class="ringing-banner">
              <div class="ringing-text">
                <span class="pulse-dot"></span>
                <strong>${this._escape(t.alarm_ringing)}</strong>
              </div>
              <div class="ringing-actions">
                <button class="btn btn-snooze" data-action="snooze" data-entry="${this._escape(entryId)}">${this._escape(t.snooze)}</button>
                <button class="btn btn-dismiss" data-action="dismiss" data-entry="${this._escape(entryId)}">${this._escape(t.dismiss)}</button>
              </div>
            </div>
          `
          : isPreAlarm
          ? `
            <div class="prealarm-banner">
              <div class="ringing-text">
                ${SVG_SUN}
                <strong>${this._escape(t.pre_alarm)}</strong>
              </div>
              <button class="btn" data-action="dismiss" data-entry="${this._escape(entryId)}">${this._escape(t.dismiss)}</button>
            </div>
          `
          : "";

        const alarmRows =
          alarms.length === 0
            ? `<div class="empty-row">${this._escape(t.waiting_sync)}</div>`
            : alarms
                .map((al) => {
                  const enabled = Boolean(al.enabled);
                  const skipNext = Boolean(al.skip_next);
                  const hour = Number.isFinite(Number(al.hour)) ? Number(al.hour) : 7;
                  const minute = Number.isFinite(Number(al.minute)) ? Number(al.minute) : 0;
                  const timeStr = `${pad2(hour)}:${pad2(minute)}`;
                  const isEditingThis =
                    this._editing &&
                    this._editing.entryId === entryId &&
                    this._editing.alarmId === String(al.id);

                  const daysText = this._formatDays(al.days);
                  const metaParts = [
                    daysText,
                    al.label && al.label.toLowerCase() !== daysText.toLowerCase() ? al.label : "",
                    al.speaker ? al.speaker : "",
                  ].filter(Boolean);
                  const metaHtml = this._config.show_meta
                    ? `<div class="alarm-meta">${this._escape(metaParts.join(" · "))}${
                        al.wake_up_light ? ` · <span class="sun-icon">${SVG_SUN}</span>` : ""
                      }</div>`
                    : "";
                  const skipBtn = this._config.show_skip_button
                    ? `<button
                        class="icon-btn ${skipNext ? "active" : ""}"
                        title="${this._escape(skipNext ? t.restore_next : t.skip_next)}"
                        data-action="skip_next"
                        data-entry="${this._escape(entryId)}"
                        data-alarm="${this._escape(al.id)}"
                        data-skip="${skipNext ? "false" : "true"}"
                      >${SVG_SKIP}</button>`
                    : "";
                  const delBtn =
                    isCompanion && this._config.show_delete_button
                      ? `<button
                          class="icon-btn icon-danger"
                          title="${this._escape(t.delete_alarm)}"
                          data-action="delete_alarm"
                          data-entry="${this._escape(entryId)}"
                          data-alarm="${this._escape(al.id)}"
                        >${SVG_TRASH}</button>`
                      : "";

                  const stepperHtml = isEditingThis
                    ? `
                      <div class="time-stepper">
                        <div class="step-group">
                          <button type="button" class="step-btn" data-action="step_h" data-delta="-1">−</button>
                          <span class="step-val">${pad2(this._editing.hour)}</span>
                          <button type="button" class="step-btn" data-action="step_h" data-delta="1">+</button>
                        </div>
                        <span class="step-colon">:</span>
                        <div class="step-group">
                          <button type="button" class="step-btn" data-action="step_m" data-delta="-5">−5</button>
                          <button type="button" class="step-btn" data-action="step_m" data-delta="-1">−</button>
                          <span class="step-val">${pad2(this._editing.minute)}</span>
                          <button type="button" class="step-btn" data-action="step_m" data-delta="1">+</button>
                          <button type="button" class="step-btn" data-action="step_m" data-delta="5">+5</button>
                        </div>
                        <div class="step-actions">
                          <button type="button" class="btn btn-primary" data-action="save_time">${this._escape(t.save)}</button>
                          <button type="button" class="btn" data-action="cancel_time">${this._escape(t.cancel)}</button>
                        </div>
                      </div>
                    `
                    : "";

                  return `
                    <div class="alarm-wrap">
                      <div class="alarm-row ${enabled ? "" : "disabled"}">
                        <div class="alarm-left">
                          <div class="time-wrap">
                            <button
                              type="button"
                              class="time-btn ${isEditingThis ? "editing" : ""}"
                              title="${this._escape(t.edit_time)}"
                              data-action="open_time"
                              data-entry="${this._escape(entryId)}"
                              data-alarm="${this._escape(al.id)}"
                              data-hour="${hour}"
                              data-minute="${minute}"
                            ><span>${this._escape(timeStr)}</span><span class="edit-ico">${SVG_EDIT}</span></button>
                            ${skipNext ? `<span class="chip chip-warn">${this._escape(t.skipped)}</span>` : ""}
                          </div>
                          ${metaHtml}
                        </div>
                        <div class="alarm-right">
                          ${delBtn}
                          ${skipBtn}
                          <label class="switch">
                            <input
                              type="checkbox"
                              ${enabled ? "checked" : ""}
                              data-action="toggle"
                              data-entry="${this._escape(entryId)}"
                              data-alarm="${this._escape(al.id)}"
                            />
                            <span class="slider"></span>
                          </label>
                        </div>
                      </div>
                      ${stepperHtml}
                    </div>
                  `;
                })
                .join("");

        const dayPills = t.days
          .map((lbl, idx) => {
            const d = idx + 1;
            const on = this._addDays.has(d);
            return `<button type="button" class="day-pill ${on ? "on" : ""}" data-action="toggle_day" data-day="${d}">${this._escape(lbl)}</button>`;
          })
          .join("");

        const addForm =
          this._addingFor === entryId
            ? `
              <div class="add-form">
                <div class="add-row">
                  <div class="select-time">
                    <select class="add-hour" aria-label="Hour">${numOptions(24, this._addHour)}</select>
                    <span>:</span>
                    <select class="add-minute" aria-label="Minute">${numOptions(60, this._addMinute)}</select>
                  </div>
                  <input type="text" class="add-label" value="${this._escape(this._addLabel)}" placeholder="${this._escape(t.label_placeholder)}" />
                </div>
                <div class="add-row">
                  <div class="day-pills">${dayPills}</div>
                  <div class="add-btns">
                    <button class="btn btn-primary" data-action="confirm_add" data-entry="${this._escape(entryId)}">${this._escape(t.add)}</button>
                    <button class="btn" data-action="cancel_add">${this._escape(t.cancel)}</button>
                  </div>
                </div>
              </div>
            `
            : "";

        const footerActions = isCompanion
          ? this._config.show_add_button
            ? `<button class="btn-link" data-action="open_add" data-entry="${this._escape(entryId)}">+ ${this._escape(t.add_alarm_btn)}</button>`
            : ""
          : this._config.show_test_button
          ? `<button class="btn-link" data-action="test_alarm" data-entry="${this._escape(entryId)}">▶ ${this._escape(t.test_alarm_btn)}</button>`
          : "";

        return `
          <div class="device-block">
            <div class="device-header">
              <div class="device-title-row">
                <span class="device-name">${this._escape(a.name || stateObj.entity_id)}</span>
                <span class="chip">${this._escape(isCompanion ? t.phone : t.ha_badge)}</span>
                ${a.bedtime_active ? `<span class="chip chip-night">${SVG_MOON} ${this._escape(t.bedtime)}</span>` : ""}
                ${frostOffset > 0 ? `<span class="chip chip-frost">-${frostOffset}m</span>` : ""}
                ${pending > 0 ? `<span class="chip chip-sync">${SVG_SYNC} ${this._escape(t.pending_sync(pending))}</span>` : ""}
              </div>
              <div class="device-sub">${this._escape(countdown || this._formatStatus(status))}</div>
            </div>
            ${banner}
            <div class="alarm-list">${alarmRows}</div>
            ${addForm}
            ${footerActions ? `<div class="device-footer">${footerActions}</div>` : ""}
          </div>
        `;
      })
      .join("");

    this.shadowRoot.innerHTML = `
      <style>
        ha-card {
          padding: ${compact ? "12px" : "16px"};
          color: var(--primary-text-color);
        }
        .card-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: ${compact ? "1.02rem" : "1.15rem"};
          font-weight: 600;
          margin-bottom: ${compact ? "8px" : "12px"};
        }
        .card-header svg { color: var(--primary-color, #03a9f4); flex-shrink: 0; }
        .device-block {
          border: 1px solid var(--divider-color, rgba(255,255,255,0.12));
          border-radius: 12px;
          padding: ${compact ? "9px 10px" : "12px"};
          margin-bottom: ${compact ? "8px" : "12px"};
          background: var(--secondary-background-color, rgba(128,128,128,0.06));
        }
        .device-block:last-child { margin-bottom: 0; }
        .device-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: ${compact ? "5px" : "8px"};
        }
        .device-title-row { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
        .device-name { font-weight: 600; font-size: ${compact ? "0.92rem" : "0.98rem"}; }
        .device-sub { font-size: 0.8rem; color: var(--secondary-text-color); white-space: nowrap; }
        .chip {
          display: inline-flex; align-items: center; gap: 4px;
          font-size: 0.7rem; padding: 2px 7px; border-radius: 999px;
          background: rgba(3, 169, 244, 0.16); color: var(--primary-color, #03a9f4); font-weight: 500;
        }
        .chip-warn { background: rgba(255, 167, 38, 0.18); color: #ffa726; }
        .chip-night { background: rgba(126, 87, 194, 0.2); color: #b39ddb; }
        .chip-frost { background: rgba(41, 182, 246, 0.2); color: #29b6f6; }
        .chip-sync { background: rgba(255, 167, 38, 0.2); color: #ffa726; }
        .sun-icon { color: #ffa726; }
        @keyframes hc-pulse {
          0% { box-shadow: 0 0 0 0 rgba(239, 83, 80, 0.55); }
          70% { box-shadow: 0 0 0 8px rgba(239, 83, 80, 0); }
          100% { box-shadow: 0 0 0 0 rgba(239, 83, 80, 0); }
        }
        .ringing-banner {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          background: rgba(244, 67, 54, 0.16); border: 1px solid rgba(244, 67, 54, 0.45);
          border-radius: 10px; padding: 10px 12px; margin-bottom: 10px;
        }
        .prealarm-banner {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
          background: rgba(255, 167, 38, 0.15); border: 1px solid rgba(255, 167, 38, 0.42);
          border-radius: 10px; padding: 8px 12px; margin-bottom: 10px; color: #ffa726;
        }
        .ringing-text { display: flex; align-items: center; gap: 8px; }
        .pulse-dot { width: 10px; height: 10px; border-radius: 50%; background: #ef5350; animation: hc-pulse 1.5s infinite; }
        .ringing-actions { display: flex; gap: 6px; }
        .alarm-wrap { border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .alarm-row {
          display: flex; align-items: center; justify-content: space-between; gap: 10px;
          padding: ${compact ? "6px 0" : "9px 0"};
        }
        .alarm-row.disabled { opacity: 0.5; }
        .alarm-left { min-width: 0; flex: 1; }
        .time-wrap { display: flex; align-items: center; gap: 8px; }
        .time-btn {
          display: inline-flex; align-items: center; gap: 6px;
          background: transparent; border: 1px solid transparent; border-radius: 8px;
          color: var(--primary-text-color); font-size: ${compact ? "1.3rem" : "1.55rem"};
          font-weight: 600; font-family: inherit; font-variant-numeric: tabular-nums;
          padding: 1px 6px 1px 2px; cursor: pointer; letter-spacing: -0.02em;
        }
        .time-btn:hover, .time-btn.editing {
          border-color: var(--primary-color, #03a9f4);
          background: rgba(3, 169, 244, 0.08);
        }
        .edit-ico { opacity: 0.35; display: inline-flex; align-items: center; color: var(--secondary-text-color); }
        .time-btn:hover .edit-ico, .time-btn.editing .edit-ico { opacity: 0.9; color: var(--primary-color, #03a9f4); }
        .time-stepper {
          display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
          padding: 8px 10px; margin-bottom: 8px; border-radius: 10px;
          background: var(--card-background-color, rgba(0,0,0,0.18));
          border: 1px solid var(--primary-color, #03a9f4);
        }
        .step-group { display: inline-flex; align-items: center; gap: 4px; }
        .step-btn {
          min-width: 28px; height: 28px; border-radius: 7px;
          border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
          background: transparent; color: var(--primary-text-color);
          font-size: 0.8rem; font-weight: 600; cursor: pointer; padding: 0 6px;
        }
        .step-btn:hover { border-color: var(--primary-color, #03a9f4); color: var(--primary-color, #03a9f4); }
        .step-val { min-width: 26px; text-align: center; font-weight: 700; font-size: 1.05rem; font-variant-numeric: tabular-nums; }
        .step-colon { font-weight: 700; font-size: 1.05rem; opacity: 0.6; }
        .step-actions { display: flex; gap: 6px; margin-left: auto; }
        .alarm-meta {
          font-size: 0.78rem; color: var(--secondary-text-color);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-left: 2px;
        }
        .alarm-right { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
        .icon-btn {
          display: inline-flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid var(--divider-color, rgba(255,255,255,0.16));
          border-radius: 8px; color: var(--secondary-text-color);
          width: 32px; height: 28px; cursor: pointer; padding: 0;
        }
        .icon-btn:hover { border-color: var(--primary-color, #03a9f4); color: var(--primary-text-color); }
        .icon-btn.active { border-color: #ffa726; color: #ffa726; background: rgba(255, 167, 38, 0.14); }
        .icon-btn.icon-danger:hover { border-color: #ef5350; color: #ef5350; }
        .switch { position: relative; display: inline-block; width: 42px; height: 24px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider {
          position: absolute; cursor: pointer; inset: 0;
          background-color: rgba(150, 150, 150, 0.35); transition: 0.2s; border-radius: 24px;
        }
        .slider:before {
          position: absolute; content: ""; height: 18px; width: 18px;
          left: 3px; bottom: 3px; background-color: #fff; transition: 0.2s; border-radius: 50%;
        }
        input:checked + .slider { background-color: var(--primary-color, #03a9f4); }
        input:checked + .slider:before { transform: translateX(18px); }
        .btn {
          border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
          background: transparent; color: var(--primary-text-color);
          border-radius: 8px; padding: 6px 10px; cursor: pointer; font-weight: 500; font-size: 0.82rem;
        }
        .btn-primary, .btn-snooze { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
        .btn-dismiss { background: #ef5350; color: #fff; border-color: transparent; }
        .device-footer { margin-top: 8px; padding-top: 6px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .btn-link {
          background: transparent; border: none; color: var(--primary-color, #03a9f4);
          cursor: pointer; font-size: 0.84rem; font-weight: 500; padding: 2px 0;
        }
        .add-form {
          display: flex; flex-direction: column; gap: 8px;
          margin-top: 8px; padding-top: 8px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08));
        }
        .add-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: space-between; }
        .select-time { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; }
        .add-form select, .add-form input {
          background: var(--card-background-color, rgba(255,255,255,0.05));
          border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
          color: var(--primary-text-color); border-radius: 8px; padding: 6px 8px; font-family: inherit;
        }
        .add-label { flex: 1; min-width: 110px; }
        .day-pills { display: flex; gap: 4px; }
        .day-pill {
          width: 26px; height: 26px; border-radius: 50%;
          border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
          background: transparent; color: var(--secondary-text-color);
          font-size: 0.72rem; font-weight: 600; cursor: pointer; padding: 0;
        }
        .day-pill.on { background: var(--primary-color, #03a9f4); border-color: transparent; color: #fff; }
        .add-btns { display: flex; gap: 6px; }
        .empty-row { font-size: 0.85rem; color: var(--secondary-text-color); padding: 10px 2px; }
      </style>
      <ha-card>
        ${title ? `<div class="card-header">${SVG_ALARM}<span>${title}</span></div>` : ""}
        ${
          entities.length === 0
            ? `<div class="empty-row">${this._escape(t.no_devices)}</div>`
            : deviceBlocks
        }
      </ha-card>
    `;

    this._bindEvents();
  }

  _bindEvents() {
    const root = this.shadowRoot;
    if (!root) return;

    root.querySelectorAll('input[data-action="toggle"]').forEach((el) => {
      el.addEventListener("change", (ev) => {
        const t = ev.currentTarget;
        this._callService("set_alarm", {
          entry_id: t.dataset.entry,
          alarm_id: t.dataset.alarm,
          enabled: t.checked,
        });
      });
    });

    const addHourEl = root.querySelector(".add-hour");
    if (addHourEl) {
      addHourEl.addEventListener("change", (e) => {
        this._addHour = Number(e.target.value);
      });
    }
    const addMinEl = root.querySelector(".add-minute");
    if (addMinEl) {
      addMinEl.addEventListener("change", (e) => {
        this._addMinute = Number(e.target.value);
      });
    }
    const addLblEl = root.querySelector(".add-label");
    if (addLblEl) {
      addLblEl.addEventListener("input", (e) => {
        this._addLabel = e.target.value;
      });
    }

    root.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        const b = ev.currentTarget;
        const act = b.dataset.action;
        const entryId = b.dataset.entry;

        if (act === "snooze" || act === "dismiss" || act === "test_alarm") {
          this._callService(act, { entry_id: entryId });
        } else if (act === "skip_next") {
          this._callService("set_alarm", {
            entry_id: entryId,
            alarm_id: b.dataset.alarm,
            skip_next: b.dataset.skip === "true",
          });
        } else if (act === "delete_alarm") {
          this._callService("delete_alarm", {
            entry_id: entryId,
            alarm_id: b.dataset.alarm,
          });
        } else if (act === "open_time") {
          const aid = b.dataset.alarm;
          if (this._editing && this._editing.entryId === entryId && this._editing.alarmId === aid) {
            this._editing = null;
          } else {
            this._editing = {
              entryId,
              alarmId: aid,
              hour: Number(b.dataset.hour) || 0,
              minute: Number(b.dataset.minute) || 0,
            };
          }
          this._render();
        } else if (act === "step_h" && this._editing) {
          const delta = Number(b.dataset.delta) || 0;
          this._editing.hour = (this._editing.hour + delta + 24) % 24;
          this._render();
        } else if (act === "step_m" && this._editing) {
          const delta = Number(b.dataset.delta) || 0;
          this._editing.minute = (this._editing.minute + delta + 60) % 60;
          this._render();
        } else if (act === "save_time" && this._editing) {
          const ed = this._editing;
          this._editing = null;
          this._callService("set_alarm", {
            entry_id: ed.entryId,
            alarm_id: ed.alarmId,
            hour: ed.hour,
            minute: ed.minute,
          });
          this._render();
        } else if (act === "cancel_time") {
          this._editing = null;
          this._render();
        } else if (act === "open_add") {
          this._addingFor = entryId;
          this._addHour = 7;
          this._addMinute = 30;
          this._addLabel = "";
          this._addDays = new Set([1, 2, 3, 4, 5]);
          this._render();
        } else if (act === "cancel_add") {
          this._addingFor = null;
          this._render();
        } else if (act === "toggle_day") {
          const d = Number(b.dataset.day);
          if (this._addDays.has(d)) this._addDays.delete(d);
          else this._addDays.add(d);
          this._render();
        } else if (act === "confirm_add") {
          this._callService("create_alarm", {
            entry_id: entryId,
            hour: Number.isFinite(this._addHour) ? this._addHour : 7,
            minute: Number.isFinite(this._addMinute) ? this._addMinute : 30,
            days: Array.from(this._addDays).sort((x, y) => x - y),
            label: String(this._addLabel || "").trim(),
            enabled: true,
          });
          this._addingFor = null;
          this._render();
        }
      });
    });
  }
}

class HassClockCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    const prevLang = this._hass?.locale?.language || this._hass?.language;
    this._hass = hass;
    const newLang = hass?.locale?.language || hass?.language;
    if (prevLang !== newLang) this._render();
  }

  _emit() {
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: this._config },
        bubbles: true,
        composed: true,
      })
    );
  }

  _escape(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = getDict(this._hass);
    const title = this._config.title !== undefined ? this._config.title : "HassClock";
    const ents = (this._config.entities || []).join(", ");
    const compact = Boolean(this._config.compact);
    const showAdd = this._config.show_add_button !== false;
    const showSkip = this._config.show_skip_button !== false;
    const showTest = this._config.show_test_button !== false;
    const showMeta = this._config.show_meta !== false;
    const showDel = Boolean(this._config.show_delete_button);

    this.shadowRoot.innerHTML = `
      <style>
        .ed { display: flex; flex-direction: column; gap: 11px; padding: 8px 0; }
        label { display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; }
        input[type="text"] {
          padding: 8px; border-radius: 8px;
          border: 1px solid var(--divider-color, #444);
          background: var(--card-background-color, transparent);
          color: var(--primary-text-color);
        }
        .row { flex-direction: row; align-items: center; gap: 8px; cursor: pointer; }
      </style>
      <div class="ed">
        <label>
          ${this._escape(t.ed_title)}
          <input id="title" type="text" value="${this._escape(title)}" />
        </label>
        <label>
          ${this._escape(t.ed_entities)}
          <input id="entities" type="text" value="${this._escape(ents)}" placeholder="sensor.hassclock_phone_status" />
        </label>
        <label class="row"><input id="compact" type="checkbox" ${compact ? "checked" : ""} />${this._escape(t.ed_compact)}</label>
        <label class="row"><input id="showAdd" type="checkbox" ${showAdd ? "checked" : ""} />${this._escape(t.ed_show_add)}</label>
        <label class="row"><input id="showSkip" type="checkbox" ${showSkip ? "checked" : ""} />${this._escape(t.ed_show_skip)}</label>
        <label class="row"><input id="showTest" type="checkbox" ${showTest ? "checked" : ""} />${this._escape(t.ed_show_test)}</label>
        <label class="row"><input id="showMeta" type="checkbox" ${showMeta ? "checked" : ""} />${this._escape(t.ed_show_meta)}</label>
        <label class="row"><input id="showDel" type="checkbox" ${showDel ? "checked" : ""} />${this._escape(t.ed_show_delete)}</label>
      </div>
    `;

    this.shadowRoot.getElementById("title").addEventListener("change", (e) => {
      this._config = { ...this._config, title: e.target.value };
      this._emit();
    });
    this.shadowRoot.getElementById("entities").addEventListener("change", (e) => {
      const list = e.target.value.split(",").map((s) => s.trim()).filter(Boolean);
      this._config = { ...this._config, entities: list };
      this._emit();
    });
    const bindBool = (id, key) => {
      this.shadowRoot.getElementById(id).addEventListener("change", (e) => {
        this._config = { ...this._config, [key]: e.target.checked };
        this._emit();
      });
    };
    bindBool("compact", "compact");
    bindBool("showAdd", "show_add_button");
    bindBool("showSkip", "show_skip_button");
    bindBool("showTest", "show_test_button");
    bindBool("showMeta", "show_meta");
    bindBool("showDel", "show_delete_button");
  }
}

if (!customElements.get("hassclock-card")) {
  customElements.define("hassclock-card", HassClockCard);
}
if (!customElements.get("hassclock-card-editor")) {
  customElements.define("hassclock-card-editor", HassClockCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "hassclock-card")) {
  window.customCards.push({
    type: "hassclock-card",
    name: "HassClock",
    description: "Manage HassClock Android & standalone Home Assistant alarms right from your dashboard.",
    preview: true,
  });
}
