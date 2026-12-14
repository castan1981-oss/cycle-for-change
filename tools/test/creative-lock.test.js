// The creative lock (scripts/creative-lock.js) and the design source (design/tokens.json). Creative Directive 002.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const LOCK = path.join(ROOT, "scripts/creative-lock.js");
const TOKENS = JSON.parse(fs.readFileSync(path.join(ROOT, "design/tokens.json"), "utf8"));

function site(files, baseline) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cfc-lock-"));
  fs.mkdirSync(path.join(dir, "design"), { recursive: true });
  fs.copyFileSync(path.join(ROOT, "design/tokens.json"), path.join(dir, "design/tokens.json"));
  for (const [rel, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), body);
  }
  if (baseline) fs.writeFileSync(path.join(dir, "design/lock-baseline.json"), JSON.stringify({ rules: baseline }));
  return dir;
}
const run = (dir, ...a) => spawnSync(process.execPath, [LOCK, "--root", dir, ...a], { encoding: "utf8" });
const list = (dir) => run(dir, "--list").stdout.trim().split("\n").filter(Boolean).map((l) => l.split("\t"));

test("a site with only kept colors, Overpass and sentence case passes", () => {
  const dir = site({
    "cfc-site/a.css": ".eyebrow{font-family:\"Overpass\",sans-serif;color:#4A4E55}.btn{text-transform:uppercase;background:#1C1A22}",
    "cfc-site/a/index.html": "<html><body><p>I ride because it changed me.</p></body></html>",
  });
  const r = run(dir);
  assert.strictEqual(r.status, 0, r.stderr);
});

test("a removed or retired color fails, in a sheet, a style block or a style attribute", () => {
  for (const body of [
    ["cfc-site/x.css", ".a{color:#9CF09A}"],
    ["cfc-site/x/index.html", "<style>.a{background:#5e1a3a}</style>"],
    ["cfc-site/x/index.html", "<p style=\"color:#A84C58\">hi</p>"],
  ]) {
    const r = run(site({ [body[0]]: body[1] }));
    assert.strictEqual(r.status, 1, body[1]);
  }
  // A hex inside a CSS comment draws nothing.
  assert.strictEqual(run(site({ "cfc-site/x.css": "/* was #A84C58 */ .a{color:#B1406C}" })).status, 0);
});

test("a typeface counts only where a typeface is named", () => {
  const dir = site({
    "cfc-site/sa/index.html": "<h1>San Antonio rides</h1><script type=\"application/ld+json\">{\"name\":\"Fraunces Tavern\"}</script>",
  });
  assert.strictEqual(run(dir).status, 0);
  for (const css of [".a{font-family:Anton,sans-serif}", ".a{font:700 1rem \"Space Mono\"}", ":root{--mono:\"Overpass Mono\",ui-monospace,monospace}"]) {
    assert.strictEqual(run(site({ "cfc-site/a.css": css })).status, 1, css);
  }
  assert.strictEqual(run(site({ "cfc-site/a.svg": "<svg><text font-family=\"JetBrains Mono\">1</text></svg>" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a.html": "<link href=\"https://fonts.googleapis.com/css2?family=Overpass\">" })).status, 1);
});

test("buttons keep capitals; labels don't", () => {
  assert.strictEqual(run(site({ "cfc-site/a.css": ".btn--sm,.gr-btn{text-transform:uppercase;letter-spacing:.04em}" })).status, 0);
  assert.strictEqual(run(site({ "cfc-site/a.css": ".eyebrow{text-transform:uppercase;letter-spacing:.07em}" })).status, 1);
});

test("the removed tokens can't be used, and grain can't come back", () => {
  assert.strictEqual(run(site({ "cfc-site/a.css": ".a{color:var(--spark)}" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a.css": ".a{color:var(--wine, #000)}" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a.svg": "<svg><filter><feTurbulence baseFrequency=\".8\"/></filter></svg>" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a.css": ".hero{background:url(/img/grain-2.png)}" })).status, 1);
});

test("the contested line and the never-list are caught in the words, not in the code", () => {
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<p>I’m really cycling for myself.</p>" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<img alt=\"Thrilled to announce the ride\" src=x.jpg>" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a.js": "el.textContent = \"Pledge a mile\";" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<p>Ride with me.</p><!-- cycling for myself -->" })).status, 0);
});

test("Robert's own words are never counted (Ruling 002-A: his journal stays unedited)", () => {
  const line = "<p>I’m really cycling for myself.</p>";
  assert.strictEqual(run(site({ "cfc-site/journal/2026-12-13/index.html": line })).status, 0);
  assert.strictEqual(run(site({ "cfc-site/field-notes/a-note/index.html": line })).status, 0);
  const ride = `<main><h1>TSR</h1><section class="gr-notes" id="robert"><h2>I rode it</h2>${line}</section></main>`;
  assert.strictEqual(run(site({ "cfc-site/rides/tsr/index.html": ride })).status, 0);
  // the same words outside his write-up are brand copy
  assert.strictEqual(run(site({ "cfc-site/rides/tsr/index.html": ride + line })).status, 1);
});

test("Ruling 002-A: no three organizations until the third is confirmed, and the excluded photo stays out", () => {
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<p>10,000 miles. Three organizations. One year.</p>" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<p>10,000 miles. One year. All on the bike.</p>" })).status, 0);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<img src=\"/img/today/oct12-gravel-2.jpg\" alt=\"\">" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a.css": ".t{background:url(/img/today/oct12-gravel-2-800.avif)}" })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<img src=\"/img/today/oct12-love-1.jpg\" alt=\"\">" })).status, 0);
});

