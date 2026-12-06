(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const util = window.PlanetUtil;

  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }

  const state = {
    currentYear: util.MAX_YEAR,
    lastRenderedYear: null,
    mapError: false,
    globe: null,
    cities: null,
    extinctions: null,
    civilizations: null,
    meteors: null,
    lists: null,
    ready: false,
    currentScreen: "ecology",
    autoRotate: 0,        // 0 = off, (0..2]; 1 = very slow, 2 = slow
    dragging: false,
    focusActive: false
  };

  function cityWord(count) {
    if (lang() === "ru") {
      const lastTwo = count % 100;
      const last = count % 10;
      if (last === 1 && lastTwo !== 11) return t("globe.city.one");
      if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return t("globe.city.many.ru.2-4");
      return t("globe.city.many");
    }
    return count === 1 ? t("globe.city.one") : t("globe.city.many");
  }

  function forestLabel(forest) {
    if (!forest) return t("globe.noData");
    if (lang() === "en" && forest.labelEn) return forest.labelEn;
    return forest.label || forest.labelEn || t("globe.noData");
  }

  function updateCaption() {
    if (!state.globe) return;
    const stats = state.cities.getStats();
    const locale = lang() === "ru" ? "ru-RU" : "en-US";
    const count = stats.count.toLocaleString(locale);
    const forest = state.globe.getForest();
    const fl = forestLabel(forest);
    const momentEl = $("globeMoment");
    if (momentEl) momentEl.textContent = t("globe.slice") + " " + util.formatYear(state.currentYear) + " · " + t("globe.forest") + " " + fl;
    const citiesEl = $("globeCities");
    if (!citiesEl) return;
    if (state.mapError) {
      citiesEl.textContent = t("globe.mapNotLoaded");
      return;
    }
    if (!stats.count) {
      citiesEl.textContent = t("globe.noCities");
    } else {
      citiesEl.textContent = count + " " + cityWord(stats.count) + " · " + util.compactPopulation(stats.population);
    }
    citiesEl.title = t("globe.populationSum.title") + " " + util.populationText(stats.population);
  }

  let selectedCity = null;
  let selectedKind = null; // "city" | "ice" | null

  function hidePopover() {
    selectedCity = null;
    selectedKind = null;
    const pop = $("globePopover");
    if (pop) pop.hidden = true;
  }

  function showPopover(title, text, meta) {
    $("popoverTitle").textContent = title;
    $("popoverText").textContent = text;
    $("popoverMeta").textContent = meta;
    $("globePopover").hidden = false;
  }

  function renderCityPopover(city, population) {
    const modern = city.m !== null && state.currentYear >= city.m;
    const source = modern ? t("globe.source.un") : t("globe.source.reba");
    const lastYear = city.s[city.s.length - 1][0];
    const extrapolated = state.currentYear > lastYear;
    const value = util.populationText(population);
    showPopover(
      city.n,
      extrapolated
        ? value + " · " + t("globe.lastEstimate") + " " + util.formatYear(lastYear)
        : value + " · " + util.formatYear(state.currentYear),
      (city.c ? city.c + " · " : "") + source
    );
  }

  function showCityPopover(dot) {
    selectedKind = "city";
    selectedCity = dot.city;
    renderCityPopover(dot.city, dot.population);
  }

  function renderIcePopover() {
    const ice = state.globe.getIce();
    const sea = state.globe.getSeaLevel();
    const slice = ice
      ? (ice.ka === 0 ? t("globe.ice.near1950") : ice.ka + " " + t("globe.ice.ka"))
      : t("globe.noData");
    const sign = sea > 0 ? "+" : "";
    const locale = lang() === "ru" ? "ru-RU" : "en-US";
    showPopover(
      t("globe.ice.title"),
      t("globe.ice.body"),
      t("globe.ice.slice") + " " + slice + " · " + t("globe.seaLevel") + " " + sign + sea.toLocaleString(locale, { maximumFractionDigits: 1 }) + " " + t("globe.seaLevel.unit")
    );
  }

  function showIcePopover() {
    selectedKind = "ice";
    selectedCity = null;
    renderIcePopover();
  }

  function refreshPopover() {
    const pop = $("globePopover");
    if (!pop || pop.hidden) return;
    if (selectedKind === "ice") {
      renderIcePopover();
      return;
    }
    if (selectedKind === "city" && selectedCity) {
      const visible = state.cities.getVisible ? state.cities.getVisible() : [];
      const dot = visible.find(d => d.city === selectedCity);
      if (dot) {
        renderCityPopover(selectedCity, dot.population);
      } else {
        // City is outside the visible range for this year.
        const firstYear = selectedCity.s[0] ? selectedCity.s[0][0] : null;
        const last = selectedCity.s[selectedCity.s.length - 1];
        if (firstYear !== null && state.currentYear < firstYear) {
          hidePopover();
        } else if (last) {
          // Past the last data point / fade-out window: keep the card with the last known value.
          renderCityPopover(selectedCity, last[1]);
        }
      }
    }
  }

  function update(year) {
    if (!state.globe) return;
    state.lastRenderedYear = year;
    state.currentYear = year;

    state.globe.setYear(year);
    state.cities.draw(year);
    state.extinctions.draw(year);
    state.civilizations.draw(year);
    if (state.lists) state.lists.render(year);

    // Keep the selected card open during playback; refresh its values for the new year.
    refreshPopover();

    updateCaption();
  }

  function refresh() {
    update(state.currentYear);
    updateCaption();
  }

  // ---- focus line / rotate-to-object on hover ----
  let focusTarget = null; // { lat, lon, kind, el }
  let focusRaf = 0;
  let focusAnim = null;
  let focusLineVisible = false;

  function easeInOutCubic(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3) / 2; }

  function shortestAngleDelta(from, to) {
    let d = to - from;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function stopFocusAnim() {
    if (focusRaf) { cancelAnimationFrame(focusRaf); focusRaf = 0; }
    focusAnim = null;
  }

  function hideFocusLine() {
    const svg = $("globeFocusLine");
    if (svg) svg.classList.remove("is-visible");
    focusLineVisible = false;
  }

  function globePointToStage(lat, lon) {
    if (!state.globe) return null;
    const p = state.globe.project(lat, lon);
    const canvas = $("globe");
    const stage = $("globeStage");
    if (!canvas || !stage) return null;
    const crect = canvas.getBoundingClientRect();
    const srect = stage.getBoundingClientRect();
    return {
      x: crect.left - srect.left + (p.x / state.globe.size) * crect.width,
      y: crect.top - srect.top + (p.y / state.globe.size) * crect.height,
      z: p.z
    };
  }

  function getDetailAnchor(el, kind) {
    if (!el) return null;
    const detail = el.querySelector(".globe-list-detail");
    if (!detail) return null;
    const rect = detail.getBoundingClientRect();
    const stage = $("globeStage");
    if (!stage || (rect.width === 0 && rect.height === 0)) return null;
    const srect = stage.getBoundingClientRect();
    const y = rect.top - srect.top + rect.height / 2;
    // Longlived (left panel): line goes to the right, toward planet. Civilization (right): to the left.
    const x = (kind === "history")
      ? (rect.left - srect.left)
      : (rect.right - srect.left);
    return { x, y };
  }

  function updateFocusLine() {
    const svg = $("globeFocusLine");
    const line = $("globeFocusLinePath");
    if (!focusTarget || !svg || !line || !state.globe) { hideFocusLine(); return; }
    const anchor = getDetailAnchor(focusTarget.el, focusTarget.kind);
    const pt = globePointToStage(focusTarget.lat, focusTarget.lon);
    if (!anchor || !pt || pt.z <= 0.02) { hideFocusLine(); return; }
    line.setAttribute("x1", anchor.x.toFixed(1));
    line.setAttribute("y1", anchor.y.toFixed(1));
    line.setAttribute("x2", pt.x.toFixed(1));
    line.setAttribute("y2", pt.y.toFixed(1));
    svg.classList.add("is-visible");
    focusLineVisible = true;
  }

  function targetYawFor(latDeg, lonDeg, kind) {
    const lat = latDeg * Math.PI / 180;
    const lon = lonDeg * Math.PI / 180;
    // Slightly right of center for longlived (left panel) / slightly left for civilization (right panel)
    const offset = kind === "history" ? -0.18 : 0.18;
    const cosLat = Math.max(0.2, Math.cos(lat));
    const sinTarget = Math.max(-0.85, Math.min(0.85, offset / cosLat));
    return lon - Math.asin(sinTarget);
  }

  function animateYawTo(targetYaw) {
    if (!state.globe) return;
    stopFocusAnim();
    const from = state.globe.getYaw();
    const delta = shortestAngleDelta(from, targetYaw);
    const dist = Math.abs(delta);
    if (dist < 0.0005) {
      updateFocusLine();
      return;
    }
    const duration = Math.max(450, Math.min(1400, 450 + dist * 350));
    const start = performance.now();
    focusAnim = { from, to: from + delta, start, duration };
    const step = (now) => {
      if (!focusAnim || !state.globe) return;
      const t = Math.min(1, (now - focusAnim.start) / focusAnim.duration);
      const e = easeInOutCubic(t);
      state.globe.setYaw(focusAnim.from + (focusAnim.to - focusAnim.from) * e);
      state.globe.draw();
      if (state.cities) state.cities.draw(state.currentYear);
      updateFocusLine();
      if (t < 1) {
        focusRaf = requestAnimationFrame(step);
      } else {
        focusAnim = null;
        focusRaf = 0;
        updateFocusLine();
      }
    };
    focusRaf = requestAnimationFrame(step);
  }

  function handleListHover(item, kind, el) {
    if (!item || typeof item.lat !== "number" || typeof item.lon !== "number") return;
    focusTarget = { lat: item.lat, lon: item.lon, kind: kind, el: el };
    state.focusActive = true;
    const targetYaw = targetYawFor(item.lat, item.lon, kind);
    animateYawTo(targetYaw);
    // draw line after layout/hover CSS applies
    requestAnimationFrame(() => updateFocusLine());
  }

  function handleListLeave(item, kind, el) {
    // only clear if leaving the current target
    if (focusTarget && focusTarget.el === el) {
      focusTarget = null;
      state.focusActive = false;
      stopFocusAnim();
      hideFocusLine();
    }
  }

  function init(options) {
    options = options || {};
    const canvas = $("globe");
    if (!canvas) return state;

    state.globe = window.PlanetGlobe.create({
      canvas,
      atmosphere: $("atmosphere")
    });

    state.cities = window.PlanetCities.create({
      canvas: $("cityDots"),
      globe: state.globe,
      data: window.CITY_DATA
    });

    const savedExt = window.PlanetExtinctions.readSavedExtinctions ? window.PlanetExtinctions.readSavedExtinctions() : null;
    state.extinctions = window.PlanetExtinctions.create({
      container: $("extinctionsPanel"),
      // saved user edits (localStorage, admin) take precedence over data/extinctions.js
      data: Array.isArray(savedExt) ? savedExt : window.EXTINCTION_DATA
    });

    state.civilizations = window.PlanetCivilizations.create({
      container: $("civilizationsPanel"),
      // saved user edits (localStorage) take precedence over data/civilizations.js
      data: window.PlanetCivilizations.loadInitial()
    });

    state.meteors = window.PlanetMeteors.create({
      canvas: $("meteorCanvas"),
      globe: state.globe,
      data: window.METEOR_DATA,
      labelContainer: $("extinctionsPanel")
    });
    // Meteors temporarily disabled (as in the source globe project).
    state.meteors.clear();
    const meteorCanvas = $("meteorCanvas");
    if (meteorCanvas) meteorCanvas.style.display = "none";

    state.lists = window.PlanetGlobeLists.create({
      longlivedContainer: $("longlivedPanel"),
      historyContainer: $("historyPanel"),
      onHover: handleListHover,
      onLeave: handleListLeave
    });

    // popover + drag interactions
    const popoverClose = $("popoverClose");
    if (popoverClose) popoverClose.addEventListener("click", hidePopover);

    let drag = null;
    let dragFrame = 0;

    function requestDragDraw() {
      if (dragFrame) return;
      dragFrame = requestAnimationFrame(() => {
        dragFrame = 0;
        state.globe.draw();
        state.cities.draw(state.currentYear);
      });
    }

    canvas.addEventListener("pointerdown", event => {
      hidePopover();
      focusTarget = null;
      state.focusActive = false;
      stopFocusAnim();
      hideFocusLine();
      state.dragging = true;
      drag = {
        x: event.clientX,
        y: event.clientY,
        moved: false,
        startedOnIce: state.globe.hitIce(event.clientX, event.clientY)
      };
      canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener("pointermove", event => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (dx !== 0) {
        const width = Math.max(180, canvas.getBoundingClientRect().width);
        state.globe.setYaw(state.globe.getYaw() - dx / width * Math.PI);
        requestDragDraw();
      }
    });

    canvas.addEventListener("pointerup", event => {
      if (drag && !drag.moved) {
        const dot = state.cities.hitTest(event.clientX, event.clientY);
        if (dot) showCityPopover(dot);
        else if (drag.startedOnIce) showIcePopover();
      }
      drag = null;
      state.dragging = false;
    });

    canvas.addEventListener("pointercancel", () => { drag = null; state.dragging = false; });

    // info panel
    const infoPanel = $("infoPanel");
    const infoButton = $("infoButton");
    const infoClose = $("infoClose");
    function setInfoOpen(open) {
      if (!infoPanel || !infoButton) return;
      infoPanel.hidden = !open;
      infoButton.setAttribute("aria-expanded", String(open));
    }
    if (infoButton) infoButton.addEventListener("click", () => setInfoOpen(infoPanel.hidden));
    if (infoClose) infoClose.addEventListener("click", () => setInfoOpen(false));
    document.addEventListener("pointerdown", event => {
      if (!infoPanel || infoPanel.hidden) return;
      if (infoPanel.contains(event.target) || (infoButton && infoButton.contains(event.target))) return;
      setInfoOpen(false);
    });
    window.addEventListener("keydown", event => {
      if (event.key === "Escape" && infoPanel && !infoPanel.hidden) {
        event.preventDefault();
        setInfoOpen(false);
      }
    });

    // language change: re-render caption + visible items + globe
    if (window.PlanetMini && window.PlanetMini.i18n) {
      window.PlanetMini.i18n.onChange(() => refresh());
    }

    state.ready = true;
    startAutoRotate();
    state.globe.load()
      .then(() => {
        state.globe.setYear(state.currentYear);
        state.globe.draw();
        state.cities.draw(state.currentYear);
      })
      .catch(() => {
        state.mapError = true;
        const momentEl = $("globeMoment");
        if (momentEl) momentEl.textContent = t("globe.mapNotLoaded");
      });

    return state;
  }

  // slow automatic rotation; speed 0 (off) .. 2. 1 = very slow, 2 = slow.
  let autoRotateRaf = 0;
  let autoRotateLast = 0;
  const AUTO_ROTATE_BASE_RAD_PER_MS = 0.00012; // ~0.12 rad/s at speed=1 (very slow)

  function startAutoRotate() {
    if (autoRotateRaf) return;
    autoRotateLast = 0;
    autoRotateRaf = requestAnimationFrame(autoRotateStep);
  }
  function autoRotateStep(ts) {
    if (autoRotateRaf === 0) return;
    const dt = autoRotateLast ? Math.min(64, ts - autoRotateLast) : 16;
    autoRotateLast = ts;
    if (state.autoRotate > 0 && !state.dragging && !state.focusActive && state.globe && state.ready) {
      const speed = Math.max(0, Math.min(2, Number(state.autoRotate) || 0));
      if (speed > 0) {
        state.globe.setYaw(state.globe.getYaw() + speed * AUTO_ROTATE_BASE_RAD_PER_MS * dt);
        state.globe.draw();
        if (state.cities) state.cities.draw(state.currentYear);
      }
    }
    autoRotateRaf = requestAnimationFrame(autoRotateStep);
  }
  function setAutoRotate(value) {
    const n = Number(value);
    state.autoRotate = Number.isFinite(n) ? Math.max(0, Math.min(2, n)) : 0;
    if (state.autoRotate > 0) startAutoRotate();
  }

  window.PlanetGlobeApp = { init, update, refresh, setAutoRotate, state };
})();
