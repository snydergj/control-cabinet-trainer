// Tiny solver for HARDWIRED control rungs, used by the interactive lesson widgets.
// It mirrors the "compact rung format" of the Ladder Logic course (strings and { or: [[..],[..]] }) but the
// tokens are relay-panel contacts, not PLC instructions. Pure functions: no React, no DOM.
//
//   rung   = { logic: [item, ...], coil: 'K1' }          power enters at X1, flows left to right, ends at the coil
//   item   = 'NO:TAG'    contact that is closed only while device TAG is actuated (a Start button)
//          | 'NC:TAG'    contact that is closed unless device TAG is actuated (Stop, E-stop, overload contact)
//          | 'K:COIL'    auxiliary NO contact of a coil: closed while that coil is energized (the seal-in)
//          | 'KB:COIL'   auxiliary NC contact of a coil: closed while that coil is OFF
//          | 'FU:TAG'    fuse: closed unless it is "cut" (blown)
//          | { or: [[item, ...], [item, ...]] }   parallel paths (one level of nesting allowed inside branches)
//
//   state  = { dev: { TAG: true }, cut: { TAG: true }, supply: true, prev: { K1: true } }
//   prev = coil states from the last solve; this is the "memory" that lets a seal-in hold after Start is released.
//   dev = device actuated (pressed, latched, tripped). cut = the field wire to that device is broken: its contact is OPEN
//   whatever it is (an NC device with a cut wire looks pressed; an NO device with a cut wire can never close).

export const KINDS = ['NO', 'NC', 'K', 'KB', 'FU'];

export function parseToken(tok) {
  const m = /^(NO|NC|KB|K|FU):([A-Za-z][A-Za-z0-9_]*)$/.exec(String(tok));
  return m ? { kind: m[1], tag: m[2] } : null;
}

// every device/coil tag a rung list mentions: { devices:Set, coils:Set (read via K/KB), written:Set (coil outputs) }
export function tagsOf(rungs) {
  const devices = new Set(), reads = new Set(), written = new Set();
  const walk = (items) => items.forEach((it) => {
    if (typeof it === 'string') { const p = parseToken(it); if (!p) return; (p.kind === 'K' || p.kind === 'KB' ? reads : devices).add(p.tag); }
    else if (it && Array.isArray(it.or)) it.or.forEach(walk);
  });
  rungs.forEach((r) => { walk(r.logic || []); if (r.coil) written.add(r.coil); });
  return { devices, reads, written };
}

export function validateRungs(rungs) {
  const errs = [];
  if (!Array.isArray(rungs) || !rungs.length) return ['rungs must be a non-empty array'];
  const walk = (items, where) => items.forEach((it, i) => {
    if (typeof it === 'string') { if (!parseToken(it)) errs.push(`${where}[${i}]: bad token "${it}"`); }
    else if (it && Array.isArray(it.or)) { if (it.or.length < 2) errs.push(`${where}[${i}]: or needs 2+ branches`); it.or.forEach((b, j) => walk(b, `${where}[${i}].or[${j}]`)); }
    else errs.push(`${where}[${i}]: not a token or { or }`);
  });
  rungs.forEach((r, i) => { if (!r.coil) errs.push(`rung ${i}: missing coil`); walk(r.logic || [], `rung ${i}`); });
  const { reads, written } = tagsOf(rungs);
  reads.forEach((t) => { if (!written.has(t)) errs.push(`K:${t} reads a coil no rung drives`); });
  return errs;
}

function closed(kind, tag, st, coils) {
  const cut = !!(st.cut && st.cut[tag]);
  if (kind === 'FU') return !cut;
  if (kind === 'K') return !!coils[tag] && !cut;
  if (kind === 'KB') return !coils[tag] && !cut;
  const on = !!(st.dev && st.dev[tag]);
  if (cut) return false;
  return kind === 'NO' ? on : !on;
}

// Evaluate one sequence; returns { nodes, out } where each node knows if power reached its left (inLive) and passed its right (outLive).
function evalSeq(items, live, st, coils) {
  const nodes = [];
  let p = live;
  for (const it of items) {
    if (typeof it === 'string') {
      const { kind, tag } = parseToken(it);
      const c = closed(kind, tag, st, coils);
      nodes.push({ t: 'c', token: it, kind, tag, closed: c, inLive: p, outLive: p && c, cut: !!(st.cut && st.cut[tag]) });
      p = p && c;
    } else {
      const bs = it.or.map((b) => evalSeq(b, p, st, coils));
      const out = bs.some((b) => b.out);
      nodes.push({ t: 'or', branches: bs, inLive: p, outLive: out });
      p = out;
    }
  }
  return { nodes, out: p };
}

export function solve(rungs, st = {}) {
  const supply = st.supply !== false;
  let coils = { ...(st.prev || {}) };   // start from the previous coil states so a seal-in can hold
  let res = [];
  for (let iter = 0; iter < 12; iter++) {
    res = rungs.map((r) => ({ coil: r.coil, ...evalSeq(r.logic || [], supply, st, coils) }));
    const next = {};
    res.forEach((r) => { next[r.coil] = !!r.out; });
    const same = Object.keys({ ...coils, ...next }).every((k) => !!coils[k] === !!next[k]);
    coils = next;
    if (same) break;
  }
  return { coils, rungs: res.map((r) => ({ coil: r.coil, nodes: r.nodes, live: supply, coilOn: !!coils[r.coil] })) };
}
