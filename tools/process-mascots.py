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

Usage:
    process-mascots.py <src_dir> [--out mascots] [--size 384] [--border 15]

Writes <out>/<name>.png and rebuilds <out>/index.json (the list the app reads).
"""
import argparse
import json
import os
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

ART_SAT = 30      # min (max-min) channel spread to count as coloured art
ART_DARK = 110    # max channel value to count as the black outline
BORDER = 15       # white die-cut border thickness at 1024px


def art_mask(rgb: np.ndarray) -> np.ndarray:
    """Solid silhouette of the artwork as a boolean mask."""
    h, w, _ = rgb.shape
    mx = rgb.max(2)
    mn = rgb.min(2)
    art = ((mx - mn) > ART_SAT) | (mx < ART_DARK)

    # largest connected component
    lbl = np.zeros((h, w), np.int32)
    cur = 0
    best, best_n = 0, 0
    for y in range(h):
        for x in range(w):
            if art[y, x] and lbl[y, x] == 0:
                cur += 1
                n = 0
                dq = deque([(y, x)])
                lbl[y, x] = cur
                while dq:
                    cy, cx = dq.popleft()
                    n += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and art[ny, nx] and lbl[ny, nx] == 0:
                            lbl[ny, nx] = cur
                            dq.append((ny, nx))
                if n > best_n:
                    best, best_n = cur, n
    mask = lbl == best

    # fill holes: flood the complement from the border; whatever is unreached is inside
    free = ~mask
    seen = np.zeros((h, w), bool)
    dq = deque()

    def push(y, x):
        if free[y, x] and not seen[y, x]:
            seen[y, x] = True
            dq.append((y, x))

    for x in range(w):
        push(0, x)
        push(h - 1, x)
    for y in range(h):
        push(y, 0)
        push(y, w - 1)
    while dq:
        y, x = dq.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w:
                push(ny, nx)
    return ~seen


def process(src: str, out_dir: str, size: int, border: int) -> dict:
    src_img = Image.open(src).convert("RGB")
    rgb = np.array(src_img).astype(np.int16)
    h, w = rgb.shape[:2]

    mask = art_mask(rgb)
    mask_img = Image.fromarray((mask * 255).astype("uint8"), "L")

    # white die-cut border: dilate the silhouette, then soften
    grown = mask_img.filter(ImageFilter.MaxFilter(2 * border + 1))
    alpha = grown.filter(ImageFilter.GaussianBlur(1.2))
    art_soft = mask_img.filter(ImageFilter.GaussianBlur(0.8))

    a_f = np.array(alpha).astype(np.float32) / 255.0
    art_f = np.array(art_soft).astype(np.float32) / 255.0

    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = np.array(src_img)
    out[..., 3] = np.array(alpha)

    # outside the art but inside the grown silhouette -> pure white
    white = np.clip(a_f - art_f, 0, 1)
    mix = np.clip(white / np.maximum(a_f, 1e-6), 0, 1)[..., None]
    out[..., :3] = (out[..., :3].astype(np.float32) * (1 - mix) + 255.0 * mix).astype(np.uint8)

    im = Image.fromarray(out, "RGBA")

    # crop to the visible art (+border already included), then square it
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
    for f in files:
        rows.append(process(os.path.join(args.src_dir, f), args.out, args.size, args.border))
        print(f"  {rows[-1]['name']:24s} {rows[-1]['size'] / 1024:7.1f} KB")

    with open(os.path.join(args.out, "index.json"), "w") as fh:
        json.dump([r["name"] for r in rows], fh, indent=1)
    print(f"\n{len(rows)} mascots -> {args.out} (index.json rebuilt), "
          f"total {sum(r['size'] for r in rows) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
