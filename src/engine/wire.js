// Pure helpers for lesson 3 (wire, AWG and wire colour). No React, no DOM: a shared circuit playground can import them.
// Everything here is a formula or a training model. Nothing is copied from a code table (NEC, UL 508A or a maker's chart).
import { awgOhmsPerFoot, CALCS } from '../content/calcs.js';

// AWG geometry from the gauge formula: diameter in mils (thousandths of an inch) d = 5 * 92^((36 - n) / 39).
export const awgDiameterMils = (awg) => 5 * Math.pow(92, (36 - awg) / 39);
export const awgDiameterMm = (awg) => awgDiameterMils(awg) * 0.0254;
export const awgAreaMm2 = (awg) => (Math.PI / 4) * awgDiameterMm(awg) ** 2;
export const ohmsPer1000ft = (awg) => awgOhmsPerFoot(awg) * 1000;

// Heat model (TRAINING ONLY, not an ampacity table): heat made per foot (I^2 x R) divided by the wire's diameter,
// because a thicker wire also has more surface to shed heat. HEAT_REF is a teaching reference, so ratio 1 means
// "the edge of what this example insulation can take". Real ampacity always comes from the adopted code tables.
export const HEAT_REF = 0.0095;
export const heatRatio = (awg, amps) => (amps * amps * awgOhmsPerFoot(awg)) / awgDiameterMils(awg) / HEAT_REF;
export function heatState(ratio) {
  if (!Number.isFinite(ratio) || ratio < 0) return 'invalid';
  if (ratio < 0.5) return 'cool';
  if (ratio <= 1) return 'warm';
  return 'hot';
}

// Voltage drop on a two-wire run: reuses the shared vdrop calculator so there is one formula in the app.
export function runDrop({ volts, amps, feet, awg }) {
  const r = CALCS.vdrop.compute({ volts, amps, feet, awg, circuit: '2' });
  if (!r.ok) return { ok: false, error: r.error };
  const [drop, pct, atLoad] = r.outputs.map((o) => o.value);
  return { ok: true, drop, pct, atLoad, big: pct > 3 };
}
// The thinnest wire (biggest AWG number) from a list that keeps the drop at or under the limit (percent). null if none does.
export function thinnestThatFits(sizes, { volts, amps, feet, limit = 3 }) {
  const fits = sizes.filter((awg) => { const r = runDrop({ volts, amps, feet, awg }); return r.ok && r.pct <= limit; });
  return fits.length ? Math.max(...fits) : null;
}

// Stripping: is the bare length right for the ferrule or terminal (example target and tolerance in mm)?
export function judgeStrip(mm, target, tol = 1) {
  if (!Number.isFinite(mm) || mm < 0) return 'invalid';
  if (mm < target - tol) return 'short';
  if (mm > target + tol) return 'long';
  return 'right';
}

// Bending: solid wire work-hardens and cracks after a few bends; stranded wire spreads the bend over many thin strands.
export function bendResult(kind, bends, solidLife = 6) {
  if (kind === 'solid') return bends >= solidLife ? 'cracked' : bends >= solidLife - 2 ? 'stressed' : 'ok';
  return 'ok';
}
