// Tests for src/engine/operators.js (lesson 6 helpers) and the lesson 6 widgets, quiz and Build.
import { OPERATORS, OPERATOR_IDS, isMomentary, isMaintained, restState, press, release, twistRelease, select, actuated, blockClosed, stackState,
  blocksFor, DEFAULT_BLOCKS, lampLit, LAMP_SOURCES, COLOR_CODE, LAMP_COLORS, LAMP_FOR, stationRung, stationBehaviour, stationGood } from '../src/engine/operators.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import { validateBuild, grade } from '../src/engine/minibuild.js';
import { SYMBOLS } from '../src/content/symbols.js';
import lesson from '../src/content/lessons/lesson-06.js';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } else console.log('PASS ' + m); };

// ---- operators: momentary, maintained, latching ----
ok(isMomentary('flush') && isMomentary('mushroom') && isMomentary('springsel'), 'push buttons and a spring-return selector are momentary');
ok(isMaintained('selector2') && isMaintained('selector3') && isMaintained('estop'), 'selectors and the emergency stop are maintained');
let st = restState('flush');
st = press('flush', st); ok(st.pos === 'pressed', 'a flush button is pressed while held');
st = release('flush', st); ok(st.pos === 'rest', 'a flush button springs back when released');
st = press('estop', restState('estop')); st = release('estop', st);
ok(st.pos === 'latched', 'an emergency stop stays latched after release');
ok(twistRelease('estop', st).pos === 'rest' && twistRelease('flush', { pos: 'pressed' }).pos === 'pressed', 'only a latching operator is twisted to release');
let sel = select('selector3', restState('selector3'), 'HAND');
ok(sel.pos === 'HAND' && release('selector3', sel).pos === 'HAND', 'a three-position selector stays where it is turned');
ok(select('selector3', sel, 'NOPE').pos === 'HAND', 'an unknown position is ignored');
ok(release('springsel', select('springsel', restState('springsel'), 'LEFT')).pos === 'CENTRE', 'a spring-return selector goes back to centre');
ok(OPERATOR_IDS.every((id) => blocksFor(id) && blocksFor(id).length >= 2), 'every operator has default contact blocks');

// ---- contact blocks ----
ok(blockClosed({ kind: 'NO' }, true) && !blockClosed({ kind: 'NO' }, false), 'NO is closed only when actuated');
ok(!blockClosed({ kind: 'NC' }, true) && blockClosed({ kind: 'NC' }, false), 'NC is closed only when not actuated');
const rest = stackState('flush', restState('flush'), [{ kind: 'NO' }, { kind: 'NC' }]);
const pressed = stackState('flush', { pos: 'pressed' }, [{ kind: 'NO' }, { kind: 'NC' }]);
ok(!rest[0].closed && rest[1].closed && pressed[0].closed && !pressed[1].closed, 'one press flips every block in the stack');
const h = stackState('selector3', { pos: 'HAND' }, DEFAULT_BLOCKS.selector3);
ok(h[0].closed && !h[1].closed, 'in HAND only the HAND block is closed');
ok(stackState('estop', { pos: 'latched' }, DEFAULT_BLOCKS.estop).every((b) => !b.closed), 'a latched emergency stop opens both NC blocks');
ok(!actuated('selector2', { pos: 'OFF' }, { kind: 'NO', at: ['ON'] }) && actuated('selector2', { pos: 'ON' }, { kind: 'NO', at: ['ON'] }), 'a selector block moves only in its own position');

// ---- pilot lights ----
const sys = { power: true, run: false, tripped: false };
ok(lampLit({ source: 'power' }, sys) && !lampLit({ source: 'run' }, sys) && lampLit({ source: 'stopped' }, sys), 'power and stopped lamps are lit at rest, run is not');
ok(lampLit({ source: 'run' }, { ...sys, run: true }) && !lampLit({ source: 'stopped' }, { ...sys, run: true }), 'the run lamp follows the contactor');
ok(lampLit({ source: 'fault' }, { ...sys, tripped: true }) && !lampLit({ source: 'run' }, { ...sys, run: true, tripped: true }), 'a tripped overload lights the fault lamp and drops the run lamp');
ok(!lampLit({ source: 'power' }, { ...sys, power: false }), 'no control power, no lamp');
ok(!lampLit({ source: 'run' }, sys, { ptt: false }) && lampLit({ source: 'run' }, sys, { ptt: true }), 'push-to-test lights a lamp whose source is off');
ok(!lampLit({ source: 'power' }, sys, { burnt: true }) && !lampLit({ source: 'run' }, sys, { ptt: true, burnt: true }), 'a burnt bulb stays dark, even with push-to-test');
ok(!lampLit({ source: 'run' }, { ...sys, power: false }, { ptt: true }), 'push-to-test needs power');

// ---- colour code ----
ok(COLOR_CODE.red.lamp.includes('fault') && COLOR_CODE.green.lamp.includes('Running') && COLOR_CODE.yellow.lamp.includes('Caution'), 'colour code: red fault, green running, yellow caution');
ok(LAMP_COLORS.includes('red') && !LAMP_COLORS.includes('black'), 'black is a button colour, not a lamp colour');
ok(LAMP_FOR.fault === 'red' && LAMP_FOR.run === 'green' && Object.values(LAMP_FOR).filter((c) => c === 'red').length >= 1, 'a fault lamp is red and a run lamp is green');
ok(Object.keys(LAMP_FOR).filter((k) => LAMP_FOR[k] === 'red').every((k) => ['fault', 'e-stop', 'stopped'].includes(k)), 'red lamps are only for stop or fault');

