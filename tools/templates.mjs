/*
 * Ethos AI page templates (presentation). Content lives in /content.
 * Every function returns a complete HTML string.
 */

export const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- icons (inline SVG, stroke = currentColor) ---------- */
const svg = (d, extra = "") =>
  `<svg class="icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;
export const icon = {
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', ' data-icon="sun"'),
  moon: svg('<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>', ' data-icon="moon"'),
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  external: svg('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  book: svg('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20"/>'),
  spark: svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  grid: svg('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
  chat: svg('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>'),
  folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
  news: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>'),
  lock: svg('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  youtube: svg('<rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>'),
  instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor"/>'),
  threads: svg('<path d="M16.5 11.2c-.3-2.6-2-3.9-4.4-3.9-2.2 0-3.7 1.2-4 2.7"/><path d="M16.6 11.6c-3.7-1-7.1-.2-7.1 2.3 0 1.4 1.3 2.3 2.9 2.2 2.4-.1 3.7-1.8 3.8-4.9.2-3.9-1.6-6.4-5.3-6.4C7.6 4.8 5 7.6 5 12s2.6 7.2 6.9 7.2c3.1 0 5.6-1.4 6.6-4"/>'),
  x: svg('<path d="M4.5 4h4.2l10.8 16h-4.2zM19.5 4l-6.3 7.1M10.8 13 4.5 20"/>'),
  facebook: svg('<path d="M15 3.5h-2.2A3.8 3.8 0 0 0 9 7.3V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7.6c0-.6.4-1 1-1H15z"/>'),
};

/* ---------- head / layout ---------- */
const FONTS =
  "https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap";

function head({ site, path, title, description, ogType = "website", jsonld = [], noindex = false, preload = "" }) {
  const canonical = site.origin + (path === "/index.html" ? "/" : path);
  const fullTitle = path === "/index.html" ? title : `${title} | ${site.name}`;
  const img = site.origin + site.socialImage;
  return `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <script>(function(){try{var t=localStorage.getItem("ethos.theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}document.documentElement.classList.add("js");})();</script>
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}" />
  <link rel="canonical" href="${canonical}" />
  <meta name="robots" content="${noindex ? "noindex,follow" : "index,follow"}" />
  <meta name="color-scheme" content="dark light" />
  <meta name="theme-color" content="#061317" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
  <link rel="manifest" href="/site.webmanifest" />
  <meta property="og:type" content="${ogType}" />
  <meta property="og:site_name" content="${esc(site.name)}" />
  <meta property="og:title" content="${esc(fullTitle)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:image:width" content="500" />
  <meta property="og:image:height" content="500" />
  <meta property="og:image:alt" content="Ethos AI logo: the letters E, A and i in an orange-to-teal gradient" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="${esc(fullTitle)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${img}" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${FONTS}" />
  <link rel="stylesheet" href="/assets/css/main.css" />
  ${preload}
${jsonld.map((j) => `  <script type="application/ld+json">${JSON.stringify(j)}</script>`).join("\n")}
</head>`;
}

function header({ site, path }) {
  const current = (href) => {
    const p = path === "/index.html" ? "/" : path;
    if (href === p) return ' aria-current="page"';
    if (href === "/learn.html" && p.startsWith("/learn/")) return ' aria-current="true"';
    return "";
  };
  const links = site.nav.map((n) => `<li><a href="${n.href}"${current(n.href)}>${esc(n.label)}</a></li>`).join("");
  return `<a class="skip-link" href="#main">Skip to main content</a>
<div class="backdrop" aria-hidden="true">
  <div class="glow glow--a"></div><div class="glow glow--b"></div><div class="glow glow--c"></div>
  <canvas class="neural" data-neural></canvas>
  <div class="grain"></div>
</div>
<header class="site-header" data-header>
  <div class="container nav">
    <a class="brand" href="/" aria-label="${esc(site.name)} home">
      <img class="brand__mark" src="${site.logo}" width="40" height="40" alt="" decoding="async" />
      <span class="brand__text"><span class="brand__name">${esc(site.wordmark)}</span><span class="brand__by">by ${esc(site.poweredBy)}</span></span>
    </a>
    <nav class="nav__links" aria-label="Primary"><ul>${links}</ul></nav>
    <div class="nav__actions">
      <button class="icon-btn search-btn" type="button" data-search-open aria-label="Search the site (Ctrl+K)">${icon.search}<span class="search-btn__label">Search</span><kbd class="kbd" data-kbd>Ctrl K</kbd></button>
      <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch to light theme">${icon.sun}${icon.moon}</button>
      <a class="btn btn--primary btn--sm nav__cta" href="/learn.html">Start Learning</a>
      <button class="icon-btn nav__menu-btn" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu" aria-label="Open menu"><span class="burger"><span></span><span></span></span></button>
    </div>
  </div>
  <div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
    <nav aria-label="Mobile"><ul>${links}</ul></nav>
    <a class="btn btn--primary" href="/learn.html">Start Learning ${icon.arrow}</a>
    ${socialList(site, "social-row social-row--menu")}
  </div>
</header>`;
}

export function socialList(site, cls = "social-row") {
  return `<ul class="${cls}">${site.socials
    .map(
      (s) =>
        `<li><a href="${s.url}" target="_blank" rel="noopener" aria-label="${esc(site.name)} on ${esc(s.name)} (opens in a new tab)">${icon[s.id]}</a></li>`
    )
    .join("")}</ul>`;
}

function footer({ site, academy }) {
  return `<footer class="site-footer">
  <div class="container footer__grid">
    <div class="footer__brand">
      <a class="brand" href="/" aria-label="${esc(site.name)} home">
        <img class="brand__mark" src="${site.logo}" width="40" height="40" alt="" loading="lazy" decoding="async" />
        <span class="brand__text"><span class="brand__name">${esc(site.wordmark)}</span><span class="brand__by">Powered by ${esc(site.poweredBy)}</span></span>
      </a>
      <p class="footer__slogan">${esc(site.slogan)}</p>
      <p class="footer__mission">${esc(site.mission)}</p>
      ${socialList(site)}
    </div>
    <nav class="footer__nav" aria-label="Footer">
      <div><h2 class="footer__h">Academy</h2><ul>${academy.levels
        .map((l) => `<li><a href="/learn.html#${l.id}">Level ${l.number}: ${esc(l.name)}</a></li>`)
        .join("")}</ul></div>
      <div><h2 class="footer__h">Explore</h2><ul>
        <li><a href="/ai-tools.html">AI Tools</a></li>
        <li><a href="/prompts.html">Prompt Library</a></li>
        <li><a href="/resources.html">Resources</a></li>
        <li><a href="/news.html">AI News</a></li>
      </ul></div>
      <div><h2 class="footer__h">Ethos AI</h2><ul>
        <li><a href="/about.html">About Me</a></li>
        <li><a href="/contact.html">Contact</a></li>
        <li><a href="https://www.youtube.com/@EthosA.I" target="_blank" rel="noopener">Video tutorials</a></li>
      </ul></div>
      <div><h2 class="footer__h">Legal</h2><ul>
        <li><a href="/privacy.html">Privacy Policy</a></li>
        <li><a href="/terms.html">Terms of Use</a></li>
        <li><a href="/acceptable-use.html">Acceptable Use</a></li>
        <li><a href="/responsible-ai.html">Responsible AI</a></li>
        <li><a href="/ai-disclaimer.html">AI Disclaimer</a></li>
      </ul></div>
    </nav>
  </div>
  <div class="container footer__base">
    <p>&copy; ${site.copyrightYear} ${esc(site.legalName)}. All rights reserved.</p>
    <p>${esc(site.name)} &middot; Powered by ${esc(site.poweredBy)}</p>
  </div>
</footer>`;
}

const searchDialog = `<dialog class="cmdk" data-search-dialog aria-label="Search Ethos AI">
  <div class="cmdk__box">
    <div class="cmdk__bar">${icon.search}
      <input class="cmdk__input" type="search" placeholder="Search lessons, prompts, tools…" autocomplete="off" spellcheck="false"
        role="combobox" aria-expanded="true" aria-controls="cmdk-results" aria-autocomplete="list" aria-label="Search" data-search-input />
      <button class="kbd cmdk__esc" type="button" data-search-close aria-label="Close search">Esc</button>
    </div>
    <ul class="cmdk__results" id="cmdk-results" role="listbox" data-search-results></ul>
    <p class="cmdk__foot"><span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd> move</span><span><kbd class="kbd">Enter</kbd> open</span><span><kbd class="kbd">Esc</kbd> close</span></p>
  </div>
</dialog>
<div class="toast" role="status" aria-live="polite" data-toast></div>`;

function layout(ctx, { path, title, description, body, bodyClass = "", jsonld = [], scripts = [], noindex = false, ogType, crumbs, preload }) {
  const { site } = ctx;
  const ld = [...jsonld];
  if (crumbs) ld.push(breadcrumbLD(site, crumbs));
  return `${head({ site, path, title, description, jsonld: ld, noindex, ogType, preload })}
<body class="${bodyClass}">
${header({ site, path })}
<main id="main" tabindex="-1">
${crumbs ? breadcrumbNav(crumbs) : ""}${body}
</main>
${footer(ctx)}
${searchDialog}
<script src="/assets/js/main.js" defer></script>
${scripts.map((s) => `<script src="${s}" defer></script>`).join("\n")}
</body>
</html>
`;
}

/* ---------- breadcrumbs ---------- */
function breadcrumbNav(crumbs) {
  return `<nav class="container crumbs" aria-label="Breadcrumb"><ol>${crumbs
    .map((c, i) =>
      i === crumbs.length - 1
        ? `<li><span aria-current="page">${esc(c.name)}</span></li>`
        : `<li><a href="${c.href}">${esc(c.name)}</a></li>`
    )
    .join("")}</ol></nav>\n`;
}
function breadcrumbLD(site, crumbs) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: site.origin + (c.href === "/" ? "/" : c.href),
    })),
  };
}
const crumbsFor = (...rest) => [{ name: "Home", href: "/" }, ...rest];

/* ---------- shared pieces ---------- */
function pageHero({ eyebrow, title, lede, actions = "", art = "" }) {
  return `<section class="page-hero container${art ? " page-hero--art" : ""}">
  <div class="page-hero__text">
    <p class="eyebrow">${esc(eyebrow)}</p>
    <h1 class="page-hero__title" data-split>${title}</h1>
    ${lede ? `<p class="page-hero__lede">${lede}</p>` : ""}
    ${actions ? `<div class="actions">${actions}</div>` : ""}
  </div>
  ${art}
</section>`;
}

export function logo3d(site, { layers = 14, size = "" } = {}) {
  const stack = Array.from({ length: layers }, (_, i) => {
    const z = -(i + 1) * 1.6;
    const b = (0.62 - (i / layers) * 0.42).toFixed(2);
    return `<img class="logo3d__layer" src="${site.logo}" alt="" width="500" height="500" decoding="async" style="--z:${z}px;--b:${b}" />`;
  }).join("");
  return `<div class="logo3d ${size}" data-logo3d aria-hidden="true">
  <div class="logo3d__float">
    <div class="logo3d__body" data-logo3d-body>
      <span class="logo3d__halo"></span>
      ${stack}
      <img class="logo3d__face" src="${site.logo}" alt="" width="500" height="500" decoding="async" fetchpriority="high" />
      <span class="logo3d__shine"></span>
    </div>
    <span class="logo3d__ring logo3d__ring--a"></span>
    <span class="logo3d__ring logo3d__ring--b"></span>
    <span class="logo3d__orb logo3d__orb--a"></span>
    <span class="logo3d__orb logo3d__orb--b"></span>
    <span class="logo3d__orb logo3d__orb--c"></span>
  </div>
</div>`;
}

function promptCard(p, { headingLevel = 3 } = {}) {
  const h = `h${headingLevel}`;
  return `<article class="prompt-card glass" id="${p.id}" data-category="${esc(p.category)}" data-filter-item data-search-text="${esc(
    `${p.title} ${p.category} ${p.prompt}`.toLowerCase()
  )}">
  <header class="prompt-card__head"><span class="chip">${esc(p.category)}</span><span class="prompt-card__level">${esc(p.level)}</span></header>
  <${h} class="prompt-card__title">${esc(p.title)}</${h}>
  <pre class="prompt-card__text" id="prompt-${p.id}">${esc(p.prompt)}</pre>
  ${p.tip ? `<p class="prompt-card__tip">${esc(p.tip)}</p>` : ""}
  <button class="copy-btn" type="button" data-copy="#prompt-${p.id}"><span class="copy-btn__icon" aria-hidden="true"></span><span class="copy-btn__label">Copy prompt</span></button>
</article>`;
}

function tipsForm(id = "tips") {
  return `<form class="tips-form" data-tips-form novalidate aria-describedby="${id}-note">
  <label class="sr-only" for="${id}-email">Email address</label>
  <div class="tips-form__row">
    <input id="${id}-email" name="email" type="email" required autocomplete="email" placeholder="you@example.com" />
    <button class="btn btn--primary" type="submit">Get free AI tips</button>
  </div>
  <p class="tips-form__note" id="${id}-note">One useful AI tip at a time. No spam, unsubscribe anytime.</p>
  <p class="tips-form__status" role="status" aria-live="polite" data-tips-status></p>
</form>`;
}

const orgLD = (site) => ({
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: site.name,
  legalName: site.legalName,
  url: site.origin + "/",
  logo: site.origin + site.socialImage,
  slogan: site.slogan,
  description: site.description,
  email: site.email,
  sameAs: site.socials.map((s) => s.url),
});

/* ====================================================================== */
/* HOME                                                                   */
/* ====================================================================== */
export function homePage(ctx) {
  const { site, academy, prompts } = ctx;
  const featured = prompts.prompts.filter((p) => p.featured).slice(0, 3);
  const portals = [
    { href: "/learn.html", label: "Learn AI", text: "Five levels, beginner to architect", ic: icon.book },
    { href: "/ai-tools.html", label: "AI Tools", text: "The platforms worth knowing", ic: icon.grid },
    { href: "/prompts.html", label: "Prompt Library", text: "Copy, paste, get results", ic: icon.chat },
    { href: "/resources.html", label: "Resources", text: "Guides, templates, workflows", ic: icon.folder },
    { href: "/news.html", label: "AI News", text: "What changed and why it matters", ic: icon.news },
    { href: "/about.html", label: "About Me", text: "The creator behind Ethos AI", ic: icon.user },
  ];
  const body = `
<section class="story" data-story aria-label="Introduction">
  <div class="story__stage" data-story-stage>
    <div class="story__logo" data-story-logo>${logo3d(site)}</div>

    <div class="scene scene--hero" data-scene="0">
      <p class="eyebrow eyebrow--glow"><span class="pulse-dot" aria-hidden="true"></span>${esc(site.name)} Academy<span class="hide-sm"> &middot; Powered by ${esc(site.poweredBy)}</span></p>
      <h1 class="hero__title" data-split>Master AI. <span class="grad-text">Build Your Future.</span></h1>
      <p class="hero__lede">Learn how to use artificial intelligence through practical tutorials, powerful tools, ready-to-use prompts, and step-by-step educational resources.</p>
      <div class="actions">
        <a class="btn btn--primary btn--lg" href="/learn.html">Start Learning AI ${icon.arrow}</a>
        <a class="btn btn--glass btn--lg" href="/prompts.html">Explore Free Prompts</a>
      </div>
      <p class="hero__slogan" aria-label="${esc(site.slogan)}"><span>Learn.</span><span>Create.</span><span>Innovate.</span></p>
    </div>

    <div class="scene scene--journey" data-scene="1">
      <p class="eyebrow">Your AI learning journey</p>
      <h2 class="scene__title">From your first question <span class="grad-text">to your own AI systems.</span></h2>
      <ol class="journey" data-journey>
        ${academy.levels
          .map(
            (l) => `<li class="journey__step" style="--n:${l.number}">
          <a href="/learn.html#${l.id}"><span class="journey__num">0${l.number}</span><span class="journey__name">${esc(l.name)}</span><span class="journey__tag">${esc(l.tagline)}</span></a>
        </li>`
          )
          .join("")}
      </ol>
    </div>

    <div class="scene scene--portals" data-scene="2">
      <p class="eyebrow">Choose where to begin</p>
      <h2 class="scene__title">Everything has its own place. <span class="grad-text">Pick one.</span></h2>
      <ul class="portals">
        ${portals
          .map(
            (p, i) => `<li style="--i:${i}"><a class="portal glass" href="${p.href}"><span class="portal__icon">${p.ic}</span><span class="portal__label">${p.label}</span><span class="portal__text">${p.text}</span><span class="portal__arrow">${icon.arrow}</span></a></li>`
          )
          .join("")}
      </ul>
    </div>

    <div class="story__rail" aria-hidden="true"><span data-rail="0"></span><span data-rail="1"></span><span data-rail="2"></span></div>
    <div class="story__hint" aria-hidden="true" data-story-hint><span class="story__mouse"></span>Scroll</div>
  </div>
</section>

<section class="band container" aria-labelledby="try-heading" data-reveal>
  <div class="band__head">
    <div>
      <p class="eyebrow">Try it right now</p>
      <h2 id="try-heading" class="band__title">Free prompts you can copy in one click.</h2>
    </div>
    <a class="link-arrow" href="/prompts.html">Open the Prompt Library ${icon.arrow}</a>
  </div>
  <div class="prompt-grid prompt-grid--home">
    ${featured.map((p) => promptCard(p)).join("\n")}
  </div>
</section>

<section class="band container" aria-labelledby="community-heading" data-reveal>
  <div class="community glass glass--strong">
    <div class="community__text">
      <p class="eyebrow">Join the community</p>
      <h2 id="community-heading" class="band__title">Learn with us every week.</h2>
      <p>Video tutorials, quick tips and new lessons as they are released. Follow along on your favourite platform or get free AI tips by email.</p>
      ${socialList(site, "social-row social-row--big")}
    </div>
    <div class="community__form">
      ${tipsForm("home-tips")}
    </div>
  </div>
</section>`;
  return layout(ctx, {
    path: "/index.html",
    title: `${site.name}: Learn AI, from beginner to builder | ${site.slogan}`,
    description:
      "Learn how to use artificial intelligence with practical tutorials, AI tool guides, free copy-ready prompts and step-by-step learning paths from beginner to advanced.",
    body,
    bodyClass: "page-home",
    jsonld: [
      orgLD(site),
      { "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: site.origin + "/", inLanguage: "en" },
    ],
    scripts: ["/assets/js/home.js"],
    preload: `<link rel="preload" as="image" href="${site.logo}" />`,
  });
}

/* ====================================================================== */
/* LEARN                                                                  */
/* ====================================================================== */
export function learnPage(ctx) {
  const { academy } = ctx;
  const total = ctx.lessons.length;
  const published = ctx.lessons.filter((l) => l.published).length;
  const levels = academy.levels
    .map(
      (l) => `<section class="level glass" id="${l.id}" aria-labelledby="${l.id}-title" data-reveal data-level data-lessons="${l.lessons
        .map((x) => x.slug)
        .join(" ")}">
  <div class="level__media"><img src="${l.image}" alt="" width="1254" height="1254" loading="lazy" decoding="async" /><span class="level__num" aria-hidden="true">0${l.number}</span></div>
  <div class="level__body">
    <p class="eyebrow">Level ${l.number} &middot; ${esc(l.for)}</p>
    <h2 class="level__title" id="${l.id}-title">${esc(l.name)}</h2>
    <p class="level__tag">${esc(l.tagline)}</p>
    <div class="progress" aria-hidden="true"><span class="progress__bar" data-level-bar></span></div>
    <p class="level__count" data-level-count>0 of ${l.lessons.length} lessons completed</p>
    <ol class="lesson-list">
      ${l.lessons
        .map((x, i) =>
          x.published
            ? `<li class="lesson-row is-live" id="${x.slug}" data-lesson-row="${x.slug}">
          <span class="lesson-row__n">${i + 1}</span>
          <a class="lesson-row__title" href="${x.href}">${esc(x.title)}</a>
          <span class="lesson-row__meta">${icon.clock} ${x.minutes} min</span>
          <button class="tick" type="button" data-lesson-toggle="${x.slug}" aria-pressed="false" aria-label="Mark “${esc(x.title)}” as complete">${icon.check}</button>
        </li>`
            : `<li class="lesson-row" id="${x.slug}">
          <span class="lesson-row__n">${i + 1}</span>
          <span class="lesson-row__title">${esc(x.title)}</span>
          <span class="badge">Coming soon</span>
        </li>`
        )
        .join("\n      ")}
    </ol>
  </div>
