// Pure logic for Lesson 7 (Relays and relay logic): contact forms, relay poles,
// DIN-rail socket continuity, inductive-kick surge suppression, and relay logic truth tables.
// No React, no DOM — reusable by the planned shared circuit playground.
// All voltage and pin numbers are EXAMPLE training values, never copied from a standard or datasheet.

export const CONTACT_FORMS = {
  A: { id: 'A', name: 'Form A (SPST-NO)', short: 'NO only', terminals: ['NO'], desc: 'One normally open contact. Open at rest, closed when energized.' },
  B: { id: 'B', name: 'Form B (SPST-NC)', short: 'NC only', terminals: ['NC'], desc: 'One normally closed contact. Closed at rest, open when energized.' },
  C: { id: 'C', name: 'Form C (SPDT)', short: 'COM / NC / NO', terminals: ['COM', 'NC', 'NO'], desc: 'One common terminal that rests on NC and switches to NO when energized.' },
};

// State of one contact set for a given form and active coil/armature state.
export function contactState(form, active) {
  const on = !!active;
  if (form === 'A') return { form: 'A', noClosed: on, ncClosed: false, comPath: on ? 'NO' : 'open' };
  if (form === 'B') return { form: 'B', noClosed: false, ncClosed: !on, comPath: on ? 'open' : 'NC' };
  if (form === 'C') return { form: 'C', noClosed: on, ncClosed: !on, comPath: on ? 'NO' : 'NC' };
  throw new Error(`unknown contact form "${form}"`);
}

// Compute the armature and pole states for a standard or latching control relay.
// Standard relay: contacts switch only while power is on AND the coil is energized.
// Latching relay: contacts hold their last latched state even when control power is lost.
export function relayState({ poles = 1, form = 'C', energized = false, latch = false, latched = false, power = true } = {}) {
  const active = latch ? !!latched : (!!power && !!energized);
  const list = [];
  for (let i = 0; i < poles; i++) {
    list.push({ pole: i + 1, ...contactState(form, active) });
  }
  return { active, power: !!power, latch: !!latch, poles: list };
}

// Example 2-pole Form C (DPDT) DIN-rail socket terminal pairs (generic example numbering).
export const SOCKET_PAIRS = {
  'A1-A2': { id: 'A1-A2', a: 'A1', b: 'A2', label: 'A1 to A2 (coil)', group: 'coil' },
  '11-12': { id: '11-12', a: '11', b: '12', label: '11 to 12 (Pole 1 COM–NC)', group: 'com-nc' },
  '11-14': { id: '11-14', a: '11', b: '14', label: '11 to 14 (Pole 1 COM–NO)', group: 'com-no' },
  '21-22': { id: '21-22', a: '21', b: '22', label: '21 to 22 (Pole 2 COM–NC)', group: 'com-nc' },
  '21-24': { id: '21-24', a: '21', b: '24', label: '21 to 24 (Pole 2 COM–NO)', group: 'com-no' },
  'A1-11': { id: 'A1-11', a: 'A1', b: '11', label: 'A1 to 11 (Coil to Pole 1 COM)', group: 'isolated' },
};

// What a continuity / resistance check sees on an example DPDT relay socket.
export function socketContinuity(pairId, energized) {
  const p = SOCKET_PAIRS[pairId];
  if (!p) throw new Error(`unknown socket pair "${pairId}"`);
  const on = !!energized;
  if (p.group === 'coil') {
    return { pair: p, closed: true, reading: 'COIL (example ~650 Ω)', note: 'The coil winding is a fine copper loop. It has steady resistance whether you look at rest or powered (never test ohms on a live coil).' };
  }
  if (p.group === 'com-nc') {
    return { pair: p, closed: !on, reading: on ? 'OL (open)' : '0 Ω (closed)', note: on ? 'Coil is energized, so the blade moved away from NC.' : 'Coil is at rest, so COM touches NC.' };
  }
  if (p.group === 'com-no') {
    return { pair: p, closed: on, reading: on ? '0 Ω (closed)' : 'OL (open)', note: on ? 'Coil is energized, so COM touches NO.' : 'Coil is at rest, so COM–NO is open.' };
  }
  return { pair: p, closed: false, reading: 'OL (isolated)', note: 'No electrical path between the coil and the contacts. Only the magnetic field crosses the gap.' };
}

// Example inductive-kick outcomes when a relay coil turns off.
// Training values only — real spikes depend on the coil inductance, current and wiring.
export const SUPPRESSOR_PARTS = {
  none: { id: 'none', label: 'No suppressor' },
  diode: { id: 'diode', label: 'Flyback diode (band to +24 V)' },
  'diode-rev': { id: 'diode-rev', label: 'Diode wired backwards' },
  rc: { id: 'rc', label: 'RC snubber (resistor + capacitor)' },
};

export function suppressorOutcome({ supply = 'dc', part = 'none' } = {}) {
  if (supply !== 'dc' && supply !== 'ac') throw new Error(`unknown supply "${supply}"`);
  if (!SUPPRESSOR_PARTS[part]) throw new Error(`unknown suppressor part "${part}"`);
  if (supply === 'dc') {
    if (part === 'none') return { ok: false, severity: 'danger', peakVolts: 240, supplyVolts: 24, note: 'Example ~240 V spike when the switch opens. It arcs the switch contacts and can damage a PLC output.' };
    if (part === 'diode') return { ok: true, severity: 'safe', peakVolts: 25, supplyVolts: 24, note: 'Safe clamp (~25 V). The diode gives the collapsing magnetic field a safe loop around the coil.' };
    if (part === 'diode-rev') return { ok: false, severity: 'short', peakVolts: 0, supplyVolts: 24, note: 'Short circuit! A backwards diode conducts straight across +24 V and 0 V and blows the fuse or output.' };
    return { ok: true, severity: 'safe', peakVolts: 45, supplyVolts: 24, note: 'An RC snubber also damps the spike (~45 V example), though a flyback diode is simpler and cheaper on DC.' };
  }
  // AC coil (example 120 V AC)
  if (part === 'none') return { ok: false, severity: 'danger', peakVolts: 600, supplyVolts: 120, note: 'Example ~600 V spike across the opening contact. Can pit relay contacts and upset nearby electronics.' };
  if (part === 'rc') return { ok: true, severity: 'safe', peakVolts: 160, supplyVolts: 120, note: 'Safe clamp (~160 V example). The resistor and capacitor absorb the spike on both halves of the AC wave.' };
  return { ok: false, severity: 'short', peakVolts: 0, supplyVolts: 120, note: 'Short circuit! A plain diode conducts on one half of every AC cycle and blows the fuse. Never put a DC diode on an AC coil.' };
}

// Pure truth-table helper for basic relay contact logic.
export function logicTruth(kind, a, b = false) {
  if (kind === 'AND') return !!(a && b);
  if (kind === 'OR') return !!(a || b);
  if (kind === 'NOT') return !a;
  throw new Error(`unknown logic kind "${kind}"`);
}
