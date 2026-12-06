(function () {
  "use strict";

  const i18n = window.PlanetMini.i18n;
  const cardsRoot = document.getElementById("cardGrid");
  const stage = document.getElementById("stage");

  const SCREENS = ["ecology", "economy", "biology", "pollution", "globe"];
  let currentScreen = "ecology";
  let mixGlobe = false;
  // per-mode zoom (1.1)
  let globeModeZoom = 1;   // globe mode
  let mixZoom = 1;         // mix mode
  // caption offset (4)
  let captionOffsetGlobe = 0, captionOffsetMix = 0;
  // per-mode extinction / civilization visibility (1.2)
  let extGlobe = true, extMix = true, civGlobe = true, civMix = true;

  // cards
  const updateCards = window.PlanetMini.cards.init(cardsRoot);

  // ---- globe app (created once; shares the same timeline) ----
  const globeApp = window.PlanetGlobeApp;
  globeApp.init({});

  // ---- screens ----
  const screenButtons = Array.from(document.querySelectorAll(".screen-tab"));
  function setScreen(name) {
    if (SCREENS.indexOf(name) === -1) name = "ecology";
    const prev = currentScreen;
    currentScreen = name;
    screenButtons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.screen === name)));
    if (cardsRoot) cardsRoot.dataset.screen = name === "globe" ? currentCardScreenFallback() : name;
    applyStageMode();
    // cards remount for ecology/economy/biology
    if (name !== "globe" && updateCards.setScreen) updateCards.setScreen(name);
    if (updateCards.refreshLang) { /* noop */ }
    saveScreen();
    // auto-zoom for economy: when entering, zoom timeline to 1850 if auto-zoom enabled
    if (name === "economy" && prev !== name &&
        typeof timelineApi !== "undefined" && timelineApi && timelineApi.setZoomed &&
        (!timelineApi.getAutoZoom || timelineApi.getAutoZoom())) {
      timelineApi.setZoomed(true);
    }
    // globe re-render after layout change
    requestAnimationFrame(() => { if (globeApp.refresh) globeApp.refresh(); });
  }
  function saveScreen() { try { settings.set("screen", currentScreen); } catch (_) {} }
  function currentCardScreenFallback() {
    const cur = cardsRoot && cardsRoot.dataset.screen;
    if (cur === "economy" || cur === "biology" || cur === "pollution") return cur;
    return "ecology";
  }
  screenButtons.forEach(btn => btn.addEventListener("click", () => setScreen(btn.dataset.screen)));

  function applyStageMode() {
    if (!stage) return;
    const mode = currentScreen; // ecology | economy | globe
    stage.dataset.mode = mode;
    const mix = mixGlobe && mode !== "globe";
    stage.dataset.mix = mix ? "on" : "off";
    document.body.dataset.mode = mode;
    document.body.classList.toggle("mix-globe", mix);
    // CSS grid column sizing
    if (mode === "globe") stage.dataset.globe = "on";
    else stage.dataset.globe = mix ? "on" : "off";
    // (1) cancel aggressive zoom animation on MODE SWITCH:
    // snap to the per-mode preset without transitioning transform.
    const wrap = document.getElementById("globeWrap");
    if (wrap) wrap.style.transition = "none";
    applyGlobeZoom();
    if (wrap) {
      void wrap.offsetWidth; // force reflow before restoring transition
      wrap.style.transition = ""; // restore CSS transition for later zoom-slider changes
    }
    applyCaptionOffset();
    applyEvents();
  }

  // 1.1: scale applies ONLY to the currently displayed mode; per-mode value
  function applyGlobeZoom() {
    const wrap = document.getElementById("globeWrap");
    if (!wrap) return;
    const mode = currentScreen;
    const mix = mixGlobe && mode !== "globe";
    let z = 1;
    if (mode === "globe") z = globeModeZoom;
    else if (mix) z = mixZoom;
    wrap.style.setProperty("--globe-zoom", String(z));
    // expose for list spreading (5.2/5.3)
    const stageEl = document.getElementById("stage");
    if (stageEl) stageEl.style.setProperty("--globe-zoom-active", String(z));
  }

  // (4) caption-under-globe height; per-mode
  function applyCaptionOffset() {
    const col = document.querySelector(".globe-column");
    if (!col) return;
    const mode = currentScreen;
    const mix = mixGlobe && mode !== "globe";
    const px = mix ? captionOffsetMix : captionOffsetGlobe;
    col.style.setProperty("--caption-offset", px + "px");
  }

  // 1.2 + 4: extinction / civilization visibility per currently displayed mode
  function applyEvents() {
    const mode = currentScreen;
    const mix = mixGlobe && mode !== "globe";
    const globeShown = mode === "globe" || mix;
    let ext = false, civ = false;
    if (mode === "globe") { ext = extGlobe; civ = civGlobe; }
    else if (mix) { ext = extMix; civ = civMix; }
    void globeShown;
    if (globeApp.state.extinctions) globeApp.state.extinctions.setEnabled(ext);
    if (globeApp.state.civilizations) globeApp.state.civilizations.setEnabled(civ);
  }

  // ---- timeline ----
  let pendingSettingsScreen = null;

  const timelineApi = window.PlanetMini.timeline.init(function (state) {
    updateCards(state);
    if (globeApp && globeApp.update) globeApp.update(state.year);
  }, { autoZoom: true });

  // ---- settings ----
  const settings = window.PlanetSettings.create({
    onLang(value) {
      const next = value === "ru" ? "ru" : "en";
      if (i18n) i18n.setLang(next);
      if (updateCards.refreshLang) updateCards.refreshLang();
      if (timelineApi.refreshLang) timelineApi.refreshLang();
      if (globeApp.refresh) globeApp.refresh();
    },
    onShowCodes(value) { document.body.classList.toggle("show-card-codes", !!value); },
    onAutoZoom(value) { timelineApi.setAutoZoom(!!value); },
    onConnections(value) {
      window.PlanetMini.showConnections = !!value;
      if (updateCards.refreshConnections) updateCards.refreshConnections();
    },
    onConnColor(value) { document.body.dataset.connColor = value === "gold" ? "gold" : "white"; },
    onScreen(value) { pendingSettingsScreen = value; },
    onMixGlobe(value) { mixGlobe = !!value; applyStageMode(); if (globeApp.refresh) globeApp.refresh(); },
    onGlobeZoom(value) { globeModeZoom = value; applyGlobeZoom(); },
    onMixGlobeZoom(value) { mixZoom = value; applyGlobeZoom(); },
    onCitySize(value) { globeApp.state.cities && globeApp.state.cities.setSizeScale(value); },
    onAutoRotate(value) { if (globeApp.setAutoRotate) globeApp.setAutoRotate(value); },
    onCaptionOffsetGlobe(value) { captionOffsetGlobe = value; applyCaptionOffset(); },
    onCaptionOffsetMix(value) { captionOffsetMix = value; applyCaptionOffset(); },
    onListCeiling(value) { document.body.style.setProperty("--list-max-height", "calc(100% + " + (Number(value)||0) + "px)"); },
    onListPushUp(value) { document.body.classList.toggle("list-push-up", !!value); },
    onLandHue(value) { globeApp.state.globe && globeApp.state.globe.setLandHue(value); },
    onAtmosphere(value) { const a = document.getElementById("atmosphere"); if (a) a.style.opacity = String(value); },
    onDensity(value) { globeApp.state.cities && globeApp.state.cities.setOpacity(value); },
    onHue(value) { globeApp.state.cities && globeApp.state.cities.setHue(value); },
    onForest(value) { globeApp.state.globe && globeApp.state.globe.setForestOpacity(value); },
    onForestHue(value) { globeApp.state.globe && globeApp.state.globe.setForestHue(value); },
    onTheme(value) { globeApp.state.globe && globeApp.state.globe.setTheme(value); },
    onExtinctions(value) { extGlobe = !!value; applyEvents(); },
    onExtinctionsMix(value) { extMix = !!value; applyEvents(); },
    onExtinctionCross(value) { globeApp.state.extinctions && globeApp.state.extinctions.setCross(value); },
    onExtinctionHold(value) {
      globeApp.state.extinctions && globeApp.state.extinctions.setHoldSeconds(value);
      globeApp.state.civilizations && globeApp.state.civilizations.setHoldSeconds(value);
    },
    onCivilizations(value) { civGlobe = !!value; applyEvents(); },
    onCivilizationsMix(value) { civMix = !!value; applyEvents(); },
    onMeteorSpeed(value) { globeApp.state.meteors && globeApp.state.meteors.setSpeed(value); },
    onMeteorTrail(value) { globeApp.state.meteors && globeApp.state.meteors.setTrail(value); },
    onMeteorWave(value) { globeApp.state.meteors && globeApp.state.meteors.setWaveSpeed(value); },
    onMeteorMinScale(value) { globeApp.state.meteors && globeApp.state.meteors.setMinScale(value); }
  });

  // ---- civilization events editor ----
  initCivilizationEditor();

  function initCivilizationEditor() {
    const P = window.PlanetCivilizations;
    const civilizations = globeApp.state.civilizations;
    const textarea = document.getElementById("civEventsText");
    const applyButton = document.getElementById("civEventsApply");
    const resetButton = document.getElementById("civEventsReset");
    const status = document.getElementById("civEventsStatus");
    if (!textarea || !applyButton || !resetButton || !P || !civilizations) return;

    const t = k => (i18n ? i18n.t(k) : k);
    function setStatus(message) { if (status) status.textContent = message; }
    function syncFromCurrent() { textarea.value = P.toText(civilizations.getData()); }

    syncFromCurrent();
    setStatus(t("civEvents.status.count") + " " + civilizations.getData().length);

    applyButton.addEventListener("click", () => {
      const events = P.parseText(textarea.value);
      civilizations.setData(events);
      const normalized = P.toText(events);
      P.writeSavedText(normalized);
      textarea.value = normalized;
      setStatus(t("civEvents.status.applied") + " " + events.length);
    });

    resetButton.addEventListener("click", () => {
      P.clearSaved();
      const events = P.defaultData();
      civilizations.setData(events);
      syncFromCurrent();
      setStatus(t("civEvents.status.reset") + " " + events.length);
    });

    // re-fill editor in current language on language change
    if (i18n) i18n.onChange(() => { syncFromCurrent(); });
  }

  // ---- initial screen + persisted settings ----
  const s = settings.getState();
  document.body.classList.toggle("show-card-codes", !!s.showCodes);
  document.body.dataset.connColor = s.connColor === "gold" ? "gold" : "white";
  window.PlanetMini.showConnections = !!s.showConnections;
  mixGlobe = !!s.mixGlobe;
  globeModeZoom = (Number(s.globeZoom) || 100) / 100;
  mixZoom = (Number(s.mixGlobeZoom) || 100) / 100;
  captionOffsetGlobe = Number(s.captionOffsetGlobe) || 0;
  captionOffsetMix = Number(s.captionOffsetMix) || 0;
  extGlobe = !!s.extinctions;
  extMix = !!s.extinctionsMix;
  civGlobe = !!s.civilizations;
  civMix = !!s.civilizationsMix;
  document.body.classList.toggle("list-push-up", !!s.listPushUp);
  document.body.style.setProperty("--list-max-height", "calc(100% + " + (Number(s.listCeiling) || 0) + "px)");

  // language
  const initialLang = s.lang === "ru" ? "ru" : "en";
  if (i18n) i18n.setLang(initialLang);

  // screen: persisted screen restored by settings (onScreen), apply after
  const initialScreen = SCREENS.indexOf(s.screen) !== -1 ? s.screen : (pendingSettingsScreen || "ecology");
  setScreen(initialScreen);

  window.PlanetMini.refreshCards = function () {
    if (updateCards.refreshLang) updateCards.refreshLang();
    if (timelineApi.refreshLang) timelineApi.refreshLang();
    if (globeApp.state.lists && globeApp.state.lists.refresh) globeApp.state.lists.refresh();
    renderAvatarUpload();
    if (typeof renderCivilizationAvatarUpload === "function") renderCivilizationAvatarUpload();
  };
  // re-apply language-sensitive views once i18n is set
  if (updateCards.refreshLang) updateCards.refreshLang();
  if (timelineApi.refreshLang) timelineApi.refreshLang();

  // ---- avatar upload in settings (long-lived organisms) ----
  const avatarHost = document.getElementById("avatarUpload");
  const PLACEHOLDER = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
  function renderAvatarUpload() {
    if (!avatarHost) return;
    const LL = window.PlanetMini.longLivedImages;
    const D = (window.LIVING_LONG_LIVED_DATA && window.LIVING_LONG_LIVED_DATA.organisms) || [];
    const imgs = (LL && LL.get()) || {};
    const ru = i18n && i18n.getLang() === "ru";
    const clearLabel = i18n ? i18n.t("setting.avatar.clear") : "Clear";
    avatarHost.innerHTML = D.map(function (o) {
      const name = ru ? (o.nameRu || o.name) : o.name;
      const src = imgs[o.key] || o.image || "";
      const safeName = String(name).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
      const safeSrc = src ? String(src).replace(/&/g, "&amp;").replace(/"/g, "&quot;") : PLACEHOLDER;
      return '<div class="avatar-row" data-avatar-row="' + o.key + '">' +
        '<img class="avatar-preview" data-avatar-preview="' + o.key + '" src="' + safeSrc + '" alt="">' +
        '<div class="avatar-meta"><div class="avatar-name">' + safeName + '</div><div class="avatar-key">' + o.key + '</div></div>' +
        '<div class="avatar-actions">' +
          '<input type="file" accept="image/*" data-avatar-file="' + o.key + '">' +
          '<button type="button" class="avatar-clear" data-avatar-clear="' + o.key + '">' + clearLabel + '</button>' +
        '</div>' +
      '</div>';
    }).join("");
    avatarHost.querySelectorAll("[data-avatar-file]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        const key = inp.getAttribute("data-avatar-file");
        const file = inp.files && inp.files[0];
        if (!file || !window.PlanetMini.longLivedImages) return;
        const reader = new FileReader();
        reader.onload = function () {
          window.PlanetMini.longLivedImages.set(key, String(reader.result || ""));
          if (window.PlanetMini.longLivedImages.apply) window.PlanetMini.longLivedImages.apply(cardsRoot || document);
          if (globeApp.state.lists && globeApp.state.lists.refresh) globeApp.state.lists.refresh();
          renderAvatarUpload();
        };
        reader.readAsDataURL(file);
      });
    });
    avatarHost.querySelectorAll("[data-avatar-clear]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-avatar-clear");
        if (window.PlanetMini.longLivedImages) {
          window.PlanetMini.longLivedImages.set(key, "");
          if (window.PlanetMini.longLivedImages.apply) window.PlanetMini.longLivedImages.apply(cardsRoot || document);
        }
        if (globeApp.state.lists && globeApp.state.lists.refresh) globeApp.state.lists.refresh();
        renderAvatarUpload();
      });
    });
  }
  // ---- avatar upload in settings (civilization places) ----
  const civAvatarHost = document.getElementById("civilizationAvatarUpload");
  function renderCivilizationAvatarUpload() {
    if (!civAvatarHost) return;
    const CI = window.PlanetMini.civilizationImages;
    const D = Array.isArray(window.CIVILIZATION_PLACES_DATA) ? window.CIVILIZATION_PLACES_DATA : [];
    const imgs = (CI && CI.get()) || {};
    const ru = i18n && i18n.getLang() === "ru";
    const clearLabel = i18n ? i18n.t("setting.avatar.clear") : "Clear";
    civAvatarHost.innerHTML = D.map(function (o) {
      const name = ru ? (o.nameRu || o.name) : (o.name || o.nameRu);
      const src = imgs[o.key] || o.image || "";
      const safeName = String(name).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
      const safeSrc = src ? String(src).replace(/&/g, "&amp;").replace(/"/g, "&quot;") : PLACEHOLDER;
      return '<div class="avatar-row" data-civ-avatar-row="' + o.key + '">' +
        '<img class="avatar-preview" data-civ-avatar-preview="' + o.key + '" src="' + safeSrc + '" alt="">' +
        '<div class="avatar-meta"><div class="avatar-name">' + safeName + '</div><div class="avatar-key">' + o.key + '</div></div>' +
        '<div class="avatar-actions">' +
          '<input type="file" accept="image/*" data-civ-avatar-file="' + o.key + '">' +
          '<button type="button" class="avatar-clear" data-civ-avatar-clear="' + o.key + '">' + clearLabel + '</button>' +
        '</div>' +
      '</div>';
    }).join("");
    civAvatarHost.querySelectorAll("[data-civ-avatar-file]").forEach(function (inp) {
      inp.addEventListener("change", function () {
        const key = inp.getAttribute("data-civ-avatar-file");
        const file = inp.files && inp.files[0];
        if (!file || !window.PlanetMini.civilizationImages) return;
        const reader = new FileReader();
        reader.onload = function () {
          window.PlanetMini.civilizationImages.set(key, String(reader.result || ""));
          if (globeApp.state.lists && globeApp.state.lists.refresh) globeApp.state.lists.refresh();
          renderCivilizationAvatarUpload();
        };
        reader.readAsDataURL(file);
      });
    });
    civAvatarHost.querySelectorAll("[data-civ-avatar-clear]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-civ-avatar-clear");
        if (window.PlanetMini.civilizationImages) {
          window.PlanetMini.civilizationImages.set(key, "");
        }
        if (globeApp.state.lists && globeApp.state.lists.refresh) globeApp.state.lists.refresh();
        renderCivilizationAvatarUpload();
      });
    });
  }

  if (i18n && i18n.onChange) i18n.onChange(renderAvatarUpload);
  if (i18n && i18n.onChange) i18n.onChange(renderCivilizationAvatarUpload);
  renderAvatarUpload();
  renderCivilizationAvatarUpload();
})();
