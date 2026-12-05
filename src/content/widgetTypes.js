// The interactive widget types a lesson slide may use (`slide.widget = { type, caption, tryIt, challenge, ...config }`).
// Pure data + validation, importable by node tests. The React components live in src/components/widgets/.
//
// Common keys on every widget:
//   caption    one line shown above the widget (glossary links allowed)
//   tryIt      list of "👉" steps shown under it
//   challenge  { text, doneText, need: [event, ...] }  turns green when every event in `need` has happened
import { SYMBOLS, SYMBOL_IDS } from './symbols.js';
import { validateRungs, tagsOf } from '../engine/rungs.js';

export const POWER_PARTS = ['supply', 'disconnect', 'fuses', 'contactor', 'overload', 'motor'];
export const STARTER_CONTROLS = ['disc', 'loto', 'blow', 'coil', 'coiltoggle', 'jam', 'reset', 'swap'];

const STARTER_EVENTS = ['disc-on', 'disc-off', 'locked', 'blown', 'replace', 'coil-on', 'closed', 'jam', 'tripped', 'reset', 'swap', 'running', 'single-phase'];
// event name patterns a rung-based widget can emit
const rungEvents = (rungs, devices) => {
  const { devices: devTags, written } = tagsOf(rungs);
  const ev = [];
  [...devTags, ...(devices || []).map((d) => d.tag)].forEach((t) => { ev.push('press:' + t, 'cut:' + t); });
  written.forEach((c) => ev.push('on:' + c, 'off:' + c, 'hold:' + c));
  return ev;
};

