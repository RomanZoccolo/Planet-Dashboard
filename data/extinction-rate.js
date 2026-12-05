// Extinction rate (E/MSY = extinctions per million species-years).
// Sources / context:
// - Background rate from fossil record: commonly ~0.1–1 E/MSY; some syntheses use ~1 E/MSY
//   (Pimm et al. 2014; Ceballos et al. 2015; De Vos et al. 2015). Range is uncertain.
// - IPBES Global Assessment (2019): current extinction rate is at least tens to hundreds of
//   times higher than the average over the last 10 million years; ~1 million species threatened.
// - Ceballos et al. (2015), Science Advances: modern vertebrate extinction rates far exceed
//   background 2 E/MSY; highly conservative recent-century rates are much higher.
// - Important: E/MSY cannot be reliably converted to "species per day" - total species count
//   is unknown, many groups poorly described, and extinctions are often detected with delay.
//
// Values below are APPROXIMATE/ILLUSTRATIVE anchors for visualization, not precise measurements.
// The chart shows order-of-magnitude change, not exact global rates for all taxa.
window.EXTINCTION_RATE_DATA = {
  unit: "E/MSY",
  background: { low: 0.1, high: 2, central: 1, label: "Background (fossil record)" },
  series: [
    { year: -10000, value: 1, approximate: true, source: "Background estimate" },
    { year: -5000, value: 1, approximate: true, source: "Background estimate" },
    { year: 0, value: 1.2, approximate: true, source: "Background estimate (approx.)" },
    { year: 1500, value: 2, approximate: true, source: "Early modern estimate (approx.)" },
    { year: 1700, value: 5, approximate: true, source: "Approx. estimate" },
    { year: 1850, value: 10, approximate: true, source: "Approx. estimate" },
    { year: 1900, value: 50, approximate: true, source: "Approx. estimate (vertebrates/groups vary)" },
    { year: 1950, value: 100, approximate: true, source: "Approx. estimate (IPBES/Ceballos context)" },
    { year: 2000, value: 100, approximate: true, source: "Approx. estimate (tens–hundreds× background)" },
    { year: 2025, value: 100, approximate: true, source: "Approx. estimate (tens–hundreds× background)" }
  ]
};
