// Pure helpers for lesson 2 (Ohm's law and the multimeter). No React, no DOM: a shared circuit playground can import them.
//
// A "test point" is one place the probes can go: { id, label, vdc?, vac?, ohm?, cont?, live? }
//   vdc / vac   volts that a meter would show on that setting (missing = 0)
//   ohm         resistance in ohms (null or missing = open circuit, shown as OL)
//   cont        true when the path is good enough to beep
//   live        true when power is on there (resistance and continuity tests are not safe)
// All numbers in lessons are EXAMPLE values.

export const DIALS = {
  off: { label: 'OFF', info: 'The meter is off. Turn it off after use to save the battery.' },
  vdc: { label: 'V DC', info: 'Direct-current volts: for batteries, power supplies and 24 V controls.' },
  vac: { label: 'V AC', info: 'Alternating-current volts: for wall outlets, control transformers and motor supplies.' },
  ohm: { label: 'Ω', info: 'Resistance in ohms. The meter sends its own tiny current, so the circuit must be dead.' },
  cont: { label: 'Beep', info: 'Continuity: the meter beeps when the path is complete. The circuit must be dead.' },
  amps: { label: 'A', info: 'Amps: the meter must sit in series, in the path. Never put this setting across a voltage source.' },
};
export const DIAL_IDS = Object.keys(DIALS);
export const JACKS = {
  vohm: { label: 'VΩ', info: 'The VΩ jack is for volts, resistance and continuity. Its input is high resistance, so it is safe across a voltage.' },
  amps: { label: 'A', info: 'The A jack is a near short circuit inside the meter. Use it only for current in series, never for volts.' },
};

export const METER_EVENTS = (tests = []) => [
  ...DIAL_IDS.map((d) => 'dial:' + d), 'jack:vohm', 'jack:amps',
  ...tests.map((t) => 'read:' + t.id), 'beep', 'warn-jack', 'warn-live', 'blind', 'negative',
];

const fmt = (n, dec = 1) => (Math.abs(n) < 0.05 && dec === 1 ? '0.0' : Number(n).toFixed(dec));
const ohmText = (r) => (r >= 1000 ? (r / 1000).toFixed(2) + ' kΩ' : r.toFixed(1) + ' Ω');

// What the meter shows for a dial, a red-lead jack and a test point.
// Returns { text, unit, note, beep, warn, event } where warn is null | 'jack' | 'live' | 'amps' and event is an extra event name.
export function reading({ dial, jack, test }) {
  if (dial === 'off') return { text: '', unit: '', note: 'The meter is off. Turn the dial to a setting.', beep: false, warn: null, event: null };
  if (dial === 'amps') {
    return { text: 'STOP', unit: '', note: jack === 'amps' ? 'Amps are read in series, with the circuit broken open. Placed across a voltage this would be a short circuit.' : 'The A setting needs the red lead in the A jack, and the meter in series. Not covered in this lesson.', beep: false, warn: 'amps', event: null };
  }
  if (jack === 'amps') {
    return { text: 'STOP', unit: '', note: 'The red lead is in the A jack. For volts, resistance or continuity it must be in the VΩ jack. In the A jack the probes make a near short circuit and can blow the meter fuse.', beep: false, warn: 'jack', event: 'warn-jack' };
  }
  if (!test) return { text: '- - -', unit: '', note: 'Choose where to place the probes.', beep: false, warn: null, event: null };
  const vdc = Number(test.vdc || 0), vac = Number(test.vac || 0);
  if (dial === 'vdc') {
    if (vac > 5 && !vdc) return { text: '0.0', unit: 'V DC', note: 'It shows about zero, but AC voltage is present here. This setting cannot see AC. A wrong setting can look like a dead circuit.', beep: false, warn: null, event: 'blind' };
    return { text: fmt(vdc), unit: 'V DC', note: vdc < 0 ? 'A minus sign means the probes are the other way round. The voltage is the same size.' : Math.abs(vdc) < 0.05 ? 'About zero volts between these two points.' : 'Direct-current voltage between the probe tips.', beep: false, warn: null, event: vdc < 0 ? 'negative' : 'read:' + test.id };
  }
  if (dial === 'vac') {
    if (vdc > 5 && !vac) return { text: '0.0', unit: 'V AC', note: 'It shows about zero, but DC voltage is present here. This setting cannot see DC.', beep: false, warn: null, event: 'blind' };
    return { text: fmt(vac), unit: 'V AC', note: Math.abs(vac) < 0.05 ? 'About zero volts between these two points.' : 'Alternating-current voltage between the probe tips.', beep: false, warn: null, event: 'read:' + test.id };
  }
  // resistance and continuity: only on a dead circuit
  if (test.live) return { text: 'STOP', unit: '', note: 'Power is on here. Never measure resistance or continuity on a live circuit. It can damage the meter and give a false reading.', beep: false, warn: 'live', event: 'warn-live' };
  const open = test.ohm == null;
  if (dial === 'ohm') return { text: open ? 'OL' : ohmText(Number(test.ohm)), unit: '', note: open ? 'OL means over limit: the path is open, so the resistance is too big to measure.' : 'The resistance between the probe tips.', beep: false, warn: null, event: 'read:' + test.id };
  return { text: open ? 'OL' : ohmText(Number(test.ohm)), unit: '', note: test.cont ? 'A beep means a good path: the resistance is very small.' : 'No beep: the path is open or the resistance is too high.', beep: !!test.cont, warn: null, event: test.cont ? 'beep' : 'read:' + test.id };
}

// Ohm's law helpers (V = I x R, P = V x I). Return NaN when an input is missing or not positive.
export const amps = (v, r) => (v >= 0 && r > 0 ? v / r : NaN);
export const volts = (i, r) => (i >= 0 && r > 0 ? i * r : NaN);
export const ohms = (v, i) => (v >= 0 && i > 0 ? v / i : NaN);
export const watts = (v, i) => (v >= 0 && i >= 0 ? v * i : NaN);

// A manual range picker. ranges: [{ max, dec }]; the display shows OL when the value is over the range.
export function rangeDisplay(value, range) {
  if (Math.abs(value) > range.max) return { text: 'OL', ol: true, coarse: false };
  const text = Number(value).toFixed(range.dec);
  return { text, ol: false, coarse: range.dec === 0 && Math.abs(value) < 10 };
}
export const autoRange = (value, ranges) => ranges.find((r) => Math.abs(value) <= r.max) || ranges[ranges.length - 1];

// Order of a "put the steps in order" widget: a fixed, never-the-answer shuffle so tests are repeatable.
export const shownOrder = (n) => { const a = Array.from({ length: n }, (_, i) => i).reverse(); if (n > 2) [a[0], a[1]] = [a[1], a[0]]; return a; };
