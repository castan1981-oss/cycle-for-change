#!/usr/bin/env node
/* Cycle for Change — events directory generator.
   Reads data/events/*.json and data/towns/*.json and writes static HTML into
   cfc-site/. No dependencies, no framework. Output is committed; Netlify just
   serves the files.

   Run:   node scripts/build-events.js
   Docs:  data/SCHEMA.md

   URLs it produces:
     /events/                          index (upcoming + by state)
     /events/<slug>/                   one page per event
     /events/state/<state>/            events + towns in a state
     /towns/                           town index
     /towns/<state>/<town>/            town page (weather, events, resources)
     /towns/<state>/<town>/hotels/
     /towns/<state>/<town>/restaurants/
     /towns/<state>/<town>/bike-shops/
     /towns/<state>/<town>/routes/          } only when the town carries the
     /towns/<state>/<town>/coffee/          } guide fields (data/SCHEMA.md,
     /towns/<state>/<town>/culture/         } "Town guide fields") — the
     /towns/<state>/<town>/bring-your-bike/ } destination layer, Sept 30, 2026
     /events/events.json               machine-readable feed
     /sitemap-events.xml               sitemap for everything above (listed in /sitemap.xml)
*/
"use strict";

const fs = require("fs");
const path = require("path");
const CHROME = require("./chrome.js"); // shared header, footer, fonts
const BLOCKS = require("./blocks.js"); // how-it's-built tiles + the ride-report form (Pass 3)
const TOWNS = require("./towns.js");   // the town layer: the strip every event, calendar row and ride page carries (Sept 30, 2026)
const { townsMap } = require("./towns-map.js");   // the tap-a-town US map on /towns/ (Oct 3, 2026)
const PH = require("./photos.js");     // Pass 25: Robert's photos (alt text, place, the figure)
// Pass 25 (Oct 4, 2026): a town guide carries Robert's photo when he has one from the town or right by it
// (the caption says where it was really taken: Del Mar's is Encinitas, a few miles up the coast).
// Studio pass 1: the Phoenix town guide gets the skyline as a wide band (it had no picture at all)
const TOWN_PHOTO = { "seattle-wa": "seattle-path", "del-mar-ca": "encinitas-beach", "phoenix-az": "phx-skyline" };

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "data");
// CFC_OUT=<dir> writes the pages somewhere else (an editor reading a draft guide while another build runs); the
// art, rides and calendar are still read from the repo. The real build never sets it.
const OUT = process.env.CFC_OUT ? path.resolve(process.env.CFC_OUT) : path.join(ROOT, "cfc-site");
const SITE = "https://cycleforchange.org";
const TODAY = new Date().toISOString().slice(0, 10);
// One form on these pages: `ride-report` (scripts/blocks.js), for adding or fixing a listing.

// ——— guardrails from CLAUDE.md ———————————————————————————————————————
const BANNED = [
  /\bleverage\b/i, /\bsynergy\b/i, /\bjourney\b/i, /passionate about/i,
  /thrilled to announce/i, /excited to share/i, /\$800/, /two suitcases/i,
  /\bPrescott\b/, /est\.? 2008/i, /years? sober\b/i, /sober since/i,
  /\brelapse/i, /7,?500[- ]mile/i,
];

function lint(where, text) {
  if (typeof text !== "string") return;
  for (const re of BANNED) {
    if (re.test(text)) throw new Error(`Banned phrase ${re} in ${where}: "${text.slice(0, 80)}"`);
  }
}
function lintDeep(where, v) {
  if (typeof v === "string") lint(where, v);
  else if (Array.isArray(v)) v.forEach((x, i) => lintDeep(`${where}[${i}]`, x));
  else if (v && typeof v === "object") Object.keys(v).forEach((k) => lintDeep(`${where}.${k}`, v[k]));
}

// ——— offers (Nov 24, 2026) ———————————————————————————————————————————————
// Search Console flagged the event pages' Offer (a bare link to the sign-up) for missing price, priceCurrency and
// availability. An event now carries an Offer only when its data holds `offers`: the organizer's own published
// entry prices for the edition on the page, each with a currency and whether entries are on sale. No offers in the
// data, no Offer in the markup: a price is never guessed, and last year's price is never this year's. `valid_through`
// drops a dated price tier once it ends. Shape in data/SCHEMA.md ("offers").
const AVAILABILITY = { "in-stock": "InStock", "sold-out": "SoldOut", "pre-order": "PreOrder" };
const ISO_DAY = /^\d{4}-\d{2}-\d{2}/;
function checkOffers(e) {
  if (e.offers == null) return;
  const where = `events/${e.slug}.offers`;
  if (!Array.isArray(e.offers) || !e.offers.length) throw new Error(`${where} must be a non-empty list`);
  if (!e.offers_checked || !ISO_DAY.test(e.offers_checked)) throw new Error(`${where}: offers_checked (the day the prices were read) is required`);
  e.offers.forEach((o, i) => {
    const at = `${where}[${i}]`;
    if (!o.name) throw new Error(`${at} has no name`);
    if (typeof o.price !== "number" || !(o.price >= 0)) throw new Error(`${at}: price must be a number, 0 or more`);
    if (!/^[A-Z]{3}$/.test(o.currency || "")) throw new Error(`${at}: currency must be a 3-letter code like USD`);
    if (!AVAILABILITY[o.availability]) throw new Error(`${at}: availability must be one of ${Object.keys(AVAILABILITY).join(", ")}`);
    for (const k of ["valid_from", "valid_through"]) if (o[k] != null && !ISO_DAY.test(o[k])) throw new Error(`${at}: bad ${k} ${o[k]}`);
  });
}
function offersLd(e) {
  if (!e.offers || !e.register_url || e.status === "on-hold") return undefined;
  const live = e.offers.filter((o) => !o.valid_through || o.valid_through.slice(0, 10) >= TODAY);
  if (!live.length) return undefined;
  return live.map((o) => ({
    "@type": "Offer",
    name: o.name,
    price: o.price,
    priceCurrency: o.currency,
    availability: "https://schema.org/" + AVAILABILITY[o.availability],
    validFrom: o.valid_from || undefined,
    validThrough: o.valid_through || undefined,
    url: e.register_url,
  }));
}

// ——— helpers —————————————————————————————————————————————————————————————
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const attr = esc;
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const jsonld = (obj) => `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/<\//g, "<\\/")}\n</script>`;
const domain = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const paras = (arr, cls) => (arr || []).map((p) => `<p${cls ? ` class="${cls}"` : ""}>${esc(p)}</p>`).join("\n");
const truncate = (s, n) => { s = String(s || "").trim(); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"; };

function fmtDate(iso, opts) {
  if (!iso) return null;
  const d = new Date(iso + "T12:00:00Z");
  return d.toLocaleDateString("en-US", Object.assign({ timeZone: "UTC", weekday: "long", year: "numeric", month: "long", day: "numeric" }, opts || {}));
}
function fmtRange(a, b) {
  if (!a) return null;
  if (!b || b === a) return fmtDate(a);
  const da = new Date(a + "T12:00:00Z"), db = new Date(b + "T12:00:00Z");
  if (da.getUTCMonth() === db.getUTCMonth()) {
    return `${da.toLocaleDateString("en-US", { timeZone: "UTC", month: "long", day: "numeric" })}–${db.getUTCDate()}, ${db.getUTCFullYear()}`;
  }
  return `${fmtDate(a, { weekday: undefined })} – ${fmtDate(b, { weekday: undefined })}`;
}
function haversineMi(a, b) {
  const R = 3958.8, toR = (x) => (x * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLon = toR(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const TYPE_LABEL = { road: "Road", gravel: "Gravel", mtb: "Mountain bike", tour: "Tour", hillclimb: "Hill climb", charity: "Charity ride", "multi-day": "Multi-day" };

function readDir(dir) {
  // Files starting with "_" are templates and notes (data/towns/_template.json), not records.
  return fs.readdirSync(dir).filter((f) => f.endsWith(".json") && !f.startsWith("_")).map((f) => {
    const p = path.join(dir, f);
    try { return JSON.parse(fs.readFileSync(p, "utf8")); }
    catch (e) { throw new Error(`Bad JSON in ${p}: ${e.message}`); }
  });
}
function write(rel, html) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, rel.endsWith(".html") ? require("./curl-quotes.js").curlQuotes(html) : html);
  return rel;
}

// ——— load + validate ————————————————————————————————————————————————————
const towns = readDir(path.join(DATA, "towns"));
const events = readDir(path.join(DATA, "events"));

// Group rides near each event town come from the rides directory; the six rides
// Robert is doing in 2027 come from the calendar (riding: true). Both optional.
function readJson(p) { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return null; } }
// The rides on the directory's lists: tools/build-rides.js writes live.json (Sept 30, 2026) — rides we
// can't vouch for any more (stale, paused, ended) stay off event and town pages too. Run build-rides first.
const RIDES = readJson(path.join(ROOT, "cfc-site", "rides", "live.json"))
  || (readJson(path.join(ROOT, "cfc-site", "rides", "rides.json")) || []).filter((r) => !["ended", "paused"].includes(r.status));
const RIDING = ((readJson(path.join(ROOT, "data", "calendar-2027.json")) || {}).events || []).filter((e) => e.riding).map((e) => String(e.name).replace(/\s*\(.*?\)\s*/g, "").toLowerCase());
const norm = (n) => String(n || "").toLowerCase().replace(/^(the|td)\s+/, "").replace(/\s*\(.*?\)\s*/g, "").trim();
const isRiding = (e) => RIDING.some((n) => norm(n) === norm(e.name) || norm(n).startsWith(norm(e.name)) || norm(e.name).startsWith(norm(n)));
function ridesNear(e, radius = 30, max = 4) {
  return RIDES.map((r) => ({ r, d: haversineMi(e, { lat: r.lat, lon: r.lng }) })).filter((x) => x.d <= radius).sort((a, b) => a.d - b.d).slice(0, max);
}
// The 2027 calendar (one row per organized ride) and the rides-directory hubs
// (cfc-site/rides/hubs.json, written by tools/build-rides.js) feed the town page:
// "Organized rides in <town> in 2027" and the link to /rides/<st>/<city>/.
const CALENDAR = (readJson(path.join(ROOT, "data", "calendar-2027.json")) || {}).events || [];
const HUBS = readJson(path.join(ROOT, "cfc-site", "rides", "hubs.json")) || [];
function hubFor(t) {
  const h = HUBS.find((x) => slugify(x.city) === t.slug && String(x.state).toUpperCase() === t.state_code);
  return h ? { path: `/rides/${t.state_code.toLowerCase()}/${t.slug}/`, rides: h.rides } : null;
}
function calendarIn(t, max = 8) {
  const city = String(t.name).toLowerCase();
  return CALENDAR.filter((e) => e.start && String(e.city || "").toLowerCase() === city && String(e.state || "").toUpperCase() === t.state_code)
    .filter((e) => !t.events.some((x) => norm(x.name) === norm(e.name)))
    .sort((a, b) => a.start.localeCompare(b.start)).slice(0, max);
}
const townById = Object.fromEntries(towns.map((t) => [t.id, t]));

// ——— Pass 22 (Oct 2, 2026): a guide names a ride by its slug, never by hand-typed day and time ———
// A rider read "the Saturday Nichols Canyon ride" on the LA guide; the ride's own page said Sunday, and
// the link 404'd. Now guide text writes `{ride:<slug>|label}` (several slugs: `{ride:a,b,c|label}`) and
// entries carry `ride_slug` (data/SCHEMA.md, "Town guide fields"). The day, time and link come from
// cfc-site/rides/rides.json here, at build time. A slug that isn't in rides.json stops the build; a ride
// that's off the lists (stale, paused, ended) renders as its label with no link and a warning.
const ALL_RIDES = readJson(path.join(ROOT, "cfc-site", "rides", "rides.json")) || [];
const RIDE_BY_SLUG = new Map(ALL_RIDES.map((r) => [r.slug, r]));
const LIVE_BY_SLUG = new Map(RIDES.map((r) => [r.slug, r]));
const RIDE_TOKEN = TOWNS.RIDE_TOKEN;
const DAY_LONG = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
const ORD_SHORT = { 1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th", "-1": "Last" };
const andList = (a) => a.length <= 1 ? (a[0] || "") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
function fmtHhmm(hhmm) {
  if (!hhmm) return null;
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}
// The same words as the ride's own page (tools/build-rides.js dayPhrase): never "Every Monday" for a ride posted date by date.
function rideDays(r) {
  if (r.monthly_rule && r.monthly_rule.length) return r.monthly_rule.map((m) => `${ORD_SHORT[m.ord]} ${DAY_LONG[m.day]}`).join(" and ") + " of the month";
  const names = (r.days || []).map((d) => DAY_LONG[d]);
  if (!names.length) return null;
  if (r.frequency === "irregular") return "Some " + andList(names.map((n) => n + "s"));
  if (r.frequency === "biweekly") return "Every other " + names.join(" and ");
  if (r.frequency === "monthly") return "Monthly, on a " + names[0];
  return andList(names.map((n) => n + "s"));
}
const rideTime = (r) => (r.time_local || fmtHhmm(r.start_hhmm) || "").replace(/\s*\(([^)]*)\)/g, ", $1") || null; // "8:00 am (usually)" → "8:00 am, usually": it sits inside parentheses
const rideWhen = (r) => [rideDays(r), rideTime(r)].filter(Boolean).join(", ");
function rideLookup(slug, where) {
  const r = RIDE_BY_SLUG.get(slug);
  if (!r) throw new Error(`${where}: ride "${slug}" is not in cfc-site/rides/rides.json — fix the slug (the ride's URL is /rides/<slug>/)`);
  const live = LIVE_BY_SLUG.get(slug);
  if (!live) console.warn(`WARNING ${where}: ride "${slug}" is off the lists (${r.status}${r.verified_on ? `, checked ${r.verified_on}` : ""}); it renders as plain text with no link`);
  return live ? Object.assign({}, r, live, { listed: true }) : Object.assign({}, r, { listed: false });
}
const slugsOf = (v) => (Array.isArray(v) ? v : String(v || "").split(",")).map((s) => String(s).trim()).filter(Boolean);
const rideA = (r, text) => r.listed ? `<a class="ride-ref" href="/rides/${r.slug}/">${text}</a>` : text;
// One ride: "label (Sundays, 8:00 am)". Several on one clock: "label (Tue, Wed, Thu and Fri, 6:30 am)", each day its own link.
function rideRefHtml(slugs, label, where) {
  const rs = slugsOf(slugs).map((s) => rideLookup(s, where));
  if (rs.length === 1) {
    const r = rs[0], w = r.listed ? rideWhen(r) : "";
    return `${rideA(r, esc(label || r.name))}${w ? ` <span class="ride-when">(${esc(w)})</span>` : ""}`;
  }
  const live = rs.filter((r) => r.listed);
  const oneClock = live.length && live.every((r) => r.frequency === "weekly" && (r.days || []).length === 1 && rideTime(r) === rideTime(live[0]));
  if (label && oneClock) return `${esc(label)} <span class="ride-when">(${andList(live.map((r) => rideA(r, esc(DAY_LONG[r.days[0]].slice(0, 3)))))}, ${esc(rideTime(live[0]))})</span>`;
  const each = rs.map((r) => `${rideA(r, esc(r.name))}${r.listed && rideWhen(r) ? ` <span class="ride-when">(${esc(rideWhen(r))})</span>` : ""}`).join("; ");
  return label ? `${esc(label)}: ${each}` : each;
}
function rideRefPlain(slugs, label, where) {
  const rs = slugsOf(slugs).map((s) => rideLookup(s, where));
  if (rs.length === 1) return `${label || rs[0].name}${rs[0].listed && rideWhen(rs[0]) ? ` (${rideWhen(rs[0])})` : ""}`;
  const live = rs.filter((r) => r.listed);
  const oneClock = live.length && live.every((r) => r.frequency === "weekly" && (r.days || []).length === 1 && rideTime(r) === rideTime(live[0]));
  if (label && oneClock) return `${label} (${andList(live.map((r) => DAY_LONG[r.days[0]].slice(0, 3)))}, ${rideTime(live[0])})`;
  const each = rs.map((r) => `${r.name}${r.listed && rideWhen(r) ? ` (${rideWhen(r)})` : ""}`).join("; ");
  return label ? `${label}: ${each}` : each;
}
// Phone numbers in text become tap-to-call (a rider on a phone, Pass 22). US forms only: (310) 376-7786, 310-376-7786.
const PHONE = /(\(\d{3}\)\s?\d{3}-\d{4}|\b\d{3}-\d{3}-\d{4}\b)/g;
const telHref = (p) => `tel:+1${String(p).replace(/\D/g, "").slice(-10)}`;
const telify = (escaped) => escaped.replace(PHONE, (m) => `<a class="tel" href="${telHref(m)}">${m}</a>`);
const telLink = (p) => p ? `<a class="tel" href="${telHref(p)}">${esc(p)}</a>` : "";
// rich(): guide text → HTML (escaped, ride refs rendered, phones tappable). plain(): the same text for JSON-LD and meta.
function rich(s, where = "text") {
  s = String(s == null ? "" : s);
  let out = "", last = 0;
  for (const m of s.matchAll(RIDE_TOKEN)) {
    out += telify(esc(s.slice(last, m.index))) + rideRefHtml(m[1], m[2], where);
    last = m.index + m[0].length;
  }
  return out + telify(esc(s.slice(last)));
}
const plain = (s, where = "text") => String(s == null ? "" : s).replace(RIDE_TOKEN, (m, slugs, label) => rideRefPlain(slugs, label, where));
// every ride a guide names (tokens + ride_slug / ride fields) — checked here, so a bad slug fails the build up front
function guideRideRefs(t) {
  const refs = new Set();
  const walk = (v, where) => {
    if (typeof v === "string") { for (const m of v.matchAll(RIDE_TOKEN)) slugsOf(m[1]).forEach((s) => { rideLookup(s, where); refs.add(s); }); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
    else if (v && typeof v === "object") for (const k of Object.keys(v)) {
      if ((k === "ride_slug" || k === "ride") && v[k]) slugsOf(v[k]).forEach((s) => { rideLookup(s, `${where}.${k}`); refs.add(s); });
      else walk(v[k], `${where}.${k}`);
    }
  };
  walk(t, `towns/${t.id}`);
  return refs;
}
const entryRides = (it) => slugsOf(it && (it.ride_slug || it.ride));

// Guide-field vocabularies (data/SCHEMA.md). The build fails on a value outside them,
// so chips, filters and JSON-LD always agree.
const ENUM = {
  kind: ["event-host", "destination"],
  routeType: ["road", "gravel", "mtb", "path", "climb"],
  difficulty: ["easy", "moderate", "hard", "epic"],
  cultureKind: ["record-store", "bookstore", "gallery", "museum", "bar", "queer-owned", "venue", "market", "other"],
  linkKind: ["official", "affiliate"],
};
const inEnum = (where, v, list) => { if (v != null && !list.includes(v)) throw new Error(`${where}: "${v}" is not one of ${list.join(", ")}`); };

for (const t of towns) {
  for (const k of ["id", "name", "state", "state_code", "lat", "lon", "timezone", "summary"]) {
    if (t[k] == null) throw new Error(`Town ${t.id || "?"} missing ${k}`);
  }
  t.state_slug = slugify(t.state);
  t.slug = slugify(t.name);
  t.url = `/towns/${t.state_slug}/${t.slug}/`;
  t.events = [];
  t.through = []; // events whose line stops here but starts somewhere else (Nov 16, 2026)
  t.kind = t.kind || "event-host";
  inEnum(`towns/${t.id}.kind`, t.kind, ENUM.kind);
  (t.routes || []).forEach((r, i) => {
    if (!r.name) throw new Error(`towns/${t.id}.routes[${i}] has no name`);
    inEnum(`towns/${t.id}.routes[${i}].type`, r.type, ENUM.routeType);
    inEnum(`towns/${t.id}.routes[${i}].difficulty`, r.difficulty, ENUM.difficulty);
    if (!r.links || !Object.values(r.links).some(Boolean)) throw new Error(`towns/${t.id}.routes[${i}] (${r.name}) has no route link — a route needs a public route page`);
  });
  (t.culture || []).forEach((c, i) => inEnum(`towns/${t.id}.culture[${i}].kind`, c.kind, ENUM.cultureKind));
  (t.travel_links || []).forEach((l, i) => inEnum(`towns/${t.id}.travel_links[${i}].kind`, l.kind, ENUM.linkKind));
  for (const k of ["hotels", "restaurants", "bike_shops", "coffee", "culture", "clubs", "routes"]) {
    (t[k] || []).forEach((it, i) => { if (!it.name) throw new Error(`towns/${t.id}.${k}[${i}] has no name`); });
  }
  lintDeep(`towns/${t.id}`, t);
  t.rideRefs = guideRideRefs(t); // Pass 22: throws on a slug that isn't in rides.json
}
for (const e of events) {
  for (const k of ["slug", "name", "type", "town", "website", "summary"]) {
    if (e[k] == null) throw new Error(`Event ${e.slug || "?"} missing ${k}`);
  }
  lintDeep(`events/${e.slug}`, e); // before refs are wired (they are circular)
  checkOffers(e);
  const t = townById[e.town];
  if (!t) throw new Error(`Event ${e.slug} references unknown town ${e.town}`);
  e.townRef = t;
  e.url = `/events/${e.slug}/`;
  e.lat = e.start_lat != null ? e.start_lat : t.lat;
  e.lon = e.start_lon != null ? e.start_lon : t.lon;
  t.events.push(e);
  // The line (Nov 15, 2026): a multi-day event's stops, in order. A stop names a town guide by id or carries none.
  (e.line || []).forEach((s, i) => {
    if (s.leg) return;
    if (!s.name) throw new Error(`events/${e.slug}.line[${i}] has no name`);
    if (s.town && !townById[s.town]) throw new Error(`events/${e.slug}.line[${i}] references unknown town ${s.town}`);
    const st = s.town && townById[s.town];
    if (st && st !== t && !st.through.includes(e)) st.through.push(e);
  });
}

const states = {};
for (const t of towns) {
  const s = (states[t.state_slug] ||= { name: t.state, code: t.state_code, slug: t.state_slug, towns: [], events: [] });
  s.towns.push(t);
  s.events.push(...t.events);
}
const stateList = Object.values(states).sort((a, b) => a.name.localeCompare(b.name));
const byDate = (a, b) => (a.next_date || "9999").localeCompare(b.next_date || "9999") || a.name.localeCompare(b.name);
events.sort(byDate);
for (const s of stateList) { s.events.sort(byDate); s.towns.sort((a, b) => a.name.localeCompare(b.name)); }

// ——— shared chrome ————————————————————————————————————————————————————————

function head({ title, description, url, ld, ogType }) {
  return `<!DOCTYPE html>
<!-- Generated by scripts/build-events.js from data/. Edit the JSON, not this file. -->
<html lang="en">
<head>
${CHROME.head({ title, description, url, ogType, styles: ["/events/events.css"], ld })}
</head>
<body>
${CHROME.HEADER}
<main id="main" class="wrap">
`;
}

function foot(pledgeHtml) {
  return `
${pledgeHtml || CHROME.PLEDGE}
</main>
${CHROME.FOOTER}
<script src="/events/events.js?v=40" defer></script>
${BLOCKS.REPORT_JS}
</body>
</html>
`;
}

function breadcrumb(items) {
  const html = `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items.map((it, i) =>
    `<li>${i < items.length - 1 ? `<a href="${it.url}">${esc(it.name)}</a>` : `<span aria-current="page">${esc(it.name)}</span>`}</li>`
  ).join("")}</ol></nav>`;
  const ld = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: SITE + it.url })),
  };
  return { html, ld };
}

