(function () {
  "use strict";

  // Key civilization/culture/technology milestones.
  // Calendar years: BCE negative in astronomical numbering used by the app
  // (1 BCE = 0, 2 BCE = -1, 12000 BCE = -11999). CE years are positive.
  // `year` is the trigger year for display; ranges use their start;
  // centuries use the first year of the (range of) century; "ок." approximates.
  // `label` contains the event name only — dates are intentionally omitted
  // from the displayed text (the timeline and current-year readout show time).
  // Bilingual: `label` (ru) + `labelEn`.
  // List is sorted chronologically by `year`.
  const EVENTS = [
  {
    "id": "natufian",
    "year": -11999,
    "label": "Оседлые общины натуфийцев",
    "labelEn": "Sedentary Natufian communities"
  },
  {
    "id": "jomon",
    "year": -11999,
    "label": "Керамика культуры Дзёмон",
    "labelEn": "Jomon culture pottery"
  },
  {
    "id": "jericho",
    "year": -10499,
    "label": "Иерихон — одно из древнейших поселений",
    "labelEn": "Jericho — one of the oldest settlements"
  },
  {
    "id": "agriculture",
    "year": -9999,
    "label": "Земледелие в Передней Азии",
    "labelEn": "Agriculture in the Near East"
  },
  {
    "id": "gobekli",
    "year": -9599,
    "label": "Гёбекли-Тепе — храмовый комплекс",
    "labelEn": "Göbekli Tepe — temple complex"
  },
  {
    "id": "catalhoyuk",
    "year": -7399,
    "label": "Чатал-Хююк — крупное поселение Анатолии",
    "labelEn": "Çatalhöyük — large Anatolian settlement"
  },
  {
    "id": "maize",
    "year": -6999,
    "label": "Одомашнивание кукурузы в Мексике",
    "labelEn": "Domestication of maize in Mexico"
  },
  {
    "id": "rice",
    "year": -6699,
    "label": "Посев риса в долине Янцзы",
    "labelEn": "Rice cultivation in the Yangtze valley"
  },
  {
    "id": "sahara-pastoralism",
    "year": -5999,
    "label": "Скотоводство в Сахаре",
    "labelEn": "Pastoralism in the Sahara"
  },
  {
    "id": "wine",
    "year": -5999,
    "label": "Виноделие в Грузии",
    "labelEn": "Winemaking in Georgia"
  },
  {
    "id": "central-europe-farming",
    "year": -5499,
    "label": "Земледелие в Центральной Европе",
    "labelEn": "Agriculture in Central Europe"
  },
  {
    "id": "bananas",
    "year": -4999,
    "label": "Выращивание бананов в Новой Гвинее",
    "labelEn": "Banana cultivation in New Guinea"
  },
  {
    "id": "copper",
    "year": -4999,
    "label": "Плавка меди на Балканах",
    "labelEn": "Copper smelting on the Balkans"
  },
  {
    "id": "yangshao",
    "year": -4999,
    "label": "Земледельческая культура Яншао",
    "labelEn": "Yangshao agrarian culture"
  },
  {
    "id": "cucuteni",
    "year": -4799,
    "label": "Кукутень-Триполье — поселения Европы",
    "labelEn": "Cucuteni-Trypillia settlements of Europe"
  },
  {
    "id": "varna-gold",
    "year": -4599,
    "label": "Обработка золота в Варне",
    "labelEn": "Goldworking at Varna"
  },
  {
    "id": "uruk",
    "year": -3999,
    "label": "Урук — рост крупных городов",
    "labelEn": "Uruk — rise of large cities"
  },
  {
    "id": "bronze-wheel",
    "year": -3499,
    "label": "Бронзовая металлургия и колесный транспорт",
    "labelEn": "Bronze metallurgy and wheeled transport"
  },
  {
    "id": "writing",
    "year": -3299,
    "label": "Письменность в Месопотамии",
    "labelEn": "Writing in Mesopotamia"
  },
  {
    "id": "aegean-palaces",
    "year": -3199,
    "label": "Эгейские дворцовые культуры",
    "labelEn": "Aegean palace cultures"
  },
  {
    "id": "egypt-kingdom",
    "year": -3099,
    "label": "Объединение Египта",
    "labelEn": "Unification of Egypt"
  },
  {
    "id": "bantu",
    "year": -2999,
    "label": "Народы банту в Африке",
    "labelEn": "Bantu peoples in Africa"
  },
  {
    "id": "caral",
    "year": -2999,
    "label": "Караль-Супе — первые города Анд",
    "labelEn": "Caral-Supe — first Andean cities"
  },
  {
    "id": "stonehenge",
    "year": -2999,
    "label": "Строительство Стоунхенджа",
    "labelEn": "Construction of Stonehenge"
  },
  {
    "id": "indus",
    "year": -2599,
    "label": "Индская цивилизация",
    "labelEn": "Indus Valley civilization"
  },
  {
    "id": "giza",
    "year": -2559,
    "label": "Строительство пирамиды Хуфу",
    "labelEn": "Construction of Khufu's pyramid"
  },
  {
    "id": "shang",
    "year": -1599,
    "label": "Государство Шан",
    "labelEn": "Shang kingdom"
  },
  {
    "id": "lapita",
    "year": -1599,
    "label": "Культура Лапита — заселение Океании",
    "labelEn": "Lapita culture — settlement of Oceania"
  },
  {
    "id": "olmec",
    "year": -1499,
    "label": "Ольмеки — города Мезоамерики",
    "labelEn": "Olmecs — cities of Mesoamerica"
  },
  {
    "id": "phoenician",
    "year": -1199,
    "label": "Финикийская морская торговля",
    "labelEn": "Phoenician maritime trade"
  },
  {
    "id": "iron",
    "year": -1199,
    "label": "Распространение железных орудий",
    "labelEn": "Spread of iron tools"
  },
  {
    "id": "greek-city-states",
    "year": -799,
    "label": "Греческие города-государства",
    "labelEn": "Greek city-states"
  },
  {
    "id": "axial-age",
    "year": -799,
    "label": "Философские школы Греции, Индии и Китая",
    "labelEn": "Philosophical schools of Greece, India and China"
  },
  {
    "id": "persia",
    "year": -549,
    "label": "Персидская империя",
    "labelEn": "Persian Empire"
  },
  {
    "id": "rome-republic",
    "year": -508,
    "label": "Римская республика",
    "labelEn": "Roman Republic"
  },
  {
    "id": "maurya",
    "year": -321,
    "label": "Империя Маурьев в Индии",
    "labelEn": "Mauryan Empire in India"
  },
  {
    "id": "han",
    "year": -205,
    "label": "Объединение Китая",
    "labelEn": "Unification of China"
  },
  {
    "id": "rome",
    "year": -26,
    "label": "Римская империя",
    "labelEn": "Roman Empire"
  },
  {
    "id": "aksum",
    "year": 1,
    "label": "Аксумское царство в Восточной Африке",
    "labelEn": "Kingdom of Aksum in East Africa"
  },
  {
    "id": "maya",
    "year": 250,
    "label": "Расцвет городов майя",
    "labelEn": "Flourishing of Maya cities"
  },
  {
    "id": "wari-tiwanaku",
    "year": 500,
    "label": "Города Вари и Тиуанако в Андах",
    "labelEn": "Wari and Tiwanaku cities in the Andes"
  },
  {
    "id": "islamic",
    "year": 632,
    "label": "Исламский халифат",
    "labelEn": "Islamic Caliphate"
  },
  {
    "id": "srivijaya",
    "year": 650,
    "label": "Шривиджая — морская держава Азии",
    "labelEn": "Srivijaya — maritime power of Asia"
  },
  {
    "id": "khmer",
    "year": 802,
    "label": "Кхмерская империя",
    "labelEn": "Khmer Empire"
  },
  {
    "id": "diamond-sutra",
    "year": 868,
    "label": "Печатание «Алмазной сутры» в Китае",
    "labelEn": "Printing of the Diamond Sutra in China"
  },
  {
    "id": "zimbabwe",
    "year": 1001,
    "label": "Великий Зимбабве",
    "labelEn": "Great Zimbabwe"
  },
  {
    "id": "cahokia",
    "year": 1050,
    "label": "Города Кахокия в Северной Америке",
    "labelEn": "Cahokia cities in North America"
  },
  {
    "id": "mongol",
    "year": 1206,
    "label": "Объединение монгольских племён",
    "labelEn": "Unification of Mongol tribes"
  },
  {
    "id": "mali",
    "year": 1235,
    "label": "Империя Мали в Западной Африке",
    "labelEn": "Mali Empire in West Africa"
  },
  {
    "id": "renaissance",
    "year": 1301,
    "label": "Возрождение в Европе",
    "labelEn": "Renaissance in Europe"
  },
  {
    "id": "tenochtitlan",
    "year": 1325,
    "label": "Теночтитлан — столица ацтеков",
    "labelEn": "Tenochtitlan — capital of the Aztecs"
  },
  {
    "id": "inca",
    "year": 1438,
    "label": "Расширение империи инков",
    "labelEn": "Expansion of the Inca Empire"
  },
  {
    "id": "printing",
    "year": 1450,
    "label": "Печатный станок в Европе",
    "labelEn": "Printing press in Europe"
  },
  {
    "id": "copernicus",
    "year": 1543,
    "label": "Новая модель Солнечной системы Коперника",
    "labelEn": "Copernicus's new model of the Solar System"
  },
  {
    "id": "newcomen",
    "year": 1712,
    "label": "Паровая машина Ньюкомена",
    "labelEn": "Newcomen steam engine"
  },
  {
    "id": "industrial",
    "year": 1760,
    "label": "Промышленная революция — фабрики и паровые машины",
    "labelEn": "Industrial Revolution — factories and steam engines"
  },
  {
    "id": "jacobi-motor",
    "year": 1834,
    "label": "Электродвигатель Якоби",
    "labelEn": "Jacobi electric motor"
  },
  {
    "id": "electrification",
    "year": 1837,
    "label": "Телеграф, телефон и электросети",
    "labelEn": "Telegraph, telephone and electric grids"
  },
  {
    "id": "steel",
    "year": 1856,
    "label": "Массовое производство стали",
    "labelEn": "Mass production of steel"
  },
  {
    "id": "otto-engine",
    "year": 1876,
    "label": "Четырёхтактный двигатель Отто",
    "labelEn": "Otto four-stroke engine"
  },
  {
    "id": "benz-car",
    "year": 1886,
    "label": "Автомобиль Бенца",
    "labelEn": "Benz automobile"
  },
  {
    "id": "airplane",
    "year": 1903,
    "label": "Полёт самолёта",
    "labelEn": "First airplane flight"
  },
  {
    "id": "haber-bosch",
    "year": 1913,
    "label": "Синтез аммиака — азотные удобрения",
    "labelEn": "Ammonia synthesis — nitrogen fertilizers"
  },
  {
    "id": "penicillin",
    "year": 1928,
    "label": "Открытие пенициллина — антибиотика",
    "labelEn": "Discovery of penicillin — antibiotics"
  },
  {
    "id": "z3",
    "year": 1941,
    "label": "Z3 — Программируемый компьютер",
    "labelEn": "Z3 — programmable computer"
  },
  {
    "id": "atomic-tests",
    "year": 1945,
    "label": "Испытания атомного оружия",
    "labelEn": "Atomic weapons tests"
  },
  {
    "id": "transistor",
    "year": 1947,
    "label": "Изобретение транзистора",
    "labelEn": "Invention of the transistor"
  },
  {
    "id": "dna",
    "year": 1953,
    "label": "Раскрытие структуры ДНК",
    "labelEn": "Structure of DNA discovered"
  },
  {
    "id": "sputnik",
    "year": 1957,
    "label": "Спутник-1 — первый искусственный спутник",
    "labelEn": "Sputnik 1 — first artificial satellite"
  },
  {
    "id": "moon-landing",
    "year": 1969,
    "label": "Высадка на Луну",
    "labelEn": "Moon landing"
  },
  {
    "id": "microprocessor",
    "year": 1971,
    "label": "Микропроцессор",
    "labelEn": "Microprocessor"
  },
  {
    "id": "earth-observation",
    "year": 1972,
    "label": "Начало спутникового наблюдения Земли",
    "labelEn": "Start of satellite Earth observation"
  },
  {
    "id": "smallpox",
    "year": 1980,
    "label": "Искоренение оспы",
    "labelEn": "Smallpox eradication"
  },
  {
    "id": "personal-computers",
    "year": 1981,
    "label": "Распространение персональных компьютеров",
    "labelEn": "Spread of personal computers"
  },
  {
    "id": "www",
    "year": 1989,
    "label": "Всемирная паутина",
    "labelEn": "World Wide Web"
  },
  {
    "id": "smartphones",
    "year": 2007,
    "label": "Распространение смартфонов",
    "labelEn": "Spread of smartphones"
  },
  {
    "id": "gen-ai",
    "year": 2022,
    "label": "Генеративный ИИ",
    "labelEn": "Generative AI"
  }
];

  window.CIVILIZATION_DATA = EVENTS;
})();
