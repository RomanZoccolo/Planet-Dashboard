(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const util = window.PlanetUtil;
  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }

  // North section focuses on 1850-2026 (locked zoom) for detailed permafrost view.
  // 2000 is ESA CCI PFR observation anchor. Other slices are modelled trend overlays
  // derived from the detailed ESA mask (same footprint, no schematic blobs).
  const PERMAFROST_OPACITY = 0.56;
  const NORTH_MIN_YEAR = 1850;
  const NORTH_MAX_YEAR = 2026;
  const PERMAFROST_SLICES = [
    { year: 1850, src: "assets/north/permafrost-1850ad.png", key: "north.permafrost.1850ad", schematic: true },
    { year: 1900, src: "assets/north/permafrost-1900ad.png", key: "north.permafrost.1900ad", schematic: true },
    { year: 1950, src: "assets/north/permafrost-1950ad.png", key: "north.permafrost.1950ad", schematic: true },
    { year: 1980, src: "assets/north/permafrost-1980ad.png", key: "north.permafrost.1980ad", schematic: true },
    {
      year: 2000,
      src: "assets/north/permafrost-modern.png",
      key: "north.permafrost.modern",
      schematic: false,
      opacity: 0.56,
      source: "ESA CCI Permafrost v5.0 · PFR · Northern Hemisphere · 2000 · source grid 1 km · rendered mask 0.5°",
      doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71",
      license: "https://artefacts.ceda.ac.uk/licences/specific_licences/esacci_permafrost_terms_and_conditions.pdf"
    },
    { year: 2003, src: "assets/north/permafrost-2003ad.png", key: "north.permafrost.2003ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2003) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2004, src: "assets/north/permafrost-2004ad.png", key: "north.permafrost.2004ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2004) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2005, src: "assets/north/permafrost-2005ad.png", key: "north.permafrost.2005ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2005) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2006, src: "assets/north/permafrost-2006ad.png", key: "north.permafrost.2006ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2006) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2007, src: "assets/north/permafrost-2007ad.png", key: "north.permafrost.2007ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2007) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2008, src: "assets/north/permafrost-2008ad.png", key: "north.permafrost.2008ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2008) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2009, src: "assets/north/permafrost-2009ad.png", key: "north.permafrost.2009ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2009) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2010, src: "assets/north/permafrost-2010ad.png", key: "north.permafrost.2010ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2010) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2011, src: "assets/north/permafrost-2011ad.png", key: "north.permafrost.2011ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2011) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2012, src: "assets/north/permafrost-2012ad.png", key: "north.permafrost.2012ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2012) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2013, src: "assets/north/permafrost-2013ad.png", key: "north.permafrost.2013ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2013) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2014, src: "assets/north/permafrost-2014ad.png", key: "north.permafrost.2014ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2014) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2015, src: "assets/north/permafrost-2015ad.png", key: "north.permafrost.2015ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2015) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2016, src: "assets/north/permafrost-2016ad.png", key: "north.permafrost.2016ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2016) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2017, src: "assets/north/permafrost-2017ad.png", key: "north.permafrost.2017ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2017) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2018, src: "assets/north/permafrost-2018ad.png", key: "north.permafrost.2018ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2018) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2019, src: "assets/north/permafrost-2019ad.png", key: "north.permafrost.2019ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2019) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2020, src: "assets/north/permafrost-2020ad.png", key: "north.permafrost.2020ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2020) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2021, src: "assets/north/permafrost-2021ad.png", key: "north.permafrost.2021ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2021) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2022, src: "assets/north/permafrost-2022ad.png", key: "north.permafrost.2022ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2022) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2023, src: "assets/north/permafrost-2023ad.png", key: "north.permafrost.2023ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2023) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" },
    { year: 2024, src: "assets/north/permafrost-2024ad.png", key: "north.permafrost.2024ad", schematic: false, source: "ESA CCI Permafrost v5.0 PFR (NH, 2023 data; shown as last reliable 2024) sampled from CEDA", doi: "https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71" }
  ];

  const BRITISH_ISLES_CONFLICT_REGION = { name: "British Isles", west: -6.5, east: 1.0, south: 49.5, north: 58.5 };

  const state = {
    globe: null,
    cities: null,
    ready: false,
    year: 2026,
    layers: { ice: true, forest: true, permafrost: true },
    conflictReport: null,
    conflictRegionReport: null,
    dragging: false,
    autoRotate: 0,
    // Fixed north tilt (positive = north toward viewer). Locked so user can't go south.
    pitch: 1.05,
  };

  function clampYear(year) {
    return Math.max(NORTH_MIN_YEAR, Math.min(NORTH_MAX_YEAR, Math.round(Number(year))));
  }

  function nearestPermafrost(year) {
    // Hold last reliable slice from 2024 onward (CCI data through 2023).
    const clamped = Math.min(2024, year);
    // 2006 CCI slice has a visual artifact over British Isles (forest shows through).
    // Use 2005 slice for 2006 to avoid flicker; chart data remains unchanged.
    const displayYear = clamped === 2006 ? 2005 : clamped;
    return PERMAFROST_SLICES.reduce((best, s) => Math.abs(s.year - displayYear) < Math.abs(best.year - displayYear) ? s : best, PERMAFROST_SLICES[0]);
  }

  function forestLabel(forest) {
    if (!forest) return "—";
    if (lang() === "en" && forest.labelEn) return forest.labelEn;
    return forest.label || forest.labelEn || "—";
  }

  function renderPermafrostChart() {
    const svg = $("northSeaIceSvg");
    const title = $("northSeaIceChartTitle");
    const note = $("northSeaIceChartNote");
    const series = (window.PERMAFROST_SERIES && window.PERMAFROST_SERIES.nhArea) || [];
    if (title) title.textContent = t("north.permafrostChart.title");
    if (note) note.textContent = t("north.permafrostChart.note");
    if (!svg || !series.length) return;

    const W = 320, H = 120, pad = { l: 4, r: 4, t: 10, b: 22 };
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const minY = NORTH_MIN_YEAR, maxY = NORTH_MAX_YEAR;
    const vals = series.map(d => d.area_mkm2);
    const bandVals = [];
    series.forEach(d => { if (Number.isFinite(d.lower)) bandVals.push(d.lower); if (Number.isFinite(d.upper)) bandVals.push(d.upper); });
    const allVals = vals.concat(bandVals);
    const minV = Math.floor(Math.min.apply(null, allVals) - 1);
    const maxV = Math.ceil(Math.max.apply(null, allVals) + 1);
    const x = y => pad.l + ((y - minY) / (maxY - minY)) * iw;
    const yv = v => pad.t + (1 - (v - minV) / (maxV - minV)) * ih;

    // Split into modelled (dashed, up to 1997) and real CCI (solid, from 1997 onward).
    function isReal(d){ return !!(d && (d.real === true || (d.source && String(d.source).indexOf('CCI') !== -1))); }
    function segPath(filterFn, connectPrev){
      let p=""; let started=false;
      series.forEach((d,i)=>{
        const ok = filterFn(d,i);
        const prevOk = i>0 ? filterFn(series[i-1], i-1) : false;
        if (ok && !prevOk && i>0 && connectPrev) {
          p += "M" + x(series[i-1].year).toFixed(1) + "," + yv(series[i-1].area_mkm2).toFixed(1);
          p += "L" + x(d.year).toFixed(1) + "," + yv(d.area_mkm2).toFixed(1);
          started = true;
          return;
        }
        if (ok) { p += (started ? "L" : "M") + x(d.year).toFixed(1) + "," + yv(d.area_mkm2).toFixed(1); started = true; }
      });
      return p;
    }
    let path = "";
    series.forEach((d, i) => { path += (i ? "L" : "M") + x(d.year).toFixed(1) + "," + yv(d.area_mkm2).toFixed(1); });
    let area = path + ` L${x(maxY).toFixed(1)},${(pad.t+ih).toFixed(1)} L${x(minY).toFixed(1)},${(pad.t+ih).toFixed(1)} Z`;
    // Dashed up to 1997 (inclusive), solid from 1997 onward.
    const modelledPath = segPath((d)=>d.year <= 1997, false);
    const realPath = segPath((d)=>d.year >= 1997, false);
    // Uncertainty band for modelled (dashed) segments (up to 1997 boundary)
    function bandPath(filterFn){
      const usable = series.filter(d => filterFn(d) && Number.isFinite(d.lower) && Number.isFinite(d.upper));
      if (usable.length < 2) return "";
      const upper = usable.map(d => [x(d.year), yv(d.upper)]);
      const lower = usable.slice().reverse().map(d => [x(d.year), yv(d.lower)]);
      return upper.concat(lower).map((p,i)=> (i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ") + " Z";
    }
    const bandModelled = bandPath((d)=>d.year <= 1997);

    const cy = clampYear(state.year);
    let curV = vals[0];
    for (let i=0;i<series.length-1;i++){
      const a=series[i], b=series[i+1];
      if (cy >= a.year && cy <= b.year){ const tt=(cy-a.year)/(b.year-a.year||1); curV = a.area_mkm2 + tt*(b.area_mkm2-a.area_mkm2); break; }
      if (cy >= b.year) curV = b.area_mkm2;
    }
    const mx = x(cy), my = yv(curV);
    const valEl = $("northValue");
    const badgeEl = $("northBadge");
    const metaEl = $("northMeta");
    const pmSlice = nearestPermafrost(state.year);
    const isAnchor = pmSlice && !pmSlice.schematic;
    // Real CCI series coverage (v5 PFR yearly 1997-2023). 2024 shown as last reliable (2023 data).
    const realCci = cy >= 1997 && cy <= 2023;
    const lastReliableHold = cy >= 2024;
    if (valEl) valEl.textContent = curV.toFixed(2) + " Mkm²";
    if (badgeEl) { badgeEl.textContent = (isAnchor || realCci || lastReliableHold) ? "●" : "≈"; badgeEl.hidden = false; }
    if (metaEl) {
      const yr = util.formatYear ? util.formatYear(state.year) : String(state.year);
      let label;
      if (isAnchor) label = (lang() === "ru" ? "якорь наблюдения ESA CCI" : "ESA CCI observation anchor");
      else if (lastReliableHold) label = (lang() === "ru" ? "последний надёжный слой: 2024 (данные CCI до 2023)" : "last reliable layer: 2024 (CCI data through 2023)");
      else if (realCci) label = (lang() === "ru" ? "данные ESA CCI v5 (PFR)" : "ESA CCI v5 data (PFR)");
      else label = (lang() === "ru" ? "модель" : "model");
      metaEl.textContent = label + " · " + yr;
    }


    const opts = window.PlanetChartOptions || {};
    const northCardEl = $("northCard");
    const hoverDetails = !!(opts.hoverChartDetails && northCardEl && northCardEl.dataset.hoverChartDetails === '1');
    const showGrid = !!opts.showGrid || hoverDetails;
    const showY = !!opts.showYValues || hoverDetails;
    const gridStep = 2;
    const gridVals = [];
    for (let v = Math.ceil(minV/gridStep)*gridStep; v <= maxV; v += gridStep) gridVals.push(v);
    const grid = gridVals.map(v => {
      const yy = yv(v).toFixed(1);
      let out = '';
      if (showGrid) out += `<line x1="${pad.l}" y1="${yy}" x2="${W-pad.r}" y2="${yy}" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>`;
      if (showY) out += `<text x="2" y="${Math.max(pad.t+8, Number(yy)-2).toFixed(1)}" font-size="7" fill="#5f5a4a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${v}</text>`;
      return out;
    }).join("");
    const showYears = (!window.PlanetChartOptions || window.PlanetChartOptions.showYears !== false) || hoverDetails;
    const xLabels = showYears ? [1850,1900,1950,2000,2026].map((yr, i, arr) => {
      const anchor = i === 0 ? "start" : (i === arr.length - 1 ? "end" : "middle");
      const xx = i === 0 ? pad.l : (i === arr.length - 1 ? (W - pad.r) : x(yr));
      return `<text x="${xx.toFixed(1)}" y="${H-4}" text-anchor="${anchor}" font-size="8" fill="#5f5a4a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">${yr}</text>`;
    }).join("") : "";

    // Real CCI years (1997-2023) shown solid; modelled years dashed.
    const realDots = series.filter(d => isReal(d) && d.year !== 1997).map(d => `<circle cx="${x(d.year).toFixed(1)}" cy="${yv(d.area_mkm2).toFixed(1)}" r="1.6" fill="#d8d0ff" opacity="0.75"></circle>`).join("");

    // Alarm + warning indicator (independent settings)
    const showAlarm = !!(window.PlanetChartOptions && window.PlanetChartOptions.showCardAlarm);
    const showWarn = !!(window.PlanetChartOptions && window.PlanetChartOptions.showCardWarning);
    const northCard = $("northCard");
    if (northCard) {
      const lvl = 0; // conservative: no existential alarm for permafrost card
      const prev = Number(northCard.dataset.alarmLevel || 0);
      if (showAlarm) {
        if (prev !== lvl) {
          northCard.dataset.alarmLevel = String(lvl);
          if (northCard._alarmTimer) { clearTimeout(northCard._alarmTimer); northCard._alarmTimer = null; }
          northCard.classList.remove('card-alarm-1','card-alarm-2','card-alarm-3','card-alarm-on');
        }
      } else {
        northCard.dataset.alarmLevel = "0";
        if (northCard._alarmTimer) { clearTimeout(northCard._alarmTimer); northCard._alarmTimer = null; }
        northCard.classList.remove('card-alarm-1','card-alarm-2','card-alarm-3','card-alarm-on');
      }
      const reading = northCard.querySelector('.card-reading');
      if (reading) {
        let warnEl = reading.querySelector('[data-card-warning]');
        if (!warnEl) { warnEl = document.createElement('span'); warnEl.className='card-warning'; warnEl.setAttribute('data-card-warning',''); warnEl.hidden=true; reading.appendChild(warnEl); }
        const wtype = (showWarn && showAlarm && lvl > 0) ? ((curV < 17.5) ? 'high' : null) : null;
        const warnDur = 2000;
        const key = wtype ? (wtype + '|' + warnDur) : '';
        if (warnEl.dataset.warnKey === key) {
          // keep current
        } else {
          if (warnEl._warnTimer) { clearTimeout(warnEl._warnTimer); warnEl._warnTimer=null; }
          if (warnEl._warnHideTimer) { clearTimeout(warnEl._warnHideTimer); warnEl._warnHideTimer=null; }
          if (!wtype) {
            warnEl.dataset.warnKey=''; warnEl.dataset.type=''; warnEl.classList.remove('is-on');
            warnEl._warnHideTimer = setTimeout(()=>{ warnEl.hidden=true; warnEl.innerHTML=''; warnEl._warnHideTimer=null; }, 1800);
          } else {
            warnEl.dataset.warnKey = key; warnEl.dataset.type = wtype; warnEl.hidden=false;
            if (wtype === 'high') warnEl.innerHTML = '<span class="card-warning-mark">(!)</span>';
            else if (wtype === 'jerk-up') warnEl.innerHTML = '<span class="card-warning-needle dir-up" aria-hidden="true"><svg viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="5" y1="14" x2="5" y2="2"/><path d="M3.3 4.3 5 2l1.7 2.3"/><circle cx="5" cy="14" r="0.8" fill="currentColor" stroke="none"/></svg></span>';
            else if (wtype === 'jerk-down') warnEl.innerHTML = '<span class="card-warning-needle dir-down" aria-hidden="true"><svg viewBox="0 0 10 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"><line x1="5" y1="14" x2="5" y2="12"/><path d="M3.3 11.7 5 14l1.7-2.3"/><circle cx="5" cy="2" r="0.8" fill="currentColor" stroke="none"/></svg></span>';
            else warnEl.innerHTML = '';
            warnEl.classList.remove('is-on'); void warnEl.offsetWidth; warnEl.classList.add('is-on');
            warnEl._warnTimer = setTimeout(()=>{ warnEl.classList.remove('is-on'); warnEl._warnTimer=null; warnEl._warnHideTimer=setTimeout(()=>{ if(!warnEl.classList.contains('is-on')){ warnEl.hidden=true; warnEl.innerHTML=''; warnEl.dataset.type=''; } warnEl._warnHideTimer=null; },350); }, warnDur);
          }
        }
      }
    }

    svg.innerHTML = `
      <rect x="0" y="0" width="${W}" height="${H}" fill="transparent"/>
      ${grid}
      <path d="${area}" fill="rgba(200,190,255,0.07)" stroke="none"/>
      ${bandModelled ? `<path d="${bandModelled}" fill="rgba(200,190,255,0.16)" stroke="none"/>` : ""}
      ${modelledPath ? `<path d="${modelledPath}" fill="none" stroke="#d8d0ff" stroke-width="1.8" stroke-dasharray="4 3" stroke-linejoin="round" stroke-linecap="round"/>` : ""}
      ${realPath ? `<path d="${realPath}" fill="none" stroke="#d8d0ff" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>` : ""}
      ${realDots}
      <line class="selected-marker" x1="${mx.toFixed(1)}" y1="${pad.t}" x2="${mx.toFixed(1)}" y2="${pad.t+ih}"/>
      ${xLabels}
    `;
  }

  function updateCaption() {
    if (!state.globe) return;
    const ice = state.globe.getIce();
    const forest = state.globe.getForest();
    const pm = nearestPermafrost(state.year);
    const iceLabel = ice ? (ice.ka === 0 ? (lang() === "ru" ? "современный" : "modern") : ice.ka + " ka") : "—";
    const pmLabel = (t(pm.key) !== pm.key) ? t(pm.key) : (String(pm.year) + (lang() === "ru" ? " (модельный тренд)" : " (modelled trend)"));
    const caption = $("northCaption");
    if (caption) {
      const parts = [
        t("north.ice") + ": " + iceLabel,
        t("north.permafrost") + ": " + pmLabel,
        t("north.forest") + ": " + forestLabel(forest)
      ];
      caption.textContent = parts.join(" · ");
    }
    const info = $("northLayerInfo");
    if (info) {
      const lines = [];
      lines.push("❄ " + t("north.info.ice"));
      lines.push("◌ " + t("north.permafrost") + ": " + pmLabel + "\n  " + t("north.info.permafrost"));
      if (pm.schematic) {
        lines.push("  " + (lang() === "ru" ? "модельная/схематическая форма; не проверенная реконструкция на масштабе источника" : "modelled/schematic shape; not verified source-scale reconstruction"));
      } else if (pm.source) {
        lines.push("  " + pm.source + "\n  " + pm.doi + "\n  license: " + pm.license);
      }
      lines.push("🌲 " + t("north.info.forest"));
      info.textContent = lines.join("\n");
    }
  }

  function syncPermafrost() {
    if (!state.globe) return Promise.resolve();
    const pm = nearestPermafrost(state.year);
    const opacity = pm.opacity != null ? pm.opacity : PERMAFROST_OPACITY;
    state.globe.setPermafrost(pm.src, opacity);
    return Promise.resolve(state.globe.loadPermafrost(pm.src)).then(updateConflictReport);
  }

  function updateConflictReport() {
    if (!state.globe || !state.globe.scanForestPermafrostConflicts) return;
    state.conflictReport = state.globe.scanForestPermafrostConflicts();
    state.conflictRegionReport = state.globe.scanForestPermafrostConflicts(BRITISH_ISLES_CONFLICT_REGION);
    updateCaption();
  }

  function applyLayers() {
    if (!state.globe) return;
    state.globe.setIceOpacity(1);
    state.globe.setForestOpacity(0.62);
    // Sea ice disabled in north section by design.
    if (state.globe.setSeaIce) state.globe.setSeaIce(null, 0);
    syncPermafrost();
    state.globe.queueDraw();
    updateCaption();
  }

  function update(year) {
    state.year = clampYear(year);
    if (!state.globe) return;
    state.globe.setYear(state.year);
    state.globe.setIceOpacity(1);
    if (state.globe.setSeaIce) state.globe.setSeaIce(null, 0);
    syncPermafrost();
    if (state.cities) state.cities.draw(state.year);
    updateCaption();
    renderPermafrostChart();
  }

  function refresh() {
    if (state.globe && state.ready) {
      state.globe.queueDraw();
      if (state.cities) state.cities.draw(state.year);
      updateCaption();
      renderPermafrostChart();
    }
  }

  function init() {
    const canvas = $("northGlobe");
    const atmosphere = $("northAtmosphere");
    if (!canvas || !atmosphere || !window.PlanetGlobe) return;

    const globe = window.PlanetGlobe.create({ canvas, atmosphere });
    state.globe = globe;
    if (window.PlanetCities && window.CITY_DATA) {
      const cityCanvas = $("northCityDots");
      if (cityCanvas) {
        state.cities = window.PlanetCities.create({ canvas: cityCanvas, globe, data: window.CITY_DATA });
        if (state.cities && state.cities.setOpacity) state.cities.setOpacity(0.45);
        if (state.cities && state.cities.setSizeScale) state.cities.setSizeScale(0.5);
      }
    }
    renderPermafrostChart();

    // North tilt, fixed. Zoomed in.
    globe.setYaw(-0.35);
    globe.setPitch(state.pitch);

    const wrap = $("northGlobeWrap");
    if (wrap) wrap.style.setProperty("--globe-zoom", "1.55");

    // Info toggle behaves like ecology cards (hover + click pin, stable card size).
    const infoBtn = $("northInfoButton");
    const main = $("northMain");
    const info = $("northInfoPanel");
    if (infoBtn && main && info) {
      let pinned = false;
      const show = () => {
        const h = main.hidden ? (parseFloat(info.style.height) || info.offsetHeight) : main.offsetHeight;
        main.hidden = true;
        info.hidden = false;
        info.style.height = h + "px";
        info.style.overflowY = "auto";
        infoBtn.setAttribute("aria-pressed", "true");
        infoBtn.setAttribute("aria-expanded", "true");
      };
      const hide = () => {
        if (pinned) return;
        main.hidden = false;
        info.hidden = true;
        info.style.height = "";
        infoBtn.setAttribute("aria-pressed", "false");
        infoBtn.setAttribute("aria-expanded", "false");
      };
      const unpinHide = () => {
        pinned = false;
        main.hidden = false;
        info.hidden = true;
        info.style.height = "";
        infoBtn.setAttribute("aria-pressed", "false");
        infoBtn.setAttribute("aria-expanded", "false");
      };
      hide();
      infoBtn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") show(); });
      infoBtn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(); });
      infoBtn.addEventListener("focus", () => { if (!pinned) show(); });
      infoBtn.addEventListener("blur", () => { if (!pinned) hide(); });
      infoBtn.addEventListener("click", (e) => {
        e.preventDefault();
        if (pinned) { unpinHide(); }
        else { pinned = true; show(); }
      });
      infoBtn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (pinned) { unpinHide(); } else { pinned = true; show(); }
        }
      });
    }

    const northSvg = $("northSeaIceSvg");
    if (northSvg) {
      let scrubbing = false;
      function yearFromChartEvent(e) {
        const rect = northSvg.getBoundingClientRect();
        const px = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
        const W = 320, padL = 10, padR = 10;
        const svgX = (rect.width ? px / rect.width : 0) * W;
        const t = Math.min(1, Math.max(0, (svgX - padL) / (W - padL - padR)));
        return Math.round(NORTH_MIN_YEAR + t * (NORTH_MAX_YEAR - NORTH_MIN_YEAR));
      }
      function emitYear(e) {
        const y = yearFromChartEvent(e);
        if (window.PlanetSetYear) window.PlanetSetYear(y);
      }
      northSvg.addEventListener("pointerdown", (e) => { e.preventDefault(); scrubbing = true; northSvg.setPointerCapture(e.pointerId); emitYear(e); });
      northSvg.addEventListener("pointermove", (e) => { if (!scrubbing) return; emitYear(e); });
      northSvg.addEventListener("pointerup", () => { scrubbing = false; });
      northSvg.addEventListener("pointercancel", () => { scrubbing = false; });
    }

    // Hover: show chart grid/Y values on card hover (setting-controlled)
    const northCard = $("northCard");
    if (northCard) {
      const setHover = (on) => {
        if (!(window.PlanetChartOptions && window.PlanetChartOptions.hoverChartDetails)) {
          if (northCard.dataset.hoverChartDetails) { delete northCard.dataset.hoverChartDetails; renderPermafrostChart(); }
          return;
        }
        if (on) northCard.dataset.hoverChartDetails = '1'; else delete northCard.dataset.hoverChartDetails;
        renderPermafrostChart();
      };
      northCard.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setHover(true); });
      northCard.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') setHover(false); });
    }

    function hideNorthPopover() {
      const pop = $("northGlobePopover");
      if (pop) pop.hidden = true;
    }
    function showNorthPopover(title, text, meta) {
      const tEl = $("northPopoverTitle");
      const xEl = $("northPopoverText");
      const mEl = $("northPopoverMeta");
      const pop = $("northGlobePopover");
      if (tEl) tEl.textContent = title;
      if (xEl) xEl.textContent = text;
      if (mEl) mEl.textContent = meta;
      if (pop) pop.hidden = false;
    }
    function showNorthCityPopover(dot) {
      const city = dot.city;
      const modern = city.m !== null && state.year >= city.m;
      const source = modern ? t("globe.source.un") : t("globe.source.reba");
      const lastYear = city.s[city.s.length - 1][0];
      const extrapolated = state.year > lastYear;
      const value = util.populationText(dot.population);
      showNorthPopover(
        city.n,
        extrapolated ? value + " · " + t("globe.lastEstimate") + " " + util.formatYear(lastYear)
          : value + " · " + util.formatYear(state.year),
        (city.c ? city.c + " · " : "") + source
      );
    }
    const northPopoverClose = $("northPopoverClose");
    if (northPopoverClose) northPopoverClose.addEventListener("click", hideNorthPopover);

    // Drag to spin (yaw only; pitch locked to northern latitudes).
    let drag = null;
    let dragFrame = 0;
    function requestDraw() {
      if (dragFrame) return;
      dragFrame = requestAnimationFrame(() => {
        dragFrame = 0;
        globe.draw();
        if (state.cities) state.cities.draw(state.year);
      });
    }
    canvas.addEventListener("pointerdown", e => {
      drag = { x: e.clientX, y: e.clientY, moved: false };
      state.dragging = true;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", e => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 2) drag.moved = true;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (dx !== 0) {
        const width = Math.max(180, canvas.getBoundingClientRect().width);
        globe.setYaw(globe.getYaw() - dx / width * Math.PI);
        requestDraw();
      }
      // Vertical drag intentionally ignored to keep the view locked to northern latitudes.
    });
    canvas.addEventListener("pointerup", (event) => {
      if (drag && !drag.moved && state.cities && state.cities.hitTest) {
        const dot = state.cities.hitTest(event.clientX, event.clientY);
        if (dot) showNorthCityPopover(dot);
        else hideNorthPopover();
      }
      drag = null;
      state.dragging = false;
    });
    canvas.addEventListener("pointercancel", () => { drag = null; state.dragging = false; });

    // Preload permafrost layers
    PERMAFROST_SLICES.forEach(s => globe.loadPermafrost(s.src));

    let autoRotateRaf = 0;
    let autoRotateLast = 0;
    const AUTO_ROTATE_BASE_RAD_PER_MS = 0.00012;
    function startAutoRotate() {
      if (autoRotateRaf) return;
      autoRotateLast = 0;
      autoRotateRaf = requestAnimationFrame(autoRotateStep);
    }
    function autoRotateStep(ts) {
      if (autoRotateRaf === 0) return;
      const dt = autoRotateLast ? Math.min(64, ts - autoRotateLast) : 16;
      autoRotateLast = ts;
      if (state.autoRotate > 0 && !state.dragging && state.globe && state.ready) {
        const speed = Math.max(0, Math.min(2, Number(state.autoRotate) || 0));
        if (speed > 0) {
          state.globe.setYaw(state.globe.getYaw() + speed * AUTO_ROTATE_BASE_RAD_PER_MS * dt);
          state.globe.draw();
          if (state.cities) state.cities.draw(state.year);
        }
      }
      autoRotateRaf = requestAnimationFrame(autoRotateStep);
    }
    function setAutoRotate(value) {
      const n = Number(value);
      state.autoRotate = Number.isFinite(n) ? Math.max(0, Math.min(2, n)) : 0;
      if (state.autoRotate > 0) startAutoRotate();
    }
    state._setAutoRotate = setAutoRotate;

    globe.load().then(() => {
      state.ready = true;
      globe.setYear(clampYear(state.year));
      applyLayers();
      if (state.cities) state.cities.draw(state.year);
      updateCaption();
      renderPermafrostChart();
      startAutoRotate();
    }).catch(err => {
      console.error("North globe failed to load", err);
      const cap = $("northCaption");
      if (cap) cap.textContent = t("globe.loadingError") || "Failed to load globe";
    });
  }

  window.PlanetNorth = { init, update, refresh, getState: () => state, setAutoRotate: (v) => { if (state._setAutoRotate) state._setAutoRotate(v); else state.autoRotate = Number(v)||0; }, NORTH_MIN_YEAR, NORTH_MAX_YEAR };
})();
