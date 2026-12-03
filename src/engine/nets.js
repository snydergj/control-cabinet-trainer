// Net model: every terminal is a vertex, every wire merges two terminals into one net
// (union-find). Each component element becomes an arc between the nets its two terminals sit on.
import { PARTS } from '../data/parts.js';

export const pin = (nodeId, term) => nodeId + ':' + term;

class UnionFind {
  constructor() { this.p = new Map(); }
  add(x) { if (!this.p.has(x)) this.p.set(x, x); }
  find(x) { let r = x; while (this.p.get(r) !== r) r = this.p.get(r); let c = x; while (this.p.get(c) !== r) { const n = this.p.get(c); this.p.set(c, r); c = n; } return r; }
  union(a, b) { this.p.set(this.find(a), this.find(b)); }
}

export function buildModel(nodes, edges, lib = PARTS) {
  const parts = nodes.filter((n) => n.type === 'part' && lib[n.data.defId]);
  const uf = new UnionFind();
  const termType = new Map();
  for (const n of parts) for (const t of lib[n.data.defId].terminals) { uf.add(pin(n.id, t.id)); termType.set(pin(n.id, t.id), t.type); }
  const wires = [];
  for (const e of edges) {
    const a = pin(e.source, e.sourceHandle), b = pin(e.target, e.targetHandle);
    if (!termType.has(a) || !termType.has(b)) continue;
    uf.union(a, b); wires.push({ id: e.id, a, b });
  }
  const netOf = new Map();
  const nets = new Map();
  for (const p of termType.keys()) { const r = uf.find(p); netOf.set(p, r); if (!nets.has(r)) nets.set(r, []); nets.get(r).push(p); }
  const arcs = [];
  for (const n of parts) {
    const def = lib[n.data.defId];
    def.elements.forEach((el, i) => arcs.push({ id: n.id + '#' + i, node: n, def, el, a: netOf.get(pin(n.id, el.a)), b: netOf.get(pin(n.id, el.b)) }));
  }
  const byRole = (role) => parts.filter((n) => lib[n.data.defId].role === role);
  const defOf = (n) => lib[n.data.defId];
  const wireCount = new Map();
  for (const w of wires) { wireCount.set(w.a, (wireCount.get(w.a) || 0) + 1); wireCount.set(w.b, (wireCount.get(w.b) || 0) + 1); }
  return { parts, wires, nets, netOf, arcs, byRole, defOf, termType, wireCount, n: (id, t) => netOf.get(pin(id, t)) };
}

// Is an arc conducting in a given state?
// st = { allClosed, disc, coils:Set, olTrip, estopOpen, stopPressed, startPressed }
export function conducts(arc, st) {
  const k = arc.el.kind;
  if (k === 'coil' || k === 'winding') return false;
  if (st.allClosed) return true;
  if (k === 'conductor' || k === 'fuse' || k === 'heater') return true;
  const role = arc.def.role;
  if (k === 'pole') {
    if (role === 'disconnect') return st.disc !== false;
    if (role === 'contactor') return !!(st.coils && st.coils.has(arc.node.id));
    return true;
  }
  if (k === 'contact') {
    let act = false;
    if (role === 'contactor') act = !!(st.coils && st.coils.has(arc.node.id));
    else if (role === 'overload') act = !!st.olTrip;
    else if (role === 'estop') act = !!st.estopOpen;
    else if (role === 'stop') act = !!st.stopPressed;
    else if (role === 'start') act = !!st.startPressed;
    return arc.el.nc ? !act : act;
  }
  return true;
}

// nets reachable from a set of start nets through conducting arcs (optionally skipping some arcs)
export function reach(model, starts, st, skip = null) {
  const adj = new Map();
  for (const a of model.arcs) {
    if (a.a === a.b || !conducts(a, st) || (skip && skip(a))) continue;
    if (!adj.has(a.a)) adj.set(a.a, []); if (!adj.has(a.b)) adj.set(a.b, []);
    adj.get(a.a).push(a.b); adj.get(a.b).push(a.a);
  }
  const seen = new Set(starts.filter(Boolean)); const q = [...seen];
  while (q.length) { const x = q.pop(); for (const y of adj.get(x) || []) if (!seen.has(y)) { seen.add(y); q.push(y); } }
  return seen;
}
