"""Landscape = full-screen meal of the verse being recited, nothing else.

Checks:
  - portrait: normal reader, no meal stage
  - landscape (touch): meal stage visible, mushaf + dock hidden behind it
  - only the recited verse's translation is on screen
  - font size is huge (>= 40px) and fits without overflow
  - verse change (playback advancing) updates the text
"""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"
OUT = "/home/warlock/clawd-felguard/quran-journey/tests/"


def probe(page):
    return page.evaluate("""() => {
      const stage = document.getElementById('mealStage');
      const txt = document.getElementById('mealStageText');
      const wrap = document.getElementById('mealStageTxt');
      const cs = getComputedStyle(txt);
      const vis = stage && !stage.hidden && getComputedStyle(stage).display !== 'none';
      const box = stage ? stage.getBoundingClientRect() : null;
      return {
        visible: !!vis,
        ref: document.getElementById('mealStageRef').textContent.trim(),
        text: txt ? txt.textContent.trim() : '',
        fontSize: parseFloat(cs.fontSize),
        overflow: wrap ? (wrap.scrollHeight - wrap.clientHeight) : null,
        rect: box ? [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)] : null,
        vw: innerWidth, vh: innerHeight,
        stageFit: stage ? stage.dataset.mealFit : null,
        mushafVisible: (() => {
          const m = document.querySelector('.mushaf-wrap');
          if (!m) return null;
          const r = m.getBoundingClientRect();
          // is any mushaf pixel not covered by the opaque stage?
          return !vis && r.width > 0;
        })()
      };
    }""")


with sync_playwright() as p:
    b = p.chromium.launch()

    # ---------- portrait phone ----------
    ctx = b.new_context(locale="tr-TR", viewport={"width": 390, "height": 844},
                        device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("PAGEERROR: " + str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)
    page.click('#resumeCard [data-action]')
    page.wait_for_timeout(1200)
    print("PORTRAIT:", json.dumps(probe(page), ensure_ascii=False))

    # choose a known verse (page 2, first verse) then rotate
    page.evaluate("() => { window.__app.openPage(2, {selectKey: '2:1'}); }")
    page.wait_for_timeout(900)
    page.set_viewport_size({"width": 844, "height": 390})
    page.wait_for_timeout(900)
    print("LANDSCAPE:", json.dumps(probe(page), ensure_ascii=False))
    page.screenshot(path=OUT + "meal_stage_landscape.png")

    # try a long verse for the fit logic (2:282 is the longest) — page 48
    page.evaluate("() => { const s = window.__app.state(); window.__app.openPage(48, {selectKey: '2:282'}); }")
    page.wait_for_timeout(1000)
    print("LONG VERSE:", json.dumps(probe(page), ensure_ascii=False))
    page.screenshot(path=OUT + "meal_stage_long.png")

    # rotate back -> reader again
    page.set_viewport_size({"width": 390, "height": 844})
    page.wait_for_timeout(700)
    print("BACK TO PORTRAIT:", json.dumps(probe(page), ensure_ascii=False))
    page.screenshot(path=OUT + "meal_stage_portrait_after.png")

    print("ERRORS:", errs)
    b.close()
