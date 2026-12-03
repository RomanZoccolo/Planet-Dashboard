(function () {
  "use strict";

  // ===========================================================================
  // EXPERIMENTAL / APPROXIMATE reconstruction of TRADITIONAL BIOMASS energy
  // (burned biomass primary energy: fuelwood + charcoal + dung + crop residues
  //  + industrial biomass fuel). NOT measured data. Dashed/dotted layer only.
  //
  // Model (recommended form):            E(t) = sum_r P_r(t) * q_r(t)
  //   P_r(t) = regional population (OWID "population", HYDE-3.3 base; + explicit
  //            backward extrapolation for -12000..-10000; regions: 6 OWID + note)
  //   q_r(t) = annual burned biomass energy per person in region r [kWh/cap/yr],
  //            split into DOMESTIC + INDUSTRIAL components, q = q_d + q_i.
  //   Region r gets a documented CLIMATE/fuel-availability multiplier m_r on q_d.
  //
  // Society phases (ROUGH GLOBAL boundaries, my modelling choice, NOT measured;
  // regional Neolithic/urban timing is NOT modelled): hunter-gatherer,
  // early agriculture, established agrarian (incl. pastoral + ancient urban
  // domestic; industrial fuel is separate), medieval pre-industrial.
  //
  // Uncertainty: lower/central/upper per phase (wide); extra global band applied;
  // sources of uncertainty: population, per-capita q, fuel mass->energy
  // conversion, combustion efficiency, missing/uncounted industrial activity,
  // regional variation, phase timing. NOT smoothly interpolated past sparse data.
  //
  // Charcoal accounting: energy counted ONCE as fuel consumed; raw wood lost to
  // charcoal-making is NOT added again (no double counting wood->charcoal).
  //
  // Anchors used only for CALIBRATION RANGE CHECKS (heterogeneous, NOT directly
  // comparable; we do not fit to a single number):
  //   - Smil 2017, Roman Empire ~200 CE: ~10 GJ/cap/yr fuel = ~2778 kWh/cap/yr
  //   - Malanima 4.6-9.2 GJ/cap/yr (~1278-2556 kWh) early Roman
  //   - Lenton et al. 2016 early Neolithic TOTAL energy capture 3.9-16.7 TWh/yr
  //     (incl. food/feed; NOT burned biomass -> our layer is lower, not equal)
  //   - Janssen et al. 2017 Sagalassos II CE 0.019-0.070 TWh local (not global)
  //   - hunter-gatherer total capture 3.5 / 8 GJ/cap/yr (Reijnders; Fish Creek;
  //     incl food -> burned-fuel subset is lower); Khasi agricultural 1.6 GJ
  //   - OWID/Smil measured traditional biomass at 1800 ~5556 TWh (reference)
  //
  // Primary research references (see card info / README): Smil 2017; Malanima
  // 2006-2022; Lenton et al. 2016 ESD 7,353-370 DOI 10.5194/esd-7-353-2016
  // (+supplement); Reijnders 2006; Dal Corso et al. 2019; Warde 2019;
  // Janssen et al. 2017; Becker et al. 2020 (Elba iron); Szabo et al. 2015
  // (Moravia); Galloway, Keene & Murphy 1996 (London); calibration cases
  // Maidanetske (3990-3640 BCE, Ukraine); Sagalassos; Elba; medieval Moravia;
  // medieval London 1290-1400. Population: OWID/HYDE 3.3; recommended HYDE 3.5.
  // Alternative datasets checked: none provides continuous global traditional
  // biomass in TWh/yr for 12,000+ years -> independent model constructed.
  // ===========================================================================

  const KWH_PER_GJ = 1000000 / 3600; // 1 GJ = 277.777... kWh
  const GJ = function (v) { return v * KWH_PER_GJ; };

  const START_YEAR = -12000;
  const END_YEAR = 1799;               // reconstruction; measured OWID starts 1800
  const STEP = 100;                    // coarse temporal resolution prehistory;
  // (finer near anchors; NOT annual smoothing of sparse evidence)
  const POP_FLOOR_YEAR = -10000;       // population data starts here; extrapolate before
  const POP_EXTRAP_RATE = 0.0;         // per-year rate for -12000..-10000 (hold = conservative; flagged)

  // ---- documented per-phase per-capita BURNED biomass energy [kWh/cap/yr] ----
  // lo/c/hi are MY wide ranges, not measured confidence intervals.
  const PHASES = [
    {
      key: "hunterGatherer", until: -6000,
      label: "Hunter-gatherer societies",
      domestic: { lo: 250, c: 700, hi: 1500 },
      industrial: { lo: 0, c: 0, hi: 80 },
      note: "Ethnographic analogues; wide range; total capture (incl food) higher; burned-fuel subset."
    },
    {
      key: "earlyAgriculture", until: -2000,
      label: "Early agricultural communities",
      domestic: { lo: 500, c: 1100, hi: 1900 },
      industrial: { lo: 0, c: 80, hi: 250 },
      note: "Neolithic/Chalcolithic; early pottery, light metallurgy."
    },
    {
      key: "establishedAgrarian", until: 500,
      label: "Established agrarian / pastoral / ancient urban",
      domestic: { lo: 600, c: 1400, hi: 2400 },
      industrial: { lo: 50, c: 250, hi: 600 },
      note: "Incl. pastoral dung use; ancient urban industry: metallurgy, pottery, lime, crafts, baths."
    },
    {
      key: "medievalPreIndustrial", until: 1800,
      label: "Medieval & pre-industrial",
      domestic: { lo: 800, c: 1800, hi: 3000 },
      industrial: { lo: 80, c: 450, hi: 1000 },
      note: "Pre-industrial; charcoal-fueled metallurgy; not commercial-TPES era."
    }
  ];

  // documented rough regional climate / forest-availability multiplier on DOMESTIC q
  const REGION_MULT = {
    "Africa": 0.85,
    "Asia": 1.00,
    "Europe": 1.25,
    "North America": 1.30,
    "South America": 0.85,
    "Oceania": 0.85
  };
  const REGIONS = ["Africa", "Asia", "Europe", "North America", "South America", "Oceania"];

  // extra global uncertainty multiplier applied to totals
  const GLOBAL_BAND = { lo: 0.6, hi: 1.6 };

  const POP = (window.POPULATION_REGIONS || {});

  function phaseFor(year) {
    for (const p of PHASES) { if (year < p.until) return p; }
    return PHASES[PHASES.length - 1];
  }

  // regional population at year (linear interp between points; clamp ends;
  // explicit backward extrapolation before POP_FLOOR_YEAR; constant-hold, flagged)
  function regionalPop(region, year) {
    const pts = POP[region] || [];
    if (!pts.length) return 0;
    if (year <= pts[0][0]) {
      if (year < POP_FLOOR_YEAR && pts[0][0] === POP_FLOOR_YEAR) {
        // explicit backward extrapolation -12000..-10000
        const base = pts[0][1];
        const dt = POP_FLOOR_YEAR - year; // positive going back
        return Math.max(0, base * Math.pow(1 - POP_EXTRAP_RATE, dt)) + 0; // hold constant at base
      }
      return pts[0][1];
    }
    if (year >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i], b = pts[i + 1];
      if (year >= a[0] && year <= b[0]) {
        const f = (year - a[0]) / (b[0] - a[0] || 1);
        return a[1] + f * (b[1] - a[1]);
      }
    }
    return pts[pts.length - 1][1];
  }

  function yearsList() {
    const years = [];
    for (let y = START_YEAR; y <= END_YEAR; y += STEP) years.push(y);
    // add finer steps around documented anchor years & transitions
    const extra = [-10000, -9500, -8000, -6000, -5000, -4000, -3000, -2500, -2000, -1500, -1000, -500, -200, 0, 200, 500, 1000, 1400, 1799];
    for (const y of extra) { if (y >= START_YEAR && y <= END_YEAR && years.indexOf(y) === -1) years.push(y); }
    years.sort((a, b) => a - b);
    return years;
  }

  function build() {
    const years = yearsList();
    const series = [];
    for (const year of years) {
      const phase = phaseFor(year);
      let lo = 0, c = 0, hi = 0;
      let domC = 0, indC = 0;
      const regions = [];
      for (const r of REGIONS) {
        const P = regionalPop(r, year);
        const m = REGION_MULT[r] || 1;
        const qdC = phase.domestic.c * m, qdLo = phase.domestic.lo * m, qdHi = phase.domestic.hi * m;
        const qiC = phase.industrial.c, qiLo = phase.industrial.lo, qiHi = phase.industrial.hi;
        const dom = P * qdC / 1e9;   // TWh/yr (kWh->TWh = /1e9)
        const ind = P * qiC / 1e9;
        lo += P * (qdLo + qiLo) / 1e9;
        c += dom + ind;
        hi += P * (qdHi + qiHi) / 1e9;
        domC += dom; indC += ind;
        regions.push({ region: r, population: Math.round(P), domesticTWh: round(dom), industrialTWh: round(ind) });
      }
      series.push({
        year,
        phase: phase.key,
        domesticTWh: round(domC),
        industrialTWh: round(indC),
        lower: round(lo * GLOBAL_BAND.lo),
        central: round(c),
        upper: round(hi * GLOBAL_BAND.hi),
        approximate: true,
        regions
      });
    }
    return series;
  }

  function round(v) { return Math.round(v * 1000) / 1000; }

  const series = build();

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.energyReconstruction = {
    series,
    meta: {
      name: "traditionalBiomass",
      status: "approximate / estimate / experimental",
      render: "translucent uncertainty band from chart floor to upper + faint dotted walls; NO central dotted line; lower bound retained in data but rendered pinned to chart floor; transparent render-only endpoint calibration k=measuredFirstBiomass@1800/recon1799 aligns top edge (model data unchanged); separate from measured OWID series; approximate/estimate/experimental",
      formula: "E(t) = sum_r P_r(t) * q_r(t); q = q_domestic + q_industrial; total traditional biomass",
      unit: "TWh/year burned biomass primary energy",
      startYear: START_YEAR, endYear: END_YEAR, step: STEP,
      populationSource: "OWID population (HYDE 3.3 base); 6 regions; explicit backward extrapolation -12000..-10000 (hold; flagged); recommended HYDE 3.5",
      phases: PHASES, regionMultiplier: REGION_MULT, globalBand: GLOBAL_BAND,
      charcoal: "energy counted once as fuel; raw wood sacrificed to make charcoal not double counted",
      notMeasured: true
    }
  };
})();
