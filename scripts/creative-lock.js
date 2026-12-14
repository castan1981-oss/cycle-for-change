#!/usr/bin/env node
// The creative lock (Creative Directive 002, Dec 13, 2026: "Establish a centralized design source, component reference
// page and enforceable creative lock").
//
// It reads the published site (cfc-site/) and Homepage B's source (tools/home-b/page.html) and counts what the
// creative specification (design/CREATIVE-SPEC.md) keeps out: the removed and retired colors and fonts in
// design/tokens.json, Google Fonts, decorative monospace, capital labels outside buttons, grain and filters, the
// lines that are not to be published, and the films that fail the clean-film standard (Creative Ruling 002-D).
//
// It is a ratchet. Today's site still carries some of these (the Dec 3 look is live until an approved build replaces
// it), so today's counts are written down in design/lock-baseline.json. A change may lower a count, never raise one,
// and never add one to a file that had none. A pull request that does goes red.
//
//   node scripts/creative-lock.js            check against the baseline (exit 1 on anything new)
//   node scripts/creative-lock.js --update   write today's counts as the baseline (only after a count went down,
//                                            or with Robert's approval for a new exception)
//   node scripts/creative-lock.js --list     every finding today, baseline or not
//   --root <dir>                             another checkout (the tests use it)
//
// It reads files only. It never changes a page.
"use strict";
const fs = require("fs");
const path = require("path");

const args = process.argv.slice(2);
const ROOT = path.resolve(args.includes("--root") ? args[args.indexOf("--root") + 1] : path.join(__dirname, ".."));
const BASELINE = path.join(ROOT, "design/lock-baseline.json");

const SCAN_DIRS = ["cfc-site"];
const SCAN_FILES = ["tools/home-b/page.html"];
const EXT = new Set([".css", ".html", ".js", ".svg"]);
const SKIP = [/^cfc-site\/fonts\//, /^cfc-site\/rides\/.*\.json$/];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Robert's own words are never counted by the copy rule (Creative Ruling 002-A: "Preserve Robert's unedited journal").
// The rule is for brand copy. His journal and field notes are whole pages of his writing; a ride write-up is the
// #robert section of a ride page (data/ride-notes.json). Those stay exactly as he wrote them.
const HIS_PAGES = [/^cfc-site\/journal\//, /^cfc-site\/field-notes\//];
const HIS_BLOCKS = /<section\b[^>]*\bid="robert"[^>]*>[\s\S]*?<\/section>/gi;

function rules(tokens) {
  const colors = Object.entries({ ...tokens.removed.colors, ...tokens.retired.colors });
  const fonts = [...tokens.removed.fonts, ...tokens.retired.fonts];
  const excluded = Object.keys(tokens.excluded_media || {}).filter((k) => !k.startsWith("_"));
  if (!excluded.length) excluded.push("\u0000never\u0000");
  const failedFilms = Object.keys(tokens.film_standard || {}).filter((k) => !k.startsWith("_"));
  if (!failedFilms.length) failedFilms.push("\u0000never\u0000");
  const removedVars = Object.keys(tokens.removed.colors).map((k) => (k.match(/\((--[\w-]+)\)/) || [])[1]).filter(Boolean);
  const allowed = new Set(Object.values(tokens.color).map((c) => c.hex.toLowerCase()));
  for (const [, hex] of colors) {
    if (allowed.has(hex.toLowerCase())) throw new Error(`tokens.json lists ${hex} as both kept and removed`);
  }
  return [
    {
      id: "color",
      what: "a removed or retired color",
      where: "style",
      re: new RegExp(`(${colors.map(([, h]) => esc(h)).join("|")})(?![0-9a-f])`, "gi"),
      label: (m) => (colors.find(([, h]) => h.toLowerCase() === m[1].toLowerCase()) || [m[1]])[0],
    },
    {
      id: "font",
      what: "a removed or retired typeface",
      where: "style",
      // Only where a typeface is named: a font-family or font declaration (CSS, an SVG attribute, a canvas
      // ctx.font) or a custom property. "San Antonio" or "Fraunces Tavern" in a page's words is not a font.
      re: /(?:\bfont(?:-family)?|--[\w-]+)\s*(?:=\s*|:\s*)(["'`]?)([^;}\n>]*)/gi,
      pick: new RegExp(`(?:^|[\\s,:="'\`])(${fonts.map(esc).join("|")})(?=$|[\\s,"'\`;])`, "g"),
      label: (m) => m[1],
    },
    {
      id: "excluded-media",
      what: "a picture kept out of documentary photography (design/tokens.json → excluded_media)",
      where: "all",
      re: new RegExp(`(${excluded.map(esc).join("|")})(?![0-9])`, "g"), // -800 and other sizes count
      label: (m) => m[1],
    },
    {
      id: "film",
      what: "a film that fails the clean-film standard (design/tokens.json → film_standard, Creative Ruling 002-D)",
      where: "all",
      // The film, its other encodes and its poster: /film/<key>.mp4, .webm, .jpg … A clean cut takes the next number
      // (tsr-1b, the clean still, and home-b-friends-2 don't count).
      re: new RegExp(`/film/(${failedFilms.map(esc).join("|")})\\.(?:mp4|webm|mov|jpg|webp|avif|png)\\b`, "g"),
      label: (m) => m[1],
    },
    {
      id: "token",
      what: "a removed color token in use",
      where: "style",
      re: new RegExp(`var\\(\\s*(${removedVars.map(esc).join("|")})\\s*[,)]`, "g"),
      label: (m) => m[1],
    },
    {
      id: "google-fonts",
      what: "fonts loaded from Google (Overpass is self-hosted; Google's build breaks one·n·ten)",
      where: "all",
      re: /fonts\.(googleapis|gstatic)\.com/g,
    },
    {
      id: "monospace",
      what: "decorative monospace",
      where: "style",
      re: /(?:font-family|--mono)\s*:[^;}]*\b(?:ui-)?monospace\b/gi,
    },
    {
      id: "caps",
      what: "capital letters on a label (only buttons keep caps)",
      where: "css-rule",
      test: (sel, body) => /text-transform\s*:\s*uppercase/i.test(body) && !/btn|button/i.test(sel),
    },
    {
      id: "grain",
      what: "grain, noise or a filter on a picture",
      where: "style",
      re: /feTurbulence|filter\s*:\s*url\(|url\([^)]*(?:grain|noise)[^)]*\)/gi,
    },
    {
      id: "copy",
      what: "a line that is not to be published",
      where: "brand",
      re: new RegExp(
        [
          "(?:cycling|riding|cycle|ride) for myself", // Directive 002: the contested line comes out of proposed copy
          "pledge a mile",
          "10,000 miles for queer communities",
          "you decide who they(?:['’]re| are) for",
          "years sober",
          "sober since",
          "est\\. 2008",
          "two suitcases",
          "thrilled to announce",
          "excited to share",
          "passionate about",
          "synergy",
          "\\bleverage\\b",
          "three organi[sz]ations", // Ruling 002-A: not announced until the third is confirmed
        ].join("|"),
        "gi",
      ),
      label: (m) => m[0].toLowerCase().replace(/’/g, "'"),
    },
  ];
}

function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (EXT.has(path.extname(e.name))) out.push(p);
  }
  return out;
}