// ---- the Start/Stop station ----
ok(stationGood({ start: 'NO', stop: 'NC', estop: 'NC' }), 'NO Start, NC Stop, NC E-stop is a good station');
ok(!stationGood({ start: 'NC', stop: 'NC', estop: 'NC' }), 'an NC Start starts at power-up, so it is not good');
ok(!stationBehaviour({ start: 'NC', stop: 'NC', estop: 'NC' }).idle, 'an NC Start leaves the coil on at rest');
ok(!stationGood({ start: 'NO', stop: 'NO', estop: 'NC' }), 'an NO Stop cannot stop the machine');
ok(!stationBehaviour({ start: 'NO', stop: 'NO', estop: 'NC' }).runs, 'an NO Stop leaves the path to the coil open, so Start can never run it');
ok(!stationGood({ start: 'NO', stop: 'NC', estop: 'NO' }), 'an NO E-stop is wrong');
ok(stationRung({ start: 'NO', stop: 'NC', estop: 'NC' })[0].logic.length === 4, 'the station rung has E-stop, Stop, Start with seal-in, and the overload');
const combos = []; for (const a of ['NO', 'NC']) for (const b of ['NO', 'NC']) for (const c of ['NO', 'NC']) combos.push({ start: a, stop: b, estop: c });
ok(combos.filter(stationGood).length === 1, 'exactly one combination of contact types works');

// ---- widget validation ----
ok(validateWidget({ type: 'opbench', ops: ['knob'] }).length > 0, 'opbench rejects an unknown operator');
ok(validateWidget({ type: 'opbench', ops: ['estop'], challenge: { need: ['returned:estop'], text: 't', doneText: 'd' } }).length > 0, 'opbench rejects a challenge an emergency stop cannot meet');
ok(validateWidget({ type: 'opbench', ops: ['flush'], challenge: { need: ['returned:flush'], text: 't', doneText: 'd' } }).length === 0, 'opbench accepts a challenge a flush button can meet');
ok(validateWidget({ type: 'blockstack', op: 'selector3' }).length > 0, 'blockstack needs a push operator');
ok(validateWidget({ type: 'pilotbench', lamps: [{ id: 'a', desig: 'H1', label: 'RUN', color: 'red', source: 'run' }] }).length > 0, 'pilotbench rejects a red run lamp');
ok(validateWidget({ type: 'pilotbench', lamps: [{ id: 'a', desig: 'H1', label: 'RUN', color: 'green', source: 'bogus' }] }).length > 0, 'pilotbench rejects an unknown source');

// ---- lesson 6 agrees with the engine ----
ok(lesson.number === 6 && lesson.quiz.questions.length === 8 && lesson.quiz.passMark === 7, 'lesson 6 has an 8 question Quiz with 7 to pass');
ok(lesson.slides.length >= 12 && lesson.slides.length <= 20 && lesson.slides.every((s) => s.widget), `lesson 6 has ${lesson.slides.length} slides, every one with a widget`);
const b = lesson.build.solution;
ok(validateBuild(lesson.build).length === 0 && grade(lesson.build, b).allOk, 'lesson 6 Build: the solution passes every check');
ok(stationGood({ start: b.start, stop: b.stop, estop: b.estop }), 'lesson 6 Build: the chosen contact types make a good station (engine)');
ok(OPERATORS.estop.kind === 'latching' && b.estopOp === 'latching', 'lesson 6 Build: the E-stop answer is the latching operator');
ok(LAMP_FOR.fault === b.faultColor && LAMP_FOR.run === b.runColor, 'lesson 6 Build: lamp colours match the colour code');
ok(LAMP_SOURCES.run && b.runSource === 'k1', 'lesson 6 Build: the run lamp comes from the contactor');
const wrongs = [['estop', 'NO'], ['stop', 'NO'], ['start', 'NC'], ['hoa', 'springback'], ['runSource', 'start'], ['runColor', 'red'], ['faultColor', 'green'], ['test', 'none'], ['estopOp', 'flush']];
ok(wrongs.every(([k, v]) => !grade(lesson.build, { ...b, [k]: v }).allOk), 'lesson 6 Build: every wrong choice fails');
ok(wrongs.filter(([k]) => ['estop', 'stop', 'start'].includes(k)).every(([k, v]) => !stationGood({ start: b.start, stop: b.stop, estop: b.estop, [k]: v })), 'lesson 6 Build: each wrong contact type also fails in the engine');
ok(SYMBOLS.SELECTOR && SYMBOLS.SELECTOR.term === 'selector-switch', 'the selector symbol is in the registry');
const sw = lesson.slides.find((s) => s.id === 'selector-symbol').widget; const q6 = lesson.quiz.questions.find((q) => q.id === 'Q6');
ok(sw.symbols.includes('SELECTOR') && /selector/i.test(q6.opts.find((o) => o.ok).text), 'the selector symbol is taught on a slide before Quiz Q6 asks it');
ok(lesson.slides.findIndex((s) => s.id === 'selector-symbol') >= 0 && !JSON.stringify(lesson.slides.slice(0, lesson.slides.findIndex((s) => s.id === 'selector-symbol'))).includes('dashed stem and a small round knob'), 'the selector symbol look is not used before its slide');
console.log(`\n${n} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
