# Planet · combined dashboard + globe

> **Сборка `Planet-combined-new-features`.** Создана как отдельная папка-копия `Planet-combined` с интегрированными новинками из `Planet-cards-only-experiment`. Исходные папки `Planet-combined` и `Planet-cards-only-experiment` не изменены.
>
> **Интегрированные новинки:**
> 1. **Раздел «Биология» / Biology** (`biology`) — третий набор карточек перед «Глобус». Карточки: `coralBleaching`, `extinctSpecies`, `extinctionRate`, `megafaunaAbundance`, `wildMammalBiomass`, `legacyVegetation`, `livingLongLived`. Данные: `data/coral-bleaching.js`, `data/extinct-species.js`, `data/extinction-rate.js`, `data/megafauna-abundance.js`, `data/wild-mammal-biomass.js`, `data/legacy-vegetation.js`, `data/living-longlived.js`. Полные источники — кнопка `i` на карточках.
> 2. **Загрузка аватарок в настройках** — в панели настроек (⚙) раздел «Аватарки / Avatars (living long-lived)»: для каждого организма карточки `livingLongLived` можно загрузить `image/*`, превью, очистить; сохраняется в `localStorage` (`planet-cards-longlived-images`), пусто — встроенное изображение `assets/longlived/`.
> 3. **Автозум для экономики** — при переходе в режим «Экономика / Economy», если включён «Автозум на 1850 / auto-zoom», общий таймлайн плавно масштабируется к 1850–2026. Общий таймлайн API получил `setZoomed(value)` / `isZoomed()`.

Новый объединённый проект, собранный из двух экспериментов на столе:

- `Planet-cards-only-experiment` — мини-дашборд «приборная панель» (карточки экологии/экономики, двуязычие, таймлайн);
- `Planet-globe-module-experiment` — мини-глобус планеты (глобус, города, вымершие виды, цивилизационные вехи, метеориты, темы, слои/настройки).

Самостоятельный статический проект: открой `index.html` в браузере, без сборки и сетевых зависимостей. Данные — обычные локальные скрипты; ассеты глобуса встроены в `data/assets.js` (base64) + папка `assets/`. Настройки сохраняются в `localStorage` (`planet-combined-settings`), редактируемый список вех — `planet-mini-globe-civilizations`; при первом запуске подхватываются настройки исходных проектов; `config/planet-settings.json` задаёт стартовые значения глобуса.

## Объединённый интерфейс

Сверху **четыре режима**:

- **Экология / Ecology** — набор из 12 карточек (`ecology`);
- **Экономика / Economy** — карточка «Энергия по источникам / Energy use by source» (`economy`);
- **Биология / Biology** — набор «Биология» (`biology`);
- **Глобус / Globe** — глобус из `Planet-globe-module-experiment` (`globe`).

Общий **таймлайн** для всех режимов (12 000 до н.э. — 2026, линейный масштаб, автозум на 1850, воспроизведение). К временной шкале перенесены «удачные черточки-отметки» из глобусного проекта: полный диапазон — **10k · 7.5k · 5k · 2.5k · 1 BCE · 1000 · 2026** (подписи в текущем языке; `2.5k`/`2,5k` и т.п.), в режиме 1850–2026 — `1850 · 1900 · 1950 · 2000 · 2026`.

## Объединённые настройки

Одна панель настроек (⚙, `Shift+S`):

- **язык** (English / Русский);
- карточки: автозум на 1850, линии связей при info, цвет линий, коды карточек;
- **режим mix** — кнопка «Показывать глобус в режимах «Экология» и «Экономика» (mix)»;
- глобус: тема, глобус-зум, атмосфера, плотность населения, оттенок точек, лесной покров, оттенок леса;
- вымершие виды, цивилизационные вехи, крестик, время показа подписей;
- редактор списка цивилизационных событий (`год | название`, сохраняется в браузере);
- метеоры (скорость подлёта, прозрачность следа, скорость ударной волны, минимальный масштаб); в самом глобусе метеоры временно отключены (как в исходном проекте);
- сохранить / сбросить.

## Режим mix

В «Экология»/«Экономика» кнопка в настройках включает **mix**: глобус появляется **справа от карточек**, ему выделяется **≈1/5 экрана**. При **увеличении** глобуса (слайдер «Глобус-зум») он **перекрывает карточки слева**, а **справа уходит за край экрана** (принцип — как в `Planet-history-dashboard-mini-globe-combined-v2`).

