// Recorded extinct and extinct-in-the-wild species since 1500.
// Source: IUCN Red List of Threatened Species (2025), processed by Our World in Data.
// "Recorded species extinctions since 1500, including species that are 'extinct in the wild'.
// Species that are 'extinct in the wild' may have individuals surviving in captivity or as a
// population outside their historic range."
// https://ourworldindata.org/grapher/extinct-species-since-1500
// Note: many extinctions are not recorded; this is a lower-bound registry, not total extinctions.
window.EXTINCT_SPECIES_DATA = {
  source: "IUCN Red List of Threatened Species (2025)",
  sourceUrl: "https://ourworldindata.org/grapher/extinct-species-since-1500",
  year: 2025,
  groups: [
    { key: "all", ex: 935, ew: 81 },
    { key: "molluscs", ex: 296, ew: 12 },
    { key: "birds", ex: 164, ew: 5 },
    { key: "plants", ex: 141, ew: 46 },
    { key: "fishes", ex: 91, ew: 11 },
    { key: "mammals", ex: 90, ew: 1 },
    { key: "insects", ex: 58, ew: 1 },
    { key: "amphibians", ex: 37, ew: 2 },
    { key: "reptiles", ex: 32, ew: 2 },
    { key: "others", ex: 26, ew: 1 }
  ]
};
