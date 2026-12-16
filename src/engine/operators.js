// Pure logic for lesson 6: operators, contact blocks, pilot lights and the Start/Stop station. No React, no DOM, so a shared
// circuit playground can reuse it. All wording and values are generic training examples.
//
//   operator      the part your hand touches (button, knob, mushroom head). It only MOVES things.
//   contact block the switch part behind the operator (NO or NC). It is the part that opens or closes the circuit.
//   state         { pos: 'rest' | 'pressed' | 'latched' | <selector position> }
import { solve } from './rungs.js';

// kind: 'push' (spring return), 'latching' (stays down until twisted/released), 'selector' (stays where you put it),
// 'springsel' (selector that springs back to its centre position).
export const OPERATORS = {
  flush: { name: 'Flush pushbutton', kind: 'push', note: 'Sits level with the plate. Hard to press by accident. Common for Start.' },
  extended: { name: 'Extended pushbutton', kind: 'push', note: 'Sticks out a little. Easy to find and press. Common for Stop.' },
  mushroom: { name: 'Mushroom pushbutton', kind: 'push', note: 'A big round head you can slap with a palm. It springs back when you let go.' },
  estop: { name: 'Emergency stop (mushroom, twist to release)', kind: 'latching', note: 'A big head that locks down when pressed. You twist or pull it to release it.' },
  selector2: { name: 'Two-position selector', kind: 'selector', positions: ['OFF', 'ON'], rest: 'OFF', note: 'A knob that stays where you leave it.' },
  selector3: { name: 'Three-position selector (Hand-Off-Auto)', kind: 'selector', positions: ['HAND', 'OFF', 'AUTO'], rest: 'OFF', note: 'A knob with three stops. It stays where you leave it.' },
  springsel: { name: 'Spring-return selector', kind: 'springsel', positions: ['LEFT', 'CENTRE', 'RIGHT'], rest: 'CENTRE', note: 'Turn it and hold. It springs back to the centre when you let go.' },
};
export const OPERATOR_IDS = Object.keys(OPERATORS);

// A button either springs back (momentary) or stays (maintained). Latching is the maintained kind with a release step.
export const isMomentary = (id) => ['push', 'springsel'].includes(OPERATORS[id].kind);
export const isMaintained = (id) => !isMomentary(id);

export const restState = (id) => ({ pos: OPERATORS[id].rest || 'rest' });

// press / release for buttons. A latching operator stays latched after release; a push operator does not.
export function press(id, st) {
  const k = OPERATORS[id].kind;
  if (k === 'push') return { pos: 'pressed' };
  if (k === 'latching') return { pos: 'latched' };
  return st;
}
export function release(id, st) {
  const k = OPERATORS[id].kind;
  if (k === 'push') return { pos: 'rest' };
  if (k === 'springsel') return { pos: OPERATORS[id].rest };
  return st;
}
// twist (or pull) to release a latched emergency stop
export const twistRelease = (id, st) => (OPERATORS[id].kind === 'latching' ? { pos: 'rest' } : st);
// turn a selector to a position (it stays there; a spring-return one springs back on release())
export function select(id, st, pos) {
  const o = OPERATORS[id];
  return o.positions && o.positions.includes(pos) ? { pos } : st;
}

// A contact block is { kind: 'NO' | 'NC', at?: [positions] }. A pushbutton block is moved when the operator is pressed or
// latched. A selector block is moved when the knob is in one of its `at` positions.
export function actuated(id, st, block) {
  const o = OPERATORS[id];
  if (o.kind === 'push' || o.kind === 'latching') return st.pos === 'pressed' || st.pos === 'latched';
  return (block.at || []).includes(st.pos);
}
// NO is closed only while actuated. NC is closed only while NOT actuated.
export const blockClosed = (block, isActuated) => (block.kind === 'NO' ? isActuated : !isActuated);
export const stackState = (id, st, blocks) => blocks.map((b) => { const a = actuated(id, st, b); return { ...b, actuated: a, closed: blockClosed(b, a) }; });

// ---- pilot lights ----
// A lamp is wired to ONE source. `sys` is the machine state: { power, run, tripped, estop }.
export const LAMP_SOURCES = {
  power: { label: 'control power is on', on: (s) => !!s.power },
  run: { label: 'the motor contactor K1 is on (its NO contact feeds the lamp)', on: (s) => !!s.power && !!s.run && !s.tripped },
  stopped: { label: 'the motor contactor K1 is off (its NC contact feeds the lamp)', on: (s) => !!s.power && !s.run },
  fault: { label: 'the overload has tripped (its NO contact feeds the lamp)', on: (s) => !!s.power && !!s.tripped },
};
// lit = the source is on and the bulb is good. Push-to-test connects the lamp straight to power, so it tests the bulb alone.
export function lampLit(lamp, sys, { ptt = false, burnt = false } = {}) {
  if (burnt) return false;
  if (ptt && sys.power) return true;
  return !!LAMP_SOURCES[lamp.source].on(sys);
}

