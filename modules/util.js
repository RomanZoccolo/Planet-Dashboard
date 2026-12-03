(function () {
  "use strict";

  const MIN_YEAR = -9999;
  const MAX_YEAR = 2026;
  const RECENT_START_YEAR = 1850;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function lang() {
    var i18n = window.PlanetMini && window.PlanetMini.i18n;
    return i18n ? i18n.getLang() : "en";
  }
  function locale() { return lang() === "ru" ? "ru-RU" : "en-US"; }
  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }

  // astronomical numbering: year 0 == 1 BCE
  function formatYear(year) {
    const loc = locale();
    if (year < 0) return (Math.abs(year) + 1).toLocaleString(loc) + (lang() === "ru" ? " до н. э." : " BCE");
    if (year === 0) return lang() === "ru" ? "1 до н. э." : "1 BCE";
    return String(year) + (lang() === "ru" ? " год" : "");
  }

  function axisYear(year) {
    const loc = locale();
    if (year < 0) return (Math.abs(year) + 1).toLocaleString(loc) + (lang() === "ru" ? " до н. э." : " BCE");
    if (year === 0) return lang() === "ru" ? "1 до н. э." : "1 BCE";
    return String(year);
  }

  function shortYear(year) {
    const loc = locale();
    if (year === 0) return lang() === "ru" ? "1 до н. э." : "1 BCE";
    if (year < 0) {
      const value = Math.abs(year) + 1;
      if (value >= 1000) {
        return (value / 1000).toLocaleString(loc, { maximumFractionDigits: 1 }) + "k";
      }
      return String(value);
    }
    return String(year);
  }

  function populationText(value) {
    const loc = locale();
    const ru = lang() === "ru";
    if (value >= 1e9) return (value / 1e9).toLocaleString(loc, { maximumFractionDigits: 2 }) + (ru ? " млрд чел." : "B people");
    if (value >= 1e6) return (value / 1e6).toLocaleString(loc, { maximumFractionDigits: 1 }) + (ru ? " млн чел." : "M people");
    if (value >= 1e3) return Math.round(value / 1e3).toLocaleString(loc) + (ru ? " тыс. чел." : "K people");
    return Math.round(value).toLocaleString(loc) + (ru ? " чел." : " people");
  }

  function compactPopulation(value) {
    const loc = locale();
    const ru = lang() === "ru";
    if (value >= 1e9) return (value / 1e9).toLocaleString(loc, { maximumFractionDigits: 2 }) + (ru ? " млрд" : "B");
    if (value >= 1e6) return (value / 1e6).toLocaleString(loc, { maximumFractionDigits: 0 }) + (ru ? " млн" : "M");
    if (value >= 1e3) return Math.round(value / 1e3).toLocaleString(loc) + (ru ? " тыс." : "K");
    return Math.round(value).toLocaleString(loc);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  window.PlanetUtil = {
    MIN_YEAR,
    MAX_YEAR,
    RECENT_START_YEAR,
    clamp,
    lang,
    locale,
    t,
    formatYear,
    axisYear,
    shortYear,
    populationText,
    compactPopulation,
    lerp,
    smoothstep
  };
})();
