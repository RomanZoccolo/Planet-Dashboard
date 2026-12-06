(function () {
  "use strict";

  // Pollution / contamination indicators (long-run, approximate).
  // Values are representative anchors for visualization (prototype), not a substitute
  // for the full resolution datasets cited in sources.

  // Lead (Pb) in central Greenland ice, pg/g (picograms per gram).
  // Anchors reflect: natural Holocene background, Greek/Roman silver-smelting peak,
  // medieval/early modern mining, industrial revolution, leaded-gasoline peak, and
  // decline after phase-out. Source: McConnell et al., PNAS 2018 (Greenland ice-core
  // lead pollution record) / NOAA NCEI paleoclimatology ice-core geochemistry.
  const leadIcePgG = [
    { year: -10000, value: 0.5,  approximate: true, source: "McConnell 2018" },
    { year:  -5000, value: 0.6,  approximate: true, source: "McConnell 2018" },
    { year:  -2000, value: 0.8,  approximate: true, source: "McConnell 2018" },
    { year:  -1000, value: 1.0,  approximate: true, source: "McConnell 2018" },
    { year:   -500, value: 1.5,  approximate: true, source: "McConnell 2018" },
    { year:   -200, value: 2.2,  approximate: true, source: "McConnell 2018" },
    { year:    -50, value: 3.0,  approximate: true, source: "McConnell 2018" }, // Roman peak
    { year:    200, value: 1.2,  approximate: true, source: "McConnell 2018" },
    { year:    500, value: 1.0,  approximate: true, source: "McConnell 2018" },
    { year:    800, value: 1.3,  approximate: true, source: "McConnell 2018" },
    { year:   1200, value: 2.6,  approximate: true, source: "McConnell 2018" }, // medieval peak
    { year:   1400, value: 1.0,  approximate: true, source: "McConnell 2018" }, // plague/decline
    { year:   1650, value: 1.6,  approximate: true, source: "McConnell 2018" },
    { year:   1750, value: 2.5,  approximate: true, source: "McConnell 2018" },
    { year:   1850, value: 10,   approximate: true, source: "McConnell 2018" },
    { year:   1900, value: 50,   approximate: true, source: "McConnell 2018" },
    { year:   1940, value: 80,   approximate: true, source: "McConnell 2018" },
    { year:   1970, value: 150,  approximate: true, source: "McConnell 2018" }, // leaded gasoline peak
    { year:   1990, value: 25,   approximate: true, source: "McConnell 2018" },
    { year:   2010, value: 5,    approximate: true, source: "McConnell 2018" }
  ];

  // Refractory black carbon (rBC) in Arctic/Greenland ice, ng/g (representative).
  // Shows biomass-burning background through Holocene and industrial-soot rise/decline.
  // Source: McConnell et al., Science 2007; McConnell & Edwards 2008; NOAA NCEI ice cores.
  const blackCarbonIceNgG = [
    { year: -10000, value: 1.0, approximate: true, source: "McConnell 2007" },
    { year:  -5000, value: 1.2, approximate: true, source: "McConnell 2007" },
    { year:  -1000, value: 1.5, approximate: true, source: "McConnell 2007" },
    { year:      0, value: 2.0, approximate: true, source: "McConnell 2007" },
    { year:   1000, value: 2.2, approximate: true, source: "McConnell 2007" },
    { year:   1300, value: 3.0, approximate: true, source: "McConnell 2007" },
    { year:   1750, value: 3.5, approximate: true, source: "McConnell 2007" },
    { year:   1850, value: 5.0, approximate: true, source: "McConnell 2007" },
    { year:   1900, value: 10.0, approximate: true, source: "McConnell 2007" }, // industrial peak
    { year:   1950, value: 8.0, approximate: true, source: "McConnell 2007" },
    { year:   2000, value: 2.5, approximate: true, source: "McConnell 2007" },
    { year:   2020, value: 2.0, approximate: true, source: "McConnell 2007" }
  ];

  // Global anthropogenic SO2 emissions, Mt SO2 per year.
  // Shows coal/oil-driven rise and later decline from air-pollution controls.
  // 1750+ anchors: Community Emissions Data System (CEDS) / Smith et al.; Our World in Data.
  // Pre-1750 anchors: rough preindustrial estimates (no global emissions inventory exists;
  // small but non-zero emissions from metal smelting/early coal use; order-of-magnitude only).
  const so2EmissionsMt = [
    { year: -10000, value: 0,   approximate: true, source: "preindustrial estimate" },
    { year:      0, value: 0.1, approximate: true, source: "preindustrial estimate" },
    { year:   1000, value: 0.2, approximate: true, source: "preindustrial estimate" },
    { year:   1500, value: 0.3, approximate: true, source: "preindustrial estimate" },
    { year:   1700, value: 0.6, approximate: true, source: "preindustrial estimate" },
    { year: 1750, value: 1,   approximate: false, source: "CEDS" },
    { year: 1800, value: 2,   approximate: false, source: "CEDS" },
    { year: 1850, value: 5,   approximate: false, source: "CEDS" },
    { year: 1900, value: 30,  approximate: false, source: "CEDS" },
    { year: 1920, value: 45,  approximate: false, source: "CEDS" },
    { year: 1940, value: 60,  approximate: false, source: "CEDS" },
    { year: 1950, value: 70,  approximate: false, source: "CEDS" },
    { year: 1960, value: 95,  approximate: false, source: "CEDS" },
    { year: 1970, value: 120, approximate: false, source: "CEDS" },
    { year: 1980, value: 130, approximate: false, source: "CEDS" }, // peak era
    { year: 1990, value: 120, approximate: false, source: "CEDS" },
    { year: 2000, value: 110, approximate: false, source: "CEDS" },
    { year: 2010, value: 100, approximate: false, source: "CEDS" },
    { year: 2020, value: 75,  approximate: false, source: "CEDS" }
  ];

  // Global mercury (Hg) atmospheric/depositional enrichment relative to preindustrial baseline (=1).
  // Captures natural background, early mining/amalgamation, and modern coal/industry peak.
  // Source: UNEP Global Mercury Assessment; AMAP; Streets et al. 2011/2019 (Hg emissions).
  const mercuryEnrichment = [
    { year: -10000, value: 1.0, approximate: true, source: "UNEP/AMAP" },
    { year:  -2000, value: 1.1, approximate: true, source: "UNEP/AMAP" },
    { year:      0, value: 1.3, approximate: true, source: "UNEP/AMAP" }, // early mining
    { year:   1500, value: 1.8, approximate: true, source: "UNEP/AMAP" }, // silver amalgamation era
    { year:   1800, value: 2.2, approximate: true, source: "UNEP/AMAP" },
    { year:   1850, value: 2.8, approximate: true, source: "UNEP/AMAP" },
    { year:   1900, value: 3.5, approximate: true, source: "UNEP/AMAP" },
    { year:   1950, value: 4.5, approximate: true, source: "UNEP/AMAP" },
    { year:   1970, value: 5.0, approximate: true, source: "UNEP/AMAP" },
    { year:   2000, value: 4.6, approximate: true, source: "UNEP/AMAP" },
    { year:   2020, value: 4.2, approximate: true, source: "UNEP/AMAP" }
  ];

  // Microplastics in dated sediment/snow archives, representative particles per kg (dry sediment).
  // On a 12k-year scale this is a stratigraphic threshold: near-zero background through
  // most of the Holocene and rapid growth since the mid-20th century (mass plastics era).
  // Values are schematic anchors (order-of-magnitude), not a single global measured series.
  // Sources: sediment-core microplastic records (e.g. PANGAEA / published cores) identified
  // by µFTIR / Raman spectroscopy; reviews of dated marine, estuarine and lake cores.
  const microplasticSediment = [
    { year: -10000, value: 0,     approximate: true, source: "sediment cores" },
    { year:  -5000, value: 0,     approximate: true, source: "sediment cores" },
    { year:      0, value: 0,     approximate: true, source: "sediment cores" },
    { year:   1900, value: 0,     approximate: true, source: "sediment cores" },
    { year:   1945, value: 2,     approximate: true, source: "sediment cores" },
    { year:   1955, value: 20,    approximate: true, source: "sediment cores" },
    { year:   1970, value: 200,   approximate: true, source: "sediment cores" },
    { year:   1985, value: 1000,  approximate: true, source: "sediment cores" },
    { year:   2000, value: 5000,  approximate: true, source: "sediment cores" },
    { year:   2010, value: 12000, approximate: true, source: "sediment cores" },
    { year:   2020, value: 25000, approximate: true, source: "sediment cores" },
    { year:   2025, value: 32000, approximate: true, source: "sediment cores" }
  ];

  // Cumulative anthropogenic radioactive contamination proxy: atmospheric nuclear test yield (Mt).
  // "How much total was done" on a global scale is dominated by atmospheric weapons tests;
  // accidents (Chernobyl, Fukushima) and routine discharges add important but not globally
  // homogeneous totals (DIRATA for NPP discharges; UNSCEAR for accidents/fallout).
  // Values are cumulative atmospheric test yield (megatons TNT equivalent), approximate anchors.
  // Source: UNSCEAR reports on atmospheric nuclear testing (total atmospheric yield ~440 Mt).
  const radiationCumulativeMt = [
    { year: -10000, value: 0,   approximate: false, source: "UNSCEAR" },
    { year:  -1000, value: 0,   approximate: false, source: "UNSCEAR" },
    { year:   1900, value: 0,   approximate: false, source: "UNSCEAR" },
    { year:   1945, value: 0.1, approximate: false, source: "UNSCEAR" },
    { year:   1951, value: 1,   approximate: false, source: "UNSCEAR" },
    { year:   1954, value: 40,  approximate: false, source: "UNSCEAR" },
    { year:   1958, value: 140, approximate: false, source: "UNSCEAR" },
    { year:   1962, value: 420, approximate: false, source: "UNSCEAR" },
    { year:   1965, value: 430, approximate: false, source: "UNSCEAR" },
    { year:   1970, value: 435, approximate: false, source: "UNSCEAR" },
    { year:   1980, value: 440, approximate: false, source: "UNSCEAR" },
    { year:   2000, value: 440, approximate: false, source: "UNSCEAR" },
    { year:   2026, value: 440, approximate: false, source: "UNSCEAR" }
  ];

  // Microplastics found in remote locations (snapshot / reported measurements).
  // Values are representative reported concentrations (units differ by medium).
  const microplasticRemoteSites = {
    sites: [
      { key: "arcticAntarctic", year: 2025, sort: 1,
        value: 3000, unitRu: "частиц/л (снег)", unitEn: "particles/L (snow)",
        valueLabelRu: "до ~3 000", valueLabelEn: "up to ~3,000",
        source: "PANGAEA / BAS NORA / µFTIR studies", approximate: true },
      { key: "deepSea", year: 2020, sort: 2,
        value: 2200, unitRu: "частиц/кг (осадок)", unitEn: "particles/kg (sediment)",
        valueLabelRu: "сотни–тысячи", valueLabelEn: "hundreds–thousands",
        source: "hadal trench sediment studies", approximate: true },
      { key: "remoteIslands", year: 2017, sort: 3,
        value: 671, unitRu: "частиц/м² (пляж)", unitEn: "items/m² (beach)",
        valueLabelRu: "сотни", valueLabelEn: "hundreds",
        source: "Henderson Island / remote islands", approximate: true },
      { key: "mountainAir", year: 2019, sort: 4,
        value: 365, unitRu: "частиц/м²/сут (выпадение)", unitEn: "particles/m²/day (deposition)",
        valueLabelRu: "~365/день", valueLabelEn: "~365/day",
        source: "Allen et al. 2019 (Pyrenees)", approximate: true },
      { key: "remoteCaves", year: 2024, sort: 5,
        value: 50, unitRu: "частиц/м²/сут (осаждение)", unitEn: "particles/m²/day (deposition)",
        valueLabelRu: "десятки", valueLabelEn: "tens",
        source: "cave/karst studies", approximate: true },
      { key: "highMountain", year: 2022, sort: 6,
        value: 30, unitRu: "частиц/л (снег)", unitEn: "particles/L (snow)",
        valueLabelRu: "десятки", valueLabelEn: "tens",
        source: "Everest/Tibet/Alps/Andes studies", approximate: true }
    ]
  };

  // --- Rivers & seas (new cards) ---

  // Anthropogenic reactive nitrogen (Nr) creation, Mt N per year.
  // Proxy for nutrient pressure / runoff to rivers and coastal waters (eutrophication, dead zones).
  // 12k-year view: near-zero anthropogenic Nr through most of Holocene, rise with agriculture,
  // explosive growth with Haber-Bosch fertilizer and fossil-fuel NOx in 20th century.
  // Sources: Galloway et al. 2004/2008 (Science) total anthropogenic Nr creation;
  // Smil 1999/2001; Fowler et al. 2013 (Phil. Trans. R. Soc. B); Our World in Data / FAOSTAT.
  // Pre-1850 values are schematic order-of-magnitude anchors (≈).
  const nutrientRunoffNrMt = [
    { year: -10000, value: 0,   approximate: true, source: "Galloway 2008" },
    { year:  -5000, value: 0.5, approximate: true, source: "Galloway 2008" },
    { year:  -2000, value: 3,   approximate: true, source: "Galloway 2008" },
    { year:      0, value: 5,   approximate: true, source: "Galloway 2008" },
    { year:   1000, value: 8,   approximate: true, source: "Galloway 2008" },
    { year:   1500, value: 10,  approximate: true, source: "Galloway 2008" },
    { year:   1800, value: 15,  approximate: true, source: "Galloway 2008" },
    { year:   1850, value: 20,  approximate: true, source: "Galloway 2008" },
    { year:   1900, value: 30,  approximate: false, source: "Galloway 2008" },
    { year:   1910, value: 35,  approximate: false, source: "Galloway 2008" },
    { year:   1930, value: 45,  approximate: false, source: "Galloway 2008" },
    { year:   1950, value: 55,  approximate: false, source: "Galloway 2008" },
    { year:   1960, value: 75,  approximate: false, source: "Galloway 2008" },
    { year:   1970, value: 105, approximate: false, source: "Galloway 2008" },
    { year:   1980, value: 135, approximate: false, source: "Galloway 2008" },
    { year:   1990, value: 150, approximate: false, source: "Galloway 2008" },
    { year:   2000, value: 165, approximate: false, source: "Galloway 2008" },
    { year:   2010, value: 190, approximate: false, source: "Galloway 2008" },
    { year:   2020, value: 210, approximate: false, source: "Galloway 2008" }
  ];

  // Lead (Pb) enrichment in river/estuarine/coastal sediments, relative to natural Holocene background (=1).
  // Representative composite index (not a single site). Captures river-borne metal pollution delivered
  // to estuaries and seas: natural background, Bronze/Iron Age and Roman mining peaks, medieval mining,
  // and the industrial/leaded-gasoline peak with partial decline after controls.
  // Sources: estuarine/coastal sediment trace-metal records (PANGAEA / NOAA NCEI);
  // Iberian estuaries (e.g. Rio Tinto/Guadalquivir) and European/Near Eastern fluvial archives;
  // Cooke & Bindler 2015 (heavy metals in lake sediments, Anthropocene context); regional syntheses.
  const estuaryMetalPbEnrichment = [
    { year: -10000, value: 1.0,  approximate: true, source: "sediment cores" },
    { year:  -5000, value: 1.0,  approximate: true, source: "sediment cores" },
    { year:  -3000, value: 1.4,  approximate: true, source: "sediment cores" },
    { year:  -1500, value: 1.8,  approximate: true, source: "sediment cores" },
    { year:   -500, value: 2.5,  approximate: true, source: "sediment cores" },
    { year:    -50, value: 4.0,  approximate: true, source: "sediment cores" }, // Roman-era peak in many estuaries
    { year:    200, value: 2.0,  approximate: true, source: "sediment cores" },
    { year:    500, value: 1.5,  approximate: true, source: "sediment cores" },
    { year:    800, value: 1.8,  approximate: true, source: "sediment cores" },
    { year:   1100, value: 2.5,  approximate: true, source: "sediment cores" },
    { year:   1400, value: 2.0,  approximate: true, source: "sediment cores" },
    { year:   1600, value: 3.0,  approximate: true, source: "sediment cores" },
    { year:   1750, value: 4.0,  approximate: true, source: "sediment cores" },
    { year:   1850, value: 8.0,  approximate: true, source: "sediment cores" },
    { year:   1900, value: 15.0, approximate: true, source: "sediment cores" },
    { year:   1950, value: 25.0, approximate: true, source: "sediment cores" },
    { year:   1970, value: 35.0, approximate: true, source: "sediment cores" }, // industrial/leaded-gasoline peak
    { year:   1990, value: 22.0, approximate: true, source: "sediment cores" },
    { year:   2010, value: 12.0, approximate: true, source: "sediment cores" },
    { year:   2020, value: 10.0, approximate: true, source: "sediment cores" }
  ];

  // Global human-accelerated soil erosion / sediment delivery to rivers (siltation pressure),
  // relative to natural Holocene baseline (=1). Representative index.
  // 12k-year view: near-natural baseline in early Holocene, gradual rise with deforestation and
  // ploughing from ~4-3 ka BP, strong acceleration with modern land use; eroded soil is carried by
  // rivers to floodplains, deltas and seas, causing siltation and transporting bound pollutants.
  // Sources: Jenny et al. 2019, PNAS ("Human and climate global-scale imprint on sediment transfer
  // during the Holocene"); Borrelli et al. 2017 (global soil erosion assessment); Syvitski et al.
  // 2005 Science (human impact on fluvial sediment flux). Schematic anchors (≈).
  const riverSedimentErosionIndex = [
    { year: -10000, value: 1.0,  approximate: true, source: "Jenny 2019" },
    { year:  -6000, value: 1.0,  approximate: true, source: "Jenny 2019" },
    { year:  -4000, value: 1.2,  approximate: true, source: "Jenny 2019" },
    { year:  -2000, value: 1.6,  approximate: true, source: "Jenny 2019" },
    { year:      0, value: 2.0,  approximate: true, source: "Jenny 2019" },
    { year:    500, value: 2.4,  approximate: true, source: "Jenny 2019" },
    { year:   1000, value: 2.8,  approximate: true, source: "Jenny 2019" },
    { year:   1500, value: 3.5,  approximate: true, source: "Jenny 2019" },
    { year:   1700, value: 4.5,  approximate: true, source: "Jenny 2019" },
    { year:   1850, value: 6.5,  approximate: true, source: "Jenny 2019" },
    { year:   1900, value: 9.0,  approximate: true, source: "Jenny 2019" },
    { year:   1950, value: 13.0, approximate: true, source: "Jenny 2019" },
    { year:   1980, value: 16.0, approximate: true, source: "Jenny 2019" },
    { year:   2000, value: 17.0, approximate: true, source: "Jenny 2019" },
    { year:   2015, value: 18.0, approximate: true, source: "Borrelli 2017" }
  ];

  // Persistent synthetic organochlorine pollutants (e.g. DDT, PCBs) in dated aquatic sediments,
  // representative concentration (ng/g dry sediment, composite index).
  // 12k-year view: zero natural background through the Holocene, first appearance mid-20th century,
  // peak around 1960s-1970s, then decline after bans/restrictions but persistent residues remain.
  // Newer PFAS compounds are noted in card text (different timing/chemistry).
  // Sources: dated lake/estuarine/marine sediment core records (PANGAEA / NOAA NCEI);
  // Breivik et al. 2002/2007 (global PCB production/use/emissions); UNEP Stockholm Convention context.
  // Values are schematic anchors (≈), not a single global measured series.
  const persistentPollutantsSedimentNgG = [
    { year: -10000, value: 0,   approximate: true, source: "sediment cores" },
    { year:  -1000, value: 0,   approximate: true, source: "sediment cores" },
    { year:      0, value: 0,   approximate: true, source: "sediment cores" },
    { year:   1900, value: 0,   approximate: true, source: "sediment cores" },
    { year:   1935, value: 1,   approximate: true, source: "sediment cores" },
    { year:   1945, value: 10,  approximate: true, source: "sediment cores" },
    { year:   1955, value: 50,  approximate: true, source: "sediment cores" },
    { year:   1965, value: 150, approximate: true, source: "sediment cores" },
    { year:   1975, value: 220, approximate: true, source: "sediment cores" }, // peak DDT/PCBs era
    { year:   1985, value: 140, approximate: true, source: "sediment cores" },
    { year:   1995, value: 80,  approximate: true, source: "sediment cores" },
    { year:   2005, value: 50,  approximate: true, source: "sediment cores" },
    { year:   2015, value: 35,  approximate: true, source: "sediment cores" },
    { year:   2025, value: 30,  approximate: true, source: "sediment cores" }
  ];

  window.POLLUTION_DATA = {
    leadIcePgG,
    blackCarbonIceNgG,
    so2EmissionsMt,
    mercuryEnrichment,
    microplasticSediment,
    radiationCumulativeMt,
    microplasticRemoteSites,
    nutrientRunoffNrMt,
    estuaryMetalPbEnrichment,
    riverSedimentErosionIndex,
    persistentPollutantsSedimentNgG
  };
})();
