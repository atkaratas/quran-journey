/* ============================================================
   Quran Journey — v2 (spec 1.0.0)
   Parent-controlled listening/memorization usable without looking at the screen.
   ============================================================ */
(function () {
'use strict';

const Q = window.QURAN;
const PAGES_RAW = Q.pages;
const SURAHS = Q.surahs;
const TR = Q.tr;

/* ============================================================
   i18n — UI language (en / tr). Presentation only: no Quran text is
   translated or touched; only interface labels.
   ============================================================ */
const I18N = {
  en: {
    'app.title': 'Quran Journey',
    'word.page': 'Page',
    'word.verse': 'verse',
    'word.verses': 'verses',
    'pageOf': 'Page {p} of {t}',
    'pageShort': 'Page {p}',
    'home.tonight': 'Tonight',
    'home.whereLeft': 'Where you left off',
    'home.continue': 'Continue memorizing',
    'home.goToPage': 'Go to page',
    'home.choosePage': 'Choose page',
    'home.findVerse': 'Find a verse',
    'home.findVerseBtn': 'Surah \u00b7 verse',
    'home.complete': 'Memorization plan complete',
    'home.status': 'Status',
    'home.allConfirmed': 'All verses memorized',
    'home.review': 'Review',
    'home.verse': 'Verse',
    'home.redThread': 'Red thread',
    'home.lastConfirmed': 'Last memorized: {label}',
    'status.idle': 'Ready to listen',
    'status.loading': 'Preparing audio',
    'status.playing': 'Listen',
    'status.stopped': 'Playback stopped',
    'status.finished': 'Stopping here for tonight',
    'status.error': 'Could not start audio',
    'reader.homeAria': 'Home',
    'reader.loopAria': 'Loop page',
    'reader.playAria': 'Play',
    'reader.stopAria': 'Stop',
    'reader.confirmAria': 'Memorized',
    'reader.prevAria': 'Previous page',
    'reader.nextAria': 'Next page',
    'reader.memorizedHint': 'This verse is memorized',
    'reader.pressAgain': 'Press \u25b6 to start again',
    'reader.tryAgain': 'Try again',
    'reader.audioFailed': 'This verse audio could not load.',
    'reader.confirmed': 'Memorized',
    'reader.loopOn': 'Page loop on',
    'reader.loopOff': 'Page loop off',
    'reader.selected': 'Selected verse',
    'reader.playing': 'Playing verse',
    'star.all': 'All verses on this page are memorized',
    'star.none': 'This page is not memorized yet',
    'summary.title': "Let's stop here for tonight",
    'summary.body': 'Next time you can continue from the verse you last picked.',
    'summary.home': 'Back to home',
    'summary.reading': 'Back to reading',
    'parent.title': 'Parent Panel',
    'parent.plan': 'Memorization plan',
    'parent.planDesc': 'Set the starting point and listening order.',
    'parent.progress': 'Progress',
    'parent.progressDesc': 'See memorized verses and completed pages.',
    'parent.settings': 'Settings',
    'parent.settingsDesc': 'Audio, child mode and screen options.',
    'panel.whereLeft': 'Where you left off',
    'panel.notStarted': 'Not started yet',
    'panel.pagesOpened': 'pages opened',
    'panel.versesConfirmed': 'verses memorized',
    'panel.pagesCompleted': 'pages completed',
    'panel.progress': 'progress',
    'plan.title': 'Memorization plan',
    'plan.startLabel': 'Starting page and verse',
    'plan.helper': 'Changing the starting point does not erase what you have already memorized.',
    'plan.save': 'Save',
    'plan.pagePlaceholder': 'Page',
    'progress.title': 'Memorization progress',
    'progress.memorized': 'Memorized',
    'progress.confirmedVerses': 'Memorized verses',
    'progress.completedPages': 'Completed pages',
    'progress.redThreadKicker': 'Red thread \u00b7 where you left off',
    'progress.legendDone': 'Memorized',
    'progress.legendCur': 'In progress',
    'progress.legendTodo': 'Not started',
    'progress.sub': '{v} of {vt} verses \u00b7 {d} of {pt} pages completed',
    'progress.bmSub': 'Page {p} of {t} \u00b7 tap to jump there',
    'progress.emptyTitle': 'No memorized verses yet',
    'progress.emptyBody': 'Verses appear here once you use the Memorized button in the reader.',
    'progress.openVerse': 'Open verse',
    'progress.remove': 'Remove',
    'progress.done': '\u2713 done',
    'progress.rowMeta': '{c} / {t} verses',
    'surah.aria': '{name} \u2014 {label}, {c} of {t} verses',
    'surah.done': 'Memorized',
    'surah.part': 'In progress',
    'surah.todo': 'Not started',
    'settings.title': 'Settings',
    'settings.showMascot': 'Child mode',
    'settings.readerMode': 'Reading style',
    'settings.mealLang': 'Translation language',
    'settings.mealAuto': 'Same as app language',
    'meal.title': 'Translation',
    'meal.loading': 'Loading translation\u2026',
    'meal.error': 'Translation could not load',
    'meal.aria': 'Translation of this page',
    'tafsir.open': 'Tafsir',
    'tafsir.close': 'Close',
    'tafsir.loading': 'Loading tafsir\u2026',
    'tafsir.error': 'Tafsir could not load',
    'tafsir.none': 'The source has no tafsir for this verse.',
    'tafsir.resume': 'Continue',
    'tafsir.verses': '{a}\u2013{b}. verses',
    'settings.modeVerse': 'Verse mode (default)',
    'settings.modePage': 'Full page (mushaf)',
    'reader.modeAria': 'Reading style',
    'reader.modePageToast': 'Full page mode',
    'reader.modeVerseToast': 'Verse mode',
    'reader.exitFullpage': 'Exit full page',
    'settings.screenLocked': 'Keep listening with screen locked',
    'settings.reciter': 'Reciter',
    'settings.sourceTitle': 'Mushaf and source information',
    'source.mushaf': 'Mushaf: Madinah layout \u2014 page 1 = F\u00e2tiha + Bakara 1-5 (603 pages shown; Tanzil Uthmani, CC BY 3.0)',
    'source.translation': 'Translation: Diyanet (Turkey)',
    'source.tafsir': 'Tafsir: Diyanet \u2014 Kur\u2019an Yolu Tefsiri (tr)',
    'source.reciter': 'Reciter: {name}',
    'source.font': 'Font: Amiri Quran (OFL)',
    'sheet.selectPage': 'Select page',
    'sheet.cancel': 'Cancel',
    'sheet.go': 'Go',
    'sheet.findVerse': 'Find a verse',
    'sheet.surah': 'Surah',
    'sheet.ayah': 'Verse',
    'sheet.find': 'Find',
    'dialog.removeTitle': 'Remove this memorization record?',
    'dialog.removeBody': 'This verse will appear as not memorized again.',
    'dialog.remove': 'Remove',
    'dialog.cancel': 'Cancel',
    'error.pageRange': 'Enter a page number between 1 and {n}.',
    'lang.label': 'Language',
    'howto.kicker': 'How to use',
    'howto.s1t': 'Pick a page',
    'howto.s1d': 'Tap "Go to page" and choose where to start. Or just continue where you left off.',
    'howto.s2t': 'Listen',
    'howto.s2d': 'Press \u25b6. The recitation goes on to the next verse by itself.',
    'howto.s3t': 'Mark it memorized',
    'howto.s3d': 'Press \u2713 when you know the verse by heart. Tapping the verse number does the same.',
    'howto.s4t': 'Earn the star',
    'howto.s4d': 'When every verse on a page is memorized, that page gets a green star.',
    'howto.close': 'Got it',
    'parent.howto': 'How to use',
    'parent.howtoDesc': 'Show the quick help card on the home screen.',
    'media.album': 'Quran Journey'
  },
  tr: {
    'app.title': 'Quran Journey',
    'word.page': 'Sayfa',
    'word.verse': 'ayet',
    'word.verses': 'ayet',
    'pageOf': 'Sayfa {p} / {t}',
    'pageShort': 'Sayfa {p}',
    'home.tonight': 'Bu gece',
    'home.whereLeft': 'Kald\u0131\u011f\u0131n yer',
    'home.continue': 'Ezbere devam et',
    'home.goToPage': 'Sayfaya git',
    'home.choosePage': 'Sayfa se\u00e7',
    'home.findVerse': 'Ayet bul',
    'home.findVerseBtn': 'Sure \u00b7 ayet',
    'home.complete': 'Ezber plan\u0131 tamamland\u0131',
    'home.status': 'Durum',
    'home.allConfirmed': 'T\u00fcm ayetler ezberlendi',
    'home.review': 'Tekrar et',
    'home.verse': 'Ayet',
    'home.redThread': 'K\u0131rm\u0131z\u0131 iplik',
    'home.lastConfirmed': 'Son ezberlenen: {label}',
    'status.idle': 'Dinlemeye haz\u0131r',
    'status.loading': 'Ses haz\u0131rlan\u0131yor',
    'status.playing': 'Dinle',
    'status.stopped': '\u00c7alma durdu',
    'status.finished': 'Bu gece buraya kadar',
    'status.error': 'Ses ba\u015flat\u0131lamad\u0131',
    'reader.homeAria': 'Ana sayfa',
    'reader.loopAria': 'Sayfay\u0131 d\u00f6ng\u00fcde \u00e7al',
    'reader.playAria': '\u00c7al',
    'reader.stopAria': 'Durdur',
    'reader.confirmAria': 'Ezberlendi',
    'reader.prevAria': '\u00d6nceki sayfa',
    'reader.nextAria': 'Sonraki sayfa',
    'reader.memorizedHint': 'Bu ayet ezberlendi',
    'reader.pressAgain': 'Tekrar ba\u015flamak i\u00e7in \u25b6 bas',
    'reader.tryAgain': 'Tekrar dene',
    'reader.audioFailed': 'Bu ayetin sesi y\u00fcklenemedi.',
    'reader.confirmed': 'Ezberlendi',
    'reader.loopOn': 'Sayfa d\u00f6ng\u00fcs\u00fc a\u00e7\u0131k',
    'reader.loopOff': 'Sayfa d\u00f6ng\u00fcs\u00fc kapal\u0131',
    'reader.selected': 'Se\u00e7ili ayet',
    'reader.playing': '\u00c7alan ayet',
    'star.all': 'Bu sayfadaki t\u00fcm ayetler ezberlendi',
    'star.none': 'Bu sayfa hen\u00fcz ezberlenmedi',
    'summary.title': 'Bu gece burada dural\u0131m',
    'summary.body': 'Bir dahaki sefere en son se\u00e7ti\u011fin ayetten devam edebilirsin.',
    'summary.home': 'Ana sayfaya d\u00f6n',
    'summary.reading': 'Okumaya d\u00f6n',
    'parent.title': 'Veli Paneli',
    'parent.plan': 'Ezber plan\u0131',
    'parent.planDesc': 'Ba\u015flang\u0131\u00e7 noktas\u0131n\u0131 ve dinleme s\u0131ras\u0131n\u0131 ayarla.',
    'parent.progress': '\u0130lerleme',
    'parent.progressDesc': 'Ezberlenen ayetleri ve tamamlanan sayfalar\u0131 g\u00f6r.',
    'parent.settings': 'Ayarlar',
    'parent.settingsDesc': 'Ses, \u00e7ocuk modu ve ekran se\u00e7enekleri.',
    'panel.whereLeft': 'Kald\u0131\u011f\u0131n yer',
    'panel.notStarted': 'Hen\u00fcz ba\u015flanmad\u0131',
    'panel.pagesOpened': 'a\u00e7\u0131lan sayfa',
    'panel.versesConfirmed': 'ezberlenen ayet',
    'panel.pagesCompleted': 'tamamlanan sayfa',
    'panel.progress': 'ilerleme',
    'plan.title': 'Ezber plan\u0131',
    'plan.startLabel': 'Ba\u015flang\u0131\u00e7 sayfas\u0131 ve ayeti',
    'plan.helper': 'Ba\u015flang\u0131\u00e7 noktas\u0131n\u0131 de\u011fi\u015ftirmek ezberlediklerini silmez.',
    'plan.save': 'Kaydet',
    'plan.pagePlaceholder': 'Sayfa',
    'progress.title': 'Ezber ilerlemesi',
    'progress.memorized': 'Ezberlenen',
    'progress.confirmedVerses': 'Ezberlenen ayet',
    'progress.completedPages': 'Tamamlanan sayfa',
    'progress.redThreadKicker': 'K\u0131rm\u0131z\u0131 iplik \u00b7 kald\u0131\u011f\u0131n yer',
    'progress.legendDone': 'Ezberlendi',
    'progress.legendCur': 'Devam ediyor',
    'progress.legendTodo': 'Ba\u015flanmad\u0131',
    'progress.sub': '{v} / {vt} ayet \u00b7 {d} / {pt} sayfa tamam',
    'progress.bmSub': 'Sayfa {p} / {t} \u00b7 oraya gitmek i\u00e7in dokun',
    'progress.emptyTitle': 'Hen\u00fcz ezberlenen ayet yok',
    'progress.emptyBody': 'Okuyucuda Ezberlendi d\u00fc\u011fmesine bas\u0131nca ayetler burada g\u00f6r\u00fcn\u00fcr.',
    'progress.openVerse': 'Ayeti a\u00e7',
    'progress.remove': 'Kald\u0131r',
    'progress.done': '\u2713 tamam',
    'progress.rowMeta': '{c} / {t} ayet',
    'surah.aria': '{name} \u2014 {label}, {c} / {t} ayet',
    'surah.done': 'Ezberlendi',
    'surah.part': 'Devam ediyor',
    'surah.todo': 'Ba\u015flanmad\u0131',
    'settings.title': 'Ayarlar',
    'settings.showMascot': '\u00c7ocuk modu',
    'settings.readerMode': 'Okuma bi\u00e7imi',
    'settings.mealLang': 'Meal dili',
    'settings.mealAuto': 'Uygulama diliyle ayn\u0131',
    'meal.title': 'Meal',
    'meal.loading': 'Meal y\u00fckleniyor\u2026',
    'meal.error': 'Meal y\u00fcklenemedi',
    'meal.aria': 'Bu sayfan\u0131n meali',
    'tafsir.open': 'Tefsir',
    'tafsir.close': 'Kapat',
    'tafsir.loading': 'Tefsir y\u00fckleniyor\u2026',
    'tafsir.error': 'Tefsir y\u00fcklenemedi',
    'tafsir.none': 'Diyanet kayna\u011f\u0131nda bu ayet i\u00e7in tefsir yok.',
    'tafsir.resume': 'Devam',
    'tafsir.verses': '{a}-{b}. ayetler',
    'settings.modeVerse': 'Ayet modu (varsay\u0131lan)',
    'settings.modePage': 'Tam sayfa (mushaf)',
    'reader.modeAria': 'Okuma bi\u00e7imi',
    'reader.modePageToast': 'Tam sayfa modu',
    'reader.modeVerseToast': 'Ayet modu',
    'reader.exitFullpage': 'Tam sayfadan \u00e7\u0131k',
    'settings.screenLocked': 'Ekran kilitliyken dinlemeye devam et',
    'settings.reciter': 'Okuyucu',
    'settings.sourceTitle': 'Mushaf ve kaynak bilgisi',
    'source.mushaf': 'Mushaf: Medine d\u00fcheni \u2014 1. sayfa = F\u00e2tiha + Bakara 1-5 (603 sayfa g\u00f6steriliyor; Tanzil Uthmani, CC BY 3.0)',
    'source.translation': 'Meal: Diyanet (T\u00fcrkiye)',
    'source.tafsir': 'Tefsir: Diyanet \u2014 Kur\u2019an Yolu Tefsiri (tr)',
    'source.reciter': 'Okuyucu: {name}',
    'source.font': 'Yaz\u0131 tipi: Amiri Quran (OFL)',
    'sheet.selectPage': 'Sayfa se\u00e7',
    'sheet.cancel': '\u0130ptal',
    'sheet.go': 'Git',
    'sheet.findVerse': 'Ayet bul',
    'sheet.surah': 'Sure',
    'sheet.ayah': 'Ayet',
    'sheet.find': 'Bul',
    'dialog.removeTitle': 'Ezber kayd\u0131 kald\u0131r\u0131ls\u0131n m\u0131?',
    'dialog.removeBody': 'Bu ayet yeniden ezberlenmemi\u015f g\u00f6r\u00fcnecek.',
    'dialog.remove': 'Kald\u0131r',
    'dialog.cancel': '\u0130ptal',
    'error.pageRange': '1 ile {n} aras\u0131nda bir sayfa numaras\u0131 gir.',
    'lang.label': 'Dil',
    'howto.kicker': 'Nas\u0131l kullan\u0131l\u0131r',
    'howto.s1t': 'Sayfa se\u00e7',
    'howto.s1d': '"Sayfaya git" ile ba\u015flayaca\u011f\u0131n yeri se\u00e7. Ya da kald\u0131\u011f\u0131n yerden devam et.',
    'howto.s2t': 'Dinle',
    'howto.s2d': '\u25b6 bas. Tilavet kendili\u011finden sonraki ayete ge\u00e7er.',
    'howto.s3t': 'Ezberlendi olarak i\u015faretle',
    'howto.s3d': 'Ayeti ezberledi\u011finde \u2713 bas. Ayet numaras\u0131na dokunmak da ayn\u0131 \u015feyi yapar.',
    'howto.s4t': 'Y\u0131ld\u0131z\u0131 kazan',
    'howto.s4d': 'Bir sayfadaki t\u00fcm ayetler ezberlenince o sayfa ye\u015fil y\u0131ld\u0131z al\u0131r.',
    'howto.close': 'Anlad\u0131m',
    'parent.howto': 'Nas\u0131l kullan\u0131l\u0131r',
    'parent.howtoDesc': 'Ana sayfadaki k\u0131sa yard\u0131m kart\u0131n\u0131 g\u00f6ster.',
    'media.album': 'Quran Journey'
  }
};

let LANG = 'en';

/* ---- UI languages (20) ------------------------------------------------
   Chief (2026-12-20): the home screen gets a real language dropdown instead
   of the TR/EN toggle, and the meal follows it. English and Turkish stay
   inline in I18N; the other 18 dictionaries live in i18n/<lang>.json
   (tools/build-i18n.mjs) and are fetched on demand. Surah display names
   come from i18n/surahs/<lang>.json (Turkish keeps its own name_tr list). */
const UI_CODES = ['tr','en','de','fr','es','ru','az','id','ms','ur','fa','bn','hi','zh','pt','it','nl','sv','ja','ko'];
const UI_DICTS = {};      // lang -> dictionary (fetched)
const SURAH_NAMES = {};   // lang -> [114 display names] (fetched)
let UI_LANGS = [];        // [{lang,name}] from i18n/index.json

function t(key) {
  const d = UI_DICTS[LANG] || I18N[LANG];
  if (d && d[key] !== undefined) return d[key];
  if (I18N.en[key] !== undefined) return I18N.en[key];
  return key;
}

/* surah display name in the current UI language */
function surahDisplay(n) {
  const arr = SURAH_NAMES[LANG];
  if (arr && arr[n - 1]) return arr[n - 1];
  const s = SURAHS[n - 1];
  return s ? s.name_tr : '';
}
function surahDisplayOfKey(k) {
  return surahDisplay(parseInt(String(k).split(':')[0], 10));
}

function fetchJson(u) {
  return fetch(u).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
}
function ensureUiAssets(lang) {
  const jobs = [];
  if (lang !== 'en' && lang !== 'tr' && !UI_DICTS[lang]) {
    jobs.push(fetchJson('i18n/' + lang + '.json')
      .then(d => { UI_DICTS[lang] = (d && typeof d === 'object') ? d : {}; })
      .catch(() => { UI_DICTS[lang] = {}; }));
  }
  if (lang !== 'tr' && !SURAH_NAMES[lang]) {
    jobs.push(fetchJson('i18n/surahs/' + lang + '.json')
      .then(a => { if (Array.isArray(a) && a.length === 114) SURAH_NAMES[lang] = a; })
      .catch(() => {}));
  }
  return Promise.all(jobs);
}
function uiAssetsLoaded(lang) {
  if (lang !== 'en' && lang !== 'tr' && !UI_DICTS[lang]) return false;
  if (lang !== 'tr' && !SURAH_NAMES[lang]) return false;
  return true;
}
function tf(key, vars) {
  let s = t(key);
  if (vars) Object.keys(vars).forEach(k => { s = s.split('{' + k + '}').join(String(vars[k])); });
  return s;
}
function detectLang() {
  const nav = String((typeof navigator !== 'undefined' && (navigator.language || navigator.userLanguage)) || 'en').toLowerCase();
  const code = nav.split(/[-_]/)[0];
  return UI_CODES.indexOf(code) >= 0 ? code : 'en';
}
function resolvedLang() {
  const s = (typeof S !== 'undefined' && S) ? S.lang : null;
  return (s && UI_CODES.indexOf(s) >= 0) ? s : detectLang();
}
/* translate every static [data-i18n] / [data-i18n-aria] / [data-i18n-ph] node */
function applyStaticText() {
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
  $$('[data-i18n-ph]').forEach(el => { el.setAttribute('placeholder', t(el.dataset.i18nPh)); });
  document.title = t('app.title');
}

/* PRESENTATION MERGE (Chief, 2026-12-18): Madinah page 1 (Fâtiha) and page 2
   (Bakara 1-5, "Elif Lâm Mîm") are shown as ONE page 1. quran-data.js is never
   touched (RULES R1): the merged page is derived here at boot. Displayed total
   becomes 603 pages; every later page keeps its data and shifts one number. */
const PAGES = (function () {
  const a = PAGES_RAW[0], b = PAGES_RAW[1];
  const merged = {
    p: 1, n: a.n + b.n,
    l: a.l.concat(b.l),
    v: a.v.concat(b.v),
    h: (a.h || []).concat((b.h || []).map(h => Object.assign({}, h, { line: h.line + a.l.length })))
  };
  return [merged].concat(PAGES_RAW.slice(2).map(pg => Object.assign({}, pg, { p: pg.p - 1 })));
})();
const PAGE_COUNT = PAGES.length;            // 603 (Fâtiha + Bakara 1-5 merged)

/* every verse key that really exists in the data — used to sanitise saved
   progress (a bogus key would otherwise crash the Progress screen). */
const ALL_VERSE_KEYS = new Set();
PAGES.forEach(pg => pg.v.forEach(v => ALL_VERSE_KEYS.add(v.k)));
const TOTAL_VERSES = ALL_VERSE_KEYS.size;   // 6236

const STORE_KEY = 'quran_journey_v2';

const AUDIO_BASE = {
  abdulbasit_murattal: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps'
};
/* fixed audio clips: basmala before every play, "sadaqallahul azim" on stop. 2x speed. */
const CLIP_BISMILLAH = 'audio/bismillah.mp3';
const CLIP_SADAQALLAH = 'audio/sadaqallah.mp3';
const CLIP_RATE = 1.5;

/* Fâtiha 1:1 IS the basmala and IS a verse (Chief, 2026-12-18): numbered,
   clickable, confirmable and playable like every other verse. The basmala
   header lines of the other surahs live in pages[].h (type "bismillah") and
   stay headers — no key is excluded from verses any more. */
const BASMALA_VERSE_KEYS = new Set();
function isBasmalaVerse(k) { return BASMALA_VERSE_KEYS.has(k); }
/* the basmala verse itself: never play the fixed basmala clip right before it */
const BASMALA_KEY = '1:1';

const VERSE_ORDER = [];
const PAGE_OF_VERSE = {};
const VERSE_INDEX = {};

PAGES.forEach(pg => {
  pg.v.forEach(v => {
    if (isBasmalaVerse(v.k)) return;
    VERSE_ORDER.push(v.k);
    PAGE_OF_VERSE[v.k] = pg.p;
  });
});

/* playable / memorizable verse keys of a page (basmala excluded) */
function pageVerseKeys(pg) {
  return pg.v.map(v => v.k).filter(k => !isBasmalaVerse(k));
}
function pageVerseTotal(p) {
  return pageVerseKeys(PAGES[p - 1]).length;
}
function firstVerseKeyOfPage(p) {
  const keys = pageVerseKeys(PAGES[p - 1]);
  return keys.length ? keys[0] : null;
}

const RECITERS = [
  { id: 'abdulbasit_murattal', name: 'Abdulbasit Abdussamed (Murattal)' }
];

/* ---------------- state ---------------- */
const DEFAULT_STATE = {
  progress: {
    planStartVerseId: null,
    confirmedVerseIds: [],
    lastConfirmedVerseId: null,
    lastSelectedVerseId: null,
    lastListenedVerseId: null,
    bookmark: null,          // { page, surah, verse, at } — automatic
    pagesRead: {},           // page -> true (pages read)
    lastPage: null
  },
  session: {
    pageNumber: 1,
    selectedVerseId: null,
    activeVerseId: null,
    status: 'idle',
    mode: 'memorization',
    completedNaturally: false
  },
  settings: {
    showMascot: true,
    howtoDismissed: false,
    playWithScreenLocked: true,
    loopPage: false,
    defaultMode: 'memorization',
    readerMode: 'verse',   // 'verse' = focus card (default) | 'page' = full page mushaf
    mealLang: 'auto',      // 'auto' = follow the app language, or an explicit translation code
    repeatCount: 2,
    pauseSeconds: 8,
    maxSessionMinutes: 5
  },
  selectedReciterId: 'abdulbasit_murattal',
  lang: null,                // UI language: 'tr' | 'en' | null (= follow device)
  v: 2                       // presentation schema (2 = Fâtiha+Bakara 1-5 merged into page 1)
};

const LEGACY_STORE_KEY = 'kuran_yolculugum_v2';

let S = load();
function load() {
  try {
    // migrate progress saved under the old Turkish storage key
    let raw = localStorage.getItem(STORE_KEY);
    if (!raw) {
      const old = localStorage.getItem(LEGACY_STORE_KEY);
      if (old) { localStorage.setItem(STORE_KEY, old); raw = old; }
    }
    if (!raw) return clone(DEFAULT_STATE);
    const p = JSON.parse(raw);
    const out = clone(DEFAULT_STATE);
    if (p.progress) Object.assign(out.progress, p.progress);
    if (p.session) Object.assign(out.session, p.session);
    if (p.settings) Object.assign(out.settings, p.settings);
    if (p.selectedReciterId) out.selectedReciterId = p.selectedReciterId;
    if (p.lang && UI_CODES.indexOf(p.lang) >= 0) out.lang = p.lang;
    if (!Array.isArray(out.progress.confirmedVerseIds)) out.progress.confirmedVerseIds = [];

    // --- schema v1 -> v2: Madinah pages 1 and 2 are now ONE page 1 ---------
    // Verses keep their keys, so only page numbers move: old 3..604 -> 2..603,
    // old 1 and 2 -> 1.
    if ((p.v || 1) < 2) {
      const mapPage = (n) => (n >= 3 ? n - 1 : 1);
      if (out.session.pageNumber) out.session.pageNumber = mapPage(out.session.pageNumber);
      if (out.progress.lastPage) out.progress.lastPage = mapPage(out.progress.lastPage);
      if (out.progress.bookmark && out.progress.bookmark.page) {
        out.progress.bookmark.page = mapPage(out.progress.bookmark.page);
      }
      const read = {};
      Object.keys(out.progress.pagesRead || {}).forEach(k => {
        const n = parseInt(String(k).replace(/^p/, ''), 10);
        if (!n) return;
        read['p' + mapPage(n)] = true;
      });
      out.progress.pagesRead = read;
      out.v = 2;
    }

    // --- sanitise saved progress ------------------------------------------
    // Only real verse keys survive, duplicates are dropped, and the "last
    // confirmed" pointer must point at a key that is actually in the list.
    const seenK = new Set();
    out.progress.confirmedVerseIds = (out.progress.confirmedVerseIds || []).filter(k => {
      if (typeof k !== 'string') return false;
      if (seenK.has(k) || !ALL_VERSE_KEYS.has(k)) return false;
      seenK.add(k);
      return true;
    });
    if (out.progress.lastConfirmedVerseId && out.progress.confirmedVerseIds.indexOf(out.progress.lastConfirmedVerseId) === -1) {
      out.progress.lastConfirmedVerseId = out.progress.confirmedVerseIds.length
        ? out.progress.confirmedVerseIds[out.progress.confirmedVerseIds.length - 1] : null;
    }
    return out;
  } catch (e) { return clone(DEFAULT_STATE); }
}
function clone(o) { return JSON.parse(JSON.stringify(o)); }

let saveTimer = null;
function save(now) {
  clearTimeout(saveTimer);
  const doSave = () => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) {}
  };
  if (now) doSave(); else saveTimer = setTimeout(doSave, 140);
}

