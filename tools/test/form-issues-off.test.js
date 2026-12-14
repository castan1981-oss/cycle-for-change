"use strict";
// Dec 13, 2026 (Cadence's Ruling 010-B, Phase 0): nothing a rider sends through a form goes into a public GitHub issue.
// The steps in ride-reviews.yml that ran check-ins, routes and video OKs into issues stay off until each one moves to the
// private dashboard queue. This fails if one is switched back on while its script still opens issues.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..");
const wf = fs.readFileSync(path.join(ROOT, ".github", "workflows", "ride-reviews.yml"), "utf8");

// each step of the job: its own lines, from "- name:" to the next one
const steps = wf.split(/\n(?=\s*- (?:name|uses):)/);

for (const script of ["checkins-pull.js", "routes-pull.js", "cyclefor-pull.js"]) {
  test(`${script} doesn't run while it opens public issues`, () => {
    const src = fs.readFileSync(path.join(ROOT, "tools", script), "utf8");
    const opensIssues = /\/issues`|\/issues"/.test(src);
    const step = steps.find((s) => s.includes(`tools/${script}`));
    if (!step) return;                                   // removed from the workflow: fine
    if (opensIssues) assert.match(step, /\n\s*if: false\b/, `${script} still opens issues; its step must stay off`);
  });
}
test("no other workflow runs the three scripts", () => {
  const dir = path.join(ROOT, ".github", "workflows");
  for (const f of fs.readdirSync(dir)) {
    if (f === "ride-reviews.yml") continue;
    const y = fs.readFileSync(path.join(dir, f), "utf8");
    assert.ok(!/checkins-pull|routes-pull|cyclefor-pull/.test(y), f);
  }
});
