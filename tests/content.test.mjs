// Content tests: glossary, lesson registry, slides, quizzes, roadmap. No browser. Usage: node tests/content.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLOSSARY, LESSONS, ROADMAP } from '../src/content/index.js';
import { lessonsByTerm } from '../src/content/index.js';
import { parseRich, slideFields, lessonTexts, firstUseMap, termIdsIn } from '../src/content/text.js';
import { SYMBOL_NAMES, FIGURE_NAMES } from '../src/content/symbolNames.js';
import { validateWidget, WIDGET_TYPES } from '../src/content/widgetTypes.js';
import { LADDER_SHARED, LADDER_BASE, ladderUrl } from '../src/content/ladderShared.js';
import { tipPool } from '../src/data/tips.js';
import { TIPS } from '../src/data/tips.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const section = (s) => console.log('\n--- ' + s);
const gIds = new Set(GLOSSARY.map((g) => g.id));
const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// ---------------- glossary ----------------
section('glossary');
ok(GLOSSARY.length >= 40, `glossary has at least 40 entries (${GLOSSARY.length})`);
ok(gIds.size === GLOSSARY.length, 'glossary ids are unique');
for (const g of GLOSSARY) {
  ok(kebab.test(g.id), `${g.id}: id is kebab-case`);
  ok(g.term && g.def && g.use, `${g.id}: has term, def and use`);
  ok(g.def.length >= 20 && g.def.length <= 400, `${g.id}: definition length is sensible (${g.def.length})`);
  ok(Array.isArray(g.related) && g.related.length >= 1, `${g.id}: has at least one related term`);
  for (const r of g.related) { ok(gIds.has(r), `${g.id}: related "${r}" resolves`); ok(r !== g.id, `${g.id}: not related to itself`); }
  ok(!/\[\[|\]\]/.test(g.def + g.use), `${g.id}: no link markup inside glossary text`);
}
// shared with the Ladder Logic course: same ids, same wording, cross-reference links
section('glossary: shared with the Ladder Logic course');
ok(LADDER_BASE === 'https://snydergj.github.io/ladder-logic-trainer/', 'ladder base url');
for (const id of ['no', 'nc', 'e-stop', 'safety-relay', 'io', 'contactor', 'ol', 'coil', 'seal-in', 'pb', 'plc', 'energized', 'fail-safe', 'wire-break', 'latch', 'normally', 'momentary']) ok(gIds.has(id), `shared term "${id}" uses the ladder id`);
for (const g of GLOSSARY) {
  ok(!/placeholder/.test(g.def), `${g.id}: no placeholder text`);
  ok(g.url === 'https://snydergj.github.io/control-cabinet-trainer/#glossary/' + g.id, `${g.id}: has its own deep link`);
  const s = LADDER_SHARED[g.id];
  if (s) {
    ok(g.ladder === ladderUrl(g.id) && g.ladder === `https://snydergj.github.io/ladder-logic-trainer/#glossary/${g.id}`, `${g.id}: cross-reference url to the ladder course`);
    ok(g.shared === s.mode, `${g.id}: shared mode recorded`);
    ok((g.expand || null) === (s.expand || null), `${g.id}: expansion matches the ladder glossary`);
    if (s.mode === 'same') ok(g.def === s.def, `${g.id}: definition is word for word the ladder definition`);
  } else ok(g.ladder === null, `${g.id}: not shared, so no ladder link`);
}
const byTerm = lessonsByTerm();
for (const g of GLOSSARY) ok((byTerm.get(g.id) || []).length >= 1, `${g.id}: appears in at least one lesson (add a [[${g.id}]] link or delete the entry)`);

// ---------------- registry ----------------
section('lesson registry');
const dir = path.join(root, 'src/content/lessons');
const files = fs.readdirSync(dir).filter((f) => /^lesson-\d\d\.js$/.test(f)).sort();
ok(files.length === LESSONS.length, `every lesson-NN.js file is registered (${files.length} files, ${LESSONS.length} registered)`);
ok(new Set(LESSONS.map((l) => l.id)).size === LESSONS.length, 'lesson ids are unique');
LESSONS.forEach((l, i) => {
  const nn = String(l.number).padStart(2, '0');
  ok(l.id === 'lesson-' + nn, `${l.id}: id matches number`);
  ok(files.includes(`lesson-${nn}.js`), `${l.id}: file lesson-${nn}.js exists`);
  ok(i === 0 || LESSONS[i - 1].number < l.number, `${l.id}: registry is in number order`);
  ok(l.title && l.summary && l.level && Array.isArray(l.slides) && l.slides.length >= 5, `${l.id}: has title, summary, level, slides`);
  ok(Array.isArray(l.standards), `${l.id}: lists its standards`);
});

