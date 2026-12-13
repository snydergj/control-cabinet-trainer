// Tests for src/engine/grounding.js (lesson 5 helpers) and the lesson 5 widgets and Build.
import { faultLoop, BOND_PARTS, BOND_IDS, bondState, controlState } from '../src/engine/grounding.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import lesson from '../src/content/lessons/lesson-05.js';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } else console.log('PASS ' + m); };
const near = (a, b, t = 0.01) => Math.abs(a - b) <= t;

// ---- the fault loop: Ohm's law on a ground fault (example values) ----
const good = faultLoop({ volts: 120, rLine: 0.2, rPath: 0.2, fuseAmps: 15 });
ok(good.ok && near(good.amps, 300) && good.clears === 'fast' && near(good.touchVolts, 60), 'good bond: 120 V / 0.4 ohm = 300 A, 20 x the fuse, opens fast');
const loose = faultLoop({ volts: 120, rLine: 0.2, rPath: 2, fuseAmps: 15 });
ok(loose.clears === 'slow' && near(loose.amps, 54.55), 'a 2 ohm joint: about 55 A, the fuse opens slowly');
const paint = faultLoop({ volts: 120, rLine: 0.2, rPath: 10, fuseAmps: 15 });
ok(paint.clears === 'never' && near(paint.amps, 11.76) && paint.touchVolts > 110, 'a 10 ohm painted joint: about 12 A, below the fuse rating, the box stays near full voltage');
const rod = faultLoop({ volts: 120, rLine: 0.2, rPath: 25, fuseAmps: 15 });
ok(rod.clears === 'never' && near(rod.amps, 4.76), 'a ground rod only (25 ohm example): about 5 A, the fuse never opens');
const none = faultLoop({ volts: 120, rLine: 0.2, rPath: null, fuseAmps: 15, rBody: 1000 });
ok(none.clears === 'never' && none.amps === 0 && none.touchVolts === 120 && near(none.bodyMa, 119.98, 0.05), 'no fault path: the box sits at full voltage and a person carries about 120 mA');
ok(faultLoop({ volts: 120, rLine: 0.2, rPath: 0.2, fuseAmps: 15 }).amps > faultLoop({ volts: 120, rLine: 0.2, rPath: 0.5, fuseAmps: 15 }).amps, 'more resistance in the path means less fault current');
ok(!faultLoop({ volts: 0 }).ok && !faultLoop({ fuseAmps: -1 }).ok && !faultLoop({ rPath: -2 }).ok, 'bad inputs are rejected');

// ---- the bond map ----
ok(BOND_IDS.every((id) => BOND_PARTS[id].methods.filter((m) => m.good).length === 1), 'every bond-map part has exactly one good method');
ok(bondState(['backplate', 'rail'], { backplate: 'jumper', rail: 'screws' }).all, 'backplate jumper + rail screws: both grounded');
const broken = bondState(['backplate', 'rail'], { backplate: 'paint', rail: 'screws' });
ok(!broken.grounded.backplate && !broken.grounded.rail && broken.bad.includes('backplate'), 'a painted backplate also cuts off the rail mounted on it');
ok(!bondState(['enclosure', 'door'], { enclosure: 'stud', door: 'hinge' }).grounded.door, 'hinges are not a bond');
ok(bondState(['door'], { door: 'strap' }).grounded.door, 'a part whose parent is not on the map counts its parent as bonded');
ok(!bondState(['motor'], { motor: 'rod' }).all && bondState(['motor'], { motor: 'egc' }).all, 'a motor needs its ground wire, not a rod');

// ---- the control transformer: which side is bonded ----
ok(controlState({ start: true }).coil && controlState({ coilPrev: true }).coil && !controlState({ coilPrev: true, stop: true }).coil, 'normal Start/Stop with a seal-in');
for (const f of ['1', '2', '3']) {
  const r = controlState({ bond: 'X2', faults: [f], coilPrev: true });
  ok(r.blew && !r.fuseOk && !r.coil, `X2 bonded: a ground fault on wire ${f} blows F1 and drops K1`);
}
const hidden = controlState({ bond: 'none', faults: ['3'] });
ok(!hidden.blew && hidden.fuseOk && !hidden.coil, 'no bond: the first fault is hidden');
const second = controlState({ bond: 'none', faults: ['1', '3'], stop: true });
ok(second.coil, 'no bond: a second fault feeds the coil around Stop and Start');
const x1 = controlState({ bond: 'X1', faults: ['3'] });
ok(x1.coil && x1.fuseOk, 'X1 bonded: a fault on wire 3 starts the machine by itself');
ok(controlState({ bond: 'X1', faults: ['3'], stop: true }).coil, 'X1 bonded: Stop cannot stop it');
ok(!controlState({ bond: 'X2', faults: [], fuseOk: false, start: true }).coil, 'a blown fuse stays blown until it is replaced');

// ---- widget validation ----
ok(validateWidget({ type: 'faultloop', paths: [{ id: 'a', label: 'A', ohms: 0.2 }] }).length > 0, 'faultloop needs at least two paths');
ok(validateWidget({ type: 'faultloop', paths: [{ id: 'a', label: 'A', ohms: 0.2 }, { id: 'b', label: 'B', ohms: 0.3 }], challenge: { need: ['never'], text: 't', doneText: 'd' } }).length > 0, 'faultloop rejects a challenge no path can meet');
ok(validateWidget({ type: 'bondmap', parts: ['lid'] }).length > 0, 'bondmap rejects an unknown part');
ok(validateWidget({ type: 'x2bond', bonds: ['X3'] }).length > 0, 'x2bond rejects an unknown bond');

// ---- the lesson's widgets and Build agree with the engine ----
const fl = lesson.slides.find((s) => s.id === 'fault-path').widget;
const outcomes = fl.paths.map((p) => faultLoop({ ...fl, rPath: p.ohms }).clears);
ok(outcomes.includes('fast') && outcomes.includes('slow') && outcomes.includes('never'), 'lesson 5 fault-path widget shows a fast, a slow and a never case');
const q2 = lesson.quiz.questions.find((q) => q.id === 'Q2');
ok(q2.calc === 'ohms' && q2.opts.find((o) => o.ok).text.startsWith(String(Math.round(faultLoop({ volts: 120, rLine: 0.2, rPath: 0.2 }).amps))), 'lesson 5 Quiz Q2 answer matches the fault-loop maths and embeds the ohms calculator');
const b = lesson.build.solution;
const methodFor = { backplate: b.backplate, door: b.door, motor: b.motor };
ok(Object.entries(methodFor).every(([p, m]) => BOND_PARTS[p].methods.find((x) => x.id === m).good), 'lesson 5 Build: the backplate, door and motor answers are the good bond methods');
const bond = b.x2 === 'x2' ? 'X2' : b.x2 === 'x1' ? 'X1' : 'none';
ok(controlState({ bond, faults: ['2'], coilPrev: true }).blew, 'lesson 5 Build: the chosen X2 bond makes a ground fault blow F1');
ok(lesson.slides.length >= 12 && lesson.slides.length <= 20 && lesson.slides.every((s) => s.widget), `lesson 5 has ${lesson.slides.length} slides, every one with a widget`);
console.log(`\n${n} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
