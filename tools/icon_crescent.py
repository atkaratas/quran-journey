#!/usr/bin/env python3
"""Build crescent icon candidates and measure them (icon geometry helper).

Crescent = big circle minus an offset circle. The star sits in the opening.
Run with the project venv python (playwright + PIL needed).
"""
import math
import sys

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

CREAM = "#FBF7EF"
GREEN = "#155747"
MEMO = "#1E8E5A"


def star_pts(cx, cy, R, r, n=5, rot=-90):
    pts = []
    for i in range(2 * n):
        a = math.radians(rot + i * 180 / n)
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)


def build(tile, cres, star_fill, rx=112, size=512, shift=(0.0, 0.0)):
    """One crescent + star, optionally shifted to optically center the artwork."""
    ox, oy = 256 + shift[0], 256 + shift[1]
    R, r = 150.0, 128.0
    dx, dy = -62.0, 36.0           # cut circle offset
    scx, scy, sR, sr = 336.0, 232.0, 54.0, 22.0
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="{rx}" fill="{tile}"/>
  <circle cx="{ox:.1f}" cy="{oy:.1f}" r="{R}" fill="{cres}"/>
  <circle cx="{ox + dx:.1f}" cy="{oy + dy:.1f}" r="{r}" fill="{tile}"/>
  <polygon points="{star_pts(scx, scy, sR, sr)}" fill="{star_fill}"/>
</svg>'''


def shot(page, svg, px, path, bgc="transparent"):
    page.set_viewport_size({"width": px, "height": px})
    page.set_content(
        f'<html><body style="margin:0;background:{bgc}">'
        f'{svg.replace("width=\"512\" height=\"512\"", f"width=\"{px}\" height=\"{px}\"")}'
        f"</body></html>"
    )
    page.wait_for_timeout(90)
    page.screenshot(path=path, clip={"x": 0, "y": 0, "width": px, "height": px},
                    omit_background=(bgc == "transparent"))


def measure(path):
    a = np.array(Image.open(path).convert("RGBA")).astype(int)
    art = (a[..., 3] > 40)
    ys, xs = np.where(art)
    return {
        "bbox": (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())),
        "center": (round((xs.min() + xs.max()) / 2, 1), round((ys.min() + ys.max()) / 2, 1)),
        "coverage": round(float(art.mean()), 3),
    }


if __name__ == "__main__":
    variants = {
        "A_green_tile_cream_cres": (GREEN, CREAM, "#E9B14A"),
        "B_cream_tile_green_cres": (CREAM, MEMO, MEMO),
        "C_cream_tile_green_cres_goldstar": (CREAM, GREEN, "#C99A4E"),
    }
    out = "/tmp/qicons3"
    import os
    os.makedirs(out, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(device_scale_factor=1)
        for name, (tile, cres, starf) in variants.items():
            svg = build(tile, cres, starf)
            shot(page, svg, 512, f"{out}/{name}_512.png")
            m = measure(f"{out}/{name}_512.png")
            print(name, m)
        b.close()
    print("done")
