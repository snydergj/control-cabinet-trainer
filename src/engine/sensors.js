// Pure sensor logic (no React, no DOM), reusable by lessons or a shared circuit playground.
// All distances are EXAMPLE training values, not taken from a manufacturer or a code table.
import { chainNumbers } from './terminals.js';

export const TARGETS = {
  steel:     { label: 'Steel',     metal: true,  inductive: 8, diffuse: 120, opaque: true },
  aluminum:  { label: 'Aluminum',  metal: true,  inductive: 4, diffuse: 120, opaque: true },
  cardboard: { label: 'Light cardboard', metal: false, inductive: 0, diffuse: 120, opaque: true },
  black:     { label: 'Black rubber', metal: false, inductive: 0, diffuse: 40, opaque: true },
  glass:     { label: 'Clear glass', metal: false, inductive: 0, diffuse: 0, opaque: false },
};

// Example sensing types. Distances for the two families use separate example scales.
export const SENSING = {
  inductive:    { label: 'Inductive proximity', max: 12, step: 1, start: 2, range: 8, reflectors: false },
  throughbeam:  { label: 'Through-beam', max: 160, step: 10, start: 60, range: 160, paired: true },
  retro:        { label: 'Retroreflective', max: 160, step: 10, start: 60, range: 160, reflector: true },
  diffuse:      { label: 'Diffuse', max: 160, step: 10, start: 60, range: 120 },
};

export function detectTarget({ type = 'inductive', target = 'steel', present = true, distance = 2, dirty = false, misaligned = false } = {}) {
  const t = TARGETS[target];
  const s = SENSING[type];
  if (!t || !s) throw new Error('Unknown sensing type or target');
  let detected = false;
  let reason = 'No target is in front of the sensor.';
  if (type === 'inductive') {
    const range = t.inductive;
    if (present && !t.metal) reason = t.label + ' is not metal, so this inductive sensor ignores it.';
    else if (present && distance > range) reason = t.label + ' is beyond the example sensing range for this metal.';
    else if (present) { detected = true; reason = t.label + ' is metal and close enough to disturb the magnetic field.'; }
    return { detected, range, reason, fault: false };
  }
  // Dirty lenses or poor alignment reduce the light that reaches the receiver.
  const reduced = dirty || misaligned;
  if (type === 'throughbeam' || type === 'retro') {
    if (reduced) {
      return { detected: true, range: s.range, fault: true, reason: 'Too little light reaches the receiver because the lens is dirty or the beam is misaligned. The sensor reports a target even if none is there.' };
    }
    if (present && t.opaque) { detected = true; reason = t.label + ' blocks the beam, so less light reaches the receiver.'; }
    else if (present && !t.opaque) reason = 'Most of the light passes through this clear target. Some photo sensors need a special setting to detect clear objects.';
    return { detected, range: s.range, reason, fault: false };
  }
  const range = reduced ? Math.floor(t.diffuse / 2) : t.diffuse;
  if (present) {
    if (range === 0) reason = 'This clear target sends too little light back to the diffuse sensor.';
    else if (distance <= range) { detected = true; reason = t.label + ' reflects enough light back to the sensor.'; }
    else reason = 'Not enough light comes back from ' + t.label.toLowerCase() + ' at this distance.';
  }
  return { detected, range, reason, fault: false };
}

// Node-based numbers: F1 separates +24V from wire 1; the sensor separates wire 1 from signal wire 2.
// The terminal block passes the signal straight through, so both sides keep wire 2.
export function sensorWireNumbers(start = 1) {
  const n = chainNumbers([
    { tag: 'F1', name: 'fuse' },
    { tag: 'B1', name: 'sensor' },
    { tag: 'X1:1', name: 'terminal', pass: true },
    { tag: 'A1', name: 'PLC input' },
  ], { from: '+24V', to: '0V', start });
  return { supply: n[0], feed: n[1], signalSensor: n[2], signalPlc: n[3], common: n[4] };
}

export const CABLE_WIRES = {
  brown: { label: 'Brown', pin: 1, role: '+24 V supply to the sensor', rail: '+24V' },
  white: { label: 'White', pin: 2, role: 'Second output, on sensors that have one', rail: null },
  blue:  { label: 'Blue',  pin: 3, role: '0 V return from the sensor', rail: '0V' },
  black: { label: 'Black', pin: 4, role: 'Switched output signal to the PLC input', rail: null },
};

export function matchingCommon(kind) { return kind === 'npn' ? '24v' : '0v'; }