</section>`
    )
    .join("\n");
  const body = `${pageHero({
    eyebrow: "The Ethos AI Academy",
    title: `Learn AI step by step, <span class="grad-text">at your own pace.</span>`,
    lede: `Five learning paths take you from your very first question to designing your own AI systems. Start at Level 1, or jump to the level that fits you. Your progress is saved in this browser.`,
    actions: `<a class="btn btn--primary" href="/learn/what-is-ai.html">Start the first lesson ${icon.arrow}</a><a class="btn btn--glass" href="#level-4">I'm a developer</a>`,
  })}
<div class="container"><div class="learn-summary glass" data-reveal>
  <div><strong data-overall-count>0</strong><span>lessons completed</span></div>
  <div><strong>${academy.levels.length}</strong><span>learning levels</span></div>
  <div><strong>${total}</strong><span>lessons planned</span></div>
  <div><strong>${published}</strong><span>available now</span></div>
</div></div>
<nav class="container level-jump" aria-label="Jump to level"><ul>${academy.levels
    .map((l) => `<li><a href="#${l.id}"><span>0${l.number}</span> ${esc(l.name)}</a></li>`)
    .join("")}</ul></nav>
<div class="container levels">
${levels}
</div>`;
  return layout(ctx, {
    path: "/learn.html",
    title: "Learn AI: Free AI Academy from Beginner to Architect",
    description:
      "The Ethos AI Academy: five structured learning paths covering AI basics, prompt engineering, AI for business, AI coding tools and advanced AI systems.",
    body,
    bodyClass: "page-learn",
    crumbs: crumbsFor({ name: "Learn AI", href: "/learn.html" }),
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Ethos AI Academy learning paths",
        itemListElement: academy.levels.map((l, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: `Level ${l.number}: ${l.name}`,
          url: `${ctx.site.origin}/learn.html#${l.id}`,
        })),
      },
    ],
  });
}

