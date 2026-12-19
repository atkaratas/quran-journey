"""Verify the TR/EN language toggle on the home page (Playwright, local server)."""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"

def snap(page, label):
    home = page.eval_on_selector("#screen-home", "el => el.innerText")
    title = page.title()
    html_lang = page.eval_on_selector("html", "el => el.lang")
    btn = page.eval_on_selector("#langBtn", "el => el.textContent.trim()")
    return {"label": label, "title": title, "lang": html_lang, "btn": btn, "home": home}

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="en-US", viewport={"width": 420, "height": 860})
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("PAGEERROR: " + str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)
    a = snap(page, "en-initial")

    page.click("#langBtn")
    page.wait_for_timeout(600)
    c = snap(page, "after-toggle")

    # reload -> persisted?
    page.reload(wait_until="networkidle")
    page.wait_for_timeout(1000)
    d = snap(page, "after-reload")

    # active screen other than home should also translate: open parent panel
    page.click('[data-action="openParentPanel"]')
    page.wait_for_timeout(500)
    panel = page.eval_on_selector("#screen-parent", "el => el.innerText")

    # back to TR->EN toggle works in reverse
    page.click('#screen-parent [data-action="returnHome"]')
    page.wait_for_timeout(400)
    page.click("#langBtn")
    page.wait_for_timeout(600)
    e = snap(page, "toggled-back")

    # geometry: home screen must not overflow horizontally, button must be visible
    box = page.eval_on_selector("#langBtn", "el => {const r = el.getBoundingClientRect(); return {w:r.width,h:r.height,right:r.right,vw:innerWidth};}")
    overflow = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth + 1")

    print(json.dumps({"en": a, "tr": c, "reload": d, "back": e,
                      "panel_tr": panel, "btn_box": box, "h_overflow": overflow,
                      "console_errors": errs}, ensure_ascii=False, indent=1))
    b.close()
