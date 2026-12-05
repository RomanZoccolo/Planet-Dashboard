// Coral bleaching / bleaching-level heat stress on global reefs.
// Metric: share of global coral reef area exposed to bleaching-level heat stress
// (NOAA Coral Reef Watch Bleaching Alert Level 1+, DHW >= 4) during major global events.
// This is heat-stress exposure (conditions promoting bleaching), not a direct count of
// every coral polyp that lost color. Event-cumulative shares reported/compiled by NOAA.
// 1st global event: 1998 (~21% of reefs experienced bleaching-level heat stress; widely reported).
// 2nd global event: 2010 (confirmed by NOAA; cumulative % omitted here to avoid uncertain value).
// 3rd event: 2014-2017, 68.2% of global reef area exposed (NOAA CRW).
// 4th event: 2023-2025, ~84.4% of global reef area exposed as of 2025-09-30 (NOAA CRW).
window.CORAL_BLEACHING_DATA = {
  dataset: "NOAA Coral Reef Watch global coral bleaching events",
  unit: "percent of global reef area exposed to bleaching-level heat stress",
  note: "Event-cumulative reef area exposed to bleaching-level heat stress (Alert Level 1+, DHW>=4). Not a direct measure of individual coral color loss.",
  series: [
    { year: 1985, stressed: 0, approximate: true, source: "NOAA CRW satellite era baseline" },
    { year: 1998, stressed: 21, approximate: true, source: "1st global bleaching event" },
    { year: 2017, stressed: 68.2, approximate: false, source: "NOAA CRW · 3rd global event (2014–2017)" },
    { year: 2025, stressed: 84.4, approximate: false, source: "NOAA CRW · 4th global event (2023–2025)" }
  ]
};
