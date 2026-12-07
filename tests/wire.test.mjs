// Tests for src/engine/wire.js (lesson 3 helpers) and the lesson 3 Build numbers.
import { awgDiameterMm, ohmsPer1000ft, heatRatio, heatState, runDrop, thinnestThatFits, judgeStrip, bendResult } from '../src/engine/wire.js';
import { CALCS } from '../src/content/calcs.js';
import lesson from '../src/content/lessons/lesson-03.js';
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } else console.log('PASS ' + m); };
const near = (a, b, t) => Math.abs(a - b) <= t;
ok(awgDiameterMm(10) > awgDiameterMm(14) && awgDiameterMm(14) > awgDiameterMm(22), 'a bigger AWG number is a thinner wire');
ok(near(awgDiameterMm(14), 1.63, 0.02) && near(ohmsPer1000ft(14), 2.53, 0.03), '14 AWG is about 1.63 mm and 2.5 ohms per 1000 ft (gauge formula)');
ok(near(awgDiameterMm(11) / awgDiameterMm(14), Math.SQRT2, 0.02), 'three steps down roughly doubles the copper area');
ok(heatState(heatRatio(18, 5)) !== 'hot' && heatState(heatRatio(18, 20)) === 'hot', 'heat model: 18 AWG is fine at 5 A and too hot at 20 A');
ok(heatState(heatRatio(12, 20)) !== 'hot', 'heat model: a thicker wire fixes 20 A');
ok(heatState(-1) === 'invalid' && heatState(0.2) === 'cool' && heatState(0.8) === 'warm' && heatState(1.2) === 'hot', 'heat states');
const r18 = runDrop({ volts: 24, amps: 2, feet: 50, awg: 18 });
ok(r18.ok && near(r18.drop, 1.28, 0.02) && r18.big, '24 V, 2 A, 50 ft on 18 AWG drops about 1.28 V (over 3 %)');
const c = CALCS.vdrop.compute({ volts: 24, amps: 2, feet: 50, awg: 18, circuit: '2' });
ok(near(c.outputs[0].value, r18.drop, 1e-9), 'runDrop uses the shared vdrop calculator maths');
ok(thinnestThatFits([18, 16, 14, 12], { volts: 24, amps: 2, feet: 50 }) === 14, '14 AWG is the thinnest that keeps the drop at 3 % or less');
ok(thinnestThatFits([22], { volts: 24, amps: 10, feet: 500 }) === null, 'no size fits returns null');
ok(!runDrop({ volts: 0, amps: 1, feet: 1, awg: 14 }).ok, 'invalid input is rejected');
ok(judgeStrip(4, 8) === 'short' && judgeStrip(8, 8) === 'right' && judgeStrip(9, 8) === 'right' && judgeStrip(14, 8) === 'long' && judgeStrip(NaN, 8) === 'invalid', 'strip length judged against the target');
ok(bendResult('solid', 6) === 'cracked' && bendResult('solid', 4) === 'stressed' && bendResult('solid', 1) === 'ok' && bendResult('stranded', 50) === 'ok', 'solid cracks, stranded does not');
// the Build's answers agree with the maths
ok(String(thinnestThatFits([18, 16, 14], { volts: 24, amps: 2, feet: 50 })) === lesson.build.solution.size, 'lesson 3 Build: size answer matches the maths');
ok(near(lesson.build.solution.drop18, r18.drop, 0.01), 'lesson 3 Build: 18 AWG drop answer matches the maths');
console.log(`\n${n} checks, ${fails} failed`);
process.exit(fails ? 1 : 0);
