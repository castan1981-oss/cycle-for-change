// The data-drawn graphics system (Creative Directive 011, preliminary ruling, Dec 13, 2026): scripts/graphics.js.
// What these hold: the five approved slots and no others; facts come only from the ride's own record, with a missing
// field named and never guessed; the build rules stop a drawing that breaks them; and nothing draws until a master is
// approved.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const G = require("../../scripts/graphics.js");
const ROOT = path.join(__dirname, "../..");

const ride = (over = {}) => Object.assign({
  slug: "phoenix-az-test-ride", name: "Test Ride", kind: "group-ride", status: "active", city: "Phoenix", state: "AZ",
  region: "Arizona", country: "US", neighborhood: "Downtown", tz: "America/Phoenix", discipline: ["social"],
  days: ["mon"], start_hhmm: "20:00", frequency: "weekly", monthly_rule: null,
  start_location: { name: "Civic Space Park" }, pace: "slow, around 8 mph", drop_policy: "no-drop",
}, over);

test("the slots are the ruling's five, in its order", () => {
  assert.deepStrictEqual(G.ORDER, ["R1", "R3", "R4", "R2", "H1"]);
  assert.deepStrictEqual(Object.keys(G.SLOTS).sort(), ["H1", "R1", "R2", "R3", "R4"]);
  assert.deepStrictEqual(G.WIDTHS, [390, 768, 1440]);
});

test("the three inline ride slots fit the ride page's 15 KB together", () => {
  const sum = ["R1", "R3", "R4"].reduce((n, id) => n + G.SLOTS[id].budget, 0);
  assert.ok(sum <= 15000, `${sum} bytes`);
});

test("no renderer is registered: nothing draws until a master is approved", () => {
  for (const id of G.ORDER) {
    assert.strictEqual(G.RENDERERS[id], null, `${id} has a renderer; the master's approval goes in CLAUDE.md with it`);
    assert.strictEqual(G.render(id, G.rideFacts(ride())), null);
  }
});

test("no page generator draws a slot yet", () => {
  for (const f of ["tools/build-rides.js", "scripts/build-events.js", "scripts/build-calendar.js", "scripts/chrome.js", "tools/home-b/build.js"]) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    assert.ok(!/graphics\.js/.test(src), `${f} requires graphics.js before a master is approved`);
  }
});

test("a full record gives every fact and names nothing missing", () => {
  const f = G.rideFacts(ride(), "2026-12-14");
  assert.deepStrictEqual(f.week, [true, false, false, false, false, false, false]);
  assert.deepStrictEqual(f.start, { hhmm: "20:00", text: "8:00 pm", minutes: 1200 });
  assert.strictEqual(f.place.start, "Civic Space Park");
  assert.strictEqual(f.drop, "no-drop");
  assert.deepStrictEqual(f.pace.speed, { lo: 8, hi: 8, unit: "mph" });
  assert.deepStrictEqual(f.missing, []);
});

test("a missing field is null and named, never guessed", () => {
  const f = G.rideFacts(ride({ start_hhmm: null, pace: null, drop_policy: "unknown", days: [], start_location: null }), "2026-12-14");
  assert.strictEqual(f.start, null);
  assert.strictEqual(f.pace, null);
  assert.strictEqual(f.drop, null);
  assert.strictEqual(f.week, null);
  assert.deepStrictEqual(f.missing.sort(), ["drop", "pace", "place.start", "start", "week"]);
});

test("pace in words carries no invented speed", () => {
  const f = G.rideFacts(ride({ pace: "Social. Nobody gets dropped." }), "2026-12-14");
  assert.strictEqual(f.pace.speed, null);
  assert.strictEqual(f.pace.basis, "words");
  assert.strictEqual(f.pace.words, "Social. Nobody gets dropped.");
});

test("the start is the one in force on the day (the host's own table)", () => {
  const r = ride({ start_hhmm: "18:00", start_times: [{ from: "2026-10-06", start_hhmm: "17:30" }] });
  assert.strictEqual(G.rideFacts(r, "2026-12-14").start.hhmm, "17:30");
  assert.strictEqual(G.rideFacts(r, "2026-12-14").starts.length, 1);
});

