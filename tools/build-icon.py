#!/usr/bin/env python3
"""Build the crescent app-icon family (icon.svg + PNG sizes + favicon.ico).

Crescent = outer circle minus an offset circle. The star sits in the crescent's
mouth (the side the cut circle opens towards), like a classic crescent-and-star.

Palette = the app's own tokens:
    tile      #155747 (primary green)
    crescent  #E9B14A (gold)
    star      #FBF7EF (cream)

Run with the project venv:
    .venv/bin/python tools/build-icon.py [--out DIR]

Verification is numeric: art bbox centre, safe-zone (80%), and the gap between
the star and the crescent (they must not touch).
"""
import argparse
import math
import os

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

CREAM = "#FBF7EF"
GREEN = "#155747"
GOLD = "#E9B14A"

# geometry (512 grid). The cut circle is pushed to the RIGHT/UP so the crescent
# opens to the upper-right and the star sits in its mouth.
OUTER = (255.0, 256.5, 150.0)     # cx, cy, r
CUT = (320.0, 220.5, 128.0)       # cx, cy, r  (offset => crescent thickness)
STAR = (359.0, 226.5, 52.0, 21.0)  # cx, cy, R, inner r


def star_pts(cx, cy, R, r, n=5, rot=-90):
    pts = []
    for i in range(2 * n):
        a = math.radians(rot + i * 180 / n)
        rad = R if i % 2 == 0 else r
        pts.append((cx + rad * math.cos(a), cy + rad * math.sin(a)))
    return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)


def scaled(v, s, axis=0):
    """Scale a geometry tuple about the canvas centre (256)."""
    c, cy = v[0], v[1]
    return (256 + (c - 256) * s, 256 + (cy - 256) * s) + tuple(x * s for x in v[2:])


def svg_body(tile=GREEN, cres=GOLD, star=CREAM, rx=112, scale=1.0):
    oc = scaled(OUTER, scale)
    cc = scaled(CUT, scale)
    st = scaled(STAR, scale)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="{rx}" fill="{tile}"/>
  <circle cx="{oc[0]:.1f}" cy="{oc[1]:.1f}" r="{oc[2]:.1f}" fill="{cres}"/>
  <circle cx="{cc[0]:.1f}" cy="{cc[1]:.1f}" r="{cc[2]:.1f}" fill="{tile}"/>
  <polygon points="{star_pts(st[0], st[1], st[2], st[3])}" fill="{star}"/>
</svg>
'''


def svg_bleed(scale=1.12):
    """Full-bleed square for maskable / apple-touch (no rounded corners)."""
    oc = scaled(OUTER, scale)
    cc = scaled(CUT, scale)
    st = scaled(STAR, scale)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="{GREEN}"/>
  <circle cx="{oc[0]:.1f}" cy="{oc[1]:.1f}" r="{oc[2]:.1f}" fill="{GOLD}"/>
  <circle cx="{cc[0]:.1f}" cy="{cc[1]:.1f}" r="{cc[2]:.1f}" fill="{GREEN}"/>
  <polygon points="{star_pts(st[0], st[1], st[2], st[3])}" fill="{CREAM}"/>
</svg>
'''


def svg_favicon():
    """16-48px: thicker crescent, bigger star, no soft tile radius."""
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="96" fill="{GREEN}"/>
  <circle cx="238" cy="266" r="176" fill="{GOLD}"/>
  <circle cx="308" cy="228" r="150" fill="{GREEN}"/>
  <polygon points="{star_pts(346, 226, 86, 35)}" fill="{CREAM}"/>
</svg>
'''


def render(page, svg, px, path, omit=True):
    page.set_viewport_size({"width": px, "height": px})
    page.set_content(
        '<html><body style="margin:0;background:transparent">'
        + svg.replace('width="512" height="512"', f'width="{px}" height="{px}"')
        + "</body></html>"
    )
    page.wait_for_timeout(80)
    page.screenshot(path=path, clip={"x": 0, "y": 0, "width": px, "height": px},
                    omit_background=omit)


def analyse(path):
    """Art bbox, centre offset, safe-zone, and star-to-crescent gap."""
    a = np.array(Image.open(path).convert("RGBA")).astype(int)
    rgb, al = a[..., :3], a[..., 3]
    tile = np.array([0x15, 0x57, 0x47])
    gold = np.array([0xE9, 0xB1, 0x4A])
    cream = np.array([0xFB, 0xF7, 0xEF])

    art = (np.abs(rgb - tile).sum(2) > 60) & (al > 40)
    g = (np.abs(rgb - gold).sum(2) < 90) & (al > 40)
    s = (np.abs(rgb - cream).sum(2) < 30) & (al > 40)

    ys, xs = np.where(art)
    w = a.shape[1]
    m = [int(xs.min()), int(ys.min()), int(w - 1 - xs.max()), int(w - 1 - ys.max())]
    gap = None
    if g.any() and s.any():
        gy, gx = np.where(g)
        sy, sx = np.where(s)
        sub = slice(None, None, 3)
        gap = round(float(np.min(np.sqrt((sy[:, None] - gy[None, sub]) ** 2
                                        + (sx[:, None] - gx[None, sub]) ** 2))), 1)
    return {
        "size": w,
        "margins": m,
        "center_off": (round((xs.min() + xs.max()) / 2 - w / 2, 1),
                       round((ys.min() + ys.max()) / 2 - w / 2, 1)),
        "in_safe_80": min(m) >= w * 0.1,
        "gap_star_gold": gap,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    out = args.out
    os.makedirs(out, exist_ok=True)

    any_svg = svg_body()
    open(os.path.join(out, "icon.svg"), "w").write(any_svg)

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(device_scale_factor=1)
        render(pg, any_svg, 512, os.path.join(out, "icon-512.png"))
        render(pg, any_svg, 192, os.path.join(out, "icon-192.png"))
        render(pg, svg_bleed(1.12), 512, os.path.join(out, "icon-maskable-512.png"), omit=False)
        render(pg, svg_bleed(1.0), 180, os.path.join(out, "apple-touch-icon-180.png"))
        render(pg, svg_favicon(), 48, "/tmp/fav48.png")
        render(pg, svg_favicon(), 32, "/tmp/fav32.png")
        render(pg, svg_favicon(), 16, "/tmp/fav16.png")
        b.close()

    Image.open("/tmp/fav48.png").convert("RGBA").save(
        os.path.join(out, "favicon.ico"), sizes=[(48, 48), (32, 32), (16, 16)])

    for f in ("icon-512.png", "icon-192.png", "icon-maskable-512.png", "apple-touch-icon-180.png"):
        print(f, analyse(os.path.join(out, f)))
    print("favicon.ico", os.path.getsize(os.path.join(out, "favicon.ico")), "bytes")


if __name__ == "__main__":
    main()
