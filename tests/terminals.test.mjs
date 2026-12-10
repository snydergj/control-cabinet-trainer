// Tests for src/engine/terminals.js (lesson 4 helpers) and the lesson 4 widgets and Build numbers.
import { stripNodes, stripMatches, jumpersFor, chainNumbers, judgeTorque, nmToLbIn } from '../src/engine/terminals.js';
import { validateWidget } from '../src/content/widgetTypes.js';
import lesson from '../src/content/lessons/lesson-04.js';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } else console.log('PASS ' + m); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
ok(eq(stripNodes(4, []), [[1], [2], [3], [4]]), 'no jumpers: every terminal is its own node');
ok(eq(stripNodes(5, [3]), [[1], [2], [3, 4], [5]]), 'jumper 3 joins terminals 3 and 4');
ok(eq(stripNodes(8, [5, 6, 7]), [[1], [2], [3], [4], [5, 6, 7, 8]]), 'three jumpers join four terminals into one node');
ok(stripMatches(8, [5, 6, 7], [[5, 6, 7, 8]]) && !stripMatches(8, [4, 5, 6, 7], [[5, 6, 7, 8]]) && !stripMatches(8, [5, 6], [[5, 6, 7, 8]]), 'goal is met only by exactly the drawn jumpers');
ok(eq(jumpersFor([[5, 6, 7, 8], [2, 3]]), [5, 6, 7, 2]), 'jumpers for a goal');
const chain = [{ tag: 'F1' }, { tag: 'X1:1', pass: true }, { tag: 'S1' }, { tag: 'X1:2', pass: true }, { tag: 'S2' }, { tag: 'K1' }];
ok(eq(chainNumbers(chain), ['+24V', '1', '1', '2', '2', '3', '0V']), 'node-based numbers: a terminal block keeps the number, a device starts the next one');
ok(eq(chainNumbers([{ tag: 'F1' }, { tag: 'K1' }], { from: 'L1', to: 'X2' }), ['L1', '1', 'X2']), 'rail names are kept at each end');
ok(eq(chainNumbers([]), ['+24V']), 'an empty chain is just the left rail');
ok(judgeTorque(0.2, 0.5) === 'loose' && judgeTorque(0.5, 0.5) === 'right' && judgeTorque(0.58, 0.5) === 'right' && judgeTorque(1.2, 0.5) === 'tight' && judgeTorque(NaN, 0.5) === 'invalid' && judgeTorque(0.5, 0) === 'invalid', 'torque judged against the label value');
ok(Math.abs(nmToLbIn(0.5) - 4.43) < 0.01, '0.5 N·m is about 4.4 lb-in');
// widget validation catches bad configs
ok(validateWidget({ type: 'tstrip', count: 8, goal: [[5, 7]] }).length > 0, 'tstrip rejects a goal that is not neighbouring terminals');
ok(validateWidget({ type: 'wirenum', chain: [{ tag: 'F1' }, { tag: 'S1' }, { tag: 'S2' }, { tag: 'S3' }, { tag: 'S4' }, { tag: 'K1' }], numbers: ['1', '2'] }).length > 0, 'wirenum rejects a number list that misses a node');
ok(validateWidget({ type: 'torque', target: 0.5, values: [0.5] }).length > 0, 'torque needs 3+ values');
// the lesson's widgets and Build agree with the engine
const wn = lesson.slides.find((s) => s.widget && s.widget.type === 'wirenum').widget;
const nums = chainNumbers(wn.chain, { from: wn.from, to: wn.to });
ok(nums.includes('3') && nums[2] === nums[1], 'lesson 4 wire-number widget: both sides of X1:1 share a number');
const b = lesson.build.solution;
const station = chainNumbers([{ tag: 'F1' }, { tag: 'X1:1', pass: true }, { tag: 'S1' }, { tag: 'X1:2', pass: true }, { tag: 'S2' }, { tag: 'X1:3', pass: true }, { tag: 'K1' }]);
ok(b.n1 === station[2] && b.n2 === station[4] && b.n3 === station[6] && b.n0 === station[7], 'lesson 4 Build: wire numbers match the node-numbering engine');
console.log(`\n${n} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
