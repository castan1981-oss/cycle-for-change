#!/usr/bin/env python3
"""Cycle for Change: a website film rebuilt clean from its camera originals (Creative Ruling 002-D, Dec 13, 2026).

The ruling: a website film carries no embedded headline, social caption, decorative type, logo, watermark, animated
graphic overlay, filter or effect. When a film fails, its clean version comes from the original footage, keeping the
cut's framing, movement and timing in the footage's natural color. Never AI removal of the words, never a blur, never
a crop around them. This tool does that without anyone re-editing by eye:

  1. match   finds every shot of the published film in the originals Robert sends: which clip, which moment, what
             speed, and exactly which part of the frame the cut showed (a scale and offset found from the picture
             itself, with the words ignored as outliers). It writes a plan and a contact sheet to check.
  2. render  plays each shot again from its original through that same frame, at real speed unless the cut wasn't,
             with no grade (HDR clips are tone-mapped to SDR the way the site's other films are), and encodes the
             film under its next number, with its poster from the same moment the old poster showed.

  python3 tools/clean-film.py match  --film cfc-site/film/home-b-friends-1.mp4 --originals <folder> --plan plan.json
  python3 tools/clean-film.py render --plan plan.json --out cfc-site/film/home-b-friends-2 [--size 540x960] [--like <old film>] [--webm]
  python3 tools/clean-film.py candidates --plan plan.json [--shot 4]   (a split screen: one plan per picture)

A shot it can't match as one picture (a split screen, a collage, a still that isn't in the folder) is marked
"needs a call" in the plan and stops the render until a person decides (drop it, or name the clip and time by hand).
A split screen whose two pictures are both found keeps both as candidates (Creative Ruling 002-E): `candidates` writes
one plan per picture, each showing that picture full frame in the split's place, so both can be rendered and the
Creative Director picks one or neither. The framing is the largest crop of the original at the cut's shape, centred
where the picture sat; nothing is stretched or filled in.
Nothing it writes has words, a filter or a grade in it; the originals stay out of git. Tests: tools/test/clean-film.test.js
(python3 tools/clean-film.py selftest).
"""
import argparse, json, os, subprocess, sys

import cv2
import numpy as np

MATCH_W = 480          # originals are searched at this width
SEARCH_FPS = 10
VIDEO_EXT = (".mov", ".mp4", ".m4v", ".mkv", ".webm")
HDR = ("arib-std-b67", "smpte2084")
# An iPhone's HDR (HLG) clip to standard range: the colors moved from BT.2020 to BT.709 first, then a soft roll-off
# for the highlights only (mobius), no saturation or contrast push. Checked by eye against the clips on a phone
# (Dec 13, 2026): hable at desat 0.5, the first choice here, washed the sky and the skin out.
TONEMAP = ("zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=mobius:param=0.3:desat=0,"
           "zscale=t=bt709:m=bt709:r=tv,format=yuv420p")


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate,color_transfer:stream_side_data=rotation:stream_tags=rotate:format=duration",
                          "-of", "json", path], capture_output=True, text=True, check=True)
    j = json.loads(out.stdout)
    s = j["streams"][0]
    rot = 0
    for sd in s.get("side_data_list", []) or []:
        if "rotation" in sd: rot = int(sd["rotation"])
    rot = rot or int((s.get("tags") or {}).get("rotate", 0))
    w, h = s["width"], s["height"]
    if abs(rot) % 180 == 90: w, h = h, w
    num, den = (s.get("r_frame_rate") or "30/1").split("/")
    return {"w": w, "h": h, "fps": float(num) / float(den or 1), "dur": float(j["format"]["duration"]),
            "hdr": s.get("color_transfer") in HDR}