test("Ruling 002-D: a film that fails the clean-film standard can't be added to a page; its clean cut can", () => {
  // The canal-side film, by its encode, its poster, or from the homepage source.
  const canal = "<video src=\"/film/home-b-friends-1.mp4\" poster=\"/film/home-b-friends-1.jpg\"></video>";
  assert.strictEqual(run(site({ "cfc-site/a/index.html": canal })).status, 1);
  assert.strictEqual(run(site({ "tools/home-b/page.html": canal })).status, 1);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<source src=\"/film/friends-2.webm\" type=\"video/webm\">" })).status, 1);
  // A ride page's VideoObject names the film by its full address.
  assert.strictEqual(run(site({ "cfc-site/rides/x/index.html": "<script type=\"application/ld+json\">{\"contentUrl\":\"https://cycleforchange.org/film/shop-ride-7.mp4\"}</script>" })).status, 1);
  // The clean replacement takes the next number; the clean still of tsr-1 (tsr-1b) is not the film.
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<video src=\"/film/home-b-friends-2.mp4\" poster=\"/film/home-b-friends-2.jpg\"></video>" })).status, 0);
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<img src=\"/film/tsr-1b.jpg\" alt=\"\">" })).status, 0);
  // A drawn explainer is recorded apart and isn't counted.
  assert.strictEqual(run(site({ "cfc-site/a/index.html": "<video src=\"/film/how-we-ride-3.mp4\"></video>" })).status, 0);
  // Every film the audit failed is recorded, and none is also a drawn film.
  const failed = Object.keys(TOKENS.film_standard).filter((k) => !k.startsWith("_"));
  assert.deepStrictEqual(failed.sort(), ["friends-2", "group-ride-1", "home-b-friends-1", "home-b-group-1", "shop-ride-7", "tsr-1"]);
  for (const k of Object.keys(TOKENS.film_graphic)) assert.ok(!failed.includes(k), k);
  // Still in the repo: on the site, or archived off it (Directive 011, Dec 13, 2026: archive/film/ is not published).
  for (const k of failed) assert.ok(["cfc-site/film", "archive/film"].some((d) => fs.existsSync(path.join(ROOT, d, `${k}.mp4`))), `${k}.mp4 is in the repo`);
});

test("it's a ratchet: today's count passes, one more fails, fewer asks for an update", () => {
  const two = ".a{color:#9CF09A}.b{color:#9CF09A}";
  const base = { color: { "cfc-site/a.css": 2 } };
  assert.strictEqual(run(site({ "cfc-site/a.css": two }, base)).status, 0);
  assert.strictEqual(run(site({ "cfc-site/a.css": two + ".c{color:#9CF09A}" }, base)).status, 1);
  const r = run(site({ "cfc-site/a.css": ".a{color:#9CF09A}" }, base));
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, /went down/);
  // A file with nothing in the baseline gets nothing.
  assert.strictEqual(run(site({ "cfc-site/a.css": two, "cfc-site/b.css": ".a{color:#9CF09A}" }, base)).status, 1);
});

test("--update writes what --list finds", () => {
  const dir = site({ "cfc-site/a.css": ".eyebrow{text-transform:uppercase}", "cfc-site/b.css": ".a{color:var(--spark)}" });
  assert.strictEqual(list(dir).length, 2);
  assert.strictEqual(run(dir, "--update").status, 0);
  const b = JSON.parse(fs.readFileSync(path.join(dir, "design/lock-baseline.json"), "utf8")).rules;
  assert.deepStrictEqual(b.caps, { "cfc-site/a.css": 1 });
  assert.deepStrictEqual(b.token, { "cfc-site/b.css": 1 });
  assert.strictEqual(run(dir).status, 0);
});

test("the design source matches the live token values", () => {
  const css = fs.readFileSync(path.join(ROOT, "cfc-site/chrome.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [name, c] of Object.entries(TOKENS.color)) {
    const found = [...css.matchAll(new RegExp(`${c.token}\\s*:\\s*(#[0-9a-f]{6})`, "gi"))].map((m) => m[1].toUpperCase());
    assert.ok(found.length, `${c.token} (${name}) is not declared in chrome.css`);
    for (const h of found) assert.strictEqual(h, c.hex.toUpperCase(), `${c.token} (${name})`);
  }
  for (const [k, v] of Object.entries(TOKENS.space)) assert.match(css, new RegExp(`--${k}:${v}`), k);
  for (const [k, v] of Object.entries(TOKENS.type.scale)) {
    const m = css.match(new RegExp(`--fs-${k}\\s*:\\s*([^;]+);`));
    assert.ok(m, `--fs-${k}`);
    assert.strictEqual(m[1].trim(), v, `--fs-${k}`);
  }
  // The ruling's exclusions are recorded in the design source.
  assert.ok(TOKENS.excluded_media["oct12-gravel-2"]);
  assert.deepStrictEqual(Object.keys(TOKENS.archived_templates).filter((k) => !k.startsWith("_")), ["Underground", "Teal & Gold", "Group Film"]);
  // Nothing is both kept and removed.
  const kept = new Set(Object.values(TOKENS.color).map((c) => c.hex.toUpperCase()));
  for (const h of [...Object.values(TOKENS.removed.colors), ...Object.values(TOKENS.retired.colors)]) assert.ok(!kept.has(h.toUpperCase()), h);
  assert.ok(!TOKENS.removed.fonts.includes(TOKENS.type.family));
});

test("this repo passes its own lock", () => {
  const r = spawnSync(process.execPath, [LOCK], { cwd: ROOT, encoding: "utf8" });
  assert.strictEqual(r.status, 0, r.stderr);
});
