#!/usr/bin/env node
// The data-drawn graphics system: its data layer and its rules, with no drawing in it yet.
// Creative Directive 011, preliminary ruling (Cadence, Dec 13, 2026): "Begin with R1, R3, R4, R2 and H1. Prepare the
// staging infrastructure and /try/components/ for these five components … Do not independently establish the final
// visual compositions. Cadence will supply the responsive masters at 390, 768 and 1440 before component implementation."
//
// So this file holds three things and stops there:
//   SLOTS            the five slots: where each goes, what it reads, its motion tier, the budget it has to fit
//   rideFacts(r)     the verified facts a ride graphic may read, already normalised; a missing field is null and is
//   hubFacts(...)    named in `missing`, so a drawing can never guess one
//   lint(svg, slot)  the build rules from the inventory's section 7, as checks a renderer's output has to pass
//
// RENDERERS is empty on purpose. A renderer is added only from an approved master, as
//   RENDERERS.R3 = (facts, { width }) => "<svg …>"      // width is 390, 768 or 1440
// and render() refuses output that fails lint(). No generator calls render() yet: nothing on any page changes until a
// master is approved. The workbench (`node scripts/build-components.js` → /try/components/#d011) shows each slot empty,
// with the facts it would be handed. Tests: tools/test/graphics.test.js.
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const F = require("../tools/lib/ride-facts.js");
const S = require("../tools/lib/rides-schema.js");

const WIDTHS = [390, 768, 1440];                     // the three masters, phone first
const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const CARD = { width: 1200, height: 630 };           // a share card's size is set by the platforms, not by us

// Per-slot HTML budget, in bytes. The inventory's limit is 15 KB more per ride page for all inline graphics together;
// R1 + R3 + R4 share it. A share card is a file, not inline, so it has no HTML budget.
const SLOTS = {
  R1: { name: "Page identity at the top", template: "ride", tier: [0, 1], inline: true, budget: 7000,
        reads: ["name", "kinds", "place", "week", "start", "pace"],
        now: "The name and three fact rows. No picture on 1,429 of 1,431 ride pages." },
  R3: { name: "Week rhythm", template: "ride", tier: [0, 1], inline: true, budget: 4000,
        reads: ["week", "frequency", "monthly", "start", "starts"],
        now: "Text: “Every Monday, 8:00 pm”." },
  R4: { name: "Pace and drop policy", template: "ride", tier: [0, 1], inline: true, budget: 4000,
        reads: ["pace", "drop"],
        now: "Two text rows." },
  R2: { name: "Ride share card", template: "ride", tier: [0], inline: false, card: CARD,
        reads: ["name", "kinds", "place", "week", "start", "pace"],
        now: "One card for the whole site (og-cfc-2.png)." },
  H1: { name: "Hub identity and share card", template: "hub", tier: [0], inline: false, card: CARD,
        reads: ["place", "count", "kinds", "week"],
        now: "A text heading and the same sitewide card." },
};
const ORDER = ["R1", "R3", "R4", "R2", "H1"];        // the ruling's order

const hhmmText = (t) => {
  if (!t || !/^\d{2}:\d{2}$/.test(t)) return null;
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

// What a ride graphic may read. Every value is the record's own (rides.json: each has sources and a checked date).
function rideFacts(r, today = new Date().toISOString().slice(0, 10)) {
  const hhmm = (S.startOn && S.startOn(r, today)) || r.start_hhmm || null;
  const days = Array.isArray(r.days) ? r.days.filter((d) => DAYS.includes(d)) : [];
  const info = r.pace ? F.paceInfo(r) : null;
  const speeds = info && info.basis === "speed" ? info.tokens.filter((t) => !t.fast) : [];
  const facts = {
    slug: r.slug,
    name: r.name || null,
    kinds: Array.isArray(r.discipline) && r.discipline.length ? r.discipline.slice() : null,
    place: {
      city: r.city || null,
      region: r.state || r.region || null,
      country: r.country || null,
      neighborhood: r.neighborhood || null,
      start: (r.start_location && r.start_location.name) || null,
    },
    week: days.length ? DAYS.map((d) => days.includes(d)) : null,      // Monday first, seven booleans
    frequency: r.frequency || null,                                    // weekly · biweekly · monthly · irregular
    monthly: Array.isArray(r.monthly_rule) && r.monthly_rule.length ? r.monthly_rule.map((m) => ({ ord: m.ord, day: m.day })) : null,
    start: hhmm ? { hhmm, text: hhmmText(hhmm), minutes: Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) } : null,
    starts: Array.isArray(r.start_times) && r.start_times.length ? r.start_times.map((s) => ({ from: s.from, hhmm: s.start_hhmm })) : null,
    pace: r.pace ? {
      words: r.pace,                                                   // the host's own words, for the text beside it
      text: F.paceText(r) || null,                                     // the row's short form: "14–16 mph", "Easy pace"
      bands: info ? info.buckets.slice() : null,                       // easy · steady · fast
      basis: info ? info.basis : null,                                 // "speed" (posted numbers) or "words"
      speed: speeds.length ? { lo: Math.min(...speeds.map((t) => t.lo)), hi: Math.max(...speeds.map((t) => t.hi)), unit: speeds[0].unit } : null,
    } : null,
    drop: ["no-drop", "groups", "drop"].includes(r.drop_policy) ? r.drop_policy : null,
    onBreak: r.status === "seasonal-break",
  };
  facts.missing = ["name", "kinds", "week", "start", "pace", "drop"].filter((k) => facts[k] === null)
    .concat(facts.place.start ? [] : ["place.start"]);
  return facts;
}

