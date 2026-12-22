// Unit tests for Lesson 8: 24 V DC power supply pure logic, widgets, symbol and Build. No browser.
import {
  psuStageSim, sizePsu, polarityCheck, breakerSim, distributionSim, EXAMPLE_LOADS,
} from '../src/engine/psu.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import { SYMBOLS } from '../src/content/symbols.js';
import { grade } from '../src/engine/minibuild.js';
import lesson08 from '../src/content/lessons/lesson-08.js';

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

// Stage & current limit simulation
let s = psuStageSim({ inputOn: false });
ok(s.status === 'off' && s.outputVolts === 0 && !s.dcOkLed, 'PSU off gives 0 V and DC OK off');

s = psuStageSim({ inputOn: true, loadAmps: 2.5, ratedAmps: 5 });
ok(s.status === 'ok' && s.outputVolts === 24 && s.dcOkLed && s.watts === 60, 'PSU normal 2.5 A gives 24 V, 60 W, DC OK on');

s = psuStageSim({ inputOn: true, loadAmps: 4.5, ratedAmps: 5 });
ok(s.status === 'margin-warn' && s.dcOkLed, 'PSU above 80% load flags margin-warn while still running');

s = psuStageSim({ inputOn: true, loadAmps: 6.5, ratedAmps: 5 });
ok(s.status === 'overload' && s.outputVolts < 24 && !s.dcOkLed, 'PSU overload clamps current, sags voltage, drops DC OK');

s = psuStageSim({ inputOn: true, loadAmps: 2, ratedAmps: 5, shortCircuit: true });
ok(s.status === 'short' && s.outputVolts === 0 && !s.dcOkLed, 'PSU dead short triggers hiccup/0 V and drops DC OK');

// Sizing & derating
let sz = sizePsu({ loads: [{ amps: 1.2 }, { amps: 0.6 }, { amps: 0.8 }, { amps: 0.2 }], marginPct: 25, tempC: 40, supplyRatingA: 5 });
ok(sz.totalAmps === 2.8 && sz.requiredAmps === 3.5 && sz.fits && !sz.overloaded && !sz.derated, '2.8 A load with 25% margin (3.5 A) fits a 5 A supply at 40 C');

let szSmall = sizePsu({ loads: [{ amps: 2.8 }], marginPct: 25, tempC: 40, supplyRatingA: 2.5 });
ok(szSmall.overloaded && !szSmall.fits, '2.8 A load overloads a 2.5 A supply');

let szHot = sizePsu({ loads: [{ amps: 3.5 }], marginPct: 25, tempC: 60, derateStartC: 50, deratePctPerC: 2.5, supplyRatingA: 5 });
ok(szHot.derated && szHot.effectiveRatingA === 3.75 && !szHot.fits, '5 A supply derates to 3.75 A at 60 C (25% loss)');

let szClass2 = sizePsu({ loads: EXAMPLE_LOADS.slice(0, 2), supplyRatingA: 2.5 });
ok(szClass2.class2Ok === true, '24 V x 2.5 A = 60 W is within 100 VA Class 2 limit');

// Polarity checks
ok(polarityCheck({ device: 'lamp', swapped: false }).ok, 'normal polarity LED lamp works');
ok(polarityCheck({ device: 'lamp', swapped: true }).status === 'dark', 'reversed LED lamp blocks current and stays dark');
ok(polarityCheck({ device: 'relay-diode', swapped: true }).status === 'short', 'reversed relay with flyback diode causes dead short');
ok(polarityCheck({ device: 'plc', swapped: true }).status === 'damage', 'reversed PLC card flags damage/fault');

// Breaker simulation
ok(breakerSim({ ratedForDc: true, fault: true }).cleared === true, 'DC-rated breaker clears a DC short cleanly');
ok(breakerSim({ ratedForDc: false, fault: true }).arcDanger === true, 'AC-only breaker on DC short flags sustained arc hazard');

// Distribution simulation
let d = distributionSim({ psuOn: true, branch1Fault: true, zeroVConnected: true, zeroVBonded: true });
ok(!d.branch1On && d.f1Tripped && d.branch2On && !d.f2Tripped, 'Branch 1 fault trips F1 while Branch 2 stays powered');

d = distributionSim({ psuOn: true, branch1Fault: false, zeroVConnected: false, zeroVBonded: true });
ok(!d.branch1On && !d.branch2On, 'open 0 V common jumper kills both branches');

// Widget validator checks
ok(validateWidget({ type: 'psubench', mode: 'bogus' }).length > 0, 'psubench rejects unknown mode');
ok(validateWidget({ type: 'dcwirebench', mode: 'bogus' }).length > 0, 'dcwirebench rejects unknown mode');

// Lesson 8 structure & Build checks
ok(lesson08.quiz.questions.length === 8 && lesson08.quiz.passMark === 7, 'lesson 8 has an 8 question Quiz with 7 to pass');
ok(lesson08.slides.length === 14 && lesson08.slides.every((sl) => !!sl.widget), 'lesson 8 has 14 slides, every one with a widget');

const sol = { sizing: '5a', 'ac-in': 'input', breaker: 'dc-breaker', polarity: 'match', 'return-bus': 'common-bus', verify: 'meter' };
ok(grade(lesson08.build, sol).allOk, 'lesson 8 Build: solution passes every check');
ok(!grade(lesson08.build, { ...sol, sizing: '2.5a' }).allOk, 'lesson 8 Build: undersized 2.5 A supply fails');
ok(!grade(lesson08.build, { ...sol, breaker: 'ac-breaker' }).allOk, 'lesson 8 Build: AC-only breaker fails');
ok(!grade(lesson08.build, { ...sol, polarity: 'reverse' }).allOk, 'lesson 8 Build: reversed polarity fails');

// Symbol registry & teaching order
ok(!!SYMBOLS.PSU && SYMBOLS.PSU.shape === 'psu' && SYMBOLS.PSU.designation === 'G', 'PSU symbol is in the registry with tag G');
ok(lesson08.slides.some((sl) => sl.widget?.type === 'symbolguide' && sl.widget.symbols.includes('PSU')), 'PSU symbol is taught on a symbolguide slide');

console.log(`
${checks} checks, ${fails} failed`);
if (fails) process.exit(1);