test("a month rule, a biweekly ride and a ride posted date by date are told apart", () => {
  assert.deepStrictEqual(G.rideFacts(ride({ frequency: "monthly", monthly_rule: [{ ord: 3, day: "sat" }], days: ["sat"] })).monthly, [{ ord: 3, day: "sat" }]);
  assert.strictEqual(G.rideFacts(ride({ frequency: "biweekly" })).frequency, "biweekly");
  assert.strictEqual(G.rideFacts(ride({ frequency: "irregular" })).frequency, "irregular");
});

test("hub facts count the hub's own rides", () => {
  const f = G.hubFacts({ name: "Phoenix", region: "AZ", country: "US" }, [ride(), ride({ slug: "b", discipline: ["road"], days: ["sat", "sun"] }), ride({ slug: "c", discipline: ["road"], days: ["sat"] })]);
  assert.strictEqual(f.count, 3);
  assert.deepStrictEqual(f.kinds, [{ kind: "road", n: 2 }, { kind: "social", n: 1 }]);
  assert.deepStrictEqual(f.week, [1, 0, 0, 0, 0, 2, 1]);
  assert.deepStrictEqual(G.hubFacts({ name: "Nowhere" }, []).missing.sort(), ["count", "kinds", "week"]);
});

const OK = '<svg viewBox="0 0 357 80" width="357" height="80" role="img"><title>Every Monday, 8:00 pm</title><path d="M0 0h10" stroke="currentColor"/><path d="M0 9h10" stroke="var(--plate)"/></svg>';

test("a clean drawing passes the build rules", () => {
  assert.deepStrictEqual(G.lint(OK, "R3"), []);
  assert.deepStrictEqual(G.lint(OK.replace(' role="img"><title>Every Monday, 8:00 pm</title>', ' aria-hidden="true">'), "R3"), []);
});

test("the build rules stop what the directive keeps out", () => {
  const bad = (svg, re) => assert.ok(G.lint(svg, "R3").some((m) => re.test(m)), `${re} not raised:\n${G.lint(svg, "R3").join("\n")}`);
  bad(OK.replace("currentColor", "#C2557F"), /color written as a value/);
  bad(OK.replace("var(--plate)", "var(--spark)"), /not an approved color token/);
  bad(OK.replace("<path", '<text font-family="Georgia">x</text><path'), /font named/);
  bad(OK.replace("<path", '<filter id="g"><feTurbulence/></filter><path'), /filter or a texture/);
  bad(OK.replace("<path", "<script>1</script><path"), /Script/);
  bad(OK.replace("<path", '<image href="https://example.com/a.png"/><path'), /outside file/);
  bad(OK.replace("<path", '<animate attributeName="x" repeatCount="indefinite"/><path'), /loop or SMIL/);
  bad(OK.replace(' viewBox="0 0 357 80"', ""), /No viewBox/);
  bad(OK.replace(' width="357" height="80"', ""), /No width and height/);
  bad(OK.replace(' role="img"', ""), /Neither named/);
  bad(OK.replace("</svg>", `<path d="${"M0 0h1".repeat(1000)}"/></svg>`), /bytes: over this slot/);
  assert.ok(/not one of the approved slots/.test(G.lint(OK, "R9")[0]));
});

test("render refuses a drawing that fails the rules", () => {
  G.RENDERERS.R3 = () => OK.replace("currentColor", "#000");
  try {
    assert.throws(() => G.render("R3", G.rideFacts(ride()), { width: 390 }), /fails the build rules/);
    assert.throws(() => G.render("R3", G.rideFacts(ride()), { width: 500 }), /drawn at 390, 768, 1440/);
    G.RENDERERS.R3 = () => OK;
    assert.strictEqual(G.render("R3", G.rideFacts(ride()), { width: 768 }), OK);
  } finally { G.RENDERERS.R3 = null; }
});

test("the approved color tokens come from design/tokens.json", () => {
  assert.ok(G.TOKENS.includes("--plate") && G.TOKENS.includes("--asphalt"));
  assert.ok(!G.TOKENS.includes("--spark") && !G.TOKENS.includes("--wine"));
});

test("the workbench shows the five slots empty", () => {
  const html = fs.readFileSync(path.join(ROOT, "cfc-site/try/components/index.html"), "utf8");
  for (const id of G.ORDER) assert.ok(html.includes(`id="d011-${id.toLowerCase()}"`), `${id} is not on the workbench`);
  assert.ok(/noindex/.test(html));
  const benchPart = html.slice(html.indexOf('id="d011"'), html.indexOf('id="mark"'));
  assert.ok(!/<svg[^>]*role="img"/.test(benchPart), "a drawing is on the workbench before a master is approved");
});
