// Rules engine for Module 1. Walks the net graph and the simulation.
// Findings cite code sections by number only; messages are original plain-language text.
import { buildModel, reach, pin } from './nets.js';
import { simulate, liveSources, supplySources, coilSupply, PHASES } from './sim.js';
import { PARTS, SCENARIO } from '../data/parts.js';

export const SEVERITY = { unsafe: 'Unsafe', broken: 'Broken', sloppy: 'Sloppy' };

// X2 to PE is a legitimate bonding jumper even though the terminal types differ
const isBondPin = (p) => p.endsWith(':X2');
const isBondW = (types, w) => { const a = types.get(w.a), b = types.get(w.b); return (a === 'pe' && isBondPin(w.b)) || (b === 'pe' && isBondPin(w.a)); };

export function runChecks(nodes, edges) {
  const m = buildModel(nodes, edges, PARTS);
  const findings = [];
  const correct = [];
  const add = (f) => findings.push({ refs: [], nodeIds: [], mistake: null, ...f });
  const pass = (id, text) => correct.push({ id, text });
  const tag = (n) => (n ? n.data.tag : '?');
  const ALL = { allClosed: true };
  const isBond = (w) => isBondW(m.termType, w);

  const supply = m.byRole('supply')[0];
  const motor = m.byRole('motor')[0];
  const supNets = supplySources(m).map((s) => s.net);
  const supSet = new Set(supNets);
  const motorPins = motor ? ['T1', 'T2', 'T3'].map((t) => m.n(motor.id, t)) : [];
  const reachesSupply = (startNet, skip) => { const r = reach(m, [startNet], ALL, skip); return supNets.some((s) => r.has(s)); };

  // ---------- power circuit ----------
  const motorWired = motorPins.some((p) => reachesSupply(p));
  if (!motor || !supply) { add({ id: 'R00', sev: 'broken', title: 'Scenario parts missing', msg: 'The supply or motor is missing.' }); }
  else if (!motorWired) {
    add({ id: 'R14', sev: 'broken', title: 'Motor not connected', msg: 'No power path from the supply reaches motor M1 yet. Wire supply to disconnect, fuses, contactor, overload, motor.', nodeIds: [motor.id], mistake: 'stuck' });
  } else {
    // R05 disconnect
    const viaDisc = motorPins.filter((p) => reachesSupply(p, (a) => a.def.role === 'disconnect'));
    if (viaDisc.length) add({ id: 'R05', sev: 'unsafe', title: 'Motor circuit bypasses the disconnect', msg: 'At least one motor lead can reach the supply without passing through the disconnect, so opening Q1 would not isolate the motor.', refs: ['NEC 430.102', 'NEC 430.109'], nodeIds: [motor.id, ...m.byRole('disconnect').map((n) => n.id)], mistake: 'no-disconnect' });
    else pass('R05', 'All three motor leads are fed through the disconnect.');
    // R03 branch protection
    const viaFuse = motorPins.filter((p) => reachesSupply(p, (a) => a.def.role === 'branchfuse'));
    if (viaFuse.length) add({ id: 'R03', sev: 'unsafe', title: 'Missing branch short-circuit protection', msg: 'Not every motor phase passes through a branch fuse. Each ungrounded conductor needs short-circuit and ground-fault protection.', refs: ['NEC 430.51', 'NEC 430.52'], nodeIds: [motor.id], mistake: 'no-branch-fuse' });
    else pass('R03', 'Each motor phase passes through a branch fuse.');
    // R04 fuse size (only fuses actually in a motor path)
    const motorReach = reach(m, motorPins, ALL);
    const bigFuses = m.byRole('branchfuse').filter((f) => m.defOf(f).elements.some((el) => motorReach.has(m.n(f.id, el.a)) && el.amps > 15));
    if (bigFuses.length) add({ id: 'R04', sev: 'unsafe', title: 'Branch fuses oversized', msg: `${bigFuses.map(tag).join(', ')}: ${m.defOf(bigFuses[0]).ratings.amps} A time-delay fuses are above the largest size the general rule allows for 7.6 A table FLA (175% = 13.3 A, next standard size 15 A).`, refs: ['NEC Table 430.52', 'NEC 430.52(C)(1)', 'NEC 240.6(A)'], nodeIds: bigFuses.map((n) => n.id), mistake: 'fuse-oversized' });
    else if (!viaFuse.length) pass('R04', 'Branch fuse rating is within the Table 430.52 maximum.');
    // R01 overload
    const bare = ['T1', 'T2', 'T3'].filter((t) => reachesSupply(m.n(motor.id, t), (a) => a.el.kind === 'heater'));
    if (bare.length) add({ id: 'R01', sev: 'unsafe', title: 'Missing overload protection', msg: `Motor ${tag(motor)} has no overload heater in the path on ${bare.join(', ')}. A contactor is not motor protection; the overload relay belongs between the contactor and the motor on all three phases.`, refs: ['NEC 430.31', 'NEC 430.32', 'NEC 430.37'], nodeIds: [motor.id, ...m.byRole('overload').map((n) => n.id)], mistake: 'missing-overload' });
    else pass('R01', 'All three motor phases pass through overload heaters.');
    // R15 overload range
    for (const ol of m.byRole('overload')) {
      const [lo, hi] = m.defOf(ol).ratings.range;
      if (!motorReach.has(m.n(ol.id, 'T1'))) continue;
      if (SCENARIO.motor.nameplateFLA < lo || SCENARIO.motor.nameplateFLA > hi) add({ id: 'R15', sev: 'broken', title: 'Overload range does not fit the motor', msg: `${tag(ol)} adjusts ${lo}-${hi} A but the nameplate FLA is ${SCENARIO.motor.nameplateFLA} A. It can't be dialed to nameplate, so it will trip as soon as the motor loads up.`, refs: ['NEC 430.6(A)(2)', 'NEC 430.32(A)(1)'], nodeIds: [ol.id], mistake: 'ol-range' });
      else pass('R15', `${tag(ol)} range ${lo}-${hi} A contains nameplate FLA ${SCENARIO.motor.nameplateFLA} A.`);
    }
    // R14 phases
    const ph = ['T1', 'T2', 'T3'].map((t) => { const r = reach(m, [m.n(motor.id, t)], ALL); return PHASES.filter((p, i) => r.has(supNets[i])); });
    const openT = ['T1', 'T2', 'T3'].filter((t, i) => ph[i].length === 0);
    const single = ph.filter((p) => p.length === 1).map((p) => p[0]);
    if (openT.length) add({ id: 'R14', sev: 'broken', title: 'Open motor phase', msg: `Motor lead ${openT.join(', ')} has no path back to the supply. The motor would single-phase or not start.`, nodeIds: [motor.id], mistake: 'open-phase' });
    else if (new Set(single).size < single.length) add({ id: 'R14', sev: 'broken', title: 'Two motor leads on the same phase', msg: 'Two motor leads trace back to the same supply phase. Keep L1-T1, L2-T2, L3-T3 straight through the starter.', nodeIds: [motor.id], mistake: 'open-phase' });
    else pass('R14', 'Motor leads T1, T2, T3 trace to three different phases.');
  }

  // ---------- control power ----------
  const allLive = liveSources(m, ALL);
  const xfs = m.byRole('xfmr');
  const smallFuse = (a) => a.el.kind === 'fuse' && a.el.amps <= 2;
  for (const x of xfs) {
    const s = allLive.xf[x.id];
    if (s.taps === 'ok') pass('R09', `${tag(x)} primary: 480 V on H1/H4 with H2-H3 jumpered.`);
    else if (s.taps === 'parallel' || s.taps === 'half') add({ id: 'R09', sev: 'unsafe', title: 'Transformer taps wrong for 480 V', msg: `${tag(x)} has 480 V across a ${s.taps === 'parallel' ? 'parallel (240 V) jumper set' : 'single 240 V winding'}. The secondary would come out near 240 V on a 120 V control circuit. For 480 V: jumper H2-H3, line on H1 and H4.`, refs: ['Transformer datasheet tap table'], nodeIds: [x.id], mistake: 'wrong-taps' });
    else if (s.taps === 'open') add({ id: 'R09', sev: 'broken', title: 'Transformer primary open', msg: `${tag(x)} has line voltage on H1 and H4 but no H2-H3 jumper, so the two primary windings aren't connected and there is no 120 V.`, nodeIds: [x.id], mistake: 'wrong-taps' });
    else if (s.taps === 'shorted') add({ id: 'R09', sev: 'unsafe', title: 'Transformer primary miswired', msg: `${tag(x)}: line voltage is landed across the jumpered terminals. Use H1 and H4 for the line with H2-H3 jumpered.`, nodeIds: [x.id], mistake: 'wrong-taps' });
    else add({ id: 'R09', sev: 'broken', title: 'Transformer primary not fed', msg: `${tag(x)} needs two 480 V phases on H1 and H4 (through its primary fuses).`, nodeIds: [x.id], mistake: 'stuck' });
    // R10 fusing
    if (s.taps !== 'unpowered') {
      const unfusedP = ['H1', 'H4'].filter((t) => reachesSupply(m.n(x.id, t), smallFuse));
      if (unfusedP.length) add({ id: 'R10', sev: 'unsafe', title: 'Transformer primary not fused', msg: `${tag(x)} ${unfusedP.join('/')} reaches the 480 V supply without a primary fuse. The 15 A branch fuses are far too big to protect a 100 VA transformer.`, refs: ['NEC 450.3(B)', 'NEC 430.72(C)'], nodeIds: [x.id], mistake: 'xfmr-fusing' });
      else pass('R10', `${tag(x)} primary is fused on both legs.`);
    }
    // secondary: X1 must not reach any control device without a small fuse
    const devPins = new Set();
    for (const r of ['estop', 'stop', 'start', 'contactor', 'overload']) for (const n of m.byRole(r)) for (const t of m.defOf(n).terminals) if (t.type === 'control') devPins.add(m.n(n.id, t.id));
    const rX1 = reach(m, [m.n(x.id, 'X1')], ALL, smallFuse);
    const x1Hits = [...devPins].some((p) => rX1.has(p));
    const x1Used = reach(m, [m.n(x.id, 'X1')], ALL).size > 1 || (m.wireCount.get(pin(x.id, 'X1')) || 0) > 0;
    if (x1Used && x1Hits) add({ id: 'R10', sev: 'unsafe', title: 'Control circuit not fused', msg: `${tag(x)} X1 feeds the control devices without a secondary fuse. A fault in the 120 V circuit would have nothing sized to clear it. Put the fuse in the X1 leg.`, refs: ['NEC 450.3(B)', 'NEC 430.72(C)'], nodeIds: [x.id], mistake: 'xfmr-fusing' });
    else if (x1Used) pass('R10', `${tag(x)} X1 leg is fused before the control devices.`);
    // X2 bond (sloppy per blueprint)
  }

  // ---------- coil voltage ----------
  const labelsAll = (() => { const map = new Map(); for (const s of allLive.sources) for (const net of reach(m, [s.net], ALL)) { if (!map.has(net)) map.set(net, new Set()); map.get(net).add(s.label); } return (n) => map.get(n) || new Set(); })();
  for (const k of m.byRole('contactor')) {
    const def = m.defOf(k);
    const A = [...labelsAll(m.n(k.id, 'A1'))], B = [...labelsAll(m.n(k.id, 'A2'))];
    if (!A.length || !B.length) continue; // not connected: caught by simulation
    const isL = (l) => PHASES.includes(l);
    const all = [...A, ...B];
    if (all.some(isL) && all.some((l) => !isL(l))) { add({ id: 'R06', sev: 'unsafe', title: 'Coil circuit mixes line and control voltage', msg: `${tag(k)} coil terminals connect to both the 480 V line and the 120 V transformer secondary.`, refs: ['Coil rating on the component data'], nodeIds: [k.id], mistake: 'coil-wrong-voltage' }); continue; }
    const cs = coilSupply(m, k, allLive.sources, labelsAll);
    if (!cs.energized) continue;
    const ok = cs.volts === def.ratings.coilV && def.ratings.coilType === 'AC';
    if (!ok) add({ id: 'R06', sev: 'unsafe', title: 'Coil on the wrong voltage', msg: `${tag(k)} has a ${def.ratings.coilV} V${def.ratings.coilType === 'DC' ? 'DC' : 'AC'} coil but its A1/A2 circuit is ${cs.volts} VAC${cs.sys === 'L' ? ' straight off the line' : ''}. Trace A1/A2 back to the source: it should be the 120 V transformer secondary and the coil should be rated for it.`, refs: ['Coil rating on the component data'], nodeIds: [k.id], mistake: 'coil-wrong-voltage' });
    else pass('R06', `${tag(k)} coil (${def.ratings.coilV} VAC) is fed from the ${cs.volts} V control circuit.`);
  }

  // ---------- control logic by simulation ----------
  const main = m.byRole('contactor').find((k) => motorPins.some((p) => ['T1', 'T2', 'T3'].some((t) => reach(m, [m.n(k.id, t)], ALL, (a) => a.def.role === 'contactor' || a.def.role === 'disconnect' || a.def.role === 'branchfuse').has(p))));
  const sim = { };
  if (motor && main) {
    const K = main.id; const on = (r) => r.coils.has(K);
    const s0 = simulate(m, { disc: true }, new Set()); sim.idle = s0;
    const s1 = simulate(m, { disc: true, startPressed: true }, s0.coils); sim.start = s1;
    const shortStates = [['at idle', s0], ['with Start pressed', s1]];
    if (on(s0)) add({ id: 'R08', sev: 'broken', title: 'Motor starts without pressing Start', msg: `${tag(main)} pulls in as soon as power is on. Start should be the only thing that energizes the coil.`, refs: ['Design practice'], nodeIds: [K], mistake: 'start-logic' });
    if (!on(s1)) add({ id: 'R08', sev: 'broken', title: `${tag(main)} never pulls in`, msg: `Pressing Start doesn't energize ${tag(main)}. Trace the control circuit: X1, fuse, E-stop, Stop, Start, A1 ... A2, overload 95/96, X2.`, refs: ['Design practice'], nodeIds: [K], mistake: 'never-pulls-in' });
    else {
      if (!on(s0)) pass('R08a', 'Start energizes the contactor coil.');
      if (!s1.running) add({ id: 'R14', sev: 'broken', title: 'Motor doesn\'t run when the contactor pulls in', msg: 'With the contactor closed the motor does not see all three phases.', nodeIds: [motor.id], mistake: 'open-phase' });
      else pass('R14b', 'With the contactor closed, the motor gets all three phases.');
      const s2 = simulate(m, { disc: true }, s1.coils); sim.release = s2; shortStates.push(['after Start is released', s2]);
      const sealed = on(s2);
      if (!sealed) add({ id: 'R08', sev: 'broken', title: 'No seal-in', msg: `${tag(main)} drops out as soon as Start is released. Wire ${tag(main)} aux 13/14 in parallel with the Start button so the contactor holds itself in.`, refs: ['Design practice'], nodeIds: [K], mistake: 'no-seal-in' });
      else pass('R08b', 'Seal-in holds the contactor after Start is released.');
      const base = sealed ? { disc: true } : { disc: true, startPressed: true };
      const s3 = simulate(m, { ...base, stopPressed: true }, s1.coils); shortStates.push(['with Stop pressed', s3]);
      if (on(s3)) add({ id: 'R08', sev: 'unsafe', title: 'Stop does not drop the contactor', msg: 'Pressing Stop leaves the coil energized. The Stop button (NC) belongs in series ahead of Start and the seal-in.', refs: ['Design practice'], nodeIds: [K, ...m.byRole('stop').map((n) => n.id)], mistake: 'stop-logic' });
      else pass('R08c', 'Stop drops the contactor.');
      const es = m.byRole('estop');
      if (!es.length) add({ id: 'R07', sev: 'unsafe', title: 'No E-stop', msg: 'There is no E-stop in the control circuit.', refs: ['Design practice'], nodeIds: [K], mistake: 'estop-bypass' });
      else {
        const s4 = simulate(m, { ...base, estopOpen: true }, s1.coils);
        const s5 = simulate(m, { disc: true, estopOpen: true, startPressed: true }, new Set());
        shortStates.push(['with E-stop pressed', s4]);
        if (on(s4) || on(s5)) add({ id: 'R07', sev: 'unsafe', title: 'E-stop does not drop the contactor', msg: `With the E-stop pressed${on(s5) && !on(s4) ? ' and Start pressed' : ''}, ${tag(main)} is still energized. Some path from X1 to the coil skips the E-stop (or it isn't in the coil circuit at all).`, refs: ['Design practice'], nodeIds: [K, ...es.map((n) => n.id)], mistake: 'estop-bypass' });
        else pass('R07', 'E-stop drops the contactor, and Start can\'t override it.');
      }
      const ols = m.byRole('overload');
      if (ols.length) {
        const s6 = simulate(m, { ...base, olTrip: true }, s1.coils); shortStates.push(['with the overload tripped', s6]);
        if (on(s6)) add({ id: 'R02', sev: 'unsafe', title: 'Overload trip doesn\'t drop the contactor', msg: `${tag(ols[0])} 95/96 isn't in series with the coil, so a trip opens nothing and the motor keeps running.`, refs: ['NEC 430.32'], nodeIds: [K, ...ols.map((n) => n.id)], mistake: 'ol-contact' });
        else pass('R02', 'Overload 95/96 drops the contactor on a trip.');
      }
    }
    // short circuits
    const seen = new Set();
    for (const [when, s] of shortStates) for (const sh of s.shorts) if (!seen.has(sh)) { seen.add(sh); add({ id: 'R13', sev: 'unsafe', title: 'Short circuit', msg: `${sh.replace('-', ' and ')} are connected together ${when}. That's a bolted fault: a fuse blows or worse.`, refs: ['NEC 110.10'], nodeIds: [], mistake: 'short' }); }
  } else if (motor && motorWired) {
    add({ id: 'R08', sev: 'broken', title: 'No contactor switching the motor', msg: 'The motor is fed without a contactor in the path, so nothing can start or stop it.', refs: ['Design practice'], nodeIds: [motor.id], mistake: 'stuck' });
  }

  // ---------- PE ----------
  const pe = supply ? m.n(supply.id, 'PE') : null;
  const peReach = pe ? reach(m, [pe], ALL) : new Set();
  const peOnly = pe ? reach(m, [pe], { allClosed: false, coils: new Set(), disc: false }, (a) => a.el.kind !== 'conductor') : new Set();
  if (motor) {
    if (!peOnly.has(m.n(motor.id, 'PE'))) add({ id: 'R11', sev: 'unsafe', title: 'Motor frame not grounded', msg: 'Motor M1\'s PE terminal is not connected back to the supply PE (through the PE bar). A fault to the frame would leave it energized.', refs: ['NEC 250.118', 'NEC 250.122', 'NEC 430.242'], nodeIds: [motor.id], mistake: 'missing-ground' });
    else pass('R11a', 'Motor frame is bonded to PE.');
  }
  for (const bp of m.byRole('backplate')) {
    if (!peOnly.has(m.n(bp.id, 'GND'))) add({ id: 'R11', sev: 'unsafe', title: 'Backplate/enclosure not bonded', msg: 'The backplate bond stud isn\'t tied to the PE bar.', refs: ['NEC 250.118', 'UL 508A (grounding section)'], nodeIds: [bp.id], mistake: 'missing-ground' });
    else pass('R11b', 'Backplate/enclosure bonded to PE.');
  }
  if (supply && !m.byRole('pebar').length) add({ id: 'R12', sev: 'sloppy', title: 'No PE bar', msg: 'Land every ground on a PE bar instead of doubling up terminals.', mistake: 'missing-ground' });
  for (const x of xfs) {
    if (allLive.xf[x.id].taps === 'unpowered') continue;
    if (!peOnly.has(m.n(x.id, 'X2'))) add({ id: 'R12', sev: 'sloppy', title: 'X2 not bonded', msg: `${tag(x)} X2 isn't bonded to PE. With X2 grounded, a ground fault on the X1 side blows the fuse instead of sitting there waiting for someone to touch it.`, refs: ['NEC 250.20', 'NEC 250.30'], nodeIds: [x.id], mistake: 'x2-not-bonded' });
    else pass('R12x', `${tag(x)} X2 is bonded to PE.`);
  }
  // line or control voltage straight onto PE
  for (const s of allLive.sources) {
    if (s.label.startsWith('X2')) continue;
    if (pe && reach(m, [s.net], { allClosed: false, disc: true, coils: new Set() }).has(pe)) add({ id: 'R13', sev: 'unsafe', title: 'Live conductor tied to ground', msg: `${s.label} is wired to PE. That's a ground fault.`, refs: ['NEC 250.4'], mistake: 'short' });
  }

  // ---------- sloppy workmanship ----------
  for (const p of m.parts) {
    const def = m.defOf(p);
    if (def.fixed) continue;
    const used = def.terminals.some((t) => (m.wireCount.get(pin(p.id, t.id)) || 0) > 0);
    if (!used) add({ id: 'R12', sev: 'sloppy', title: 'Unused part', msg: `${tag(p)} (${def.short}) is mounted but not wired. Remove it or wire it.`, nodeIds: [p.id], mistake: 'orphan' });
  }
  for (const [pp, c] of m.wireCount) if (c > 2) { const [nid, t] = pp.split(':'); const n = m.parts.find((x) => x.id === nid); add({ id: 'R12', sev: 'sloppy', title: 'Too many wires on one terminal', msg: `${tag(n)}:${t} has ${c} wires. Most terminals are rated for one or two conductors; use a jumper or terminal block.`, nodeIds: [nid], mistake: 'crowded' }); }
  const mixed = m.wires.filter((w) => { const a = m.termType.get(w.a), b = m.termType.get(w.b); return a !== b && !isBond(w); });
  if (mixed.length) add({ id: 'R12', sev: 'sloppy', title: 'Wire type mismatch', msg: `${mixed.length} wire${mixed.length > 1 ? 's' : ''} join${mixed.length > 1 ? '' : 's'} a power terminal to a control terminal (shown orange). Power wiring is black, AC control red, PE green; a mixed wire usually means something is landed in the wrong place.`, refs: ['NEC 200.6', 'NEC 250.119', 'UL 508A (wiring practice)'], mistake: 'color' });

  const order = { unsafe: 0, broken: 1, sloppy: 2 };
  findings.sort((a, b) => order[a.sev] - order[b.sev]);
  const count = (s) => findings.filter((f) => f.sev === s).length;
  const placed = m.parts.filter((p) => !m.defOf(p).fixed).length;
  return {
    findings, correct, sim,
    counts: { correct: correct.length, unsafe: count('unsafe'), broken: count('broken'), sloppy: count('sloppy') },
    clean: findings.length === 0 && placed > 0,
    model: m,
  };
}

