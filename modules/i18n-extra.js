(function () {
  "use strict";

  // Combined-project additions on top of modules/i18n.js (cards dictionary).
  const extra = {
    en: {
      "page.title": "Planet · dashboard and globe",
      "h1": "Planet · mini dashboard",
      "footer.right": "Combined dashboard + globe build",

      "screen.globe": "Globe",
      "screen.pollution": "Pollution",

      "setting.sectionCards": "Cards",
      "setting.sectionMix": "Mix with globe",
      "setting.mode.globe": "(globe)",
      "setting.mode.mix": "(mix)",
      "setting.sectionGlobe": "Globe",
      "setting.sectionMeteors": "Meteors",
      "setting.mixGlobe": "Show globe in Ecology, Economy, Biology and Pollution (mix)",
      "setting.mixGlobe.hint": "Globe takes ~1/5 of the screen on the right; enlarged it covers cards on the left and goes off-screen right.",
      "setting.theme": "Globe theme",
      "setting.theme.aria": "Visual theme of the planet",
      "setting.autoRotateSpeed": "Rotation speed",
      "setting.captionOffsetGlobe": "Caption height (globe)",
      "setting.captionOffsetMix": "Caption height (mix)",
      "setting.atmosphere": "Atmosphere",
      "setting.density": "City density",
      "setting.hue": "City hue",
      "setting.citySize": "City size",
      "setting.landHue": "Land hue",
      "setting.forest": "Forest cover",
      "setting.forestHue": "Forest hue",
      "setting.extinctions": "Extinct species",
      "setting.civilizations": "Civilization milestones",
      "setting.extinctionCross": "Cross before species",
      "setting.listPushUp": "New items push earlier ones up",
      "setting.listCeiling": "Raise list ceiling",
      "setting.extinctionHold": "Label display time",
      "setting.civEditor": "Civilization events list",
      "setting.civEditor.aria": "Civilization events, one per line: year | name",
      "setting.civEditor.hint":
        "One event per line: year | name. " +
        "Year is an integer, negative = BCE (astronomical numbering: 1 BCE = 0, 10 000 BCE = −9999). " +
        "The date in the event text is not shown. # is a comment. " +
        "Fix an event — edit the line; add — new line; remove — delete the line. " +
        "Sorted by year automatically. Saved in the browser.",
      "setting.civEditor.apply": "Apply list",
      "setting.civEditor.reset": "Reset to default",
      "setting.meteorSpeed": "Meteor approach speed",
      "setting.meteorTrail": "Meteor trail opacity",
      "setting.meteorWave": "Shock wave speed",
      "setting.meteorScale": "Show meteors",
      "setting.meteorScale.aria": "Minimum meteorite event scale",
      "setting.meteorScale.all": "All events",
      "setting.meteorScale.kt10": "From ~10 kt",
      "setting.meteorScale.kt100": "From ~100 kt",
      "setting.meteorScale.mt1": "From ~1 Mt",
      "setting.note": "Forest: approximation from HYDE 3.2 anthromes (forest/woodland classes), 10 000 BCE — 2015, extrapolated to 2026. City dots grow and darken with population. Settings are saved in the browser.",
      "setting.save": "Save settings",
      "admin.open": "Admin: card & info texts",
      "admin.aria": "Admin texts",
      "admin.title": "Admin · texts",
      "admin.hint": "Edit texts. Saved in browser, overrides defaults. Empty = default.",
      "admin.filter": "Filter…",
      "admin.save": "Save",
      "admin.reset": "Reset all",
      "admin.lists": "Lists: species + milestones",
      "admin.mode.main": "Main",
      "admin.mode.lists": "Species + milestones",
      "admin.mode.info": "Info",
      "admin.lists.hint": "One per line. Civilizations: year | name. Extinctions: year | name | nameEn (nameEn optional). # = comment. Sorted by year.",
      "admin.lists.civ": "Civilization milestones",
      "admin.lists.ext": "Extinct species",
      "setting.reset": "Reset",
      "unit.seconds.short": "s",

      // globe-app strings
      "globe.slice": "Slice:",
      "globe.forest": "forest:",
      "globe.noData": "no data",
      "globe.mapNotLoaded": "map failed to load",
      "globe.noCities": "no cities",
      "globe.populationSum.title": "Sum of population of cities in view:",
      "globe.city.one": "city",
      "globe.city.many": "cities",
      "globe.city.many.ru.2-4": "cities",
      "globe.source.un": "UN · WUP 2025",
      "globe.source.reba": "Reba et al. · historical estimate",
      "globe.lastEstimate": "last estimate:",
      "globe.popover.close": "Close",
      "globe.info.sources.aria": "Data sources",
      "globe.info.title": "DATA SOURCES",
      "globe.info.panel.aria": "Data sources",
      "globe.info.cities.title": "Cities and population",
      "globe.info.cities.body": "Reba, Reitsma & Seto 2016; UN WUP 2025.",
      "globe.info.ice.title": "Ice and sea level",
      "globe.info.ice.body": "ICE-6G_C / Peltier et al.; Lambeck et al. 2014.",
      "globe.info.forest.title": "Forest cover",
      "globe.info.forest.body": "HYDE 3.2 / Ellis et al. 2010 (anthromes, woodland classes).",
      "globe.info.extinctions.title": "Extinctions",
      "globe.info.extinctions.body": "Synthesis of paleo/historical sources (see project data).",
      
      
      "globe.canvas.aria": "Earth globe with coastlines, ice sheet and sea level of the selected year",
      "globe.extinctions.aria": "Extinct species and meteorite events",
      "globe.civilizations.aria": "Key civilization events",

      // ice popover
      "globe.ice.title": "Ice sheet · ICE-6G_C",
      "globe.ice.body": "The blue mask marks the modelled ice cover. The globe switches to the nearest of six available slices; intermediate ice area is not interpolated.",
      "globe.ice.slice": "Slice:",
      "globe.ice.near1950": "around 1950",
      "globe.ice.ka": "thousand years before present",
      "globe.seaLevel": "sea level ≈",
      "globe.seaLevel.unit": "m",

      // civilization editor statuses
      "civEvents.status.count": "Events:",
      "civEvents.status.applied": "Applied. Events:",
      "civEvents.status.reset": "Reset to default list (data/civilizations.js). Events:",

      // meteors
      "meteor.name": "Meteorite",

      // timeline start label carried over
      "timeline.start10k": "10k BCE"
    },
    ru: {
      "page.title": "Планета · дашборд и глобус",
      "h1": "Планета · мини-дашборд",
      "footer.right": "Объединённая сборка: дашборд + глобус",

      "screen.globe": "Глобус",
      "screen.pollution": "Загрязнение",

      "setting.sectionCards": "Карточки",
      "setting.sectionMix": "Режим mix с глобусом",
      "setting.mode.globe": "(глобус)",
      "setting.mode.mix": "(mix)",
      "setting.sectionGlobe": "Глобус",
      "setting.sectionMeteors": "Метеориты",
      "setting.mixGlobe": "Показывать глобус в режимах «Экология», «Экономика», «Биология» и «Загрязнение» (mix)",
      "setting.mixGlobe.hint": "Глобусу выделяется ~1/5 экрана справа; при увеличении он перекрывает карточки слева и уходит за правый край.",
      "setting.theme": "Тема глобуса",
      "setting.theme.aria": "Визуальная тема самой планеты",
      "setting.autoRotateSpeed": "Скорость вращения",
      "setting.captionOffsetGlobe": "Высота подписи (globe)",
      "setting.captionOffsetMix": "Высота подписи (mix)",
      "setting.atmosphere": "Атмосфера",
      "setting.density": "Плотность населения",
      "setting.hue": "Оттенок точек",
      "setting.citySize": "Размер городов",
      "setting.landHue": "Оттенок суши",
      "setting.forest": "Лесной покров",
      "setting.forestHue": "Оттенок леса",
      "setting.extinctions": "Вымершие виды",
      "setting.civilizations": "Цивилизационные вехи",
      "setting.extinctionCross": "Крестик перед видом",
      "setting.listPushUp": "Новые надписи выталкивают предыдущие вверх",
      "setting.listCeiling": "Поднять потолок списков",
      "setting.extinctionHold": "Время показа подписей",
      "setting.civEditor": "Список цивилизационных событий",
      "setting.civEditor.aria": "Список цивилизационных событий, по одному на строку: год | название",
      "setting.civEditor.hint":
        "По одному событию на строку: год | название. " +
        "Год — целое число, отрицательное = до н.э. (астрономическая нумерация: 1 до н.э. = 0, 10 000 до н.э. = −9999). " +
        "Дата в тексте события не показывается. # — комментарий. " +
        "Исправить событие — поправить строку; добавить — новая строка; удалить — убрать строку. " +
        "Порядок сортируется по году автоматически. Изменения сохраняются в браузере.",
      "setting.civEditor.apply": "Применить список",
      "setting.civEditor.reset": "Сбросить к стандартному",
      "setting.meteorSpeed": "Скорость подлёта метеора",
      "setting.meteorTrail": "Прозрачность следа метеора",
      "setting.meteorWave": "Скорость ударной волны",
      "setting.meteorScale": "Показывать метеоры",
      "setting.meteorScale.aria": "Минимальный масштаб метеоритных событий",
      "setting.meteorScale.all": "Все события",
      "setting.meteorScale.kt10": "От ~10 кт",
      "setting.meteorScale.kt100": "От ~100 кт",
      "setting.meteorScale.mt1": "От ~1 Мт",
      "setting.note": "Лес: аппроксимация по HYDE 3.2 anthromes (классы лесов/woodland), 10 000 до н. э. — 2015, экстраполяция до 2026. Точки темнеют и растут с населением. Настройки сохраняются в браузере.",
      "setting.save": "Сохранить настройки",
      "admin.open": "Админка текстов карточек и info",
      "admin.aria": "Админка текстов",
      "admin.title": "Админка · тексты",
      "admin.hint": "Редактируйте тексты. Сохраняется в браузере, переопределяет умолчания. Пусто = умолчание.",
      "admin.filter": "Фильтр…",
      "admin.save": "Сохранить",
      "admin.reset": "Сбросить всё",
      "admin.lists": "Списки: виды + вехи",
      "admin.mode.main": "Основное",
      "admin.mode.lists": "Виды + вехи",
      "admin.mode.info": "Info",
      "admin.lists.hint": "По одному в строке. Вехи: год | название. Виды: год | название | название EN (необязательно). # — комментарий. Сортируется по году.",
      "admin.lists.civ": "Цивилизационные вехи",
      "admin.lists.ext": "Вымершие виды",
      "setting.reset": "Сбросить",
      "unit.seconds.short": "с",

      // globe-app strings
      "globe.slice": "Срез:",
      "globe.forest": "лес:",
      "globe.noData": "нет данных",
      "globe.mapNotLoaded": "карта не загрузилась",
      "globe.noCities": "городов нет",
      "globe.populationSum.title": "Сумма населения городов в выборке:",
      "globe.city.one": "город",
      "globe.city.many": "городов",
      "globe.city.many.ru.2-4": "города",
      "globe.source.un": "ООН · WUP 2025",
      "globe.source.reba": "Reba et al. · историческая оценка",
      "globe.lastEstimate": "последняя оценка:",
      "globe.popover.close": "Закрыть",
      "globe.info.sources.aria": "Информация об источниках данных",
      "globe.info.title": "ИСТОЧНИКИ ДАННЫХ",
      "globe.info.panel.aria": "Источники данных",
      "globe.info.cities.title": "Города и население",
      "globe.info.cities.body": "Reba, Reitsma & Seto 2016; UN WUP 2025.",
      "globe.info.ice.title": "Лед и уровень моря",
      "globe.info.ice.body": "ICE-6G_C / Peltier et al.; Lambeck et al. 2014.",
      "globe.info.forest.title": "Лесной покров",
      "globe.info.forest.body": "HYDE 3.2 / Ellis et al. 2010 (anthromes, классы woodland).",
      "globe.info.extinctions.title": "Вымирания",
      "globe.info.extinctions.body": "Сводные палео/исторические источники (см. данные проекта).",
      
      
      "globe.canvas.aria": "Глобус Земли с берегами, ледниковым щитом и уровнем моря выбранного года",
      "globe.extinctions.aria": "Вымершие виды и метеоритные события",
      "globe.civilizations.aria": "Ключевые цивилизационные события",

      // ice popover
      "globe.ice.title": "Ледниковый щит · ICE-6G_C",
      "globe.ice.body": "Голубая маска отмечает модельный покров льда. Глобус переключает ближайший из шести доступных срезов; промежуточная площадь льда не интерполируется.",
      "globe.ice.slice": "Срез:",
      "globe.ice.near1950": "около 1950 года",
      "globe.ice.ka": "тыс. лет до настоящего",
      "globe.seaLevel": "уровень моря ≈",
      "globe.seaLevel.unit": "м",

      // civilization editor statuses
      "civEvents.status.count": "Событий:",
      "civEvents.status.applied": "Применено. Событий:",
      "civEvents.status.reset": "Сброс к стандартному списку (data/civilizations.js). Событий:",

      // meteors
      "meteor.name": "Метеорит",

      // timeline start label carried over
      "timeline.start10k": "10k до н. э."
    }
  };

  const i18n = window.PlanetMini && window.PlanetMini.i18n;
  if (i18n && i18n.dict) {
    Object.keys(extra).forEach(lang => {
      i18n.dict[lang] = i18n.dict[lang] || {};
      Object.keys(extra[lang]).forEach(key => {
        if (i18n.dict[lang][key] === undefined) i18n.dict[lang][key] = extra[lang][key];
      });
    });
  }

  // (3.2) combined footer — override base cards-only text
  if (i18n && i18n.dict) {
    i18n.dict.en["footer.right"] = "Combined dashboard + globe build";
    i18n.dict.ru["footer.right"] = "Объединённая сборка: дашборд + глобус";
  }
})();

