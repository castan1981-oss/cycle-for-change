#!/usr/bin/env python3
"""Cycle for Change: a read-only inventory of Robert's photographs and films (Creative Ruling 002-E, Dec 13, 2026).

The workflow is design/INTAKE.md. This tool reads what was listed and copied from a folder on Robert's Mac and writes an
inventory and numbered contact sheets for the Creative Director. It never touches the Mac (it only sees copies), never
writes inside the repo, and never alters a picture: thumbnails are scaled copies, nothing is drawn on them.

  python3 tools/media-intake.py inventory --listing listing.json --staged <copies> --out <dir outside git>
                                          [--manifest manifest.csv] [--notes notes.json] [--name "CFC Stockpile"]
  python3 tools/media-intake.py sheets --inventory <dir>/inventory.json --out <dir>
  python3 tools/media-intake.py selftest

--listing is the JSON that device_list_dir returns for the folder (recursive): it is the record of what exists, so
items whose copies weren't staged are still inventoried. --staged is where the copies landed (the folder's own layout).
--manifest is the CFC Stockpile's manifest.csv (category, size, date, city, Photos ID for every web copy); without one,
every picture and film in the listing is an item. --notes moves or flags single items: {"<file>": {"category":
"racing", "flags": ["private: his home"]}}.
"""
import argparse, csv, hashlib, html, json, os, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = (".jpg", ".jpeg", ".png", ".heic", ".heif", ".tif", ".tiff", ".dng", ".webp")
VID = (".mov", ".mp4", ".m4v")
WORK_DIRS = ("_review/", "_tools/", "_export/", "_incoming/")
CATS = [("documentary", "DOC", "Documentary photography"), ("films", "FILM", "Cycling films"),
        ("personal", "PER", "Personal history"), ("community", "COM", "Community"),
        ("racing", "RACE", "Racing"), ("environmental", "ENV", "Environmental imagery"), ("unsorted", "NEW", "Not yet sorted")]
STOCK_CAT = {"01-riding": "documentary", "02-portraits": "documentary", "03-bike-and-gear": "documentary",
             "04-the-road": "documentary", "05-desert-and-sky": "environmental", "06-albus-and-the-airstream": "personal",
             "07-group-rides": "community", "video": "films"}
EDIT_NAMES = (("facetune", "Facetune export"), ("composed", "a drone app's composed export"), ("reel", "an edited reel"),
              ("capcut", "a CapCut export"), ("edit", "an edited export"))


def mb(n): return f"{n / 1e6:.1f} MB" if n else "?"


