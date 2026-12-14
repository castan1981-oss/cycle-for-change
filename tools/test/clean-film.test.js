// tools/clean-film.py: a website film rebuilt clean from its camera originals (Creative Ruling 002-D, Dec 13, 2026).
// The self-test cuts a captioned "published film" (three crops of two repo films plus a split screen), then asks the
// tool to find every shot in the originals and rebuild it: the right clip, moment and framing, no caption left, and the
// split screen stopped for a person's call with both of its pictures kept as full-frame candidates (Ruling 002-E). It needs Python with OpenCV and ffmpeg; where they're missing it skips.
"use strict";
const test = require("node:test");
const assert = require("node:assert");
const path = require("path");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..", "..");
const has = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8" }).status === 0;
const ready = has("python3", ["-c", "import cv2, numpy, PIL"]) && has("ffmpeg", ["-version"]) && has("ffprobe", ["-version"]);

test("clean-film rebuilds a captioned cut from its originals; a split screen waits for a call and offers both pictures", { skip: !ready && "needs python3 with OpenCV, Pillow and ffmpeg", timeout: 300000 }, () => {
  const r = spawnSync("python3", [path.join(ROOT, "tools/clean-film.py"), "selftest"], { cwd: ROOT, encoding: "utf8", timeout: 290000 });
  assert.strictEqual(r.status, 0, (r.stdout || "") + (r.stderr || ""));
  assert.match(r.stdout, /selftest: a split screen stops for a call and keeps both pictures as full-frame candidates; 3 shots found/);
});