def frames(path, info, vf, w, h, ss=None, t=None, gray=False):
    """Decode through ffmpeg (it applies the rotation) as uint8 frames."""
    pre = (TONEMAP + ",") if info["hdr"] else ""
    cmd = ["ffmpeg", "-nostdin", "-v", "error"]
    if ss is not None: cmd += ["-ss", f"{ss:.4f}"]
    cmd += ["-i", path]
    if t is not None: cmd += ["-t", f"{t:.4f}"]
    pix, ch = ("gray", 1) if gray else ("bgr24", 3)
    cmd += ["-an", "-vf", pre + vf, "-f", "rawvideo", "-pix_fmt", pix, "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    size = w * h * ch
    try:
        while True:
            buf = p.stdout.read(size)
            if len(buf) < size: break
            a = np.frombuffer(buf, np.uint8)
            yield a.reshape(h, w) if gray else a.reshape(h, w, 3)
    finally:                                  # a caller that stops early doesn't leave ffmpeg running
        p.stdout.close(); p.kill(); p.wait()


def read_film(path):
    cap = cv2.VideoCapture(path)
    out = []
    while True:
        ok, fr = cap.read()
        if not ok: break
        out.append(fr)
    return out, cap.get(cv2.CAP_PROP_FPS) or 30.0


def cuts(film):
    """Hard cuts: peaks in the frame-to-frame difference."""
    d, prev = [0.0], None
    for fr in film:
        g = cv2.cvtColor(cv2.resize(fr, (96, int(96 * fr.shape[0] / fr.shape[1]))), cv2.COLOR_BGR2GRAY).astype(np.float32)
        hist = cv2.calcHist([g.astype(np.uint8)], [0], None, [32], [0, 256]).ravel()
        hist /= hist.sum()
        if prev is not None: d.append(float(np.abs(g - prev[0]).mean() + 200 * np.abs(hist - prev[1]).sum()))
        prev = (g, hist)
    d = np.array(d)
    med = np.median(d[1:]) if len(d) > 1 else 0
    at = [i for i in range(1, len(d)) if d[i] > max(4 * med, 25) and d[i] == d[max(0, i - 3):i + 4].max()]
    edges = [0] + at + [len(film)]
    return [(a, b) for a, b in zip(edges, edges[1:]) if b > a]


SIFT = cv2.SIFT_create(nfeatures=1500)
MATCHER = cv2.BFMatcher(cv2.NORM_L2)


def feats(gray):
    return SIFT.detectAndCompute(gray, None)


def relate(ka, da, kb, db):
    """Edit frame a -> original frame b: a similarity transform (scale, small rotation, offset) and its inliers."""
    if da is None or db is None or len(ka) < 8 or len(kb) < 8: return None, 0, None
    good = [m for m, n in (p for p in MATCHER.knnMatch(da, db, k=2) if len(p) == 2) if m.distance < 0.75 * n.distance]
    if len(good) < 8: return None, 0, None
    src = np.float32([ka[m.queryIdx].pt for m in good])
    dst = np.float32([kb[m.trainIdx].pt for m in good])
    M, inl = cv2.estimateAffinePartial2D(src, dst, method=cv2.RANSAC, ransacReprojThreshold=4.0, maxIters=4000)
    if M is None: return None, 0, None
    inl = inl.ravel().astype(bool)
    return M, int(inl.sum()), src[inl]


class Clip:
    def __init__(self, path):
        self.path, self.info = path, probe(path)
        self.mw = MATCH_W
        self.mh = int(round(self.info["h"] * MATCH_W / self.info["w"] / 2)) * 2
        self.k = self.info["w"] / self.mw               # match pixels -> native pixels
        self.index = [feats(g) for g in frames(path, self.info, f"fps={SEARCH_FPS},scale={self.mw}:{self.mh}", self.mw, self.mh, gray=True)]

    def near(self, t, span):
        """Native-rate gray frames in [t - span, t + span] at match size, with their times."""
        t0 = max(0.0, t - span)
        fr = list(frames(self.path, self.info, f"scale={self.mw}:{self.mh}", self.mw, self.mh, ss=t0, t=2 * span, gray=True))
        return [(t0 + i / self.info["fps"], g) for i, g in enumerate(fr)]


def best_in(clips, ef, hint=None):
    """The clip and moment an edit frame came from. With a hint (clip, t), only near that moment."""
    kf = feats(ef)
    best = (0, None, None, None, None)
    for c in clips:
        if hint and hint[0] is not c: continue
        for i, (k, d) in enumerate(c.index):
            t = i / SEARCH_FPS
            if hint and abs(t - hint[1]) > 1.0: continue
            M, n, pts = relate(kf[0], kf[1], k, d)
            if n > best[0]: best = (n, c, t, M, pts)
    n, c, t, M, pts = best
    if not c: return None
    # Refine to the exact frame: warp each nearby original frame into the edit's frame and compare.
    Minv = cv2.invertAffineTransform(M)
    h, w = ef.shape
    score = lambda g: cv2.matchTemplate(cv2.warpAffine(g, Minv, (w, h)), ef, cv2.TM_CCOEFF_NORMED)[0, 0]
    tt, g = max(c.near(t, 0.12), key=lambda tg: score(tg[1]))
    M2, n2, pts2 = relate(kf[0], kf[1], *feats(g))
    if M2 is not None and n2 >= n * 0.8: M, n, pts = M2, n2, pts2
    return {"clip": c, "t": tt, "M": M, "inliers": n, "pts": pts}


SPEEDS = (1.0, 0.5, 0.75, 1.25, 1.5, 2.0)


def align(c, M, film, s, e, fps, t_mid):
    """When the shot starts in the clip, and at what speed: every few frames of the shot against the clip, together.
    One frame alone can't tell a still moment from the next second; the whole shot can. Real speed unless another
    speed fits clearly better (his films are cut at real speed)."""
    H, W = film[0].shape[:2]
    sw, sh = 96, int(96 * H / W)
    D = (e - s) / fps
    lo = max(0.0, t_mid - D * 1.2 - 2.5)
    near = c.near(lo + (min(c.info["dur"], t_mid + D * 1.2 + 2.5) - lo) / 2, (min(c.info["dur"], t_mid + D * 1.2 + 2.5) - lo) / 2)
    if not near: return t_mid - (D / 2), 1.0, 0.0
    S = np.diag([sw / W, sh / H, 1.0])
    A = (S @ np.vstack([cv2.invertAffineTransform(M), [0, 0, 1]]))[:2]   # original (match px) -> small edit px
    ts = np.array([t for t, _ in near])
    small = [cv2.warpAffine(g, A, (sw, sh), flags=cv2.INTER_AREA).astype(np.float32) for _, g in near]
    def z(a): a = a - a.mean(); return a / (np.linalg.norm(a) + 1e-6)
    small = [z(x) for x in small]
    picks = np.linspace(s, e - 1, min(9, e - s)).astype(int)
    eds = [z(cv2.resize(cv2.cvtColor(film[f], cv2.COLOR_BGR2GRAY), (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32)) for f in picks]
    best = {}
    for sp in SPEEDS:
        for t0 in ts:
            idx = [int(np.argmin(np.abs(ts - (t0 + (f - s) / fps * sp)))) for f in picks]
            if t0 + (e - 1 - s) / fps * sp > ts[-1] + 1.0 / c.info["fps"]: continue
            score = float(np.mean([float((small[i] * ed).sum()) for i, ed in zip(idx, eds)]))
            if score > best.get(sp, (-2, 0))[0]: best[sp] = (score, t0)
    if not best: return t_mid - D / 2, 1.0, 0.0
    sp = max(best, key=lambda k: best[k][0])
    if 1.0 in best and best[sp][0] - best[1.0][0] < 0.03: sp = 1.0
    return float(best[sp][1]), sp, best[sp][0]


def coverage(pts, w, h):
    """How much of the edit frame the matched points span, and whether they sit in one half only (a split screen)."""
    if pts is None or len(pts) < 4: return 0.0, True
    x0, y0 = pts.min(0); x1, y1 = pts.max(0)
    area = (x1 - x0) * (y1 - y0) / (w * h)
    one_half = (y1 < h * 0.55) or (y0 > h * 0.45)
    return float(area), bool(one_half)


def half_candidate(r, half, film, s, e, mid, fps, W, H):
    """One picture of a split screen, as a full-frame shot of its own (Creative Ruling 002-E). The same clip and moment,
    framed to the cut's shape: the largest crop of the original that fits, centred where that half of the split looked.
    Never stretched, never filled in: the frame is only what the camera recorded."""
    c, k = r["clip"], r["clip"].k
    M = r["M"].copy(); M[:, :] *= k                    # edit px -> native px of the original
    cy = H * (0.25 if half == "top" else 0.75)
    cx_n, cy_n = (M @ np.array([W / 2, cy, 1.0])).tolist()
    nw, nh = c.info["w"], c.info["h"]
    ch = min(nh, nw * H / W); cw = ch * W / H
    x0 = min(max(cx_n - cw / 2, 0), nw - cw); y0 = min(max(cy_n - ch / 2, 0), nh - ch)
    n = e - s
    t0 = max(0.0, min(r["t"] - (mid - s) / fps, c.info["dur"] - n / fps))
    return {"half": half, "clip": os.path.basename(c.path), "t0": round(t0, 4), "speed": 1,
            "M": [[round(cw / W, 6), 0.0, round(x0, 2)], [0.0, round(ch / H, 6), round(y0, 2)]],
            "scale": round(cw / W, 3), "hdr": c.info["hdr"]}


def cmd_candidates(a):
    """Write one plan per picture of each split-screen shot (or of --shot N): plan-<N>a.json, plan-<N>b.json. Each puts
    that picture full frame in the split's place; the rest of the plan is unchanged. Render both and the Creative
    Director picks one, or neither (then the shot is dropped)."""
    plan = json.load(open(a.plan))
    base = os.path.splitext(a.plan)[0]
    made = []
    for i, sh in enumerate(plan["shots"]):
        if not sh.get("halves") or (a.shot and sh["shot"] != a.shot): continue
        for letter, cand in zip("ab", sh["halves"]):
            p = json.loads(json.dumps(plan))
            x = p["shots"][i]
            for key in ("drop", "black", "halves"): x.pop(key, None)
            x.update({k: cand[k] for k in ("clip", "t0", "speed", "M", "scale", "hdr")}, ok=True,
                     note=f"candidate {letter}: the {cand['half']} picture of the split, full frame (Creative Ruling 002-E)")
            out = f"{base}-{sh['shot']}{letter}.json"
            json.dump(p, open(out, "w"), indent=1); made.append(out)
            print(f"shot {sh['shot']} candidate {letter}: {cand['clip']} @ {cand['t0']:.2f}s, the {cand['half']} picture -> {out}")
    if not made: sys.exit("no split-screen shot with two matched pictures in this plan")
    return 0


def snap_whole(M, scale, angle, W, H, cw, ch):
    """A cut that showed the whole camera frame is set to exactly the whole frame. The fit lands a few pixels off
    (sky and blur leave little to hold on to), and a few pixels past the edge would smear the border in."""
    full = cw / W
    if abs(ch / H - full) > full * 0.01: return M, False             # a different shape: it was cropped
    if abs(scale / full - 1) > 0.025 or abs(angle) > 0.6: return M, False
    if abs(M[0, 2]) > cw * 0.04 or abs(M[1, 2]) > ch * 0.04: return M, False
    return np.array([[full, 0.0, 0.0], [0.0, full, 0.0]]), True


def cmd_match(a):
    cv2.setRNGSeed(0)                                  # the same footage gives the same plan every run
    film, fps = read_film(a.film)
    H, W = film[0].shape[:2]
    names = sorted(f for f in os.listdir(a.originals) if f.lower().endswith(VIDEO_EXT))
    if not names: sys.exit(f"no video files in {a.originals}")
    print(f"indexing {len(names)} clip(s) at {MATCH_W} px, {SEARCH_FPS} fps …", flush=True)
    clips = [Clip(os.path.join(a.originals, n)) for n in names]
    plan = {"film": a.film, "size": [W, H], "fps": fps, "frames": len(film), "shots": []}
    sheet = []
    for i, (s, e) in enumerate(cuts(film)):
        shot = {"shot": i + 1, "frames": [s, e], "seconds": [round(s / fps, 3), round(e / fps, 3)]}
        mid = (s + e) // 2
        gm = cv2.cvtColor(film[mid], cv2.COLOR_BGR2GRAY)
        if gm.mean() < 12 and gm.std() < 6:
            shot.update(black=True, ok=True, note="black frames: rendered black")
            plan["shots"].append(shot)
            continue
        r = best_in(clips, gm)
        if not r or r["inliers"] < 25:
            shot.update(ok=False, note="needs a call: no clip in the folder holds this shot")
            plan["shots"].append(shot)
            continue
        c, k = r["clip"], r["clip"].k
        t0, speed, fit = align(c, r["M"], film, s, e, fps, r["t"])
        M = r["M"].copy()
        M[:, :] *= k                                   # edit px -> native px of the original
        scale = float(np.hypot(*r["M"][0, :2]) * k)
        angle = float(np.degrees(np.arctan2(r["M"][1, 0], r["M"][0, 0])))
        M, whole = snap_whole(M, scale, angle, W, H, c.info["w"], c.info["h"])
        if whole: scale = float(M[0, 0])
        area, one_half = coverage(r["pts"], W, H)
        if one_half:                                   # a plain sky can leave half the frame bare: only a second
            other = gm.copy()                          # picture in the other half makes it a split screen
            ys = r["pts"][:, 1]
            if ys.max() < H * 0.55: other[:int(ys.max()) + 1] = int(gm.mean())
            else: other[int(ys.min()):] = int(gm.mean())
            r2 = best_in(clips, other)
            split = bool(r2 and r2["inliers"] >= 25 and (r2["clip"] is not c or abs(r2["t"] - r["t"]) > 0.3
                                                        or np.abs(r2["M"][:, 2] - r["M"][:, 2]).max() > W * 0.1 / k))
            one_half = split
            if split:                                  # Ruling 002-E: keep both pictures as candidates for a full-frame shot
                top = ys.max() < H * 0.55
                shot["halves"] = [half_candidate(r, "top" if top else "bottom", film, s, e, mid, fps, W, H),
                                  half_candidate(r2, "bottom" if top else "top", film, s, e, mid, fps, W, H)]
                shot["halves"].sort(key=lambda h: h["half"] != "top")   # candidate a is the top picture, b the bottom
        ok = r["inliers"] >= 25 and not one_half and abs(angle) < 2 and area > 0.12
        note = "matched"
        if one_half: note = "needs a call: only one half of the frame matches (a split screen or a collage)"
        elif abs(angle) >= 2: note = f"needs a call: the cut is turned {angle:.1f} degrees from the original"
        elif area <= 0.12: note = "needs a call: too little of the frame matches to trust it"
        if ok and fit < 0.5: ok, note = False, f"needs a call: the shot only loosely follows the clip (fit {fit:.2f})"
        if t0 < -0.05 or t0 + (e - s) / fps * speed > c.info["dur"] + 0.05:
            ok, note = False, "needs a call: the shot runs past the ends of the clip"
        shot.update(clip=os.path.basename(c.path), t0=round(max(0.0, t0), 4), speed=speed, fit=round(fit, 3), M=M.round(4).tolist(),
                    scale=round(scale, 3), angle=round(angle, 2), inliers=r["inliers"], coverage=round(area, 2),
                    hdr=c.info["hdr"], ok=ok, note=note)
        plan["shots"].append(shot)
        # The contact sheet: the published frame beside the same frame cut from the original.
        nat = next(frames(c.path, c.info, "null", c.info["w"], c.info["h"], ss=r["t"], t=0.2))
        clean = cv2.warpAffine(nat, cv2.invertAffineTransform(M), (W, H), flags=cv2.INTER_AREA if scale > 1.5 else cv2.INTER_LINEAR)
        pair = np.hstack([film[mid], clean])
        cv2.putText(pair, f"{i + 1}: {note[:40]}", (8, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
        sheet.append(cv2.resize(pair, (int(pair.shape[1] * 360 / pair.shape[0]), 360)))
        print(f"shot {i + 1:2d} {s / fps:6.2f}-{e / fps:6.2f}s  {os.path.basename(c.path)} @ {t0:.2f}s  x{scale:.2f}  speed {speed}  {note}", flush=True)
    plan["sources"] = names
    base = os.path.splitext(a.film)[0]
    plan["original"] = {"poster_frame": poster_frame(a.film, film),
                        "files": [e for e in ("mp4", "webm", "jpg", "webp", "avif") if os.path.exists(f"{base}.{e}")]}
    json.dump(plan, open(a.plan, "w"), indent=1)
    if sheet:
        rows = [np.hstack(sheet[i:i + 4] + [np.zeros_like(sheet[0])] * (4 - len(sheet[i:i + 4]))) for i in range(0, len(sheet), 4)]
        cv2.imwrite(os.path.splitext(a.plan)[0] + "-sheet.jpg", np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 82])
    bad = [x for x in plan["shots"] if not x["ok"]]
    print(f"plan: {a.plan}  ({len(plan['shots'])} shots, {len(bad)} need a call)")
    return 1 if bad else 0


def poster_frame(path, film):
    """Which frame of the published film its poster shows, so the clean poster is the same moment."""
    base = os.path.splitext(path)[0]
    for ext in (".jpg", ".webp"):
        if os.path.exists(base + ext):
            p = cv2.imread(base + ext)
            if p is None: continue
            h, w = film[0].shape[:2]
            p = cv2.resize(p, (w, h)).astype(np.float32)
            return int(np.argmin([np.abs(f.astype(np.float32) - p).mean() for f in film]))
    return 0


def rate(path):
    """A film's video bitrate in kbit/s (its size over its length: these films carry no sound)."""
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True)
    return int(os.path.getsize(path) * 8 / float(out.stdout.strip()) / 1000)


def cmd_render(a):
    plan = json.load(open(a.plan))
    bad = [s for s in plan["shots"] if not s["ok"] and not s.get("drop")]
    if bad and not a.force:
        sys.exit("needs a call first: " + "; ".join(f"shot {s['shot']}: {s['note']}" for s in bad))
    W0, H0 = plan["size"]
    W, H = (int(v) for v in a.size.split("x")) if a.size else (W0, H0)
    fps = plan["fps"]
    src_dir = a.originals or os.path.dirname(a.plan)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    mp4 = a.out + ".mp4"
    import tempfile
    tmp = tempfile.mkdtemp(prefix="clean-film-render-")
    master = os.path.join(tmp, "master.mkv")               # lossless, so the web files are each encoded once
    enc = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}",
                            "-r", f"{fps}", "-i", "-", "-an", "-c:v", "libx264", "-preset", "ultrafast", "-qp", "0",
                            "-pix_fmt", "yuv420p", master], stdin=subprocess.PIPE)
    poster_at, written, still = plan.get("original", {}).get("poster_frame", 0), 0, None
    S = np.diag([W0 / W, H0 / H, 1.0])                 # output px -> plan's edit px
    for s in plan["shots"]:
        n = s["frames"][1] - s["frames"][0]
        if s.get("drop"): continue
        if s.get("black"):
            for _ in range(n): enc.stdin.write(np.zeros((H, W, 3), np.uint8).tobytes()); written += 1
            continue
        path = os.path.join(src_dir, s["clip"])
        info = probe(path)
        M = np.vstack([np.array(s["M"]), [0, 0, 1]]) @ S   # output px -> original px
        scale = float(np.hypot(M[0, 0], M[0, 1]))
        pre = max(1, int(scale // 1.5))                    # shrink big originals first so nothing aliases
        vf = f"setpts=PTS/{s['speed']}," if s["speed"] != 1 else ""
        vf += f"fps={fps}"
        if pre > 1: vf += f",scale={info['w'] // pre}:{info['h'] // pre}:flags=area"
        ww, hh = (info["w"] // pre, info["h"] // pre) if pre > 1 else (info["w"], info["h"])
        Mp = np.diag([1 / pre, 1 / pre, 1.0]) @ M
        got = 0
        for fr in frames(path, info, vf, ww, hh, ss=s["t0"], t=n / fps * s["speed"] + 0.2):
            if got == n: break
            out = cv2.warpAffine(fr, Mp[:2], (W, H), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            enc.stdin.write(out.tobytes())
            if written == poster_at: still = out
            got += 1; written += 1
        if not got: sys.exit(f"shot {s['shot']}: nothing decoded from {s['clip']} at {s['t0']} s")
        while got < n:                                     # a clip that ends a frame early holds its last frame
            enc.stdin.write(out.tobytes()); got += 1; written += 1
    enc.stdin.close(); enc.wait()
    keep = plan.get("original", {}).get("files", ["mp4", "jpg", "webp"])
    # The same weight as the film it replaces: camera footage carries more fine detail than a cut that went through
    # an app, so a quality setting alone would make the clean film several times heavier on a phone.
    like = getattr(a, "like", None) or plan.get("film")
    kbps = a.kbps if getattr(a, "kbps", None) is not None else (rate(like) if like and os.path.exists(like) else 0)
    x264 = ["-c:v", "libx264", "-profile:v", "high", "-preset", "medium", "-pix_fmt", "yuv420p"]
    if kbps:
        for n in (1, 2):
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", *x264, "-b:v", f"{kbps}k",
                            "-pass", str(n), "-passlogfile", os.path.join(tmp, "x264")]
                           + (["-f", "null", os.devnull] if n == 1 else ["-movflags", "+faststart", "-map_metadata", "-1", mp4]),
                           check=True)
    else:
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", *x264, "-crf", str(a.crf),
                        "-movflags", "+faststart", "-map_metadata", "-1", mp4], check=True)
    if a.webm or "webm" in keep:
        old_webm = os.path.splitext(like)[0] + ".webm" if like else ""
        wk = rate(old_webm) if os.path.exists(old_webm) else kbps
        vp9 = ["-c:v", "libvpx-vp9", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4"]
        if wk:
            for n in (1, 2):
                subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", *vp9, "-b:v", f"{wk}k",
                                "-pass", str(n), "-passlogfile", os.path.join(tmp, "vp9")]
                               + (["-f", "null", os.devnull] if n == 1 else ["-map_metadata", "-1", a.out + ".webm"]), check=True)
        else:
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", master, "-an", *vp9, "-crf", "40", "-b:v", "0",
                            "-map_metadata", "-1", a.out + ".webm"], check=True)
    if still is not None:
        from PIL import Image
        im = Image.fromarray(cv2.cvtColor(still, cv2.COLOR_BGR2RGB))
        im.save(a.out + ".jpg", quality=82, optimize=True, progressive=True)
        im.save(a.out + ".webp", quality=78, method=6)
        if "avif" in keep: im.save(a.out + ".avif", quality=52)
    else:
        print("no poster: the old poster's moment is in a shot that was dropped; pick a frame by hand", file=sys.stderr)
    import shutil
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{os.path.basename(a.out)}: {written} frames, {written / fps:.2f} s, {W}x{H}, poster frame {poster_at}, "
          + (f"{kbps} kbit/s like {os.path.basename(like)}" if kbps else f"crf {a.crf}"))


