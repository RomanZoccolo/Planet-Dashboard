(function () {
  "use strict";

  // No pictures: a transient label with the species name, animated strike-through,
  // held on screen for `holdSeconds`, then removed.
  const MAX_ITEMS = 50;
  // Exclude anything that disappeared before 12,000 BCE.
  // App numbering: 1 BCE = 0, 2 BCE = -1, 12,000 BCE = -11999.
  const MIN_EXTINCTION_YEAR = -11999;
  const DEFAULT_HOLD_SECONDS = 6;
  const MIN_HOLD_SECONDS = 1;
  const MAX_HOLD_SECONDS = 10;
  const APPEAR_MS = 600;       // slower appearance
  const UNSTRUCK_MS = 1000;    // 1 second visible unstruck
  const STRIKE_MS = 1000;      // slow strike-through

  function clampHoldSeconds(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return DEFAULT_HOLD_SECONDS;
    return Math.max(MIN_HOLD_SECONDS, Math.min(MAX_HOLD_SECONDS, number));
  }

  function create(options) {
    const container = options.container;
    let data = (Array.isArray(options.data) ? options.data : (window.EXTINCTION_DATA || [])).slice().sort((a,b)=>a.year-b.year);
    const STORAGE_KEY_EXT = "planet-mini-globe-extinctions";
    let enabled = options.enabled !== false;
    let holdSeconds = clampHoldSeconds(
      options.holdSeconds !== undefined ? options.holdSeconds : DEFAULT_HOLD_SECONDS
    );
    let currentYear = null;
    let previousYear = null;
    let crossEnabled = options.crossEnabled !== false;
    const timers = new Map();

    function valid(species) {
      return species &&
        Number.isFinite(species.year) &&
        species.year >= MIN_EXTINCTION_YEAR &&
        typeof species.name === "string" &&
        species.name.length > 0;
    }

    function lang() {
      var i18n = window.PlanetMini && window.PlanetMini.i18n;
      return i18n ? i18n.getLang() : "en";
    }

    // localized species name: `name` (ru) + `nameEn`; shown per current language
    function speciesName(species) {
      const ru = lang() !== "en";
      return ru ? (species.name || species.nameEn) : (species.nameEn || species.name);
    }

    function createItem(species) {
      // Minimal: no pictures, no circles, no frames — just a name.
      const item = document.createElement("div");
      item.className = "extinction-item is-new";
      item.dataset.id = species.id || species.name;

      const name = document.createElement("span");
      name.className = "extinction-name";
      name.textContent = speciesName(species);
      if (species.scientific) name.title = species.scientific;

      item.appendChild(name);
      return item;
    }

    const activeItems = new Map(); // id -> { species, element }

    function clearAll() {
      if (container) {
        container.querySelectorAll(".extinction-item").forEach(el => el.remove());
      }
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
      activeItems.clear();
    }

    // Re-render visible items in the current language.
    function refreshLang() {
      activeItems.forEach(({ species, element }) => {
        const nameEl = element.querySelector(".extinction-name");
        if (nameEl) nameEl.textContent = speciesName(species);
      });
    }

    function syncCross() {
      if (!container) return;
      container.classList.toggle("no-cross", !crossEnabled);
    }

    function show(species) {
      if (!container || !enabled) return;

      // One transient label per species at a time.
      const id = species.id || species.name;
      if (timers.has(id)) {
        clearTimeout(timers.get(id));
        timers.delete(id);
      }
      const prevEl = container.querySelector('.extinction-item[data-id="' + String(id).replace(/"/g, '\\"') + '"]');
      if (prevEl) prevEl.remove();

      const element = createItem(species);
      activeItems.set(String(species.id || species.name), { species, element });
      element.style.setProperty("--hold-seconds", String(holdSeconds));
      element.style.setProperty("--appear-duration", (APPEAR_MS / 1000) + "s");
      element.style.setProperty("--unstruck-duration", (UNSTRUCK_MS / 1000) + "s");
      element.style.setProperty("--strike-duration", (STRIKE_MS / 1000) + "s");
      container.appendChild(element);

      // Slower appearance, 1s unstruck, slow strike-through, hold `holdSeconds`,
      // then disappear smoothly with the reverse of `extinction-in`.
      const timer = setTimeout(() => {
        element.classList.add("is-leaving");
        const removeTimer = setTimeout(() => {
          element.remove();
          activeItems.delete(String(species.id || species.name));
          if (timers.get(id) === removeTimer) timers.delete(id);
          if (container && !container.querySelector(".extinction-item") && !container.querySelector(".meteor-label-item")) container.hidden = true;
        }, APPEAR_MS);
        timers.set(id, removeTimer);
      }, APPEAR_MS + UNSTRUCK_MS + STRIKE_MS + holdSeconds * 1000);
      timers.set(id, timer);
    }

    function render(year) {
      currentYear = year;
      if (!container) return;

      if (!enabled) {
        clearAll();
        container.hidden = !container.querySelector(".meteor-label-item");
        previousYear = null;
        return;
      }

      const prev = previousYear;
      const delta = prev !== null ? Math.abs(year - prev) : 999;

      // Scrubbing/jumping: clear transient labels to avoid flooding.
      if (prev !== null && (year < prev || delta > 30)) clearAll();

      const movedForward = prev !== null && year > prev;

      const newlyExtinct = movedForward && delta <= 30
        ? data
            .filter(species =>
              valid(species) &&
              species.year > prev &&
              species.year <= year
            )
            .slice()
            .sort((a, b) => a.year - b.year || String(a.name).localeCompare(String(b.name), "ru"))
            .slice(0, MAX_ITEMS)
        : [];

      previousYear = year;
      newlyExtinct.forEach(show);

      container.hidden = !container.querySelector(".extinction-item") && !container.querySelector(".meteor-label-item");
    }

    function setEnabled(value) {
      enabled = !!value;
      if (!container) return;
      if (!enabled) {
        clearAll();
        container.hidden = !container.querySelector(".meteor-label-item");
        previousYear = null;
      } else if (currentYear !== null) {
        previousYear = null;
        render(currentYear);
      }
    }

    function setHoldSeconds(value) {
      holdSeconds = clampHoldSeconds(value);
    }

    function setCross(value) {
      crossEnabled = !!value;
      syncCross();
    }

    // replace list (e.g. user-edited in admin)
    function setData(newData) {
      data = (Array.isArray(newData) ? newData : []).filter(valid).slice().sort((a,b)=>a.year-b.year);
      clearAll();
      previousYear = null;
      if (currentYear !== null) render(currentYear);
    }
    function getData() { return data.slice(); }

    syncCross();

    if (window.PlanetMini && window.PlanetMini.i18n) {
      window.PlanetMini.i18n.onChange(refreshLang);
    }

    return {
      draw: render,
      setEnabled,
      setHoldSeconds,
      setCross,
      refreshLang,
      setData,
      getData,
      isEnabled: () => enabled,
      getHoldSeconds: () => holdSeconds,
      isCrossEnabled: () => crossEnabled
    };
  }

  window.PlanetExtinctions = {
    create,
    STORAGE_KEY_EXT: "planet-mini-globe-extinctions",
    readSavedExtinctions() { try { const v=localStorage.getItem("planet-mini-globe-extinctions"); return v===null?null:JSON.parse(v); } catch(_){ return null; } },
    writeSavedExtinctions(arr) { try { localStorage.setItem("planet-mini-globe-extinctions", JSON.stringify(arr)); } catch(_){} },
    clearSavedExtinctions() { try { localStorage.removeItem("planet-mini-globe-extinctions"); } catch(_){} },
    MAX_ITEMS,
    MIN_EXTINCTION_YEAR,
    DEFAULT_HOLD_SECONDS,
    MIN_HOLD_SECONDS,
    MAX_HOLD_SECONDS
  };
})();
