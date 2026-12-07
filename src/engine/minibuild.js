// The small rule-graded Build used by lessons 2-21 (style guide section 2: every lesson has a Build). Pure functions.
//
//   build = {
//     kind: 'mini', title, brief,                     brief/hints/labels may use [[glossary]] links
//     task: { type: 'assign', slots: [...] }          pick or type a value per slot (meter setup, wire choice, terminal numbers, an I/O point)
//         | { type: 'relay', coil, desig, devices, palette, layout, scenarios }   fill a Start/Stop style rung and test it
//     checks: [...]   each is graded with a tick or a cross and a hint
//     solution: { slotId: value }                     shown after two failed attempts
//     success: 'one line shown when every check passes'
//     calc: 'vdrop'   optional: a shared calculator (src/content/calcs.js) shown beside the task when the Build needs maths
//   }
//   assign slot  { id, label, type?: 'select' (default) | 'number', options?: [{ value, text }], unit? }
//   assign check { id, label, slot, equals | oneOf: [..] | range: [min, max], hint }
//   relay palette [{ value: 'NC:STOP_PB', text: 'Stop button S2 (NC)' }]  (a value is a token from src/engine/rungs.js)
//   relay layout  e.g. ['a', 'b', { or: [['c'], ['d']] }, 'e']  slot ids placed in order; an { or } is a parallel group
//   relay scenarios { start: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: [], expect: { K1: true } }] } }
//   relay check   { id, label, scenario, hint }
import { solve, validateRungs, parseToken } from './rungs.js';
import { CALCS } from '../content/calcs.js';

export const BUILD_TYPES = ['assign', 'relay'];

const slotIdsOfLayout = (layout) => layout.flatMap((it) => (typeof it === 'string' ? [it] : it.or.flatMap(slotIdsOfLayout)));

export function validateBuild(b) {
  const e = [];
  if (!b || b.kind !== 'mini') return ['build.kind must be "mini"'];
  if (!b.title) e.push('build needs a title');
  if (!b.brief) e.push('build needs a brief');
  if (!b.success) e.push('build needs a success line');
  if (b.calc != null && !CALCS[b.calc]) e.push(`build calculator "${b.calc}" is not one of the shared calculators`);
  if (!b.task || !BUILD_TYPES.includes(b.task.type)) return [...e, `task.type must be one of ${BUILD_TYPES.join(', ')}`];
  if (!Array.isArray(b.checks) || b.checks.length < 2) e.push('build needs 2+ checks');
  const ids = new Set();
  (b.checks || []).forEach((c) => { if (!c.id || ids.has(c.id)) e.push(`check id "${c.id}" missing or duplicated`); ids.add(c.id); if (!c.label) e.push(`check ${c.id} needs a label`); if (!c.hint) e.push(`check ${c.id} needs a hint`); });
  if (!b.solution || typeof b.solution !== 'object') e.push('build needs a solution object');
  if (b.task.type === 'assign') {
    const slots = b.task.slots || []; if (!slots.length) e.push('assign needs slots[]');
    const sid = new Set(slots.map((s) => s.id));
    slots.forEach((s) => { if (!s.id || !s.label) e.push('every slot needs id and label'); if ((s.type || 'select') === 'select' && (!Array.isArray(s.options) || s.options.length < 2)) e.push(`slot ${s.id} needs options[] (2+)`); });
    (b.checks || []).forEach((c) => { if (!sid.has(c.slot)) e.push(`check ${c.id} points at unknown slot "${c.slot}"`); if (!('equals' in c) && !c.oneOf && !c.range) e.push(`check ${c.id} needs equals, oneOf or range`); });
    slots.forEach((s) => { if (!(s.id in (b.solution || {}))) e.push(`solution is missing slot "${s.id}"`); else if ((s.type || 'select') === 'select' && !s.options.some((o) => String(o.value) === String(b.solution[s.id]))) e.push(`solution for "${s.id}" is not one of its options`); });
    if (!e.length) { const r = grade(b, b.solution); r.checks.forEach((c) => { if (!c.ok) e.push(`the solution fails check ${c.id}`); }); }
  } else {
    const t = b.task;
    if (!t.coil) e.push('relay needs a coil'); if (!Array.isArray(t.layout) || !t.layout.length) e.push('relay needs layout[]');
    if (!Array.isArray(t.palette) || t.palette.length < 3) e.push('relay needs palette[] (3+)');
    (t.palette || []).forEach((p) => { if (!parseToken(p.value)) e.push(`palette value "${p.value}" is not a rung token`); });
    const slots = Array.isArray(t.layout) ? slotIdsOfLayout(t.layout) : [];
    slots.forEach((s) => { if (!(s in (b.solution || {}))) e.push(`solution is missing slot "${s}"`); else if (!(t.palette || []).some((p) => p.value === b.solution[s])) e.push(`solution for "${s}" is not in the palette`); });
    (b.checks || []).forEach((c) => { if (!t.scenarios || !t.scenarios[c.scenario]) e.push(`check ${c.id} points at unknown scenario "${c.scenario}"`); });
    if (!e.length) { const r = grade(b, b.solution); r.checks.forEach((c) => { if (!c.ok) e.push(`the solution fails check ${c.id}`); }); const g = relayRungs(b, b.solution); const ve = validateRungs(g); if (ve.length) e.push(...ve); }
  }
  return e;
}