/* ---------------- data index ---------------- */
/* Extract per-verse Arabic text from the line tokens (verified: marker
   count equals verse count on every page, each verse lives on one page). */
PAGES.forEach(pg => {
  const keys = pg.v.map(v => v.k);
  const texts = keys.map(() => '');
  let i = 0;
  pg.l.forEach(line => {
    line.forEach(tk => {
      if (i >= keys.length) return;
      if (tk && typeof tk === 'object' && tk.e !== undefined) {
        i++;                                  // marker closes current verse
      } else if (typeof tk === 'string') {
        texts[i] += (texts[i] ? ' ' : '') + tk;
      }
    });
  });
  keys.forEach((k, n) => {
    VERSE_INDEX[k] = {
      id: k,
      surahNumber: parseInt(k.split(':')[0], 10),
      verseNumber: parseInt(k.split(':')[1], 10),
      surahName: surahDisplay(parseInt(k.split(':')[0], 10)),
      pageNumber: pg.p,
      arabicText: texts[n]
    };
  });
});

function verseInfo(k) { return VERSE_INDEX[k] || null; }

/* Kufan numbering: 1:1 is the basmala, so Fâtiha shows 1..7 exactly as the data
   numbers them. No display shift any more (Chief, 2026-12-18). */
function displayVerseNumber(k, dataNumber) {
  return dataNumber;
}
function verseLabel(k) {
  const v = VERSE_INDEX[k];
  if (!v) return '';
  return v.surahName + ' · ' + displayVerseNumber(k, v.verseNumber) + '. ' + t('word.verse');
}
function verseMeaning(k) { return TR[k] || ''; }