// One 24 V DC three-wire sensor and one DC input that must see one defined current direction.
export function sensorCircuit(s = {}) {
  const {
    supplyOn = true, fuseOk = true, brownOk = true, blueOk = true, connectorOk = true,
    signalOk = true, reversed = false, detected = false,
    kind = 'pnp', logic = 'NO', comOpen = false,
  } = s;
  const com = s.com || matchingCommon(kind);
  const powered = supplyOn && fuseOk && brownOk && blueOk && connectorOk && !reversed;
  const outputOn = powered && (logic === 'NC' ? !detected : !!detected);
  const matched = com === matchingCommon(kind);
  const inputOn = outputOn && signalOk && !comOpen && matched;
  let status = 'off';
  let message = powered ? 'The sensor has power, and its output is off.' : 'The sensor has no power.';
  if (reversed) { status = 'fault'; message = 'Fault: the brown and blue supply wires are reversed. Isolate the circuit before correcting them.'; }
  else if (!supplyOn) { status = 'off'; message = 'Power supply G1 is off. Nothing downstream has power.'; }
  else if (!fuseOk) { status = 'fault'; message = 'Fault: fuse F1 is blown. The sensor and its signal are off.'; }
  else if (!connectorOk) { status = 'fault'; message = 'Fault: the connector is unplugged. The sensor has no power.'; }
  else if (!brownOk) { status = 'fault'; message = 'Fault: the positive supply wire is cut. The sensor has no power.'; }
  else if (!blueOk) { status = 'fault'; message = 'Fault: the 0 V wire is cut. The sensor cannot complete its circuit.'; }
  else if (!signalOk) { status = 'fault'; message = 'Fault: the signal wire is cut. The PLC input stays off, even if the sensor itself detects the target.'; }
  else if (comOpen) { status = 'fault'; message = 'Fault: the input common is disconnected. No current flows through this input group.'; }
  else if (!matched) { status = 'fault'; message = kind === 'pnp'
      ? 'Mismatch: a PNP sensor sends +24 V out, so the input common must be on 0 V.'
      : 'Mismatch: an NPN sensor pulls its output to 0 V, so the input common must be on +24 V.'; }
  else if (inputOn) {
    status = 'on';
    message = kind === 'pnp'
      ? 'ON: the PNP sensor sends +24 V into the PLC input. Current returns through the common to 0 V.'
      : 'ON: current leaves +24 V at the input common, passes through the PLC input, and returns to 0 V through the NPN sensor.';
  }
  const path = kind === 'pnp'
    ? ['+24V', 'F1', 'sensor output', 'PLC input', 'input common', '0V']
    : ['+24V', 'input common', 'PLC input', 'sensor output', '0V'];
  return { powered, outputOn, inputOn, matched, com, status, message, path };
}

export const SENSOR_FAULTS = {
  healthy:    { label: 'Healthy circuit', state: {}, answer: 'healthy', explain: 'The sensor light and the PLC input light both follow the target.' },
  misaligned: { label: 'Target missed', state: { detected: false }, answer: 'align', explain: 'The sensor light stays off. Check the target distance, alignment and lens.' },
  signal:     { label: 'Signal cut', state: { signalOk: false }, answer: 'signal', explain: 'The sensor light turns on, but the PLC input stays off. Check the signal wire, terminal X1:1 and the input common.' },
  common:     { label: 'Wrong common', state: { kind: 'npn', com: '0v' }, answer: 'common', explain: 'This NPN sensor turns its own light on. Its input common is on 0 V, but an NPN sensor needs the common on +24 V.' },
  fuse:       { label: 'Fuse blown', state: { fuseOk: false }, answer: 'power', explain: 'The sensor has no power because F1 is blown. Find and remove the cause before replacing the fuse.' },
};

export function evalSensorSafety({ certified = true, personPresent = false, sensorFailed = false } = {}) {
  // Simplified training model: a stuck standard sensor always reports the area clear.
  const standardDetects = sensorFailed ? false : personPresent;
  const motion = certified ? !personPresent : !standardDetects;
  const unsafe = motion && personPresent;
  return {
    motion, unsafe,
    message: !personPresent
      ? 'The area is clear, and the machine may run in this example.'
      : certified
        ? 'Certified safety hardware detects the person and stops the machine.'
        : sensorFailed
          ? 'Unsafe: the failed standard sensor misses the person, and the machine keeps moving.'
          : 'The standard sensor happens to stop the machine, but it is not certified safety hardware.',
  };
}
