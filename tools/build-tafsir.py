#!/usr/bin/env python3
"""Build the Tafsir (Diyanet — Kur'an Yolu Tefsiri) files for Quran Journey.

Source : kuran.diyanet.gov.tr  /api/v2/tefsir/sure/<surah>/1  (Turkish, id 1)
Output : tefsir/tr/<NNN>.json   {"s":2,"e":[["2","3","<p>..."],...]}
         tefsir/index.json      {"lang":"tr","surahCount":114,...}

Why a build script: the app must stay a static, offline-capable PWA. The tafsir
text is fetched per surah on demand (same pattern as translations/<lang>.json).

Reading the API needs two things, both taken from the site's own JS bundle:
  - the endpoint base  /api/v2
  - the response envelope {"iv": b64, "data": b64} -> AES-CBC, key = hex below
The text itself is never modified; HTML is only reduced to a safe subset
(paragraphs, emphasis, footnote spans) and the Diyanet volume/page citation is
kept per entry.

Run: python3 tools/build-tafsir.py
"""
import base64
import json
import os
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
import gzip
import io

from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

KEY = bytes.fromhex("571319e7ed7d4948c50a13f65934548032ad75421347b77b2cef982e380381ef")
UA = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept": "application/json",
}
API = "https://kuran.diyanet.gov.tr/api/v2/tefsir/sure/%d/1"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "tefsir")
CACHE = os.path.join(ROOT, "tools", ".cache", "tefsir")

SRC_NAME = "Diyanet İşleri Başkanlığı — Kur'an Yolu Tefsiri"
SRC_URL = "https://kuran.diyanet.gov.tr/tefsir/sure/1?kaynak=1"


def die(msg):
    print("HATA:", msg, file=sys.stderr)
    sys.exit(1)


def fetch(surah):
    """One surah's tafsir entries (cached on disk)."""
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, "%03d.json" % surah)
    if os.path.exists(p):
        return json.load(open(p, encoding="utf-8"))["data"]
    req = urllib.request.Request(API % surah, headers=UA)
    d = json.loads(urllib.request.urlopen(req, timeout=45).read())
    if "iv" in d and "data" in d:
        iv = base64.b64decode(d["iv"])
        ct = base64.b64decode(d["data"])
        c = Cipher(algorithms.AES(KEY), modes.CBC(iv)).decryptor()
        pt = c.update(ct) + c.finalize()
        d = json.loads(pt[:-pt[-1]].decode("utf-8"))
    json.dump(d, open(p, "w", encoding="utf-8"), ensure_ascii=False)
    return d["data"]


ALLOWED = {"p", "br", "em", "i", "b", "strong"}
ATTRS = {"span": ("class",)}


def clean(html):
    """Reduce Diyanet's HTML to the safe subset the app styles itself."""
    s = (html or "").replace("\\N", "").strip()
    if not s:
        return ""
    # their inline styles carry no meaning for us: indent is CSS in the app,
    # tiny citation spans become .tf-ref
    s = re.sub(r'<span[^>]*font-size\s*:\s*\d+px[^>]*>', '<span class="tf-ref">', s)
    s = re.sub(r"<font[^>]*>", '<span class="tf-ref">', s)
    s = s.replace("</font>", "</span>")
    # strip every attribute except class on span
    def tag(m):
        closing, name, attrs = m.group(1), m.group(2).lower(), m.group(3)
        if name not in ALLOWED and name not in ATTRS:
            return ""
        if name in ATTRS and attrs:
            keep = re.findall(r'class="([^"]*)"', attrs)
            return "<%s%s>" % (name, ' class="%s"' % keep[0] if keep else "")
        return "<%s>" % name if not closing else "</%s>" % name

    s = re.sub(r"<(/?)([a-zA-Z0-9]+)([^>]*)>", tag, s)
    s = s.replace("\u00a0", " ")
    s = re.sub(r"\s*\n\s*", " ", s)
    s = re.sub(r"<p>\s*</p>", "", s)
    s = re.sub(r"(<p>\s*)+", "<p>", s)
    s = re.sub(r"(\s*</p>\s*)+", "</p>", s)
    s = re.sub(r"\s{2,}", " ", s)
    return s.strip()


def citation(dipnot):
    """'Kur'an Yolu Tefsiri Cilt: 5 Sayfa: 25-26' -> 'C. 5, s. 25-26'"""
    t = re.sub(r"<[^>]+>", " ", dipnot or "").replace("\\N", "")
    m = re.search(r"Cilt\s*:?\s*(\d+).*?Sayfa\s*:?\s*([\d\-–]+)", t)
    if not m:
        return ""
    return "C. %s, s. %s" % (m.group(1), m.group(2).replace("–", "-"))


def main():
    # ayah counts + global start offsets come from the app's own data file so a
    # mismatch is impossible (one source of truth)
    raw = open(os.path.join(ROOT, "quran-data.js"), encoding="utf-8").read()
    meta = json.loads(raw.split("window.QURAN=", 1)[1].rstrip(";\n "))
    surahs = meta["surahs"]
    if meta["meta"]["ayahs"] != 6236:
        die("quran-data.js ayah count is not 6236: %r" % meta["meta"]["ayahs"])

    os.makedirs(os.path.join(OUT, "tr"), exist_ok=True)
    total_raw = total_gz = 0
    missing = []
    written = 0
    for s in surahs:
        n, start, count = s["n"], s["start"], s["ayahs"]
        items = fetch(n)
        entries = []
        covered = set()
        for it in items:
            a = it["ayet_id"] - start
            b = (it.get("ayet_bitis_id") or it["ayet_id"]) - start
            txt = clean(it.get("metin"))
            if not txt:
                continue
            if a < 1 or b > count or b < a:
                die("surah %d entry out of range: %r-%r (ayahs %d)" % (n, a, b, count))
            cite = citation(it.get("dipnot"))
            entries.append([str(a), str(b), txt, cite])
            covered.update(range(a, b + 1))
        entries.sort(key=lambda e: int(e[0]))
        for a in range(1, count + 1):
            if a not in covered:
                missing.append("%d:%d" % (n, a))
        doc = {"s": n, "e": entries}
        body = json.dumps(doc, ensure_ascii=False, separators=(",", ":")).encode()
        open(os.path.join(OUT, "tr", "%03d.json" % n), "wb").write(body)
        total_raw += len(body)
        total_gz += len(gzip.compress(body, 6))
        written += 1

    index = {
        "lang": "tr",
        "languageName": "Türkçe",
        "dir": "ltr",
        "surahs": 114,
        "ayahs": 6236,
        "missing": missing,
        "source": {
            "name": SRC_NAME,
            "title": "Kur'an Yolu Tefsiri",
            "publisher": "Diyanet İşleri Başkanlığı",
            "url": SRC_URL,
            "license": "Diyanet İşleri Başkanlığı — kaynak gösterilerek kullanım",
        },
    }
    json.dump(index, open(os.path.join(OUT, "index.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)

    print("surahs written : %d" % written)
    print("missing ayahs  : %d %s" % (len(missing), missing[:10]))
    print("total size     : %.2f MB raw / %.2f MB gzip" % (total_raw / 1048576, total_gz / 1048576))
    if missing:
        print("NOT: Diyanet kaynağında tefsiri olmayan ayetler yukarıda; uygulama "
              "bunlar için 'tefsir yok' gösterir (R3: sessiz düzeltme yok).")


if __name__ == "__main__":
    main()