function pageSurahs(p) {
  const pg = PAGES[p - 1]; const seen = new Set(); const out = [];
  pg.v.forEach(v => {
    if (isBasmalaVerse(v.k)) return;
    const sn = parseInt(v.k.split(':')[0], 10);
    if (!seen.has(sn)) { seen.add(sn); out.push(SURAHS[sn - 1]); }
  });
  return out;
}
function pageHeading(p) {
  const ss = pageSurahs(p);
  if (!ss.length) return tf('pageShort', { p: p });
  // list every surah on the page, not just the first and last
  return ss.map(s => surahDisplay(s.n)).join(' · ');
}

/* ---------------- helpers ---------------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
function esc(t) {
  return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------- audio element ---------------- */
const audio = new Audio();
audio.preload = 'auto';
audio.setAttribute('playsinline', '');
audio.style.position = 'absolute';
audio.style.width = '0';
audio.style.height = '0';
document.body.appendChild(audio);

function ayahUrl(key) {
  const [s, a] = key.split(':').map(Number);
  const base = AUDIO_BASE[S.selectedReciterId] || AUDIO_BASE.abdulbasit_murattal;
  return base + '/' + String(s).padStart(3, '0') + String(a).padStart(3, '0') + '.mp3';
}

/* ---------------- navigation ---------------- */
let currentScreen = 'home';

function showScreen(name) {
  $$('.screen').forEach(el => el.classList.toggle('active', el.dataset.screen === name));
  currentScreen = name;
  closeSheets();
  if (name !== 'reader' && tafsirOpen) closeTafsir({ resume: false });
  if (name === 'home') renderHome();
  if (name === 'parentPanel') renderParentPanel();
  if (name === 'plan') renderPlan();
  if (name === 'progress') renderProgress();
  if (name === 'settings') renderSettings();
  if (name === 'reader') applyReaderMode();
  applyMascotVisibility();
  renderSourceInfo();
  renderHowto();
}

/* ---------------- status labels ---------------- */
const STATUS_LABEL = {
  get idle() { return t('status.idle'); },
  get loading() { return t('status.loading'); },
  get playing() { return t('status.playing'); },
  get stopped() { return t('status.stopped'); },
  get finished() { return t('status.finished'); },
  get error() { return t('status.error'); }
};

/* ---------------- progress helpers ---------------- */
function confirmedSet() { return new Set(S.progress.confirmedVerseIds); }
function isConfirmed(k) { return S.progress.confirmedVerseIds.indexOf(k) !== -1; }

/* how many DISTINCT real verses are confirmed (never counts duplicates or
   keys that do not exist in the data) */
function confirmedCount() {
  let n = 0;
  const seen = new Set();
  S.progress.confirmedVerseIds.forEach(k => {
    if (typeof k !== 'string' || seen.has(k) || !ALL_VERSE_KEYS.has(k)) return;
    seen.add(k);
    n++;
  });
  return n;
}

/* overall progress is VERSE based: a partly memorized page still counts
   (Chief, 2026-12-18 — page-only counting made Fâtiha 7/7 read as 0%).
   Two decimals so a single confirmed verse is not rounded away to 0%. */
function progressPercent() {
  if (!TOTAL_VERSES) return 0;
  return Math.round(confirmedCount() / TOTAL_VERSES * 10000) / 100;
}
function formatPercent(pct) {
  if (!pct) return '0%';
  let s = pct.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  return s + '%';
}

function firstUnconfirmedFromStart() {
  const start = S.progress.planStartVerseId;
  let idx = 0;
  if (start) {
    const i = VERSE_ORDER.indexOf(start);
    if (i >= 0) idx = i;
  }
  for (let i = idx; i < VERSE_ORDER.length; i++) {
    if (!isConfirmed(VERSE_ORDER[i])) return VERSE_ORDER[i];
  }
  for (let i = 0; i < idx; i++) {
    if (!isConfirmed(VERSE_ORDER[i])) return VERSE_ORDER[i];
  }
  return null;   // everything confirmed
}

function completedPageCount() {
  let n = 0;
  PAGES.forEach(pg => {
    const keys = pageVerseKeys(pg);
    if (keys.length && keys.every(k => isConfirmed(k))) n++;
  });
  return n;
}

/* pages with at least one confirmed verse ("started") — kept for reference only;
   a started page is NOT a star (Chief, 2026-12-19: one star per fully memorized page) */
function startedPageCount() {
  let n = 0;
  PAGES.forEach(pg => {
    const keys = pageVerseKeys(pg);
    if (keys.length && keys.some(k => isConfirmed(k))) n++;
  });
  return n;
}

function pageConfirmedCount(p) {
  const pg = PAGES[p - 1];
  if (!pg) return 0;
  return pageVerseKeys(pg).filter(k => isConfirmed(k)).length;
}

/* ---------------- child mode stickers ----------------
   Raster stickers live in mascots/ (list in mascots/index.json, produced by
   tools/process-mascots.py from the 1024px originals). The old inline SVG cats
   (cats.js) are gone (Chief, 2026-21-12): nothing is drawn until the real
   sticker list has loaded, so the old drawing can never flash on screen. */
let catIdx = 0;
let MASCOTS = [];
function pickCat() {
  const n = MASCOTS.length || 1;
  const prev = catIdx;
  let m = prev;
  for (let i = 0; i < 8 && m === prev; i++) m = Math.floor(Math.random() * n);
  catIdx = m;
  return m;
}
function mascotMarkup(i) {
  if (!MASCOTS.length) return '';
  return '<img src="mascots/' + esc(MASCOTS[i % MASCOTS.length]) + '" alt="" draggable="false" decoding="async">';
}
function applyMascotVisibility() {
  const show = !!S.settings.showMascot;
  const a = $('#homeMascot'), b = $('#summaryMascot');
  const svg = show ? mascotMarkup(catIdx) : '';
  if (a) { a.innerHTML = svg; a.hidden = !show; }
  if (b) { b.innerHTML = svg; b.hidden = !show; }
  if (currentScreen === 'reader') { const a2 = $('#homeMascot'); if (a2) a2.hidden = true; }
}
function loadMascots() {
  if (typeof fetch !== 'function') return;
  fetch('mascots/index.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : []))
    .then(list => {
      if (Array.isArray(list) && list.length) { MASCOTS = list; pickCat(); }
      applyMascotVisibility();
    })
    .catch(() => {});
}

/* ---------------- toast / dialog ---------------- */
let toastTimer = null;
function toast(msg, actionLabel, actionFn) {
  const t = $('#toast'), txt = $('#toastText'), act = $('#toastAction');
  txt.textContent = msg;
  if (actionLabel && actionFn) {
    act.textContent = actionLabel;
    act.hidden = false;
    act.onclick = () => { act.hidden = true; t.hidden = true; actionFn(); };
  } else {
    act.hidden = true;
    act.onclick = null;
  }
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; act.hidden = true; }, 4200);
}

let dialogAction = null;
function openDialog({ title, body, confirmLabel, cancelLabel, onConfirm }) {
  $('#dialogTitle').textContent = title;
  $('#dialogBody').textContent = body;
  $('#dialogConfirm').textContent = confirmLabel;
  $('#dialogCancel').textContent = cancelLabel;
  dialogAction = onConfirm;
  $('#dialogBackdrop').hidden = false;
}
function closeDialog() { $('#dialogBackdrop').hidden = true; dialogAction = null; }

/* ---------------- sheets ---------------- */
function openSheet(id) {
  $('#sheetBackdrop').hidden = false;
  $('#' + id).hidden = false;
}
function closeSheets() {
  $('#sheetBackdrop').hidden = true;
  $$('.sheet').forEach(s => s.hidden = true);
}

/* ---------------- HOME ---------------- */
function renderHome() {
  const card = $('#resumeCard');
  const fields = $('#resumeFields');
  const caption = $('#homeCaption');

  const next = S.progress.lastSelectedVerseId || S.session.selectedVerseId || firstUnconfirmedFromStart();
  if (!next) {
    // completed state
    card.classList.add('completed');
    const btn = card.querySelector('button[data-action]');
    card.querySelector('.card-kicker').textContent = t('home.complete');
    fields.innerHTML = '<div class="resume-field"><span class="rfl">' + esc(t('home.status')) + '</span>' +
      '<span class="rfv">' + esc(t('home.allConfirmed')) + '</span></div>';
    btn.dataset.action = 'openReview';
    btn.innerHTML = '<span>' + esc(t('home.review')) + '</span><span aria-hidden="true">→</span>';
  } else {
    card.classList.remove('completed');
    const v = verseInfo(next);
    const bm = S.progress.bookmark;
    const bmKey = (bm && bm.verseKey && bm.page === v.pageNumber) ? bm.verseKey : null;
    card.querySelector('.card-kicker').textContent = t('home.whereLeft');
    fields.innerHTML =
      '<div class="resume-field"><span class="rfl">' + esc(t('home.verse')) + '</span>' +
      '<span class="rfv">' + esc(bmKey ? verseLabel(bmKey) : verseLabel(next)) + '</span></div>' +
      '<div class="resume-field"><span class="rfl">' + esc(t('home.redThread')) + '</span>' +
      '<span class="rfv">' + (bm && bm.page ? esc(tf('pageShort', { p: bm.page })) : '—') + '</span></div>';
    const btn = card.querySelector('button[data-action]');
    btn.dataset.action = 'openNextUnconfirmedVerse';
    btn.innerHTML = '<span>' + esc(t('home.continue')) + '</span><span aria-hidden="true">→</span>';
  }

  // caption: last confirmed
  const lc = S.progress.lastConfirmedVerseId;
  if (lc && verseInfo(lc)) {
    const v = verseInfo(lc);
    caption.hidden = false;
    caption.textContent = tf('home.lastConfirmed', { label: verseLabel(lc) });
  } else {
    caption.hidden = true;
  }

  const pb = $('#homePageLabel');
  if (pb) pb.textContent = tf('pageShort', { p: (S.progress.lastPage || S.session.pageNumber || 1) });

  applyMascotVisibility();
  renderSourceInfo();
}

/* ---------------- numbered wheel (iOS style) ---------------- */
const WHEEL_ITEM_H = 44;
let wheelPage = 1;
let wheelSource = 'home';
let wheelBuilt = false;

let wheelProgrammatic = false;

function paintWheelActive(p) {
  const w = $('#pageWheel');
  if (!w) return;
  const cur = w.querySelector('.wheel-item.is-active');
  if (cur) cur.classList.remove('is-active');
  const el = w.querySelector('.wheel-item[data-page="' + p + '"]');
  if (el) el.classList.add('is-active');
}


/* wheel hint: page number + the surah(s) on that page, updated live while rolling */
function wheelHint(p) {
  const h = $('#wheelHint');
  if (!h) return;
  const ss = pageSurahs(p);
  h.innerHTML = esc(tf('pageOf', { p: p, t: PAGE_COUNT })) +
    (ss.length ? '<span class="wh-surah">' + esc(ss.map(s => surahDisplay(s.n)).join(' · ')) + '</span>' : '');
}

function buildWheel() {
  const w = $('#pageWheel');
  if (!w || wheelBuilt) return;
  let html = '';
  for (let i = 1; i <= PAGE_COUNT; i++) {
    html += '<div class="wheel-item" role="option" data-page="' + i + '">' + i + '</div>';
  }
  w.innerHTML = html;
  w.addEventListener('scroll', () => {
    if (wheelProgrammatic) return;
    const p = wheelValue();
    wheelPage = p;
    wheelHint(p);
    paintWheelActive(p);
  }, { passive: true });
  w.addEventListener('click', e => {
    const it = e.target.closest('.wheel-item');
    if (it) setWheelValue(parseInt(it.dataset.page, 10));
  });
  wheelBuilt = true;
}

function wheelValue() {
  const w = $('#pageWheel');
  if (!w) return wheelPage;
  return Math.max(1, Math.min(PAGE_COUNT, Math.round(w.scrollTop / WHEEL_ITEM_H) + 1));
}

function setWheelValue(p) {
  const w = $('#pageWheel');
  p = Math.max(1, Math.min(PAGE_COUNT, p));
  wheelPage = p;
  if (w) {
    wheelProgrammatic = true;
    w.scrollTop = (p - 1) * WHEEL_ITEM_H;
    clearTimeout(wheelProgTimer);
    wheelProgTimer = setTimeout(() => { wheelProgrammatic = false; }, 90);
  }
  wheelHint(p);
  paintWheelActive(p);
}
let wheelProgTimer = null;
function stepWheel(d) { setWheelValue(wheelPage + d); }

function openPageWheel(source, page) {
  buildWheel();
  wheelSource = source;
  openSheet('sheet-pageJump');
  requestAnimationFrame(() => {
    setWheelValue(page || 1);
    $('#pageWheel').focus({ preventScroll: true });
  });
}

function initWheel() {
  const w = $('#pageWheel');
  if (!w) return;
  w.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stepWheel(1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stepWheel(-1); }
    if (e.key === 'PageDown') { e.preventDefault(); stepWheel(10); }
    if (e.key === 'PageUp') { e.preventDefault(); stepWheel(-10); }
    if (e.key === 'Enter') {
      e.preventDefault();
      const p = wheelPage; closeSheets(); openPage(p, { selectFirst: true });
    }
  });
}

/* ---------------- VERSE FINDER (surah wheel + ayah wheel) ----------------
   Chief (2026-21-12): a verse must be easy to find. Left wheel = surah
   (114, names in the UI language), right wheel = the ayah number of that
   surah (rebuilds whenever the surah changes), and "Find" opens the page
   with that verse selected. Presentation only: it reads VERSE keys and
   PAGE_OF_VERSE, it never touches the Quran text (RULES R1). */
const FIND_H = 44;
let findSurah = 1;
let findAyah = 1;
let findBuilt = false;
let findProgTimer = null;
let findProgrammatic = false;

function surahAyahTotal(n) {
  const s = SURAHS[n - 1];
  return s ? s.ayahs : 1;
}

function findWheelSurah() {
  const w = $('#surahWheel');
  if (!w) return findSurah;
  return Math.max(1, Math.min(SURAHS.length, Math.round(w.scrollTop / FIND_H) + 1));
}
function findWheelAyah() {
  const w = $('#ayahWheel');
  if (!w) return findAyah;
  return Math.max(1, Math.min(surahAyahTotal(findSurah), Math.round(w.scrollTop / FIND_H) + 1));
}

function paintFindActive() {
  const sw = $('#surahWheel'), aw = $('#ayahWheel');
  if (sw) {
    const cur = sw.querySelector('.wheel-item.is-active');
    if (cur) cur.classList.remove('is-active');
    const el = sw.querySelector('.wheel-item[data-surah="' + findSurah + '"]');
    if (el) el.classList.add('is-active');
  }
  if (aw) {
    const cur = aw.querySelector('.wheel-item.is-active');
    if (cur) cur.classList.remove('is-active');
    const el = aw.querySelector('.wheel-item[data-ayah="' + findAyah + '"]');
    if (el) el.classList.add('is-active');
  }
}

function findHint() {
  const h = $('#findHint');
  if (!h) return;
  const key = findSurah + ':' + findAyah;
  const p = PAGE_OF_VERSE[key];
  h.innerHTML = esc(surahDisplay(findSurah)) + ' \u00b7 ' + esc(findAyah) +
    (p ? '<span class="wh-surah">' + esc(tf('pageShort', { p: p })) + '</span>' : '');
}

