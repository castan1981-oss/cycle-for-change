// tools/media-intake.py: the read-only inventory of Robert's photographs and films (Creative Ruling 002-E, Dec 13, 2026).
// The self-test builds a small fake library (a manifest, web copies, exported originals with a Photos edit file, a
// Facetune export, a duplicate, a work folder) and checks that every picture is inventoried, numbered by category,
// that its original is found or said to be in Photos, and that edits, duplicates and rights are flagged. It also checks
// that the tool refuses to write its private output inside the repo. Needs Python with Pillow; skips without it.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const TOOL = path.join(ROOT, "tools/media-intake.py");
const ready = spawnSync("python3", ["-c", "import PIL"], { encoding: "utf8" }).status === 0;

test("media-intake inventories a library, finds originals, and flags edits, duplicates and rights", { skip: !ready && "needs python3 with Pillow" }, () => {
  const r = spawnSync("python3", [TOOL, "selftest"], { cwd: ROOT, encoding: "utf8", timeout: 60000 });
  assert.strictEqual(r.status, 0, (r.stdout || "") + (r.stderr || ""));
  assert.match(r.stdout, /selftest: items from the manifest and the originals, work files skipped/);
});

test("media-intake never writes its inventory inside the repo", { skip: !ready && "needs python3 with Pillow" }, () => {
  const r = spawnSync("python3", [TOOL, "inventory", "--listing", "x.json", "--staged", ".", "--out", path.join(ROOT, "design", "inventory-test")], { cwd: ROOT, encoding: "utf8" });
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stderr, /must be outside the repo/);
});