В mix-режиме **список утраченных видов** и **список цивилизационных вех** показываются **сверху и снизу от глобуса**. Если они не помещаются, **глобус их перекрывает**, они оказываются **под ним**. Карточки перекрывают глобус слева при увеличении.

## Два языка

Всё переведено на **English** и **Русский**. В частности, списки вех (цивилизации) и список вымерших видов имеют английские варианты (`labelEn` / `nameEn`); были проверены строки интерфейса, настроек, таймлайна, подписей глобуса, поповеров, инфо-панели и данных; ничего не осталось непереведённым (кроме имён собственных, научных названий и источников).

## Структура

- `index.html`, `styles.css`
- `modules/i18n.js`, `modules/i18n-extra.js` — двуязычный словарь;
- `modules/app.js` — режимы, объединённые настройки, общий таймлайн, редактор вех;
- `modules/settings.js` — объединённая панель настроек;
- `modules/timeline.js` — общий таймлайн + черточки;
- карточки: `modules/cards.js`, `modules/card-content.js`, `modules/charts.js`, `modules/energy-reconstruction.js`;
- глобус: `modules/globe.js`, `modules/cities.js`, `modules/extinctions.js`, `modules/civilizations.js`, `modules/meteors.js`, `modules/themes.js`, `modules/util.js`, `modules/globe-app.js`;
- данные: `data/series.js`, `data/environmental.js`, `data/land.js`, `data/night-sky.js`, `data/energy.js`, `data/population-regions.js`, `data/assets.js`, `data/sea-level.js`, `data/cities.js`, `data/extinctions.js`, `data/civilizations.js`, `data/meteors.js`;
- `assets/`, `config/planet-settings.json`.

## Integrated scientific layers (2026-12-08)

### Permafrost

- **Modern (2000):** real `ESA CCI Permafrost v5.0`, Northern Hemisphere `PFR` (`permafrost_area_fraction`, percent, source grid 1 km; `_FillValue=255`; `valid_range=0..100`; `PFR_uncertainty` available in source but not rendered).
  - Source file `ESACCI-PERMAFROST-L4-PFR-ERA5_MODISLST_BIASCORRECTED-AREA4_PP-2000-fv05.0.nc`, year 2000.
  - Dataset: <https://catalogue.ceda.ac.uk/uuid/d235665772ec4b558e9a89ac85595e71>
  - DOI: <https://doi.org/10.5285/d235665772ec4b558e9a89ac85595e71>
  - License / terms: <https://artefacts.ceda.ac.uk/licences/specific_licences/esacci_permafrost_terms_and_conditions.pdf>; correct citation is required.
  - Citation: Westermann, S.; Barboux, C.; Bartsch, A.; Delaloye, R.; Grosse, G.; Heim, B.; Hugelius, G.; Irrgang, A.; Kääb, A.M.; Matthes, H.; Miesner, F.; Nitze, I.; Pellet, C.; Seifert, F.M.; Strozzi, T.; Wegmüller, U.; Wieczorek, M.; Wiesmann, A. (2025): *ESA Permafrost Climate Change Initiative (Permafrost_cci): Permafrost extent for the Northern Hemisphere, v5.0.* NERC EDS Centre for Environmental Data Analysis, 28 August 2025. doi:10.5285/d235665772ec4b558e9a89ac85595e71.
  - Processing: `PFR percent / 100` → PNG alpha; source no-data and out-of-domain cells transparent; nearest source cell at output cell centres; `EPSG:4326`; output equirectangular 720×360 (0.5°); **no temporal interpolation**; output RGB `[244,242,255]`. Source checksum, processing notes, source period, source URLs and output statistics are in `assets/north/permafrost-source.json`.
  - Renderer: `PFR` alpha × renderer `permafrostOpacity = 0.42`; land only; existing `ICE_SLICES` are not sea ice. Source `RGB` + renderer shade / underlying map mean rendered pixels are not necessarily literally `[244,242,255]`, but the permafrost input is translucent white with light blue-violet tint. No purple `[140,110,200]`.
  - `Globe` renderer `mapIndex` is evaluated separately for base, forest, permafrost, sea-ice and land-ice source grids. Output canvas `SIZE=560`.
