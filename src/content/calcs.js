// Shared calculator family (style guide section 8). Pure data + math: importable by node tests, rendered by
// src/components/Calculator.jsx. The same five ids exist in all three Labs; Cabinet uses ohms, vdrop and fla.
//
// Rules every calculator follows: runs in the browser only (no network, no AI), no copied code tables (everything
// is a formula), labelled fields with units, a plain-words formula and the equation, a Reset button, defaults are
// examples (and say so), and the only red text is an invalid-input message.
//
//   id        'ohms' | 'loop-scale' | 'fla' | 'timer-preset' | 'vdrop'
//   what      one line: what this finds
//   words     the formula in plain words;  equation  the same as an equation (monospace)
//   inputs    [{ id, label, unit, example, min, max, step, options?, hideWhen? }]
//             options: a fixed choice list [{value,text}] instead of a number box
//             hideWhen: { inputId: value } hides this input while that input has that value
//   compute   (values) => { ok: true, outputs: [{ label, value, unit, digits }], note? } | { ok: false, error }
const num = (v) => (v === '' || v == null ? NaN : Number(v));
const bad = (error) => ({ ok: false, error });
const pos = (v, name) => (Number.isFinite(v) && v > 0 ? null : `${name} must be a number greater than zero.`);

// AWG conductor resistance from the gauge formula (no table): diameter in mils d = 5 * 92^((36-n)/39); area = d^2 circular mils;
// copper about 10.37 ohm-circular-mil per foot at 20 C. Training estimate only.
export const awgOhmsPerFoot = (awg) => 10.37 / Math.pow(5 * Math.pow(92, (36 - awg) / 39), 2);