// Dec 3, 2026 (Robert: "we can do better with the weather"): what it's usually like comes from NOAA's 1991–2020
// normals at the nearest station (tools/climate-normals.js → data/climate/<town-id>.json, read at build, never fetched
// on deploy); the live forecast stays Open-Meteo in the browser (/events/events.js). An event page leads with its own
// dates; every page shows the year, so a rider can pick a month.
const CLIMATE = {};
try { for (const f of fs.readdirSync(path.join(DATA, "climate"))) if (f.endsWith(".json")) { const c = readJson(path.join(DATA, "climate", f)); if (c) CLIMATE[c.town] = c; } } catch (e) { /* no climate files yet */ }
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MON_FULL = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function climateFor(place) {
  if (CLIMATE[place.id]) return CLIMATE[place.id];
  const tg = TOWNS.find({ city: place.name, state: place.state_code });
  return tg && CLIMATE[tg.id] ? CLIMATE[tg.id] : null;
}
// the event's days, as MM-DD, inclusive (a date with no end is one day)
function eventDays(start, end) {
  const out = [];
  for (let d = new Date(start + "T12:00:00Z"), e = new Date((end || start) + "T12:00:00Z"); d <= e && out.length < 31; d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(5, 10));
  return out;
}
function usuallyBlock(c, place, start, end) {
  if (!c || !start) return "";
  const days = eventDays(start, end).map((md) => c.daily.find((r) => r[0] === md)).filter(Boolean);
  if (!days.length) return "";
  const avg = (i) => days.reduce((n, r) => n + r[i], 0) / days.length;
  const hi = Math.round(avg(1)), lo = Math.round(avg(2)), wet = Math.round(avg(3));
  const label = fmtRange(start, end).replace(/,\s*\d{4}/g, "").replace(/^[A-Z][a-z]{2},\s*/, "");
  return `
    <div class="wx-usual">
      <h3>Usually on ${esc(label)}</h3>
      <dl class="wx-usual-n">
        <div><dt>High</dt><dd class="num">${hi}°</dd></div>
        <div><dt>Low</dt><dd class="num">${lo}°</dd></div>
        <div><dt>Rain, any one day</dt><dd class="num">${wet}%</dd></div>
      </dl>
    </div>`;
}
function yearBlock(c, place, start, end) {
  if (!c) return "";
  const evM = new Set(start ? eventDays(start, end).map((md) => Number(md.slice(0, 2))) : []);
  const top = Math.ceil(Math.max(...c.monthly.map((r) => r.hi)) / 10) * 10 + 4;
  const bot = Math.floor(Math.min(...c.monthly.map((r) => r.lo)) / 10) * 10 - 4;
  const pct = (v) => ((top - v) / (top - bot) * 100).toFixed(1);
  const wet = (r) => (r.wet == null ? "–" : r.wet < 0.5 ? "0" : String(Math.round(r.wet)));
  const cols = c.monthly.map((r) => `<li class="wx-yr-c${evM.has(r.m) ? " is-ev" : ""}" data-m="${r.m}" style="--t:${pct(r.hi)}%;--b:${pct(r.lo)}%"><span class="wx-yr-plot"><b class="wx-yr-hi num">${Math.round(r.hi)}</b><i class="wx-yr-bar"></i><span class="wx-yr-lo num">${Math.round(r.lo)}</span></span><span class="wx-yr-m">${MON[r.m - 1].slice(0, 1)}<span class="visually-hidden">${MON[r.m - 1].slice(1)}</span></span><span class="wx-yr-wet num">${wet(r)}</span></li>`).join("");
  const st = c.station;
  return `
    <figure class="wx-year">
      <h3>Through the year</h3>
      <p class="wx-key"><span class="wx-key-bar" aria-hidden="true"></span>Average high and low, °F<span class="wx-key-wet">Under each month: days with rain</span></p>
      <ol class="wx-yr" aria-hidden="true">${cols}</ol>
      <table class="visually-hidden"><caption>${esc(place.name)}: average high, low and days with rain by month</caption><thead><tr><th scope="col">Month</th><th scope="col">High °F</th><th scope="col">Low °F</th><th scope="col">Days with rain</th></tr></thead><tbody>${c.monthly.map((r) => `<tr><th scope="row">${MON_FULL[r.m - 1]}</th><td>${Math.round(r.hi)}</td><td>${Math.round(r.lo)}</td><td>${wet(r)}</td></tr>`).join("")}</tbody></table>
      <figcaption>${evM.size ? `The ride${evM.size > 1 ? "’s months are" : "’s month is"} lit. ` : ""}Thirty-year averages, 1991–2020, from NOAA’s station at ${esc(st.label)}${st.miles >= 1 ? `, ${Math.round(st.miles)} mi away` : ""}. A day with rain is 0.10 in or more.</figcaption>
    </figure>`;
}

function weatherBlock(place, opts) {
  const o = opts || {};
  const c = climateFor(place);
  const ahead = o.date ? Math.round((new Date(o.date + "T12:00:00Z") - new Date(TODAY + "T12:00:00Z")) / 86400000) : null;
  const usual = usuallyBlock(c, place, o.date, o.endDate);
  return `
  <section class="weather wx-room" id="weather" aria-labelledby="weather-h">
    <h2 id="weather-h">${mark("weather", "mk mk--h2")}${esc(o.heading || `Weather in ${place.name}`)}</h2>
    ${o.note ? `<p class="weather-note">${esc(o.note)}</p>` : ""}
    ${usual}
    <div class="wx" data-weather data-place="${attr(place.name)}" data-lat="${place.lat}" data-lon="${place.lon}" data-tz="${attr(place.timezone)}"${o.date ? ` data-event-date="${o.date}"` : ""}${o.endDate ? ` data-event-end="${o.endDate}"` : ""} aria-live="polite">
      <p class="wx-status">Loading the forecast for ${esc(place.name)}&hellip;</p>
    </div>
    ${yearBlock(c, place, o.date, o.endDate)}
    <p class="wx-credit">Forecast: <a href="https://open-meteo.com/" rel="noopener">Open-Meteo</a>, live, local time.${c ? ` Averages: <a href="${attr(c.source_url)}" rel="noopener">NOAA U.S. Climate Normals</a>, read ${esc(fmtDate(c.read, { weekday: undefined }))}.` : ""}</p>
  </section>`;
}

// Pass 8 (Sept 30, 2026): every fact carries its mark (cfc-site/rides/marks.svg)
const MARK_FOR = { "Next edition": "date", Usually: "ride-day", Start: "start", Distances: "distance", Terrain: "terrain", Climbing: "climb",
  Riders: "riders", Cost: "cost", Founded: "founded", Organizer: "organizer", "Sign-up": "signup", Registration: "signup", Cause: "hundred",
  Benefits: "hundred", Beneficiary: "hundred", Elevation: "climb", Population: "riders", "Nearest airport": "airport", County: "town", Timezone: "founded" };
