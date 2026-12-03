(function () {
  "use strict";

  // Largest / notable meteoritic events, 12,000 BCE – present.
  // year: app format (1 BCE = 0, 2 BCE = -1, CE year as-is).
  // energy: display label; mt: rough TNT equivalent for visual sizing (null when unknown).
  // kind: airburst | impact | field
  window.METEOR_DATA = [
    { id: "tunguska",    name: "Тунгуска",           year: 1908, lat: 60.886,  lon: 101.894,  energy: "4–15 Мт",   mt: 10,    kind: "airburst", note: "Воздушный взрыв, кратера нет" },
    { id: "chelyabinsk", name: "Челябинск",          year: 2013, lat: 54.445,  lon: 61.397,   energy: "≈440 кт",   mt: 0.44,  kind: "airburst", note: "Разрушение в атмосфере" },
    { id: "sikhote",     name: "Сихотэ-Алинь",       year: 1947, lat: 46.16,   lon: 134.653,  energy: "≈10 кт",    mt: 0.01,  kind: "field",    note: "Железный метеоритный дождь" },
    { id: "campo",       name: "Кампо-дель-Сьело",   year: -1999, lat: -27.61, lon: -61.681,  energy: "≈200–350 кт", mt: 0.275, kind: "field", note: "Поле столкновений, оценка модельная" },
    { id: "kaali",       name: "Каали",              year: -1499, lat: 58.373,  lon: 22.669,   energy: "неск. кт–десятки кт", mt: 0.02, kind: "field", note: "9 кратеров, датировка/энергия спорные" },
    { id: "henbury",     name: "Хенбери",            year: -2249, lat: -24.572, lon: 133.148,  energy: "≈10 кт (крупнейший)", mt: 0.01, kind: "field", note: "13 кратеров, оценка ориентировочная" },
    { id: "morasko",     name: "Моравско",           year: -2999, lat: 52.49,   lon: 16.897,   energy: "7–9 кт",    mt: 0.008, kind: "field",    note: "7–8 кратеров" },
    { id: "kamil",       name: "Камиль",             year: -1999, lat: 22.018,  lon: 26.088,   energy: "неизвестно", mt: null, kind: "impact",   note: "Кратер 45 м, радиальные выбросы" },
    { id: "boxhole",     name: "Боксхол",            year: -2999, lat: -22.613, lon: 135.195,  energy: "неизвестно", mt: null, kind: "impact",   note: "Кратер ~170 м, возраст спорный" },
    { id: "macha",       name: "Мача",               year: -5314, lat: 60.085,  lon: 117.654,  energy: "неизвестно", mt: null, kind: "field",    note: "5 структур, 7315±80 лет назад" },
    { id: "whitecourt",  name: "Уайткорт",           year: 900,   lat: 53.999,  lon: -115.598, energy: "неизвестно", mt: null, kind: "impact",   note: "Кратер ~36 м, ~1100 лет назад" },
    { id: "haviland",    name: "Хавиленд",           year: 1825,  lat: 37.583,  lon: -99.164,  energy: "неизвестно", mt: null, kind: "impact",   note: "Кратер ~15 м" },
    { id: "wabar",       name: "Вабар",              year: 1863,  lat: 21.499,  lon: 50.469,   energy: "неизвестно", mt: null, kind: "field",    note: "5 кратеров, датировка спорная" },
    { id: "2008tc3",     name: "2008 TC₃",           year: 2008,  lat: 20.793,  lon: 32.14,    energy: "≈1 кт",     mt: 0.001, kind: "airburst", note: "Обнаружен до входа в атмосферу" },
    { id: "2023cx1",     name: "2023 CX₁",           year: 2023,  lat: 49.919,  lon: 0.147,    energy: "неизвестно", mt: null, kind: "airburst",  note: "Точка входа 100 км, не точка взрыва" }
  ];
})();
