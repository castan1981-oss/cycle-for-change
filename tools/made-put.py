#!/usr/bin/env python3
"""Send what Claude made to Robert's dashboard (cycleforchange.org/dashboard/, Nov 29, 2026).

  python3 tools/made-put.py --title "What's rolling, Dec 6" --kind carousel --caption-file cap.txt 01.jpg 02.jpg 03.jpg
  python3 tools/made-put.py --title "Tucson reel" --kind reel --ask reel.mp4      # --ask: it waits for his OK
  python3 tools/made-put.py --list                 # what's there, and what he said about the ones that asked
  python3 tools/made-put.py --remove <id>
  python3 tools/made-put.py --master master-list.md        # the master list block
  python3 tools/made-put.py --blocks blocks.json           # the blocks and their links (eight at most)

The key comes from --key-file or CFC_DASH_KEY; with neither, .git/cfc-dash-key of this repo is read (the file on
Robert's Mac that git never tracks). Run it there. The key is never printed, and never in the repo.
Standard library only. A small picture for the list is made when Pillow (images) or ffmpeg (video) is around; without
them the thing still goes up, with no picture in the list. Rules: netlify/functions/lib/dash.js.
"""
import argparse, base64, io, json, os, subprocess, sys, tempfile, urllib.request, urllib.error

PART = 3 * 1024 * 1024

def call(site, key, body, tries=3):
    data = json.dumps(body).encode()
    for i in range(tries):
        req = urllib.request.Request(site.rstrip("/") + "/api/dash", data=data, method="POST",
                                     headers={"Content-Type": "application/json", "x-cfc-key": key, "User-Agent": "cfc-made-put"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            raw = e.read().decode(errors="replace")
            try: out = json.loads(raw)
            except ValueError: out = {"ok": False, "error": f"http {e.code}", "raw": raw[:200]}
            if e.code < 500 or i == tries - 1: return out
        except (urllib.error.URLError, TimeoutError) as e:
            if i == tries - 1: return {"ok": False, "error": str(e)}
    return {"ok": False, "error": "gave up"}

def thumb(path):
    """A JPEG of 300 KB or less, 480 px on the long side, or None."""
    ext = path.rsplit(".", 1)[-1].lower()
    src = path
    tmp = None
    try:
        if ext in ("mp4", "mov"):
            tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False).name
            r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "1", "-i", path, "-frames:v", "1", tmp], capture_output=True)
            if r.returncode != 0 or not os.path.getsize(tmp): return None
            src = tmp
        elif ext not in ("jpg", "jpeg", "png", "webp", "gif"):
            return None
        from PIL import Image
        im = Image.open(src).convert("RGB")
        im.thumbnail((480, 480))
        for q in (80, 65, 50):
            buf = io.BytesIO(); im.save(buf, "JPEG", quality=q)
            if buf.tell() <= 300 * 1024: return buf.getvalue()
    except Exception:
        return None
    finally:
        if tmp and os.path.exists(tmp): os.unlink(tmp)
    return None

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("files", nargs="*")
    ap.add_argument("--title"); ap.add_argument("--kind", default="other", choices=["post", "carousel", "reel", "story", "graphic", "video", "other"])
    ap.add_argument("--caption", default=""); ap.add_argument("--caption-file")
    ap.add_argument("--note", default="", help="one line for him, shown under the title")
    ap.add_argument("--ask", action="store_true", help="it waits for his OK in the Content approval block")
    ap.add_argument("--list", action="store_true"); ap.add_argument("--remove"); ap.add_argument("--master"); ap.add_argument("--blocks")
    ap.add_argument("--site", default="https://cycleforchange.org"); ap.add_argument("--key-file")
    a = ap.parse_args()
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".git", "cfc-dash-key")
    key = (open(a.key_file).read() if a.key_file else os.environ.get("CFC_DASH_KEY", "")).strip()
    if not key and os.path.exists(here): key = open(here).read().strip()
    if not key: sys.exit("No key. Pass --key-file, set CFC_DASH_KEY, or run it from the copy of the repo that has .git/cfc-dash-key.")
    say = lambda r: (print(json.dumps(r, indent=1)), sys.exit(0 if r.get("ok") else 1))

    if a.list: say(call(a.site, key, {"op": "made-list"}))
    if a.remove: say(call(a.site, key, {"op": "made-remove", "id": a.remove}))
    if a.master: say(call(a.site, key, {"op": "doc-put", "text": open(a.master, encoding="utf-8").read()}))
    if a.blocks: say(call(a.site, key, {"op": "blocks-put", "blocks": json.load(open(a.blocks, encoding="utf-8"))}))
    if not a.files or not a.title: sys.exit("Give --title and at least one file.")

    caption = open(a.caption_file, encoding="utf-8").read() if a.caption_file else a.caption
    made = call(a.site, key, {"op": "made-new", "title": a.title, "kind": a.kind, "caption": caption, "note": a.note, "ask": a.ask,
                              "files": [{"name": os.path.basename(p), "size": os.path.getsize(p)} for p in a.files]})
    if not made.get("ok"): say(made)
    mid = made["id"]
    try:
        for fi, p in enumerate(a.files):
            with open(p, "rb") as fh:
                n = 0
                while True:
                    chunk = fh.read(PART)
                    if not chunk: break
                    r = call(a.site, key, {"op": "made-part", "id": mid, "f": fi, "n": n, "data": base64.b64encode(chunk).decode()})
                    if not r.get("ok"): raise RuntimeError(f"{p} part {n}: {r}")
                    n += 1
            print(f"  sent {os.path.basename(p)} ({n} part{'s' if n != 1 else ''})", file=sys.stderr)
        t = thumb(a.files[0])
        if t:
            r = call(a.site, key, {"op": "made-thumb", "id": mid, "data": base64.b64encode(t).decode()})
            if not r.get("ok"): print(f"  no small picture: {r}", file=sys.stderr)
        done = call(a.site, key, {"op": "made-done", "id": mid})
        if not done.get("ok"): raise RuntimeError(f"done: {done}")
    except Exception as e:
        call(a.site, key, {"op": "made-remove", "id": mid})        # nothing half-sent is left behind
        sys.exit(f"Didn't go up, and what was sent is cleared: {e}")
    print(json.dumps({"ok": True, "id": mid, "open": f"{a.site.rstrip('/')}/dashboard/#/m/{mid}"}, indent=1))

if __name__ == "__main__":
    main()