const mark = (id, cls = "mk") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="/rides/marks.svg#m-${id}"/></svg>`;
function facts(rows) {
  return `<dl class="facts">${rows.filter((r) => r[1]).map(([k, v, m]) => `<div>${mark(m || MARK_FOR[k] || "flag")}<dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
}
// the event's kind as a fact row (studio pass 1: it was only in the eyebrow and the poster, which went)
const TYPE_MARK = { road: "road", gravel: "gravel", mtb: "mtb", tour: "distance", hillclimb: "climb", charity: "hundred", "multi-day": "distance" };

// Pass 7 (Sept 30, 2026): events are posters. The date as a big numeral (MM.DD), the town's
// name filling the width, the specs as scannable mono lines (the SYN flyer Robert saved).
// The town's contour (tools/contour-art.js → cfc-site/towns/art/<slug>.svg) sits behind it once drawn.
const posterDate = (e) => e.next_date ? `${e.next_date.slice(5, 7)}.${e.next_date.slice(8, 10)}` : "TBA";
const townArt = (t) => (fs.existsSync(path.join(OUT, "towns", "art", `${t.slug}.svg`)) ? `<img class="tile-art" src="/towns/art/${t.slug}.svg" alt="" loading="lazy" decoding="async" width="200" height="200">` : "");
const longestWordOf = (name) => Math.max(...String(name).split(/[\s-]+/).map((w) => w.length), 4);
function eventCard(e, opts) {
  const o = opts || {};
  const t = e.townRef;
  const when = e.next_date ? fmtRange(e.next_date, e.end_date) : (e.typical_timing || "Date to be announced");
  const dist = e.distances && e.distances.length ? e.distances.map((d) => d.label).join(" / ") : "";
  const art = townArt(t);
  return `<li class="tile-p tile-p--event${art ? " tile-p--art" : ""}" style="--l:${longestWordOf(t.name)}">${art}
    <a class="ev-link" href="${e.url}"><span class="d num">${posterDate(e)}</span><span class="t">${esc(t.name)}</span><span class="ev-name">${esc(e.name)}</span></a>
    <span class="ev-spec">${esc(TYPE_LABEL[e.type] || e.type)} &middot; ${esc(when)}${o.distance != null ? ` &middot; ${Math.round(o.distance)} mi away` : ""}${dist ? `<br>${esc(dist)}` : ""}</span>
  </li>`;
}

function sourcesList(srcs) {
  if (!srcs || !srcs.length) return "";
  // Pass 22: folded (a rider's phone scrolled ~8,700px of links on the LA page). Crawled, one tap.
  return `<details class="dir-fold sources"><summary>Sources &middot; ${srcs.length} page${srcs.length === 1 ? "" : "s"} we read</summary><ul>${srcs.map((u) => `<li><a href="${attr(u)}" rel="noopener nofollow">${esc(domain(u))}</a> <span class="src-url">${esc(u)}</span></li>`).join("")}</ul></details>`;
}

// ——— event page ————————————————————————————————————————————————————————
// Oct 18, 2026 (growth audit): the tire-and-wheel guides that answer this event's own question, by its kind —
// a gravel race asks about pressure and tubeless, a hillclimb about wheels, a tour about flats and hubs.
const G = {
  pressure: ["/guides/bike-tire-pressure/", "Tire pressure: what’s actually fastest"],
  tread: ["/guides/bike-tire-tread/", "Does tread matter on pavement?"],
  tubeless: ["/guides/tubeless-bike-tires/", "Tubeless: setup, sealant, hookless limits"],
  flats: ["/guides/prevent-bike-flat-tires/", "How to prevent flats"],
  width: ["/guides/road-bike-tire-width/", "Road tire width: 25, 28 or 32"],
  sizes: ["/guides/bike-wheel-sizes/", "Wheel sizes: 29, 27.5 and the rest"],
  truing: ["/guides/spoke-tension-wheel-truing/", "Spoke tension and truing"],
  hubs: ["/guides/bike-hub-maintenance/", "Hubs: service before a long one"],
  aero: ["/guides/are-aero-wheels-worth-it/", "Are aero wheels worth it?"],
  feel: ["/guides/bike-wheel-stiffness-comfort/", "Wheel stiffness vs comfort"],
};
const READY = {
  gravel: ["pressure", "tubeless", "tread"],
  mtb: ["tubeless", "sizes", "flats"],
  road: ["width", "pressure", "aero"],
  charity: ["width", "pressure", "flats"],
  tour: ["flats", "hubs", "truing"],
  hillclimb: ["aero", "feel", "pressure"],
};
function readyBlock(e) {
  const keys = READY[e.type];
  if (!keys) return "";
  return `<section class="ev-ready" aria-labelledby="ready-h"><h2 id="ready-h">Get the bike ready</h2>
      <p class="mute">The questions a ${esc(e.type === "mtb" ? "mountain-bike race" : e.type === "hillclimb" ? "hillclimb" : e.type === "tour" ? "long tour" : e.type + " ride")} raises about tires and wheels, answered from the tests, not the ads.</p>
      <ul class="ev-ready-list">${keys.map((k) => `<li><a href="${G[k][0]}">${esc(G[k][1])}</a></li>`).join("")}</ul>
    </section>`;
}
// The line (Nov 15, 2026; Robert, on the Ojai pilot: "I like just ask but also the line, yes let's build this"): the
// route is the menu. A multi-day event lists its stops in order (`line` in data/events/<slug>.json, data/SCHEMA.md);
// each stop is a fold with when you're there and, where the stop has a town guide, that guide's own pages with the
// strip's own counts (TOWNS.PAGES). A leg between two stops is a line of text. No map: never a route we drew (§6).
// Works without script. The stop with a guide that isn't the event's start opens by itself, so the page is whole at rest.
function lineBlock(e) {
  if (!e.line || !e.line.length) return "";
  let n = 0;
  const items = e.line.map((s) => {
    if (s.leg) return `        <li class="ev-leg"><span>${esc(s.leg)}</span>${s.when ? `<span class="ev-leg-when">${esc(s.when)}</span>` : ""}</li>`;
    n += 1;
    const t = s.town ? TOWNS.load().find((x) => x.id === s.town) : null;
    const pages = t ? `
            <ul class="ev-stop-pages">
${t.pages.map((p) => `              <li><a href="${t.url}${p.seg}/">${mark(p.mark)}<b>${esc(p.k)}</b><span>${esc(p.s(p.key === "bring_your_bike" ? null : (t[p.key] || []).length, t))}</span></a></li>`).join("\n")}
            </ul>
            <p class="town-more">${TOWNS.link(t, `The ${esc(t.name)} town guide`)}</p>` : "";
    return `        <li class="ev-stop">
          <details class="dir-fold"${t && s.town !== e.town ? " open" : ""}>
            <summary><span class="ev-stop-head"><span class="ev-stop-n num">${n}</span><span class="ev-stop-name">${esc(s.name)}</span></span></summary>
            <div class="ev-stop-body">
            ${s.when ? `<p class="ev-stop-when">${esc(s.when)}</p>` : ""}
            ${s.note ? `<p>${esc(s.note)}</p>` : ""}${pages}
            </div>
          </details>
        </li>`;
  }).join("\n");
  return `<section class="ev-line" aria-labelledby="line-h">
      <h2 id="line-h">The route, stop by stop</h2>
      <p class="mute">Tap a stop for where to sleep, eat and fix the bike there.</p>
      <ol class="ev-line-list">
${items}
      </ol>
    </section>`;
}

function answerFirst(e, yr, span, at) {
  const firstSentence = (s) => { const m = String(s || "").trim().match(/^.*?[.!?](?=\s|$)/); return m ? m[0] : ""; };
  // a label with no number in it ("Double Bypass") gets its miles
  const labels = (e.distances || []).filter((d) => d.label).map((d) => (/\d/.test(d.label) || !d.miles ? d.label : `${d.label} (${d.miles} miles)`));
  const reg = firstSentence(e.registration_note);
  // Tune-up, Dec 22, 2026: the Nov 24 version (name, date, sign-up line, distances) left the pages at 1.4% CTR on 699
  // impressions. Second version: say what the event is first, from the summary's own first sentence, then the date, then
  // the sign-up line if it still fits. A first sentence too long to leave room for the date keeps the Nov 24 order.
  const what = firstSentence(e.summary);
  if (what && what.includes(e.name) && `${what} ${span}, ${yr}.`.length <= 155) {
    let o = `${what} ${span}, ${yr}.`;
    if (reg && (o + " " + reg).length <= 155) o += " " + reg;
    return o;
  }
  let out = `${e.name} ${yr}: ${span} in ${at}.`;
  // the sign-up line goes first: it is the part with a deadline
  if (reg && (out + " " + reg).length <= 155) out += " " + reg;
  for (let k = Math.min(4, labels.length); k > 0; k--) {
    const part = labels.slice(0, k), d = `${part.join(part.some((l) => l.includes(",")) ? "; " : ", ")}${labels.length > k ? " and more" : ""}.`;
    if ((out + " " + d).length <= 155) { out += " " + d; break; }
  }
  return out.length <= 155 ? out : truncate(e.summary, 155);
}

function eventPage(e) {
  const t = e.townRef;
  const when = e.next_date ? fmtRange(e.next_date, e.end_date) : null;
  // Search pass (Oct 5, 2026): people search "<event> <year> date". Name + year + the date when it fits 60 (chrome.js adds
  // the brand only if it still fits); never the typical_timing sentence (Hotter'N Hell's title ran to 190 characters).
  const upcoming = !!e.next_date && (e.end_date || e.next_date) >= TODAY;
  const md = (iso) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
  const span = upcoming ? (e.end_date && e.end_date !== e.next_date ? (e.end_date.slice(5, 7) === e.next_date.slice(5, 7) ? `${md(e.next_date)}–${+e.end_date.slice(8)}` : `${md(e.next_date)}–${md(e.end_date)}`) : md(e.next_date)) : null;
  const yr = upcoming ? e.next_date.slice(0, 4) : null, short = e.short_name || e.name, at = `${t.name}, ${t.state_code}`;
  const title = (upcoming ? [`${e.name} ${yr}: ${span}, ${at}`, `${e.name} ${yr}: ${span}`, `${short} ${yr}: ${span}, ${at}`, `${short} ${yr}: ${span}`]
    : e.status === "on-hold" ? [`${e.name}, ${at}: on hold`, `${short}, ${at}: on hold`, `${short}: on hold`]
    : [`${e.name}, ${at}: dates and routes`, `${e.name}, ${at}`, `${short}, ${at}`, short]).find((s) => s.length <= 60) || short;
  // Tune-up, Nov 24, 2026: answer first, like the ride pages (#206). An edition with a date ahead leads its description
  // with name + year + date + town, then the first line of the sign-up note and the distances, whole sentences only;
  // anything else keeps the summary.
  const description = upcoming ? answerFirst(e, yr, span, at) : truncate(e.summary, 155);
  const crumbs = breadcrumb([{ name: "Events", url: "/events/" }, { name: t.state, url: `/events/state/${t.state_slug}/` }, { name: e.name, url: e.url }]);

  const ld = {
    "@context": "https://schema.org",
    "@type": ["Event", "SportsEvent"],
    name: e.name,
    alternateName: e.short_name && e.short_name !== e.name ? e.short_name : undefined,
    description: e.summary,
    sport: "Cycling",
    url: SITE + e.url,
    sameAs: e.website,
    // Search pass (Oct 5, 2026): an edition that has already run is not the next one — no dates until the organizer posts them
    startDate: upcoming ? e.next_date : undefined,
    endDate: upcoming ? e.end_date || e.next_date : undefined,
    eventStatus: e.status === "on-hold" ? "https://schema.org/EventPostponed" : e.status === "cancelled" ? "https://schema.org/EventCancelled" : "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: e.start_location || `${t.name}, ${t.state_code}`,
      address: { "@type": "PostalAddress", addressLocality: t.name, addressRegion: t.state_code, addressCountry: "US" },
      geo: { "@type": "GeoCoordinates", latitude: e.lat, longitude: e.lon },
    },
    organizer: e.organizer && e.organizer.name ? { "@type": "Organization", name: e.organizer.name, url: e.organizer.url || undefined } : undefined,
    offers: upcoming ? offersLd(e) : undefined,
    image: CHROME.OG_IMAGE,
  };
  const faqLd = e.faq && e.faq.length ? {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: e.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  } : null;
  const pageLd = {
    "@context": "https://schema.org", "@type": "WebPage",
    url: SITE + e.url, name: title, description,
    dateModified: e.verified || TODAY,
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".lede", ".facts"] },
    publisher: { "@type": "Organization", name: "Cycle for Change", url: SITE + "/" },
    author: { "@type": "Person", name: "Robert Castan" },
  };

  const nearby = events.filter((x) => x !== e).map((x) => ({ e: x, d: haversineMi(e, x) })).sort((a, b) => a.d - b.d).slice(0, 3);

  const art = townArt(t);
  // Studio pass 1 (Oct 21, 2026): name, date and sign-up first. One headline (the eyebrow went: its kind is a fact row
  // now, its town is in Start, "since" is in Founded); the poster keeps the date and the town only (its 12px lines
  // repeated the facts over the contour art) and comes after the sign-up; then the lede, then the facts.
  const body = `
  ${crumbs.html}
  <article class="event">
    <h1>${esc(e.name)}</h1>
    ${when ? `<p class="date-line"><time datetime="${e.next_date}">${esc(when)}</time><span class="countdown" data-countdown="${e.next_date}"></span></p>` : `<p class="date-line">${esc(e.date_note || e.typical_timing || "Next date to be announced")}</p>`}
    ${e.date_note && when ? `<p class="date-note">${esc(e.date_note)}</p>` : ""}
    ${e.status === "on-hold" ? `<p class="status-flag">On hold. Check the organizer before planning around this one.</p>` : e.status === "cancelled" ? `<p class="status-flag">Cancelled by the organizer.</p>` : ""}

    <div class="ev-signup">
      ${e.register_url ? `<a class="btn btn--ink" href="${attr(e.register_url)}" rel="noopener">Sign up for ${esc(e.short_name || e.name)}</a>` : ""}
      <a class="btn btn--ghost" href="${attr(e.website)}" rel="noopener">Official site (${esc(domain(e.website))})</a>
      ${e.registration_note ? `<p class="ev-signup-note">${esc(e.registration_note)}</p>` : ""}
    </div>

    <section class="ev-poster${art ? " tile-p--art" : ""}" style="--l:${longestWordOf(t.name)}" aria-label="${attr(e.name)}, at a glance">${art}
      <div class="ev-poster-top">
        <span class="ev-poster-date num">${posterDate(e)}</span>
        <span class="ev-poster-town">${esc(t.name)}</span>
      </div>
    </section>

    <h2 class="visually-hidden">What is the ${esc(e.name)}?</h2>
    <p class="lede">${esc(e.summary)}</p>

    ${facts([
      ["Type", esc(TYPE_LABEL[e.type] || e.type), TYPE_MARK[e.type]],
      ["Next edition", when ? `<time datetime="${e.next_date}">${esc(when)}</time>` : esc(e.typical_timing || "TBA")],
      ["Usually", e.typical_timing ? esc(e.typical_timing) : null],
      ["Start", `${e.start_location ? esc(e.start_location) + "<br>" : ""}<a href="${t.url}">${esc(t.name)}, ${esc(t.state)}</a>`],
      ["Distances", e.distances && e.distances.length ? `<ul class="dist">${e.distances.map((d) => `<li><b>${esc(d.label)}</b>${d.note ? ` — ${esc(d.note)}` : ""}</li>`).join("")}</ul>` : null],
      ["Terrain", e.terrain ? esc(e.terrain) : null],
      ["Climbing", e.elevation_gain_ft ? `${Number(e.elevation_gain_ft).toLocaleString("en-US")} ft on the longest route` : null],
      ["Riders", e.participants ? esc(e.participants) : null],
      ["Cost", e.cost ? esc(e.cost) : null],
      ["Founded", e.founded ? `${e.founded}${e.founded_by ? ` by ${esc(e.founded_by)}` : ""}` : null],
      ["Organizer", e.organizer && e.organizer.name ? (e.organizer.url ? `<a href="${attr(e.organizer.url)}" rel="noopener">${esc(e.organizer.name)}</a>` : esc(e.organizer.name)) : null],
    ])}

    ${lineBlock(e)}

    ${e.history && e.history.length ? `<section><h2>How ${e.article === false ? "" : "the "}${esc(e.name)} started</h2>${paras(e.history)}</section>` : ""}
    ${e.what_to_expect && e.what_to_expect.length ? `<section><h2>What to expect on the day</h2>${paras(e.what_to_expect)}</section>` : ""}
    ${readyBlock(e)}

    ${weatherBlock(t, { heading: `Weather in ${t.name} for the ${e.name}`, note: e.weather_note, date: e.next_date, endDate: e.end_date })}

    ${(() => { const tg = TOWNS.find({ city: t.name, state: t.state_code }); return tg ? TOWNS.strip(tg, { heading: tg.kind === "destination" ? "Ride, sleep, eat, fix the bike." : "Sleep, eat, fix the bike.", lede: t.getting_there ? esc(plain(t.getting_there, `towns/${t.id}.getting_there`)) : "" }) : ""; })()}
${(() => { const near = ridesNear(e); if (!near.length) return ""; return `
    <section class="local-rides" aria-labelledby="local-h">
      <h2 id="local-h">Group rides around ${esc(t.name)}</h2>
      <p class="mute">Free, recurring, open to anyone. Ride with locals the day before, or the week after.</p>
      <ul class="rows">
${near.map(({ r, d }) => `        <li><a href="/rides/${r.slug}/"><span class="row-name">${esc(r.name)}</span><span class="row-meta">${esc(r.city)}, ${esc(r.state)} &middot; ${esc(r.schedule || "")}${d >= 1 ? ` &middot; ${Math.round(d)} mi from the start` : ""}</span></a></li>`).join("\n")}
      </ul>
      <p class="town-more"><a href="/rides/${t.state_code.toLowerCase()}/">All group rides in ${esc(t.state)} &rarr;</a></p>
    </section>`; })()}

    ${e.faq && e.faq.length ? `<section class="faq"><h2>${esc(e.name)} FAQ</h2>${e.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</section>` : ""}

    ${sourcesList(e.sources)}
    <p class="verified">Facts checked ${esc(fmtDate(e.verified || TODAY, { weekday: undefined }))}. Dates and prices come from the organizer and change. Confirm on the official site before you book anything.</p>
${BLOCKS.REPORT({ thing: "event", name: e.name, kind: "changed", compact: true, id: "fix" })}
  </article>

  ${nearby.length ? `<section class="related"><h2>Nearby events</h2><ul class="tiles-p tiles-p--events">${nearby.map((n) => eventCard(n.e, { distance: n.d })).join("")}</ul></section>` : ""}
  <p class="back"><a href="/events/">All events</a> &middot; <a href="/events/state/${t.state_slug}/">Events in ${esc(t.state)}</a></p>
`;
  // Search pass (Oct 5, 2026): Event markup only for an edition with a date still ahead (Google requires startDate);
  // an undated, past or on-hold page keeps its WebPage + FAQ markup
  const lds = [upcoming ? ld : null, crumbs.ld, pageLd].filter(Boolean).concat(faqLd ? [faqLd] : []).map(stripUndef);
  const pledgeHtml = isRiding(e) ? CHROME.pledge({ line: e.next_date && e.next_date < "2027-01-01" ? "I&rsquo;m riding the 2027 one. Come with me." : "I&rsquo;m riding this one. Come with me.", copy: `${esc(e.short_name || e.name)} is one of the six rides on my 2027 calendar. Every mile of it counts toward the 10,000, and the money goes through the ride&rsquo;s own sign-up, never through me.` }) : CHROME.PLEDGE;
  return head({ title, description, url: e.url, ld: lds, ogType: "article" }) + body + foot(pledgeHtml);
}

function stripUndef(o) { return JSON.parse(JSON.stringify(o)); }

// ——— town page + resource pages ————————————————————————————————————————
// Which resource pages a town gets: the three legacy pages always (Sleep / Eat / Fix),
// the guide pages only when their data exists. Order on the town page follows the kind:
// a destination leads with the riding, an event host with the bed.
function guidePages(t) {
  const all = Object.values(RESOURCE);
  const has = (r) => r.always || (r.key === "bring_your_bike" ? !!(t.bring_your_bike && t.bring_your_bike.summary) : Array.isArray(t[r.key]) && t[r.key].length > 0);
  const order = t.kind === "destination" ? ["routes", "coffee", "bike-shops", "hotels", "restaurants", "culture", "bring-your-bike"] : ["hotels", "restaurants", "bike-shops", "routes", "coffee", "culture", "bring-your-bike"];
  return order.map((seg) => all.find((r) => r.seg === seg)).filter((r) => r && has(r));
}
const count = (t, r) => r.key === "bring_your_bike" ? null : (t[r.key] || []).length;

// Pass 22 (Oct 2, 2026): the group rides on a town page come from the directory, grouped by day, so the
// weekend is always there (a rider found no Saturday ride under "somebody's Saturday ride"). In each day:
// the rides the guide itself names first, then weekly rides, nearest first; then the rest.
const DAY_GROUPS = [["sat", "Saturday"], ["sun", "Sunday"], ["wk", "During the week"]];
const PER_DAY = 5;
function ridesByDay(t, radius = 30) {
  const named = t.rideRefs || new Set();
  const all = RIDES.map((r) => ({ r, d: haversineMi(t, { lat: r.lat, lon: r.lng }) })).filter((x) => x.d <= radius);
  const rank = (x) => [named.has(x.r.slug) ? 0 : 1, x.r.frequency === "weekly" ? 0 : x.r.frequency === "biweekly" ? 1 : 2, x.d];
  const cmp = (a, b) => { const A = rank(a), B = rank(b); for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return A[i] - B[i]; return 0; };
  const used = new Set();
  return DAY_GROUPS.map(([key, label]) => {
    const pick = all.filter((x) => key === "wk" ? (x.r.days || []).some((d) => !["sat", "sun"].includes(d)) && !used.has(x.r.slug) : (x.r.days || []).includes(key))
      .sort(cmp).slice(0, PER_DAY);
    if (key !== "wk") pick.forEach((x) => used.add(x.r.slug));
    return { key, label, rides: pick, total: all.filter((x) => key === "wk" ? (x.r.days || []).some((d) => !["sat", "sun"].includes(d)) : (x.r.days || []).includes(key)).length };
  }).filter((g) => g.rides.length);
}
const rideRow = ({ r, d }) => `        <li><a href="/rides/${r.slug}/"><span class="row-name">${esc(r.name)}</span><span class="row-meta">${esc(rideWhen(r) || r.schedule || "")}${r.place ? ` &middot; ${esc(r.place)}` : ""}${d >= 1 ? ` &middot; ${Math.round(d)} mi out` : ""}</span></a></li>`;
// "The ride: Nichols Canyon Ride (Sundays, 8:00 am) →" under a club, route or place that names one (`ride_slug`)
function rideLine(it, where, lead) {
  const slugs = entryRides(it);
  if (!slugs.length) return "";
  const rs = slugs.map((s) => rideLookup(s, where)).filter((r) => r.listed);
  if (!rs.length) return "";
  return `<p class="place-meta ride-line">${esc(lead || (rs.length === 1 ? "The ride" : "The rides"))}: ${rs.map((r) => `<a href="/rides/${r.slug}/">${esc(r.name)}</a>${rideWhen(r) ? ` <span class="ride-when">(${esc(rideWhen(r))})</span>` : ""}`).join("; ")} &rarr;</p>`;
}
// The house fold (Pass 15/21): crawled, one tap for a person.
const fold = (summary, html, cls = "") => `<details class="dir-fold town-fold${cls ? " " + cls : ""}"><summary>${summary}</summary><div class="town-fold-body">${html}</div></details>`;

// Oct 18, 2026: the three tire questions a visiting rider asks in this town. Desert towns get the goathead line
// (the flats guide is written for it); a town with gravel routes gets the pressure and tubeless guides.
const DESERT = /^(AZ|NM|NV|UT)$/;
function townReady(t) {
  const gravel = (t.routes || []).some((r) => /gravel|dirt|mixed/i.test(String(r.surface || r.type || r.name || "")));
  const keys = DESERT.test(t.state_code) ? ["flats", "pressure", gravel ? "tubeless" : "width"] : gravel ? ["pressure", "tubeless", "flats"] : ["pressure", "width", "flats"];
  const line = keys.map((k) => `<a href="${G[k][0]}">${esc(G[k][1])}</a>`).join(" &middot; ");
  return DESERT.test(t.state_code) ? `Goathead country. ${line}.` : `${line}.`;
}
// Just ask (Nov 15, 2026; Robert, on the Ojai pilot: "I like just ask"): a question box on a town guide that sets `ask`.
// It answers from the guide's own checked facts and nowhere else: the places, the facts on their cards and the guide's
// questions go into the page as #askData, and /events/ask.js matches the question to them in the browser. Nothing is
// sent anywhere. No script: the tries are plain links to the guide's pages. Tests: tools/test/town-ask.test.js.
const ASK_V = 1;
const ASK_TRIES = [
  ["coffee", "Where can I get coffee early?"],
  ["hotels", "Where can I stay with a bike?"],
  ["bike-shops", "Who can fix my bike?"],
  ["routes", "What should I ride?"],
  ["culture", "What is there to do off the bike?"],
  ["bring-your-bike", "How do I get my bike there?"],
];
const NO_POLICY = /^no stated policy/i;
function askData(t) {
  const W = `towns/${t.id}`;
  const pages = guidePages(t).map((r) => { const P = TOWNS.PAGES.find((x) => x.seg === r.seg); return stripUndef({ s: r.seg, k: P.k, b: P.b(t), c: count(t, r) || undefined }); });
  const places = [];
  for (const r of guidePages(t)) {
    if (r.key === "bring_your_bike") continue;
    (t[r.key] || []).forEach((it) => {
      const [lead] = it.line ? [it.line] : splitLead(it.description || it.note);
      places.push(stripUndef({
        s: r.seg, n: it.name, l: lead ? plain(lead, W) : undefined,
        h: it.hours_hint || undefined,
        b: it.bike_policy && !NO_POLICY.test(it.bike_policy) ? plain(it.bike_policy, W) : undefined,
        f: [it.cuisine, it.kind, it.type, it.surface, it.price_hint, ...(it.services || [])].filter(Boolean),
      }));
    });
  }
  const faq = (t.faq || []).map((f) => ({ q: plain(f.q, W), a: plain(f.a, W) }));
  return { url: t.url, town: t.name, pages, places, faq };
}
function askBlock(t) {
  if (t.kind !== "destination" || t.ask === false) return "";
  const have = new Set(guidePages(t).map((r) => r.seg));
  const tries = ASK_TRIES.filter(([seg]) => have.has(seg));
  return `<section class="town-ask" data-ask aria-labelledby="ask-h">
      <h2 id="ask-h">Ask about ${esc(t.name)}</h2>
      <form class="ask-form" role="search" action="${t.url}" method="get">
        <label class="visually-hidden" for="askq">Your question about ${esc(t.name)}</label>
        <input class="field" id="askq" name="q" type="search" autocomplete="off" enterkeyhint="search" placeholder="Is there coffee before 7?">
        <button class="btn btn--ink" type="submit">Ask</button>
      </form>
      <ul class="ask-tries" aria-label="Try one">
${tries.map(([seg, q]) => `        <li><a href="${t.url}${seg}/" data-q="${attr(q)}">${esc(q)}</a></li>`).join("\n")}
      </ul>
      <div class="ask-out" aria-live="polite" hidden></div>
      <p class="mute ask-note">Answers come from this guide&rsquo;s own checked places and nowhere else. What you type stays on your phone.</p>
      <script type="application/json" id="askData">${JSON.stringify(askData(t)).replace(/</g, "\\u003c")}</script>
      <script src="/events/ask.js?v=${ASK_V}" defer></script>
    </section>`;
}

function townPage(t) {
  const dest = t.kind === "destination";
  // Oct 4, 2026 (search pass): titles under 60 characters with the suffix, the query in the title and the h1
  const title = dest ? `Cycling in ${t.name}, ${t.state_code}: the guide` : `${t.name}, ${t.state_code} for cyclists`;
  const W = `towns/${t.id}`;
  const description = truncate(plain(t.summary, W), 155);
  const crumbs = breadcrumb([{ name: "Towns", url: "/towns/" }, { name: t.state, url: `/events/state/${t.state_slug}/` }, { name: t.name, url: t.url }]);
  const hub = hubFor(t);
  const days = ridesByDay(t, 30);
  const cal = calendarIn(t);
  const ld = stripUndef({
    "@context": "https://schema.org", "@type": "City",
    name: t.name, url: SITE + t.url, sameAs: t.official_url || undefined, description: plain(t.summary, W),
    address: { "@type": "PostalAddress", addressLocality: t.name, addressRegion: t.state_code, addressCountry: "US" },
    geo: { "@type": "GeoCoordinates", latitude: t.lat, longitude: t.lon },
    containedInPlace: { "@type": "State", name: t.state },
    // Oct 6, 2026: only events with a published date still ahead, each with its place (an Event needs both)
    event: t.events.some((e) => e.next_date && (e.end_date || e.next_date) >= TODAY) ? t.events.filter((e) => e.next_date && (e.end_date || e.next_date) >= TODAY).map((e) => ({ "@type": "SportsEvent", name: e.name, url: SITE + e.url, startDate: e.next_date, endDate: e.end_date || e.next_date,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: e.start_location || `${t.name}, ${t.state_code}`, address: { "@type": "PostalAddress", addressLocality: t.name, addressRegion: t.state_code, addressCountry: "US" } } })) : undefined,
  });
  const pageLd = {
    "@context": "https://schema.org", "@type": "WebPage", url: SITE + t.url, name: title, description,
    dateModified: t.verified || TODAY,
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".lede"] },
    publisher: { "@type": "Organization", name: "Cycle for Change", url: SITE + "/" },
    author: { "@type": "Person", name: "Robert Castan" },
  };
  const faqLd = t.faq && t.faq.length ? {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: t.faq.map((f) => ({ "@type": "Question", name: plain(f.q, W), acceptedAnswer: { "@type": "Answer", text: plain(f.a, W) } })),
  } : null;
  const pages = guidePages(t);
  // Pass 22: the card lines are counted from the data (scripts/towns.js) — no "bike-friendly" without a policy in writing.
  const CARD = {
    hotels: () => [`Stay`, `Hotels in ${t.name}`, TOWNS.hotelLine(t)],
    restaurants: (n) => [`Eat`, `Restaurants in ${t.name}`, `${n} places for the night before and after`],
    "bike-shops": () => [`Fix`, `Bike shops ${shopPrep(t)} ${t.name}`, TOWNS.shopLine(t)],
    routes: (n) => [`Ride`, `Rides in ${t.name}`, `${n} routes with a route page each`],
    coffee: () => [`Coffee`, `Coffee in ${t.name}`, TOWNS.coffeeLine(t)],
    culture: (n) => [`Off the bike`, `${t.name} off the bike`, `${n} places for the afternoon after`],
    "bring-your-bike": () => [`Bring the bike`, `Getting your bike to ${t.name}`, `Fly, ship or rent. Getting around. The rules.`],
  };
  const MARK_SEG = { routes: "road", coffee: "social", "bike-shops": "fix", hotels: "sleep", restaurants: "eat", culture: "town", "bring-your-bike": "airport" };
  const ridesTotal = days.length ? new Set(days.flatMap((g) => g.rides.map((x) => x.r.slug))).size : 0;
  const explain = [
    t.about && t.about.length ? `<h3>About ${esc(t.name)}</h3>${t.about.map((p) => `<p>${rich(p, W + ".about")}</p>`).join("")}` : "",
    t.riding && t.riding.length ? `<h3>Riding in ${esc(t.name)}</h3>${t.riding.map((p) => `<p>${rich(p, W + ".riding")}</p>`).join("")}${t.routes && t.routes.length ? `<p class="town-more"><a href="${t.url}routes/">The ${t.routes.length} routes, with maps &rarr;</a></p>` : ""}` : "",
    t.getting_there ? `<h3>Getting to ${esc(t.name)}</h3><p>${rich(t.getting_there, W + ".getting_there")}</p>${t.bring_your_bike && t.bring_your_bike.summary ? `<p class="town-more"><a href="${t.url}bring-your-bike/">Bringing the bike: fly, ship or rent &rarr;</a></p>` : ""}` : "",
  ].filter(Boolean).join("\n");
  const body = `
  ${crumbs.html}
  <article class="town">
    <p class="eyebrow">${esc(t.county ? t.county + " · " : "")}${esc(t.state)}${t.elevation_ft ? ` · ${Number(t.elevation_ft).toLocaleString("en-US")} ft` : ""}</p>
    <h1>${dest ? `Cycling in ${esc(t.name)}` : `${esc(t.name)}, ${esc(t.state)}`}</h1>
    ${t.tagline ? `<p class="tagline">${esc(t.tagline)}</p>` : ""}

    <nav class="res-grid" aria-label="${dest ? "The guide" : "Travel resources"}">
      ${pages.map((r) => { const [k, b, s] = CARD[r.seg](count(t, r)); const n = count(t, r); return `<a class="res-card" href="${t.url}${r.seg}/">${mark(MARK_SEG[r.seg], "mk mk--res")}${n ? `<span class="res-n num" aria-hidden="true">${n}</span>` : ""}<span class="res-k">${esc(k)}</span><b>${esc(b)}</b><span>${esc(s)}</span></a>`; }).join("\n      ")}
    </nav>

    ${askBlock(t)}

    <p class="lede">${rich(t.summary, W + ".summary")}</p>

    ${facts([
      ["Best months", t.best_months ? rich(t.best_months, W) : null],
      ["Nearest airport", t.nearest_airport && t.nearest_airport.name ? `${esc(t.nearest_airport.name)}${t.nearest_airport.code ? ` (${esc(t.nearest_airport.code)})` : ""}${t.nearest_airport.miles ? `, ${t.nearest_airport.miles} mi` : ""}` : null],
      ["Major airport", t.major_airport && t.major_airport.name && (!t.nearest_airport || t.major_airport.code !== t.nearest_airport.code) ? `${esc(t.major_airport.name)}${t.major_airport.code ? ` (${esc(t.major_airport.code)})` : ""}${t.major_airport.miles ? `, ${t.major_airport.miles} mi` : ""}` : null],
      ["Group rides", hub ? `<a href="${hub.path}">${hub.rides} weekly ride${hub.rides === 1 ? "" : "s"} listed</a>` : null],
    ])}${TOWN_PHOTO[t.id] ? `\n    ${PH.figure(TOWN_PHOTO[t.id])}` : ""}

    ${days.length ? `<section class="local-rides" aria-labelledby="local-h">
      <h2 id="local-h">Group rides around ${esc(t.name)}</h2>
      <p class="mute">Free, recurring, open to anyone. The fastest way into a town is somebody's Saturday ride.</p>
${days.map((g) => `      <h3 class="ride-day-h" id="rides-${g.key}">${esc(g.label)}${g.total > g.rides.length ? ` <span class="count">${g.rides.length} of ${g.total}</span>` : ""}</h3>
      <ul class="rows">
${g.rides.map(rideRow).join("\n")}
      </ul>`).join("\n")}
      <p class="town-more"><a href="${hub ? hub.path : `/rides/${t.state_code.toLowerCase()}/`}">${hub ? `All ${hub.rides} group rides in ${esc(t.name)}` : `All group rides in ${esc(t.state)}`} &rarr;</a></p>
    </section>` : ""}

    ${t.events.length || t.through.length || !cal.length ? `<section><h2>Bike events in ${esc(t.name)}</h2>
      ${t.events.length || t.through.length ? `<ul class="tiles-p tiles-p--events">${[...t.events, ...t.through].map((e) => eventCard(e)).join("")}</ul>` : `<p>No events with their own page here yet.</p>`}
    </section>` : ""}
    ${cal.length ? `<section class="local-rides" aria-labelledby="cal-h">
      <h2 id="cal-h">Organized rides in ${esc(t.name)} in 2027</h2>
      <p class="mute">From the 2027 calendar. Dates marked projected follow last year's weekend; check the organizer.</p>
      <ul class="rows">
${cal.map((e) => `        <li><a href="/events/2027/${e.start ? ["january","february","march","april","may","june","july","august","september","october","november","december"][+e.start.slice(5, 7) - 1] : "date-tba"}/#${attr(e.slug)}"><span class="row-name">${esc(e.name)}</span><span class="row-meta">${esc(e.end && e.end !== e.start ? fmtRange(e.start, e.end) : fmtDate(e.start, { weekday: undefined }))}${e.date_status === "projected" ? " (projected)" : ""} &middot; ${esc(e.category)}${e.cause ? ` &middot; ${esc(e.cause)}` : ""}</span></a></li>`).join("\n")}
      </ul>
      <p class="town-more"><a href="/events/2027/">The whole 2027 calendar &rarr;</a></p>
    </section>` : ""}

    ${t.clubs && t.clubs.length ? `<section aria-labelledby="clubs-h"><h2 id="clubs-h">Clubs and collectives in ${esc(t.name)}</h2>
      <ol class="places">${t.clubs.map((c, i) => `<li class="place">
        <h3>${c.url ? `<a href="${attr(c.url)}" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</h3>
        ${focusChips(c.inclusive_focus)}
        ${c.note ? `<p>${rich(c.note, `${W}.clubs[${i}].note`)}</p>` : ""}
        ${rideLine(c, `${W}.clubs[${i}]`, "In the directory")}
      </li>`).join("")}</ol>
    </section>` : ""}

    ${explain ? fold(`How ${esc(t.name)} rides: the zones, getting here`, explain, "town-about") : ""}
    ${weatherBlock(t)}
    <p class="tg-ready"><b>Get the bike ready.</b> ${townReady(t)}</p>
    ${t.faq && t.faq.length ? `<section class="faq"><h2>Questions about cycling in ${esc(t.name)}</h2>${t.faq.map((f, i) => `<details><summary>${esc(plain(f.q, W))}</summary><p>${rich(f.a, `${W}.faq[${i}]`)}</p></details>`).join("")}</section>` : ""}
    ${moreFacts(t)}
    ${sourcesList(t.sources)}
    ${affiliateNote(t)}
    <p class="verified">Checked ${esc(fmtDate(t.verified || TODAY, { weekday: undefined }))}. Businesses open and close. Call before you count on anyone.</p>
${BLOCKS.REPORT({ thing: "place", name: t.name, kind: "changed", compact: true, id: "fix" })}
  </article>
  <p class="back"><a href="/towns/">All towns</a> &middot; <a href="/events/state/${t.state_slug}/">${esc(t.state)}</a></p>
`;
  return head({ title, description, url: t.url, ld: [ld, crumbs.ld, pageLd].concat(faqLd ? [faqLd] : []) }) + body + foot();
}
// the rest of the old fact box, folded at the foot (Pass 22: the top box keeps the four a visitor plans by)
function moreFacts(t) {
  const rows = [
    ["Population", t.population ? esc(t.population) : null],
    ["Time zone", esc(t.timezone.replace(/_/g, " "))],
    ["Official site", t.official_url ? `<a href="${attr(t.official_url)}" rel="noopener">${esc(domain(t.official_url))}</a>` : null],
    ["Visitor info", t.visitor_url ? `<a href="${attr(t.visitor_url)}" rel="noopener">${esc(domain(t.visitor_url))}</a>` : null],
  ];
  return fold(`${esc(t.name)}: the town`, facts(rows), "town-more-facts");
}

// Affiliate links (travel_links[].kind === "affiliate") get the disclosure printed by the
// build, once, on every page of the town that carries them. Nobody pays to be listed.
function hasAffiliate(t) { return (t.travel_links || []).some((l) => l.kind === "affiliate"); }
function affiliateNote(t) {
  return hasAffiliate(t) ? `<p class="verified">Some booking links on these pages pay Cycle for Change a small commission at no cost to you. That money goes to the orgs I ride for. It never decides who's listed.</p>` : "";
}
const affiliateUrls = (t) => new Set((t.travel_links || []).filter((l) => l.kind === "affiliate").map((l) => l.url));
const outLink = (t, url, text) => `<a href="${attr(url)}" rel="${affiliateUrls(t).has(url) ? "sponsored noopener" : "noopener"}">${text}</a>`;

// ——— Pass 35 (Oct 6, 2026): the listing card ——————————————————————————————————
// Robert, on his phone: the town pages were "extremely wordy" and need "custom graphics and icons and
// buttons so that people find it easier to get what they need." A listing is a card now: its mark, the
// name, one short line, what it does as icon chips, where and when as icon facts, and real buttons (the
// phone number, Directions, Website, Book). The scout's full note sits one tap away under "More".
// `line` (optional, any listing) replaces the first sentence as the short line. `home_shop: true` puts a
// shop first with a "My home shop" plate — one shop on the whole site, Robert's (Bicycle Haüs).
const SVC_ORDER = ["repair", "same-day", "rental", "fitting", "builds", "parts", "suspension", "ship-to-shop", "box-storage", "box-rental", "diy", "shop-rides", "coffee"];
const SVC = {
  repair: ["fix", "Repairs"], "same-day": ["fast", "Same-day fixes"], fitting: ["fit", "Bike fits"], builds: ["build", "Custom builds"],
  parts: ["gear", "Parts"], suspension: ["mtb", "Suspension"], "ship-to-shop": ["box", "Takes shipped bikes"],
  "box-storage": ["box", "Stores bike boxes"], "box-rental": ["box", "Rents bike boxes"], diy: ["fix", "DIY stands"],
  "shop-rides": ["riders", "Shop rides"], coffee: ["social", "Coffee"],
};
const RENT_KIND = { "rental-road": "road", "rental-gravel": "gravel", "rental-mtb": "MTB", "rental-ebike": "e-bike" };
function serviceChips(list) {
  const have = new Set(list || []);
  const kinds = Object.keys(RENT_KIND).filter((k) => have.has(k)).map((k) => RENT_KIND[k]);
  return SVC_ORDER.flatMap((s) => {
    if (s === "rental") return have.has("rental") || kinds.length ? [["key", kinds.length ? `Rentals: ${kinds.join(", ")}` : "Rentals"]] : [];
    return have.has(s) && SVC[s] ? [SVC[s]] : [];
  });
}
const CARD_MARK = { bike_shops: "fix", coffee: "social", hotels: "sleep", restaurants: "eat", culture: "town" };
const CULTURE_MARK = { "record-store": "live", bookstore: "journal", gallery: "pick", museum: "founded", bar: "social", "queer-owned": "lgbtq", venue: "live", market: "eat", other: "town" };
const NAV_MARK = { routes: "road", coffee: "social", "bike-shops": "fix", hotels: "sleep", restaurants: "eat", culture: "town", "bring-your-bike": "airport" };
const NAV_LABEL = { routes: "Routes", coffee: "Coffee", "bike-shops": "Bike shops", hotels: "Hotels", restaurants: "Food", culture: "Off the bike", "bring-your-bike": "Bring the bike" };

// Never split inside a {ride:…} token, after an abbreviation or an initial, or before a lowercase word.
// "What do you need?" — a row of toggle buttons over the cards (events.js wires them; hidden without JS).
// Only filters that leave some cards and hide some; only when there are two or more of them.
const rents = (it) => (it.services || []).some((s) => /^rental/.test(s));
const hasSvc = (s) => (it) => (it.services || []).includes(s);
const CULTURE_PLURAL = { "record-store": "Records", bookstore: "Books", gallery: "Galleries", museum: "Museums", bar: "Bars", venue: "Music", market: "Markets" };
const FILTERS = {
  bike_shops: [["repair", "fix", "Repairs", hasSvc("repair")], ["same-day", "fast", "Same day", hasSvc("same-day")], ["rental", "key", "Rentals", rents],
    ["fitting", "fit", "Bike fits", hasSvc("fitting")], ["ship-to-shop", "box", "Shipped bikes", hasSvc("ship-to-shop")], ["shop-rides", "riders", "Shop rides", hasSvc("shop-rides")]],
  routes: [["road", "road", "Road", (x) => x.type === "road"], ["gravel", "gravel", "Gravel", (x) => x.type === "gravel"], ["mtb", "mtb", "Mountain bike", (x) => x.type === "mtb"],
    ["climb", "climb", "Climbs", (x) => x.type === "climb"], ["path", "open-streets", "Paths", (x) => x.type === "path"]],
  culture: Object.keys(CULTURE_MARK).filter((k) => k !== "other").map((k) => [k, CULTURE_MARK[k], k === "queer-owned" ? "Queer-owned" : CULTURE_PLURAL[k], (x) => x.kind === k]),
};
const filterKeys = (key, it) => (FILTERS[key] || []).filter(([, , , test]) => test(it)).map(([k]) => k);
function filterRow(key, items) {
  const defs = (FILTERS[key] || []).map(([k, m, l, test]) => [k, m, l, items.filter(test).length]).filter(([, , , n]) => n > 0 && n < items.length);
  if (defs.length < 2 || items.length < 4) return "";
  return `<div class="place-filter" data-place-filter hidden>
      <p class="place-filter-q">What do you need?</p>
      <div class="place-filter-btns" role="group" aria-label="Show only">${defs.map(([k, m, l, n]) => `<button type="button" class="pfil" data-f="${k}" aria-pressed="false">${mark(m, "mk")}<span>${esc(l)}</span><span class="pfil-n">${n}</span></button>`).join("")}</div>
      <p class="place-filter-note" aria-live="polite"></p>
    </div>`;
}

// The first sentence (or clause before a semicolon) is the card's line; the rest goes under "More".
const LEAD_MAX = 150;
const ABBR_END = /(?:\b(?:Ave|St|Dr|Rd|Blvd|Hwy|Mt|Mtn|No|Ste|Jr|Sr|vs|approx|Ln|Pkwy|Ct|Pl|Fwy|Sq|Co|Inc|Ft|Mr|Ms|Dr)|\b[A-Z]|a\.m|p\.m|U\.S|e\.g|i\.e)\.$/;
const capFirst = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
function splitLead(text) {
  const s = String(text || "").trim();
  if (!s) return ["", ""];
  const toks = [...s.matchAll(RIDE_TOKEN)].map((m) => [m.index, m.index + m[0].length]);
  const re = /[.;](\s+)/g;
  let m;
  while ((m = re.exec(s))) {
    const i = m.index;
    if (toks.some(([a, b]) => i >= a && i < b)) continue;
    const next = s[i + 1 + m[1].length] || "";
    if (s[i] === "." && (ABBR_END.test(s.slice(Math.max(0, i - 8), i + 1)) || !/[A-Z0-9“"(]/.test(next))) continue;
    const lead = s.slice(0, i).trim();
    if (lead.length > LEAD_MAX) break;
    return [/[.!?]["”’)]?$/.test(lead) ? lead : lead + ".", capFirst(s.slice(i + 1).trim())];
  }
  return s.length <= LEAD_MAX ? [s, ""] : ["", s];
}
const mapsHref = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
function pbtn(href, icon, label, o = {}) {
  return `<a class="pbtn${o.ink ? " pbtn--ink" : ""}" href="${attr(href)}"${o.rel ? ` rel="${o.rel}"` : ""}${o.aria ? ` aria-label="${attr(o.aria)}"` : ""}>${mark(icon, "mk")}<span>${esc(label)}</span></a>`;
}
function factList(rows) {
  const r = rows.filter(Boolean);
  return r.length ? `<ul class="place-facts">${r.map(([m, html]) => `<li>${mark(m, "mk")}<span>${html}</span></li>`).join("")}</ul>` : "";
}
const chipList = (chips) => chips.length ? `<ul class="place-chips">${chips.map(([m, l]) => `<li>${mark(m, "mk")}${esc(l)}</li>`).join("")}</ul>` : "";
const moreFold = (label, html) => html ? `<details class="place-more"><summary>${label}</summary><div class="place-more-body">${html}</div></details>` : "";
// A long paragraph: its first sentence shows, the rest is one tap away.
function leadFold(text, where, label) {
  if (!text) return "";
  const [lead, rest] = splitLead(text);
  return `${lead ? `<p class="place-line">${rich(lead, where)}</p>` : ""}${moreFold(label || "Read the rest", rest ? `<p>${rich(rest, where)}</p>` : "")}`;
}
const rideFact = (html) => html ? html.replace('<p class="place-meta ride-line">', `<p class="place-meta ride-line">${mark("riders", "mk")}<span>`).replace(/<\/p>$/, "</span></p>") : "";

function placeCard(t, r, it, i) {
  const where = `towns/${t.id}.${r.key}[${i}]`;
  const [lead, rest] = it.line ? [it.line, it.note || ""] : splitLead(it.note);
  const icon = r.key === "culture" ? (CULTURE_MARK[it.kind] || "town") : CARD_MARK[r.key];
  const chips = [
    ...(r.key === "bike_shops" ? serviceChips(it.services) : []),
    ...(it.ride_out ? [["riders", "A group ride starts here"]] : []),
    ...(it.cuisine ? [["eat", it.cuisine]] : []),
    ...(r.key === "culture" && CULTURE_LABEL[it.kind] ? [[CULTURE_MARK[it.kind] || "town", CULTURE_LABEL[it.kind]]] : []),
  ];
  const facts = factList([
    it.address ? ["town", esc(it.address)] : null,
    it.hours_hint ? ["clock", esc(it.hours_hint)] : null,
    it.price_hint ? ["cost", esc(it.price_hint)] : null,
    r.key === "hotels" ? ["road", `<b>Bike:</b> ${it.bike_policy ? rich(it.bike_policy, `${where}.bike_policy`) : "No stated policy. Ask when you book."}`]
      : it.bike_policy ? ["road", `<b>Bike:</b> ${rich(it.bike_policy, `${where}.bike_policy`)}`] : null,
  ]);
  // Oct 8, 2026: a shop's own ride (its host is the shop) is "The shop ride", not a "Nearby ride"
  const ownRides = r.key === "bike_shops" ? entryRides(it).filter((s) => { const x = RIDE_BY_SLUG.get(s); return x && x.host && x.host.name === it.name; }) : [];
  const own = ownRides.length && ownRides.length === entryRides(it).length;
  const ride = rideFact(rideLine(it, where, r.key === "coffee" ? "The ride from here" : own ? (ownRides.length === 1 ? "The shop ride" : "Shop rides") : "Nearby ride"));
  const btns = [
    it.booking_url ? pbtn(it.booking_url, "date", "Book", { rel: affiliateUrls(t).has(it.booking_url) ? "sponsored noopener" : "noopener", aria: `Book ${it.name}` }) : "",
    it.phone ? pbtn(telHref(it.phone), "call", it.phone, { aria: `Call ${it.name}, ${it.phone}` }) : "",
    it.address ? pbtn(mapsHref(`${it.name}, ${it.address}`), "locate", "Directions", { rel: "noopener", aria: `Directions to ${it.name}` }) : "",
    it.url ? pbtn(it.url, "globe", "Website", { rel: "noopener", aria: `${it.name}, website` }) : "",
  ].join("");
  const f = filterKeys(r.key, it);
  const leadHtml = !lead ? "" : it.home_shop && it.line ? `<p class="place-line place-line--home">“${rich(lead, where)}” <span class="place-by">Robert</span></p>` : `<p class="place-line">${rich(lead, where)}</p>`;
  return `<li class="place place--card${it.home_shop ? " place--home" : ""}"${f.length ? ` data-f="${f.join(" ")}"` : ""}>
        <div class="place-head">${mark(icon, "mk place-mk")}<div class="place-name"><h3>${it.url ? `<a href="${attr(it.url)}" rel="noopener">${esc(it.name)}</a>` : esc(it.name)}</h3>${it.home_shop ? `<span class="place-badge">My home shop</span>` : ""}</div></div>
        ${leadHtml}
        ${chipList(chips)}
        ${facts}
        ${ride}
        ${btns ? `<div class="place-btns">${btns}</div>` : ""}
        ${moreFold(`More<span class="visually-hidden"> about ${esc(it.name)}</span>`, rest ? `<p>${rich(rest, where)}</p>` : "")}
      </li>`;
}

// Nov 16, 2026 (the Ojai search pass, research/towns/ojai-ca/seo.md): a list page's title, h1 and description say what
// its own listings say. Search Console's read: the specific question ranks ("hotels with complimentary bicycles for
// guests", position 1), the plain one doesn't ("bike shops tucson", 40–99). Every count and name comes from the data.
const LENDS = /complimentary (linus )?(bicycle|bike)|loaner bike|bikes? (for|to) (its |their )?guests|free bikes|bicycles, locks/i;
const listNames = (items, n) => { const a = items.slice(0, n).map((x) => x.name); return a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0] || ""; };
const rentCount = (items) => items.filter(rents).length;
const shopPrep = TOWNS.shopPrep; // "in" or "near": scripts/towns.js
const num = (n) => ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"][n] || String(n);
function hotelDesc(t, items) {
  const n = items.filter((h) => LENDS.test([h.note, h.description, h.line, h.bike_policy].filter(Boolean).join(" "))).length;
  if (n) return `Hotels in ${t.name} for cyclists. ${num(n)} ${n === 1 ? "says it lends" : "say they lend"} bikes to guests, in ${n === 1 ? "its" : "their"} own words. ${items.length} listed.`;
  // Dec 29, 2026 (tune-up): a page with no lender used the intro line, which names no hotel. Name the first three, like coffee and
  // restaurants; the bike policy is only ever the hotel's own (a null policy shows nothing), so the line says "where it posts one".
  const named = items.filter((x) => !x.home_shop);
  const tail = ` ${items.length} listed, with each one's bike policy where it posts one.`;
  for (let k = Math.min(3, named.length); k >= 1; k--) {
    const d = `Hotels in ${t.name} for cyclists: ${listNames(named, k)}.${tail}`;
    if (d.length <= 158) return d;
  }
  return null;
}
// A listing the site carries but never leads with (Robert, Oct 16, 2026) stays out of the description's three names.
const QUIET = /regroup/i;
function coffeeDesc(t, items) {
  const named = items.filter((x) => !QUIET.test(x.name));
  return named.length ? `Coffee in ${t.name} for cyclists: ${listNames(named, 3)}. ${items.length} listed, with hours.` : null;
}
// Restaurants name the first three, like coffee (Dec 8, 2026: San Francisco's page was seen 35 times at position 7 with no clicks).
function eatDesc(t, items) {
  const named = items.filter((x) => !QUIET.test(x.name));
  return named.length ? `Where to eat in ${t.name} before and after a ride: ${listNames(named, 3)}. ${items.length} listed.` : null;
}
function shopDesc(t, items) {
  const r = rentCount(items), fix = items.filter((x) => (x.services || []).includes("repair")).length;
  if (!items.length) return null;
  // Dec 29, 2026 (tune-up): "bike shop tucson" and "best bike shops tucson" sat at 9–15 with no clicks on a description that named
  // no shop. Name the first three (Bicycle Haüs, the home shop, never leads a description: it is a credit, not a co-brand).
  const named = items.filter((x) => !x.home_shop);
  const tail = ` ${fix} do repairs${r ? `, ${r} rent bikes` : ""}. Hours and phone for each.`;
  for (let k = Math.min(3, named.length); k >= 0; k--) {
    const d = `Bike shops ${shopPrep(t)} ${t.name}${k ? `: ${listNames(named, k)}.` : "."}${tail}`;
    if (d.length <= 158) return d;
  }
  return `Bike shops ${shopPrep(t)} ${t.name}: ${fix} do repairs${r ? `, ${r} rent bikes` : ""}. Hours, phone and what each one does.`;
}
const CULTURE_WORDS = { "record-store": "record stores", bookstore: "bookshops", gallery: "galleries", museum: "museums", bar: "bars", venue: "venues", market: "markets" };
function cultureTail(items) {
  const kinds = [];
  for (const it of items) { const w = CULTURE_WORDS[it.kind]; if (w && !kinds.includes(w)) kinds.push(w); }
  return kinds.length >= 2 ? `: ${kinds.slice(0, 3).join(", ")}` : "";
}

const RESOURCE = {
  hotels: { key: "hotels", seg: "hotels", always: true, h: (t) => `Hotels in ${t.name} for cyclists`, desc: hotelDesc, title: (t) => `Hotels in ${t.name}, ${t.state_code} for cyclists`, type: "LodgingBusiness", verb: "stay", intro: (t) => `Where to sleep in ${t.name} when you're here to ride. Book early for event weekends.` },
  restaurants: { key: "restaurants", seg: "restaurants", always: true, h: (t) => `Restaurants in ${t.name} for cyclists`, desc: eatDesc, title: (t) => `Restaurants in ${t.name}, ${t.state_code} for cyclists`, type: "Restaurant", verb: "eat", intro: (t) => `Where to eat in ${t.name} the night before and the afternoon after. Real food, open when you need it.` },
  "bike-shops": { key: "bike_shops", seg: "bike-shops", always: true, h: (t) => `Bike shops ${shopPrep(t)} ${t.name}: repairs, parts, rentals`, title: (t) => { const n = (t.bike_shops || []).length; return rentCount(t.bike_shops || []) ? `Bike shops ${shopPrep(t)} ${t.name}, ${t.state_code}: ${n} shops, repairs and rentals` : `Bike shops ${shopPrep(t)} ${t.name}, ${t.state_code}: ${n} shops for repairs`; }, desc: shopDesc, type: "BikeStore", verb: "fix", intro: (t) => `Repairs, rentals and fits ${shopPrep(t)} ${t.name}. Call ahead on event weekends.` },
  coffee: { key: "coffee", seg: "coffee", h: (t) => `Coffee in ${t.name} for cyclists`, desc: coffeeDesc, title: (t) => `Coffee in ${t.name}, ${t.state_code} for cyclists`, type: "CafeOrCoffeeShop", verb: "coffee", intro: (t) => `Where riders in ${t.name} start the day and finish the ride.` },
  culture: { key: "culture", seg: "culture", h: (t) => `${t.name} off the bike${cultureTail(t.culture || [])}`, title: (t) => `${t.name}, ${t.state_code} off the bike`, type: "LocalBusiness", verb: "off the bike", intro: (t) => `What to do in ${t.name} with the afternoon after the ride.` },
  routes: { key: "routes", seg: "routes", h: (t) => `Bike routes in ${t.name}`, title: (t) => `Bike routes in ${t.name}, ${t.state_code}`, verb: "ride", intro: (t) => `The rides locals in ${t.name} actually do, each with a route you can load.` },
  "bring-your-bike": { key: "bring_your_bike", seg: "bring-your-bike", h: (t) => `Should you bring your bike to ${t.name}?`, title: (t) => `Should you bring your bike to ${t.name}, ${t.state_code}?`, verb: "bring the bike", intro: (t) => `` },
};

const FOCUS_LABEL = { lgbtq: "LGBTQ+", "no-drop": "No-drop", beginner: "Beginner friendly", "women-trans-femme": "Women / trans / femme", bipoc: "BIPOC", family: "Family", gravel: "Gravel" };
const focusChips = (list) => list && list.length ? `<p class="place-tags">${list.map((s) => `<span><a href="/rides/${attr(s)}/">${esc(FOCUS_LABEL[s] || s)}</a></span>`).join("")}</p>` : "";
const CULTURE_LABEL = { "record-store": "Record store", bookstore: "Bookstore", gallery: "Gallery", museum: "Museum", bar: "Bar", "queer-owned": "Queer-owned", venue: "Venue", market: "Market", other: "" };
const CULTURE_TYPE = { "record-store": "MusicStore", bookstore: "BookStore", gallery: "ArtGallery", museum: "Museum", bar: "BarOrPub", venue: "EventVenue", market: "LocalBusiness", "queer-owned": "LocalBusiness", other: "LocalBusiness" };

function resourcePage(t, r) {
  const raw = t[r.key] || [];
  // the home shop (one on the site) goes first; everything else keeps the guide's order
  const items = raw.slice().sort((a, b) => (b.home_shop ? 1 : 0) - (a.home_shop ? 1 : 0));
  const url = `${t.url}${r.seg}/`;
  const title = r.title(t);
  const description = truncate((r.desc && r.desc(t, items)) || `${r.intro(t)} ${items.length} listed.`, 155);
  const crumbs = breadcrumb([{ name: "Towns", url: "/towns/" }, { name: t.name, url: t.url }, { name: r.h(t), url }]);
  const ld = stripUndef({
    "@context": "https://schema.org", "@type": "ItemList", name: r.h(t), url: SITE + url, numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": r.key === "culture" ? (CULTURE_TYPE[it.kind] || "LocalBusiness") : r.type, name: it.name, url: it.url || undefined, telephone: it.phone || undefined,
        address: it.address ? { "@type": "PostalAddress", streetAddress: it.address, addressLocality: t.name, addressRegion: t.state_code, addressCountry: "US" } : undefined,
        servesCuisine: it.cuisine || undefined, priceRange: it.price_hint || undefined,
      },
    })),
  });
  const body = `
  ${crumbs.html}
  <article class="resource">
    ${guideStrip(t, r)}
    <p class="eyebrow"><a href="${t.url}">${esc(t.name)}, ${esc(t.state)}</a> &middot; ${esc(r.verb)}</p>
    <h1>${esc(r.h(t))}</h1>
    <p class="lede">${esc(r.intro(t))}</p>
    ${items.length ? `<p class="list-n" aria-hidden="true"><b class="num">${items.length}</b></p>` : ""}
    ${t.events.length || t.through.length ? `<p class="for-events">For: ${[...t.events, ...t.through].map((e) => `<a href="${e.url}">${esc(e.name)}</a>`).join(", ")}.</p>` : ""}
    <h2 class="visually-hidden">${esc(r.h(t))}, listed</h2>
    ${r.key === "hotels" && items.length ? `<p class="for-events">${esc(TOWNS.hotelLine(t))}.</p>` : ""}
    ${filterRow(r.key, items)}
    ${items.length ? `<ol class="places places--cards">${items.map((it) => placeCard(t, r, it, raw.indexOf(it))).join("")}</ol>` : `<p>Nothing listed yet for ${esc(t.name)}. Check the <a href="${attr(t.visitor_url || t.official_url || "#")}" rel="noopener">local visitor site</a>.</p>`}
${r.key === "bike_shops" ? `    <p class="tg-ready"><b>Before you go in.</b> What a shop can fix in an hour, and what you can: <a href="${G.truing[0]}">${esc(G.truing[1])}</a> &middot; <a href="${G.hubs[0]}">${esc(G.hubs[1])}</a> &middot; <a href="${G.flats[0]}">${esc(G.flats[1])}</a>.</p>\n` : ""}${r.key === "bring_your_bike" ? `    <p class="tg-ready"><b>After the flight.</b> A case takes a knock; check the wheels before the first ride: <a href="${G.truing[0]}">${esc(G.truing[1])}</a> &middot; <a href="${G.hubs[0]}">${esc(G.hubs[1])}</a> &middot; <a href="${G.feel[0]}">${esc(G.feel[1])}</a>.</p>\n` : ""}    ${resourceNav(t, r)}
    ${affiliateNote(t)}
    <p class="verified">Checked ${esc(fmtDate(t.verified || TODAY, { weekday: undefined }))}. No paid placements. Businesses open and close; call before you count on anyone.</p>
${BLOCKS.REPORT({ thing: "place", name: `${r.h(t)}`, kind: "changed", compact: true, id: "fix" })}
  </article>
  <p class="back"><a href="${t.url}">Back to ${esc(t.name)}</a></p>
`;
  return head({ title, description, url, ld: [ld, crumbs.ld] }) + body + foot();
}

// Dec 3, 2026 (the navigation pass): every page of a guide opens on the whole guide, one row, so a
// visitor hops from food to hotels without scrolling to the foot of the page. The page they're on is marked.
function guideStrip(t, r) {
  const cur = (seg) => (r && r.seg === seg ? ' aria-current="page"' : "");
  return `<nav class="tg-strip" aria-label="${attr(`The ${t.name} guide`)}"><a href="${t.url}"${r ? "" : ' aria-current="page"'}>${esc(t.name)}</a>${guidePages(t).map((x) => { const n = count(t, x); return `<a href="${t.url}${x.seg}/"${cur(x.seg)}>${esc(NAV_LABEL[x.seg] || x.h(t))}${n ? ` <b class="num">${n}</b>` : ""}</a>`; }).join("")}</nav>`;
}

// Pass 35: the other pages of the guide as icon tiles, not a row of mono text links
function resourceNav(t, r) {
  return `<nav class="res-jump" aria-label="More of the ${attr(t.name)} guide">
      ${guidePages(t).filter((x) => x.seg !== r.seg).map((x) => `<a href="${t.url}${x.seg}/">${mark(NAV_MARK[x.seg] || "town", "mk")}<span>${esc(NAV_LABEL[x.seg] || x.h(t))}</span></a>`).join("")}
      <a href="${t.url}">${mark("town", "mk")}<span>All of ${esc(t.name)}</span></a>
    </nav>`;
}

// ——— routes page ——————————————————————————————————————————————————————————
const ROUTE_LABEL = { road: "Road", gravel: "Gravel", mtb: "Mountain bike", path: "Path", climb: "Climb" };
const ROUTE_MARK = { road: "road", gravel: "gravel", mtb: "mtb", path: "open-streets", climb: "climb" };
const DIFF_LABEL = { easy: "Easy", moderate: "Moderate", hard: "Hard", epic: "Epic" };
const LINK_LABEL = { rwgps: "RideWithGPS", strava: "Strava", komoot: "Komoot", gpx: "GPX", other: "Route page" };
const SHORT = 200;   // a water or hazards line longer than this shows its first sentence; the rest folds
function routesPage(t) {
  const r = RESOURCE.routes;
  const items = t.routes || [];
  const url = `${t.url}routes/`;
  const title = r.title(t);
  const description = truncate(`${items.length} bike routes in ${t.name}: ${items.map((x) => x.name).join(", ")}. Miles, climbing, where each starts, water, hazards, and a map link for every one.`, 155);
  const crumbs = breadcrumb([{ name: "Towns", url: "/towns/" }, { name: t.name, url: t.url }, { name: r.h(t), url }]);
  const firstLink = (x) => x.links ? Object.keys(LINK_LABEL).map((k) => x.links[k]).find(Boolean) : null;
  const ld = stripUndef({
    "@context": "https://schema.org", "@type": "ItemList", name: r.h(t), url: SITE + url, numberOfItems: items.length,
    itemListElement: items.map((x, i) => ({
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": "Trip", name: x.name, description: x.description ? plain(x.description, `towns/${t.id}.routes`) : undefined, url: firstLink(x) || undefined,
        itinerary: x.start && x.start.lat != null ? { "@type": "Place", name: x.start.name || undefined, address: x.start.address || undefined, geo: { "@type": "GeoCoordinates", latitude: x.start.lat, longitude: x.start.lon } } : undefined,
      },
    })),
  });
  const num = (n) => Number(n).toLocaleString("en-US");
  const card = (x, i) => {
    const where = `towns/${t.id}.routes[${i}]`;
    const [lead, rest] = x.line ? [x.line, x.description || ""] : splitLead(x.description);
    const short = (s) => { if (!s || s.length <= SHORT) return [s || "", ""]; const [a, b] = splitLead(s); return a ? [a, b] : ["", s]; };
    const [water, waterMore] = short(x.water);
    const [watch, watchMore] = short(x.hazards);
    const startText = x.start && (x.start.name || x.start.address) ? [x.start.name, x.start.address].filter(Boolean).join(", ") : "";
    const startQ = x.start ? (x.start.lat != null ? `${x.start.lat},${x.start.lon}` : startText) : "";
    const chips = [
      x.type ? [ROUTE_MARK[x.type] || "road", ROUTE_LABEL[x.type]] : null,
      x.miles != null ? ["distance", `${num(x.miles)} mi`] : null,
      x.elevation_gain_ft != null ? ["climb", `${num(x.elevation_gain_ft)} ft up`] : null,
      x.difficulty ? ["effort", DIFF_LABEL[x.difficulty] || x.difficulty] : null,
    ].filter(Boolean);
    const links = Object.keys(LINK_LABEL).filter((k) => x.links && x.links[k]);
    const btns = [
      ...links.map((k, j) => pbtn(x.links[k], j === 0 ? "start" : "globe", j === 0 && k !== "other" ? `Route on ${LINK_LABEL[k]}` : LINK_LABEL[k], { rel: "noopener", aria: `${x.name} on ${LINK_LABEL[k]}` })),
      startQ ? pbtn(mapsHref(startQ), "locate", "To the start", { rel: "noopener", aria: `Directions to the start of ${x.name}` }) : "",
    ].join("");
    const more = [
      rest ? `<p>${rich(rest, where)}</p>` : "",
      x.surface ? `<p><b>Surface:</b> ${esc(x.surface)}</p>` : "",
      waterMore ? `<p><b>Water:</b> ${rich(waterMore, where)}</p>` : "",
      watchMore ? `<p><b>Watch:</b> ${rich(watchMore, where)}</p>` : "",
    ].join("");
    return `<li class="place place--card" data-f="${filterKeys("routes", x).join(" ")}">
        <div class="place-head">${mark(ROUTE_MARK[x.type] || "road", "mk place-mk")}<div class="place-name"><h3>${esc(x.name)}</h3></div></div>
        ${lead ? `<p class="place-line">${rich(lead, where)}</p>` : ""}
        ${chipList(chips)}
        ${factList([
          startText ? ["start", `<b>Start:</b> ${esc(startText)}`] : null,
          water ? ["bottle", `<b>Water:</b> ${rich(water, where)}`] : null,
          watch ? ["watch", `<b>Watch:</b> ${rich(watch, where)}`] : null,
        ])}
        ${rideFact(rideLine(x, where, "Ride it with the group"))}
        ${btns ? `<div class="place-btns">${btns}</div>` : ""}
        ${moreFold(`More<span class="visually-hidden"> about ${esc(x.name)}</span>`, more)}
      </li>`;
  };
  const body = `
  ${crumbs.html}
  <article class="resource routes">
    ${guideStrip(t, r)}
    <p class="eyebrow"><a href="${t.url}">${esc(t.name)}, ${esc(t.state)}</a> &middot; ride</p>
    <h1>${esc(r.h(t))}</h1>
    <p class="lede">${esc(r.intro(t))}</p>
    ${t.best_months ? (() => { const [a, b] = splitLead(t.best_months); return `<p class="for-events">${mark("sun", "mk mk--inline")}<span><b>Best months:</b> ${esc(a || t.best_months)}</span></p>${a && b ? moreFold("More on when to ride", `<p>${esc(b)}</p>`) : ""}`; })() : ""}
    <h2 class="visually-hidden">Bike routes in ${esc(t.name)}, listed</h2>
    ${filterRow("routes", items)}
    ${items.length ? `<ol class="places places--cards">${items.map(card).join("")}</ol>` : `<p>No routes listed yet for ${esc(t.name)}.</p>`}
    ${resourceNav(t, r)}
    <p class="verified">Checked ${esc(fmtDate(t.verified || TODAY, { weekday: undefined }))}. Roads close, trails wash out, and the numbers are the route page's. Ride your own ride.</p>
${BLOCKS.REPORT({ thing: "place", name: `Routes in ${t.name}`, kind: "changed", compact: true, id: "fix" })}
  </article>
  <p class="back"><a href="${t.url}">Back to ${esc(t.name)}</a></p>
`;
  return head({ title, description, url, ld: [ld, crumbs.ld] }) + body + foot();
}

// ——— bring-your-bike page ————————————————————————————————————————————————
// Pass 35: five doors up top (fly, ship, rent, get around, the rules), each section one line with the
// rest folded, airports and shops as cards with their buttons.
function bringYourBikePage(t) {
  const r = RESOURCE["bring-your-bike"];
  const b = t.bring_your_bike;
  const url = `${t.url}bring-your-bike/`;
  const title = r.title(t);
  const description = truncate(plain(b.summary), 155);
  const crumbs = breadcrumb([{ name: "Towns", url: "/towns/" }, { name: t.name, url: t.url }, { name: r.h(t), url }]);
  const pageLd = {
    "@context": "https://schema.org", "@type": "WebPage", url: SITE + url, name: title, description,
    dateModified: t.verified || TODAY,
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".lede"] },
    publisher: { "@type": "Organization", name: "Cycle for Change", url: SITE + "/" },
    author: { "@type": "Person", name: "Robert Castan" },
  };
  const W = `towns/${t.id}.bring_your_bike`;
  const shopCards = (list, label) => list && list.length ? `<ol class="places places--cards places--mini">${list.map((s) => {
    const [lead, rest] = splitLead(s.note);
    const btns = [
      s.phone ? pbtn(telHref(s.phone), "call", s.phone, { aria: `Call ${s.name}, ${s.phone}` }) : "",
      s.url ? pbtn(s.url, "globe", "Website", { rel: "noopener", aria: `${s.name}, website` }) : "",
    ].join("");
    return `<li class="place place--card">
        <div class="place-head">${mark(label, "mk place-mk")}<div class="place-name"><h3>${s.url ? `<a href="${attr(s.url)}" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}</h3></div></div>
        ${lead ? `<p class="place-line">${rich(lead, W)}</p>` : ""}
        ${btns ? `<div class="place-btns">${btns}</div>` : ""}
        ${moreFold(`More<span class="visually-hidden"> about ${esc(s.name)}</span>`, rest ? `<p>${rich(rest, W)}</p>` : "")}
      </li>`;
  }).join("")}</ol>` : "";
  const fly = b.fly || {}, ship = b.ship || {}, rent = b.rent || {}, go = b.get_around || {};
  const hasFly = fly.airports && fly.airports.length;
  const hasShip = ship.note || (ship.shops && ship.shops.length);
  const hasRent = rent.note || (rent.shops && rent.shops.length);
  const hasGo = go.note || go.transit_bike_rules || (go.bike_share && go.bike_share.name);
  const doors = [
    hasFly ? ["fly", "airport", "Fly it"] : null,
    hasShip ? ["ship", "box", "Ship it"] : null,
    hasRent ? ["rent", "key", "Rent one"] : null,
    hasGo ? ["around", "locate", "Get around"] : null,
    b.rules_and_safety ? ["rules", "watch", "The rules"] : null,
  ].filter(Boolean);
  const h2 = (id, m, text) => `<h2 id="${id}-h">${mark(m, "mk mk--h2")}${text}</h2>`;
  const body = `
  ${crumbs.html}
  <article class="resource byb">
    ${guideStrip(t, r)}
    <p class="eyebrow"><a href="${t.url}">${esc(t.name)}, ${esc(t.state)}</a> &middot; bring the bike</p>
    <h1>${esc(r.h(t))}</h1>
    ${leadFold(b.summary, W + ".summary", "The short answer, in full")}
    ${doors.length ? `<nav class="res-jump res-jump--doors" aria-label="Jump to">${doors.map(([id, m, l]) => `<a href="#${id}">${mark(m, "mk")}<span>${esc(l)}</span></a>`).join("")}</nav>` : ""}

    ${hasFly ? `<section id="fly" aria-labelledby="fly-h">${h2("fly", "airport", `Flying to ${esc(t.name)} with a bike`)}
      <ol class="places places--cards places--mini">${fly.airports.map((a) => {
        const [lead, rest] = splitLead(a.note);
        return `<li class="place place--card">
        <div class="place-head">${mark("airport", "mk place-mk")}<div class="place-name"><h3>${esc(a.name)}${a.code ? ` (${esc(a.code)})` : ""}</h3></div></div>
        ${chipList(a.miles != null ? [["distance", `${a.miles} mi from ${t.name}`]] : [])}
        ${lead ? `<p class="place-line">${rich(lead, W)}</p>` : ""}
        ${moreFold(`More about ${esc(a.code || a.name)}`, rest ? `<p>${rich(rest, W)}</p>` : "")}
      </li>`; }).join("")}</ol>
      ${fly.airline_note ? `<h3>What the airlines charge</h3>${leadFold(fly.airline_note, W + ".fly", "Airline by airline")}` : ""}
    </section>` : ""}

    ${hasShip ? `<section id="ship" aria-labelledby="ship-h">${h2("ship", "box", `Shipping your bike to ${esc(t.name)}`)}
      ${leadFold(ship.note, W + ".ship", "How shipping works here")}
      ${shopCards(ship.shops, "box")}
    </section>` : ""}

    ${hasRent ? `<section id="rent" aria-labelledby="rent-h">${h2("rent", "key", `Renting a bike ${shopPrep(t)} ${esc(t.name)}`)}
      ${leadFold(rent.note, W + ".rent", "What renting costs and what you get")}
      ${shopCards(rent.shops, "key")}
    </section>` : ""}

    ${hasGo ? `<section id="around" aria-labelledby="around-h">${h2("around", "locate", `Getting around ${esc(t.name)} with a bike`)}
      ${go.car_needed != null ? `<p class="place-line"><b>${go.car_needed ? "You'll want a car." : "You can skip the car."}</b></p>` : ""}
      ${leadFold(go.note, W + ".get_around", "Getting around, in full")}
      ${factList([
        go.transit_bike_rules ? ["road", `<b>Transit:</b> ${rich(splitLead(go.transit_bike_rules)[0] || go.transit_bike_rules, W)}`] : null,
        go.bike_share && go.bike_share.name ? ["key", `<b>Bike share:</b> ${go.bike_share.url ? `<a href="${attr(go.bike_share.url)}" rel="noopener">${esc(go.bike_share.name)}</a>` : esc(go.bike_share.name)}`] : null,
      ])}
      ${moreFold("Transit and bike share, in full", [
        go.transit_bike_rules && splitLead(go.transit_bike_rules)[1] ? `<p><b>Transit:</b> ${rich(go.transit_bike_rules, W)}</p>` : "",
        go.bike_share && go.bike_share.note ? `<p><b>Bike share:</b> ${rich(go.bike_share.note, W)}</p>` : "",
      ].join(""))}
    </section>` : ""}

    ${b.rules_and_safety ? `<section id="rules" aria-labelledby="rules-h">${h2("rules", "watch", `The rules on the road in ${esc(t.state)}`)}${leadFold(b.rules_and_safety, W + ".rules_and_safety", "Every rule, in full")}</section>` : ""}
    ${PH.figure("hood-from-air")}
    ${(t.bike_shops || []).length ? `<p class="town-more"><a href="${t.url}bike-shops/">Every bike shop in ${esc(t.name)} &rarr;</a></p>` : ""}
    ${sourcesList(b.sources)}
    ${resourceNav(t, r)}
    <p class="verified">Checked ${esc(fmtDate(t.verified || TODAY, { weekday: undefined }))}. Airline fees and transit rules change without telling anyone. The date next to each one is the day we read it.</p>
${BLOCKS.REPORT({ thing: "place", name: `Bringing a bike to ${t.name}`, kind: "changed", compact: true, id: "fix" })}
  </article>
  <p class="back"><a href="${t.url}">Back to ${esc(t.name)}</a></p>
`;
  return head({ title, description, url, ld: [pageLd, crumbs.ld] }) + body + foot();
}

// ——— indexes ————————————————————————————————————————————————————————————
function eventsIndex() {
  const url = "/events/";
  const title = "US cycling events: dates, routes, sign-up";
  const description = `Every bike event we have checked, state by state: ${events.length} rides in ${stateList.length} states. Dates, distances, the sign-up link, live weather and a town page.`;
  const upcoming = events.filter((e) => e.next_date && e.next_date >= TODAY).slice(0, 12);
  const ld = {
    "@context": "https://schema.org", "@type": "ItemList", name: "US cycling events", url: SITE + url, numberOfItems: events.length,
    itemListElement: events.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + e.url, name: e.name })),
  };
  const body = `
  <article class="index">
    <p class="eyebrow">${events.length} events &middot; ${stateList.length} states &middot; updated ${esc(fmtDate(TODAY, { weekday: undefined }))}</p>
    <h1>US cycling events directory</h1>
    <p class="lede">The big rides, one page each: the date, the sign-up, the weather, and where to sleep and eat. <a href="/events/2027/">Everything else is on the 2027 calendar.</a></p>

    <section><h2>Coming up</h2>
      ${upcoming.length ? `<ul class="tiles-p tiles-p--events">${upcoming.map((e) => eventCard(e)).join("")}</ul>` : `<p>Dates for the next editions are still being announced. Browse by state below.</p>`}
    </section>
    ${PH.figure("pv-morning-road", { cls: "ph--wide" })}

    <section class="by-state"><h2>Cycling events by state</h2>
      ${stateList.map((s) => `<h3 id="${s.slug}"><a href="/events/state/${s.slug}/">${esc(s.name)}</a> <span class="count">${s.events.length}</span></h3>
      <ul class="rows">${s.events.map((e) => `<li><span class="row-date">${e.next_date ? `<time datetime="${e.next_date}">${esc(fmtDate(e.next_date, { weekday: "short", month: "short" }))}</time>` : esc(e.typical_timing || "TBA")}</span><a href="${e.url}">${esc(e.name)}</a><span class="row-meta">${esc(e.townRef.name)} &middot; ${esc(TYPE_LABEL[e.type] || e.type)}</span></li>`).join("")}</ul>`).join("")}
    </section>

${BLOCKS.BUILT([
      ["Checked", "At the organizer", "Each event page is checked against the organizer's own site and lists its sources."],
      ["Direct", "Sign-up goes to them", "Dates and prices change, so the sign-up link always goes to the organizer, never through us."],
      ["Live", "Weather for the town", "Every event page carries a live forecast for the host town."],
      ["Free", "No paid placement", "Nobody pays to be listed. Town pages list only places we could confirm are open."],
    ], { heading: "How this directory works", fold: true })}
${BLOCKS.REPORT({ thing: "event", compact: true })}
  </article>
`;
  return head({ title, description, url, ld: [ld] }) + body + foot();
}

