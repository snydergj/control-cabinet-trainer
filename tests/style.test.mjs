// Style-guide (v1.1) unit tests: routes, calculators, mini-Build engine, progress locking, config, CSS sanity. No browser.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHash, href, STEP_LABELS, lessonKey } from '../src/routes.js';
import { CALCS, CALC_IDS, runCalc, defaultValues, awgOhmsPerFoot } from '../src/content/calcs.js';
import { validateBuild, grade, emptyAnswers, relayLogic, MISSES_BEFORE_SOLUTION } from '../src/engine/minibuild.js';
import { BUILD_EXAMPLES } from '../src/content/buildExamples.js';
import { isComplete, lockInfo } from '../src/engine/progress.js';
import { FEEDBACK, COURSE } from '../src/config.js';
import { COLORS, PHASE } from '../src/content/palette.js';
import { SYMBOLS, CORE_SYMBOLS, resolveSymbolId } from '../src/content/symbols.js';
import { LESSONS } from '../src/content/index.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const near = (a, b, t = 0.01) => Math.abs(a - b) <= t;

// routes
ok(JSON.stringify(STEP_LABELS) === JSON.stringify({ learn: 'Slides', quiz: 'Quiz', build: 'Build', review: 'Review' }), 'step labels are Slides / Quiz / Build / Review');
let r = parseHash('#lesson/1/quiz'); ok(r.view === 'lesson' && r.lessonId === 'lesson-01' && r.step === 'quiz', '#lesson/1/quiz still parses');
r = parseHash('#lesson/1/s/symbols-intro'); ok(r.step === 'learn' && r.slideId === 'symbols-intro', 'slide id deep link parses');
r = parseHash('#lesson/1/s/9'); ok(r.slide === 9 && r.slideId === null, 'numeric slide parses');
r = parseHash('#/lesson/lesson-01/learn/5'); ok(r.lessonId === 'lesson-01' && r.slide === 5, 'old long form still parses');
r = parseHash('#glossary/no-contact'); ok(r.view === 'glossary' && r.id === 'no-contact', 'glossary deep link parses');
r = parseHash('#demo/build/relay'); ok(r.view === 'demo-build' && r.name === 'relay', 'demo build route parses');
ok(parseHash('').view === 'home' && parseHash('#/').view === 'home', 'home routes');
ok(href.lesson({ number: 1 }, 'quiz') === '#lesson/1/quiz' && href.slide({ number: 1 }, 'recap') === '#lesson/1/s/recap' && lessonKey('12') === 'lesson-12', 'href builders');

// config
ok(COURSE.name === 'Cabinet Lab' && COURSE.id === 'cabinet', 'course is named Cabinet Lab');
ok(FEEDBACK.enabled === false && FEEDBACK.endpoint === '', 'feedback is off until an endpoint exists');
ok(!/(token|secret|apikey)\s*[:=]\s*['"][^'"]+['"]/i.test(fs.readFileSync(path.join(root, 'src/config.js'), 'utf8')), 'config holds no token or key');

// calculators
ok(CALC_IDS.sort().join() === ['fla', 'loop-scale', 'ohms', 'timer-preset', 'vdrop'].sort().join(), 'the five shared calculators exist');
for (const id of CALC_IDS) {
  const c = CALCS[id];
  ok(c.title && c.what && c.words && c.equation, `calc ${id}: title, what, words and equation`);
  ok(c.inputs.every((i) => i.label && i.example !== undefined), `calc ${id}: every field has a label and an example value`);
  const res = runCalc(id, defaultValues(id)); ok(res.ok && res.outputs.length >= 1, `calc ${id}: example values give a result`);
}
let o = runCalc('ohms', defaultValues('ohms')).outputs; ok(near(o[0].value, 2) && near(o[1].value, 48), 'ohms example: 24 V / 12 ohm = 2 A, 48 W');
ok(!runCalc('ohms', { ...defaultValues('ohms'), r: 0 }).ok, 'ohms: zero resistance is invalid, not a crash');
ok(!runCalc('ohms', { ...defaultValues('ohms'), r: 'abc' }).ok, 'ohms: text is invalid');
ok(near(awgOhmsPerFoot(14) * 1000, 2.525, 0.02), 'AWG 14 is about 2.525 ohm per 1000 ft');
ok(near(runCalc('loop-scale', { ma: 12, low: 0, high: 100 }).outputs[0].value, 50), 'loop-scale: 12 mA is 50 percent of range');
ok(runCalc('fla', defaultValues('fla')).outputs[0].value > 3 && runCalc('fla', defaultValues('fla')).outputs[0].value < 12, 'fla estimate is in a sensible range');