function buildAyahWheel(n) {
  const aw = $('#ayahWheel');
  if (!aw) return;
  let html = '';
  for (let i = 1; i <= surahAyahTotal(n); i++) {
    html += '<div class="wheel-item" role="option" data-ayah="' + i + '">' + i + '</div>';
  }
  aw.innerHTML = html;
  aw.scrollTop = (Math.min(findAyah, surahAyahTotal(n)) - 1) * FIND_H;
}

function setFindSurah(n) {
  n = Math.max(1, Math.min(SURAHS.length, n));
  findSurah = n;
  const sw = $('#surahWheel');
  if (sw) {
    findProgrammatic = true;
    sw.scrollTop = (n - 1) * FIND_H;
    clearTimeout(findProgTimer);
    findProgTimer = setTimeout(() => { findProgrammatic = false; }, 90);
  }
  buildAyahWheel(n);
  paintFindActive();
  findHint();
}

function setFindAyah(a) {
  const total = surahAyahTotal(findSurah);
  a = Math.max(1, Math.min(total, a));
  findAyah = a;
  const aw = $('#ayahWheel');
  if (aw) {
    findProgrammatic = true;
    aw.scrollTop = (a - 1) * FIND_H;
    clearTimeout(findProgTimer);
    findProgTimer = setTimeout(() => { findProgrammatic = false; }, 90);
  }
  paintFindActive();
  findHint();
}

function buildFinder() {
  const sw = $('#surahWheel'), aw = $('#ayahWheel');
  if (!sw || !aw || findBuilt) return;
  let html = '';
  for (let i = 1; i <= SURAHS.length; i++) {
    html += '<div class="wheel-item" role="option" data-surah="' + i + '">' + esc(surahDisplay(i)) + '</div>';
  }
  sw.innerHTML = html;

  sw.addEventListener('scroll', () => {
    if (findProgrammatic) return;
    const n = findWheelSurah();
    if (n === findSurah) return;
    findSurah = n;
    buildAyahWheel(n);
    findAyah = Math.min(findAyah, surahAyahTotal(n));
    paintFindActive();
    findHint();
  }, { passive: true });
  aw.addEventListener('scroll', () => {
    if (findProgrammatic) return;
    const a = findWheelAyah();
    if (a === findAyah) return;
    findAyah = a;
    paintFindActive();
    findHint();
  }, { passive: true });

  sw.addEventListener('click', e => {
    const it = e.target.closest('.wheel-item');
    if (it) setFindSurah(parseInt(it.dataset.surah, 10));
  });
  aw.addEventListener('click', e => {
    const it = e.target.closest('.wheel-item');
    if (it) setFindAyah(parseInt(it.dataset.ayah, 10));
  });

  sw.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setFindSurah(findSurah + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setFindSurah(findSurah - 1); }
  });
  aw.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); setFindAyah(findAyah + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); setFindAyah(findAyah - 1); }
    if (e.key === 'Enter') { e.preventDefault(); findVerseGo(); }
  });
  findBuilt = true;
}

function openFinder() {
  buildFinder();
  const cur = (S.session.activeVerseId || S.session.selectedVerseId ||
               firstVerseKeyOfPage(S.session.pageNumber) || '1:1');
  const parts = String(cur).split(':');
  const sn = parseInt(parts[0], 10) || 1;
  const an = parseInt(parts[1], 10) || 1;
  openSheet('sheet-findVerse');
  requestAnimationFrame(() => {
    setFindSurah(sn);
    setFindAyah(an);
    $('#surahWheel').focus({ preventScroll: true });
  });
}

function findVerseGo() {
  const key = findSurah + ':' + findAyah;
  const p = PAGE_OF_VERSE[key];
  if (!p) return;
  closeSheets();
  openPage(p, { selectKey: key });
}

/* ---------------- MEAL (translation pane, landscape full-page) ----------------
   Chief (2026-12-20): in mushaf (full-page) mode, turning the phone sideways
   shows the translation of the page in the empty half of the screen. The
   language follows the app language, or the language picked in Settings.
   Files: translations/<lang>.json  {"1:1": "..."} — built by
   tools/build-translations.py from alquran.cloud (tr = Diyanet).
   The Quran text is never touched; this only READS verse keys. */
let MEAL_LANGS = [];        // from translations/index.json
const mealCache = {};       // lang -> { "1:1": "..." }
const mealPending = {};     // lang -> Promise
let mealLangShown = null;

function mealLang() {
  const pref = S.settings.mealLang || 'auto';
  if (pref !== 'auto') return pref;
  // 'auto' = the UI language when we have a translation for it, English otherwise
  if (LANG === 'tr' || LANG === 'en') return LANG;
  if (MEAL_LANGS.some(x => x.lang === LANG)) return LANG;
  return 'en';
}
function mealMeta(lang) {
  return MEAL_LANGS.find(x => x.lang === lang) || { lang: lang, name: lang, dir: 'ltr' };
}
function loadMeal(lang) {
  if (mealCache[lang]) return Promise.resolve(mealCache[lang]);
  if (mealPending[lang]) return mealPending[lang];
  mealPending[lang] = fetch('translations/' + lang + '.json')
    .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(m => { mealCache[lang] = m; mealPending[lang] = null; return m; })
    .catch(e => { mealPending[lang] = null; throw e; });
  return mealPending[lang];
}

/* MEAL STAGE (Chief, 2026-21-12): turn the phone sideways and the screen shows
   ONE thing — the translation of the verse being recited, full screen, in as
   large a type as fits. No mushaf, no dock, no buttons. The verse shown is the
   one playing; if nothing plays, the selected verse; if nothing is selected,
   the first verse of the page. Presentation only — reads verse keys. */
function mealStageVerseKey() {
  const st = S.session;
  if (st.activeVerseId && (st.status === 'playing' || st.status === 'loading')) return st.activeVerseId;
  if (st.selectedVerseId) return st.selectedVerseId;
  return firstVerseKeyOfPage(st.pageNumber);
}
function isLandscape() {
  // must match the CSS gate: a phone turned sideways (short viewport).
  return window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches;
}
function mealStageVisible() {
  return currentScreen === 'reader' && isLandscape();
}

function renderMeal(pageNum) {
  const stage = $('#mealStage');
  if (!stage) return;
  if (!mealStageVisible()) { stage.hidden = true; return; }
  stage.hidden = false;
  updateMealContinue();

  const lang = mealLang();
  const key = mealStageVerseKey();
  const txtEl = $('#mealStageText'), wrapEl = $('#mealStageTxt');
  const meta = mealMeta(lang);

  // no source label on the stage any more (Chief, 2026-21-12): the screen is the
  // translation only. Source/edition information stays in Settings → sources.
  if (mealLangShown !== lang + '|' + key) {
    mealLangShown = lang + '|' + key;
    txtEl.textContent = t('meal.loading');
  } else if (txtEl.textContent && !txtEl.classList.contains('meal-stage-missing')) {
    // same verse, same language: nothing to rewrite — just refit when the
    // screen changed size (the ResizeObserver / orientation handlers call us)
    requestAnimationFrame(() => fitMeal());
    return;
  }
  loadMeal(lang).then(m => {
    if (!mealStageVisible()) return;
    if (mealLang() !== lang) return;
    if (mealStageVerseKey() !== key) return;      // verse moved while loading
    const txt = m[key];
    txtEl.textContent = txt === undefined ? t('meal.error') : txt;
    wrapEl.dir = meta.dir || 'ltr';
    txtEl.classList.toggle('meal-stage-missing', txt === undefined);
    requestAnimationFrame(() => fitMeal());
  }).catch(() => {
    txtEl.textContent = t('meal.error');
    mealLangShown = null;
  });
}

/* grow the single verse's translation until it fills the screen (it is read
   from across the room, so bigger is better); never below 22px. */
function fitMeal() {
  const stage = $('#mealStage'), txt = $('#mealStageText'), wrap = $('#mealStageTxt');
  if (!stage || !txt || stage.hidden || !wrap.clientHeight) return;
  const fits = () => wrap.scrollHeight <= wrap.clientHeight;
  txt.style.setProperty('--meal-stage-lh', 1.35);
  let lo = 22, hi = 190;
  // quick upper bound: 26 px steps upward until it overflows
  let size = lo;
  txt.style.setProperty('--meal-stage-fs', size + 'px');
  while (size < hi && fits()) { lo = size; size += 4; txt.style.setProperty('--meal-stage-fs', size + 'px'); }
  hi = size;
  for (let i = 0; i < 9; i++) {
    const mid = (lo + hi) / 2;
    txt.style.setProperty('--meal-stage-fs', mid + 'px');
    if (fits()) lo = mid; else hi = mid;
  }
  txt.style.setProperty('--meal-stage-fs', lo + 'px');
  stage.dataset.mealFit = lo.toFixed(1) + 'px';
}

/* the verse on the meal stage follows the recitation: re-render whenever the
   active/selected verse changes (called from the same places as before). */
function highlightMealRow() {
  renderMeal(S.session.pageNumber);
}

/* ---------------- TAFSIR (Diyanet Kur'an Yolu Tefsiri) ----------------
   Chief (2026-12-22): the corner icon on the landscape meal stage opens the
   tafsir of the verse that is on screen. Opening it STOPS the recitation and
   freezes that verse (no drift while the sheet is open). Closing it gives the
   recitation back: the verse was playing -> it plays again; nothing was
   playing -> nothing starts, and a small Continue pill stays one tap away.
   Data: tefsir/tr/<surah>.json, built by tools/build-tafsir.py from
   kuran.diyanet.gov.tr. The tafsir text is never rewritten (R1/R2). */
const TAFSIR_SOURCE = {
  name: 'Diyanet \u0130\u015fleri Ba\u015fkanl\u0131\u011f\u0131',
  title: "Kur'an Yolu Tefsiri",
  url: 'https://kuran.diyanet.gov.tr/tefsir/sure/1?kaynak=1'
};
const tafsirCache = {};      // surah -> { e: [[a,b,html,cite], ...] }
let tafsirOpen = false;
let tafsirFrozenKey = null;
let tafsirCanResume = false;

function loadTafsirSurah(n) {
  if (tafsirCache[n]) return Promise.resolve(tafsirCache[n]);
  const p = fetch('tefsir/tr/' + String(n).padStart(3, '0') + '.json')
    .then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(d => { tafsirCache[n] = d; return d; });
  tafsirCache[n] = p;
  return p;
}

/* quiet stop: no sadaqallah clip, the verse stays selected so the stage keeps
   showing it while the tafsir is open */
function pauseForTafsir() {
  const key = mealStageVerseKey();
  const wasActive = playbackActive || S.session.status === 'playing' || S.session.status === 'loading';
  playbackActive = false;
  releaseWakeLock();
  cancelFade();
  try { audio.pause(); } catch (e) {}
  try { audio.removeAttribute('src'); audio.load(); } catch (e) {}
  S.session.status = 'stopped';
  S.session.activeVerseId = null;
  if (key) S.session.selectedVerseId = key;
  updatePlayerUI();
  applyVerseStates();
  save();
  return { key: key, wasActive: wasActive };
}

function tafsirEntryFor(doc, ayah) {
  const list = (doc && doc.e) || [];
  for (let i = 0; i < list.length; i++) {
    const a = +list[i][0], b = +list[i][1];
    if (ayah >= a && ayah <= b) return list[i];
  }
  return null;
}

function openTafsir() {
  const stageBtn = $('#tafsirBtn');
  const sheet = $('#tafsirSheet');
  if (!sheet) return;
  const paused = pauseForTafsir();
  const key = paused.key;
  if (!key) return;
  tafsirOpen = true;
  tafsirFrozenKey = key;
  tafsirCanResume = paused.wasActive;
  updateMealContinue();   // the pill belongs to the stage, not to the sheet
  const parts = key.split(':');
  const sn = parseInt(parts[0], 10), an = parseInt(parts[1], 10);

  const title = $('#tafsirTitle'), kicker = $('#tafsirKicker'), body = $('#tafsirBody');
  const foot = $('#tafsirSource'), resume = $('#tafsirResume');
  title.textContent = surahDisplay(sn) + ' ' + an;
  kicker.textContent = t('tafsir.loading');
  body.innerHTML = '<p class="tf-note">' + esc(t('tafsir.loading')) + '</p>';
  foot.innerHTML = '';
  resume.hidden = !tafsirCanResume;
  sheet.hidden = false;
  if (stageBtn) stageBtn.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => { body.scrollTop = 0; });

  loadTafsirSurah(sn).then(doc => {
    if (!tafsirOpen || tafsirFrozenKey !== key) return;
    const entry = tafsirEntryFor(doc, an);
    if (!entry) {
      kicker.textContent = TAFSIR_SOURCE.title + ' \u00b7 ' + TAFSIR_SOURCE.name;
      body.innerHTML = '<p class="tf-note">' + esc(t('tafsir.none')) + '</p>';
    } else {
      const a = +entry[0], b = +entry[1];
      kicker.textContent = (a === b) ? (an + '. ' + t('word.verse'))
        : tf('tafsir.verses', { a: a, b: b });
      const wrap = document.createElement('div');
      wrap.className = 'tf-text';
      wrap.innerHTML = entry[2];            // cleaned at build time (whitelist)
      body.innerHTML = '';
      body.appendChild(wrap);
      if (entry[3]) {
        const c = document.createElement('div');
        c.className = 'tf-cite';
        c.textContent = entry[3];
        body.appendChild(c);
      }
    }
    renderTafsirFoot();
    body.scrollTop = 0;
  }).catch(() => {
    kicker.textContent = TAFSIR_SOURCE.title + ' \u00b7 ' + TAFSIR_SOURCE.name;
    body.innerHTML = '<p class="tf-note">' + esc(t('tafsir.error')) + '</p>';
    renderTafsirFoot();
  });
}

function renderTafsirFoot() {
  const foot = $('#tafsirSource');
  if (!foot) return;
  foot.innerHTML = esc(TAFSIR_SOURCE.title) + ' \u00b7 ' +
    '<a href="' + esc(TAFSIR_SOURCE.url) + '" target="_blank" rel="noopener noreferrer">' +
    esc(TAFSIR_SOURCE.name) + '<span aria-hidden="true">&#8599;</span></a>';
}

/* Chief (2026-12-22): closing the tafsir must give the recitation back.
   closeTafsir() resumes by itself when the reading was running when the sheet
   opened (opt.resume === false for screen changes so a navigation never starts
   audio behind the user's back). The stage also keeps an interactive Continue
   pill while playback is stopped, so continuing is always one tap away. */
function closeTafsir(opt) {
  const sheet = $('#tafsirSheet');
  if (!sheet) return;
  const was = tafsirCanResume;
  tafsirOpen = false;
  tafsirFrozenKey = null;
  tafsirCanResume = false;
  sheet.hidden = true;
  const stageBtn = $('#tafsirBtn');
  if (stageBtn) stageBtn.setAttribute('aria-expanded', 'false');
  renderMeal(S.session.pageNumber);
  if (was && (!opt || opt.resume !== false)) startPlayback();
  else updateMealContinue();
}

function resumeFromTafsir() {
  closeTafsir({ resume: false });
  if (S.session.selectedVerseId) startPlayback();
}

/* interactive continue: the pill is visible on the stage whenever a verse is
   selected and nothing is playing (stopped by the tafsir, by ■, or by a tap) */
