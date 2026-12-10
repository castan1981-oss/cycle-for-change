#!/usr/bin/env python3
"""Cycle for Change: the homepage hero as one take (Dec 9, 2026; phone 13, wide 10).

Robert, Dec 9, 2026, shown three first cuts built from the taste brief (one take, stepped frames, six months): "A".
One continuous shot of him riding at the camera on a mountain road, teal jersey, yellow helmet, a big cloud sky
(stockpile clip 029, Aug 16, 2026, 1080x1920, 30 fps, his selfie mount). Real speed, original color, no grade, no type.

  phone  608x1080  the take alone, 5.2 s (156 frames). The source is scaled to 700 wide and the 608x1080 window is taken
                   125 px down, so his face sits in the top fifth, clear of the mark the page lays over the film.
  wide   1620x960  two panels, as wide 9 had: the wide panel the words sit in (1134x960: the desert road from behind,
                   stockpile clip 001, Apr 5, 2026, him small on the road) and the tall one at the right (480x960: the
                   same take as the phone film), a 6 px tar gutter between them at 70%. One face on the screen at a time.

Every frame of both shots was looked at for vehicles and faces before this was committed. His clips stay out of git.

  python3 tools/hero-one-take.py --take ~/Pictures/CFC\ Stockpile/video/clip-2026-08-16-029.mp4 \
      --road ~/Pictures/CFC\ Stockpile/video/clip-2026-04-05-001.mp4 [--out cfc-site/film] [--n 13] [--wide-n 10]

writes hero-phone-<n> and hero-wide-<wide-n> as .mp4 (H.264 High) and .webm (VP9), no audio, +faststart, and frame 0 of
each as .jpg / .webp / .avif (the poster). Then: FILM in scripts/build-home.js, node scripts/build-home.js,
python3 tools/hero-contrast.py.
"""
import argparse, os, subprocess, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, FRAMES = 30, 156
TAKE_T0 = 22.13          # the take's window: he is upright and centred, the road straight behind him
ROAD_T0 = 30.0           # the road's window: no one else on it, nothing parked beside it
TAR = "0x141218"

def run(*a): subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *a], check=True)

def master(out, inputs, fc):
    run(*inputs, "-filter_complex", fc, "-map", "[out]", "-an", "-r", str(FPS), "-frames:v", str(FRAMES),
        "-c:v", "libx264", "-crf", "14", "-preset", "veryfast", "-pix_fmt", "yuv420p", out)

def encode(m, out_dir, base, crf_h264, crf_vp9):
    common = ["-an", "-map_metadata", "-1", "-pix_fmt", "yuv420p"]
    run("-i", m, *common, "-c:v", "libx264", "-profile:v", "high", "-crf", str(crf_h264), "-preset", "slow", "-g", "60",
        "-movflags", "+faststart", os.path.join(out_dir, base + ".mp4"))
    run("-i", m, *common, "-c:v", "libvpx-vp9", "-crf", str(crf_vp9), "-b:v", "0", "-deadline", "good", "-cpu-used", "4",
        "-row-mt", "1", "-g", "60", os.path.join(out_dir, base + ".webm"))
    jpg = os.path.join(out_dir, base + ".jpg")
    run("-i", m, "-frames:v", "1", "-q:v", "3", jpg)
    from PIL import Image
    im = Image.open(jpg).convert("RGB")
    im.save(os.path.join(out_dir, base + ".webp"), "WEBP", quality=78, method=6)
    try: im.save(os.path.join(out_dir, base + ".avif"), "AVIF", quality=52, speed=4)
    except Exception as e: print("  no AVIF here:", e)
    im.save(jpg, "JPEG", quality=78, optimize=True, progressive=True)
    for ext in ("mp4", "webm", "jpg", "webp", "avif"):
        p = os.path.join(out_dir, f"{base}.{ext}")
        if os.path.exists(p): print(f"  {base}.{ext}  {os.path.getsize(p) / 1024:.0f} KB")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--take", required=True, help="stockpile clip 029 (Aug 16, 2026)")
    ap.add_argument("--road", required=True, help="stockpile clip 001 (Apr 5, 2026)")
    ap.add_argument("--out", default=os.path.join(ROOT, "cfc-site", "film"))
    ap.add_argument("--n", type=int, default=13)
    ap.add_argument("--wide-n", type=int, default=10)
    a = ap.parse_args()
    take, road = (os.path.abspath(os.path.expanduser(p)) for p in (a.take, a.road))
    os.makedirs(a.out, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        m = os.path.join(tmp, "phone.mp4")
        master(m, ["-ss", str(TAKE_T0), "-i", take],
               f"[0:v]fps={FPS},scale=700:1244:flags=lanczos,crop=608:1080:46:125[out]")
        print("phone"); encode(m, a.out, f"hero-phone-{a.n}", 33, 47)
        m = os.path.join(tmp, "wide.mp4")
        master(m, ["-ss", str(ROAD_T0), "-i", road, "-ss", str(TAKE_T0), "-i", take],
               f"[0:v]fps={FPS},scale=1707:960:flags=lanczos,crop=1134:960:330:0[l];"
               f"[1:v]fps={FPS},scale=540:960:flags=lanczos,crop=480:960:30:0[r];"
               f"color=c={TAR}:s=1620x960:r={FPS}[bg];[bg][l]overlay=0:0[x];[x][r]overlay=1140:0[out]")
        print("wide"); encode(m, a.out, f"hero-wide-{a.wide_n}", 36, 52)

if __name__ == "__main__":
    main()
