(function () {
  "use strict";

  const $ = id => document.getElementById(id);

  function lang() {
    const i18n = window.PlanetMini && window.PlanetMini.i18n;
    return i18n ? i18n.getLang() : "en";
  }

  function formatAge(years) {
    const n = Math.max(0, Math.round(years));
    return n.toLocaleString(lang() === "ru" ? "ru-RU" : "en-US");
  }

  function ageLabel(years) {
    const n = Math.max(0, Math.round(years));
    const ru = lang() === "ru";
    if (!ru) return formatAge(n) + " years";
    // simple Russian plural
    const abs = Math.abs(n);
    const last2 = abs % 100;
    const last = abs % 10;
    let word = "лет";
    if (last2 < 11 || last2 > 14) {
      if (last === 1) word = "год";
      else if (last >= 2 && last <= 4) word = "года";
    }
    return formatAge(n) + " " + word;
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function longLivedItems() {
    const D = window.LIVING_LONG_LIVED_DATA;
    const list = (D && Array.isArray(D.organisms)) ? D.organisms : [];
    const imgs = (window.PlanetMini && window.PlanetMini.longLivedImages && window.PlanetMini.longLivedImages.get)
      ? (window.PlanetMini.longLivedImages.get() || {})
      : {};
    return list.map(o => {
      const ru = lang() === "ru";
      const image = imgs[o.key] || o.image || "";
      return {
        key: o.key,
        name: ru ? (o.nameRu || o.name) : (o.name || o.nameRu),
        image,
        yearStart: o.birthYear,
        yearEnd: null,
        // details shown on hover
        detail: ru ? (o.typeRu || o.type || "") : (o.type || o.typeRu || ""),
        location: ru ? (o.locationRu || o.location || "") : (o.location || o.locationRu || ""),
        birthYear: o.birthYear,
        lat: o.lat,
        lon: o.lon
      };
    });
  }

  function civilizationItems() {
    const list = Array.isArray(window.CIVILIZATION_PLACES_DATA) ? window.CIVILIZATION_PLACES_DATA
      : (Array.isArray(window.HISTORY_FRAGMENTS_DATA) ? window.HISTORY_FRAGMENTS_DATA : []);
    const imgs = (window.PlanetMini && window.PlanetMini.civilizationImages && window.PlanetMini.civilizationImages.get)
      ? (window.PlanetMini.civilizationImages.get() || {})
      : {};
    return list.map(o => {
      const ru = lang() === "ru";
      const image = imgs[o.key] || o.image || "";
      return {
        key: o.key,
        name: ru ? (o.nameRu || o.name) : (o.name || o.nameRu),
        image,
        yearStart: o.yearStart,
        yearEnd: o.yearEnd == null ? null : o.yearEnd,
        detail: ru ? (o.noteRu || o.note || "") : (o.note || o.noteRu || ""),
        location: "",
        birthYear: null,
        lat: o.lat,
        lon: o.lon
      };
    });
  }

  function panelTitle(kind) {
    const ru = lang() === "ru";
    if (kind === "longlived") return ru ? "Ныне живущие долгожители" : "Living long-lived organisms";
    if (kind === "history") return ru ? "Цивилизация" : "Civilization";
    return "";
  }

  function ageText(item, kind, year) {
    const start = item.birthYear != null ? item.birthYear : item.yearStart;
    if (start == null) return "";
    const age = year - start;
    if (age >= 0) return ageLabel(age);
    return "";
  }

  function hoverText(item, kind, year) {
    if (kind === "longlived") {
      const parts = [];
      if (item.detail) parts.push(item.detail);
      if (item.location) parts.push(item.location);
      return parts.join(" · ");
    }
    const parts = [];
    if (item.detail) parts.push(item.detail);
    return parts.join(" · ");
  }

  function createPanel(options) {
    const container = options.container;
    const getItems = options.getItems;
    const kind = options.kind || "generic"; // "longlived" | "history"
    const onHover = options.onHover || null;
    const onLeave = options.onLeave || null;
    let currentYear = null;
    let enabled = options.enabled !== false;
    let lastFullSig = "";
    let collapsed = false;

    function existsAt(item, year) {
      if (item.yearStart == null) return false;
      if (year < item.yearStart) return false;
      if (item.yearEnd != null && year > item.yearEnd) return false;
      return true;
    }

    function ensureTitle() {
      const title = panelTitle(kind);
      let el = container.querySelector(".globe-list-title");
      if (title) {
        if (!el) {
          el = document.createElement("div");
          el.className = "globe-list-title";

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "globe-list-toggle";
          btn.setAttribute("aria-label", "Toggle list");
          btn.setAttribute("aria-expanded", "true");
          btn.innerHTML = '<svg viewBox="0 0 10 10" aria-hidden="true" focusable="false"><polyline points="2,3 5,6 8,3"></polyline></svg>';
          btn.addEventListener("click", function (e) {
            e.preventDefault();
            e.stopPropagation();
            collapsed = !collapsed;
            container.classList.toggle("is-collapsed", collapsed);
            el.classList.toggle("is-collapsed", collapsed);
            btn.setAttribute("aria-expanded", String(!collapsed));
          });

          const text = document.createElement("span");
          text.className = "globe-list-title-text";

          // Left panel: toggle on the left of title. Right panel: toggle on the right (symmetric).
          if (kind === "history") {
            el.appendChild(text);
            el.appendChild(btn);
          } else {
            el.appendChild(btn);
            el.appendChild(text);
          }
          container.insertBefore(el, container.firstChild);
        }
        const textEl = el.querySelector(".globe-list-title-text");
        if (textEl && textEl.textContent !== title) textEl.textContent = title;
        const btn = el.querySelector(".globe-list-toggle");
        if (btn) btn.setAttribute("aria-expanded", String(!collapsed));
        el.classList.toggle("is-collapsed", collapsed);
        container.classList.toggle("is-collapsed", collapsed);
      } else if (el) {
        el.remove();
      }
    }

    function buildNameLine(item, year) {
      const name = document.createElement("span");
      name.className = "globe-list-name";

      const age = ageText(item, kind, year);
      const ageEl = document.createElement("span");
      ageEl.className = "globe-list-age";
      ageEl.textContent = age;
      ageEl.style.display = age ? "" : "none";

      const nameText = document.createElement("span");
      nameText.className = "globe-list-name-text";
      nameText.textContent = item.name || "";

      const hover = hoverText(item, kind, year);
      const detail = document.createElement("span");
      detail.className = "globe-list-detail";
      detail.textContent = hover;
      detail.style.display = hover ? "" : "none";

      if (kind === "history") {
        // left-to-right on hover: description - date/age - name
        name.appendChild(detail);
        name.appendChild(ageEl);
        name.appendChild(document.createTextNode(" "));
        name.appendChild(nameText);
      } else {
        name.appendChild(nameText);
        name.appendChild(document.createTextNode(" "));
        name.appendChild(ageEl);
        name.appendChild(detail);
      }

      return name;
    }

    function buildItem(item, year) {
      const el = document.createElement("div");
      el.className = "globe-list-item globe-list-item--" + kind;
      el.dataset.key = String(item.key);

      if (item.image) {
        const img = document.createElement("img");
        img.className = "globe-list-image";
        img.src = item.image;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.addEventListener("pointerenter", function (e) {
          if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          container.classList.add("has-image-hover");
          Array.from(container.querySelectorAll(".globe-list-item.is-image-hover")).forEach(n => n.classList.remove("is-image-hover"));
          el.classList.add("is-image-hover");
        });
        img.addEventListener("pointerleave", function (e) {
          if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
          const to = e.relatedTarget;
          const toImg = to && to.closest ? to.closest(".globe-list-image") : null;
          if (toImg && container.contains(toImg)) return; // moving to another image in same list
          el.classList.remove("is-image-hover");
          container.classList.remove("has-image-hover");
        });
        el.appendChild(img);
      }

      const body = document.createElement("span");
      body.className = "globe-list-body";
      body.appendChild(buildNameLine(item, year));
      el.appendChild(body);

      el.addEventListener("mouseenter", function () {
        if (onHover) onHover(item, kind, el);
      });
      el.addEventListener("mouseleave", function () {
        if (onLeave) onLeave(item, kind, el);
      });

      return el;
    }

    function updateItem(el, item, year) {
      const nameEl = el.querySelector(".globe-list-name");
      if (nameEl) {
        const nameText = nameEl.querySelector(".globe-list-name-text");
        const nextName = item.name || "";
        if (nameText) {
          if (nameText.textContent !== nextName) nameText.textContent = nextName;
        }

        const age = ageText(item, kind, year);
        const ageEl = nameEl.querySelector(".globe-list-age");
        if (ageEl) {
          if (ageEl.textContent !== age) ageEl.textContent = age;
          ageEl.style.display = age ? "" : "none";
        }

        const hover = hoverText(item, kind, year);
        const detail = nameEl.querySelector(".globe-list-detail");
        if (detail) {
          if (detail.textContent !== hover) detail.textContent = hover;
          detail.style.display = hover ? "" : "none";
        }
        if (hover) el.setAttribute("title", hover);
        else el.removeAttribute("title");
      }

      // image (may change via avatar override)
      const img = el.querySelector(".globe-list-image");
      if (item.image) {
        if (img) {
          if (img.getAttribute("src") !== item.image) img.setAttribute("src", item.image);
        } else {
          const newImg = document.createElement("img");
          newImg.className = "globe-list-image";
          newImg.src = item.image;
          newImg.alt = "";
          newImg.loading = "lazy";
          newImg.decoding = "async";
          el.insertBefore(newImg, el.firstChild);
        }
      } else if (img) {
        img.remove();
      }
    }

    function render(year) {
      if (!container) return;
      currentYear = year;
      if (!enabled) {
        container.hidden = true;
        container.innerHTML = "";
        lastFullSig = "";
        return;
      }

      const items = getItems().filter(item => existsAt(item, year));
      const langKey = lang();
      // full signature prevents redundant work on every tick
      const structSig = langKey + "::" + items.map(i => i.key).join("|");
      const fullSig = structSig + "::" + String(year);

      // Fast path: nothing changed at all.
      if (fullSig === lastFullSig && container.querySelector(".globe-list-item")) {
        container.hidden = items.length === 0;
        return;
      }

      ensureTitle();

      if (!items.length) {
        // remove all items
        Array.from(container.querySelectorAll(".globe-list-item")).forEach(n => n.remove());
        container.hidden = true;
        lastFullSig = fullSig;
        return;
      }

      container.hidden = false;

      const desiredKeys = new Set(items.map(i => String(i.key)));
      // remove stale
      Array.from(container.querySelectorAll(".globe-list-item")).forEach(n => {
        if (!desiredKeys.has(n.dataset.key)) n.remove();
      });

      // add/update in order
      let ref = container.querySelector(".globe-list-title");
      ref = ref ? ref.nextSibling : container.firstChild;
      // We'll walk in desired order and ensure DOM order matches.
      items.forEach(item => {
        const key = String(item.key);
        let el = container.querySelector('.globe-list-item[data-key="' + CSS.escape(key) + '"]');
        if (!el) {
          el = buildItem(item, year);
          // insert at current position
          if (ref) container.insertBefore(el, ref);
          else container.appendChild(el);
        } else {
          updateItem(el, item, year);
          // ensure order: move if not at ref
          if (el !== ref) {
            container.insertBefore(el, ref);
          }
        }
        ref = el.nextSibling;
      });

      // Hover state can become stale after DOM reorder/rebuild during year ticks.
      const hoveredImg = container.querySelector(".globe-list-image:hover");
      if (hoveredImg) {
        const hoveredItem = hoveredImg.closest(".globe-list-item");
        Array.from(container.querySelectorAll(".globe-list-item.is-image-hover")).forEach(n => {
          if (n !== hoveredItem) n.classList.remove("is-image-hover");
        });
        if (hoveredItem) hoveredItem.classList.add("is-image-hover");
        container.classList.add("has-image-hover");
      } else {
        Array.from(container.querySelectorAll(".globe-list-item.is-image-hover")).forEach(n => n.classList.remove("is-image-hover"));
        container.classList.remove("has-image-hover");
      }

      lastFullSig = fullSig;
      void structSig; // used conceptually; fullSig covers updates
    }

    function setEnabled(value) {
      enabled = !!value;
      lastFullSig = "";
      if (!enabled) {
        if (container) { container.hidden = true; container.innerHTML = ""; }
        return;
      }
      if (currentYear !== null) render(currentYear);
    }

    function refresh(year) {
      lastFullSig = "";
      if (year != null) currentYear = year;
      if (currentYear !== null) render(currentYear);
    }

    return { render, setEnabled, refresh, getYear: () => currentYear };
  }

  function create(options) {
    options = options || {};
    const longlived = createPanel({
      container: options.longlivedContainer || $("longlivedPanel"),
      getItems: longLivedItems,
      kind: "longlived",
      enabled: options.longlivedEnabled !== false,
      onHover: options.onHover || null,
      onLeave: options.onLeave || null
    });
    const history = createPanel({
      container: options.historyContainer || $("historyPanel"),
      getItems: civilizationItems,
      kind: "history",
      enabled: options.historyEnabled !== false,
      onHover: options.onHover || null,
      onLeave: options.onLeave || null
    });

    function render(year) {
      longlived.render(year);
      history.render(year);
    }
    function refresh(year) {
      longlived.refresh(year);
      history.refresh(year);
    }
    function setLonglivedEnabled(v) { longlived.setEnabled(v); }
    function setHistoryEnabled(v) { history.setEnabled(v); }

    return {
      render,
      refresh,
      setLonglivedEnabled,
      setHistoryEnabled,
      longlived,
      history
    };
  }

  window.PlanetGlobeLists = { create, longLivedItems, civilizationItems, historyItems: civilizationItems };
})();