function updateMealContinue() {
  const btn = $('#mealContinue');
  if (!btn) return;
  const st = S.session.status;
  const show = !!S.session.selectedVerseId && !tafsirOpen &&
    (st === 'stopped' || st === 'idle' || st === 'error');
  btn.hidden = !show;
}

function resumeMeal() {
  if (!S.session.selectedVerseId) return;
  startPlayback();
}

function fillMealLangSelect() {
  const sel = $('#setMealLang');
  if (!sel) return;
  if (!sel.options.length) {
    const opts = ['<option value="auto">' + esc(t('settings.mealAuto')) + '</option>'];
    MEAL_LANGS.forEach(x => {
      opts.push('<option value="' + esc(x.lang) + '">' + esc(x.name) + ' \u00b7 ' + esc(x.author || '') + '</option>');
    });
    sel.innerHTML = opts.join('');
  }
  sel.value = S.settings.mealLang || 'auto';
}

/* the 20 UI languages offered in the dropdown (same set as the translations) */
function loadUiLangs() {
  fetchJson('i18n/index.json')
    .then(list => {
      UI_LANGS = Array.isArray(list) && list.length ? list : UI_CODES.map(c => ({ lang: c, name: c }));
      fillLangSelects();
    })
    .catch(() => {
      UI_LANGS = UI_CODES.map(c => ({ lang: c, name: c }));
      fillLangSelects();
    });
}

function initMeal() {
  fetch('translations/index.json')
    .then(r => r.json())
    .then(list => { MEAL_LANGS = Array.isArray(list) ? list : []; fillMealLangSelect(); })
    .catch(() => { MEAL_LANGS = []; });
}

/* ---------------- READER: mushaf render ---------------- */
function renderMushaf(pageNum) {
  const pg = PAGES[pageNum - 1];
  const el = $('#mushaf');
  el.innerHTML = '';
  let vi = 0;

  const segFor = (parent, key) => {
    const s = document.createElement('span');
    s.className = 'vseg';
    if (key) s.dataset.v = key;
    parent.appendChild(s);
    return s;
  };

  pg.l.forEach((tokens, idx) => {
    const lineNo = idx + 1;
    const curVerse = pg.v[vi] ? pg.v[vi].k : null;
    const hasMark = tokens.some(t => t && typeof t === 'object' && t.e !== undefined);
    const hdr = (pg.h || []).find(h => h.line === lineNo);
    if (hdr) {
      const d = document.createElement('div');
      d.className = 'mline hdr-line';
      if (hdr.t === 'name') {
        const box = document.createElement('div');
        box.className = 'sura-head';
        box.textContent = hdr.ar;
        d.appendChild(box);
      } else {
        const b = document.createElement('div');
        b.className = 'bismillah';
        b.textContent = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
        d.appendChild(b);
      }
      el.appendChild(d);
      return;
    }
    if (!tokens.length) {
      const d = document.createElement('div');
      d.className = 'mline';
      d.innerHTML = '&nbsp;';
      el.appendChild(d);
      return;
    }

    const line = document.createElement('div');
    line.className = 'mline';
    line.dataset.line = lineNo;

    let seg = null, segKey = null;
    const curKey = () => (pg.v[vi] ? pg.v[vi].k : null);

    tokens.forEach(tk => {
      if (tk && typeof tk === 'object' && tk.e !== undefined) {
        const k = curKey();
        if (!seg || segKey !== k) { seg = segFor(line, k); segKey = k; }
        const m = document.createElement('span');
        m.className = 'ayah';
        m.textContent = toArabicDigits(displayVerseNumber(k, tk.e));
        seg.appendChild(m);
        if (k && isConfirmed(k)) {
          m.classList.add('is-checked');
          const chk = document.createElement('span');
          chk.className = 'vcheck';
          chk.textContent = '✓';
          m.appendChild(chk);
        }
        vi++;
        seg = null; segKey = null;
      } else {
        const k = curKey();
        if (!seg || segKey !== k) { seg = segFor(line, k); segKey = k; }
        const sp = document.createElement('span');
        sp.textContent = tk;
        seg.appendChild(sp);
      }
    });

    el.appendChild(line);
  });

  fitPage(pageNum);
}

function toArabicDigits(n) {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(n).split('').map(c => map[+c] || c).join('');
}

/* shrink Arabic size until the page fits both axes */
function fitPage(pageNum) {
  // The Quran text and line breaks are NEVER touched and words are never spread:
  // only font size and line height are adjusted until the page fits.
  const wrap = document.querySelector('.mushaf-wrap');
  const el = $('#mushaf');
  if (!wrap || !el) return;

  const bodyLines = () => [...el.querySelectorAll('.mline')].filter(
    l => !l.classList.contains('hdr-line') && l.children.length &&
         l.querySelector('.vseg')
  );
  const reset = () => {
    el.querySelectorAll('.mline').forEach(l => {
      l.style.wordSpacing = '';
      l.querySelectorAll('.vseg > span').forEach(t => { t.style.marginInlineStart = ''; });
    });
  };

  // AmiriQuran's ink is taller than its em box: ascender 1.12em + descender
  // 0.74em (measured on the real woff2 with a canvas scan). At small sizes the
  // glyphs need ~2.05em of line box, at 30px they need ~2.30em — the ratio
  // drifts with size because the marks do not scale linearly. So the floor is
  // the measured lhFloor() table below, and the loop still verifies per page
  // that no line's ink is clipped.
  const LH_MAX = 3.4;   // loosest we allow (keeps the page from looking sparse)

  // The wrap has its own padding; clientHeight includes it, scrollHeight does
  // not. Without subtracting it a page could overflow by up to 8px and still
  // read as "fits", which left a few scrollable pixels on most pages.
  const usable = () => {
    const cs = getComputedStyle(wrap);
    return wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  };
  const tooTall = () => el.scrollHeight > usable() + 0.01;

  // vertical clipping of the glyph marks (the "harakat" cut) is a hard fail,
  // independent of the page budget: grow the line box until no line clips.
  const clippedLines = () => bodyLines().filter(l => l.scrollHeight > l.clientHeight + 1).length;

  // line-height floor as a function of font size, measured on the real font:
  // 13-15px -> 2.05, 17-18 -> 2.10, 20-23 -> 2.20, 26 -> 2.25, 29 -> 2.30,
  // 34 -> 2.35. Below these values the marks get cut vertically.
  const lhFloor = px => {
    const table = [[15, 2.05], [18, 2.10], [20, 2.20], [23, 2.20], [26, 2.25], [29, 2.30], [34, 2.35]];
    for (const [maxPx, lh] of table) if (px <= maxPx) return lh;
    return 2.35;
  };

  let size = 34, lh = lhFloor(size);
  el.style.setProperty('--ar-size', size + 'px');
  el.style.setProperty('--ar-lh', lh);
  reset();

  // natural width: does the line content fit the box
  const overflow = () => {
    let worst = 0;
    for (const l of bodyLines()) {
      const d = l.scrollWidth - l.clientWidth;
      if (d > worst) worst = d;
    }
    return worst;
  };

  // 1) font size: the BIGGEST size that still fits the page, measured at the
  //    tightest line height. Width and height are both hard limits; how much
  //    air sits between the lines is decided afterwards (step 2), so the page
  //    ends up filled edge to edge instead of half empty.
  let guard = 0;
  while ((overflow() > 1 || tooTall() || clippedLines() > 0) && size > 7 && guard < 120) {
    size -= 0.5; guard++;
    lh = lhFloor(size);
    el.style.setProperty('--ar-size', size + 'px');
    el.style.setProperty('--ar-lh', lh);
  }

  // 2) line height: give back every spare pixel as breathing room, up to
  //    LH_MAX. Only --ar-lh moves here: the text, its words and its line
  //    breaks are untouched (R1b).
  let g3 = 0;
  while (lh < LH_MAX && g3 < 60) {
    const prev = lh;
    lh += 0.05;
    el.style.setProperty('--ar-lh', lh);
    if (tooTall()) {
      lh = prev;
      el.style.setProperty('--ar-lh', lh);
      break;
    }
    g3++;
  }

  // 3) NO word stretching. Chief's rule: the Quran text keeps its natural
  //    spacing — never pad gaps between words to fill the line. Lines stay
  //    right-aligned exactly as written; only font size / line height breathe.
  el.dataset.fit = size.toFixed(1) + 'px/' + lh.toFixed(2);

  // 4) in landscape the page is height-bound: the Arabic lines end up far
  //    narrower than their column, so a fixed split leaves an empty band in
  //    the middle. Measure the real ink width and hand the rest to the
  //    translation (Chief, 2026-12-20). Presentation only — no text change.
  fitLandscapeSplit(size);
}

/* width of the widest line's actual ink (glyph boxes, not the block box) */
function mushafInkW() {
  const el = $('#mushaf');
  if (!el) return 0;
  let max = 0;
  el.querySelectorAll('.mline').forEach(l => {
    const segs = l.querySelectorAll('.vseg');
    if (!segs.length) return;
    let left = Infinity, right = -Infinity;
    l.querySelectorAll('.vseg > span').forEach(w => {
      const r = w.getBoundingClientRect();
      if (!r.width) return;
      if (r.left < left) left = r.left;
      if (r.right > right) right = r.right;
    });
    if (right > left && right - left > max) max = right - left;
  });
  return max;
}

/* landscape now hands the whole screen to the meal stage, so there is no
   split to compute any more (Chief, 2026-21-12). Kept as a no-op guard. */
function fitLandscapeSplit() {
  const stage = document.querySelector('.page-stage');
  if (stage) stage.style.removeProperty('--mush-pane-w');
}

/* ---------------- READER: verse state ---------------- */
/* ---------------- all-verses-memorized star ---------------- */
function pageAllConfirmed(p) {
  const pg = PAGES[p - 1];
  if (!pg) return false;
  const keys = pageVerseKeys(pg);
  if (!keys.length) return false;
  return keys.every(k => isConfirmed(k));
}
/* A star means exactly one thing (Chief, 2026-12-19): this whole page is
   memorized. One star per fully memorized page, nothing for a partial page.
   The number on it is the total of fully memorized pages. */
function updatePageStar() {
  const el = document.getElementById('pageStar');
  if (!el) return;
  const all = pageAllConfirmed(S.session.pageNumber);
  const numEl = document.getElementById('pageStarNum');
  if (numEl) numEl.textContent = String(completedPageCount());
  el.setAttribute('aria-label', all ? t('star.all') : t('star.none'));
  const stage = el.closest('.page-stage') || el.parentElement;
  if (stage) {
    const had = stage.classList.contains('has-star');
    if (had !== all) {
      stage.classList.toggle('has-star', all);
      if (currentScreen === 'reader') fitPage(S.session.pageNumber);
    }
  }
  if (all && el.hidden) {
    el.hidden = false;
    el.classList.remove('star-pop');
    void el.offsetWidth;
  }
  if (!all) {
    el.hidden = true;
  }
}

