# Ethos AI website

**Learn. Create. Innovate.** Ethos AI is an AI education platform, powered by Ethos Empire.
Live at https://www.ethosai.dev (GitHub Pages, custom domain in `CNAME`).

The site is plain HTML, CSS and JavaScript with no framework. Pages are generated from
content files by a small Node script with no dependencies, and the generated HTML is
committed so GitHub Pages can serve it as is.

## Editing content

| What | Where |
| --- | --- |
| Site name, navigation, social links | `content/site.json` |
| Academy levels and lesson list | `content/academy.json` |
| Lesson text (one file per published lesson) | `content/lessons/<slug>.html` |
| Prompt Library | `content/prompts.json` |
| AI Tools directory | `content/tools.json` |
| Resources library (list, categories, types) | `content/resources.json` |
| Ethos AI guides, cheat sheets and templates | `content/resources/<id>.html` (an item in `resources.json` with no `href`) |
| AI News articles | `content/news.json` |
| Legal pages | `content/legal/*.html` |

In lesson and resource fragments, `<pre class="prompt">…</pre>` becomes a prompt box with a Copy button.

To publish a lesson: write `content/lessons/<slug>.html` (start it with the `meta` comment
holding a description, like `what-is-ai.html`), then set `"status": "published"` on that
lesson in `content/academy.json`.

After any change:

```sh
node tools/build.mjs   # regenerate pages, sitemap.xml, robots.txt and the search index
node tools/check.mjs   # check links, anchors, titles, descriptions, canonicals
```

Commit both the content change and the generated files. CI (`.github/workflows/site-check.yml`)
fails if the generated files are out of date or a check fails.

## Code layout

- `tools/templates.mjs`: page templates (presentation)
- `tools/build.mjs`: builds every page from `/content`
- `assets/css/main.css`: design system (glass, dark and light themes, reduced motion)
- `assets/js/main.js`: theme toggle, Ctrl+K search, lesson progress, copy buttons, filters (with `?category=…&q=…` in the URL), neural background
- `assets/js/home.js`: homepage scroll story and 3D logo camera (pinned only on large screens with a mouse; phones get a normal stacked page)

## Preview locally

```sh
python3 -m http.server 8080   # then open http://localhost:8080
```

Links are root-relative, so open the site through a local server rather than as files.

## Rollback

The previous "coming soon" local-AI site is commit `009247e` on `main`
(tag it as `v1-local-ai-coming-soon` from GitHub's Releases page if you want a named marker).
Old URLs such as `/overview.html` or `/developers.html` redirect to the closest new page.
