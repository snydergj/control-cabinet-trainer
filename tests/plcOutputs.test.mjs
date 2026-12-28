// Unit tests for Lesson 10: PLC outputs (pure logic + lesson structure + Build).
// Usage: node tests/plcOutputs.test.mjs
import {
  SCAN_STEPS, stepOutputScan, OUTPUT_MODULE_PARTS, OUTPUT_TYPES, evalOutputType, evalTransistorOutput,
  evalOutputGroup, EXAMPLE_RATINGS, evalOutputLoad, evalGroupLoad, suggestOutputFuse, evalOutputFuse,
  evalLampCircuit, evalInductiveTurnOff, evalInterposing, OUTPUT_TROUBLE_CASES, evalOutputSafety,
} from '../src/engine/plcOutputs.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import { grade } from '../src/engine/minibuild.js';
import lesson10 from '../src/content/lessons/lesson-10.js';

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } else { console.log('PASS ' + m); } };

ok(SCAN_STEPS.map((s) => s.id).join(',') === 'read,solve,write', 'scan order is read, solve, write');
let sc = { step: 1, startBit: true, logicOut: 0, outputOn: false, scans: 0 };
sc = stepOutputScan(sc); ok(sc.step === 2 && !sc.outputOn, 'write step with no solved result leaves output off');
sc = stepOutputScan(sc); ok(sc.step === 0, 'next step is read');
sc = stepOutputScan(sc); ok(sc.step === 1 && sc.logicOut === 1 && !sc.outputOn, 'solve sets output table but not the physical output');
sc = stepOutputScan(sc); ok(sc.step === 2 && sc.outputOn, 'write turns the physical output on');

ok(OUTPUT_MODULE_PARTS.length === 5, '5 output module parts');
ok(Object.keys(OUTPUT_TYPES).length === 3, '3 output types');
ok(evalOutputType({ type: 'relay', loadKind: 'ac', commandOn: true }).loadOn, 'relay output switches an AC load');
ok(evalOutputType({ type: 'relay', loadKind: 'dc', commandOn: true }).loadOn, 'relay output switches a DC load');
ok(evalOutputType({ type: 'transistor', loadKind: 'ac', commandOn: true }).status === 'wrong-supply', 'transistor output rejects an AC load');
ok(evalOutputType({ type: 'transistor', loadKind: 'dc', commandOn: true }).loadOn, 'transistor output switches a DC load');
ok(evalOutputType({ type: 'triac', loadKind: 'dc', commandOn: false }).stuck, 'triac output on DC can stay stuck on');
ok(!evalOutputType({ type: 'triac', loadKind: 'ac', commandOn: false }).loadOn, 'triac output turns off an AC load');

ok(evalTransistorOutput({ kind: 'sourcing', commandOn: true }).loadOn, 'sourcing output with load to 0 V turns load on');
ok(evalTransistorOutput({ kind: 'sourcing', commandOn: true, loadTo: '24v' }).status === 'wrong-side', 'sourcing output with load to +24 V is wrong');
ok(evalTransistorOutput({ kind: 'sinking', commandOn: true }).loadOn, 'sinking output with load fed from +24 V turns load on');
ok(evalTransistorOutput({ kind: 'sinking', commandOn: true, loadTo: '0v' }).status === 'wrong-side', 'sinking output with load to 0 V is wrong');
ok(!evalTransistorOutput({ kind: 'sourcing', commandOn: true, comOk: false }).loadOn, 'open COM stops the output');

ok(evalOutputGroup({ comOk: true, commands: [true, false, true] }).join() === 'true,false,true', 'group follows commands with COM');
ok(evalOutputGroup({ comOk: false, commands: [true, true, true] }).every((x) => !x), 'open COM turns off every load in the group');

ok(EXAMPLE_RATINGS.perPoint === 0.5, 'example per-point rating is 0.5 A');
ok(evalOutputLoad({ loadAmps: 0.02 }).ok, 'small lamp fits');
ok(evalOutputLoad({ loadAmps: 0.9 }).status === 'over-running', '0.9 A load exceeds 0.5 A rating');
ok(evalOutputLoad({ loadAmps: 0.2, inrushAmps: 1.6 }).status === 'over-inrush', 'inrush above rating is flagged');
ok(!evalGroupLoad({ loads: [0.5, 0.5, 0.5, 0.5, 0.5] }).ok, 'group total above 2.0 A fails');
ok(evalGroupLoad({ loads: [0.5, 0.5] }).total === 1, 'group total adds loads');
ok(suggestOutputFuse({ loadAmps: 0.02 }) === 0.1, 'lamp suggests a small fuse');
ok(suggestOutputFuse({ loadAmps: 0.9 }) === null, 'oversized load has no fitting fuse');