// Tune-up, Dec 1, 2026: /events/state/texas/ sat at position 35 for "bike rides in texas" and "cycling events texas" with
// one event on it, while the 2027 calendar listed 20 more Texas rides. A state page now lists the calendar's rows for
// that state too (data/calendar-2027.json), date order, each a link to its row on the calendar's month page. An event
// that has its own page is in the tiles above and is left out here (same name rule as the calendar's deepMatch).
const CAL_MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function stateCalendar(s) {
  const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  const full = s.events.map((e) => norm(e.name)).filter(Boolean), short = s.events.map((e) => norm(e.short_name)).filter(Boolean);
  return CALENDAR.filter((e) => String(e.state || "").toUpperCase() === s.code && !full.some((n) => norm(e.name).includes(n)) && !short.includes(norm(e.name)))
    .sort((a, b) => (a.start || "9999").localeCompare(b.start || "9999") || a.name.localeCompare(b.name));
}
function calRow(e) {
  const short = (iso, month) => fmtDate(iso, { weekday: undefined, year: undefined, month: month ? "short" : undefined });
  const end = e.end || e.start;
  const when = !e.start ? "Date TBA" : end === e.start ? short(e.start, true) : e.start.slice(0, 7) === end.slice(0, 7) ? `${short(e.start, true)}–${short(end, false)}` : `${short(e.start, true)} – ${short(end, true)}`;
  const href = `/events/2027/${e.start ? CAL_MONTHS[Number(e.start.slice(5, 7)) - 1] : "date-tba"}/#${e.slug}`;
  const meta = [e.city, e.category, e.date_status === "projected" ? "date projected" : ""].filter(Boolean).join(" · ");
  return `<li><span class="row-date">${e.start ? `<time datetime="${e.start}">${esc(when)}</time>` : esc(when)}</span><a href="${attr(href)}">${esc(e.name)}</a><span class="row-meta">${esc(meta)}</span></li>`;
}
function statePage(s) {
  const url = `/events/state/${s.slug}/`;
  const title = `Cycling events in ${s.name}: rides, races, dates`;
  const cal = stateCalendar(s);
  const nEv = (n) => `${n} cycling event${n === 1 ? "" : "s"}`;
  const names = s.events.map((e) => e.name).join(", ");
  const description = cal.length
    ? truncate(`${nEv(s.events.length + cal.length)} in ${s.name}: ${cal.length} on the 2027 calendar by date, plus a full page for ${names}. Distances, sign-up links and town guides.`, 155)
    : truncate(`${nEv(s.events.length)} in ${s.name}: ${names}. Dates, distances, sign-up links, weather and town guides.`, 155);
  const crumbs = breadcrumb([{ name: "Events", url: "/events/" }, { name: s.name, url }]);
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: `Cycling events in ${s.name}`, url: SITE + url, numberOfItems: s.events.length, itemListElement: s.events.map((e, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + e.url, name: e.name })) };
  const body = `
  ${crumbs.html}
  <article class="index">
    <p class="eyebrow">${s.events.length} event${s.events.length === 1 ? "" : "s"} &middot; ${s.towns.length} town${s.towns.length === 1 ? "" : "s"}</p>
    <h1>Cycling events in ${esc(s.name)}</h1>
    <p class="lede">${s.events.length === 1 ? `1 bike event in ${esc(s.name)} with a page of its own: ${esc(names)}. The page has` : `${esc(s.events.length)} bike events in ${esc(s.name)} with a page each: ${esc(names)}. Every page has`} the date, the routes, the sign-up link, live weather and a guide to the host town.${cal.length ? ` ${cal.length} more ${cal.length === 1 ? "is" : "are"} on the 2027 calendar, listed below by date.` : ""}</p>
    <section><h2>Bike events in ${esc(s.name)}</h2><ul class="tiles-p tiles-p--events">${s.events.map((e) => eventCard(e)).join("")}</ul></section>
    ${cal.length ? `<section id="calendar"><h2>More ${esc(s.name)} rides and races on the 2027 calendar</h2><ul class="rows">${cal.map(calRow).join("")}</ul><p>A date marked projected is placed from the 2026 edition. Check the organizer before you plan around it. <a href="/events/2027/">The whole 2027 calendar</a></p></section>` : ""}
    <section><h2>Towns in ${esc(s.name)} that host rides</h2><ul class="rows">${s.towns.map((t) => `<li><a href="${t.url}">${esc(t.name)}</a><span class="row-meta">${t.events.length} event${t.events.length === 1 ? "" : "s"}</span></li>`).join("")}</ul></section>
  </article>
  <p class="back"><a href="/events/">All events</a></p>
`;
  return head({ title, description, url, ld: [ld, crumbs.ld] }) + body + foot();
}