export function lessonPage(ctx, lesson) {
  const { site } = ctx;
  const lvl = lesson.level;
  const next = lvl.lessons[lesson.index + 1];
  const toc = [...lesson.html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => ({ id: m[1], text: m[2] }));
  const body = `<article class="container lesson" data-lesson="${lesson.slug}">
  <header class="lesson__head">
    <p class="eyebrow">Level ${lvl.number} &middot; ${esc(lvl.name)} &middot; Lesson ${lesson.index + 1}</p>
    <h1 class="lesson__title" data-split>${esc(lesson.title)}</h1>
    <ul class="lesson__meta">
      <li>${icon.clock} ${lesson.minutes} min read</li>
      <li><span class="chip">${esc(lvl.name)}</span></li>
    </ul>
  </header>
  <div class="lesson__layout">
    <aside class="lesson__aside">
      <nav class="toc glass" aria-label="In this lesson"><p class="toc__h">In this lesson</p><ol>${toc
        .map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`)
        .join("")}</ol></nav>
    </aside>
    <div class="lesson__body prose glass">
${lesson.html}
      <footer class="lesson__foot">
        <button class="btn btn--primary" type="button" data-lesson-complete="${lesson.slug}" aria-pressed="false">
          <span data-when="todo">${icon.check} Mark lesson as complete</span><span data-when="done">${icon.check} Completed</span>
        </button>
        ${
          next
            ? next.published
              ? `<a class="btn btn--glass" href="${next.href}">Next: ${esc(next.title)} ${icon.arrow}</a>`
              : `<p class="lesson__next">Up next: <strong>${esc(next.title)}</strong> (coming soon)</p>`
            : ""
        }
        <a class="link-arrow" href="/learn.html#${lvl.id}">Back to ${esc(lvl.name)} ${icon.arrow}</a>
      </footer>
    </div>
  </div>