// ---------------- each lesson ----------------
const SLIDE_TYPES = ['intro', 'component', 'recap'];
for (const l of LESSONS) {
  section(l.id + ' slides');
  const sids = new Set();
  let widgets = 0; let lastLayer = -1, seenControl = false, powerAfterControl = false, comps = 0;
  const nLayers = l.diagram ? l.diagram.layers.length : 0;
  l.slides.forEach((s, i) => {
    const w = `${l.id} slide ${i + 1} (${s.id})`;
    ok(s.id && !sids.has(s.id), `${w}: unique id`); sids.add(s.id);
    ok(SLIDE_TYPES.includes(s.type), `${w}: valid type`);
    ok(s.title && s.title.length <= 60, `${w}: has a short title`);
    ok(!/\[\[/.test(s.title), `${w}: no markup in titles`);
    ok(s.short && s.short.length <= 14, `${w}: has a short trail label (14 chars max)`);
    if (s.trail !== undefined) ok(typeof s.trail === 'boolean', `${w}: trail is true or false`);
    if (s.widget) { const errs = validateWidget(s.widget, l); ok(errs.length === 0, `${w}: widget is valid: ${errs.join('; ')}`); widgets++; ok(s.widget.caption && s.widget.caption.length <= 200, `${w}: widget has a caption`); ok(s.widget.challenge, `${w}: widget has a challenge`); ok((s.widget.tryIt || []).length >= 1, `${w}: widget has try-it steps`); }
    if (s.figure) ok(FIGURE_NAMES.includes(s.figure), `${w}: figure "${s.figure}" exists`);
    if (s.layer != null) {
      ok(l.diagram && Number.isInteger(s.layer) && s.layer >= 0 && s.layer < nLayers, `${w}: layer index valid`);
      if (s.type === 'component') { ok(s.layer >= lastLayer, `${w}: diagram layers never go backwards (cumulative)`); lastLayer = Math.max(lastLayer, s.layer); }
      if (Array.isArray(s.highlight)) s.highlight.forEach((h) => ok(Number.isInteger(h) && h >= 0 && h < nLayers, `${w}: highlight indexes valid`));
    }
    if (s.type === 'component') {
      comps++;
      if (l.diagram) ok(s.layer != null, `${w}: component slides need a diagram layer when the lesson has a diagram`);
      if (s.symbol) ok(SYMBOL_NAMES.includes(s.symbol), `${w}: symbol "${s.symbol}" exists`);
      ok(['power', 'control', 'signal', 'general'].includes(s.section), `${w}: section is power, control, signal or general`);
      ok(s.tag, `${w}: has a tag`);
      ok(s.analogy, `${w}: has a real-world analogy`);
      ok(s.what && s.usedFor, `${w}: has what + usedFor`);
      ok(Array.isArray(s.terminals) && s.terminals.length >= 1 && s.terminals.every((t) => t.label && t.meaning), `${w}: terminal labels with meanings`);
      ok((s.dos || []).length >= 2 && (s.donts || []).length >= 2, `${w}: at least 2 dos and 2 donts`);
      if (s.section === 'control') seenControl = true;
      if (s.section === 'power' && seenControl) powerAfterControl = true;
    }
    if (s.type !== 'component') ok((s.body || []).length >= 1, `${w}: has body text`);
    for (const r of s.refs || []) {
      ok(/^(UL 508A|NEC)\b/.test(r), `${w}: ref "${r}" starts with UL 508A or NEC`);
      ok(r.length <= 60 && !/["“”]/.test(r), `${w}: ref "${r}" is a section number only (no quoted text)`);
    }
  });
  ok(widgets / l.slides.length >= 0.7, `${l.id}: interactive widgets on most slides (${widgets}/${l.slides.length})`);
  ok(l.slides[l.slides.length - 1].type === 'recap', `${l.id}: the last slide is a recap`);
  ok(l.slides[0].type === 'intro', `${l.id}: the first slide is an intro`);
  ok(!powerAfterControl, `${l.id}: power-path slides all come before control-path slides`);
  ok(comps >= 1, `${l.id}: has component slides`);
  // diagram integrity
  (l.diagram?.layers || []).forEach((layer, i) => {
    ok(layer.id, `${l.id} layer ${i}: has id`);
    for (const it of layer.items) {
      if (it.t === 'sym') ok(SYMBOL_NAMES.includes(it.name), `${l.id} layer ${layer.id}: symbol "${it.name}" exists`);
      else if (it.t === 'line') ok(Array.isArray(it.pts) && it.pts.length >= 2, `${l.id} layer ${layer.id}: line has points`);
      else ok(['dot', 'text'].includes(it.t), `${l.id} layer ${layer.id}: item type ${it.t} is known`);
    }
  });

  // ---- text: links resolve, no broken markup, beginner tone ----
  section(l.id + ' text');
  for (const { where, text } of lessonTexts(l)) {
    ok(typeof text === 'string' && text.length > 0, `${where}: text is a non-empty string`);
    const stripped = String(text).replace(/\[\[[^\]|]+(\|[^\]]+)?\]\]/g, '');
    ok(!/\[\[|\]\]/.test(stripped), `${where}: unbalanced [[ ]]`);
    for (const id of termIdsIn(text)) ok(gIds.has(id), `${where}: glossary link [[${id}]] resolves`);
    for (const sentence of String(text).replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (m, a, b) => b || a).split(/(?<=[.!?])\s+/)) {
      const words = sentence.trim().split(/\s+/).length;
      ok(words <= 45, `${where}: sentence too long for a beginner (${words} words): "${sentence.slice(0, 60)}..."`);
    }
  }
  // ---- first use of every abbreviation must be a glossary link ----
  const texts = [];
  l.slides.forEach((s) => slideFields(s).forEach(([, t]) => texts.push(t)));
  for (const g of GLOSSARY) {
    if (!g.abbr || g.abbr.length < 2) continue;
    const re = new RegExp('(?<![\\w-])' + g.abbr.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') + '(?![\\w-])');
    let state = null;
    outer: for (const t of texts) for (const p of parseRich(t)) {
      if (p.t === 'term' && p.id === g.id) { state = 'linked'; break outer; }
      if (p.t === 'text' && re.test(p.s)) { state = 'bare'; break outer; }
    }
    ok(state !== 'bare', `${l.id}: abbreviation "${g.abbr}" is used before its first [[${g.id}]] link`);
  }
  // first-use map sanity: every term gets exactly one first use
  const fm = firstUseMap(l);
  const firsts = fm.reduce((n, m) => n + Object.values(m).reduce((a, s) => a + s.size, 0), 0);
  const distinct = new Set(lessonTexts(l).filter((x) => !/quiz/.test(x.where)).flatMap((x) => termIdsIn(x.text))).size;
  ok(firsts === distinct, `${l.id}: one "first use" per linked term (${firsts} vs ${distinct})`);

  // ---- quiz ----
  section(l.id + ' quiz');
  const q = l.quiz;
  ok(q && q.questions.length === 8, `${l.id}: quiz has 8 questions (shared format)`);
  ok(q.passMark === 7, `${l.id}: pass mark is 7 of 8 (${q.passMark})`);
  const qids = new Set();
  for (const x of q.questions) {
    ok(!qids.has(x.id), `${x.id}: unique question id`); qids.add(x.id);
    ok(x.opts.length >= 3 && x.opts.length <= 5, `${x.id}: 3-5 options`);
    ok(x.opts.filter((o) => o.ok).length === 1, `${x.id}: exactly one correct option`);
    ok(x.opts.every((o) => o.text && o.why && !/\[\[/.test(o.text)), `${x.id}: every option has text and a prewritten explanation (no links in option text)`);
  }
  // build scenario flag
  if (l.build) ok(l.build.scenario === 'm1', `${l.id}: build scenario "${l.build.scenario}" is known`);
}

// ---------------- roadmap / curriculum ----------------
section('roadmap and docs');
ok(ROADMAP.length === 21 && ROADMAP.every((r, i) => r.number === i + 1), 'roadmap lists lessons 1..21 in order');
const cur = fs.readFileSync(path.join(root, 'CURRICULUM.md'), 'utf8');
const heads = [...cur.matchAll(/^## Lesson (\d+): (.+)$/gm)].map((m) => [Number(m[1]), m[2].trim()]);
ok(heads.length === 21, `CURRICULUM.md has 21 "## Lesson N: Title" headings (${heads.length})`);
for (const r of ROADMAP) {
  const h = heads.find((x) => x[0] === r.number);
  ok(h && h[1] === r.title, `lesson ${r.number}: roadmap title matches CURRICULUM.md ("${r.title}")`);
}
const blocks = cur.split(/^## Lesson /m).slice(1);
blocks.forEach((b) => {
  const n = Number(b.match(/^(\d+):/)[1]);
  ok(/\*\*Build scenario:\*\* (Yes|No)/.test(b), `CURRICULUM.md lesson ${n}: has a Build scenario line`);
  for (const k of ['Learning goals', 'Components', 'New glossary terms', 'Status']) ok(b.includes(`**${k}:**`), `CURRICULUM.md lesson ${n}: has ${k}`);
  const wantsBuild = ROADMAP.find((r) => r.number === n).build;
  ok((/\*\*Build scenario:\*\* Yes/.test(b)) === wantsBuild, `CURRICULUM.md lesson ${n}: Build scenario matches roadmap.js`);
});
ok(fs.existsSync(path.join(root, 'CONTENT_GUIDE.md')), 'CONTENT_GUIDE.md exists');
// dated plan: lesson 1 on 2026-12-03, one lesson a day, lesson 21 on 2026-12-23
const dayOf = (n) => { const d = new Date(Date.UTC(2026, 11, 3 + n - 1)); return d.toISOString().slice(0, 10); };
blocks.forEach((b) => {
  const n = Number(b.match(/^(\d+):/)[1]);
  const m = b.match(/\*\*Date:\*\* (\d{4}-\d\d-\d\d)/);
  ok(m && m[1] === dayOf(n), `CURRICULUM.md lesson ${n}: Date is ${dayOf(n)} (${m && m[1]})`);
  ok(cur.includes(`| ${n} |`) && new RegExp(`\\| ${n} \\|[^\\n]*${dayOf(n)}`).test(cur), `CURRICULUM.md plan table row for lesson ${n} on ${dayOf(n)}`);
});
ok(dayOf(21) === '2026-12-23' && dayOf(2) === '2026-12-04', 'plan runs lesson 2 on Dec 4 to lesson 21 on Dec 23');
const guide = fs.readFileSync(path.join(root, 'CONTENT_GUIDE.md'), 'utf8');
for (const k of ['LESSON_FORMAT.md', '8 questions', 'pass mark of 7', 'recap', 'widget', 'ladder-logic-trainer']) ok(guide.includes(k), `CONTENT_GUIDE.md mentions "${k}"`);
// the quiz step is called Test, not Check
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
for (const [n, t] of [['README.md', readme], ['CONTENT_GUIDE.md', guide], ['CURRICULUM.md', cur]]) ok(!/Learn\s*(\/|→|›|,|·)\s*Check\b/i.test(t) && !/take the check\b/i.test(t) && !/pass(ing)? the check\b/i.test(t), `${n}: the quiz step is called Test`);
// tips
section('pro tips');
for (const [id, t] of Object.entries(TIPS)) ok(t.text && t.text.length > 20 && t.text.length <= 260, `${id}: tip text length`);
ok(tipPool.general().length >= 3, 'at least 3 general tips'); ok(tipPool.widget('powerpath').length >= 1 && tipPool.widget('stopcmp').length >= 1, 'widget tips exist');
ok(['overload', 'estop', 'contactor', 'xfmr', 'start', 'stop'].every((r) => tipPool.place(r).length >= 1), 'place tips kept (context triggers)');
ok(['missing-overload', 'estop-bypass', 'no-seal-in'].every((r) => tipPool.mistake(r).length >= 1), 'mistake tips kept (context triggers)');
// status in CURRICULUM.md must agree with the registry
for (const l of LESSONS) {
  const b = blocks.find((x) => x.startsWith(l.number + ':'));
  ok(b && /\*\*Status:\*\* Done/.test(b), `CURRICULUM.md lesson ${l.number}: Status is Done because it is registered`);
}
for (const b of blocks) {
  const n = Number(b.match(/^(\d+):/)[1]);
  if (/\*\*Status:\*\* Done/.test(b)) ok(LESSONS.some((l) => l.number === n), `CURRICULUM.md lesson ${n}: marked Done but not registered`);
}

console.log(`\n${checks} checks, ${fails} failed`);
console.log(fails ? 'CONTENT TESTS FAILED' : 'ALL CONTENT TESTS PASSED');
process.exit(fails ? 1 : 0);
