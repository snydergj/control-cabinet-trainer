// Unit tests for Lesson 9: PLC inputs (pure logic + lesson structure + Build + symbol).
// Usage: node tests/plcInputs.test.mjs
import {
  PLC_RACK_MODULES, SCAN_STEPS, stepScan, DISCRETE_DEVICES, evalDiscreteSignal,
  evalInputCircuit, evalSinkSource, INPUT_POINTS, TROUBLESHOOT_CASES, evalSafetyStop,
} from '../src/engine/plcInputs.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import { grade } from '../src/engine/minibuild.js';
import { SYMBOLS } from '../src/content/symbols.js';
import lesson09 from '../src/content/lessons/lesson-09.js';

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } else { console.log('PASS ' + m); } };

ok(PLC_RACK_MODULES.length === 4, 'PLC rack has 4 core modules (G1, CPU, IN, OUT)');
ok(SCAN_STEPS.map((s) => s.id).join(',') === 'read,solve,write', 'scan cycle order is read, solve, write');

// Scan cycle step-through
let sc = { step: 2, fieldPressed: true, inputBit: 0, logicOut: 0, outputOn: false, scans: 0 };
sc = stepScan(sc);
ok(sc.step === 0 && sc.inputBit === 1 && !sc.outputOn, 'step 1 (read) updates input table without changing physical output yet');
sc = stepScan(sc);
ok(sc.step === 1 && sc.logicOut === 1 && !sc.outputOn, 'step 2 (solve) solves logic into output table');
sc = stepScan(sc);
ok(sc.step === 2 && sc.outputOn && sc.scans === 1, 'step 3 (write) turns on physical output and increments scan count');

// Discrete signals
ok(DISCRETE_DEVICES.length === 4, '4 discrete example devices defined');
ok(evalDiscreteSignal(false).volts === 0 && evalDiscreteSignal(false).bit === 0, 'open contact gives 0 V and bit 0');
ok(evalDiscreteSignal(true).volts === 24 && evalDiscreteSignal(true).bit === 1, 'closed contact gives 24 V and bit 1');

// Input circuit + COM + wire-break
ok(evalInputCircuit({ supplyOn: true, switchClosed: true, comConnected: true }).ledOn, 'complete loop lights LED and sets bit 1');
ok(!evalInputCircuit({ supplyOn: true, switchClosed: true, comConnected: false }).ledOn, 'missing COM keeps LED off even when switch is closed');
ok(evalInputCircuit({ supplyOn: true, switchClosed: true, comConnected: false }).fault === 'no-com', 'missing COM reports no-com fault');
ok(evalInputCircuit({ supplyOn: true, switchClosed: true, comConnected: true, wireBroken: true, contactType: 'NC' }).plcBit === 0, 'broken wire on NC Stop drops bit to 0 (fail-safe)');

// Sinking vs sourcing
ok(evalSinkSource({ sensorType: 'pnp', comTie: '0v', targetPresent: true }).ledOn, 'PNP sourcing sensor + sinking input (COM 0 V) lights LED');
ok(!evalSinkSource({ sensorType: 'pnp', comTie: '24v', targetPresent: true }).compatible, 'PNP sensor + sourcing input (COM +24 V) is a mismatch');
ok(evalSinkSource({ sensorType: 'npn', comTie: '24v', targetPresent: true }).ledOn, 'NPN sinking sensor + sourcing input (COM +24 V) lights LED');
ok(!evalSinkSource({ sensorType: 'npn', comTie: '0v', targetPresent: true }).compatible, 'NPN sensor + sinking input (COM 0 V) is a mismatch');
ok(evalSinkSource({ sensorType: 'pnp', comTie: '0v', targetPresent: true, blueOpen: true }).status === 'fault', 'open blue (0 V) wire faults 3-wire sensor');
ok(evalSinkSource({ sensorType: 'pnp', comTie: '0v', targetPresent: true, swappedPower: true }).status === 'fault', 'swapped brown/blue polarity faults 3-wire sensor');

// Addressing & troubleshooting
ok(INPUT_POINTS.length === 4 && INPUT_POINTS[0].point === 0, 'input points start at point 0');
ok(TROUBLESHOOT_CASES.length === 3, '3 LED troubleshooting cases defined');
ok(TROUBLESHOOT_CASES.find((c) => c.id === 'plc-stop').correctSide === 'plc', 'lit LED points to PLC/output side');
ok(TROUBLESHOOT_CASES.find((c) => c.id === 'missing-com').correctSide === 'field', 'dark LED with missing COM points to field side');

// Safety boundary
ok(!evalSafetyStop({ mode: 'hardwired', estopPressed: true, cpuFrozen: true }).motorPower, 'hardwired safety relay drops motor power even if PLC CPU is frozen');
ok(evalSafetyStop({ mode: 'plc-only', estopPressed: true, cpuFrozen: true }).motorPower, 'PLC-only E-stop fails dangerously if CPU is frozen');

// Widget validation
ok(validateWidget({ type: 'plcbench', mode: 'bogus' }, lesson09).length > 0, 'plcbench rejects unknown mode');
ok(validateWidget({ type: 'inputwirebench', mode: 'bogus' }, lesson09).length > 0, 'inputwirebench rejects unknown mode');
ok(validateWidget({ type: 'sinksourcebench', mode: 'bogus' }, lesson09).length > 0, 'sinksourcebench rejects unknown mode');
ok(validateWidget({ type: 'inputdiagbench', mode: 'bogus' }, lesson09).length > 0, 'inputdiagbench rejects unknown mode');

// Lesson 9 structure, Quiz, Build, Symbol
ok(lesson09.quiz.questions.length === 8 && lesson09.quiz.passMark === 7, 'lesson 9 has an 8 question Quiz with 7 to pass');
ok(lesson09.slides.length === 14 && lesson09.slides.every((s) => !!s.widget), 'lesson 9 has 14 slides, every one with a widget');
ok(grade(lesson09.build, lesson09.build.solution).allOk, 'lesson 9 Build: solution passes every check');
ok(!grade(lesson09.build, { ...lesson09.build.solution, 'com-tie': '24v' }).allOk, 'lesson 9 Build: mismatched COM tie fails');
ok(!grade(lesson09.build, { ...lesson09.build.solution, 'stop-contact': 'no' }).allOk, 'lesson 9 Build: NO Stop contact fails');
ok(SYMBOLS.SENSOR && SYMBOLS.SENSOR.designation === 'B', 'SENSOR symbol is in the registry with tag B');
ok(lesson09.slides.some((s) => s.widget && s.widget.type === 'symbolguide' && s.widget.symbols.includes('SENSOR')), 'SENSOR symbol is taught on a symbolguide slide');

console.log(`
${checks} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