// Wire list for the printable view. Wire numbers are NODE-BASED (style guide section 5): one number per electrical node,
// the same at both ends of every wire that touches it. Line side is L1/L2/L3, ground is PE, the transformer secondary
// terminals are X1 and X2. Control nodes are numbered 1, 2, 3 ... in rung order (the order power flows from X1 through
// the fuse, E-stop, Stop, Start/seal-in, coil and overload contact); power nodes after the disconnect continue the
// count in flow order from L1, L2, L3.
function layersFrom(m, starts, allow) {
  const adj = new Map();
  for (const a of m.arcs) { if (a.a === a.b || !allow(a)) continue; if (!adj.has(a.a)) adj.set(a.a, []); if (!adj.has(a.b)) adj.set(a.b, []); adj.get(a.a).push(a.b); adj.get(a.b).push(a.a); }
  const seen = new Set(starts.filter(Boolean)); const q = [...seen]; const order = [];
  for (let i = 0; i < q.length; i++) for (const y of adj.get(q[i]) || []) if (!seen.has(y)) { seen.add(y); q.push(y); order.push(y); }
  return order;
}
const CTRL_ROLES = new Set(['sfuse', 'estop', 'stop', 'start', 'contactor', 'overload']);
const isCtrl = (a) => CTRL_ROLES.has(a.def.role) && ['fuse', 'contact', 'coil'].includes(a.el.kind);
export function wiringList(nodes, edges) {
  const m = buildModel(nodes, edges, PARTS);
  const nameOf = new Map();
  const supply = m.byRole('supply')[0];
  if (supply) ['L1', 'L2', 'L3'].forEach((p) => nameOf.set(m.n(supply.id, p), p));
  if (supply) nameOf.set(m.n(supply.id, 'PE'), 'PE');
  m.byRole('xfmr').forEach((x) => { if (!nameOf.has(m.n(x.id, 'X1'))) nameOf.set(m.n(x.id, 'X1'), 'X1'); if (!nameOf.has(m.n(x.id, 'X2'))) nameOf.set(m.n(x.id, 'X2'), 'X2'); });
  let i = 1;
  const give = (net) => { if (net && !nameOf.has(net)) nameOf.set(net, String(i++)); };
  const xf = m.byRole('xfmr')[0];
  if (xf) layersFrom(m, [m.n(xf.id, 'X1')], isCtrl).forEach(give);
  if (supply) layersFrom(m, ['L1', 'L2', 'L3'].map((p) => m.n(supply.id, p)), (a) => ['pole', 'fuse', 'heater', 'conductor'].includes(a.el.kind) && !isCtrl(a)).forEach(give);
  const label = (p) => { const [nid, t] = p.split(':'); const n = m.parts.find((x) => x.id === nid); return (n ? n.data.tag : nid) + ':' + t; };
  const rows = m.wires.map((w) => {
    const net = m.netOf.get(w.a);
    if (!nameOf.has(net)) nameOf.set(net, String(i++));
    const ta = m.termType.get(w.a), tb = m.termType.get(w.b);
    const kind = ta === tb ? ta : isBondW(m.termType, w) ? 'pe' : 'mixed';
    return { id: w.id, wire: nameOf.get(net), from: label(w.a), to: label(w.b), kind };
  });
  const rank = (x) => (/^\d+$/.test(x) ? 100 + Number(x) : ['L1', 'L2', 'L3', 'X1', 'X2', 'PE'].indexOf(x));
  rows.sort((a, b) => rank(a.wire) - rank(b.wire) || a.from.localeCompare(b.from));
  return rows;
}
