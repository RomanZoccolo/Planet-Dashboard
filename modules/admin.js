(function () {
  "use strict";

  // Admin panel for ALL card texts + globe info texts.
  // Opens via Settings. Overlay over screen. Saves per-language overrides (localStorage)
  // on top of the built-in i18n dictionary; empty value = fall back to default.
  const STORAGE_KEY = "planet-combined-i18n-overrides";

  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }

  // keys that are NOT user-visible texts
  const NON_TEXT = new Set(["page.title", "h1", "eyebrow"]);

  // explicitly collect all card text keys for every known card
  const CARD_KEYS = ["population","land","forestCover","co2","methane","n2o","climate","biosphere","oceanPh","iceArea","seaLevel","nightSky","energyBySource","coralBleaching","extinctSpecies","extinctionRate","megafaunaAbundance","wildMammalBiomass","marineFoodWeb","livingLongLived"];

  function isInfoKey(k) {
    return k === "card.sources" || k === "card.info" || k === "card.infoTitle" || k === "card.why" ||
      k.indexOf("globe.info.") === 0 || /^card\..+\.info$/.test(k);
  }

  function collectKeys(i18n) {
    const keys = new Set();
    ["en", "ru"].forEach(lang => {
      Object.keys((i18n.dict && i18n.dict[lang]) || {}).forEach(k => keys.add(k));
    });
    CARD_KEYS.forEach(k => { keys.add("card." + k + ".title"); keys.add("card." + k + ".code"); keys.add("card." + k + ".info"); });
    // globe info ("info" card of the globe)
    Object.keys((i18n.dict && i18n.dict.en) || {}).filter(k => k.indexOf("globe.info.") === 0).forEach(k => keys.add(k));
    return Array.from(keys).filter(k => !NON_TEXT.has(k) && k.charAt(0) !== "_").sort();
  }

  function readOverrides() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || {}; } catch (_) { return {}; }
  }
  function writeOverrides(o) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(o)); } catch (_) {}
  }

  // apply stored overrides onto the live dictionary
  function applyOverrides() {
    const i18n = window.PlanetMini && window.PlanetMini.i18n;
    if (!i18n || !i18n.dict) return;
    const o = readOverrides();
    ["en", "ru"].forEach(lang => {
      const dictLang = i18n.dict[lang] || (i18n.dict[lang] = {});
      // reset previously applied overrides back to defaults first
      if (dictLang.__adminDefaults) {
        Object.keys(dictLang.__adminDefaults).forEach(k => { dictLang[k] = dictLang.__adminDefaults[k]; });
      }
      const defaults = {};
      const stored = (o[lang] || {});
      Object.keys(stored).forEach(k => { defaults[k] = dictLang[k]; });
      dictLang.__adminDefaults = defaults;
      Object.keys(stored).forEach(k => {
        const v = stored[k];
        if (v === "" || v == null) return; // empty => default
        dictLang[k] = v;
      });
      // don't leak helper key
      // (it's namespaced and harmless)
    });
    if (i18n.setLang) i18n.setLang(i18n.getLang());
    if (window.PlanetMini.refreshCards) window.PlanetMini.refreshCards();
  }

  function create() {
    const panel = document.getElementById("adminPanel");
    const openBtn = document.getElementById("adminButton");
    const closeBtn = document.getElementById("adminClose");
    const saveBtn = document.getElementById("adminSave");
    const resetBtn = document.getElementById("adminReset");
    const list = document.getElementById("adminList");
    const filter = document.getElementById("adminFilter");
    const langSelect = document.getElementById("adminLangSelect");
    const langOut = document.getElementById("adminLang");
    if (!panel || !list) return { open() {}, close() {}, applyOverrides };

    let editLang = (window.PlanetMini && window.PlanetMini.i18n) ? window.PlanetMini.i18n.getLang() : "en";
    let keys = [];
    let adminMode = "main"; // main | lists | info

    function defaultValue(lang, key) {
      // current applied value minus our override
      const stored = (readOverrides()[lang] || {})[key];
      if (stored != null && stored !== "") return stored;
      const i18n = window.PlanetMini.i18n;
      const d = (i18n.dict && i18n.dict[lang]) || {};
      if (d.__adminDefaults && key in d.__adminDefaults) return d.__adminDefaults[key];
      // per-card info body default: read rendered body
      const m = key.match(/^card\.(.+)\.info$/);
      if (m && key.indexOf(lang + "") === -1) {
        if (d[key] != null) return d[key];
        // built-in info body in the editing language (cards.getInfoContent honors lang override)
        const cards = window.PlanetMini && window.PlanetMini.cards;
        let builtIn = "";
        if (cards && cards.getInfoContent) { const info = cards.getInfoContent(lang) || {}; builtIn = info[m[1]] || ""; }
        if (builtIn) return builtIn;
        const cardEl = document.querySelector('#cardGrid [data-card="' + m[1].replace(/"/g, "") + '"] [data-info-body]');
        return cardEl ? cardEl.innerHTML : ((i18n.dict.en || {})[key] != null ? i18n.dict.en[key] : "");
      }
      return d[key] != null ? d[key] : ((i18n.dict.en || {})[key] != null ? i18n.dict.en[key] : "");
    }

    function currentValue(lang, key) {
      const stored = readOverrides()[lang] || {};
      if (Object.prototype.hasOwnProperty.call(stored, key)) return stored[key];
      const i18n = window.PlanetMini.i18n;
      const d = (i18n.dict && i18n.dict[lang]) || {};
      return d[key] != null ? d[key] : "";
    }

    function renderMode() {
      const listsEl = document.getElementById("adminLists");
      const listEl = document.getElementById("adminList");
      const toolbar = document.getElementById("adminTextsToolbar");
      const isLists = adminMode === "lists";
      if (listsEl) listsEl.hidden = !isLists;
      if (listEl) listEl.hidden = isLists;
      if (toolbar) toolbar.hidden = isLists;
      Array.from(document.querySelectorAll("#adminTabs .admin-tab")).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === adminMode)));
    }

    function renderList() {
      const i18n = window.PlanetMini.i18n;
      keys = collectKeys(i18n);
      const q = (filter && filter.value || "").trim().toLowerCase();
      const stored = readOverrides()[editLang] || {};
      list.innerHTML = "";
      keys.filter(k => {
        // mode split: main = not info + not list-only; info = info keys; (lists handled in adminLists)
        if (adminMode === "info" && !isInfoKey(k)) return false;
        if (adminMode === "main" && isInfoKey(k)) return false;
        return !q || k.toLowerCase().indexOf(q) !== -1 || (currentValue(editLang, k) + "").toLowerCase().indexOf(q) !== -1;
      }).forEach(k => {
        const row = document.createElement("div");
        row.className = "admin-row";
        const lab = document.createElement("label");
        lab.className = "admin-key";
        lab.textContent = k;
        const ta = document.createElement("textarea");
        ta.className = "admin-text";
        ta.dataset.key = k;
        ta.value = (Object.prototype.hasOwnProperty.call(stored, k) ? stored[k] : defaultValue(editLang, k)) || "";
        ta.rows = 1;
        const def = document.createElement("div");
        def.className = "admin-default";
        def.textContent = (defaultValue(editLang, k) || "").slice(0, 200);
        row.appendChild(lab);
        row.appendChild(ta);
        row.appendChild(def);
        list.appendChild(row);
      });
      if (langOut) langOut.textContent = editLang === "ru" ? "RU" : "EN";
      if (langSelect) langSelect.value = editLang;
      renderMode();
    }

    function collect() {
      const o = readOverrides();
      o[editLang] = o[editLang] || {};
      list.querySelectorAll("textarea.admin-text").forEach(ta => {
        const k = ta.dataset.key;
        const v = ta.value;
        if (v === "" || v === defaultValue(editLang, k)) { delete o[editLang][k]; }
        else { o[editLang][k] = v; }
      });
      return o;
    }

    function open() {
      renderList();
      renderLists();
      renderMode();
      panel.hidden = false;
    }
    function close() { panel.hidden = true; }

    if (openBtn) openBtn.addEventListener("click", () => { open(); });
    if (closeBtn) closeBtn.addEventListener("click", close);
    if (saveBtn) saveBtn.addEventListener("click", () => { writeOverrides(collect()); applyOverrides(); renderList(); });
    if (resetBtn) resetBtn.addEventListener("click", () => { writeOverrides({}); applyOverrides(); renderList(); });
    if (filter) filter.addEventListener("input", renderList);
    if (langSelect) langSelect.addEventListener("change", () => { editLang = langSelect.value; renderList(); renderLists(editLang); });
    Array.from(document.querySelectorAll("#adminTabs .admin-tab")).forEach(btn => {
      btn.addEventListener("click", () => { adminMode = btn.dataset.mode; renderMode(); if (adminMode !== "lists") renderList(); });
    });

    // close on Escape / backdrop
    window.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { e.preventDefault(); close(); } });
    panel.addEventListener("pointerdown", e => { if (e.target === panel) close(); });

    initLists();

    return { open, close, applyOverrides, renderList, renderLists };
  }

  // ---- (6.2) lists of species + milestones ----
  function parseSimpleList(text, kind) {
    const out = [];
    String(text == null ? "" : text).split(/\r?\n/).forEach(raw => {
      const line = raw.trim();
      if (!line || line.charAt(0) === "#") return;
      const parts = line.split(/[|\t;]/).map(p => p.trim());
      const yearStr = (parts[0] || "").replace(/[\s\u00A0]+/g, "");
      if (yearStr === "") return;
      const year = Number(yearStr);
      if (!Number.isFinite(year)) return;
      const name = parts[1] || "";
      if (!name) return;
      const item = { year: Math.trunc(year) };
      if (kind === "ext") {
        item.id = name.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 32) || "species";
        item.name = name; item.scientific = parts[3] || "";
        if (parts[2]) item.nameEn = parts[2];
        item.scope = "?"; item.uncertain = false; item.region = ""; item.note = "";
      } else {
        item.id = name.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 32) || "event";
        item.label = name; if (parts[2]) item.labelEn = parts[2];
      }
      out.push(item);
    });
    return out.sort((a, b) => a.year - b.year || String(a.name || a.label).localeCompare(String(b.name || b.label)));
  }

  function civToText(events, lang) {
    const P = window.PlanetCivilizations;
    const ru = (lang || "en") !== "en";
    return (events || []).slice().sort((a, b) => a.year - b.year).map(e => {
      const raw = P ? P.eventNameRaw(e) : (e.label || e.name || "");
      const primary = ru ? raw : (e.labelEn || raw);
      const secondary = ru ? (e.labelEn || "") : raw;
      const extra = secondary && secondary !== primary ? (" | " + secondary) : "";
      return e.year + " | " + primary + extra;
    }).join("\n");
  }

  function extToText(list, lang) {
    const ru = (lang || "en") !== "en";
    return (list || []).slice().sort((a, b) => a.year - b.year).map(s => {
      const ruName = s.name || s.nameEn || "";
      const enName = s.nameEn || s.name || "";
      const primary = ru ? ruName : enName;
      const secondary = ru ? enName : ruName;
      const en = secondary && secondary !== primary ? (" | " + secondary) : " | ";
      return s.year + " | " + primary + en + (s.scientific ? (" | " + s.scientific) : "");
    }).join("\n");
  }

  let adminListLang = (window.PlanetMini && window.PlanetMini.i18n) ? window.PlanetMini.i18n.getLang() : "en";

  function renderLists(lang) {
    if (lang) adminListLang = lang;
    const civ = window.PlanetGlobeApp && window.PlanetGlobeApp.state.civilizations;
    const ext = window.PlanetGlobeApp && window.PlanetGlobeApp.state.extinctions;
    const civTa = document.getElementById("adminCivText");
    const extTa = document.getElementById("adminExtText");
    if (civTa) civTa.value = civ ? civToText(civ.getData(), adminListLang) : "";
    if (extTa) extTa.value = ext ? extToText(ext.getData(), adminListLang) : extToText(window.EXTINCTION_DATA || [], adminListLang);
  }

  function setListsStatus(msg) { const el = document.getElementById("adminListsStatus"); if (el) el.textContent = msg; }

  function initLists() {
    const P = window.PlanetCivilizations;
    const civApply = document.getElementById("adminCivApply");
    const civReset = document.getElementById("adminCivReset");
    const extApply = document.getElementById("adminExtApply");
    const extReset = document.getElementById("adminExtReset");

    if (civApply) civApply.addEventListener("click", () => {
      const civ = window.PlanetGlobeApp && window.PlanetGlobeApp.state.civilizations;
      const events = P ? P.parseText(document.getElementById("adminCivText").value) : parseSimpleList(document.getElementById("adminCivText").value, "civ");
      if (civ) civ.setData(events);
      if (P) P.writeSavedText(P.toText(events));
      renderLists(); setListsStatus("OK: " + events.length);
    });
    if (civReset) civReset.addEventListener("click", () => {
      const civ = window.PlanetGlobeApp && window.PlanetGlobeApp.state.civilizations;
      if (P) P.clearSaved();
      const events = P ? P.defaultData() : [];
      if (civ) civ.setData(events);
      renderLists(); setListsStatus("OK: " + events.length);
    });

    if (extApply) extApply.addEventListener("click", () => {
      const ext = window.PlanetGlobeApp && window.PlanetGlobeApp.state.extinctions;
      const list = parseSimpleList(document.getElementById("adminExtText").value, "ext");
      if (ext && ext.setData) ext.setData(list);
      if (window.PlanetExtinctions && window.PlanetExtinctions.writeSavedExtinctions) window.PlanetExtinctions.writeSavedExtinctions(list);
      renderLists(); setListsStatus("OK: " + list.length);
    });
    if (extReset) extReset.addEventListener("click", () => {
      const ext = window.PlanetGlobeApp && window.PlanetGlobeApp.state.extinctions;
      if (window.PlanetExtinctions && window.PlanetExtinctions.clearSavedExtinctions) window.PlanetExtinctions.clearSavedExtinctions();
      const list = (window.EXTINCTION_DATA || []).slice();
      if (ext && ext.setData) ext.setData(list);
      renderLists(); setListsStatus("OK: " + list.length);
    });

    renderLists(adminListLang);
  }

  // ---- apply persisted overrides as soon as i18n exists ----
  function boot() {
    if (!window.PlanetMini || !window.PlanetMini.i18n) { setTimeout(boot, 0); return; }
    applyOverrides();
    window.PlanetMini.admin = create();
  }

  // expose helpers
  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.adminOverrides = { apply: applyOverrides, read: readOverrides, key: STORAGE_KEY };

  boot();
})();
