// Pure helpers for lesson 5 (grounding and bonding). No React, no DOM: a shared circuit playground can import them.
// All numbers are EXAMPLE values for training. Nothing here is copied from a code table or a maker's datasheet.

// ---------- 1. The fault loop (Ohm's law on a ground fault) ----------
// A live wire touches a metal box. Current leaves the source, runs down the line wire (rLine ohms), into the box,
// back along the fault path (rPath ohms) and home to the source. rPath null = no path at all.
// Training rule for the fuse: it opens fast at `fastRatio` times its rating or more, slowly above its rating,
// and never at or below it. Real fuses follow the maker's time-current curve.
// The box sits at touchVolts above ground while the fault lasts (the drop across the fault path).
// bodyMa is the current through a person touching the box, with an example body resistance (rBody, ohms).
export function faultLoop({ volts = 120, rLine = 0.2, rPath = 0.2, fuseAmps = 15, fastRatio = 5, rBody = 1000 } = {}) {
  if (!(volts > 0) || !(rLine >= 0) || !(fuseAmps > 0) || !(rBody > 0) || (rPath != null && !(rPath >= 0))) return { ok: false };
  if (rPath == null) {
    // no fault path: the box sits at full voltage until a person (or something else) completes the circuit
    const bodyAmps = volts / (rLine + rBody);
    return { ok: true, amps: 0, touchVolts: volts, bodyMa: bodyAmps * 1000, clears: 'never', ratio: 0 };
  }
  const amps = volts / (rLine + rPath);
  const touchVolts = amps * rPath;
  const ratio = amps / fuseAmps;
  const clears = ratio >= fastRatio ? 'fast' : ratio > 1 ? 'slow' : 'never';
  return { ok: true, amps, touchVolts, bodyMa: (touchVolts / rBody) * 1000, clears, ratio };
}

// ---------- 2. The bond map: which metal parts reach the ground bar ----------
// Each part is bonded to another part (`to`) by the method the learner picks. A part is grounded only when its own
// bond is good AND the part it bonds to is grounded. The ground bar ('bar') is the start of the tree.
export const BOND_PARTS = {
  backplate: { label: 'Backplate', to: 'bar', methods: [
    { id: 'jumper', text: 'Bonding jumper to the ground bar, on bare metal', good: true, why: 'A jumper on bare metal gives a low-resistance path.' },
    { id: 'paint', text: 'Bolted to the box over paint, no jumper', good: false, why: 'Paint is an insulator. The bolt may not make a real connection.' },
    { id: 'none', text: 'Nothing: it sits on its standoffs', good: false, why: 'Then the backplate is not bonded at all.' },
  ] },
  rail: { label: 'DIN rail', to: 'backplate', methods: [
    { id: 'screws', text: 'Screwed to the backplate on bare metal', good: true, why: 'Metal-to-metal screws bond the rail to the backplate.' },
    { id: 'plastic', text: 'Held on plastic clips', good: false, why: 'Plastic does not conduct. The rail is left floating.' },
  ] },
  enclosure: { label: 'Enclosure', to: 'bar', methods: [
    { id: 'stud', text: 'Ground stud: lug, star washer and nut, to the ground bar', good: true, why: 'The stud is welded to the box and the lug bites through to bare metal.' },
    { id: 'paint', text: 'Relies on the painted backplate bolts', good: false, why: 'Painted joints are not a reliable bond.' },
  ] },
  door: { label: 'Door', to: 'enclosure', methods: [
    { id: 'strap', text: 'Ground strap from the door stud to the box', good: true, why: 'A flexible strap bonds the door and still lets it open.' },
    { id: 'hinge', text: 'The hinges are enough', good: false, why: 'Hinges are painted, greased and loose. They are not a bond.' },
    { id: 'none', text: 'Nothing: the door carries no wires', good: false, why: 'Doors often carry pushbuttons and lamps. A loose wire can touch the door.' },
  ] },
  motor: { label: 'Motor frame', to: 'bar', methods: [
    { id: 'egc', text: 'Green ground wire in the motor cable, to the ground bar', good: true, why: 'The ground wire runs with the power wires, back to the ground bar.' },
    { id: 'rod', text: 'Its own ground rod driven into the floor', good: false, why: 'The earth is a poor conductor. Too little current flows to open the fuse.' },
    { id: 'zero', text: 'To the 0V terminal', good: false, why: '0V is a working wire, not the protective ground.' },
  ] },
};
export const BOND_IDS = Object.keys(BOND_PARTS);

// choices: { partId: methodId }. parts: the part ids shown. Returns { grounded: {partId: bool}, all: bool, bad: [partIds with a bad method] }.
export function bondState(parts, choices = {}) {
  const grounded = {};
  const isGood = (id) => { const m = BOND_PARTS[id].methods.find((x) => x.id === choices[id]); return !!(m && m.good); };
  const reach = (id, seen = new Set()) => {
    if (id === 'bar') return true;
    if (seen.has(id) || !BOND_PARTS[id]) return false;
    seen.add(id);
    // a part that is not on the map is treated as bonded (it is not part of this exercise)
    if (!parts.includes(id)) return true;
    return isGood(id) && reach(BOND_PARTS[id].to, seen);
  };
  parts.forEach((id) => { grounded[id] = reach(id); });
  const bad = parts.filter((id) => choices[id] && !isGood(id));
  return { grounded, all: parts.every((id) => grounded[id]), bad };
}

// ---------- 3. The control transformer secondary: which side is bonded ----------
// A 120 V control circuit: X1 -> F1 -> wire 1 -> S1 Stop (NC) -> wire 2 -> S2 Start (NO) or K1 seal-in -> wire 3 -> K1 coil -> X2.
// bond: 'X2' (the right way), 'X1' (the wrong side) or 'none' (left floating). faults: wire numbers ('1', '2', '3') touching
// grounded metal. stop / start: pressed now. coilPrev: was the coil on (for the seal-in). fuseOk: is F1 still good.
// Returns { fuseOk, coil, blew } where blew is true when this solve blew the fuse (a short circuit through ground).
export const X2_NODES = ['X1', '1', '2', '3', 'X2'];
export function controlState({ bond = 'X2', faults = [], stop = false, start = false, coilPrev = false, fuseOk = true } = {}) {
  const run = (fuse, coilMem) => {
    const parent = {}; const find = (a) => { while (parent[a] && parent[a] !== a) a = parent[a]; return a; };
    const join = (a, b) => { const x = find(a), y = find(b); if (x !== y) parent[x] = y; };
    [...X2_NODES, 'G'].forEach((n) => { parent[n] = n; });
    if (fuse) join('X1', '1');
    if (!stop) join('1', '2');
    if (start || coilMem) join('2', '3');
    if (bond === 'X1' || bond === 'X2') join(bond, 'G');
    faults.forEach((f) => join(String(f), 'G'));
    const short = find('X1') === find('X2');
    const coil = !short && find('3') === find('X1');
    return { short, coil };
  };
  let fuse = fuseOk; let blew = false;
  let r = run(fuse, coilPrev);
  if (r.short && fuse) { fuse = false; blew = true; r = run(fuse, false); }
  // let the seal-in settle once (the coil that just pulled in holds itself through K1)
  if (r.coil && !coilPrev) { const r2 = run(fuse, true); if (r2.short && fuse) { fuse = false; blew = true; r = run(fuse, false); } else r = r2; }
  return { fuseOk: fuse, coil: r.coil, blew };
}
