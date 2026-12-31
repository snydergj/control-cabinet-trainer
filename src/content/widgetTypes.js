// The interactive widget types a lesson slide may use (`slide.widget = { type, caption, tryIt, challenge, ...config }`).
// Pure data + validation, importable by node tests. The React components live in src/components/widgets/.
//
// Common keys on every widget:
//   caption    one line shown above the widget (glossary links allowed)
//   tryIt      list of "👉" steps shown under it
//   challenge  { text, doneText, need: [event, ...] }  turns green when every event in `need` has happened
import { SYMBOLS, SYMBOL_IDS } from './symbols.js';
import { validateRungs, tagsOf } from '../engine/rungs.js';
import { METER_EVENTS, DIAL_IDS } from '../engine/meter.js';
import { stripMatches, jumpersFor, chainNumbers } from '../engine/terminals.js';
import { faultLoop, BOND_PARTS, BOND_IDS } from '../engine/grounding.js';
import { OPERATORS, OPERATOR_IDS, isMomentary, LAMP_SOURCES, LAMP_COLORS, blocksFor } from '../engine/operators.js';
import { TARGETS as SENSOR_TARGETS, SENSOR_FAULTS } from '../engine/sensors.js';
import { CONTACT_FORMS, SOCKET_PAIRS, SUPPRESSOR_PARTS } from '../engine/relays.js';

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
  // ---- lesson 2: Ohm's law and the multimeter ----
  triangle: { doc: "Ohm's law triangle: tap V, I or R to cover it and see the formula. Config: sets [{v,i,r}] with v = i x r.", events: () => ['cover:v', 'cover:i', 'cover:r', 'new'],
    validate: (w) => { const e = []; if (!Array.isArray(w.sets) || !w.sets.length) return ['triangle needs sets[]']; w.sets.forEach((s, k) => { if (!(s.v > 0 && s.i > 0 && s.r > 0) || Math.abs(s.i * s.r - s.v) > 1e-9) e.push(`triangle set ${k} must satisfy v = i x r`); }); return e; } },
  dcloop: { doc: 'A DC loop. Config: parts (subset of source, resistor, lamp, switch, in that order), voltages [V], ohms [R], rating (W, optional), showPower, lampOhms, lampFull.', events: () => ['volts', 'ohms', 'open', 'close', 'hot', 'bright'],
    validate: (w) => { const e = []; const order = ['source', 'resistor', 'lamp', 'switch']; const parts = w.parts || []; if (!parts.includes('source')) e.push('dcloop needs parts[] with "source"'); parts.forEach((p) => { if (!order.includes(p)) e.push(`dcloop part "${p}" unknown`); });
      if (parts.map((p) => order.indexOf(p)).some((v, k, a) => k && v <= a[k - 1])) e.push('dcloop parts must be in order: source, resistor, lamp, switch');
      if (w.rating != null && !parts.includes('resistor')) e.push('dcloop rating needs a resistor'); return e; } },
  meter: { doc: 'A multimeter model. Config: tests [{id,label,vdc,vac,ohm,cont,live}], dials (subset of the dial ids). See src/engine/meter.js.', events: (w) => METER_EVENTS(w.tests || []),
    validate: (w) => { const e = []; if (!Array.isArray(w.tests) || !w.tests.length) return ['meter needs tests[]']; const ids = new Set(); w.tests.forEach((t) => { if (!t.id || !t.label) e.push('meter test needs id and label'); if (ids.has(t.id)) e.push(`meter test id "${t.id}" repeated`); ids.add(t.id); }); (w.dials || []).forEach((d) => { if (!DIAL_IDS.includes(d)) e.push(`meter dial "${d}" unknown`); }); return e; } },
  rangepick: { doc: 'Pick a manual range or Auto. Config: signals [{label,value}], ranges [{max,dec}] (small to large).', events: () => ['ol', 'coarse', 'fit', 'auto'],
    validate: (w) => { const e = []; if (!Array.isArray(w.signals) || !w.signals.length) e.push('rangepick needs signals[]'); if (!Array.isArray(w.ranges) || w.ranges.length < 2) e.push('rangepick needs ranges[] (2+)'); else if (w.ranges.some((r, k, a) => k && r.max <= a[k - 1].max)) e.push('rangepick ranges must grow'); return e; } },
  spot: { doc: 'Tap every item you would reject. Config: items [{id,text,bad,why}].', events: () => ['found-all', 'wrong'],
    validate: (w) => { const e = []; if (!Array.isArray(w.items) || w.items.length < 3) return ['spot needs items[] (3+)']; if (!w.items.some((x) => x.bad)) e.push('spot needs at least one bad item'); w.items.forEach((x) => { if (!x.id || !x.text || !x.why) e.push('spot item needs id, text and why'); }); return e; } },
  sequence: { doc: 'Tap the steps in the right order. Config: steps [{text, hint}] listed in the correct order, doneNote.', events: () => ['ordered', 'wrong'],
    validate: (w) => (Array.isArray(w.steps) && w.steps.length >= 3 && w.steps.every((x) => x.text) ? [] : ['sequence needs steps[] (3+) each with text']) },
  // ---- lesson 3: wire, AWG and wire colour (src/components/widgets/WireLab.jsx, maths in src/engine/wire.js) ----
  gauge: { doc: 'AWG sizes drawn to scale from the gauge formula. Config: sizes [AWG numbers], start.', events: (w) => ['thinnest', 'thickest', ...(w.sizes || []).map((n) => 'size:' + n)],
    validate: (w) => (Array.isArray(w.sizes) && w.sizes.length >= 3 && w.sizes.every((n) => Number.isInteger(n) && n >= 4 && n <= 30) ? [] : ['gauge needs sizes[] (3+ AWG numbers from 4 to 30)']) },
  wireheat: { doc: 'Current vs wire size, training heat model (not an ampacity table). Config: sizes [AWG], amps [A], start {awg, amps}.', events: () => ['hot', 'fixed', 'cool'],
    validate: (w) => { const e = []; if (!Array.isArray(w.sizes) || w.sizes.length < 2 || !w.sizes.every((n) => Number.isInteger(n) && n >= 4 && n <= 30)) e.push('wireheat needs sizes[] (2+ AWG numbers)'); if (!Array.isArray(w.amps) || w.amps.length < 2 || !w.amps.every((a) => a > 0)) e.push('wireheat needs amps[] (2+ positive)'); return e; } },
  vrun: { doc: 'Voltage drop on a two-wire run (uses the vdrop calculator maths). Config: volts, amps, lengths [ft], sizes [AWG], limit (%), start.', events: () => ['long', 'size', 'big-drop', 'fixed'],
    validate: (w) => { const e = []; if (!(w.volts > 0) || !(w.amps > 0)) e.push('vrun needs volts and amps > 0'); if (!Array.isArray(w.lengths) || w.lengths.length < 2) e.push('vrun needs lengths[] (2+)'); if (!Array.isArray(w.sizes) || w.sizes.length < 2) e.push('vrun needs sizes[] (2+)'); return e; } },
  bend: { doc: 'Bend solid and stranded wire until the solid one cracks. Config: solidLife (bends, default 6).', events: () => ['bend:solid', 'bend:stranded', 'cracked'], validate: (w) => (w.solidLife == null || (Number.isInteger(w.solidLife) && w.solidLife >= 3) ? [] : ['bend solidLife must be an integer of 3 or more']) },
  strip: { doc: 'Pick a strip length for a ferrule. Config: target (mm), tol (mm), lengths [mm].', events: () => ['short', 'long', 'right'],
    validate: (w) => (w.target > 0 && Array.isArray(w.lengths) && w.lengths.length >= 3 ? [] : ['strip needs target > 0 and lengths[] (3+)']) },
  match: { doc: 'Match each item to one of the shared options. Config: options [{value,text,swatch?}], items [{id,text,answer (value or [values]),why}].', events: () => ['matched', 'wrong'],
    validate: (w) => { const e = []; if (!Array.isArray(w.options) || w.options.length < 2) return ['match needs options[] (2+)']; if (!Array.isArray(w.items) || w.items.length < 2) return ['match needs items[] (2+)']; const vals = new Set(w.options.map((o) => o.value)); w.items.forEach((x) => { if (!x.id || !x.text || !x.why) e.push('match item needs id, text and why'); [].concat(x.answer).forEach((a) => { if (!vals.has(a)) e.push(`match item ${x.id}: answer "${a}" is not an option`); }); }); return e; } },
  // ---- lesson 4: terminal blocks and wire numbering (src/components/widgets/TermLab.jsx, logic in src/engine/terminals.js) ----
  tstrip: { doc: 'A terminal strip on a DIN rail: add jumpers and see which terminals become one node. Config: count, strip (e.g. X1), labels [per terminal], goal [[terminal numbers to join]], start [jumpers].', events: () => ['jumper', 'unjumper', 'goal', 'wrong'],
    validate: (w) => { const e = []; if (!Number.isInteger(w.count) || w.count < 3 || w.count > 12) return ['tstrip needs count (3 to 12)'];
      (w.goal || []).forEach((g) => { const s = [...g].sort((a, b) => a - b); if (s.length < 2 || s.some((t) => !Number.isInteger(t) || t < 1 || t > w.count) || s.some((t, k) => k && t !== s[k - 1] + 1)) e.push('tstrip goal groups must be runs of 2+ neighbouring terminals'); });
      if (w.goal && !e.length && !stripMatches(w.count, jumpersFor(w.goal), w.goal)) e.push('tstrip goal cannot be reached');
      if (w.labels && w.labels.length > w.count) e.push('tstrip has more labels than terminals'); return e; } },
  wirenum: { doc: 'Node-based wire numbers along one series path. Config: chain [{tag, name, pass (true = terminal block)}], from (left rail), to (right rail), numbers [choices].', events: () => ['numbered', 'same', 'wrong'],
    validate: (w) => { const e = []; if (!Array.isArray(w.chain) || w.chain.length < 2 || !w.chain.every((c) => c.tag)) return ['wirenum needs chain[] (2+) with tags'];
      const right = chainNumbers(w.chain, { from: w.from, to: w.to }); const nums = w.numbers || ['1', '2', '3', '4'];
      right.slice(1, -1).forEach((r) => { if (!nums.includes(r)) e.push(`wirenum numbers[] must include "${r}"`); }); return e; } },
  torque: { doc: 'Tighten a screw clamp: too loose, right, too tight. Config: target, tol, values [example torques], unit.', events: () => ['loose', 'right', 'tight'],
    validate: (w) => { const e = []; if (!(w.target > 0)) e.push('torque needs target > 0'); if (!Array.isArray(w.values) || w.values.length < 3) e.push('torque needs values[] (3+)'); return e; } },
  // ---- lesson 5: grounding and bonding (src/components/widgets/BondLab.jsx, logic in src/engine/grounding.js) ----
  faultloop: { doc: 'A live wire touches a metal box: pick the fault path and see the fault current (Ohm\'s law), the box voltage and whether the fuse opens. Config: paths [{id, label, ohms (null = no path)}], volts, rLine, fuseAmps, rBody (all example values).',
    events: (w) => ['fast', 'slow', 'never', 'touch', 'shock', ...(w.paths || []).map((p) => 'path:' + p.id)],
    validate: (w) => { const e = []; if (!Array.isArray(w.paths) || w.paths.length < 2) return ['faultloop needs paths[] (2+)'];
      w.paths.forEach((p) => { if (!p.id || !p.label) e.push('faultloop path needs id and label'); if (p.ohms != null && !(p.ohms >= 0)) e.push(`faultloop path "${p.id}" ohms must be 0 or more, or null`); });
      if (!e.length && w.paths.some((p) => !faultLoop({ volts: w.volts, rLine: w.rLine, rPath: p.ohms, fuseAmps: w.fuseAmps, rBody: w.rBody }).ok)) e.push('faultloop values must be positive');
      const need = (w.challenge && w.challenge.need) || []; const outcomes = new Set(w.paths.map((p) => faultLoop({ volts: w.volts, rLine: w.rLine, rPath: p.ohms, fuseAmps: w.fuseAmps, rBody: w.rBody }).clears));
      need.filter((n) => ['fast', 'slow', 'never'].includes(n)).forEach((n) => { if (!outcomes.has(n)) e.push(`faultloop challenge needs "${n}" but no path gives it`); });
      if (need.includes('shock') && !outcomes.has('never')) e.push('faultloop "shock" needs a path where the fuse never opens'); return e; } },
  bondmap: { doc: `Bond every metal part back to the ground bar; a part is grounded only when its bond is good and the part it bonds to is grounded. Config: parts (subset of ${BOND_IDS.join(', ')}), start {part: method}.`,
    events: (w) => ['all-bonded', 'bad', ...(w.parts || []).map((p) => 'bonded:' + p)],
    validate: (w) => { const e = []; if (!Array.isArray(w.parts) || !w.parts.length) return ['bondmap needs parts[]']; w.parts.forEach((p) => { if (!BOND_PARTS[p]) e.push(`bondmap part "${p}" unknown (known: ${BOND_IDS.join(', ')})`); });
      Object.entries(w.start || {}).forEach(([p, m]) => { if (!BOND_PARTS[p] || !BOND_PARTS[p].methods.some((x) => x.id === m)) e.push(`bondmap start "${p}: ${m}" unknown`); }); return e; } },
  x2bond: { doc: 'A 120 V control circuit (X1, F1, Stop, Start, K1, X2): choose which transformer side is bonded, make ground faults on wires 2 and 3, press Start and Stop. Config: bonds (subset of X2, X1, none), faults (subset of 1, 2, 3), start.',
    events: (w) => [...(w.bonds || ['X2', 'X1', 'none']).map((b) => 'bond:' + b), 'blown', 'runaway', 'hidden', 'running', 'stopped'],
    validate: (w) => { const e = []; (w.bonds || []).forEach((b) => { if (!['X2', 'X1', 'none'].includes(b)) e.push(`x2bond bond "${b}" unknown`); }); (w.faults || []).forEach((f) => { if (!['1', '2', '3'].includes(f)) e.push(`x2bond fault "${f}" must be wire 1, 2 or 3`); });
      if (w.start && !(w.bonds || ['X2', 'X1', 'none']).includes(w.start)) e.push('x2bond start must be one of bonds'); return e; } },
  // ---- lesson 6: pushbuttons, selector switches and pilot lights (src/components/widgets/StationLab.jsx, logic in src/engine/operators.js) ----
  opbench: { doc: 'Press, hold, twist or turn an operator and watch its contact blocks. Config: ops (list of operator ids from src/engine/operators.js), blocks (optional {opId: [{kind, at, label}]}), colors (optional {opId: k|r|g|y}).',
    events: (w) => ['used', 'returned', 'stayed', 'released', ...(w.ops || []).flatMap((o) => ['used:' + o, 'returned:' + o, 'stayed:' + o, 'released:' + o])],
    validate: (w) => { if (!Array.isArray(w.ops) || !w.ops.length) return ['opbench needs ops[]'];
      const e = []; w.ops.forEach((o) => { if (!OPERATOR_IDS.includes(o)) e.push(`opbench operator "${o}" unknown (known: ${OPERATOR_IDS.join(', ')})`); else if (!blocksFor(o, w.blocks)) e.push(`opbench operator "${o}" has no contact blocks`); });
      (w.challenge && w.challenge.need || []).forEach((n) => { const m = /^(returned|stayed|released):(\w+)$/.exec(n); if (!m) return; const o = OPERATORS[m[2]]; if (!o) return;
        if (m[1] === 'returned' && !(isMomentary(m[2]))) e.push(`opbench challenge "${n}": ${m[2]} does not spring back`);
        if (m[1] === 'stayed' && isMomentary(m[2]) && o.kind !== 'springsel' && o.kind !== 'push') e.push(`opbench challenge "${n}" cannot happen`);
        if (m[1] === 'stayed' && isMomentary(m[2])) e.push(`opbench challenge "${n}": ${m[2]} springs back, it does not stay`);
        if (m[1] === 'released' && o.kind !== 'latching') e.push(`opbench challenge "${n}": only a latching operator is twisted to release`); });
      return e; } },
  blockstack: { doc: 'Stack NO and NC contact blocks behind one operator and press it. Config: op (default flush), max (default 4), start (list of NO/NC), goal ({NO: n, NC: n}), goalText.',
    events: () => ['add:NO', 'add:NC', 'removed', 'pressed', 'goal'],
    validate: (w) => { const e = []; if (w.op && !OPERATOR_IDS.includes(w.op)) e.push(`blockstack operator "${w.op}" unknown`); if (w.op && ['selector2', 'selector3', 'springsel'].includes(w.op)) e.push('blockstack needs a push operator');
      (w.start || []).forEach((k) => { if (!['NO', 'NC'].includes(k)) e.push(`blockstack start "${k}" must be NO or NC`); });
      const g = w.goal || { NO: 1, NC: 1 }; if ((g.NO || 0) + (g.NC || 0) > (w.max || 4)) e.push('blockstack goal needs more blocks than max'); return e; } },
  pilotbench: { doc: 'Pilot lights wired to different sources. Config: lamps [{id, desig, label, color, source}] (source: power, run, stopped, fault), controls (subset of run, trip, ptt, burn), start ({power, run, tripped}).',
    events: (w) => ['run', 'stop', 'tripped', 'ptt', 'ptt-lit', 'burnt', 'found-bulb', ...(w.lamps || []).map((l) => 'lit:' + l.id)],
    validate: (w) => { if (!Array.isArray(w.lamps) || !w.lamps.length) return ['pilotbench needs lamps[]']; const e = [];
      w.lamps.forEach((l) => { if (!l.id || !l.label || !l.desig) e.push('pilotbench lamp needs id, desig and label'); if (!LAMP_SOURCES[l.source]) e.push(`pilotbench lamp "${l.id}" source "${l.source}" unknown`); if (!LAMP_COLORS.includes(l.color)) e.push(`pilotbench lamp "${l.id}" colour "${l.color}" unknown`);
        if (l.color === 'red' && !['fault', 'stopped'].includes(l.source)) e.push(`pilotbench lamp "${l.id}": red is for stop or fault only`); });
      return e; } },
  relaybench: { doc: 'Control relay coil and contacts (single, forms A/B/C, DPDT, or latching). Config: mode, form?, loads?.',
    events: () => ['energize', 'deenergize', 'switched', 'form-A', 'form-B', 'form-C', 'set', 'reset', 'power-off', 'held-after-loss'],
    validate: (w) => {
      const e = [];
      if (w.mode && !['single', 'forms', 'dpdt', 'latch'].includes(w.mode)) e.push(`relaybench mode "${w.mode}" unknown`);
      if (w.form && !CONTACT_FORMS[w.form]) e.push(`relaybench form "${w.form}" unknown`);
      return e;
    } },
  socketmap: { doc: 'DIN-rail relay socket terminal continuity and isolation tester. Config: pairs?.',
    events: () => ['coil-on', 'coil-off', 'check-com-nc', 'check-com-no', 'check-isolated', 'check-coil'],
    validate: (w) => {
      if (!w.pairs) return [];
      if (!Array.isArray(w.pairs) || !w.pairs.length) return ['socketmap pairs must be a non-empty array'];
      return w.pairs.filter((p) => !SOCKET_PAIRS[p]).map((p) => `socketmap unknown pair "${p}"`);
    } },
  suppressor: { doc: 'Inductive kick and surge suppressor bench (DC flyback diode or AC RC snubber). Config: supply, parts?.',
    events: (w) => ['energize', 'spike', 'suppressed', 'short', ...(w.parts || ['none', 'diode', 'diode-rev', 'rc']).map((p) => 'pick-' + p)],
    validate: (w) => {
      const e = [];
      if (w.supply && !['dc', 'ac'].includes(w.supply)) e.push(`suppressor supply "${w.supply}" unknown`);
      if (w.parts) {
        if (!Array.isArray(w.parts) || !w.parts.length) e.push('suppressor parts must be a non-empty array');
        else w.parts.forEach((p) => { if (!SUPPRESSOR_PARTS[p]) e.push(`suppressor unknown part "${p}"`); });
      }
      return e;
    } },
  psubench: { doc: '24 V DC power supply bench (stages, label explorer, or current-limit/short simulator). Config: mode (stages|label|limit).',
    events: (w) => {
      if (w.mode === 'label') return ['inspect-input', 'inspect-output', 'inspect-rating', 'inspect-dcok', 'inspect-vadj'];
      if (w.mode === 'limit') return ['normal', 'overload', 'short', 'clear-short'];
      return ['ac-on', 'ac-off', 'stage-ac-in', 'stage-rectifier', 'stage-switcher', 'stage-regulator'];
    },
    validate: (w) => (['stages', 'label', 'limit'].includes(w.mode || 'stages') ? [] : ['psubench mode "' + w.mode + '" unknown']) },
  psusizer: { doc: '24 V DC power supply load-calculation and temperature derating sizer. Config: showTemp?, startLoads?, startRating?, startTemp?.',
    events: () => ['toggle-load', 'pick-psu', 'fits', 'overload', 'derate'],
    validate: () => [] },
  dcwirebench: { doc: '24 V DC polarity, DC breaker vs AC breaker, and +24 V / 0 V distribution bench. Config: mode (polarity|breaker|distribute).',
    events: (w) => {
      if (w.mode === 'breaker') return ['pick-dc', 'pick-ac', 'clear-dc', 'arc-ac', 'reset'];
      if (w.mode === 'distribute') return ['fault-b1', 'clear-b1', '0v-open', '0v-closed', 'bond-on', 'bond-off'];
      return ['dev-lamp', 'dev-relay-diode', 'dev-plc', 'reversed', 'normal'];
    },
    validate: (w) => (['polarity', 'breaker', 'distribute'].includes(w.mode || 'polarity') ? [] : ['dcwirebench mode "' + w.mode + '" unknown']) },
  plcbench: { doc: 'PLC overview bench (relay vs PLC compare, rack modules, discrete signals, or safety boundary). Config: mode (compare|rack|discrete|safety).',
    events: (w) => {
      if (w.mode === 'rack') return ['mod-psu', 'mod-cpu', 'mod-in', 'mod-out'];
      if (w.mode === 'discrete') return ['dev-start', 'dev-stop', 'dev-prox', 'dev-limit', 'actuate-on', 'actuate-off'];
      if (w.mode === 'safety') return ['mode-hardwired', 'mode-plc-only', 'estop-press', 'estop-reset', 'cpu-freeze', 'cpu-run'];
      return ['arch-relay', 'arch-plc', 'change-rule'];
    },
    validate: (w) => (['compare', 'rack', 'discrete', 'safety'].includes(w.mode || 'compare') ? [] : ['plcbench mode "' + w.mode + '" unknown']) },
  scanbench: { doc: 'Interactive PLC scan cycle stepper (Read inputs, Run program, Write outputs).',
    events: () => ['btn-on', 'btn-off', 'step-read', 'step-solve', 'step-write'],
    validate: () => [] },
  inputwirebench: { doc: 'Discrete input wiring & optocoupler bench (inside card, pushbutton + COM return, or NO vs NC cut-wire). Config: mode (inside|pb|cutwire).',
    events: (w) => {
      if (w.mode === 'cutwire') return ['no-press', 'no-cut', 'no-fix', 'nc-press', 'nc-cut', 'nc-fix'];
      if (w.mode === 'pb') return ['sw-on', 'sw-off', 'com-on', 'com-off'];
      return ['sw-on', 'sw-off'];
    },
    validate: (w) => (['inside', 'pb', 'cutwire'].includes(w.mode || 'inside') ? [] : ['inputwirebench mode "' + w.mode + '" unknown']) },
  sinksourcebench: { doc: 'Sinking vs sourcing pairing bench and 3-wire 24 V DC sensor bench. Config: mode (match|sensor3).',
    events: (w) => {
      if (w.mode === 'sensor3') return ['target-on', 'target-off', 'blue-open', 'blue-fix', 'swap-on', 'swap-fix'];
      return ['sens-pnp', 'sens-npn', 'com-0v', 'com-24v', 'target-on', 'target-off'];
    },
    validate: (w) => (['match', 'sensor3'].includes(w.mode || 'match') ? [] : ['sinksourcebench mode "' + w.mode + '" unknown']) },
  inputdiagbench: { doc: 'PLC input addressing table and status-LED troubleshooting bench. Config: mode (address|troubleshoot).',
    events: (w) => {
      if (w.mode === 'troubleshoot') return ['case-broken-wire', 'case-missing-com', 'case-plc-stop', 'solve-broken-wire', 'solve-missing-com', 'solve-plc-stop', 'miss'];
      return ['pt-0', 'pt-1', 'pt-2', 'pt-3'];
    },
    validate: (w) => (['address', 'troubleshoot'].includes(w.mode || 'address') ? [] : ['inputdiagbench mode "' + w.mode + '" unknown']) },
  checklist: { doc: 'Tick-off list. Config: items[].', events: () => ['all'], validate: (w) => (Array.isArray(w.items) && w.items.length >= 2 ? [] : ['checklist needs items[] (2+)']) },

  // ---- lesson 10: PLC outputs ----
  outbench: { doc: 'PLC output overview bench (scan write step, inside the output module, or relay/transistor/triac types). Config: mode (scan|inside|types).',
    events: (w) => {
      if (w.mode === 'inside') return ['part-opto', 'part-switch', 'part-led', 'part-term', 'part-com', 'cmd-on', 'cmd-off'];
      if (w.mode === 'types') return ['type-relay', 'type-transistor', 'type-triac', 'load-dc', 'load-ac', 'cmd-on', 'cmd-off'];
      return ['start-on', 'start-off', 'step-read', 'step-solve', 'step-write'];
    },
    validate: (w) => (['scan', 'inside', 'types'].includes(w.mode || 'scan') ? [] : ['outbench mode "' + w.mode + '" unknown']) },
  outwirebench: { doc: 'PLC output wiring bench (sourcing vs sinking transistor outputs, output common group, or pilot light circuit). Config: mode (sinksource|common|lamp).',
    events: (w) => {
      if (w.mode === 'common') return ['com-on', 'com-off', 'o0-on', 'o0-off', 'o1-on', 'o1-off', 'o2-on', 'o2-off'];
      if (w.mode === 'lamp') return ['cmd-on', 'cmd-off', 'fuse-bad', 'fuse-good', 'wire-bad', 'wire-good', 'lamp-bad', 'lamp-good'];
      return ['kind-sourcing', 'kind-sinking', 'cmd-on', 'cmd-off', 'load-0v', 'load-24v'];
    },
    validate: (w) => (['sinksource', 'common', 'lamp'].includes(w.mode || 'sinksource') ? [] : ['outwirebench mode "' + w.mode + '" unknown']) },
  outpowerbench: { doc: 'PLC output rating and load sizing bench, or output fuse bench. Config: mode (rating|fuse), perPoint, perGroup (example amps).',
    events: (w) => {
      if (w.mode === 'fuse') return ['fuse-ok', 'fuse-none', 'short', 'clear-short', 'replace'];
      return ['load-lamp', 'load-relay', 'load-valve', 'load-incand', 'load-big', 'group-add', 'group-reset'];
    },
    validate: (w) => (['rating', 'fuse'].includes(w.mode || 'rating') ? [] : ['outpowerbench mode "' + w.mode + '" unknown']) },
  outloadbench: { doc: 'Inductive load turn-off spike bench, surge suppression bench, or interposing relay bench. Config: mode (spike|suppress|interpose).',
    events: (w) => {
      if (w.mode === 'suppress') return ['supply-dc', 'supply-ac', 'supp-none', 'supp-diode', 'supp-diode-reversed', 'supp-varistor', 'supp-rc', 'turn-on', 'turn-off'];
      if (w.mode === 'interpose') return ['direct', 'relay-added', 'cmd-on', 'cmd-off'];
      return ['load-lamp', 'load-inductive', 'turn-on', 'turn-off', 'spike-seen'];
    },
    validate: (w) => (['spike', 'suppress', 'interpose'].includes(w.mode || 'spike') ? [] : ['outloadbench mode "' + w.mode + '" unknown']) },
  outdiagbench: { doc: 'Output status LED troubleshooting bench, or output safety boundary bench. Config: mode (leds|safety).',
    events: (w) => {
      if (w.mode === 'safety') return ['mode-safety', 'mode-plc', 'estop-press', 'estop-reset', 'stuck-on', 'stuck-off'];
      return ['case-program', 'case-blown-fuse', 'case-healthy', 'solve-program', 'solve-blown-fuse', 'solve-healthy', 'miss'];
    },
    validate: (w) => (['leds', 'safety'].includes(w.mode || 'leds') ? [] : ['outdiagbench mode "' + w.mode + '" unknown']) },
  // ---- lesson 11: sensors ----
  sensordetect: { doc: 'Sensor detection bench. Config: mode (intro|inductive|range|throughbeam|retro|diffuse), desig, secondDesig, targets[], startTarget.',
    events: (w) => ['present', 'absent', 'detected', 'missed', 'nonmetal', 'moved', 'dirty', 'misaligned', 'false-detection', ...(w.targets || Object.keys(SENSOR_TARGETS)).map((t) => 'target-' + t)],
    validate: (w) => {
      const e = [];
      if (!['intro', 'inductive', 'range', 'throughbeam', 'retro', 'diffuse'].includes(w.mode || 'inductive')) e.push('sensordetect mode "' + w.mode + '" unknown');
      for (const t of [...(w.targets || []), ...(w.startTarget ? [w.startTarget] : [])]) if (!SENSOR_TARGETS[t]) e.push('sensordetect target "' + t + '" unknown');
      return e;
    } },
  sensorwire: { doc: 'Sensor power, cable, connector and PNP/NPN input wiring. Config: mode (supply|fuse|cable|connector|pnp|npn|input|compare), desig, supplyDesig, fuseDesig, terminal, plcDesig, kind, stage, wireStart.',
    events: () => ['supply-on', 'supply-off', 'fuse-good', 'fuse-blown', 'cut-brown', 'cut-blue', 'cut-signal', 'connected', 'unplugged',
      'com-0v', 'com-24v', 'com-open', 'kind-pnp', 'kind-npn', 'present', 'absent', 'on-pnp', 'on-npn', 'mismatch-pnp', 'mismatch-npn',
      'wire-brown', 'wire-white', 'wire-blue', 'wire-black', 'compare-cut', 'compare-present', 'compare-absent', 'compare-repaired'],
    validate: (w) => {
      const e = [];
      if (!['supply', 'fuse', 'cable', 'connector', 'pnp', 'npn', 'input', 'compare'].includes(w.mode || 'input')) e.push('sensorwire mode "' + w.mode + '" unknown');
      if (w.kind && !['pnp', 'npn'].includes(w.kind)) e.push('sensorwire kind "' + w.kind + '" unknown');
      if (w.stage && !['supply', 'fuse', 'full'].includes(w.stage)) e.push('sensorwire stage "' + w.stage + '" unknown');
      return e;
    } },
  sensordiag: { doc: 'Sensor troubleshooting cases or safety boundary. Config: mode (diagnose|safety), cases[] from SENSOR_FAULTS, desig.',
    events: (w) => (w.mode === 'safety' ? ['safety-unsafe', 'safety-stopped'] : ['miss', ...(w.cases || Object.keys(SENSOR_FAULTS)).map((c) => 'solved-' + c)]),
    validate: (w) => {
      const e = [];
      if (!['diagnose', 'safety'].includes(w.mode || 'diagnose')) e.push('sensordiag mode "' + w.mode + '" unknown');
      for (const c of w.cases || []) if (!SENSOR_FAULTS[c]) e.push('sensordiag case "' + c + '" unknown');
      return e;
    } },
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
