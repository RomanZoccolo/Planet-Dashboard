// Marine vertebrates & coastal food webs — anchor/synthesis card.
// Evidence streams: ZooArchNet/Neotoma/tDAR/OpenContext/BoneCommons (archaeofauna, shell middens),
// IsoBank/IsoMemo/CSIA-AA (stable isotopes), sedaDNA (ENA/PANGAEA) + ornithogenic deposits (PANGAEA/NOAA),
// HMAP (OBIS/PANGAEA) + AOWV/Maury/WhalingHistory (historical logs).
// NOTE: there is no single global continuous 12,000-year series. The series below is an
// ILLUSTRATIVE schematic index (mean trophic level / MTL of coastal harvest/archaeofauna, relative anchors)
// showing the typical "fishing down the food web" pattern; not measured global values.
// Post-2000 global aggregate MTL plateaued in some datasets (geographic expansion / "fishing through"),
// while many coastal/regional series continued to decline — reflected here as a plateau anchor.
window.MARINE_FOOD_WEB_DATA = {
  unit: "MTL",
  unitRu: "СТУ",
  source: "HMAP / ZooArchNet / IsoBank (schematic)",
  series: [
    { year: -10000, value: 4.1, approximate: true, source: "early Holocene coastal middens (archaeofauna)", segment: "anchor" },
    { year:  -6000, value: 4.0, approximate: true, source: "mid-Holocene middens / bone assemblages", segment: "anchor" },
    { year:  -3000, value: 3.9, approximate: true, source: "late Holocene coastal sites", segment: "anchor" },
    { year:   -500, value: 3.8, approximate: true, source: "late pre-industrial archaeological sites", segment: "anchor" },
    { year:   1500, value: 3.7, approximate: true, source: "early historical records", segment: "anchor" },
    { year:   1800, value: 3.6, approximate: true, source: "HMAP / whaling & fishery logs", segment: "anchor" },
    { year:   1900, value: 3.5, approximate: true, source: "industrial fisheries expansion", segment: "anchor" },
    { year:   1950, value: 3.4, approximate: true, source: "modern catch statistics (Pauly/Sea Around Us)", segment: "anchor" },
    { year:   2000, value: 3.3, approximate: true, source: "global catch syntheses (Sea Around Us / Pauly)", segment: "anchor" },
    { year:   2010, value: 3.3, approximate: true, source: "global aggregate plateau (offshore expansion)", segment: "anchor" },
    { year:   2020, value: 3.3, approximate: true, source: "global aggregate plateau (Sea Around Us, approx.)", segment: "anchor" }
  ],
  windows: [
    { from: -12000, to:  -4000, key: "middens",   en: "Shell middens / archaeofauna",              ru: "Раковинные кучи / археофауна" },
    { from:  -4000, to:   1500, key: "latePre",   en: "Late pre-industrial coastal sites",         ru: "Поздние доиндустриальные стоянки" },
    { from:   1500, to:   1880, key: "historical",en: "Historical logs & archives (HMAP/AOWV)",    ru: "Исторические журналы и архивы (HMAP/AOWV)" },
    { from:   1880, to:   9999, key: "modern",    en: "Industrial / modern fisheries statistics",  ru: "Промысловая / современная статистика" }
  ]
};
