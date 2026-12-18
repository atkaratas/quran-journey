# HARD RULES — Quran Journey v2

Non-negotiable. No change, refactor, "fix", data regeneration, or feature may
violate these. If a requested change conflicts with a rule, STOP and raise it
with Chief before touching anything.

## R1. The Quran text is immutable (HARD RULE)
- `quran-data.js` → `pages[].l` line tokens and `pages[].v` verse keys MUST NOT be
  edited, re-split, re-ordered, trimmed, normalized, re-encoded, or regenerated.
  No Persian/Arabic normalization (ي/ى, ك/ک, harakat), no digit conversion, no
  reshaping, no stripping tatweel, no "cleaning up" tajwid marks.
- One word = one token, unchanged. Line breaks and line counts stay exactly as the
  Madinah mushaf layout in the data.
- Any other mutation of the text also counts as violation, including importing a
  second "cleaner" mushaf, OCR, or a different edition.
- Allowed operations on the text are READ-ONLY and presentation-only:
  font size, line height, word spacing (`fitPage` logic), highlight/paint classes,
  Arabic-Indic digit rendering of the verse number *badge* (`toArabicDigits`).
  `fitPage` may ONLY change `--ar-size`, `--ar-lh`, `wordSpacing`, `marginInlineStart`.
- There is no "small fix" exception. See R3: if the text looks wrong, the fix is a
  note to Chief, never an edit to the text.

## R2. Verses are uneditable — no UI/code path rewrites text
- No editor, no inline edit, no "correct verse" button, no prompt that mutates text.
- Confirmation/undo, selection, bookmark, `lastSelectedVerseId`, `pagesRead` are
  progress metadata only and MUST NOT touch `pages[].l` or `l` tokens.
- Storage: never store a copy of the text. `localStorage` holds progress only.

## R3. Data problems are reported, never silently patched
- Text/layout oddities (e.g. the 18 surahs whose basmala header line is missing,
  the Kufan `1:1` = basmala numbering) are documented and reported to Chief.
- Fixes must be in the presentation layer (headers, badges, UI) unless Chief
  explicitly approves a data change in writing (a chat instruction).

## R4. Kufan/Medinah standard
- 6236 verses, 604 pages, `1:1` = basmala. Do not "correct" to a different
  verse-counting tradition. Any numbering/question is information only.
- Sure names shown to the user are `name_tr` (Fâtiha, İhlâs, Nâs ...): original
  spelling, never translated. (Chief rule, 2026-12-16)

## R4b. Page 1 = Fâtiha + Bakara 1-5 (Chief, 2026-12-18)
- The user-visible page 1 is the Madinah page 1 (Fâtiha) and page 2
  (Bakara 1-5, "Elif Lâm Mîm") shown as ONE page, 16 lines.
- This is done ONLY in the presentation layer (`app.js` builds `PAGES` from
  `PAGES_RAW` at boot). `quran-data.js` is untouched, md5 unchanged.
- Displayed page total: 603. Data page 3..604 are shown as 2..603; verse keys
  (`1:1` ... `114:6`) never change. Saved progress from earlier builds is
  migrated on load (schema `v` 1 → 2).
- Fâtiha 1:1 IS the basmala and IS a verse again: numbered ١, clickable,
  selectable, confirmable, playable. No display number shift
  (`displayVerseNumber` returns the data number). Surah basmala header lines in
  `pages[].h` (type `bismillah`) are still headers, not verses.
- Consequence: `fitPage` shrinks this page to ~11.5px so 16 lines fit one screen.

## R5. Arabic is dir="rtl" and never reflowed
- Mushaf container `dir="rtl"`. Word order and line order stay as the data
  sequences them; no sorting, no `text-align` hacks on tokens, no latin punctuation
  inserted into the Quran text.
- **Focus card exception (Chief, 2026-12-18):** the recitation focus card
  (`#focusCard`) renders the active verse on its own in large type and may wrap
  it differently than the mushaf page. It is a presentation overlay: it only
  reads `verseInfo(k).arabicText`, in the same word order, and never stores it,
  never edits it, never re-orders anything. The mushaf page under it keeps its
  exact lines (it just dims to 13% opacity while the card is open).

## R5b. Focus card (Chief, 2026-12-18)
- Opens only while a verse is actually being recited (`playing` or `loading`)
  on the reader screen; closes on stop / error / leaving the reader.
- Font auto-fits: 44px max, 18px floor; at the floor the card scrolls instead of
  shrinking further (2:282 = 18px + scroll).
- `page stage` gets `.focus-on`; mushaf dims. Nothing about `fitPage` changes
  because the card is an overlay, not part of the page layout.

## R6. Everything destructive asks first
- Any `git checkout`/reset on the data, any rebuild from `data/pages/*.json`, any
  edit to `quran-data.js`, any mass find-replace inside it: require explicit
  Chief approval, backup first.

## R7. Backups & verification
- Before touching app.js/app.css/index.html/sw.js: `cp <file> <file>.bak-<tag>`
  (existing pattern) — and bump the service worker version `ky-v2-shell-vN` in `sw.js`
  on every user-visible change.
- Every change is verified with Playwright against http://127.0.0.1:8099 and the
  page count / verse count / line-fit invariants checked (604 pages, 114 surahs,
  6236 verses, no horizontal line overflow).

## R8. Fix audio + text separation
- Audio clips (basmala before play, sadaqallahul azim on stop, 2x) are fixed
  assets in `audio/` and are NOT verses; they never create/confirm/advance progress.