export const CALCS = {
  ohms: {
    id: 'ohms', title: "Ohm's law", what: 'Find voltage, current or resistance when you know the other two.',
    words: 'Voltage equals current times resistance. Power equals voltage times current.', equation: 'V = I × R     P = V × I',
    inputs: [
      { id: 'solve', label: 'Find', options: [{ value: 'v', text: 'Voltage' }, { value: 'i', text: 'Current' }, { value: 'r', text: 'Resistance' }], example: 'i' },
      { id: 'v', label: 'Voltage', unit: 'V', example: 24, min: 0, hideWhen: { solve: 'v' } },
      { id: 'i', label: 'Current', unit: 'A', example: 2, min: 0, hideWhen: { solve: 'i' } },
      { id: 'r', label: 'Resistance', unit: 'Ω', example: 12, min: 0, hideWhen: { solve: 'r' } },
    ],
    compute: (x) => {
      const v = num(x.v), i = num(x.i), r = num(x.r);
      if (x.solve === 'v') { const e = pos(i, 'Current') || pos(r, 'Resistance'); if (e) return bad(e); return { ok: true, outputs: [{ label: 'Voltage', value: i * r, unit: 'V' }, { label: 'Power', value: i * i * r, unit: 'W' }] }; }
      if (x.solve === 'i') { const e = pos(v, 'Voltage') || pos(r, 'Resistance'); if (e) return bad(e); return { ok: true, outputs: [{ label: 'Current', value: v / r, unit: 'A' }, { label: 'Power', value: (v * v) / r, unit: 'W' }] }; }
      const e = pos(v, 'Voltage') || pos(i, 'Current'); if (e) return bad(e);
      return { ok: true, outputs: [{ label: 'Resistance', value: v / i, unit: 'Ω' }, { label: 'Power', value: v * i, unit: 'W' }] };
    },
  },
  'loop-scale': {
    id: 'loop-scale', title: '4–20 mA scaling', what: 'Turn a 4–20 mA signal into a real measurement, like level or pressure.',
    words: 'Subtract 4 mA, divide by the 16 mA span, multiply by the measurement range, then add the low end.', equation: 'value = low + (mA − 4) ÷ 16 × (high − low)',
    inputs: [
      { id: 'ma', label: 'Signal', unit: 'mA', example: 12, min: 0, max: 24 },
      { id: 'low', label: 'Range low (at 4 mA)', unit: 'units', example: 0 },
      { id: 'high', label: 'Range high (at 20 mA)', unit: 'units', example: 100 },
    ],
    compute: (x) => {
      const ma = num(x.ma), lo = num(x.low), hi = num(x.high);
      if (![ma, lo, hi].every(Number.isFinite)) return bad('Enter a number in every box.');
      if (hi === lo) return bad('Range high and low must be different.');
      const pct = ((ma - 4) / 16) * 100;
      return { ok: true, outputs: [{ label: 'Measurement', value: lo + ((ma - 4) / 16) * (hi - lo), unit: 'units' }, { label: 'Percent of span', value: pct, unit: '%' }], note: ma < 3.8 ? 'Below 4 mA: a reading this low usually means a broken wire or a dead transmitter.' : ma > 20.5 ? 'Above 20 mA: the signal is out of range. Check the device.' : '' };
    },
  },
  fla: {
    id: 'fla', title: 'Motor full-load amps (estimate)', what: 'Estimate the current a motor draws from its horsepower. The nameplate always wins.',
    words: 'Convert horsepower to watts (746 per HP), then divide by voltage, efficiency, power factor and, for three-phase, 1.732.', equation: 'I = HP × 746 ÷ (1.732 × V × efficiency × power factor)   (single-phase: leave out the 1.732)',
    inputs: [
      { id: 'hp', label: 'Motor size', unit: 'HP', example: 5, min: 0 },
      { id: 'volts', label: 'Voltage', unit: 'V', example: 480, min: 0 },
      { id: 'phases', label: 'Phases', options: [{ value: '3', text: 'Three-phase' }, { value: '1', text: 'Single-phase' }], example: '3' },
      { id: 'eff', label: 'Efficiency', unit: '%', example: 85, min: 1, max: 100 },
      { id: 'pf', label: 'Power factor', unit: '%', example: 80, min: 1, max: 100 },
    ],
    compute: (x) => {
      const hp = num(x.hp), v = num(x.volts), eff = num(x.eff), pf = num(x.pf);
      const e = pos(hp, 'Motor size') || pos(v, 'Voltage') || pos(eff, 'Efficiency') || pos(pf, 'Power factor'); if (e) return bad(e);
      if (eff > 100 || pf > 100) return bad('Efficiency and power factor are percentages, so 100 or less.');
      const k = x.phases === '1' ? 1 : Math.sqrt(3);
      return { ok: true, outputs: [{ label: 'Estimated current', value: (hp * 746) / (k * v * (eff / 100) * (pf / 100)), unit: 'A' }], note: 'An estimate for learning. Use the motor nameplate and the code tables your site follows for real sizing.' };
    },
  },
  'timer-preset': {
    id: 'timer-preset', title: 'Timer preset', what: 'Find the preset a timer needs for the delay you want.',
    words: 'Divide the delay you want by the time base of one tick.', equation: 'preset = delay ÷ time base',
    inputs: [
      { id: 'delay', label: 'Delay wanted', unit: 's', example: 5, min: 0 },
      { id: 'base', label: 'Time base', options: [{ value: '1', text: '1 s per tick' }, { value: '0.1', text: '0.1 s per tick' }, { value: '0.01', text: '0.01 s per tick' }], example: '0.1' },
    ],
    compute: (x) => {
      const d = num(x.delay), b = num(x.base); const e = pos(d, 'Delay') || pos(b, 'Time base'); if (e) return bad(e);
      const p = Math.round(d / b);
      return { ok: true, outputs: [{ label: 'Preset', value: p, unit: 'ticks', digits: 0 }, { label: 'Actual delay', value: p * b, unit: 's' }], note: Math.abs(p * b - d) > 1e-9 ? 'The delay does not divide evenly, so the timer is rounded to the nearest tick.' : '' };
    },
  },
  vdrop: {
    id: 'vdrop', title: 'Voltage drop (estimate)', what: 'Estimate how much voltage a wire loses on its way to the load.',
    words: 'Wire resistance comes from its gauge. Multiply by the round-trip length and the current. Three-phase uses 1.732 times the one-way length instead of twice.', equation: 'drop = factor × length × I × R per foot     (factor 2 for two-wire, 1.732 for three-phase)',
    inputs: [
      { id: 'volts', label: 'Supply voltage', unit: 'V', example: 24, min: 0 },
      { id: 'amps', label: 'Load current', unit: 'A', example: 5, min: 0 },
      { id: 'feet', label: 'One-way wire length', unit: 'ft', example: 100, min: 0 },
      { id: 'awg', label: 'Wire size (AWG number)', unit: 'AWG', example: 14, min: 4, max: 30, step: 1 },
      { id: 'circuit', label: 'Circuit', options: [{ value: '2', text: 'Two-wire (DC or single-phase)' }, { value: '3', text: 'Three-phase' }], example: '2' },
    ],
    compute: (x) => {
      const v = num(x.volts), a = num(x.amps), ft = num(x.feet), awg = num(x.awg);
      const e = pos(v, 'Supply voltage') || pos(a, 'Load current') || pos(ft, 'Wire length'); if (e) return bad(e);
      if (!Number.isFinite(awg) || awg < 4 || awg > 30) return bad('Wire size must be an AWG number from 4 to 30 (a bigger number is a thinner wire).');
      const f = x.circuit === '3' ? Math.sqrt(3) : 2;
      const drop = f * ft * a * awgOhmsPerFoot(awg);
      const pct = (drop / v) * 100;
      return { ok: true, outputs: [{ label: 'Voltage drop', value: drop, unit: 'V' }, { label: 'Percent of supply', value: pct, unit: '%' }, { label: 'Voltage at the load', value: v - drop, unit: 'V' }], note: pct > 3 ? 'That is a big drop. Many sites aim to stay under about 3 %; check your site\'s standard. A thicker wire or a shorter run helps.' : 'Training estimate at room temperature. Check your site\'s standard for the limit.' };
    },
  },
};

export const CALC_IDS = Object.keys(CALCS);
export const defaultValues = (id) => Object.fromEntries(CALCS[id].inputs.map((i) => [i.id, i.example]));
export const visibleInputs = (id, values) => CALCS[id].inputs.filter((i) => !i.hideWhen || Object.entries(i.hideWhen).every(([k, v]) => String(values[k]) !== String(v)));
export function runCalc(id, values) {
  const c = CALCS[id]; if (!c) return bad('Unknown calculator ' + id);
  const vis = new Set(visibleInputs(id, values).map((i) => i.id));
  for (const i of c.inputs) { if (i.options || !vis.has(i.id)) continue; const n = num(values[i.id]); if (!Number.isFinite(n)) return bad(`${i.label} needs a number.`); if (i.min != null && n < i.min) return bad(`${i.label} cannot be less than ${i.min}.`); if (i.max != null && n > i.max) return bad(`${i.label} cannot be more than ${i.max}.`); }
  return c.compute(values);
}
export const formatValue = (v, digits) => (Number.isInteger(v) && digits === undefined ? String(v) : Number(v).toFixed(digits ?? (Math.abs(v) >= 100 ? 1 : 2)));
