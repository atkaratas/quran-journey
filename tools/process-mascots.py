#!/usr/bin/env python3
"""Turn incoming 1024x1024 AI sticker PNGs into web mascots.

The incoming files (e.g. 000-kedi.png) have a baked light-gray background and a
soft drop shadow. The art itself is a flat vector-ish drawing with a black
outline. We:

  1. find the ART mask (saturated pixels or dark outline pixels),
  2. keep the largest connected component (drops the stray dust/dashes),
  3. flood-fill holes so the sticker is one solid silhouette,
  4. grow that silhouette by BORDER px and paint the growth white — that is the
     die-cut sticker border (the source files' own white border is broken and
     has ghost outlines, so we rebuild it),
  5. anti-alias the alpha and square-crop for a stable visual weight.

Implemented with OpenCV (fast: ~0.2s per 1024px sticker) instead of per-pixel
Python loops.

Usage:
    process-mascots.py <src_dir> [--out mascots] [--size 384] [--border 15]

Writes <out>/<name>.png and rebuilds <out>/index.json (the list the app reads).
"""
import argparse
import json
import os

import cv2
import numpy as np
from PIL import Image

ART_SAT = 30      # min (max-min) channel spread to count as coloured art
ART_DARK = 110    # max channel value to count as the black outline
BORDER = 15       # white die-cut border thickness at 1024px


def art_mask(rgb: np.ndarray) -> np.ndarray:
    """Solid silhouette of the artwork as a uint8 mask (0/255)."""
    mx = rgb.max(2)
    mn = rgb.min(2)
    art = ((((mx.astype(np.int16) - mn.astype(np.int16)) > ART_SAT) | (mx < ART_DARK)).astype(np.uint8)) * 255

    # keep every real part of the drawing (a pale animal can split into several
    # blobs — body, ears, hat) and drop only the dust: thin dashes and dots from
    # the source's broken sticker outline.
    n, labels, stats, _ = cv2.connectedComponentsWithStats(art, connectivity=8)
    if n <= 1:
        return art
    areas = stats[1:, cv2.CC_STAT_AREA]
    biggest = int(areas.max())
    keep = [i + 1 for i, a in enumerate(areas) if a >= max(400, 0.01 * biggest)]
    mask = np.isin(labels, keep).astype(np.uint8) * 255

    # fill holes: flood the outside, keep what it cannot reach
    h, w = mask.shape
    pad = cv2.copyMakeBorder(mask, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=0)
    ff = pad.copy()
    cv2.floodFill(ff, np.zeros((pad.shape[0] + 2, pad.shape[1] + 2), np.uint8), (0, 0), 255)
    # ff has the outside marked 255; the holes are the 0-regions not reached
    outside = ff[1:-1, 1:-1]
    filled = mask.copy()
    filled[outside == 0] = 255
    return filled


def process(src: str, out_dir: str, size: int, border: int) -> dict:
    img = cv2.imread(src, cv2.IMREAD_UNCHANGED)
    if img is None:
        raise SystemExit(f"cannot read {src}")
    if img.shape[2] == 4:
        img = cv2.cvtColor(img, cv2.COLOR_BGRA2BGR)
    rgb24 = img  # BGR order, saturation/dark checks are order-independent

    mask = art_mask(rgb24)

    k = 2 * border + 1
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    grown = cv2.dilate(mask, kernel)
    alpha = cv2.GaussianBlur(grown, (0, 0), 1.2)
    art_soft = cv2.GaussianBlur(mask, (0, 0), 0.8)

    a_f = alpha.astype(np.float32) / 255.0
    art_f = art_soft.astype(np.float32) / 255.0
    white = np.clip(a_f - art_f, 0, 1)
    mix = np.clip(white / np.maximum(a_f, 1e-6), 0, 1)[..., None]

    rgb_f = rgb24.astype(np.float32)
    out_rgb = (rgb_f * (1 - mix) + 255.0 * mix).astype(np.uint8)

    rgba = cv2.cvtColor(out_rgb, cv2.COLOR_BGR2RGBA)
    rgba[..., 3] = alpha
    im = Image.fromarray(rgba, "RGBA")

    bbox = im.getchannel("A").getbbox()
    if not bbox:
        raise SystemExit(f"empty image after cutout: {src}")
    im = im.crop(bbox)
    side = max(im.width, im.height)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - im.width) // 2, (side - im.height) // 2), im)
    canvas = canvas.resize((size, size), Image.LANCZOS)

    name = os.path.splitext(os.path.basename(src))[0] + ".png"
    dst = os.path.join(out_dir, name)
    canvas.save(dst, optimize=True)
    return {"name": name, "src": os.path.basename(src), "size": os.path.getsize(dst)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src_dir")
    ap.add_argument("--out", default="mascots")
    ap.add_argument("--size", type=int, default=384)
    ap.add_argument("--border", type=int, default=BORDER)
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    files = sorted(
        f for f in os.listdir(args.src_dir)
        if f.lower().endswith(".png") and not f.startswith(".")
    )
    if not files:
        raise SystemExit("no PNG files in " + args.src_dir)

    rows = []
    for i, f in enumerate(files, 1):
        r = process(os.path.join(args.src_dir, f), args.out, args.size, args.border)
        rows.append(r)
        if i % 10 == 0 or i == len(files):
            print(f"  {i}/{len(files)}  last={r['name']}  {r['size'] / 1024:.0f} KB", flush=True)

    with open(os.path.join(args.out, "index.json"), "w") as fh:
        json.dump([r["name"] for r in rows], fh, indent=1)
    print(f"\n{len(rows)} mascots -> {args.out} (index.json rebuilt), "
          f"total {sum(r['size'] for r in rows) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
