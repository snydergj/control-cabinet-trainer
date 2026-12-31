// Unit tests for Lesson 11: sensors (pure logic + lesson structure + Build).
import {
  TARGETS, detectTarget, sensorWireNumbers, CABLE_WIRES, sensorCircuit,
  SENSOR_FAULTS, evalSensorSafety,
} from '../src/engine/sensors.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import { grade } from '../src/engine/minibuild.js';
import { GLOSSARY } from '../src/content/glossary.js';
import { termIdsIn, lessonTexts } from '../src/content/text.js';
import lesson from '../src/content/lessons/lesson-11.js';

let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };

ok(detectTarget({ type: 'inductive', target: 'steel', distance: 2 }).detected, 'inductive detects close steel');
ok(!detectTarget({ type: 'inductive', target: 'cardboard', distance: 2 }).detected, 'inductive ignores cardboard');
ok(detectTarget({ type: 'inductive', target: 'steel', distance: 6 }).detected, 'steel detected at example 6 mm');
ok(!detectTarget({ type: 'inductive', target: 'aluminum', distance: 6 }).detected, 'aluminum missed at example 6 mm');
for (const type of ['inductive', 'throughbeam', 'retro', 'diffuse']) {
  ok(!detectTarget({ type, present: false }).detected, type + ': absent target is not detected');
  ok(detectTarget({ type, target: 'cardboard', present: true, distance: 2 }).detected === (type !== 'inductive'), type + ': cardboard response');
}
ok(detectTarget({ type: 'throughbeam', present: false, misaligned: true }).fault, 'misalignment causes false detection');
ok(detectTarget({ type: 'retro', present: false, dirty: true }).fault, 'dirty retro lens causes false detection');
ok(!detectTarget({ type: 'diffuse', target: 'black', distance: 60 }).detected, 'diffuse misses dark target at example 60 mm');
ok(detectTarget({ type: 'diffuse', target: 'cardboard', distance: 60 }).detected, 'diffuse sees light cardboard at example 60 mm');
ok(Object.keys(TARGETS).length === 5, 'five example targets');

const n = sensorWireNumbers();
ok(n.supply === '+24V' && n.feed === '1' && n.signalSensor === '2' && n.signalPlc === '2' && n.common === '0V', 'node-based wire numbers across fuse, sensor and terminal');
ok(CABLE_WIRES.brown.pin === 1 && CABLE_WIRES.white.pin === 2 && CABLE_WIRES.blue.pin === 3 && CABLE_WIRES.black.pin === 4, 'common M12 pin mapping');

for (const kind of ['pnp', 'npn']) {
  for (const com of ['0v', '24v']) {
    const r = sensorCircuit({ kind, com, detected: true });
    const expected = (kind === 'pnp' && com === '0v') || (kind === 'npn' && com === '24v');
    ok(r.inputOn === expected, kind + ' with common ' + com);
  }
  ok(!sensorCircuit({ kind, detected: false }).inputOn, kind + ' NO is off at rest');
  ok(sensorCircuit({ kind, logic: 'NC', detected: false }).inputOn, kind + ' NC is on at rest');
  ok(!sensorCircuit({ kind, logic: 'NC', detected: true }).inputOn, kind + ' NC turns off with target');
  for (const f of ['supplyOn', 'fuseOk', 'brownOk', 'blueOk', 'connectorOk', 'signalOk']) {
    ok(!sensorCircuit({ kind, detected: true, [f]: false }).inputOn, kind + ': ' + f + ' false turns input off');
  }
  ok(!sensorCircuit({ kind, detected: true, comOpen: true }).inputOn, kind + ': open common');
  ok(sensorCircuit({ kind, detected: true, reversed: true }).status === 'fault', kind + ': reversed power is a fault');
}
const cut = sensorCircuit({ detected: true, signalOk: false });
ok(cut.outputOn && !cut.inputOn, 'cut signal leaves sensor output on but PLC input off');
for (const [id, c] of Object.entries(SENSOR_FAULTS)) {
  const r = sensorCircuit({ detected: true, ...c.state });
  ok(r.inputOn === (id === 'healthy'), 'diagnostic case ' + id);
}
ok(!evalSensorSafety({ certified: true, personPresent: true, sensorFailed: true }).motion, 'certified safety stops motion');
ok(evalSensorSafety({ certified: false, personPresent: true, sensorFailed: true }).unsafe, 'failed standard sensor can leave unsafe motion');

for (const type of ['sensordetect', 'sensorwire', 'sensordiag']) {
  ok(validateWidget({ type, mode: 'bogus' }, lesson).length > 0, type + ' rejects unknown mode');
}
ok(lesson.slides.length >= 12 && lesson.slides.length <= 20, '12 to 20 slides');
ok(lesson.slides[0].type === 'intro' && lesson.slides.at(-1).type === 'recap', 'intro first and recap last');
ok(lesson.slides.filter((s) => s.widget).length / lesson.slides.length >= 0.7, 'widgets on at least 70% of slides');
const guide = lesson.slides.findIndex((s) => s.widget?.type === 'symbolguide');
ok(guide >= 0 && lesson.slides.every((s, i) => !s.symbol || i > guide), 'symbols are taught before slides use them');
ok(lesson.quiz.questions.length === 8 && lesson.quiz.passMark === 7, 'Quiz has 8 questions, 7 to pass');

const ids = new Set(GLOSSARY.map((g) => g.id));
const walk = (v) => {
  if (typeof v === 'string') { for (const id of termIdsIn(v)) ok(ids.has(id), 'glossary link ' + id + ' resolves'); }
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk);
};
walk(lesson);
ok(lessonTexts(lesson).length > 0, 'lesson has text');

ok(grade(lesson.build, lesson.build.solution).allOk, 'Build solution passes');
for (const slot of lesson.build.task.slots) {
  for (const o of slot.options) {
    if (o.value === lesson.build.solution[slot.id]) continue;
    ok(!grade(lesson.build, { ...lesson.build.solution, [slot.id]: o.value }).allOk, 'Build rejects ' + slot.id + '=' + o.value);
  }
}

console.log(checks + ' checks, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