function files() {
  const list = [];
  for (const d of SCAN_DIRS) if (fs.existsSync(path.join(ROOT, d))) walk(path.join(ROOT, d), list);
  for (const f of SCAN_FILES) if (fs.existsSync(path.join(ROOT, f))) list.push(path.join(ROOT, f));
  return list.map((f) => path.relative(ROOT, f).split(path.sep).join("/")).filter((f) => !SKIP.some((r) => r.test(f))).sort();
}

// The parts of a file each rule reads, each with its offset so a finding can name its line.
const blankComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));

function parts(rel, src) {
  const ext = path.extname(rel);
  const style = [], text = [], css = [];
  if (ext === ".css") { const c = blankComments(src); style.push([c, 0]); css.push([c, 0]); }
  else if (ext === ".js") {
    // Script that writes styles or sets canvas type: the lines that talk about fonts, colors or filters.
    style.push([src, 0]);
  } else if (ext === ".svg") style.push([src, 0]);
  else {
    for (const m of src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      const c = blankComments(m[1]);
      style.push([c, m.index + m[0].indexOf(m[1])]);
      css.push([c, m.index + m[0].indexOf(m[1])]);
    }
    for (const m of src.matchAll(/\sstyle="([^"]*)"/gi)) {
      style.push([m[1], m.index + m[0].indexOf(m[1])]);
      css.push([`[style]{${m[1]}}`, m.index + m[0].indexOf(m[1]) - 8]);
    }
    for (const m of src.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) style.push([m[1], m.index + m[0].indexOf(m[1])]);
    for (const m of src.matchAll(/<svg\b[\s\S]*?<\/svg>/gi)) style.push([m[0], m.index]);
    // Visible words: what's between tags, outside script and style, plus alt, title, aria-label and meta content.
    const blank = src.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (s) => " ".repeat(s.length));
    for (const m of blank.matchAll(/>([^<]+)</g)) text.push([m[1], m.index + 1]);
    for (const m of src.matchAll(/\s(?:alt|title|aria-label|content)="([^"]*)"/gi)) text.push([m[1], m.index + m[0].indexOf(m[1])]);
  }
  if (ext === ".js") {
    // Words a script writes onto a page: string literals.
    for (const m of src.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) text.push([m[2], m.index + 1]);
  }
  let brand = text;
  if (HIS_PAGES.some((r) => r.test(rel))) brand = [];
  else if (ext === ".html") {
    const his = [...src.matchAll(HIS_BLOCKS)].map((m) => [m.index, m.index + m[0].length]);
    if (his.length) brand = text.filter(([, at]) => !his.some(([a, b]) => at >= a && at < b));
  }
  return { css, style, text, brand, all: [[src, 0]] };
}

