#!/usr/bin/env python3
"""Cycle for Change: the homepage hero loop, recut from Robert's own clips (Dec 4, 2026; hero-phone-11).

Robert, Dec 4, 2026, after his own 14 s editor cut ran as the hero (tools/hero-loop.py, hero-phone-10): "Can you look at
the original videos that created that cut and see if you would edit it differently", then three clips: "Use to help
with some more clips". This is that edit, in the look of his cut (pictures set on a flat ground, a pink block stepping
in, heavy ink type on pink), changed four ways: it runs once (8.4 s, no repeated shots), every cut is a hard cut (no
glitch frames, no grain), there is one card of words, and the pictures are bigger.

  0.0  the card, pink:      cycle for + the blank plate, "10,000 miles." / "One year. All on the bike." (the poster)
  1.8  ink:                 the group ride at sunrise, from behind (--group, 0.6 to 2.8 s), a tall picture
  4.0  concrete:            him riding at the camera under a mackerel sky (--edit, 5.7 to 6.9 s)
  5.2  ink:                 the LOVE wall with the bike against it (--wall, 6.9 to 8.7 s)
  7.0  pink:                the group ride again, a wide band (--group, 10.2 to 11.6 s), then back to the card

Every picture sits at least 28 px inside the 608 px frame, so the strip /home.js reads for the screen's color
(.hero--loop, --loop-ground) is always the flat ground. Film at real speed, no grade; the two iPhone HDR clips are
tone-mapped to SDR. --edit is a finished edit of his at 720 x 1280: only its one clean single shot is used (its
three-band collage has a parked trailer, glitch frames, an editor's watermark and the retired stencil).
Looked at shot by shot: no car, truck or van; the group is from behind; only Robert is recognisable. Clips stay out of git.

  python3 tools/hero-recut.py --group video-5792.mov --edit his-edit.mov --wall IMG_6063.mov [--n 11]
"""
import argparse, os, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PINK, INK, CONCRETE, PLATE = "0xD8919F", "0x1C1A22", "0xE1DFDB", "#C2557F"
TM = "zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p"

CARD = """<!doctype html><meta charset=utf-8><style>
@font-face{font-family:Overpass;src:url(file://%(fonts)s/overpass-latin.woff2) format("woff2");font-weight:100 900}
html,body{margin:0}body{width:608px;height:1080px;background:#D8919F;color:#1C1A22;font-family:Overpass;position:relative;overflow:hidden}
.m{position:absolute;left:44px;top:150px;width:250px}.m svg{display:block;width:100%%;height:auto}
h1{position:absolute;left:40px;top:232px;margin:0;font-weight:900;font-size:163px;line-height:.86;letter-spacing:-.045em;text-transform:uppercase}
p{position:absolute;left:44px;top:548px;margin:0;font-weight:700;font-size:31px;line-height:1.22;letter-spacing:-.01em}
</style><div class=m>%(mark)s</div><h1>10,000<br>miles.</h1><p>One year.<br>All on the bike.</p>"""

def run(a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)

def card(out):
    mark = subprocess.run(["node", "-e", "const M=require('./scripts/mark-2027.js');process.stdout.write(M.FILE({ink:'#1C1A22',plate:'%s'}))" % PLATE],
                          cwd=ROOT, check=True, capture_output=True, text=True).stdout
    html = out + ".html"; open(html, "w").write(CARD % {"fonts": os.path.join(ROOT, "cfc-site", "fonts"), "mark": mark})
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 608, "height": 1080}, device_scale_factor=1)
        pg.goto("file://" + html); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300); pg.screenshot(path=out); b.close()

def shot(i, t0, t1, pre, crop, size, at, ground, boxes):
    d = t1 - t0
    f = f"[{i}:v]trim={t0}:{t1},setpts=PTS-STARTPTS,fps=30,{pre}crop={crop},scale={size}:flags=lanczos,format=yuv420p[p{t0}];"
    f += f"color=c={ground}:s=608x1080:r=30:d={d},format=yuv420p[g{t0}];[g{t0}][p{t0}]overlay={at}:shortest=1"
    for (x, y, w, h, c, a) in boxes: f += f",drawbox=x={x}:y={y}:w={w}:h={h}:color={c}:t=fill:enable='gte(t,{a})'"
    return f + f",trim=0:{d},setpts=PTS-STARTPTS[s{t0}];", f"[s{t0}]"

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    for k in ("group", "edit", "wall"): ap.add_argument("--" + k, required=True)
    ap.add_argument("--out", default=os.path.join(ROOT, "cfc-site", "film")); ap.add_argument("--n", type=int, default=11)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        c = os.path.join(tmp, "card.png"); card(c)
        parts = [shot(1, 0.6, 2.8, "scale=1376:1840," + TM + ",", "992:1840:192:0", "552:1024", "28:28", INK, [(460, 932, 120, 120, PINK, 0.6), (460, 812, 120, 120, PINK, 1.3)]),
                 shot(2, 5.7, 6.9, "", "720:910:0:185", "500:632", "54:196", CONCRETE, [(464, 738, 90, 90, PINK, 0.4)]),
                 shot(3, 6.9, 8.7, "scale=1080:1920," + TM + ",", "1080:1350:0:140", "552:690", "28:195", INK, [(442, 885, 138, 138, PINK, 0.5), (304, 885, 138, 138, PINK, 1.1)]),
                 shot(1, 10.2, 11.6, "scale=1376:1840," + TM + ",", "1376:860:0:620", "552:345", "28:367", PINK, [(460, 712, 120, 120, INK, 0.5)])]
        f = "[0:v]fps=30,format=yuv420p,trim=0:1.8,setpts=PTS-STARTPTS[c];" + "".join(p[0] for p in parts) + "[c]" + "".join(p[1] for p in parts) + "concat=n=5:v=1[v]"
        m = os.path.join(tmp, "m.mp4")
        run(["-loop", "1", "-t", "2", "-i", c, "-i", a.group, "-i", a.edit, "-i", a.wall, "-filter_complex", f, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", m])
        base = f"hero-phone-{a.n}"; o = lambda e: os.path.join(a.out, base + "." + e)
        common = ["-i", m, "-an", "-r", "30", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"]
        run([*common, "-c:v", "libx264", "-profile:v", "high", "-crf", "27", "-preset", "slow", "-g", "60", "-movflags", "+faststart", o("mp4")])
        run([*common, "-c:v", "libvpx-vp9", "-crf", "35", "-b:v", "0", "-deadline", "good", "-cpu-used", "3", "-row-mt", "1", "-g", "60", o("webm")])
        im = Image.open(c).convert("RGB")
        im.save(o("jpg"), "JPEG", quality=84, optimize=True, progressive=True); im.save(o("webp"), "WEBP", quality=80, method=6); im.save(o("avif"), "AVIF", quality=55, speed=4)
        for e in ("mp4", "webm", "jpg", "webp", "avif"): print(f"{os.path.getsize(o(e)):>9,}  {os.path.relpath(o(e), ROOT)}")