// Turn the learner's slot choices into a rung (relay builds). An empty slot is simply left out.
export function relayLogic(task, answers) {
  const walk = (layout) => layout.flatMap((it) => {
    if (typeof it === 'string') return answers[it] ? [answers[it]] : [];
    const branches = it.or.map(walk).filter((b) => b.length);
    return branches.length >= 2 ? [{ or: branches }] : branches.length === 1 ? branches[0] : [];
  });
  return walk(task.layout);
}
export const relayRungs = (b, answers) => [{ logic: relayLogic(b.task, answers), coil: b.task.coil, desig: b.task.desig, label: b.task.label || 'coil' }];

function runScenario(rungs, steps) {
  let prev = {};
  for (let i = 0; i < steps.length; i++) {
    const dev = Object.fromEntries((steps[i].press || []).map((t) => [t, true]));
    const cut = Object.fromEntries((steps[i].cut || []).map((t) => [t, true]));
    const s = solve(rungs, { dev, cut, supply: true, prev });
    prev = s.coils;
    for (const [coil, want] of Object.entries(steps[i].expect || {})) if (!!s.coils[coil] !== !!want) return { ok: false, step: i };
  }
  return { ok: true };
}

const matches = (c, v) => {
  if ('equals' in c) return String(v) === String(c.equals) || (v !== '' && v != null && !Number.isNaN(Number(v)) && typeof c.equals === 'number' && Math.abs(Number(v) - c.equals) <= (c.tolerance || 0));
  if (c.oneOf) return c.oneOf.map(String).includes(String(v));
  if (c.range) { const n = Number(v); return v !== '' && v != null && Number.isFinite(n) && n >= c.range[0] && n <= c.range[1]; }
  return false;
};

// -> { checks: [{ id, label, ok, hint }], allOk }
export function grade(b, answers) {
  const checks = b.checks.map((c) => {
    let ok;
    if (b.task.type === 'assign') ok = matches(c, answers[c.slot]);
    else ok = runScenario(relayRungs(b, answers), b.task.scenarios[c.scenario].steps).ok;
    return { id: c.id, label: c.label, ok: !!ok, hint: c.hint };
  });
  return { checks, allOk: checks.every((c) => c.ok) };
}

export const emptyAnswers = (b) => (b.task.type === 'assign' ? Object.fromEntries(b.task.slots.map((s) => [s.id, ''])) : Object.fromEntries(slotIdsOfLayout(b.task.layout).map((s) => [s, ''])));
export const MISSES_BEFORE_SOLUTION = 2;
