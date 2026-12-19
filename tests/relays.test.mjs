// Unit tests for Lesson 7: relays, contact forms, sockets, surge suppression, logic and Build.
// Usage: node tests/relays.test.mjs
import { CONTACT_FORMS, contactState, relayState, SOCKET_PAIRS, socketContinuity, SUPPRESSOR_PARTS, suppressorOutcome, logicTruth } from '../src/engine/relays.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import { grade } from '../src/engine/minibuild.js';
import { SYMBOLS } from '../src/content/symbols.js';
import lesson07 from '../src/content/lessons/lesson-07.js';

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (c) console.log('PASS ' + m); else { fails++; console.log('FAIL ' + m); } };

// Contact forms
ok(contactState('A', false).noClosed === false && contactState('A', true).noClosed === true, 'Form A is open at rest and closed when energized');
ok(contactState('B', false).ncClosed === true && contactState('B', true).ncClosed === false, 'Form B is closed at rest and open when energized');
ok(contactState('C', false).comPath === 'NC' && contactState('C', true).comPath === 'NO', 'Form C connects COM-NC at rest and COM-NO when energized');

// Relay state: standard vs DPDT vs latching
const dpdt = relayState({ poles: 2, form: 'C', energized: true, power: true });
ok(dpdt.poles.length === 2 && dpdt.poles.every((p) => p.comPath === 'NO'), 'DPDT relay switches both poles together');
const drop = relayState({ poles: 1, form: 'C', energized: true, power: false });
ok(drop.active === false && drop.poles[0].comPath === 'NC', 'standard relay drops out when control power is lost');
const latchHold = relayState({ poles: 1, form: 'C', latch: true, latched: true, power: false });
ok(latchHold.active === true && latchHold.poles[0].comPath === 'NO', 'latching relay holds its state even when control power is lost');

// Socket continuity & isolation
ok(socketContinuity('11-12', false).closed === true && socketContinuity('11-12', true).closed === false, 'socket 11-12 (COM-NC) closes at rest and opens when energized');
ok(socketContinuity('11-14', false).closed === false && socketContinuity('11-14', true).closed === true, 'socket 11-14 (COM-NO) opens at rest and closes when energized');
ok(socketContinuity('A1-11', false).closed === false && socketContinuity('A1-11', true).closed === false, 'socket coil A1 is always isolated from contact COM 11');

// Surge suppressors
const dcNone = suppressorOutcome({ supply: 'dc', part: 'none' });
const dcDiode = suppressorOutcome({ supply: 'dc', part: 'diode' });
const dcRev = suppressorOutcome({ supply: 'dc', part: 'diode-rev' });
ok(!dcNone.ok && dcNone.severity === 'danger' && dcNone.peakVolts > 100, 'unsuppressed DC coil produces a dangerous inductive spike');
ok(dcDiode.ok && dcDiode.severity === 'safe' && dcDiode.peakVolts < 40, 'DC flyback diode clamps the turn-off spike safely');
ok(!dcRev.ok && dcRev.severity === 'short', 'reversed DC diode causes a short circuit');

const acNone = suppressorOutcome({ supply: 'ac', part: 'none' });
const acRc = suppressorOutcome({ supply: 'ac', part: 'rc' });
const acDiode = suppressorOutcome({ supply: 'ac', part: 'diode' });
ok(!acNone.ok && acNone.severity === 'danger', 'unsuppressed AC coil produces a high voltage spike');
ok(acRc.ok && acRc.severity === 'safe', 'AC RC snubber damps the turn-off spike safely');
ok(!acDiode.ok && acDiode.severity === 'short', 'plain DC diode on an AC coil causes a short circuit');

// Logic truth tables
ok(logicTruth('AND', true, true) === true && logicTruth('AND', true, false) === false, 'AND logic requires both contacts closed');
ok(logicTruth('OR', false, true) === true && logicTruth('OR', false, false) === false, 'OR logic passes if either contact is closed');
ok(logicTruth('NOT', false) === true && logicTruth('NOT', true) === false, 'NOT logic inverts the input');

// Widget validation
ok(validateWidget({ type: 'relaybench', mode: 'bad' }).length > 0, 'relaybench rejects an unknown mode');
ok(validateWidget({ type: 'socketmap', pairs: ['99-99'] }).length > 0, 'socketmap rejects an unknown pair');
ok(validateWidget({ type: 'suppressor', supply: 'bad' }).length > 0, 'suppressor rejects an unknown supply');

// Lesson 7 shape, quiz, Build & symbol
ok(lesson07.quiz.questions.length === 8 && lesson07.quiz.passMark === 7, 'lesson 7 has an 8 question Quiz with 7 to pass');
ok(lesson07.slides.length === 16 && lesson07.slides.every((s) => s.widget), 'lesson 7 has 16 slides, every one with a widget');
ok(grade(lesson07.build, lesson07.build.solution).allOk, 'lesson 7 Build: the solution passes every check');
ok(!grade(lesson07.build, { ...lesson07.build.solution, b: 'NO:STOP_PB' }).allOk, 'lesson 7 Build: NO Stop fails');
ok(!grade(lesson07.build, { ...lesson07.build.solution, d: '' }).allOk, 'lesson 7 Build: missing K1 seal-in fails');
ok(!grade(lesson07.build, { ...lesson07.build.solution, a: 'NO:ESTOP_PB' }).allOk, 'lesson 7 Build: NO E-stop fails');
ok(!!SYMBOLS.CONTACT_C && SYMBOLS.CONTACT_C.shape === 'form-c', 'CONTACT_C (Form C) symbol is in the registry');
const guideIdx = lesson07.slides.findIndex((s) => s.widget && s.widget.type === 'symbolguide' && s.widget.symbols.includes('CONTACT_C'));
ok(guideIdx >= 0, 'CONTACT_C symbol is taught on a symbolguide slide');

console.log(`\n${checks} checks, ${fails} failed`);
if (fails) process.exit(1);
