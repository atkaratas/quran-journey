#!/usr/bin/env node
/* Build the UI language files (i18n/<lang>.json) for Quran Journey.
 *
 * Source of truth for the English strings: the `en: {...}` block inside
 * app.js. Turkish is hand-written there too. Every other UI language is
 * machine-translated from English with Google's public translate endpoint
 * (gtx) — placeholders like {p} or {name} are protected with @@p@@ markers
 * so they survive, then restored.
 *
 * Output: i18n/<lang>.json  (key -> translated string, 128 keys)
 *
 * Run:  node tools/build-i18n.mjs [lang ...]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'i18n');
const SRC = path.join(ROOT, 'app.js');

// language code -> Google translate code
const TARGETS = {
  de: 'de', fr: 'fr', es: 'es', ru: 'ru', az: 'az', id: 'id', ms: 'ms',
  ur: 'ur', fa: 'fa', bn: 'bn', hi: 'hi', zh: 'zh-CN', pt: 'pt', it: 'it',
  nl: 'nl', sv: 'sv', ja: 'ja', ko: 'ko',
};

function readDicts() {
  const s = fs.readFileSync(SRC, 'utf8');
  const i = s.indexOf('const I18N = {');
  const j = s.indexOf('let LANG');
  if (i < 0 || j < 0) throw new Error('I18N block not found in app.js');
  const lit = s.slice(i + 'const I18N = '.length, j).trim().replace(/;\s*$/, '');
  const obj = new Function('return ' + lit)();
  return { en: obj.en, tr: obj.tr };
}

const PROTECT = s => s.replace(/\{(\w+)\}/g, '@@$1@@');
const RESTORE = s => s.replace(/@@\s*(\w+)\s*@@/g, '{$1}');

async function translateBatch(texts, tl) {
  const q = texts.map(PROTECT).join('\n');
  const params = new URLSearchParams({ client: 'gtx', sl: 'en', tl, dt: 't' });
  params.append('q', q);
  const r = await fetch('https://translate.googleapis.com/translate_a/single?' + params.toString());
  if (!r.ok) throw new Error('http ' + r.status);
  const j = await r.json();
  const out = j[0].map(x => x[0]).join('');
  return out.split('\n').map(RESTORE).map(s => s.trim());
}

const ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join(',');

async function translateAll(en, tl) {
  const keys = Object.keys(en);
  const result = {};
  const CHUNK = 12;
  for (let i = 0; i < keys.length; i += CHUNK) {
    const chunkKeys = keys.slice(i, i + CHUNK);
    const chunkTexts = chunkKeys.map(k => en[k]);
    let got = null;
    for (let attempt = 0; attempt < 3 && !got; attempt++) {
      try {
        const out = await translateBatch(chunkTexts, tl);
        if (out.length === chunkTexts.length) got = out;
      } catch (e) {
        await new Promise(r => setTimeout(r, 1200));
      }
    }
    if (!got) {
      // last resort: one request per string
      got = [];
      for (const t of chunkTexts) {
        let one = null;
        try { one = (await translateBatch([t], tl))[0]; } catch (e) { /* keep null */ }
        got.push(one || t);
        await new Promise(r => setTimeout(r, 250));
      }
    }
    chunkKeys.forEach((k, n) => {
      const src = chunkTexts[n];
      let tr = got[n] || src;
      // a lost placeholder makes the string unusable -> keep English for it
      if (ph(src) !== ph(tr)) tr = src;
      result[k] = tr;
    });
    await new Promise(r => setTimeout(r, 350));
  }
  return result;
}

const only = process.argv.slice(2);
const { en, tr } = readDicts();
const trKeys = Object.keys(tr);
const enKeys = Object.keys(en);
if (enKeys.length !== trKeys.length) {
  console.error('en/tr key mismatch!', enKeys.length, trKeys.length);
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'en.json'), JSON.stringify(en, null, 1));
fs.writeFileSync(path.join(OUT, 'tr.json'), JSON.stringify(tr, null, 1));

for (const [lang, tl] of Object.entries(TARGETS)) {
  if (only.length && !only.includes(lang)) continue;
  const t0 = Date.now();
  const dict = await translateAll(en, tl);
  const p = path.join(OUT, lang + '.json');
  fs.writeFileSync(p, JSON.stringify(dict, null, 1));
  const kept = Object.keys(dict).filter(k => dict[k] === en[k]).length;
  console.log(`${lang} ${tl} ${Object.keys(dict).length} keys, ${kept} kept EN, ${Date.now() - t0}ms`);
}
