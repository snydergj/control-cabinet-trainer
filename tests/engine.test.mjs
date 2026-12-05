// Rule-engine unit tests (no browser). Usage: node tests/engine.test.mjs
import { runChecks, wiringList } from '../src/engine/rules.js';
import { referenceBuild, variantBuild, fixedNodes } from '../src/data/scenario.js';

let fails = 0;
const ok = (c, msg) => { console.log((c ? 'PASS ' : 'FAIL ') + msg); if (!c) fails++; };
const ids = (r, sev) => r.findings.filter((f) => !sev || f.sev === sev).map((f) => f.id);
const show = (r) => r.findings.map((f) => `${f.sev}:${f.id}:${f.title}`).join(' | ');

const ref = runChecks(referenceBuild().nodes, referenceBuild().edges);
ok(ref.clean, 'reference build scores clean (' + ref.counts.correct + ' correct) ' + show(ref));

const expect = {
  'no-overload': ['R01'],
  'coil-480': ['R06'],
  'dc-coil': ['R06'],
  'estop-bypass': ['R07'],
  'no-seal-in': ['R08'],
  'no-xfmr-fuse': ['R10'],
  'no-ground': ['R11'],
  'wrong-taps': ['R09'],
};
for (const [k, want] of Object.entries(expect)) {
  const b = variantBuild(k); const r = runChecks(b.nodes, b.edges);
  ok(want.every((id) => ids(r).includes(id)) && !r.clean, `${k}: flags ${want.join(',')} -> ${show(r)}`);
}
const empty = runChecks(fixedNodes(), []);
ok(!empty.clean && ids(empty).includes('R14'), 'empty backplate is not clean: ' + show(empty));
const wl = wiringList(referenceBuild().nodes, referenceBuild().edges);
ok(wl.length === referenceBuild().edges.length && wl.some((r) => r.wire === 'X1'), 'wiring list has a row per wire with wire numbers (' + wl.length + ')');
// node-based wire numbers (style guide section 5): control nodes 1..5 in rung order, same number at both ends of a node
const nums = Object.fromEntries(wl.map((r) => [r.from + '>' + r.to, r.wire]));
const ctl = (a, b) => wl.find((r) => (r.from === a && r.to === b) || (r.from === b && r.to === a));
ok(ctl('F6:T', 'S1:11').wire === '1' && ctl('S1:12', 'S2:11').wire === '2' && ctl('S2:12', 'S3:13').wire === '3' && ctl('S3:14', 'K1:A1').wire === '4' && ctl('K1:A2', 'OL1:95').wire === '5', 'control wires are numbered 1-5 in rung order');
ok(ctl('K1:13', 'S3:13').wire === '3' && ctl('K1:14', 'S3:14').wire === '4', 'the seal-in contact shares the Start nodes (3 and 4)');
ok(wl.find((r) => r.from === 'T1:X1').wire === 'X1' && wl.find((r) => r.from === 'OL1:96').wire === 'X2', 'transformer secondary nodes are named X1 and X2');
const byNode = {}; let sameNodeOk = true;
for (const r of wl) { (byNode[r.wire] = byNode[r.wire] || []).push(r); }
ok(Object.keys(byNode).length < wl.length, 'several wires share a node number');
ok(['L1', 'L2', 'L3', 'PE'].every((n) => byNode[n]), 'L1 L2 L3 PE keep their names');
console.log(fails ? `\n${fails} FAILED` : '\nALL ENGINE TESTS PASSED');
process.exit(fails ? 1 : 0);
