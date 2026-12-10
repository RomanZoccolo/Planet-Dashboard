(function () {
  "use strict";

  // Combined settings: cards settings + globe ("layers") settings + mix + language.
  const STORAGE_KEY = "planet-combined-settings";
  // carry-over key from the globe-only project (read once, never written)
  const GLOBE_LEGACY_KEY = "planet-mini-globe-settings";
  // carry-over key from the cards-only project (read once, never written)
  const CARDS_LEGACY_KEY = "planet-cards-settings";
  const CONFIG_FILE = "config/planet-settings.json";

  const DEFAULTS = {
    // cards
    showCodes: false,
    autoZoom: true,
    showConnections: true,
    showChartYears: false,
    showChartYValues: false,
    showChartGrid: false,
    hoverChartDetails: true,
    hoverDimOthers: false,
    hoverShowConnections: true,
    hoverDimOpacity: 7,
    hoverHighlight: 68,
    showCardAlarm: false,
    showCardWarning: true,
    connColor: "gold",
    lang: "en",
    screen: "ecology",
    cardStyle: "muted",
    periodPosition: "bottom",
    // mix (combined)
    mixGlobe: true,      // show globe in Ecology/Economy
    globeZoom: 140,      // % (globe mode)
    mixGlobeZoom: 165,   // % (mix mode)
    // globe
    theme: "blue-marble",
    atmosphere: 67,
    density: 100,
    hue: 40,
    forest: 100,
    forestHue: 97,
    extinctions: true,       // globe mode
    civilizations: true,     // globe mode
    extinctionsMix: false,   // mix mode
    civilizationsMix: false, // mix mode
    citySize: 45,            // %
    landHue: -9,             // degrees
    autoRotateSpeed: 0.3,    // 0..2; 1 = very slow, 2 = slow; 0 = off
    captionOffsetGlobe: 24,  // px; caption height in globe mode
    captionOffsetMix: -46,   // px; caption height in mix mode
    listCeiling: 0,          // px; raise the list "ceiling" in globe mode (0 = default ~equator)
    listPushUp: false,       // newly added list items push earlier ones up
    extinctionCross: false,
    extinctionHoldSeconds: 4,
    meteorSpeed: 35,
    meteorTrail: 35,
    meteorWave: 35,
    meteorMinScale: 1
  };

  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }

  function themeIds() {
    const themes = window.PlanetThemes;
    if (themes && Array.isArray(themes.THEMES)) return themes.THEMES.map(theme => theme.id);
    return [DEFAULTS.theme];
  }
  function normalizeTheme(value) {
    if (value === "renaissance") return "realistic"; // migration from previous theme name
    return themeIds().indexOf(value) !== -1 ? value : DEFAULTS.theme;
  }

  function clamp(value, fallback, min, max) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, Math.round(number)));
  }

  function readJSON(key) {
    try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (_) { return null; }
  }

  function create(options) {
    options = options || {};
    const $ = id => document.getElementById(id);

    const panel = $("settingsPanel");
    const settingsButton = $("settingsButton");

    let state = { ...DEFAULTS };

    // restore combined storage; fall back to carry-over keys from source projects
    const stored = readJSON(STORAGE_KEY);
    const legacyGlobe = readJSON(GLOBE_LEGACY_KEY);
    const legacyCards = readJSON(CARDS_LEGACY_KEY);
    [legacyCards, legacyGlobe, stored].forEach(src => {
      if (!src || typeof src !== "object") return;
      // cards fields
      if (typeof src.showCodes === "boolean") state.showCodes = src.showCodes;
      if (typeof src.autoZoom === "boolean") state.autoZoom = src.autoZoom;
      if (typeof src.showConnections === "boolean") state.showConnections = src.showConnections;
      if (typeof src.showChartYears === "boolean") state.showChartYears = src.showChartYears;
      if (typeof src.showChartYValues === "boolean") state.showChartYValues = src.showChartYValues;
      if (typeof src.showChartGrid === "boolean") state.showChartGrid = src.showChartGrid;
      if (typeof src.hoverChartDetails === "boolean") state.hoverChartDetails = src.hoverChartDetails;
      if (typeof src.hoverDimOthers === "boolean") state.hoverDimOthers = src.hoverDimOthers;
      if (typeof src.hoverShowConnections === "boolean") state.hoverShowConnections = src.hoverShowConnections;
      if (typeof src.hoverDimOpacity === "number") state.hoverDimOpacity = src.hoverDimOpacity;
      if (typeof src.hoverHighlight === "number") state.hoverHighlight = src.hoverHighlight;
      if (typeof src.showCardAlarm === "boolean") state.showCardAlarm = src.showCardAlarm;
      if (typeof src.showCardWarning === "boolean") state.showCardWarning = src.showCardWarning;
      if (typeof src.connColor === "string") state.connColor = src.connColor;
      if (typeof src.lang === "string") state.lang = src.lang;
      if (typeof src.screen === "string") state.screen = src.screen;
      if (typeof src.cardStyle === "string") state.cardStyle = src.cardStyle;
      if (typeof src.periodPosition === "string") state.periodPosition = src.periodPosition;
      // mix
      if (typeof src.mixGlobe === "boolean") state.mixGlobe = src.mixGlobe;
      if (typeof src.globeZoom === "number") state.globeZoom = src.globeZoom;
      if (typeof src.mixGlobeZoom === "number") state.mixGlobeZoom = src.mixGlobeZoom;
      // globe fields
      if (typeof src.theme === "string") state.theme = src.theme;
      ["atmosphere", "density", "hue", "forest", "forestHue", "extinctionHoldSeconds", "meteorSpeed", "meteorTrail", "meteorWave", "meteorMinScale", "citySize", "landHue", "autoRotateSpeed", "captionOffsetGlobe", "captionOffsetMix", "listCeiling"].forEach(k => {
        if (typeof src[k] === "number") state[k] = src[k];
      });
      ["extinctions", "civilizations", "extinctionCross", "extinctionsMix", "civilizationsMix", "listPushUp"].forEach(k => {
        if (typeof src[k] === "boolean") state[k] = src[k];
      });
    });

    // populate theme options (single source of truth: modules/themes.js), per language
    const themeSelect = $("themeSelect");
    function populateThemes() {
      if (!themeSelect || !window.PlanetThemes || !Array.isArray(window.PlanetThemes.THEMES)) return;
      const prev = themeSelect.value || state.theme;
      themeSelect.innerHTML = "";
      const ru = lang() !== "en";
      window.PlanetThemes.THEMES.forEach(theme => {
        const option = document.createElement("option");
        option.value = theme.id;
        option.textContent = ru ? (theme.name || theme.nameEn) : (theme.nameEn || theme.name);
        const hint = ru ? (theme.hint || theme.hintEn) : (theme.hintEn || theme.hint);
        if (hint) option.title = hint;
        themeSelect.appendChild(option);
      });
      themeSelect.value = normalizeTheme(prev);
    }
    populateThemes();

    function persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) { /* localStorage may be unavailable */ }
    }

    function apply(save) {
      // clamp
      state.atmosphere = clamp(state.atmosphere, DEFAULTS.atmosphere, 0, 100);
      state.density = clamp(state.density, DEFAULTS.density, 0, 100);
      state.hue = clamp(state.hue, DEFAULTS.hue, 0, 360);
      state.forest = clamp(state.forest, DEFAULTS.forest, 0, 100);
      state.forestHue = clamp(state.forestHue, DEFAULTS.forestHue, 85, 160);
      state.autoZoom = state.autoZoom !== false;
      state.extinctions = state.extinctions !== false;
      state.extinctionsMix = state.extinctionsMix !== false;
      state.extinctionCross = state.extinctionCross !== false;
      state.extinctionHoldSeconds = clamp(state.extinctionHoldSeconds, DEFAULTS.extinctionHoldSeconds, 1, 10);
      state.civilizations = state.civilizations !== false;
      state.civilizationsMix = state.civilizationsMix !== false;
      state.meteorSpeed = clamp(state.meteorSpeed, DEFAULTS.meteorSpeed, 10, 120);
      state.meteorTrail = clamp(state.meteorTrail, DEFAULTS.meteorTrail, 0, 100);
      state.meteorWave = clamp(state.meteorWave, DEFAULTS.meteorWave, 10, 120);
      state.meteorMinScale = clamp(state.meteorMinScale, DEFAULTS.meteorMinScale, 1, 4);
      state.theme = normalizeTheme(state.theme);
      state.connColor = state.connColor === "gold" ? "gold" : "white";
      state.cardStyle = (state.cardStyle === "soft" || state.cardStyle === "muted") ? state.cardStyle : "classic";
      state.periodPosition = state.periodPosition === "top" ? "top" : "bottom";
      state.globeZoom = clamp(state.globeZoom, DEFAULTS.globeZoom, 100, 250);
      state.mixGlobeZoom = clamp(state.mixGlobeZoom, DEFAULTS.mixGlobeZoom, 100, 250);
      state.citySize = clamp(state.citySize, DEFAULTS.citySize, 40, 160);
      state.landHue = clamp(state.landHue, DEFAULTS.landHue, -180, 180);
      { const ar=Number(state.autoRotateSpeed); state.autoRotateSpeed = Number.isFinite(ar) ? Math.max(0, Math.min(2, ar)) : DEFAULTS.autoRotateSpeed; }
      { const cg=Number(state.captionOffsetGlobe); state.captionOffsetGlobe = Number.isFinite(cg) ? Math.max(-240, Math.min(240, cg)) : 0; }
      { const cm=Number(state.captionOffsetMix); state.captionOffsetMix = Number.isFinite(cm) ? Math.max(-240, Math.min(240, cm)) : 0; }
    { const lc=Number(state.listCeiling); state.listCeiling = Number.isFinite(lc) ? Math.max(0, Math.min(400, lc)) : 0; }
    state.listPushUp = state.listPushUp !== false;
      state.showCodes = !!state.showCodes;
      state.showConnections = !!state.showConnections;
      state.hoverDimOthers = !!state.hoverDimOthers;
      state.hoverShowConnections = !!state.hoverShowConnections;
      state.hoverDimOpacity = clamp(state.hoverDimOpacity, DEFAULTS.hoverDimOpacity, 0, 100);
      state.hoverHighlight = clamp(state.hoverHighlight, DEFAULTS.hoverHighlight, 0, 100);
      state.mixGlobe = !!state.mixGlobe;

      // ---- sync UI ----
      setVal("atmosphereRange", state.atmosphere); setText("atmosphereValue", state.atmosphere + "%");
      setVal("densityRange", state.density); setText("densityValue", state.density + "%");
      setVal("hueRange", state.hue); setText("hueValue", state.hue + "°");
      setVal("autoRotateRange", state.autoRotateSpeed); setText("autoRotateValue", String(state.autoRotateSpeed));
      setVal("captionOffsetGlobeRange", state.captionOffsetGlobe); setText("captionOffsetGlobeValue", String(state.captionOffsetGlobe));
      setVal("captionOffsetMixRange", state.captionOffsetMix); setText("captionOffsetMixValue", String(state.captionOffsetMix));
      setVal("forestRange", state.forest); setText("forestValue", state.forest + "%");
      setVal("forestHueRange", state.forestHue); setText("forestHueValue", state.forestHue + "°");
      setVal("globeZoomRange", state.globeZoom); setText("globeZoomValue", String(state.globeZoom));
      setVal("mixGlobeZoomRange", state.mixGlobeZoom); setText("mixGlobeZoomValue", String(state.mixGlobeZoom));
      setVal("citySizeRange", state.citySize); setText("citySizeValue", state.citySize + "%");
      setVal("landHueRange", state.landHue); setText("landHueValue", state.landHue + "°");
      const landHueSwatch = $("landHueSwatch");
      if (landHueSwatch) landHueSwatch.style.backgroundColor = "hsl(" + state.landHue + ", 28%, 22%)";
      setVal("extinctionHoldRange", state.extinctionHoldSeconds); setText("extinctionHoldValue", String(state.extinctionHoldSeconds));
      setVal("meteorSpeedRange", state.meteorSpeed); setText("meteorSpeedValue", state.meteorSpeed + "%");
      setVal("meteorTrailRange", state.meteorTrail); setText("meteorTrailValue", state.meteorTrail + "%");
      setVal("meteorWaveRange", state.meteorWave); setText("meteorWaveValue", state.meteorWave + "%");
      setVal("meteorScaleSelect", String(state.meteorMinScale));
      if (themeSelect) themeSelect.value = state.theme;

      setChecked("autoZoomToggle", state.autoZoom);
      setChecked("toggleConnections", state.showConnections);
      setChecked("toggleChartYears", state.showChartYears);
      setChecked("toggleChartYValues", state.showChartYValues);
      setChecked("toggleChartGrid", state.showChartGrid);
      setChecked("toggleHoverChartDetails", state.hoverChartDetails);
      setChecked("toggleHoverDimOthers", state.hoverDimOthers);
      setChecked("toggleHoverConnections", state.hoverShowConnections);
      setVal("hoverDimOpacityRange", state.hoverDimOpacity); setText("hoverDimOpacityValue", String(state.hoverDimOpacity));
      setVal("hoverHighlightRange", state.hoverHighlight); setText("hoverHighlightValue", String(state.hoverHighlight));
      setChecked("toggleCardAlarm", state.showCardAlarm);
      setChecked("toggleCardWarning", state.showCardWarning);
      setChecked("toggleCardCodes", state.showCodes);
      setToggleButton("toggleMixGlobe", state.mixGlobe);
      setChecked("extinctionsToggle", state.extinctions);
      setChecked("extinctionsMixToggle", state.extinctionsMix);
      setChecked("civilizationsToggle", state.civilizations);
      setChecked("civilizationsMixToggle", state.civilizationsMix);
      setChecked("extinctionCrossToggle", state.extinctionCross);
      setChecked("listPushUpToggle", state.listPushUp);
      setVal("listCeilingRange", state.listCeiling); setText("listCeilingValue", String(state.listCeiling));
      setVal("connColorSelect", state.connColor);
      setVal("langSelect", state.lang);
      setVal("cardStyleSelect", state.cardStyle);
      document.body.dataset.cardStyle = state.cardStyle;
      setVal("periodPositionSelect", state.periodPosition);

      const hueSwatch = $("hueSwatch");
      if (hueSwatch) hueSwatch.style.backgroundColor = "hsl(" + state.hue + ", 42%, 48%)";
      const forestHueSwatch = $("forestHueSwatch");
      if (forestHueSwatch) forestHueSwatch.style.backgroundColor = "hsl(" + state.forestHue + ", 28%, 16%)";

      // ---- emit ----
      if (options.onLang) options.onLang(state.lang);
      if (options.onShowCodes) options.onShowCodes(state.showCodes);
      if (options.onAutoZoom) options.onAutoZoom(state.autoZoom);
      if (options.onConnections) options.onConnections(state.showConnections);
      if (options.onShowChartYears) options.onShowChartYears(state.showChartYears);
      if (options.onShowChartYValues) options.onShowChartYValues(state.showChartYValues);
      if (options.onShowChartGrid) options.onShowChartGrid(state.showChartGrid);
      if (options.onHoverChartDetails) options.onHoverChartDetails(state.hoverChartDetails);
      if (options.onHoverDimOthers) options.onHoverDimOthers(state.hoverDimOthers);
      if (options.onHoverShowConnections) options.onHoverShowConnections(state.hoverShowConnections);
      if (options.onHoverDimOpacity) options.onHoverDimOpacity(state.hoverDimOpacity);
      if (options.onHoverHighlight) options.onHoverHighlight(state.hoverHighlight);
      if (options.onShowCardAlarm) options.onShowCardAlarm(state.showCardAlarm);
      if (options.onShowCardWarning) options.onShowCardWarning(state.showCardWarning);
      if (options.onPeriodPosition) options.onPeriodPosition(state.periodPosition);
      if (options.onConnColor) options.onConnColor(state.connColor);
      if (options.onGlobeZoom) options.onGlobeZoom(state.globeZoom / 100);
      if (options.onMixGlobeZoom) options.onMixGlobeZoom(state.mixGlobeZoom / 100);
      if (options.onCitySize) options.onCitySize(state.citySize / 100);
      if (options.onLandHue) options.onLandHue(state.landHue);
      if (options.onAutoRotate) options.onAutoRotate(state.autoRotateSpeed);
      if (options.onCaptionOffsetGlobe) options.onCaptionOffsetGlobe(state.captionOffsetGlobe);
      if (options.onCaptionOffsetMix) options.onCaptionOffsetMix(state.captionOffsetMix);
      if (options.onListCeiling) options.onListCeiling(state.listCeiling);
      if (options.onListPushUp) options.onListPushUp(state.listPushUp);
      if (options.onScreen) options.onScreen(state.screen);
      if (options.onAtmosphere) options.onAtmosphere(state.atmosphere / 100);
      if (options.onDensity) options.onDensity(state.density / 100);
      if (options.onHue) options.onHue(state.hue);
      if (options.onForest) options.onForest(state.forest / 100);
      if (options.onForestHue) options.onForestHue(state.forestHue);
      if (options.onTheme) options.onTheme(state.theme);
      if (options.onExtinctions) options.onExtinctions(state.extinctions);
      if (options.onExtinctionsMix) options.onExtinctionsMix(state.extinctionsMix);
      if (options.onExtinctionCross) options.onExtinctionCross(state.extinctionCross);
      if (options.onExtinctionHold) options.onExtinctionHold(state.extinctionHoldSeconds);
      if (options.onCivilizations) options.onCivilizations(state.civilizations);
      if (options.onCivilizationsMix) options.onCivilizationsMix(state.civilizationsMix);
      if (options.onMeteorSpeed) options.onMeteorSpeed(state.meteorSpeed / 100);
      if (options.onMeteorTrail) options.onMeteorTrail(state.meteorTrail / 100);
      if (options.onMeteorWave) options.onMeteorWave(state.meteorWave / 100);
      if (options.onMeteorMinScale) options.onMeteorMinScale(state.meteorMinScale);
      if (options.onMixGlobe) options.onMixGlobe(state.mixGlobe);

      if (save) persist();
    }

    function setVal(id, value) { const el = $(id); if (el && el.value !== undefined) el.value = String(value); }
    function setText(id, value) { const el = $(id); if (el) el.textContent = value; }
    function setChecked(id, value) { const el = $(id); if (el) el.checked = !!value; }
    function setToggleButton(id, value) { const el = $(id); if (el) el.setAttribute("aria-pressed", String(!!value)); }

    // ---- wiring ----
    onChange("autoZoomToggle", "autoZoom", el => el.checked);
    onChange("toggleConnections", "showConnections", el => el.checked);
    onChange("toggleChartYears", "showChartYears", el => el.checked);
    onChange("toggleChartYValues", "showChartYValues", el => el.checked);
    onChange("toggleChartGrid", "showChartGrid", el => el.checked);
    onChange("toggleHoverChartDetails", "hoverChartDetails", el => el.checked);
    onChange("toggleHoverDimOthers", "hoverDimOthers", el => el.checked);
    onChange("toggleHoverConnections", "hoverShowConnections", el => el.checked);
    onChange("toggleCardAlarm", "showCardAlarm", el => el.checked);
    onChange("toggleCardWarning", "showCardWarning", el => el.checked);
    onChange("periodPositionSelect", "periodPosition", el => el.value);
    onChange("toggleCardCodes", "showCodes", el => el.checked);
    // mix button (carried style: a toggle button)
    const mixButton = $("toggleMixGlobe");
    if (mixButton) mixButton.addEventListener("click", () => { state.mixGlobe = !state.mixGlobe; apply(true); });
    onChange("extinctionsToggle", "extinctions", el => el.checked);
    onChange("extinctionsMixToggle", "extinctionsMix", el => el.checked);
    onChange("civilizationsToggle", "civilizations", el => el.checked);
    onChange("civilizationsMixToggle", "civilizationsMix", el => el.checked);
    onChange("extinctionCrossToggle", "extinctionCross", el => el.checked);
    onChange("listPushUpToggle", "listPushUp", el => el.checked);
    onChange("connColorSelect", "connColor", el => el.value);
    onChange("langSelect", "lang", el => el.value);
    onChange("themeSelect", "theme", el => normalizeTheme(el.value));
    onChange("meteorScaleSelect", "meteorMinScale", el => el.value);
    const cardStyleSelect = $("cardStyleSelect");
    if (cardStyleSelect) cardStyleSelect.addEventListener("change", () => {
      state.cardStyle = (cardStyleSelect.value === "soft" || cardStyleSelect.value === "muted") ? cardStyleSelect.value : "classic";
      document.body.dataset.cardStyle = state.cardStyle;
      persist();
    });

    onInput("atmosphereRange", "atmosphere");
    onInput("densityRange", "density");
    onInput("hoverDimOpacityRange", "hoverDimOpacity");
    onInput("hoverHighlightRange", "hoverHighlight");
    onInput("hueRange", "hue");
    onInput("forestRange", "forest");
    onInput("forestHueRange", "forestHue");
    onInput("globeZoomRange", "globeZoom");
    onInput("mixGlobeZoomRange", "mixGlobeZoom");
    onInput("citySizeRange", "citySize");
    onInput("autoRotateRange", "autoRotateSpeed");
    onInput("captionOffsetGlobeRange", "captionOffsetGlobe");
    onInput("captionOffsetMixRange", "captionOffsetMix");
    onInput("listCeilingRange", "listCeiling");
    onInput("landHueRange", "landHue");
    onInput("extinctionHoldRange", "extinctionHoldSeconds");
    onInput("meteorSpeedRange", "meteorSpeed");
    onInput("meteorTrailRange", "meteorTrail");
    onInput("meteorWaveRange", "meteorWave");

    function onChange(id, key, read) {
      const el = $(id);
      if (!el) return;
      el.addEventListener("change", () => { state[key] = read(el); apply(true); });
    }
    function onInput(id, key) {
      const el = $(id);
      if (!el) return;
      el.addEventListener("input", () => { state[key] = el.value; apply(true); });
    }

    const saveButton = $("settingsSave");
    if (saveButton) saveButton.addEventListener("click", () => persist());

    const resetButton = $("settingsReset");
    if (resetButton) resetButton.addEventListener("click", () => { state = { ...DEFAULTS }; apply(true); populateThemes(); });

    // panel open/close (cards-style button)
    if (settingsButton && panel) {
      settingsButton.addEventListener("click", () => {
        const open = panel.hidden;
        panel.hidden = !open;
        settingsButton.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (e) => {
        if (panel.hidden) return;
        if (panel.contains(e.target) || settingsButton.contains(e.target)) return;
        panel.hidden = true;
        settingsButton.setAttribute("aria-expanded", "false");
      });
    }
    // about panel
    const aboutButton = $("aboutButton");
    const aboutPanel = $("aboutPanel");
    if (aboutButton && aboutPanel) {
      aboutButton.addEventListener("click", () => {
        const open = aboutPanel.hidden;
        aboutPanel.hidden = !open;
        aboutButton.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", (e) => {
        if (aboutPanel.hidden) return;
        if (aboutPanel.contains(e.target) || aboutButton.contains(e.target)) return;
        aboutPanel.hidden = true;
        aboutButton.setAttribute("aria-expanded", "false");
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !aboutPanel.hidden) {
          aboutPanel.hidden = true;
          aboutButton.setAttribute("aria-expanded", "false");
        }
      });
    }
    // Shift+S toggles panel (carried over from the globe project)
    window.addEventListener("keydown", event => {
      if (!panel) return;
      const key = (event.key || "").toLowerCase();
      if (event.shiftKey && (event.code === "KeyS" || key === "s")) {
        const target = event.target;
        const tag = target && target.tagName;
        const inputType = (tag === "INPUT" && target.type) ? String(target.type).toLowerCase() : "";
        const textInput = tag === "TEXTAREA" || tag === "SELECT" || (tag === "INPUT" && !["checkbox","radio","range","button","submit","reset","file","color"].includes(inputType));
        const typing = !!(target && (textInput || target.isContentEditable));
        if (typing) return;
        event.preventDefault();
        const open = panel.hidden;
        panel.hidden = !open;
        settingsButton.setAttribute("aria-expanded", String(open));
        return;
      }
      if (event.key === "Escape" && !panel.hidden) {
        event.preventDefault();
        panel.hidden = true;
        settingsButton.setAttribute("aria-expanded", "false");
      }
    });

    // re-populate theme names on language change
    if (window.PlanetMini && window.PlanetMini.i18n) {
      window.PlanetMini.i18n.onChange(() => { populateThemes(); });
    }

    // config file (combined + carried-over keys) applied on top of defaults/localStorage
    async function loadConfigFile() {
      try {
        const response = await fetch(CONFIG_FILE);
        if (!response.ok) return;
        const config = await response.json();
        if (config && typeof config === "object") {
          ["atmosphere", "density", "hue", "forest", "forestHue", "extinctionHoldSeconds", "meteorSpeed", "meteorTrail", "meteorWave", "meteorMinScale", "globeZoom", "mixGlobeZoom", "citySize", "landHue", "autoRotateSpeed", "captionOffsetGlobe", "captionOffsetMix", "listCeiling"].forEach(k => {
            if (typeof config[k] === "number" && stored === null) state[k] = config[k];
          });
          if (typeof config.theme === "string" && stored === null) state.theme = config.theme;
          if (typeof config.connColor === "string" && stored === null) state.connColor = config.connColor;
          ["autoZoom", "extinctions", "extinctionCross", "civilizations", "mixGlobe", "extinctionsMix", "civilizationsMix", "showConnections", "showCodes", "listPushUp"].forEach(k => {
            if (typeof config[k] === "boolean" && stored === null) state[k] = config[k];
          });
          apply(true);
        }
      } catch (_) { /* config file unavailable */ }
    }

    apply(false);
    loadConfigFile();

    return {
      getState: () => ({ ...state }),
      set(key, value) { state[key] = value; apply(true); },
      apply,
      persist
    };
  }

  window.PlanetSettings = { create, DEFAULTS, STORAGE_KEY };
})();
