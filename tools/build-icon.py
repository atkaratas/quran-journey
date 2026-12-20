#!/usr/bin/env python3
"""Build the navy + silver app-icon family (icon.svg + PNG sizes + favicon.ico).

Chief (2026-12-20): "Türk bayrağındaki ay gibi yap, fon lacivert ay silver."
-> crescent geometry is the OFFICIAL Turkish flag crescent (Law 2893 / TSE):
     G = flag width
     outer circle : diameter G/2   -> r = 0.25 G, centre (0.50 G, 0.50 G)
     inner circle : diameter 0.40 G -> r = 0.20 G, centre (0.50 G + G/16, 0.50 G)
     (centres 1/16 G apart, opening to the right)
   No star, navy background (same gradient as v60-63), SILVER (not gold) crescent.

Size: uniform scale (geometry stays circular, no anisotropic stretch) so the
crescent's bounding box fills the canvas height, centred horizontally.
Height 0.50 G -> 1024 px + EDGE_BLEED so the arcs really meet the top/bottom edges.

The earlier traced-polygon version lives in tools/build-icon-traced.py (rollback).

Run with the project venv:
    ~/.venvs/pw/bin/python tools/build-icon.py [--out DIR]
"""
import argparse
import os

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

# --- Turkish flag crescent (units of G) -------------------------------------
OUT_C = (0.5, 0.5)
OUT_R = 0.25
IN_C = (0.5 + 1.0 / 16.0, 0.5)
IN_R = 0.20

# bbox of the crescent in G units (measured): x 0.2500..0.7112, y 0.2500..0.7500
BBOX_X0, BBOX_X1 = 0.25, 0.7112
BBOX_Y0, BBOX_Y1 = 0.25, 0.75

# negative = inset: the crescent no longer touches the top/bottom edges (Chief 2026-12-20:
# "Ay yukarıdan aşağıdan kırpılmış gibi biraz küçült") -> 12% smaller, ~6% margin each side.
EDGE_BLEED = float(os.environ.get("ICON_BLEED", "-0.06"))

BG_TOP = "#00000C"
BG_BOT = "#021233"

# silver ramp (light / mid / dark), sampled like the old gold ramp but cool grey
SIL_LIGHT = "#FBFDFF"
SIL_MID = "#D5DCE6"
SIL_DARK = "#8C97A6"


def _transform(scale=1.0, translate=(0.0, 0.0), bleed=None):
    """G-units -> canvas px: fit bbox height to canvas (+bleed), centre bbox."""
    bl = EDGE_BLEED if bleed is None else bleed
    s = (1024.0 + 2 * 1024 * bl) / (BBOX_Y1 - BBOX_Y0) * scale
    cx = (BBOX_X0 + BBOX_X1) / 2.0
    cy = (BBOX_Y0 + BBOX_Y1) / 2.0
    tx, ty = translate
    # move bbox centre to origin, scale, move to canvas centre
    return (f"translate({512 + tx:.2f} {512 + ty:.2f}) scale({s:.3f}) "
            f"translate({-cx:.5f} {-cy:.5f})")