</article>`;
  return layout(ctx, {
    path: lesson.href,
    title: `${lesson.title}: ${lvl.name} lesson`,
    description: lesson.description,
    ogType: "article",
    body,
    bodyClass: "page-lesson",
    crumbs: crumbsFor({ name: "Learn AI", href: "/learn.html" }, { name: lvl.name, href: `/learn.html#${lvl.id}` }, { name: lesson.title, href: lesson.href }),
    jsonld: [
      {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: lesson.title,
        description: lesson.description,
        url: site.origin + lesson.href,
        inLanguage: "en",
        learningResourceType: "Lesson",
        educationalLevel: lvl.name,
        timeRequired: `PT${lesson.minutes}M`,
        isAccessibleForFree: true,
        provider: { "@type": "EducationalOrganization", name: site.name, url: site.origin + "/" },
      },
    ],
  });
}

/* ====================================================================== */
/* TOOLS                                                                  */
/* ====================================================================== */
export function toolsPage(ctx) {
  const { tools } = ctx;
  const groups = tools.categories
    .map((cat) => {
      const list = tools.tools.filter((t) => t.category === cat);
      return `<section class="tool-group" aria-labelledby="cat-${slug(cat)}" data-reveal>
  <h2 class="section-title" id="cat-${slug(cat)}">${esc(cat)}</h2>
  <ul class="tool-grid">
    ${list
      .map(
        (t) => `<li class="tool-card glass tilt" id="${t.id}" data-tilt>
      <span class="tool-card__mono" aria-hidden="true">${esc(t.name.replace(/^(Microsoft|OpenAI|GitHub) /, "").slice(0, 2))}</span>
      <h3 class="tool-card__name">${esc(t.name)}</h3>
      <p class="tool-card__maker">by ${esc(t.maker)}</p>
      <p class="tool-card__summary">${esc(t.summary)}</p>
      <div class="tool-card__foot"><span class="badge">Guide coming soon</span><a class="link-arrow" href="${t.url}" target="_blank" rel="noopener">Official site ${icon.external}<span class="sr-only"> for ${esc(t.name)} (opens in a new tab)</span></a></div>
    </li>`
      )
      .join("\n    ")}
  </ul>
</section>`;
    })
    .join("\n");
  const body = `${pageHero({
    eyebrow: "AI Tools",
    title: `The AI tools <span class="grad-text">worth knowing.</span>`,
    lede: "A curated directory of the major AI platforms, what each one is for, and where to find it. In-depth Ethos AI guides for each tool are on the way.",
  })}
<div class="container">
${groups}
<p class="fineprint">Ethos AI is independent and is not affiliated with or endorsed by the companies listed. Product names and trademarks belong to their owners. Features and plans change often, so check each official site for current details.</p>
</div>`;
  return layout(ctx, {
    path: "/ai-tools.html",
    title: "AI Tools Directory: ChatGPT, Claude, Gemini and more",
    description: "A curated directory of major AI tools, including AI assistants, research tools, AI coding tools and automation platforms, with what each one is best for.",
    body,
    bodyClass: "page-tools",
    crumbs: crumbsFor({ name: "AI Tools", href: "/ai-tools.html" }),
  });
}

