#!/usr/bin/env python3
"""Cycle for Change: the homepage hero as a loop of Robert's own cut (Dec 4, 2026; hero-phone-12).

Robert, Dec 4, 2026, sending his own vertical cut (1080x1920, 60 fps, made in his editor from the cinematic clips of
that day): "Can design this to run in a loop for the home page hero and show me before we go live". The first file he
sent (14.6 s, hero-phone-10) was not the one he meant; that evening he sent this one: "This is video i want show sorry"
(15.35 s: the same shots, opening and closing on a ring like an eclipse). A recut from his raw clips
(tools/hero-recut.py, hero-phone-11) was shown in between and is not on the page.

What this does to his file, and nothing else:
  - the loop: nothing is cut. His cut closes on the ring shrinking to a dot on black and opens on it growing, so the
    15.3 s run as a circle. It is started at 6.5 s, the finished pink card ("10,000 miles. One year. All on the
    bike."), so the poster (frame 0, what a phone on Save-Data or reduced motion keeps) says the whole thing.
  - the editor's watermark (top right, 2.6-4.4 s and 10.1-11.9 s) is filled from the ground around it.
  - 60 fps to 30, full range to video range, no audio, no grade, no speed change.

  One film for every screen: hero-phone-<n>, 608x1080, his frame whole, nothing added. The page shows all of it,
  never cropped and with nothing laid over it, and paints the rest of the first screen in the frame's own ground
  color as it changes (/home.js reads one corner of each frame; .hero--loop in /home.css), so the film is the whole
  screen and every button sits clear of it. Robert, Dec 4, on a film block over a tar block: "Can we not block the
  hero out like that?"; then, on tiles laid over the film: "figure out a way to make that work so that you can see
  all of the graphic buttons".

  python3 tools/hero-loop.py --src ~/path/his-cut.mov [--out cfc-site/film] [--n 12]

writes hero-phone-<n>.* (mp4 H.264 High, webm VP9, poster jpg/webp/avif from frame 0).
His file stays out of git. Looked at shot by shot: no car, truck or van; the riders in the group shot are from behind;
only Robert is recognisable. Run python3 tools/hero-contrast.py after a recut.
"""
import argparse, os, subprocess, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAR = "0x141218"
END = 15.33       # the whole cut: it closes on a ring shrinking to a dot and opens on that ring growing, so it loops as it is
START = 6.5       # the finished pink card
WM = "delogo=x=826:y=18:w=250:h=72:enable='between(t,2.6,4.4)+between(t,10.1,11.9)'"

def run(a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)

def master(src, out):
    f = (f"[0:v]{WM},fps=30,scale=1080:1920:in_range=full:out_range=tv,format=yuv420p,split[a][b];"
         f"[a]trim={START}:{END},setpts=PTS-STARTPTS[p1];[b]trim=0:{START},setpts=PTS-STARTPTS[p2];"
         f"[p1][p2]concat=n=2:v=1[v]")
    run(["-i", src, "-filter_complex", f, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", out])

def encode(m, vf, out_dir, base, crf_h, crf_v):
    common = ["-i", m, "-vf", vf, "-an", "-r", "30", "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709"]
    run([*common, "-c:v", "libx264", "-profile:v", "high", "-crf", str(crf_h), "-preset", "slow", "-g", "60", "-movflags", "+faststart", os.path.join(out_dir, base + ".mp4")])
    run([*common, "-c:v", "libvpx-vp9", "-crf", str(crf_v), "-b:v", "0", "-deadline", "good", "-cpu-used", "3", "-row-mt", "1", "-g", "60", os.path.join(out_dir, base + ".webm")])
    png = os.path.join(out_dir, base + ".png")
    run(["-i", m, "-vf", vf, "-frames:v", "1", png])
    im = Image.open(png).convert("RGB")
    im.save(os.path.join(out_dir, base + ".jpg"), "JPEG", quality=82, optimize=True, progressive=True)
    im.save(os.path.join(out_dir, base + ".webp"), "WEBP", quality=78, method=6)
    im.save(os.path.join(out_dir, base + ".avif"), "AVIF", quality=52, speed=4)
    os.remove(png)
    for e in ("mp4", "webm", "jpg", "webp", "avif"):
        p = os.path.join(out_dir, f"{base}.{e}"); print(f"{os.path.getsize(p):>9,}  {os.path.relpath(p, ROOT)}")

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True); ap.add_argument("--out", default=os.path.join(ROOT, "cfc-site", "film"))
    ap.add_argument("--n", type=int, default=12)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        m = os.path.join(tmp, "master.mp4"); master(a.src, m)
        encode(m, "scale=608:1080:flags=lanczos", a.out, f"hero-phone-{a.n}", 29, 38)