// Biology section + avatar upload additions (ported from Planet-cards-only-experiment)
(function () {
  const extra = {
  "en": {
    "screen.biology": "Biology",
    "admin.clear": "Clear",
    "coralBleaching.label": "Global reef area exposed to bleaching-level heat stress",
    "coralBleaching.aria": "Coral reef bleaching-level heat stress distribution",
    "coralBleaching.stressed": "Heat stress / bleaching",
    "coralBleaching.stable": "No bleaching-level heat stress",
    "extinctSpecies.aria": "Recorded extinct and extinct in the wild species since 1500",
    "extinctSpecies.group.all": "All species",
    "extinctSpecies.group.molluscs": "Molluscs",
    "extinctSpecies.group.birds": "Birds",
    "extinctSpecies.group.plants": "Plants",
    "extinctSpecies.group.fishes": "Fishes",
    "extinctSpecies.group.mammals": "Mammals",
    "extinctSpecies.group.insects": "Insects",
    "extinctSpecies.group.amphibians": "Amphibians",
    "extinctSpecies.group.reptiles": "Reptiles",
    "extinctSpecies.group.others": "Others",
    "extinctionRate.legend.aria": "Extinction rate",
    "megafaunaAbundance.legend.aria": "Large animal abundance",
    "wildMammalBiomass.legend.aria": "Wild mammal biomass",
    "marineFoodWeb.legend.aria": "Marine animals and the food chain",
    "livingLongLived.aria": "Living long-lived organisms",
    "card.coralBleaching.title": "Coral bleaching",
    "card.extinctSpecies.title": "Species extinctions since 1500",
    "card.extinctionRate.title": "Extinction rate",
    "card.megafaunaAbundance.title": "Large animal abundance",
    "card.wildMammalBiomass.title": "Wild mammal biomass",
    "card.marineFoodWeb.title": "Marine animals and the food chain",
    "card.livingLongLived.title": "Living long-lived organisms",
    "card.coralBleaching.code": "BIOLOGY · 03",
    "card.extinctSpecies.code": "BIOLOGY · 04",
    "card.extinctionRate.code": "BIOLOGY · 05",
    "card.megafaunaAbundance.code": "BIOLOGY · 06",
    "card.wildMammalBiomass.code": "BIOLOGY · 07",
    "card.marineFoodWeb.code": "BIOLOGY · 08",
    "card.livingLongLived.code": "BIOLOGY · 09",
    "setting.sectionAvatars": "Avatars (living long-lived)",
    "setting.avatar.hint": "Upload an image for each organism. Saved in the browser. Empty = bundled default.",
    "setting.avatar.upload": "Upload",
    "setting.avatar.clear": "Clear"
  },
  "ru": {
    "screen.biology": "Биология",
    "admin.clear": "Очистить",
    "coralBleaching.label": "Доля площади рифов под тепловым стрессом обесцвечивания",
    "coralBleaching.aria": "Распределение теплового стресса обесцвечивания коралловых рифов",
    "coralBleaching.stressed": "Тепловой стресс / обесцвечивание",
    "coralBleaching.stable": "Без теплового стресса обесцвечивания",
    "extinctSpecies.aria": "Зарегистрированные исчезнувшие виды и виды, исчезнувшие в дикой природе, с 1500 года",
    "extinctSpecies.group.all": "Все виды",
    "extinctSpecies.group.molluscs": "Моллюски",
    "extinctSpecies.group.birds": "Птицы",
    "extinctSpecies.group.plants": "Растения",
    "extinctSpecies.group.fishes": "Рыбы",
    "extinctSpecies.group.mammals": "Млекопитающие",
    "extinctSpecies.group.insects": "Насекомые",
    "extinctSpecies.group.amphibians": "Земноводные",
    "extinctSpecies.group.reptiles": "Пресмыкающиеся",
    "extinctSpecies.group.others": "Прочие",
    "extinctionRate.legend.aria": "Скорость вымирания видов",
    "megafaunaAbundance.legend.aria": "Численность крупных животных",
    "wildMammalBiomass.legend.aria": "Биомасса диких млекопитающих",
    "marineFoodWeb.legend.aria": "Морские животные и пищевая цепь",
    "livingLongLived.aria": "Ныне живущие долгожители",
    "card.coralBleaching.title": "Обесцвечивание кораллов",
    "card.extinctSpecies.title": "Исчезновение видов с 1500 г.",
    "card.extinctionRate.title": "Скорость вымирания видов",
    "card.megafaunaAbundance.title": "Численность крупных животных",
    "card.wildMammalBiomass.title": "Биомасса диких млекопитающих",
    "card.marineFoodWeb.title": "Морские животные и пищевая цепь",
    "card.livingLongLived.title": "Ныне живущие долгожители",
    "card.coralBleaching.code": "BIOLOGY · 03",
    "card.extinctSpecies.code": "BIOLOGY · 04",
    "card.extinctionRate.code": "BIOLOGY · 05",
    "card.megafaunaAbundance.code": "BIOLOGY · 06",
    "card.wildMammalBiomass.code": "BIOLOGY · 07",
    "card.marineFoodWeb.code": "BIOLOGY · 08",
    "card.livingLongLived.code": "BIOLOGY · 09",
    "setting.sectionAvatars": "Аватарки (долгожители)",
    "setting.avatar.hint": "Загрузите изображение для каждого организма. Сохраняется в браузере. Пусто = встроенное по умолчанию.",
    "setting.avatar.upload": "Загрузить",
    "setting.avatar.clear": "Очистить"
  }
};
  const i18n = window.PlanetMini && window.PlanetMini.i18n;
  if (i18n && i18n.dict) {
    Object.keys(extra).forEach(lang => {
      i18n.dict[lang] = i18n.dict[lang] || {};
      Object.keys(extra[lang]).forEach(key => {
        if (i18n.dict[lang][key] === undefined) i18n.dict[lang][key] = extra[lang][key];
      });
    });
  }
})();
