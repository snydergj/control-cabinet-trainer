// Unit tests for the hardwired-rung solver used by the lesson widgets.
import { solve, validateRungs, parseToken, tagsOf } from '../src/engine/rungs.js';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } else console.log('PASS ' + m); };

const three = [{ logic: ['NC:ESTOP', 'NC:STOP', { or: [['NO:START'], ['K:K1']] }, 'NC:OL'], coil: 'K1' }];
ok(validateRungs(three).length === 0, 'three-wire rung validates');
ok(parseToken('NC:STOP').kind === 'NC' && parseToken('nope') === null, 'token parser');
ok(tagsOf(three).devices.has('START') && tagsOf(three).written.has('K1'), 'tagsOf lists devices and coils');
const run = (st) => solve(three, st);
let r = run({ dev: {}, cut: {} });
ok(!r.coils.K1, 'idle: coil off');
r = run({ dev: { START: true }, cut: {} });
ok(r.coils.K1, 'Start pressed: coil on');
let prev = r.coils;
r = run({ dev: {}, cut: {}, prev });
ok(r.coils.K1, 'Start released: seal-in holds the coil on');
r = run({ dev: { STOP: true }, cut: {}, prev: r.coils });
ok(!r.coils.K1, 'Stop pressed: coil drops');
r = run({ dev: {}, cut: {}, prev: r.coils });
ok(!r.coils.K1, 'Stop released: coil stays off (no restart)');
r = run({ dev: { START: true }, cut: {} }); prev = r.coils;
r = run({ dev: { ESTOP: true }, cut: {}, prev });
ok(!r.coils.K1, 'E-stop latched: coil drops');
r = run({ dev: { START: true, ESTOP: true }, cut: {} });
ok(!r.coils.K1, 'E-stop wins even if Start is held');
r = run({ dev: { START: true }, cut: {} }); prev = r.coils;
r = run({ dev: {}, cut: { STOP: true }, prev });
ok(!r.coils.K1, 'NC Stop with a cut wire: coil drops (fails safe)');
r = run({ dev: { START: true }, cut: { STOP: true } });
ok(!r.coils.K1, 'NC Stop with a cut wire: machine cannot start');
r = run({ dev: { START: true }, cut: {} }); prev = r.coils;
r = run({ dev: { OL: true }, cut: {}, prev });
ok(!r.coils.K1, 'overload tripped (NC contact opens): coil drops');
r = run({ dev: { START: true }, cut: {}, supply: false });
ok(!r.coils.K1, 'no control supply: coil off');

// NO-stop design with a relay: cutting the wire is DANGEROUS
const noStop = [
  { logic: ['NO:STOP'], coil: 'CR1' },
  { logic: ['KB:CR1', { or: [['NO:START'], ['K:K1']] }], coil: 'K1' },
];
ok(validateRungs(noStop).length === 0, 'NO-stop + relay rungs validate');
r = solve(noStop, { dev: { START: true }, cut: {} }); prev = r.coils;
ok(r.coils.K1 && !r.coils.CR1, 'NO stop: start works');
r = solve(noStop, { dev: { STOP: true }, cut: {}, prev });
ok(!r.coils.K1 && r.coils.CR1, 'NO stop: pressing Stop drops the motor coil');
r = solve(noStop, { dev: { START: true }, cut: { STOP: true } }); prev = r.coils;
r = solve(noStop, { dev: { STOP: true }, cut: { STOP: true }, prev });
ok(r.coils.K1, 'NO stop with a cut wire: Stop does nothing, machine keeps running (not fail-safe)');
ok(validateRungs([{ logic: ['K:ZZ'], coil: 'A' }]).some((e) => /no rung drives/.test(e)), 'validator catches a K contact with no coil');
ok(validateRungs([{ logic: ['XIC:A'], coil: 'A' }]).length === 1, 'validator catches PLC tokens (XIC) in a hardwired rung');
console.log(`\n${n} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
