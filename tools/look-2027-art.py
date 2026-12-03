#!/usr/bin/env python3
"""The 2027-look preview's hero (/try/2027-look/, Dec 3, 2026): Robert's pv-shadow photo in black and white with a
fine grain baked in. The one picture on the site that wears grain, and only on this preview page (CLAUDE.md §3 still
says no grain everywhere else). `python3 tools/look-2027-art.py [N]` writes cfc-site/img/try/shadow-bw-N.{jpg,webp,avif}."""
import sys, os
import numpy as np
from PIL import Image, ImageOps, ImageEnhance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
n = sys.argv[1] if len(sys.argv) > 1 else "1"
im = Image.open(os.path.join(ROOT, "cfc-site/photos/pv-shadow.jpg")).convert("RGB")
im = ImageOps.fit(im, (1200, 1600), Image.LANCZOS, centering=(0.5, 0.55))
g = ImageEnhance.Brightness(ImageEnhance.Contrast(ImageOps.grayscale(im)).enhance(1.25)).enhance(0.62)
a = np.asarray(g).astype(np.float32)
a = np.clip(a + np.random.default_rng(1).normal(0, 20, a.shape), 0, 255).astype(np.uint8)
out = Image.fromarray(a).convert("RGB")
base = os.path.join(ROOT, "cfc-site/img/try/shadow-bw-" + n)
out.save(base + ".jpg", quality=74, optimize=True)
out.save(base + ".webp", quality=74)
out.save(base + ".avif", quality=50)
print("wrote", base)