- **Paleo slices:** `12 ka`, `10 ka`, `6 ka` remain **schematic**; only purple RGB was changed to `[244,242,255]`; original shapes/alpha preserved; no verified paleo reconstruction was invented. Originals are preserved in a temporary backup outside the project, not in project history (no git repository).
- **Forest conflict diagnostic:** `scanForestPermafrostConflicts(region?)` reports `forestPixels`, `permafrostPixels`, `overlapPixels`, fractions, southernmost conflict, `region`, `scientificNote`. **Overlap is not proof permafrost must be removed:** forested permafrost exists in Siberia, Canada, Alaska, mountains, etc. Reconciliation needs verified period/region evidence. Verified checks included British Isles + original schematic conflicts. No global `where(forest) remove permafrost` rule is applied.

### Forest

- Base: `HYDE 3.2` anthromes / `forest-2000ad`; renderer `FOREST_SLICES`.
- **Year 2000 British Isles supplement:** `assets/forest/forest-2000ad-with-british-isles.png`; `FOREST_SLICES` year 2000 uses this derivative; original `assets/forest/forest-2000ad.png` and embedded original preserved.
- Verified gap in `forest-2000ad`: separate British Isles land component, no forest except one pixel in verified bounding component check. Supplement region `west=-6.5`, `east=1`, `south=49.5`, `north=58.5`; add `alpha=160` only on currently unmodelled land in the verified British Isles component; existing forest preserved; water excluded; no other periods/regions changed.
- **This is separately modelled scenario, not a verified new HYDE observation.** Actual `forest-2000ad` source and final mask provenance / pixel counts are in `assets/forest/forest-2000ad-with-british-isles-source.json`.

### Sea ice (separate ocean-only layer, not permafrost / land ice)

- `SEA_ICE_SLICES`: one real **monthly September 2000 northern** sample, rendered only when `year=2000`, `month=9` (default `month=9` in `setYear`).
- Source `NOAA/NSIDC Climate Data Record of Passive Microwave Sea Ice Concentration, G02202, Version 6`; `cdr_seaice_conc_monthly`; monthly northern `sic_psn25_200009_F13_v06r00.nc`.
- Source grid `EPSG:3411`, 25 km; output `EPSG:4326`, 720×360, 0.5°; source `raw uint8` `valid_range=0..100`, `scale_factor=0.01`, `_FillValue=255`, concentration = raw×0.01; output concentration fraction `0..1` as PNG alpha; no-data / pole hole not inpainted; no invented concentration; output RGB `[229,244,255]`; renderer opacity `0.72`; `!isLand` only.
- Dataset <https://nsidc.org/data/g02202>; DOI <https://doi.org/10.7265/b18j-z797>; source file <https://noaadata.apps.nsidc.org/NOAA/G02202_V6/north/monthly/sic_psn25_200009_F13_v06r00.nc>.
- Citation `Meier, W. N., Fetterer, F., Windnagel, A. K., Stewart, J. S. & Stafford, T. (2026). NOAA/NSIDC Climate Data Record of Passive Microwave Sea Ice Concentration. (G02202, Version 6). Boulder, Colorado USA. National Snow and Ice Data Center. https://doi.org/10.7265/b18j-z797.`; check current NSIDC citation / license terms. NetCDF metadata says `No constraints on data access or use`, citation required.
- Processing / checksum / scope in `assets/sea-ice-source.json`. This is **not full historical modelling**. Researched historical sources: `ORAS5` (1958-present / core 1979-present; `ileafrac`, `iicethic`, `iicevelu`, `iicevelv`; DOI 10.5194/os-15-779-2019); `PIOMAS` (Arctic 1978-present; `heff`, `area`, `snow`, `icevel`; monthly/daily; production paused in checked 2026-03-24 notice); `PIOMAS-20C` (1901–2010; `heff`, `area`, `icevel`, volume; `HadISST v2.0`; DOI 10.1175/JCLI-D-19-0008.1; do not concatenate uncalibrated with PIOMAS); `HadISST1` (monthly global concentration + SST, 1870-present, 1°; DOI 10.1029/2002JD002670); `CMIP6 historical` (`SImon`, `siconc`, `sithick`, `siextentn`, `siextents`, `siarean`, `siareas`, etc. when model provides; 1850–2014; check variable/model); `Cooper / Hakim / Armour` (monthly sea-ice concentration + SST + SLP + air temperature, 1850–2023, 1600 members; DOI 10.1175/JCLI-D-25-0021.1; check raw-data availability); `Copernicus satellite-sea-ice-concentration`, `satellite-sea-ice-thickness`, `satellite-sea-ice-edge-type`, `satellite-sea-ice-drift`.
