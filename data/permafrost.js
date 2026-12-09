(function () {
  "use strict";

  // Northern Hemisphere permafrost area series (million km²), 1850–2026.
  // 1997–2023: yearly values computed from ESA CCI Permafrost v5.0 PFR
  // (Permafrost_cci, NH, 25–85°N, 1 km) via CEDA THREDDS/OPeNDAP (coarse step=60 sampling),
  // then 3-year centered moving average for readability.
  // Metric: fraction-weighted permafrost area (sum of PFR/100 * cell area).
  // 1850–1996: modelled extension (scaled). 2024–2026: modelled extension. lower/upper = uncertainty band for modelled parts.
  const NH_PERMAFROST_AREA = [
    { year: 1850, area_mkm2: 14.76, lower: 12.90, upper: 16.60, phase: "modelled (pre-satellite)" },
    { year: 1880, area_mkm2: 14.63, lower: 12.95, upper: 16.30, phase: "modelled (pre-satellite)" },
    { year: 1900, area_mkm2: 14.49, lower: 13.00, upper: 16.00, phase: "modelled (pre-satellite)" },
    { year: 1920, area_mkm2: 14.36, lower: 13.05, upper: 15.70, phase: "modelled (pre-satellite)" },
    { year: 1940, area_mkm2: 14.22, lower: 13.10, upper: 15.35, phase: "modelled (pre-satellite)" },
    { year: 1950, area_mkm2: 14.16, lower: 13.10, upper: 15.20, phase: "modelled (pre-satellite)" },
    { year: 1970, area_mkm2: 13.96, lower: 13.00, upper: 14.90, phase: "modelled (pre-satellite)" },
    { year: 1980, area_mkm2: 13.82, lower: 12.95, upper: 14.70, phase: "modelled (pre-satellite)" },
    { year: 1990, area_mkm2: 13.69, lower: 12.90, upper: 14.50, phase: "modelled (pre-satellite)" },
    { year: 1997, area_mkm2: 13.58, lower: 12.85, upper: 14.30, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 1998, area_mkm2: 13.63, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 1999, area_mkm2: 13.68, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2000, area_mkm2: 13.76, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2001, area_mkm2: 13.84, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2002, area_mkm2: 13.95, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2003, area_mkm2: 14.03, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2004, area_mkm2: 13.99, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2005, area_mkm2: 13.86, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2006, area_mkm2: 13.66, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2007, area_mkm2: 13.44, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2008, area_mkm2: 13.28, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2009, area_mkm2: 13.17, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2010, area_mkm2: 13.19, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2011, area_mkm2: 13.29, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2012, area_mkm2: 13.30, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2013, area_mkm2: 13.31, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2014, area_mkm2: 13.25, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2015, area_mkm2: 13.16, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2016, area_mkm2: 12.98, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2017, area_mkm2: 12.80, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2018, area_mkm2: 12.73, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2019, area_mkm2: 12.68, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2020, area_mkm2: 12.66, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2021, area_mkm2: 12.56, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2022, area_mkm2: 12.49, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2023, area_mkm2: 12.43, source: "ESA CCI Permafrost v5.0 PFR (fraction-weighted area, NH 25-85N; CEDA; 3yr smoothed)", real: true },
    { year: 2024, area_mkm2: 12.38, lower: 12.08, upper: 12.68, phase: "modelled extension" },
    { year: 2025, area_mkm2: 12.33, lower: 11.88, upper: 12.78, phase: "modelled extension" },
    { year: 2026, area_mkm2: 12.28, lower: 11.68, upper: 12.88, phase: "modelled extension" }
  ];

  window.PERMAFROST_SERIES = {
    nhArea: NH_PERMAFROST_AREA,
    meta: {
      id: "nh-permafrost-area-1850-2026",
      label: "Northern Hemisphere permafrost area (1850–2026)",
      unit: "million km²",
      domain: [1850, 2026],
      anchor: "ESA CCI Permafrost v5.0 PFR (2000 map anchor)",
      recentContext: "ESA Permafrost CCI v5.0 PFR yearly 1997–2023 (CEDA, c116848868054e18a9f5a51d68c3ad21)",
      method: "1997–2023 computed from CCI v5 PFR via OPeNDAP (fraction-weighted area, step=60 sample of 1km grid, 25–85N), 3-year smoothed. Pre-1997/2024+ modelled extensions with uncertainty band.",
      note: "1997–2023 are CCI-derived yearly values (3-year smoothed). Modelled segments show uncertainty band. Map 2003–2023 real CCI slices; 2024 hold; before 2003 modelled."
    }
  };
})();