function townsIndex() {
  const url = "/towns/";
  const title = "Town guides for cyclists: rides, shops, stays";
  const description = `Town guides for ${towns.length} places: where to ride, the ride-out coffee, who fixes or rents a bike, where to sleep with it, and how to get it there.`;
  // Pass 6 (Sept 29, 2026): every town is a poster tile — the name fills the tile, the count sits
  // at the foot, the town's contour (tools/contour-art.js → cfc-site/towns/art/<slug>.svg) behind it
  // once it has been drawn. Same tile family as /rides/ (styles in events.css).
  // Sept 30, 2026: a destination town counts its routes instead of its events and shows its tagline.
  const artDir = path.join(OUT, "towns", "art");
  const longestWord = (name) => Math.max(...String(name).split(/[\s-]+/).map((w) => w.length), 4);
  const townTile = (t) => {
    const slug = t.url.split("/").filter(Boolean).pop();
    const art = fs.existsSync(path.join(artDir, `${slug}.svg`)) ? `<img class="tile-art" src="/towns/art/${slug}.svg" alt="" loading="lazy" decoding="async" width="200" height="200">` : "";
    const dest = t.kind === "destination" || (!t.events.length && t.routes && t.routes.length);
    const n = dest ? (t.routes || []).length : t.events.length;
    const small = dest ? `route${n === 1 ? "" : "s"}` : `event${n === 1 ? "" : "s"}`;
    const blurb = dest ? (t.tagline || "") : t.events.map((e) => e.name).join(", ");
    return `<a class="tile-p${art ? " tile-p--art" : ""}" href="${t.url}" style="--l:${longestWord(t.name)}">${art}<span class="t">${esc(t.name)}</span><span class="b">${esc(blurb)}</span><span class="c"><b class="n num">${n}</b><span class="s">${small}<br>${esc(t.state_code)}</span></span></a>`;
  };
  const sorted = [...towns].sort((a, b) => a.state.localeCompare(b.state) || a.name.localeCompare(b.name));
  const destinations = towns.filter((t) => t.kind === "destination").length;
  // Pass 22: a traveller finds a town fast — the full guides first, then by state, then a plain A–Z list
  const guides = sorted.filter((t) => t.kind === "destination");
  // Dec 3, 2026 (the navigation pass): the full guides first, the map second, then only the towns that
  // aren't a full guide, so no town is a tile twice on one page
  const others = sorted.filter((t) => t.kind !== "destination");
  const az = [...towns].sort((a, b) => a.name.localeCompare(b.name));
  // Oct 3, 2026 — Robert: "a better USA map showing a way to click on them." The map is the first pick:
  // every town on it is a link (scripts/towns-map.js); on a phone it zooms by region (/rides/map.js).
  const map = townsMap(towns.map((t) => ({ ...t, busy: RIDES.filter((r) => haversineMi(t, { lat: r.lat, lon: r.lng }) <= 15).length })));
  const body = `
  <article class="index">
    <p class="eyebrow">${towns.length} towns &middot; ${stateList.length} states${destinations ? ` &middot; ${destinations} full guide${destinations === 1 ? "" : "s"}` : ""}</p>
    <h1>Town guides for cyclists</h1>
    <p class="lede">Where to ride, sleep, eat and get the bike fixed in every town we list.</p>
    <nav class="towns-jump" aria-label="Find a town">${guides.length ? `<a href="#guides">Full guides</a>` : ""}${map ? `<a href="#map">On the map</a>` : ""}${others.length ? `<a href="#by-state">Event towns</a>` : ""}<a href="#az">A to Z</a></nav>
    ${guides.length ? `<section aria-labelledby="guides"><h2 id="guides">The full guides</h2>
      <p class="mute">Routes, the ride-out coffee, who fixes or rents a bike, where to sleep with it, how to get it there.</p>
      <div class="tiles-p tiles-p--towns">
        ${guides.map(townTile).join("\n        ")}
      </div>
    </section>` : ""}
    ${map ? `<section class="tw-map" aria-labelledby="map"><h2 id="map">Where are you going? Tap a town</h2>${map}
    </section>` : ""}
    ${others.length ? `<section class="by-state" aria-labelledby="by-state"><h2 id="by-state">Event towns</h2>
      <div class="tiles-p tiles-p--towns">
        ${others.map(townTile).join("\n        ")}
      </div>
    </section>` : ""}
    ${PH.figure("stanley-dock")}
    <section aria-labelledby="az"><h2 id="az">Every town, A to Z</h2>
      <ul class="towns-az">
        ${az.map((t) => `<li><a href="${t.url}"><span>${esc(t.name)}, ${esc(t.state_code)}</span><span class="row-meta">${t.kind === "destination" ? "full guide" : esc(t.events.map((e) => e.short_name || e.name).join(", ")) || "town"}</span></a></li>`).join("\n        ")}
      </ul>
      <p class="town-more">${stateList.map((s) => `<a href="/events/state/${s.slug}/">${esc(s.name)}</a>`).join(" &middot; ")}</p>
    </section>
${BLOCKS.REPORT({ thing: "place", compact: true })}
  </article>
${map ? `<script src="/rides/map.js" defer></script>` : ""}
`;
  // Oct 18, 2026 (growth audit): the hub says what it is — a CollectionPage listing every town guide
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: "Town guides for cyclists", url: SITE + url, description,
    isPartOf: { "@type": "WebSite", name: "Cycle for Change", url: SITE + "/" },
    mainEntity: { "@type": "ItemList", numberOfItems: az.length, itemListElement: az.map((t, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + t.url, name: `${t.name}, ${t.state_code}` })) } }];
  return head({ title, description, url, ld }) + body + foot();
}

