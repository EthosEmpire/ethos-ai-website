#!/usr/bin/env node
/*
 * Ethos AI static site builder.
 * Zero dependencies. Reads content from /content, writes plain HTML to the repo root.
 *
 *   node tools/build.mjs
 *
 * Edit content in /content (JSON + HTML fragments), then run the build and commit
 * the generated files. CI fails if the generated files are out of date.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./templates.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

const site = readJSON("content/site.json");
const academy = readJSON("content/academy.json");
const promptsData = readJSON("content/prompts.json");
const toolsData = readJSON("content/tools.json");
const resources = readJSON("content/resources.json");
const news = readJSON("content/news.json");

/** Split an HTML fragment's leading `<!-- meta: {...} -->` comment from its body. */
function readFragment(p) {
  const raw = readFileSync(join(ROOT, p), "utf8");
  const m = raw.match(/^<!--\s*meta:\s*(\{[\s\S]*?\})\s*-->\s*/);
  return { meta: m ? JSON.parse(m[1]) : {}, html: m ? raw.slice(m[0].length) : raw };
}

/**
 * Turn `<pre class="prompt">…</pre>` in lesson and resource fragments into a copyable
 * prompt block. Ids are numbered per page so each copy button finds its own text.
 */
function promptify(html, prefix) {
  let i = 0;
  return html.replace(/<pre class="prompt">([\s\S]*?)<\/pre>/g, (_, text) => {
    const id = `${prefix}-prompt-${++i}`;
    return `<div class="prompt-block" data-prompt>
  <pre id="${id}">${text}</pre>
  <button class="copy-btn" type="button" data-copy="#${id}"><span class="copy-btn__icon" aria-hidden="true"></span><span class="copy-btn__label">Copy prompt</span></button>
</div>`;
  });
}
const wordCount = (html) => html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;

/* ---------- derive lesson data ---------- */
const WPM = 200;
const lessons = [];
for (const level of academy.levels) {
  level.lessons.forEach((lesson, i) => {
    lesson.level = level;
    lesson.index = i;
    lesson.published = lesson.status === "published";
    if (lesson.published) {
      const frag = readFragment(`content/lessons/${lesson.slug}.html`);
      lesson.html = promptify(frag.html, "lesson");
      lesson.description = frag.meta.description;
      lesson.minutes = Math.max(1, Math.round(wordCount(frag.html) / WPM));
      lesson.href = `/learn/${lesson.slug}.html`;
    } else {
      lesson.href = `/learn.html#${lesson.slug}`;
    }
    lessons.push(lesson);
  });
}

/* ---------- derive resource data: own guides live in content/resources/<id>.html ---------- */
for (const r of resources.items) {
  r.internal = !r.href;
  if (r.internal) {
    const frag = readFragment(`content/resources/${r.id}.html`);
    r.html = promptify(frag.html, "doc");
    r.description = frag.meta.description;
    r.minutes = Math.max(2, Math.round(wordCount(frag.html) / WPM));
    r.href = `/resources/${r.id}.html`;
    r.source = site.name;
  }
}

const ctx = { site, academy, lessons, prompts: promptsData, tools: toolsData, resources, news };

/* ---------- pages ---------- */
const pages = [];
const add = (path, html, { sitemap = true, priority = "0.7" } = {}) => pages.push({ path, html, sitemap, priority });

add("/index.html", T.homePage(ctx), { priority: "1.0" });
add("/learn.html", T.learnPage(ctx), { priority: "0.9" });
for (const l of lessons.filter((l) => l.published)) add(l.href, T.lessonPage(ctx, l), { priority: "0.8" });
add("/ai-tools.html", T.toolsPage(ctx), { priority: "0.8" });
add("/prompts.html", T.promptsPage(ctx), { priority: "0.8" });
add("/resources.html", T.resourcesPage(ctx), { priority: "0.8" });
for (const r of resources.items.filter((r) => r.internal)) add(r.href, T.resourceDocPage(ctx, r), { priority: "0.7" });
add("/news.html", T.newsPage(ctx), { priority: "0.6" });
add("/about.html", T.aboutPage(ctx), { priority: "0.7" });
add("/contact.html", T.contactPage(ctx), { priority: "0.5" });
for (const f of ["privacy", "terms", "acceptable-use", "responsible-ai", "ai-disclaimer"]) {
  const frag = readFragment(`content/legal/${f}.html`);
  add(`/${f}.html`, T.legalPage(ctx, `/${f}.html`, frag), { priority: "0.3" });
}
add("/404.html", T.notFoundPage(ctx), { sitemap: false });

