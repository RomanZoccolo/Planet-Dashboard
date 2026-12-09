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

  // Biology section (cards-only experiment): living world beyond ecology/economy.
  const biologyDefinitions = [
    { key: "coralBleaching", hasChart: false },
    { key: "extinctSpecies", hasChart: false },
    { key: "extinctionRate", hasChart: true },
    { key: "megafaunaAbundance", hasChart: true },
    { key: "wildMammalBiomass", hasChart: true },
    { key: "marineFoodWeb", hasChart: true },
    { key: "livingLongLived", hasChart: false }
  ];

  // Pollution / contamination: long-run geochemical and emission markers.
  const pollutionDefinitions = [
    { key: "nutrientRunoff", hasChart: true },
    { key: "riverSedimentErosion", hasChart: true },
    { key: "estuaryMetalPollution", hasChart: true },
    { key: "persistentPollutants", hasChart: true },
    { key: "leadPollution", hasChart: true },
    { key: "blackCarbon", hasChart: true },
    { key: "so2Emissions", hasChart: true },
    { key: "mercuryPollution", hasChart: true },
    { key: "microplasticRemoteSites", hasChart: false },
    { key: "microplasticPollution", hasChart: true },
    { key: "radiationContamination", hasChart: true }
  ];

  const sets = {
    ecology: ecologyDefinitions,
    economy: economyDefinitions,
    biology: biologyDefinitions,
    pollution: pollutionDefinitions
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
    if (card.key === "coralBleaching") {
      return '<article class="card card-coral-bleaching" data-card="coralBleaching">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="land-body">' +
            '<div class="land-reading"><div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div><p class="land-label">' + t("coralBleaching.label") + '</p></div>' +
            '<div class="land-share" role="img" aria-label="' + t("coralBleaching.aria") + '">' +
              '<div class="land-strip coral-strip"><i class="coral-stressed" data-coral-segment="stressed"></i><i class="coral-stable" data-coral-segment="stable"></i></div>' +
              '<div class="land-legend"><span><i class="coral-stressed-key"></i>' + t("coralBleaching.stressed") + '</span><span><i class="coral-stable-key"></i>' + t("coralBleaching.stable") + '</span></div>' +
            '</div>' +
          '</div><p class="card-meta" data-meta></p>' +
        '</div>' + info + '</article>';
    }
    if (card.key === "extinctSpecies") {
      const groups = ["all","molluscs","birds","plants","fishes","mammals","insects","amphibians","reptiles","others"];
      const rows = groups.map(function (g) {
        return '<div class="extinct-row" data-extinct-row="' + g + '"><span class="extinct-name">' + t("extinctSpecies.group." + g) + '</span><span class="extinct-num" data-extinct-value="' + g + '">—</span></div>';
      }).join("");
      return '<article class="card card-extinct-species" data-card="extinctSpecies">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div>' +
          '<p class="card-meta" data-meta></p>' +
          '<div class="extinct-list" role="list" aria-label="' + t("extinctSpecies.aria") + '">' + rows + '</div>' +
        '</div>' + info + '</article>';
    }
    if (card.key === "microplasticRemoteSites") {
      const sites = ["arcticAntarctic","deepSea","remoteIslands","mountainAir","remoteCaves","highMountain"];
      const rows = sites.map(function (s) {
        const full = t("microplasticRemoteSites.site." + s);
        const m = full.match(/^(.*?)(\s*\(.*\))$/);
        const nameHtml = m ? m[1] + '<span class="site-detail">' + m[2] + '</span>' : full;
        return '<div class="extinct-row" data-mp-site-row="' + s + '"><span class="extinct-name">' + nameHtml + '</span><span class="extinct-num" data-mp-site-value="' + s + '">—</span></div>';
      }).join("");
      return '<article class="card card-extinct-species card-microplastic-sites" data-card="microplasticRemoteSites">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div>' +
          '<p class="card-meta" data-meta></p>' +
          '<div class="extinct-list" role="list" aria-label="' + t("microplasticRemoteSites.aria") + '">' + rows + '</div>' +
        '</div>' + info + '</article>';
    }
    if (card.key === "livingLongLived") {
      const D = (window.LIVING_LONG_LIVED_DATA && window.LIVING_LONG_LIVED_DATA.organisms) || [];
      const rows = D.map(function (o) {
        return '<div class="longlived-row" data-longlived-row="' + o.key + '">' +
          '<span class="longlived-avatar" data-longlived-avatar="' + o.key + '"><img data-longlived-img="' + o.key + '" alt="" loading="lazy" hidden></span>' +
          '<div class="longlived-body">' +
            '<div class="longlived-head"><span class="longlived-name" data-longlived-name="' + o.key + '"></span><span class="longlived-age" data-longlived-age="' + o.key + '">—</span></div>' +
            '<div class="longlived-sub" data-longlived-sub="' + o.key + '"></div>' +
            '<div class="longlived-track" aria-hidden="true"><i class="longlived-span" data-longlived-span="' + o.key + '"></i><i class="longlived-fill" data-longlived-fill="' + o.key + '"></i></div>' +
          '</div>' +
        '</div>';
      }).join("");
      return '<article class="card card-longlived" data-card="livingLongLived">' + header +
        '<div class="card-main" data-card-main>' +
          '<div class="card-reading"><span class="card-value" data-value></span><b class="card-badge" data-badge hidden></b></div>' +
          '<p class="card-meta" data-meta></p>' +
          '<div class="longlived-list" role="list" aria-label="' + t("livingLongLived.aria") + '">' + rows + '</div>' +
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
      if (legend) {
        const legendKey = legend.getAttribute("data-chart-legend");
        legend.setAttribute("aria-label", t(legendKey === "energyBySource" ? "energy.legend.aria" : legendKey + ".legend.aria"));
      }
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
      if (key === "coralBleaching") {
        const label = card.querySelector(".land-label");
        const share = card.querySelector(".land-share");
        const legends = card.querySelectorAll(".land-legend span");
        if (label) label.textContent = t("coralBleaching.label");
        if (share) share.setAttribute("aria-label", t("coralBleaching.aria"));
        if (legends[0] && legends[0].lastChild) legends[0].lastChild.textContent = t("coralBleaching.stressed");
        if (legends[1] && legends[1].lastChild) legends[1].lastChild.textContent = t("coralBleaching.stable");
      }
      if (key === "extinctSpecies") {
        const list = card.querySelector(".extinct-list");
        if (list) list.setAttribute("aria-label", t("extinctSpecies.aria"));
        card.querySelectorAll("[data-extinct-row]").forEach(function (row) {
          const g = row.getAttribute("data-extinct-row");
          const name = row.querySelector(".extinct-name");
          if (name) name.textContent = t("extinctSpecies.group." + g);
        });
      }
      if (key === "microplasticRemoteSites") {
        const list = card.querySelector(".extinct-list");
        if (list) list.setAttribute("aria-label", t("microplasticRemoteSites.aria"));
        card.querySelectorAll("[data-mp-site-row]").forEach(function (row) {
          const s = row.getAttribute("data-mp-site-row");
          const name = row.querySelector(".extinct-name");
          if (name) {
            const full = t("microplasticRemoteSites.site." + s);
            const m = full.match(/^(.*?)(\s*\(.*\))$/);
            name.innerHTML = m ? m[1] + '<span class="site-detail">' + m[2] + '</span>' : full;
          }
        });
      }
      if (key === "livingLongLived") {
        const list = card.querySelector(".longlived-list");
        if (list) list.setAttribute("aria-label", t("livingLongLived.aria"));
        const D = (window.LIVING_LONG_LIVED_DATA && window.LIVING_LONG_LIVED_DATA.organisms) || [];
        const ru = (window.PlanetMini && window.PlanetMini.i18n && window.PlanetMini.i18n.getLang() === "ru");
        D.forEach(function (o) {
          const name = card.querySelector('[data-longlived-name="' + o.key + '"]');
          const sub = card.querySelector('[data-longlived-sub="' + o.key + '"]');
          if (name) name.textContent = ru ? (o.nameRu || o.name) : o.name;
          if (sub) sub.textContent = (ru ? (o.typeRu || o.type) : o.type) + " · " + (ru ? (o.locationRu || o.location) : o.location);
        });
        applyLongLivedImages(card);
      }
    });
  }

  // ---- long-lived avatar images (user-uploaded, persisted in localStorage) ----
  const IMG_KEY = "planet-cards-longlived-images";
  function getLongLivedImages() { try { return JSON.parse(localStorage.getItem(IMG_KEY) || "{}"); } catch (_) { return {}; } }
  function setLongLivedImage(key, url) {
    const m = getLongLivedImages();
    if (url) m[key] = url; else delete m[key];
    try { localStorage.setItem(IMG_KEY, JSON.stringify(m)); } catch (_) {}
  }
  function defaultLongLivedImage(key) {
    const D = (window.LIVING_LONG_LIVED_DATA && window.LIVING_LONG_LIVED_DATA.organisms) || [];
    const o = D.find(function (x) { return x.key === key; });
    return (o && o.image) || "";
  }
  function applyLongLivedImages(root) {
    const m = getLongLivedImages();
    (root || document).querySelectorAll("[data-longlived-img]").forEach(function (img) {
      const k = img.getAttribute("data-longlived-img");
      const src = m[k] || defaultLongLivedImage(k);
      if (src) { img.src = src; img.hidden = false; if (img.parentElement) img.parentElement.classList.add("has-img"); }
      else { img.removeAttribute("src"); img.hidden = true; if (img.parentElement) img.parentElement.classList.remove("has-img"); }

      // Attach hover handlers once for avatar scaling + dimming siblings.
      if (img.dataset.hoverBound === "1") return;
      img.dataset.hoverBound = "1";
      const avatar = img.closest(".longlived-avatar");
      const row = img.closest(".longlived-row");
      const list = img.closest(".longlived-list");
      if (!avatar || !row || !list) return;
      avatar.addEventListener("pointerenter", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        list.classList.add("has-avatar-hover");
        list.querySelectorAll(".longlived-row.is-avatar-hover").forEach(function (n) { n.classList.remove("is-avatar-hover"); });
        row.classList.add("is-avatar-hover");
      });
      avatar.addEventListener("pointerleave", function (e) {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        const to = e.relatedTarget;
        const toAvatar = to && to.closest ? to.closest(".longlived-avatar") : null;
        if (toAvatar && list.contains(toAvatar)) return;
        row.classList.remove("is-avatar-hover");
        if (!list.querySelector(".longlived-row.is-avatar-hover")) list.classList.remove("has-avatar-hover");
      });
    });
  }

  // ---- civilization place images (user-uploaded, persisted in localStorage) ----
  const CIV_IMG_KEY = "planet-cards-civilization-images";
  function getCivilizationImages() { try { return JSON.parse(localStorage.getItem(CIV_IMG_KEY) || "{}"); } catch (_) { return {}; } }
  function setCivilizationImage(key, url) {
    const m = getCivilizationImages();
    if (url) m[key] = url; else delete m[key];
    try { localStorage.setItem(CIV_IMG_KEY, JSON.stringify(m)); } catch (_) {}
  }
  function defaultCivilizationImage(key) {
    const D = Array.isArray(window.CIVILIZATION_PLACES_DATA) ? window.CIVILIZATION_PLACES_DATA
      : (Array.isArray(window.HISTORY_FRAGMENTS_DATA) ? window.HISTORY_FRAGMENTS_DATA : []);
    const o = D.find(function (x) { return x.key === key; });
    return (o && o.image) || "";
  }

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.longLivedImages = { get: getLongLivedImages, set: setLongLivedImage, apply: applyLongLivedImages };
  window.PlanetMini.civilizationImages = { get: getCivilizationImages, set: setCivilizationImage, getDefault: defaultCivilizationImage };

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.cardContent = {
    definitions,
    sets,
    defaultSet,
    mount(root, setKey) {
      const list = sets[setKey] || sets[defaultSet];
      root.innerHTML = list.map(cardMarkup).join("");
      updateLang(root);
      applyLongLivedImages(root);
    },
    updateLang
  };
})();
