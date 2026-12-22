"""Tafsir close = recitation comes back (Chief, 2026-12-22).

Checks:
  A) playing -> open tafsir -> status stopped -> close (X) -> status loading/playing again
  B) the Continue pill is visible on the stage while stopped, hidden while playing
  C) pill resumes playback too
  D) stop (■) then pill -> plays
  E) opening the tafsir when nothing was playing does NOT start audio on close
"""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"


def st(page):
    return page.evaluate("""() => ({
      status: window.__app.state().session.status,
      active: window.__app.state().session.activeVerseId,
      sel: window.__app.state().session.selectedVerseId,
      sheet: !document.getElementById('tafsirSheet').hidden,
      pill: !document.getElementById('mealContinue').hidden,
      pillText: document.getElementById('mealContinue').innerText.trim()
    })""")


with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="tr-TR", viewport={"width": 844, "height": 390},
                        is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)

    def open_verse(page_no, key):
        page.evaluate("() => window.__app.openPage(%d, {selectKey: '%s'})" % (page_no, key))
        page.wait_for_timeout(700)

    # A) playing -> tafsir -> close -> must play again
    open_verse(604, "112:1")
    page.evaluate("() => document.getElementById('btnPlay').click()")
    page.wait_for_timeout(700)
    print("A1 playing:", json.dumps(st(page), ensure_ascii=False))
    page.evaluate("() => document.getElementById('tafsirBtn').click()")
    page.wait_for_timeout(900)
    print("A2 tafsir open:", json.dumps(st(page), ensure_ascii=False))
    page.evaluate("() => document.querySelector('#tafsirSheet .tf-close').click()")
    page.wait_for_timeout(900)
    print("A3 after X:", json.dumps(st(page), ensure_ascii=False))

    # C) pill resumes
    page.evaluate("() => document.getElementById('btnStop').click()")
    page.wait_for_timeout(800)
    print("C1 after stop:", json.dumps(st(page), ensure_ascii=False))
    page.evaluate("() => document.getElementById('mealContinue').click()")
    page.wait_for_timeout(800)
    print("C2 after pill:", json.dumps(st(page), ensure_ascii=False))

    # D) stop -> pill
    page.evaluate("() => document.getElementById('btnStop').click()")
    page.wait_for_timeout(700)
    page.evaluate("() => document.getElementById('mealContinue').click()")
    page.wait_for_timeout(800)
    print("D1 stop->pill:", json.dumps(st(page), ensure_ascii=False))

    # E) idle (nothing playing) -> tafsir -> close -> must NOT play
    page.evaluate("() => document.getElementById('btnStop').click()")
    page.wait_for_timeout(900)
    page.evaluate("() => { const s=window.__app.state(); s.session.selectedVerseId=null; window.__app.renderMeal(s.session.pageNumber); }")
    page.wait_for_timeout(500)
    page.evaluate("() => document.getElementById('tafsirBtn').click()")
    page.wait_for_timeout(900)
    print("E1 open idle:", json.dumps(st(page), ensure_ascii=False))
    page.evaluate("() => document.querySelector('#tafsirSheet .tf-close').click()")
    page.wait_for_timeout(800)
    print("E2 close idle:", json.dumps(st(page), ensure_ascii=False))

    print("ERRORS:", errs)
    b.close()
