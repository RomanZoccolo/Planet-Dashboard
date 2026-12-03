window.NIGHT_SKY_DATA = {
  dataset: "Modeled estimate; anchored to Falchi et al. 2016 (World Atlas of Artificial Night Sky Brightness)",
  unit: "percent of land area (excluding Antarctica) under dark sky (≤8% brighter than natural)",
  note: "Pre-industrial values are modeled as near-natural; satellite era combines DMSP/OLS and VIIRS trends with methodological uncertainty.",
  series: [
    { year: -10000, dark: 100.0, polluted: 0.0, approximate: true },
    { year: -5000,  dark: 100.0, polluted: 0.0, approximate: true },
    { year: 0,      dark: 100.0, polluted: 0.0, approximate: true },
    { year: 1000,   dark: 100.0, polluted: 0.0, approximate: true },
    { year: 1500,   dark: 99.9,  polluted: 0.1, approximate: true },
    { year: 1700,   dark: 99.9,  polluted: 0.1, approximate: true },
    { year: 1800,   dark: 99.8,  polluted: 0.2, approximate: true },
    { year: 1850,   dark: 99.5,  polluted: 0.5, approximate: true },
    { year: 1900,   dark: 97.5,  polluted: 2.5, approximate: true },
    { year: 1950,   dark: 93.0,  polluted: 7.0, approximate: true },
    { year: 1970,   dark: 89.0,  polluted: 11.0, approximate: true },
    { year: 1992,   dark: 83.0,  polluted: 17.0, approximate: true, source: "DMSP/OLS era" },
    { year: 2000,   dark: 80.5,  polluted: 19.5, approximate: true },
    { year: 2010,   dark: 78.5,  polluted: 21.5, approximate: true },
    { year: 2016,   dark: 77.0,  polluted: 23.0, approximate: true, source: "Falchi et al. 2016" },
    { year: 2020,   dark: 75.5,  polluted: 24.5, approximate: true, source: "VIIRS/DNB trend" },
    { year: 2024,   dark: 74.0,  polluted: 26.0, approximate: true, source: "VIIRS/DNB trend" }
  ]
};
