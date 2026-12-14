#!/usr/bin/env node
/* Homepage, version B (the story-led page for the A/B test; Robert, Dec 12, 2026).
   On the branch that carries B, this writes cfc-site/index.html in place of scripts/build-home.js:
     node tools/home-b/build.js
   The page is tools/home-b/page.html (its own styles and script, no /chrome.css, no /home.js); the mark comes from
   scripts/mark-2027.js, never a copy. Films are cfc-site/film/home-b-*-1.* (the hero is the one take, hero-phone-13 / hero-wide-11, since the evening of Dec 13, 2026; before that version A's rail-yard take, hero-phone-8 / hero-wide-9, since Dec 13,
   2026), pictures cfc-site/img/home-b/*-1.*.
   Do not run scripts/build-home.js on this branch: it would put version A back. */
"use strict";
const fs = require("fs");
const path = require("path");
const MARK = require("../../scripts/mark-2027.js");
const ROOT = path.join(__dirname, "..", "..");
const tpl = fs.readFileSync(path.join(__dirname, "page.html"), "utf8");
const out = tpl
  .replace("{{MARK_LINE}}", MARK.LINE("hb-mark", true))
  .replace("{{MARK_WORD}}", MARK.WORD("hb-word", false));
if (/\{\{[A-Z_]+\}\}/.test(out)) throw new Error("home-b: a token was left in the page");
for (const m of out.matchAll(/(?:src|srcset|imagesrcset|poster|href|data-phone|data-wide)="(\/(?:film|img|fonts)\/[^"]+)"/g)) {
  if (!fs.existsSync(path.join(ROOT, "cfc-site", m[1]))) throw new Error(`home-b: ${m[1]} is not in cfc-site`);
}
fs.writeFileSync(path.join(ROOT, "cfc-site", "index.html"), out);
console.log(`home-b: wrote cfc-site/index.html (${out.length} bytes)`);
