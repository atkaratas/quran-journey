"""How-to card on the home cover: shows first, dismisses, persists, reopens from panel."""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="en-US", viewport={"width": 400, "height": 860}, device_scale_factor=2)
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("PAGEERROR: " + str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)

    first = page.evaluate("() => ({hidden: document.getElementById('howtoCard').hidden, text: document.getElementById('howtoCard').innerText})")
    page.screenshot(path="/home/warlock/clawd-felguard/quran-journey/tests/home_howto_en.png")

    # switch to Turkish -> card text must follow
    page.click("#langBtn"); page.wait_for_timeout(500)
    tr = page.eval_on_selector("#howtoCard", "el => el.innerText")
    page.screenshot(path="/home/warlock/clawd-felguard/quran-journey/tests/home_howto_tr.png")
    page.click("#langBtn"); page.wait_for_timeout(400)

    # dismiss
    page.click('[data-action="closeHowto"]'); page.wait_for_timeout(400)
    after = page.evaluate("() => document.getElementById('howtoCard').hidden")

    # reload -> stays dismissed
    page.reload(wait_until="networkidle"); page.wait_for_timeout(1000)
    reloaded = page.evaluate("() => document.getElementById('howtoCard').hidden")

    # reopen from parent panel
    page.click('[data-action="openParentPanel"]'); page.wait_for_timeout(400)
    panel_has = page.evaluate("() => !!document.querySelector('#screen-parent [data-action=\\'showHowto\\']')")
    page.click('#screen-parent [data-action="showHowto"]'); page.wait_for_timeout(700)
    reopened = page.evaluate("() => ({hidden: document.getElementById('howtoCard').hidden, screen: document.querySelector('.screen.active').dataset.screen})")

    # layout sanity: no horizontal overflow, numbers present
    ov = page.evaluate("() => document.documentElement.scrollWidth > window.innerWidth + 1")

    print(json.dumps({"first_show": first, "card_tr": tr, "dismissed_hidden": after,
                      "reload_hidden": reloaded, "panel_entry": panel_has,
                      "reopened": reopened, "h_overflow": ov,
                      "console_errors": errs}, ensure_ascii=False, indent=1))
    b.close()