/* ====================================================================== */
/* PROMPTS                                                                */
/* ====================================================================== */
export function promptsPage(ctx) {
  const { prompts } = ctx;
  const body = `${pageHero({
    eyebrow: "Prompt Library",
    title: `Ready-to-use prompts. <span class="grad-text">Copy, paste, go.</span>`,
    lede: "Practical prompts for learning, writing, research, productivity and business. Replace the words in [BRACKETS] with your own details. The library grows with every new lesson.",
  })}
<div class="container" data-filter-scope>
  <div class="filters glass" role="search">
    <label class="sr-only" for="prompt-filter">Filter prompts</label>
    <div class="filters__search">${icon.search}<input id="prompt-filter" type="search" placeholder="Filter prompts…" data-filter-input /></div>
    <div class="filters__chips" role="group" aria-label="Category">
      <button class="chip chip--btn" type="button" aria-pressed="true" data-filter-chip="all">All</button>
      ${prompts.categories.map((c) => `<button class="chip chip--btn" type="button" aria-pressed="false" data-filter-chip="${esc(c)}">${esc(c)}</button>`).join("")}
    </div>
  </div>
  <p class="filters__count" aria-live="polite" data-filter-count>${prompts.prompts.length} prompts</p>
  <div class="prompt-grid">
    ${prompts.prompts.map((p) => promptCard(p, { headingLevel: 2 })).join("\n    ")}
  </div>
  <p class="empty" data-filter-empty hidden>No prompts match that search yet.</p>
</div>`;
  return layout(ctx, {
    path: "/prompts.html",
    title: "Free AI Prompt Library: Copy-Ready Prompts",
    description: "Free, copy-ready AI prompts for ChatGPT, Claude and Gemini: learning, writing, research, productivity, content creation and business.",
    body,
    bodyClass: "page-prompts",
    crumbs: crumbsFor({ name: "Prompt Library", href: "/prompts.html" }),
  });
}

