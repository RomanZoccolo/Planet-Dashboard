(function () {
  "use strict";

  const TRAIL_BASE = 2800;   // ms at speed=1
  const FLASH_MS = 180;
  const WAVE_BASE = 3400;    // ms at speed=1
  const MAX_ACTIVE = 5;
  const LABEL_HOLD_MS = 4200;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function destLatLon(latDeg, lonDeg, bearing, angDist) {
    const lat = latDeg * Math.PI / 180;
    const lon = lonDeg * Math.PI / 180;
    const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
    const sinD = Math.sin(angDist), cosD = Math.cos(angDist);
    const lat2 = Math.asin(sinLat * cosD + cosLat * sinD * Math.cos(bearing));
    const lon2 = lon + Math.atan2(Math.sin(bearing) * sinD * cosLat, cosD - sinLat * Math.sin(lat2));
    return [lat2 * 180 / Math.PI, lon2 * 180 / Math.PI];
  }

  function create(options) {
    const canvas = options.canvas;
    const globe = options.globe;
    const data = Array.isArray(options.data) ? options.data : (window.METEOR_DATA || []);
    const labelContainer = options.labelContainer || null;
    const ctx = canvas.getContext("2d");
    const SIZE = globe.size;
    canvas.width = canvas.height = SIZE;
    ctx.imageSmoothingEnabled = false;

    let previousYear = null;
    let lastYear = null;
    let active = [];       // {id,ev,phase,t0,trailMs,waveMs,labelShown}
    let impacted = new Set();
    let raf = 0;
    let speed = 0.35;      // flight speed multiplier
    let trailAlpha = 0.35; // trail line alpha (0..1)
    let waveSpeed = 0.35;  // wave speed multiplier
    let minScale = 1;      // 1 all, 2 >=10kt, 3 >=100kt, 4 >=1Mt
    let lastRenderWall = 0;
    let msPerYear = 100;   // smoothed estimate for timeline-synced approach
    let lastDir = 0;

    function sizeFor(mt) {
      if (mt == null) return 1;
      if (mt >= 1) return 3;
      if (mt >= 0.05) return 2;
      return 1;
    }

    function passesFilter(ev) {
      if (minScale <= 1) return true;
      const mt = ev.mt;
      if (minScale === 2) return mt == null || mt >= 0.01;
      if (minScale === 3) return mt != null && mt >= 0.1;
      if (minScale === 4) return mt != null && mt >= 1;
      return true;
    }

    function leadYears() {
      return clamp(Math.round(140 / clamp(speed, 0.1, 1.5)), 30, 700);
    }

    function trailMsNow() { return TRAIL_BASE / clamp(speed, 0.1, 1.5); }
    function waveMsNow() { return WAVE_BASE / clamp(waveSpeed, 0.1, 1.5); }

    function showLabel(ev) {
      if (!labelContainer) return;
      const id = String(ev.id || ev.name || "");
      const existing = labelContainer.querySelector('.meteor-label-item[data-mid="' + id.replace(/"/g, '\\"') + '"]');
      if (existing) existing.remove();
      const item = document.createElement("div");
      item.className = "meteor-label-item";
      item.dataset.mid = id;
      const dot = document.createElement("span");
      dot.className = "meteor-dot";
      dot.setAttribute("aria-hidden", "true");
      const name = document.createElement("span");
      name.className = "meteor-label-name";
      name.textContent = ev.name || (window.PlanetMini && window.PlanetMini.i18n ? window.PlanetMini.i18n.t("meteor.name") : "Meteorite");
      item.appendChild(dot);
      item.appendChild(name);
      labelContainer.hidden = false;
      labelContainer.appendChild(item);
      setTimeout(() => {
        item.classList.add("is-leaving");
        setTimeout(() => {
          item.remove();
          if (!labelContainer) return;
          if (labelContainer.querySelector(".extinction-item") || labelContainer.querySelector(".meteor-label-item")) return;
          labelContainer.hidden = true;
        }, 600);
      }, LABEL_HOLD_MS);
    }

    function removeActive(id) {
      active = active.filter(a => a.id !== id);
    }

    function findActive(id) {
      for (let i = 0; i < active.length; i++) if (active[i].id === id) return active[i];
      return null;
    }

    function ensureApproach(ev, year, startY, lead, delta, rapid) {
      if (impacted.has(ev.id)) return;
      let a = findActive(ev.id);
      const p = globe.project(ev.lat, ev.lon);
      if (p.z <= 0.02) { removeActive(ev.id); return; }

      const progress = clamp((year - startY) / lead, 0, 0.999);
      // Timeline-synced: meteor reaches impact as year reaches ev.year.
      // Smooth between steps by matching animation rate to playback rate.
      const tMs = clamp(lead * msPerYear, 400, 60000);
      const t0 = performance.now() - progress * tMs;
      const showLabelOk = !rapid && delta > 0 && delta <= 15;

      if (!a || a.phase !== "approach") {
        let h = 0;
        const id = String(ev.id || ev.name || "");
        for (let i = 0; i < id.length; i++) h = ((h * 31) + id.charCodeAt(i)) | 0;
        const ang = ((h >>> 0) % 360) * Math.PI / 180;
        const dist = SIZE * 1.35;
        a = {
          id: ev.id, ev, phase: "approach",
          sx: p.x + Math.cos(ang) * dist,
          sy: p.y + Math.sin(ang) * dist * 0.45 - SIZE * 0.25,
          lat: ev.lat, lon: ev.lon, size: sizeFor(ev.mt),
          t0, trailMs: tMs, waveMs: waveMsNow(), labelShown: false,
          showLabelOk
        };
        active.push(a);
        if (active.length > MAX_ACTIVE) active.shift();
      } else {
        a.t0 = t0;
        a.trailMs = tMs;
        a.showLabelOk = showLabelOk;
      }
    }

    function triggerImpact(ev, showLabelOk) {
      const p = globe.project(ev.lat, ev.lon);
      if (p.z <= 0.02) { impacted.add(ev.id); removeActive(ev.id); return; }
      removeActive(ev.id);
      impacted.add(ev.id);
      if (showLabelOk) showLabel(ev);
      active.push({
        id: ev.id, ev, phase: "impact",
        lat: ev.lat, lon: ev.lon, size: sizeFor(ev.mt),
        t0: performance.now(),
        trailMs: trailMsNow(), waveMs: waveMsNow(), labelShown: !!showLabelOk, showLabelOk: !!showLabelOk
      });
      if (active.length > MAX_ACTIVE) active.shift();
    }

    function ensureImpact(ev, year, movedForward, prev, delta, rapid) {
      const wasBefore = prev !== null && prev < ev.year;
      const isNow = year >= ev.year;
      if (!isNow || impacted.has(ev.id)) return;
      const directHit = year === ev.year;
      const isSurf = delta > 15;
      if (isSurf) {
        impacted.add(ev.id);
        removeActive(ev.id);
        return;
      }
      if (!movedForward || prev === null) {
        // rewinding or initial state: mark as already happened, no animation
        impacted.add(ev.id);
        removeActive(ev.id);
        return;
      }
      if (wasBefore) {
        const showLabelOk = !rapid && delta > 0 && delta <= 15;
        triggerImpact(ev, showLabelOk);
      } else {
        impacted.add(ev.id);
      }
    }

    function impactScreenPoint(a) {
      const p = globe.project(a.lat, a.lon);
      let tx = p.x, ty = p.y;
      if (a.ev && a.ev.kind === "airburst") {
        const cx = SIZE / 2, cy = SIZE / 2;
        let dx = tx - cx, dy = ty - cy;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        dx /= len; dy /= len;
        const off = 8 + a.size * 3;
        tx += dx * off;
        ty += dy * off;
      }
      return { x: tx, y: ty, z: p.z };
    }

    function strokeGeoCircle(lat, lon, angDist, altPx) {
      const steps = 72;
      const cx = SIZE / 2, cy = SIZE / 2;
      const alt = altPx || 0;
      let drawing = false;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const b = (i / steps) * Math.PI * 2;
        const ll = destLatLon(lat, lon, b, angDist);
        const p = globe.project(ll[0], ll[1]);
        if (p.z > 0.02) {
          let x = p.x, y = p.y;
          if (alt !== 0) {
            const dx = x - cx, dy = y - cy;
            const len = Math.sqrt(dx * dx + dy * dy) || 1;
            x += (dx / len) * alt;
            y += (dy / len) * alt;
          }
          x = Math.round(x); y = Math.round(y);
          if (!drawing) { ctx.moveTo(x, y); drawing = true; }
          else ctx.lineTo(x, y);
        } else if (drawing) { ctx.stroke(); ctx.beginPath(); drawing = false; }
      }
      if (drawing) ctx.stroke();
    }

    function drawFrame(now) {
      ctx.clearRect(0, 0, SIZE, SIZE);
      ctx.imageSmoothingEnabled = false;
      const next = [];

      for (let i = 0; i < active.length; i++) {
        const a = active[i];
        const elapsed = now - a.t0;

        if (a.phase === "approach") {
          const t = clamp((now - a.t0) / a.trailMs, 0, 1);
          if (t >= 0.995) {
            // Hold at target; year crossing in render() triggers the impact.
            const p = globe.project(a.lat, a.lon);
            if (p.z > 0.02) {
              ctx.fillStyle = "rgba(255, 248, 220, 0.95)";
              ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
            }
            next.push(a);
            continue;
          }
          const p = globe.project(a.lat, a.lon);
          if (p.z <= 0.02) { next.push(a); continue; }
          const tx = p.x, ty = p.y;
          const fadeIn = clamp((t - 0.08) / 0.22, 0, 1);
          const x = a.sx + (tx - a.sx) * t;
          const y = a.sy + (ty - a.sy) * t;
          const headAlpha = 0.95 * fadeIn;
          const lineAlpha = trailAlpha * fadeIn;
          if (lineAlpha > 0.01) {
            ctx.strokeStyle = "rgba(255, 236, 190, " + lineAlpha.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(x, y); ctx.stroke();
          }
          if (headAlpha > 0.01) {
            ctx.fillStyle = "rgba(255, 248, 220, " + headAlpha.toFixed(3) + ")";
            ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
          }
          next.push(a);
          continue;
        }

        // impact phase: flash then wave
        const total = FLASH_MS + a.waveMs;
        if (elapsed >= total) continue;
        next.push(a);
        const ip = impactScreenPoint(a);
        if (ip.z <= 0.02) continue;

        if (elapsed < FLASH_MS) {
          if (!a.labelShown && a.showLabelOk !== false) { a.labelShown = true; showLabel(a.ev); }
          const ft = elapsed / FLASH_MS;
          const r = (2 + a.size * 2) * (1 - ft * 0.3);
          const alpha = 1 - ft * 0.2;
          ctx.fillStyle = "rgba(255, 255, 235, " + alpha.toFixed(3) + ")";
          ctx.fillRect(Math.round(ip.x - r), Math.round(ip.y - r), Math.max(2, Math.round(r * 2)), Math.max(2, Math.round(r * 2)));
          ctx.fillStyle = "rgba(255, 200, 120, " + (alpha * 0.8).toFixed(3) + ")";
          ctx.fillRect(Math.round(ip.x) - 1, Math.round(ip.y) - 1, 3, 3);
        } else {
          if (!a.labelShown && a.showLabelOk !== false) { a.labelShown = true; showLabel(a.ev); }
          const wt = (elapsed - FLASH_MS) / a.waveMs;
          const alpha = (1 - wt) * 0.55;
          // wave in planet space (perspective)
          const airburst = a.ev && a.ev.kind === "airburst";
          const maxA = (airburst ? 0.045 : 0.05) + a.size * 0.025;
          const angDist = 0.008 + wt * maxA;
          const altPx = airburst ? (8 + a.size * 3) : 0;
          ctx.strokeStyle = "rgba(255, 220, 170, " + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          strokeGeoCircle(a.lat, a.lon, angDist, altPx);
          if (wt < 0.45) {
            ctx.strokeStyle = "rgba(255, 245, 220, " + ((0.45 - wt) * 0.5).toFixed(3) + ")";
            ctx.lineWidth = 1;
            strokeGeoCircle(a.lat, a.lon, angDist * 0.55, altPx);
          }
        }
      }

      active = next;
      if (active.length) raf = requestAnimationFrame(tick);
      else { raf = 0; ctx.clearRect(0, 0, SIZE, SIZE); }
    }

    function tick(now) {
      raf = 0;
      drawFrame(now);
      if (active.length && !raf) raf = requestAnimationFrame(tick);
    }

    function render(year) {
      lastYear = year;
      const now = performance.now();
      const dt = now - lastRenderWall;
      const prev = previousYear;
      const delta = prev !== null ? Math.abs(year - prev) : 999;
      const movedForward = prev !== null && year > prev;
      const dir = year > (prev == null ? year : prev) ? 1 : year < (prev == null ? year : prev) ? -1 : 0;
      const dirFlip = dir !== 0 && lastDir !== 0 && dir !== lastDir;
      const rapid = dirFlip && dt < 250;

      if (prev !== null && delta > 0 && delta <= 30 && dt > 30 && dt < 2000) {
        const sample = dt / delta;
        const ratio = sample / (msPerYear || sample);
        msPerYear = (ratio > 3 || ratio < 0.33) ? sample : clamp(msPerYear * 0.7 + sample * 0.3, 2, 1000);
      }
      lastRenderWall = now;
      if (dir !== 0) lastDir = dir;

      if (previousYear !== null && year < previousYear) {
        // Rewinding: keep impacts that are still in the past, drop future ones.
        active = [];
        for (let i = 0; i < data.length; i++) {
          if (data[i].year > year) impacted.delete(data[i].id);
        }
        ctx.clearRect(0, 0, SIZE, SIZE);
      }

      previousYear = year;

      const lead = leadYears();
      for (let i = 0; i < data.length; i++) {
        const ev = data[i];
        if (!passesFilter(ev)) { removeActive(ev.id); impacted.delete(ev.id); continue; }
        const startY = ev.year - lead;
        if (year < startY) { removeActive(ev.id); impacted.delete(ev.id); continue; }
        if (year < ev.year) {
          impacted.delete(ev.id);
          if (delta > 15) { removeActive(ev.id); continue; }
          ensureApproach(ev, year, startY, lead, delta, rapid);
        } else {
          ensureImpact(ev, year, movedForward, prev, delta, rapid);
        }
      }
      if (active.length && !raf) raf = requestAnimationFrame(tick);
    }

    function clear() {
      active = [];
      impacted.clear();
      previousYear = null;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      ctx.clearRect(0, 0, SIZE, SIZE);
    }

    function setSpeed(value) {
      const n = Number(value);
      speed = Number.isFinite(n) ? clamp(n, 0.1, 1.5) : 0.35;
      if (lastYear !== null) { previousYear = lastYear; render(lastYear); }
    }

    function setTrail(value) {
      const n = Number(value);
      trailAlpha = Number.isFinite(n) ? clamp(n, 0, 1) : 0.35;
    }

    function setWaveSpeed(value) {
      const n = Number(value);
      waveSpeed = Number.isFinite(n) ? clamp(n, 0.1, 1.5) : 0.35;
    }

    function setMinScale(value) {
      const n = Math.round(Number(value));
      minScale = Number.isFinite(n) ? clamp(n, 1, 4) : 1;
      if (lastYear !== null) { previousYear = lastYear; render(lastYear); }
    }

    return { draw: render, clear, getActive: () => active.slice(), setSpeed, setTrail, setWaveSpeed, setMinScale };
  }

  window.PlanetMeteors = { create };
})();
