(function () {
  "use strict";

  const ICE_SLICES = [
    { ka: 12, src: "assets/ice-12ka.png" },
    { ka: 10, src: "assets/ice-10ka.png" },
    { ka: 8, src: "assets/ice-08ka.png" },
    { ka: 6, src: "assets/ice-06ka.png" },
    { ka: 4, src: "assets/ice-04ka.png" },
    { ka: 0, src: "assets/ice-00ka.png" }
  ];

  // Forest cover slices derived from HYDE 3.2 anthromes (woodland classes 51-53,61).
  // Equirectangular 720x360, alpha = forest presence. Years are approximate slice anchors.
  // `label` (ru) + `labelEn`; shown per current language.
  const FOREST_SLICES = [
    { year: -10000, label: "10 000 до н. э.", labelEn: "10 000 BCE", src: "assets/forest/forest-10kbc.png" },
    { year: -5000,  label: "5000 до н. э.",   labelEn: "5000 BCE",   src: "assets/forest/forest-5kbc.png" },
    { year: -2000,  label: "2000 до н. э.",   labelEn: "2000 BCE",   src: "assets/forest/forest-2kbc.png" },
    { year: 0,      label: "1 год н. э.",      labelEn: "1 CE",       src: "assets/forest/forest-0ad.png" },
    { year: 1000,   label: "1000 год",         labelEn: "1000 CE",    src: "assets/forest/forest-1000ad.png" },
    { year: 1500,   label: "1500 год",         labelEn: "1500 CE",    src: "assets/forest/forest-1500ad.png" },
    { year: 1700,   label: "1700 год",         labelEn: "1700 CE",    src: "assets/forest/forest-1700ad.png" },
    { year: 1850,   label: "1850 год",         labelEn: "1850 CE",    src: "assets/forest/forest-1850ad.png" },
    { year: 1900,   label: "1900 год",         labelEn: "1900 CE",    src: "assets/forest/forest-1900ad.png" },
    { year: 1950,   label: "1950 год",         labelEn: "1950 CE",    src: "assets/forest/forest-1950ad.png" },
    {
      year: 2000,
      label: "2000 год",
      labelEn: "2000 CE",
      src: "assets/forest/forest-2000ad-with-british-isles.png",
      supplement: "British Isles · separately modelled forest on previously unmodelled land; not a HYDE observation"
    },
    { year: 2017,   label: "2017 год",         labelEn: "2017 CE",    src: "assets/forest/forest-2026ad.png" }
  ];

  // Sea ice slices. Paleo/holocene slices are schematic/modelled (latitude-band
  // reconstruction consistent with published Holocene patterns) to provide a
  // continuous 12k-year series; the 2000 slice is a real satellite observation.
  // Keep separate from ICE_SLICES (land ice sheets).
  const SEA_ICE_SLICES = [
    { year: -12000, src: "assets/north/sea-ice-12ka.png",   label: "12 ka (schematic)", labelEn: "12 ka (schematic)", schematic: true },
    { year: -11000, src: "assets/north/sea-ice-11ka.png",   label: "11 ka (схема)",    labelEn: "11 ka (schematic)", schematic: true },
    { year: -10000, src: "assets/north/sea-ice-10ka.png",   label: "10 ka (схема)",    labelEn: "10 ka (schematic)", schematic: true },
    { year: -8000,  src: "assets/north/sea-ice-8ka.png",    label: "8 ka (схема)",     labelEn: "8 ka (schematic)",  schematic: true },
    { year: -6000,  src: "assets/north/sea-ice-6ka.png",    label: "6 ka (схема)",     labelEn: "6 ka (schematic)",  schematic: true },
    { year: -4000,  src: "assets/north/sea-ice-4ka.png",    label: "4 ka (схема)",     labelEn: "4 ka (schematic)",  schematic: true },
    { year: -2000,  src: "assets/north/sea-ice-2ka.png",    label: "2 ka (схема)",     labelEn: "2 ka (schematic)",  schematic: true },
    { year: 0,      src: "assets/north/sea-ice-0ad.png",    label: "0 (схема)",        labelEn: "0 CE (schematic)",  schematic: true },
    { year: 1000,   src: "assets/north/sea-ice-1000ad.png", label: "1000 (схема)",     labelEn: "1000 CE (schematic)", schematic: true },
    { year: 1500,   src: "assets/north/sea-ice-1500ad.png", label: "1500 (схема)",     labelEn: "1500 CE (schematic)", schematic: true },
    { year: 1850,   src: "assets/north/sea-ice-1850ad.png", label: "1850 (схема)",     labelEn: "1850 CE (schematic)", schematic: true },
    {
      year: 2000,
      month: 9,
      src: "assets/sea-ice-concentration-2000-09.png",
      label: "September 2000 (NSIDC)",
      labelEn: "September 2000 (NSIDC)",
      source: "NOAA/NSIDC G02202 v6 · monthly northern CDR · September 2000",
      doi: "10.7265/b18j-z797"
    }
  ];

  const SIZE = 560;
  const RADIUS = SIZE * 0.415;


  // ---- hue shifting for land (setting "land hue") ----
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0; const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      const sat = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
      return [h, sat, l];
    }
    return [0, 0, l];
  }
  function hslShiftToRgb(h, sat, l) {
    if (sat === 0) { const v = Math.round(l * 255); return [v, v, v]; }
    const q = l < 0.5 ? l * (1 + sat) : l + sat - l * sat;
    const p = 2 * l - q;
    const tc = t => { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
    return [Math.round(tc(h + 1 / 3) * 255), Math.round(tc(h) * 255), Math.round(tc(h - 1 / 3) * 255)];
  }
  function shiftHue(r, g, b, deg) {
    if (!deg) return [r, g, b];
    const hsl = rgbToHsl(r, g, b);
    let h = hsl[0] + deg / 360;
    h = h - Math.floor(h);
    return hslShiftToRgb(h, hsl[1], hsl[2]);
  }
  function seaLevelAt(year) {
    const rows = window.SEA_LEVEL;
    if (!rows || !rows.length) return 0;
    if (year >= 1950) return 0;
    if (year <= rows[0].year) return rows[0].level_m;
    let lo = 0;
    let hi = rows.length - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (rows[mid].year < year) lo = mid + 1;
      else hi = mid;
    }
    const right = rows[lo];
    const left = rows[Math.max(0, lo - 1)];
    if (right.year === left.year) return right.level_m;
    const t = (year - left.year) / (right.year - left.year);
    return left.level_m + (right.level_m - left.level_m) * t;
  }

  function create(options) {
    const canvas = options.canvas;
    const atmosphere = options.atmosphere;
    const context = canvas.getContext("2d");
    const atmosphereContext = atmosphere.getContext("2d");

    canvas.width = canvas.height = SIZE;
    atmosphere.width = atmosphere.height = SIZE;

    let yaw = -0.28;
    let pitch = 0; // radians; positive tilts north toward viewer
    let currentIce = null;
    let currentForest = null;
    let currentYear = 2026;
    let currentSeaLevel = 0;
    let lastDrawnSeaLevel = 0;
    let forestOpacity = 0.55;
    let forestHue = 125;
    let landHueShift = 0;
    let iceOpacity = 1;
    let permafrostSrc = null;
    let permafrostOpacity = 0.42;
    // Translucent white with only a cool blue-violet tint; PNG alpha carries extent.
    let permafrostColor = [244, 242, 255];
    let seaIceSrc = null;
    let seaIceOpacity = 0.72;
    let seaIceColor = [229, 244, 255];
    let ready = false;
    let drawQueued = false;

    // visual theme for the planet itself (see modules/themes.js); "classic" = original look
    let currentTheme = (window.PlanetThemes && window.PlanetThemes.getTheme(window.PlanetThemes.DEFAULT_THEME_ID))
      || { id: "classic", palette: null, grade: null, atmosphere: null };

    const buffers = {
      baseImage: null,
      basePixels: null,
      iceImages: {},
      icePixels: {},
      forestImages: {},
      forestPixels: {},
      permafrostImages: {},
      permafrostPixels: {},
      seaIceImages: {},
      seaIcePixels: {},
      elevationPixels: null,
      landColor: [70, 84, 64]
    };

    function loadImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });
    }

    function readablePixels(img) {
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const cctx = c.getContext("2d");
        cctx.drawImage(img, 0, 0);
        return { data: cctx.getImageData(0, 0, c.width, c.height).data, width: c.width, height: c.height };
      } catch (_) {
        return null;
      }
    }

    function dominantLandColor(pixels) {
      if (!pixels) return null;
      const counts = new Map();
      for (let i = 0; i < pixels.data.length; i += 4) {
        if (pixels.data[i + 1] <= 40) continue;
        const key = (pixels.data[i] << 16) | (pixels.data[i + 1] << 8) | pixels.data[i + 2];
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      let best = null;
      let bestCount = -1;
      counts.forEach((count, key) => {
        if (count > bestCount) {
          bestCount = count;
          best = key;
        }
      });
      return best == null ? null : [(best >> 16) & 255, (best >> 8) & 255, best & 255];
    }

    function nearestIce(year) {
      const bp = 1950 - year;
      return ICE_SLICES.reduce((best, slice) => {
        return Math.abs(slice.ka * 1000 - bp) < Math.abs(best.ka * 1000 - bp) ? slice : best;
      }, ICE_SLICES[0]);
    }

    function hslToRgb(h, s, l) {
      s /= 100; l /= 100;
      const k = n => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
    }

    function forestColor() {
      const theme = currentTheme || {};
      const sat = theme.forestSat == null ? 28 : theme.forestSat;
      const light = theme.forestLight == null ? 16 : theme.forestLight;
      const hueShift = theme.forestHueShift == null ? 0 : theme.forestHueShift;
      return hslToRgb(forestHue + hueShift, sat, light);
    }

    function nearestForest(year) {
      return FOREST_SLICES.reduce((best, slice) => {
        const d = Math.abs(slice.year - year);
        const bd = Math.abs(best.year - year);
        // Stabilize boundary between 2000 and 2017 slices (British Isles supplement differs).
        if ((slice.year === 2017 && best.year === 2000) || (slice.year === 2000 && best.year === 2017)) {
          const pick2017 = year >= 2010;
          const want = pick2017 ? 2017 : 2000;
          return (slice.year === want ? slice : best);
        }
        return d < bd ? slice : best;
      }, FOREST_SLICES[0]);
    }

    function nearestSeaIce(year) {
      const y = Math.round(Number(year));
      if (!Number.isFinite(y)) return null;
      // Paleo/holocene schematic slices cover 12k years; real satellite observation at 2000.
      if (y < -12000 || y > 2035) return null;
      return SEA_ICE_SLICES.reduce((best, slice) => {
        return Math.abs(slice.year - y) < Math.abs(best.year - y) ? slice : best;
      }, SEA_ICE_SLICES[0]);
    }

    function rotateToWorld(x, y, z) {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      // inverse pitch
      const y1 = y * cp + z * sp;
      const z1 = -y * sp + z * cp;
      // inverse yaw
      return { x: x * cy + z1 * sy, y: y1, z: -x * sy + z1 * cy };
    }

    function mapIndex(lat, lon, width, height) {
      const x = Math.max(0, Math.min(width - 1, Math.floor((lon / (2 * Math.PI) + 0.5) * width)));
      const y = Math.max(0, Math.min(height - 1, Math.floor((0.5 - lat / Math.PI) * height)));
      return { x, y, index: (y * width + x) * 4 };
    }

    function decodedElevation(encoded) {
      return encoded / 255 * 170 - 120;
    }

    function drawRasterGlobe() {
      const w = SIZE;
      const h = SIZE;
      const cx = w / 2;
      const cy = h / 2;
      const r = RADIUS;
      const out = context.createImageData(w, h);
      const dst = out.data;
      const base = buffers.basePixels;
      const ice = buffers.icePixels[currentIce.src];
      const elevation = buffers.elevationPixels;
      const fColor = forestColor();

      // --- visual theme (planet itself; classic leaves everything untouched) ---
      const theme = currentTheme || {};
      const palette = theme.palette || null;
      const grade = theme.grade || null;
      const gradeFn = (window.PlanetThemes && window.PlanetThemes.applyGrade) || null;
      const FLOODED_CLASSIC = [14, 24, 25];

      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          const u = (px - cx) / r;
          const v = (cy - py) / r;
          const q = u * u + v * v;
          const di = (py * w + px) * 4;
          if (q > 1) continue;

          const world = rotateToWorld(u, v, Math.sqrt(1 - q));
          const lat = Math.asin(Math.max(-1, Math.min(1, world.y)));
          const lon = Math.atan2(world.x, world.z);
          const p = mapIndex(lat, lon, base.width, base.height);
          const si = p.index;
          const shade = 0.68 + Math.sqrt(1 - q) * 0.32;

          let rr = base.data[si];
          let gg = base.data[si + 1];
          let bb = base.data[si + 2];

          const baseLand = base.data[si + 1] > 40;
          let selectedLand = baseLand;
          let metres = 0;
          if (elevation) {
            metres = decodedElevation(elevation.data[si]);
            selectedLand = metres >= currentSeaLevel;
          }
          const isLand = elevation ? selectedLand : baseLand;

          // --- palette recolor of the base texture (theme) ---
          if (palette) {
            const origLum = (rr + gg + bb) / 3;
            if (isLand && palette.land) {
              const hi = palette.landHi && origLum > 95 ? palette.landHi : palette.land;
              rr = hi[0]; gg = hi[1]; bb = hi[2];
            } else if (!isLand && palette.sea) {
              rr = palette.sea[0]; gg = palette.sea[1]; bb = palette.sea[2];
            }
          }
          if (isLand && landHueShift) { const sh = shiftHue(rr, gg, bb, landHueShift); rr = sh[0]; gg = sh[1]; bb = sh[2]; }

          if (elevation) {
            const exposedShelf = !baseLand && selectedLand && currentSeaLevel < -0.5;
            const floodedCoast = baseLand && !selectedLand && currentSeaLevel > 0.5;
            if (exposedShelf) {
              let land = palette ? (palette.shelf || palette.land || buffers.landColor) : buffers.landColor;
              if (landHueShift) { const sh = shiftHue(land[0], land[1], land[2], landHueShift); land = sh; }
              rr = land[0];
              gg = land[1];
              bb = land[2];
            } else if (floodedCoast) {
              const flooded = palette ? (palette.flooded || palette.sea || FLOODED_CLASSIC) : FLOODED_CLASSIC;
              rr = flooded[0];
              gg = flooded[1];
              bb = flooded[2];
            }
          }

          const forest = buffers.forestPixels[currentForest ? currentForest.src : ""];
          if (forest && forestOpacity > 0) {
            const forestPoint = mapIndex(lat, lon, forest.width, forest.height);
            const fa = (forest.data[forestPoint.index + 3] / 255) * forestOpacity;
            if (fa > 0 && isLand) {
              rr = rr * (1 - fa) + fColor[0] * fa;
              gg = gg * (1 - fa) + fColor[1] * fa;
              bb = bb * (1 - fa) + fColor[2] * fa;
            }
          }

          const permafrost = buffers.permafrostPixels[permafrostSrc || ""];
          if (permafrost && permafrostOpacity > 0) {
            const permafrostPoint = mapIndex(lat, lon, permafrost.width, permafrost.height);
            const pi = permafrostPoint.index;
            const pa = (permafrost.data[pi + 3] / 255) * permafrostOpacity;
            if (pa > 0 && isLand) {
              // Translucent white / cool blue-violet overlay; PNG alpha carries PFR extent.
              const pr = permafrost.data[pi] ?? permafrostColor[0];
              const pg = permafrost.data[pi + 1] ?? permafrostColor[1];
              const pb = permafrost.data[pi + 2] ?? permafrostColor[2];
              rr = rr * (1 - pa) + pr * pa;
              gg = gg * (1 - pa) + pg * pa;
              bb = bb * (1 - pa) + pb * pa;
            }
          }

          // Sea ice is an ocean-only concentration overlay, independent of land ice.
          const seaIce = buffers.seaIcePixels[seaIceSrc || ""];
          if (seaIce && seaIceOpacity > 0 && !isLand) {
            const seaIcePoint = mapIndex(lat, lon, seaIce.width, seaIce.height);
            const sai = seaIcePoint.index;
            const sa = (seaIce.data[sai + 3] / 255) * seaIceOpacity;
            if (sa > 0) {
              const sir = seaIce.data[sai] ?? seaIceColor[0];
              const sig = seaIce.data[sai + 1] ?? seaIceColor[1];
              const sib = seaIce.data[sai + 2] ?? seaIceColor[2];
              rr = rr * (1 - sa) + sir * sa;
              gg = gg * (1 - sa) + sig * sa;
              bb = bb * (1 - sa) + sib * sa;
            }
          }

          const iceR = palette && palette.ice ? palette.ice[0] : ice.data[si];
          const iceG = palette && palette.ice ? palette.ice[1] : ice.data[si + 1];
          const iceB = palette && palette.ice ? palette.ice[2] : ice.data[si + 2];

          const alpha = (ice.data[si + 3] / 255) * iceOpacity;
          let R = Math.round((rr * (1 - alpha) + iceR * alpha) * shade);
          let G = Math.round((gg * (1 - alpha) + iceG * alpha) * shade);
          let B = Math.round((bb * (1 - alpha) + iceB * alpha) * shade);

          // --- theme tone grading (no-op for classic) ---
          if (grade && gradeFn) {
            const graded = gradeFn(R, G, B, px, py, w, h, grade, r);
            R = graded[0]; G = graded[1]; B = graded[2];
          }

          dst[di] = R;
          dst[di + 1] = G;
          dst[di + 2] = B;
          dst[di + 3] = 255;
        }
      }
      context.putImageData(out, 0, 0);
    }

    // Diagnostic, not an automatic scientific verdict: permafrost can occur
    // under forest. Callers can pass a verified conflict region or inspect the
    // current schematic's overlap before deciding whether to mask it.
    function scanForestPermafrostConflicts(region) {
      const forest = buffers.forestPixels[currentForest ? currentForest.src : ""];
      const permafrost = buffers.permafrostPixels[permafrostSrc || ""];
      const empty = {
        forestPixels: 0,
        permafrostPixels: 0,
        overlapPixels: 0,
        overlapFractionOfForest: 0,
        overlapFractionOfPermafrost: 0,
        southernmostConflictLat: null,
        southernmostConflictLon: null,
        region: region || null,
        scientificNote: "Overlap alone does not mean permafrost is absent; verify a source for this period and region."
      };
      if (!forest || !permafrost) return empty;

      let inScope = () => true;
      if (region) {
        const west = Number(region.west);
        const east = Number(region.east);
        const south = Number(region.south);
        const north = Number(region.north);
        inScope = (latDeg, lonDeg) => {
          const longitudeInside = west <= east
            ? lonDeg >= west && lonDeg <= east
            : lonDeg >= west || lonDeg <= east;
          return latDeg >= south && latDeg <= north && longitudeInside;
        };
      }

      let forestPixels = 0;
      let permafrostPixels = 0;
      let overlapPixels = 0;
      let southernmostConflictLat = null;
      let southernmostConflictLon = null;
      let southernmostConflictKey = Infinity;

      const width = permafrost.width;
      const height = permafrost.height;
      for (let py = 0; py < height; py++) {
        const latDeg = (0.5 - (py + 0.5) / height) * 180;
        for (let px = 0; px < width; px++) {
          const lonDeg = ((px + 0.5) / width - 0.5) * 360;
          if (!inScope(latDeg, lonDeg)) continue;

          const pm = mapIndex(latDeg * Math.PI / 180, lonDeg * Math.PI / 180, width, height);
          const pmPresent = permafrost.data[pm.index + 3] > 32;
          let forestPresent = false;
          if (forest.width === width && forest.height === height) {
            forestPresent = forest.data[pm.index + 3] > 32;
          } else {
            const forestPoint = mapIndex(latDeg * Math.PI / 180, lonDeg * Math.PI / 180, forest.width, forest.height);
            forestPresent = forest.data[forestPoint.index + 3] > 32;
          }

          if (pmPresent) permafrostPixels++;
          if (forestPresent) forestPixels++;
          if (pmPresent && forestPresent) {
            overlapPixels++;
            // Longitude is retained for inspection; southernmost means minimum latitude.
            if (latDeg < southernmostConflictKey) {
              southernmostConflictKey = latDeg;
              southernmostConflictLat = latDeg;
              southernmostConflictLon = lonDeg;
            }
          }
        }
      }

      return {
        forestPixels,
        permafrostPixels,
        overlapPixels,
        overlapFractionOfForest: forestPixels ? overlapPixels / forestPixels : 0,
        overlapFractionOfPermafrost: permafrostPixels ? overlapPixels / permafrostPixels : 0,
        southernmostConflictLat,
        southernmostConflictLon,
        region: region || null,
        scientificNote: empty.scientificNote
      };
    }

    function projectTexture(latDeg, lonDeg, cx, cy, r, width, height) {
      const lat = latDeg * Math.PI / 180;
      const lon = lonDeg * Math.PI / 180;
      const wx = Math.cos(lat) * Math.sin(lon);
      const wy = Math.sin(lat);
      const wz = Math.cos(lat) * Math.cos(lon);
      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const vx = wx * cyaw - wz * syaw;
      const vy0 = wy;
      const vz0 = wx * syaw + wz * cyaw;
      const vy = vy0 * cp - vz0 * sp;
      const vz = vy0 * sp + vz0 * cp;
      return { x: cx + vx * r, y: cy - vy * r, z: vz, u: (lonDeg + 180) / 360 * width, v: (90 - latDeg) / 180 * height };
    }

    function clipAtHorizon(points) {
      const edge = 0.015;
      const result = [];
      for (let i = 0; i < points.length; i++) {
        const cur = points[i];
        const prev = points[(i + points.length - 1) % points.length];
        const cin = cur.z >= edge;
        const pin = prev.z >= edge;
        if (cin !== pin) {
          const t = (edge - prev.z) / (cur.z - prev.z);
          result.push({
            x: prev.x + t * (cur.x - prev.x),
            y: prev.y + t * (cur.y - prev.y),
            z: edge,
            u: prev.u + t * (cur.u - prev.u),
            v: prev.v + t * (cur.v - prev.v)
          });
        }
        if (cin) result.push(cur);
      }
      return result;
    }

    function drawTexturedQuad(img, quad) {
      const p0 = quad[0];
      const p1 = quad[1];
      const p2 = quad[3];
      const du1 = p1.u - p0.u;
      const dv1 = p1.v - p0.v;
      const du2 = p2.u - p0.u;
      const dv2 = p2.v - p0.v;
      const det = du1 * dv2 - du2 * dv1;
      if (Math.abs(det) < 0.001) return;
      const a = ((p1.x - p0.x) * dv2 - (p2.x - p0.x) * dv1) / det;
      const c = (du1 * (p2.x - p0.x) - du2 * (p1.x - p0.x)) / det;
      const b = ((p1.y - p0.y) * dv2 - (p2.y - p0.y) * dv1) / det;
      const d = (du1 * (p2.y - p0.y) - du2 * (p1.y - p0.y)) / det;
      const e = p0.x - a * p0.u - c * p0.v;
      const f = p0.y - b * p0.u - d * p0.v;
      const clipped = clipAtHorizon(quad);
      if (clipped.length < 3) return;
      context.save();
      context.setTransform(a, b, c, d, e, f);
      context.beginPath();
      context.moveTo(clipped[0].u, clipped[0].v);
      for (let i = 1; i < clipped.length; i++) context.lineTo(clipped[i].u, clipped[i].v);
      context.closePath();
      context.clip();
      context.drawImage(img, 0, 0);
      context.restore();
    }

    function drawMeshGlobe() {
      const w = SIZE;
      const h = SIZE;
      const cx = w / 2;
      const cy = h / 2;
      const r = RADIUS;
      const step = 5;
      const base = buffers.baseImage;
      const ice = buffers.iceImages[currentIce.src];
      const forest = currentForest ? buffers.forestImages[currentForest.src] : null;
      context.clearRect(0, 0, w, h);
      context.imageSmoothingEnabled = false;
      for (let lat = -90; lat < 90; lat += step) {
        for (let lon = -180; lon < 180; lon += step) {
          const la = Math.min(90, lat + step);
          const lo = Math.min(180, lon + step);
          const quad = [
            projectTexture(lat, lon, cx, cy, r, base.naturalWidth, base.naturalHeight),
            projectTexture(lat, lo, cx, cy, r, base.naturalWidth, base.naturalHeight),
            projectTexture(la, lo, cx, cy, r, base.naturalWidth, base.naturalHeight),
            projectTexture(la, lon, cx, cy, r, base.naturalWidth, base.naturalHeight)
          ];
          drawTexturedQuad(base, quad);
          if (forest) {
            context.save();
            context.globalAlpha = forestOpacity;
            drawTexturedQuad(forest, quad);
            context.restore();
          }
          const permafrostImg = permafrostSrc ? buffers.permafrostImages[permafrostSrc] : null;
          if (permafrostImg && permafrostOpacity > 0) {
            context.save();
            context.globalAlpha = permafrostOpacity;
            drawTexturedQuad(permafrostImg, quad);
            context.restore();
          }
          const seaIceImg = seaIceSrc ? buffers.seaIceImages[seaIceSrc] : null;
          if (seaIceImg && seaIceOpacity > 0) {
            context.save();
            context.globalAlpha = seaIceOpacity;
            drawTexturedQuad(seaIceImg, quad);
            context.restore();
          }
          if (iceOpacity > 0) {
            context.save();
            context.globalAlpha = iceOpacity;
            drawTexturedQuad(ice, quad);
            context.restore();
          }
        }
      }
    }

    function rgba(color, alpha) {
      return "rgba(" + color[0] + ", " + color[1] + ", " + color[2] + ", " + alpha + ")";
    }

    function drawAtmosphere() {
      atmosphereContext.clearRect(0, 0, SIZE, SIZE);
      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const outer = RADIUS * 1.16;
      const g = atmosphereContext.createRadialGradient(cx, cy, 0, cx, cy, outer);

      const themeAtmosphere = (currentTheme && currentTheme.atmosphere) || null;
      if (themeAtmosphere && Array.isArray(themeAtmosphere.stops)) {
        // explicit gradient stops: [[position, [r, g, b, a]], ...]
        themeAtmosphere.stops.forEach(stop => {
          const color = stop[1];
          g.addColorStop(stop[0], "rgba(" + color[0] + ", " + color[1] + ", " + color[2] + ", " + (color[3] == null ? 1 : color[3]) + ")");
        });
      } else if (!themeAtmosphere) {
        // classic original atmosphere
        g.addColorStop(0, "rgba(80, 145, 215, 0)");
        g.addColorStop(RADIUS * 0.78 / outer, "rgba(85, 150, 220, 0)");
        g.addColorStop(RADIUS * 0.92 / outer, "rgba(105, 170, 238, 0.045)");
        g.addColorStop(RADIUS * 0.975 / outer, "rgba(140, 198, 255, 0.17)");
        g.addColorStop(RADIUS * 0.998 / outer, "rgba(180, 220, 255, 0.34)");
        g.addColorStop(RADIUS / outer, "rgba(150, 202, 250, 0.22)");
        g.addColorStop(RADIUS * 1.045 / outer, "rgba(105, 170, 235, 0.09)");
        g.addColorStop(RADIUS * 1.10 / outer, "rgba(85, 145, 215, 0.025)");
        g.addColorStop(1, "rgba(75, 135, 205, 0)");
      } else {
        // themed rim: same geometry as classic, themed colors + strength
        const inner = themeAtmosphere.inner || [105, 170, 238];
        const rim = themeAtmosphere.rim || [140, 198, 255];
        const outerColor = themeAtmosphere.outer || inner;
        const s = themeAtmosphere.strength == null ? 1 : themeAtmosphere.strength;
        g.addColorStop(0, rgba(inner, 0));
        g.addColorStop(RADIUS * 0.78 / outer, rgba(inner, 0));
        g.addColorStop(RADIUS * 0.92 / outer, rgba(inner, 0.045 * s));
        g.addColorStop(RADIUS * 0.975 / outer, rgba(rim, 0.17 * s));
        g.addColorStop(RADIUS * 0.998 / outer, rgba(rim, 0.34 * s));
        g.addColorStop(RADIUS / outer, rgba(rim, 0.22 * s));
        g.addColorStop(RADIUS * 1.045 / outer, rgba(outerColor, 0.09 * s));
        g.addColorStop(RADIUS * 1.10 / outer, rgba(outerColor, 0.025 * s));
        g.addColorStop(1, rgba(outerColor, 0));
      }

      atmosphereContext.globalCompositeOperation = "screen";
      atmosphereContext.fillStyle = g;
      atmosphereContext.fillRect(0, 0, SIZE, SIZE);
      atmosphereContext.globalCompositeOperation = "source-over";
    }

    function draw() {
      if (!ready || !currentIce) return;
      if (buffers.basePixels && buffers.icePixels[currentIce.src]) drawRasterGlobe();
      else drawMeshGlobe();
      lastDrawnSeaLevel = currentSeaLevel;
    }

    function queueDraw() {
      if (drawQueued) return;
      drawQueued = true;
      requestAnimationFrame(() => {
        drawQueued = false;
        draw();
      });
    }

    function setYear(year, month) {
      currentYear = year;
      const ice = nearestIce(year);
      const iceChanged = !currentIce || currentIce.src !== ice.src;
      currentIce = ice;
      const forest = nearestForest(year);
      const forestChanged = !currentForest || currentForest.src !== forest.src;
      currentForest = forest;

      // Sea ice display temporarily disabled in Globe (keep code/data for later re-enable).
      // const seaIceSlice = nearestSeaIce(year);
      // const nextSeaIceSrc = seaIceSlice ? seaIceSlice.src : null;
      // const seaIceChanged = nextSeaIceSrc !== seaIceSrc;
      // seaIceSrc = nextSeaIceSrc;
      // if (seaIceSlice) loadSeaIce(seaIceSlice.src);
      const seaIceChanged = seaIceSrc !== null;
      seaIceSrc = null;

      const sea = seaLevelAt(year);
      const seaChanged = Math.abs(sea - lastDrawnSeaLevel) > 0.15;
      currentSeaLevel = sea;
      if (ready && (iceChanged || forestChanged || seaChanged || seaIceChanged)) queueDraw();
    }

    function setForestOpacity(value) {
      const next = Math.max(0, Math.min(1, Number(value)));
      if (Math.abs(next - forestOpacity) < 0.001) return;
      forestOpacity = next;
      if (ready) queueDraw();
    }

    function setLandHue(value) {
      const next = Math.max(-180, Math.min(180, Math.round(Number(value) || 0)));
      if (next === landHueShift) return;
      landHueShift = next;
      if (ready) queueDraw();
    }

    function setForestHue(value) {
      const next = Math.max(85, Math.min(160, Math.round(Number(value))));
      if (next === forestHue) return;
      forestHue = next;
      if (ready) queueDraw();
    }

    function setPermafrost(src, opacity) {
      const nextSrc = src || null;
      const nextOpacity = opacity == null ? permafrostOpacity : Math.max(0, Math.min(1, Number(opacity)));
      const changed = nextSrc !== permafrostSrc || Math.abs(nextOpacity - permafrostOpacity) > 0.001;
      permafrostSrc = nextSrc;
      permafrostOpacity = nextOpacity;
      if (changed && ready) queueDraw();
    }

    function setPermafrostOpacity(value) {
      const next = Math.max(0, Math.min(1, Number(value)));
      if (Math.abs(next - permafrostOpacity) < 0.001) return;
      permafrostOpacity = next;
      if (ready) queueDraw();
    }

    function setSeaIce(src, opacity) {
      const nextSrc = src || null;
      const nextOpacity = opacity == null ? seaIceOpacity : Math.max(0, Math.min(1, Number(opacity)));
      const changed = nextSrc !== seaIceSrc || Math.abs(nextOpacity - seaIceOpacity) > 0.001;
      seaIceSrc = nextSrc;
      seaIceOpacity = nextOpacity;
      if (changed && ready) queueDraw();
    }

    function setSeaIceOpacity(value) {
      const next = Math.max(0, Math.min(1, Number(value)));
      if (Math.abs(next - seaIceOpacity) < 0.001) return;
      seaIceOpacity = next;
      if (ready) queueDraw();
    }

    function loadSeaIce(src) {
      if (!src) return Promise.resolve(null);
      if (buffers.seaIcePixels[src]) return Promise.resolve(buffers.seaIceImages[src]);
      const key = src.replace("assets/", "");
      const url = assetSource(key);
      return loadImage(url).then(img => {
        buffers.seaIceImages[src] = img;
        buffers.seaIcePixels[src] = readablePixels(img);
        if (ready) queueDraw();
        return img;
      }).catch(err => {
        console.warn("Failed to load sea-ice layer", src, err);
        return null;
      });
    }

    function setIceOpacity(value) {
      const next = Math.max(0, Math.min(1, Number(value)));
      if (Math.abs(next - iceOpacity) < 0.001) return;
      iceOpacity = next;
      if (ready) queueDraw();
    }

    function loadPermafrost(src) {
      if (!src) return Promise.resolve(null);
      if (buffers.permafrostPixels[src]) return Promise.resolve(buffers.permafrostImages[src]);
      const key = src.replace("assets/", "");
      const url = assetSource(key);
      return loadImage(url).then(img => {
        buffers.permafrostImages[src] = img;
        buffers.permafrostPixels[src] = readablePixels(img);
        if (ready) queueDraw();
        return img;
      }).catch(err => {
        console.warn("Failed to load permafrost layer", src, err);
        return null;
      });
    }

    // Select a visual theme for the planet itself (not the UI). Unknown ids fall back to classic.
    function setTheme(id) {
      const themes = window.PlanetThemes;
      const next = themes ? themes.getTheme(id) : { id: "classic", palette: null, grade: null, atmosphere: null };
      if (currentTheme && next && currentTheme.id === next.id) return;
      currentTheme = next;
      drawAtmosphere();
      if (ready) queueDraw();
    }

    function getTheme() {
      return currentTheme ? currentTheme.id : "classic";
    }

    function setYaw(value) {
      yaw = value;
    }

    function getYaw() {
      return yaw;
    }

    function setPitch(value) {
      pitch = value;
    }

    function getPitch() {
      return pitch;
    }

    function project(latDeg, lonDeg) {
      const lat = latDeg * Math.PI / 180;
      const lon = lonDeg * Math.PI / 180;
      const wx = Math.cos(lat) * Math.sin(lon);
      const wy = Math.sin(lat);
      const wz = Math.cos(lat) * Math.cos(lon);
      const cyaw = Math.cos(yaw);
      const syaw = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const vx = wx * cyaw - wz * syaw;
      const vy0 = wy;
      const vz0 = wx * syaw + wz * cyaw;
      const vy = vy0 * cp - vz0 * sp;
      const vz = vy0 * sp + vz0 * cp;
      return {
        x: SIZE / 2 + vx * RADIUS,
        y: SIZE / 2 - vy * RADIUS,
        z: vz
      };
    }

    function hitIce(clientX, clientY) {
      if (!currentIce || !buffers.icePixels[currentIce.src]) return false;
      const rect = canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width * SIZE;
      const y = (clientY - rect.top) / rect.height * SIZE;
      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const r = RADIUS;
      const u = (x - cx) / r;
      const v = (cy - y) / r;
      const q = u * u + v * v;
      if (q > 1) return false;
      const world = rotateToWorld(u, v, Math.sqrt(1 - q));
      const lat = Math.asin(Math.max(-1, Math.min(1, world.y)));
      const lon = Math.atan2(world.x, world.z);
      const pixels = buffers.icePixels[currentIce.src];
      const p = mapIndex(lat, lon, pixels.width, pixels.height);
      return pixels.data[p.index + 3] > 32;
    }

    // Assets are embedded as data URIs when data/assets.js is present, so the
    // dashboard also works from file:// where local images would taint the canvas.
    function assetSource(key) {
      const map = window.PLANET_ASSETS;
      return map && map[key] ? map[key] : "assets/" + key;
    }

    function load() {
      const baseSources = ["world-base.png", ...ICE_SLICES.map(slice => slice.src.replace("assets/", "")), "elevation-0_5deg.png"];
      return Promise.all(baseSources.map(key => loadImage(assetSource(key))))
        .then(images => {
          buffers.baseImage = images[0];
          buffers.basePixels = readablePixels(images[0]);
          ICE_SLICES.forEach((slice, index) => {
            buffers.iceImages[slice.src] = images[index + 1];
            buffers.icePixels[slice.src] = readablePixels(images[index + 1]);
          });
          buffers.elevationPixels = readablePixels(images[images.length - 1]);
          const land = dominantLandColor(buffers.basePixels);
          if (land) buffers.landColor = land;
          ready = true;
          drawAtmosphere();
          draw();
          // Forest slices load separately so missing data does not block the globe.
          return Promise.all(FOREST_SLICES.map(slice => {
            const key = slice.src.replace("assets/", "");
            return loadImage(assetSource(key)).then(img => ({ slice, img })).catch(() => null);
          }));
        })
        .then(results => {
          if (!results) return;
          results.forEach(entry => {
            if (!entry) return;
            buffers.forestImages[entry.slice.src] = entry.img;
            buffers.forestPixels[entry.slice.src] = readablePixels(entry.img);
          });
          if (ready) queueDraw();
        })
        .catch(error => {
          console.error("Failed to load map layers", error);
          throw error;
        });
    }

    return {
      load,
      draw,
      queueDraw,
      setYear,
      setYaw,
      getYaw,
      setPitch,
      getPitch,
      project,
      hitIce,
      size: SIZE,
      radius: RADIUS,
      getIce: () => currentIce,
      getForest: () => currentForest,
      getSeaLevel: () => currentSeaLevel,
      getYear: () => currentYear,
      setForestOpacity,
      setForestHue,
      setLandHue,
      setIceOpacity,
      setPermafrost,
      setPermafrostOpacity,
      loadPermafrost,
      scanForestPermafrostConflicts,
      setSeaIce,
      setSeaIceOpacity,
      loadSeaIce,
      getSeaIce: () => seaIceSrc,
      setTheme,
      getTheme
    };
  }

  window.PlanetGlobe = { create, ICE_SLICES, FOREST_SLICES, SEA_ICE_SLICES };
})();
