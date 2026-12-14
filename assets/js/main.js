/*
 * Ethos AI — shared site script (all pages).
 * Plain JavaScript, no dependencies. Every feature is progressive: the site
 * works without it, and motion respects prefers-reduced-motion.
 */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ }
    },
  };

  /* ---------- toast ---------- */
  const toastEl = $("[data-toast]");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const themeMeta = $('meta[name="theme-color"]');
  function applyTheme(t) {
    root.dataset.theme = t;
    if (themeMeta) themeMeta.content = t === "light" ? "#f7f3ed" : "#061317";
    $$("[data-theme-toggle]").forEach((b) => b.setAttribute("aria-label", t === "light" ? "Switch to dark theme" : "Switch to light theme"));
  }
  applyTheme(root.dataset.theme === "light" ? "light" : "dark");
  $$("[data-theme-toggle]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      const swap = () => applyTheme(next);
      try { localStorage.setItem("ethos.theme", next); } catch { /* ignore */ }
      if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(swap);
      else swap();
    })
  );

  /* ---------- header ---------- */
  const header = $("[data-header]");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const menuBtn = $("[data-menu-toggle]");
  const menu = $("[data-mobile-menu]");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    header.classList.toggle("is-open", open);
    if (open) $("a", menu)?.focus();
  }
  menuBtn?.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuBtn?.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia("(min-width: 1181px)").addEventListener("change", (e) => e.matches && setMenu(false));

  /* ---------- split headline words for the animated entrance ---------- */
  $$("[data-split]").forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement("span");
            s.className = "w";
            s.style.setProperty("--wi", i++);
            s.textContent = part;
            frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains("grad-text")) walk(n);
        else if (n.nodeType === 1) { n.classList.add("w"); n.style.setProperty("--wi", i++); }
      });
    };
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el);
    $$(".w", el).forEach((w) => w.setAttribute("aria-hidden", "true"));
  });

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else revealEls.forEach((el) => el.classList.add("is-in"));

  /* ---------- copy buttons ---------- */
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.append(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { ok = false; }
      ta.remove();
      return ok;
    }
  }
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const src = $(btn.dataset.copy);
    if (!src) return;
    const ok = await copyText(src.textContent.trim());
    const label = $(".copy-btn__label", btn);
    const original = btn.dataset.label || (label && label.textContent);
    btn.dataset.label = original;
    if (ok) {
      btn.classList.add("is-copied");
      if (label) label.textContent = "Copied!";
      toast("Prompt copied. Paste it into any AI assistant.");
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.classList.remove("is-copied"); if (label) label.textContent = original; }, 2000);
    } else toast("Copy failed. Select the text and copy it manually.");
  });

  /* ---------- lesson progress (localStorage) ---------- */
  const PKEY = "ethos.progress";
  const getProgress = () => store.get(PKEY, {}) || {};
  function renderProgress() {
    const done = getProgress();
    $$("[data-lesson-toggle]").forEach((b) => {
      const on = !!done[b.dataset.lessonToggle];
      b.setAttribute("aria-pressed", String(on));
      b.closest("[data-lesson-row]")?.classList.toggle("is-done", on);
    });
    $$("[data-lesson-complete]").forEach((b) => b.setAttribute("aria-pressed", String(!!done[b.dataset.lessonComplete])));
    $$("[data-level][data-lessons]").forEach((lvl) => {
      const slugs = lvl.dataset.lessons.split(" ");
      const n = slugs.filter((s) => done[s]).length;
      const bar = $("[data-level-bar]", lvl);
      const count = $("[data-level-count]", lvl);
      if (bar) bar.style.width = `${(n / slugs.length) * 100}%`;
      if (count) count.textContent = `${n} of ${slugs.length} lessons completed`;
    });
    const overall = $("[data-overall-count]");
    if (overall) overall.textContent = Object.values(done).filter(Boolean).length;
  }
  function toggleLesson(slug) {
    const p = getProgress();
    if (p[slug]) delete p[slug];
    else p[slug] = Date.now();
    store.set(PKEY, p);
    renderProgress();
    toast(p[slug] ? "Lesson marked as complete. Nice work!" : "Lesson marked as not complete.");
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lesson-toggle], [data-lesson-complete]");
    if (b) toggleLesson(b.dataset.lessonToggle || b.dataset.lessonComplete);
  });
  renderProgress();
  window.addEventListener("storage", (e) => e.key === PKEY && renderProgress());

  /* ---------- free AI tips form (not connected to a backend yet) ---------- */
  $$("[data-tips-form]").forEach((form) => {
    const input = $('input[type="email"]', form);
    const status = $("[data-tips-status]", form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = input.value.trim() && input.checkValidity();
      input.setAttribute("aria-invalid", String(!ok));
      status.classList.toggle("is-error", !ok);
      if (!ok) { status.textContent = "Please enter a valid email address."; input.focus(); return; }
      // TODO(owner): connect an email provider. Until then nothing is stored or sent.
      status.textContent = "Thanks! Our email list is not live yet, so your address was not saved. Follow us on YouTube or Instagram for tips in the meantime.";
      form.reset();
    });
  });

  /* ---------- filters (prompts, tools, resources) ----------
   * Search box + one or more chip groups ([data-filter-key="category"], "type", "level").
   * Items match on data-<key> and data-search-text. State is kept in the URL (?category=…&q=…)
   * so filtered views can be shared and survive the back button. */
  $$("[data-filter-scope]").forEach((scope) => {
    const input = $("[data-filter-input]", scope);
    const groups = $$("[data-filter-key]", scope);
    const items = $$("[data-filter-item]", scope);
    const sections = $$("[data-filter-section]", scope);
    const count = $("[data-filter-count]", scope);
    const empty = $("[data-filter-empty]", scope);
    const noun = scope.dataset.filterNoun || "item";
    const state = {};
    const params = new URLSearchParams(location.search);
    groups.forEach((g) => {
      const key = g.dataset.filterKey;
      const wanted = params.get(key);
      const chip = wanted && $$("[data-filter-chip]", g).find((c) => c.dataset.filterChip === wanted);
      state[key] = chip ? wanted : "all";
    });
    if (input && params.get("q")) input.value = params.get("q");

    const syncUrl = () => {
      const p = new URLSearchParams(location.search);
      groups.forEach((g) => { const k = g.dataset.filterKey; state[k] === "all" ? p.delete(k) : p.set(k, state[k]); });
      const q = input?.value.trim();
      q ? p.set("q", q) : p.delete("q");
      const qs = p.toString();
      history.replaceState(history.state, "", location.pathname + (qs ? `?${qs}` : "") + location.hash);
    };
    const apply = (fromUser) => {
      const q = (input?.value || "").trim().toLowerCase();
      const words = q.split(/\s+/).filter(Boolean);
      let n = 0;
      items.forEach((it) => {
        const show =
          groups.every((g) => { const k = g.dataset.filterKey; return state[k] === "all" || it.dataset[k] === state[k]; }) &&
          words.every((w) => it.dataset.searchText.includes(w));
        it.hidden = !show;
        if (show) n++;
      });
      sections.forEach((sec) => { sec.hidden = !$$("[data-filter-item]", sec).some((it) => !it.hidden); });
      groups.forEach((g) => $$("[data-filter-chip]", g).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filterChip === state[g.dataset.filterKey]))));
      if (count) count.textContent = `${n} ${noun}${n === 1 ? "" : "s"}`;
      if (empty) empty.hidden = n > 0;
      if (fromUser) syncUrl();
    };
    let t;
    input?.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => apply(true), 120); });
    groups.forEach((g) =>
      g.addEventListener("click", (e) => {
        const c = e.target.closest("[data-filter-chip]");
        if (!c) return;
        state[g.dataset.filterKey] = c.dataset.filterChip;
        apply(true);
        /* keep the tapped chip visible in a sideways-scrolling row */
        c.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" });
      })
    );
    if (groups.some((g) => state[g.dataset.filterKey] !== "all") || input?.value) apply(false);
  });

  /* ---------- lesson table of contents highlight ---------- */
  const tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    const map = new Map(tocLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const tio = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { tocLinks.forEach((a) => a.classList.remove("is-current")); map.get(en.target.id)?.classList.add("is-current"); }
      }),
      { rootMargin: "-20% 0px -70% 0px" }
    );
    map.forEach((_, id) => { const h = document.getElementById(id); if (h) tio.observe(h); });
  }

  /* ---------- tilt cards (pointer devices only) ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion.matches) {
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.setProperty("--ty", `${x * 8}deg`);
        card.style.setProperty("--tx", `${-y * 8}deg`);
      });
      card.addEventListener("pointerleave", () => { card.style.setProperty("--ty", "0deg"); card.style.setProperty("--tx", "0deg"); });
    });
  }

  /* ---------- 3D logo follows the pointer ---------- */
  const logos = $$("[data-logo3d-body]");
  if (logos.length && window.matchMedia("(hover: hover)").matches && !reduceMotion.matches) {
    let lr = 0;
    window.addEventListener("pointermove", (e) => {
      cancelAnimationFrame(lr);
      lr = requestAnimationFrame(() => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        logos.forEach((l) => { l.style.setProperty("--tilt-y", `${x * 26}deg`); l.style.setProperty("--tilt-x", `${-y * 18}deg`); });
      });
    }, { passive: true });
  }

  /* ---------- command search (Ctrl/Cmd+K or "/") ---------- */
  const dlg = $("[data-search-dialog]");
  const sInput = $("[data-search-input]");
  const sResults = $("[data-search-results]");
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  if (isMac) $$("[data-kbd]").forEach((k) => (k.textContent = "⌘ K"));
  let index = null;
  let sel = 0;
  let shown = [];
  function loadIndex() {
    if (index || window.ETHOS_SEARCH) { index = index || window.ETHOS_SEARCH; return Promise.resolve(index); }
    return new Promise((res) => {
      const s = document.createElement("script");
      s.src = "/assets/js/search-index.js";
      s.onload = () => { index = window.ETHOS_SEARCH || []; res(index); };
      s.onerror = () => { index = []; res(index); };
      document.head.append(s);
    });
  }
  const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s]/g, " ");
  function search(q) {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return index.filter((x) => x.g === "Page" || x.g === "Lesson").slice(0, 9);
    return index
      .map((it) => {
        const t = norm(it.t), k = norm(it.k || "");
        let score = 0;
        for (const term of terms) {
          if (t.startsWith(term)) score += 6;
          else if (t.includes(term)) score += 4;
          else if (k.includes(term)) score += 1;
          else return null;
        }
        if (it.g.includes("coming soon")) score -= 0.5;
        return { it, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.it);
  }
  function renderResults() {
    shown = search(sInput.value);
    sel = 0;
    sResults.innerHTML = "";
    if (!shown.length) {
      sResults.innerHTML = '<li class="cmdk__empty" role="presentation">No results. Try “prompt”, “Claude” or “beginner”.</li>';
      sInput.removeAttribute("aria-activedescendant");
      return;
    }
    shown.forEach((it, i) => {
      const li = document.createElement("li");
      li.id = `cmdk-opt-${i}`;
      li.setAttribute("role", "option");
      const a = document.createElement("a");
      a.href = it.u;
      a.tabIndex = -1;
      const t = document.createElement("span"); t.className = "cmdk__t"; t.textContent = it.t;
      const g = document.createElement("span"); g.className = "cmdk__g"; g.textContent = it.g;
      a.append(t, g);
      li.append(a);
      li.addEventListener("mousemove", () => { if (sel !== i) { sel = i; mark(); } });
      sResults.append(li);
    });
    mark();
  }
  function mark() {
    $$("li[role=option]", sResults).forEach((li, i) => li.setAttribute("aria-selected", String(i === sel)));
    sInput.setAttribute("aria-activedescendant", `cmdk-opt-${sel}`);
    $(`#cmdk-opt-${sel}`)?.scrollIntoView({ block: "nearest" });
  }
  async function openSearch() {
    if (!dlg || dlg.open) return;
    setMenu(false);
    dlg.showModal();
    sInput.value = "";
    await loadIndex();
    renderResults();
    sInput.focus();
  }
  function closeSearch() { if (dlg?.open) dlg.close(); }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-search-open]")) openSearch(); });
  $("[data-search-close]")?.addEventListener("click", closeSearch);
  dlg?.addEventListener("click", (e) => { if (e.target === dlg) closeSearch(); });
  sInput?.addEventListener("input", renderResults);
  sInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, shown.length - 1); mark(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); mark(); }
    else if (e.key === "Enter" && shown[sel]) { e.preventDefault(); closeSearch(); location.href = shown[sel].u; }
    else if (e.key === "Escape") { e.preventDefault(); closeSearch(); }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg?.open ? closeSearch() : openSearch(); }
    else if (e.key === "/" && !typing && !dlg?.open) { e.preventDefault(); openSearch(); }
  });

  /* ---------- neural network background ---------- */
  const canvas = $("[data-neural]");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const isHome = document.body.classList.contains("page-home");
    let w = 0, h = 0, dpr = 1, nodes = [], raf = 0, visible = true;
    const mouse = { x: -9999, y: -9999 };
    const LINK = 150;
    const colors = () => root.dataset.theme === "light"
      ? { a: "199,83,31", b: "2,113,132" }
      : { a: "243,147,35", b: "77,191,200" };
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min((w * h) / (isHome ? 15000 : 26000), w < 700 ? 34 : 80));
      nodes = Array.from({ length: target }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.6, c: Math.random() < 0.5 ? "a" : "b",
      }));
    }
    function draw() {
      const c = colors();
      ctx.clearRect(0, 0, w, h);
      const shift = (window.scrollY * 0.08) % h;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ay = (a.y - shift + h) % h;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const by = (b.y - shift + h) % h;
          const dx = a.x - b.x, dy = ay - by;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const o = (1 - Math.sqrt(d2) / LINK) * 0.35;
            ctx.strokeStyle = `rgba(${c[a.c]},${o})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, ay); ctx.lineTo(b.x, by); ctx.stroke();
          }
        }
        const mdx = a.x - mouse.x, mdy = ay - mouse.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 200) {
          ctx.strokeStyle = `rgba(${c[a.c]},${(1 - md / 200) * 0.6})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(a.x, ay); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = `rgba(${c[a.c]},0.85)`;
        ctx.beginPath(); ctx.arc(a.x, ay, a.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    /* Phones and tablets: draw at ~30 fps and pause while the finger is scrolling,
       so the page itself always gets the frame budget. */
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const FRAME = touch ? 1000 / 30 : 0;
    let last = 0, scrolling = false, st;
    if (touch) {
      window.addEventListener("scroll", () => { scrolling = true; clearTimeout(st); st = setTimeout(() => { scrolling = false; }, 160); }, { passive: true });
    }
    function loop(t = 0) {
      raf = requestAnimationFrame(loop);
      if (scrolling || t - last < FRAME) return;
      last = t;
      draw();
    }
    function start() { cancelAnimationFrame(raf); if (reduceMotion.matches) draw(); else if (visible) loop(); }
    resize();
    start();
    let rt, lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      /* Mobile browsers fire resize when the address bar slides in or out (height only). Ignore those. */
      if (touch && window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(rt); rt = setTimeout(() => { resize(); start(); }, 150);
    });
    window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", () => { visible = !document.hidden; visible ? start() : cancelAnimationFrame(raf); });
    reduceMotion.addEventListener("change", start);
    new MutationObserver(() => reduceMotion.matches && draw()).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  window.Ethos = { toast, reduceMotion };
})();
