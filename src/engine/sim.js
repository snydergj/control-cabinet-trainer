// Circuit simulation: sources, transformer taps, fixed-point coil solve (so seal-in works).
import { reach, pin } from './nets.js';

export const PHASES = ['L1', 'L2', 'L3'];

// returns [{label, net, sys, volts}] for the 480 V supply
export function supplySources(model) {
  const s = model.byRole('supply')[0];
  if (!s) return [];
  return PHASES.map((p) => ({ label: p, net: model.n(s.id, p), sys: 'L', volts: 480 }));
}

// labels of the given sources reaching a net, under state st
function labelsAt(model, sources, st) {
  const map = new Map(); // net -> Set(labels)
  for (const src of sources) {
    for (const net of reach(model, [src.net], st)) { if (!map.has(net)) map.set(net, new Set()); map.get(net).add(src.label); }
  }
  return (net) => map.get(net) || new Set();
}

// Transformer status under st: tap configuration and output voltage
export function xfmrStatus(model, node, st, lineAt) {
  const n = (t) => model.n(node.id, t);
  const L = (t) => lineAt(n(t));
  const two = (a, b) => { const A = L(a), B = L(b); for (const x of A) for (const y of B) if (x !== y) return true; return false; };
  const j = (a, b) => n(a) === n(b);
  const anyLine = ['H1', 'H2', 'H3', 'H4'].some((t) => L(t).size > 0);
  if (j('H2', 'H3') && !j('H1', 'H3') && two('H1', 'H4')) return { taps: 'ok', out: 120 };
  if (j('H1', 'H3') && j('H2', 'H4') && two('H1', 'H2')) return { taps: 'parallel', out: 240 };
  if ((two('H1', 'H2') && !j('H2', 'H3')) || (two('H3', 'H4') && !j('H2', 'H3'))) return { taps: 'half', out: 240 };
  if (two('H1', 'H4') && !j('H2', 'H3')) return { taps: 'open', out: 0 };
  if (j('H2', 'H3') && (two('H1', 'H2') || two('H3', 'H4'))) return { taps: 'shorted', out: 0 };
  return { taps: anyLine ? 'oneleg' : 'unpowered', out: 0 };
}

// All live sources (supply + transformer secondaries) under st
export function liveSources(model, st) {
  const sup = supplySources(model);
  const lineAt = labelsAt(model, sup, st);
  const out = [...sup];
  const xf = {};
  model.byRole('xfmr').forEach((node, i) => {
    const s = xfmrStatus(model, node, st, lineAt);
    xf[node.id] = s;
    if (s.out > 0) {
      const sfx = i === 0 ? '' : '@' + node.data.tag;
      out.push({ label: 'X1' + sfx, net: model.n(node.id, 'X1'), sys: 'X' + i, volts: s.out });
      out.push({ label: 'X2' + sfx, net: model.n(node.id, 'X2'), sys: 'X' + i, volts: s.out });
    }
  });
  return { sources: out, xf, lineAt };
}

export function coilSupply(model, node, sources, labelsOf) {
  const A = labelsOf(model.n(node.id, 'A1')), B = labelsOf(model.n(node.id, 'A2'));
  const sysOf = (l) => sources.find((s) => s.label === l);
  for (const a of A) for (const b of B) {
    if (a === b) continue;
    const sa = sysOf(a), sb = sysOf(b);
    if (sa && sb && sa.sys === sb.sys) return { energized: true, volts: sa.volts, sys: sa.sys };
  }
  return { energized: false };
}

// Fixed-point solve: returns energized coils, sources, shorts, motor phases
export function simulate(model, st0, prevCoils = new Set()) {
  let coils = new Set(prevCoils);
  let res;
  for (let it = 0; it < 12; it++) {
    const st = { ...st0, coils };
    const { sources, xf } = liveSources(model, st);
    const labelsOf = labelsAt(model, sources, st);
    const next = new Set();
    for (const k of model.byRole('contactor')) if (coilSupply(model, k, sources, labelsOf).energized) next.add(k.id);
    res = { st, sources, xf, labelsOf, coils: next };
    const same = next.size === coils.size && [...next].every((x) => coils.has(x));
    coils = next;
    if (same) break;
  }
  // shorts: a source net reaching another source's label
  const shorts = [];
  for (const s of res.sources) for (const l of res.labelsOf(s.net)) if (l !== s.label && s.label < l) shorts.push([s.label, l]);
  // re-evaluate with final coils so the reported state is consistent
  const st = { ...st0, coils };
  const live = liveSources(model, st);
  const labelsOf = labelsAt(model, live.sources, st);
  const motors = model.byRole('motor').map((m) => ({ id: m.id, phases: ['T1', 'T2', 'T3'].map((t) => [...labelsOf(model.n(m.id, t))].filter((l) => PHASES.includes(l))) }));
  const running = motors.map((m) => m.phases.every((p) => p.length === 1) && new Set(m.phases.map((p) => p[0])).size === 3);
  const sh = new Set(shorts.map((x) => x.join('-')));
  for (const s of live.sources) for (const l of labelsOf(s.net)) if (l !== s.label && s.label < l) sh.add(s.label + '-' + l);
  return { coils, sources: live.sources, xf: live.xf, labelsOf, motors, running: running.length > 0 && running.every(Boolean), shorts: [...sh] };
}

export { pin };