function applyVerseStates() {
  const keys = new Set();
  $$('#mushaf [data-v]').forEach(el => keys.add(el.dataset.v));
  keys.forEach(k => {
    $$('#mushaf [data-v="' + cssEscape(k) + '"]').forEach(el => {
      el.classList.remove('v-selected', 'v-playing');
    });
  });
  const st = S.session;
  if (st.activeVerseId && (st.status === 'playing' || st.status === 'loading')) {
    paintVerse(st.activeVerseId, 'v-playing');
  } else if (st.selectedVerseId) {
    paintVerse(st.selectedVerseId, 'v-selected');
  }
  // accessibility
  $$('#mushaf [data-v]').forEach(el => el.removeAttribute('aria-label'));
  if (st.selectedVerseId) paintAria(st.selectedVerseId, t('reader.selected'));
  if (st.activeVerseId && (st.status === 'playing' || st.status === 'loading')) paintAria(st.activeVerseId, t('reader.playing'));
  $$('#mushaf [data-v]').forEach(el => {
    const k = el.dataset.v;
    if (isConfirmed(k)) el.setAttribute('aria-label', (el.getAttribute('aria-label') ? el.getAttribute('aria-label') + ', ' : '') + t('progress.memorized'));
  });
  updatePageStar();
  updateFocusCard();
  highlightMealRow();
}
function paintVerse(k, cls) {
  $$('#mushaf [data-v="' + cssEscape(k) + '"]').forEach(el => el.classList.add(cls));
}
function paintAria(k, label) {
  $$('#mushaf [data-v="' + cssEscape(k) + '"]').forEach(el => el.setAttribute('aria-label', label));
}
function cssEscape(s) { return String(s).replace(/"/g, '\\"'); }

/* ---------------- READING STYLE (verse mode / full page) ----------------
   Chief (2026-12-20): the reader offers two styles. 'verse' (default) keeps
   the recitation focus card; 'page' shows the mushaf page full-screen with the
   chrome (topbar, heading, player) hidden, keeping only a slim page nav.
   Presentation only: no text, line break or page rule is touched (RULES R1). */
function isFullPage() { return S.settings.readerMode === 'page'; }

function applyReaderMode() {
  const scr = $('#screen-reader');
  if (!scr) return;
  const fp = isFullPage();
  scr.classList.toggle('reader-fp', fp);
  const sel = $('#setReaderMode');
  if (sel) sel.value = fp ? 'page' : 'verse';
  // a style change resizes the stage -> re-fit the page and re-evaluate the
  // focus card (the verse card is suppressed in full-page mode)
  updateFocusCard();
  renderMeal(S.session.pageNumber);
  if (currentScreen === 'reader') {
    requestAnimationFrame(() => fitPage(S.session.pageNumber));
  }
}

function toggleReaderMode() {
  S.settings.readerMode = isFullPage() ? 'verse' : 'page';
  save(true);
  applyReaderMode();
  updatePlayerUI();
  toast(isFullPage() ? t('reader.modePageToast') : t('reader.modeVerseToast'));
}

/* ---------------- FOCUS CARD (recitation) ----------------
   While a verse is being recited, that verse is shown alone on the stage in
   large type so it is easy to follow. Same text, read-only (RULES R1): the
   card only READS verseInfo(k).arabicText. It does not reorder words; lines
   may wrap differently here than on the mushaf page (presentation layer). */
let focusKey = null;
function updateFocusCard() {
  const card = $('#focusCard');
  if (!card) return;
  const st = S.session;
  const show = !!st.activeVerseId && (st.status === 'playing' || st.status === 'loading') &&
               (currentScreen === 'reader') && S.settings.readerMode !== 'page';
  const stage = card.closest('.page-stage');
  if (stage) stage.classList.toggle('focus-on', show);
  if (!show) {
    if (!card.hidden) card.hidden = true;
    focusKey = null;
    return;
  }
  card.hidden = false;
  const k = st.activeVerseId;
  const v = verseInfo(k);
  if (!v) { card.hidden = true; return; }
  const label = $('#focusLabel'), txt = $('#focusText'), ar = $('#focusAr');
  if (!label || !txt || !ar) return;

  if (focusKey !== k) {
    focusKey = k;
    label.textContent = v.surahName + ' · ' + displayVerseNumber(k, v.verseNumber) + '. ' + t('word.verse');
    ar.classList.add('swap');
    setTimeout(() => {
      ar.textContent = v.arabicText;
      fitFocusText();
      ar.classList.remove('swap');
    }, 90);
  } else {
    fitFocusText();
  }
}

/* biggest font size (down to a 18px floor) at which the verse fits the card;
   if it still does not fit at the floor, the card scrolls instead of shrinking
   further (long verses such as 2:282). */
function fitFocusText() {
  const txt = $('#focusText'), ar = $('#focusAr');
  if (!txt || !ar) return;
  txt.classList.remove('focus-scroll');
  const box = () => ({ w: txt.clientWidth, h: txt.clientHeight });
  const fits = () => ar.scrollHeight <= txt.clientHeight + 0.5 &&
                     ar.scrollWidth <= txt.clientWidth + 0.5;
  let size = 44;
  const floor = 18;
  for (; size >= floor; size -= 1) {
    ar.style.setProperty('--focus-size', size + 'px');
    ar.style.setProperty('--focus-lh', size >= 30 ? 2.15 : 2.1);
    if (fits()) return;
  }
  // floor reached: keep readable size and let the card scroll
  txt.classList.add('focus-scroll');
}

function scrollVerseIntoView(k) {
  const first = document.querySelector('#mushaf [data-v="' + cssEscape(k) + '"]');
  if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

/* ---------------- PAGE NAVIGATION BAR ---------------- */
function updatePageNav() {
  const mid = document.getElementById('pnavMid');
  if (!mid) return;
  const p = S.session.pageNumber;
  const pg = PAGES[p - 1];
  const ss = pageSurahs(p);
  const surah = ss.map(s => surahDisplay(s.n)).join(' · ');
  mid.textContent = p + ' / ' + PAGE_COUNT + (surah ? ' · ' + surah : '');
  const prev = document.querySelector('[data-action="prevPage"]');
  const next = document.querySelector('[data-action="nextPage"]');
  if (prev) prev.disabled = p <= 1;
  if (next) next.disabled = p >= PAGE_COUNT;
}

/* ---------------- BOOKMARK (where you left off) ---------------- */
// The ribbon marks the page where listening last stopped. Simply turning a
// page does not move it; it is progress metadata only.
function setBookmark(page) {
  const pg = PAGES[page - 1];
  if (!pg || !pg.v.length) return;
  if (!S.progress.bookmark) {
    const first = firstVerseKeyOfPage(page);
    const v = verseInfo(first);
    S.progress.bookmark = {
      page: page,
      verseKey: first,
      surah: v ? v.surahName : '',
      verse: v ? v.verseNumber : null,
      at: Date.now()
    };
  }
  S.progress.lastPage = page;
  if (!S.progress.pagesRead) S.progress.pagesRead = {};
  S.progress.pagesRead['p' + page] = true;
  save();
}

function setBookmarkVerse(key) {
  if (!key || isBasmalaVerse(key)) return;
  const p = PAGE_OF_VERSE[key];
  if (!p) return;
  const v = verseInfo(key);
  S.progress.bookmark = {
    page: p,
    verseKey: key,
    surah: v ? v.surahName : '',
    verse: v ? v.verseNumber : null,
    at: Date.now()
  };
  S.progress.lastPage = p;
  if (!S.progress.pagesRead) S.progress.pagesRead = {};
  S.progress.pagesRead['p' + p] = true;
  save();
  updateRibbon();
}

function updateRibbon() {
  const r = document.getElementById('pageRibbon');
  if (!r) return;
  const bm = S.progress.bookmark;
  r.hidden = !(bm && bm.page === S.session.pageNumber);
}

/* ---------------- READER: translation card removed (plain mushaf) ---------------- */
function updateTranslationCard() {}

/* ---------------- READER: player UI ---------------- */
/* lock-screen controls: keep audio alive while the screen is off (Chief: "keep
   listening while screen locked" was not working). Pure presentation + MediaSession
   metadata — never touches the Quran text. */
let wakeLock = null;
async function requestWakeLock() {
  if (!S.settings.playWithScreenLocked) return;
  if (!('wakeLock' in navigator)) return;
  try { wakeLock = await navigator.wakeLock.request('screen'); } catch (e) { wakeLock = null; }
}
function releaseWakeLock() {
  try { if (wakeLock) wakeLock.release(); } catch (e) {}
  wakeLock = null;
}
function updateMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const k = S.session.activeVerseId || S.session.selectedVerseId;
  const v = k ? verseInfo(k) : null;
  try {
    if (window.MediaMetadata) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: v ? (v.surahName + ' · ' + displayVerseNumber(k, v.verseNumber) + '. verse') : 'Quran Journey',
        artist: 'Abdulbasit Abdussamed (Murattal)',
        album: 'Quran Journey'
      });
    }
    navigator.mediaSession.playbackState = playbackActive ? 'playing' : 'paused';
  } catch (e) {}
}
function initMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const h = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch (e) {} };
  h('play', () => { if (!playbackActive) startPlayback(); });
  h('pause', () => { if (playbackActive) stopPlayback(); });
  h('stop', () => { if (playbackActive) stopPlayback(); });
  h('nexttrack', () => jumpAudioVerse(1));
  h('previoustrack', () => jumpAudioVerse(-1));
}
function jumpAudioVerse(d) {
  const cur = S.session.activeVerseId || S.session.selectedVerseId;
  if (!cur) return;
  const i = VERSE_ORDER.indexOf(cur);
  const nk = VERSE_ORDER[i + d];
  if (!nk) return;
  const np = PAGE_OF_VERSE[nk];
  S.session.activeVerseId = nk;
  S.session.selectedVerseId = nk;
  if (np !== S.session.pageNumber) {
    S.session.pageNumber = np;
    refreshReaderPage(np);
    updatePageNav();
  }
  applyVerseStates();
  scrollVerseIntoView(nk);
  S.session.status = 'loading';
  updatePlayerUI();
  playCurrentVerse();
}

function updatePlayerUI() {
  const st = S.session.status;
  const statusEl = $('#playerStatus');
  statusEl.textContent = STATUS_LABEL[st] || '';


  const playBtn = $('#btnPlay'), stopBtn = $('#btnStop'), confBtn = $('#btnConfirm'), loopBtn = $('#btnLoop');
  const activePlayback = st === 'loading' || st === 'playing' || clipMode !== null;

  playBtn.disabled = activePlayback;
  stopBtn.disabled = !activePlayback;
  if (loopBtn) loopBtn.setAttribute('aria-pressed', S.settings.loopPage ? 'true' : 'false');
  updateMediaSession();

  const sel = S.session.selectedVerseId;
  const canConfirm = !!sel && !isConfirmed(sel) && !activePlayback;
  confBtn.disabled = !canConfirm;
  confBtn.setAttribute('aria-pressed', sel && isConfirmed(sel) ? 'true' : 'false');
  confBtn.setAttribute('aria-label', t('reader.confirmAria'));
  confBtn.title = sel && isConfirmed(sel) ? t('reader.confirmed') : t('reader.confirmAria');

  // hint
  const hint = $('#playerHint');
  if (sel && isConfirmed(sel)) hint.textContent = t('reader.memorizedHint');
  else if (st === 'stopped') hint.textContent = t('reader.pressAgain');
  else if (st === 'error') hint.textContent = t('reader.tryAgain');
  else hint.textContent = '';
  updateMealContinue();
}

/* ---------------- READER: open ---------------- */
function openPage(pageNumber, opts) {
  opts = opts || {};
  const p = Math.max(1, Math.min(PAGE_COUNT, pageNumber));
  // If the page is changed manually, stop the running recitation too
  if (playbackActive || S.session.status === 'playing' || S.session.status === 'loading') {
    playbackActive = false;
    stopAudioOnly();
  } else {
    stopPlaybackTimersOnly();
  }
  S.session.pageNumber = p;
  S.session.activeVerseId = null;
  S.session.status = 'idle';

  const pg = PAGES[p - 1];
  if (opts.selectKey && !isBasmalaVerse(opts.selectKey) && pg.v.some(v => v.k === opts.selectKey)) {
    S.session.selectedVerseId = opts.selectKey;
  } else if (S.session.selectedVerseId && PAGE_OF_VERSE[S.session.selectedVerseId] !== p) {
    // turning the page selects nothing: no verse is highlighted until it is
    // tapped or recited (Chief, 2026-12-16)
    S.session.selectedVerseId = null;
  } else if (!S.session.selectedVerseId && S.progress.bookmark &&
             S.progress.bookmark.page === p && S.progress.bookmark.verseKey) {
    // back on the page where we stopped: restore that position
    S.session.selectedVerseId = S.progress.bookmark.verseKey;
  }

  showScreen('reader');
  setBookmark(p);
  $('#readerPagePill').textContent = tf('pageShort', { p: p });
  $('#readerHeading').textContent = pageHeading(p);
  updatePageNav();
  renderMushaf(p);
  renderMeal(p);
  applyVerseStates();
  updateTranslationCard();
  updatePlayerUI();
  updateRibbon();
  save();

  const sel = S.session.selectedVerseId;
  if (sel) scrollVerseIntoView(sel);
}

/* ---------------- PLAYBACK ENGINE (kesintisiz tilavet) ---------------- */
let playbackActive = false;
let clipMode = null;   // null | 'bismillah' | 'sadaqallah'

/* ---- fade-out at the end of every file (Chief, 2026-12-19) ----
   Every everyayah file ends with a ~0.4s decay tail (and starts with ~0.5-1.0s
   of room tone). Without a fade the last letter of verse N was still sounding
   when verse N+1's lead-in hum began: heard as an overlapping "echo".
   We ramp volume to 0 during the last FADE_OUT_MS, so the tail is gone before
   the next file starts. Nothing in the audio DATA is touched (RULES R1/R2). */
const FADE_OUT_MS = 170;
let fadeTimer = null;
let fadeState = null;   // null | 'running' | 'done'

function cancelFade() {
  if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
  fadeState = null;
  try { audio.volume = 1; } catch (e) {}
}

function startFadeWatch() {
  cancelFade();
  fadeTimer = setInterval(() => {
    if (fadeState) return;
    const d = audio.duration;
    if (!d || !isFinite(d)) return;
    const rate = audio.playbackRate || 1;
    const left = (d - audio.currentTime) * 1000 / rate;
    if (left > FADE_OUT_MS) return;
    if (left <= 0) return;
    fadeState = 'running';
    const t0 = performance.now();
    const step = () => {
      if (fadeState !== 'running') return;
      const k = Math.min(1, (performance.now() - t0) / FADE_OUT_MS);
      try { audio.volume = Math.max(0, 1 - k); } catch (e) {}
      if (k < 1) requestAnimationFrame(step); else fadeState = 'done';
    };
    requestAnimationFrame(step);
  }, 40);
}

function clearPlaybackTimers() {}

function stopPlaybackTimersOnly() {
  playbackActive = false;
}

function stopAudioOnly() {
  cancelFade();
  try { audio.pause(); } catch (e) {}
  try { audio.removeAttribute('src'); audio.load(); } catch (e) {}
}

function startPlayback() {
  let key = S.session.selectedVerseId;
  if (!key) {
    key = firstVerseKeyOfPage(S.session.pageNumber);
    if (!key) return;
    S.session.selectedVerseId = key;
    applyVerseStates();
  }
  clearPlaybackTimers();
  playbackActive = true;
  S.session.activeVerseId = key;
  S.session.status = 'loading';
  S.session.completedNaturally = false;
  updatePlayerUI();
  updateTranslationCard();
  applyVerseStates();
  requestWakeLock();
  if (key === BASMALA_KEY) playCurrentVerse();          // 1:1 IS the basmala
  else playClip('bismillah', () => playCurrentVerse());
}

/* play a fixed clip, then run the callback (never touches verse data) */
function playClip(name, then, rate) {
  if (!CLIP_RATE) { then(); return; }
  clipMode = name;
  S.session.status = 'loading';
  updatePlayerUI();
  audio.src = name === 'bismillah' ? CLIP_BISMILLAH : CLIP_SADAQALLAH;
  audio.playbackRate = rate || CLIP_RATE;
  const p = audio.play();
  if (p && p.catch) p.catch(err => { if (err && err.name === 'AbortError') return; clipMode = null; then(); });
  audio._after = then;
  startFadeWatch();
}

function playCurrentVerse() {
  const key = S.session.activeVerseId || S.session.selectedVerseId;
  if (!key) return;
  S.session.status = 'loading';
  updatePlayerUI();
  applyVerseStates();

  audio.src = ayahUrl(key);
  audio.playbackRate = 1;
  const p = audio.play();
  if (p && p.catch) {
    p.catch(err => {
      // AbortError = we intentionally switched/stopped audio; not a real failure
      if (err && err.name === 'AbortError') return;
      if (!playbackActive) return;
      S.session.status = 'error';
      playbackActive = false;
      updatePlayerUI();
      toast(t('reader.audioFailed'), t('reader.tryAgain'), () => startPlayback());
    });
  }
  startFadeWatch();
}

/* refresh the reader when the page changes (without breaking playback) */
function refreshReaderPage(p) {
  $('#readerPagePill').textContent = tf('pageShort', { p: p });
  $('#readerHeading').textContent = pageHeading(p);
  updatePageNav();
  renderMushaf(p);
  renderMeal(p);
  updateRibbon();
}

audio.addEventListener('playing', () => {
  if (clipMode) return;               // clip is playing, keep "loading" state
  if (!playbackActive) return;
  if (S.session.status === 'loading') {
    S.session.status = 'playing';
    updatePlayerUI();
    applyVerseStates();
  }
});

audio.addEventListener('ended', () => {
  cancelFade();
  if (clipMode) {
    const nxt = audio._after;
    clipMode = null;
    audio._after = null;
    audio.playbackRate = 1;
    if (nxt) nxt();
    return;
  }
  if (!playbackActive) return;
  const prev = S.session.activeVerseId;
  S.progress.lastListenedVerseId = prev;
  save();
  // every verse we finish moves the red thread ("where you left off")
  setBookmarkVerse(prev);

  // continuous recitation: when a verse ends, go to the next verse (and next page if needed)
  const i = VERSE_ORDER.indexOf(prev);
  let nk = i >= 0 ? VERSE_ORDER[i + 1] : null;
  if (!nk) {
    if (S.settings.loopPage) { nk = pageVerseKeys(PAGES[S.session.pageNumber - 1])[0] || null; }
    if (!nk) return finishSession();
  }

  // page loop: do not leave the page — start it over from its first verse
  if (S.settings.loopPage && PAGE_OF_VERSE[nk] !== S.session.pageNumber) {
    const keys = pageVerseKeys(PAGES[S.session.pageNumber - 1]);
    if (keys.length) nk = keys[0];
  }

  const np = PAGE_OF_VERSE[nk];
  S.session.activeVerseId = nk;
  S.session.selectedVerseId = nk;
  if (np !== S.session.pageNumber) {
    S.session.pageNumber = np;
    refreshReaderPage(np);
  }
  updateTranslationCard();
  applyVerseStates();
  scrollVerseIntoView(nk);
  S.session.status = 'loading';
  updatePlayerUI();

  // when recitation reaches a new surah, pause for the basmala first
  if (startsSurah(nk) && parseInt(nk.split(':')[0], 10) !== 9 && nk !== BASMALA_KEY) {
    playClip('bismillah', () => playCurrentVerse());
  } else {
    playCurrentVerse();
  }
});

/* true only for the first recitable verse of a surah (surah 9 has no basmala) */
function startsSurah(key) {
  if (!key) return false;
  return parseInt(key.split(':')[1], 10) === 1;
}

function finishSession() {
  playbackActive = false;
  releaseWakeLock();
  stopAudioOnly();
  S.session.status = 'finished';
  S.session.completedNaturally = true;
  updatePlayerUI();
  applyVerseStates();
  save(true);
  showScreen('sessionSummary');
}

