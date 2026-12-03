(function () {
  "use strict";

  // ---------- small color helpers ----------

  function clamp255(v) {
    return v < 0 ? 0 : v > 255 ? 255 : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  // Deterministic per-pixel hash for stable film grain (no animation/flicker).
  function hash2(x, y) {
    let n = (x | 0) * 374761393 + (y | 0) * 668265263;
    n = (n ^ (n >> 13)) * 1274126177;
    n = n ^ (n >> 16);
    return (n >>> 0) / 4294967295;
  }

  function smooth01(v) {
    const t = clamp01(v);
    return t * t * (3 - 2 * t);
  }

  // ---------- pure tone grading ----------
  // grade == null means "no changes" (classic theme). Returns integer RGB.
  //   saturation : 1 = unchanged, <1 muted, >1 stronger
  //   contrast   : 1 = unchanged, pivot = mid gray (0..1, default 0.5)
  //   brightness : multiplier, 1 = unchanged
  //   offset     : additive, 0 = unchanged
  //   gamma      : 1 = unchanged (gamma > 1 lifts midtones)
  //   lift       : lift blacks 0..1 (film fade), 0 = unchanged
  //   shadowTint : [dr,dg,db] additive tint in darkest areas
  //   shadowStrength : weight 0..1 for shadowTint
  //   highlightTint : [dr,dg,db] additive tint in brightest areas
  //   highlightStrength : weight 0..1 for highlightTint
  //   vignette   : 0..1 darkening toward disc edge
  //   grain      : 0..~8 deterministic monochrome noise amplitude
  function applyGrade(r, g, b, px, py, w, h, grade, radius) {
    if (!grade) return [clamp255(Math.round(r)), clamp255(Math.round(g)), clamp255(Math.round(b))];

    let R = r;
    let G = g;
    let B = b;

    const lum = 0.2126 * R + 0.7152 * G + 0.0722 * B;

    const sat = grade.saturation == null ? 1 : grade.saturation;
    if (sat !== 1) {
      R = lerp(lum, R, sat);
      G = lerp(lum, G, sat);
      B = lerp(lum, B, sat);
    }

    const con = grade.contrast == null ? 1 : grade.contrast;
    if (con !== 1) {
      const pivot = (grade.pivot == null ? 0.5 : grade.pivot) * 255;
      R = (R - pivot) * con + pivot;
      G = (G - pivot) * con + pivot;
      B = (B - pivot) * con + pivot;
    }

    const bri = grade.brightness == null ? 1 : grade.brightness;
    if (bri !== 1) {
      R *= bri;
      G *= bri;
      B *= bri;
    }

    const off = grade.offset == null ? 0 : grade.offset;
    if (off !== 0) {
      R += off;
      G += off;
      B += off;
    }

    const gamma = grade.gamma == null ? 1 : grade.gamma;
    if (gamma !== 1) {
      R = 255 * Math.pow(clamp01(R / 255), 1 / gamma);
      G = 255 * Math.pow(clamp01(G / 255), 1 / gamma);
      B = 255 * Math.pow(clamp01(B / 255), 1 / gamma);
    }

    const lift = grade.lift == null ? 0 : grade.lift;
    if (lift > 0) {
      // film fade: blacks rise, whites stay put
      R = lift + R * (1 - lift / 255);
      G = lift + G * (1 - lift / 255);
      B = lift + B * (1 - lift / 255);
    }

    const lum01 = clamp01((0.2126 * R + 0.7152 * G + 0.0722 * B) / 255);
    const shadowAmt = (1 - lum01) * (1 - lum01) * (grade.shadowStrength == null ? 0 : grade.shadowStrength);
    if (shadowAmt > 0 && grade.shadowTint) {
      R += grade.shadowTint[0] * shadowAmt;
      G += grade.shadowTint[1] * shadowAmt;
      B += grade.shadowTint[2] * shadowAmt;
    }
    const hiAmt = lum01 * lum01 * (grade.highlightStrength == null ? 0 : grade.highlightStrength);
    if (hiAmt > 0 && grade.highlightTint) {
      R += grade.highlightTint[0] * hiAmt;
      G += grade.highlightTint[1] * hiAmt;
      B += grade.highlightTint[2] * hiAmt;
    }

    const vig = grade.vignette == null ? 0 : grade.vignette;
    if (vig > 0 && w > 0 && h > 0) {
      const cx = w / 2;
      const cy = h / 2;
      const rr = radius || w * 0.415;
      const dx = (px - cx) / rr;
      const dy = (py - cy) / rr;
      const d = Math.sqrt(dx * dx + dy * dy);
      const f = 1 - vig * smooth01(d);
      R *= f;
      G *= f;
      B *= f;
    }

    const grain = grade.grain == null ? 0 : grade.grain;
    if (grain > 0) {
      const n = (hash2(px, py) * 2 - 1) * grain;
      R += n;
      G += n;
      B += n;
    }

    return [clamp255(Math.round(R)), clamp255(Math.round(G)), clamp255(Math.round(B))];
  }

  // ---------- atmosphere ----------
  // stops: [[position, [r,g,b,a]], ...] exactly as CanvasGradient addColorStop
  // classic keeps the original globe.js stops byte-for-byte.
  const CLASSIC_ATMOSPHERE_STOPS = null; // globe.js falls back to its own default

  // ---------- themes ----------
  // palette keys (all optional; null palette = keep base texture colors):
  //   sea, land, landHi, ice, flooded, shelf
  // forest keys: forestSat, forestLight, forestHueShift (degrees)
  // atmosphere keys: stops | { inner, rim, outer, innerAlpha, rimAlpha, outerAlpha, strength }

  const THEMES = [
    {
      id: "classic",
      name: "Как сейчас",
      nameEn: "As now",
      hint: "текущий стиль глобуса без изменений",
      hintEn: "current globe style, unchanged",
      palette: null,
      grade: null,
      forestSat: null,
      forestLight: null,
      forestHueShift: 0,
      atmosphere: null
    },
    {
      id: "vintage-space",
      name: "Ретро-космос",
      nameEn: "Retro space",
      hint: "реалистично, как старые снимки планеты из космоса",
      hintEn: "realistic, like old planetary photos from space",
      palette: {
        // realistic but restrained Earth colors, slightly muted for vintage print
        sea: [24, 46, 64],        // deep ocean blue, not neon
        land: [126, 108, 82],     // sandy olive earth
        landHi: [152, 134, 104],  // lighter sand
        ice: [234, 232, 218],     // warm faded white
        flooded: [14, 32, 52],    // flooded coast water
        shelf: [126, 108, 82]     // exposed shelf reads as land
      },
      grade: {
        saturation: 0.80,
        contrast: 0.94,
        brightness: 1.0,
        lift: 6,                       // faded blacks
        gamma: 1.02,
        shadowTint: [2, 1, -1], shadowStrength: 0.5,     // cool shadows
        highlightTint: [4, 2, -1], highlightStrength: 0.5, // warm highlights
        vignette: 0.12,                // old lens vignette
        grain: 3                       // film grain
      },
      forestSat: null,
      forestLight: null,
      forestHueShift: 0,
      atmosphere: {
        inner: [200, 208, 214], rim: [218, 226, 232], outer: [190, 200, 210],
        strength: 0.75
      }
    },
    {
      id: "kodak-portra",
      name: "Кодак Портра",
      nameEn: "Kodak Portra",
      hint: "мягкие пастельные тона цветной плёнки Kodak Portra",
      hintEn: "soft pastel tones of Kodak Portra color film",
      palette: null,                   // Portra renders natural colors; grading does the rest
      grade: {
        saturation: 0.85,              // Portra is gently undersaturated
        contrast: 0.94,                // soft, forgiving contrast
        brightness: 1.01,
        lift: 5,                       // creamy shadows, no crushed blacks
        gamma: 1.04,                   // slightly lifted midtones, pastel
        shadowTint: [1, 2, 4], shadowStrength: 0.55,      // cool shadows
        highlightTint: [4, 3, 1], highlightStrength: 0.55, // warm creamy highlights
        vignette: 0.03,
        grain: 2                       // fine grain
      },
      forestSat: null,                 // keep forest hue slider; slightly calmer green
      forestLight: null,
      forestHueShift: 0,
      atmosphere: {
        inner: [196, 204, 208], rim: [216, 222, 222], outer: [190, 198, 202],
        strength: 0.7
      }
    },
    {
      id: "realistic",
      name: "Реалистично",
      nameEn: "Realistic",
      hint: "реалистичные, контрастные, но сдержанные цвета",
      hintEn: "realistic, contrasting but restrained colors",
      palette: {
        // natural Earth tones, clear but restrained
        sea: [28, 54, 74],       // deep natural ocean, muted
        land: [124, 120, 96],    // muted olive-tan earth
        landHi: [148, 142, 114], // lighter sunlit land
        ice: [236, 240, 238],    // clean cold ice/snow
        flooded: [22, 44, 62],   // deeper coastal water
        shelf: [124, 120, 96]    // exposed shelf reads as land
      },
      grade: {
        saturation: 0.78,        // natural, restrained
        contrast: 1.05,          // clearer separation, still restrained
        brightness: 1.0,
        lift: 0,
        gamma: 1.0,
        shadowTint: [0, 1, 2], shadowStrength: 0.15,     // subtle cool shadows
        highlightTint: [2, 1, 0], highlightStrength: 0.10, // subtle warm light
        vignette: 0.03,
        grain: 0
      },
      forestSat: 18,               // natural muted forest green
      forestLight: 17,
      forestHueShift: -2,          // slightly natural olive-green
      atmosphere: {
        inner: [130, 175, 225], rim: [165, 205, 242], outer: [120, 165, 218],
        strength: 0.85
      }
    },
    {
      id: "blue-marble",
      name: "The Blue Marble",
      nameEn: "The Blue Marble",
      hint: "контрастная тема, отсылка к снимку Apollo 17; вода тёмная",
      hintEn: "contrasting theme referencing the Apollo 17 photo; dark water",
      palette: {
        // Apollo 17 Blue Marble: dark ocean, vivid-but-natural continents
        sea: [18, 30, 44],       // very dark deep ocean
        land: [100, 110, 84],    // natural green-brown land
        landHi: [136, 138, 108], // sunlit tan/green
        ice: [242, 244, 246],    // bright cloud-white ice
        flooded: [14, 24, 36],   // deeper flooded water
        shelf: [100, 110, 84]    // exposed shelf reads as land
      },
      grade: {
        saturation: 0.74,        // vivid but controlled
        contrast: 1.12,          // strong contrast like the photo
        brightness: 1.0,
        lift: 0,
        gamma: 1.0,
        shadowTint: [0, 0, 4], shadowStrength: 0.20,     // deep ocean shadows
        highlightTint: [2, 2, 2], highlightStrength: 0.12, // bright highlights
        vignette: 0.05,
        grain: 0
      },
      forestSat: 22,               // clear natural forest
      forestLight: 16,
      forestHueShift: 0,
      atmosphere: {
        inner: [100, 160, 235], rim: [150, 200, 255], outer: [90, 150, 225],
        strength: 1.0
      }
    },
    {
      id: "scientific",
      name: "Scientific",
      nameEn: "Scientific",
      hint: "тёмная тема, близкая к нынешней; суша спокойного землянистого цвета",
      hintEn: "dark theme close to current; calm earthy land",
      palette: {
        // dark scientific map: calm earthy land, dark neutral sea
        sea: [16, 24, 26],       // dark neutral sea, close to classic
        land: [112, 100, 82],    // calm earthy brown/taupe
        landHi: [136, 124, 102], // lighter earth
        ice: [224, 230, 228],    // muted ice, close to classic
        flooded: [12, 20, 22],   // dark flooded coast
        shelf: [112, 100, 82]    // exposed shelf reads as earth
      },
      grade: {
        saturation: 0.88,        // restrained, scientific
        contrast: 1.02,          // clear but not harsh
        brightness: 1.0,
        lift: 0,
        gamma: 1.0,
        shadowTint: [1, 1, 0], shadowStrength: 0.10,     // subtle warm earth shadow
        highlightTint: [1, 1, 1], highlightStrength: 0.08,
        vignette: 0.02,
        grain: 0
      },
      forestSat: 16,               // muted, scientific forest
      forestLight: 17,
      forestHueShift: -8,          // olive-earth green, not vivid
      atmosphere: {
        inner: [140, 170, 200], rim: [170, 195, 220], outer: [130, 160, 190],
        strength: 0.75
      }
    }
  ];

  const BY_ID = {};
  THEMES.forEach(theme => { BY_ID[theme.id] = theme; });

  const DEFAULT_THEME_ID = "classic";

  function getTheme(id) {
    return BY_ID[id] || BY_ID[DEFAULT_THEME_ID];
  }

  function list() {
    return THEMES.map(theme => ({ id: theme.id, name: theme.name, nameEn: theme.nameEn || theme.name, hint: theme.hint, hintEn: theme.hintEn || theme.hint }));
  }

  window.PlanetThemes = {
    THEMES,
    DEFAULT_THEME_ID,
    getTheme,
    list,
    applyGrade,
    CLASSIC_ATMOSPHERE_STOPS
  };
})();
