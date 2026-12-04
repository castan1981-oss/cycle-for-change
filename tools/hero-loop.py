#!/usr/bin/env python3
"""Cycle for Change: the homepage hero as a loop of Robert's own edit (Dec 4, 2026; phone 9, wide 11).

Robert, Dec 4, 2026, sending his own 14.6 s vertical cut (1080x1920, 60 fps, made in his editor from the cinematic
clips of that day): "Can design this to run in a loop for the home page hero and show me before we go live".

What this does to his file, and nothing else:
  - the loop: his cut ends on 0.6 s of black (from 14.0 s). The black is dropped and the 14.0 s that are left run as a
    circle, started at 5.7 s, the finished pink card ("10,000 miles. One year. All on the bike."). So the poster (frame
    0, what a phone on Save-Data or reduced motion keeps) says the whole thing, and the film comes back round to it by
    its own build-up of that card. The one hard cut the loop adds is his last frame to his first.
  - the editor's watermark (top right, 2.15-3.75 s and 9.6-11.25 s) is filled from the ground around it.
  - 60 fps to 30, full range to video range, no audio, no grade, no speed change.

  phone  608x1180  a tar band the height of the header (100 px), then his frame whole (608x1080). The header sits on
                   the band, so none of his type is under it. The film fills the first screen edge to edge; the two
                   Give tiles sit on its foot (.hero--loop in /home.css). Robert, Dec 4, on the first try, where the
                   film was a block with the buttons in a tar block under it: "Can we not block the hero out like that?"
  wide   1620x960  his frame three times across, edge to edge, each a third of the loop later than the one before
                   (0, 4.67 and 9.33 s), so the whole width is the film and the three never show the same shot. Each
                   panel is his frame at 540 wide, set 68 px down for the header's bar (its foot, all ground, is cut).

  python3 tools/hero-loop.py --src ~/path/his-cut.mov [--out cfc-site/film] [--n 9] [--wide-n 11]

writes hero-phone-<n>.* and hero-wide-<wide-n>.* (mp4 H.264 High, webm VP9, poster jpg/webp/avif from frame 0).
His file stays out of git. Looked at shot by shot: no car, truck or van; the riders in the group shot are from behind;
only Robert is recognisable. Run python3 tools/hero-contrast.py after a recut.
"""
import argparse, os, subprocess, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAR = "0x141218"
END = 14.0        # his cut's last picture; black after it
START = 5.7       # the finished pink card
WM = "delogo=x=826:y=18:w=250:h=72:enable='between(t,2.15,3.75)+between(t,9.6,11.25)'"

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
    ap.add_argument("--n", type=int, default=9); ap.add_argument("--wide-n", type=int, default=11)
    a = ap.parse_args()
    with tempfile.TemporaryDirectory() as tmp:
        m = os.path.join(tmp, "master.mp4"); master(a.src, m)
        encode(m, f"scale=608:1080:flags=lanczos,pad=608:1180:0:100:color={TAR}", a.out, f"hero-phone-{a.n}", 29, 38)
        tri = os.path.join(tmp, "tri.mp4"); T = END / 3
        f = "[0:v]scale=540:960:flags=lanczos,split=5[a][b1][b2][c1][c2];"
        f += f"[b1]trim={T}:{END},setpts=PTS-STARTPTS[x1];[b2]trim=0:{T},setpts=PTS-STARTPTS[x2];[x1][x2]concat=n=2:v=1[b];"
        f += f"[c1]trim={2*T}:{END},setpts=PTS-STARTPTS[y1];[c2]trim=0:{2*T},setpts=PTS-STARTPTS[y2];[y1][y2]concat=n=2:v=1[c];"
        f += f"[a][b][c]hstack=inputs=3,crop=1620:892:0:0,pad=1620:960:0:68:color={TAR}[v]"
        run(["-i", m, "-filter_complex", f, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", tri])
        encode(tri, "null", a.out, f"hero-wide-{a.wide_n}", 29, 38)
