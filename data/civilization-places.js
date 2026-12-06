// Civilization places ("Цивилизация") — historical landmarks tied to the timeline.
// Shown on the right edge of the globe, symmetrically to long-lived organisms.
// Fields:
//   key       - stable id
//   name      - English name
//   nameRu    - Russian name
//   yearStart - year the object appears (negative = BCE, astronomical numbering)
//   yearEnd   - year it disappears (null = still exists / still extant)
//   image     - default image asset (can be overridden in settings)
//   note      - short English note (object type / location)
//   noteRu    - short Russian note
window.CIVILIZATION_PLACES_DATA = [
  { key: "gobekli-tepe", lat: 37.223, lon: 38.922, name: "Göbekli Tepe", nameRu: "Гёбекли-Тепе", yearStart: -9500, yearEnd: null, image: "assets/civilization/gobekli-tepe.png", note: "temple complex · Şanlıurfa, Turkey", noteRu: "храмовый комплекс · Шанлыурфа, Турция" },
  { key: "jericho", lat: 31.871, lon: 35.444,      name: "Jericho",       nameRu: "Иерихон",      yearStart: -9000, yearEnd: null, image: "assets/civilization/jericho.png",      note: "ancient city · West Bank", noteRu: "древний город · Западный берег" },
  { key: "memphis", lat: 29.849, lon: 31.255,      name: "Memphis",       nameRu: "Мемфис",       yearStart: -3100, yearEnd: null, image: "assets/civilization/memphis.png",      note: "ancient city · Egypt", noteRu: "древний город · Египет" },
  { key: "giza", lat: 29.979, lon: 31.134,         name: "Giza",          nameRu: "Гиза",         yearStart: -2560, yearEnd: null, image: "assets/civilization/giza.png",         note: "pyramid complex · Giza, Egypt", noteRu: "комплекс пирамид · Гиза, Египет" },
  { key: "stonehenge", lat: 51.179, lon: -1.826,   name: "Stonehenge",    nameRu: "Стоунхендж",   yearStart: -2500, yearEnd: null, image: "assets/civilization/stonehenge.png",   note: "megalithic monument · Wiltshire, England", noteRu: "мегалитический монумент · Уилтшир, Англия" },
  { key: "parthenon", lat: 37.9715, lon: 23.7267,    name: "Parthenon",     nameRu: "Парфенон",     yearStart: -447,  yearEnd: null, image: "assets/civilization/parthenon.png",    note: "temple · Athens, Greece", noteRu: "храм · Афины, Греция" },
  { key: "sanchi-stupa", lat: 23.479, lon: 77.739, name: "Sanchi Stupa",  nameRu: "Ступа Санчи",  yearStart: -250,  yearEnd: null, image: "assets/civilization/sanchi-stupa.png", note: "Buddhist stupa · Madhya Pradesh, India", noteRu: "буддийская ступа · Мадхья-Прадеш, Индия" },
  { key: "teotihuacan", lat: 19.692, lon: -98.844,  name: "Teotihuacan",   nameRu: "Теотиуакан",   yearStart: 100,   yearEnd: null, image: "assets/civilization/teotihuacan.png",  note: "ancient city · Valley of Mexico", noteRu: "древний город · Долина Мехико" },
  { key: "hagia-sophia", lat: 41.0086, lon: 28.9802, name: "Hagia Sophia",  nameRu: "Айя-София",    yearStart: 537,   yearEnd: null, image: "assets/civilization/hagia-sophia.png", note: "cathedral / mosque · Istanbul, Turkey", noteRu: "собор / мечеть · Стамбул, Турция" },
  { key: "horyuji", lat: 34.614, lon: 135.734,      name: "Hōryū-ji",      nameRu: "Хорю-дзи",     yearStart: 607,   yearEnd: null, image: "assets/civilization/horyuji.png",      note: "Buddhist temple · Nara, Japan", noteRu: "буддийский храм · Нара, Япония" },
  { key: "taj-mahal", lat: 27.1751, lon: 78.0421,    name: "Taj Mahal",     nameRu: "Тадж-Махал",   yearStart: 1653,  yearEnd: null, image: "assets/civilization/taj-mahal.png",    note: "mausoleum · Agra, India", noteRu: "мавзолей · Агра, Индия" },
  { key: "eiffel-tower", lat: 48.8584, lon: 2.2945, name: "Eiffel Tower",  nameRu: "Эйфелева башня", yearStart: 1889, yearEnd: null, image: "assets/civilization/eiffel-tower.png", note: "tower · Paris, France", noteRu: "башня · Париж, Франция" }
];