/* Old URLs from the "coming soon" product site → closest new page. */
const redirects = {
  "/overview.html": "/about.html#lab",
  "/why-local-ai.html": "/about.html#lab",
  "/how-it-works.html": "/about.html#lab",
  "/offline-private.html": "/about.html#lab",
  "/coming-soon.html": "/about.html#lab",
  "/faq.html": "/about.html",
  "/everyday.html": "/learn.html#level-1",
  "/students.html": "/learn.html#level-2",
  "/teachers.html": "/learn.html#level-2",
  "/business.html": "/learn.html#level-3",
  "/developers.html": "/learn.html#level-4",
};
for (const [from, to] of Object.entries(redirects)) add(from, T.redirectPage(ctx, to), { sitemap: false });

/* ---------- write ---------- */
for (const p of pages) {
  const out = join(ROOT, p.path);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, p.html);
}

const url = (path) => site.origin + (path === "/index.html" ? "/" : path);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((p) => p.sitemap)
  .map((p) => `  <url><loc>${url(p.path)}</loc><priority>${p.priority}</priority></url>`)
  .join("\n")}
</urlset>
`;
writeFileSync(join(ROOT, "sitemap.xml"), sitemap);
writeFileSync(join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`);

/* Search index for the Ctrl+K / "/" command search. */
const strip = (s = "") => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const index = [
  { t: "Home", u: "/", k: "start ethos ai academy", g: "Page" },
  { t: "Learn AI: the Ethos AI Academy", u: "/learn.html", k: "learning paths levels beginner course lessons", g: "Page" },
  { t: "AI Tools directory", u: "/ai-tools.html", k: "chatgpt claude gemini apps tools", g: "Page" },
  { t: "Prompt Library", u: "/prompts.html", k: "prompts copy templates", g: "Page" },
  { t: "Resources", u: "/resources.html", k: "guides templates workflows cheat sheets checklists free courses docs library", g: "Page" },
  { t: "AI News", u: "/news.html", k: "updates articles news", g: "Page" },
  { t: "About Me", u: "/about.html", k: "founder creator ethos empire mission", g: "Page" },
  { t: "Contact", u: "/contact.html", k: "email contact", g: "Page" },
  ...academy.levels.map((l) => ({ t: `Level ${l.number}: ${l.name}`, u: `/learn.html#${l.id}`, k: l.tagline, g: "Learning path" })),
  ...lessons.map((l) => ({
    t: l.title,
    u: l.href,
    k: `${l.level.name} ${l.published ? strip(l.description) : "coming soon"}`,
    g: l.published ? "Lesson" : "Lesson · coming soon",
  })),
  ...promptsData.prompts.map((p) => ({ t: p.title, u: `/prompts.html#${p.id}`, k: `${p.category} ${p.prompt}`.slice(0, 220), g: "Prompt" })),
  ...toolsData.tools.map((t) => ({
    t: t.name,
    u: `/ai-tools.html#${t.id}`,
    k: `${t.maker} ${toolsData.categories.find((c) => c.id === t.category)?.label || ""} ${t.summary} ${(t.bestFor || []).join(" ")}`,
    g: "AI tool",
  })),
  ...resources.items.map((r) => ({
    t: r.title,
    u: r.internal ? r.href : `/resources.html#${r.id}`,
    k: `${r.type} ${r.source || ""} ${r.summary} ${(r.tags || []).join(" ")}`.slice(0, 240),
    g: `Resource · ${r.type}`,
  })),
];
writeFileSync(
  join(ROOT, "assets/js/search-index.js"),
  `/* Generated by tools/build.mjs. Do not edit by hand. */\nwindow.ETHOS_SEARCH = ${JSON.stringify(index)};\n`
);

console.log(`Built ${pages.length} pages, ${index.length} search entries.`);
