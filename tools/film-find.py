#!/usr/bin/env python3
"""Cycle for Change: find the camera clips behind a published film in Robert's Photos library (Ruling 002-D.1).

The clean-film standard rebuilds a failing film from its camera originals (tools/clean-film.py). This is the step
before: which clips are they? Social exports are not originals, and the CFC Stockpile holds only a few clips; the
originals are in Photos. The library is read only here: nothing in it is opened for writing, moved or changed.

  1. Every video in a date window is read from the library's own database (Photos.sqlite, opened immutable): its
     Photos ID, date, length, the app that made it (the camera, an editor, Messages) and its original file name.
  2. Each one is compared with the film by the preview frames Photos keeps for its timeline (resources/derivatives/cvt,
     a frame every couple of seconds; the poster frame when there are none), so iCloud-only videos are searched too,
     without downloading anything. The film is sampled every half second, words masked out (--mask), and every preview
     frame is tried at a few zooms and positions, since a cut often shows part of the camera frame.
  3. It writes, per sample of the film, the best clips with their scores and whether the original file is on the Mac
     or only in iCloud, plus a contact sheet (the film's frame, then the best preview frames). --queue puts the top
     iCloud-only camera originals into the stockpile's icloud_ids.txt for `Fetch from iCloud`, which exports them
     unedited into _incoming/.

Then check the likely clips frame by frame with `tools/clean-film.py match` (it finds the exact second, speed and
framing) and rebuild with `render`. The ranking is a shortlist, never the answer: a person looks at the sheet.

  python3 tools/film-find.py --film cfc-site/film/shop-ride-7.mp4 --library "<Photos Library.photoslibrary>" \
      --from 2026-10-08 --to 2026-10-10 --out <folder> [--mask 0.5:0.7] [--top 8] [--queue 2 --ids <icloud_ids.txt>]
  python3 tools/film-find.py selftest

The output holds Photos IDs and file names from his library: it stays on his Mac or in a scratch folder, never in git.
Tests: tools/test/film-find.test.js.
"""
import argparse, datetime, glob, importlib.util, json, os, sqlite3, sys

import cv2
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location("clean_film", os.path.join(HERE, "clean-film.py"))
CF = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(CF)

APPLE_EPOCH = 978307200
# Who made a video, from the app that saved it into Photos. A camera's own file is an original: the iPhone camera
# (also from inside Messages), his DJI cameras (DJI Mimo, GoLite), his HOVER drone, his Meta glasses (Meta View), or no
# app at all (older and synced captures). A clip someone sent (Messages, AirDrop) is an original too, but not his.
# Everything else is an edit or an export of footage (CapCut, Instagram, TikTok, Claude, Photos' own saved copies …).
CAMERA = {"", "com.apple.camera", "com.apple.camera.CameraMessagesApp", "com.dji.mimo", "com.dji.golite",
          "com.zerozerorobotics.hover", "com.facebook.stellaapp"}
RECEIVED = {"com.apple.MobileSMS", "com.apple.sharingd"}
W = np.array([1.0, 0.6, 0.6])              # L counts most; a and b keep the jersey colors in the match
ZOOMS = (1.0, 1.25, 1.5)


def library_videos(lib, start, end):
    """Videos in [start, end] (dates, UTC), from the library's database, read only."""
    db = sqlite3.connect(f"file:{os.path.join(lib, 'database', 'Photos.sqlite')}?mode=ro&immutable=1", uri=True)
    a0 = (datetime.datetime.fromisoformat(start) - datetime.datetime(1970, 1, 1)).total_seconds() - APPLE_EPOCH
    a1 = (datetime.datetime.fromisoformat(end) + datetime.timedelta(days=1) - datetime.datetime(1970, 1, 1)).total_seconds() - APPLE_EPOCH
    rows = db.execute("""select z.ZUUID, z.ZDATECREATED, z.ZDURATION, z.ZWIDTH, z.ZHEIGHT, z.ZDIRECTORY, z.ZFILENAME,
        coalesce(a.ZIMPORTEDBYBUNDLEIDENTIFIER,''), coalesce(a.ZORIGINALFILENAME,'')
        from ZASSET z left join ZADDITIONALASSETATTRIBUTES a on a.ZASSET = z.Z_PK
        where z.ZKIND = 1 and coalesce(z.ZTRASHEDSTATE,0) = 0 and z.ZDATECREATED between ? and ?
        order by z.ZDATECREATED""", (a0, a1)).fetchall()
    out = []
    for u, dc, dur, w, h, d, fn, bundle, ofn in rows:
        orig = os.path.join(lib, "originals", d or "", fn or "")
        out.append({"uuid": u, "date": datetime.datetime.fromtimestamp(dc + APPLE_EPOCH, datetime.timezone.utc).strftime("%Y-%m-%d %H:%M"),
                    "seconds": round(dur or 0, 1), "size": f"{w}x{h}", "app": bundle, "name": ofn,
                    "camera": bundle in CAMERA or bundle in RECEIVED, "received": bundle in RECEIVED,
                    "local": os.path.isfile(orig), "path": orig if os.path.isfile(orig) else None})
    return out