export const WIDGET_TYPES = {
  explorer: { doc: 'Tap parts of the lesson\'s finished drawing to read what each is.', events: () => ['explored'], needsDiagram: true },
  flow: { doc: 'Sliders for voltage and resistance; shows the current.', events: () => ['volts', 'ohms'] },
  acdc: { doc: 'Toggle AC / DC and see the waveform.', events: () => ['ac', 'dc'] },
  phases: { doc: 'Three-phase waves, swap two wires, lose a phase.', events: () => ['swap', 'lose'] },
  probes: { doc: 'Tap two supply terminals to "measure" between them.', events: () => ['ll', 'lpe'] },
  faults: { doc: 'Short circuit, overload, ground fault, open wire: which part protects.', events: () => ['short', 'overload', 'ground', 'open'] },
  symbolguide: { doc: 'Teach symbols: tap a card to read name, meaning and how to spot it; optional ungraded warm-up. Config: symbols [registry ids from src/content/symbols.js].', events: () => ['all-seen'],
    validate: (w) => { const e = []; if (!Array.isArray(w.symbols) || w.symbols.length < 2) e.push('symbolguide needs symbols[] (2+)'); (w.symbols || []).forEach((id) => { if (!SYMBOLS[id]) e.push(`symbol "${id}" is not in src/content/symbols.js (known: ${SYMBOL_IDS.join(', ')})`); }); return e; } },
  symbols: { doc: 'The symbol test: tap the right drawing symbol. Config: ask [{symbol: id, name}], choices [ids]. Only ask for symbols an earlier slide taught (a test checks this).', events: () => ['solved'],
    validate: (w) => { const e = []; if (!Array.isArray(w.ask) || !w.ask.length) e.push('symbols needs ask[]'); if (!Array.isArray(w.choices) || w.choices.length < 3) e.push('symbols needs choices[] (3+)');
      (w.ask || []).forEach((a) => { if (!SYMBOLS[a.symbol]) e.push(`ask symbol "${a.symbol}" unknown`); if (!a.name) e.push('ask item needs a name'); if (!(w.choices || []).includes(a.symbol)) e.push(`choices must include "${a.symbol}"`); });
      (w.choices || []).forEach((c) => { if (!SYMBOLS[c]) e.push(`choice "${c}" unknown`); }); return e; } },
  powerpath: { doc: 'The live power path. Config: parts (subset of POWER_PARTS, in order), controls (STARTER_CONTROLS).', events: () => STARTER_EVENTS,
    validate: (w) => { const e = []; const parts = w.parts || []; if (!parts.length) e.push('powerpath needs parts[]');
      parts.forEach((p) => { if (!POWER_PARTS.includes(p)) e.push(`unknown part "${p}"`); });
      const idx = parts.map((p) => POWER_PARTS.indexOf(p)); if (idx.some((v, i) => i && v <= idx[i - 1])) e.push('parts must be in power-flow order');
      (w.controls || []).forEach((c) => { if (!STARTER_CONTROLS.includes(c)) e.push(`unknown control "${c}"`); }); return e; } },
  starter: { doc: 'The whole starter with the Start/Stop circuit attached. Config: controls.', events: (w) => [...STARTER_EVENTS, ...rungEvents([{ logic: ['NC:ESTOP_PB', 'NC:STOP_PB', { or: [['NO:START_PB'], ['K:K1']] }, 'NC:MOTOR_OL'], coil: 'K1' }])],
    validate: (w) => (w.controls || []).filter((c) => !STARTER_CONTROLS.includes(c)).map((c) => `unknown control "${c}"`) },
  ground: { doc: 'Ground wire vs ground fault.', events: () => ['grounded-fault', 'ungrounded-fault'] },
  transformer: { doc: 'Transformer tap jumpers and the resulting coil voltage.', events: () => ['right', 'wrong'] },
  shortfuse: { doc: 'A short circuit on control wiring, with or without a fuse.', events: () => ['fuse-saved', 'no-fuse'] },
  stopcmp: { doc: 'NC Stop vs NO Stop + relay, with a Cut the wire button on each side.', events: () => ['L:cut:STOP_PB', 'R:cut:STOP_PB', 'L:press:STOP_PB', 'R:press:STOP_PB', 'L:press:START_PB', 'R:press:START_PB', 'L:on:K1', 'R:on:K1', 'L:off:K1', 'R:off:K1'] },
  rungs: { doc: 'Hardwired rung lab. Config: rungs (see src/engine/rungs.js), devices [{tag,label,kind:pb|latch|switch,wiring,color,cuttable}], outputs [{coil,label,show:motor|lamp}].',
    events: (w) => rungEvents(w.rungs || [], w.devices),
    validate: (w) => { const e = validateRungs(w.rungs); if (e.length) return e; const { devices } = tagsOf(w.rungs);
      (w.devices || []).forEach((d) => { if (!devices.has(d.tag)) e.push(`device "${d.tag}" is not used by any rung`); if (!['pb', 'latch', 'switch'].includes(d.kind || 'pb')) e.push(`device "${d.tag}" kind`); if (!['NO', 'NC'].includes(d.wiring)) e.push(`device "${d.tag}" wiring must be NO or NC`); });
      devices.forEach((t) => { if (!(w.devices || []).some((d) => d.tag === t)) e.push(`rung device "${t}" has no button in devices[]`); });
      const coils = new Set(w.rungs.map((r) => r.coil)); (w.outputs || []).forEach((o) => { if (!coils.has(o.coil)) e.push(`output "${o.coil}" is not a coil`); }); return e; } },
  checklist: { doc: 'Tick-off list. Config: items[].', events: () => ['all'], validate: (w) => (Array.isArray(w.items) && w.items.length >= 2 ? [] : ['checklist needs items[] (2+)']) },
};

// Returns a list of problems (empty = fine) for one widget config.
export function validateWidget(w, lesson) {
  const e = [];
  const T = WIDGET_TYPES[w && w.type];
  if (!T) return [`unknown widget type "${w && w.type}" (known: ${Object.keys(WIDGET_TYPES).join(', ')})`];
  if (T.needsDiagram && !(lesson && lesson.diagram)) e.push(`${w.type} needs the lesson to have a diagram`);
  if (T.validate) e.push(...T.validate(w));
  if (w.tryIt && (!Array.isArray(w.tryIt) || w.tryIt.some((t) => typeof t !== 'string'))) e.push('tryIt must be a list of strings');
  if (w.challenge) {
    const c = w.challenge;
    if (!c.text || !c.doneText) e.push('challenge needs text and doneText');
    if (!Array.isArray(c.need) || !c.need.length) e.push('challenge.need must list events');
    else { const ok = new Set(T.events(w)); c.need.forEach((n) => { if (!ok.has(n)) e.push(`challenge event "${n}" is not emitted by a ${w.type} widget (valid: ${[...ok].join(', ')})`); }); }
  }
  return e;
}
