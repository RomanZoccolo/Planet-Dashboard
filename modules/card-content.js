(function () {
  "use strict";

  const ecologyDefinitions = [
    { key: "population", hasChart: true },
    { key: "land", hasChart: false },
    { key: "forestCover", hasChart: true },
    { key: "co2", hasChart: true },
    { key: "methane", hasChart: true },
    { key: "n2o", hasChart: true },
    { key: "climate", hasChart: true },
    { key: "biosphere", hasChart: true },
    { key: "oceanPh", hasChart: true },
    { key: "iceArea", hasChart: true },
    { key: "seaLevel", hasChart: true },
    { key: "nightSky", hasChart: false }
  ];

  const economyDefinitions = [
    { key: "energyBySource", hasChart: true, chartType: "stacked", set: "economy" }
  ];

  const sets = {
    ecology: ecologyDefinitions,
    economy: economyDefinitions
  };

  // Backwards-compatible alias for the original (default) card set.
  const definitions = ecologyDefinitions;
  const defaultSet = "ecology";

  function t(k, fb) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : (fb || k); }

  function cardMarkup(card) {
    const title = t("card." + card.key + ".title");
    const code = t("card." + card.key + ".code");
    const header = '<header class="card-header"><div class="card-head-main"><p class="card-code">' + code + '</p><h2 class="card-title">' + title + '</h2></div><button class="info-btn" type="button" aria-label="' + t("card.info") + title + '" aria-pressed="false" data-info-btn>i</button></header>';
    const info = '<div class="card-info" data-info hidden><p class="card-info-title">' + t("card.infoTitle") + '</p><div class="card-info-body" data-info-body></div></div>';
    if (card.key === "energyBySource") {
      return '<article class="card card-energy" data-card="energyBySource">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div>' +
          '<p class="card-meta" data-meta></p>' +
          '<div class="card-chart card-chart-stack" data-card-chart="energyBySource" aria-hidden="true"></div>' +
          '<ul class="stack-legend" data-chart-legend="energyBySource" aria-label="' + t("energy.legend.aria") + '"></ul>' +
        '</div>' + info + '</article>';
    }
    if (card.key === "land") {
      return '<article class="card card-land" data-card="land">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="land-body">' +
            '<div class="land-reading"><div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div><p class="land-label">' + t("land.label") + '</p></div>' +
            '<div class="land-share" role="img" aria-label="' + t("land.aria") + '">' +
              '<div class="land-strip"><i class="built" data-land-segment="built"></i><i class="agri" data-land-segment="agri"></i><i class="rest" data-land-segment="rest"></i></div>' +
              '<div class="land-legend"><span><i class="built-key"></i>' + t("land.built") + '</span><span><i></i>' + t("land.agri") + '</span><span><i class="rest-key"></i>' + t("land.rest") + '</span></div>' +
            '</div>' +
          '</div><p class="card-meta" data-meta></p>' +
        '</div>' + info + '</article>';
    }
    if (card.key === "nightSky") {
      return '<article class="card card-night-sky" data-card="nightSky">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="land-body">' +
            '<div class="land-reading"><div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div><p class="land-label">' + t("nightSky.label") + '</p></div>' +
            '<div class="land-share" role="img" aria-label="' + t("nightSky.aria") + '">' +
              '<div class="land-strip night-sky-strip"><div class="night-sky-gradient" data-night-sky-gradient></div></div>' +
              '<div class="land-legend"><span><i class="night-sky-polluted-key"></i>' + t("nightSky.polluted") + '</span><span><i class="night-sky-dark-key"></i>' + t("nightSky.dark") + '</span></div>' +
            '</div>' +
          '</div><p class="card-meta" data-meta></p>' +
        '</div>' + info + '</article>';
    }
    return '<article class="card" data-card="' + card.key + '">' + header +
      '<div class="card-main" data-card-main>' +
        '<div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div>' +
        '<p class="card-meta" data-meta></p>' +
        '<div class="card-chart" data-card-chart="' + card.key + '" aria-hidden="true"></div>' +
      '</div>' + info + '</article>';
  }

  function updateLang(root) {
    root.querySelectorAll("[data-card]").forEach(card => {
      const key = card.dataset.card;
      const code = card.querySelector(".card-code");
      const title = card.querySelector(".card-title");
      const btn = card.querySelector("[data-info-btn]");
      const infoTitle = card.querySelector(".card-info-title");
      if (code) code.textContent = t("card." + key + ".code");
      if (title) title.textContent = t("card." + key + ".title");
      if (btn) btn.setAttribute("aria-label", t("card.info") + t("card." + key + ".title"));
      if (infoTitle) infoTitle.textContent = t("card.infoTitle");
      const legend = card.querySelector("[data-chart-legend]");
      if (legend) legend.setAttribute("aria-label", t("energy.legend.aria"));
      if (key === "land") {
        const label = card.querySelector(".land-label");
        const share = card.querySelector(".land-share");
        const legends = card.querySelectorAll(".land-legend span");
        if (label) label.textContent = t("land.label");
        if (share) share.setAttribute("aria-label", t("land.aria"));
        if (legends[0]) legends[0].lastChild.textContent = t("land.built");
        if (legends[1]) legends[1].lastChild.textContent = t("land.agri");
        if (legends[2]) legends[2].lastChild.textContent = t("land.rest");
      }
      if (key === "nightSky") {
        const label = card.querySelector(".land-label");
        const share = card.querySelector(".land-share");
        const legends = card.querySelectorAll(".land-legend span");
        if (label) label.textContent = t("nightSky.label");
        if (share) share.setAttribute("aria-label", t("nightSky.aria"));
        if (legends[0]) legends[0].lastChild.textContent = t("nightSky.polluted");
        if (legends[1]) legends[1].lastChild.textContent = t("nightSky.dark");
      }
    });
  }

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.cardContent = {
    definitions,
    sets,
    defaultSet,
    mount(root, setKey) {
      const list = sets[setKey] || sets[defaultSet];
      root.innerHTML = list.map(cardMarkup).join("");
    },
    updateLang
  };
})();
