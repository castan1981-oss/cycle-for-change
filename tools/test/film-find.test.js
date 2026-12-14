// tools/film-find.py: find the camera clips behind a published film in Robert's Photos library (Ruling 002-D.1).
// The self-test builds a tiny stand-in library from repo films (a Photos database with four videos, and the preview
// frames Photos keeps for each), cuts a captioned "published film" from two of them at a different shape, and checks
// that every shot of the cut is led by the clip it came from, by a clear margin, with the caption masked out.
// It needs Python with OpenCV; where it's missing it skips.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const ready = spawnSync("python3", ["-c", "import cv2, numpy"], { encoding: "utf8" }).status === 0;

test("film-find leads every shot of a captioned cut with the clip it came from", { skip: !ready && "needs python3 with OpenCV", timeout: 120000 }, () => {
  const r = spawnSync("python3", [path.join(ROOT, "tools/film-find.py"), "selftest"], { cwd: ROOT, encoding: "utf8", timeout: 110000 });
  assert.strictEqual(r.status, 0, (r.stdout || "") + (r.stderr || ""));
  assert.match(r.stdout, /selftest ok: \d+ shots, each led by its own clip/);
});