def selftest():
    """Cut a captioned 'published film' from two repo films, then rebuild it clean from them and compare."""
    import tempfile
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    film_dir = os.path.join(root, "cfc-site", "film")
    tmp = tempfile.mkdtemp(prefix="clean-film-")
    orig = os.path.join(tmp, "originals"); os.makedirs(orig)
    for n in ("road-film-3.mp4", "home-b-hero-1.mp4", "home-film.mp4"):
        src = os.path.join(film_dir, n)
        if not os.path.exists(src):                       # archived off the site (Directive 011, Dec 13, 2026)
            src = os.path.join(root, "archive", "film", n)
        os.symlink(src, os.path.join(orig, n))
    # Three shots, portrait 540x960, each a crop of a landscape original, with a caption burned across the middle.
    shots = [("road-film-3.mp4", 1.00, 1.5, 520, 60, 640), ("home-b-hero-1.mp4", 0.60, 1.2, 300, 0, 810), ("road-film-3.mp4", 5.20, 1.0, 860, 100, 600)]
    parts, truth = [], []
    for i, (n, t, d, x, y, h) in enumerate(shots):
        w = h * 540 // 960
        p = os.path.join(tmp, f"p{i}.mp4")
        vf = f"crop={w}:{h}:{x}:{y},scale=540:960,fps=30"
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(t), "-i", os.path.join(orig, n), "-t", str(d), "-vf",
                        vf + ",drawtext=text='Most mornings I ride':fontcolor=white:fontsize=40:x=(w-tw)/2:y=460:borderw=2",
                        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", p], check=True)
        clean = os.path.join(tmp, f"c{i}.mp4")
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", str(t), "-i", os.path.join(orig, n), "-t", str(d), "-vf", vf,
                        "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", clean], check=True)
        parts.append(p); truth.append(clean)
    def cat(files, out):
        lst = os.path.join(tmp, os.path.basename(out) + ".txt")
        open(lst, "w").write("".join(f"file '{f}'\n" for f in files))
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", out], check=True)
    # A fourth shot as a split screen (two pictures stacked, as the friends film has one): it must stop for a call.
    split = os.path.join(tmp, "p3.mp4")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-ss", "4.0", "-t", "1.0", "-i", os.path.join(orig, "road-film-3.mp4"), "-ss", "2.4",
                    "-t", "0.9", "-i", os.path.join(orig, "home-b-hero-1.mp4"), "-filter_complex",
                    "[0:v]crop=810:720:300:40,scale=540:480[a];[1:v]crop=810:720:500:60,scale=540:480[b];[a][b]vstack=shortest=1,fps=30,"
                    "drawtext=text='I ride with my friends':fontcolor=white:fontsize=40:x=(w-tw)/2:y=460:borderw=2",
                    "-an", "-c:v", "libx264", "-crf", "16", "-preset", "veryfast", "-pix_fmt", "yuv420p", split], check=True)
    edit, ref = os.path.join(tmp, "edit.mp4"), os.path.join(tmp, "ref.mp4")
    cat(parts + [split], edit); cat(truth, ref)
    plan = os.path.join(tmp, "plan.json")
    ns = argparse.Namespace
    cmd_match(ns(film=edit, originals=orig, plan=plan))
    P = json.load(open(plan))
    assert len(P["shots"]) == 4, [s["seconds"] for s in P["shots"]]
    assert not P["shots"][3]["ok"] and "split" in P["shots"][3]["note"], P["shots"][3]
    try:
        cmd_render(argparse.Namespace(plan=plan, out=os.path.join(tmp, "x"), size=None, crf=16, webm=False, originals=orig, force=False, like=None, kbps=0))
        raise AssertionError("rendered with a shot waiting for a call")
    except SystemExit:
        pass
    halves = P["shots"][3].get("halves") or []
    assert [h["clip"] for h in halves] == ["road-film-3.mp4", "home-b-hero-1.mp4"], halves
    assert [h["half"] for h in halves] == ["top", "bottom"], halves
    assert abs(halves[0]["t0"] - 4.0) <= 3 / 30 and abs(halves[1]["t0"] - 2.4) <= 3 / 30, [h["t0"] for h in halves]
    # Both candidates render: candidate a shows the top picture's clip full frame in the split's place, b the bottom's.
    assert cmd_candidates(ns(plan=plan, shot=4)) == 0
    split_from = sum(s["frames"][1] - s["frames"][0] for s in P["shots"][:3])
    def small(f): return cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (54, 96)).astype(np.float32)
    def corr(x, y): x = x - x.mean(); y = y - y.mean(); return float((x * y).sum() / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-6))
    for letter, (clip, t) in zip("ab", (("road-film-3.mp4", 4.0), ("home-b-hero-1.mp4", 2.4))):
        cp = os.path.join(tmp, f"plan-4{letter}.json")
        Q = json.load(open(cp))
        for x in Q["shots"]: x.setdefault("ok", True)
        cmd_render(ns(plan=cp, out=os.path.join(tmp, f"cand-{letter}"), size=None, crf=16, webm=False, originals=orig, force=False))
        got_c, _ = read_film(os.path.join(tmp, f"cand-{letter}.mp4"))
        f = got_c[split_from + 10]
        info = probe(os.path.join(orig, clip))
        x = Q["shots"][3]; M = np.array(x["M"])
        nat = next(frames(os.path.join(orig, clip), info, "null", info["w"], info["h"], ss=x["t0"] + 10 / 30, t=0.1))
        want_c = cv2.warpAffine(nat, M, (540, 960), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_LINEAR)
        other = "home-b-hero-1.mp4" if letter == "a" else "road-film-3.mp4"
        oi = probe(os.path.join(orig, other))
        nat_o = next(frames(os.path.join(orig, other), oi, "null", oi["w"], oi["h"], ss=2.4 if letter == "a" else 4.0, t=0.1))
        want_o = cv2.resize(nat_o[:, (oi["w"] - oi["h"] * 540 // 960) // 2:][:, :oi["h"] * 540 // 960], (540, 960))
        assert corr(small(f), small(want_c)) > 0.9, (letter, corr(small(f), small(want_c)))
        assert corr(small(f), small(want_c)) > corr(small(f), small(want_o)) + 0.1, letter
    P["shots"][3]["drop"] = True                       # the person's call: leave the split shot out
    json.dump(P, open(plan, "w"))
    for s, (n, t, d, x, y, h) in zip(P["shots"], shots):
        assert s["ok"] and s["clip"] == n, s
        assert abs(s["t0"] - t) <= 1.5 / 30, (s["t0"], t)
        assert abs(s["M"][0][2] - x) <= 4 and abs(s["M"][1][2] - y) <= 4, (s["M"], x, y)
        assert abs(s["scale"] - h / 960) <= 0.02, (s["scale"], h / 960)
    cmd_render(ns(plan=plan, out=os.path.join(tmp, "clean"), size=None, crf=16, webm=False, originals=orig, force=False, like=None, kbps=0))
    got, _ = read_film(os.path.join(tmp, "clean.mp4"))
    want, _ = read_film(ref)
    pub, _ = read_film(edit)
    assert abs(len(got) - len(want)) <= 1, (len(got), len(want))
    band = slice(440, 520)
    for i in range(0, min(len(got), len(want)) - 1, 7):
        g, w_, p = (f[band].astype(np.float32) for f in (got[i], want[i], pub[i]))
        assert np.abs(g - w_).mean() < 9, f"frame {i} doesn't match the clean original ({np.abs(g - w_).mean():.1f})"
        assert np.abs(g - p).mean() > np.abs(g - w_).mean() + 4, f"frame {i} still looks like the captioned film"
    print("selftest: a split screen stops for a call and keeps both pictures as full-frame candidates; 3 shots found in the right clips at the right moments and framing; the rebuilt film matches the clean originals and carries no caption.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    m = sub.add_parser("match"); m.add_argument("--film", required=True); m.add_argument("--originals", required=True); m.add_argument("--plan", required=True)
    r = sub.add_parser("render"); r.add_argument("--plan", required=True); r.add_argument("--out", required=True)
    r.add_argument("--originals", help="the folder the plan was matched against (default: beside the plan)")
    r.add_argument("--size", help="WxH (default: the published film's size)"); r.add_argument("--crf", type=int, default=26)
    r.add_argument("--webm", action="store_true"); r.add_argument("--force", action="store_true")
    c = sub.add_parser("candidates"); c.add_argument("--plan", required=True); c.add_argument("--shot", type=int)
    r.add_argument("--like", help="encode to this film's bitrate (default: the published film the plan came from)")
    r.add_argument("--kbps", type=int, help="encode to this bitrate instead; 0 uses --crf")
    sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "match": sys.exit(cmd_match(a))
    if a.cmd == "render": cmd_render(a)
    if a.cmd == "candidates": sys.exit(cmd_candidates(a))
    if a.cmd == "selftest": selftest()


if __name__ == "__main__":
    main()
