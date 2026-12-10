// Pure helpers for lesson 4 (terminal blocks and wire numbering). No React, no DOM: a shared circuit playground can import them.
// One wire-numbering scheme for the whole app (style guide section 5): one number per electrical node, the same number at
// every end of every wire on that node. A terminal block passes a wire straight through, so it does not start a new node.

// A strip of `count` terminals (numbered 1..count). `jumpers` lists the left terminal of each jumper: 3 joins 3 and 4.
// Returns the groups of terminals that are one electrical node, in strip order, e.g. [[1], [2], [3, 4], [5]].
export function stripNodes(count, jumpers = []) {
  const j = new Set(jumpers);
  const groups = [];
  for (let t = 1; t <= count; t++) {
    if (t > 1 && j.has(t - 1)) groups[groups.length - 1].push(t);
    else groups.push([t]);
  }
  return groups;
}

// Does the strip join exactly the goal groups (every goal group is one node, and nothing else is joined)?
export function stripMatches(count, jumpers, goal) {
  const key = (g) => g.join('-');
  const want = new Set(goal.map((g) => key([...g].sort((a, b) => a - b))));
  const joined = stripNodes(count, jumpers).filter((g) => g.length > 1).map(key);
  return joined.length === want.size && joined.every((k) => want.has(k));
}

// The jumpers (left terminal numbers) that make the goal groups. Each goal group must be a run of neighbours.
export function jumpersFor(goal) {
  return goal.flatMap((g) => { const s = [...g].sort((a, b) => a - b); return s.slice(0, -1); });
}

// Node-based wire numbers along one series path. `chain` is the devices from the left rail to the right rail, in order;
// an item with `pass: true` is a terminal block (the wire passes through, same node). The wire before the first item
// is on the left rail (`from`, for example '+24V'); the wire after the last item is on the right rail (`to`, for example '0V').
// Returns one number per wire: wires.length === chain.length + 1. Control nodes count 1, 2, 3 ... in rung order.
export function chainNumbers(chain, { from = '+24V', to = '0V', start = 1 } = {}) {
  if (!chain.length) return [from];
  const out = [from];
  let n = start - 1;
  let node = from;
  chain.forEach((it, i) => {
    if (i === chain.length - 1) { out.push(to); return; }   // the last device lands on the right rail
    if (!it.pass) { n += 1; node = String(n); }               // a real device starts a new node; a terminal block does not
    out.push(node);
  });
  return out;
}

// Screw torque against the maker's value (example numbers). Returns 'loose', 'right', 'tight' or 'invalid'.
export function judgeTorque(value, target, tol = 0.1) {
  if (!Number.isFinite(value) || value < 0 || !Number.isFinite(target) || target <= 0) return 'invalid';
  if (value < target - tol) return 'loose';
  if (value > target + tol) return 'tight';
  return 'right';
}

// Newton-metres to pound-inches (1 N·m is about 8.85 lb-in). Labels often give both.
export const nmToLbIn = (nm) => nm * 8.8507;