function stopPlayback() {
  stopPlaybackTimersOnly();
  releaseWakeLock();
  // where we stopped becomes the bookmark (the red ribbon marks this page)
  if (S.session.activeVerseId) setBookmarkVerse(S.session.activeVerseId);
  S.session.status = 'stopped';
  S.session.activeVerseId = null;
  updatePlayerUI();
  applyVerseStates();
  updateTranslationCard();
  save();
  // say "sadaqallahul azim" (2x) before the audio stops
  clipMode = 'sadaqallah';
  audio.src = CLIP_SADAQALLAH;
  audio.playbackRate = CLIP_RATE;
  audio._after = () => { clipMode = null; audio.playbackRate = 1; stopAudioOnly(); updatePlayerUI(); };
  const p = audio.play();
  if (p && p.catch) p.catch(err => { if (err && err.name === 'AbortError') return; clipMode = null; stopAudioOnly(); });
}

/* single tap on the verse number circle = mark/unmark memorized */
function toggleVerseConfirmation(key) {
  if (!key || isBasmalaVerse(key)) return;
  if (isConfirmed(key)) {
    S.progress.confirmedVerseIds = S.progress.confirmedVerseIds.filter(k => k !== key);
    if (S.progress.lastConfirmedVerseId === key) {
      S.progress.lastConfirmedVerseId = S.progress.confirmedVerseIds.length
        ? S.progress.confirmedVerseIds[S.progress.confirmedVerseIds.length - 1] : null;
    }
  } else {
    S.progress.confirmedVerseIds.push(key);
    S.progress.lastConfirmedVerseId = key;
  }
  S.session.selectedVerseId = key;
  S.progress.lastSelectedVerseId = key;
  save(true);
  renderMushaf(S.session.pageNumber);
  applyVerseStates();
  updatePlayerUI();
}

/* ---------------- verse selection ---------------- */
function selectVerse(key) {
  if (!key) return;
  if (playbackActive) {
    playbackActive = false;
    clearPlaybackTimers();
    stopAudioOnly();
    S.session.status = 'stopped';
    S.session.activeVerseId = null;
  }
  S.session.selectedVerseId = key;
  S.progress.lastSelectedVerseId = key;
  updateTranslationCard();
  applyVerseStates();
  updatePlayerUI();
  save();
  scrollVerseIntoView(key);
}

/* ---------------- confirmation ---------------- */
function confirmSelectedVerse() {
  const key = S.session.selectedVerseId;
  if (!key) return;
  if (playbackActive) return;                 // spec: requires playback stopped
  if (isConfirmed(key)) return;

  S.progress.confirmedVerseIds.push(key);
  S.progress.lastConfirmedVerseId = key;
  save(true);

  renderMushaf(S.session.pageNumber);
  applyVerseStates();
  updatePlayerUI();
  updateTranslationCard();

  // no toast: the green check on the ayah number is the confirmation
}

function undoLastConfirmation() {
  const key = S.progress.lastConfirmedVerseId;
  if (!key) return;
  S.progress.confirmedVerseIds = S.progress.confirmedVerseIds.filter(k => k !== key);
  S.progress.lastConfirmedVerseId = S.progress.confirmedVerseIds.length
    ? S.progress.confirmedVerseIds[S.progress.confirmedVerseIds.length - 1] : null;
  save(true);
  if (currentScreen === 'reader') {
    renderMushaf(S.session.pageNumber);
    applyVerseStates();
    updatePlayerUI();
  }
  if (currentScreen === 'progress') renderProgress();
}

function requestRemoveConfirmation(key) {
  const v = verseInfo(key);
  openDialog({
    title: t('dialog.removeTitle'),
    body: t('dialog.removeBody'),
    confirmLabel: t('dialog.remove'),
    cancelLabel: t('dialog.cancel'),
    onConfirm: () => {
      S.progress.confirmedVerseIds = S.progress.confirmedVerseIds.filter(k => k !== key);
      if (S.progress.lastConfirmedVerseId === key) {
        S.progress.lastConfirmedVerseId = S.progress.confirmedVerseIds.length
          ? S.progress.confirmedVerseIds[S.progress.confirmedVerseIds.length - 1] : null;
      }
      save(true);
      renderProgress();
    }
  });
}

/* ---------------- page jump ---------------- */
function validateAndOpenPage(raw, errEl) {
  const n = parseInt(String(raw).trim(), 10);
  const ok = /^\d+$/.test(String(raw).trim()) && n >= 1 && n <= PAGE_COUNT;
  if (!ok) {
    if (errEl) {
      errEl.textContent = tf('error.pageRange', { n: PAGE_COUNT });
      errEl.hidden = false;
    }
    return false;
  }
  if (errEl) errEl.hidden = true;
  closeSheets();
  openPage(n, { selectFirst: true });
  return true;
}

/* ---------------- PLAN ---------------- */
function renderPlan() {
  const pageInput = $('#planPage');
  const verseSel = $('#planVerse');
  const startKey = S.progress.planStartVerseId;
  const startPage = startKey ? PAGE_OF_VERSE[startKey] : S.session.pageNumber;
  pageInput.value = startPage || 1;

  fillVerseSelect(verseSel, pageInput.value, startKey);
}

function fillVerseSelect(sel, page, selectedKey) {
  const pg = PAGES[Math.max(1, Math.min(PAGE_COUNT, parseInt(page, 10) || 1)) - 1];
  sel.innerHTML = '';
  pg.v.forEach(v => {
    if (isBasmalaVerse(v.k)) return;
    const o = document.createElement('option');
    o.value = v.k;
    o.textContent = verseLabel(v.k);
    if (v.k === selectedKey) o.selected = true;
    sel.appendChild(o);
  });
}

function savePlan() {
  const page = parseInt($('#planPage').value, 10);
  const key = $('#planVerse').value;
  if (page >= 1 && page <= PAGE_COUNT && key) S.progress.planStartVerseId = key;
  save(true);
  showScreen('parentPanel');
}
function clampInt(v, lo, hi) { v = parseInt(v, 10); if (isNaN(v)) v = lo; return Math.max(lo, Math.min(hi, v)); }

/* ---------------- PARENT PANEL ---------------- */
function renderParentPanel() {
  renderSourceInfo();
  applyMascotVisibility();
  renderPanelSummary();
}

function renderPanelSummary() {
  const box = document.getElementById('panelSummary');
  if (!box) return;
  const bm = S.progress.bookmark;
  const totalRead = Object.keys(S.progress.pagesRead || {}).length;
  const confirmed = confirmedCount();
  const donePages = completedPageCount();
  const pct = progressPercent();

  box.innerHTML =
    '<div class="psum-row">' +
      '<div class="psum-k">' + esc(t('panel.whereLeft')) + '</div>' +
      '<div class="psum-v">' + (bm ? (esc(tf('pageShort', { p: bm.page })) + (bm.surah ? ' · ' + esc(bm.surah) + (bm.verse ? ' · ' + bm.verse + '. ' + esc(t('word.verse')) : '') : '')) : esc(t('panel.notStarted'))) + '</div>' +
    '</div>' +
    '<div class="psum-stats">' +
      '<div class="psum-stat"><b>' + totalRead + '</b><span>' + esc(t('panel.pagesOpened')) + '</span></div>' +
      '<div class="psum-stat"><b>' + confirmed + '</b><span>' + esc(t('panel.versesConfirmed')) + '</span></div>' +
      '<div class="psum-stat"><b>' + donePages + '</b><span>' + esc(t('panel.pagesCompleted')) + '</span></div>' +
      '<div class="psum-stat"><b>' + formatPercent(pct) + '</b><span>' + esc(t('panel.progress')) + '</span></div>' +
    '</div>';
}

/* ---------------- PROGRESS ---------------- */
const SURAH_TOTALS = (function () {
  const t = {};
  VERSE_ORDER.forEach(k => {
    const n = parseInt(k.split(':')[0], 10);
    t[n] = (t[n] || 0) + 1;
  });
  return t;
})();

function firstVerseKeyOfSurah(n) {
  for (let i = 0; i < VERSE_ORDER.length; i++) {
    if (parseInt(VERSE_ORDER[i].split(':')[0], 10) === n) return VERSE_ORDER[i];
  }
  return null;
}

function surahConfirmedCount(n) {
  let c = 0;
  for (let i = 0; i < VERSE_ORDER.length; i++) {
    const k = VERSE_ORDER[i];
    if (parseInt(k.split(':')[0], 10) !== n) continue;
    if (isConfirmed(k)) c++;
  }
  return c;
}

function currentSurahNumber() {
  const key = S.progress.lastSelectedVerseId || S.session.selectedVerseId;
  if (key) return parseInt(key.split(':')[0], 10);
  const bm = S.progress.bookmark;
  if (bm && bm.surah) {
    const f = SURAHS.find(s => s.name_tr === bm.surah);
    if (f) return f.n;
  }
  return 0;
}

function renderHealthBar() {
  const done = completedPageCount();
  const verses = confirmedCount();
  const pct = progressPercent();
  const fill = $('#hpFill'), bar = $('#hpBar'), pctEl = $('#hpPct'), sub = $('#hpSub');
  if (!fill) return;
  fill.style.width = pct + '%';
  if (bar) bar.setAttribute('aria-valuenow', String(Math.round(pct)));
  if (pctEl) pctEl.textContent = formatPercent(pct);
  if (sub) sub.textContent = tf('progress.sub', { v: verses, vt: TOTAL_VERSES, d: done, pt: PAGE_COUNT });
}

function renderSurahList() {
  const box = $('#surahList');
  if (!box) return;
  const cur = currentSurahNumber();
  let html = '';
  SURAHS.forEach(s => {
    const total = SURAH_TOTALS[s.n] || s.ayahs;
    const c = surahConfirmedCount(s.n);
    let st = 'todo';
    if (c === total && total > 0) st = 'done';
    else if (c > 0) st = 'part';
    if (s.n === cur && st !== 'done') st = 'cur';
    const label = st === 'done' ? t('surah.done') : (st === 'part' || st === 'cur') ? t('surah.part') : t('surah.todo');
    html += '<button class="srow s-' + st + '" data-surah="' + s.n + '" aria-label="' +
      esc(tf('surah.aria', { name: surahDisplay(s.n), label: label, c: c, t: total })) + '">' +
      '<span class="snum">' + s.n + '</span>' +
      '<span class="sname">' + esc(surahDisplay(s.n)) + '</span>' +
      '<span class="scount">' + c + '/' + total + '</span>' +
      (st === 'cur' ? '<span class="scur">▸</span>' : '') +
      '</button>';
  });
  box.innerHTML = html;
  box.onclick = e => {
    const b = e.target.closest('.srow');
    if (!b) return;
    const n = parseInt(b.dataset.surah, 10);
    const firstVerse = firstVerseKeyOfSurah(n);
    if (!firstVerse) return;
    openPage(PAGE_OF_VERSE[firstVerse], { selectKey: firstVerse });
  };
}

/* red-thread card on the Progress screen: where the bookmark sits right now */
function renderBookmarkCard() {
  const card = document.getElementById('bmCard');
  if (!card) return;
  const bm = S.progress.bookmark;
  const title = document.getElementById('bmTitle');
  const sub = document.getElementById('bmSub');
  if (!bm || !bm.page) { card.hidden = true; return; }
  const key = bm.verseKey || null;
  const v = key ? verseInfo(key) : null;
  const surahName = v ? v.surahName : (bm.surah || '');
  const vnum = v ? displayVerseNumber(key, v.verseNumber) : bm.verse;
  card.hidden = false;
  if (title) title.textContent = (surahName || 'Quran') + (vnum ? ' · ' + vnum + '. verse' : '');
  if (sub) sub.textContent = tf('progress.bmSub', { p: bm.page, t: PAGE_COUNT });
}

function renderProgress() {
  $('#statConfirmed').textContent = confirmedCount();
  $('#statPages').textContent = completedPageCount();
  renderHealthBar();
  renderBookmarkCard();
  renderSurahList();

  const list = $('#progressList');
  list.innerHTML = '';

  if (!confirmedCount()) {
    const e = document.createElement('div');
    e.className = 'empty-state';
    e.innerHTML = '<div class="empty-state-title">' + esc(t('progress.emptyTitle')) + '</div>' +
      '<div class="empty-state-body">' + esc(t('progress.emptyBody')) + '</div>';
    list.appendChild(e);
    return;
  }

  // group by page
  const byPage = {};
  S.progress.confirmedVerseIds.forEach(k => {
    if (isBasmalaVerse(k)) return;
    if (!ALL_VERSE_KEYS.has(k)) return;          // never let a bogus key crash the list
    if (byPage[PAGE_OF_VERSE[k]] && byPage[PAGE_OF_VERSE[k]].indexOf(k) !== -1) return;
    const p = PAGE_OF_VERSE[k];
    if (!p) return;
    if (!byPage[p]) byPage[p] = [];
    byPage[p].push(k);
  });

  Object.keys(byPage).map(Number).sort((a, b) => a - b).forEach(p => {
    const keys = byPage[p].sort((a, b) => {
      const av = verseInfo(a), bv = verseInfo(b);
      if (!av || !bv) return 0;
      return av.surahNumber - bv.surahNumber || av.verseNumber - bv.verseNumber;
    });
    const total = pageVerseTotal(p);

    const head = document.createElement('div');
    head.className = 'prow';
    head.innerHTML = '<span class="prn">' + esc(tf('pageShort', { p: p })) + '</span>' +
      '<span class="prc">' + esc(tf('progress.rowMeta', { c: keys.length, t: total })) + '</span>' +
      (keys.length === total ? '<span class="prbadge">' + esc(t('progress.done')) + '</span>' : '');
    head.onclick = () => openPage(p, { selectFirst: true });
    list.appendChild(head);

    keys.forEach(k => {
      const v = verseInfo(k);
      if (!v) return;
      const row = document.createElement('div');
      row.className = 'prow';
      row.style.marginLeft = '14px';
      row.innerHTML = '<span class="prn">' + esc(verseLabel(k)) + '</span>' +
        '<span class="prc">p.' + p + '</span>';
      const openBtn = document.createElement('button');
      openBtn.className = 'btn btn-ghost';
      openBtn.style.cssText = 'min-height:34px;padding:6px 12px;font-size:13px;border-radius:10px';
      openBtn.textContent = t('progress.openVerse');
      openBtn.onclick = (ev) => { ev.stopPropagation(); openPage(p, { selectKey: k }); };
      const rmBtn = document.createElement('button');
      rmBtn.className = 'btn btn-ghost';
      rmBtn.style.cssText = 'min-height:34px;padding:6px 12px;font-size:13px;border-radius:10px;color:#A32D32';
      rmBtn.textContent = t('progress.remove');
      rmBtn.onclick = (ev) => { ev.stopPropagation(); requestRemoveConfirmation(k); };
      row.appendChild(openBtn);
      row.appendChild(rmBtn);
      list.appendChild(row);
    });
  });
}

/* ---------------- SETTINGS ---------------- */
function renderSettings() {
  $$('[data-setting]').forEach(el => {
    const key = el.dataset.setting;
    if (el.type === 'checkbox') el.checked = !!S.settings[key];
  });
  fillMealLangSelect();
  const rms = $('#setReaderMode');
  if (rms) rms.value = isFullPage() ? 'page' : 'verse';
  const rs = $('#setReciter');
  if (rs) {
    rs.innerHTML = RECITERS.map(r => '<option value="' + r.id + '">' + esc(r.name) + '</option>').join('');
    rs.value = S.selectedReciterId;
  }
  renderSourceInfo();
}

