(function () {
  "use strict";

  const i18n = window.PlanetMini.i18n;
  const cardsRoot = document.getElementById("cardGrid");
  const stage = document.getElementById("stage");

  const SCREENS = ["ecology", "economy", "biology", "pollution", "globe", "north"];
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

  // ---- north region (tilted globe) ----
  if (window.PlanetNorth && window.PlanetNorth.init) {
    window.PlanetNorth.init();
  }

  // ---- screens ----
  const screenButtons = Array.from(document.querySelectorAll(".screen-tab"));
  function setScreen(name) {
    if (SCREENS.indexOf(name) === -1) name = "ecology";
    const prev = currentScreen;
    currentScreen = name;
    screenButtons.forEach(btn => btn.setAttribute("aria-pressed", String(btn.dataset.screen === name)));
    if (cardsRoot) cardsRoot.dataset.screen = (name === "globe" || name === "north") ? currentCardScreenFallback() : name;
    applyStageMode();
    const zoomBtn = document.getElementById("zoomButton");
    if (zoomBtn) {
      const lockZoom = (name === "north");
      zoomBtn.disabled = lockZoom;
      zoomBtn.style.opacity = lockZoom ? "0.35" : "";
      zoomBtn.style.pointerEvents = lockZoom ? "none" : "";
      zoomBtn.title = lockZoom ? "" : zoomBtn.title;
    }
    const periodLock = document.getElementById("footerPeriodLock");
    if (periodLock) periodLock.hidden = (name !== "north");
    // cards remount for ecology/economy/biology/pollution
    if (name !== "globe" && name !== "north" && updateCards.setScreen) updateCards.setScreen(name);
    saveScreen();
    // auto-zoom for economy: when entering, zoom timeline to 1850 if auto-zoom enabled
    if (name === "economy" && prev !== name &&
        typeof timelineApi !== "undefined" && timelineApi && timelineApi.setZoomed &&
        (!timelineApi.getAutoZoom || timelineApi.getAutoZoom())) {
      timelineApi.setZoomed(true);
    }
    // North focuses on detailed permafrost for 1850–2026 (locked zoom).
    if (name === "north" && typeof timelineApi !== "undefined" && timelineApi) {
      if (timelineApi.setZoomed) timelineApi.setZoomed(true);
      if (timelineApi.getYear && timelineApi.setYear) {
        const y = timelineApi.getYear();
        if (y < 1850) timelineApi.setYear(1850);
      }
    }
    // re-render after layout change
    requestAnimationFrame(() => {
      if (globeApp.refresh) globeApp.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    });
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
    const mode = currentScreen; // ecology | economy | biology | pollution | globe | north
    stage.dataset.mode = mode;
    const mix = mixGlobe && mode !== "globe" && mode !== "north";
    stage.dataset.mix = mix ? "on" : "off";
    document.body.dataset.mode = mode;
    document.body.classList.toggle("mix-globe", mix);
    // CSS grid column sizing
    if (mode === "globe") stage.dataset.globe = "on";
    else stage.dataset.globe = mix ? "on" : "off";

    const northStage = document.getElementById("northStage");
    const isNorth = mode === "north";
    if (northStage) northStage.hidden = !isNorth;
    const northCaptionRow = document.getElementById("northTimelineCaptionRow");
    if (northCaptionRow) northCaptionRow.hidden = !isNorth;
    // Hide cards and globe stage when in north mode
    if (cardsRoot) cardsRoot.style.display = isNorth ? "none" : "";
    const globeStage = document.getElementById("globeStage");
    if (globeStage) globeStage.style.display = isNorth ? "none" : "";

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
    if (window.PlanetNorth && window.PlanetNorth.update) window.PlanetNorth.update(state.year);
    const footerPeriodText = document.getElementById("footerPeriodText") || document.getElementById("footerPeriod");
    if (footerPeriodText && state.range) {
      const fmt = (y) => {
        if (window.PlanetUtil && window.PlanetUtil.axisYear) return window.PlanetUtil.axisYear(y);
        if (window.PlanetUtil && window.PlanetUtil.formatYear) return window.PlanetUtil.formatYear(y);
        return y < 0 ? (Math.abs(y) + " BCE") : String(y);
      };
      footerPeriodText.textContent = fmt(state.range.start) + " — " + fmt(state.range.end);
    }
  }, { autoZoom: true });

  window.PlanetSetYear = function (year) {
    if (timelineApi && timelineApi.setYear) timelineApi.setYear(year);
  };

  // ---- settings ----
  const settings = window.PlanetSettings.create({
    onLang(value) {
      const next = value === "ru" ? "ru" : "en";
      if (i18n) i18n.setLang(next);
      if (updateCards.refreshLang) updateCards.refreshLang();
      if (timelineApi.refreshLang) timelineApi.refreshLang();
      if (globeApp.refresh) globeApp.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onShowCodes(value) { document.body.classList.toggle("show-card-codes", !!value); },
    onShowChartYears(value) {
      window.PlanetChartOptions = window.PlanetChartOptions || {};
      window.PlanetChartOptions.showYears = !!value;
      if (updateCards && updateCards.refresh) updateCards.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onShowChartYValues(value) {
      window.PlanetChartOptions = window.PlanetChartOptions || {};
      window.PlanetChartOptions.showYValues = !!value;
      if (updateCards && updateCards.refresh) updateCards.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onShowChartGrid(value) {
      window.PlanetChartOptions = window.PlanetChartOptions || {};
      window.PlanetChartOptions.showGrid = !!value;
      if (updateCards && updateCards.refresh) updateCards.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onHoverChartDetails(value) {
      window.PlanetChartOptions = window.PlanetChartOptions || {};
      window.PlanetChartOptions.hoverChartDetails = !!value;
      if (!value) {
        document.querySelectorAll('[data-hover-chart-details]').forEach(c => { delete c.dataset.hoverChartDetails; });
      }
      if (updateCards && updateCards.refresh) updateCards.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onHoverDimOthers(value) {
      window.PlanetMini.hoverDimOthers = !!value;
      const focusBtn = document.getElementById("focusModeButton");
      if (focusBtn) focusBtn.setAttribute("aria-pressed", String(!!value));
      if (!value) {
        document.querySelectorAll('.is-dimmed-by-hover').forEach(el => el.classList.remove('is-dimmed-by-hover'));
        const grid = document.getElementById('cardGrid');
        if (grid) grid.classList.remove('has-hover-dim');
      }
      // Keep hover connections behavior consistent with current state.
      if (updateCards && updateCards.refreshConnections) updateCards.refreshConnections();
    },
    onHoverShowConnections(value) {
      window.PlanetMini.hoverShowConnections = !!value;
      if (!value) {
        const svg = document.querySelector('.card-connections');
        if (svg) svg.classList.remove('is-hover-dim');
      }
      if (updateCards && updateCards.refreshConnections) updateCards.refreshConnections();
    },
    onHoverDimOpacity(value) {
      const n = Math.max(0, Math.min(100, Number(value)));
      window.PlanetMini.hoverDimOpacity = n;
      document.documentElement.style.setProperty('--card-dim-opacity', (Number.isFinite(n) ? n / 100 : 0.22).toFixed(2));
    },
    onHoverHighlight(value) {
      const n = Math.max(0, Math.min(100, Number(value)));
      window.PlanetMini.hoverHighlight = n;
      const t = (Number.isFinite(n) ? n / 100 : 0).toFixed(2);
      document.documentElement.style.setProperty('--card-hover-highlight', t);
      document.documentElement.style.setProperty('--card-hover-border', (0.18 + n * 0.0078).toFixed(2));
      document.documentElement.style.setProperty('--card-hover-glow', (n * 0.0042).toFixed(2));
    },
    onShowCardAlarm(value) {
      window.PlanetChartOptions = window.PlanetChartOptions || {};
      window.PlanetChartOptions.showCardAlarm = !!value;
      // reset so toggling ON re-triggers the pulse
      document.querySelectorAll('[data-card]').forEach(c => { c.dataset.alarmLevel='0'; c.classList.remove('card-alarm-1','card-alarm-2','card-alarm-3','card-alarm-on'); if (c._alarmTimer) { clearTimeout(c._alarmTimer); c._alarmTimer=null; } });
      if (updateCards && updateCards.refresh) updateCards.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onShowCardWarning(value) {
      window.PlanetChartOptions = window.PlanetChartOptions || {};
      window.PlanetChartOptions.showCardWarning = !!value;
      // reset so toggling ON re-triggers
      document.querySelectorAll('[data-card-warning]').forEach(el => { el.dataset.warnKey=''; el.dataset.type=''; el.classList.remove('is-on'); el.hidden=true; el.innerHTML=''; if(el._warnTimer){clearTimeout(el._warnTimer); el._warnTimer=null;} if(el._warnHideTimer){clearTimeout(el._warnHideTimer); el._warnHideTimer=null;} });
      if (updateCards && updateCards.refresh) updateCards.refresh();
      if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
    },
    onPeriodPosition(value) {
      const top = document.getElementById("timelineRangeLabel");
      const bottom = document.getElementById("footerPeriod");
      const pos = value === "top" ? "top" : "bottom";
      if (top) top.style.display = pos === "top" ? "" : "none";
      if (bottom) bottom.style.display = pos === "bottom" ? "" : "none";
    },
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
    onAutoRotate(value) { if (globeApp.setAutoRotate) globeApp.setAutoRotate(value); if (window.PlanetNorth && window.PlanetNorth.setAutoRotate) window.PlanetNorth.setAutoRotate(value); },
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

  // Welcome WASD hint: periodically morph key labels into arrows (and back)
  (function startKeycapHint() {
    const chars = Array.from(document.querySelectorAll('.keycap-char[data-keycap][data-arrow]'));
    if (!chars.length) return;
    const show = (arrow) => {
      chars.forEach(el => el.classList.add('keycap-swapping'));
      setTimeout(() => {
        chars.forEach(el => {
          el.textContent = arrow ? el.dataset.arrow : el.dataset.keycap.toUpperCase();
          el.classList.remove('keycap-swapping');
        });
      }, 420);
    };
    setInterval(() => {
      show(true);
      setTimeout(() => show(false), 1800);
    }, 6000);
  })();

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
  window.PlanetMini.hoverDimOthers = !!s.hoverDimOthers;
  window.PlanetMini.hoverShowConnections = !!s.hoverShowConnections;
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

  // focus mode top-bar button (independent toggle)
  const focusModeButton = document.getElementById("focusModeButton");
  function syncFocusButton() {
    if (focusModeButton) focusModeButton.setAttribute("aria-pressed", String(!!window.PlanetMini.hoverDimOthers));
  }
  if (focusModeButton) {
    focusModeButton.addEventListener("click", () => {
      settings.set("hoverDimOthers", !window.PlanetMini.hoverDimOthers);
      syncFocusButton();
    });
  }
  syncFocusButton();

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
  // ---- welcome overlay (first launch) + loading indicator ----
  const welcomeOverlay = document.getElementById("welcomeOverlay");
  const welcomeClose = document.getElementById("welcomeClose");
  const WELCOME_KEY = "planet-welcome-seen-v1";
  function isWelcomeSeen() {
    try { return localStorage.getItem(WELCOME_KEY) === "1"; } catch (_) { return false; }
  }
  function closeWelcome() {
    if (!welcomeOverlay) return;
    welcomeOverlay.hidden = true;
    welcomeOverlay.classList.remove("loading-only");
    try { localStorage.setItem(WELCOME_KEY, "1"); } catch (_) {}
  }
  if (welcomeOverlay) {
    // Shown early by inline script in index.html. Keep full card only on first launch.
    welcomeOverlay.hidden = false;
    if (isWelcomeSeen()) welcomeOverlay.classList.add("loading-only");
  }
  if (welcomeClose) welcomeClose.addEventListener("click", closeWelcome);
  if (welcomeOverlay) welcomeOverlay.addEventListener("click", (e) => { if (e.target === welcomeOverlay) closeWelcome(); });

  function hideLoadingStatus() {
    const status = document.getElementById("appLoadingStatus");
    if (status) status.hidden = true;
    if (welcomeOverlay && welcomeOverlay.classList.contains("loading-only")) {
      welcomeOverlay.hidden = true;
      welcomeOverlay.classList.remove("loading-only");
    }
  }
  window.addEventListener("load", () => {
    // Give final paint/layout a tick so the indicator covers initial render work.
    requestAnimationFrame(() => requestAnimationFrame(hideLoadingStatus));
  }, { once: true });

  // ---- keyboard controls ----
  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || "").toLowerCase();
    if (tag === "textarea" || tag === "select") return true;
    if (tag === "input") {
      const type = (el.getAttribute("type") || "text").toLowerCase();
      // Allow range/checkbox/radio so WASD works after timeline/settings interaction.
      if (type === "range" || type === "checkbox" || type === "radio" || type === "button") return false;
      return true;
    }
    if (el.isContentEditable) return true;
    return false;
  }
  function animateYearTo(targetYear, durationMs) {
    const start = timelineApi.getYear ? timelineApi.getYear() : 0;
    const end = targetYear;
    if (start === end) return;
    const startTs = performance.now();
    function step(ts) {
      const t = Math.min(1, (ts - startTs) / durationMs);
      const ease = t < 0.5 ? 2*t*t : 1 - Math.pow(-2*t+2,2)/2;
      timelineApi.setYear(Math.round(start + (end - start) * ease));
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isTypingTarget(document.activeElement)) return;
    const code = e.code || "";
    const key = (e.key || "").toLowerCase();
    if (key === "escape" && welcomeOverlay && !welcomeOverlay.hidden) { closeWelcome(); return; }

    if (code === "KeyL" && e.shiftKey) {
      e.preventDefault();
      const i18nApi = window.PlanetMini && window.PlanetMini.i18n;
      if (i18nApi && i18nApi.getLang && i18nApi.setLang) {
        const next = i18nApi.getLang() === "ru" ? "en" : "ru";
        const langSelect = document.getElementById("langSelect");
        if (langSelect) {
          langSelect.value = next;
          langSelect.dispatchEvent(new Event("change", { bubbles: true }));
        } else {
          i18nApi.setLang(next);
          if (updateCards && updateCards.refreshLang) updateCards.refreshLang();
          if (timelineApi && timelineApi.refreshLang) timelineApi.refreshLang();
          if (globeApp && globeApp.refresh) globeApp.refresh();
          if (window.PlanetNorth && window.PlanetNorth.refresh) window.PlanetNorth.refresh();
        }
      }
      return;
    }

    const isArrow = (code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight");
    const handled = (code === "KeyW" || code === "KeyA" || code === "KeyS" || code === "KeyD" || code === "KeyP" || isArrow);
    if (handled && document.activeElement && document.activeElement !== document.body) {
      const t = (document.activeElement.tagName || "").toLowerCase();
      const type = (document.activeElement.getAttribute && (document.activeElement.getAttribute("type") || "").toLowerCase()) || "";
      const textLike = t === "textarea" || (t === "input" && !["range","checkbox","radio","button"].includes(type));
      if (!textLike) document.activeElement.blur();
    }
    // Physical key codes: works on Russian layout too. Arrow keys mirror WASD.
    if (code === "KeyW" || code === "ArrowUp") { if (currentScreen === "north") return; if (timelineApi.setZoomed) timelineApi.setZoomed(true); e.preventDefault(); return; }
    if (code === "KeyS" || code === "ArrowDown") { if (currentScreen === "north") return; if (timelineApi.setZoomed) timelineApi.setZoomed(false); e.preventDefault(); return; }
    if (code === "KeyP") {
      e.preventDefault();
      const st = timelineApi.getState ? timelineApi.getState() : null;
      const range = (st && st.range) ? st.range : { start: -10000, end: 2026 };
      const zoomed = timelineApi.isZoomed ? timelineApi.isZoomed() : false;
      const start = zoomed ? 1850 : range.start;
      if (timelineApi.setYear) timelineApi.setYear(start);
      const btn = document.getElementById("playButton");
      if (btn && !btn.classList.contains("playing")) btn.click();
      return;
    }
    if (code === "KeyA" || code === "KeyD" || code === "ArrowLeft" || code === "ArrowRight") {
      e.preventDefault();
      const zoomed = timelineApi.isZoomed ? timelineApi.isZoomed() : false;
      const duration = zoomed ? 1000 : 2000;
      const st = timelineApi.getState ? timelineApi.getState() : null;
      const range = (st && st.range) ? st.range : { start: -10000, end: 2026 };
      const target = (code === "KeyA" || code === "ArrowLeft") ? range.start : range.end;
      animateYearTo(target, duration);
      return;
    }
  });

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
