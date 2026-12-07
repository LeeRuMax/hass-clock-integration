/**
 * HassClock Custom Lovelace Card (`custom:hassclock-card`)
 * Auto-registered by the `hassclock` Home Assistant integration.
 *
 * Works seamlessly with both HassClock Phone Companion devices (bidirectional sync)
 * and Standalone Home Assistant alarms. Zero-config: auto-discovers all HassClock
 * status sensors if `entities` is omitted.
 */

const DAY_LABELS_EN = ["M", "T", "W", "T", "F", "S", "S"];
const DAY_LABELS_NL = ["M", "D", "W", "D", "V", "Z", "Z"];

class HassClockCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._addingFor = null;
    this._lastSig = "";
  }

  static getConfigElement() {
    return document.createElement("hassclock-card-editor");
  }

  static getStubConfig() {
    return {
      title: "HassClock",
      entities: [],
      show_add_button: true,
    };
  }

  setConfig(config) {
    this._config = {
      title: config.title ?? "HassClock",
      entities: Array.isArray(config.entities) ? config.entities : [],
      show_add_button: config.show_add_button !== false,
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
    return 4;
  }

  _isNl() {
    return (this._hass?.language || "en").toLowerCase().startsWith("nl");
  }

  _tr(en, nl) {
    return this._isNl() ? nl : en;
  }

  _getStatusEntities() {
    if (!this._hass) return [];
    const configured = this._config.entities || [];
    if (configured.length > 0) {
      return configured
        .map((eid) => this._hass.states[eid])
        .filter(Boolean);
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
    return (
      JSON.stringify(
        ents.map((s) => [
          s.entity_id,
          s.state,
          s.attributes.pending_commands,
          s.attributes.bedtime_active,
          s.attributes.next_alarm,
          s.attributes.alarms,
        ])
      ) +
      "|" +
      String(this._addingFor || "")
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
    if (this._isNl()) {
      return d > 0 ? `Over ${d} d ${h} u ${m} min` : h > 0 ? `Over ${h} u ${m} min` : `Over ${m} min`;
    }
    return d > 0 ? `In ${d}d ${h}h ${m}m` : h > 0 ? `In ${h}h ${m}m` : `In ${m}m`;
  }

  _formatDays(days) {
    if (!Array.isArray(days) || days.length === 0) return this._tr("Once", "Eenmalig");
    if (days.length === 7) return this._tr("Every day", "Elke dag");
    const sorted = [...days].sort((a, b) => a - b);
    if (sorted.join(",") === "1,2,3,4,5") return this._tr("Weekdays", "Werkdagen");
    if (sorted.join(",") === "6,7") return this._tr("Weekend", "Weekend");
    const labels = this._isNl() ? DAY_LABELS_NL : DAY_LABELS_EN;
    return sorted.map((d) => labels[d - 1] || "").join(" ");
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
    const entities = this._getStatusEntities();
    const title = this._escape(this._config.title || "HassClock");

    const deviceBlocks = entities
      .map((stateObj) => {
        const a = stateObj.attributes || {};
        const entryId = a.entry_id || "";
        const isCompanion = a.mode === "companion";
        const status = stateObj.state || "idle";
        const isRinging = status === "ringing";
        const alarms = Array.isArray(a.alarms) ? a.alarms : [];
        const countdown = this._formatCountdown(a.next_alarm);
        const pending = Number(a.pending_commands || 0);

        const ringingBanner = isRinging
          ? `
            <div class="ringing-banner">
              <div class="ringing-text">
                <span class="pulse-dot"></span>
                <strong>${this._tr("Alarm ringing", "Wekker gaat af")}</strong>
              </div>
              <div class="ringing-actions">
                <button class="btn btn-snooze" data-action="snooze" data-entry="${this._escape(entryId)}">${this._tr("Snooze", "Sluimer")}</button>
                <button class="btn btn-dismiss" data-action="dismiss" data-entry="${this._escape(entryId)}">${this._tr("Dismiss", "Uit")}</button>
              </div>
            </div>
          `
          : "";

        const alarmRows =
          alarms.length === 0
            ? `<div class="empty-row">${this._tr("Waiting for first sync from HassClock app...", "Wacht op eerste sync van HassClock-app...")}</div>`
            : alarms
                .map((al) => {
                  const enabled = Boolean(al.enabled);
                  const skipNext = Boolean(al.skip_next);
                  const timeStr = al.time || `${String(al.hour ?? 7).padStart(2, "0")}:${String(al.minute ?? 0).padStart(2, "0")}`;
                  const meta = [
                    this._formatDays(al.days),
                    al.label ? al.label : "",
                    al.speaker ? al.speaker : "",
                    al.wake_up_light ? "☀" : "",
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  return `
                    <div class="alarm-row ${enabled ? "" : "disabled"}">
                      <div class="alarm-left">
                        <div class="time-wrap">
                          <input
                            type="time"
                            class="time-input"
                            value="${this._escape(timeStr)}"
                            data-action="set_time"
                            data-entry="${this._escape(entryId)}"
                            data-alarm="${this._escape(al.id)}"
                          />
                          ${skipNext ? `<span class="chip chip-warn">${this._tr("Skipped", "Overgeslagen")}</span>` : ""}
                        </div>
                        <div class="alarm-meta">${this._escape(meta)}</div>
                      </div>
                      <div class="alarm-right">
                        <button
                          class="icon-btn ${skipNext ? "active" : ""}"
                          title="${this._tr("Skip next occurrence", "Volgende overslaan")}"
                          data-action="skip_next"
                          data-entry="${this._escape(entryId)}"
                          data-alarm="${this._escape(al.id)}"
                          data-skip="${skipNext ? "false" : "true"}"
                        >⏭</button>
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
                  `;
                })
                .join("");

        const addForm =
          this._addingFor === entryId
            ? `
              <div class="add-form">
                <input type="time" class="add-time" value="07:30" />
                <input type="text" class="add-label" placeholder="${this._tr("Label (optional)", "Naam (optioneel)")}" />
                <button class="btn btn-primary" data-action="confirm_add" data-entry="${this._escape(entryId)}">${this._tr("Add", "Toevoegen")}</button>
                <button class="btn" data-action="cancel_add">${this._tr("Cancel", "Annuleer")}</button>
              </div>
            `
            : "";

        const footerActions = isCompanion
          ? this._config.show_add_button
            ? `<button class="btn-link" data-action="open_add" data-entry="${this._escape(entryId)}">+ ${this._tr("Add alarm to phone", "Wekker op telefoon toevoegen")}</button>`
            : ""
          : `<button class="btn-link" data-action="test_alarm" data-entry="${this._escape(entryId)}">▶ ${this._tr("Test alarm (10s)", "Test wekker (10s)")}</button>`;

        return `
          <div class="device-block">
            <div class="device-header">
              <div class="device-title-row">
                <span class="device-name">${this._escape(a.name || stateObj.entity_id)}</span>
                <span class="chip">${isCompanion ? this._tr("Phone", "Telefoon") : "HA"}</span>
                ${a.bedtime_active ? `<span class="chip chip-night">🌙 ${this._tr("Bedtime", "Bedtijd")}</span>` : ""}
                ${pending > 0 ? `<span class="chip chip-sync">↻ ${pending}</span>` : ""}
              </div>
              <div class="device-sub">${this._escape(countdown || status)}</div>
            </div>
            ${ringingBanner}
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
          padding: 16px;
          color: var(--primary-text-color);
        }
        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 1.15rem;
          font-weight: 600;
          margin-bottom: 12px;
        }
        .device-block {
          border: 1px solid var(--divider-color, rgba(255,255,255,0.12));
          border-radius: 12px;
          padding: 12px;
          margin-bottom: 12px;
          background: var(--card-background-color, transparent);
        }
        .device-block:last-child { margin-bottom: 0; }
        .device-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 8px;
        }
        .device-title-row {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }
        .device-name { font-weight: 600; font-size: 0.98rem; }
        .device-sub { font-size: 0.8rem; color: var(--secondary-text-color); }
        .chip {
          font-size: 0.7rem;
          padding: 2px 7px;
          border-radius: 999px;
          background: rgba(3, 169, 244, 0.16);
          color: var(--primary-color, #03a9f4);
          font-weight: 500;
        }
        .chip-warn { background: rgba(255, 167, 38, 0.18); color: #ffa726; }
        .chip-night { background: rgba(126, 87, 194, 0.2); color: #b39ddb; }
        .chip-sync { background: rgba(255, 167, 38, 0.2); color: #ffa726; }
        .ringing-banner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          background: rgba(244, 67, 54, 0.16);
          border: 1px solid rgba(244, 67, 54, 0.45);
          border-radius: 10px;
          padding: 10px 12px;
          margin-bottom: 10px;
        }
        .ringing-text { display: flex; align-items: center; gap: 8px; }
        .pulse-dot {
          width: 10px; height: 10px; border-radius: 50%;
          background: #ef5350;
          box-shadow: 0 0 0 4px rgba(239,83,80,0.28);
        }
        .ringing-actions { display: flex; gap: 6px; }
        .alarm-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 0;
          border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08));
        }
        .alarm-row.disabled { opacity: 0.52; }
        .alarm-left { min-width: 0; flex: 1; }
        .time-wrap { display: flex; align-items: center; gap: 8px; }
        .time-input {
          background: transparent;
          border: 1px solid transparent;
          border-radius: 8px;
          color: var(--primary-text-color);
          font-size: 1.45rem;
          font-weight: 600;
          font-family: inherit;
          padding: 2px 4px;
          cursor: pointer;
        }
        .time-input:hover, .time-input:focus {
          border-color: var(--primary-color, #03a9f4);
          outline: none;
        }
        .alarm-meta {
          font-size: 0.8rem;
          color: var(--secondary-text-color);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          padding-left: 4px;
        }
        .alarm-right { display: flex; align-items: center; gap: 10px; }
        .icon-btn {
          background: transparent;
          border: 1px solid var(--divider-color, rgba(255,255,255,0.16));
          border-radius: 8px;
          color: var(--secondary-text-color);
          padding: 4px 8px;
          cursor: pointer;
          font-size: 0.85rem;
        }
        .icon-btn.active {
          border-color: #ffa726;
          color: #ffa726;
          background: rgba(255, 167, 38, 0.14);
        }
        .switch { position: relative; display: inline-block; width: 42px; height: 24px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider {
          position: absolute; cursor: pointer; inset: 0;
          background-color: rgba(150, 150, 150, 0.35);
          transition: 0.2s; border-radius: 24px;
        }
        .slider:before {
          position: absolute; content: ""; height: 18px; width: 18px;
          left: 3px; bottom: 3px; background-color: #fff;
          transition: 0.2s; border-radius: 50%;
        }
        input:checked + .slider { background-color: var(--primary-color, #03a9f4); }
        input:checked + .slider:before { transform: translateX(18px); }
        .btn {
          border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
          background: transparent;
          color: var(--primary-text-color);
          border-radius: 8px;
          padding: 6px 10px;
          cursor: pointer;
          font-weight: 500;
        }
        .btn-primary, .btn-snooze { background: var(--primary-color, #03a9f4); color: #fff; border-color: transparent; }
        .btn-dismiss { background: #ef5350; color: #fff; border-color: transparent; }
        .device-footer { margin-top: 8px; padding-top: 6px; border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08)); }
        .btn-link {
          background: transparent; border: none; color: var(--primary-color, #03a9f4);
          cursor: pointer; font-size: 0.84rem; font-weight: 500; padding: 2px 0;
        }
        .add-form {
          display: flex; flex-wrap: wrap; gap: 6px; align-items: center;
          margin-top: 8px; padding-top: 8px;
          border-top: 1px solid var(--divider-color, rgba(255,255,255,0.08));
        }
        .add-form input {
          background: var(--secondary-background-color, rgba(255,255,255,0.05));
          border: 1px solid var(--divider-color, rgba(255,255,255,0.2));
          color: var(--primary-text-color);
          border-radius: 8px;
          padding: 6px 8px;
          font-family: inherit;
        }
        .add-label { flex: 1; min-width: 110px; }
        .empty-row { font-size: 0.85rem; color: var(--secondary-text-color); padding: 10px 2px; }
      </style>
      <ha-card>
        <div class="card-header">
          <span>⏰ ${title}</span>
        </div>
        ${
          entities.length === 0
            ? `<div class="empty-row">${this._tr("No HassClock devices found yet. Add HassClock in Settings → Devices & Services.", "Nog geen HassClock-apparaten gevonden. Voeg HassClock toe via Instellingen → Apparaten en diensten.")}</div>`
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

    root.querySelectorAll('input[data-action="set_time"]').forEach((el) => {
      el.addEventListener("change", (ev) => {
        const t = ev.currentTarget;
        const [h, m] = String(t.value || "07:00").split(":").map(Number);
        if (Number.isFinite(h) && Number.isFinite(m)) {
          this._callService("set_alarm", {
            entry_id: t.dataset.entry,
            alarm_id: t.dataset.alarm,
            hour: h,
            minute: m,
          });
        }
      });
    });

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
        } else if (act === "open_add") {
          this._addingFor = entryId;
          this._render();
        } else if (act === "cancel_add") {
          this._addingFor = null;
          this._render();
        } else if (act === "confirm_add") {
          const timeVal = root.querySelector(".add-time")?.value || "07:30";
          const labelVal = root.querySelector(".add-label")?.value || "";
          const [h, m] = timeVal.split(":").map(Number);
          this._callService("create_alarm", {
            entry_id: entryId,
            hour: Number.isFinite(h) ? h : 7,
            minute: Number.isFinite(m) ? m : 30,
            days: [1, 2, 3, 4, 5],
            label: labelVal.trim(),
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
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
  }

  _emit() {
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true })
    );
  }

  _render() {
    if (!this.shadowRoot) return;
    const title = this._config.title ?? "HassClock";
    const ents = (this._config.entities || []).join(", ");
    const showAdd = this._config.show_add_button !== false;
    this.shadowRoot.innerHTML = `
      <style>
        .ed { display: flex; flex-direction: column; gap: 12px; padding: 8px 0; }
        label { display: flex; flex-direction: column; gap: 4px; font-size: 0.85rem; }
        input[type="text"] {
          padding: 8px; border-radius: 8px;
          border: 1px solid var(--divider-color, #444);
          background: var(--card-background-color, transparent);
          color: var(--primary-text-color);
        }
        .row { flex-direction: row; align-items: center; gap: 8px; }
      </style>
      <div class="ed">
        <label>
          Card title
          <input id="title" type="text" value="${title}" />
        </label>
        <label>
          Status entities (comma-separated, leave blank for auto-discover)
          <input id="entities" type="text" value="${ents}" placeholder="sensor.hassclock_phone_status" />
        </label>
        <label class="row">
          <input id="showAdd" type="checkbox" ${showAdd ? "checked" : ""} />
          Show "+ Add alarm" button on phone devices
        </label>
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
    this.shadowRoot.getElementById("showAdd").addEventListener("change", (e) => {
      this._config = { ...this._config, show_add_button: e.target.checked };
      this._emit();
    });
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