ok(evalOutputFuse({ fuse: 'ok', shorted: true }).status === 'fuse-blown' && !evalOutputFuse({ fuse: 'ok', shorted: true }).outputDamaged, 'fuse protects output on a short');
ok(evalOutputFuse({ fuse: 'none', shorted: true }).outputDamaged, 'short with no fuse damages the output');

ok(evalLampCircuit({ commandOn: true }).lampOn, 'healthy lamp circuit lights');
ok(evalLampCircuit({ commandOn: true, fuseOk: false }).ledOn && !evalLampCircuit({ commandOn: true, fuseOk: false }).lampOn, 'blown fuse: LED on, lamp off');

ok(evalInductiveTurnOff({ loadKind: 'lamp' }).spike === 'none', 'lamp makes no spike');
ok(evalInductiveTurnOff({ loadKind: 'inductive' }).spike === 'high', 'coil with no suppressor makes a high spike');
ok(evalInductiveTurnOff({ loadKind: 'inductive', suppressor: 'diode', supply: 'dc' }).spike === 'clamped', 'flyback diode clamps a DC coil spike');
ok(evalInductiveTurnOff({ loadKind: 'inductive', suppressor: 'diode-reversed', supply: 'dc' }).spike === 'short', 'reversed diode acts as a short');
ok(evalInductiveTurnOff({ loadKind: 'inductive', suppressor: 'diode', supply: 'ac' }).spike === 'short', 'plain diode on AC coil acts as a short');

ok(!evalInterposing({ useRelay: false }).ok, '1.2 A coil direct overloads the output');
ok(evalInterposing({ useRelay: true }).ok && evalInterposing({ useRelay: true }).outputAmps < 0.5, 'interposing relay keeps output current small');

ok(OUTPUT_TROUBLE_CASES.length === 3, '3 output LED cases');
ok(OUTPUT_TROUBLE_CASES.find((c) => c.id === 'blown-fuse').correctSide === 'field', 'LED on, lamp off points to field side');
ok(OUTPUT_TROUBLE_CASES.find((c) => c.id === 'program').correctSide === 'plc', 'LED off points to PLC side');

ok(!evalOutputSafety({ mode: 'safety-relay', estopPressed: true, outputStuckOn: true }).motorPower, 'safety relay removes power even with output stuck on');
ok(evalOutputSafety({ mode: 'plc-only', estopPressed: true, outputStuckOn: true }).motorPower, 'PLC-only stop fails when output is stuck on');

for (const [type, mode] of [['outbench', 'bogus'], ['outwirebench', 'bogus'], ['outpowerbench', 'bogus'], ['outloadbench', 'bogus'], ['outdiagbench', 'bogus']]) {
  ok(validateWidget({ type, mode }, lesson10).length > 0, type + ' rejects unknown mode');
}

ok(lesson10.quiz.questions.length === 8 && lesson10.quiz.passMark === 7, 'lesson 10 has an 8 question Quiz with 7 to pass');
ok(lesson10.slides.length >= 12 && lesson10.slides.length <= 20, 'lesson 10 has 12 to 20 slides');
ok(lesson10.slides.filter((s) => s.widget).length / lesson10.slides.length >= 0.7, 'widget on at least 70% of slides');
ok(lesson10.slides[0].type === 'intro' && lesson10.slides[lesson10.slides.length - 1].type === 'recap', 'intro first, recap last');
ok(lesson10.slides.some((s) => s.calc === 'ohms'), 'lesson 10 embeds the ohms calculator');
ok(grade(lesson10.build, lesson10.build.solution).allOk, 'lesson 10 Build: solution passes every check');
ok(!grade(lesson10.build, { ...lesson10.build.solution, 'o1-coil': 'direct' }).allOk, 'lesson 10 Build: direct big coil fails');
ok(!grade(lesson10.build, { ...lesson10.build.solution, suppress: 'diode-rev' }).allOk, 'lesson 10 Build: reversed diode fails');
ok(!grade(lesson10.build, { ...lesson10.build.solution, safety: 'plc' }).allOk, 'lesson 10 Build: PLC-only safety fails');

console.log('\n' + checks + ' checks, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
