#!/usr/bin/env python3
"""Build the translation (meal) files for Quran Journey.

Source: alquran.cloud  (/v1/quran/<edition>)  — Diyanet İşleri for Turkish,
Saheeh International for English, the standard editions for the rest.
The Quran text itself is NOT touched (RULES R1) — this only adds meal text.

Output:
    translations/<lang>.json     {"1:1": "...", ..., "114:6": "..."}
    translations/index.json      [{lang, name, edition, author, direction}]

Run:
    python3 tools/build-translations.py
"""
import json
import os
import sys
import time
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "translations")

# lang -> (edition, native name, author/publisher label)
LANGS = [
    ("tr", "tr.diyanet", "Türkçe", "Diyanet İşleri Başkanlığı"),
    ("en", "en.sahih", "English", "Saheeh International"),
    ("de", "de.bubenheim", "Deutsch", "Bubenheim & Elyas"),
    ("fr", "fr.hamidullah", "Français", "Muhammad Hamidullah"),
    ("es", "es.garcia", "Español", "Sheikh Isa Garcia"),
    ("ru", "ru.kuliev", "Русский", "Elmir Kuliev"),
    ("az", "az.mammadaliyev", "Azərbaycan", "Məmmədəliyev & Bünyadov"),
    ("id", "id.indonesian", "Bahasa Indonesia", "Kementerian Agama"),
    ("ms", "ms.basmeih", "Bahasa Melayu", "Abdullah Muhammad Basmeih"),
    ("ur", "ur.jalandhry", "اردو", "Fateh Muhammad Jalandhry"),
    ("fa", "fa.fooladvand", "فارسی", "Fouladvand"),
    ("bn", "bn.bengali", "বাংলা", "Muhiuddin Khan"),
    ("hi", "hi.farooq", "हिन्दी", "Farooq Khan & Ahmed"),
    ("zh", "zh.jian", "中文", "Ma Jian"),
    ("pt", "pt.elhayek", "Português", "El-Hayek"),
    ("it", "it.piccardo", "Italiano", "Hamza Roberto Piccardo"),
    ("nl", "nl.siregar", "Nederlands", "Sofian S. Siregar"),
    ("sv", "sv.bernstrom", "Svenska", "Knut Bernström"),
    ("ja", "ja.japanese", "日本語", "Japanese"),
    ("ko", "ko.korean", "한국어", "Korean"),
]

RTL = {"ur", "fa"}


def fetch(edition):
    url = f"https://api.alquran.cloud/v1/quran/{edition}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    d = json.loads(urllib.request.urlopen(req, timeout=180).read())
    if d.get("code") != 200:
        raise RuntimeError(f"{edition}: {d.get('status')}")
    out = {}
    for s in d["data"]["surahs"]:
        for a in s["ayahs"]:
            out[f"{s['number']}:{a['numberInSurah']}"] = a["text"]
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    index = []
    total = 0
    for lang, edition, native, author in LANGS:
        t0 = time.time()
        try:
            m = fetch(edition)
        except Exception as e:
            print(f"[skip] {lang} {edition}: {e}", file=sys.stderr)
            continue
        if len(m) != 6236:
            print(f"[skip] {lang} {edition}: {len(m)} ayahs (want 6236)", file=sys.stderr)
            continue
        path = os.path.join(OUT, f"{lang}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(m, f, ensure_ascii=False, separators=(",", ":"))
        size = os.path.getsize(path)
        total += size
        avg = sum(len(v) for v in m.values()) / len(m)
        mx = max(len(v) for v in m.values())
        index.append({
            "lang": lang, "name": native, "edition": edition, "author": author,
            "dir": "rtl" if lang in RTL else "ltr",
            "ayahs": len(m), "bytes": size,
        })
        print(f"{lang:3s} {edition:18s} {size/1024:7.0f} KB  avg {avg:5.0f} max {mx:5d}  {time.time()-t0:.1f}s")
        time.sleep(0.3)
    with open(os.path.join(OUT, "index.json"), "w", encoding="utf-8") as f:
        json.dump(index, f, ensure_ascii=False, indent=1)
    print(f"\n{len(index)} languages, {total/1024/1024:.1f} MB total")


if __name__ == "__main__":
    main()
