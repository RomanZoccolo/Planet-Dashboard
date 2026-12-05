// Wild terrestrial mammal biomass (million tonnes carbon).
// Sources:
// 1) Long-run reconstruction (approximate): Barnosky 2008 / OWID synthesis used in
//    "Wild mammals have declined by 85%..." (Our World in Data) and related literature;
//    user-provided anchors: ~120 Mt C ~100,000 years ago, ~90 Mt C ~10,000 years ago,
//    25-50% decline between those periods (high uncertainty).
// 2) Greenspoon et al. (2025), "The global biomass of mammals since 1850",
//    Nature Communications: wild land mammals ~50 Mt in 1850, ~20 Mt in 2020 (preliminary
//    reconstruction; limited historical abundance estimates for many species).
//
// Method boundary: pre-1850 long-run reconstruction and post-1850 Greenspoon series
// are different methodologies and must not be joined as one continuous measured series.
window.WILD_MAMMAL_BIOMASS_DATA = {
  unit: "Mt C",
  unitRu: "млн т C",
  series: [
    { year: -100000, value: 120, approximate: true, source: "Long-run reconstruction (OWID/Barnosky)", segment: "longrun" },
    { year: -50000, value: 110, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: -10000, value: 90, approximate: true, source: "Long-run reconstruction (OWID/Barnosky)", segment: "longrun" },
    { year: -5000, value: 80, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: 0, value: 70, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: 1000, value: 60, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: 1500, value: 55, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: 1700, value: 53, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: 1800, value: 51, approximate: true, source: "Long-run reconstruction (approx.)", segment: "longrun" },
    { year: 1850, value: 50, approximate: false, source: "Greenspoon et al. 2025", segment: "greenspoon" },
    { year: 1900, value: 40, approximate: true, source: "Greenspoon et al. 2025 (interpolated)", segment: "greenspoon" },
    { year: 1950, value: 30, approximate: true, source: "Greenspoon et al. 2025 (interpolated)", segment: "greenspoon" },
    { year: 2000, value: 23, approximate: true, source: "Greenspoon et al. 2025 (interpolated)", segment: "greenspoon" },
    { year: 2020, value: 20, approximate: false, source: "Greenspoon et al. 2025", segment: "greenspoon" }
  ]
};