/* ====================================================================== */
/* RESOURCES                                                              */
/* ====================================================================== */
export function resourcesPage(ctx) {
  const { resources } = ctx;
  const body = `${pageHero({
    eyebrow: "Resources",
    title: `Guides, templates <span class="grad-text">and workflows.</span>`,
    lede: "Free learning materials to help you put AI to work. Items marked “coming soon” are being prepared now.",
    art: `<div class="page-hero__art" aria-hidden="true"><img src="/images/audience/teachers.webp" alt="" width="1254" height="1254" decoding="async" /></div>`,
  })}
<div class="container res-grid">
${resources.groups
  .map(
    (g) => `<section class="res glass" id="${g.id}" aria-labelledby="${g.id}-t" data-reveal>
  <h2 class="res__title" id="${g.id}-t">${esc(g.title)}</h2>
  <p class="res__sum">${esc(g.summary)}</p>
  <ul class="res__list">
    ${g.items
      .map((it) =>
        it.status === "live"
          ? `<li><a href="${it.href}"${it.href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(it.title)} ${icon.arrow}</a></li>`
          : `<li><span>${esc(it.title)}</span><span class="badge">Coming soon</span></li>`
      )
      .join("\n    ")}
  </ul>
</section>`
  )
  .join("\n")}
</div>`;
  return layout(ctx, {
    path: "/resources.html",
    title: "Free AI Resources: Guides, Templates and Workflows",
    description: "Free AI learning resources from Ethos AI: beginner guides, prompt packs, templates and repeatable AI workflows.",
    body,
    bodyClass: "page-resources",
    crumbs: crumbsFor({ name: "Resources", href: "/resources.html" }),
  });
}

