/* ==========================================================================
   Portfolio interactions
   - Theme toggle, sticky nav with active section, reading progress
   - Scroll reveal, filter pills with FLIP layout transitions, bento grid
   - Shared-element morph: project card -> slide-over drawer (and back)
   - Drawer gallery: thumbnail switcher with crossfade, lightbox with zoom
   - Experience accordion, copy-email toast, pointer effects
   Project content lives in data/projects.js — no edits needed here to add one.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const EASE = "cubic-bezier(0.22, 0.8, 0.24, 1)";
  const MORPH_MS = 420;
  const LAYER_MS = 340;
  const canAnimate = typeof Element.prototype.animate === "function";

  const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
  const byId = new Map(projects.map((p) => [p.id, p]));
  const hasImages = (p) => Array.isArray(p.images) && p.images.length > 0;

  const CATEGORY_LABEL = { hydropower: "Hydropower", python: "Python", "hydrology-gis": "Hydrology & GIS" };
  // Featured work shown in the hero: [project id, figure index]
  const HERO_PICKS = [
    ["mathillo-mugu-nadi", 0],
    ["phasku-khola", 0],
    ["budhi-gandaki-ka-kha", 1],
  ];
  const RING_X = ["14%", "86%", "32%", "72%", "52%", "22%"];
  const RING_Y = ["112%", "-12%", "-24%", "120%", "106%", "-16%"];

  const esc = (value) =>
    String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  // Optimized preview: assets/name.png -> assets/thumbs/name.webp (falls back to the original)
  const thumbOf = (src) => String(src).replace(/^assets\/(.+)\.(png|jpe?g|webp)$/i, "assets/thumbs/$1.webp");
  const pad = (n) => String(n).padStart(2, "0");

  const ICON_ARROW =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_ZOOM =
    '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_CHEVRON =
    '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function wireThumbFallback(root) {
    $$("img[data-full]", root).forEach((img) => {
      if (img.dataset.wired) return;
      img.dataset.wired = "1";
      img.addEventListener(
        "error",
        () => {
          if (img.src.indexOf(img.dataset.full) === -1) img.src = img.dataset.full;
        },
        { once: true }
      );
    });
  }

  /* ---------- Scroll lock + lightbox layer ---------- */
  let lockCount = 0;
  function lockScroll() {
    if (lockCount++ === 0) {
      const sbw = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.paddingRight = sbw > 0 ? sbw + "px" : "";
      document.body.classList.add("is-locked");
    }
  }
  function unlockScroll() {
    if (lockCount > 0 && --lockCount === 0) {
      document.body.classList.remove("is-locked");
      document.body.style.paddingRight = "";
    }
  }

  function showLayer(el) {
    clearTimeout(el._hideTimer);
    el.hidden = false;
    void el.offsetWidth;
    el.classList.add("is-open");
  }

  function hideLayer(el, done) {
    el.classList.remove("is-open");
    const finish = () => {
      el.hidden = true;
      if (done) done();
    };
    if (reducedMotion.matches) return finish();
    el._hideTimer = setTimeout(finish, LAYER_MS);
  }

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusables = $$('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', container).filter(
      (el) => el.offsetParent !== null && !el.hidden
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ---------- Theme ---------- */
  function initTheme() {
    const root = document.documentElement;
    const btn = $("#theme-toggle");
    const meta = $('meta[name="theme-color"]');

    const apply = (theme, persist) => {
      if (persist) {
        root.classList.add("theme-switching");
        clearTimeout(apply._t);
        apply._t = setTimeout(() => root.classList.remove("theme-switching"), 120);
      }
      root.dataset.theme = theme;
      btn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
      if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0b0d" : "#f6f6f4");
      if (persist) {
        try {
          localStorage.setItem("theme", theme);
        } catch (e) {
          /* storage unavailable */
        }
      }
    };

    apply(root.dataset.theme === "light" ? "light" : "dark", false);
    btn.addEventListener("click", () => apply(root.dataset.theme === "dark" ? "light" : "dark", true));
  }

  let sweepReveal = () => {};

  /* ---------- Navigation ---------- */
  function initNav() {
    const header = $("#site-header");
    const bar = $("#progress-bar");
    const nav = $("#site-nav");
    const toggle = $("#menu-toggle");
    const links = $$(".nav-link", nav);
    const linkFor = new Map(links.map((l) => [l.getAttribute("href").slice(1), l]));
    const sections = $$("[data-section]");

    const setActive = (id) => {
      links.forEach((l) => {
        const on = l === linkFor.get(id);
        l.classList.toggle("is-active", on);
        if (on) l.setAttribute("aria-current", "location");
        else l.removeAttribute("aria-current");
      });
    };

    let ticking = false;
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const y = window.scrollY || doc.scrollTop;
      bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
      header.classList.toggle("is-scrolled", y > 8);
      sweepReveal();
      if (max - y < 4) setActive("contact");
      else if (y < window.innerHeight * 0.35) setActive(null);
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) setActive(e.target.id);
          });
        },
        { rootMargin: "-40% 0px -55% 0px" }
      );
      sections.forEach((s) => io.observe(s));
    }

    const closeMenu = () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      nav.classList.remove("is-open");
    };
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
    });
    links.forEach((l) => l.addEventListener("click", closeMenu));
    document.addEventListener("click", (e) => {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    const items = $$(".reveal");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const pending = new Set(items);
    const show = (el) => {
      if (!pending.delete(el)) return;
      el.classList.add("is-in");
      io.unobserve(el);
      setTimeout(() => el.style.removeProperty("--d"), 600);
    };
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) show(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
    items.forEach((el) => io.observe(el));

    // Safety net: anything at or above the viewport bottom is revealed, so a fast
    // anchor jump can never leave skipped content invisible.
    sweepReveal = () => {
      if (!pending.size) return;
      const limit = window.innerHeight * 0.92;
      pending.forEach((el) => {
        if (el.getBoundingClientRect().top < limit) show(el);
      });
    };
    sweepReveal();
  }

  /* ---------- Experience accordion (progressive enhancement of existing markup) ---------- */
  function initAccordion() {
    const items = $$(".timeline-item");
    items.forEach((item, i) => {
      const period = $(".timeline-period", item);
      const body = $(".timeline-body", item);
      if (!period || !body) return;
      const h3 = $("h3", body);
      const loc = $(".timeline-loc", body);
      const ul = $("ul", body);
      if (!h3 || !ul) return;

      const open = i < 2; // the two current roles start expanded
      const id = "acc-panel-" + i;

      const title = document.createElement("h3");
      title.className = "acc-title";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "acc-head";
      btn.setAttribute("aria-expanded", String(open));
      btn.setAttribute("aria-controls", id);
      btn.innerHTML =
        '<span class="acc-period">' + period.innerHTML + "</span>" +
        '<span class="acc-text"><span class="acc-name">' + h3.innerHTML + "</span>" +
        (loc ? '<span class="acc-loc">' + loc.innerHTML + "</span>" : "") +
        "</span>" +
        '<span class="acc-chevron" aria-hidden="true">' + ICON_CHEVRON + "</span>";
      title.appendChild(btn);

      const panel = document.createElement("div");
      panel.className = "acc-panel";
      panel.id = id;
      const inner = document.createElement("div");
      inner.className = "acc-inner";
      inner.inert = !open;
      inner.appendChild(ul);
      panel.appendChild(inner);

      item.replaceChildren(title, panel);
      item.classList.add("acc");
      item.classList.toggle("is-open", open);

      btn.addEventListener("click", () => {
        const next = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", String(next));
        item.classList.toggle("is-open", next);
        inner.inert = !next;
      });
    });
  }

  /* ---------- Projects: render ---------- */
  const grid = $("#projects-grid");
  const heroCollage = $("#hero-collage");

  function renderTags(tools, limit) {
    if (!Array.isArray(tools) || !tools.length) return "";
    const shown = limit ? tools.slice(0, limit) : tools;
    const rest = limit ? tools.length - shown.length : 0;
    return (
      '<ul class="tags">' +
      shown.map((t) => "<li>" + esc(t) + "</li>").join("") +
      (rest > 0 ? '<li class="tag-more">+' + rest + "</li>" : "") +
      "</ul>"
    );
  }

  const metaLine = (p) => [p.role, p.organization].filter(Boolean).map(esc).join(" · ");

  function typeCover(p, i, extraClass) {
    const cap = p.capacity || "";
    return (
      '<div class="card-media card-media--type ' + (extraClass || "") + '" data-shared style="--rx:' +
      RING_X[i % RING_X.length] + ";--ry:" + RING_Y[i % RING_Y.length] + '">' +
      '<span class="type-cap' + (cap.length > 18 ? " is-long" : "") + '">' + esc(cap) + "</span></div>"
    );
  }

  function renderCard(p, i) {
    const visual = hasImages(p);
    let media;
    if (visual) {
      const cover = p.images[0];
      const n = p.images.length;
      media =
        '<div class="card-media">' +
        '<img src="' + esc(thumbOf(cover.src)) + '" data-full="' + esc(cover.src) + '" alt="' + esc(cover.alt || p.title) +
        '" loading="lazy" decoding="async" />' +
        (p.capacity ? '<span class="media-cap">' + esc(p.capacity) + "</span>" : "") +
        '<span class="card-chip">' + n + (n === 1 ? " figure" : " figures") + "</span></div>";
    } else {
      media = typeCover(p, projects.indexOf(p)).replace(" data-shared", "");
    }
    return (
      '<article class="card reveal' + (visual ? "" : " is-type") + '" data-id="' + esc(p.id) +
      '" data-visual="' + (visual ? 1 : 0) + '" style="--d:' + (i % 3) * 60 + 'ms">' +
      media +
      '<div class="card-body">' +
      '<div class="card-top"><span class="card-cat">' + esc(CATEGORY_LABEL[p.category] || "") + "</span>" +
      (p.period ? '<span class="period">' + esc(p.period) + "</span>" : "") + "</div>" +
      '<h3 class="card-title">' + esc(p.title) + "</h3>" +
      '<p class="card-org">' + metaLine(p) + "</p>" +
      '<p class="card-summary">' + esc(p.summary) + "</p>" +
      renderTags(p.tools, 4) +
      '<button type="button" class="card-link" data-open="' + esc(p.id) + '" aria-label="View details: ' + esc(p.title) + '">' +
      "View details " + ICON_ARROW + "</button>" +
      "</div></article>"
    );
  }

  function renderProjects() {
    const ordered = projects.filter(hasImages).concat(projects.filter((p) => !hasImages(p)));
    grid.innerHTML = ordered.map(renderCard).join("");
    wireThumbFallback(grid);
  }

  function renderHeroCollage() {
    const tiles = HERO_PICKS.map(([id, idx]) => {
      const p = byId.get(id);
      const img = p && hasImages(p) ? p.images[idx] || p.images[0] : null;
      if (!img) return "";
      return (
        '<button type="button" class="tile-work" data-open="' + esc(id) + '" data-start="' + (p.images[idx] ? idx : 0) +
        '" aria-label="Open project: ' + esc(p.title) + '">' +
        '<img src="' + esc(thumbOf(img.src)) + '" data-full="' + esc(img.src) + '" alt="' + esc(img.alt || p.title) +
        '" decoding="async" />' +
        (p.capacity ? '<span class="tile-chip">' + esc(p.capacity) + "</span>" : "") +
        "</button>"
      );
    }).join("");
    heroCollage.innerHTML = tiles;
    wireThumbFallback(heroCollage);
    if (!tiles) heroCollage.closest(".hero-work").hidden = true;
  }

  /* ---------- Projects: filter + bento layout ---------- */
  const filters = { all: () => true, visuals: (p) => hasImages(p) };
  const matches = (p, f) => (filters[f] ? filters[f](p) : p.category === f);

  function textSpans(n) {
    const out = [];
    let r = n;
    while (r > 0) {
      if (r === 4) {
        out.push(3, 3, 3, 3);
        r = 0;
      } else if (r === 2) {
        out.push(3, 3);
        r -= 2;
      } else if (r === 1) {
        out.push(6);
        r -= 1;
      } else {
        out.push(2, 2, 2);
        r -= 3;
      }
    }
    return out;
  }

  // Asymmetric rows for figure cards ([4|2], [2|4], ...), even rows for text-only cards
  function layoutBento() {
    const cards = $$(".card", grid).filter((c) => !c.hidden);
    const visual = cards.filter((c) => c.dataset.visual === "1");
    const text = cards.filter((c) => c.dataset.visual === "0");
    const set = (c, span) => {
      c.classList.remove("span-2", "span-3", "span-4", "span-6");
      c.classList.add("span-" + span);
    };
    visual.forEach((c, i) => {
      const last = i === visual.length - 1;
      if (last && i % 2 === 0) set(c, 6);
      else if (Math.floor(i / 2) % 2 === 0) set(c, i % 2 === 0 ? 4 : 2);
      else set(c, i % 2 === 0 ? 2 : 4);
    });
    const spans = textSpans(text.length);
    text.forEach((c, i) => set(c, spans[i]));
  }

  function applyFilter(filter, animate) {
    const cards = $$(".card", grid);
    const before = new Map();
    if (animate) cards.forEach((el) => !el.hidden && before.set(el, el.getBoundingClientRect()));

    cards.forEach((el) => {
      const show = matches(byId.get(el.dataset.id) || {}, filter);
      el.hidden = !show;
      if (show && animate) el.classList.add("is-in");
    });
    layoutBento();

    if (!animate || reducedMotion.matches || !canAnimate) return;

    cards.forEach((el) => {
      if (el.hidden) return;
      const prev = before.get(el);
      const next = el.getBoundingClientRect();
      if (!prev) {
        el.animate(
          [
            { opacity: 0, transform: "translate3d(0, 10px, 0) scale(0.985)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 320, easing: EASE }
        );
        return;
      }
      const dx = prev.left - next.left;
      const dy = prev.top - next.top;
      const sx = prev.width / next.width;
      const sy = prev.height / next.height;
      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.01 || Math.abs(sy - 1) > 0.01) {
        el.animate(
          [
            { transformOrigin: "0 0", transform: "translate3d(" + dx + "px," + dy + "px,0) scale(" + sx + "," + sy + ")" },
            { transformOrigin: "0 0", transform: "none" },
          ],
          { duration: 340, easing: EASE }
        );
      }
    });
  }

  function initFilters() {
    const pillsEl = $("#filter-pills");
    const pills = $$(".pill", pillsEl);
    const indicator = $(".pill-indicator", pillsEl);

    pills.forEach((pill) => {
      const f = pill.dataset.filter;
      const count = projects.filter((p) => matches(p, f)).length;
      const span = document.createElement("span");
      span.className = "pill-count";
      span.textContent = count;
      span.setAttribute("aria-label", count + " projects");
      pill.appendChild(span);
      if (count === 0) pill.hidden = true;
    });

    const moveIndicator = (pill, instant) => {
      if (!pill) return;
      if (instant) indicator.style.transition = "none";
      indicator.style.width = pill.offsetWidth + "px";
      indicator.style.height = pill.offsetHeight + "px";
      indicator.style.transform = "translate3d(" + pill.offsetLeft + "px," + pill.offsetTop + "px,0)";
      if (instant) {
        void indicator.offsetWidth;
        indicator.style.transition = "";
      }
    };

    const select = (pill) => {
      pills.forEach((p) => {
        const on = p === pill;
        p.classList.toggle("is-active", on);
        p.setAttribute("aria-selected", String(on));
        p.tabIndex = on ? 0 : -1;
      });
      moveIndicator(pill, false);
      applyFilter(pill.dataset.filter, true);
    };

    pills.forEach((pill) => {
      pill.tabIndex = pill.classList.contains("is-active") ? 0 : -1;
      pill.addEventListener("click", () => select(pill));
      pill.addEventListener("keydown", (e) => {
        const visible = pills.filter((p) => !p.hidden);
        const idx = visible.indexOf(pill);
        let target = null;
        if (e.key === "ArrowRight") target = visible[(idx + 1) % visible.length];
        if (e.key === "ArrowLeft") target = visible[(idx - 1 + visible.length) % visible.length];
        if (e.key === "Home") target = visible[0];
        if (e.key === "End") target = visible[visible.length - 1];
        if (target) {
          e.preventDefault();
          target.focus();
          select(target);
        }
      });
    });

    const active = () => pills.find((p) => p.classList.contains("is-active"));
    moveIndicator(active(), true);
    window.addEventListener("resize", () => moveIndicator(active(), true), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => moveIndicator(active(), true));

    applyFilter("all", false);
  }

  /* ---------- Shared-element morph helpers ---------- */
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  };
  const inView = (r) =>
    r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.top + r.height > 0 && r.left < window.innerWidth && r.left + r.width > 0;

  function makeGhost(cls, from) {
    const el = document.createElement("div");
    el.className = cls;
    el.style.left = from.left + "px";
    el.style.top = from.top + "px";
    el.style.width = from.width + "px";
    el.style.height = from.height + "px";
    document.body.appendChild(el);
    return el;
  }

  function flyTo(el, from, to, radius) {
    const frame = (r) => ({
      left: r.left + "px",
      top: r.top + "px",
      width: r.width + "px",
      height: r.height + "px",
      borderRadius: radius,
    });
    return el.animate([frame(from), frame(to)], { duration: MORPH_MS, easing: EASE, fill: "both" });
  }

  // Ghost of the shared media: image clone, or a clone of the typographic cover
  function mediaGhost(srcEl, rect, imgSrc) {
    const ghost = makeGhost("morph-media", rect);
    const img = srcEl.querySelector("img");
    if (img || imgSrc) {
      const c = document.createElement("img");
      c.src = imgSrc || img.currentSrc || img.src;
      c.alt = "";
      ghost.appendChild(c);
    } else {
      ghost.classList.add("card-media--type");
      ghost.innerHTML = srcEl.innerHTML;
      ["--rx", "--ry"].forEach((k) => ghost.style.setProperty(k, srcEl.style.getPropertyValue(k)));
    }
    return ghost;
  }

  const mediaOf = (srcEl) => (srcEl ? srcEl.querySelector(".card-media") || srcEl : null);

  function fadeOutGhosts(ghosts) {
    ghosts.forEach((g) => {
      if (!g) return;
      const a = g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "linear", fill: "forwards" });
      a.onfinish = () => g.remove();
    });
  }

  /* ---------- Drawer ---------- */
  const drawer = $("#drawer");
  const drawerPanel = $(".drawer-panel", drawer);
  const drawerBody = $("#drawer-body");
  const drawerKicker = $("#drawer-kicker");

  const dstate = { phase: "idle", id: null, source: null, returnFocus: null, active: 0, ghosts: [], skipOpen: null };

  const cardFor = (id) => {
    const c = $('.card[data-id="' + id + '"]', grid);
    return c && !c.hidden ? c : null;
  };

  function currentOrder(id) {
    let order = $$(".card", grid).filter((c) => !c.hidden).map((c) => c.dataset.id);
    if (order.indexOf(id) === -1) order = projects.map((p) => p.id);
    return order;
  }

  function renderDrawer(p) {
    const order = currentOrder(p.id);
    const idx = order.indexOf(p.id);
    const prev = idx > 0 ? byId.get(order[idx - 1]) : null;
    const next = idx < order.length - 1 ? byId.get(order[idx + 1]) : null;
    drawerKicker.textContent = "Project " + pad(idx + 1) + " / " + pad(order.length);

    const imgs = hasImages(p) ? p.images : [];
    const start = Math.max(0, Math.min(dstate.active, imgs.length - 1));
    let lead;
    if (imgs.length) {
      lead =
        '<div class="gallery" data-gallery>' +
        '<button type="button" class="gallery-stage" data-shared aria-label="Open figure full size">' +
        imgs.map((img, i) =>
          '<img class="g-img' + (i === start ? " is-active" : "") + '" src="' + esc(thumbOf(img.src)) + '" data-full="' + esc(img.src) +
          '" alt="' + esc(img.alt || p.title) + '" decoding="async" />'
        ).join("") +
        '<span class="gallery-zoom" aria-hidden="true">' + ICON_ZOOM + "Zoom</span></button>" +
        '<p class="gallery-caption" aria-live="polite"><span class="fig-num">Fig. ' + pad(start + 1) + '</span><span class="fig-text">' +
        esc(imgs[start].caption || "") + "</span></p>" +
        (imgs.length > 1
          ? '<div class="thumbs" role="group" aria-label="Figures">' +
            imgs.map((img, i) =>
              '<button type="button" class="thumb' + (i === start ? " is-active" : "") + '" data-thumb="' + i +
              '" aria-label="Show figure ' + (i + 1) + ": " + esc(img.alt || p.title) + '"' + (i === start ? ' aria-current="true"' : "") + ">" +
              '<img src="' + esc(thumbOf(img.src)) + '" data-full="' + esc(img.src) + '" alt="" decoding="async" /></button>'
            ).join("") + "</div>"
          : "") +
        "</div>";
    } else {
      lead = typeCover(p, projects.indexOf(p), "drawer-cover");
    }

    const facts = [["Role", p.role], ["Organization", p.organization], ["Period", p.period]].filter((f) => f[1]);
    const pager =
      prev || next
        ? '<nav class="drawer-pager" aria-label="Project navigation">' +
          (prev ? '<button type="button" class="pager-btn prev" data-goto="' + esc(prev.id) + '"><span class="pager-dir">Previous</span><span class="pager-title">' + esc(prev.title) + "</span></button>" : "<span></span>") +
          (next ? '<button type="button" class="pager-btn next" data-goto="' + esc(next.id) + '"><span class="pager-dir">Next</span><span class="pager-title">' + esc(next.title) + "</span></button>" : "<span></span>") +
          "</nav>"
        : "";

    drawerBody.innerHTML =
      lead +
      (imgs.length && p.capacity ? '<span class="cap">' + esc(p.capacity) + "</span>" : "") +
      '<h2 class="drawer-title" id="drawer-title">' + esc(p.title) + "</h2>" +
      (facts.length ? '<dl class="facts">' + facts.map((f) => "<div><dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd></div>").join("") + "</dl>" : "") +
      '<p class="drawer-summary">' + esc(p.summary) + "</p>" +
      (p.tools && p.tools.length ? '<div class="drawer-block"><h3 class="drawer-label">Tools</h3>' + renderTags(p.tools) + "</div>" : "") +
      pager;

    drawerBody.scrollTop = 0;
    wireThumbFallback(drawerBody);
    if (imgs.length) wireGallery(p, start);
  }

  // Thumbnail switcher: crossfades the stage, swaps the caption, opens the lightbox on click
  function wireGallery(p, start) {
    const root = $("[data-gallery]", drawerBody);
    const stage = $(".gallery-stage", root);
    const layers = $$(".g-img", root);
    const thumbs = $$(".thumb", root);
    const caption = $(".gallery-caption", root);
    const num = $(".fig-num", caption);
    const text = $(".fig-text", caption);
    let active = start;

    const show = (i) => {
      if (i === active) return;
      active = i;
      dstate.active = i;
      layers.forEach((l, j) => l.classList.toggle("is-active", j === i));
      thumbs.forEach((t, j) => {
        t.classList.toggle("is-active", j === i);
        if (j === i) t.setAttribute("aria-current", "true");
        else t.removeAttribute("aria-current");
      });
      caption.classList.add("is-swap");
      setTimeout(() => {
        num.textContent = "Fig. " + pad(i + 1);
        text.textContent = p.images[i].caption || "";
        caption.classList.remove("is-swap");
      }, reducedMotion.matches ? 0 : 140);
    };

    thumbs.forEach((t, i) => {
      t.addEventListener("click", () => show(i));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const n = (i + (e.key === "ArrowRight" ? 1 : -1) + thumbs.length) % thumbs.length;
        thumbs[n].focus();
        show(n);
      });
    });
    stage.addEventListener("click", () => openLightbox(p.images, active, stage));
  }

  function removeGhosts() {
    dstate.ghosts.forEach((g) => g && g.remove());
    dstate.ghosts = [];
  }

  function focusPanel() {
    requestAnimationFrame(() => drawerPanel.focus({ preventScroll: true }));
  }

  function openDrawer(id, trigger) {
    const p = byId.get(id);
    if (!p || !drawer.hidden) return;

    dstate.id = id;
    dstate.source = trigger ? trigger.closest(".card") || trigger : null;
    dstate.returnFocus = trigger || document.activeElement;
    const start = Number(trigger && trigger.dataset.start) || 0;
    dstate.active = hasImages(p) ? Math.min(start, p.images.length - 1) : 0;

    renderDrawer(p);
    lockScroll();
    drawer.classList.remove("is-open", "is-ready");
    drawer.hidden = false;

    const src = dstate.source;
    const srcRect = src && canAnimate && !reducedMotion.matches && document.contains(src) ? rectOf(src) : null;
    if (!srcRect || !inView(srcRect)) {
      dstate.phase = "open";
      drawer.classList.add("is-open", "is-ready");
      focusPanel();
      return;
    }

    dstate.phase = "opening";
    const panelRect = rectOf(drawerPanel);
    const target = $("[data-shared]", drawerBody);
    const targetRect = target ? rectOf(target) : null;
    const srcMedia = mediaOf(src);

    const surface = makeGhost("morph-surface", srcRect);
    const anims = [flyTo(surface, srcRect, panelRect, "14px")];
    const ghosts = [surface];
    if (srcMedia && targetRect) {
      const m = mediaGhost(srcMedia, rectOf(srcMedia));
      ghosts.push(m);
      anims.push(flyTo(m, rectOf(srcMedia), targetRect, "8px"));
    }
    dstate.ghosts = ghosts;
    src.style.visibility = "hidden";
    drawer.classList.add("is-open");

    const done = () => {
      if (dstate.phase !== "opening") return;
      dstate.phase = "open";
      dstate.skipOpen = null;
      drawer.classList.add("is-ready");
      fadeOutGhosts(dstate.ghosts);
      dstate.ghosts = [];
      focusPanel();
    };
    dstate.skipOpen = () => {
      anims.forEach((a) => a.cancel());
      removeGhosts();
      done();
    };
    Promise.all(anims.map((a) => a.finished)).then(done).catch(() => {});
  }

  function finishClose() {
    removeGhosts();
    if (dstate.source) dstate.source.style.visibility = "";
    drawer.hidden = true;
    drawer.classList.remove("is-open", "is-ready");
    drawerBody.innerHTML = "";
    unlockScroll();
    dstate.phase = "idle";
    const f = dstate.returnFocus;
    dstate.id = null;
    dstate.source = null;
    if (f && document.contains(f)) f.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (drawer.hidden || dstate.phase === "closing") return;
    if (dstate.phase === "opening" && dstate.skipOpen) dstate.skipOpen();
    dstate.phase = "closing";

    const src = dstate.source;
    const stage = $("[data-shared]", drawerBody);
    const srcRect = src && canAnimate && !reducedMotion.matches && document.contains(src) && !src.hidden ? rectOf(src) : null;

    if (srcRect && inView(srcRect) && stage) {
      const panelRect = rectOf(drawerPanel);
      const stageRect = rectOf(stage);
      const srcMedia = mediaOf(src);
      const activeImg = $(".g-img.is-active", stage);

      const surface = makeGhost("morph-surface", panelRect);
      const ghosts = [surface];
      const anims = [flyTo(surface, panelRect, srcRect, "14px")];
      if (srcMedia) {
        const m = mediaGhost(stage, stageRect, activeImg ? activeImg.currentSrc || activeImg.src : null);
        ghosts.push(m);
        anims.push(flyTo(m, stageRect, rectOf(srcMedia), "8px"));
      }
      dstate.ghosts = ghosts;
      drawer.classList.remove("is-ready", "is-open");
      Promise.all(anims.map((a) => a.finished)).then(finishClose).catch(finishClose);
      return;
    }

    drawer.classList.remove("is-ready", "is-open");
    setTimeout(finishClose, reducedMotion.matches ? 0 : LAYER_MS);
  }

  // Previous / next inside the open drawer: crossfade the content (no morph)
  function swapDrawer(id) {
    const p = byId.get(id);
    if (!p || dstate.phase !== "open") return;
    if (dstate.source) dstate.source.style.visibility = "";
    dstate.id = id;
    dstate.source = cardFor(id);
    dstate.active = 0;
    if (dstate.source) dstate.source.style.visibility = "hidden";
    drawerBody.classList.add("is-swapping");
    setTimeout(() => {
      renderDrawer(p);
      drawerBody.classList.remove("is-swapping");
    }, reducedMotion.matches ? 0 : 140);
  }

  function initDrawer() {
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-open]");
      if (opener) {
        openDrawer(opener.dataset.open, opener);
        return;
      }
      if (e.target.closest("[data-drawer-close]")) {
        closeDrawer();
        return;
      }
      const goto = e.target.closest("[data-goto]");
      if (goto) swapDrawer(goto.dataset.goto);
    });
  }

  /* ---------- Lightbox with zoom ---------- */
  const lightbox = $("#lightbox");
  const lbImg = $("#lightbox-img");
  const lbStage = $(".lightbox-stage", lightbox);
  const lbCaption = $("#lightbox-caption");
  const lbCounter = $("#lightbox-counter");
  const lbHint = $("#lightbox-hint");
  const lbPrev = $("#lightbox-prev");
  const lbNext = $("#lightbox-next");
  const lbClose = $("#lightbox-close");
  let lbItems = [];
  let lbIndex = 0;
  let lbReturnFocus = null;
  let lbZoomed = false;

  function panZoom(e) {
    const r = lbStage.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
    lbImg.style.transformOrigin = x + "% " + y + "%";
  }

  function setZoom(on, e) {
    lbZoomed = on;
    lightbox.classList.toggle("is-zoomed", on);
    lbHint.textContent = on ? "Click to reset" : "Click to zoom";
    if (on && e) panZoom(e);
    if (!on) lbImg.style.transformOrigin = "";
  }

  function showFigure(i) {
    lbIndex = (i + lbItems.length) % lbItems.length;
    const item = lbItems[lbIndex];
    setZoom(false);
    lbImg.classList.remove("is-loaded", "is-full");
    lbImg.alt = item.alt || "";
    const reveal = () => lbImg.classList.add("is-loaded");
    lbImg.onload = reveal;
    lbImg.onerror = reveal;

    const thumb = thumbOf(item.src);
    const pre = new Image();
    pre.onload = () => {
      if (lbItems[lbIndex] === item && !lbImg.classList.contains("is-full")) lbImg.src = thumb;
    };
    pre.src = thumb;
    const full = new Image();
    full.onload = () => {
      if (lbItems[lbIndex] === item) {
        lbImg.classList.add("is-full");
        lbImg.src = item.src;
        reveal();
      }
    };
    full.onerror = reveal;
    full.src = item.src;

    lbCaption.textContent = item.caption || "";
    lbCounter.textContent = pad(lbIndex + 1) + " / " + pad(lbItems.length);
    const multi = lbItems.length > 1;
    lbPrev.hidden = !multi;
    lbNext.hidden = !multi;
  }

  function openLightbox(items, index, trigger) {
    if (!items || !items.length) return;
    lbItems = items;
    lbReturnFocus = trigger || document.activeElement;
    lockScroll();
    showLayer(lightbox);
    showFigure(index || 0);
    requestAnimationFrame(() => lbClose.focus({ preventScroll: true }));
  }

  function closeLightbox() {
    if (lightbox.hidden) return;
    hideLayer(lightbox, () => {
      unlockScroll();
      setZoom(false);
      lbImg.removeAttribute("src");
      lbImg.classList.remove("is-loaded", "is-full");
    });
    if (lbReturnFocus && document.contains(lbReturnFocus)) lbReturnFocus.focus({ preventScroll: true });
  }

  function initLightbox() {
    lbClose.addEventListener("click", closeLightbox);
    lbPrev.addEventListener("click", () => showFigure(lbIndex - 1));
    lbNext.addEventListener("click", () => showFigure(lbIndex + 1));
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox || e.target.classList.contains("lightbox-figure")) closeLightbox();
    });
    lbStage.addEventListener("click", (e) => setZoom(!lbZoomed, e));
    lbStage.addEventListener("pointermove", (e) => {
      if (lbZoomed) panZoom(e);
    });
  }

  /* ---------- Global keyboard handling for layers ---------- */
  function initKeys() {
    document.addEventListener("keydown", (e) => {
      if (!lightbox.hidden && lightbox.classList.contains("is-open")) {
        if (e.key === "Escape") {
          e.preventDefault();
          if (lbZoomed) setZoom(false);
          else closeLightbox();
        } else if (e.key === "ArrowRight" && lbItems.length > 1) showFigure(lbIndex + 1);
        else if (e.key === "ArrowLeft" && lbItems.length > 1) showFigure(lbIndex - 1);
        else if (e.key === "z" || e.key === "Z") setZoom(!lbZoomed);
        else trapFocus(lightbox, e);
        return;
      }
      if (!drawer.hidden && dstate.phase !== "closing") {
        if (e.key === "Escape") {
          e.preventDefault();
          closeDrawer();
        } else if (dstate.phase === "open") trapFocus(drawerPanel, e);
      }
    });
  }

  /* ---------- Copy email + toast ---------- */
  const toast = $("#toast");
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  function initCopy() {
    $$("[data-copy]").forEach((btn) => {
      const label = $(".btn-label", btn);
      const original = label ? label.textContent : "";
      btn.addEventListener("click", () => {
        const value = btn.dataset.copy;
        copyText(value)
          .then(() => {
            showToast("Copied " + value);
            if (label) {
              label.textContent = "Copied";
              setTimeout(() => (label.textContent = original), 1600);
            }
          })
          .catch(() => {
            window.location.href = "mailto:" + value;
          });
      });
    });
  }

  /* ---------- Pointer effects (fine pointers, motion allowed) ---------- */
  function initPointerEffects() {
    const enabled = () => finePointer.matches && !reducedMotion.matches;

    grid.addEventListener("pointermove", (e) => {
      if (!finePointer.matches) return;
      const card = e.target.closest(".card");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
    grid.addEventListener(
      "pointerleave",
      (e) => {
        const card = e.target.closest && e.target.closest(".card");
        if (card) {
          card.style.setProperty("--mx", "-500px");
          card.style.setProperty("--my", "-500px");
        }
      },
      true
    );

    $$(".btn-magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        if (!enabled()) return;
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        btn.style.transform = "translate3d(" + (dx * 0.16).toFixed(2) + "px," + (dy * 0.26).toFixed(2) + "px,0)";
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- Boot ---------- */
  initTheme();
  initNav();
  renderProjects();
  renderHeroCollage();
  initFilters();
  initAccordion();
  initReveal();
  initDrawer();
  initLightbox();
  initKeys();
  initCopy();
  initPointerEffects();
})();
