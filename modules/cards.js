(function () {
  "use strict";

  const DATA = window.PLANET_DATA;
  const CHEMISTRY = window.EARTH_CHEMISTRY;
  const LAND = window.LAND_DATA.series;
  const LAND_AREA_HA = 13037000000;

  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }
  function nf(opts) { return new Intl.NumberFormat(lang() === "ru" ? "ru-RU" : "en-US", opts); }
  function num(v) { return nf({ maximumFractionDigits: 2 }).format(v); }
  function dec2(v) { return nf({ minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v); }

  function nearest(rows, year) {
    if (!rows || !rows.length) return null;
    let result = rows[0];
    for (const row of rows) { if (Math.abs(row.year - year) < Math.abs(result.year - year)) result = row; }
    return result;
  }
  function latestAtOrBefore(rows, year) {
    for (let i = rows.length - 1; i >= 0; i -= 1) { if (rows[i].year <= year) return rows[i]; }
    return null;
  }
  function observationYear(year) {
    const formatted = Math.abs(year).toLocaleString(lang() === "ru" ? "ru-RU" : "en-US");
    if (lang() === "ru") return year < 0 ? formatted + " до н. э." : formatted + " н. э.";
    return year < 0 ? formatted + " BCE" : String(year) + " CE";
  }
  function populationValue(value) {
    if (lang() === "ru") return value >= 1e9 ? dec2(value/1e9)+" млрд чел." : dec2(value/1e6)+" млн чел.";
    return value >= 1e9 ? dec2(value/1e9)+"B people" : dec2(value/1e6)+"M people";
  }
  function hectaresValue(value) {
    if (lang() === "ru") return dec2(value / 1e9) + " млрд га";
    return dec2(value / 1e9) + "B ha";
  }
  function readCard(root, key) { return root.querySelector('[data-card="' + key + '"]'); }
  function setReading(card, value, meta, badge) {
    if (!card) return;
    card.querySelector("[data-value]").textContent = value;
    card.querySelector("[data-meta]").textContent = meta;
    const badgeElement = card.querySelector("[data-badge]");
    if (badge) { badgeElement.textContent = badge; badgeElement.hidden = false; }
    else { badgeElement.hidden = true; }
  }

  function renderLand(card, year) {
    if (!card) return;
    const row = nearest(LAND, year);
    if (!row) return;
    const agriculture = row.cropland_ha + row.grazing_ha;
    const built = row.built_up_ha;
    const remaining = Math.max(0, LAND_AREA_HA - agriculture - built);
    const meta = lang() === "ru" ? observationYear(row.year) + " · пашня + выпас · HYDE 3.5" : observationYear(row.year) + " · cropland + grazing · HYDE 3.5";
    setReading(card, hectaresValue(agriculture), meta, "≈");
    const shares = { built: built / LAND_AREA_HA, agri: agriculture / LAND_AREA_HA, rest: remaining / LAND_AREA_HA };
    for (const [name, share] of Object.entries(shares)) card.querySelector('[data-land-segment="' + name + '"]').style.width = (share * 100) + "%";
    const builtPct = num(shares.built * 100), agriPct = num(shares.agri * 100), restPct = num(shares.rest * 100);
    const aria = lang() === "ru"
      ? "Площадь суши: застройка " + builtPct + " процентов, пашня и выпас " + agriPct + " процентов, остальная суша (леса, пустыни, тундра, луга и др.) " + restPct + " процентов"
      : "Land area: built-up " + builtPct + "%, cropland and grazing " + agriPct + "%, remaining land (forests, deserts, tundra, grasslands, etc.) " + restPct + "%";
    card.querySelector(".land-share").setAttribute("aria-label", aria);
  }

  function renderNightSky(card, year) {
    if (!card) return;
    const rows = (window.NIGHT_SKY_DATA && window.NIGHT_SKY_DATA.series) || [];
    const row = nearest(rows, year);
    if (!row) return;
    const dark = Math.max(0, Math.min(100, row.dark));
    const polluted = Math.max(0, Math.min(100, 100 - dark));
    const src = row.source ? " · " + row.source : "";
    const meta = observationYear(row.year) + (lang() === "ru" ? " · оценка · суша без Антарктиды" : " · estimate · land excl. Antarctica") + src;
    setReading(card, dec2(dark) + "%", meta, "≈");
    const grad = card.querySelector("[data-night-sky-gradient]");
    if (grad) {
      if (polluted <= 0.05) {
        grad.style.background = "transparent";
      } else if (dark <= 0.05) {
        grad.style.background = "rgba(155,158,150,.5)";
      } else {
        // gradient transition; left side is light-polluted, right side reveals dark sky
        const blend = 8; // percent width of gradient blend
        const a = Math.max(0, polluted - blend / 2);
        const b = Math.min(100, polluted + blend / 2);
        grad.style.background = "linear-gradient(to right, rgba(155,158,150,.5) 0%, rgba(155,158,150,.5) " + a.toFixed(2) + "%, rgba(24,35,52,0) " + b.toFixed(2) + "%, rgba(24,35,52,0) 100%)";
      }
    }
    const aria = lang() === "ru"
      ? "Ночное небо: засвеченное " + dec2(polluted) + " процентов, тёмное " + dec2(dark) + " процентов территории суши"
      : "Night sky: light-polluted " + dec2(polluted) + "%, dark " + dec2(dark) + "% of land area";
    card.querySelector(".land-share").setAttribute("aria-label", aria);
  }


  function _latest(series, year){ return latestAtOrBefore(series || [], year); }
  function _nearest(series, year){ return nearest(series || [], year); }
  function cardAlarmLevel(key, year) {
    // Conservative alarm levels (glow intensity): 1 = mild, 2 = strong, 3 = critical.
    // Priority follows planetary-system risk (CO2 highest), not "all pollutants equally".
    const D = window.PLANET_DATA || {};
    const C = window.EARTH_CHEMISTRY || {};
    switch(key) {
      case "co2": { const r=_latest(C.co2, year); if(!r) return 0; const v=r.value;
        if (v >= 420) return 3; if (v >= 400) return 2; if (v >= 350) return 1; return 0; }
      case "climate": { const rows=(D.climate||[]).filter(d=>!d.forecast); const r=_nearest(rows.length?rows:D.climate, year); if(!r) return 0; const v=r.anomaly;
        if (v >= 1.5) return 2; if (v >= 1.0) return 1; return 0; }
      case "biosphere": { const lpi=_latest(D.lpi, year); if(!lpi) return 0; const change=(lpi.central-1)*100;
        if (change <= -60) return 2; if (change <= -40) return 1; return 0; }
      case "methane": { const r=_latest(C.methane, year); if(!r) return 0; const v=r.value;
        if (v >= 1850) return 1; return 0; }
      case "forestCover": { const r=_latest(C.forestCover, year); if(!r) return 0; const v=r.value;
        if (v <= 32) return 1; return 0; }
      case "extinctionRate": { const r=_latest((window.EXTINCTION_RATE_DATA&&window.EXTINCTION_RATE_DATA.series)||[], year); if(!r) return 0; const v=r.value;
        if (v >= 100) return 1; return 0; }
      case "land": { const land = _nearest((window.LAND_DATA||[]), year); if(!land) return 0;
        const used = (land.cropland_ha + land.grazing_ha + land.built_up_ha) / 13000000000 * 100;
        if (used >= 50) return 1; return 0; }
      case "oceanPh": { const r=_latest(C.oceanPh, year); if(!r) return 0; const v=r.value;
        if (v <= 8.05) return 1; return 0; }
      default: return 0;
    }
  }
  function cardWarningType(key, year) {
    const D = window.PLANET_DATA || {};
    const C = window.EARTH_CHEMISTRY || {};
    const P = window.POLLUTION_DATA || {};
    function jerk(series, getter){
      const rows=(series||[]).filter(r=>Number.isFinite(getter(r)) && r.year<=year).slice(-5);
      if(rows.length<4) return 0;
      const ys=rows.map(r=>r.year), vs=rows.map(getter), n=vs.length;
      const d1p=(vs[n-3]-vs[n-4])/Math.max(1,(ys[n-3]-ys[n-4]));
      const d1a=(vs[n-2]-vs[n-3])/Math.max(1,(ys[n-2]-ys[n-3]));
      const d1b=(vs[n-1]-vs[n-2])/Math.max(1,(ys[n-1]-ys[n-2]));
      return (d1b-d1a) - (d1a-d1p);
    }
    switch(key) {
      case "climate": { const r=_nearest(D.climate, year); if(!r) return null;
        if (r.anomaly >= 1.0 && jerk((D.climate||[]).filter(d=>!d.forecast), d=>d.anomaly) > 0.0001) return 'jerk-up';
        if (r.anomaly >= 1.2) return 'high'; return null; }
      case "seaLevel": { const r=_latest(D.seaLevel, year); if(!r) return null;
        const rows=(D.seaLevel||[]).filter(d=>Number.isFinite(d.level_m));
        if (r.level_m >= 0.05 && jerk(rows, d=>d.level_m) > 0.000002) return 'jerk-up';
        if (r.level_m >= 0.15) return 'high'; return null; }
      case "co2": { const r=_latest(C.co2, year); if(!r) return null; if (r.value >= 420) return 'high'; return null; }
      case "oceanPh": { const r=_latest(C.oceanPh, year); if(!r) return null; if (r.value <= 8.05) return 'high'; return null; }
      case "biosphere": { const lpi=_latest(D.lpi, year); if(!lpi) return null; const change=(lpi.central-1)*100; if (change <= -50) return 'high'; return null; }
      case "extinctionRate": { const r=_latest((window.EXTINCTION_RATE_DATA&&window.EXTINCTION_RATE_DATA.series)||[], year); if(!r) return null; if (r.value >= 100) return 'high'; return null; }
      case "radiationContamination": { const r=_latest(P.radiationCumulativeMt, year); if(!r) return null; if (r.value >= 100) return 'high'; return null; }
      case "iceArea": { const r=_latest(D.iceArea, year); if(!r) return null; if (r.value <= 16) return 'high'; return null; }
      default: return null;
    }
  }
  function ensureWarningEl(card) {
    const reading = card.querySelector('.card-reading');
    if (!reading) return null;
    let el = reading.querySelector('[data-card-warning]');
    if (!el) {
      el = document.createElement('span');
      el.className = 'card-warning';
      el.setAttribute('data-card-warning','');
      el.hidden = true;
      reading.appendChild(el);
    }
    return el;
  }
  function setWarningEl(el, type, durationMs) {
    if (!el) return;
    const dur = Number(durationMs) || 2000;
    const key = type ? (type + '|' + dur) : '';
    if (el.dataset.warnKey === key) return; // already shown for this state
    if (el._warnTimer) { clearTimeout(el._warnTimer); el._warnTimer = null; }
    if (el._warnHideTimer) { clearTimeout(el._warnHideTimer); el._warnHideTimer = null; }

    if (!type) {
      el.dataset.warnKey = '';
      el.dataset.type = '';
      el.classList.remove('is-on');
      el._warnHideTimer = setTimeout(() => { el.hidden = true; el.innerHTML=''; el._warnHideTimer=null; }, 1800);
      return;
    }

    el.dataset.warnKey = key;
    el.dataset.type = type;
    el.hidden = false;
    if (type === 'high') {
      el.innerHTML = '<span class="card-warning-mark">(!)</span>';
    } else if (type === 'jerk-up') {
      el.innerHTML = '<span class="card-warning-needle dir-up" aria-hidden="true"><svg viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="5" y1="14" x2="5" y2="2"/><path d="M3.3 4.3 5 2l1.7 2.3"/><circle cx="5" cy="14" r="0.8" fill="currentColor" stroke="none"/></svg></span>';
    } else if (type === 'jerk-down') {
      el.innerHTML = '<span class="card-warning-needle dir-down" aria-hidden="true"><svg viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="5" y1="14" x2="5" y2="12"/><path d="M3.3 11.7 5 14l1.7-2.3"/><circle cx="5" cy="2" r="0.8" fill="currentColor" stroke="none"/></svg></span>';
    } else {
      el.innerHTML = '';
    }
    // animate in
    el.classList.remove('is-on');
    void el.offsetWidth;
    el.classList.add('is-on');

    // auto-hide after duration (smooth fade-out)
    el._warnTimer = setTimeout(() => {
      el.classList.remove('is-on');
      el._warnTimer = null;
      el._warnHideTimer = setTimeout(() => {
        if (!el.classList.contains('is-on')) { el.hidden = true; el.innerHTML=''; el.dataset.type=''; /* keep warnKey to avoid retrigger until state changes */ }
        el._warnHideTimer = null;
      }, 1800);
    }, dur);
  }
  function setCardAlarm(card, level) {
    const prev = Number(card.dataset.alarmLevel || 0);
    if (prev === level) return;
    card.dataset.alarmLevel = String(level);
    if (card._alarmTimer) { clearTimeout(card._alarmTimer); card._alarmTimer = null; }
    card.classList.remove('card-alarm-1','card-alarm-2','card-alarm-3','card-alarm-on');
    if (level > 0) {
      void card.offsetWidth;
      const cls = level >= 3 ? 'card-alarm-3' : level >= 2 ? 'card-alarm-2' : 'card-alarm-1';
      card.classList.add(cls);
      // fixed duration; gradation is by glow intensity (1/3, 1/2, full)
      card._alarmTimer = setTimeout(() => {
        card.classList.remove('card-alarm-1','card-alarm-2','card-alarm-3','card-alarm-on');
        card._alarmTimer = null;
      }, 1800);
    }
  }

  function renderMetrics(root, year) {
    const population = nearest(DATA.population, year);
    if (population) {
      const meta = population.forecast
        ? observationYear(population.year) + (lang()==="ru" ? " · ООН WPP 2024 · средний прогноз" : " · UN WPP 2024 · medium projection")
        : observationYear(population.year) + (lang()==="ru" ? " · оценка" : " · estimate");
      setReading(readCard(root, "population"), populationValue(population.value), meta, "≈");
    }

    const climate = nearest(DATA.climate, year);
    if (climate) {
      const meta = observationYear(climate.year) + " · " + climate.source + (climate.partial ? (lang()==="ru"?" · янв–окт · предв.":" · Jan–Oct · prelim.") : "");
      setReading(readCard(root, "climate"), (climate.anomaly >= 0 ? "+" : "") + dec2(climate.anomaly) + " °C", meta, "≈");
    }

    renderLand(readCard(root, "land"), year);
    renderNightSky(readCard(root, "nightSky"), year);

    const lpi = latestAtOrBefore(DATA.lpi, year);
    if (lpi) {
      const change = Math.round((lpi.central - 1) * 100);
      setReading(readCard(root, "biosphere"), (change < 0 ? "−" : "+") + Math.abs(change) + "%", t("meta.lpi") + lpi.year, "±");
    } else {
      const land = nearest(LAND, year);
      const baseLand = LAND.find(r => r.year === 1970) || LAND[0];
      if (land && baseLand) {
        const nat = LAND_AREA_HA - land.cropland_ha - land.grazing_ha - land.built_up_ha;
        const baseNat = LAND_AREA_HA - baseLand.cropland_ha - baseLand.grazing_ha - baseLand.built_up_ha;
        const idx = (nat / baseNat) * 100;
        setReading(readCard(root, "biosphere"), Math.round(idx) + "%", t("meta.natural") + observationYear(land.year), "≈");
      } else {
        setReading(readCard(root, "biosphere"), "—", t("meta.noData"));
      }
    }

    const co2 = latestAtOrBefore(CHEMISTRY.co2, year);
    if (co2) {
      let meta;
      if (co2.partial) meta = lang()==="ru" ? "авг 2026 · NOAA GML · тренд" : "Aug 2026 · NOAA GML · trend";
      else if (co2.source === "Bereiter 2015") meta = observationYear(co2.year) + (lang()==="ru"?" · Bereiter 2015 · керны Антарктики":" · Bereiter 2015 · Antarctic cores");
      else if (co2.source === "Law Dome") meta = observationYear(co2.year) + (lang()==="ru"?" · Law Dome · ледяной керн":" · Law Dome · ice core");
      else meta = observationYear(co2.year) + (lang()==="ru"?" · NOAA GML · среднее за год":" · NOAA GML · annual mean");
      setReading(readCard(root, "co2"), dec2(co2.value) + " ppm", meta, co2.source === "Bereiter 2015" ? "±" : "≈");
    } else {
      setReading(readCard(root, "co2"), "—", lang()==="ru"?"данные с ~10 000 г. до н. э.":"data from ~10,000 BCE");
    }

    const methane = latestAtOrBefore(CHEMISTRY.methane, year);
    if (methane) {
      let meta, badge = "≈";
      if (methane.source === "Beck 2018") meta = observationYear(methane.year) + (lang()==="ru"?" · Beck 2018 · ледяные керны":" · Beck 2018 · ice cores");
      else if (methane.source === "interpolated") { meta = observationYear(methane.year) + (lang()==="ru"?" · интерполяция":" · interpolation"); badge = "≈"; }
      else meta = observationYear(methane.year) + (lang()==="ru"?" · NOAA GML · среднее за год":" · NOAA GML · annual mean");
      setReading(readCard(root, "methane"), nf({ maximumFractionDigits: 1 }).format(methane.value) + " ppb", meta, badge);
    } else {
      setReading(readCard(root, "methane"), "—", lang()==="ru"?"данные с ~10 000 г. до н. э.":"data from ~10,000 BCE");
    }

    const n2o = latestAtOrBefore(CHEMISTRY.n2o, year);
    if (n2o) {
      let meta, badge = "≈";
      if (n2o.source === "Azharuddin 2024") { meta = observationYear(n2o.year) + (lang()==="ru"?" · Azharuddin 2024 · SPICE":" · Azharuddin 2024 · SPICE"); badge = Number.isFinite(n2o.sd) ? "±" : "≈"; }
      else if (n2o.source === "Schilt 2014" || n2o.source === "Flückiger 2002" || n2o.source === "Schilt 2010") { meta = observationYear(n2o.year) + (lang()==="ru"?" · "+n2o.source+" · ледяные керны":" · "+n2o.source+" · ice cores"); badge = Number.isFinite(n2o.sd) ? "±" : "≈"; }
      else if (n2o.source === "Law Dome") meta = observationYear(n2o.year) + (lang()==="ru"?" · Law Dome · ледяной керн":" · Law Dome · ice core");
      else meta = observationYear(n2o.year) + (lang()==="ru"?" · NOAA GML · среднее за год":" · NOAA GML · annual mean");
      setReading(readCard(root, "n2o"), nf({ maximumFractionDigits: 2 }).format(n2o.value) + " ppb", meta, badge);
    } else {
      setReading(readCard(root, "n2o"), "—", lang()==="ru"?"данные с ~12 500 г. до н. э.":"data from ~12,500 BCE");
    }

    const forestCover = latestAtOrBefore(CHEMISTRY.forestCover, year);
    if (forestCover) {
      const src = forestCover.source || "LegacyVegetation";
      let meta, badge = "≈";
      if (src === "FAO FRA") {
        meta = observationYear(forestCover.year) + (lang()==="ru" ? " · FAO FRA · доля лесов от суши" : " · FAO FRA · forest share of land");
      } else if (src === "interpolated") {
        meta = observationYear(forestCover.year) + (lang()==="ru" ? " · мост между REVEALS и FAO" : " · bridge between REVEALS and FAO");
      } else if (src.indexOf("LegacyVegetation") !== -1) {
        meta = observationYear(forestCover.year) + " · LegacyVegetation · REVEALS";
      } else {
        meta = observationYear(forestCover.year) + " · " + src;
      }
      setReading(readCard(root, "forestCover"), dec2(forestCover.value) + "%", meta, badge);
    } else {
      setReading(readCard(root, "forestCover"), "—", lang()==="ru"?"нет данных для этого среза":"no data for this slice");
    }

    const oceanPh = latestAtOrBefore(CHEMISTRY.oceanPh, year);
    if (oceanPh) {
      let source = "WMO/CMEMS", badge = "↓";
      if (oceanPh.approximate) { source = lang()==="ru"?"оценка из CO₂":"estimate from CO₂"; badge = "≈"; }
      else if (oceanPh.source === "Jiang 2023") { source = lang()==="ru"?"Jiang 2023 · реконструкция":"Jiang 2023 · reconstruction"; badge = "±"; }
      setReading(readCard(root, "oceanPh"), dec2(oceanPh.value) + " pH",
        (lang()==="ru"?"глобальный pH · ":"global pH · ") + source + " · " + oceanPh.year, badge);
    } else {
      setReading(readCard(root, "oceanPh"), "—", lang()==="ru"?"данные с ~10 000 г. до н. э.":"data from ~10,000 BCE");
    }

    const sea = latestAtOrBefore(DATA.seaLevel, year);
    if (sea) {
      const level = sea.level_m; const sign = level > 0 ? "+" : "";
      let source = t("meta.sea.reconstruction"), badge = "≈";
      if (sea.source === "instrumental") { source = t("meta.sea.instrumental"); badge = "≈"; }
      else if (sea.source === "Spratt 2016") { source = t("meta.sea.spratt"); badge = "±"; }
      else if (sea.source === "NASA/NOAA") { source = t("meta.sea.nasa"); badge = "≈"; }
      else if (sea.approximate) { source = t("meta.sea.interp"); badge = "≈"; }
      else if (sea.source === "reconstruction") { source = t("meta.sea.reconstruction"); badge = Number.isFinite(sea.sigma_m) && sea.sigma_m > 0 ? "±" : "≈"; }
      else if (sea.source) { source = sea.source; badge = Number.isFinite(sea.sigma_m) ? "±" : "≈"; }
      setReading(readCard(root, "seaLevel"), sign + dec2(level) + (lang()==="ru"?" м":" m"), observationYear(sea.year) + " · " + source + t("meta.sea"), badge);
    } else {
      setReading(readCard(root, "seaLevel"), "—", t("meta.noData"));
    }

    renderEnergy(readCard(root, "energyBySource"), year);

    // ---- Biology section ----
    renderCoralBleaching(readCard(root, "coralBleaching"), year);
    renderExtinctSpecies(readCard(root, "extinctSpecies"), year);
    renderMicroplasticRemoteSites(readCard(root, "microplasticRemoteSites"), year);
    renderLivingLongLived(readCard(root, "livingLongLived"), year);

    const extinctionRate = latestAtOrBefore((window.EXTINCTION_RATE_DATA && window.EXTINCTION_RATE_DATA.series) || [], year);
    if (extinctionRate) {
      const ru = lang() === "ru";
      const meta = observationYear(extinctionRate.year) + " · " + (extinctionRate.source || "E/MSY")
        + (ru ? " · фон ~0,1–2 E/MSY" : " · background ~0.1–2 E/MSY");
      setReading(readCard(root, "extinctionRate"), nf({ maximumFractionDigits: 1 }).format(extinctionRate.value) + " E/MSY", meta, "≈");
    } else {
      setReading(readCard(root, "extinctionRate"), "—", t("meta.noData"));
    }

    const mega = latestAtOrBefore((window.MEGAFAUNA_ABUNDANCE_DATA && window.MEGAFAUNA_ABUNDANCE_DATA.series) || [], year);
    if (mega) {
      const ru = lang() === "ru";
      const unit = ru ? (window.MEGAFAUNA_ABUNDANCE_DATA.unitRu || "млн особей") : (window.MEGAFAUNA_ABUNDANCE_DATA.unit || "M individuals");
      const meta = observationYear(mega.year) + " · " + (mega.source || "Bergman 2023") + (ru ? " · крупные наземные животные" : " · terrestrial megafauna");
      setReading(readCard(root, "megafaunaAbundance"), nf({ maximumFractionDigits: 0 }).format(mega.value) + " " + unit, meta, "≈");
    } else {
      setReading(readCard(root, "megafaunaAbundance"), "—", t("meta.noData"));
    }

    const wildMammal = latestAtOrBefore((window.WILD_MAMMAL_BIOMASS_DATA && window.WILD_MAMMAL_BIOMASS_DATA.series) || [], year);
    if (wildMammal) {
      const ru = lang() === "ru";
      const unit = ru ? (window.WILD_MAMMAL_BIOMASS_DATA.unitRu || "млн т C") : (window.WILD_MAMMAL_BIOMASS_DATA.unit || "Mt C");
      const meta = observationYear(wildMammal.year) + " · " + (wildMammal.source || "") + (ru ? " · дикие наземные млекопитающие" : " · wild terrestrial mammals");
      setReading(readCard(root, "wildMammalBiomass"), nf({ maximumFractionDigits: 0 }).format(wildMammal.value) + " " + unit, meta, wildMammal.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "wildMammalBiomass"), "—", t("meta.noData"));
    }

    const marineCard = readCard(root, "marineFoodWeb");
    if (marineCard) {
      const D = window.MARINE_FOOD_WEB_DATA || {};
      const windows = D.windows || [];
      const series = D.series || [];
      const y = year;
      const win = windows.find(function (w) { return y >= w.from && y < w.to; }) || windows[windows.length - 1];
      const row = latestAtOrBefore(series, y) || series[0];
      const ru = lang() === "ru";
      const label = row ? (nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(row.value) + " " + (ru ? "СТУ" : "MTL")) : "—";
      const winLabel = win ? (ru ? win.ru : win.en) : "";
      const meta = (winLabel ? winLabel + " · " : "") + (ru ? "схематический якорь · не глобальный ряд" : "schematic anchor · not a global series");
      setReading(marineCard, label, meta, "≈");
    }

    const ice = latestAtOrBefore(DATA.iceArea, year);
    if (ice) {
      let source = ice.source || t("meta.sea.reconstruction"), badge = "≈";
      if (ice.approximate) { source = ice.source || (lang()==="ru"?"оценка":"estimate"); badge = "≈"; }
      else if (Number.isFinite(ice.lower) || Number.isFinite(ice.upper)) { badge = "±"; }
      if (lang()==="en" && source === "оценка из ур. моря") source = "estimate from sea level";
      if (lang()==="ru" && source === "estimate from sea level") source = "оценка из ур. моря";
      setReading(readCard(root, "iceArea"), dec2(ice.value) + (lang()==="ru"?" млн км²":"M km²"), observationYear(ice.year) + " · " + source, badge);
    } else {
      setReading(readCard(root, "iceArea"), "—", t("meta.noData"));
    }

    // ---- Pollution section ----
    const P = window.POLLUTION_DATA || {};
    const lead = latestAtOrBefore(P.leadIcePgG || [], year);
    if (lead) {
      const ru = lang() === "ru";
      const meta = observationYear(lead.year) + " · " + (lead.source || "ice core") + (ru ? " · свинец в ледяном керне Гренландии" : " · lead in Greenland ice core");
      setReading(readCard(root, "leadPollution"), nf({ maximumFractionDigits: 1 }).format(lead.value) + (ru ? " пг/г" : " pg/g"), meta, lead.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "leadPollution"), "—", t("meta.noData"));
    }

    const so2 = latestAtOrBefore(P.so2EmissionsMt || [], year);
    if (so2) {
      const ru = lang() === "ru";
      const meta = observationYear(so2.year) + " · " + (so2.source || "CEDS") + (ru ? " · глобальные выбросы SO₂" : " · global SO₂ emissions");
      setReading(readCard(root, "so2Emissions"), nf({ maximumFractionDigits: 0 }).format(so2.value) + (ru ? " Мт/год" : " Mt/yr"), meta, so2.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "so2Emissions"), "—", t("meta.noData"));
    }

    const bc = latestAtOrBefore(P.blackCarbonIceNgG || [], year);
    if (bc) {
      const ru = lang() === "ru";
      const meta = observationYear(bc.year) + " · " + (bc.source || "ice core") + (ru ? " · чёрный углерод в ледяном керне" : " · black carbon in ice core");
      setReading(readCard(root, "blackCarbon"), nf({ maximumFractionDigits: 1 }).format(bc.value) + (ru ? " нг/г" : " ng/g"), meta, bc.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "blackCarbon"), "—", t("meta.noData"));
    }

    const hg = latestAtOrBefore(P.mercuryEnrichment || [], year);
    if (hg) {
      const ru = lang() === "ru";
      const meta = observationYear(hg.year) + " · " + (hg.source || "UNEP/AMAP") + (ru ? " · обогащение относительно доиндустр. фона (=1)" : " · enrichment vs preindustrial baseline (=1)");
      setReading(readCard(root, "mercuryPollution"), "×" + nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(hg.value), meta, hg.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "mercuryPollution"), "—", t("meta.noData"));
    }

    const mp = latestAtOrBefore(P.microplasticSediment || [], year);
    if (mp) {
      const ru = lang() === "ru";
      const meta = observationYear(mp.year) + " · " + (mp.source || "") + (ru ? " · микропластик в донных/осадочных архивах (репрезентативно)" : " · microplastics in sediment archives (representative)");
      setReading(readCard(root, "microplasticPollution"), nf({ maximumFractionDigits: 0 }).format(mp.value) + (ru ? " частиц/кг" : " particles/kg"), meta, mp.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "microplasticPollution"), "—", t("meta.noData"));
    }

    const rad = latestAtOrBefore(P.radiationCumulativeMt || [], year);
    if (rad) {
      const ru = lang() === "ru";
      const meta = observationYear(rad.year) + " · " + (rad.source || "UNSCEAR") + (ru ? " · накопленная мощность атмосферных ядерных испытаний" : " · cumulative atmospheric nuclear test yield");
      setReading(readCard(root, "radiationContamination"), nf({ maximumFractionDigits: 1 }).format(rad.value) + (ru ? " Мт" : " Mt"), meta, rad.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "radiationContamination"), "—", t("meta.noData"));
    }

    const nr = latestAtOrBefore(P.nutrientRunoffNrMt || [], year);
    if (nr) {
      const ru = lang() === "ru";
      const meta = observationYear(nr.year) + " · " + (nr.source || "Galloway 2008") + (ru ? " · антропогенный реактивный азот (прокси стока биогенов)" : " · anthropogenic reactive nitrogen (nutrient-runoff proxy)");
      setReading(readCard(root, "nutrientRunoff"), nf({ maximumFractionDigits: 0 }).format(nr.value) + (ru ? " Мт N/год" : " Mt N/yr"), meta, nr.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "nutrientRunoff"), "—", t("meta.noData"));
    }

    const em = latestAtOrBefore(P.estuaryMetalPbEnrichment || [], year);
    if (em) {
      const ru = lang() === "ru";
      const meta = observationYear(em.year) + " · " + (em.source || "sediment cores") + (ru ? " · Pb в речных/эстуарных осадках, фон = 1" : " · Pb in river/estuarine sediments, baseline = 1");
      setReading(readCard(root, "estuaryMetalPollution"), "×" + nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(em.value), meta, em.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "estuaryMetalPollution"), "—", t("meta.noData"));
    }

    const rse = latestAtOrBefore(P.riverSedimentErosionIndex || [], year);
    if (rse) {
      const ru = lang() === "ru";
      const meta = observationYear(rse.year) + " · " + (rse.source || "Jenny 2019") + (ru ? " · эрозия почв / вынос осадка в реки, фон = 1" : " · soil erosion / sediment delivery to rivers, baseline = 1");
      setReading(readCard(root, "riverSedimentErosion"), "×" + nf({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(rse.value), meta, rse.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "riverSedimentErosion"), "—", t("meta.noData"));
    }

    const pop = latestAtOrBefore(P.persistentPollutantsSedimentNgG || [], year);
    if (pop) {
      const ru = lang() === "ru";
      const meta = observationYear(pop.year) + " · " + (pop.source || "sediment cores") + (ru ? " · стойкие органические загрязнители в водных осадках (репрезентативно)" : " · persistent organic pollutants in aquatic sediments (representative)");
      setReading(readCard(root, "persistentPollutants"), nf({ maximumFractionDigits: 0 }).format(pop.value) + (ru ? " нг/г" : " ng/g"), meta, pop.approximate ? "≈" : "");
    } else {
      setReading(readCard(root, "persistentPollutants"), "—", t("meta.noData"));
    }

    // Alarm + warning indicator: warning only for cards where card alarm (glow) triggers.
    const showAlarm = !!(window.PlanetChartOptions && window.PlanetChartOptions.showCardAlarm);
    const showWarn = !!(window.PlanetChartOptions && window.PlanetChartOptions.showCardWarning);
    root.querySelectorAll("[data-card]").forEach(card => {
      const key = card.dataset.card;
      const alarmLvl = cardAlarmLevel(key, year); // 0 | 1 | 2 | 3
      setCardAlarm(card, showAlarm ? alarmLvl : 0);
      const warnEl = ensureWarningEl(card);
      const wtype = (showWarn && showAlarm && alarmLvl > 0) ? cardWarningType(key, year) : null;
      const warnDur = alarmLvl >= 3 ? 6000 : alarmLvl >= 2 ? 4000 : 2000;
      setWarningEl(warnEl, wtype, warnDur);
    });
  }

  function renderCoralBleaching(card, year) {
    if (!card) return;
    const rows = (window.CORAL_BLEACHING_DATA && window.CORAL_BLEACHING_DATA.series) || [];
    const row = nearest(rows, year);
    if (!row) { setReading(card, "—", t("meta.noData")); return; }
    const stressed = Math.max(0, Math.min(100, Number(row.stressed) || 0));
    const stable = Math.max(0, Math.min(100, 100 - stressed));
    const ru = lang() === "ru";
    const src = row.source ? " · " + row.source : "";
    const meta = observationYear(row.year)
      + (ru ? " · площадь рифов · тепловой стресс DHW≥4" : " · reef area · heat stress DHW≥4")
      + src;
    setReading(card, dec2(stressed) + "%", meta, "≈");
    const stressedSeg = card.querySelector('[data-coral-segment="stressed"]');
    const stableSeg = card.querySelector('[data-coral-segment="stable"]');
    if (stressedSeg) stressedSeg.style.width = stressed + "%";
    if (stableSeg) stableSeg.style.width = stable + "%";
    const share = card.querySelector(".land-share");
    if (share) {
      share.setAttribute("aria-label", ru
        ? "Обесцвечивание кораллов: под тепловым стрессом " + dec2(stressed) + " процентов, без теплового стресса обесцвечивания " + dec2(stable) + " процентов площади рифов"
        : "Coral bleaching: bleaching-level heat stress " + dec2(stressed) + "%, no bleaching-level heat stress " + dec2(stable) + "% of reef area");
    }
  }

  function renderExtinctSpecies(card, year) {
    if (!card) return;
    const data = window.EXTINCT_SPECIES_DATA;
    if (!data || !data.groups) { setReading(card, "—", t("meta.noData")); return; }
    const ru = lang() === "ru";
    const fmt = nf({ maximumFractionDigits: 0 });
    const startYear = 1500;
    const endYear = Number(data.year) || 2025;
    const tYear = Math.max(startYear, Math.min(endYear, year));
    const progress = endYear > startYear ? (tYear - startYear) / (endYear - startYear) : 1;
    const valueAt = function (g) {
      const total = (Number(g.ex) || 0) + (Number(g.ew) || 0);
      return Math.round(total * progress);
    };
    const all = data.groups.find(function (g) { return g.key === "all"; });
    const total = all ? valueAt(all) : 0;
    const meta = (ru ? "зарегистрировано с 1500 г. · IUCN Red List 2025 · EX + EW · ≈ интерполяция" : "recorded since 1500 · IUCN Red List 2025 · EX + EW · ≈ interpolated");
    setReading(card, fmt.format(total), meta, "≈");
    data.groups.forEach(function (g) {
      const el = card.querySelector('[data-extinct-value="' + g.key + '"]');
      if (el) el.textContent = fmt.format(valueAt(g));
    });
  }

  function renderMicroplasticRemoteSites(card, year) {
    if (!card) return;
    const data = (window.POLLUTION_DATA && window.POLLUTION_DATA.microplasticRemoteSites);
    if (!data || !data.sites) { setReading(card, "—", t("meta.noData")); return; }
    const ru = lang() === "ru";
    const sites = data.sites.slice().sort(function (a, b) { return a.sort - b.sort; });
    const y = year;
    let detected = 0;
    sites.forEach(function (s) {
      const row = card.querySelector('[data-mp-site-row="' + s.key + '"]');
      const valEl = card.querySelector('[data-mp-site-value="' + s.key + '"]');
      const known = y >= s.year;
      if (known) detected++;
      if (valEl) {
        if (known) {
          const label = ru ? s.valueLabelRu : s.valueLabelEn;
          valEl.textContent = label + " · " + s.year;
          valEl.title = (ru ? (s.unitRu + " · " + s.year + " г.") : (s.unitEn + " · " + s.year));
        } else {
          valEl.textContent = "—";
          valEl.title = ru ? ("отчёт с " + s.year + " г.") : ("reported from " + s.year);
        }
      }
      if (row) row.style.opacity = known ? "" : "0.45";
    });
    const meta = ru
      ? "удалённые точки обнаружения · по опубликованным измерениям · единицы различаются"
      : "remote detection sites · reported measurements · units differ by medium";
    setReading(card, String(detected) + " / " + String(sites.length), meta, "≈");
  }

  function renderLivingLongLived(card, year) {
    if (!card) return;
    const D = window.LIVING_LONG_LIVED_DATA;
    if (!D || !D.organisms) { setReading(card, "—", t("meta.noData")); return; }
    const ru = lang() === "ru";
    const fmt = nf({ maximumFractionDigits: 0 });
    const minBirth = -10000; // timeline start: % of 12,026-year timeline
    const endYear = 2026;
    const spanTotal = Math.max(1, endYear - minBirth);
    const y = Math.max(minBirth, Math.min(endYear, year));
    const orgs = D.organisms.slice().sort(function (a, b) { return a.birthYear - b.birthYear; });
    orgs.forEach(function (o) {
      const born = y >= o.birthYear;
      const age = born ? Math.max(0, Math.round(y - o.birthYear)) : 0;
      const ageEl = card.querySelector('[data-longlived-age="' + o.key + '"]');
      const spanEl = card.querySelector('[data-longlived-span="' + o.key + '"]');
      const fillEl = card.querySelector('[data-longlived-fill="' + o.key + '"]');
      if (ageEl) ageEl.textContent = born ? (o.approximate ? "≈ " : "") + fmt.format(age) + (ru ? " лет" : " yrs") : "—";
      const start = Math.max(o.birthYear, minBirth);
      const left = ((start - minBirth) / spanTotal) * 100;
      const fullW = ((endYear - start) / spanTotal) * 100;
      const fillEnd = Math.max(start, Math.min(y, endYear));
      const fillW = born ? ((fillEnd - start) / spanTotal) * 100 : 0;
      if (spanEl) { spanEl.style.left = left + "%"; spanEl.style.width = Math.max(0, fullW) + "%"; }
      if (fillEl) { fillEl.style.left = left + "%"; fillEl.style.width = Math.max(0, fillW) + "%"; }
    });
    const meta = ru ? "возраст на выбранный год · ≈" : "age at selected year · ≈";
    setReading(card, "", meta, "");
  }

  function energyUnit(E) { return lang() === "ru" ? ((E && E.unitShortRu) || "ТВт·ч") : ((E && E.unitShort) || "TWh"); }
  function renderEnergy(card, year) {
    if (!card) return;
    const E = window.ENERGY_DATA;
    if (!E || !E.series || !E.series.length) { setReading(card, "—", t("meta.noData")); return; }
    const measuredStart = E.series[0].year;
    // EXPERIMENTAL pre-1800 traditional biomass reconstruction (dotted, approximate)
    const rec = window.PlanetMini && window.PlanetMini.energyReconstruction;
    const unit = energyUnit(E);
    if (year < measuredStart && rec && rec.series && rec.series.length) {
      const row = nearest(rec.series, year);
      const range = num(row.lower) + "–" + num(row.upper);
      const meta = observationYear(row.year)
        + (lang() === "ru"
            ? " · традиционная биомасса · реконструкция · приблизительно/оценка/эксперимент · " + range + " " + unit
            : " · traditional biomass · reconstruction · approximate/estimate/experimental · " + range + " " + unit);
      setReading(card, num(row.central) + " " + unit, meta, "≈");
      return;
    }
    const row = nearest(E.series, year);
    let total = 0;
    for (const src of E.sources) total += Number(row[src.key]) || 0;
    const meta = observationYear(row.year) + " · " + t("energy.total") + " · " + unit + " · OWID / Energy Institute";
    setReading(card, num(total) + " " + unit, meta, "≈");
  }

  function getInfoContent(langOverride) {
    const L = langOverride || lang();
    const srcTitle = '<p class="info-section-title">' + t("card.sources") + '</p>';
    function section(why, sources) {
      return '<div class="info-section">' + why + '</div><div class="info-section">' + srcTitle + sources + '</div>';
    }
    if (L === "ru") return {
      population: section(
        '<p>Численность людей росла по мере развития сельского хозяйства, медицины и энергетики. В последние десятилетия темпы роста замедляются из-за снижения рождаемости в большинстве регионов.</p>',
        '<p><span class="source-label">Данные:</span> HYDE 3.3/Our World in Data (исторические оценки), UN WPP 2024 (2024–2026, средний вариант).</p><p><span class="source-label">Примечание:</span> значения до статистической эпохи — модельные/реконструированные оценки.</p>'
      ),
      climate: section(
        '<p>Быстрый рост глобальной температуры повышает риски экстремальной жары, засух и наводнений, таяния льдов и подъёма уровня моря, а также создаёт стресс для экосистем, продовольственных систем и здоровья людей. Температура меняется из-за естественных факторов (орбита Земли, вулканы, солнечная активность) и человеческих (парниковые газы от сжигания топлива, землепользование). Современное потепление в основном связано с ростом концентрации парниковых газов.</p>',
        '<p><span class="source-label">Данные:</span> Kaufman et al. Temp12k (голоцен, прокси), NOAA/NCEI (инструментальный ряд).</p><p><span class="source-label">Примечание:</span> Temp12k показан с полосой неопределённости; инструментальные значения — годовые аномалии.</p>'
      ),
      land: section(
        '<p>Люди преобразуют сушу под пашню, выпас и города. Расширение сельхозземель — главный драйвер утраты естественных сред обитания, хотя в некоторых регионах часть земель возвращается к природе.</p>',
        '<p><span class="source-label">Данные:</span> HYDE 3.5 (пашня, выпас, застройка), распространение Our World in Data.</p><p><span class="source-label">Единицы:</span> площадь суши в га; полоса — доля категорий от общей площади суши.</p>'
      ),
      forestCover: section(
        '<p>Лесной и растительный покров меняется под влиянием климата, природных пожаров и деятельности человека. После последнего ледникового периода леса расширялись на север, а в последние тысячелетия во многих регионах сокращались из-за земледелия, выпаса и вырубки.</p><p><span class="source-label">Важно:</span> пыльца позволяет оценивать растительность и древесное покрытие, но не определяет, насколько лес был нетронутым, старым, биоразнообразным или фрагментированным. Пыльцевые реконструкции дают регионально усреднённую картину, а не точную карту леса в каждой точке.</p>',
        '<p><span class="source-label">Основной источник:</span> LegacyVegetation 1.0, Herzschuh et al. 2025, <i>Earth System Science Data</i> (DOI 10.5194/essd-17-2007-2025). Реконструкция растительного и древесного покрова Северного полушария по пыльцевым архивам за последние 14 тыс. лет (REVEALS, 2773 участка; Северная Америка, Европа, Азия; покрытие регионов неодинаково).</p><p><span class="source-label">Дополнительно:</span> European Forest Cover During the Past 12,000 Years (Zanon et al. 2018, PANGAEA 886656); Reading Palaeofire Database (Harrison et al. 2022, <i>ESSD</i>, DOI 10.5194/essd-14-1109-2022) — история природных и антропогенных пожаров по угольным записям.</p><p><span class="source-label">Современный якорь:</span> FAO Global Forest Resources Assessment 2025 (1990–2025) — глобальная площадь лесов как доля суши. Это другая метрика, чем NH-среднее древесного покрытия REVEALS, поэтому переход 1800–1990 показан пунктиром как мост.</p><p><span class="source-label">Примечание:</span> ряд на графике — усреднённая по временным интервалам оценка среднего древесного покрытия по доступным записям LegacyVegetation; это не глобальная площадь лесов в га.</p>'
      ),
      co2: section(
        '<p>Резкий рост CO₂ опасен прежде всего скоростью: климат, океаны и экосистемы не успевают адаптироваться. Избыток CO₂ усиливает парниковый эффект и потепление, а также ведёт к закислению океана; часть последствий (нагрев океана, таяние льдов и рост уровня моря) разворачивается десятилетиями и столетиями и долго сохраняется.</p>'
        + '<p>Сам по себе CO₂ естественно менялся на геологических и климатических масштабах: углерод перераспределяется между атмосферой, океаном, биосферой и породами. В ледниково-межледниковых циклах концентрация менялась медленно, а в голоцене до индустриальной эпохи обычно держалась около ~260–280 ppm.</p>'
        + '<p>Современный скачок связан с деятельностью человека — сжиганием ископаемого топлива, производством цемента и вырубкой лесов. Океан и экосистемы поглощают часть выбросов, но около половины накапливается в атмосфере.</p>',
        '<p><span class="source-label">Глубокая история:</span> Antarctic ice core composite, Bereiter et al. 2015 (1σ).</p><p><span class="source-label">1–1978:</span> Law Dome spline, MacFarling Meure 2006 / Etheridge 1996.</p><p><span class="source-label">1979–2026:</span> NOAA GML global annual mean; авг. 2026 — сезонно скорректированный тренд.</p>'
      ),
      methane: section(
        '<p>Метан (CH₄) — мощный парниковый газ. Его концентрация меняется из-за природных источников (водно-болотные угодья, термиты, геологические потоки) и антропогенных (животноводство, рисоводство, добыча ископаемого топлива, свалки). В голоцене уровень CH₄ сначала снижался, а затем снова вырос задолго до промышленной эпохи; причины этого перелома обсуждаются.</p><p><span class="source-label">Важно:</span> измеренная концентрация газа — не то же самое, что объём выбросов. Источники и интенсивность эмиссий восстанавливаются отдельно, с помощью моделей и изотопного анализа.</p>',
        '<p><span class="source-label">Голоцен:</span> Beck et al. 2018, Bipolar Holocene Composite, NOAA/NCEI study 25350 (керны GISP2, GRIP, NGRIP, WAIS, TALDICE, EDC; сглаженные сплайны NH+SH).</p><p><span class="source-label">Современный ряд:</span> NOAA GML global annual mean CH₄ (1984–2025).</p>'
      ),
      n2o: section(
        '<p>Закись азота (N₂O) — долгоживущий парниковый газ и озоноразрушающее вещество. Её природные источники связаны с микробными процессами в почвах и океане (нитрификация и денитрификация), а антропогенные — с удобрениями, сельским хозяйством и промышленностью. В голоцене концентрация N₂O менялась на тысячелетних масштабах, отражая изменения климата и биогеохимических циклов.</p><p><span class="source-label">Важно:</span> измеренная концентрация газа — не то же самое, что объём выбросов. Источники и интенсивность эмиссий восстанавливаются отдельно, с помощью моделей и изотопного анализа.</p>',
        '<p><span class="source-label">Дегляциация / ранний голоцен:</span> Schilt et al. 2014, Flückiger et al. 2002 (ледяные керны, через компиляцию Köhler et al. 2017, PANGAEA 871266).</p><p><span class="source-label">Голоцен:</span> Azharuddin et al. 2024, SPICE ice core N₂O, PANGAEA 964081 (DOI 10.1029/2023EA002840).</p><p><span class="source-label">Разрыв/современный период:</span> Law Dome spline (MacFarling Meure et al. 2006, NOAA/NCEI 9959) и NOAA GML global annual mean N₂O (2001–2025).</p>'
      ),
      oceanPh: section(
        '<p>Океан поглощает часть атмосферного CO₂. При растворении CO₂ образуется угольная кислота, поэтому pH воды снижается — это называют закислением океана. Оно затрудняет образование раковин и скелетов у многих морских организмов.</p>',
        '<p><span class="source-label">Глубокая оценка:</span> пунктирная аппроксимация из CO₂ (калибровка к Jiang 2023), не прямое прокси-измерение.</p><p><span class="source-label">1750–1980:</span> Jiang et al. 2023, NCEI 0259391 (межмодельное std).</p><p><span class="source-label">1985–2025:</span> WMO 2025 Fig. 5 / Copernicus Marine (оцифровка).</p>'
      ),
      biosphere: section(
        '<p>Популяции диких позвоночных сокращаются из-за потери среды обитания, эксплуатации, загрязнения, инвазивных видов и изменения климата. Индекс LPI показывает среднее изменение размеров популяций, а не число видов.</p>',
        '<p><span class="source-label">1970–2022:</span> Living Planet Index, LPR 2026 (1970=100).</p><p><span class="source-label">Долгая история:</span> пунктир — индекс естественной среды суши (1970=100) из HYDE 3.5: доля суши без пашни, выпаса и застройки. Это прокси давления, не прямой индекс видового разнообразия.</p>'
      ),
      seaLevel: section(
        '<p>Уровень моря меняется из-за объёма воды в океане и формы океанических бассейнов. В ледниковые эпохи вода заперта в ледниках, уровень ниже. При потеплении ледники тают и вода расширяется при нагреве — уровень растёт.</p>',
        '<p><span class="source-label">История:</span> реконструкция GMSL в `PLANET_DATA.seaLevel` (σ), база приведена к ср. 1993–2008.</p><p><span class="source-label">1880–2020:</span> Our World in Data / Church & White 2011 + UHSLC.</p><p><span class="source-label">2021–2025:</span> оценочные точки NASA/NOAA.</p>'
      ),
      iceArea: section(
        '<p>Площадь ледниковых щитов зависит от температуры и осадков. В холодные периоды лёд накапливается, в тёплые — тает. Современное сокращение связано с антропогенным потеплением, особенно в Гренландии и Антарктиде.</p>',
        '<p><span class="source-label">Показатель:</span> приблизительная площадь ледниковых щитов и ледников на суше (млн км²).</p><p><span class="source-label">Метод:</span> оценка из GMSL по линейной калибровке (совр. ~15,6 млн км²; ЛГМ ~52 млн км² при −120 м). Не прямое картографирование; не морской лёд.</p>'
      ),
      nightSky: section(
        '<p>Искусственное освещение городов, дорог и промышленности рассеивается в атмосфере и создаёт световое загрязнение. Оно сокращает область по-настоящему тёмного неба, влияет на навигацию животных, насекомых, растения и циркадные ритмы, а также лишает людей видимого звёздного неба.</p>',
        '<p><span class="source-label">Опорные данные:</span> Falchi et al., 2016 — The New World Atlas of Artificial Night Sky Brightness; категории яркости неба относительно естественного уровня.</p><p><span class="source-label">Спутники:</span> DMSP/OLS (1992–2013) и VIIRS/DNB (с 2012) показывают тренд, но ряды нельзя просто склеить без методологической корректировки.</p><p><span class="source-label">Ограничение:</span> для голоцена предполагается почти естественная темнота, но точный процент нетронутого неба восстановить нельзя; спутниковая радиация не равна качеству неба для наблюдателя.</p>'
      ),
      energyBySource: section(
        '<p>Глобальное первичное потребление энергии — сумма всех источников, разложенная на слои по типу топлива. Слои показывают вклад каждого источника в общее предложение энергии.</p>',
        '<p><span class="source-label">График:</span> Energy use by source; оригинал Our World in Data «Global primary energy use by source», <a href="https://ourworldindata.org/grapher/global-primary-energy-by-source" target="_blank" rel="noopener">ourworldindata.org/grapher/global-primary-energy-by-source</a>. Локальная копия данных (JSON/CSV), без сетевых зависимостей.</p>'
        + '<p><span class="source-label">Data source:</span> Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data.</p>'
        + '<p><span class="source-label">Источники (слои):</span> Oil, Gas, Coal, Nuclear, Hydropower, Wind, Solar, Biofuels, Other renewables (включая геотермальную энергию, биомассу и отходы), Traditional biomass (Smil; традиционная биомасса: дрова, уголь, остатки зерна, навоз).</p>'
        + '<p><span class="source-label">Единицы:</span> тераватт-часы (TWh) первичной энергии / total energy supply. Measured in terawatt-hours of total energy supply.</p>'
        + '<p><span class="source-label">Диапазон дат:</span> 1800–2025. Данные до 1965 года (начиная с 1800) — исторические оценки Vaclav Smil (2017).</p>'
        + '<p><span class="source-label">Last updated:</span> 30 июня 2026. <span class="source-label">Next expected update:</span> июнь 2027.</p>'
        + '<p><span class="source-label">Примечание (Our World in Data):</span> Traditional biomass is included but, in the absence of more recent data, it is assumed constant since 2015. Традиционная биомасса (Smil 2017, только глобальный уровень) не входит в коммерческое первичное потребление торгуемых топлив, но показана отдельным слоем.</p>'
        + '<p><span class="source-label">Методология:</span> Based on gross generation and not accounting for cross-border electricity supply. Energy from non-combustible renewable generation is accounted for on the energy content of their gross electrical output. See https://www.energyinst.org/statistical-review. Справочник Energy Institute Statistical Review of World Energy: <a href="https://www.energyinst.org/statistical-review" target="_blank" rel="noopener">energyinst.org/statistical-review</a>.</p>'
        + '<p><span class="source-label">Citation:</span> Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data. Biofuels: volumes adjusted for energy content, includes biogasoline (ethanol), biodiesel (incl. sustainable aviation fuels). Oil: inland demand plus international aviation and marine bunkers and refinery fuel and loss. Gas: excludes natural gas converted to liquid fuels, includes derivatives of coal. The Energy Institute Statistical Review of World Energy analyses data on world energy markets from the prior year. Retrieved on July 2, 2026 from https://www.energyinst.org/statistical-review/.</p>'
        + '<p class="info-section-title">Экспериментальная реконструкция до 1800 (пунктирный слой)</p>'
        + '<p><span class="source-label">Статус:</span> <b>approximate / estimate / experimental</b> — НЕ измеренные данные; отдельно от измеренного OWID; полоса lower/upper в данных; на графике полупрозрачно от пола до upper + еле заметные пунктирные кромки; центральной пунктирной линии нет; нижняя кромка прижата к полу; без ложной точности; без сглаживания по редким точкам.</p>'
        + '<p><span class="source-label">Что:</span> традиционная биомасса (энергия сжигания биомассы: дрова + древесный уголь + навоз + остатки зерна + промышленное биотопливо), до 1800 г. назад до 12 000 до н.э.</p>'
        + '<p><span class="source-label">Модель:</span> E(t)=Σ Pᵣ(t)·qᵣ(t); региональное население × потребление на человека; 6 регионов OWID; q = q_домашнее + q_промышленное; документированные диапазоны по фазам; региональный множитель климата/леса; фазы hunter-gatherer / early agriculture / established agrarian+pastoral+ancient urban / medieval pre-industrial.</p>'
        + '<p><span class="source-label">Население:</span> OWID "population" (база HYDE 3.3); явная экстраполяция назад −12 000→−10 000; рекомендуемый основной источник HYDE 3.5 (doi:10.24416/UU01-F45D44); OWID population начинается с −10 000.</p>'
        + '<p><span class="source-label">Опорные точки (проверка диапазонов, НЕ подгонка; несопоставимые оценки):</span> Smil 2017 Рим ~200 н.э. ~10 ГДж/чел/год топлива ≈ 2 778 кВт·ч/чел/год; Malanima 4,6–9,2 ГДж/чел/год (1 278–2 556 кВт·ч) ранний Рим; Lenton et al. 2016 ранний неолит ОБЩИЙ энергетический захват 3,9–16,7 ТВт·ч/год (вкл. еду/корм, НЕ сжигаемая биомасса); Janssen et al. 2017 Сагалассос II н.э. 0,019–0,070 ТВт·ч (локально); охотники-собиратели общий захват 3,5 / 8 ГДж/чел/год (Reijnders 2006; Fish Creek; вкл. еду); Khasi земледельческие 1,6 ГДж/чел/год; OWID/Smil измеренная традиционная биомасса на 1800 ~5 556 ТВт·ч.</p>'
        + '<p><span class="source-label">Честность:</span> сырая модель (без калибровки) 1799 центр ~2,3 тыс. ТВт·ч против измеренных OWID на 1800 ~5,5 тыс. ТВт·ч; верхняя граница это покрывает; <b>на графике применяется прозрачная калибровка endpoint k=measuredFirstBiomass@1800/recon1799 только для рендера; данные модели не изменяются; сырая модель НЕ подгоняется молча</b>; НЕ проверенный исторический ряд.</p>'
        + '<p><span class="source-label">Источники / ссылки:</span> Smil (2017) <i>Energy and Civilization</i>; Malanima (2006–2022); Lenton et al. (2016), Earth Syst. Dynam. 7, 353–370, doi:10.5194/esd-7-353-2016 (+supplement); Reijnders (2006); Dal Corso et al. (2019); Warde (2019); Janssen et al. (2017) Sagalassos; Becker et al. (2020) Elba; Szabó et al. (2015) Moravia; Galloway, Keene &amp; Murphy (1996) London.</p>'
        + '<p><span class="source-label">Калибровочные случаи (регионально, не глобально):</span> Maidanetske (3990–3640 до н.э., Украина); Sagalassos (II н.э.); Elba (IV до н.э.–II н.э.); средневековая Моравия (~1400); Лондон (1290–1400).</p>'
        + '<p><span class="source-label">Раздельные компоненты &amp; без двойного счёта:</span> домашнее (дрова, навоз, остатки зерна) vs промышленное (металлургия, керамика, известь, ремесла, бани, городская инфраструктура); уголь считается один раз как топливо; сырая древесина на производство угля не считается дважды.</p>'
        + '<p><span class="source-label">Неопределённость:</span> население, q на человека, масса→энергия, эффективность сгорания, неучтённая промышленность, региональные различия, тайминг фаз; очень широко для доисторических периодов; шаг 100 лет + опорные точки; bottom-up спрос vs top-down предложение не сверяются независимо (см. комментарии в modules/energy-reconstruction.js).</p>'
      ),
    coralBleaching: section(
        '<p>Обесцвечивание кораллов происходит, когда кораллы под стрессом теряют симбиотические водоросли (зооксантеллы) и светлеют. Это не всегда означает гибель: при ослаблении стресса коралл может восстановиться, но длительный или повторяющийся тепловой стресс повышает риск смертности.</p>'
        + '<p><span class="source-label">Важно:</span> бар показывает долю площади мировых коралловых рифов, подвергшуюся тепловому стрессу уровня обесцвечивания (NOAA Coral Reef Watch, Alert Level 1+, DHW ≥ 4). Это условия, способствующие обесцвечиванию, а не прямое измерение цвета каждого коралла.</p>',
        '<p><span class="source-label">Данные:</span> NOAA Coral Reef Watch — глобальные события массового обесцвечивания. 1-е событие: 1998 (~21% площади рифов под тепловым стрессом обесцвечивания, широко приводимая оценка). 3-е событие: 2014–2017, 68,2% площади рифов (NOAA CRW). 4-е событие: 2023–2025, ~84,4% площади рифов по состоянию на 30.09.2025 (NOAA CRW).</p>'
        + '<p><span class="source-label">Контекст:</span> NOAA подтверждает четыре глобальных события массового обесцвечивания (1998, 2010, 2014–2017, 2023–2025). Для 2-го события (2010) накопленная доля площади не показана здесь, чтобы не использовать неуверенное значение.</p>'
        + '<p><span class="source-label">Ссылки:</span> <a href="https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php" target="_blank" rel="noopener">NOAA Coral Reef Watch</a>; Global Coral Bleaching Database / van Woesik &amp; Kratochwill 2022 для полевых наблюдений обесцвечивания.</p>'
      ),
    extinctSpecies: section(
        '<p>Карточка показывает количество видов, зарегистрированных как исчезнувшие (EX) или исчезнувшие в дикой природе (EW) с 1500 года по данным IUCN Red List. Это не полная оценка всех вымираний: многие виды исчезли незамеченными или ещё не описаны наукой.</p>'
        + '<p><span class="source-label">Важно:</span> год последнего наблюдения не совпадает с годом фактического исчезновения, а признание статуса может происходить спустя десятилетия. Накопительный реестр — это нижняя граница, а не точная скорость вымирания.</p>'
        + '<p><span class="source-label">Динамика по таймлайну:</span> значения между 1500 и 2025 годами интерполируются линейно от 0 до снимка IUCN 2025; это визуальная аппроксимация, а не точная хронология реестра.</p>',
        '<p><span class="source-label">Источник:</span> IUCN Red List of Threatened Species (2025), обработка Our World in Data — <a href="https://ourworldindata.org/grapher/extinct-species-since-1500" target="_blank" rel="noopener">Recorded species extinctions since 1500</a>.</p>'
        + '<p><span class="source-label">Показатель:</span> EX + EW по группам; «Прочие» включает остальные таксоны из таблицы IUCN/OWID. Снимок оценки 2025 года.</p>'
      ),
    extinctionRate: section(
        '<p>Скорость вымирания обычно выражают в E/MSY — числе вымираний на миллион видов за год (extinctions per million species-years). Это позволяет сравнивать современность с фоновым уровнем, реконструируемым по ископаемой летописи.</p>'
        + '<p><span class="source-label">Оценки:</span> фоновая скорость обычно оценивается примерно в 0,1–2 E/MSY. По оценке IPBES, современная скорость вымирания как минимум в десятки–сотни раз превышает среднюю за последние 10 млн лет; около миллиона видов находятся под угрозой исчезновения, и скорость продолжает расти. Современные оценки сильно зависят от группы организмов и методики.</p>'
        + '<p><span class="source-label">Важно:</span> нельзя надёжно перевести эту оценку в универсальное число видов, исчезающих каждый день. Мы не знаем точного количества существующих видов, особенно насекомых, грибов и микроорганизмов; кроме того, исчезновение часто фиксируется с опозданием.</p>'
        + '<p><span class="source-label">Статус относительно массового вымирания:</span> фиксируется уже идущее ускорение вымирания, которое потенциально может привести к шестому массовому вымиранию. Процесс идёт, но его конечный масштаб не предопределён. Формально массовым вымиранием это пока не классифицируется: порог такого события обычно определяется как исчезновение примерно 75% видов за относительно короткий геологический период.</p>',
        '<p><span class="source-label">Источники:</span> <a href="https://www.ipbes.net/news/Media-Release-Global-Assessment" target="_blank" rel="noopener">IPBES Global Assessment (2019)</a>; <a href="https://doi.org/10.1126/sciadv.1400253" target="_blank" rel="noopener">Ceballos et al. 2015, Science Advances</a>; <a href="https://doi.org/10.1111/cobi.12380" target="_blank" rel="noopener">Pimm et al. 2014, Conservation Biology</a>; <a href="https://doi.org/10.1111/cobi.12380" target="_blank" rel="noopener">De Vos et al. 2015</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> значения на графике — приблизительные ориентиры порядка величины (пунктир), а не точный глобальный учёт всех таксонов.</p>'
      ),
    megafaunaAbundance: section(
        '<p>Оценка совокупной численности крупных наземных животных (мегафауны) показывает резкое сокращение после позднего плейстоцена и раннего голоцена. По реконструкции Bergman et al., суммарная численность 457 видов мегафауны снизилась с ~1,1 млрд особей в базовом периоде до ~80 млн в современности.</p>'
        + '<p><span class="source-label">Важно:</span> 1,1 млрд — это не численность 12 тыс. лет назад, а сравнительный базовый уровень для периода 100–742 тыс. лет назад. Сокращение на 92–95% за последние ~50 тыс. лет относится к совокупной численности/биомассе/энергообороту мегафауны; промежуточные точки на графике — приблизительная реконструкция.</p>',
        '<p><span class="source-label">Источник:</span> Bergman et al. (2023), <i>Worldwide Late Pleistocene and Early Holocene population declines in extant megafauna...</i>, Nature Communications. <a href="https://doi.org/10.1038/s41467-023-43426-5" target="_blank" rel="noopener">DOI</a> · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10667484/" target="_blank" rel="noopener">PMC</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> приблизительные значения показаны пунктиром.</p>'
      ),
    wildMammalBiomass: section(
        '<p>Карточка показывает реконструированную биомассу диких наземных млекопитающих. Долгосрочная часть (примерно от 100 000 лет до н.э. до XIX века) основана на приблизительных оценках (высокая неопределённость); современная часть — оценки Greenspoon et al. (2025) для 1850–2020 гг.</p>'
        + '<p><span class="source-label">Важно:</span> ряды построены разными методами и не склеиваются в один непрерывный ряд — на графике сохранена граница методик/источников. Данные до 10 000 лет до н.э. приведены ориентировочно.</p>',
        '<p><span class="source-label">Источники:</span> Our World in Data / Barnosky 2008 (долгосрочная реконструкция); Greenspoon et al. (2025), <i>The global biomass of mammals since 1850</i>, Nature Communications. <a href="https://doi.org/10.1038/s41467-025-63888-z" target="_blank" rel="noopener">DOI</a> · <a href="https://ourworldindata.org/wild-mammal-decline" target="_blank" rel="noopener">OWID</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> приблизительные данные показаны золотистым пунктиром; граница между источниками не сглаживается.</p>'
      ),
    marineFoodWeb: section(
        '<p><span class="source-label">Смысл карточки:</span> после ледниковья у берегов было много крупных долгоживущих хищников (крупная треска, тюлени, морские птицы и др.). Люди постепенно выбивали самых доступных крупных животных и переходили к всё более мелким и «низким» в пищевой цепи — память о прежнем изобилии стиралась («промысел вниз по пищевой сети»). Это не просто смена улова: исчезновение хищников перестраивает экосистемы (трофические каскады), а падение среднего трофического уровня (СТУ) сигнализирует о скрытой хрупкости океана, даже если общий тоннаж улова долго остаётся высоким.</p>'
        + '<p><span class="source-label">Откуда это видно:</span> кости рыб, морских млекопитающих и птиц из раковинных куч и прибрежных стоянок (археозоология), химические «следы» в костях (стабильные изотопы δ15N/δ13C показывают, кто кого ел), древняя ДНК и биогеохимия в прибрежных отложениях и колониях птиц, а также исторические судовые журналы и архивы уловов XVII–XX веков.</p>'
        + '<p><span class="source-label">Три сквозных индикатора:</span> <b>средний трофический уровень (СТУ / MTL)</b> — «этаж» пищевой цепи, на котором добыча (хищники вроде трески или тунца ≈ 4 и выше, планктоядные рыбы и беспозвоночные ≈ 2–3); <b>размер тела</b> (по промерам костей/отолитов); <b>сдвиг изотопов δ15N/δ13C</b> (с поправкой на эффект Зюсса) — показывает перестройку самой пищевой сети, а не только смену улова.</p>'
        + '<p><span class="source-label">Почему это не один ряд:</span> это склейка разных типов свидетельств из разных регионов (NISP/MNI из раскопок ≠ судовые журналы ≠ современные учёты). Поэтому график здесь — схематические якоря (СТУ), а не единая глобальная статистика.</p>',
        '<p><span class="source-label">Опорные базы/источники:</span> ZooArchNet, Neotoma (FAUNMAP/прибрежные кучи), tDAR/Open Context, BoneCommons/ICAZ (археофауна). IsoBank и IsoMemo/CIMA, компиляции CSIA-AA (PANGAEA/Dryad) — изотопы. sedaDNA в ENA/PANGAEA и орнитогенные архивы (PANGAEA/NOAA NCEI) — природные записи голоцена. HMAP (OBIS/PANGAEA), AOWV/Maury/WhalingHistory — исторический мостик. Калибровка трофических уровней: FishBase/SeaLifeBase. Оценки глобального СТУ уловов: Pauly et al. 1998 (<i>Science</i>); Pauly & Watson 2005; Sea Around Us.</p>'
        + '<p><span class="source-label">Примечание:</span> значения СТУ на графике — иллюстративные опорные точки (≈), показывающие типичный сдвиг «вниз по пищевой цепи». После 2000 г. глобальный агрегированный СТУ в ряде оценок стабилизировался из-за расширения промысла в открытый океан и на более глубокие воды («fishing through»), при этом во многих прибрежных регионах снижение продолжалось; реальные значения сильно различаются по регионам и методам.</p>'
      ),
    livingLongLived: section(
        '<p>Карточка показывает ныне живущих долгожителей — деревья, клональные растения, морскую траву, коралловую колонию и грибной генет. Возраст указан на выбранный год таймлайна. Горизонтальная линия показывает, какую долю таймлайна 10 000 до н. э.–2026 (12 026 лет) занимает жизнь организма: если организм существовал уже в 10 000 до н. э., линия идёт от левого края до 2026.</p>'
        + '<p><span class="source-label">Как определяют возраст:</span> методы зависят от объекта. <b>Дендрохронология</b> (подсчёт и перекрёстная датировка годичных колец) — для отдельных деревьев (Мафусаил, Гран-Абуэло, Сарв-э-Абарку), но у очень старых/полых деревьев точный подсчёт может быть ограничен. <b>Радиоуглеродное датирование</b> — для скелета коралловой колонии (Leiopathes) и для древней органики. <b>Генетика клонов</b> — сравнение геномов, накопление соматических мутаций, оценка скорости мутаций, а также размер колонии и скорость роста/распространения (Пандо, Дуб Юрупа, Посидония океаническая). <b>Радиоуглерод + генетика корневой системы</b> — для клональной ели (Старый Тикко), где живые стволы моложе корневой системы. <b>Косвенная геологическая привязка</b> — для королевской ломатии возраст генетической линии выводят по окаменевшим листьям той же линии (≥43 600 лет), а не по прямому датированию живого растения. <b>Модель распространения</b> — для грибного генета (Гумонгус) возраст оценивают по площади и скорости роста мицелия, поэтому разброс большой. <b>Историческая традиция</b> — для Шри-Маха-Бодхи (посадка 288 г. до н. э.).</p>'
        + '<p><span class="source-label">Важно:</span> большинство возрастов приблизительные (≈). Для клональных организмов это возраст генетической линии/корневой системы/колонии, а не отдельных стволов или полипов. Возраст Пандо обновлён по reviewed preprint eLife 2026 (~12 000–37 000 лет; прежние 80 000 лет — верхняя граница ранней модели).</p>'
        + '<p><span class="source-label">Изображения:</span> иллюстрации сгенерированы (GPT), используются как условные изображения.</p>',
        '<p><span class="source-label">Источники/справки:</span> научные публикации и обзоры по Lomatia tasmanica, Pando, Quercus palmeri (Jurupa Oak), Posidonia oceanica, Larrea tridentata (King Clone), Old Tjikko, Alerce Milenario, Armillaria ostoyae (Humongous), Methuselah, Leiopathes sp., Sarv-e Abarkuh, Jaya Sri Maha Bodhi. Оценки могут обновляться.</p>'
      ),
      leadPollution: section(
        '<p>Свинец (Pb), выброшенный при выплавке руды и сжигании топлива, переносится аэрозолями на тысячи километров и оседает во льдах и торфе. Ледяные керны Гренландии фиксируют естественный фон, резкий подъём во времена античной добычи серебра и свинца (в т.ч. римской), спад после падения Рима, средневековый рост и мощный пик эпохи этилированного бензина с последующим снижением после запрета.</p>'
        + '<p><span class="source-label">Важно:</span> ряд показан как репрезентативные опорные точки (пг/г в льду) для визуализации долгой истории; это не полный субгодовой профиль керна.</p>',
        '<p><span class="source-label">Источник:</span> McConnell et al. (2018), <i>Lead pollution recorded in Greenland ice indicates European emissions tracked plagues, wars, and imperial expansion during antiquity</i>, PNAS. <a href="https://doi.org/10.1073/pnas.1721818115" target="_blank" rel="noopener">DOI</a>. Дополнительно: проекты ледяных кернов NGRIP/GRIP/NEEM (NOAA NCEI Paleoclimatology).</p>'
        + '<p><span class="source-label">Примечание:</span> значения приблизительные (≈), подобраны как якоря для шкалы 12 тыс. лет.</p>'
      ),
      so2Emissions: section(
        '<p>Диоксид серы (SO₂) образуется при сжигании угля и нефти и при плавке руд. В атмосфере он превращается в сульфатные аэрозоли, вызывающие кислотные дожди, смог и вред здоровью. Глобальные выбросы росли вместе с индустриализацией, а после пиков конца XX века снизились благодаря очистке топлива и дымовых газов.</p>'
        + '<p><span class="source-label">Важно:</span> это антропогенные выбросы (Мт SO₂/год), а не природный вулканический фон, который в ледяных кернах выглядит отдельными пиками.</p>',
        '<p><span class="source-label">Источник (1750+):</span> Community Emissions Data System (CEDS) / Hoesly et al. 2018, Smith et al.; обработка Our World in Data — <a href="https://ourworldindata.org/air-pollution" target="_blank" rel="noopener">Air pollution</a>.</p>'
        + '<p><span class="source-label">До 1750:</span> глобального инвентаря антропогенных выбросов нет (CEDS начинается с 1750). Показаны грубые оценочные якоря порядка величины (допромышленная выплавка металлов/раннее угольное топливо), помечены как приблизительные (≈). Для контекста природной серы до 1750 см. вулканические реконструкции стратосферных инжекций серы (например, HolVol, Sigl et al. 2021, PANGAEA) — это другой показатель.</p>'
      ),
      blackCarbon: section(
        '<p>Чёрный углерод (сажа) — продукт неполного сгорания биомассы и ископаемого топлива. Он затемняет снег и лёд, ускоряя таяние, и влияет на климат и здоровье. В ледяных кернах Арктики/Гренландии фон отражает пожары и климат, а резкий подъём в XIX–XX веках связан с углём и промышленностью.</p>'
        + '<p><span class="source-label">Важно:</span> показаны репрезентативные значения (нг/г) для долгой шкалы; реальные керны имеют годовое и субгодовое разрешение.</p>',
        '<p><span class="source-label">Источник:</span> McConnell et al. (2007), <i>20th-Century Industrial Black Carbon Emissions Altered Arctic Climate Forcing</i>, Science. <a href="https://doi.org/10.1126/science.1144856" target="_blank" rel="noopener">DOI</a>; NOAA NCEI / PANGAEA ice-core black carbon records.</p>'
        + '<p><span class="source-label">Примечание:</span> значения приблизительные (≈).</p>'
      ),
      mercuryPollution: section(
        '<p>Ртуть (Hg) — токсичный металл, который циркулирует между атмосферой, океаном и почвами. Естественный фон связан с вулканами и выветриванием, но добыча ртути и золота (амальгамация), а затем сжигание угля и промышленность многократно усилили выпадения.</p>'
        + '<p><span class="source-label">Показатель:</span> коэффициент обогащения относительно доиндустриального фона (=1). Это удобная мера «во сколько раз выше природного уровня».</p>',
        '<p><span class="source-label">Источники:</span> UNEP Global Mercury Assessment; AMAP Assessment 2011/2018; Streets et al. (2019), <i>Global and regional trends in mercury emissions and concentrations</i>, Atmos. Chem. Phys. <a href="https://doi.org/10.5194/acp-19-1555-2019" target="_blank" rel="noopener">DOI</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> глобальный обобщённый ряд (≈), основанный на оценках обогащения/эмиссий.</p>'
      ),
      microplasticPollution: section(
        '<p>Микропластик на шкале 12 тыс. лет — не постепенный древний ряд, а резкий стратиграфический порог: почти нулевой фон на протяжении большей части голоцена и экспоненциальный рост со второй половины XX века, когда началось массовое производство пластмасс.</p>'
        + '<p><span class="source-label">Показатель:</span> репрезентативная концентрация частиц микропластика в датированных осадочных/снежных архивах (частиц/кг сухого осадка) — схематические опорные точки для визуализации, а не единый глобальный измеренный ряд.</p>'
        + '<p><span class="source-label">Как получают данные:</span> датированные донные колонки (морские, эстуарные, озёрные) и ледниковые/снежные архивы; частицы выделяют и идентифицируют методами µFTIR (микро-ИК-Фурье-спектроскопии) или рамановской спектроскопии.</p>',
        '<p><span class="source-label">Источники/репозитории:</span> открытые публикации и наборы данных по осадочным кернам (например, PANGAEA и исследования прибрежных бассейнов, субарктических/арктических заливов), где фиксируются плотность частиц (частиц или масса полимеров на кг сухого осадка) и состав полимеров (ПЭ, ПП, ПЭТ, полиамиды/волокна).</p>'
        + '<p><span class="source-label">Ограничения:</span> разные пороги детектирования по размеру частиц (например, от 10–20 мкм до сотен микрометров), риск лабораторного загрязнения при пробоподготовке и неравномерная биотурбация осадков, «размазывающая» границу появления пластика. Значения приблизительные (≈).</p>'
      ),
      microplasticRemoteSites: section(
        '<p>Карточка показывает примеры удалённых мест, где микропластик уже обнаружен — от полярных льдов до глубоководных желобов. Это не полный глобальный реестр, а «снимок» показательных точек.</p>'
        + '<p><span class="source-label">Арктика и Антарктика:</span> морской лёд (пролив Фрама, Карское/Баренцево моря), снег Шпицбергена, внутренние районы Антарктиды (ледники Юнион, Шанц, район Южного полюса). По исследованиям 2025–2026 гг. (автоматизированная µFTIR, порог ~11 мкм) в свежем антарктическом снегу — от десятков до ~3 000 частиц/л; основная масса частиц &lt;50 мкм. В Арктике важен дальний перенос течениями/воздухом, в Антарктиде на фоновый перенос накладывается локальный вклад экспедиций.</p>'
        + '<p><span class="source-label">Другие удалённые точки:</span> необитаемые океанические острова (напр., о. Хендерсон); атмосферное выпадение в удалённых горных водосборах (Пиренеи, Allen et al. 2019); ультраабиссальные желоба (Марианская впадина, &gt;10 000 м, керны/фауна — концентрации в осадках часто выше, чем на шельфе); высокогорные ледники и снежники (Тибетское нагорье, район Эвереста &gt;5 000–8 000 м, Альпы, Анды); удалённые пещеры и карстовые системы.</p>',
        '<p><span class="source-label">Источники/репозитории:</span> PANGAEA, British Antarctic Survey (NORA), компиляции Cryosphere Microplastics, публикации Allen et al. 2019 (Nature Geoscience), исследования по арктическому морскому льду/снегу, антарктическому снегу, высокогорным ледникам, хадальным желобам и удалённым островам/пещерам. Значения ориентировочные (≈), единицы отличаются по среде (частицы/л, частицы/кг, частицы/м²/сут).</p>'
      ),
      radiationContamination: section(
        '<p>«Сколько всего было сделано радиоактивного загрязнения» нельзя свести к одной однородной глобальной статистике: ядерные испытания, аварии и плановые сбросы АЭС учитываются разными системами, с разной полнотой и единицами.</p>'
        + '<p><span class="source-label">Что показано на графике:</span> накопленная (суммарная) мощность атмосферных ядерных испытаний в мегатоннах тротилового эквивалента — прокси для общего объёма антропогенного радиоактивного загрязнения. Атмосферные испытания дали доминирующие глобальные выпадения (UNSCEAR: суммарная мощность атмосферных испытаний ~440 Мт; выпадения <sup>14</sup>C, <sup>137</sup>Cs, <sup>90</sup>Sr, <sup>239+240</sup>Pu, <sup>131</sup>I и др.).</p>'
        + '<p><span class="source-label">Другие компоненты:</span> плановые сбросы АЭС и ядерного топливного цикла учитываются в базе МАГАТЭ DIRATA (годовые отчёты государств). Крупные аварии (Чернобыль, Фукусима и др.) имеют детальные оценки выбросов по изотопам и картам загрязнения, но мелкие инциденты и ранние периоды документированы неравномерно.</p>',
        '<p><span class="source-label">Источники:</span> UNSCEAR, <i>Sources and Effects of Ionizing Radiation</i> (отчёты по ядерным испытаниям и глобальным выпадениям). <a href="https://unscear.org/unscear/en/publications.html" target="_blank" rel="noopener">UNSCEAR publications</a>. МАГАТЭ DIRATA — <a href="https://www.iaea.org/resources/databases/dirata" target="_blank" rel="noopener">Database on Discharges of Radionuclides to the Atmosphere and Aquatic Environment</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> ряд кумулятивный и приблизительный (≈); он показывает масштаб «сколько всего сделано» по атмосферным испытаниям, а не полный радиологический инвентарь всех источников.</p>'
      ),
      nutrientRunoff: section(
        '<p>Реки собирают биогены (азот и фосфор) с водосборов — из почв, удобрений, навоза и сточных вод — и несут их в эстуарии и прибрежные моря. Избыток биогенов вызывает эвтрофикацию: вспышки водорослей, дефицит кислорода и «мёртвые зоны» на шельфе.</p>'
        + '<p><span class="source-label">Шкала 12 тыс. лет:</span> почти весь голоцен антропогенная нагрузка была небольшой и росла вместе с земледелием и сведением лесов. Резкий перелом — XX век: синтетические удобрения (процесс Габера—Боша) и сжигание топлива многократно увеличили создание реактивного азота, а вместе с ним — сток в реки и моря.</p>'
        + '<p><span class="source-label">Показатель:</span> глобальное антропогенное создание реактивного азота (Мт N/год) — прокси биогенной нагрузки на водные экосистемы. Это не прямое измерение концентрации в каждой реке, а масштаб давления на речные и морские бассейны.</p>'
        + '<p><span class="source-label">Что означает рост:</span> усиление эвтрофикации, цветения воды, дефицита кислорода и прибрежных «мёртвых зон», а также ухудшение качества питьевой воды.</p>',
        '<p><span class="source-label">Источники:</span> Galloway et al. (2008), <i>Transformation of the Nitrogen Cycle: Recent Trends, Questions, and Potential Solutions</i>, Science. <a href="https://doi.org/10.1126/science.1136674" target="_blank" rel="noopener">DOI</a>; Fowler et al. (2013), <i>The global nitrogen cycle in the twenty-first century</i>, Phil. Trans. R. Soc. B. <a href="https://doi.org/10.1098/rstb.2013.0164" target="_blank" rel="noopener">DOI</a>; Smil (1999/2001).</p>'
        + '<p><span class="source-label">Дополнительно:</span> седиментные записи δ<sup>15</sup>N, биогенного кремнезёма и маркеров гипоксии (Mo, U, фораминиферы) в эстуариях и прибрежных морях (PANGAEA / NOAA NCEI) подтверждают рост эвтрофикации и придонной бескислородности в последние столетия. Значения приблизительные (≈).</p>'
      ),
      estuaryMetalPollution: section(
        '<p>Тяжёлые металлы из рудников, металлургии и городских стоков попадают в реки и накапливаются в илах эстуариев, дельт и прибрежных морей. В отличие от атмосферного сигнала в ледяных кернах, речные и морские осадки фиксируют локальный прямой смыв загрязнения с водосбора.</p>'
        + '<p><span class="source-label">Шкала 12 тыс. лет:</span> на фоне природного уровня заметные пики появляются уже в бронзовом и железном веках рядом с центрами добычи (например, устья рек Иберии), усиливаются в римскую эпоху, затем резко возрастают с индустриализацией и массовым использованием свинца в бензине.</p>'
        + '<p><span class="source-label">Показатель:</span> обогащение свинцом (Pb) в речных/эстуарных донных осадках относительно природного голоценового фона (=1). Это репрезентативный сводный индекс (не один разрез), показывающий типичную траекторию речного и прибрежного загрязнения.</p>'
        + '<p><span class="source-label">Что означает рост:</span> накопление токсичных металлов в илах, организмах и пищевых цепях; риски для здоровья людей и речных/прибрежных экосистем.</p>',
        '<p><span class="source-label">Источники:</span> записи тяжёлых металлов в эстуарных/речных осадках (PANGAEA, NOAA NCEI); региональные синтезы по Иберийским эстуариям, Северному морю, дельтам крупных рек. Cooke &amp; Bindler (2015), <i>Lake Sediment Records of Preindustrial Metal Pollution</i> (контекст). <a href="https://doi.org/10.1002/9781118899419.ch6" target="_blank" rel="noopener">DOI</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> значения приблизительные (≈), подобраны как опорные точки для шкалы 12 тыс. лет; реальные уровни сильно различаются по бассейнам и близости к рудным районам.</p>'
      ),
      riverSedimentErosion: section(
        '<p>Вырубка лесов, распашка и выпас скота усиливают эрозию почв: верхний слой грунта смывается с полей и склонов, а реки переносят осадок в поймы, дельты и прибрежные моря. Это ведёт к заилению русел и водоёмов, росту мутности и переносу связанных с частицами загрязнителей и питательных веществ.</p>'
        + '<p><span class="source-label">Шкала 12 тыс. лет:</span> в раннем голоцене эрозия и перенос осадка были близки к природному фону. С ~4–3 тыс. лет назад распашка водосборов ускорила потерю почв и заиление (это видно в речных/дельтовых осадочных записях Нила, Хуанхэ, Миссисипи, Рейна и др.), а в Новое время темпы выросли на порядок из-за интенсивного землепользования.</p>'
        + '<p><span class="source-label">Показатель:</span> глобальная антропогенно ускоренная эрозия почв / вынос осадка в реки относительно природного голоценового фона (=1) — сводный индекс для долгой шкалы.</p>'
        + '<p><span class="source-label">Что означает рост:</span> потеря плодородных почв, заиление русел и водохранилищ, ухудшение качества воды и рост нагрузки на дельты и прибрежные экосистемы.</p>',
        '<p><span class="source-label">Источники:</span> Jenny et al. (2019), <i>Human and climate global-scale imprint on sediment transfer during the Holocene</i>, PNAS. <a href="https://doi.org/10.1073/pnas.1908179116" target="_blank" rel="noopener">DOI</a>; Borrelli et al. (2017), <i>An assessment of the global impact of 21st century land use change on soil erosion</i>, Nature Communications. <a href="https://doi.org/10.1038/s41467-017-02142-7" target="_blank" rel="noopener">DOI</a>; Syvitski et al. (2005), <i>Impact of Humans on the Flux of Terrestrial Sediment to the Global Coastal Ocean</i>, Science.</p>'
        + '<p><span class="source-label">Примечание:</span> значения приблизительные (≈). В XX–XXI вв. плотины задерживают часть речного осадка в водохранилищах, поэтому вынос наносов к океану и эрозия на суше могут расходиться; карточка показывает общий рост давления эрозии и осадочной нагрузки на речные системы.</p>'
      ),
      persistentPollutants: section(
        '<p>Стойкие синтетические загрязнители (POPs) — хлорорганические пестициды (ДДТ и др.), ПХБ (полихлорированные бифенилы) и более новые PFAS — почти не имеют природного фона. Они попадают в реки со стоком с полей и городов, накапливаются в донных осадках эстуариев и морей и передаются по пищевым цепям.</p>'
        + '<p><span class="source-label">Шкала 12 тыс. лет:</span> на протяжении почти всего голоцена их уровень равен нулю. Появление — середина XX века (массовое производство пестицидов и промхимии), пик — 1960–1970-е, затем снижение после запретов и ограничений (Стокгольмская конвенция), но остатки сохраняются десятилетиями. PFAS образуют более позднюю и продолжающуюся волну загрязнения.</p>'
        + '<p><span class="source-label">Показатель:</span> репрезентативная концентрация стойких органохлоридов (ДДТ/ПХБ как маркеры) в датированных водных донных осадках, нг/г сухого осадка — схематические опорные точки (не единый глобальный ряд).</p>'
        + '<p><span class="source-label">Что означает рост:</span> долгоживущее загрязнение вод и донных осадков, бионакопление токсинов в пищевых цепях и риски для здоровья людей и диких видов.</p>',
        '<p><span class="source-label">Источники/репозитории:</span> датированные керны озёрных, эстуарных и морских осадков (PANGAEA, NOAA NCEI); Breivik et al. (2002/2007), глобальное производство/выбросы ПХБ; UNEP, Stockholm Convention on POPs. <a href="https://chm.pops.int/" target="_blank" rel="noopener">Stockholm Convention</a>.</p>'
        + '<p><span class="source-label">Примечание:</span> значения приблизительные (≈). Разные соединения имеют разную историю (ДДТ, ПХБ, диоксины, PFAS), поэтому карточка показывает общий «порог появления» синтетической химии в водной среде, а не полный инвентарь веществ.</p>'
      )
    };
    return {
      population: section(
        '<p>Human numbers grew with agriculture, medicine, and energy use. In recent decades growth is slowing as fertility falls in most regions.</p>',
        '<p><span class="source-label">Data:</span> HYDE 3.3/Our World in Data (historical estimates), UN WPP 2024 (2024–2026, medium variant).</p><p><span class="source-label">Note:</span> pre-statistical values are model/reconstructed estimates.</p>'
      ),
      climate: section(
        '<p>Rapid global warming increases risks of heat extremes, droughts and floods, ice melt and sea-level rise, and puts stress on ecosystems, food systems, and human health. Temperature changes with natural factors (Earth orbit, volcanoes, solar activity) and human factors (greenhouse gases from fossil fuels, land use). Recent warming is mainly driven by rising greenhouse gas concentrations.</p>',
        '<p><span class="source-label">Data:</span> Kaufman et al. Temp12k (Holocene, proxies), NOAA/NCEI (instrumental record).</p><p><span class="source-label">Note:</span> Temp12k is shown with an uncertainty band; instrumental values are annual anomalies.</p>'
      ),
      land: section(
        '<p>People convert land for crops, grazing, and settlements. Agricultural expansion is a major driver of habitat loss, though some areas also see land abandonment and regrowth.</p>',
        '<p><span class="source-label">Data:</span> HYDE 3.5 (cropland, grazing, built-up), distributed by Our World in Data.</p><p><span class="source-label">Units:</span> land area in ha; bar shows category share of total land area.</p>'
      ),
      forestCover: section(
        '<p>Forest and vegetation cover change with climate, natural fires, and human activity. After the last ice age forests expanded northward, and over the last millennia they declined in many regions due to agriculture, grazing, and logging.</p><p><span class="source-label">Important:</span> pollen can estimate vegetation and tree cover, but it cannot determine how intact, old-growth, biodiverse, or fragmented a forest was. Pollen reconstructions give a regionally averaged picture, not a precise forest map at every point.</p>',
        '<p><span class="source-label">Primary source:</span> LegacyVegetation 1.0, Herzschuh et al. 2025, <i>Earth System Science Data</i> (DOI 10.5194/essd-17-2007-2025). Northern Hemisphere reconstruction of plant cover and total tree cover from pollen archives over the last 14 ka (REVEALS, 2773 records; North America, Europe, Asia; regional coverage is uneven).</p><p><span class="source-label">Additional:</span> European Forest Cover During the Past 12,000 Years (Zanon et al. 2018, PANGAEA 886656); Reading Palaeofire Database (Harrison et al. 2022, <i>ESSD</i>, DOI 10.5194/essd-14-1109-2022) — history of natural and anthropogenic fires from charcoal records.</p><p><span class="source-label">Modern anchor:</span> FAO Global Forest Resources Assessment 2025 (1990–2025) — global forest area as a share of land. This is a different metric than the NH mean REVEALS tree cover, so the 1800–1990 transition is shown as a dashed bridge.</p><p><span class="source-label">Note:</span> the chart series is a time-binned average of mean tree cover across available LegacyVegetation records; it is not global forest area in ha.</p>'
      ),
      co2: section(
        '<p>A rapid CO₂ rise is risky mainly because of its speed: climate, oceans, and ecosystems cannot adapt fast enough. Extra CO₂ strengthens the greenhouse effect and warming, and also drives ocean acidification; some impacts (ocean heat uptake, ice melt, and sea-level rise) unfold over decades to centuries and persist for a long time.</p>'
        + '<p>CO₂ also varies naturally on geological and climate timescales as carbon shifts between the atmosphere, ocean, biosphere, and rocks. During glacial–interglacial cycles concentrations changed slowly, and through most of the preindustrial Holocene they stayed around ~260–280 ppm.</p>'
        + '<p>The recent jump is driven by human activity — burning fossil fuels, cement production, and deforestation. Oceans and ecosystems absorb part of emissions, but about half accumulates in the atmosphere.</p>',
        '<p><span class="source-label">Deep history:</span> Antarctic ice core composite, Bereiter et al. 2015 (1σ).</p><p><span class="source-label">1–1978:</span> Law Dome spline, MacFarling Meure 2006 / Etheridge 1996.</p><p><span class="source-label">1979–2026:</span> NOAA GML global annual mean; Aug 2026 is a seasonally adjusted trend.</p>'
      ),
      methane: section(
        '<p>Methane (CH₄) is a powerful greenhouse gas. Its concentration changes with natural sources (wetlands, termites, geological seeps) and human sources (livestock, rice cultivation, fossil fuel extraction, landfills). During the Holocene, CH₄ declined then rose again long before industrialization; the causes of that reversal are debated.</p><p><span class="source-label">Important:</span> measured gas concentration is not the same as emission volume. Sources and emission intensity are reconstructed separately, using models and isotopic analysis.</p>',
        '<p><span class="source-label">Holocene:</span> Beck et al. 2018, Bipolar Holocene Composite, NOAA/NCEI study 25350 (GISP2, GRIP, NGRIP, WAIS, TALDICE, EDC cores; smoothed NH+SH splines).</p><p><span class="source-label">Modern:</span> NOAA GML global annual mean CH₄ (1984–2025).</p>'
      ),
      n2o: section(
        '<p>Nitrous oxide (N₂O) is a long-lived greenhouse gas and ozone-depleting substance. Natural sources come from microbial processes in soils and oceans (nitrification and denitrification), while human sources include fertilizers, agriculture, and industry. Over the Holocene, N₂O concentration varied on millennial scales, reflecting changes in climate and biogeochemical cycles.</p><p><span class="source-label">Important:</span> measured gas concentration is not the same as emission volume. Sources and emission intensity are reconstructed separately, using models and isotopic analysis.</p>',
        '<p><span class="source-label">Deglaciation / early Holocene:</span> Schilt et al. 2014, Flückiger et al. 2002 (ice cores, via Köhler et al. 2017 compilation, PANGAEA 871266).</p><p><span class="source-label">Holocene:</span> Azharuddin et al. 2024, SPICE ice core N₂O, PANGAEA 964081 (DOI 10.1029/2023EA002840).</p><p><span class="source-label">Gap/modern:</span> Law Dome spline (MacFarling Meure et al. 2006, NOAA/NCEI 9959) and NOAA GML global annual mean N₂O (2001–2025).</p>'
      ),
      oceanPh: section(
        '<p>The ocean absorbs part of atmospheric CO₂. Dissolved CO₂ forms carbonic acid, lowering pH — known as ocean acidification. This makes it harder for many marine organisms to build shells and skeletons.</p>',
        '<p><span class="source-label">Deep estimate:</span> dashed approximation from CO₂ (calibrated to Jiang 2023), not a direct proxy measurement.</p><p><span class="source-label">1750–1980:</span> Jiang et al. 2023, NCEI 0259391 (inter-model std).</p><p><span class="source-label">1985–2025:</span> WMO 2025 Fig. 5 / Copernicus Marine (digitized).</p>'
      ),
      biosphere: section(
        '<p>Wild vertebrate populations decline due to habitat loss, exploitation, pollution, invasive species, and climate change. LPI tracks average population-size change, not the number of species.</p>',
        '<p><span class="source-label">1970–2022:</span> Living Planet Index, LPR 2026 (1970=100).</p><p><span class="source-label">Long history:</span> dashed line is a natural land index (1970=100) from HYDE 3.5: land share excluding cropland, grazing, and built-up. It is a pressure proxy, not a direct species-diversity index.</p>'
      ),
      seaLevel: section(
        '<p>Sea level changes with ocean water volume and basin shape. In glacial periods water is stored in ice sheets and sea level is lower. Warming melts ice and expands seawater, raising sea level.</p>',
        '<p><span class="source-label">History:</span> GMSL reconstruction in `PLANET_DATA.seaLevel` (σ), baseline shifted to 1993–2008 average.</p><p><span class="source-label">1880–2020:</span> Our World in Data / Church & White 2011 + UHSLC.</p><p><span class="source-label">2021–2025:</span> NASA/NOAA estimate points.</p>'
      ),
      iceArea: section(
        '<p>Ice sheet area depends on temperature and precipitation. In cold periods ice accumulates; in warm periods it melts. Recent shrinkage is linked to human-caused warming, especially in Greenland and Antarctica.</p>',
        '<p><span class="source-label">Metric:</span> approximate area of land ice sheets and glaciers (M km²).</p><p><span class="source-label">Method:</span> estimated from GMSL by linear calibration (modern ~15.6M km²; LGM ~52M km² at −120 m). Not direct mapping; not sea ice.</p>'
      ),
      nightSky: section(
        '<p>Artificial lighting from cities, roads, and industry scatters in the atmosphere and creates light pollution. It shrinks areas of truly dark sky, disrupts animal navigation, insects, plants, and circadian rhythms, and hides the starry sky from people.</p>',
        '<p><span class="source-label">Anchor data:</span> Falchi et al., 2016 — The New World Atlas of Artificial Night Sky Brightness; sky brightness categories relative to natural levels.</p><p><span class="source-label">Satellites:</span> DMSP/OLS (1992–2013) and VIIRS/DNB (2012+) show trends, but the series cannot be merged into a single homogeneous record without methodological adjustment.</p><p><span class="source-label">Limitation:</span> for the Holocene, near-natural darkness is assumed, but the exact share of pristine sky cannot be reconstructed; satellite radiance is not the same as sky quality for a human observer.</p>'
      ),
      energyBySource: section(
        '<p>Global primary energy use is the sum of all energy sources, broken down into layers by fuel type. The stacked layers show each source\'s share of total energy supply.</p>',
        '<p><span class="source-label">Chart:</span> Energy use by source; original Our World in Data "Global primary energy use by source", <a href="https://ourworldindata.org/grapher/global-primary-energy-by-source" target="_blank" rel="noopener">ourworldindata.org/grapher/global-primary-energy-by-source</a>. Local data snapshot, no network dependency.</p>'
        + '<p><span class="source-label">Data source:</span> Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data.</p>'
        + '<p><span class="source-label">Sources (layers):</span> Oil, Gas, Coal, Nuclear, Hydropower, Wind, Solar, Biofuels, Other renewables (geothermal, biomass, and waste), Traditional biomass (Smil; fuelwood, charcoal, crop residues, and dung).</p>'
        + '<p><span class="source-label">Unit:</span> Measured in terawatt-hours of total energy supply. (TWh)</p>'
        + '<p><span class="source-label">Date range:</span> 1800–2025. For the World, data before 1965 (going back to 1800) comes from Vaclav Smil\'s historical estimates (2017).</p>'
        + '<p><span class="source-label">Last updated:</span> June 30, 2026. <span class="source-label">Next expected update:</span> June 2027.</p>'
        + '<p><span class="source-label">Note (Our World in Data):</span> Traditional biomass is included but, in the absence of more recent data, it is assumed constant since 2015. Traditional biomass (Smil 2017, available at the global level only) is separate from commercial total energy supply, but shown here as its own layer.</p>'
        + '<p><span class="source-label">How is this data described by its producer?</span> Based on gross generation and not accounting for cross-border electricity supply. Energy from non-combustible renewable generation is accounted for on the energy content of their gross electrical output. See https://www.energyinst.org/statistical-review for more details on this methodology. The Energy Institute Statistical Review of World Energy analyses data on world energy markets from the prior year. Biofuels: volumes have been adjusted for energy content; includes biogasoline (such as ethanol) and biodiesel (including sustainable aviation fuels). Oil: inland demand plus international aviation and marine bunkers and refinery fuel and loss; biogasoline (such as ethanol) and biodiesel are excluded while derivatives of coal and natural gas are included. Gas: excludes natural gas converted to liquid fuels but includes derivatives of coal as well as natural gas consumed in Gas-to-Liquids transformation.</p>'
        + '<p><span class="source-label">Retrieved from:</span> <a href="https://www.energyinst.org/statistical-review/" target="_blank" rel="noopener">https://www.energyinst.org/statistical-review/</a>. Retrieved on July 2, 2026. Citation: Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data.</p>'
        + '<p class="info-section-title">Experimental pre-1800 reconstruction (dotted layer)</p>'
        + '<p><span class="source-label">Status:</span> <b>approximate / estimate / experimental</b> — NOT measured data; kept separate from the OWID measured series; lower/central/upper in data; on chart translucent from floor to upper + faint dotted walls; no central dotted line; lower edge pinned to chart floor; no false precision; not smoothly interpolated.</p>'
        + '<p><span class="source-label">What:</span> traditional biomass (burned biomass primary energy: fuelwood + charcoal + dung + crop residues + industrial biomass fuel), pre-1800 back to 12,000 BCE.</p>'
        + '<p><span class="source-label">Model:</span> E(t)=Σ Pᵣ(t)·qᵣ(t); regional population × per-capita burned biomass; regions = 6 OWID world regions; q = q_domestic + q_industrial; documented per-phase ranges; climate/forest multiplier per region; society phases hunter-gatherer / early agriculture / established agrarian+pastoral+ancient urban / medieval pre-industrial.</p>'
        + '<p><span class="source-label">Population:</span> OWID "population" (HYDE 3.3 base); explicit backward extrapolation −12,000→−10,000; recommended principal source HYDE 3.5 (doi:10.24416/UU01-F45D44); note OWID population starts at −10,000.</p>'
        + '<p><span class="source-label">Anchors (calibration range checks, NOT fitted; heterogeneous, not directly comparable):</span> Smil 2017 Roman ~200 CE ~10 GJ/cap/yr fuel ≈ 2,778 kWh/cap/yr; Malanima 4.6–9.2 GJ/cap/yr (1,278–2,556 kWh) early Roman; Lenton et al. 2016 early Neolithic TOTAL energy capture 3.9–16.7 TWh/yr (incl. food/feed, NOT burned biomass); Janssen et al. 2017 Sagalassos II CE 0.019–0.070 TWh (local, not global); hunter-gatherer total capture 3.5 / 8 GJ/cap/yr (Reijnders 2006; Fish Creek; incl food); Khasi agricultural 1.6 GJ/cap/yr; OWID/Smil measured traditional biomass at 1800 ~5,556 TWh.</p>'
        + '<p><span class="source-label">Honesty note:</span> raw model (uncalibrated) 1799 central ≈ ~2.3k TWh vs measured OWID 1800 ~5.5k TWh; upper bound covers it; <b>chart applies transparent endpoint calibration k=measuredFirstBiomass@1800/recon1799 for rendering only; model data unchanged; raw model NOT silently fitted</b>; NOT a verified historical dataset.</p>'
        + '<p><span class="source-label">Sources / references:</span> Smil (2017) <i>Energy and Civilization</i>; Malanima (2006–2022); Lenton et al. (2016) <i>Revolutions in energy input and material cycling in Earth history and human history</i>, Earth Syst. Dynam. 7, 353–370, doi:10.5194/esd-7-353-2016 (+supplement); Reijnders (2006); Dal Corso et al. (2019) Neolithic/Chalcolithic; Warde (2019); Janssen et al. (2017) Sagalassos; Becker et al. (2020) Elba iron/charcoal; Szabó et al. (2015) Moravia; Galloway, Keene &amp; Murphy (1996) London.</p>'
        + '<p><span class="source-label">Calibration cases (regional, not global):</span> Maidanetske (3990–3640 BCE, Ukraine); Sagalassos (II CE, Anatolia); Elba (IV BCE–II CE, metallurgy); medieval Moravia (~1400); medieval London (1290–1400).</p>'
        + '<p><span class="source-label">Separate components &amp; avoid double counting:</span> domestic (firewood, dung, crop residues) vs industrial (metallurgy, pottery, lime, crafts, public baths, urban infrastructure); charcoal counted once as fuel; raw wood sacrificed to make charcoal not counted twice.</p>'
        + '<p><span class="source-label">Uncertainty:</span> population, per-capita q, fuel mass→energy conversion, combustion efficiency, missing industrial activity, regional variation, phase timing; very wide for prehistory; coarse 100-yr + anchor steps pre-1800; top-down supply vs bottom-up demand not independently reconciled (see model comments in modules/energy-reconstruction.js).</p>'
      ),
    coralBleaching: section(
        '<p>Coral bleaching happens when stressed corals lose their symbiotic algae (zooxanthellae) and turn pale. Bleaching does not always mean death: if stress eases, corals can recover, but prolonged or repeated heat stress increases mortality risk.</p>'
        + '<p><span class="source-label">Important:</span> the bar shows the share of global coral reef area exposed to bleaching-level heat stress (NOAA Coral Reef Watch, Alert Level 1+, DHW ≥ 4). This measures conditions that promote bleaching, not direct observation of color loss in every individual coral.</p>',
        '<p><span class="source-label">Data:</span> NOAA Coral Reef Watch — global mass coral bleaching events. 1st event: 1998 (~21% of reef area exposed to bleaching-level heat stress; widely reported estimate). 3rd event: 2014–2017, 68.2% of reef area (NOAA CRW). 4th event: 2023–2025, ~84.4% of reef area as of 2025-09-30 (NOAA CRW).</p>'
        + '<p><span class="source-label">Context:</span> NOAA confirms four global mass bleaching events (1998, 2010, 2014–2017, 2023–2025). The cumulative reef-area share for the 2nd event (2010) is omitted here to avoid using an uncertain value.</p>'
        + '<p><span class="source-label">Sources:</span> <a href="https://coralreefwatch.noaa.gov/satellite/research/coral_bleaching_report.php" target="_blank" rel="noopener">NOAA Coral Reef Watch</a>; Global Coral Bleaching Database / van Woesik &amp; Kratochwill 2022 for field bleaching observations.</p>'
      ),
    extinctSpecies: section(
        '<p>This card shows the number of species recorded as extinct (EX) or extinct in the wild (EW) since 1500, based on the IUCN Red List. It is not a complete count of all extinctions: many species disappear unrecorded or were never scientifically described.</p>'
        + '<p><span class="source-label">Important:</span> the year of last observation is not the year of extinction, and status recognition can take decades. This cumulative registry is a lower bound, not a precise extinction rate.</p>'
        + '<p><span class="source-label">Timeline dynamics:</span> values between 1500 and 2025 are linearly interpolated from 0 to the IUCN 2025 snapshot; this is a visual approximation, not an exact registry chronology.</p>',
        '<p><span class="source-label">Source:</span> IUCN Red List of Threatened Species (2025), processed by Our World in Data — <a href="https://ourworldindata.org/grapher/extinct-species-since-1500" target="_blank" rel="noopener">Recorded species extinctions since 1500</a>.</p>'
        + '<p><span class="source-label">Metric:</span> EX + EW by group; “Others” includes remaining taxa from the IUCN/OWID table. 2025 assessment snapshot.</p>'
      ),
    extinctionRate: section(
        '<p>Extinction rate is usually expressed in E/MSY — extinctions per million species-years. This allows comparison of modern rates with the background rate reconstructed from the fossil record.</p>'
        + '<p><span class="source-label">Estimates:</span> background rates are commonly estimated at ~0.1–2 E/MSY. IPBES estimates that the current extinction rate is at least tens to hundreds of times higher than the average over the last 10 million years; around one million species are threatened, and the rate continues to increase. Modern estimates vary greatly by taxonomic group and methodology.</p>'
        + '<p><span class="source-label">Important:</span> this cannot be reliably converted into a universal number of species disappearing every day. We do not know the exact total number of species, especially insects, fungi, and microorganisms; extinctions are also often detected with delay.</p>'
        + '<p><span class="source-label">Status relative to a mass extinction:</span> the data indicate an ongoing acceleration of extinction that could potentially lead to a sixth mass extinction. The process is underway, but its final scale is not predetermined. It is not currently classified as a mass extinction; that threshold is typically defined as the loss of about 75% of species over a relatively short geological interval.</p>',
        '<p><span class="source-label">Sources:</span> <a href="https://www.ipbes.net/news/Media-Release-Global-Assessment" target="_blank" rel="noopener">IPBES Global Assessment (2019)</a>; <a href="https://doi.org/10.1126/sciadv.1400253" target="_blank" rel="noopener">Ceballos et al. 2015, Science Advances</a>; <a href="https://doi.org/10.1111/cobi.12380" target="_blank" rel="noopener">Pimm et al. 2014, Conservation Biology</a>; <a href="https://doi.org/10.1111/cobi.12380" target="_blank" rel="noopener">De Vos et al. 2015</a>.</p>'
        + '<p><span class="source-label">Note:</span> chart values are approximate order-of-magnitude anchors (dashed), not an exact global count across all taxa.</p>'
      ),
    megafaunaAbundance: section(
        '<p>Estimated total abundance of large terrestrial animals (megafauna) shows a sharp decline after the Late Pleistocene and Early Holocene. Bergman et al. reconstruct a decline from ~1.1 billion individuals in a baseline period to ~80 million today across 457 megafauna species.</p>'
        + '<p><span class="source-label">Important:</span> 1.1 billion is not a 12,000-years-ago value; it is a comparative baseline for 100,000–742,000 years ago. The 92–95% decline over the past ~50,000 years refers to total megafauna abundance/biomass/energy turnover; intermediate chart points are an approximate reconstruction.</p>',
        '<p><span class="source-label">Source:</span> Bergman et al. (2023), <i>Worldwide Late Pleistocene and Early Holocene population declines in extant megafauna...</i>, Nature Communications. <a href="https://doi.org/10.1038/s41467-023-43426-5" target="_blank" rel="noopener">DOI</a> · <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10667484/" target="_blank" rel="noopener">PMC</a>.</p>'
        + '<p><span class="source-label">Note:</span> approximate values are shown as dashed lines.</p>'
      ),
    wildMammalBiomass: section(
        '<p>This card shows reconstructed biomass of wild terrestrial mammals. The long-run part (roughly from 100,000 years ago to the 19th century) is based on approximate reconstructions (high uncertainty); the modern part uses Greenspoon et al. (2025) estimates for 1850–2020.</p>'
        + '<p><span class="source-label">Important:</span> the series use different methods and are not joined into one continuous series — the chart keeps a method/source boundary. Pre-10,000 BCE values are indicative.</p>',
        '<p><span class="source-label">Sources:</span> Our World in Data / Barnosky 2008 (long-run reconstruction); Greenspoon et al. (2025), <i>The global biomass of mammals since 1850</i>, Nature Communications. <a href="https://doi.org/10.1038/s41467-025-63888-z" target="_blank" rel="noopener">DOI</a> · <a href="https://ourworldindata.org/wild-mammal-decline" target="_blank" rel="noopener">OWID</a>.</p>'
        + '<p><span class="source-label">Note:</span> approximate data is shown as a gold dashed line; the source boundary is not smoothed.</p>'
      ),
    marineFoodWeb: section(
        '<p><span class="source-label">What this card shows:</span> after the Ice Age, coastal waters teemed with large, long-lived predators (big cod, seals, seabirds, etc.). Over time people depleted the largest, easiest prey and shifted to smaller, lower food-web species — erasing memory of former abundance ("fishing down the food web"). This is not just a change in catch: removing top predators reshapes ecosystems (trophic cascades), and a falling mean trophic level (MTL) signals hidden fragility even when total catch tonnage stays high.</p>'
        + '<p><span class="source-label">How we know:</span> bones of fish, marine mammals, and birds from shell middens and coastal sites (archaeozoology); chemical traces in bones (stable isotopes δ15N/δ13C show who ate whom); ancient DNA and biogeochemical markers in coastal sediments and seabird colonies; and historical logbooks and catch archives from the 17th–20th centuries.</p>'
        + '<p><span class="source-label">Three cross-cutting indicators:</span> <b>mean trophic level (MTL)</b> — the "rung" of the food chain of the catch (top predators like cod/tuna ≈ 4+, plankton-eating fish and invertebrates ≈ 2–3); <b>body size</b> (from bone/otolith measurements); and <b>δ15N/δ13C shifts</b> (corrected for the Suess effect) — revealing food-web restructuring, not just changing catches.</p>'
        + '<p><span class="source-label">Why this is not one series:</span> it combines different evidence types from different regions (NISP/MNI from excavations ≠ logbooks ≠ modern surveys). The chart shows schematic MTL anchors, not a single global statistic.</p>',
        '<p><span class="source-label">Key datasets/sources:</span> ZooArchNet, Neotoma (FAUNMAP/coastal middens), tDAR/Open Context, BoneCommons/ICAZ (archaeofauna). IsoBank and IsoMemo/CIMA, CSIA-AA compilations (PANGAEA/Dryad) — isotopes. sedaDNA in ENA/PANGAEA and ornithogenic deposits (PANGAEA/NOAA NCEI) — natural Holocene records. HMAP (OBIS/PANGAEA), AOWV/Maury/WhalingHistory — historical bridge. Trophic-level calibration: FishBase/SeaLifeBase. Global catch MTL estimates: Pauly et al. 1998 (<i>Science</i>); Pauly & Watson 2005; Sea Around Us.</p>'
        + '<p><span class="source-label">Note:</span> MTL values on the chart are illustrative anchor points (≈) showing the typical "fishing down" shift. After 2000 the global aggregate MTL plateaued in some assessments due to offshore/deeper expansion of fisheries ("fishing through"), while many coastal regions continued to decline; real values vary widely by region and method.</p>'
      ),
    livingLongLived: section(
        '<p>This card shows currently living long-lived organisms — trees, clonal plants, seagrass, a coral colony, and a fungal genet. Age is shown for the selected timeline year. The horizontal line shows what share of the 10,000 BCE–2026 timeline (12,026 years) the organism has been alive: if it already existed at 10,000 BCE, the line spans from the left edge to 2026.</p>'
        + '<p><span class="source-label">How age is estimated:</span> methods depend on the organism. <b>Dendrochronology</b> (tree-ring counting and cross-dating) is used for individual trees (Methuselah, Gran Abuelo, Sarv-e Abarkuh), though very old/hollow trees can be hard to date exactly. <b>Radiocarbon dating</b> is used for coral colony skeletons (Leiopathes) and ancient organic material. <b>Clonal genetics</b> uses genome comparison, somatic-mutation accumulation, mutation-rate estimates, and colony size/growth rate (Pando, Jurupa Oak, Posidonia oceanica). <b>Radiocarbon + root-system genetics</b> is used for clonal spruce (Old Tjikko), where living trunks are much younger than the root system. <b>Indirect geological evidence</b>: King’s Lomatia age is inferred from fossilized leaves of the same lineage (≥43,600 years), not direct dating of the living plant. <b>Spread-rate modeling</b> estimates fungal genet age from area and mycelial growth rate (Humongous Fungus), giving a wide range. <b>Historical records/tradition</b> are used for Jaya Sri Maha Bodhi (planted 288 BCE).</p>'
        + '<p><span class="source-label">Important:</span> most ages are approximate (≈). For clonal organisms this is the age of the genetic lineage/root system/colony, not individual trunks or polyps. Pando’s age is updated to the 2026 eLife reviewed preprint (~12,000–37,000 years; the earlier 80,000-year figure was an upper model bound).</p>'
        + '<p><span class="source-label">Images:</span> AI-generated illustrations (GPT), used as illustrative placeholders.</p>',
        '<p><span class="source-label">Sources/references:</span> scientific publications and reviews for Lomatia tasmanica, Pando, Quercus palmeri (Jurupa Oak), Posidonia oceanica, Larrea tridentata (King Clone), Old Tjikko, Alerce Milenario, Armillaria ostoyae (Humongous), Methuselah, Leiopathes sp., Sarv-e Abarkuh, Jaya Sri Maha Bodhi. Estimates may be updated.</p>'
      ),
      leadPollution: section(
        '<p>Lead (Pb) released by ore smelting and fuel burning travels as aerosols over thousands of kilometers and is deposited in ice and peat. Greenland ice cores record a natural background, a sharp rise during ancient silver/lead mining (including Roman), a decline after Rome’s fall, medieval growth, and a powerful peak in the leaded-gasoline era followed by a drop after phase-out.</p>'
        + '<p><span class="source-label">Important:</span> the series shows representative anchor points (pg/g in ice) to visualize the long-run story; it is not a full sub-annual ice-core profile.</p>',
        '<p><span class="source-label">Source:</span> McConnell et al. (2018), <i>Lead pollution recorded in Greenland ice indicates European emissions tracked plagues, wars, and imperial expansion during antiquity</i>, PNAS. <a href="https://doi.org/10.1073/pnas.1721818115" target="_blank" rel="noopener">DOI</a>. Also: NGRIP/GRIP/NEEM ice-core projects (NOAA NCEI Paleoclimatology).</p>'
        + '<p><span class="source-label">Note:</span> values are approximate (≈), chosen as anchors for the 12k-year scale.</p>'
      ),
      so2Emissions: section(
        '<p>Sulfur dioxide (SO₂) is produced by burning coal and oil and by smelting ores. In the atmosphere it forms sulfate aerosols that drive acid rain, smog, and health damage. Global emissions rose with industrialization and fell after late-20th-century peaks thanks to fuel and flue-gas controls.</p>'
        + '<p><span class="source-label">Important:</span> this shows anthropogenic emissions (Mt SO₂/yr), not the natural volcanic background that appears as separate spikes in ice cores.</p>',
        '<p><span class="source-label">Source (1750+):</span> Community Emissions Data System (CEDS) / Hoesly et al. 2018, Smith et al.; processed by Our World in Data — <a href="https://ourworldindata.org/air-pollution" target="_blank" rel="noopener">Air pollution</a>.</p>'
        + '<p><span class="source-label">Before 1750:</span> no global anthropogenic emissions inventory exists (CEDS starts at 1750). Pre-1750 points are rough order-of-magnitude preindustrial anchors (metal smelting/early coal use), marked approximate (≈). For pre-1750 natural sulfur context see volcanic stratospheric sulfur injection reconstructions (e.g., HolVol, Sigl et al. 2021, PANGAEA) — a different metric.</p>'
      ),
      blackCarbon: section(
        '<p>Black carbon (soot) is produced by incomplete combustion of biomass and fossil fuels. It darkens snow and ice, accelerating melt, and affects climate and health. In Arctic/Greenland ice cores the background reflects fires and climate, while the sharp 19th–20th century rise is linked to coal and industry.</p>'
        + '<p><span class="source-label">Important:</span> representative values (ng/g) for a long-run scale; real ice cores have annual/sub-annual resolution.</p>',
        '<p><span class="source-label">Source:</span> McConnell et al. (2007), <i>20th-Century Industrial Black Carbon Emissions Altered Arctic Climate Forcing</i>, Science. <a href="https://doi.org/10.1126/science.1144856" target="_blank" rel="noopener">DOI</a>; NOAA NCEI / PANGAEA ice-core black carbon records.</p>'
        + '<p><span class="source-label">Note:</span> values are approximate (≈).</p>'
      ),
      mercuryPollution: section(
        '<p>Mercury (Hg) is a toxic metal cycling between air, ocean, and soils. Natural background comes from volcanoes and weathering, but mercury/gold mining (amalgamation) and later coal burning and industry multiplied deposition many times over.</p>'
        + '<p><span class="source-label">Metric:</span> enrichment factor relative to the preindustrial baseline (=1) — a simple “how many times above natural background” measure.</p>',
        '<p><span class="source-label">Sources:</span> UNEP Global Mercury Assessment; AMAP Assessment 2011/2018; Streets et al. (2019), <i>Global and regional trends in mercury emissions and concentrations</i>, Atmos. Chem. Phys. <a href="https://doi.org/10.5194/acp-19-1555-2019" target="_blank" rel="noopener">DOI</a>.</p>'
        + '<p><span class="source-label">Note:</span> global aggregated series (≈), based on enrichment/emission estimates.</p>'
      ),
      microplasticPollution: section(
        '<p>Microplastics on a 12,000-year timeline are not a gradual ancient record but a sharp stratigraphic threshold: a near-zero background through most of the Holocene and exponential growth since the mid-20th century, when mass plastics production took off.</p>'
        + '<p><span class="source-label">Metric:</span> representative microplastic particle concentration in dated sediment/snow archives (particles/kg dry sediment) — schematic anchor points for visualization, not a single global measured series.</p>'
        + '<p><span class="source-label">How the data are obtained:</span> dated sediment cores (marine, estuarine, lake) and glacier/snow archives; particles are isolated and identified by µFTIR (micro-Fourier-transform infrared spectroscopy) or Raman spectroscopy.</p>',
        '<p><span class="source-label">Sources/repositories:</span> open publications and sediment-core datasets (e.g., PANGAEA and studies of coastal basins and subarctic/Arctic bays) reporting particle density (count or polymer mass per kg dry sediment) and polymer composition (PE, PP, PET, polyamides/fibers).</p>'
        + '<p><span class="source-label">Limitations:</span> different size-detection thresholds (e.g., 10–20 µm to hundreds of µm), lab contamination risk during preparation, and uneven bioturbation that can smear the onset boundary. Values are approximate (≈).</p>'
      ),
      microplasticRemoteSites: section(
        '<p>This card shows example remote locations where microplastics have already been detected — from polar ice to deep-sea trenches. It is a snapshot of illustrative sites, not a complete global registry.</p>'
        + '<p><span class="source-label">Arctic & Antarctica:</span> Arctic sea ice (Fram Strait, Kara/Barents seas), Svalbard snow, and inland Antarctica (Union Glacier, Schanz Glacier, South Pole area). 2025–2026 studies using automated µFTIR (detection limit ~11 µm) report from tens up to ~3,000 particles/L in fresh Antarctic snow; most particles are &lt;50 µm. In the Arctic, long-range transport by ocean currents/air dominates; in Antarctica, background transport is mixed with local expedition/station inputs.</p>'
        + '<p><span class="source-label">Other remote sites:</span> uninhabited oceanic islands (e.g., Henderson Island); atmospheric deposition in a remote mountain catchment (Pyrenees, Allen et al. 2019); ultra-abyssal trenches (Mariana Trench, &gt;10,000 m; sediment cores/fauna — sediment concentrations often exceed shelf levels because trenches act as particle traps); high-mountain glaciers/snowfields (Tibetan Plateau, Everest region &gt;5,000–8,000 m, Alps, Andes); remote caves/karst systems.</p>',
        '<p><span class="source-label">Sources/repositories:</span> PANGAEA, British Antarctic Survey (NORA), Cryosphere Microplastics compilations, Allen et al. 2019 (Nature Geoscience), and published studies on Arctic sea ice/snow, Antarctic snow, high-mountain glaciers, hadal trenches, and remote islands/caves. Values are indicative (≈); units differ by medium (particles/L, particles/kg, particles/m²/day).</p>'
      ),
      radiationContamination: section(
        '<p>“How much radioactive contamination has been done in total” cannot be reduced to one homogeneous global statistic: nuclear tests, accidents, and routine NPP discharges are tracked by different systems, with different completeness and units.</p>'
        + '<p><span class="source-label">What the chart shows:</span> cumulative yield of atmospheric nuclear tests (megatons TNT equivalent) — a proxy for the total amount of anthropogenic radioactive contamination. Atmospheric tests produced the dominant global fallout (UNSCEAR: ~440 Mt cumulative atmospheric yield; fallout of <sup>14</sup>C, <sup>137</sup>Cs, <sup>90</sup>Sr, <sup>239+240</sup>Pu, <sup>131</sup>I, etc.).</p>'
        + '<p><span class="source-label">Other components:</span> routine NPP/fuel-cycle discharges are reported to the IAEA DIRATA database (annual state submissions). Major accidents (Chernobyl, Fukushima, etc.) have detailed isotope-release estimates and contamination maps, but small incidents and early periods are unevenly documented.</p>',
        '<p><span class="source-label">Sources:</span> UNSCEAR, <i>Sources and Effects of Ionizing Radiation</i> (reports on nuclear tests and global fallout). <a href="https://unscear.org/unscear/en/publications.html" target="_blank" rel="noopener">UNSCEAR publications</a>. IAEA DIRATA — <a href="https://www.iaea.org/resources/databases/dirata" target="_blank" rel="noopener">Database on Discharges of Radionuclides to the Atmosphere and Aquatic Environment</a>.</p>'
        + '<p><span class="source-label">Note:</span> cumulative, approximate series (≈); it shows the scale of “how much was done” by atmospheric testing, not a complete radiological inventory of all sources.</p>'
      ),
      nutrientRunoff: section(
        '<p>Rivers collect nutrients (nitrogen and phosphorus) from their catchments — soils, fertilizers, manure, and sewage — and carry them to estuaries and coastal seas. Excess nutrients drive eutrophication: algal blooms, oxygen loss, and coastal “dead zones.”</p>'
        + '<p><span class="source-label">The 12,000-year view:</span> through most of the Holocene anthropogenic nutrient pressure was small and grew slowly with farming and deforestation. The sharp break comes in the 20th century: synthetic fertilizers (Haber–Bosch) and fossil-fuel NOx multiplied reactive nitrogen creation, and with it nutrient runoff to rivers and seas.</p>'
        + '<p><span class="source-label">Metric:</span> global anthropogenic reactive nitrogen (Nr) creation (Mt N/yr) — a proxy for nutrient pressure on aquatic ecosystems. It is not a direct concentration measurement in every river, but a measure of basin-scale pressure on rivers and coastal waters.</p>'
        + '<p><span class="source-label">What higher values mean:</span> stronger eutrophication, algal blooms, oxygen loss, coastal dead zones, and degraded drinking-water quality.</p>',
        '<p><span class="source-label">Sources:</span> Galloway et al. (2008), <i>Transformation of the Nitrogen Cycle: Recent Trends, Questions, and Potential Solutions</i>, Science. <a href="https://doi.org/10.1126/science.1136674" target="_blank" rel="noopener">DOI</a>; Fowler et al. (2013), <i>The global nitrogen cycle in the twenty-first century</i>, Phil. Trans. R. Soc. B. <a href="https://doi.org/10.1098/rstb.2013.0164" target="_blank" rel="noopener">DOI</a>; Smil (1999/2001).</p>'
        + '<p><span class="source-label">Also:</span> sediment records of δ<sup>15</sup>N, biogenic silica, and hypoxia markers (Mo, U, benthic foraminifera) in estuaries and coastal seas (PANGAEA / NOAA NCEI) document rising eutrophication and bottom-water oxygen loss in recent centuries. Values are approximate (≈).</p>'
      ),
      estuaryMetalPollution: section(
        '<p>Heavy metals from mines, smelting, and urban runoff enter rivers and accumulate in estuary, delta, and coastal-sea sediments. Unlike the atmospheric signal in ice cores, river and marine sediments record direct local wash-off of contamination from the catchment.</p>'
        + '<p><span class="source-label">The 12,000-year view:</span> against a natural background, notable peaks appear already in the Bronze and Iron Ages near mining centers (e.g., Iberian estuaries), intensify in the Roman era, then surge with industrialization and mass use of leaded gasoline.</p>'
        + '<p><span class="source-label">Metric:</span> lead (Pb) enrichment in river/estuarine sediments relative to the natural Holocene background (=1). A representative composite index (not a single core), showing the typical trajectory of river-borne and coastal metal pollution.</p>'
        + '<p><span class="source-label">What higher values mean:</span> toxic metals accumulate in sediments, organisms, and food webs, posing risks to human health and river/coastal ecosystems.</p>',
        '<p><span class="source-label">Sources:</span> estuarine/river sediment trace-metal records (PANGAEA, NOAA NCEI); regional syntheses for Iberian estuaries, the North Sea, and major river deltas. Cooke &amp; Bindler (2015), <i>Lake Sediment Records of Preindustrial Metal Pollution</i> (context). <a href="https://doi.org/10.1002/9781118899419.ch6" target="_blank" rel="noopener">DOI</a>.</p>'
        + '<p><span class="source-label">Note:</span> values are approximate (≈), chosen as anchors for the 12k-year scale; real levels vary strongly by basin and proximity to ore districts.</p>'
      ),
      riverSedimentErosion: section(
        '<p>Deforestation, ploughing, and grazing accelerate soil erosion: topsoil is washed from fields and slopes, and rivers carry sediment into floodplains, deltas, and coastal seas. This drives river and reservoir siltation, higher turbidity, and transport of particle-bound pollutants and nutrients.</p>'
        + '<p><span class="source-label">The 12,000-year view:</span> in the early Holocene erosion and sediment transfer were near natural. From ~4–3 ka BP, land clearance accelerated soil loss and siltation (visible in river/delta sediment records of the Nile, Yellow, Mississippi, Rhine, etc.), and in the modern era rates jumped by an order of magnitude under intensive land use.</p>'
        + '<p><span class="source-label">Metric:</span> global human-accelerated soil erosion / sediment delivery to rivers relative to the natural Holocene baseline (=1) — a composite index for the long-run scale.</p>'
        + '<p><span class="source-label">What higher values mean:</span> loss of fertile topsoil, siltation of channels and reservoirs, degraded water quality, and greater pressure on deltas and coastal ecosystems.</p>',
        '<p><span class="source-label">Sources:</span> Jenny et al. (2019), <i>Human and climate global-scale imprint on sediment transfer during the Holocene</i>, PNAS. <a href="https://doi.org/10.1073/pnas.1908179116" target="_blank" rel="noopener">DOI</a>; Borrelli et al. (2017), <i>An assessment of the global impact of 21st century land use change on soil erosion</i>, Nature Communications. <a href="https://doi.org/10.1038/s41467-017-02142-7" target="_blank" rel="noopener">DOI</a>; Syvitski et al. (2005), <i>Impact of Humans on the Flux of Terrestrial Sediment to the Global Coastal Ocean</i>, Science.</p>'
        + '<p><span class="source-label">Note:</span> values are approximate (≈). In the 20th–21st centuries dams trap part of river sediment in reservoirs, so sediment delivery to the ocean and erosion on land can diverge; the card shows the overall rise in erosion pressure and sediment load on river systems.</p>'
      ),
      persistentPollutants: section(
        '<p>Persistent synthetic pollutants (POPs) — organochlorine pesticides (DDT, etc.), PCBs (polychlorinated biphenyls), and newer PFAS — have almost no natural background. They reach rivers via agricultural and urban runoff, accumulate in estuarine and marine sediments, and move through food webs.</p>'
        + '<p><span class="source-label">The 12,000-year view:</span> for nearly the entire Holocene their level is zero. They appear in the mid-20th century (mass pesticide/industrial-chemical production), peak in the 1960s–1970s, then decline after bans and restrictions (Stockholm Convention), but residues persist for decades. PFAS form a later, ongoing wave of contamination.</p>'
        + '<p><span class="source-label">Metric:</span> representative concentration of persistent organochlorines (DDT/PCBs as markers) in dated aquatic sediments, ng/g dry sediment — schematic anchor points (not a single global series).</p>'
        + '<p><span class="source-label">What higher values mean:</span> long-lasting contamination of waters and sediments, bioaccumulation of toxins in food webs, and risks to human and wildlife health.</p>',
        '<p><span class="source-label">Sources/repositories:</span> dated lake, estuarine, and marine sediment cores (PANGAEA, NOAA NCEI); Breivik et al. (2002/2007), global PCB production/emissions; UNEP, Stockholm Convention on POPs. <a href="https://chm.pops.int/" target="_blank" rel="noopener">Stockholm Convention</a>.</p>'
        + '<p><span class="source-label">Note:</span> values are approximate (≈). Different compounds have different histories (DDT, PCBs, dioxins, PFAS), so the card shows the overall “emergence threshold” of synthetic chemicals in aquatic environments, not a full substance inventory.</p>'
      )
    };
  }

  function init(root) {
    const cardContent = window.PlanetMini.cardContent;
    const defaultSet = (cardContent && cardContent.defaultSet) || "ecology";
    let currentSet = defaultSet;
    function applyInfo() {
      const info = getInfoContent();
      const i18n = window.PlanetMini && window.PlanetMini.i18n;
      root.querySelectorAll("[data-card]").forEach(card => {
        const key = card.dataset.card;
        const body = card.querySelector("[data-info-body]");
        if (!body) return;
        // admin override key card.<key>.info overrides built-in info body
        const ovKey = "card." + key + ".info";
        let html = info[key] || "";
        if (i18n && i18n.dict) {
          const lang = i18n.getLang();
          const d = (i18n.dict[lang] || {});
          if (d[ovKey] != null && d[ovKey] !== "") html = d[ovKey];
          else if ((i18n.dict.en || {})[ovKey] != null && (i18n.dict.en || {})[ovKey] !== "") html = i18n.dict.en[ovKey];
        }
        body.innerHTML = html;
      });
    }

    const EDGES = [
      ["population","land"],
      ["population","forestCover"],
      ["population","co2"],
      ["population","methane"],
      ["population","n2o"],
      ["population","nightSky"],
      ["land","forestCover"],
      ["land","biosphere"],
      ["land","co2"],
      ["land","methane"],
      ["land","n2o"],
      ["land","nightSky"],
      ["forestCover","biosphere"],
      ["forestCover","co2"],
      ["forestCover","climate"],
      ["co2","climate"],
      ["co2","oceanPh"],
      ["methane","climate"],
      ["n2o","climate"],
      ["oceanPh","biosphere"],
      ["nightSky","biosphere"],
      ["climate","seaLevel"],
      ["climate","iceArea"],
      ["climate","biosphere"],
      ["iceArea","seaLevel"]
    ];
    function getGridPos() {
      const cards = Array.from(root.querySelectorAll("[data-card]"));
      const pos = {};
      if (!cards.length) return pos;
      const tops = [...new Set(cards.map(c => Math.round(c.getBoundingClientRect().top)))].sort((a,b)=>a-b);
      const lefts = [...new Set(cards.map(c => Math.round(c.getBoundingClientRect().left)))].sort((a,b)=>a-b);
      cards.forEach(c => {
        const r = c.getBoundingClientRect();
        const row = tops.indexOf(tops.reduce((best,t)=> Math.abs(t-r.top)<Math.abs(best-r.top)?t:best, tops[0]));
        const col = lefts.indexOf(lefts.reduce((best,l)=> Math.abs(l-r.left)<Math.abs(best-r.left)?l:best, lefts[0]));
        pos[c.dataset.card] = [row, col];
      });
      return pos;
    }

    const connSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    connSvg.setAttribute("class", "card-connections");
    connSvg.setAttribute("aria-hidden", "true");
    connSvg.innerHTML = '<defs><marker id="connArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="conn-arrow" d="M1 0.8 7 4 1 7.2z"></path></marker></defs><g data-conn-lines></g>';
    document.body.appendChild(connSvg);
    const connLines = connSvg.querySelector("[data-conn-lines]");
    const activeInfo = new Set();
    let hoverDimKey = null;

    function clearConnections() { connLines.innerHTML = ""; }
    function cardRect(key) {
      const el = root.querySelector('[data-card="' + key + '"]');
      return el ? el.getBoundingClientRect() : null;
    }
    function mid(a, b) { return { x: (a.x+b.x)/2, y: (a.y+b.y)/2 }; }
    function routePoints(ra, rb, keyA, keyB, pos) {
      // ra, rb are DOMRect-like
      const pa = pos[keyA], pb = pos[keyB];
      if (!pa || !pb) { return [{x:ra.left+ra.width/2,y:ra.top+ra.height/2},{x:rb.left+rb.width/2,y:rb.top+rb.height/2}]; }
      const dr = pb[0]-pa[0], dc = pb[1]-pa[1];
      const pts = [];
      if (dr===0 && Math.abs(dc)===1) {
        // horizontally adjacent: center of facing sides
        if (dc===1) { pts.push({x:ra.right, y:ra.top+ra.height/2}); pts.push({x:rb.left, y:rb.top+rb.height/2}); }
        else { pts.push({x:ra.left, y:ra.top+ra.height/2}); pts.push({x:rb.right, y:rb.top+rb.height/2}); }
      } else if (dc===0 && Math.abs(dr)===1) {
        // vertically adjacent
        if (dr===1) { pts.push({x:ra.left+ra.width/2, y:ra.bottom}); pts.push({x:rb.left+rb.width/2, y:rb.top}); }
        else { pts.push({x:ra.left+ra.width/2, y:ra.top}); pts.push({x:rb.left+rb.width/2, y:rb.bottom}); }
      } else {
        // far: route outside cards through gaps / outer contour, minimum bends
        const allKeys = Object.keys(pos);
        const cards = allKeys.map(k => cardRect(k)).filter(Boolean);
        if (!cards.length) { pts.push({x:ra.left+ra.width/2,y:ra.top+ra.height/2}); pts.push({x:rb.left+rb.width/2,y:rb.top+rb.height/2}); return pts; }
        const acx = ra.left+ra.width/2, bcx = rb.left+rb.width/2;
        const acy = ra.top+ra.height/2, bcy = rb.top+rb.height/2;
        // compute gap between adjacent rows
        const rowNums = [...new Set(allKeys.map(k => pos[k][0]))].sort((a,b)=>a-b);
        function gapBetween(r1, r2) {
          const ra1 = allKeys.filter(k => pos[k][0]===r1).map(k => cardRect(k)).filter(Boolean);
          const ra2 = allKeys.filter(k => pos[k][0]===r2).map(k => cardRect(k)).filter(Boolean);
          if (!ra1.length || !ra2.length) return null;
          const b = Math.max(...ra1.map(c=>c.bottom));
          const t = Math.min(...ra2.map(c=>c.top));
          return { y: (b+t)/2, size: Math.max(8,(t-b)/2) };
        }
        let gapY = 14;
        // use gap between first two rows as default margin reference
        if (rowNums.length >= 2) { const g = gapBetween(rowNums[0], rowNums[1]); if (g) gapY = g.size; }
        const m = gapY;
        const minX = Math.min(...cards.map(c=>c.left))-m, maxX = Math.max(...cards.map(c=>c.right))+m;
        const minY = Math.min(...cards.map(c=>c.top))-m, maxY = Math.max(...cards.map(c=>c.bottom))+m;
        if (dr === 0) {
          // same row, far apart: route through gap or outer margin
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          if (pa[0] === topRow) {
            const y = minY; const ay = ra.top, by = rb.top;
            pts.push({x:acx, y:ay}); pts.push({x:acx, y:y}); pts.push({x:bcx, y:y}); pts.push({x:bcx, y:by});
          } else if (pa[0] === bottomRow) {
            const y = maxY; const ay = ra.bottom, by = rb.bottom;
            pts.push({x:acx, y:ay}); pts.push({x:acx, y:y}); pts.push({x:bcx, y:y}); pts.push({x:bcx, y:by});
          } else {
            // middle row: use gap above or below
            const gAbove = gapBetween(pa[0] - 1, pa[0]);
            const gBelow = gapBetween(pa[0], pa[0] + 1);
            const g = gAbove || gBelow;
            const useAbove = !!gAbove;
            if (g) {
              const gy = g.y;
              const ay = useAbove ? ra.top : ra.bottom;
              const by = useAbove ? rb.top : rb.bottom;
              pts.push({x:acx, y:ay}); pts.push({x:acx, y:gy}); pts.push({x:bcx, y:gy}); pts.push({x:bcx, y:by});
            } else {
              pts.push({x:acx,y:acy}); pts.push({x:bcx,y:bcy});
            }
          }
        } else if (dr !== 0 && Math.abs(dr) === 1) {
          // adjacent rows, far in columns: route through gap between those rows
          const r1 = Math.min(pa[0], pb[0]), r2 = Math.max(pa[0], pb[0]);
          const g = gapBetween(r1, r2);
          if (g) {
            const gy = g.y;
            const ay = pa[0] < pb[0] ? ra.bottom : ra.top;
            const by = pb[0] > pa[0] ? rb.top : rb.bottom;
            pts.push({x:acx, y:ay}); pts.push({x:acx, y:gy}); pts.push({x:bcx, y:gy}); pts.push({x:bcx, y:by});
          } else {
            pts.push({x:acx,y:acy}); pts.push({x:bcx,y:bcy});
          }
        } else if (dr !== 0 && Math.abs(dr) > 1) {
          // rows far apart: route around outer contour, exiting vertically to avoid crossing same-row cards
          const useLeft = (pa[1] + pb[1]) / 2 <= (Math.max(...allKeys.map(k=>pos[k][1])) / 2);
          // Per-edge incoming-side overrides; all other connections keep the automatic route.
          const forceLeftIncoming = keyA === "co2" && keyB === "oceanPh";
          const forceRightIncoming = keyA === "land" && keyB === "nightSky";
          let x;
          if (forceLeftIncoming) x = minX;
          else if (forceRightIncoming) x = maxX;
          else x = useLeft ? minX : maxX;
          const ax = useLeft ? ra.left : ra.right;
          const bx = useLeft ? rb.left : rb.right;
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          const aExitTop = pa[0] !== bottomRow;
          const bExitTop = pb[0] !== bottomRow;
          const ayEdge = aExitTop ? ra.top : ra.bottom;
          const byEdge = bExitTop ? rb.top : rb.bottom;
          const aGap = aExitTop ? gapBetween(pa[0]-1, pa[0]) : gapBetween(pa[0], pa[0]+1);
          const bGap = bExitTop ? gapBetween(pb[0]-1, pb[0]) : gapBetween(pb[0], pb[0]+1);
          const ay = aGap ? aGap.y : (aExitTop ? minY : maxY);
          const by = bGap ? bGap.y : (bExitTop ? minY : maxY);
          if (forceLeftIncoming) {
            // CO₂ → ocean acidification: enter oceanPh from its left side.
            pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:bcy}); pts.push({x:rb.left, y:bcy});
          } else if (forceRightIncoming) {
            // Land use → night sky: enter nightSky from its right side.
            pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:bcy}); pts.push({x:rb.right, y:bcy});
          } else {
            pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:by}); pts.push({x:bcx, y:by}); pts.push({x:bcx, y:byEdge});
          }
        } else if (dc === 0) {
          // same column, far apart: route along outer edge via gaps to avoid crossing rows
          const useLeft = pa[1] === 0;
          const x = useLeft ? minX : maxX;
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          const aExitTop = pa[0] !== bottomRow;
          const bExitTop = pb[0] !== bottomRow;
          const ayEdge = aExitTop ? ra.top : ra.bottom;
          const byEdge = bExitTop ? rb.top : rb.bottom;
          const aGap = aExitTop ? gapBetween(pa[0]-1, pa[0]) : gapBetween(pa[0], pa[0]+1);
          const bGap = bExitTop ? gapBetween(pb[0]-1, pb[0]) : gapBetween(pb[0], pb[0]+1);
          const ay = aGap ? aGap.y : (aExitTop ? minY : maxY);
          const by = bGap ? bGap.y : (bExitTop ? minY : maxY);
          pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:by}); pts.push({x:bcx, y:by}); pts.push({x:bcx, y:byEdge});
        } else {
          // fallback: outer contour via gaps
          const goLeft = (pa[1] + pb[1]) / 2 < 1.5;
          const x = goLeft ? minX : maxX;
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          const aExitTop = pa[0] !== bottomRow;
          const bExitTop = pb[0] !== bottomRow;
          const ayEdge = aExitTop ? ra.top : ra.bottom;
          const byEdge = bExitTop ? rb.top : rb.bottom;
          const aGap = aExitTop ? gapBetween(pa[0]-1, pa[0]) : gapBetween(pa[0], pa[0]+1);
          const bGap = bExitTop ? gapBetween(pb[0]-1, pb[0]) : gapBetween(pb[0], pb[0]+1);
          const ay = aGap ? aGap.y : (aExitTop ? minY : maxY);
          const by = bGap ? bGap.y : (bExitTop ? minY : maxY);
          pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:by}); pts.push({x:bcx, y:by}); pts.push({x:bcx, y:byEdge});
        }
      }
      return pts;
    }
    function connectedKeysFor(key) {
      const out = new Set([key]);
      EDGES.forEach(edge => {
        const [a, b] = edge;
        if (a === key) out.add(b);
        if (b === key) out.add(a);
      });
      return out;
    }

    function hoverConnectionsAvailable() {
      // Only sections that actually have connection edges (currently Ecology).
      return currentSet === "ecology";
    }

    function applyHoverDim(key) {
      hoverDimKey = key;
      const focusMode = !!window.PlanetMini.hoverDimOthers;
      // If focus mode is on but user is interacting with info ("i") on a card with connections,
      // temporarily reveal connected cards for that card.
      const focusInfoReveal = focusMode && !!(key && activeInfo.has(key));
      const showHoverConnections = ((!focusMode && !!window.PlanetMini.hoverShowConnections && hoverConnectionsAvailable()) || focusInfoReveal);
      const connected = (focusMode || showHoverConnections) ? connectedKeysFor(key) : null;
      root.querySelectorAll("[data-card]").forEach(card => {
        const k = card.dataset.card;
        const isFocus = k === key;
        const isConn = connected ? connected.has(k) : isFocus;
        card.classList.toggle("is-hover-focus", isFocus);
        // "related" styling when showing connections (including temporary focus+info reveal)
        card.classList.toggle("is-hover-related", showHoverConnections && isConn && !isFocus);
        // Focus mode: dim all except hovered unless revealing connected cards via info.
        if (focusInfoReveal) {
          card.classList.toggle("is-dimmed-by-hover", !isConn);
        } else {
          card.classList.toggle("is-dimmed-by-hover", (focusMode && !isFocus) || (showHoverConnections && !isConn));
        }
      });
      root.classList.toggle("has-hover-dim", focusMode || showHoverConnections);
      connSvg.classList.toggle("is-hover-dim", showHoverConnections);
      drawConnections();
    }

    function clearHoverDim() {
      if (!hoverDimKey) {
        root.querySelectorAll(".is-dimmed-by-hover,.is-hover-focus,.is-hover-related").forEach(el => {
          el.classList.remove("is-dimmed-by-hover", "is-hover-focus", "is-hover-related");
        });
        root.classList.remove("has-hover-dim");
        connSvg.classList.remove("is-hover-dim");
        return;
      }
      hoverDimKey = null;
      root.querySelectorAll(".is-dimmed-by-hover,.is-hover-focus,.is-hover-related").forEach(el => {
        el.classList.remove("is-dimmed-by-hover", "is-hover-focus", "is-hover-related");
      });
      root.classList.remove("has-hover-dim");
      connSvg.classList.remove("is-hover-dim");
      drawConnections();
    }

    function drawConnections() {
      clearConnections();
      const showInfoConns = !!window.PlanetMini.showConnections;
      // Focus mode disables hover connections display, except temporary reveal while hovering/pinning info ("i").
      const focusInfoReveal = !!(window.PlanetMini.hoverDimOthers && hoverDimKey && activeInfo.has(hoverDimKey));
      const hoverConnectionsEnabled = (!window.PlanetMini.hoverDimOthers && !!window.PlanetMini.hoverShowConnections && hoverConnectionsAvailable());
      const hoverKey = (((hoverConnectionsEnabled) || focusInfoReveal) && hoverDimKey) ? hoverDimKey : null;
      if (!showInfoConns && !hoverKey) return;
      const pos = getGridPos();
      const drawn = new Set();
      EDGES.forEach(edge => {
        const [fromKey, toKey] = edge;
        const byInfo = showInfoConns && (activeInfo.has(fromKey) || activeInfo.has(toKey));
        const byHover = !!(hoverKey && (fromKey === hoverKey || toKey === hoverKey));
        if (!byInfo && !byHover) return;
        const id = fromKey + "->" + toKey;
        if (drawn.has(id)) return;
        const ra = cardRect(fromKey), rb = cardRect(toKey);
        if (!ra || !rb) return;
        const pts = routePoints(ra, rb, fromKey, toKey, pos);
        if (pts.length < 2) return;
        const d = pts.map((p,i)=> (i?'L':'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
        const path = document.createElementNS("http://www.w3.org/2000/svg","path");
        path.setAttribute("d", d);
        path.setAttribute("marker-end","url(#connArrow)");
        connLines.appendChild(path);
        drawn.add(id);
      });
    }
    function refreshConnections() { drawConnections(); }

    window.addEventListener("resize", refreshConnections);
    window.addEventListener("scroll", refreshConnections, true);
    if ("ResizeObserver" in window) new ResizeObserver(refreshConnections).observe(root);

    const infoControllers = new Map();
    let pinnedKey = null;
    function hideAll(exceptKey) {
      infoControllers.forEach((ctl, k) => {
        if (k === exceptKey) return;
        ctl.forceHide();
      });
    }
    function rebindInfo() {
      infoControllers.forEach(ctl => ctl.forceHide());
      infoControllers.clear();
      pinnedKey = null;
      activeInfo.clear();
      hoverDimKey = null;
      root.classList.remove("has-hover-dim");
      connSvg.classList.remove("is-hover-dim");
      clearConnections();
      root.querySelectorAll("[data-card]").forEach(card => {
        const key = card.dataset.card;
        const btn = card.querySelector("[data-info-btn]");
        const main = card.querySelector("[data-card-main]");
        const info = card.querySelector("[data-info]");
        if (!btn || !main || !info) return;
        const ctl = {
          pinned: false,
          show() {
            hideAll(key);
            main.hidden = true; info.hidden = false; btn.setAttribute("aria-pressed", "true");
            activeInfo.clear(); activeInfo.add(key);
            // In focus mode, hovering/clicking "i" temporarily reveals connected cards.
            if (window.PlanetMini.hoverDimOthers) applyHoverDim(key);
            else drawConnections();
          },
          hide() {
            if (ctl.pinned) return;
            main.hidden = false; info.hidden = true; btn.setAttribute("aria-pressed", "false");
            if (activeInfo.has(key)) { activeInfo.delete(key); }
            if (window.PlanetMini.hoverDimOthers) {
              if (hoverDimKey) applyHoverDim(hoverDimKey);
              else clearHoverDim();
            } else {
              drawConnections();
            }
          },
          unpinHide() {
            ctl.pinned = false; if (pinnedKey === key) pinnedKey = null;
            main.hidden = false; info.hidden = true; btn.setAttribute("aria-pressed", "false");
            if (activeInfo.has(key)) { activeInfo.delete(key); }
            if (window.PlanetMini.hoverDimOthers) {
              if (hoverDimKey) applyHoverDim(hoverDimKey);
              else clearHoverDim();
            } else {
              drawConnections();
            }
          },
          forceHide() {
            ctl.pinned = false; if (pinnedKey === key) pinnedKey = null;
            main.hidden = false; info.hidden = true; btn.setAttribute("aria-pressed", "false");
            activeInfo.delete(key);
          }
        };
        infoControllers.set(key, ctl);

        // Hover: show chart grid/Y values on card hover (setting-controlled)
        const chartHost = card.querySelector('[data-card-chart]');
        const setHover = (on) => {
          if (!(window.PlanetChartOptions && window.PlanetChartOptions.hoverChartDetails)) {
            if (card.dataset.hoverChartDetails) { delete card.dataset.hoverChartDetails; if (chartHost && currentState) charts.draw(chartHost, currentState); }
            return;
          }
          if (on) card.dataset.hoverChartDetails = '1'; else delete card.dataset.hoverChartDetails;
          if (chartHost && currentState) charts.draw(chartHost, currentState);
        };
        card.addEventListener('pointerenter', (e) => {
          if (e.pointerType !== 'mouse') return;
          setHover(true);
          applyHoverDim(key);
        });
        card.addEventListener('pointerleave', (e) => {
          if (e.pointerType !== 'mouse') return;
          setHover(false);
          // Avoid flicker when moving directly to another card.
          const to = e.relatedTarget;
          const toCard = to && to.closest ? to.closest('[data-card]') : null;
          if (toCard && root.contains(toCard)) return;
          clearHoverDim();
        });
        btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") ctl.show(); });
        btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") ctl.hide(); });
        btn.addEventListener("focus", () => { if (!ctl.pinned) ctl.show(); });
        btn.addEventListener("blur", () => { if (!ctl.pinned) ctl.hide(); });
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          if (ctl.pinned) { ctl.unpinHide(); }
          else { ctl.pinned = true; pinnedKey = key; ctl.show(); }
        });
      });
    }
    const charts = window.PlanetMini.charts;
    let chartHosts = [];
    let currentState = null;
    let pendingFrame = 0;
    function draw() { pendingFrame = 0; if (!currentState) return; chartHosts.forEach(host => charts.draw(host, currentState)); }
    function scheduleDraw() { if (pendingFrame) return; pendingFrame = window.requestAnimationFrame(draw); }
    const observer = "ResizeObserver" in window ? new ResizeObserver(scheduleDraw) : null;
    if (!observer) window.addEventListener("resize", scheduleDraw);
    function bindChartHosts() {
      if (observer) chartHosts.forEach(host => observer.unobserve(host));
      chartHosts = Array.from(root.querySelectorAll("[data-card-chart]"));
      chartHosts.forEach(host => observer ? observer.observe(host) : null);
    }

    // Remount a different card set (screen) into the same grid.
    function mountSet(setKey) {
      const sets = (cardContent && cardContent.sets) || {};
      currentSet = sets[setKey] ? setKey : defaultSet;
      root.dataset.screen = currentSet;
      cardContent.mount(root, currentSet);
      applyInfo();
      rebindInfo();
      bindChartHosts();
      if (currentState) renderMetrics(root, currentState.year);
      scheduleDraw();
      refreshConnections();
    }

    function update(state) { currentState = state; renderMetrics(root, state.year); scheduleDraw(); }
    update.refreshLang = function() { cardContent.updateLang(root); applyInfo(); if (currentState) renderMetrics(root, currentState.year); scheduleDraw(); };
    update.refreshConnections = refreshConnections;
    update.setScreen = function(setKey) { mountSet(setKey); };
    update.getScreen = function() { return currentSet; };
    mountSet(defaultSet);
    return update;
  }

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.cards = { init, getInfoContent };
})();
