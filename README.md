# My Quran Journey — Kuran Yolculuğum

A parent-controlled Quran listening and memorization app, written for my daughter's
hifz (memorization) and shared free of charge so that anyone can benefit. No ads,
no accounts, no tracking, no server — the whole progress record stays in the browser
on the reader's own device.

Page-by-page Madinah mushaf reader (603 display pages), verse-by-verse recitation,
"memorized" confirmation per verse, one star per fully memorized page, offline-capable PWA.

**Live:** https://atkaratas.github.io/quran-journey/

## What it does

- **Mushaf reader** — 604-page Madinah layout (the app merges Madinah pages 1+2 into one
  display page, so the UI counts 603 pages). Arabic text is read-only; only presentation
  properties (font size, line height, word spacing) are adjusted to fit a page.
- **Recitation** — verse by verse from everyayah.com (Abdulbasit Abdüssamed, Murattal
  192 kbps), continuous playback, per-page loop, basmala clip before a new surah,
  lock-screen controls via Media Session.
- **Memorization progress** — tap a verse to select, press Memorized to confirm it.
  Progress is verse-based (`confirmed verses / 6236`); a page earns a star only when every
  verse on it is confirmed. Progress lives in `localStorage` on the device — nothing is
  uploaded anywhere.
- **Offline** — the service worker (`sw.js`) precaches the whole app shell (3.2 MB) at
  install time, so the reader works with no network. Recitation audio is cached per verse
  as you play it (`ky-v2-audio-v1`), so previously played verses also replay offline.

## Project layout

| File | Purpose |
|---|---|
| `index.html` | Single-page shell (screens: home, reader, progress, settings, parent panel) |
| `app.js` | All logic: data build, reader, playback engine, progress, storage (schema-migrated) |
| `app.css` | Styles, dark/light surface tokens, star animation, focus card |
| `quran-data.js` | Quran text + page/line/verse map (`window.QURAN`) — **read-only, see RULES.md** |
| `sw.js` | Service worker: shell precache + on-demand audio cache |
| `audio/` | `bismillah.mp3`, `sadaqallah.mp3` clips |
| `fonts/` | Amiri Quran (Arabic + Latin subsets, woff2) |
| `RULES.md` | Hard rules for this codebase (text immutability, RTL, page-1 merge, …) |
| `fitpage-algorithm.json` | Notes/constants of the page fitting algorithm |

## Rules of this codebase

`RULES.md` is normative. The short version:

1. **R1** the Quran text and its line/mushaf layout are immutable — no re-splitting,
   re-ordering, normalization, or "cleanup" of `quran-data.js`.
2. **R2** no code path rewrites verse text; storage holds progress metadata only.
3. **R5** Arabic is `dir="rtl"` and word/line order stays as in the data.
4. **R4b** the visible page 1 is Madinah page 1 (Fâtiha) + page 2 (Bakara 1-5) merged,
   presentation-layer only; 1:1 is the basmala and is a normal, confirmable verse.

Any change must be verified against a live browser session (Playwright) before shipping.

## Run locally

```bash
python3 -m http.server 8099
# open http://127.0.0.1:8099/
```

A service worker only registers on `http(s)://`, so open it through a server, not `file://`.

## Sources and licenses

| Content | Source | License |
|---|---|---|
| Arabic text (Uthmani) | [Tanzil.net](https://tanzil.net) | CC BY 3.0 |
| Mushaf line layout | quran.com Madani mushaf word line numbers | — |
| Recitation audio | **Abdulbasit Abdüssamed**, Murattal 192 kbps via [everyayah.com](https://everyayah.com) | CC BY 4.0 |
| Fonts | Amiri Quran (Arabic + Latin) | SIL OFL 1.1 |
| App code | this repository | MIT (see `LICENSE`) |

Audio files are **not** redistributed here; the app streams them from everyayah.com and
caches them locally in the browser for offline use. The two short clips in `audio/` are
basmala / sadaqallah recordings used by the playback flow.

Attribution for the recitation and the text is required by their licenses and must be
kept in any fork or deployment.