function cssRules(css) {
  const out = [];
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (s) => " ".repeat(s.length));
  for (const m of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) out.push({ sel: m[1].trim(), body: m[2], at: m.index + m[1].length - m[1].trimStart().length });
  return out;
}

// Line numbers: the newline offsets once per file, then a binary search per finding.
function liner(src) {
  const nl = [];
  for (let k = src.indexOf("\n"); k !== -1; k = src.indexOf("\n", k + 1)) nl.push(k);
  return (i) => {
    let lo = 0, hi = nl.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (nl[mid] < i) lo = mid + 1; else hi = mid; }
    return lo + 1;
  };
}

function scan() {
  const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, "design/tokens.json"), "utf8"));
  const R = rules(tokens);
  const counts = {}, findings = [];
  for (const r of R) counts[r.id] = {};
  for (const rel of files()) {
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
    const P = parts(rel, src);
    const lineAt = liner(src);
    for (const r of R) {
      let n = 0;
      if (r.where === "css-rule") {
        for (const [chunk, off] of P.css) {
          for (const c of cssRules(chunk)) {
            if (r.test(c.sel, c.body)) {
              n++;
              findings.push({ rule: r.id, file: rel, line: lineAt(Math.max(0, off + c.at)), what: c.sel.slice(0, 80) });
            }
          }
        }
      } else {
        for (const [chunk, off] of P[r.where]) {
          for (const m of chunk.matchAll(r.re)) {
            const hits = r.pick ? [...m[0].matchAll(r.pick)] : [m];
            for (const h of hits) {
              n++;
              findings.push({ rule: r.id, file: rel, line: lineAt(off + m.index), what: r.label ? r.label(h) : h[0].slice(0, 80) });
            }
          }
        }
      }
      if (n) counts[r.id][rel] = n;
    }
  }
  return { R, counts, findings };
}

function main() {
  const { R, counts, findings } = scan();
  if (args.includes("--list")) {
    for (const f of findings) console.log(`${f.rule}\t${f.file}:${f.line}\t${f.what}`);
    return;
  }
  if (args.includes("--update")) {
    const out = { _about: "Counts the creative lock allows today (scripts/creative-lock.js). A count may only go down.", rules: counts };
    fs.writeFileSync(BASELINE, JSON.stringify(out, null, 1) + "\n");
    const total = Object.values(counts).reduce((a, o) => a + Object.values(o).reduce((x, y) => x + y, 0), 0);
    console.log(`creative lock: baseline written, ${total} known finding(s) in ${new Set(findings.map((f) => f.file)).size} file(s).`);
    return;
  }
  const base = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, "utf8")).rules || {} : {};
  const bad = [], better = [];
  for (const r of R) {
    const now = counts[r.id], was = base[r.id] || {};
    for (const [file, n] of Object.entries(now)) {
      const allowed = was[file] || 0;
      if (n > allowed) bad.push({ r, file, n, allowed });
    }
    for (const [file, n] of Object.entries(was)) if ((now[file] || 0) < n) better.push({ r, file, n, now: now[file] || 0 });
  }
  if (better.length) {
    console.log(`creative lock: ${better.length} count(s) went down. Run \`node scripts/creative-lock.js --update\` to lock that in.`);
    for (const b of better.slice(0, 20)) console.log(`  ${b.r.id}  ${b.file}  ${b.n} -> ${b.now}`);
  }
  if (!bad.length) {
    console.log("creative lock: passes.");
    return;
  }
  console.error(`creative lock: ${bad.reduce((a, b) => a + b.n - b.allowed, 0)} new finding(s) in ${new Set(bad.map((b) => b.file)).size} file(s), things the creative specification keeps out.\n`);
  for (const b of bad) {
    console.error(`${b.r.id} (${b.r.what}): ${b.file} has ${b.n}, the baseline allows ${b.allowed}`);
    for (const f of findings.filter((f) => f.rule === b.r.id && f.file === b.file).slice(0, 5)) console.error(`  line ${f.line}: ${f.what}`);
  }
  console.error("\nSee design/CREATIVE-SPEC.md and design/tokens.json. A new exception needs Robert's approval, then --update.");
  process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { scan, rules, parts, cssRules };
