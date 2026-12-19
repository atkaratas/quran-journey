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

# 36-point crescent outline, traced from the reference (centred on the 1024 canvas)
ZOOM = 1.92   # traced art is 29% of the canvas; zoom so it reads at home-screen size (56%)

CRESCENT_PTS = """408,363 396,380 382,410 368,459 364,490 366,501 366,513 372,543 376,547 378,557 382,567 386,570 386,575 390,579 392,587 396,588 404,596 406,604 440,634 444,634 448,640 456,642 460,646 474,651 478,651 482,655 494,656 508,660 522,659 538,661 562,658 568,653 580,650 588,645 592,645 598,637 606,633 608,630 616,622 630,604 632,602 638,593 652,577 660,565 646,577 628,586 604,587 600,585 592,586 588,584 564,582 560,579 542,578 540,576 528,574 524,571 510,569 496,561 492,561 488,558 474,554 458,540 444,532 440,526 428,515 426,509 412,494 408,481 398,469 396,460 396,453 392,448 392,444 388,438 392,407 396,395 396,388"""

BG_TOP = "#00000C"
BG_BOT = "#021233"
GOLD_LIGHT = "#F9E4BF"
GOLD_MID = "#D7B07F"
GOLD_DARK = "#A98456"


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
  <polygon {tf} points="{CRESCENT_PTS}" fill="url(#gold)"/>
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
        render1024(pg, crescent_svg(scale=1.12), "/tmp/ic_mask.png")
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
