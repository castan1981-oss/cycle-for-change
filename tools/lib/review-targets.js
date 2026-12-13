/*
  tools/lib/review-targets.js — what a review can be about (Dec 13, 2026, the /review page).

  Two lists, read from the repo:
    rides  — the group-ride directory, cfc-site/rides/rides.json (every ride with a page, listed or not, so a review
             of a ride that has since gone quiet still finds its page)
    events — the 2027 calendar, data/calendar-2027.json (races, gravel, fondos, charity rides; not the retired list)
  Each entry: { slug, name, place, href }. href is where the review shows once it's posted: a ride's own page at
  #reviews; an event's own page when it has one (cfc-site/events/<slug>/), else its row on the calendar's month page.
  Used by tools/reviews-pull.js, tools/reviews-post.js and scripts/build-review.js. The functions in netlify/ don't
  read the repo's files; they check a slug's shape only and the hourly pull checks it against these lists.
*/
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..", "..");
const read = (rel, fb) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8")); } catch (e) { return fb; } };

function rides(root = ROOT) {
  const list = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, "cfc-site", "rides", "rides.json"), "utf8")); } catch (e) { return []; } })();
  const m = new Map();
  for (const r of Array.isArray(list) ? list : []) {
    if (!r || !r.slug) continue;
    const place = [r.city, r.state || r.country_name || r.country].filter(Boolean).join(", ");
    m.set(r.slug, { slug: r.slug, name: r.name, place, href: `/rides/${r.slug}/#reviews`, kind: r.kind || "group-ride" });
  }
  return m;
}

function events(root = ROOT) {
  const cal = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, "data", "calendar-2027.json"), "utf8")); } catch (e) { return { events: [] }; } })();
  const where = (() => { try { return JSON.parse(fs.readFileSync(path.join(root, "cfc-site", "events", "2027", "where.json"), "utf8")); } catch (e) { return {}; } })();
  const m = new Map();
  for (const e of cal.events || []) {
    if (!e || !e.slug) continue;
    const own = fs.existsSync(path.join(root, "cfc-site", "events", e.slug, "index.html"));
    const href = own ? `/events/${e.slug}/` : where[e.slug] ? `${where[e.slug]}#${e.slug}` : "/events/2027/all/";
    const place = [e.city, e.state].filter(Boolean).join(", ");
    m.set(e.slug, { slug: e.slug, name: e.name, place, href, category: e.category || "" });
  }
  return m;
}

// everything clean()/valid() need: { rides: Set, events: Set }, plus the two maps for names and links
function load(root = ROOT) {
  const r = rides(root), e = events(root);
  return { rides: new Set(r.keys()), events: new Set(e.keys()), rideMap: r, eventMap: e };
}

// the entry a review points at, whichever kind it is
function targetOf(rv, t) {
  if (!rv) return null;
  return (rv.v === 2 && rv.kind === "event" ? t.eventMap : t.rideMap).get(rv.slug) || null;
}

module.exports = { rides, events, load, targetOf, read };
