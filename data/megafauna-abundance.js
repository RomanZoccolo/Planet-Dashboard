// Megafauna abundance (number of individuals) — extant + extinct terrestrial megafauna.
// Source: Bergman et al. (2023), "Worldwide Late Pleistocene and Early Holocene population declines
// in extant megafauna are associated with Homo sapiens expansion rather than climate change",
// Nature Communications 14, 7679. https://doi.org/10.1038/s41467-023-43426-5
//
// Important caveats (from the paper/user note):
// - "1.1 billion" is a reconstructed baseline for 100,000–742,000 years ago, NOT 12,000 years ago.
// - Modern value is ~80 million individuals (current period estimate in the paper).
// - The paper reports a 92–95% decline in total megafauna abundance/biomass/energy turnover
//   over the past 50,000 years; intermediate points below are approximate reconstruction anchors.
// - Values are in millions of individuals.
window.MEGAFAUNA_ABUNDANCE_DATA = {
  unit: "M individuals",
  unitRu: "млн особей",
  source: "Bergman et al. 2023, Nature Communications",
  series: [
    { year: -100000, value: 1100, approximate: true, source: "Bergman 2023 baseline (100–742 kya)" },
    { year: -50000, value: 1050, approximate: true, source: "Bergman 2023 (pre-50k decline)" },
    { year: -10000, value: 220, approximate: true, source: "Approx. reconstruction" },
    { year: 0, value: 120, approximate: true, source: "Approx. reconstruction" },
    { year: 1900, value: 90, approximate: true, source: "Approx. reconstruction" },
    { year: 2023, value: 80, approximate: true, source: "Bergman 2023 (current estimate)" }
  ]
};
