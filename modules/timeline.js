(function () {
  "use strict";

  const MIN_YEAR = -10000;
  const ZOOM_YEAR = 1850;
  const MAX_YEAR = 2026;

  // timeline ticks carried over from the globe project
  const FULL_TICKS = [-9999, -7500, -5000, -2500, 0, 1000, 2026];
  const RECENT_TICKS = [1850, 1900, 1950, 2000, 2026];

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }
  function locale() { return lang() === "ru" ? "ru-RU" : "en-US"; }

  function yearLabel(year) {
    const y = Math.round(year);
    const fmt = Math.abs(y).toLocaleString(locale());
    if (lang() === "ru") return y < 0 ? fmt + " до н. э." : String(y);
    return y < 0 ? fmt + " BCE" : String(y);
  }
  function yearLabelFull(year) {
    const y = Math.round(year);
    const fmt = Math.abs(y).toLocaleString(locale());
    if (lang() === "ru") return y < 0 ? fmt + " год до н. э." : String(y) + " год";
    return y < 0 ? fmt + " BCE" : String(y);
  }
  // compact tick label, e.g. 10k / 7.5k / 5k / 2.5k (ru-RU prints "2,5k", en prints "2.5k")
  function shortYear(year) {
    const ru = lang() === "ru";
    if (year === 0) return ru ? "1 до н. э." : "1 BCE";
    if (year < 0) {
      const value = Math.abs(year) + 1;
      if (value >= 1000) {
        return (value / 1000).toLocaleString(locale(), { maximumFractionDigits: 1 }) + "k";
      }
      return String(value);
    }
    return String(year);
  }

  function createTimeline(onChange, options) {
    options = options || {};
    const slider = document.getElementById("timeSlider");
    const selectedDate = document.getElementById("selectedDate");
    const rangeLabel = document.getElementById("timelineRangeLabel");
    const startLabel = document.getElementById("timelineStartLabel");
    const endLabel = document.getElementById("timelineEndLabel");
    const progress = document.getElementById("rangeProgress");
    const playButton = document.getElementById("playButton");
    const playIcon = document.getElementById("playIcon");
    const zoomButton = document.getElementById("zoomButton");
    const zoomPlus = document.getElementById("zoomPlus");
    const zoomMinus = document.getElementById("zoomMinus");
    const ticksElement = document.getElementById("timelineTicks");

    // First launch: subtle invite shine for play/zoom.
    try {
      const inviteKey = "planet-invite-shine-v1";
      if (!localStorage.getItem(inviteKey)) {
        [playButton, zoomButton].forEach(btn => { if (btn) btn.classList.add("invite-shine"); });
        localStorage.setItem(inviteKey, "1");
        setTimeout(() => {
          [playButton, zoomButton].forEach(btn => { if (btn) btn.classList.remove("invite-shine"); });
        }, 3000);
      }
    } catch (_) {}

    let year = MAX_YEAR;
    let zoomed = false;
    let timer = null;
    let autoZoom = options.autoZoom !== false;
    const subscribers = [];

    let animatedViewStart = MIN_YEAR;
    let zoomAnimFrame = 0;
    let zoomAnimStart = 0;
    let zoomAnimFrom = MIN_YEAR;
    let zoomAnimTo = MIN_YEAR;
    let zoomAnimDuration = 700;

    function targetViewStart() { return zoomed ? ZOOM_YEAR : MIN_YEAR; }
    function viewStartYear() { return animatedViewStart; }
    function range() { return { start: viewStartYear(), end: MAX_YEAR }; }

    // ---- ticks (carried over from the globe project) ----
    function renderTicks() {
      if (!ticksElement) return;
      const start = viewStartYear();
      const span = MAX_YEAR - start;
      if (!(span > 0)) { ticksElement.innerHTML = ""; return; }
      const useRecent = start > -2000;
      const ticks = useRecent ? RECENT_TICKS : FULL_TICKS;
      ticksElement.innerHTML = "";
      ticks.forEach((tickYear, index) => {
        const fraction = (tickYear - start) / span;
        if (fraction < -0.01 || fraction > 1.01) return;
        const tick = document.createElement("span");
        tick.className = "timeline-tick";
        if (index === 0) tick.classList.add("first");
        if (index === ticks.length - 1) tick.classList.add("last");
        tick.style.left = (Math.max(0, Math.min(1, fraction)) * 100) + "%";
        const line = document.createElement("i");
        const label = document.createElement("b");
        label.textContent = shortYear(tickYear);
        tick.appendChild(line);
        tick.appendChild(label);
        ticksElement.appendChild(tick);
      });
    }

    function publish() {
      const visible = range();
      const span = visible.end - visible.start || 1;
      const fraction = (year - visible.start) / span;
      selectedDate.textContent = yearLabelFull(year);
      rangeLabel.textContent = yearLabel(Math.round(visible.start)) + " — " + yearLabel(MAX_YEAR);
      startLabel.textContent = visible.start >= ZOOM_YEAR - 200 ? "1850" : (lang() === "ru" ? "10k до н. э." : "10k BCE");
      endLabel.textContent = String(MAX_YEAR);
      slider.min = "0";
      slider.max = "1000";
      slider.value = String(Math.round(Math.max(0, Math.min(1, fraction)) * 1000));
      slider.setAttribute("aria-label", (lang() === "ru" ? "Выбрать год от " : "Select year from ") + yearLabel(Math.round(visible.start)) + (lang() === "ru" ? " до " : " to ") + MAX_YEAR);
      progress.style.width = (Math.max(0, Math.min(1, fraction)) * 100) + "%";
      zoomButton.setAttribute("aria-pressed", String(zoomed));
      zoomButton.setAttribute("aria-label", zoomed ? t("timeline.zoomOut") : t("timeline.zoomIn"));
      zoomButton.title = zoomed ? t("timeline.zoomOut") : t("timeline.zoomIn");
      zoomPlus.style.display = zoomed ? "none" : "";
      zoomMinus.style.display = zoomed ? "" : "none";
      renderTicks();
      const state = { year, zoomed, range: visible };
      onChange(state);
      subscribers.forEach(fn => { try { fn(state); } catch (_) {} });
    }

    function yearFromSlider(position) {
      const fraction = Math.max(0, Math.min(1, Number(position) / 1000));
      const start = viewStartYear();
      return start + fraction * (MAX_YEAR - start);
    }

    function setYear(value) {
      year = Math.round(clamp(value, viewStartYear(), MAX_YEAR));
      publish();
    }

    function updatePlayButton(playing) {
      playButton.classList.toggle("playing", playing);
      playButton.setAttribute("aria-label", playing ? t("timeline.pause") : t("timeline.play"));
      playButton.title = playing ? t("timeline.pause") : t("timeline.play");
      playIcon.setAttribute("d", playing
        ? "M5 3.5h3v11H5zM10 3.5h3v11h-3z"
        : "M5 3.5 14 9l-9 5.5z");
    }

    function stopPlayback() {
      if (timer !== null) window.clearInterval(timer);
      timer = null;
      updatePlayButton(false);
    }

    function stopZoomAnimation() {
      if (zoomAnimFrame) {
        cancelAnimationFrame(zoomAnimFrame);
        zoomAnimFrame = 0;
      }
    }

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function stepZoomAnimation(now) {
      const t = Math.min(1, (now - zoomAnimStart) / zoomAnimDuration);
      const eased = easeInOutCubic(t);
      animatedViewStart = zoomAnimFrom + (zoomAnimTo - zoomAnimFrom) * eased;
      if (year < animatedViewStart) year = Math.round(animatedViewStart);
      publish();
      if (t < 1) {
        zoomAnimFrame = requestAnimationFrame(stepZoomAnimation);
      } else {
        zoomAnimFrame = 0;
        animatedViewStart = zoomAnimTo;
        if (year < animatedViewStart) year = Math.round(animatedViewStart);
        publish();
      }
    }

    function animateZoom(toZoomed, duration) {
      const nextZoomed = !!toZoomed;
      const to = nextZoomed ? ZOOM_YEAR : MIN_YEAR;
      if (zoomed === nextZoomed && Math.abs(animatedViewStart - to) < 0.5 && !zoomAnimFrame) {
        return;
      }
      zoomed = nextZoomed;
      stopZoomAnimation();
      zoomAnimFrom = animatedViewStart;
      zoomAnimTo = to;
      zoomAnimDuration = typeof duration === "number" ? duration : 700;
      if (zoomed && year < ZOOM_YEAR) year = ZOOM_YEAR;
      if (Math.abs(zoomAnimFrom - zoomAnimTo) < 0.5) {
        animatedViewStart = zoomAnimTo;
        if (year < animatedViewStart) year = Math.round(animatedViewStart);
        publish();
        return;
      }
      zoomAnimStart = performance.now();
      zoomAnimFrame = requestAnimationFrame(stepZoomAnimation);
    }

    function startPlaybackInterval() {
      if (timer !== null) window.clearInterval(timer);
      const step = zoomed ? 1 : 10;
      const interval = zoomed ? 110 : 55;
      timer = window.setInterval(function () {
        if (year >= MAX_YEAR) {
          stopPlayback();
          return;
        }
        const nextYear = Math.min(MAX_YEAR, year + step);
        if (autoZoom && !zoomed && year < ZOOM_YEAR && nextYear >= ZOOM_YEAR) {
          year = nextYear;
          publish();
          animateZoom(true, 800);
          startPlaybackInterval();
          return;
        }
        year = nextYear;
        publish();
      }, interval);
    }

    function startPlayback() {
      if (year >= MAX_YEAR) {
        if (autoZoom && !zoomed) {
          year = MIN_YEAR;
        } else {
          year = Math.round(viewStartYear());
        }
      }
      startPlaybackInterval();
      updatePlayButton(true);
      publish();
    }

    function togglePlayback() {
      if (timer !== null) stopPlayback();
      else startPlayback();
    }

    function toggleZoom() {
      stopPlayback();
      animateZoom(!zoomed);
    }

    slider.addEventListener("input", function () {
      stopPlayback();
      year = Math.round(clamp(yearFromSlider(slider.value), viewStartYear(), MAX_YEAR));
      publish();
    });
    playButton.addEventListener("click", togglePlayback);
    zoomButton.addEventListener("click", toggleZoom);
    window.addEventListener("beforeunload", function () { stopPlayback(); stopZoomAnimation(); }, { once: true });

    animatedViewStart = targetViewStart();
    publish();

    const api = {
      setYear: setYear,
      getYear: function () { return year; },
      getState: function () { return { year: year, zoomed: zoomed, range: range() }; },
      setAutoZoom: function (value) { autoZoom = !!value; },
      // auto-zoom support (parity with cards-only experiment; used for economy screen + auto-zoom for economy)
      setZoomed: function (value) { animateZoom(!!value); },
      isZoomed: function () { return zoomed; },
      getAutoZoom: function () { return autoZoom; },
      subscribe: function (fn) { if (typeof fn === "function") subscribers.push(fn); },
      refreshLang: function () {
        updatePlayButton(timer !== null);
        publish();
      }
    };
    if (window.PlanetMini && window.PlanetMini.i18n) window.PlanetMini.i18n.onChange(api.refreshLang);
    return api;
  }

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.timeline = { init: createTimeline, constants: { MIN_YEAR, ZOOM_YEAR, MAX_YEAR, FULL_TICKS, RECENT_TICKS } };
})();