/* ====================================================================== */
/* NEWS                                                                   */
/* ====================================================================== */
export function newsPage(ctx) {
  const { news, site } = ctx;
  const list = news.articles.length
    ? `<ul class="news-list">${news.articles
        .map((a) => `<li class="glass"><time datetime="${a.date}">${a.date}</time><h2><a href="${a.href}">${esc(a.title)}</a></h2><p>${esc(a.summary)}</p></li>`)
        .join("")}</ul>`
    : `<div class="empty-state glass" data-reveal>
  <span class="empty-state__icon">${icon.news}</span>
  <h2>The first AI News stories are on the way.</h2>
  <p>We will cover the AI updates that actually matter, explained in plain English with what they mean for you. Until then, follow along for the latest videos and tips.</p>
  ${socialList(site, "social-row social-row--big")}
</div>`;
  const body = `${pageHero({
    eyebrow: "AI News",
    title: `What changed in AI, <span class="grad-text">and why it matters.</span>`,
    lede: "Clear, practical coverage of new AI tools, model updates and trends.",
  })}
<div class="container">${list}</div>`;
  return layout(ctx, {
    path: "/news.html",
    title: "AI News Explained in Plain English",
    description: "AI news from Ethos AI: new tools, model updates and trends explained in plain English, with what they mean for everyday users and builders.",
    body,
    bodyClass: "page-news",
    crumbs: crumbsFor({ name: "AI News", href: "/news.html" }),
  });
}

/* ====================================================================== */
/* ABOUT                                                                  */
/* ====================================================================== */
export function aboutPage(ctx) {
  const { site } = ctx;
  const body = `${pageHero({
    eyebrow: "About Me",
    title: `The creator behind <span class="grad-text">${esc(site.name)}.</span>`,
    lede: `${esc(site.name)} exists to make artificial intelligence accessible, understandable and practical for everyone, from someone asking their very first question to developers building their own intelligent systems.`,
    art: `<div class="page-hero__art page-hero__art--logo">${logo3d(site, { layers: 10, size: "logo3d--sm" })}</div>`,
  })}
<div class="container about-grid">
  <section class="glass about-card about-card--wide" aria-labelledby="founder-h" data-reveal>
    <div class="portrait placeholder" role="img" aria-label="Founder photo placeholder">${icon.user}</div>
    <div>
      <p class="eyebrow">Founder</p>
      <h2 id="founder-h">[Founder name]</h2>
      <p class="placeholder-note">Placeholder: the founder&rsquo;s story, background and photo will be added here by the owner. Nothing in this section has been written on their behalf.</p>
    </div>
  </section>
  <section class="glass about-card" aria-labelledby="mission-h" data-reveal>
    <p class="eyebrow">Mission</p>
    <h2 id="mission-h">${esc(site.mission)}</h2>
    <p>We teach people how to use modern AI tools, improve productivity, create content, automate workflows, develop applications, and eventually build their own intelligent systems.</p>
  </section>
  <section class="glass about-card" aria-labelledby="who-h" data-reveal>
    <p class="eyebrow">Who it is for</p>
    <h2 id="who-h">Everyone, at every level.</h2>
    <p>Complete beginners, students and educators, everyday AI users, content creators, professionals, entrepreneurs, software developers and advanced AI enthusiasts.</p>
  </section>
  <section class="glass about-card about-card--wide" id="lab" aria-labelledby="lab-h" data-reveal>
    <p class="eyebrow">Ethos AI Lab</p>
    <h2 id="lab-h">A private, local AI platform, for later.</h2>
    <p>Before becoming an academy, Ethos AI started as a plan for a private AI platform designed to run on hardware you own. That project is paused while we focus on education. Running AI locally is covered in Level 5 of the Academy, and any future product news will be shared here first.</p>
    <a class="link-arrow" href="/learn.html#level-5">Explore Level 5: AI Architect ${icon.arrow}</a>
  </section>
  <section class="glass about-card about-card--wide" aria-labelledby="follow-h" data-reveal>
    <p class="eyebrow">Follow along</p>
    <h2 id="follow-h">Find ${esc(site.name)} online.</h2>
    <ul class="social-cards">${site.socials
      .map((s) => `<li><a class="social-card" href="${s.url}" target="_blank" rel="noopener">${icon[s.id]}<span><strong>${esc(s.name)}</strong><span>${esc(s.handle)}</span></span></a></li>`)
      .join("")}</ul>
    <p>Questions or collaboration ideas? <a href="/contact.html">Get in touch</a>.</p>
  </section>
</div>`;
  return layout(ctx, {
    path: "/about.html",
    title: "About Me: The Creator Behind Ethos AI",
    description: `Meet the creator behind ${site.name}, an AI education platform powered by ${site.poweredBy}, and learn about its mission: empowering everyone through artificial intelligence.`,
    body,
    bodyClass: "page-about",
    ogType: "profile",
    crumbs: crumbsFor({ name: "About Me", href: "/about.html" }),
    jsonld: [orgLD(site)],
  });
}

