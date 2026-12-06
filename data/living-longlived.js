// Living long-lived organisms (all alive today). Ages are approximate.
// ageAtYear(y) = max(0, y - birthYear). birthYear is approximate for clonal/ancient organisms.
window.LIVING_LONG_LIVED_DATA = {
  organisms: [
    {
      key: "lomatia",
      lat: -43.1,
      lon: 146.5,
      name: "King's Lomatia",
      nameRu: "Королевская ломатия",
      type: "Lomatia tasmanica · clonal shrub",
      typeRu: "Lomatia tasmanica · клональный кустарник",
      location: "Southwest Tasmania, Australia",
      locationRu: "Юго-Западная Тасмания, Австралия",
      birthYear: -41574, // ~43,600 years
      ageNow: 43600,
      approximate: true,
      note: "Age inferred from fossilized leaves (≥43,600 years), not direct dating of living plant.",
      noteRu: "Возраст выведен по окаменевшим листьям (≥43 600 лет), а не по прямому датированию живого растения.",
      image: "assets/longlived/lomatia-gpt.png"
    },
    {
      key: "pando",
      lat: 38.525,
      lon: -111.75,
      name: "Pando",
      nameRu: "Пандо",
      type: "Populus tremuloides · clonal aspen colony",
      typeRu: "Populus tremuloides · клональная колония осины",
      location: "Utah, USA",
      locationRu: "Юта, США",
      birthYear: -21974, // ~24,000 years (representative; range ~12,000–37,000)
      ageNow: 24000,
      approximate: true,
      note: "2026 eLife reviewed preprint: ~12,000–37,000 years; 80,000 was an earlier model upper bound.",
      noteRu: "Reviewed preprint eLife 2026: ~12 000–37 000 лет; 80 000 — верхняя граница ранней модели, не надёжно установленный возраст.",
      image: "assets/longlived/pando-gpt.png"
    },
    {
      key: "jurupaOak",
      lat: 34.033,
      lon: -117.4,
      name: "Jurupa Oak",
      nameRu: "Дуб Юрупа",
      type: "Quercus palmeri · clonal colony",
      typeRu: "Quercus palmeri · клональная колония",
      location: "California, USA",
      locationRu: "Калифорния, США",
      birthYear: -10974, // ≥13,000 years
      ageNow: 13000,
      approximate: true,
      note: "2009 study: 13,000 years is conservative; alternative estimate ~15,600 ± 2,500.",
      noteRu: "Исследование 2009 г.: 13 000 лет — консервативная оценка; альтернативный расчёт ~15 600 ± 2 500 лет.",
      image: "assets/longlived/jurupaOak-gpt.png"
    },
    {
      key: "posidonia",
      lat: 38.8,
      lon: 1.4,
      name: "Posidonia oceanica meadow",
      nameRu: "Посидония океаническая",
      type: "Posidonia oceanica · clonal seagrass",
      typeRu: "Posidonia oceanica · клональная морская трава",
      location: "Mediterranean Sea",
      locationRu: "Средиземное море",
      birthYear: -10474, // ≥12,500 years
      ageNow: 12500,
      approximate: true,
      note: "Minimum ~12,500 years; some genotype estimates 80–200k considered unlikely by authors.",
      noteRu: "Минимум ~12 500 лет; оценки 80–200 тыс. лет для отдельных генотипов авторы сочли маловероятными.",
      image: "assets/longlived/posidonia-gpt.png"
    },
    {
      key: "kingClone",
      lat: 34.42,
      lon: -116.46,
      name: "King Clone",
      nameRu: "King Clone",
      type: "Larrea tridentata · clonal creosote ring",
      typeRu: "Larrea tridentata · клональная колония креозотового куста",
      location: "Mojave Desert, California, USA",
      locationRu: "Пустыня Мохаве, Калифорния, США",
      birthYear: -9674, // ~11,700 years
      ageNow: 11700,
      approximate: true,
      note: "Age estimated from clonal ring growth rate and size; creosote bush clonal colony.",
      noteRu: "Возраст оценён по скорости роста и размеру клонального кольца; клональная колония креозотового куста.",
      image: "assets/longlived/kingClone-gpt.png"
    },
    {
      key: "oldTjikko",
      lat: 61.583,
      lon: 12.667,
      name: "Old Tjikko",
      nameRu: "Старый Тикко",
      type: "Picea abies · clonal root system",
      typeRu: "Picea abies · клональная корневая система",
      location: "Dalarna, Sweden",
      locationRu: "Даларна, Швеция",
      birthYear: -7524, // ~9,550 years
      ageNow: 9550,
      approximate: true,
      note: "Root system age; individual trunks are much younger.",
      noteRu: "Возраст корневой системы; отдельные стволы намного моложе.",
      image: "assets/longlived/oldTjikko-gpt.png"
    },
    {
      key: "granAbuelo",
      lat: -40.17,
      lon: -73.47,
      name: "Alerce Milenario (Gran Abuelo)",
      nameRu: "Гран-Абуэло (Alerce Milenario)",
      type: "Fitzroya cupressoides · individual tree",
      typeRu: "Fitzroya cupressoides · отдельное дерево",
      location: "Alerce Costero NP, Chile",
      locationRu: "Нац. парк Алерсе-Костеро, Чили",
      birthYear: -3374, // >5,400 years
      ageNow: 5400,
      approximate: true,
      note: "Age estimate >5,400 years; exact age debated.",
      noteRu: "Оценка возраста >5 400 лет; точный возраст обсуждается.",
      image: "assets/longlived/granAbuelo-gpt.png"
    },
    {
      key: "humongous",
      lat: 44.416,
      lon: -118.109,
      name: "Humongous Fungus",
      nameRu: "«Гумонгус»",
      type: "Armillaria ostoyae · fungal genet",
      typeRu: "Armillaria ostoyae · грибной генет",
      location: "Malheur National Forest, Oregon, USA",
      locationRu: "Нац. лес Малур, Орегон, США",
      birthYear: -3249, // ~5,275 years (representative; range 1,900–8,650)
      ageNow: 5275,
      approximate: true,
      note: "Estimated 1,900–8,650 years from area and spread rate; single genetic organism.",
      noteRu: "Оценка 1 900–8 650 лет по площади и скорости распространения; один генетический организм.",
      image: "assets/longlived/humongous-gpt.png"
    },
    {
      key: "methuselah",
      lat: 37.379,
      lon: -118.161,
      name: "Methuselah",
      nameRu: "Мафусаил",
      type: "Pinus longaeva · individual tree",
      typeRu: "Pinus longaeva · отдельное дерево",
      location: "White Mountains, California, USA",
      locationRu: "Белые горы, Калифорния, США",
      birthYear: -2830, // ~4,856 years
      ageNow: 4856,
      approximate: false,
      note: "Oldest confirmed non-clonal tree; exact location kept secret.",
      noteRu: "Самое старое подтверждённое неклональное дерево; точное местоположение скрыто.",
      image: "assets/longlived/methuselah-gpt.png"
    },
    {
      key: "blackCoral",
      lat: 21.0,
      lon: -156.8,
      name: "Deep-water black coral",
      nameRu: "Глубоководный чёрный коралл",
      type: "Leiopathes sp. · colonial animal",
      typeRu: "Leiopathes sp. · колониальное животное",
      location: "Hawaii, USA",
      locationRu: "Гавайские острова, США",
      birthYear: -2239, // ~4,265 years
      ageNow: 4265,
      approximate: true,
      note: "Radiocarbon age of colony skeleton ~4,265 ± 44 years; colony age, not individual polyps.",
      noteRu: "Радиоуглеродный возраст скелета колонии ~4 265 ± 44 лет; возраст колонии, а не отдельных полипов.",
      image: "assets/longlived/blackCoral-gpt.png"
    },
    {
      key: "sarvAbarkuh",
      lat: 31.122,
      lon: 53.25,
      name: "Sarv-e Abarkuh",
      nameRu: "Сарв-э-Абарку",
      type: "Cupressus sempervirens · individual tree",
      typeRu: "Cupressus sempervirens · отдельное дерево",
      location: "Yazd Province, Iran",
      locationRu: "Провинция Йезд, Иран",
      birthYear: -2224, // ~4,250 years (range 4,000–4,500)
      ageNow: 4250,
      approximate: true,
      note: "Estimated ~4,000–4,500 years.",
      noteRu: "Оценка ~4 000–4 500 лет.",
      image: "assets/longlived/sarvAbarkuh-gpt.png"
    },
    {
      key: "sriMahaBodhi",
      lat: 8.345,
      lon: 80.397,
      name: "Jaya Sri Maha Bodhi",
      nameRu: "Шри-Маха-Бодхи",
      type: "Ficus religiosa · individual tree",
      typeRu: "Ficus religiosa · отдельное дерево",
      location: "Anuradhapura, Sri Lanka",
      locationRu: "Анурадхапура, Шри-Ланка",
      birthYear: -288, // planted 288 BCE
      ageNow: 2314,
      approximate: false,
      note: "Planted 288 BCE; age based on historical tradition, not ring count.",
      noteRu: "Посажено в 288 г. до н. э.; возраст основан на исторической традиции, а не на кольцах.",
      image: "assets/longlived/sriMahaBodhi-gpt.png"
    }
  ]
};
