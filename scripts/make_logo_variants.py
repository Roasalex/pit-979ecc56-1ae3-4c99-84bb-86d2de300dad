#!/usr/bin/env python3
"""Make the Elevate logo variants the edits use, from the creator's file (never modified):

    python3 scripts/make_logo_variants.py [public/images/elevate-logo-original.png]

Writes to public/images/:
  elevate-logo-transparent.png   white background removed (for light grounds)
  elevate-logo-on-dark.png       same, with the black stroke and letters turned light silver so the mark reads on near-black
  elevate-logo-on-dark-px<N>.png 640px-wide pixelated steps for the depth-ui end card's pixel build (N = pixel size)
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

src = sys.argv[1] if len(sys.argv) > 1 else "public/images/elevate-logo-original.png"
out = "public/images/"
rgba = np.asarray(Image.open(src).convert("RGBA")).astype(float)
rgb, lum = rgba[..., :3], rgba[..., :3].mean(2)

# background = near-white pixels connected to the border (silver highlights inside the mark survive)
lab, _ = ndimage.label(lum > 238)
border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
bg = np.isin(lab, list(border)) | (rgba[..., 3] == 0)
edge = ndimage.binary_dilation(bg, iterations=2) & ~bg
alpha = np.where(bg, 0.0, np.minimum(255.0, rgba[..., 3]))
alpha = np.where(edge, np.clip((255 - lum) / 105, 0, 1) * 255, alpha)
A = np.clip(alpha / 255, 1e-3, 1)[..., None]
col = np.where(edge[..., None], np.clip((rgb - 255 * (1 - A)) / A, 0, 255), rgb)  # no white fringe on the edges
Image.fromarray(np.dstack([col, alpha]).astype(np.uint8)).save(out + "elevate-logo-transparent.png")

t = np.clip((col.mean(2) - 40) / 110, 0, 1)[..., None]  # 0 = black part, 1 = already light
dark = np.clip(((255 - col * 0.55) * (1 - t) + col * t) * np.array([0.97, 0.98, 1.0]), 0, 255)
on_dark = Image.fromarray(np.dstack([dark, alpha]).astype(np.uint8))
on_dark.save(out + "elevate-logo-on-dark.png")

W = 640
H = round(W * on_dark.height / on_dark.width)
base = on_dark.resize((W, H), Image.LANCZOS)
for px in [48, 32, 20, 12, 7, 4, 2]:
    base.resize((max(1, W // px), max(1, H // px)), Image.BOX).resize((W, H), Image.NEAREST).save(out + f"elevate-logo-on-dark-px{px}.png")
print("wrote", out + "elevate-logo-{transparent,on-dark,on-dark-px*}.png")
