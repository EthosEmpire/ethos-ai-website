/*
 * Ethos AI — homepage scroll story.
 * Pins one cinematic stage and moves through three short scenes as you scroll:
 * hero -> learning journey -> "choose where to begin" portals.
 * Without JS, with reduced motion, or on touch screens, the scenes simply stack as normal sections.
 */
(() => {
  "use strict";
  const story = document.querySelector("[data-story]");
  if (!story) return;

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stage = story.querySelector("[data-story-stage]");
  const logo = story.querySelector("[data-story-logo]");
  const logoBody = story.querySelector("[data-logo3d-body]");
  const scenes = [...story.querySelectorAll("[data-scene]")];
  const rails = [...story.querySelectorAll("[data-rail]")];
  const hint = story.querySelector("[data-story-hint]");

  /* Each scene: fade in between a..b, hold, fade out between c..d (progress 0..1). */
  const WINDOWS = [
    [-1, -1, 0.2, 0.32],
    [0.27, 0.4, 0.6, 0.7],
    [0.66, 0.8, 2, 2],
  ];
  const CENTERS = [0, 0.5, 0.92];

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  /* Logo camera keyframes: [progress, x (vw), y (vh), scale, opacity, rotateY, rotateX] */
  function keyframes() {
    const narrow = window.innerWidth < 900;
    const short = window.innerHeight < 760;
    if (narrow)
      return [
        [0, 0, -27, 0.64, 1, -16, 8],
        [0.25, 0, -27, 0.64, 1, 8, 8],
        [0.45, 0, 2, 1.15, 0.14, 26, 4],
        [1, 0, 2, 1.2, 0.1, -10, 4],
      ];
    return [
      [0, 22, 0, 1, 1, -18, 8],
      [0.2, 22, 0, 1, 1, -4, 6],
      [0.42, -24, 2, 0.86, 1, 22, 4],
      [0.62, -24, 2, 0.86, 1, 30, 4],
      [0.82, 0, short ? 0 : -33, short ? 1.1 : 0.34, short ? 0.12 : 1, 0, 10],
      [1, 0, short ? 0 : -33, short ? 1.1 : 0.34, short ? 0.12 : 1, 0, 10],
    ];
  }
  let KF = keyframes();
  function camera(p) {
    let i = 0;
    while (i < KF.length - 2 && p > KF[i + 1][0]) i++;
    const a = KF[i], b = KF[i + 1];
    const t = ease(clamp((p - a[0]) / (b[0] - a[0] || 1)));
    return a.map((v, k) => lerp(v, b[k], t));
  }

  let live = false, ticking = false, total = 1, top = 0;

  function measure() {
    KF = keyframes();
    top = story.getBoundingClientRect().top + window.scrollY;
    total = Math.max(1, story.offsetHeight - window.innerHeight);
  }

  function frame() {
    ticking = false;
    if (!live) return;
    const p = clamp((window.scrollY - top) / total);
    let best = 0, bestV = -1;
    scenes.forEach((sc, i) => {
      const [a, b, c, d] = WINDOWS[i];
      let v;
      if (p < b) v = ease(clamp((p - a) / (b - a)));
      else if (p > c) v = 1 - ease(clamp((p - c) / (d - c)));
      else v = 1;
      sc.style.setProperty("--v", v.toFixed(3));
      sc.style.setProperty("--dir", p < CENTERS[i] ? 1 : -1);
      sc.classList.toggle("is-active", v > 0.5);
      if (v > bestV) { bestV = v; best = i; }
    });
    story.style.setProperty("--jp", ease(clamp((p - 0.28) / 0.18)).toFixed(3));
    story.style.setProperty("--pp", ease(clamp((p - 0.68) / 0.16)).toFixed(3));
    rails.forEach((r, i) => r.classList.toggle("is-on", i === best));
    if (hint) hint.style.setProperty("--hint", clamp(1 - p * 10).toFixed(2));

    const [, x, y, s, o, ry, rx] = camera(p);
    logo.style.setProperty("--lx", `${x}vw`);
    logo.style.setProperty("--ly", `${y}vh`);
    logo.style.setProperty("--ls", s.toFixed(3));
    logo.style.setProperty("--lo", o.toFixed(3));
    if (logoBody) {
      logoBody.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      logoBody.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    }
  }
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  function setLive(on) {
    live = on;
    story.classList.toggle("is-live", on);
    if (!on) {
      scenes.forEach((sc) => { sc.style.removeProperty("--v"); sc.classList.remove("is-active"); });
      logo.removeAttribute("style");
      logoBody?.style.removeProperty("--ry");
      logoBody?.style.removeProperty("--rx");
      return;
    }
    measure();
    frame();
  }

  /* Keyboard users: tabbing into a scene that is not on screen scrolls the story to it. */
  stage.addEventListener("focusin", (e) => {
    if (!live) return;
    const sc = e.target.closest("[data-scene]");
    if (!sc || sc.classList.contains("is-active")) return;
    const i = scenes.indexOf(sc);
    window.scrollTo({ top: top + total * CENTERS[i], behavior: "instant" });
    frame();
  });

  /* Pin the story only on large screens with a mouse or trackpad. On phones and
     tablets the scenes stack as normal sections so touch scrolling stays native
     and never fights the browser toolbar. */
  const desktop = window.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)");
  const evaluate = () => setLive(!reduce.matches && desktop.matches && window.innerHeight >= 600);
  evaluate();
  reduce.addEventListener("change", evaluate);
  desktop.addEventListener("change", evaluate);
  window.addEventListener("scroll", request, { passive: true });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { evaluate(); }, 120); });
  window.addEventListener("load", () => live && (measure(), frame()));
})();