def previews(lib, u):
    """The timeline preview frames Photos keeps for a video, else its poster frame."""
    fs = sorted(glob.glob(os.path.join(lib, "resources", "derivatives", "cvt", u[0], u, "*.jpeg")))
    return fs or glob.glob(os.path.join(lib, "resources", "derivatives", "masters", u[0], f"{u}_4_5005_c.jpeg"))


def lab(img, gw, gh):
    return cv2.cvtColor(cv2.resize(img, (gw, gh), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB).astype(np.float32)


def norm(D, mask):
    X = D[:, mask, :]
    X = X - X.mean(1, keepdims=True)
    return X / (np.linalg.norm(X, axis=1, keepdims=True) + 1e-6)


def crops(img, aspect, gw, gh):
    """The frame at the film's shape: the largest crop that fits, then zoomed in, at a few heights."""
    H, Wd = img.shape[:2]
    cw, ch = (Wd, Wd / aspect) if Wd / H < aspect else (H * aspect, H)
    out = []
    for z in ZOOMS:
        w, h = int(cw / z), int(ch / z)
        for yo in ((0.5,) if z == 1.0 else (0.35, 0.5, 0.65)):
            x, y = (Wd - w) // 2, int((H - h) * yo)
            out.append(lab(img[y:y + h, x:x + w], gw, gh))
    return np.array(out)


def rank(film, fps, vids, lib, mask_rows, every=0.5, top=8, log=print):
    H, Wd = film[0].shape[:2]
    aspect = Wd / H
    gw, gh = (9, 16) if aspect < 1 else (16, 9)
    gw, gh = (max(6, round(12 * aspect)), 12) if 0.7 < aspect < 1.4 else (gw, gh)
    mask = np.ones((gh, gw), bool)
    if mask_rows:
        a, b = mask_rows
        mask[int(a * gh):int(np.ceil(b * gh)), :] = False
    step = max(1, int(round(every * fps)))
    picks = list(range(step // 2, len(film), step))
    Q = norm(np.array([lab(film[i], gw, gh) for i in picks]), mask)
    best = np.full((len(picks), len(vids)), -9.0)
    where = np.zeros((len(picks), len(vids)), int)
    for j, v in enumerate(vids):
        for k, f in enumerate(previews(lib, v["uuid"])):
            img = cv2.imread(f, cv2.IMREAD_REDUCED_COLOR_4)
            if img is None: continue
            V = norm(crops(img, aspect, gw, gh), mask)
            s = (np.einsum("qcd,vcd->qvd", Q, V) * W).sum(-1).max(1) / W.sum()
            better = s > best[:, j]
            best[better, j] = s[better]; where[better, j] = k
        if j and j % 200 == 0: log(f"  {j} of {len(vids)} videos")
    shots = CF.cuts(film)
    cam = np.array([v["camera"] for v in vids], bool)
    rows = []
    for qi, i in enumerate(picks):
        order = np.argsort(-best[qi])
        shot = next(n for n, (a, b) in enumerate(shots, 1) if a <= i < b)
        pick = lambda js: [dict(vids[j], score=round(float(best[qi, j]), 3), preview=int(where[qi, j])) for j in js]
        # Edited exports of the same footage (a reel, an editor's copy) often lead; the camera's own files are listed
        # on their own too, since those are what a clean cut is rebuilt from.
        rows.append({"at": round(i / fps, 2), "shot": shot, "top": pick(order[:top]), "camera": pick([j for j in order if cam[j]][:top])})
    return rows, picks


def by_shot(rows, top=5, key="top"):
    """Per shot of the film, the videos that lead it: each video's best score over the shot's samples. A single
    sample can fall between two of Photos' preview frames; the shot as a whole rarely does. key="camera" for the
    camera's own files only."""
    out = {}
    for r in rows:
        d = out.setdefault(r["shot"], {})
        for t in r[key]:
            if t["uuid"] not in d or t["score"] > d[t["uuid"]]["score"]: d[t["uuid"]] = dict(t, at=r["at"])
    return {s: sorted(d.values(), key=lambda t: -t["score"])[:top] for s, d in sorted(out.items())}


def sheet(film, picks, rows, lib, path, n=6):
    tiles = []
    for i, r in zip(picks, rows):
        h = 200
        row = [cv2.resize(film[i], (int(film[i].shape[1] * h / film[i].shape[0]), h))]
        for t in r["top"][:n]:
            fs = previews(lib, t["uuid"])
            img = cv2.imread(fs[t["preview"]]) if fs else None
            img = np.zeros((h, 112, 3), np.uint8) if img is None else cv2.resize(img, (int(img.shape[1] * h / img.shape[0]), h))
            img = cv2.copyMakeBorder(img, 0, 16, 0, 0, cv2.BORDER_CONSTANT, value=(255, 255, 255))
            cv2.putText(img, f"{t['uuid'][:4]} {t['date'][5:10]} {t['score']:.2f}{'' if t['camera'] else ' x'}", (2, h + 12),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.32, (0, 0, 0), 1, cv2.LINE_AA)
            row.append(img)
        row[0] = cv2.copyMakeBorder(row[0], 0, 16, 0, 6, cv2.BORDER_CONSTANT, value=(255, 255, 255))
        cv2.putText(row[0], f"{r['at']:.1f}s shot {r['shot']}", (2, h + 12), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (0, 0, 180), 1, cv2.LINE_AA)
        line = np.hstack(row)
        tiles.append(line)
    wmax = max(t.shape[1] for t in tiles)
    cv2.imwrite(path, np.vstack([cv2.copyMakeBorder(t, 0, 4, 0, wmax - t.shape[1], cv2.BORDER_CONSTANT, value=(255, 255, 255)) for t in tiles]),
                [cv2.IMWRITE_JPEG_QUALITY, 80])


def cmd_find(a):
    lib = os.path.expanduser(a.library)
    film, fps = CF.read_film(a.film)
    vids = library_videos(lib, a.start, a.end)
    print(f"{len(vids)} videos in Photos from {a.start} to {a.end}; {len(film)} frames of film at {fps:g} fps")
    mask = tuple(float(x) for x in a.mask.split(":")) if a.mask else None
    rows, picks = rank(film, fps, vids, lib, mask, every=a.every, top=a.top)
    os.makedirs(a.out, exist_ok=True)
    base = os.path.join(a.out, os.path.splitext(os.path.basename(a.film))[0])
    json.dump({"film": a.film, "window": [a.start, a.end], "mask": mask, "shots": by_shot(rows),
               "camera": by_shot(rows, key="camera"), "samples": rows},
              open(base + "-find.json", "w"), indent=1)
    sheet(film, picks, rows, lib, base + "-find.jpg")
    shots = by_shot(rows, key="camera")
    for shot, ts in shots.items():
        print(f"shot {shot}: " + "; ".join(f"{t['name'] or t['uuid'][:8]} {t['date']} {t['score']:.2f}"
                                           f"{' (sent to him)' if t['received'] else ''}{'' if t['local'] else ' (iCloud)'}" for t in ts[:3]))
    if a.queue and a.ids:
        want = [t["uuid"] for ts in shots.values() for t in ts[:a.queue] if not t["local"]]
        have = open(a.ids).read().split() if os.path.exists(a.ids) else []
        new = [u for u in dict.fromkeys(want) if u not in have]
        if new:
            with open(a.ids, "a") as f: f.write("".join(u + "\n" for u in new))
        print(f"queued {len(new)} iCloud-only clip(s) in {a.ids}")
    print(f"wrote {base}-find.json and {base}-find.jpg")


def selftest():
    """A tiny fake library from repo footage: the right clip must lead for every sample of a captioned cut."""
    import tempfile, uuid as U
    root = os.path.dirname(HERE)
    tmp = tempfile.mkdtemp(prefix="film-find-")
    lib = os.path.join(tmp, "Photos Library.photoslibrary")
    os.makedirs(os.path.join(lib, "database"))
    db = sqlite3.connect(os.path.join(lib, "database", "Photos.sqlite"))
    db.execute("create table ZASSET (Z_PK integer primary key, ZUUID, ZKIND, ZTRASHEDSTATE, ZDATECREATED, ZDURATION, ZWIDTH, ZHEIGHT, ZDIRECTORY, ZFILENAME)")
    db.execute("create table ZADDITIONALASSETATTRIBUTES (ZASSET, ZIMPORTEDBYBUNDLEIDENTIFIER, ZORIGINALFILENAME)")
    srcs = {n: str(U.uuid4()).upper() for n in ("road-film-3.mp4", "home-b-hero-1.mp4", "home-film.mp4", "hero-phone-8.mp4")}
    t0 = (datetime.datetime(2026, 9, 1) - datetime.datetime(1970, 1, 1)).total_seconds() - APPLE_EPOCH
    for k, (n, u) in enumerate(srcs.items(), 1):
        cap = cv2.VideoCapture(os.path.join(root, "cfc-site", "film", n))
        fps = cap.get(cv2.CAP_PROP_FPS) or 30; total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        d = os.path.join(lib, "resources", "derivatives", "cvt", u[0], u); os.makedirs(d)
        for m, f in enumerate(range(0, total, int(fps * 1.5))):        # a preview every 1.5 s, as Photos keeps them
            cap.set(cv2.CAP_PROP_POS_FRAMES, f); ok, fr = cap.read()
            if ok: cv2.imwrite(os.path.join(d, f"{u}_cvt_t{m:04d}.jpeg"), cv2.resize(fr, (fr.shape[1] // 2, fr.shape[0] // 2)))
        db.execute("insert into ZASSET values (?,?,1,0,?,?,0,0,'X',?)", (k, u, t0 + k * 3600, total / fps, f"{u}.mov"))
        db.execute("insert into ZADDITIONALASSETATTRIBUTES values (?,?,?)", (k, "com.apple.camera", n))
    db.commit(); db.close()
    # The published cut: 1.5 s of road-film-3 (its mountain road, not the drone take home-b-hero-1 shares) then 1.5 s of
    # hero-phone-8, cropped to 9:16, a caption across the middle.
    cut = []
    for n, at in (("road-film-3.mp4", 6.0), ("hero-phone-8.mp4", 1.0)):
        cap = cv2.VideoCapture(os.path.join(root, "cfc-site", "film", n)); fps = cap.get(cv2.CAP_PROP_FPS) or 30
        cap.set(cv2.CAP_PROP_POS_FRAMES, int(at * fps))
        for _ in range(45):
            ok, fr = cap.read()
            if not ok: break
            h, w = fr.shape[:2]; cw = min(w, int(h * 9 / 16)); x = (w - cw) // 2
            fr = cv2.resize(fr[:, x:x + cw], (360, 640))
            cv2.putText(fr, "Words on the film.", (30, 380), cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 255, 255), 3, cv2.LINE_AA)
            cut.append(fr)
    rows, _ = rank(cut, 30.0, library_videos(lib, "2026-09-01", "2026-09-02"), lib, (0.52, 0.66), log=lambda *x: None)
    shots = by_shot(rows)
    first = {}
    for r in rows: first.setdefault(r["shot"], r["at"])
    assert len(shots) >= 2, ("the cut wasn't found", list(shots))
    for s in shots:                                    # its own cuts may split a source in two; each half still counts
        n = "road-film-3.mp4" if first[s] < 1.5 else "hero-phone-8.mp4"
        lead = shots[s]
        assert lead[0]["uuid"] == srcs[n], (f"shot {s} led by the wrong clip", [(t["name"], t["score"]) for t in lead])
        assert lead[0]["score"] - lead[1]["score"] > 0.05, (f"shot {s}: no clear margin", [(t["name"], t["score"]) for t in lead])
    print(f"selftest ok: {len(shots)} shots, each led by its own clip ({tmp})")


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "selftest":
        selftest(); return
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--film", required=True); ap.add_argument("--library", required=True)
    ap.add_argument("--from", dest="start", required=True, help="first day, YYYY-MM-DD (UTC, as Photos keeps it)")
    ap.add_argument("--to", dest="end", required=True, help="last day, YYYY-MM-DD")
    ap.add_argument("--out", required=True); ap.add_argument("--mask", help="rows to ignore, as fractions of the height: 0.52:0.70")
    ap.add_argument("--every", type=float, default=0.5); ap.add_argument("--top", type=int, default=8)
    ap.add_argument("--queue", type=int, default=0, help="per shot, how many iCloud-only camera originals to queue")
    ap.add_argument("--ids", help="the stockpile's _tools/icloud_ids.txt")
    cmd_find(ap.parse_args())


if __name__ == "__main__":
    main()
