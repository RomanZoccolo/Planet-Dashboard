(function () {
  "use strict";

  // Transient labels for key civilization events.
  // Same display principle as extinct species, but on the right and without strikethrough.
  // Labels contain the event name only — no dates; `year` is used solely as the trigger.
  // Time is already shown by the timeline and the current-year readout.
  // Bilingual: `label` (ru) + `labelEn`; shown per current language.
  const MAX_ITEMS = 50;
  const MIN_YEAR = -11999;
  const DEFAULT_HOLD_SECONDS = 6;
  const MIN_HOLD_SECONDS = 1;
  const MAX_HOLD_SECONDS = 10;
  const APPEAR_MS = 600;

  // localStorage key for user-edited event list (kept separate from app settings).
  const STORAGE_KEY = "planet-mini-globe-civilizations";

  function clampHoldSeconds(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return DEFAULT_HOLD_SECONDS;
    return Math.max(MIN_HOLD_SECONDS, Math.min(MAX_HOLD_SECONDS, number));
  }

  function lang() {
    var i18n = window.PlanetMini && window.PlanetMini.i18n;
    return i18n ? i18n.getLang() : "en";
  }

  // raw name as stored (for editing / round-tripping)
  function eventNameRaw(event) {
    return String((event && (event.label || event.name)) || "");
  }

  // localized display name
  function eventName(event) {
    if (!event) return "";
    const ru = lang() !== "en";
    const primary = ru ? (event.label || event.name) : (event.labelEn || event.label || event.name);
    const fallback = ru ? (event.labelEn || event.nameEn) : (event.label || event.name);
    return String(primary || fallback || "");
  }

  function validEvent(event) {
    return !!event &&
      Number.isFinite(event.year) &&
      event.year >= MIN_YEAR &&
      (eventNameRaw(event).length > 0 || String((event && event.labelEn) || "").length > 0);
  }

  function compareEvents(a, b) {
    return a.year - b.year || eventNameRaw(a).localeCompare(eventNameRaw(b), "ru");
  }

  function sortEvents(events) {
    return events.slice().sort(compareEvents);
  }

  // ---- plain-text event list: one event per line, "year | name" ------------
  // year: integer, negative = BCE (astronomical numbering: 1 BCE = 0, 12000 BCE = -11999).
  // Blank lines and lines starting with '#' are ignored. Separator: | or Tab.
  // `name` must not contain dates shown to the user; `year` drives display timing only.
  function parseText(text) {
    const events = [];
    String(text == null ? "" : text).split(/\r?\n/).forEach(rawLine => {
      const line = rawLine.trim();
      if (!line || line.charAt(0) === "#") return;

      let yearPart = null;
      let namePart = null;

      const sepMatch = line.match(/[|\t;]/);
      if (sepMatch) {
        const idx = sepMatch.index;
        yearPart = line.slice(0, idx).trim();
        namePart = line.slice(idx + 1).trim();
      } else {
        // fallback: leading integer year followed by whitespace + name
        const m = line.match(/^(-?\d+)\s+(.*)$/);
        if (m) { yearPart = m[1]; namePart = m[2].trim(); }
      }

      if (yearPart == null || namePart == null) return;

      // tolerate thousands spaces in the year number, e.g. "12 000" / "-11 999"
      const yearStr = yearPart.replace(/[\s\u00A0]+/g, "");
      if (yearStr === "") return; // Number("") === 0, but empty year is invalid
      const year = Number(yearStr);
      if (!Number.isFinite(year)) return;
      if (!namePart) return;

      const slug = namePart.toLowerCase().replace(/[^a-zа-яё0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 32);
      events.push({
        id: "custom-" + (slug || "event") + "-" + events.length,
        year: Math.trunc(year),
        label: namePart
      });
    });
    return sortEvents(events.filter(validEvent));
  }

  function toText(events) {
    return sortEvents((events || []).filter(validEvent))
      .map(event => event.year + " | " + eventName(event))
      .join("\n");
  }

  // ---- built-in defaults + persistence -----------------------------------
  function defaultData() {
    const base = Array.isArray(window.CIVILIZATION_DATA) ? window.CIVILIZATION_DATA : [];
    return sortEvents(base.filter(validEvent).map(event => ({
      id: event.id,
      year: event.year,
      label: event.label || event.name || event.labelEn || "",
      labelEn: event.labelEn || null,
      note: event.note,
      noteEn: event.noteEn || null
    })));
  }

  function readSavedText() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? null : saved;
    } catch (_) { return null; } // localStorage may be unavailable on file://
  }

  function writeSavedText(text) {
    try { localStorage.setItem(STORAGE_KEY, String(text == null ? "" : text)); } catch (_) { /* noop */ }
  }

  function clearSaved() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) { /* noop */ }
  }

  function loadInitial() {
    const saved = readSavedText();
    if (saved !== null) return parseText(saved);
    return defaultData();
  }

  function create(options) {
    const container = options.container;
    let data = sortEvents(
      (Array.isArray(options.data) ? options.data : (window.CIVILIZATION_DATA || []))
        .filter(validEvent)
    );
    let enabled = options.enabled !== false;
    let holdSeconds = clampHoldSeconds(
      options.holdSeconds !== undefined ? options.holdSeconds : DEFAULT_HOLD_SECONDS
    );
    let currentYear = null;
    let previousYear = null;
    const timers = new Map();
    const activeItems = new Map(); // id -> { event, element }

    function valid(event) {
      return validEvent(event);
    }

    function createItem(event) {
      const item = document.createElement("div");
      item.className = "civilization-item is-new";
      item.dataset.id = event.id || event.label || event.name;

      const name = document.createElement("span");
      name.className = "civilization-name";
      name.textContent = eventName(event);
      const note = lang() === "en" ? (event.noteEn || event.note) : (event.note || event.noteEn);
      if (note) name.title = note;

      item.appendChild(name);
      return item;
    }

    function clearAll() {
      if (container) {
        container.querySelectorAll(".civilization-item").forEach(el => el.remove());
      }
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      activeItems.clear();
    }

    function show(event) {
      if (!container || !enabled) return;

      const id = event.id || event.label || event.name;
      if (timers.has(id)) {
        clearTimeout(timers.get(id));
        timers.delete(id);
      }
      const prevEl = container.querySelector('.civilization-item[data-id="' + String(id).replace(/"/g, '\\"') + '"]');
      if (prevEl) prevEl.remove();

      const element = createItem(event);
      element.style.setProperty("--hold-seconds", String(holdSeconds));
      element.style.setProperty("--appear-duration", (APPEAR_MS / 1000) + "s");
      container.appendChild(element);
      activeItems.set(String(id), { event, element });

      const timer = setTimeout(() => {
        element.classList.add("is-leaving");
        const removeTimer = setTimeout(() => {
          element.remove();
          activeItems.delete(String(id));
          if (timers.get(id) === removeTimer) timers.delete(id);
          if (container && !container.querySelector(".civilization-item")) container.hidden = true;
        }, APPEAR_MS);
        timers.set(id, removeTimer);
      }, APPEAR_MS + holdSeconds * 1000);
      timers.set(id, timer);
    }

    function render(year) {
      currentYear = year;
      if (!container) return;

      if (!enabled) {
        clearAll();
        container.hidden = true;
        previousYear = null;
        return;
      }

      const prev = previousYear;
      const delta = prev !== null ? Math.abs(year - prev) : 999;

      // Scrubbing/jumping: clear transient labels to avoid flooding.
      if (prev !== null && (year < prev || delta > 30)) clearAll();

      const movedForward = prev !== null && year > prev;

      const newlyVisible = movedForward && delta <= 30
        ? data
            .filter(event =>
              valid(event) &&
              event.year > prev &&
              event.year <= year
            )
            .slice()
            .sort(compareEvents)
            .slice(0, MAX_ITEMS)
        : [];

      previousYear = year;
      newlyVisible.forEach(show);

      container.hidden = !container.querySelector(".civilization-item");
    }

    function setEnabled(value) {
      enabled = !!value;
      if (!container) return;
      if (!enabled) {
        clearAll();
        container.hidden = true;
        previousYear = null;
      } else if (currentYear !== null) {
        previousYear = null;
        render(currentYear);
      }
    }

    function setHoldSeconds(value) {
      holdSeconds = clampHoldSeconds(value);
    }

    // Re-render visible items in the current language.
    function refreshLang() {
      activeItems.forEach(({ event, element }) => {
        const nameEl = element.querySelector(".civilization-name");
        if (nameEl) nameEl.textContent = eventName(event);
        const note = lang() === "en" ? (event.noteEn || event.note) : (event.note || event.noteEn);
        if (note) nameEl.title = note;
      });
    }

    // Replace the event list (e.g. user-edited). Resets transient labels.
    function setData(newData) {
      data = sortEvents((Array.isArray(newData) ? newData : []).filter(validEvent));
      clearAll();
      previousYear = null;
      if (currentYear !== null) render(currentYear);
    }

    function getData() {
      return data.slice();
    }

    if (window.PlanetMini && window.PlanetMini.i18n) {
      window.PlanetMini.i18n.onChange(refreshLang);
    }

    return {
      draw: render,
      setEnabled,
      setHoldSeconds,
      setData,
      getData,
      refreshLang,
      isEnabled: () => enabled,
      getHoldSeconds: () => holdSeconds
    };
  }

  window.PlanetCivilizations = {
    create,
    // editable event list helpers
    eventName,
    eventNameRaw,
    parseText,
    toText,
    sortEvents,
    defaultData,
    loadInitial,
    readSavedText,
    writeSavedText,
    clearSaved,
    STORAGE_KEY,
    MAX_ITEMS,
    MIN_YEAR,
    DEFAULT_HOLD_SECONDS,
    MIN_HOLD_SECONDS,
    MAX_HOLD_SECONDS
  };
})();
