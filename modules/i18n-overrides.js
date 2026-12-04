(function () {
  "use strict";

  // Read-only i18n text overrides loaded from a CONFIG FILE.
  //
  // This project contains NO admin panel. The admin lives in a separate local
  // project (see README "Admin panel"). The admin writes this file; this app
  // only READS it. Nothing in this project writes to disk or to localStorage
  // for these overrides.
  //
  // File:   config/i18n-overrides.json
  // Shape:  { "en": { "key": "value", ... }, "ru": { "key": "value", ... } }
  // Rules:  only known/any keys; empty string or null => built-in default;
  //         non-string values are ignored; missing file => built-ins.
  //
  // Best-effort: on file:// (no server) fetch fails and built-ins are used;
  // the app still works. Serve over http(s) to read config/i18n-overrides.json.
  const CONFIG_FILE = "config/i18n-overrides.json";
  const LANGS = ["en", "ru"];

  function i18n() { return window.PlanetMini && window.PlanetMini.i18n; }

  function applyOverrides(overrides) {
    const i = i18n();
    if (!i || !i.dict || !overrides || typeof overrides !== "object") return false;
    let applied = false;
    LANGS.forEach(function (lang) {
      const src = overrides[lang];
      if (!src || typeof src !== "object") return;
      const dictLang = i.dict[lang] || (i.dict[lang] = {});
      Object.keys(src).forEach(function (k) {
        const v = src[k];
        if (v === "" || v == null) return;   // empty => built-in default
        if (typeof v !== "string") return;   // text overrides only
        dictLang[k] = v;
        applied = true;
      });
    });
    return applied;
  }

  async function load() {
    try {
      if (typeof fetch !== "function") return;
      const res = await fetch(CONFIG_FILE, { cache: "no-store" });
      if (!res.ok) return;                    // missing file => built-ins
      const data = await res.json();
      if (applyOverrides(data)) {
        const i = i18n();
        if (i && i.setLang) i.setLang(i.getLang()); // re-render [data-i18n]
        if (window.PlanetMini && window.PlanetMini.refreshCards) window.PlanetMini.refreshCards();
      }
    } catch (_) { /* config unavailable => built-ins */ }
  }

  load();
})();