def crescent_svg(rx=0, scale=1.0, translate=(0.0, 0.0), bleed=None):
    corner = f' rx="{rx}"' if rx else ""
    tf = _transform(scale=scale, translate=translate, bleed=bleed)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{BG_TOP}"/>
      <stop offset="0.55" stop-color="#010D20"/>
      <stop offset="1" stop-color="{BG_BOT}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="1.05" r="0.75">
      <stop offset="0" stop-color="#0A2A55" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#0A2A55" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="silver" x1="0.10" y1="0" x2="0.90" y2="1">
      <stop offset="0" stop-color="{SIL_LIGHT}"/>
      <stop offset="0.34" stop-color="{SIL_MID}"/>
      <stop offset="0.58" stop-color="{SIL_DARK}"/>
      <stop offset="0.80" stop-color="{SIL_MID}"/>
      <stop offset="1" stop-color="{SIL_LIGHT}"/>
    </linearGradient>
    <mask id="cres" maskUnits="userSpaceOnUse" x="0" y="0" width="1024" height="1024">
      <rect x="0" y="0" width="1024" height="1024" fill="black"/>
      <g transform="{tf}">
        <circle cx="{OUT_C[0]}" cy="{OUT_C[1]}" r="{OUT_R}" fill="white"/>
        <circle cx="{IN_C[0]}" cy="{IN_C[1]}" r="{IN_R}" fill="black"/>
      </g>
    </mask>
  </defs>
  <rect width="1024" height="1024"{corner} fill="url(#bg)"/>
  <rect width="1024" height="1024"{corner} fill="url(#glow)"/>
  <rect width="1024" height="1024"{corner} fill="url(#silver)" mask="url(#cres)"/>
</svg>
'''


def render1024(page, svg, path, omit=False):
    page.set_viewport_size({"width": 1024, "height": 1024})
    page.set_content(
        '<html><body style="margin:0;background:transparent">' + svg + "</body></html>"
    )
    page.wait_for_timeout(150)
    page.screenshot(path=path, clip={"x": 0, "y": 0, "width": 1024, "height": 1024},
                    omit_background=omit)


def resize(src, dst, px):
    Image.open(src).convert("RGBA").resize((px, px), Image.LANCZOS).save(dst, optimize=True)


def analyse(path):
    a = np.array(Image.open(path).convert("RGB")).astype(int)
    lum = a.sum(2)
    mask = lum > 260
    ys, xs = np.where(mask)
    w = a.shape[1]
    return {
        "size": w,
        "bbox": (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())),
        "margin": (int(xs.min()), int(ys.min()), int(w - 1 - xs.max()), int(w - 1 - ys.max())),
        "area%": round(float(mask.mean()) * 100, 1),
        "bg_top": tuple(int(v) for v in a[2, w // 2]),
        "bg_bottom": tuple(int(v) for v in a[-3, w // 2]),
        "bg_left": tuple(int(v) for v in a[w // 2, 2]),
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=".")
    args = ap.parse_args()
    out = args.out
    os.makedirs(out, exist_ok=True)

    base = crescent_svg()
    open(os.path.join(out, "icon.svg"), "w").write(base)

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(device_scale_factor=1)
        render1024(pg, base, "/tmp/ic_base.png")
        # maskable: art inside the 80% safe circle -> 0.8 scale, bleed compensated
        render1024(pg, crescent_svg(scale=0.8), "/tmp/ic_mask.png")
        render1024(pg, crescent_svg(rx=210), "/tmp/ic_fav.png", omit=True)
        b.close()

    resize("/tmp/ic_base.png", os.path.join(out, "icon-512.png"), 512)
    resize("/tmp/ic_base.png", os.path.join(out, "icon-192.png"), 192)
    resize("/tmp/ic_mask.png", os.path.join(out, "icon-maskable-512.png"), 512)
    resize("/tmp/ic_base.png", os.path.join(out, "apple-touch-icon-180.png"), 180)
    resize("/tmp/ic_fav.png", "/tmp/fav48.png", 48)
    resize("/tmp/ic_fav.png", "/tmp/fav32.png", 32)
    resize("/tmp/ic_fav.png", "/tmp/fav16.png", 16)

    Image.open("/tmp/fav48.png").convert("RGBA").save(
        os.path.join(out, "favicon.ico"), sizes=[(48, 48), (32, 32), (16, 16)])

    print("1024:", analyse("/tmp/ic_base.png"))
    for f in ("icon-512.png", "icon-192.png", "icon-maskable-512.png", "apple-touch-icon-180.png"):
        print(f, analyse(os.path.join(out, f)))
    print("favicon.ico", os.path.getsize(os.path.join(out, "favicon.ico")), "bytes")


if __name__ == "__main__":
    main()
