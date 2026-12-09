(function () {
  "use strict";

  // Schematic/reconstructed Arctic sea-ice extent series (September/minimum, million km²).
  // Purpose: provide a continuous 12k-year series for the North dashboard.
  // Anchors (qualitative):
  // - Deglaciation / Younger Dryas: expanded seasonal/perennial ice (Funder et al. 2011; Stranne et al. 2014).
  // - Early Holocene: retreat after YD.
  // - Holocene Thermal Maximum (~8-6 ka): reduced summer ice; many shelf seas seasonally ice-free (de Vernal et al. 2013/2020; Stranne et al. 2014).
  // - Neoglacial (after ~5 ka): gradual recovery (Brennan & Hakim 2022 analog reconstructions; de Vernal et al.).
  // - Little Ice Age: expanded minimum.
  // - Satellite era: NSIDC/NOAA CDR observations (G02202 v6) for modern anchor.
  // Values are modelled/schematic synthesis for visualization, not a single authoritative reconstruction.
  const ARCTIC_SEA_ICE_EXTENT = [
    { year: -12000, extent_mkm2: 8.8, era: "deglacial" },
    { year: -11500, extent_mkm2: 8.6, era: "Younger Dryas" },
    { year: -11000, extent_mkm2: 8.2, era: "early Holocene" },
    { year: -10000, extent_mkm2: 7.6, era: "early Holocene" },
    { year: -9000,  extent_mkm2: 6.8, era: "early Holocene" },
    { year: -8000,  extent_mkm2: 5.8, era: "HTM" },
    { year: -7000,  extent_mkm2: 5.0, era: "HTM" },
    { year: -6000,  extent_mkm2: 4.6, era: "HTM" },
    { year: -5000,  extent_mkm2: 4.9, era: "HTM" },
    { year: -4000,  extent_mkm2: 5.5, era: "neoglacial" },
    { year: -3000,  extent_mkm2: 6.1, era: "neoglacial" },
    { year: -2000,  extent_mkm2: 6.7, era: "neoglacial" },
    { year: -1000,  extent_mkm2: 7.1, era: "neoglacial" },
    { year: 0,      extent_mkm2: 7.3, era: "late Holocene" },
    { year: 500,    extent_mkm2: 7.4, era: "late Holocene" },
    { year: 1000,   extent_mkm2: 7.5, era: "Medieval" },
    { year: 1300,   extent_mkm2: 7.7, era: "transition" },
    { year: 1500,   extent_mkm2: 8.0, era: "Little Ice Age" },
    { year: 1700,   extent_mkm2: 8.1, era: "Little Ice Age" },
    { year: 1850,   extent_mkm2: 7.8, era: "pre-industrial" },
    { year: 1900,   extent_mkm2: 7.5, era: "modern" },
    { year: 1950,   extent_mkm2: 7.2, era: "modern" },
    { year: 1979,   extent_mkm2: 7.0, era: "satellite" },
    { year: 1990,   extent_mkm2: 6.5, era: "satellite" },
    { year: 2000,   extent_mkm2: 6.3, era: "satellite", source: "NSIDC G02202 v6 (September)" },
    { year: 2010,   extent_mkm2: 5.4, era: "satellite" },
    { year: 2020,   extent_mkm2: 4.4, era: "satellite" }
  ];

  window.SEA_ICE_SERIES = {
    arcticSeptemberExtent: ARCTIC_SEA_ICE_EXTENT,
    meta: {
      id: "arctic-sea-ice-extent-12k",
      label: "Arctic sea ice extent (September minimum, schematic 12k yr)",
      unit: "million km²",
      domain: [-12000, 2020],
      note: "Schematic/modelled series for visualization. Anchored to published Holocene reconstructions and NSIDC satellite observations; not a single authoritative dataset."
    }
  };
})();