// ——— build ————————————————————————————————————————————————————————————————
// Clear stale output first. Everything under events/ and towns/ is generated
// except events.css, events.js and 2027/ (the calendar, owned by
// scripts/build-calendar.js, holds hand-written calendar.css and calendar.js).
const KEEP = new Set(["events.css", "events.js", "report.js", "ask.js", "2027"]);
const evDir = path.join(OUT, "events");
if (fs.existsSync(evDir)) for (const f of fs.readdirSync(evDir)) if (!KEEP.has(f)) fs.rmSync(path.join(evDir, f), { recursive: true, force: true });
// towns/art/ is drawn by tools/contour-art.js and survives the rebuild
const townsDir = path.join(OUT, "towns");
if (fs.existsSync(townsDir)) for (const f of fs.readdirSync(townsDir)) if (f !== "art") fs.rmSync(path.join(townsDir, f), { recursive: true, force: true });

const written = [];
written.push(write("events/index.html", eventsIndex()));
written.push(write("towns/index.html", townsIndex()));
for (const s of stateList) written.push(write(`events/state/${s.slug}/index.html`, statePage(s)));
for (const e of events) written.push(write(`events/${e.slug}/index.html`, eventPage(e)));
for (const t of towns) {
  written.push(write(`${t.url.slice(1)}index.html`, townPage(t)));
  for (const r of guidePages(t)) {
    const html = r.seg === "routes" ? routesPage(t) : r.seg === "bring-your-bike" ? bringYourBikePage(t) : resourcePage(t, r);
    written.push(write(`${t.url.slice(1)}${r.seg}/index.html`, html));
  }
}