// mini-Build engine
for (const [k, b] of Object.entries(BUILD_EXAMPLES)) {
  const errs = validateBuild(b); ok(errs.length === 0, `build example ${k} is valid: ${errs.join('; ')}`);
  const g = grade(b, emptyAnswers(b)); ok(!g.allOk && g.checks.length >= 3 && g.checks.every((c) => c.hint), `build example ${k}: an empty answer fails with a hint per check`);
}
ok(MISSES_BEFORE_SOLUTION === 2, 'solution appears after two misses');
const meter = BUILD_EXAMPLES.meter;
ok(grade(meter, meter.solution).allOk, 'meter: the solution passes');
ok(!grade(meter, { ...meter.solution, dial: 'vdc' }).allOk, 'meter: a wrong dial fails');
const relay = BUILD_EXAMPLES.relay;
ok(grade(relay, relay.solution).allOk, 'relay: the solution passes');
ok(Array.isArray(relayLogic(relay.task, relay.solution)), 'relay: solution compiles to rung logic');
const wrong = { ...relay.solution }; const firstKey = Object.keys(wrong)[0]; wrong[firstKey] = '';
ok(!grade(relay, wrong).allOk, 'relay: a missing part fails');

// soft lock
const L = [{ id: 'lesson-01', number: 1, build: { scenario: 'm1' } }, { id: 'lesson-02', number: 2, build: { kind: 'mini' } }, { id: 'lesson-03', number: 3, build: { kind: 'mini' } }];
ok(lockInfo(1, L, { passed: {}, built: {} }) === null, 'lesson 1 is never locked');
let lk = lockInfo(2, L, { passed: {}, built: {} }); ok(lk && lk.needs === 1 && lk.quiz && lk.build, 'lesson 2 is soft-locked until quiz and build are done');
lk = lockInfo(2, L, { passed: { 'lesson-01': true }, built: {} }); ok(lk && !lk.quiz && lk.build, 'only the Build is left');
ok(lockInfo(2, L, { passed: { 'lesson-01': true }, built: { 'lesson-01': true } }) === null, 'quiz + build opens the next lesson');
ok(lockInfo(9, L, { passed: {}, built: {} }) === null, 'a lesson after an unpublished one is not locked here');
ok(isComplete(L[0], { passed: { 'lesson-01': true }, built: { 'lesson-01': true } }), 'complete = quiz + build');

// palette
ok(COLORS.amber === '#ffb020' && COLORS.cyan === '#38bdf8' && COLORS.wireOn === '#25e07c' && COLORS.wireOff === '#3a4a68', 'palette matches the style guide tokens');
ok(!Object.values(PHASE).includes(COLORS.red), 'red is not a phase colour');

// symbols
ok(resolveSymbolId('SW_NO') === 'CONTACT_NO' && resolveSymbolId('PB_NC') === 'PB_NC', 'ladder aliases resolve');
ok(CORE_SYMBOLS.join() === 'CONTACT_NO,CONTACT_NC,COIL,PB_NO,PB_NC,FUSE,OVERLOAD,MOTOR', 'the eight core symbols');

// CSS sanity + reduced motion + red discipline
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8');
ok((css.match(/{/g) || []).length === (css.match(/}/g) || []).length, 'styles.css braces balance');
ok(/prefers-reduced-motion:\s*reduce/.test(css), 'styles.css respects prefers-reduced-motion');
ok(/--red:#ff4d5e/.test(css) && /--cyan:#38bdf8/.test(css) && /--amber:#ffb020/.test(css) && /--bg:#0a0e16/.test(css), 'styles.css uses the shared tokens');
ok(!/\.k-control\{color:#ff/.test(css) && !/fwire\.ctl\{stroke:#ff/.test(css), 'control wiring is not red');
// every lesson's links
for (const l of LESSONS) ok(l.slides.every((s) => /^[a-z0-9-]+$/.test(s.id)), `${l.id}: slide ids are kebab-case (deep links use them)`);

console.log(`\n${checks} checks, ${fails} failed`);
console.log(fails ? 'STYLE TESTS FAILED' : 'ALL STYLE TESTS PASSED');
process.exit(fails ? 1 : 0);
