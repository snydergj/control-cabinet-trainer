// Content tests: glossary, lesson registry, slides, quizzes, roadmap. No browser. Usage: node tests/content.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GLOSSARY, LESSONS, ROADMAP } from '../src/content/index.js';
import { lessonsByTerm } from '../src/content/index.js';
import { parseRich, slideFields, lessonTexts, firstUseMap, termIdsIn } from '../src/content/text.js';
import { SYMBOL_NAMES, FIGURE_NAMES } from '../src/content/symbolNames.js';
import { validateWidget, WIDGET_TYPES } from '../src/content/widgetTypes.js';
import { SYMBOLS, CORE_SYMBOLS } from '../src/content/symbols.js';
import { SYMBOL_FOR } from '../src/content/glossary.js';
import { CALCS } from '../src/content/calcs.js';
import { validateBuild } from '../src/engine/minibuild.js';
import { SEE_ALSO_KINDS, COURSES } from '../src/content/courses.js';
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
      for (const t of String(s.tag).split(/,\s*/)) ok(/^(PE|OL\d+|[QFKSHMTGBX]\d+(:\d+)?)(\s.*)?$/.test(t) || /^[A-Z]\d+$/.test(t.split(' ')[0]) || t === 'PE', `${w}: tag "${t}" is one letter plus a number (OL is the only two-letter exception; style guide section 5)`);
      ok(typeof s.note === 'string' && s.note.length > 20, `${w}: has a real-world note`);
      ok(!/\b(QS|FU|SB|CR|MS)\d/.test(JSON.stringify(s.tag)), `${w}: no old two-letter tags`);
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
  ok(l.slides.length <= 20 || !!l.lengthException, `${l.id}: at most 20 slides (${l.slides.length}) unless it documents a lengthException`);
  ok(l.number === 1 || (l.slides.length >= 12 && l.slides.length <= 20), `${l.id}: 12-20 slides (${l.slides.length})`);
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
      else ok(['dot', 'text', 'wno'].includes(it.t), `${l.id} layer ${layer.id}: item type ${it.t} is known`);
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
  // Build: lesson 1 uses the wiring canvas; every later lesson needs a rule-graded mini-Build
  ok(!!l.build, `${l.id}: has a Build`);
  if (l.build && l.build.scenario) ok(l.build.scenario === 'm1', `${l.id}: build scenario "${l.build.scenario}" is known`);
  else if (l.build) { ok(l.build.kind === 'mini', `${l.id}: build kind is mini`); const errs = validateBuild(l.build); ok(errs.length === 0, `${l.id}: mini-build is valid and its solution passes: ${errs.join('; ')}`); }
  if (l.number >= 2) ok(!!(l.build && l.build.kind === 'mini'), `${l.id}: lessons 2-21 have a rule-graded mini-Build`);
  // see-also card (max 3, one per kind, known courses)
  ok(Array.isArray(l.seeAlso) && l.seeAlso.length >= 1 && l.seeAlso.length <= 3, `${l.id}: see-also card has 1-3 links`);
  const kinds = new Set();
  for (const x of l.seeAlso || []) { ok(SEE_ALSO_KINDS[x.kind] && !kinds.has(x.kind), `${l.id}: see-also kind "${x.kind}" is known and used once`); kinds.add(x.kind); ok(COURSES[x.course] && x.title && (x.lesson != null || x.term), `${l.id}: see-also link has course, title and lesson or term`); }
  // calculators referenced by slides exist
  for (const sl of l.slides) if (sl.calc) ok(CALCS[sl.calc], `${l.id} ${sl.id}: calculator "${sl.calc}" exists`);
  // the symbol test only asks what the symbol guide taught earlier
  const taught = new Set();
  for (const sl of l.slides) {
    if (sl.widget && sl.widget.type === 'symbolguide') sl.widget.symbols.forEach((x) => taught.add(x));
    if (sl.widget && sl.widget.type === 'symbols') {
      for (const a of sl.widget.ask) { ok(taught.has(a.symbol), `${l.id} ${sl.id}: picker asks ${a.symbol}, which an earlier symbol-guide slide teaches`); ok(CORE_SYMBOLS.includes(a.symbol), `${l.id} ${sl.id}: ${a.symbol} is a core symbol`); }
      ok(taught.size >= 1, `${l.id} ${sl.id}: a symbol-guide slide comes first`);
    }
  }
  // widget tags: single-letter device tags or UPPER_SNAKE program tags (no bare START/STOP/ESTOP)
  for (const sl of l.slides) {
    const devs = (sl.widget && sl.widget.devices) || [];
    for (const d of devs) { ok(/^([A-Z]\d+|[A-Z][A-Z0-9]*_[A-Z0-9_]+)$/.test(d.tag), `${l.id} ${sl.id}: widget tag "${d.tag}" is UPPER_SNAKE like START_PB`); if (d.desig) ok(/^(OL\d+|[A-Z]\d+)$/.test(d.desig), `${l.id} ${sl.id}: designation "${d.desig}" is one letter plus a number`); }
  }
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
  ok(/\*\*Build:\*\* \S/.test(b), `CURRICULUM.md lesson ${n}: has a Build line`);
  ok(/\*\*Calculator:\*\* \S/.test(b), `CURRICULUM.md lesson ${n}: has a Calculator line`);
  for (const k of ['Learning goals', 'Components', 'New glossary terms', 'Status']) ok(b.includes(`**${k}:**`), `CURRICULUM.md lesson ${n}: has ${k}`);
  ok(ROADMAP.find((r) => r.number === n).build === true, `roadmap.js lesson ${n}: every lesson has a Build`);
});
ok(fs.existsSync(path.join(root, 'CONTENT_GUIDE.md')), 'CONTENT_GUIDE.md exists');
// dated plan: lesson 1 shipped 2026-12-03; after a pause lesson 2 was 2026-12-06 and lesson 3 2026-12-07; after a second pause
// lesson 4 shipped 2026-12-10. From lesson 5 the plan is one lesson every 3 days (slowed so Gabe can proofread):
// lesson 5 on 2026-12-13 (Sun) through lesson 21 on 2027-01-30 (Sat)
const dayOf = (n) => { const d = n === 1 ? new Date(Date.UTC(2026, 11, 3)) : n <= 3 ? new Date(Date.UTC(2026, 11, 6 + n - 2)) : n === 4 ? new Date(Date.UTC(2026, 11, 10)) : new Date(Date.UTC(2026, 11, 13 + 3 * (n - 5))); return d.toISOString().slice(0, 10); };
const weekday = (n) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(dayOf(n) + 'T00:00:00Z').getUTCDay()];
blocks.forEach((b) => {
  const n = Number(b.match(/^(\d+):/)[1]);
  const m = b.match(/\*\*Date:\*\* (\d{4}-\d\d-\d\d)/);
  ok(m && m[1] === dayOf(n), `CURRICULUM.md lesson ${n}: Date is ${dayOf(n)} (${m && m[1]})`);
  ok(cur.includes(`| ${n} |`) && new RegExp(`\\| ${n} \\| ${dayOf(n)} \\| ${weekday(n)} \\|`).test(cur), `CURRICULUM.md plan table row for lesson ${n} on ${weekday(n)} ${dayOf(n)}`);
});
ok(dayOf(21) === '2027-01-30' && dayOf(5) === '2026-12-13' && dayOf(6) === '2026-12-16' && dayOf(4) === '2026-12-10' && dayOf(3) === '2026-12-07' && dayOf(2) === '2026-12-06' && dayOf(1) === '2026-12-03', 'plan runs lesson 1 on Dec 3, lessons 2-3 on Dec 6-7, lesson 4 on Dec 10, then every 3 days from lesson 5 on Dec 13 to lesson 21 on Jan 30, 2027');
ok(weekday(5) === 'Sun' && weekday(12) === 'Sun' && weekday(21) === 'Sat', 'plan weekdays: lesson 5 Sunday, lesson 12 Sunday, lesson 21 Saturday');
ok(/## Dated plan \(one lesson every 3 days\)/.test(cur), 'CURRICULUM.md says one lesson every 3 days');
const guide = fs.readFileSync(path.join(root, 'CONTENT_GUIDE.md'), 'utf8');
for (const k of ['LESSON_FORMAT.md', '8 questions', 'pass mark of 7', 'recap', 'widget', 'ladder-logic-trainer', 'Cabinet Lab', 'Quiz', 'Build', 'mini-Build', 'symbols.js', 'shared circuit playground', 'calculator', 'Report an issue', 'seeAlso', 'section number']) ok(guide.includes(k), `CONTENT_GUIDE.md mentions "${k}"`);
// the quiz step is called Quiz (style guide v1.1): never Check, never Test

const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
for (const [n, t] of [['README.md', readme], ['CONTENT_GUIDE.md', guide], ['CURRICULUM.md', cur]]) {
  ok(!/Learn\s*(\/|→|›|,|·)\s*(Check|Test)\b/i.test(t) && !/take the (check|test)\b/i.test(t) && !/pass(ing)? the (check|test)\b/i.test(t) && !/\bthe test step\b/i.test(t), `${n}: the quiz step is called Quiz`);
  ok(!/CABINET\/\/LAB/.test(t), `${n}: the course is called Cabinet Lab, not CABINET//LAB`);
}
ok(/Cabinet Lab/.test(readme), 'README.md uses the name Cabinet Lab');
// glossary symbols: every registry symbol has a glossary term, and every term's symbol exists
section('symbols and glossary');
for (const [id, sy] of Object.entries(SYMBOLS)) {
  ok(SYMBOL_NAMES.includes(sy.shape), `symbol ${id}: drawing "${sy.shape}" exists`);
  ok(/^[A-Z][A-Z0-9_]*$/.test(id), `symbol ${id}: id is UPPER_SNAKE`);
  ok(sy.name && sy.meaning && sy.look && sy.designation, `symbol ${id}: has name, meaning, look and designation`);
  const g = GLOSSARY.find((x) => x.id === sy.term);
  ok(g, `symbol ${id}: glossary entry "${sy.term}" exists`);
  ok(g && g.symbol === id || (g && SYMBOL_FOR[g.id] === id) || (g && g.symbol && SYMBOLS[g.symbol]), `symbol ${id}: glossary entry "${sy.term}" shows a symbol`);
}
ok(CORE_SYMBOLS.length === 8, `eight core symbols (${CORE_SYMBOLS.length})`);
for (const g of GLOSSARY) if (g.symbol) ok(SYMBOLS[g.symbol], `${g.id}: glossary symbol "${g.symbol}" is in the registry`);
ok(GLOSSARY.filter((g) => g.symbol).length >= 12, 'at least 12 glossary terms show a symbol');
// shared symbol ids match the ladder course when its folder is on this box
const ladderGl = '/workspace/ladder-trainer/glossary.js';
if (fs.existsSync(ladderGl)) { const t = fs.readFileSync(ladderGl, 'utf8'); for (const id of ['PB_NO', 'PB_NC', 'MOTOR', 'LAMP']) ok(new RegExp('\\b' + id + '\\b').test(t) && SYMBOLS[id] && SYMBOLS[id].shared === 'ladder', `symbol id ${id} matches the ladder course`); }
// no raw-CDN links anywhere (the Pages URL is the only home)
section('links');
const bad = 'git' + 'hack';
const scan = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (['node_modules', 'dist', '.git'].includes(f.name)) continue; const full = path.join(d, f.name); if (f.isDirectory()) scan(full); else if (/\.(js|jsx|mjs|cjs|css|html|md|json|yml|yaml)$/.test(f.name) && !/docs[\\/]assets/.test(full)) ok(!fs.readFileSync(full, 'utf8').toLowerCase().includes(bad), `${path.relative(root, full)}: no ${bad} link`); } };
scan(root);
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