/* every place the app's data comes from, with a link the reader can follow.
   Chief (2026-12-20): "veri tabanı nereden kullanılıyor onları da bilgilerde yaz
   ... linklerini de barındır. Arkada bir yerde isteyen bakar." Labels are the
   site names, so they read the same in every UI language. */
const SRC_LINKS = {
  tanzil:    { url: 'https://tanzil.net',                       label: 'tanzil.net' },
  quranCom:  { url: 'https://quran.com',                         label: 'quran.com' },
  alquran:   { url: 'https://alquran.cloud',                     label: 'alquran.cloud' },
  everyayah: { url: 'https://everyayah.com',                     label: 'everyayah.com' },
  amiri:     { url: 'https://github.com/aliftype/amiri',         label: 'aliftype/amiri' },
  diyanet:   { url: 'https://kuran.diyanet.gov.tr/tefsir/sure/1?kaynak=1', label: 'kuran.diyanet.gov.tr' },
  github:    { url: 'https://github.com/atkaratas/quran-journey', label: 'GitHub' }
};

function srcLink(key, extraUrl) {
  const m = SRC_LINKS[key];
  if (!m) return '';
  const url = extraUrl || m.url;
  return '<a class="src-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' +
    esc(m.label) + '<span class="src-arrow" aria-hidden="true">&#8599;</span></a>';
}

function renderSourceInfo() {
  const ul = $('#sourceInfo');
  if (!ul) return;
  const reciter = (RECITERS.find(r => r.id === S.selectedReciterId) || RECITERS[0]);
  const mm = mealMeta(mealLang());
  const editionUrl = mm.edition ? 'https://alquran.cloud/quran/' + encodeURIComponent(mm.edition) : null;
  const audioUrl = (AUDIO_BASE[S.selectedReciterId] || '');
  const rows = [
    t('source.mushaf') + ' ' + srcLink('tanzil') + ' ' + srcLink('quranCom'),
    esc(t('meal.title')) + ': ' + esc(mm.author || mm.name || '') + ' ' + srcLink('alquran', editionUrl),
    esc(t('source.tafsir')) + ' ' + srcLink('diyanet'),
    tf('source.reciter', { name: reciter.name }) + ' ' + srcLink('everyayah'),
    t('source.font') + ' ' + srcLink('amiri')
  ];
  ul.innerHTML = rows.map(r => '<li>' + r + '</li>').join('');
}


/* ---------------- LANGUAGE ---------------- */
function fillLangSelects() {
  const opts = UI_LANGS.map(x => '<option value="' + esc(x.lang) + '">' + esc(x.name) + '</option>').join('');
  $$('[data-lang-select="app"]').forEach(sel => {
    if (!sel.options.length) sel.innerHTML = opts;
    sel.value = LANG;
  });
}

function renderLangBtn() { fillLangSelects(); }

/* Chief (2026-12-20): picking a language from the dropdown switches the whole
   app AND the translation (meal) — unless the user pinned a separate meal
   language in Settings ('mealLang' != 'auto'). */
function setAppLang(code) {
  if (!code || UI_CODES.indexOf(code) === -1) return;
  S.lang = code;
  if (S.settings.mealLang !== 'auto') S.settings.mealLang = 'auto';
  save(true);
  ensureUiAssets(code).then(() => applyLang(false));
  applyLang(false);
}

function applyLang(initial) {
  LANG = resolvedLang();
  document.documentElement.lang = LANG;
  // UI direction stays ltr for the 18 LTR interface languages; ur/fa flip
  document.documentElement.dir = (LANG === 'ur' || LANG === 'fa') ? 'rtl' : 'ltr';
  applyStaticText();
  renderLangBtn();
  if (initial) return;
  // re-render the dynamic parts of the screen that is open right now
  if (currentScreen === 'home') renderHome();
  if (currentScreen === 'parentPanel') renderParentPanel();
  if (currentScreen === 'plan') renderPlan();
  if (currentScreen === 'progress') renderProgress();
  if (currentScreen === 'settings') renderSettings();
  updatePlayerUI();
  if (currentScreen === 'reader') {
    $('#readerHeading').textContent = pageHeading(S.session.pageNumber);
    updatePageNav();
    applyVerseStates();
    mealLangShown = null;
    renderMeal(S.session.pageNumber);
  }
  fillMealLangSelect();
}

function toggleLang() { setAppLang(LANG === 'tr' ? 'en' : 'tr'); }


/* ---------------- HOW TO USE CARD (home cover) ---------------- */
function renderHowto() {
  const card = document.getElementById('howtoCard');
  if (!card) return;
  card.hidden = !!S.settings.howtoDismissed;
}

function closeHowto() {
  S.settings.howtoDismissed = true;
  save(true);
  renderHowto();
}

function showHowto() {
  S.settings.howtoDismissed = false;
  save(true);
  showScreen('home');
  renderHowto();
  const card = document.getElementById('howtoCard');
  if (card) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ---------------- actions ---------------- */
function handleAction(act, el, ev) {
  switch (act) {
    case 'toggleLang': toggleLang(); break;
    case 'closeHowto': closeHowto(); break;
    case 'showHowto': showHowto(); break;
    case 'openParentPanel': showScreen('parentPanel'); break;
    case 'returnHome': stopPlaybackIfNeeded(); showScreen('home'); break;
    case 'returnToReader': showScreen('reader'); break;
    case 'openNextUnconfirmedVerse': {
      // rule: the red thread (bookmark) wins, then last selected, then the plan start
      pickCat();
      const bm = S.progress.bookmark;
      let last = (bm && bm.verseKey) || S.progress.lastSelectedVerseId || S.session.selectedVerseId || firstUnconfirmedFromStart();
      if (isBasmalaVerse(last)) last = firstUnconfirmedFromStart();
      if (!last) { showScreen('home'); break; }
      const p = PAGE_OF_VERSE[last];
      if (!p) { showScreen('home'); break; }
      openPage(p, { selectKey: last });
      break;
    }
    case 'openReview': {
      let first = S.progress.planStartVerseId;
      if (!first || isBasmalaVerse(first)) first = VERSE_ORDER[0];
      openPage(PAGE_OF_VERSE[first], { selectKey: first });
      break;
    }
    case 'prevPage': {
      const p = Math.max(1, S.session.pageNumber - 1);
      if (p !== S.session.pageNumber) openPage(p, { selectFirst: true });
      break;
    }
    case 'nextPage': {
      const p = Math.min(PAGE_COUNT, S.session.pageNumber + 1);
      if (p !== S.session.pageNumber) openPage(p, { selectFirst: true });
      break;
    }
    case 'openPageJump':
    case 'openPageWheel': {
      const src = act === 'openPageWheel' ? (el.dataset.source || 'home') : 'reader';
      openPageWheel(src, S.session.pageNumber);
      break;
    }
    case 'openFinder': openFinder(); break;
    case 'findVerse': findVerseGo(); break;
    case 'confirmWheel': {
      const p = wheelPage;
      closeSheets();
      openPage(p, { selectFirst: true });
      break;
    }
    case 'wheelStep': {
      stepWheel(parseInt(el.dataset.wheelStep, 10));
      break;
    }
    case 'closeSheet': closeSheets(); break;
    case 'validateAndOpenPage': {
      const inp = $('#jumpInput');
      if (inp) validateAndOpenPage(inp.value, $('#jumpError'));
      break;
    }
    case 'startPlayback': startPlayback(); break;
    case 'stopPlayback': stopPlayback(); break;
    case 'toggleLoop': {
      S.settings.loopPage = !S.settings.loopPage;
      save(true);
      updatePlayerUI();
      toast(S.settings.loopPage ? t('reader.loopOn') : t('reader.loopOff'));
      break;
    }
    case 'confirmSelectedVerse': confirmSelectedVerse(); break;
    case 'openTafsir': openTafsir(); break;
    case 'closeTafsir': closeTafsir(); break;
    case 'resumeFromTafsir': resumeFromTafsir(); break;
    case 'resumeMeal': resumeMeal(); break;
    case 'savePlan': savePlan(); break;
    case 'openPlan': showScreen('plan'); break;
    case 'openProgress': showScreen('progress'); break;
    case 'openBookmark': {
      const bm = S.progress.bookmark;
      if (!bm || !bm.page) break;
      if (bm.verseKey) openPage(bm.page, { selectKey: bm.verseKey });
      else openPage(bm.page);
      break;
    }
    case 'toggleReaderMode': toggleReaderMode(); break;
    case 'openSettings': showScreen('settings'); break;
  }
}

function stopPlaybackIfNeeded() {
  if (playbackActive || S.session.status === 'playing' || S.session.status === 'loading') {
    playbackActive = false;
    clearPlaybackTimers();
    stopAudioOnly();
    S.session.status = 'idle';
    S.session.activeVerseId = null;
    updatePlayerUI();
    applyVerseStates();
  }
}

/* ---------------- wiring ---------------- */
document.addEventListener('click', e => {
  const vs = e.target.closest('[data-v]');
  if (vs && e.target.closest('#mushaf')) {
    const key = vs.dataset.v;
    // Full-page (mushaf) mode: the page is for reading. A tap must NOT kill the
    // recitation that is running — the control dock (page nav + loop/play/stop/
    // memo) stays on screen to drive playback. So while audio is playing we
    // ignore verse taps on the page instead of stopping (Chief, 2026-12-20).
    if (S.settings.readerMode === 'page' && playbackActive) return;
    // tapping the number circle: stop playback first if needed, then toggle
    if (e.target.closest('.ayah')) {
      if (playbackActive) { selectVerse(key); return; }
      toggleVerseConfirmation(key);
      return;
    }
    selectVerse(key);
    return;
  }

  const actEl = e.target.closest('[data-action]');
  if (actEl) {
    handleAction(actEl.dataset.action, actEl, e);
    return;
  }
});

/* settings switches anywhere (settings screen + options sheet) */
document.addEventListener('change', e => {
  const lsel = e.target.closest('[data-lang-select="app"]');
  if (lsel) { setAppLang(lsel.value); return; }
  const sw = e.target.closest('[data-setting]');
  if (sw && sw.type === 'checkbox') {
    S.settings[sw.dataset.setting] = sw.checked;
    save();
    if (sw.dataset.setting === 'showMascot') applyMascotVisibility();
    return;
  }
  const sel = e.target.closest('[data-setting-select]');
  if (sel) {
    if (sel.dataset.settingSelect === 'reciterId') S.selectedReciterId = sel.value;
    if (sel.dataset.settingSelect === 'readerMode') {
      S.settings.readerMode = sel.value === 'page' ? 'page' : 'verse';
      save(true);
      applyReaderMode();
      return;
    }
    if (sel.dataset.settingSelect === 'mealLang') {
      S.settings.mealLang = sel.value || 'auto';
      save(true);
      mealLangShown = null;
      renderMeal(S.session.pageNumber);
      return;
    }
    save();
    return;
  }
  // plan page -> refill verse list
  if (e.target.id === 'planPage') {
    fillVerseSelect($('#planVerse'), e.target.value, null);
  }
});

/* dialog buttons */
$('#dialogCancel').addEventListener('click', closeDialog);
$('#dialogConfirm').addEventListener('click', () => {
  const fn = dialogAction;
  closeDialog();
  if (fn) fn();
});
$('#dialogBackdrop').addEventListener('click', e => {
  if (e.target.id === 'dialogBackdrop') closeDialog();
});
$('#sheetBackdrop').addEventListener('click', closeSheets);

/* tafsir sheet: tapping the dimmed area or pressing Escape closes it too (and
   gives the recitation back through the same closeTafsir path) */
$('#tafsirSheet').addEventListener('click', e => {
  if (e.target.id === 'tafsirSheet') closeTafsir();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && tafsirOpen) closeTafsir();
});

/* page wheel: wheel + keyboard + drag */
initWheel();

window.addEventListener('resize', () => {
  if (currentScreen === 'reader') { fitPage(S.session.pageNumber); renderMeal(S.session.pageNumber); }
});
window.addEventListener('orientationchange', () => {
  if (currentScreen === 'reader') setTimeout(() => { fitPage(S.session.pageNumber); renderMeal(S.session.pageNumber); }, 120);
});

/* the meal stage changes height with the safe-area/rotation: refit the verse */
if ('ResizeObserver' in window) {
  let mLastH = 0;
  const mro = new ResizeObserver(entries => {
    const h = entries[0].contentRect.height;
    if (currentScreen !== 'reader') { mLastH = 0; return; }
    if (Math.abs(h - mLastH) < 2) return;
    mLastH = h;
    fitMeal();
  });
  const ms = document.getElementById('mealStageTxt');
  if (ms) mro.observe(ms);
}

/* the wrap also changes size without a window resize: the player grows when the
   hint appears, the memorized star takes 60px. Watch the container itself. */
if ('ResizeObserver' in window) {
  let lastW = 0, lastH = 0;
  const ro = new ResizeObserver(entries => {
    const r = entries[0].contentRect;
    if (currentScreen !== 'reader') { lastW = 0; return; }
    if (Math.abs(r.width - lastW) < 1 && Math.abs(r.height - lastH) < 1) return;
    lastW = r.width; lastH = r.height;
    fitPage(S.session.pageNumber);
  });
  const wrapEl = document.querySelector('.mushaf-wrap');
  if (wrapEl) ro.observe(wrapEl);
}

/* if the Arabic font lands after the first fit, measure again */
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    if (currentScreen === 'reader') fitPage(S.session.pageNumber);
  });
}

/* screen lock behaviour: with the setting on, audio keeps playing and the
   lock-screen controls drive it; with it off, locking the screen stops playback. */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (!S.settings.playWithScreenLocked && playbackActive) stopPlayback();
  } else if (playbackActive) {
    requestWakeLock();
  }
});

/* ---------------- boot ---------------- */
function boot() {
  pickCat();
  initMeal();
  loadUiLangs();
  loadMascots();
  initMediaSession();
  // restore last page but do not autoplay
  const p = Math.max(1, Math.min(PAGE_COUNT, S.session.pageNumber || 1));
  S.session.pageNumber = p;
  S.session.status = 'idle';
  S.session.activeVerseId = null;

  // the first language may need its dictionary (i18n/<lang>.json)
  const first = resolvedLang();
  document.documentElement.dir = 'ltr';
  applyLang(true);
  if (uiAssetsLoaded(first)) { startApp(); } else { ensureUiAssets(first).then(startApp); }
}

function startApp() {
  applyLang(false);
  showScreen('home');
  applyReaderMode();
  applyMascotVisibility();

  // service worker (works on HTTPS or localhost)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
boot();

/* expose for tests */
window.__app = {
  state: () => S,
  openPage,
  selectVerse,
  startPlayback,
  stopPlayback,
  confirmSelectedVerse,
  validateAndOpenPage,
  firstUnconfirmedFromStart,
  completedPageCount,
  verseInfo,
  showScreen,
  applyReaderMode,
  toggleReaderMode,
  renderMeal,
  highlightMealRow,
  fitMeal,
  mushafInkW,
  setAppLang,
  loadMeal:
    function (l) { return loadMeal(l); }
};

})();
