#!/usr/bin/env python3
"""Build the navy crescent app-icon family (icon.svg + PNG sizes + favicon.ico).

Reference: Chief's image refs/icon-ref-crescent.jpg (navy gradient + gold crescent,
no star). The crescent outline below was traced from the reference mask as a
36-point polygon: polygon area 24795 px vs mask 24643 px, IoU 0.972.

Colours sampled from the reference:
    background  #00000C (top) -> #021233 (bottom) + soft glow at bottom centre
    gold        #F9E4BF (light) / #D7B07F (mid) / #A98456 (dark)

Every variant is rendered ONCE at 1024 and downscaled with PIL — rendering the
SVG directly at small sizes produced half-painted screenshots in Chromium.

Run with the project venv:
    .venv/bin/python tools/build-icon.py [--out DIR]
"""
import argparse
import os

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

# 55-point crescent outline, traced from the reference at alpha 0.15 (see notes).
# Chief (2026-12-19): use the crescent exactly as in the reference, no zoom.
# Chief (2026-12-20): the tips and the back of the crescent must sit ON the tile edges
#                      -> the traced polygon is fitted to the full 1024 canvas (FILL_EDGES).
ZOOM = 1.0
FILL_EDGES = True
# Full-bleed (Chief 2026-12-20): horn tips + crescent back must sit ON the tile edge.
# The traced outline is fitted to the canvas with EDGE_BLEED overshoot per side, so the
# tips are actually clipped by the edge instead of dissolving into a 1px hairline.
EDGE_BLEED = float(os.environ.get("ICON_BLEED", "0.06"))

CRESCENT_PTS = """393.0,372.0 384.0,385.0 372.0,413.0 366.0,438.0 364.0,441.0 358.0,476.0 358.0,512.0 364.0,529.0 364.0,538.0 373.0,556.0 374.0,561.0 383.0,574.0 386.0,584.0 413.0,615.0 420.0,621.0 444.0,636.0 475.0,650.0 483.0,650.0 492.0,654.0 502.0,655.0 546.0,654.0 561.0,647.0 565.0,647.0 583.0,638.0 605.0,619.0 611.0,611.0 634.0,589.0 646.0,573.0 642.0,574.0 623.0,590.0 615.0,593.0 597.0,595.0 552.0,594.0 545.0,590.0 539.0,591.0 532.0,588.0 525.0,588.0 517.0,585.0 505.0,584.0 500.0,581.0 494.0,580.0 485.0,573.0 470.0,569.0 445.0,551.0 438.0,543.0 431.0,539.0 420.0,528.0 403.0,505.0 386.0,472.0 381.0,451.0 378.0,445.0 378.0,425.0 381.0,409.0 386.0,397.0 386.0,391.0"""

BG_TOP = "#00000C"
BG_BOT = "#021233"
GOLD_LIGHT = "#F9E4BF"
GOLD_MID = "#D7B07F"
GOLD_DARK = "#A98456"


def _fitted_points(raw):
    """Fit the traced outline edge-to-edge on the 1024 canvas (full bleed).

    top horn tip -> y=0, right horn tip -> x=1024, crescent back -> left/bottom edge,
    each side overshooting by EDGE_BLEED*1024 so the cut is solid after downscaling.
    Axes scale separately (3.56 vs 3.62, 1.8% apart) - invisible, and the price of
    all four extremities meeting their edge.
    """
    P = np.array([[float(v) for v in p.split(",")] for p in raw.split()])
    mn, mx = P.min(0), P.max(0)
    over = 1024.0 * EDGE_BLEED
    sx = (1024.0 + 2 * over) / (mx[0] - mn[0])
    sy = (1024.0 + 2 * over) / (mx[1] - mn[1])
    Q = np.column_stack([(P[:, 0] - mn[0]) * sx - over,
                         (P[:, 1] - mn[1]) * sy - over])
    return Q


def _points_str():
    src = CRESCENT_PTS
    if FILL_EDGES:
        Q = _fitted_points(src)
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in Q)
    return src


def crescent_svg(rx=0, scale=1.0, translate=(0.0, 0.0)):
    """Navy tile with the gold crescent.

    rx        : corner radius (0 = square; favicon uses a rounded tile)
    scale     : scale the crescent about the canvas centre (maskable)
    translate : extra offset in 1024 units
    """
    corner = f' rx="{rx}"' if rx else ""
    tx, ty = translate
    total = ZOOM * scale
    parts = []
    if tx or ty:
        parts.append(f"translate({tx:.1f} {ty:.1f})")
    parts.append(f"translate(512 512) scale({total:.3f}) translate(-512 -512)")
    tf = f'transform="{" ".join(parts)}"'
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
    <linearGradient id="gold" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0" stop-color="{GOLD_LIGHT}"/>
      <stop offset="0.40" stop-color="{GOLD_MID}"/>
      <stop offset="0.62" stop-color="{GOLD_DARK}"/>
      <stop offset="0.85" stop-color="{GOLD_MID}"/>
      <stop offset="1" stop-color="{GOLD_LIGHT}"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024"{corner} fill="url(#bg)"/>
  <rect width="1024" height="1024"{corner} fill="url(#glow)"/>
  <polygon {tf} points="{_points_str()}" fill="url(#gold)"/>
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


def analyse(path, ref=None):
    a = np.array(Image.open(path).convert("RGB")).astype(int)
    lum = a.sum(2)
    mask = lum > 140
    ys, xs = np.where(mask)
    w = a.shape[1]
    out = {
        "size": w,
        "bbox": (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())),
        "center_off": (round((xs.min() + xs.max()) / 2 - w / 2, 1),
                       round((ys.min() + ys.max()) / 2 - w / 2, 1)),
        "bg_top": tuple(int(v) for v in a[2, w // 2]),
        "bg_bottom": tuple(int(v) for v in a[-3, w // 2]),
        "white_px": int((a > 240).all(2).sum()),
    }
    if ref is not None and w == 1024:
        r = np.array(Image.open(ref).convert("RGB")).astype(int).sum(2) > 140
        out["iou_vs_ref"] = round(float((mask & r).sum() / (mask | r).sum()), 4)
    return out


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
        # maskable needs the art inside the 80% safe zone -> same shape, 0.8 scale
        # maskable: keep the art inside the 80% safe circle -> undo the bleed overshoot too
        render1024(pg, crescent_svg(scale=0.8 / (1.0 + 2.0 * EDGE_BLEED)), "/tmp/ic_mask.png")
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

    ref = os.path.abspath(os.path.join(os.path.dirname(__file__), "..",
                                       "refs", "icon-ref-crescent.jpg"))
    print("1024:", analyse("/tmp/ic_base.png", ref if os.path.exists(ref) else None))
    for f in ("icon-512.png", "icon-192.png", "icon-maskable-512.png", "apple-touch-icon-180.png"):
        print(f, analyse(os.path.join(out, f)))
    print("favicon.ico", os.path.getsize(os.path.join(out, "favicon.ico")), "bytes")


if __name__ == "__main__":
    main()