// machine-readable feed
write("events/events.json", JSON.stringify({
  generated: TODAY, source: SITE + "/events/",
  events: events.map((e) => ({ name: e.name, url: SITE + e.url, type: e.type, town: e.townRef.name, state: e.townRef.state_code, next_date: e.next_date, end_date: e.end_date, distances: (e.distances || []).map((d) => d.label), website: e.website, register_url: e.register_url, lat: e.lat, lon: e.lon })),
}, null, 2));

// sitemap
const urls = written.map((rel) => "/" + rel.replace(/index\.html$/, ""));
// Search pass (Oct 5, 2026): lastmod = the day the page's facts were checked, never "today" (the rides sitemap's rule)
const checkedOf = {};
for (const e of events) checkedOf[e.url] = e.verified;
for (const t of towns) for (const u of urls) if (u.startsWith(t.url)) checkedOf[u] = t.verified;
const newest = (list) => list.filter(Boolean).sort().pop() || TODAY;
const lastmodOf = (u) => checkedOf[u] || (u.startsWith("/events/state/") ? newest(events.filter((e) => u === `/events/state/${e.townRef.state_slug}/`).map((e) => e.verified)) : newest([...events, ...towns].map((x) => x.verified)));
write("sitemap-events.xml", `<?xml version="1.0" encoding="UTF-8"?>
<!-- Generated by scripts/build-events.js. Listed in the sitemap index at /sitemap.xml. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${lastmodOf(u)}</lastmod></url>`).join("\n")}
</urlset>
`);

require("./sitemap-index.js").run();
console.log(`Built ${written.length} pages: ${events.length} events, ${towns.length} towns, ${stateList.length} states.`);
