"""Landscape tafsir sheet check.

Checks:
  - corner tafsir button exists on the landscape meal stage
  - opening it pauses playback, freezes the verse, shows the Diyanet entry
  - the popup body scrolls (scrollHeight > clientHeight) and never overflows the page
  - the sheet closes and the meal comes back
  - 46:1 (no Diyanet tafsir) shows the "none" note instead of a wrong text
"""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"
OUT = "/home/warlock/clawd-felguard/quran-journey/tests/"


def probe(page):
    return page.evaluate("""() => {
      const sheet = document.getElementById('tafsirSheet');
      const body = document.getElementById('tafsirBody');
      const band = document.getElementById('tafsirTitle');
      const kick = document.getElementById('tafsirKicker');
      const btn = document.getElementById('tafsirBtn');
      const r = sheet ? sheet.getBoundingClientRect() : null;
      return {
        sheetOpen: !!sheet && !sheet.hidden,
        title: band ? band.textContent.trim() : '',
        kicker: kick ? kick.textContent.trim() : '',
        bodyText: body ? body.textContent.trim().slice(0, 160) : '',
        bodyLength: body ? body.textContent.trim().length : 0,
        scrollable: body ? (body.scrollHeight - body.clientHeight) : null,
        bodyRect: body ? [Math.round(body.getBoundingClientRect().x), Math.round(body.getBoundingClientRect().y),
                          Math.round(body.getBoundingClientRect().width), Math.round(body.getBoundingClientRect().height)] : null,
        sheetRect: r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null,
        vw: innerWidth, vh: innerHeight,
        btnVisible: !!btn && getComputedStyle(btn).display !== 'none',
        status: (window.__app && window.__app.state) ? window.__app.state().session.status : null
      };
    }""")


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="tr-TR", viewport={"width": 390, "height": 844},
                        device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("PAGEERROR: " + str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)

    page.evaluate("() => { window.__app.openPage(41, {selectKey: '2:255'}); }")
    page.wait_for_timeout(800)
    page.set_viewport_size({"width": 844, "height": 390})
    page.wait_for_timeout(900)
    print("LANDSCAPE STAGE:", json.dumps(probe(page), ensure_ascii=False))

    # start playback, then open tafsir
    page.evaluate("() => { document.getElementById('btnPlay').click(); }")
    page.wait_for_timeout(700)
    print("AFTER PLAY:", json.dumps(page.evaluate("() => window.__app.state().session.status")))
    page.evaluate("() => { document.getElementById('tafsirBtn').click(); }")
    page.wait_for_timeout(1200)
    print("TAFSIR OPEN:", json.dumps(probe(page), ensure_ascii=False))
    page.screenshot(path=OUT + "tafsir_sheet_255.png")

    # scroll the body to prove it scrolls
    sc = page.evaluate("""() => { const b = document.getElementById('tafsirBody');
        b.scrollTop = 200; return [b.scrollTop, b.scrollHeight, b.clientHeight]; }""")
    print("SCROLL:", sc)
    page.wait_for_timeout(300)
    page.screenshot(path=OUT + "tafsir_sheet_255_scrolled.png")

    # close
    page.evaluate("() => { document.querySelector('#tafsirSheet [data-action=\"closeTafsir\"]').click(); }")
    page.wait_for_timeout(600)
    print("AFTER CLOSE:", json.dumps(probe(page), ensure_ascii=False))

    # 46:1 — no Diyanet tafsir
    page.evaluate("() => { window.__app.openPage(501, {selectKey: '46:1'}); }")
    page.wait_for_timeout(800)
    page.evaluate("() => { document.getElementById('tafsirBtn').click(); }")
    page.wait_for_timeout(1000)
    print("46:1:", json.dumps(probe(page), ensure_ascii=False))
    page.screenshot(path=OUT + "tafsir_sheet_none.png")

    print("ERRORS:", errs)
    b.close()