// What a hub graphic may read: the place, how many listed rides, what kinds, which days. `rides` are that hub's rides.
function hubFacts(place, rides) {
  const kinds = {};
  const week = DAYS.map(() => 0);
  for (const r of rides) {
    for (const k of r.discipline || []) kinds[k] = (kinds[k] || 0) + 1;
    for (const d of r.days || []) if (DAYS.includes(d)) week[DAYS.indexOf(d)] += 1;
  }
  const facts = {
    place: { name: place.name || null, region: place.region || null, country: place.country || null },
    count: rides.length,
    kinds: Object.keys(kinds).length ? Object.entries(kinds).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([kind, n]) => ({ kind, n })) : null,
    week: rides.length ? week : null,                                  // rides per weekday, Monday first
  };
  facts.missing = ["kinds", "week"].filter((k) => facts[k] === null).concat(facts.count ? [] : ["count"]);
  return facts;
}

// How many listed rides can fill a slot today, from the data. A slot's reach is the rides missing none of `needs`.
function coverage(rides, needs) {
  const all = rides.map((r) => rideFacts(r));
  const has = (f, k) => (k === "place.start" ? !!f.place.start : f[k] !== null && f[k] !== undefined);
  const by = {};
  for (const k of needs) by[k] = all.filter((f) => has(f, k)).length;
  return { total: all.length, every: all.filter((f) => needs.every((k) => has(f, k))).length, by };
}

// The colors a drawing may use: the approved tokens, by variable, or the ink it sits in. Never a hex.
const TOKENS = (() => {
  try {
    const t = JSON.parse(fs.readFileSync(path.join(ROOT, "design/tokens.json"), "utf8"));
    return Object.values(t.color || {}).map((c) => c.token).filter(Boolean);
  } catch (e) { return []; }
})();

// The build rules, as checks. Returns a list of plain sentences; empty means it passes.
function lint(svg, id) {
  const slot = SLOTS[id];
  const out = [];
  if (!slot) return [`${id} is not one of the approved slots (${ORDER.join(", ")}).`];
  if (typeof svg !== "string" || !/^<svg[\s>]/.test(svg.trim())) return ["A renderer returns one <svg> element as a string."];
  if (!/\sviewBox="[^"]+"/.test(svg)) out.push("No viewBox: the drawing can't scale to its three widths.");
  if (!/\swidth="\d+"/.test(svg) || !/\sheight="\d+"/.test(svg)) out.push("No width and height: the page would shift as it loads.");
  const named = /<title>[^<]+<\/title>/.test(svg) && /\srole="img"/.test(svg);
  const hidden = /\saria-hidden="true"/.test(svg);
  if (!named && !hidden) out.push("Neither named (role=\"img\" and a <title>) nor hidden from screen readers (aria-hidden=\"true\").");
  if (/<script|\son[a-z]+=|javascript:/i.test(svg)) out.push("Script in the drawing: tier 0 and tier 1 carry none.");
  if (/<image\b|<foreignObject\b|url\(\s*['"]?https?:|href="https?:/i.test(svg)) out.push("An outside file or an embedded picture: a drawing is drawn, and makes no request of its own.");
  if (/<filter\b|feTurbulence|<pattern\b/i.test(svg)) out.push("A filter or a texture: graphics are drawn clean, with no grain.");
  if (/font-family/i.test(svg)) out.push("A font named in the drawing: type takes the page's Overpass.");
  const colors = (svg.match(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/gi) || []);
  if (colors.length) out.push(`A color written as a value (${[...new Set(colors)].slice(0, 3).join(", ")}): use currentColor or an approved token.`);
  for (const v of new Set((svg.match(/var\(\s*(--[a-z0-9-]+)/gi) || []).map((m) => m.replace(/var\(\s*/i, "")))) {
    if (TOKENS.length && !TOKENS.includes(v)) out.push(`${v} is not an approved color token.`);
  }
  if (/<animate|<set\b|animation\s*:[^;"]*infinite/i.test(svg)) out.push("A loop or SMIL animation: tier 1 moves once, in CSS, then stays still.");
  if (slot.inline && Buffer.byteLength(svg) > slot.budget) out.push(`${Buffer.byteLength(svg).toLocaleString("en-US")} bytes: over this slot's ${slot.budget.toLocaleString("en-US")}-byte share of the ride page's 15 KB.`);
  return out;
}

const RENDERERS = { R1: null, R3: null, R4: null, R2: null, H1: null };   // filled only from an approved master

// The one way a drawing reaches a page. Null while a slot has no approved renderer, so the page keeps its text.
function render(id, facts, opt = {}) {
  const fn = RENDERERS[id];
  if (!fn) return null;
  const width = opt.width || 390;
  if (!WIDTHS.includes(width) && !SLOTS[id].card) throw new Error(`graphics: ${id} is drawn at ${WIDTHS.join(", ")}, not ${width}`);
  const svg = fn(facts, { width });
  if (svg === null) return null;                                         // the master's own "nothing to draw" state
  const bad = lint(svg, id);
  if (bad.length) throw new Error(`graphics: ${id} for ${facts.slug || (facts.place && facts.place.name)} fails the build rules:\n  ${bad.join("\n  ")}`);
  return svg;
}

module.exports = { SLOTS, ORDER, WIDTHS, DAYS, CARD, TOKENS, RENDERERS, rideFacts, hubFacts, coverage, lint, render, hhmmText };
