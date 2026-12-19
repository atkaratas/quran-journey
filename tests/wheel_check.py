"""Wheel stepper buttons removed; hint shows the surah name and updates live."""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="tr-TR", viewport={"width": 400, "height": 860})
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("PAGEERROR: " + str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)

    # open the page wheel from home
    page.click("#homePageBtn")
    page.wait_for_timeout(600)

    steps = page.evaluate("() => document.querySelectorAll('.wheel-step, .wheel-steps').length")
    hint0 = page.eval_on_selector("#wheelHint", "el => el.innerText")

    # roll the wheel by scrolling to page 2, 3, and to the surah boundary of page 50
    out = {}
    for target in (2, 3, 50, 100, 603):
        page.evaluate("""(t) => { const w=document.getElementById('pageWheel');
            w.scrollTop = (t-1)*44; w.dispatchEvent(new Event('scroll')); }""", target)
        page.wait_for_timeout(250)
        out[target] = page.eval_on_selector("#wheelHint", "el => el.innerText")

    # also check there is no leftover handler error: keyboard still works
    page.focus("#pageWheel")
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(300)
    afterKey = page.eval_on_selector("#wheelHint", "el => el.innerText")

    # layout: hint must be visible and not overflow
    box = page.eval_on_selector("#wheelHint", "el => {const r=el.getBoundingClientRect(); return {h:Math.round(r.height), w:Math.round(r.width)};}")
    ov = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth + 1")

    # english labels too
    page.click('[data-action="closeSheet"]')
    page.wait_for_timeout(300)
    page.click("#langBtn")
    page.wait_for_timeout(400)
    page.click("#homePageBtn")
    page.wait_for_timeout(500)
    page.evaluate("""() => { const w=document.getElementById('pageWheel'); w.scrollTop=49*44; w.dispatchEvent(new Event('scroll')); }""")
    page.wait_for_timeout(250)
    en = page.eval_on_selector("#wheelHint", "el => el.innerText")

    print(json.dumps({"steps_left": steps, "hint_p1": hint0, "hints": out,
                      "after_arrow_down": afterKey, "hint_box": box,
                      "en_p50": en, "h_overflow": ov, "console_errors": errs},
                     ensure_ascii=False, indent=1))
    b.close()
