#!/usr/bin/env python3
r"""Cycle for Change: the homepage hero as one take (Dec 9, 2026; phone 13, wide 11).

Robert, Dec 9, 2026, shown three first cuts built from the taste brief (one take, stepped frames, six months): "A".
One continuous shot of him riding at the camera on a mountain road, teal jersey, yellow helmet, a big cloud sky
(stockpile clip 029, Aug 16, 2026, 1080x1920, 30 fps, his selfie mount). Real speed, original color, no grade, no type.

  phone  608x1080  the take alone, 5.2 s (156 frames). The source is scaled to 700 wide and the 608x1080 window is taken
                   125 px down, so his face sits in the top fifth, clear of the mark the page lays over the film.
  wide   1620x960  two panels, the layout wide 9 had: the wide panel the words sit in (1134x960) keeps wide 9's own left
                   panel (the red-rock road with his shadow, the tunnel, the wheel; cleared by the brand gate Oct 27 and
                   read as the stronger laptop picture by the critic Dec 9), played twice: all 88 frames, then the road
                   and the first 20 frames of the tunnel (68), so both jumps land on a shot change. The tall panel at the
                   right (480x960) is the same take as the phone film. A 6 px tar gutter between them at 70%.
                   Wide 10 (Dec 9, never live) put stockpile clip 001 on the left: its first frame came out blank and a
                   pale shape on a far slope couldn't be cleared as not-a-car (research/brand/2026-12-09-hero-one-take.md).

Every frame of both shots was looked at for vehicles and faces before this was committed. His clips stay out of git.

  python3 tools/hero-one-take.py --take ~/Pictures/CFC\ Stockpile/video/clip-2026-08-16-029.mp4 \
      [--left cfc-site/film/hero-wide-9.mp4] [--out cfc-site/film] [--n 13] [--wide-n 11]

writes hero-phone-<n> and hero-wide-<wide-n> as .mp4 (H.264 High) and .webm (VP9), no audio, +faststart, and frame 0 of
each as .jpg / .webp / .avif (the poster). Then: FILM in scripts/build-home.js, node scripts/build-home.js,
python3 tools/hero-contrast.py.
"""
import argparse, os, subprocess, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS, FRAMES = 30, 156
TAKE_T0 = 22.13          # the take's window: he is upright and centred, the road straight behind him
LEFT = [(0, 88), (0, 68)]   # wide 9's left panel: (first frame, frames), played in this order
TAR = "0x141218"

def run(*a): subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *a], check=True)

def master(out, inputs, fc):
    run(*inputs, "-filter_complex", fc, "-map", "[out]", "-an", "-r", str(FPS), "-frames:v", str(FRAMES),
        "-c:v", "libx264", "-crf", "14", "-preset", "veryfast", "-pix_fmt", "yuv420p", out)

def encode(m, out_dir, base, crf_h264, crf_vp9):
    common = ["-an", "-map_metadata", "-1", "-pix_fmt", "yuv420p"]
    run("-i", m, *common, "-fps_mode", "passthrough", "-c:v", "libx264", "-profile:v", "high", "-crf", str(crf_h264), "-preset", "slow", "-g", "60",
        "-movflags", "+faststart", os.path.join(out_dir, base + ".mp4"))
    run("-i", m, *common, "-fps_mode", "passthrough", "-c:v", "libvpx-vp9", "-crf", str(crf_vp9), "-b:v", "0", "-deadline", "good", "-cpu-used", "4",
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
    ap.add_argument("--left", default=os.path.join(ROOT, "cfc-site", "film", "hero-wide-9.mp4"), help="wide 9, for its left panel")
    ap.add_argument("--out", default=os.path.join(ROOT, "cfc-site", "film"))
    ap.add_argument("--n", type=int, default=13)
    ap.add_argument("--wide-n", type=int, default=11)
    a = ap.parse_args()
    take, left = (os.path.abspath(os.path.expanduser(p)) for p in (a.take, a.left))
    os.makedirs(a.out, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        m = os.path.join(tmp, "phone.mp4")
        master(m, ["-ss", str(TAKE_T0), "-i", take],
               f"[0:v]fps={FPS},scale=700:1244:flags=lanczos,crop=608:1080:46:125[out]")
        print("phone"); encode(m, a.out, f"hero-phone-{a.n}", 33, 47)
        # wide: assembled frame by frame, so out frame k is take frame k and the left panel follows LEFT exactly.
        # (A filter graph that paired the two by timestamp repeated every third take frame from out 89: the gate's
        # block on the first wide 11, Dec 9.)
        import numpy as np
        def frames(args, w, h):
            raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", *args, "-fps_mode", "passthrough",
                                  "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
            return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
        lf = frames(["-i", left, "-vf", "crop=1134:960:0:0"], 1134, 960)
        rf = frames(["-ss", str(TAKE_T0), "-i", take, "-vf", f"fps={FPS},scale=540:960:flags=lanczos,crop=480:960:30:0",
                     "-frames:v", str(FRAMES)], 480, 960)
        order = [f0 + i for f0, n in LEFT for i in range(n)]
        assert len(order) == FRAMES and len(rf) == FRAMES and max(order) < len(lf), (len(order), len(rf), len(lf))
        t = tuple(int(TAR[2:][i:i + 2], 16) for i in (0, 2, 4))
        m = os.path.join(tmp, "wide.mp4")
        enc = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24",
                                "-s", "1620x960", "-r", str(FPS), "-i", "-", "-an", "-c:v", "libx264", "-crf", "10",
                                "-preset", "veryfast", "-pix_fmt", "yuv420p", m], stdin=subprocess.PIPE)
        for k in range(FRAMES):
            f = np.empty((960, 1620, 3), np.uint8); f[:] = t
            f[:, :1134] = lf[order[k]]; f[:, 1140:] = rf[k]
            enc.stdin.write(f.tobytes())
        enc.stdin.close()
        if enc.wait(): raise SystemExit("wide encode failed")
        print("wide"); encode(m, a.out, f"hero-wide-{a.wide_n}", 33, 47)

if __name__ == "__main__":
    main()
