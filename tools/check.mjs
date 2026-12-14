#!/usr/bin/env node
/*
 * Ethos AI site checks (run in CI and locally):
 *   node tools/check.mjs
 * - every internal link, image, script and stylesheet points to a real file
 * - in-page #anchors exist on the target page
 * - each indexable page has one <h1>, a title, a description and a canonical
 * - JSON-LD blocks parse, element ids are unique
 * - sitemap URLs map to real pages
 */
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set([".git", "node_modules", "content", "tools", ".github"]);
const errors = [];
const err = (f, m) => errors.push(`${f}: ${m}`);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith(".html")) out.push(p);
  }
  return out;
}

const files = walk(ROOT);
const rel = (p) => "/" + p.slice(ROOT.length + 1).replace(/\\/g, "/");
const idsByPage = new Map();
for (const f of files) {
  const html = readFileSync(f, "utf8");
  idsByPage.set(rel(f), new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

function resolveTarget(fromPage, url) {
  const [beforeHash, hash] = url.split("#");
  const pathPart = beforeHash.split("?")[0];
  let path = pathPart;
  if (!path) path = fromPage;
  else if (!path.startsWith("/")) path = join(dirname(fromPage), path).replace(/\\/g, "/");
  if (path.endsWith("/")) path += "index.html";
  return { path, hash };
}

for (const f of files) {
  const page = rel(f);
  const html = readFileSync(f, "utf8");
  if (page === "/google2d4a99499c60392f.html") continue;
  const isRedirect = /http-equiv="refresh"/.test(html);
  const noindex = /noindex/.test(html);

  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(url) || url.startsWith("//")) continue;
    const { path, hash } = resolveTarget(page, url);
    const file = join(ROOT, path);
    if (!existsSync(file)) { err(page, `broken link/asset ${url}`); continue; }
    if (hash && path.endsWith(".html")) {
      const ids = idsByPage.get(path);
      if (ids && !ids.has(hash)) err(page, `missing anchor ${url}`);
    }
  }
  if (isRedirect) continue;

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) err(page, `duplicate ids: ${[...new Set(dup)].join(", ")}`);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { err(page, `invalid JSON-LD: ${e.message}`); }
  }
  if (!/<title>[^<]+<\/title>/.test(html)) err(page, "missing <title>");
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) err(page, "missing or short meta description");
  if (!noindex) {
    if (!/<link rel="canonical" href="https:\/\/www\.ethosai\.dev\//.test(html)) err(page, "missing www canonical");
    const h1 = (html.match(/<h1[\s>]/g) || []).length;
    if (h1 !== 1) err(page, `expected exactly one <h1>, found ${h1}`);
  }
  if (!/<html lang="en"/.test(html)) err(page, "missing lang");
}

const sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
for (const m of sitemap.matchAll(/<loc>https:\/\/www\.ethosai\.dev(\/[^<]*)<\/loc>/g)) {
  const p = m[1] === "/" ? "/index.html" : m[1];
  if (!existsSync(join(ROOT, p))) err("sitemap.xml", `URL has no page: ${m[1]}`);
}
if (!readFileSync(join(ROOT, "google2d4a99499c60392f.html"), "utf8").includes("google-site-verification")) err("google verification", "file is empty");
if (readFileSync(join(ROOT, "CNAME"), "utf8").trim() !== "www.ethosai.dev") err("CNAME", "unexpected domain");

if (errors.length) {
  console.error(`✗ ${errors.length} problem(s):\n` + errors.map((e) => "  - " + e).join("\n"));
  process.exit(1);
}
console.log(`✓ ${files.length} HTML files checked, no problems found.`);