export function contactPage(ctx) {
  const { site } = ctx;
  const body = `${pageHero({
    eyebrow: "Contact",
    title: `Say hello to <span class="grad-text">${esc(site.name)}.</span>`,
    lede: "Email is the best way to reach us. We read every message and reply as soon as we can.",
    actions: `<a class="btn btn--primary" href="mailto:${site.email}">${icon.mail} ${esc(site.email)}</a>`,
  })}
<div class="container about-grid">
  <section class="glass about-card" aria-labelledby="c-topics" data-reveal>
    <h2 id="c-topics">Good reasons to write</h2>
    <ul class="check-list"><li>Lesson or tutorial requests</li><li>Feedback on the Academy</li><li>Collaborations and partnerships</li><li>Media and speaking enquiries</li><li>Accessibility feedback</li></ul>
  </section>
  <section class="glass about-card" aria-labelledby="c-safe" data-reveal>
    <h2 id="c-safe">Please do not send</h2>
    <p>Passwords, financial details, health information or other sensitive personal data. Email is not a secure channel.</p>
  </section>
  <section class="glass about-card about-card--wide" aria-labelledby="c-social" data-reveal>
    <h2 id="c-social">Or find us on social media</h2>
    <ul class="social-cards">${site.socials
      .map((s) => `<li><a class="social-card" href="${s.url}" target="_blank" rel="noopener">${icon[s.id]}<span><strong>${esc(s.name)}</strong><span>${esc(s.handle)}</span></span></a></li>`)
      .join("")}</ul>
  </section>
</div>`;
  return layout(ctx, {
    path: "/contact.html",
    title: "Contact",
    description: `Contact ${site.name} by email or social media for lesson requests, feedback, collaborations and media enquiries.`,
    body,
    bodyClass: "page-contact",
    crumbs: crumbsFor({ name: "Contact", href: "/contact.html" }),
  });
}

/* ====================================================================== */
/* LEGAL / 404 / REDIRECT                                                 */
/* ====================================================================== */
export function legalPage(ctx, path, frag) {
  return layout(ctx, {
    path,
    title: frag.meta.title,
    description: frag.meta.description,
    body: `<div class="legal">\n${frag.html}</div>`,
    bodyClass: "page-legal",
    crumbs: crumbsFor({ name: frag.meta.title, href: path }),
  });
}

export function notFoundPage(ctx) {
  const body = `<section class="container notfound">
  <p class="notfound__code grad-text" aria-hidden="true">404</p>
  <h1>This page drifted out of the network.</h1>
  <p>The page you are looking for does not exist or has moved. Try search, or head to one of these:</p>
  <div class="actions">
    <a class="btn btn--primary" href="/">Go home</a>
    <a class="btn btn--glass" href="/learn.html">Learn AI</a>
    <button class="btn btn--glass" type="button" data-search-open>${icon.search} Search</button>
  </div>
</section>`;
  return layout(ctx, {
    path: "/404.html",
    title: "Page not found",
    description: "The page you are looking for could not be found. Search Ethos AI or head back to the Academy.",
    body,
    bodyClass: "page-404",
    noindex: true,
  });
}

export function redirectPage(ctx, to) {
  const abs = ctx.site.origin + to;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Moved | ${esc(ctx.site.name)}</title>
  <meta name="robots" content="noindex,follow" />
  <link rel="canonical" href="${abs}" />
  <meta http-equiv="refresh" content="0; url=${to}" />
  <script>location.replace(${JSON.stringify(to)});</script>
</head>
<body>
  <p>This page has moved. <a href="${to}">Continue to the new page</a>.</p>
</body>
</html>
`;
}

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
