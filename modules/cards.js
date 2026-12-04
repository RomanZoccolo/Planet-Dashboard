(function () {
  "use strict";

  const DATA = window.PLANET_DATA;
  const CHEMISTRY = window.EARTH_CHEMISTRY;
  const LAND = window.LAND_DATA.series;
  const LAND_AREA_HA = 13037000000;

  function t(k) { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.t(k) : k; }
  function lang() { var i18n = window.PlanetMini && window.PlanetMini.i18n; return i18n ? i18n.getLang() : "en"; }
  function nf(opts) { return new Intl.NumberFormat(lang() === "ru" ? "ru-RU" : "en-US", opts); }
  function num(v) { return nf({ maximumFractionDigits: 2 }).format(v); }
  function dec2(v) { return nf({ minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v); }

  function nearest(rows, year) {
    if (!rows || !rows.length) return null;
    let result = rows[0];
    for (const row of rows) { if (Math.abs(row.year - year) < Math.abs(result.year - year)) result = row; }
    return result;
  }
  function latestAtOrBefore(rows, year) {
    for (let i = rows.length - 1; i >= 0; i -= 1) { if (rows[i].year <= year) return rows[i]; }
    return null;
  }
  function observationYear(year) {
    const formatted = Math.abs(year).toLocaleString(lang() === "ru" ? "ru-RU" : "en-US");
    if (lang() === "ru") return year < 0 ? formatted + " до н. э." : formatted + " н. э.";
    return year < 0 ? formatted + " BCE" : String(year) + " CE";
  }
  function populationValue(value) {
    if (lang() === "ru") return value >= 1e9 ? dec2(value/1e9)+" млрд чел." : dec2(value/1e6)+" млн чел.";
    return value >= 1e9 ? dec2(value/1e9)+"B people" : dec2(value/1e6)+"M people";
  }
  function hectaresValue(value) {
    if (lang() === "ru") return dec2(value / 1e9) + " млрд га";
    return dec2(value / 1e9) + "B ha";
  }
  function readCard(root, key) { return root.querySelector('[data-card="' + key + '"]'); }
  function setReading(card, value, meta, badge) {
    if (!card) return;
    card.querySelector("[data-value]").textContent = value;
    card.querySelector("[data-meta]").textContent = meta;
    const badgeElement = card.querySelector("[data-badge]");
    if (badge) { badgeElement.textContent = badge; badgeElement.hidden = false; }
    else { badgeElement.hidden = true; }
  }

  function renderLand(card, year) {
    if (!card) return;
    const row = nearest(LAND, year);
    if (!row) return;
    const agriculture = row.cropland_ha + row.grazing_ha;
    const built = row.built_up_ha;
    const remaining = Math.max(0, LAND_AREA_HA - agriculture - built);
    const meta = lang() === "ru" ? observationYear(row.year) + " · пашня + выпас · HYDE 3.5" : observationYear(row.year) + " · cropland + grazing · HYDE 3.5";
    setReading(card, hectaresValue(agriculture), meta, "≈");
    const shares = { built: built / LAND_AREA_HA, agri: agriculture / LAND_AREA_HA, rest: remaining / LAND_AREA_HA };
    for (const [name, share] of Object.entries(shares)) card.querySelector('[data-land-segment="' + name + '"]').style.width = (share * 100) + "%";
    const builtPct = num(shares.built * 100), agriPct = num(shares.agri * 100), restPct = num(shares.rest * 100);
    const aria = lang() === "ru"
      ? "Площадь суши: застройка " + builtPct + " процентов, пашня и выпас " + agriPct + " процентов, остальная суша (леса, пустыни, тундра, луга и др.) " + restPct + " процентов"
      : "Land area: built-up " + builtPct + "%, cropland and grazing " + agriPct + "%, remaining land (forests, deserts, tundra, grasslands, etc.) " + restPct + "%";
    card.querySelector(".land-share").setAttribute("aria-label", aria);
  }

  function renderNightSky(card, year) {
    if (!card) return;
    const rows = (window.NIGHT_SKY_DATA && window.NIGHT_SKY_DATA.series) || [];
    const row = nearest(rows, year);
    if (!row) return;
    const dark = Math.max(0, Math.min(100, row.dark));
    const polluted = Math.max(0, Math.min(100, 100 - dark));
    const src = row.source ? " · " + row.source : "";
    const meta = observationYear(row.year) + (lang() === "ru" ? " · оценка · суша без Антарктиды" : " · estimate · land excl. Antarctica") + src;
    setReading(card, dec2(dark) + "%", meta, "≈");
    const grad = card.querySelector("[data-night-sky-gradient]");
    if (grad) {
      if (polluted <= 0.05) {
        grad.style.background = "transparent";
      } else if (dark <= 0.05) {
        grad.style.background = "rgba(155,158,150,.5)";
      } else {
        // gradient transition; left side is light-polluted, right side reveals dark sky
        const blend = 8; // percent width of gradient blend
        const a = Math.max(0, polluted - blend / 2);
        const b = Math.min(100, polluted + blend / 2);
        grad.style.background = "linear-gradient(to right, rgba(155,158,150,.5) 0%, rgba(155,158,150,.5) " + a.toFixed(2) + "%, rgba(24,35,52,0) " + b.toFixed(2) + "%, rgba(24,35,52,0) 100%)";
      }
    }
    const aria = lang() === "ru"
      ? "Ночное небо: засвеченное " + dec2(polluted) + " процентов, тёмное " + dec2(dark) + " процентов территории суши"
      : "Night sky: light-polluted " + dec2(polluted) + "%, dark " + dec2(dark) + "% of land area";
    card.querySelector(".land-share").setAttribute("aria-label", aria);
  }

  function renderMetrics(root, year) {
    const population = nearest(DATA.population, year);
    if (population) {
      const meta = population.forecast
        ? observationYear(population.year) + (lang()==="ru" ? " · ООН WPP 2024 · средний прогноз" : " · UN WPP 2024 · medium projection")
        : observationYear(population.year) + (lang()==="ru" ? " · оценка" : " · estimate");
      setReading(readCard(root, "population"), populationValue(population.value), meta, "≈");
    }

    const climate = nearest(DATA.climate, year);
    if (climate) {
      const meta = observationYear(climate.year) + " · " + climate.source + (climate.partial ? (lang()==="ru"?" · янв–окт · предв.":" · Jan–Oct · prelim.") : "");
      setReading(readCard(root, "climate"), (climate.anomaly >= 0 ? "+" : "") + dec2(climate.anomaly) + " °C", meta, "≈");
    }

    renderLand(readCard(root, "land"), year);
    renderNightSky(readCard(root, "nightSky"), year);

    const lpi = latestAtOrBefore(DATA.lpi, year);
    if (lpi) {
      const change = Math.round((lpi.central - 1) * 100);
      setReading(readCard(root, "biosphere"), (change < 0 ? "−" : "+") + Math.abs(change) + "%", t("meta.lpi") + lpi.year, "±");
    } else {
      const land = nearest(LAND, year);
      const baseLand = LAND.find(r => r.year === 1970) || LAND[0];
      if (land && baseLand) {
        const nat = LAND_AREA_HA - land.cropland_ha - land.grazing_ha - land.built_up_ha;
        const baseNat = LAND_AREA_HA - baseLand.cropland_ha - baseLand.grazing_ha - baseLand.built_up_ha;
        const idx = (nat / baseNat) * 100;
        setReading(readCard(root, "biosphere"), Math.round(idx) + "%", t("meta.natural") + observationYear(land.year), "≈");
      } else {
        setReading(readCard(root, "biosphere"), "—", t("meta.noData"));
      }
    }

    const co2 = latestAtOrBefore(CHEMISTRY.co2, year);
    if (co2) {
      let meta;
      if (co2.partial) meta = lang()==="ru" ? "авг 2026 · NOAA GML · тренд" : "Aug 2026 · NOAA GML · trend";
      else if (co2.source === "Bereiter 2015") meta = observationYear(co2.year) + (lang()==="ru"?" · Bereiter 2015 · керны Антарктики":" · Bereiter 2015 · Antarctic cores");
      else if (co2.source === "Law Dome") meta = observationYear(co2.year) + (lang()==="ru"?" · Law Dome · ледяной керн":" · Law Dome · ice core");
      else meta = observationYear(co2.year) + (lang()==="ru"?" · NOAA GML · среднее за год":" · NOAA GML · annual mean");
      setReading(readCard(root, "co2"), dec2(co2.value) + " ppm", meta, co2.source === "Bereiter 2015" ? "±" : "≈");
    } else {
      setReading(readCard(root, "co2"), "—", lang()==="ru"?"данные с ~10 000 г. до н. э.":"data from ~10,000 BCE");
    }

    const methane = latestAtOrBefore(CHEMISTRY.methane, year);
    if (methane) {
      let meta, badge = "≈";
      if (methane.source === "Beck 2018") meta = observationYear(methane.year) + (lang()==="ru"?" · Beck 2018 · ледяные керны":" · Beck 2018 · ice cores");
      else if (methane.source === "interpolated") { meta = observationYear(methane.year) + (lang()==="ru"?" · интерполяция":" · interpolation"); badge = "≈"; }
      else meta = observationYear(methane.year) + (lang()==="ru"?" · NOAA GML · среднее за год":" · NOAA GML · annual mean");
      setReading(readCard(root, "methane"), nf({ maximumFractionDigits: 1 }).format(methane.value) + " ppb", meta, badge);
    } else {
      setReading(readCard(root, "methane"), "—", lang()==="ru"?"данные с ~10 000 г. до н. э.":"data from ~10,000 BCE");
    }

    const n2o = latestAtOrBefore(CHEMISTRY.n2o, year);
    if (n2o) {
      let meta, badge = "≈";
      if (n2o.source === "Azharuddin 2024") { meta = observationYear(n2o.year) + (lang()==="ru"?" · Azharuddin 2024 · SPICE":" · Azharuddin 2024 · SPICE"); badge = Number.isFinite(n2o.sd) ? "±" : "≈"; }
      else if (n2o.source === "Schilt 2014" || n2o.source === "Flückiger 2002" || n2o.source === "Schilt 2010") { meta = observationYear(n2o.year) + (lang()==="ru"?" · "+n2o.source+" · ледяные керны":" · "+n2o.source+" · ice cores"); badge = Number.isFinite(n2o.sd) ? "±" : "≈"; }
      else if (n2o.source === "Law Dome") meta = observationYear(n2o.year) + (lang()==="ru"?" · Law Dome · ледяной керн":" · Law Dome · ice core");
      else meta = observationYear(n2o.year) + (lang()==="ru"?" · NOAA GML · среднее за год":" · NOAA GML · annual mean");
      setReading(readCard(root, "n2o"), nf({ maximumFractionDigits: 2 }).format(n2o.value) + " ppb", meta, badge);
    } else {
      setReading(readCard(root, "n2o"), "—", lang()==="ru"?"данные с ~12 500 г. до н. э.":"data from ~12,500 BCE");
    }

    const forestCover = latestAtOrBefore(CHEMISTRY.forestCover, year);
    if (forestCover) {
      const src = forestCover.source || "LegacyVegetation";
      let meta, badge = "≈";
      if (src === "FAO FRA") {
        meta = observationYear(forestCover.year) + (lang()==="ru" ? " · FAO FRA · доля лесов от суши" : " · FAO FRA · forest share of land");
      } else if (src === "interpolated") {
        meta = observationYear(forestCover.year) + (lang()==="ru" ? " · мост между REVEALS и FAO" : " · bridge between REVEALS and FAO");
      } else if (src.indexOf("LegacyVegetation") !== -1) {
        meta = observationYear(forestCover.year) + " · LegacyVegetation · REVEALS";
      } else {
        meta = observationYear(forestCover.year) + " · " + src;
      }
      setReading(readCard(root, "forestCover"), dec2(forestCover.value) + "%", meta, badge);
    } else {
      setReading(readCard(root, "forestCover"), "—", lang()==="ru"?"нет данных для этого среза":"no data for this slice");
    }

    const oceanPh = latestAtOrBefore(CHEMISTRY.oceanPh, year);
    if (oceanPh) {
      let source = "WMO/CMEMS", badge = "↓";
      if (oceanPh.approximate) { source = lang()==="ru"?"оценка из CO₂":"estimate from CO₂"; badge = "≈"; }
      else if (oceanPh.source === "Jiang 2023") { source = lang()==="ru"?"Jiang 2023 · реконструкция":"Jiang 2023 · reconstruction"; badge = "±"; }
      setReading(readCard(root, "oceanPh"), dec2(oceanPh.value) + " pH",
        (lang()==="ru"?"глобальный pH · ":"global pH · ") + source + " · " + oceanPh.year, badge);
    } else {
      setReading(readCard(root, "oceanPh"), "—", lang()==="ru"?"данные с ~10 000 г. до н. э.":"data from ~10,000 BCE");
    }

    const sea = latestAtOrBefore(DATA.seaLevel, year);
    if (sea) {
      const level = sea.level_m; const sign = level > 0 ? "+" : "";
      let source = t("meta.sea.reconstruction"), badge = "≈";
      if (sea.source === "instrumental") { source = t("meta.sea.instrumental"); badge = "≈"; }
      else if (sea.source === "Spratt 2016") { source = t("meta.sea.spratt"); badge = "±"; }
      else if (sea.source === "NASA/NOAA") { source = t("meta.sea.nasa"); badge = "≈"; }
      else if (sea.approximate) { source = t("meta.sea.interp"); badge = "≈"; }
      else if (sea.source === "reconstruction") { source = t("meta.sea.reconstruction"); badge = Number.isFinite(sea.sigma_m) && sea.sigma_m > 0 ? "±" : "≈"; }
      else if (sea.source) { source = sea.source; badge = Number.isFinite(sea.sigma_m) ? "±" : "≈"; }
      setReading(readCard(root, "seaLevel"), sign + dec2(level) + (lang()==="ru"?" м":" m"), observationYear(sea.year) + " · " + source + t("meta.sea"), badge);
    } else {
      setReading(readCard(root, "seaLevel"), "—", t("meta.noData"));
    }

    renderEnergy(readCard(root, "energyBySource"), year);

    const ice = latestAtOrBefore(DATA.iceArea, year);
    if (ice) {
      let source = ice.source || t("meta.sea.reconstruction"), badge = "≈";
      if (ice.approximate) { source = ice.source || (lang()==="ru"?"оценка":"estimate"); badge = "≈"; }
      else if (Number.isFinite(ice.lower) || Number.isFinite(ice.upper)) { badge = "±"; }
      if (lang()==="en" && source === "оценка из ур. моря") source = "estimate from sea level";
      if (lang()==="ru" && source === "estimate from sea level") source = "оценка из ур. моря";
      setReading(readCard(root, "iceArea"), dec2(ice.value) + (lang()==="ru"?" млн км²":"M km²"), observationYear(ice.year) + " · " + source, badge);
    } else {
      setReading(readCard(root, "iceArea"), "—", t("meta.noData"));
    }
  }

  function energyUnit(E) { return lang() === "ru" ? ((E && E.unitShortRu) || "ТВт·ч") : ((E && E.unitShort) || "TWh"); }
  function renderEnergy(card, year) {
    if (!card) return;
    const E = window.ENERGY_DATA;
    if (!E || !E.series || !E.series.length) { setReading(card, "—", t("meta.noData")); return; }
    const measuredStart = E.series[0].year;
    // EXPERIMENTAL pre-1800 traditional biomass reconstruction (dotted, approximate)
    const rec = window.PlanetMini && window.PlanetMini.energyReconstruction;
    const unit = energyUnit(E);
    if (year < measuredStart && rec && rec.series && rec.series.length) {
      const row = nearest(rec.series, year);
      const range = num(row.lower) + "–" + num(row.upper);
      const meta = observationYear(row.year)
        + (lang() === "ru"
            ? " · традиционная биомасса · реконструкция · приблизительно/оценка/эксперимент · " + range + " " + unit
            : " · traditional biomass · reconstruction · approximate/estimate/experimental · " + range + " " + unit);
      setReading(card, num(row.central) + " " + unit, meta, "≈");
      return;
    }
    const row = nearest(E.series, year);
    let total = 0;
    for (const src of E.sources) total += Number(row[src.key]) || 0;
    const meta = observationYear(row.year) + " · " + t("energy.total") + " · " + unit + " · OWID / Energy Institute";
    setReading(card, num(total) + " " + unit, meta, "≈");
  }

  function getInfoContent(langOverride) {
    const L = langOverride || lang();
    const srcTitle = '<p class="info-section-title">' + t("card.sources") + '</p>';
    function section(why, sources) {
      return '<div class="info-section">' + why + '</div><div class="info-section">' + srcTitle + sources + '</div>';
    }
    if (L === "ru") return {
      population: section(
        '<p>Численность людей росла по мере развития сельского хозяйства, медицины и энергетики. В последние десятилетия темпы роста замедляются из-за снижения рождаемости в большинстве регионов.</p>',
        '<p><span class="source-label">Данные:</span> HYDE 3.3/Our World in Data (исторические оценки), UN WPP 2024 (2024–2026, средний вариант).</p><p><span class="source-label">Примечание:</span> значения до статистической эпохи — модельные/реконструированные оценки.</p>'
      ),
      climate: section(
        '<p>Температура меняется из-за естественных факторов (орбита Земли, вулканы, солнечная активность) и человеческих (парниковые газы от сжигания топлива, землепользование). Современное потепление в основном связано с ростом концентрации парниковых газов.</p>',
        '<p><span class="source-label">Данные:</span> Kaufman et al. Temp12k (голоцен, прокси), NOAA/NCEI (инструментальный ряд).</p><p><span class="source-label">Примечание:</span> Temp12k показан с полосой неопределённости; инструментальные значения — годовые аномалии.</p>'
      ),
      land: section(
        '<p>Люди преобразуют сушу под пашню, выпас и города. Расширение сельхозземель — главный драйвер утраты естественных сред обитания, хотя в некоторых регионах часть земель возвращается к природе.</p>',
        '<p><span class="source-label">Данные:</span> HYDE 3.5 (пашня, выпас, застройка), распространение Our World in Data.</p><p><span class="source-label">Единицы:</span> площадь суши в га; полоса — доля категорий от общей площади суши.</p>'
      ),
      forestCover: section(
        '<p>Лесной и растительный покров меняется под влиянием климата, природных пожаров и деятельности человека. После последнего ледникового периода леса расширялись на север, а в последние тысячелетия во многих регионах сокращались из-за земледелия, выпаса и вырубки.</p><p><span class="source-label">Важно:</span> пыльца позволяет оценивать растительность и древесное покрытие, но не определяет, насколько лес был нетронутым, старым, биоразнообразным или фрагментированным. Пыльцевые реконструкции дают регионально усреднённую картину, а не точную карту леса в каждой точке.</p>',
        '<p><span class="source-label">Основной источник:</span> LegacyVegetation 1.0, Herzschuh et al. 2025, <i>Earth System Science Data</i> (DOI 10.5194/essd-17-2007-2025). Реконструкция растительного и древесного покрова Северного полушария по пыльцевым архивам за последние 14 тыс. лет (REVEALS, 2773 участка; Северная Америка, Европа, Азия; покрытие регионов неодинаково).</p><p><span class="source-label">Дополнительно:</span> European Forest Cover During the Past 12,000 Years (Zanon et al. 2018, PANGAEA 886656); Reading Palaeofire Database (Harrison et al. 2022, <i>ESSD</i>, DOI 10.5194/essd-14-1109-2022) — история природных и антропогенных пожаров по угольным записям.</p><p><span class="source-label">Современный якорь:</span> FAO Global Forest Resources Assessment 2025 (1990–2025) — глобальная площадь лесов как доля суши. Это другая метрика, чем NH-среднее древесного покрытия REVEALS, поэтому переход 1800–1990 показан пунктиром как мост.</p><p><span class="source-label">Примечание:</span> ряд на графике — усреднённая по временным интервалам оценка среднего древесного покрытия по доступным записям LegacyVegetation; это не глобальная площадь лесов в га.</p>'
      ),
      co2: section(
        '<p>CO₂ растёт из-за сжигания ископаемого топлива, производства цемента и вырубки лесов. Часть выбросов поглощается океаном и экосистемами, но около половины накапливается в атмосфере, усиливая парниковый эффект.</p>',
        '<p><span class="source-label">Глубокая история:</span> Antarctic ice core composite, Bereiter et al. 2015 (1σ).</p><p><span class="source-label">1–1978:</span> Law Dome spline, MacFarling Meure 2006 / Etheridge 1996.</p><p><span class="source-label">1979–2026:</span> NOAA GML global annual mean; авг. 2026 — сезонно скорректированный тренд.</p>'
      ),
      methane: section(
        '<p>Метан (CH₄) — мощный парниковый газ. Его концентрация меняется из-за природных источников (водно-болотные угодья, термиты, геологические потоки) и антропогенных (животноводство, рисоводство, добыча ископаемого топлива, свалки). В голоцене уровень CH₄ сначала снижался, а затем снова вырос задолго до промышленной эпохи; причины этого перелома обсуждаются.</p><p><span class="source-label">Важно:</span> измеренная концентрация газа — не то же самое, что объём выбросов. Источники и интенсивность эмиссий восстанавливаются отдельно, с помощью моделей и изотопного анализа.</p>',
        '<p><span class="source-label">Голоцен:</span> Beck et al. 2018, Bipolar Holocene Composite, NOAA/NCEI study 25350 (керны GISP2, GRIP, NGRIP, WAIS, TALDICE, EDC; сглаженные сплайны NH+SH).</p><p><span class="source-label">Современный ряд:</span> NOAA GML global annual mean CH₄ (1984–2025).</p>'
      ),
      n2o: section(
        '<p>Закись азота (N₂O) — долгоживущий парниковый газ и озоноразрушающее вещество. Её природные источники связаны с микробными процессами в почвах и океане (нитрификация и денитрификация), а антропогенные — с удобрениями, сельским хозяйством и промышленностью. В голоцене концентрация N₂O менялась на тысячелетних масштабах, отражая изменения климата и биогеохимических циклов.</p><p><span class="source-label">Важно:</span> измеренная концентрация газа — не то же самое, что объём выбросов. Источники и интенсивность эмиссий восстанавливаются отдельно, с помощью моделей и изотопного анализа.</p>',
        '<p><span class="source-label">Дегляциация / ранний голоцен:</span> Schilt et al. 2014, Flückiger et al. 2002 (ледяные керны, через компиляцию Köhler et al. 2017, PANGAEA 871266).</p><p><span class="source-label">Голоцен:</span> Azharuddin et al. 2024, SPICE ice core N₂O, PANGAEA 964081 (DOI 10.1029/2023EA002840).</p><p><span class="source-label">Разрыв/современный период:</span> Law Dome spline (MacFarling Meure et al. 2006, NOAA/NCEI 9959) и NOAA GML global annual mean N₂O (2001–2025).</p>'
      ),
      oceanPh: section(
        '<p>Океан поглощает часть атмосферного CO₂. При растворении CO₂ образуется угольная кислота, поэтому pH воды снижается — это называют закислением океана. Оно затрудняет образование раковин и скелетов у многих морских организмов.</p>',
        '<p><span class="source-label">Глубокая оценка:</span> пунктирная аппроксимация из CO₂ (калибровка к Jiang 2023), не прямое прокси-измерение.</p><p><span class="source-label">1750–1980:</span> Jiang et al. 2023, NCEI 0259391 (межмодельное std).</p><p><span class="source-label">1985–2025:</span> WMO 2025 Fig. 5 / Copernicus Marine (оцифровка).</p>'
      ),
      biosphere: section(
        '<p>Популяции диких позвоночных сокращаются из-за потери среды обитания, эксплуатации, загрязнения, инвазивных видов и изменения климата. Индекс LPI показывает среднее изменение размеров популяций, а не число видов.</p>',
        '<p><span class="source-label">1970–2022:</span> Living Planet Index, LPR 2026 (1970=100).</p><p><span class="source-label">Долгая история:</span> пунктир — индекс естественной среды суши (1970=100) из HYDE 3.5: доля суши без пашни, выпаса и застройки. Это прокси давления, не прямой индекс видового разнообразия.</p>'
      ),
      seaLevel: section(
        '<p>Уровень моря меняется из-за объёма воды в океане и формы океанических бассейнов. В ледниковые эпохи вода заперта в ледниках, уровень ниже. При потеплении ледники тают и вода расширяется при нагреве — уровень растёт.</p>',
        '<p><span class="source-label">История:</span> реконструкция GMSL в `PLANET_DATA.seaLevel` (σ), база приведена к ср. 1993–2008.</p><p><span class="source-label">1880–2020:</span> Our World in Data / Church & White 2011 + UHSLC.</p><p><span class="source-label">2021–2025:</span> оценочные точки NASA/NOAA.</p>'
      ),
      iceArea: section(
        '<p>Площадь ледниковых щитов зависит от температуры и осадков. В холодные периоды лёд накапливается, в тёплые — тает. Современное сокращение связано с антропогенным потеплением, особенно в Гренландии и Антарктиде.</p>',
        '<p><span class="source-label">Показатель:</span> приблизительная площадь ледниковых щитов и ледников на суше (млн км²).</p><p><span class="source-label">Метод:</span> оценка из GMSL по линейной калибровке (совр. ~15,6 млн км²; ЛГМ ~52 млн км² при −120 м). Не прямое картографирование; не морской лёд.</p>'
      ),
      nightSky: section(
        '<p>Искусственное освещение городов, дорог и промышленности рассеивается в атмосфере и создаёт световое загрязнение. Оно сокращает область по-настоящему тёмного неба, влияет на навигацию животных, насекомых, растения и циркадные ритмы, а также лишает людей видимого звёздного неба.</p>',
        '<p><span class="source-label">Опорные данные:</span> Falchi et al., 2016 — The New World Atlas of Artificial Night Sky Brightness; категории яркости неба относительно естественного уровня.</p><p><span class="source-label">Спутники:</span> DMSP/OLS (1992–2013) и VIIRS/DNB (с 2012) показывают тренд, но ряды нельзя просто склеить без методологической корректировки.</p><p><span class="source-label">Ограничение:</span> для голоцена предполагается почти естественная темнота, но точный процент нетронутого неба восстановить нельзя; спутниковая радиация не равна качеству неба для наблюдателя.</p>'
      ),
      energyBySource: section(
        '<p>Глобальное первичное потребление энергии — сумма всех источников, разложенная на слои по типу топлива. Слои показывают вклад каждого источника в общее предложение энергии.</p>',
        '<p><span class="source-label">График:</span> Energy use by source; оригинал Our World in Data «Global primary energy use by source», <a href="https://ourworldindata.org/grapher/global-primary-energy-by-source" target="_blank" rel="noopener">ourworldindata.org/grapher/global-primary-energy-by-source</a>. Локальная копия данных (JSON/CSV), без сетевых зависимостей.</p>'
        + '<p><span class="source-label">Data source:</span> Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data.</p>'
        + '<p><span class="source-label">Источники (слои):</span> Oil, Gas, Coal, Nuclear, Hydropower, Wind, Solar, Biofuels, Other renewables (включая геотермальную энергию, биомассу и отходы), Traditional biomass (Smil; традиционная биомасса: дрова, уголь, остатки зерна, навоз).</p>'
        + '<p><span class="source-label">Единицы:</span> тераватт-часы (TWh) первичной энергии / total energy supply. Measured in terawatt-hours of total energy supply.</p>'
        + '<p><span class="source-label">Диапазон дат:</span> 1800–2025. Данные до 1965 года (начиная с 1800) — исторические оценки Vaclav Smil (2017).</p>'
        + '<p><span class="source-label">Last updated:</span> 30 июня 2026. <span class="source-label">Next expected update:</span> июнь 2027.</p>'
        + '<p><span class="source-label">Примечание (Our World in Data):</span> Traditional biomass is included but, in the absence of more recent data, it is assumed constant since 2015. Традиционная биомасса (Smil 2017, только глобальный уровень) не входит в коммерческое первичное потребление торгуемых топлив, но показана отдельным слоем.</p>'
        + '<p><span class="source-label">Методология:</span> Based on gross generation and not accounting for cross-border electricity supply. Energy from non-combustible renewable generation is accounted for on the energy content of their gross electrical output. See https://www.energyinst.org/statistical-review. Справочник Energy Institute Statistical Review of World Energy: <a href="https://www.energyinst.org/statistical-review" target="_blank" rel="noopener">energyinst.org/statistical-review</a>.</p>'
        + '<p><span class="source-label">Citation:</span> Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data. Biofuels: volumes adjusted for energy content, includes biogasoline (ethanol), biodiesel (incl. sustainable aviation fuels). Oil: inland demand plus international aviation and marine bunkers and refinery fuel and loss. Gas: excludes natural gas converted to liquid fuels, includes derivatives of coal. The Energy Institute Statistical Review of World Energy analyses data on world energy markets from the prior year. Retrieved on July 2, 2026 from https://www.energyinst.org/statistical-review/.</p>'
        + '<p class="info-section-title">Экспериментальная реконструкция до 1800 (пунктирный слой)</p>'
        + '<p><span class="source-label">Статус:</span> <b>approximate / estimate / experimental</b> — НЕ измеренные данные; отдельно от измеренного OWID; полоса lower/upper в данных; на графике полупрозрачно от пола до upper + еле заметные пунктирные кромки; центральной пунктирной линии нет; нижняя кромка прижата к полу; без ложной точности; без сглаживания по редким точкам.</p>'
        + '<p><span class="source-label">Что:</span> традиционная биомасса (энергия сжигания биомассы: дрова + древесный уголь + навоз + остатки зерна + промышленное биотопливо), до 1800 г. назад до 12 000 до н.э.</p>'
        + '<p><span class="source-label">Модель:</span> E(t)=Σ Pᵣ(t)·qᵣ(t); региональное население × потребление на человека; 6 регионов OWID; q = q_домашнее + q_промышленное; документированные диапазоны по фазам; региональный множитель климата/леса; фазы hunter-gatherer / early agriculture / established agrarian+pastoral+ancient urban / medieval pre-industrial.</p>'
        + '<p><span class="source-label">Население:</span> OWID "population" (база HYDE 3.3); явная экстраполяция назад −12 000→−10 000; рекомендуемый основной источник HYDE 3.5 (doi:10.24416/UU01-F45D44); OWID population начинается с −10 000.</p>'
        + '<p><span class="source-label">Опорные точки (проверка диапазонов, НЕ подгонка; несопоставимые оценки):</span> Smil 2017 Рим ~200 н.э. ~10 ГДж/чел/год топлива ≈ 2 778 кВт·ч/чел/год; Malanima 4,6–9,2 ГДж/чел/год (1 278–2 556 кВт·ч) ранний Рим; Lenton et al. 2016 ранний неолит ОБЩИЙ энергетический захват 3,9–16,7 ТВт·ч/год (вкл. еду/корм, НЕ сжигаемая биомасса); Janssen et al. 2017 Сагалассос II н.э. 0,019–0,070 ТВт·ч (локально); охотники-собиратели общий захват 3,5 / 8 ГДж/чел/год (Reijnders 2006; Fish Creek; вкл. еду); Khasi земледельческие 1,6 ГДж/чел/год; OWID/Smil измеренная традиционная биомасса на 1800 ~5 556 ТВт·ч.</p>'
        + '<p><span class="source-label">Честность:</span> сырая модель (без калибровки) 1799 центр ~2,3 тыс. ТВт·ч против измеренных OWID на 1800 ~5,5 тыс. ТВт·ч; верхняя граница это покрывает; <b>на графике применяется прозрачная калибровка endpoint k=measuredFirstBiomass@1800/recon1799 только для рендера; данные модели не изменяются; сырая модель НЕ подгоняется молча</b>; НЕ проверенный исторический ряд.</p>'
        + '<p><span class="source-label">Источники / ссылки:</span> Smil (2017) <i>Energy and Civilization</i>; Malanima (2006–2022); Lenton et al. (2016), Earth Syst. Dynam. 7, 353–370, doi:10.5194/esd-7-353-2016 (+supplement); Reijnders (2006); Dal Corso et al. (2019); Warde (2019); Janssen et al. (2017) Sagalassos; Becker et al. (2020) Elba; Szabó et al. (2015) Moravia; Galloway, Keene &amp; Murphy (1996) London.</p>'
        + '<p><span class="source-label">Калибровочные случаи (регионально, не глобально):</span> Maidanetske (3990–3640 до н.э., Украина); Sagalassos (II н.э.); Elba (IV до н.э.–II н.э.); средневековая Моравия (~1400); Лондон (1290–1400).</p>'
        + '<p><span class="source-label">Раздельные компоненты &amp; без двойного счёта:</span> домашнее (дрова, навоз, остатки зерна) vs промышленное (металлургия, керамика, известь, ремесла, бани, городская инфраструктура); уголь считается один раз как топливо; сырая древесина на производство угля не считается дважды.</p>'
        + '<p><span class="source-label">Неопределённость:</span> население, q на человека, масса→энергия, эффективность сгорания, неучтённая промышленность, региональные различия, тайминг фаз; очень широко для доисторических периодов; шаг 100 лет + опорные точки; bottom-up спрос vs top-down предложение не сверяются независимо (см. комментарии в modules/energy-reconstruction.js).</p>'
      )
    };
    return {
      population: section(
        '<p>Human numbers grew with agriculture, medicine, and energy use. In recent decades growth is slowing as fertility falls in most regions.</p>',
        '<p><span class="source-label">Data:</span> HYDE 3.3/Our World in Data (historical estimates), UN WPP 2024 (2024–2026, medium variant).</p><p><span class="source-label">Note:</span> pre-statistical values are model/reconstructed estimates.</p>'
      ),
      climate: section(
        '<p>Temperature changes with natural factors (Earth orbit, volcanoes, solar activity) and human factors (greenhouse gases from fossil fuels, land use). Recent warming is mainly driven by rising greenhouse gas concentrations.</p>',
        '<p><span class="source-label">Data:</span> Kaufman et al. Temp12k (Holocene, proxies), NOAA/NCEI (instrumental record).</p><p><span class="source-label">Note:</span> Temp12k is shown with an uncertainty band; instrumental values are annual anomalies.</p>'
      ),
      land: section(
        '<p>People convert land for crops, grazing, and settlements. Agricultural expansion is a major driver of habitat loss, though some areas also see land abandonment and regrowth.</p>',
        '<p><span class="source-label">Data:</span> HYDE 3.5 (cropland, grazing, built-up), distributed by Our World in Data.</p><p><span class="source-label">Units:</span> land area in ha; bar shows category share of total land area.</p>'
      ),
      forestCover: section(
        '<p>Forest and vegetation cover change with climate, natural fires, and human activity. After the last ice age forests expanded northward, and over the last millennia they declined in many regions due to agriculture, grazing, and logging.</p><p><span class="source-label">Important:</span> pollen can estimate vegetation and tree cover, but it cannot determine how intact, old-growth, biodiverse, or fragmented a forest was. Pollen reconstructions give a regionally averaged picture, not a precise forest map at every point.</p>',
        '<p><span class="source-label">Primary source:</span> LegacyVegetation 1.0, Herzschuh et al. 2025, <i>Earth System Science Data</i> (DOI 10.5194/essd-17-2007-2025). Northern Hemisphere reconstruction of plant cover and total tree cover from pollen archives over the last 14 ka (REVEALS, 2773 records; North America, Europe, Asia; regional coverage is uneven).</p><p><span class="source-label">Additional:</span> European Forest Cover During the Past 12,000 Years (Zanon et al. 2018, PANGAEA 886656); Reading Palaeofire Database (Harrison et al. 2022, <i>ESSD</i>, DOI 10.5194/essd-14-1109-2022) — history of natural and anthropogenic fires from charcoal records.</p><p><span class="source-label">Modern anchor:</span> FAO Global Forest Resources Assessment 2025 (1990–2025) — global forest area as a share of land. This is a different metric than the NH mean REVEALS tree cover, so the 1800–1990 transition is shown as a dashed bridge.</p><p><span class="source-label">Note:</span> the chart series is a time-binned average of mean tree cover across available LegacyVegetation records; it is not global forest area in ha.</p>'
      ),
      co2: section(
        '<p>CO₂ rises from burning fossil fuels, cement production, and deforestation. Oceans and ecosystems absorb part of emissions, but about half accumulates in the atmosphere, strengthening the greenhouse effect.</p>',
        '<p><span class="source-label">Deep history:</span> Antarctic ice core composite, Bereiter et al. 2015 (1σ).</p><p><span class="source-label">1–1978:</span> Law Dome spline, MacFarling Meure 2006 / Etheridge 1996.</p><p><span class="source-label">1979–2026:</span> NOAA GML global annual mean; Aug 2026 is a seasonally adjusted trend.</p>'
      ),
      methane: section(
        '<p>Methane (CH₄) is a powerful greenhouse gas. Its concentration changes with natural sources (wetlands, termites, geological seeps) and human sources (livestock, rice cultivation, fossil fuel extraction, landfills). During the Holocene, CH₄ declined then rose again long before industrialization; the causes of that reversal are debated.</p><p><span class="source-label">Important:</span> measured gas concentration is not the same as emission volume. Sources and emission intensity are reconstructed separately, using models and isotopic analysis.</p>',
        '<p><span class="source-label">Holocene:</span> Beck et al. 2018, Bipolar Holocene Composite, NOAA/NCEI study 25350 (GISP2, GRIP, NGRIP, WAIS, TALDICE, EDC cores; smoothed NH+SH splines).</p><p><span class="source-label">Modern:</span> NOAA GML global annual mean CH₄ (1984–2025).</p>'
      ),
      n2o: section(
        '<p>Nitrous oxide (N₂O) is a long-lived greenhouse gas and ozone-depleting substance. Natural sources come from microbial processes in soils and oceans (nitrification and denitrification), while human sources include fertilizers, agriculture, and industry. Over the Holocene, N₂O concentration varied on millennial scales, reflecting changes in climate and biogeochemical cycles.</p><p><span class="source-label">Important:</span> measured gas concentration is not the same as emission volume. Sources and emission intensity are reconstructed separately, using models and isotopic analysis.</p>',
        '<p><span class="source-label">Deglaciation / early Holocene:</span> Schilt et al. 2014, Flückiger et al. 2002 (ice cores, via Köhler et al. 2017 compilation, PANGAEA 871266).</p><p><span class="source-label">Holocene:</span> Azharuddin et al. 2024, SPICE ice core N₂O, PANGAEA 964081 (DOI 10.1029/2023EA002840).</p><p><span class="source-label">Gap/modern:</span> Law Dome spline (MacFarling Meure et al. 2006, NOAA/NCEI 9959) and NOAA GML global annual mean N₂O (2001–2025).</p>'
      ),
      oceanPh: section(
        '<p>The ocean absorbs part of atmospheric CO₂. Dissolved CO₂ forms carbonic acid, lowering pH — known as ocean acidification. This makes it harder for many marine organisms to build shells and skeletons.</p>',
        '<p><span class="source-label">Deep estimate:</span> dashed approximation from CO₂ (calibrated to Jiang 2023), not a direct proxy measurement.</p><p><span class="source-label">1750–1980:</span> Jiang et al. 2023, NCEI 0259391 (inter-model std).</p><p><span class="source-label">1985–2025:</span> WMO 2025 Fig. 5 / Copernicus Marine (digitized).</p>'
      ),
      biosphere: section(
        '<p>Wild vertebrate populations decline due to habitat loss, exploitation, pollution, invasive species, and climate change. LPI tracks average population-size change, not the number of species.</p>',
        '<p><span class="source-label">1970–2022:</span> Living Planet Index, LPR 2026 (1970=100).</p><p><span class="source-label">Long history:</span> dashed line is a natural land index (1970=100) from HYDE 3.5: land share excluding cropland, grazing, and built-up. It is a pressure proxy, not a direct species-diversity index.</p>'
      ),
      seaLevel: section(
        '<p>Sea level changes with ocean water volume and basin shape. In glacial periods water is stored in ice sheets and sea level is lower. Warming melts ice and expands seawater, raising sea level.</p>',
        '<p><span class="source-label">History:</span> GMSL reconstruction in `PLANET_DATA.seaLevel` (σ), baseline shifted to 1993–2008 average.</p><p><span class="source-label">1880–2020:</span> Our World in Data / Church & White 2011 + UHSLC.</p><p><span class="source-label">2021–2025:</span> NASA/NOAA estimate points.</p>'
      ),
      iceArea: section(
        '<p>Ice sheet area depends on temperature and precipitation. In cold periods ice accumulates; in warm periods it melts. Recent shrinkage is linked to human-caused warming, especially in Greenland and Antarctica.</p>',
        '<p><span class="source-label">Metric:</span> approximate area of land ice sheets and glaciers (M km²).</p><p><span class="source-label">Method:</span> estimated from GMSL by linear calibration (modern ~15.6M km²; LGM ~52M km² at −120 m). Not direct mapping; not sea ice.</p>'
      ),
      nightSky: section(
        '<p>Artificial lighting from cities, roads, and industry scatters in the atmosphere and creates light pollution. It shrinks areas of truly dark sky, disrupts animal navigation, insects, plants, and circadian rhythms, and hides the starry sky from people.</p>',
        '<p><span class="source-label">Anchor data:</span> Falchi et al., 2016 — The New World Atlas of Artificial Night Sky Brightness; sky brightness categories relative to natural levels.</p><p><span class="source-label">Satellites:</span> DMSP/OLS (1992–2013) and VIIRS/DNB (2012+) show trends, but the series cannot be merged into a single homogeneous record without methodological adjustment.</p><p><span class="source-label">Limitation:</span> for the Holocene, near-natural darkness is assumed, but the exact share of pristine sky cannot be reconstructed; satellite radiance is not the same as sky quality for a human observer.</p>'
      ),
      energyBySource: section(
        '<p>Global primary energy use is the sum of all energy sources, broken down into layers by fuel type. The stacked layers show each source\'s share of total energy supply.</p>',
        '<p><span class="source-label">Chart:</span> Energy use by source; original Our World in Data "Global primary energy use by source", <a href="https://ourworldindata.org/grapher/global-primary-energy-by-source" target="_blank" rel="noopener">ourworldindata.org/grapher/global-primary-energy-by-source</a>. Local data snapshot, no network dependency.</p>'
        + '<p><span class="source-label">Data source:</span> Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data.</p>'
        + '<p><span class="source-label">Sources (layers):</span> Oil, Gas, Coal, Nuclear, Hydropower, Wind, Solar, Biofuels, Other renewables (geothermal, biomass, and waste), Traditional biomass (Smil; fuelwood, charcoal, crop residues, and dung).</p>'
        + '<p><span class="source-label">Unit:</span> Measured in terawatt-hours of total energy supply. (TWh)</p>'
        + '<p><span class="source-label">Date range:</span> 1800–2025. For the World, data before 1965 (going back to 1800) comes from Vaclav Smil\'s historical estimates (2017).</p>'
        + '<p><span class="source-label">Last updated:</span> June 30, 2026. <span class="source-label">Next expected update:</span> June 2027.</p>'
        + '<p><span class="source-label">Note (Our World in Data):</span> Traditional biomass is included but, in the absence of more recent data, it is assumed constant since 2015. Traditional biomass (Smil 2017, available at the global level only) is separate from commercial total energy supply, but shown here as its own layer.</p>'
        + '<p><span class="source-label">How is this data described by its producer?</span> Based on gross generation and not accounting for cross-border electricity supply. Energy from non-combustible renewable generation is accounted for on the energy content of their gross electrical output. See https://www.energyinst.org/statistical-review for more details on this methodology. The Energy Institute Statistical Review of World Energy analyses data on world energy markets from the prior year. Biofuels: volumes have been adjusted for energy content; includes biogasoline (such as ethanol) and biodiesel (including sustainable aviation fuels). Oil: inland demand plus international aviation and marine bunkers and refinery fuel and loss; biogasoline (such as ethanol) and biodiesel are excluded while derivatives of coal and natural gas are included. Gas: excludes natural gas converted to liquid fuels but includes derivatives of coal as well as natural gas consumed in Gas-to-Liquids transformation.</p>'
        + '<p><span class="source-label">Retrieved from:</span> <a href="https://www.energyinst.org/statistical-review/" target="_blank" rel="noopener">https://www.energyinst.org/statistical-review/</a>. Retrieved on July 2, 2026. Citation: Energy Institute – Statistical Review of World Energy (2026); Smil (2017) – with major processing by Our World in Data.</p>'
        + '<p class="info-section-title">Experimental pre-1800 reconstruction (dotted layer)</p>'
        + '<p><span class="source-label">Status:</span> <b>approximate / estimate / experimental</b> — NOT measured data; kept separate from the OWID measured series; lower/central/upper in data; on chart translucent from floor to upper + faint dotted walls; no central dotted line; lower edge pinned to chart floor; no false precision; not smoothly interpolated.</p>'
        + '<p><span class="source-label">What:</span> traditional biomass (burned biomass primary energy: fuelwood + charcoal + dung + crop residues + industrial biomass fuel), pre-1800 back to 12,000 BCE.</p>'
        + '<p><span class="source-label">Model:</span> E(t)=Σ Pᵣ(t)·qᵣ(t); regional population × per-capita burned biomass; regions = 6 OWID world regions; q = q_domestic + q_industrial; documented per-phase ranges; climate/forest multiplier per region; society phases hunter-gatherer / early agriculture / established agrarian+pastoral+ancient urban / medieval pre-industrial.</p>'
        + '<p><span class="source-label">Population:</span> OWID "population" (HYDE 3.3 base); explicit backward extrapolation −12,000→−10,000; recommended principal source HYDE 3.5 (doi:10.24416/UU01-F45D44); note OWID population starts at −10,000.</p>'
        + '<p><span class="source-label">Anchors (calibration range checks, NOT fitted; heterogeneous, not directly comparable):</span> Smil 2017 Roman ~200 CE ~10 GJ/cap/yr fuel ≈ 2,778 kWh/cap/yr; Malanima 4.6–9.2 GJ/cap/yr (1,278–2,556 kWh) early Roman; Lenton et al. 2016 early Neolithic TOTAL energy capture 3.9–16.7 TWh/yr (incl. food/feed, NOT burned biomass); Janssen et al. 2017 Sagalassos II CE 0.019–0.070 TWh (local, not global); hunter-gatherer total capture 3.5 / 8 GJ/cap/yr (Reijnders 2006; Fish Creek; incl food); Khasi agricultural 1.6 GJ/cap/yr; OWID/Smil measured traditional biomass at 1800 ~5,556 TWh.</p>'
        + '<p><span class="source-label">Honesty note:</span> raw model (uncalibrated) 1799 central ≈ ~2.3k TWh vs measured OWID 1800 ~5.5k TWh; upper bound covers it; <b>chart applies transparent endpoint calibration k=measuredFirstBiomass@1800/recon1799 for rendering only; model data unchanged; raw model NOT silently fitted</b>; NOT a verified historical dataset.</p>'
        + '<p><span class="source-label">Sources / references:</span> Smil (2017) <i>Energy and Civilization</i>; Malanima (2006–2022); Lenton et al. (2016) <i>Revolutions in energy input and material cycling in Earth history and human history</i>, Earth Syst. Dynam. 7, 353–370, doi:10.5194/esd-7-353-2016 (+supplement); Reijnders (2006); Dal Corso et al. (2019) Neolithic/Chalcolithic; Warde (2019); Janssen et al. (2017) Sagalassos; Becker et al. (2020) Elba iron/charcoal; Szabó et al. (2015) Moravia; Galloway, Keene &amp; Murphy (1996) London.</p>'
        + '<p><span class="source-label">Calibration cases (regional, not global):</span> Maidanetske (3990–3640 BCE, Ukraine); Sagalassos (II CE, Anatolia); Elba (IV BCE–II CE, metallurgy); medieval Moravia (~1400); medieval London (1290–1400).</p>'
        + '<p><span class="source-label">Separate components &amp; avoid double counting:</span> domestic (firewood, dung, crop residues) vs industrial (metallurgy, pottery, lime, crafts, public baths, urban infrastructure); charcoal counted once as fuel; raw wood sacrificed to make charcoal not counted twice.</p>'
        + '<p><span class="source-label">Uncertainty:</span> population, per-capita q, fuel mass→energy conversion, combustion efficiency, missing industrial activity, regional variation, phase timing; very wide for prehistory; coarse 100-yr + anchor steps pre-1800; top-down supply vs bottom-up demand not independently reconciled (see model comments in modules/energy-reconstruction.js).</p>'
      )
    };
  }

  function init(root) {
    const cardContent = window.PlanetMini.cardContent;
    const defaultSet = (cardContent && cardContent.defaultSet) || "ecology";
    let currentSet = defaultSet;
    function applyInfo() {
      const info = getInfoContent();
      const i18n = window.PlanetMini && window.PlanetMini.i18n;
      root.querySelectorAll("[data-card]").forEach(card => {
        const key = card.dataset.card;
        const body = card.querySelector("[data-info-body]");
        if (!body) return;
        // text-override key card.<key>.info (config/i18n-overrides.json) overrides built-in info body
        const ovKey = "card." + key + ".info";
        let html = info[key] || "";
        if (i18n && i18n.dict) {
          const lang = i18n.getLang();
          const d = (i18n.dict[lang] || {});
          if (d[ovKey] != null && d[ovKey] !== "") html = d[ovKey];
          else if ((i18n.dict.en || {})[ovKey] != null && (i18n.dict.en || {})[ovKey] !== "") html = i18n.dict.en[ovKey];
        }
        body.innerHTML = html;
      });
    }

    const EDGES = [
      ["population","land"],
      ["population","forestCover"],
      ["population","co2"],
      ["population","methane"],
      ["population","n2o"],
      ["population","nightSky"],
      ["land","forestCover"],
      ["land","biosphere"],
      ["land","co2"],
      ["land","methane"],
      ["land","n2o"],
      ["land","nightSky"],
      ["forestCover","biosphere"],
      ["forestCover","co2"],
      ["forestCover","climate"],
      ["co2","climate"],
      ["co2","oceanPh"],
      ["methane","climate"],
      ["n2o","climate"],
      ["oceanPh","biosphere"],
      ["nightSky","biosphere"],
      ["climate","seaLevel"],
      ["climate","iceArea"],
      ["climate","biosphere"],
      ["iceArea","seaLevel"]
    ];
    function getGridPos() {
      const cards = Array.from(root.querySelectorAll("[data-card]"));
      const pos = {};
      if (!cards.length) return pos;
      const tops = [...new Set(cards.map(c => Math.round(c.getBoundingClientRect().top)))].sort((a,b)=>a-b);
      const lefts = [...new Set(cards.map(c => Math.round(c.getBoundingClientRect().left)))].sort((a,b)=>a-b);
      cards.forEach(c => {
        const r = c.getBoundingClientRect();
        const row = tops.indexOf(tops.reduce((best,t)=> Math.abs(t-r.top)<Math.abs(best-r.top)?t:best, tops[0]));
        const col = lefts.indexOf(lefts.reduce((best,l)=> Math.abs(l-r.left)<Math.abs(best-r.left)?l:best, lefts[0]));
        pos[c.dataset.card] = [row, col];
      });
      return pos;
    }

    const connSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    connSvg.setAttribute("class", "card-connections");
    connSvg.setAttribute("aria-hidden", "true");
    connSvg.innerHTML = '<defs><marker id="connArrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="conn-arrow" d="M1 0.8 7 4 1 7.2z"></path></marker></defs><g data-conn-lines></g>';
    document.body.appendChild(connSvg);
    const connLines = connSvg.querySelector("[data-conn-lines]");
    const activeInfo = new Set();

    function clearConnections() { connLines.innerHTML = ""; }
    function cardRect(key) {
      const el = root.querySelector('[data-card="' + key + '"]');
      return el ? el.getBoundingClientRect() : null;
    }
    function mid(a, b) { return { x: (a.x+b.x)/2, y: (a.y+b.y)/2 }; }
    function routePoints(ra, rb, keyA, keyB, pos) {
      // ra, rb are DOMRect-like
      const pa = pos[keyA], pb = pos[keyB];
      if (!pa || !pb) { return [{x:ra.left+ra.width/2,y:ra.top+ra.height/2},{x:rb.left+rb.width/2,y:rb.top+rb.height/2}]; }
      const dr = pb[0]-pa[0], dc = pb[1]-pa[1];
      const pts = [];
      if (dr===0 && Math.abs(dc)===1) {
        // horizontally adjacent: center of facing sides
        if (dc===1) { pts.push({x:ra.right, y:ra.top+ra.height/2}); pts.push({x:rb.left, y:rb.top+rb.height/2}); }
        else { pts.push({x:ra.left, y:ra.top+ra.height/2}); pts.push({x:rb.right, y:rb.top+rb.height/2}); }
      } else if (dc===0 && Math.abs(dr)===1) {
        // vertically adjacent
        if (dr===1) { pts.push({x:ra.left+ra.width/2, y:ra.bottom}); pts.push({x:rb.left+rb.width/2, y:rb.top}); }
        else { pts.push({x:ra.left+ra.width/2, y:ra.top}); pts.push({x:rb.left+rb.width/2, y:rb.bottom}); }
      } else {
        // far: route outside cards through gaps / outer contour, minimum bends
        const allKeys = Object.keys(pos);
        const cards = allKeys.map(k => cardRect(k)).filter(Boolean);
        if (!cards.length) { pts.push({x:ra.left+ra.width/2,y:ra.top+ra.height/2}); pts.push({x:rb.left+rb.width/2,y:rb.top+rb.height/2}); return pts; }
        const acx = ra.left+ra.width/2, bcx = rb.left+rb.width/2;
        const acy = ra.top+ra.height/2, bcy = rb.top+rb.height/2;
        // compute gap between adjacent rows
        const rowNums = [...new Set(allKeys.map(k => pos[k][0]))].sort((a,b)=>a-b);
        function gapBetween(r1, r2) {
          const ra1 = allKeys.filter(k => pos[k][0]===r1).map(k => cardRect(k)).filter(Boolean);
          const ra2 = allKeys.filter(k => pos[k][0]===r2).map(k => cardRect(k)).filter(Boolean);
          if (!ra1.length || !ra2.length) return null;
          const b = Math.max(...ra1.map(c=>c.bottom));
          const t = Math.min(...ra2.map(c=>c.top));
          return { y: (b+t)/2, size: Math.max(8,(t-b)/2) };
        }
        let gapY = 14;
        // use gap between first two rows as default margin reference
        if (rowNums.length >= 2) { const g = gapBetween(rowNums[0], rowNums[1]); if (g) gapY = g.size; }
        const m = gapY;
        const minX = Math.min(...cards.map(c=>c.left))-m, maxX = Math.max(...cards.map(c=>c.right))+m;
        const minY = Math.min(...cards.map(c=>c.top))-m, maxY = Math.max(...cards.map(c=>c.bottom))+m;
        if (dr === 0) {
          // same row, far apart: route through gap or outer margin
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          if (pa[0] === topRow) {
            const y = minY; const ay = ra.top, by = rb.top;
            pts.push({x:acx, y:ay}); pts.push({x:acx, y:y}); pts.push({x:bcx, y:y}); pts.push({x:bcx, y:by});
          } else if (pa[0] === bottomRow) {
            const y = maxY; const ay = ra.bottom, by = rb.bottom;
            pts.push({x:acx, y:ay}); pts.push({x:acx, y:y}); pts.push({x:bcx, y:y}); pts.push({x:bcx, y:by});
          } else {
            // middle row: use gap above or below
            const gAbove = gapBetween(pa[0] - 1, pa[0]);
            const gBelow = gapBetween(pa[0], pa[0] + 1);
            const g = gAbove || gBelow;
            const useAbove = !!gAbove;
            if (g) {
              const gy = g.y;
              const ay = useAbove ? ra.top : ra.bottom;
              const by = useAbove ? rb.top : rb.bottom;
              pts.push({x:acx, y:ay}); pts.push({x:acx, y:gy}); pts.push({x:bcx, y:gy}); pts.push({x:bcx, y:by});
            } else {
              pts.push({x:acx,y:acy}); pts.push({x:bcx,y:bcy});
            }
          }
        } else if (dr !== 0 && Math.abs(dr) === 1) {
          // adjacent rows, far in columns: route through gap between those rows
          const r1 = Math.min(pa[0], pb[0]), r2 = Math.max(pa[0], pb[0]);
          const g = gapBetween(r1, r2);
          if (g) {
            const gy = g.y;
            const ay = pa[0] < pb[0] ? ra.bottom : ra.top;
            const by = pb[0] > pa[0] ? rb.top : rb.bottom;
            pts.push({x:acx, y:ay}); pts.push({x:acx, y:gy}); pts.push({x:bcx, y:gy}); pts.push({x:bcx, y:by});
          } else {
            pts.push({x:acx,y:acy}); pts.push({x:bcx,y:bcy});
          }
        } else if (dr !== 0 && Math.abs(dr) > 1) {
          // rows far apart: route around outer contour, exiting vertically to avoid crossing same-row cards
          const useLeft = (pa[1] + pb[1]) / 2 <= (Math.max(...allKeys.map(k=>pos[k][1])) / 2);
          const x = useLeft ? minX : maxX;
          const ax = useLeft ? ra.left : ra.right;
          const bx = useLeft ? rb.left : rb.right;
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          const aExitTop = pa[0] !== bottomRow;
          const bExitTop = pb[0] !== bottomRow;
          const ayEdge = aExitTop ? ra.top : ra.bottom;
          const byEdge = bExitTop ? rb.top : rb.bottom;
          const aGap = aExitTop ? gapBetween(pa[0]-1, pa[0]) : gapBetween(pa[0], pa[0]+1);
          const bGap = bExitTop ? gapBetween(pb[0]-1, pb[0]) : gapBetween(pb[0], pb[0]+1);
          const ay = aGap ? aGap.y : (aExitTop ? minY : maxY);
          const by = bGap ? bGap.y : (bExitTop ? minY : maxY);
          pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:by}); pts.push({x:bcx, y:by}); pts.push({x:bcx, y:byEdge});
        } else if (dc === 0) {
          // same column, far apart: route along outer edge via gaps to avoid crossing rows
          const useLeft = pa[1] === 0;
          const x = useLeft ? minX : maxX;
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          const aExitTop = pa[0] !== bottomRow;
          const bExitTop = pb[0] !== bottomRow;
          const ayEdge = aExitTop ? ra.top : ra.bottom;
          const byEdge = bExitTop ? rb.top : rb.bottom;
          const aGap = aExitTop ? gapBetween(pa[0]-1, pa[0]) : gapBetween(pa[0], pa[0]+1);
          const bGap = bExitTop ? gapBetween(pb[0]-1, pb[0]) : gapBetween(pb[0], pb[0]+1);
          const ay = aGap ? aGap.y : (aExitTop ? minY : maxY);
          const by = bGap ? bGap.y : (bExitTop ? minY : maxY);
          pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:by}); pts.push({x:bcx, y:by}); pts.push({x:bcx, y:byEdge});
        } else {
          // fallback: outer contour via gaps
          const goLeft = (pa[1] + pb[1]) / 2 < 1.5;
          const x = goLeft ? minX : maxX;
          const topRow = rowNums[0], bottomRow = rowNums[rowNums.length - 1];
          const aExitTop = pa[0] !== bottomRow;
          const bExitTop = pb[0] !== bottomRow;
          const ayEdge = aExitTop ? ra.top : ra.bottom;
          const byEdge = bExitTop ? rb.top : rb.bottom;
          const aGap = aExitTop ? gapBetween(pa[0]-1, pa[0]) : gapBetween(pa[0], pa[0]+1);
          const bGap = bExitTop ? gapBetween(pb[0]-1, pb[0]) : gapBetween(pb[0], pb[0]+1);
          const ay = aGap ? aGap.y : (aExitTop ? minY : maxY);
          const by = bGap ? bGap.y : (bExitTop ? minY : maxY);
          pts.push({x:acx, y:ayEdge}); pts.push({x:acx, y:ay}); pts.push({x:x, y:ay}); pts.push({x:x, y:by}); pts.push({x:bcx, y:by}); pts.push({x:bcx, y:byEdge});
        }
      }
      return pts;
    }
    function drawConnections() {
      clearConnections();
      if (!window.PlanetMini.showConnections) return;
      const pos = getGridPos();
      const drawn = new Set();
      EDGES.forEach(edge => {
        const [fromKey, toKey] = edge;
        if (!activeInfo.has(fromKey) && !activeInfo.has(toKey)) return;
        const id = fromKey + "->" + toKey;
        if (drawn.has(id)) return;
        const ra = cardRect(fromKey), rb = cardRect(toKey);
        if (!ra || !rb) return;
        const pts = routePoints(ra, rb, fromKey, toKey, pos);
        if (pts.length < 2) return;
        const d = pts.map((p,i)=> (i?'L':'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
        const path = document.createElementNS("http://www.w3.org/2000/svg","path");
        path.setAttribute("d", d);
        path.setAttribute("marker-end","url(#connArrow)");
        connLines.appendChild(path);
        drawn.add(id);
      });
    }
    function refreshConnections() { drawConnections(); }

    window.addEventListener("resize", refreshConnections);
    window.addEventListener("scroll", refreshConnections, true);
    if ("ResizeObserver" in window) new ResizeObserver(refreshConnections).observe(root);

    const infoControllers = new Map();
    let pinnedKey = null;
    function hideAll(exceptKey) {
      infoControllers.forEach((ctl, k) => {
        if (k === exceptKey) return;
        ctl.forceHide();
      });
    }
    function rebindInfo() {
      infoControllers.forEach(ctl => ctl.forceHide());
      infoControllers.clear();
      pinnedKey = null;
      activeInfo.clear();
      clearConnections();
      root.querySelectorAll("[data-card]").forEach(card => {
        const key = card.dataset.card;
        const btn = card.querySelector("[data-info-btn]");
        const main = card.querySelector("[data-card-main]");
        const info = card.querySelector("[data-info]");
        if (!btn || !main || !info) return;
        const ctl = {
          pinned: false,
          show() {
            hideAll(key);
            main.hidden = true; info.hidden = false; btn.setAttribute("aria-pressed", "true");
            activeInfo.clear(); activeInfo.add(key); drawConnections();
          },
          hide() {
            if (ctl.pinned) return;
            main.hidden = false; info.hidden = true; btn.setAttribute("aria-pressed", "false");
            if (activeInfo.has(key)) { activeInfo.delete(key); drawConnections(); }
          },
          unpinHide() {
            ctl.pinned = false; if (pinnedKey === key) pinnedKey = null;
            main.hidden = false; info.hidden = true; btn.setAttribute("aria-pressed", "false");
            if (activeInfo.has(key)) { activeInfo.delete(key); drawConnections(); }
          },
          forceHide() {
            ctl.pinned = false; if (pinnedKey === key) pinnedKey = null;
            main.hidden = false; info.hidden = true; btn.setAttribute("aria-pressed", "false");
            activeInfo.delete(key);
          }
        };
        infoControllers.set(key, ctl);
        btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") ctl.show(); });
        btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") ctl.hide(); });
        btn.addEventListener("focus", () => { if (!ctl.pinned) ctl.show(); });
        btn.addEventListener("blur", () => { if (!ctl.pinned) ctl.hide(); });
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          if (ctl.pinned) { ctl.unpinHide(); }
          else { ctl.pinned = true; pinnedKey = key; ctl.show(); }
        });
      });
    }
    const charts = window.PlanetMini.charts;
    let chartHosts = [];
    let currentState = null;
    let pendingFrame = 0;
    function draw() { pendingFrame = 0; if (!currentState) return; chartHosts.forEach(host => charts.draw(host, currentState)); }
    function scheduleDraw() { if (pendingFrame) return; pendingFrame = window.requestAnimationFrame(draw); }
    const observer = "ResizeObserver" in window ? new ResizeObserver(scheduleDraw) : null;
    if (!observer) window.addEventListener("resize", scheduleDraw);
    function bindChartHosts() {
      if (observer) chartHosts.forEach(host => observer.unobserve(host));
      chartHosts = Array.from(root.querySelectorAll("[data-card-chart]"));
      chartHosts.forEach(host => observer ? observer.observe(host) : null);
    }

    // Remount a different card set (screen) into the same grid.
    function mountSet(setKey) {
      const sets = (cardContent && cardContent.sets) || {};
      currentSet = sets[setKey] ? setKey : defaultSet;
      root.dataset.screen = currentSet;
      cardContent.mount(root, currentSet);
      applyInfo();
      rebindInfo();
      bindChartHosts();
      if (currentState) renderMetrics(root, currentState.year);
      scheduleDraw();
      refreshConnections();
    }

    function update(state) { currentState = state; renderMetrics(root, state.year); scheduleDraw(); }
    update.refreshLang = function() { cardContent.updateLang(root); applyInfo(); if (currentState) renderMetrics(root, currentState.year); scheduleDraw(); };
    update.refreshConnections = refreshConnections;
    update.setScreen = function(setKey) { mountSet(setKey); };
    update.getScreen = function() { return currentSet; };
    mountSet(defaultSet);
    return update;
  }

  window.PlanetMini = window.PlanetMini || {};
  window.PlanetMini.cards = { init, getInfoContent };
})();
