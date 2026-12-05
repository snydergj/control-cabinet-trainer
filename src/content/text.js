// Pure helpers for lesson text. No React, no DOM: importable from node tests.
//
// Markup inside any lesson/quiz text string:
//   [[term-id]]            -> glossary link, shows the term name ("fuse")
//   [[term-id|shown]]      -> glossary link with your own wording ("Fuses", "tripped")
//   **bold**               -> bold
// The FIRST time a term appears in a lesson (in slide order) the renderer automatically
// appends its abbreviation: "overload relay (OL)". You never type the abbreviation yourself.

import { GLOSSARY } from './glossary.js';

export const TERM_RE = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;

// Resolve what an author wrote inside [[ ]] to a glossary id.
//   [[fuse]]            id
//   [[fuse|Fuses]]      id | shown text            (this course)
//   [[Fuses|fuse]]      shown text | id            (ladder course order; also accepted)
//   [[XIC]] [[Normally Open]]  term, abbreviation, expansion or alias, case-insensitive (ladder course style)
// Returns { id, shown } with id = null when nothing matches (tests then fail).
const _ids = new Set(GLOSSARY.map((g) => g.id));
const _keys = new Map();
for (const g of GLOSSARY) for (const k of [g.id, g.term, g.abbr, g.expand, ...(g.aka || [])]) if (k) { const key = String(k).toLowerCase(); if (!_keys.has(key)) _keys.set(key, g.id); }
export function resolveTerm(a, b) {
  if (_ids.has(a)) return { id: a, shown: b || null };
  if (b && _ids.has(b)) return { id: b, shown: a };
  const hit = _keys.get(String(a).toLowerCase());
  if (hit) return { id: hit, shown: b || null };
  return { id: a, shown: b || null, missing: true };
}

// Split a string into [{t:'text',s}, {t:'bold',s}, {t:'term',id,shown,n}] where n is the
// 0-based index of the term occurrence within this string.
export function parseRich(str) {
  const out = [];
  let last = 0, n = 0, m;
  const re = new RegExp(TERM_RE.source, 'g');
  const pushPlain = (s) => {
    s.split(/(\*\*[^*]+\*\*)/g).forEach((p) => {
      if (!p) return;
      if (p.startsWith('**') && p.endsWith('**')) out.push({ t: 'bold', s: p.slice(2, -2) });
      else out.push({ t: 'text', s: p });
    });
  };
  while ((m = re.exec(str))) {
    if (m.index > last) pushPlain(str.slice(last, m.index));
    const r = resolveTerm(m[1], m[2]);
    out.push({ t: 'term', id: r.id, shown: r.shown, n: n++ });
    last = m.index + m[0].length;
  }
  if (last < str.length) pushPlain(str.slice(last));
  return out;
}

export const termIdsIn = (str) => parseRich(String(str)).filter((x) => x.t === 'term').map((x) => x.id);

// Text fields of a slide, in the order they are shown on screen: [[key, text], ...]
export function slideFields(slide) {
  const f = [];
  (slide.body || []).forEach((s, i) => f.push(['body.' + i, s]));
  (slide.bullets || []).forEach((s, i) => f.push(['bullets.' + i, s]));
  (slide.steps || []).forEach((s, i) => f.push(['steps.' + i, s]));
  if (slide.what) f.push(['what', slide.what]);
  if (slide.usedFor) f.push(['usedFor', slide.usedFor]);
  if (slide.analogy) f.push(['analogy', slide.analogy]);
  (slide.terminals || []).forEach((t, i) => f.push(['terminals.' + i, t.meaning]));
  (slide.dos || []).forEach((s, i) => f.push(['dos.' + i, s]));
  (slide.donts || []).forEach((s, i) => f.push(['donts.' + i, s]));
  if (slide.remember) f.push(['remember', slide.remember]);
  if (slide.note) f.push(['note', slide.note]);
  if (slide.brands) f.push(['brands', slide.brands]);
  const w = slide.widget;
  if (w) {
    if (w.caption) f.push(['widget.caption', w.caption]);
    (w.tryIt || []).forEach((t, i) => f.push(['widget.tryIt.' + i, t]));
    if (w.challenge?.text) f.push(['widget.challenge.text', w.challenge.text]);
    if (w.challenge?.doneText) f.push(['widget.challenge.doneText', w.challenge.doneText]);
  }
  return f;
}

// For each slide: { fieldKey: Set(occurrence indexes that are the lesson-wide first use) }
export function firstUseMap(lesson) {
  const seen = new Set();
  return lesson.slides.map((slide) => {
    const map = {};
    for (const [key, text] of slideFields(slide)) {
      for (const p of parseRich(text)) {
        if (p.t === 'term' && !seen.has(p.id)) { seen.add(p.id); (map[key] ||= new Set()).add(p.n); }
      }
    }
    return map;
  });
}

// Every string in a lesson that may carry markup (slides + quiz stems/explanations)
export function lessonTexts(lesson) {
  const out = [];
  lesson.slides.forEach((s, si) => slideFields(s).forEach(([k, t]) => out.push({ where: `${lesson.id} slide ${si + 1} (${s.id}) ${k}`, text: t })));
  (lesson.quiz?.questions || []).forEach((q) => {
    out.push({ where: `${lesson.id} quiz ${q.id} stem`, text: q.q });
    q.opts.forEach((o, i) => out.push({ where: `${lesson.id} quiz ${q.id} opt ${i} why`, text: o.why }));
  });
  return out;
}

export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
