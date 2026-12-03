(function () {
  "use strict";

  const FADE_IN = 80;
  const FADE_OUT = 200;
  const MIN_LOG = 3.8;
  const MAX_LOG = 7.65;
  const STEP = 2;

  // Пиксельные спрайты (в единицах STEP) для чёткого 16-битного отображения без сглаживания
  const SPRITES = {
    1: [[0, 0]],
    2: [[0, 0], [1, 0], [0, 1], [1, 1]],
    3: [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]],
    4: [
      [0, -1], [1, -1],
      [-1, 0], [0, 0], [1, 0], [2, 0],
      [-1, 1], [0, 1], [1, 1], [2, 1],
      [0, 2], [1, 2]
    ],
    5: [
      [-1, -2], [0, -2], [1, -2],
      [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1],
      [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0],
      [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1],
      [-1, 2], [0, 2], [1, 2]
    ]
  };

  // Чёткий 16-битный блик по верхнему-левому краю для крупных городов
  const HIGHLIGHTS = {
    4: [[0, -1], [-1, 0]],
    5: [[-1, -2], [0, -2], [-2, -1]]
  };

  function hslToRgb(h, s, l) {
    const hue = ((h % 360) + 360) % 360 / 360;
    if (s === 0) {
      const v = Math.round(l * 255);
      return [v, v, v];
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const toChannel = t => {
      let x = t;
      if (x < 0) x += 1;
      if (x > 1) x -= 1;
      if (x < 1 / 6) return p + (q - p) * 6 * x;
      if (x < 1 / 2) return q;
      if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
      return p;
    };
    return [
      Math.round(toChannel(hue + 1 / 3) * 255),
      Math.round(toChannel(hue) * 255),
      Math.round(toChannel(hue - 1 / 3) * 255)
    ];
  }

  function create(options) {
    const canvas = options.canvas;
    const globe = options.globe;
    const cities = options.data.cities;
    const context = canvas.getContext("2d");
    const SIZE = globe.size;

    canvas.width = canvas.height = SIZE;

    let opacity = 0.85;
    let hue = 38;
    let sizeScale = 1;
    let currentYear = 2026;
    let lastVisible = [];
    let lastCount = 0;
    let lastPopulation = 0;

    function popAt(city, year) {
      const series = city.s;
      const length = series.length;
      if (!length) return null;
      const first = series[0][0];
      const last = series[length - 1][0];
      if (year < first || year > last + FADE_OUT) return null;

      let population;
      let fade = 1;

      if (year >= last) {
        population = series[length - 1][1];
        fade = 1 - (year - last) / FADE_OUT;
      } else {
        let lo = 0;
        let hi = length - 1;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (series[mid][0] <= year) lo = mid;
          else hi = mid - 1;
        }
        const y0 = series[lo][0];
        const p0 = series[lo][1];
        const y1 = series[lo + 1][0];
        const p1 = series[lo + 1][1];
        if (y1 === y0) {
          population = p0;
        } else {
          const t = (year - y0) / (y1 - y0);
          population = Math.exp(
            Math.log(Math.max(1, p0)) +
            (Math.log(Math.max(1, p1)) - Math.log(Math.max(1, p0))) * t
          );
        }
      }

      if (year < first + FADE_IN) {
        const ramp = Math.max(0, Math.min(1, (year - first) / FADE_IN));
        fade *= 0.35 + 0.65 * ramp;
      }

      return { population, fade: Math.max(0, Math.min(1, fade)) };
    }

    function spriteLevel(t, z) {
      const score = t * (0.7 + 0.3 * z);
      if (score < 0.22) return 1;
      if (score < 0.42) return 2;
      if (score < 0.62) return 3;
      if (score < 0.80) return 4;
      return 5;
    }

    function visibleAt(year) {
      const list = [];
      for (let i = 0; i < cities.length; i++) {
        const city = cities[i];
        const value = popAt(city, year);
        if (!value || value.fade <= 0.01) continue;

        const point = globe.project(city.la, city.lo);
        if (point.z <= 0.015) continue;

        const t = Math.max(0, Math.min(1, (Math.log10(Math.max(1, value.population)) - MIN_LOG) / (MAX_LOG - MIN_LOG)));
        const level = spriteLevel(Math.max(0, Math.min(1, t * sizeScale)), point.z);
        const alpha = (0.16 + 0.84 * Math.pow(t, 0.85)) * value.fade * opacity * (0.72 + 0.28 * point.z);
        if (alpha < 0.015) continue;

        const gx = level === 2 || level === 4
          ? Math.floor(point.x / STEP)
          : Math.round(point.x / STEP);
        const gy = level === 2 || level === 4
          ? Math.floor(point.y / STEP)
          : Math.round(point.y / STEP);
        const offset = (level === 2 || level === 4) ? STEP : STEP * 0.5;

        list.push({
          city,
          gx,
          gy,
          x: gx * STEP + offset,
          y: gy * STEP + offset,
          z: point.z,
          population: value.population,
          t,
          level,
          radius: level * STEP * 0.5,
          alpha
        });
      }
      return list;
    }

    function draw(year) {
      currentYear = year;
      context.clearRect(0, 0, SIZE, SIZE);
      context.imageSmoothingEnabled = false;

      const list = visibleAt(year);
      list.sort((a, b) => a.population - b.population);

      const center = SIZE / 2;
      const lightTone = hslToRgb(hue, 0.36, 0.54);
      const darkTone = hslToRgb(hue, 0.44, 0.38);
      const hiTone = hslToRgb((hue + 10) % 360, 0.42, 0.6);

      context.save();
      context.beginPath();
      context.arc(center, center, globe.radius, 0, Math.PI * 2);
      context.clip();

      for (let i = 0; i < list.length; i++) {
        const dot = list[i];
        const eased = window.PlanetUtil.smoothstep(dot.t);
        const color = [
          Math.round(window.PlanetUtil.lerp(lightTone[0], darkTone[0], eased)),
          Math.round(window.PlanetUtil.lerp(lightTone[1], darkTone[1], eased)),
          Math.round(window.PlanetUtil.lerp(lightTone[2], darkTone[2], eased))
        ];

        context.fillStyle = "rgba(" + color[0] + ", " + color[1] + ", " + color[2] + ", " + dot.alpha.toFixed(3) + ")";
        const sprite = SPRITES[dot.level];
        for (let k = 0; k < sprite.length; k++) {
          context.fillRect(
            (dot.gx + sprite[k][0]) * STEP,
            (dot.gy + sprite[k][1]) * STEP,
            STEP,
            STEP
          );
        }

        const hi = HIGHLIGHTS[dot.level];
        if (hi) {
          context.fillStyle = "rgba(" + hiTone[0] + ", " + hiTone[1] + ", " + hiTone[2] + ", " + (0.35 * dot.t * dot.alpha).toFixed(3) + ")";
          for (let k = 0; k < hi.length; k++) {
            context.fillRect(
              (dot.gx + hi[k][0]) * STEP,
              (dot.gy + hi[k][1]) * STEP,
              STEP,
              STEP
            );
          }
        }
      }

      context.restore();

      lastVisible = list;
      lastCount = list.length;
      lastPopulation = list.reduce((sum, dot) => sum + dot.population, 0);
    }

    function hitTest(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width * SIZE;
      const y = (clientY - rect.top) / rect.height * SIZE;
      let best = null;
      let bestScore = -Infinity;
      for (let i = 0; i < lastVisible.length; i++) {
        const dot = lastVisible[i];
        const dx = x - dot.x;
        const dy = y - dot.y;
        const distance = Math.hypot(dx, dy);
        const reach = Math.max(5.5, dot.radius + 3.2);
        if (distance > reach) continue;
        const score = dot.t * 1000 - distance;
        if (score > bestScore) {
          bestScore = score;
          best = dot;
        }
      }
      return best;
    }

    function setOpacity(value) {
      opacity = Math.max(0, Math.min(1, Number(value)));
      if (currentYear !== null) draw(currentYear);
    }

    function setHue(value) {
      const next = Number(value);
      hue = Number.isFinite(next) ? Math.max(0, Math.min(360, next)) : 38;
      if (currentYear !== null) draw(currentYear);
    }

    function setSizeScale(value) {
      const next = Number(value);
      sizeScale = Number.isFinite(next) ? Math.max(0.4, Math.min(1.6, next)) : 1;
      if (currentYear !== null) draw(currentYear);
    }

    function getStats() {
      return { count: lastCount, population: lastPopulation };
    }

    return {
      draw,
      hitTest,
      setOpacity,
      setHue,
      setSizeScale,
      getStats,
      getVisible: () => lastVisible
    };
  }

  window.PlanetCities = { create };
})();