def dhash(path):
    """A 64-bit fingerprint of the picture's shape (9x8 grey, left-right differences). None if it can't be read."""
    try:
        from PIL import Image
        im = Image.open(path).convert("L").resize((9, 8))
        px = list(im.tobytes())
        return sum(1 << i for i in range(64) if px[(i // 8) * 9 + i % 8] > px[(i // 8) * 9 + i % 8 + 1])
    except Exception:
        return None


def ham(a, b): return bin(a ^ b).count("1")


def size_of(path):
    try:
        from PIL import Image
        return Image.open(path).size
    except Exception:
        return None


def load_listing(p):
    j = json.load(open(p))
    files = {e["name"]: e for e in j.get("entries", []) if e.get("type") == "file"}
    return files


def items_from_manifest(manifest, files):
    rows = list(csv.DictReader(open(manifest)))
    by_id = {}
    for name, e in files.items():
        if name.startswith("_originals/"):
            parts = name.split("/")
            if len(parts) == 3: by_id.setdefault(parts[1], []).append((parts[2], e.get("size", 0)))
    items, seen = [], set()
    for r in rows:
        kind = "film" if r["category"] == "video" else "photo"
        pid = r.get("photos_id") or ""
        it = {"file": r["file"], "kind": kind, "group": r["category"], "category": STOCK_CAT.get(r["category"], "unsorted"),
              "date": r.get("date") or "", "place": r.get("city") or "", "copy_size": f'{r["width"]}×{r["height"]}',
              "seconds": r.get("seconds") or "", "photos_id": pid, "thumb": r.get("thumb") or r.get("poster") or "",
              "flags": [], "copy_bytes": files.get(r["file"], {}).get("size", 0)}
        orig = [(f, s) for f, s in by_id.get(pid, []) if not f.lower().endswith(".aae")]
        aae = [f for f, s in by_id.get(pid, []) if f.lower().endswith(".aae")]
        if orig:
            seen.add(pid)
            want = [x for x in orig if (x[0].lower().endswith(VID) if kind == "film" else x[0].lower().endswith(IMG))] or orig
            it["original"] = "Original export here: " + ", ".join(f"_originals/{pid}/{f} ({mb(s)})" for f, s in want)
            it["original_short"] = "Original here: " + ", ".join(f"{f} ({mb(s)})" for f, s in want)
            if kind == "photo" and any(f.lower().endswith(VID) for f, s in orig):
                it["original"] += "; a Live Photo (its short video is beside it)"; it["original_short"] += ", a Live Photo"
        else:
            it["original"] = f"In Photos only (ID {pid}); here, the web copy" if pid else "Only the web copy here"
            it["original_short"] = f"Original in Photos (ID {pid[:8]}…)" if pid else "Only the web copy"
        if aae: it["flags"].append("edited in Photos: an edit file (.aae) sits beside the original")
        for f, s in orig:
            for key, what in EDIT_NAMES:
                if key in f.lower(): it["flags"].append(f"edited export: {what} ({f})")
        it["flags"].append("web copy: silent, re-encoded, up to 1920 px" if kind == "film" else "web copy: 2400 px, location stripped")
        if r["category"] == "07-group-rides": it["flags"].append("rights: other people recognisable; their OK is needed")
        if r["category"] == "02-portraits": it["flags"].append("rights: who took it isn't recorded (unless it's a selfie)")
        items.append(it)
    for pid, fs in by_id.items():                      # originals with no web copy: still inventoried
        if pid in seen: continue
        for f, s in fs:
            if f.lower().endswith(".aae"): continue
            kind = "film" if f.lower().endswith(VID) else "photo"
            it = {"file": f"_originals/{pid}/{f}", "kind": kind, "group": "_originals", "category": "unsorted", "date": "",
                  "place": "", "copy_size": "", "seconds": "", "photos_id": pid, "thumb": "", "flags": [],
                  "original": f"This is the original export ({mb(s)}); no web copy", "original_short": f"This is the original ({mb(s)})", "copy_bytes": s}
            for key, what in EDIT_NAMES:
                if key in f.lower(): it["flags"].append(f"edited export: {what}")
            items.append(it)
    return items


def items_from_folder(files):
    """Any folder: every picture and film is an item; a phone-size copy of the same name is its thumbnail."""
    by_stem = {}
    for name, e in files.items():
        if any(name.startswith(d) or f"/{d}" in name for d in WORK_DIRS): continue
        low = name.lower()
        if not low.endswith(IMG + VID): continue
        stem = os.path.splitext(os.path.basename(name))[0]
        by_stem.setdefault(stem, []).append((name, e.get("size", 0)))
    items = []
    for stem, fs in sorted(by_stem.items()):
        fs.sort(key=lambda x: -x[1])
        big, small = fs[0], fs[-1]
        kind = "film" if big[0].lower().endswith(VID) else "photo"
        it = {"file": big[0], "kind": kind, "group": os.path.dirname(big[0]) or ".", "category": "unsorted", "date": "",
              "place": "", "copy_size": "", "seconds": "", "photos_id": "", "thumb": small[0], "flags": [],
              "original": f"Full-size file here ({mb(big[1])})", "original_short": f"Full size here ({mb(big[1])})", "copy_bytes": big[1]}
        for key, what in EDIT_NAMES:
            if key in big[0].lower(): it["flags"].append(f"edited export: {what}")
        if len(fs) > 1: it["flags"].append("also here as " + ", ".join(f[0] for f in fs[1:]))
        items.append(it)
    return items


def work_files(files):
    out = {}
    for name, e in files.items():
        top = name.split("/")[0] + ("/" if "/" in name else "")
        if top in WORK_DIRS or name.lower().endswith((".zip", ".html", ".command", ".csv", ".md", ".txt", ".json", ".py", ".log", ".ds_store")):
            out[top] = out.get(top, 0) + 1
    return out


def site_prints():
    prints = {}
    for d in ("cfc-site/photos", "cfc-site/img/home-b", "cfc-site/img/today"):
        full = os.path.join(ROOT, d)
        if not os.path.isdir(full): continue
        for f in os.listdir(full):
            if f.lower().endswith((".jpg", ".jpeg")):
                h = dhash(os.path.join(full, f))
                if h is not None: prints[f"{d}/{f}"] = h
    return prints


def cmd_inventory(a):
    files = load_listing(a.listing)
    items = items_from_manifest(a.manifest, files) if a.manifest else items_from_folder(files)
    notes = json.load(open(a.notes)) if a.notes else {}
    for it in items:
        n = notes.get(it["file"]) or notes.get(os.path.basename(it["file"])) or {}
        if n.get("category"): it["category"] = n["category"]
        it["flags"] += n.get("flags", [])
        if n.get("date") and not it["date"]: it["date"] = n["date"]
        if n.get("place") and not it["place"]: it["place"] = n["place"]
        t = os.path.abspath(os.path.join(a.staged, it["thumb"])) if it["thumb"] else ""
        it["thumb_path"] = t if t and os.path.exists(t) else ""
        it["print"] = dhash(it["thumb_path"]) if it["thumb_path"] else None
        if not it["copy_size"] and it["thumb_path"]:
            sz = size_of(it["thumb_path"])
            if sz: it["copy_size"] = f"{sz[0]}×{sz[1]} (staged copy)"
    order = {c[0]: i for i, c in enumerate(CATS)}
    items.sort(key=lambda x: (order.get(x["category"], 99), x["date"] or "9999", x["file"]))
    counters = {}
    prefix = {c[0]: c[1] for c in CATS}
    for it in items:
        counters[it["category"]] = counters.get(it["category"], 0) + 1
        it["n"] = f'{prefix.get(it["category"], "NEW")} {counters[it["category"]]:03d}'
    # duplicates and near copies (same moment), and pictures already on the site
    fp = [(it, it["print"]) for it in items if it["print"] is not None]
    for i, (x, hx) in enumerate(fp):
        for y, hy in fp[i + 1:]:
            d = ham(hx, hy)
            if d <= 4:
                y["flags"].append(f"duplicate: looks the same as {x['n']} (a copy or a burst twin)"); x["flags"].append(f"duplicate: looks the same as {y['n']} (a copy or a burst twin)")
            elif d <= 9 and x["kind"] == y["kind"] == "photo":
                y["flags"].append(f"near copy of {x['n']} (same moment)"); x["flags"].append(f"near copy of {y['n']} (same moment)")
    site = site_prints() if not a.no_site else {}
    for it, h in fp:
        hits = sorted((ham(h, s), k) for k, s in site.items() if ham(h, s) <= 5)
        if hits: it["flags"].append("on the site as " + ", ".join(sorted({os.path.basename(k) for _, k in hits})))
    os.makedirs(a.out, exist_ok=True)
    cols = ["n", "category", "file", "kind", "date", "place", "copy_size", "seconds", "original", "photos_id", "flags"]
    with open(os.path.join(a.out, "inventory.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore"); w.writeheader()
        for it in items: w.writerow({**it, "flags": "; ".join(it["flags"])})
    meta = {"name": a.name, "listing": os.path.basename(a.listing), "items": len(items), "work_files": work_files(files),
            "counts": {c[2]: sum(1 for it in items if it["category"] == c[0]) for c in CATS}}
    json.dump({"meta": meta, "items": [{k: v for k, v in it.items() if k != "print"} for it in items]},
              open(os.path.join(a.out, "inventory.json"), "w"), indent=1, ensure_ascii=False)
    print(f"{a.name}: {len(items)} items -> {a.out}/inventory.csv")
    for k, v in meta["counts"].items():
        if v: print(f"  {k}: {v}")
    return 0


CSS = """@font-face{font-family:O;src:url(%(font)s) format('woff2');font-weight:100 900}
*{box-sizing:border-box}body{margin:0;padding:48px 56px 64px;background:#EFEDEA;color:#1C1A22;font:15px/1.4 O,sans-serif}
h1{font-size:32px;font-weight:800;margin:0 0 6px}.lede{color:#4A4E55;margin:0 0 26px;max-width:72em}
.g{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:22px 18px;align-items:start}
.c img,.c .x{display:block;width:100%%;height:210px;object-fit:contain;background:#D7D5D0}
.c .x{display:flex;align-items:center;justify-content:center;color:#4A4E55;font-size:13px;text-align:center;padding:8px;height:56px}
.n{font-weight:800;font-size:14px;margin-top:7px}.f{font-weight:700;font-size:12.5px;word-break:break-all}
.m{font-size:12.5px;color:#4A4E55;overflow-wrap:anywhere}.fl{font-size:12px;font-weight:700;color:#983359;margin-top:2px;overflow-wrap:anywhere}"""


def cmd_sheets(a):
    inv = json.load(open(a.inventory))
    meta, items = inv["meta"], inv["items"]
    os.makedirs(a.out, exist_ok=True)
    font = "file://" + os.path.join(ROOT, "cfc-site", "fonts", "overpass-latin.woff2")
    small = os.path.join(os.path.abspath(a.out), "_th")
    os.makedirs(small, exist_ok=True)

    def shrink(src, key):
        """A 480 px copy for the sheet, so a sheet of phone-size copies stays small. The copy is only scaled."""
        from PIL import Image
        dst = os.path.join(small, hashlib.sha1(key.encode()).hexdigest()[:16] + ".jpg")
        if not os.path.exists(dst):
            im = Image.open(src); im.thumbnail((480, 480)); im.convert("RGB").save(dst, quality=80)
        return dst
    made = []
    for key, prefix, title in CATS:
        rows = [it for it in items if it["category"] == key]
        if not rows: continue
        cells = []
        for it in rows:
            pic = (f'<img src="file://{html.escape(shrink(it["thumb_path"], it["file"]))}">' if it.get("thumb_path")
                   else '<div class="x">Thumbnail not staged yet</div>')
            dims = it["copy_size"] + (f' · {float(it["seconds"]):.0f} s' if it.get("seconds") else "")
            when = " · ".join(x for x in (it["date"], it["place"]) if x) or "date not recorded"
            short = [f for f in it["flags"] if not f.startswith("web copy")]
            cells.append(f'<div class="c">{pic}<div class="n">{it["n"]}</div><div class="f">{html.escape(os.path.basename(it["file"]))}</div>'
                         f'<div class="m">{html.escape(when)}</div><div class="m">{html.escape(dims or "size not read")}</div>'
                         f'<div class="m">{html.escape(it.get("original_short") or it["original"])}</div>'
                         + "".join(f'<div class="fl">{html.escape(f)}</div>' for f in short) + "</div>")
        page = (f'<!doctype html><meta charset=utf-8><style>{CSS % {"font": font}}</style>'
                f'<h1>{html.escape(a.title or title)} · {prefix}</h1><p class=lede>{html.escape(meta["name"])} · {len(rows)} items, read only from '
                f'Robert\'s Mac. Under each picture: its number, file name, date and place, the size of the copy, and where the '
                f'original is. Nothing is written on a picture. Flags are in pink. Private: not for the repo or the site.</p>'
                f'<div class=g>{"".join(cells)}</div>')
        hp = os.path.abspath(os.path.join(a.out, f"{prefix}-{key}.html"))
        open(hp, "w").write(page)
        made.append((hp, os.path.abspath(os.path.join(a.out, f"{prefix}-{key}"))))
    render(made)
    print(f"{len(made)} sheet(s) -> {a.out}")
    return 0


def render(pages):
    import asyncio
    from playwright.async_api import async_playwright
    async def go():
        async with async_playwright() as p:
            b = await p.chromium.launch()
            pg = await b.new_page(viewport={"width": 1600, "height": 1000})
            for hp, base in pages:
                await pg.goto("file://" + hp); await pg.wait_for_load_state("networkidle"); await pg.evaluate("document.fonts.ready")
                await pg.screenshot(path=base + ".jpg", full_page=True, type="jpeg", quality=84)
                await pg.pdf(path=base + ".pdf", width="1600px", print_background=True)
            await b.close()
    asyncio.run(go())


def selftest():
    """A small fake library: a manifest with a web copy whose original (with an .aae) is exported, one in Photos only,
    a group photo, a Facetune export with no web copy, a duplicate pair, and a work folder that must be skipped."""
    from PIL import Image, ImageDraw
    tmp = tempfile.mkdtemp(prefix="intake-")
    lib = os.path.join(tmp, "lib"); os.makedirs(os.path.join(lib, "photos/01-riding/thumbs")); os.makedirs(os.path.join(lib, "photos/07-group-rides/thumbs"))
    def pic(path, seed):
        im = Image.new("RGB", (120, 160), (200, 190, 180)); d = ImageDraw.Draw(im)
        for i in range(6): d.rectangle([(seed * 17 + i * 23) % 100, (seed * 29 + i * 31) % 140, (seed * 17 + i * 23) % 100 + 15, (seed * 29 + i * 31) % 140 + 15], fill=(seed * 40 % 255, i * 40, 90))
        im.save(path)
    pic(os.path.join(lib, "photos/01-riding/thumbs/a.jpg"), 1)
    pic(os.path.join(lib, "photos/01-riding/thumbs/b.jpg"), 1)          # the same picture as a
    pic(os.path.join(lib, "photos/07-group-rides/thumbs/g.jpg"), 3)
    rows = [("01-riding", "photos/01-riding/a.jpg", "photos/01-riding/thumbs/a.jpg", "2026-01-01", "Phoenix", "AAA"),
            ("01-riding", "photos/01-riding/b.jpg", "photos/01-riding/thumbs/b.jpg", "2026-01-02", "Phoenix", "BBB"),
            ("07-group-rides", "photos/07-group-rides/g.jpg", "photos/07-group-rides/thumbs/g.jpg", "2026-02-07", "Indio", "GGG")]
    man = os.path.join(tmp, "manifest.csv")
    with open(man, "w", newline="") as f:
        w = csv.writer(f); w.writerow(["category", "file", "poster", "thumb", "width", "height", "shape", "seconds", "date", "city", "photos_id"])
        for c, fl, th, d, ci, pid in rows: w.writerow([c, fl, "", th, 1800, 2400, "portrait", "", d, ci, pid])
    entries = [{"name": r[1], "type": "file", "size": 900000} for r in rows] + [{"name": r[2], "type": "file", "size": 50000} for r in rows]
    entries += [{"name": "_originals/AAA/IMG_1.HEIC", "type": "file", "size": 3000000}, {"name": "_originals/AAA/IMG_1.aae", "type": "file", "size": 900},
                {"name": "_originals/ZZZ/Facetune_01.heic", "type": "file", "size": 2000000}, {"name": "_review/x.jpg", "type": "file", "size": 10},
                {"name": "index.html", "type": "file", "size": 10}]
    listing = os.path.join(tmp, "listing.json"); json.dump({"entries": entries}, open(listing, "w"))
    notes = os.path.join(tmp, "notes.json"); json.dump({"g.jpg": {"category": "racing", "flags": ["note: event day"]}}, open(notes, "w"))
    out = os.path.join(tmp, "out")
    cmd_inventory(argparse.Namespace(listing=listing, staged=lib, manifest=man, notes=notes, out=out, name="test", no_site=True))
    inv = json.load(open(os.path.join(out, "inventory.json")))
    by = {os.path.basename(it["file"]): it for it in inv["items"]}
    assert set(by) == {"a.jpg", "b.jpg", "g.jpg", "Facetune_01.heic"}, set(by)      # the work files are not items
    assert by["a.jpg"]["original"].startswith("Original export here: _originals/AAA/IMG_1.HEIC"), by["a.jpg"]["original"]
    assert any(".aae" in f for f in by["a.jpg"]["flags"]), by["a.jpg"]["flags"]
    assert by["b.jpg"]["original"].startswith("In Photos only (ID BBB)"), by["b.jpg"]["original"]
    assert any(f.startswith("duplicate: looks the same as") for f in by["b.jpg"]["flags"]), by["b.jpg"]["flags"]
    assert by["g.jpg"]["category"] == "racing" and by["g.jpg"]["n"] == "RACE 001", by["g.jpg"]
    assert any("other people" in f for f in by["g.jpg"]["flags"]) and "note: event day" in by["g.jpg"]["flags"]
    assert any("Facetune" in f for f in by["Facetune_01.heic"]["flags"])
    assert by["a.jpg"]["n"] == "DOC 001" and by["b.jpg"]["n"] == "DOC 002"
    print("selftest: items from the manifest and the originals, work files skipped, an .aae edit and a Facetune export "
          "flagged, a duplicate found, a note moves an item to racing, numbered by category.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("inventory")
    i.add_argument("--listing", required=True); i.add_argument("--staged", required=True); i.add_argument("--out", required=True)
    i.add_argument("--manifest"); i.add_argument("--notes"); i.add_argument("--name", default="Robert's library")
    i.add_argument("--no-site", action="store_true", help="don't compare with the site's photos")
    s = sub.add_parser("sheets"); s.add_argument("--inventory", required=True); s.add_argument("--out", required=True)
    s.add_argument("--title", help="a heading for every sheet, in place of the category's name")
    sub.add_parser("selftest")
    a = ap.parse_args()
    if a.cmd == "inventory":
        if os.path.abspath(a.out).startswith(ROOT + os.sep): sys.exit("--out must be outside the repo: the inventory is private")
        sys.exit(cmd_inventory(a))
    if a.cmd == "sheets":
        if os.path.abspath(a.out).startswith(ROOT + os.sep): sys.exit("--out must be outside the repo: the sheets are private")
        sys.exit(cmd_sheets(a))
    if a.cmd == "selftest": selftest()


if __name__ == "__main__":
    main()
