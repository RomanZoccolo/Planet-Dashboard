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
  { key: "gobekli-tepe", name: "Göbekli Tepe", nameRu: "Гёбекли-Тепе", yearStart: -9500, yearEnd: null, image: "assets/civilization/gobekli-tepe.png", note: "temple complex · Şanlıurfa, Turkey", noteRu: "храмовый комплекс · Шанлыурфа, Турция" },
  { key: "jericho",      name: "Jericho",       nameRu: "Иерихон",      yearStart: -9000, yearEnd: null, image: "assets/civilization/jericho.png",      note: "ancient city · West Bank", noteRu: "древний город · Западный берег" },
  { key: "memphis",      name: "Memphis",       nameRu: "Мемфис",       yearStart: -3100, yearEnd: null, image: "assets/civilization/memphis.png",      note: "ancient city · Egypt", noteRu: "древний город · Египет" },
  { key: "giza",         name: "Giza",          nameRu: "Гиза",         yearStart: -2560, yearEnd: null, image: "assets/civilization/giza.png",         note: "pyramid complex · Giza, Egypt", noteRu: "комплекс пирамид · Гиза, Египет" },
  { key: "stonehenge",   name: "Stonehenge",    nameRu: "Стоунхендж",   yearStart: -2500, yearEnd: null, image: "assets/civilization/stonehenge.png",   note: "megalithic monument · Wiltshire, England", noteRu: "мегалитический монумент · Уилтшир, Англия" },
  { key: "parthenon",    name: "Parthenon",     nameRu: "Парфенон",     yearStart: -447,  yearEnd: null, image: "assets/civilization/parthenon.png",    note: "temple · Athens, Greece", noteRu: "храм · Афины, Греция" },
  { key: "sanchi-stupa", name: "Sanchi Stupa",  nameRu: "Ступа Санчи",  yearStart: -250,  yearEnd: null, image: "assets/civilization/sanchi-stupa.png", note: "Buddhist stupa · Madhya Pradesh, India", noteRu: "буддийская ступа · Мадхья-Прадеш, Индия" },
  { key: "teotihuacan",  name: "Teotihuacan",   nameRu: "Теотиуакан",   yearStart: 100,   yearEnd: null, image: "assets/civilization/teotihuacan.png",  note: "ancient city · Valley of Mexico", noteRu: "древний город · Долина Мехико" },
  { key: "hagia-sophia", name: "Hagia Sophia",  nameRu: "Айя-София",    yearStart: 537,   yearEnd: null, image: "assets/civilization/hagia-sophia.png", note: "cathedral / mosque · Istanbul, Turkey", noteRu: "собор / мечеть · Стамбул, Турция" },
  { key: "horyuji",      name: "Hōryū-ji",      nameRu: "Хорю-дзи",     yearStart: 607,   yearEnd: null, image: "assets/civilization/horyuji.png",      note: "Buddhist temple · Nara, Japan", noteRu: "буддийский храм · Нара, Япония" },
  { key: "taj-mahal",    name: "Taj Mahal",     nameRu: "Тадж-Махал",   yearStart: 1653,  yearEnd: null, image: "assets/civilization/taj-mahal.png",    note: "mausoleum · Agra, India", noteRu: "мавзолей · Агра, Индия" },
  { key: "eiffel-tower", name: "Eiffel Tower",  nameRu: "Эйфелева башня", yearStart: 1889, yearEnd: null, image: "assets/civilization/eiffel-tower.png", note: "tower · Paris, France", noteRu: "башня · Париж, Франция" }
];
