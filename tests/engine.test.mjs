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
console.log(fails ? `\n${fails} FAILED` : '\nALL ENGINE TESTS PASSED');
process.exit(fails ? 1 : 0);
