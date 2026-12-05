// Pre-placed parts, the reference build, and broken demo variants for Module 1.
import { PARTS } from './parts.js';

export const PLATE = { w: 1270, h: 1010 };

const part = (id, defId, tag, x, y, extra = {}) => ({ id, type: 'part', position: { x, y }, data: { defId, tag }, ...extra });
export const fixedNodes = () => [
  part('supply', 'supply', 'X0', 40, 20, { deletable: false }),
  part('bp', 'backplate', 'BP', 1160, 22, { deletable: false }),
  part('motor', 'motor', 'M1', 36, 850, { deletable: false }),
];

const refParts = () => [
  part('qs1', 'disc30', 'Q1', 40, 150),
  part('fu1', 'fuse15', 'F1-F3', 45, 318),
  part('pf', 'pfuse', 'F4-F5', 330, 318),
  part('k1', 'k120', 'K1', 30, 480),
  part('t1', 'xfmr100', 'T1', 320, 480),
  part('fu6', 'sfuse', 'F6', 560, 480),
  part('f2', 'ol55', 'OL1', 30, 670),
  part('sb1', 'estop', 'S1', 560, 660),
  part('sb2', 'stop', 'S2', 690, 660),
  part('sb3', 'start', 'S3', 820, 660),
  part('pe', 'pebar', 'PE', 860, 30),
];

let eid = 0;
const w = (s, sh, t, th) => ({ id: 'w' + (++eid), source: s, sourceHandle: sh, target: t, targetHandle: th });
const refWires = () => {
  eid = 0;
  const out = [];
  for (const p of ['1', '2', '3']) {
    out.push(w('supply', 'L' + p, 'qs1', 'L' + p));
    out.push(w('qs1', 'T' + p, 'fu1', 'L' + p));
    out.push(w('fu1', 'T' + p, 'k1', 'L' + p));
    out.push(w('k1', 'T' + p, 'f2', 'L' + p));
    out.push(w('f2', 'T' + p, 'motor', 'T' + p));
  }
  out.push(
    // control transformer primary, fused, 480 V series taps
    w('fu1', 'T1', 'pf', 'L1'), w('fu1', 'T2', 'pf', 'L2'),
    w('pf', 'T1', 't1', 'H1'), w('pf', 'T2', 't1', 'H4'), w('t1', 'H2', 't1', 'H3'),
    // control circuit: X1 - F6 - E-stop - Stop - Start || K1 13/14 - A1 ... A2 - OL1 95/96 - X2
    w('t1', 'X1', 'fu6', 'L'), w('fu6', 'T', 'sb1', '11'), w('sb1', '12', 'sb2', '11'), w('sb2', '12', 'sb3', '13'),
    w('sb3', '14', 'k1', 'A1'), w('k1', '13', 'sb3', '13'), w('k1', '14', 'sb3', '14'),
    w('k1', 'A2', 'f2', '95'), w('f2', '96', 't1', 'X2'),
    // grounding
    w('supply', 'PE', 'pe', 'P1'), w('t1', 'X2', 'pe', 'P2'), w('motor', 'PE', 'pe', 'P3'), w('bp', 'GND', 'pe', 'P4'),
  );
  return out;
};

export function referenceBuild() {
  return { nodes: [...fixedNodes(), ...refParts()], edges: refWires() };
}

const drop = (edges, pred) => edges.filter((e) => !pred(e));
const has = (e, n, h) => (e.source === n && e.sourceHandle === h) || (e.target === n && e.targetHandle === h);

// Broken demos: each one is the reference build with one classic mistake
export const VARIANTS = {
  'no-overload': { label: 'Missing overload relay', make: (b) => {
    const nodes = b.nodes.filter((n) => n.id !== 'f2');
    let edges = drop(b.edges, (e) => e.source === 'f2' || e.target === 'f2');
    edges.push(w('k1', 'T1', 'motor', 'T1'), w('k1', 'T2', 'motor', 'T2'), w('k1', 'T3', 'motor', 'T3'), w('k1', 'A2', 't1', 'X2'));
    return { nodes, edges };
  } },
  'coil-480': { label: 'Coil wired to 480 V line', make: (b) => {
    let edges = drop(b.edges, (e) => has(e, 'fu6', 'T') || has(e, 'f2', '96') && has(e, 't1', 'X2'));
    edges.push(w('fu1', 'T1', 'sb1', '11'), w('f2', '96', 'fu1', 'T2'));
    return { nodes: b.nodes, edges };
  } },
  'dc-coil': { label: '24 VDC coil contactor on 120 VAC', make: (b) => ({ nodes: b.nodes.map((n) => (n.id === 'k1' ? { ...n, data: { ...n.data, defId: 'k24' } } : n)), edges: b.edges }) },
  'estop-bypass': { label: 'E-stop jumpered out', make: (b) => ({ nodes: b.nodes, edges: [...b.edges, w('sb1', '11', 'sb1', '12')] }) },
  'no-seal-in': { label: 'No seal-in contact', make: (b) => ({ nodes: b.nodes, edges: drop(b.edges, (e) => has(e, 'k1', '13') || has(e, 'k1', '14')) }) },
  'no-xfmr-fuse': { label: 'Transformer not fused', make: (b) => {
    const nodes = b.nodes.filter((n) => n.id !== 'pf' && n.id !== 'fu6');
    const edges = drop(b.edges, (e) => ['pf', 'fu6'].includes(e.source) || ['pf', 'fu6'].includes(e.target));
    edges.push(w('fu1', 'T1', 't1', 'H1'), w('fu1', 'T2', 't1', 'H4'), w('t1', 'X1', 'sb1', '11'));
    return { nodes, edges };
  } },
  'no-ground': { label: 'Motor frame not grounded', make: (b) => ({ nodes: b.nodes, edges: drop(b.edges, (e) => has(e, 'motor', 'PE')) }) },
  'wrong-taps': { label: 'Transformer taps set for 240 V', make: (b) => ({ nodes: b.nodes, edges: [...drop(b.edges, (e) => has(e, 't1', 'H2') && has(e, 't1', 'H3')), w('t1', 'H1', 't1', 'H3'), w('t1', 'H2', 't1', 'H4')] }) },
};

export function variantBuild(key) { return VARIANTS[key].make(referenceBuild()); }

export function nextTag(defId, nodes) {
  const def = PARTS[defId];
  const same = nodes.filter((n) => n.data && PARTS[n.data.defId] && PARTS[n.data.defId].role === def.role).length;
  const start = (def.tagStart || 1) + same * (def.tagCount || 1);
  if (def.role === 'pebar') return same ? 'PE' + (same + 1) : 'PE';
  return def.tagBase + start + ((def.tagCount || 1) > 1 ? '-' + def.tagBase + (start + def.tagCount - 1) : '');
}
