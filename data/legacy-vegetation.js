// Northern Hemisphere (Europe + Asia) tree cover reconstruction (approximate).
// Source (palaeo): LegacyVegetation 1.0 (Schild et al. 2025, Earth System Science Data;
// PANGAEA dataset doi:10.1594/PANGAEA.974798). REVEALS-corrected pollen-based
// vegetation cover from lake/peat archives.
// Method (palaeo aggregation): valid_as_site == TRUE samples only;
// year = 1950 - Age_mean[yrs BP]; 500-year bins (100-year bins near present);
// mean forest [mean of cover in %] per continent (Europe, Asia), then equal-weight
// mean of the two continents.
// North America is present in LegacyVegetation but sparse in many bins, so it is
// excluded from this palaeo aggregate to avoid unstable jumps.
// Modern segment (separate method, NOT spliced): FAO/OWID forest area as share of
// land area for Europe+Asia combined ((forest_EUR+forest_ASI)/(land_EUR+land_ASI)).
// Different definition/metric (FAO forest land-use definition vs pollen-inferred
// REVEALS tree cover), different aggregation; shown as separate segment with boundary.
// Limitations: pollen/proxy reconstruction (not direct forest area); uneven site
// density; basin/RPP/age-model uncertainty; regional definitions differ from modern
// satellite/FAO land-cover products.
window.LEGACY_VEGETATION_DATA = {
  unit: "% forest cover",
  unitRu: "% лесного покрова",
  source: "LegacyVegetation 1.0 / FAO (separate methods)",
  series: [
    { year: -9750, value: 30.82, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -9250, value: 34.00, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -8750, value: 39.24, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -8250, value: 41.25, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -7750, value: 46.75, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -7250, value: 43.50, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -6750, value: 45.66, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -6250, value: 50.09, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -5750, value: 49.60, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -5250, value: 49.69, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -4750, value: 47.19, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -4250, value: 48.20, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -3750, value: 45.92, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -3250, value: 46.80, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -2750, value: 44.87, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -2250, value: 44.66, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -1750, value: 46.85, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -1250, value: 47.58, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -750,  value: 42.63, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: -250,  value: 40.84, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: 250,   value: 41.91, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: 750,   value: 40.18, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: 1250,  value: 33.91, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia)" },
    { year: 1550,  value: 30.96, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia, 100yr bin)" },
    { year: 1650,  value: 29.51, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia, 100yr bin)" },
    { year: 1750,  value: 25.59, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia, 100yr bin)" },
    { year: 1850,  value: 26.50, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia, 100yr bin)" },
    { year: 1950,  value: 27.98, approximate: true, source: "LegacyVegetation 1.0 (Europe+Asia, 100yr bin)" },
    { year: 1990,  value: 29.48, approximate: true, segment: "modernFAO", source: "FAO/OWID forest share (Europe+Asia)" },
    { year: 2000,  value: 29.75, approximate: true, segment: "modernFAO", source: "FAO/OWID forest share (Europe+Asia)" },
    { year: 2010,  value: 30.55, approximate: true, segment: "modernFAO", source: "FAO/OWID forest share (Europe+Asia)" },
    { year: 2020,  value: 31.13, approximate: true, segment: "modernFAO", source: "FAO/OWID forest share (Europe+Asia)" },
    { year: 2025,  value: 31.35, approximate: true, segment: "modernFAO", source: "FAO/OWID forest share (Europe+Asia)" }
  ]
};
