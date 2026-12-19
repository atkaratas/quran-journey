"""Reader-screen sanity after the i18n change: layout invariants + TR labels."""
import json
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:8099/"

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(locale="tr-TR", viewport={"width": 420, "height": 860})
    page = ctx.new_page()
    errs = []
    page.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errs.append("PAGEERROR: " + str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(1500)

    # locale=tr-TR -> should start in Turkish without any click
    auto = page.eval_on_selector("#screen-home", "el => el.innerText.split('\\n').slice(0,5)")

    # open the reader via the resume card
    page.click('#resumeCard [data-action]')
    page.wait_for_timeout(1200)

    info = page.evaluate("""() => {
      const app = window.__app;
      const state = app.state();
      const mushaf = document.querySelector('#mushaf');
      const lines = [...mushaf.querySelectorAll('.mline')];
      const body = lines.filter(l => l.querySelector('.vseg'));
      const over = body.filter(l => l.scrollWidth > l.clientWidth + 1).length;
      return {
        page: state.session.pageNumber,
        htmlLang: document.documentElement.lang,
        pill: document.querySelector('#readerPagePill').textContent,
        heading: document.querySelector('#readerHeading').textContent,
        pnavMid: document.querySelector('#pnavMid').textContent,
        playerStatus: document.querySelector('#playerStatus').textContent,
        lines: lines.length,
        bodyLines: body.length,
        hOverflowLines: over,
        ariaPlay: document.querySelector('#btnPlay').getAttribute('aria-label'),
        ariaConfirm: document.querySelector('#btnConfirm').getAttribute('aria-label'),
        fit: mushaf.dataset.fit
      };
    }""")

    # switch to English while in reader -> labels must follow
    page.click('#screen-reader [data-action="returnHome"]')
    page.wait_for_timeout(400)
    page.click('#langBtn')
    page.wait_for_timeout(400)
    page.click('#resumeCard [data-action]')
    page.wait_for_timeout(1000)
    en = page.evaluate("""() => ({
      pill: document.querySelector('#readerPagePill').textContent,
      heading: document.querySelector('#readerHeading').textContent,
      playerStatus: document.querySelector('#playerStatus').textContent,
      ariaPlay: document.querySelector('#btnPlay').getAttribute('aria-label')
    })""")

    print(json.dumps({"auto_home_tr": auto, "reader_tr": info, "reader_en": en,
                      "console_errors": errs}, ensure_ascii=False, indent=1))
    b.close()