// ---- colours: common practice for indicators and buttons (training summary; real sites follow their own standard) ----
export const COLOR_CODE = {
  red: { name: 'Red', lamp: 'Danger, stop or fault', button: 'Stop or emergency stop' },
  yellow: { name: 'Yellow (amber)', lamp: 'Caution or abnormal', button: 'Reset or override' },
  green: { name: 'Green', lamp: 'Running, ready or safe', button: 'Start' },
  blue: { name: 'Blue', lamp: 'Action needed', button: 'Reset or a special action' },
  white: { name: 'White', lamp: 'Power on or neutral status', button: 'Start or other (no stop meaning)' },
  black: { name: 'Black', lamp: null, button: 'Start or other (no stop meaning)' },
};
export const LAMP_COLORS = Object.keys(COLOR_CODE).filter((c) => COLOR_CODE[c].lamp);
export const BUTTON_COLORS = Object.keys(COLOR_CODE);
// the lamp colour for a situation id
export const LAMP_FOR = { fault: 'red', 'e-stop': 'red', stopped: 'red', caution: 'yellow', run: 'green', ready: 'green', power: 'white', 'action-needed': 'blue' };

// ---- the Start/Stop station: which contact type each device needs ----
export const STATION_DEVICES = {
  ESTOP_PB: { desig: 'S1', label: 'E-stop' },
  STOP_PB: { desig: 'S2', label: 'Stop' },
  START_PB: { desig: 'S3', label: 'Start' },
};
// answers: { start: 'NO'|'NC', stop: 'NO'|'NC', estop: 'NO'|'NC' } -> hardwired rung (rungs.js tokens)
export function stationRung({ start, stop, estop }) {
  const tok = (kind, tag) => `${kind}:${tag}`;
  return [{ coil: 'K1', desig: 'K1', logic: [tok(estop, 'ESTOP_PB'), tok(stop, 'STOP_PB'), { or: [[tok(start, 'START_PB')], ['K:K1']] }, 'NC:MOTOR_OL'] }];
}
// Run the standard checks on a station. Returns { runs, holds, stops, estops, failSafe } booleans.
export function stationBehaviour(answers) {
  const rung = stationRung(answers);
  const go = (steps) => { let prev = {}; let last = {}; for (const s of steps) { const r = solve(rung, { dev: Object.fromEntries((s.press || []).map((t) => [t, true])), cut: Object.fromEntries((s.cut || []).map((t) => [t, true])), supply: true, prev }); prev = r.coils; last = r.coils; } return !!last.K1; };
  return {
    runs: go([{ press: ['START_PB'] }]),
    holds: go([{ press: ['START_PB'] }, { press: [] }]),
    idle: !go([{ press: [] }]),
    stops: !go([{ press: ['START_PB'] }, { press: [] }, { press: ['STOP_PB'] }]),
    estops: !go([{ press: ['START_PB'] }, { press: [] }, { press: ['ESTOP_PB'] }]),
    // a broken Stop wire must stop the machine (fail-safe) and a broken E-stop wire must too
    failSafe: !go([{ press: ['START_PB'] }, { press: [] }, { cut: ['STOP_PB'] }]) && !go([{ press: ['START_PB'] }, { press: [] }, { cut: ['ESTOP_PB'] }]),
  };
}
export const stationGood = (a) => { const b = stationBehaviour(a); return b.runs && b.holds && b.idle && b.stops && b.estops && b.failSafe; };

// Contact blocks a bench shows for each operator when the lesson does not give its own.
export const DEFAULT_BLOCKS = {
  flush: [{ kind: 'NO' }, { kind: 'NC' }],
  extended: [{ kind: 'NO' }, { kind: 'NC' }],
  mushroom: [{ kind: 'NO' }, { kind: 'NC' }],
  estop: [{ kind: 'NC' }, { kind: 'NC' }],
  selector2: [{ kind: 'NO', at: ['ON'] }, { kind: 'NC', at: ['ON'] }],
  selector3: [{ kind: 'NO', at: ['HAND'], label: 'HAND' }, { kind: 'NO', at: ['AUTO'], label: 'AUTO' }],
  springsel: [{ kind: 'NO', at: ['LEFT'], label: 'LEFT' }, { kind: 'NO', at: ['RIGHT'], label: 'RIGHT' }],
};
export const blocksFor = (id, override) => (override && override[id]) || DEFAULT_BLOCKS[id];
