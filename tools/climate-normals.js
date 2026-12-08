#!/usr/bin/env node
/* What the weather is usually like, for every town we have a guide or an event page for (Dec 3, 2026).
   Robert: "we can do better with the weather." A forecast only reaches about two weeks out, and most of our
   event pages are months away, so a rider planning a trip needs the typical weather too.

   Source: NOAA NCEI, U.S. Climate Normals 1991–2020 (the official 30-year normals), read from the station nearest
   each town that has temperature normals. Monthly: average high, average low, rain, days with 0.10" or more.
   Daily: average high and low, and the chance of 0.10" or more, for every day of the year (event windows).

   Writes data/climate/<town-id>.json. Run by hand when a town is added:
     NODE_USE_ENV_PROXY=1 node tools/climate-normals.js            (every town without a file)
     NODE_USE_ENV_PROXY=1 node tools/climate-normals.js --all      (every town)
     NODE_USE_ENV_PROXY=1 node tools/climate-normals.js phoenix-az (one town)
   The deploy never fetches: the build reads the committed files (scripts/build-events.js). */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const TOWNS = path.join(ROOT, "data", "towns");
const OUT = path.join(ROOT, "data", "climate");
const API = "https://www.ncei.noaa.gov/access/services";
const TODAY = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Phoenix" }).format(new Date());

const MONTHLY = ["MLY-TMAX-NORMAL", "MLY-TMIN-NORMAL", "MLY-PRCP-NORMAL", "MLY-PRCP-AVGNDS-GE010HI"];
const DAILY = ["DLY-TMAX-NORMAL", "DLY-TMIN-NORMAL", "DLY-PRCP-PCTALL-GE010HI"];

// the station's name as a person would say it (NOAA's are all caps with abbreviations); a new station gets a line here
const LABELS = {
  "USW00093107": "Miramar, San Diego",
  "USC00142548": "Emporia",
  "USC00052790": "Evergreen",
  "USC00273488": "Gorham airport",
  "USC00046370": "Occidental",
  "USC00473511": "Hayward",
  "USW00093009": "Leadville airport",
  "USW00093134": "downtown Los Angeles (USC)",
  "USW00094728": "Central Park",
  "USC00046399": "Ojai",
  "USC00046635": "Palm Springs",
  "USW00023183": "Phoenix Sky Harbor airport",
  "USW00023272": "downtown San Francisco",
  "USW00024234": "Boeing Field",
  "USC00388188": "Spartanburg",
  "USC00057936": "Steamboat Springs",
  "USC00028815": "Tucson",
  "USW00013966": "Wichita Falls airport",
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function get(url) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(url).catch(() => null);
    if (r && r.ok) return r.json();
    await sleep(1500 * (i + 1));
  }
  throw new Error(`climate-normals: no answer from ${url}`);
}
const num = (v) => (v == null || String(v).trim() === "" ? null : Number(v));
function miles(a, b) {
  const R = 3958.8, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// the stations with monthly normals near a town, nearest first
async function stationsNear(t) {
  const out = [];
  for (const pad of [0.35, 0.8]) {
    const bbox = [t.lat + pad, t.lon - pad, t.lat - pad, t.lon + pad].map((x) => x.toFixed(4)).join(",");
    const d = await get(`${API}/search/v1/data?dataset=normals-monthly-1991-2020&bbox=${bbox}&limit=60`);
    for (const r of d.results || []) {
      const s = r.stations && r.stations[0];
      const c = r.location && r.location.coordinates;
      if (!s || !c || out.some((o) => o.id === s.id)) continue;
      out.push({ id: s.id, name: s.name, lat: c[1], lon: c[0], miles: Math.round(miles(t, { lat: c[1], lon: c[0] }) * 10) / 10 });
    }
    if (out.length >= 3) break;
  }
  // first-order and co-op stations carry temperature; CoCoRaHS (US1…) is rain only
  return out.filter((s) => !s.id.startsWith("US1")).sort((a, b) => a.miles - b.miles);
}

async function forTown(t) {
  for (const s of await stationsNear(t)) {
    const m = await get(`${API}/data/v1?dataset=normals-monthly-1991-2020&stations=${s.id}&format=json&dataTypes=${MONTHLY.join(",")}`);
    if (!Array.isArray(m) || m.length !== 12 || m.some((r) => num(r["MLY-TMAX-NORMAL"]) == null || num(r["MLY-TMIN-NORMAL"]) == null)) continue;
    const d = await get(`${API}/data/v1?dataset=normals-daily-1991-2020&stations=${s.id}&format=json&dataTypes=${DAILY.join(",")}&startDate=2010-01-01&endDate=2010-12-31`);
    if (!Array.isArray(d) || d.length < 365) continue;
    const r1 = (x) => (x == null ? null : Math.round(x * 10) / 10);
    return {
      town: t.id,
      station: { ...s, name: s.name.replace(/\s+/g, " ").trim(), label: LABELS[s.id] || s.name.replace(/,.*$/, "") },
      source: "NOAA NCEI, U.S. Climate Normals 1991–2020",
      source_url: "https://www.ncei.noaa.gov/products/land-based-station/us-climate-normals",
      read: TODAY,
      // m: month 1–12 · hi / lo °F · rain inches · days with 0.10" or more
      monthly: m.sort((a, b) => Number(a.DATE) - Number(b.DATE)).map((r) => ({
        m: Number(r.DATE), hi: r1(num(r["MLY-TMAX-NORMAL"])), lo: r1(num(r["MLY-TMIN-NORMAL"])),
        rain: num(r["MLY-PRCP-NORMAL"]), wet: r1(num(r["MLY-PRCP-AVGNDS-GE010HI"])),
      })),
      // [MM-DD, hi °F, lo °F, % chance of 0.10" or more]
      daily: d.sort((a, b) => (a.DATE < b.DATE ? -1 : 1)).map((r) => [r.DATE, r1(num(r["DLY-TMAX-NORMAL"])), r1(num(r["DLY-TMIN-NORMAL"])), num(r["DLY-PRCP-PCTALL-GE010HI"])]),
    };
  }
  return null;
}

// one month or one day a line, so a diff shows what moved
function write(c) {
  const { monthly, daily, ...head } = c;
  const h = JSON.stringify(head, null, 2).replace(/\n}$/, "");
  return `${h},\n  "monthly": [\n${monthly.map((r) => "    " + JSON.stringify(r)).join(",\n")}\n  ],\n  "daily": [\n${daily.map((r) => "    " + JSON.stringify(r)).join(",\n")}\n  ]\n}\n`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const args = process.argv.slice(2);
  const all = args.includes("--all");
  const only = args.filter((a) => !a.startsWith("--"));
  const towns = fs.readdirSync(TOWNS).filter((f) => f.endsWith(".json") && !f.startsWith("_")).map((f) => JSON.parse(fs.readFileSync(path.join(TOWNS, f), "utf8")));
  for (const t of towns) {
    if (only.length && !only.includes(t.id)) continue;
    const file = path.join(OUT, `${t.id}.json`);
    if (!all && !only.length && fs.existsSync(file)) continue;
    const c = await forTown(t);
    if (!c) { console.log(`${t.id}: no station with normals nearby`); continue; }
    fs.writeFileSync(file, write(c));
    console.log(`${t.id}: ${c.station.name} (${c.station.id}), ${c.station.miles} mi`);
  }
})();
