(function () {
  "use strict";

  const SERIES = window.PLANET_DATA;
  const CHEMISTRY = window.EARTH_CHEMISTRY;
  const LAND = window.LAND_DATA;

  function rowsInRange(rows, range) {
    return rows.filter(row => row.year >= range.start && row.year <= range.end);
  }
  function xFor(year, range, box) {
    const f = Math.max(0, Math.min(1, (year - range.start) / (range.end - range.start || 1)));
    return box.padX + f * (box.width - box.padX * 2);
  }
  function paddedDomain(values, floor = null) {
    const finite = values.filter(Number.isFinite);
    if (!finite.length) return [0, 1];
    const low = Math.min(...finite), high = Math.max(...finite);
    const observedSpan = high - low;
    const span = observedSpan > 1e-9 ? observedSpan : Math.max(Math.abs(high) * 0.04, 1e-9);
    const margin = span * 0.14;
    return [floor == null ? low - margin : Math.max(floor, low - margin), high + margin];
  }
  function boxFor(host) {
    const rect = host.getBoundingClientRect();
    const width = Math.max(100, Math.round(rect.width));
    const height = Math.max(72, Math.round(rect.height));
    const opts = window.PlanetChartOptions || {};
    const card = host && host.closest ? host.closest('[data-card]') : null;
    const hoverDetails = !!(card && card.dataset.hoverChartDetails === '1' && opts.hoverChartDetails);
    const showYears = (!opts || opts.showYears !== false) || hoverDetails;
    return {
      width,
      height,
      padX: 4,
      padY: Math.max(10, Math.min(18, height * 0.14)),
      // Keep bottom padding stable to avoid layout jump on hover detail toggle.
      padBottom: Math.max(14, Math.min(18, height * 0.16)),
      showYears,
      hoverDetails
    };
  }
  function yFor(value, domain, box) {
    const ratio = Math.max(0, Math.min(1, (value - domain[0]) / (domain[1] - domain[0] || 1)));
    const top = box.padY;
    const bottom = box.height - (box.padBottom || box.padY);
    return bottom - ratio * (bottom - top);
  }
  function pathFor(rows, valueAt, domain, range, box) {
    return rows.map((row, index) => {
      const x = xFor(row.year, range, box).toFixed(2);
      const y = yFor(valueAt(row), domain, box).toFixed(2);
      return (index ? "L" : "M") + x + " " + y;
    }).join(" ");
  }
  function bandFor(rows, domain, range, box) {
    const usable = rows.filter(row => Number.isFinite(row.lower) && Number.isFinite(row.upper));
    if (usable.length < 2) return "";
    const upper = usable.map(row => [xFor(row.year, range, box), yFor(row.upper, domain, box)]);
    const lower = usable.slice().reverse().map(row => [xFor(row.year, range, box), yFor(row.lower, domain, box)]);
    return upper.concat(lower).map((point, index) => (index ? "L" : "M") + point[0].toFixed(2) + " " + point[1].toFixed(2)).join(" ") + " Z";
  }
  function gridFor(domain, box) {
    const opts = window.PlanetChartOptions || {};
    const hoverDetails = !!(box && box.hoverDetails);
    const showGrid = !!opts.showGrid || hoverDetails;
    const showY = !!opts.showYValues || hoverDetails;
    if (!showGrid && !showY) return "";
    if (!domain || !Number.isFinite(domain[0]) || !Number.isFinite(domain[1])) return "";
    const min = domain[0], max = domain[1];
    const span = max - min || 1;
    const rawStep = span / 4;
    const pow = Math.pow(10, Math.floor(Math.log10(Math.abs(rawStep) || 1)));
    const m = rawStep / pow;
    const step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
    let parts = [];
    const top = box.padY;
    const bottom = box.height - (box.padBottom || box.padY);
    for (let v = Math.ceil(min / step) * step; v <= max + step * 0.001; v += step) {
      const y = yFor(v, domain, box);
      if (y < top - 2 || y > bottom + 2) continue;
      if (showGrid) parts.push('<line x1="' + box.padX + '" y1="' + y.toFixed(1) + '" x2="' + (box.width - box.padX) + '" y2="' + y.toFixed(1) + '" stroke="rgba(255,255,255,0.07)" stroke-width="1"/>');
      if (showY) {
        const abs = Math.abs(v);
        const label = abs >= 1000000 ? (v/1000000).toFixed(1)+'M' : abs >= 1000 ? (v/1000).toFixed(1)+'k' : (Math.round(v * 100) / 100).toString();
        parts.push('<text x="' + (box.padX) + '" y="' + Math.max(top + 7, y - 2).toFixed(1) + '" font-size="7" fill="#5f5a4a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">' + label + '</text>');
      }
    }
    return parts.join("");
  }
  function yearLabelsFor(range, box) {
    if (!box.showYears || !range) return "";
    const span = (range.end - range.start) || 1;
    let ticks = [];
    if (span <= 260) {
      [1850, 1900, 1950, 2000, 2020].forEach(y => { if (y >= range.start && y <= range.end) ticks.push(y); });
    } else if (span <= 3000) {
      const step = 500;
      for (let y = Math.ceil(range.start / step) * step; y <= range.end; y += step) ticks.push(y);
    } else {
      const step = span > 8000 ? 2000 : 1000;
      for (let y = Math.ceil(range.start / step) * step; y <= range.end; y += step) ticks.push(y);
    }
    if (!ticks.length) { ticks = [range.start, range.end]; }
    return ticks.map(y => {
      const x = xFor(y, range, box).toFixed(1);
      const label = y < 0 ? (Math.abs(y / 1000) + "k") : String(y);
      return '<text x="' + x + '" y="' + (box.height - 2) + '" text-anchor="middle" font-size="8" fill="#5f5a4a" font-family="ui-monospace, SFMono-Regular, Menlo, monospace">' + label + '</text>';
    }).join("");
  }
  function markerFor(year, range, box) {
    const x = xFor(year, range, box).toFixed(2);
    const bottom = box.height - (box.padBottom || box.padY);
    return '<line class="selected-marker" x1="' + x + '" y1="' + box.padY + '" x2="' + x + '" y2="' + bottom + '"></line>';
  }

  function population(host, state, box) {
    const rows = rowsInRange(SERIES.population, state.range);
    if (!rows.length) return markerFor(state.year, state.range, box);
    const observed = rows.filter(row => !row.forecast);
    const forecast = rows.filter(row => row.forecast);
    const domain = paddedDomain(rows.map(row => row.value), 0);
    const shapes = [];
    if (observed.length) shapes.push('<path class="series-line" d="' + pathFor(observed, row => row.value, domain, state.range, box) + '"></path>');
    if (forecast.length) {
      const forecastLine = observed.length ? observed.slice(-1).concat(forecast) : forecast;
      shapes.push('<path class="forecast-line" d="' + pathFor(forecastLine, row => row.value, domain, state.range, box) + '"></path>');
    }
    shapes.push(markerFor(state.year, state.range, box));
    return gridFor((typeof domain !== "undefined" ? domain : null), box) + shapes.join("");
  }
  function climate(state, box) {
    const rows = rowsInRange(SERIES.climate, state.range);
    if (!rows.length) return markerFor(state.year, state.range, box);
    const domain = paddedDomain(rows.flatMap(row => [row.lower == null ? row.anomaly : row.lower, row.upper == null ? row.anomaly : row.upper]));
    const proxy = rows.filter(row => row.source === "Temp12k");
    const instrumental = rows.filter(row => row.source === "NOAA");
    const shapes = [];
    const band = bandFor(proxy, domain, state.range, box);
    if (band) shapes.push('<path class="range-band" d="' + band + '"></path>');
    if (proxy.length) shapes.push('<path class="proxy-line" d="' + pathFor(proxy, row => row.anomaly, domain, state.range, box) + '"></path>');
    if (proxy.length && instrumental.length) {
      const a = proxy[proxy.length - 1];
      const b = instrumental[0];
      if ((b.year - a.year) > 1) {
        shapes.push('<path class="proxy-line" d="' + pathFor([a, b], row => row.anomaly, domain, state.range, box) + '"></path>');
      }
    }
    if (instrumental.length) shapes.push('<path class="series-line" d="' + pathFor(instrumental, row => row.anomaly, domain, state.range, box) + '"></path>');
    shapes.push(markerFor(state.year, state.range, box));
    return gridFor((typeof domain !== "undefined" ? domain : null), box) + shapes.join("");
  }
  function naturalShareRows() {
    const land = (LAND && LAND.series) || [];
    if (!land.length) return [];
    const base = land.find(r => r.year === 1970) || land[0];
    const baseNat = 13037000000 - base.cropland_ha - base.grazing_ha - base.built_up_ha;
    return land.map(r => {
      const nat = 13037000000 - r.cropland_ha - r.grazing_ha - r.built_up_ha;
      return { year: r.year, value: (nat / baseNat) * 100 };
    });
  }
  function biosphere(state, box) {
    const lpiRows = rowsInRange(SERIES.lpi, state.range);
    // natural-land proxy before 1970 shown on BOTH wide view and zoom (not just wide);
    // on zoom it is no longer replaced by a flat horizontal baseline.
    const natRows = rowsInRange(naturalShareRows(), state.range).filter(row => row.year <= 1970);
    const values = [0, 100]
      .concat(lpiRows.map(row => row.central * 100))
      .concat(natRows.map(row => row.value));
    const domain = paddedDomain(values, 0);
    const shapes = [];
    if (natRows.length) {
      shapes.push('<path class="proxy-line" d="' + pathFor(natRows, row => row.value, domain, state.range, box) + '"></path>');
    } else if (state.range.start < 1970) {
      const x1 = xFor(state.range.start, state.range, box).toFixed(2);
      const x2 = xFor(Math.min(1970, state.range.end), state.range, box).toFixed(2);
      const y = yFor(100, domain, box).toFixed(2);
      shapes.push('<line class="bio-baseline" x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '"></line>');
    }

    if (lpiRows.length) {
      shapes.push('<path class="series-line" d="' + pathFor(lpiRows, row => row.central * 100, domain, state.range, box) + '"></path>');
    }
    shapes.push(markerFor(state.year, state.range, box));
    return gridFor((typeof domain !== "undefined" ? domain : null), box) + shapes.join("");
  }
  function chemistry(rows, state, box) {
    const span = Math.max(1, state.range.end - state.range.start);
    const maxGap = span * 0.5;
    function interpEdge(boundary, a, b) {
      const denom = (b.year - a.year);
      const t = denom === 0 ? 0 : (boundary - a.year) / denom;
      return {
        year: boundary,
        value: a.value + (b.value - a.value) * t,
        approximate: !!(a.approximate || b.approximate),
        source: a.source || b.source,
        lower: (Number.isFinite(a.lower) && Number.isFinite(b.lower)) ? a.lower + (b.lower - a.lower) * t : undefined,
        upper: (Number.isFinite(a.upper) && Number.isFinite(b.upper)) ? a.upper + (b.upper - a.upper) * t : undefined,
        sd: (Number.isFinite(a.sd) && Number.isFinite(b.sd)) ? a.sd + (b.sd - a.sd) * t : undefined
      };
    }
    let visible = rowsInRange(rows, state.range);
    if (visible.length) {
      const firstIdx = rows.indexOf(visible[0]);
      if (firstIdx > 0 && visible[0].year > state.range.start) {
        const prev = rows[firstIdx - 1];
        if ((state.range.start - prev.year) <= maxGap) visible = [prev].concat(visible);
        else visible = [interpEdge(state.range.start, prev, visible[0])].concat(visible);
      }
      const lastIn = rowsInRange(rows, state.range);
      const lastIdx = rows.indexOf(lastIn[lastIn.length - 1]);
      if (lastIdx >= 0 && lastIdx < rows.length - 1 && lastIn[lastIn.length - 1].year < state.range.end) {
        const next = rows[lastIdx + 1];
        if ((next.year - state.range.end) <= maxGap) visible = visible.concat([next]);
        else visible = visible.concat([interpEdge(state.range.end, lastIn[lastIn.length - 1], next)]);
      }
    } else {
      const before = [];
      const after = [];
      rows.forEach(row => {
        if (row.year < state.range.start) before.push(row);
        else if (row.year > state.range.end) after.push(row);
      });
      const b = before.length ? before[before.length - 1] : null;
      const a = after.length ? after[0] : null;
      if (b && a) {
        const bOk = (state.range.start - b.year) <= maxGap;
        const aOk = (a.year - state.range.end) <= maxGap;
        if (bOk && aOk) visible = [b, a];
        else {
          // interpolate to range edges so the line spans the view
          const left = interpEdge(state.range.start, b, a);
          const right = interpEdge(state.range.end, b, a);
          visible = [left, right];
        }
      } else if (b) {
        visible = ((state.range.start - b.year) <= maxGap) ? [b] : [interpEdge(state.range.start, b, b)];
      } else if (a) {
        visible = ((a.year - state.range.end) <= maxGap) ? [a] : [interpEdge(state.range.end, a, a)];
      }
    }
    if (!visible.length) return markerFor(state.year, state.range, box);
    const lo = row => Number.isFinite(row.lower) ? row.lower : (Number.isFinite(row.sd) ? row.value - row.sd : row.value);
    const hi = row => Number.isFinite(row.upper) ? row.upper : (Number.isFinite(row.sd) ? row.value + row.sd : row.value);
    const domain = paddedDomain(visible.flatMap(row => [lo(row), hi(row)]));
    const shapes = [];
    const bandRows = visible.map(row => (Number.isFinite(row.lower) && Number.isFinite(row.upper)) ? row : (Number.isFinite(row.sd) ? { ...row, lower: row.value - row.sd, upper: row.value + row.sd } : row)).filter(row => Number.isFinite(row.lower) && Number.isFinite(row.upper));
    const band = bandFor(bandRows, domain, state.range, box);
    if (band) shapes.push('<path class="range-band" d="' + band + '"></path>');
    const segments = [];
    let current = null;
    visible.forEach(row => {
      const key = row.approximate ? "approx" : "solid";
      if (!current || current.key !== key) {
        current = { key, rows: [] };
        segments.push(current);
      }
      current.rows.push(row);
    });
    segments.forEach((seg, i) => {
      const drawRows = (i > 0 && segments[i - 1].rows.length) ? segments[i - 1].rows.slice(-1).concat(seg.rows) : seg.rows;
      if (seg.key === "approx") {
        shapes.push('<path class="proxy-line" d="' + pathFor(drawRows, row => row.value, domain, state.range, box) + '"></path>');
      } else {
        shapes.push('<path class="series-line" d="' + pathFor(drawRows, row => row.value, domain, state.range, box) + '"></path>');
      }
    });
    shapes.push(markerFor(state.year, state.range, box));
    return gridFor((typeof domain !== "undefined" ? domain : null), box) + shapes.join("");
  }
  // Biology: wild mammal biomass — keep method/source segment boundary + approximate parts.
  function wildMammalBiomassChart(state, box) {
    const D = window.WILD_MAMMAL_BIOMASS_DATA || {};
    const rows = rowsInRange(D.series || [], state.range);
    if (!rows.length) return markerFor(state.year, state.range, box);
    const domain = paddedDomain(rows.map(function (row) { return row.value; }), 0);
    const bySegment = [];
    rows.forEach(function (row) {
      const seg = row.segment || "default";
      let current = bySegment[bySegment.length - 1];
      if (!current || current.key !== seg) { current = { key: seg, rows: [] }; bySegment.push(current); }
      current.rows.push(row);
    });
    const shapes = [];
    bySegment.forEach(function (seg) {
      const parts = [];
      seg.rows.forEach(function (row) {
        const key = row.approximate ? "approx" : "solid";
        let current = parts[parts.length - 1];
        if (!current || current.key !== key) { current = { key: key, rows: [] }; parts.push(current); }
        current.rows.push(row);
      });
      parts.forEach(function (part, i) {
        const drawRows = (i > 0 && parts[i - 1].rows.length) ? parts[i - 1].rows.slice(-1).concat(part.rows) : part.rows;
        const cls = part.key === "approx" ? "proxy-line" : "series-line";
        shapes.push('<path class="' + cls + '" d="' + pathFor(drawRows, function (row) { return row.value; }, domain, state.range, box) + '"></path>');
      });
    });
    shapes.push(markerFor(state.year, state.range, box));
    return gridFor((typeof domain !== "undefined" ? domain : null), box) + shapes.join("");
  }

  function energyStacked(state, box) {
    const E = window.ENERGY_DATA;
    if (!E || !E.series || !E.series.length) return markerFor(state.year, state.range, box);
    const srcs = E.sources;
    const rowsAll = E.series;
    const dMin = rowsAll[0].year, dMax = rowsAll[rowsAll.length - 1].year;
    const start = Math.max(state.range.start, dMin);
    const end = Math.min(state.range.end, dMax);
    let rows = rowsAll.filter(row => row.year >= start && row.year <= end);
    if (!rows.length) rows = rowsAll;
    const xs = rows.map(row => xFor(row.year, state.range, box));
    const totals = rows.map(row => srcs.reduce((sum, s) => sum + (Number(row[s.key]) || 0), 0));

    // ---- EXPERIMENTAL reconstruction (pre-1800 traditional biomass), dotted layer ----
    const recon = (window.PlanetMini && window.PlanetMini.energyReconstruction && window.PlanetMini.energyReconstruction.series) || [];
    const reconRows = recon.filter(row => row.year >= state.range.start && row.year < dMin && row.year <= state.range.end);
    const biomassSrc = srcs.find(s => s.key === "traditionalBiomass");
    const reconColor = "#cbb08c"; // lighter shade for experimental reconstruction (distinct from measured biomass)
    // ---- transparent endpoint calibration (render-only; model data untouched) ----
    // scale k so my rendered top edge at the last reconstruction year meets measured
    // traditionalBiomass at the first measured (1800) row. k=1 if data unavailable. Flagged, not silent.
    const biomassKey = biomassSrc ? biomassSrc.key : "traditionalBiomass";
    const measuredFirstBiomass = rowsAll[0] ? (Number(rowsAll[0][biomassKey]) || 0) : 0;
    const reconLast = reconRows.length ? reconRows[reconRows.length - 1] : null;
    let calK = 1;
    if (measuredFirstBiomass > 0 && reconLast && reconLast.upper > 0) calK = measuredFirstBiomass / reconLast.upper;
    const scaledUpper = reconRows.map(r => (Number(r.upper) || 0) * calK);
    const reconTotals = reconRows.reduce((acc, r) => acc.concat([r.lower, r.upper * calK, r.central]), []);
    const maxTotal = Math.max(1, ...totals, ...reconTotals);
    const domain = [0, maxTotal * 1.02];
    const shapes = [];
    if (reconRows.length) {
      const floorY = yFor(0, domain, box); // chart floor / baseline (y=0)
      const xs = reconRows.map(r => xFor(r.year, state.range, box));
      const uppY = scaledUpper.map(v => yFor(v, domain, box));
      // translucent band from CHART FLOOR to upper edge; lower bound pinned to floor (no raised lower edge)
      const bandPts = xs.map((x, i) => [x, uppY[i]])
        .concat(xs.slice().reverse().map(x => [x, floorY]));
      const bandD = bandPts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" ") + " Z";
      shapes.push('<path class="recon-band" data-source-key="traditionalBiomassRecon" d="' + bandD + '" fill="' + reconColor + '" fill-opacity="0.14" stroke="none"></path>');
      // restore faint dotted walls on both sides; NO central brighter dotted line
      const upD = xs.map((x, i) => (i ? "L" : "M") + x.toFixed(2) + " " + uppY[i].toFixed(2)).join(" ");
      const loD = (xs[0].toFixed(2) + " " + floorY.toFixed(2)) + " L" + (xs[xs.length - 1].toFixed(2) + " " + floorY.toFixed(2));
      shapes.push('<path class="recon-edge recon-edge-upper" data-source-key="traditionalBiomassRecon" d="' + upD + '" fill="none" stroke="' + reconColor + '" stroke-width="0.6" stroke-dasharray="1 3" stroke-opacity="0.55" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>');
      shapes.push('<path class="recon-edge recon-edge-lower" data-source-key="traditionalBiomassRecon" d="M' + loD + '" fill="none" stroke="' + reconColor + '" stroke-width="0.6" stroke-dasharray="1 3" stroke-opacity="0.55" stroke-linecap="round" vector-effect="non-scaling-stroke"></path>');
    }

    // requested source order kept for legend; STACKING rendered reversed so order is top->bottom as listed
    const stackSrcs = srcs.slice().reverse();
    const cum = rows.map(() => 0);
    stackSrcs.forEach(src => {
      const lower = cum.slice();
      rows.forEach((row, i) => { cum[i] += Number(row[src.key]) || 0; });
      const pts = [];
      rows.forEach((row, i) => { pts.push([xs[i], yFor(cum[i], domain, box)]); });
      for (let i = rows.length - 1; i >= 0; i -= 1) pts.push([xs[i], yFor(lower[i], domain, box)]);
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(2) + " " + p[1].toFixed(2)).join(" ") + " Z";
      shapes.push('<path class="stack-area" data-source-key="' + esc(src.key) + '" d="' + d + '" fill="' + src.color + '" fill-opacity="1" stroke="none" stroke-linejoin="round"></path>');
    });
    shapes.push(markerFor(state.year, state.range, box));
    return gridFor((typeof domain !== "undefined" ? domain : null), box) + shapes.join("");
  }

  function seaLevelRows() {
    return (SERIES.seaLevel || []).map(row => ({
      year: row.year,
      value: row.level_m,
      lower: Number.isFinite(row.sigma_m) ? row.level_m - row.sigma_m : undefined,
      upper: Number.isFinite(row.sigma_m) ? row.level_m + row.sigma_m : undefined,
      // Global sea level chart must render as one fully solid line;
      // do not split reconstruction/interpolation periods into dashed segments.
      approximate: false
    }));
  }
  function iceAreaRows() {
    return (SERIES.iceArea || []).map(row => ({
      year: row.year,
      value: row.value,
      lower: Number.isFinite(row.lower) ? row.lower : undefined,
      upper: Number.isFinite(row.upper) ? row.upper : undefined,
      approximate: row.approximate
    }));
  }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function wireEnergyHover(host) {
    const listOf = () => (host.parentElement ? host.parentElement.querySelector('[data-chart-legend="energyBySource"]') : null);
    function cssEsc(k) { return (window.CSS && CSS.escape) ? CSS.escape(k) : k; }
    // apply current active key to (possibly freshly rebuilt) DOM
    function syncHover() {
      const svg = host.querySelector("svg"); const list = listOf();
      if (!svg) return;
      const key = host.__energyActiveKey || null;
      const sel = key ? '[data-source-key="' + cssEsc(key) + '"]' : null;
      svg.classList.toggle("has-layer-hover", !!key);
      svg.querySelectorAll("path.stack-area").forEach(el => el.classList.toggle("is-hover", !!key && el.getAttribute("data-source-key") === key));
      // traditional biomass reconstruction (pre-1800 dotted layer) is hoverable like other components
      svg.querySelectorAll("path.recon-band, path.recon-edge").forEach(el => el.classList.toggle("is-hover", key === "traditionalBiomassRecon"));
      if (list) {
        list.classList.toggle("has-hover", !!key); // dim other legend entries; hovered entry unchanged
        list.querySelectorAll("li").forEach(el => el.classList.toggle("is-hover", !!key && el.getAttribute("data-source-key") === key));
      }
    }
    host.__energySyncHover = syncHover;
    // read actual hovered element from DOM after any rebuild; rAF so events settle
    function scheduleSync() {
      if (host.__energySyncFrame) return;
      host.__energySyncFrame = window.requestAnimationFrame(() => { host.__energySyncFrame = 0; syncFromDOM(); });
    }
    function syncFromDOM() {
      const svg = host.querySelector("svg");
      let key = null;
      if (svg) {
        const hov = svg.querySelector(".stack-area:hover") || svg.querySelector(".recon-band:hover") || svg.querySelector(".recon-edge:hover");
        if (hov) key = hov.getAttribute("data-source-key") || "traditionalBiomassRecon";
      }
      // if not over a layer, allow legend hover to win
      const list = listOf();
      if (!key && list) { const lh = list.querySelector("li[data-source-key]:hover"); key = lh ? lh.getAttribute("data-source-key") : null; }
      host.__energyActiveKey = key;
      syncHover();
    }
    if (!host.__energyHoverWired) {
      host.__energyHoverWired = true;
      // event delegation on PERSISTENT host; works across innerHTML rebuilds; no re-wiring per frame
      host.addEventListener("mouseover", scheduleSync);
      host.addEventListener("mouseout", scheduleSync);
      host.addEventListener("mouseleave", scheduleSync);
      const list = listOf();
      if (list) { list.addEventListener("mouseover", scheduleSync); list.addEventListener("mouseout", scheduleSync); list.addEventListener("mouseleave", scheduleSync); }
    }
    // re-apply after every render (since children are rebuilt)
    scheduleSync();
    syncHover();
  }

  function renderEnergyLegend(host) {
    const E = window.ENERGY_DATA;
    const list = host.parentElement ? host.parentElement.querySelector('[data-chart-legend="energyBySource"]') : null;
    if (!list || !E) return;
    const ru = lang() === "ru";
    const items = E.sources.map(src => {
      const name = esc(ru ? (src.ru || src.en) : src.en);
      return '<li data-source-key="' + esc(src.key) + '" tabindex="0"><i style="background:' + esc(src.color) + '"></i><span>' + name + '</span></li>';
    });
    // experimental dotted pre-1800 traditional biomass reconstruction
    const rec = window.PlanetMini && window.PlanetMini.energyReconstruction;
    if (rec && rec.series && rec.series.length) {
      const color = "#cbb08c";
      const label = ru
        ? "Традиционная биомасса · реконструкция до " + rec.meta.startYear + " (приблизительно / оценка / эксперимент)"
        : "Traditional biomass · reconstruction to " + rec.meta.startYear + " (approximate / estimate / experimental)";
      items.push('<li class="recon-key" data-source-key="traditionalBiomassRecon" tabindex="0"><i style="background:transparent;border:1px dotted ' + esc(color) + '"></i><span>' + esc(label) + '</span></li>');
    }
    // only rebuild legend when content signature changes (avoid per-frame recreation/flicker + unstable refs)
    const sig = ru + "|" + items.join("\u0001");
    if (list.__legendSig !== sig) { list.innerHTML = items.join(""); list.__legendSig = sig; }
    if (host.__energySyncHover) host.__energySyncHover();
  }

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.charts = {
    draw(host, state) {
      const box = boxFor(host);
      let shapes = "";
      if (host.dataset.cardChart === "population") shapes = population(host, state, box);
      else if (host.dataset.cardChart === "climate") shapes = climate(state, box);
      else if (host.dataset.cardChart === "biosphere") shapes = biosphere(state, box);
      else if (host.dataset.cardChart === "co2") shapes = chemistry(CHEMISTRY.co2, state, box);
      else if (host.dataset.cardChart === "methane") shapes = chemistry(CHEMISTRY.methane, state, box);
      else if (host.dataset.cardChart === "n2o") shapes = chemistry(CHEMISTRY.n2o, state, box);
      else if (host.dataset.cardChart === "forestCover") shapes = chemistry(CHEMISTRY.forestCover, state, box);
      else if (host.dataset.cardChart === "oceanPh") shapes = chemistry(CHEMISTRY.oceanPh, state, box);
      else if (host.dataset.cardChart === "seaLevel") shapes = chemistry(seaLevelRows(), state, box);
      else if (host.dataset.cardChart === "iceArea") shapes = chemistry(iceAreaRows(), state, box);
      else if (host.dataset.cardChart === "energyBySource") shapes = energyStacked(state, box);
      else if (host.dataset.cardChart === "extinctionRate") shapes = chemistry((window.EXTINCTION_RATE_DATA && window.EXTINCTION_RATE_DATA.series) || [], state, box);
      else if (host.dataset.cardChart === "megafaunaAbundance") shapes = chemistry((window.MEGAFAUNA_ABUNDANCE_DATA && window.MEGAFAUNA_ABUNDANCE_DATA.series) || [], state, box);
      else if (host.dataset.cardChart === "wildMammalBiomass") shapes = wildMammalBiomassChart(state, box);
      else if (host.dataset.cardChart === "marineFoodWeb") shapes = chemistry((window.MARINE_FOOD_WEB_DATA && window.MARINE_FOOD_WEB_DATA.series) || [], state, box);
      else if (host.dataset.cardChart === "leadPollution") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.leadIcePgG) || [], state, box);
      else if (host.dataset.cardChart === "so2Emissions") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.so2EmissionsMt) || [], state, box);
      else if (host.dataset.cardChart === "blackCarbon") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.blackCarbonIceNgG) || [], state, box);
      else if (host.dataset.cardChart === "mercuryPollution") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.mercuryEnrichment) || [], state, box);
      else if (host.dataset.cardChart === "microplasticPollution") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.microplasticSediment) || [], state, box);
      else if (host.dataset.cardChart === "radiationContamination") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.radiationCumulativeMt) || [], state, box);
      else if (host.dataset.cardChart === "nutrientRunoff") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.nutrientRunoffNrMt) || [], state, box);
      else if (host.dataset.cardChart === "estuaryMetalPollution") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.estuaryMetalPbEnrichment) || [], state, box);
      else if (host.dataset.cardChart === "riverSedimentErosion") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.riverSedimentErosionIndex) || [], state, box);
      else if (host.dataset.cardChart === "persistentPollutants") shapes = chemistry((window.POLLUTION_DATA && window.POLLUTION_DATA.persistentPollutantsSedimentNgG) || [], state, box);
      host.innerHTML = '<svg viewBox="0 0 ' + box.width + ' ' + box.height + '" preserveAspectRatio="none" aria-hidden="true" style="overflow:hidden">' + shapes + yearLabelsFor(state.range, box) + '</svg>';
      if (window.PlanetSetYear && state && state.range) {
        host.__chartScrub = { range: state.range, box: box };
        if (!host.__chartScrubBound) {
          host.__chartScrubBound = true;
          host.style.touchAction = 'none';
          host.style.cursor = 'ew-resize';
          let scrubbing = false;
          function yearFromEvent(e) {
            const s = host.__chartScrub; if (!s) return null;
            const rect = host.getBoundingClientRect();
            const px = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
            const svgX = (rect.width ? (px / rect.width) : 0) * s.box.width;
            const t = Math.min(1, Math.max(0, (svgX - s.box.padX) / (s.box.width - s.box.padX * 2)));
            return Math.round(s.range.start + t * (s.range.end - s.range.start));
          }
          function emit(e) { const y = yearFromEvent(e); if (y != null && window.PlanetSetYear) window.PlanetSetYear(y); }
          host.addEventListener('pointerdown', (e) => { scrubbing = true; if (host.setPointerCapture) host.setPointerCapture(e.pointerId); emit(e); });
          host.addEventListener('pointermove', (e) => { if (!scrubbing) return; emit(e); });
          host.addEventListener('pointerup', () => { scrubbing = false; });
          host.addEventListener('pointercancel', () => { scrubbing = false; });
        }
      }
      if (host.dataset.cardChart === "energyBySource") { renderEnergyLegend(host); wireEnergyHover(host); }
    },
    boxFor
  };
})();
