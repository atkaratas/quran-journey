"""Screenshot: home screen with the language toggle (EN + TR)."""
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"
OUT = "/home/warlock/clawd-felguard/quran-journey/tests/"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="en-US", viewport={"width": 400, "height": 820}, device_scale_factor=2)
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1200)
    page.screenshot(path=OUT + "home_en.png")
    page.click("#langBtn")
    page.wait_for_timeout(700)
    page.screenshot(path=OUT + "home_tr.png")
    b.close()
print("shots written")
