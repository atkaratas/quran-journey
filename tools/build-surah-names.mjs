#!/usr/bin/env node
/* Build i18n/surahs/<lang>.json — 114 surah display names per UI language.
 * Source: api.quran.com /api/v4/chapters?language=<lang>
 *   - translated_name when quran.com actually has that language (language_name match)
 *   - else name_simple (the standard transliteration, e.g. "Al-Baqarah")
 * Turkish is not built here: the app keeps its own name_tr list.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'i18n', 'surahs');
fs.mkdirSync(OUT, { recursive: true });

// language code -> what quran.com puts in translated_name.language_name
const LN = {
  en: 'english', fr: 'french', es: 'spanish', ru: 'russian', az: 'azeri',
  id: 'indonesian', ms: 'malay', ur: 'urdu', bn: 'bengali', zh: 'chinese',
  it: 'italian', nl: 'dutch', sv: 'swedish',
};

const LANGS = ['en','de','fr','es','ru','az','id','ms','ur','fa','bn','hi','zh','pt','it','nl','sv','ja','ko'];
const index = [];

for (const lang of LANGS) {
  const r = await fetch(`https://api.quran.com/api/v4/chapters?language=${lang}`);
  const j = await r.json();
  if (!j.chapters || j.chapters.length !== 114) { console.error(lang, 'bad response'); continue; }
  let localized = 0;
  const names = j.chapters.map(c => {
    const tn = c.translated_name;
    const ln = tn && tn.language_name ? String(tn.language_name).toLowerCase() : '';
    const ok = tn && tn.name && ln === (LN[lang] || '\u0000');
    if (ok) localized++;
    return ok ? tn.name : c.name_simple;
  });
  fs.writeFileSync(path.join(OUT, lang + '.json'), JSON.stringify(names));
  index.push({ lang, names: localized, sample: names[1] });
  console.log(`${lang} localized=${localized}/114  ${names[0]} | ${names[1]} | ${names[17]}`);
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index, null, 1));
