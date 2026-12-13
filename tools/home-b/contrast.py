#!/usr/bin/env python3
"""Cycle for Change, homepage version B: can every word on the first screen be read on every frame of the hero film?
(Dec 13, 2026, when the rail-yard take came back as B's hero.)

The browser does the drawing, so the check matches the page exactly: it serves cfc-site/, opens the homepage at nine
screen sizes, hides the words (their layout stays), swaps each film frame (10 a second, from ffmpeg) into the hero's
still, and screenshots the hero with B's own scrims over it (the page's, and the words' own, .hero-copy::before). Under each line of type it reads the 95th-percentile
luminance and works out plaster's contrast against it:

  3:1    the mark and the h1 (large type), and the SFAF button's words (19px, 800), read without the button's own tar
  4.5:1  the line under the h1, Ride with me, the nav links and Menu
  with a 5% margin. The pink Give button is solid, so the film never reaches its words; it isn't read here.

  python3 tools/home-b/contrast.py          (Playwright + Pillow + numpy + ffmpeg; exits 1 on a fail)

Run it after a recut, or a change to the hero's words, layout or scrim in tools/home-b/page.html.
"""
import functools, http.server, io, os, re, shutil, socketserver, subprocess, sys, tempfile, threading
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = os.path.join(ROOT, "cfc-site")
VIEWS = [(390, 844), (375, 667), (360, 640), (430, 932), (820, 1180), (1024, 768), (1280, 800), (1440, 900), (1920, 1080)]
MARGIN = 1.05
PLASTER = np.array([0xEF, 0xED, 0xEA], np.float32)
LINES = [  # selector, minimum ratio
    (".hero-nav a[href='#top']", 3.0),
    (".hero-nav .nav-links a", 4.5),
    (".hero-nav summary", 4.5),
    (".hero-copy h1", 3.0),
    (".hero-copy p", 4.5),
    (".hero-copy a[href*='sfaf.org']", 3.0),
    (".hero-copy a[href='#ride']", 4.5),
]


def lum(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


TEXT_L = float(lum(PLASTER))


def films():
    html = open(os.path.join(SITE, "index.html"), encoding="utf8").read()
    v = re.search(r'<video[^>]*id="heroFilm"[^>]*>', html).group(0)
    get = lambda k: re.search(k + r'="([^"]+)"', v).group(1)
    return {"phone": get("data-phone"), "wide": get("data-wide")}


def frames(tmp, film, shape):
    out = os.path.join(tmp, "__frames", shape)
    os.makedirs(out, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(SITE, film.lstrip("/")), "-vf", "fps=10", "-q:v", "2",
                    os.path.join(out, "%03d.jpg")], check=True)
    return sorted(f for f in os.listdir(out) if f.endswith(".jpg"))


def serve(tmp):
    class H(http.server.SimpleHTTPRequestHandler):
        def translate_path(self, path):
            p = path.split("?")[0]
            if p.startswith("/__frames/"):
                return os.path.join(tmp, p.lstrip("/"))
            return super().translate_path(path)

        def log_message(self, *a):
            pass

    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(H, directory=SITE))
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


BOXES = """(lines) => {
  const out = [];
  for (const [sel, need] of lines) for (const el of document.querySelectorAll(sel)) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || el.getClientRects().length === 0) continue;
    let rects;
    if (el.querySelector('svg') && !el.textContent.trim()) rects = [el.getBoundingClientRect()];
    else { const r = document.createRange(); r.selectNodeContents(el); rects = [...r.getClientRects()]; }
    for (const b of rects) if (b.width > 2 && b.height > 2)
      out.push({ sel, need, text: (el.textContent || 'mark').trim().slice(0, 28), x: b.left, y: b.top, w: b.width, h: b.height });
  }
  return out;
}"""


def main():
    tmp = tempfile.mkdtemp(prefix="homeb-contrast-")
    try:
        f = films()
        fr = {s: frames(tmp, f[s], s) for s in ("phone", "wide")}
        srv = serve(tmp)
        base = f"http://127.0.0.1:{srv.server_address[1]}/"
        fails, rows = [], []
        with sync_playwright() as pw:
            br = pw.chromium.launch()
            for (w, h) in VIEWS:
                pg = br.new_page(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="reduce")
                pg.goto(base, wait_until="load")
                shape = "wide" if pg.evaluate("q => matchMedia(q).matches", "(min-width: 760px) and (min-aspect-ratio: 1/1)") else "phone"
                boxes = pg.evaluate(BOXES, LINES)
                pg.add_style_tag(content=".hero-nav,.hero-copy>*,#filmToggle{visibility:hidden!important}video.hero-v{display:none!important}")
                pg.evaluate("document.querySelectorAll('header.hero picture source').forEach(s => s.remove())")
                hero = pg.evaluate("(() => { const b = document.querySelector('header.hero').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; })()")
                worst = {}
                for name in fr[shape]:
                    pg.evaluate("""async (src) => { const i = document.querySelector('header.hero img.hero-v'); i.src = src; await i.decode(); }""",
                                f"/__frames/{shape}/{name}")
                    png = pg.screenshot(clip={"x": hero[0], "y": hero[1], "width": hero[2], "height": hero[3]})
                    im = np.asarray(Image.open(io.BytesIO(png)).convert("RGB"), np.float32)
                    L = lum(im)
                    for i, b in enumerate(boxes):
                        x0, y0 = max(0, int(b["x"] - hero[0])), max(0, int(b["y"] - hero[1]))
                        x1, y1 = min(L.shape[1], int(b["x"] + b["w"] - hero[0] + 1)), min(L.shape[0], int(b["y"] + b["h"] - hero[1] + 1))
                        if x1 <= x0 or y1 <= y0:
                            continue
                        bl = float(np.percentile(L[y0:y1, x0:x1], 95))
                        cr = (TEXT_L + 0.05) / (bl + 0.05)
                        if i not in worst or cr < worst[i][0]:
                            worst[i] = (cr, name)
                for i, (cr, name) in worst.items():
                    b = boxes[i]
                    ok = cr >= b["need"] * MARGIN
                    rows.append((f"{w}x{h}", shape, b["text"], cr, b["need"], name, ok))
                    if not ok:
                        fails.append(rows[-1])
                pg.close()
            br.close()
        srv.shutdown()
        lowest = {}
        for r in rows:
            k = (r[0], r[2])
            if k not in lowest or r[3] < lowest[k][3]:
                lowest[k] = r
        for r in sorted(lowest.values(), key=lambda r: (r[0], r[3])):
            print(f"{'ok  ' if r[6] else 'FAIL'} {r[0]:>9} {r[1]:5} {r[2]!r:32} {r[3]:5.2f}:1 (needs {r[4]}:1)  worst frame {r[5]}")
        print(f"\n{len(fails)} line(s) under the bar" if fails else "\nevery line passes on every frame")
        return 1 if fails else 0
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    sys.exit(main())
