// Pure logic for Lesson 10: PLC outputs (no React, no DOM).
// Used by src/components/widgets/PlcOutputLab.jsx and tested by tests/plcOutputs.test.mjs.
// All numbers are example training values, not copied from any manufacturer manual or code table.

const r2 = (n) => Math.round(n * 1000) / 1000;

// ---- 1. Where outputs sit in the scan cycle ----
export const SCAN_STEPS = [
  { id: 'read', label: '1. Read inputs', detail: 'Copy every input terminal into the input table.' },
  { id: 'solve', label: '2. Run program', detail: 'Solve the ladder logic and write results into the output table.' },
  { id: 'write', label: '3. Write outputs', detail: 'Copy the output table to the output terminals, so lamps and coils switch.' },
];

export function stepOutputScan(state) {
  const nextStep = (state.step + 1) % 3;
  let logicOut = state.logicOut;
  let outputOn = state.outputOn;
  let scans = state.scans;
  if (nextStep === 1) logicOut = state.startBit ? 1 : 0;
  if (nextStep === 2) { outputOn = logicOut === 1; scans += 1; }
  return { ...state, step: nextStep, logicOut, outputOn, scans };
}

// ---- 2. Inside an output module ----
export const OUTPUT_MODULE_PARTS = [
  { id: 'opto', name: 'Optocoupler', role: 'Passes the ON/OFF command from the low-voltage CPU side to the field side using light, so the two sides never share a wire.' },
  { id: 'switch', name: 'Output switch', role: 'The part that actually connects or disconnects the load: a relay contact, a transistor or a triac, depending on the module type.' },
  { id: 'led', name: 'Status LED', role: 'Glows when the CPU has commanded this output ON. It shows the command, not whether the load really turned on.' },
  { id: 'term', name: 'Output terminal (O0)', role: 'The screw where the wire to the field load lands.' },
  { id: 'com', name: 'Common terminal (COM)', role: 'The shared terminal that feeds (or returns) current for a whole group of outputs.' },
];

// ---- 3-5. Output switch types ----
export const OUTPUT_TYPES = {
  relay: {
    id: 'relay', name: 'Relay output', switchPart: 'Small relay contact', loads: 'AC or DC',
    speed: 'Slow (milliseconds), mechanical', wear: 'Contacts wear out after many operations',
    isolation: 'Full isolation: the contact is a separate circuit',
  },
  transistor: {
    id: 'transistor', name: 'Transistor output', switchPart: 'Transistor (electronic)', loads: 'DC only',
    speed: 'Very fast', wear: 'No moving parts, long life',
    isolation: 'Isolated from the CPU by the optocoupler',
  },
  triac: {
    id: 'triac', name: 'Triac output', switchPart: 'Triac (electronic AC switch)', loads: 'AC only',
    speed: 'Fast, switches off at the AC zero crossing', wear: 'No moving parts, long life',
    isolation: 'Isolated from the CPU by the optocoupler',
  },
};

export function evalOutputType({ type = 'relay', loadKind = 'dc', commandOn = false }) {
  const t = OUTPUT_TYPES[type] || OUTPUT_TYPES.relay;
  if (type === 'transistor' && loadKind === 'ac') {
    return { loadOn: false, stuck: false, status: 'wrong-supply', message: 'A transistor output is built for DC only. An AC load needs a relay or triac output.' };
  }
  if (type === 'triac' && loadKind === 'dc') {
    return { loadOn: true, stuck: true, status: 'stuck-on', message: 'A triac turns off only when AC current passes through zero. DC never does, so the load can stay ON even after the command goes OFF.' };
  }
  return {
    loadOn: !!commandOn, stuck: false, status: commandOn ? 'on' : 'off',
    message: commandOn ? t.name + ' is ON: current flows to the ' + (loadKind === 'ac' ? 'AC' : 'DC') + ' load.' : t.name + ' is OFF: the load has no current.',
  };
}

// ---- 6. Sourcing vs sinking transistor outputs ----
// Sourcing output: COM is fed from +24 V; the output terminal pushes +24 V out to the load; the load returns to 0 V.
// Sinking output: COM is tied to 0 V; the load is fed from +24 V; the output terminal pulls the load current down to 0 V.
export function evalTransistorOutput({ kind = 'sourcing', commandOn = false, loadTo = null, comOk = true }) {
  const expected = kind === 'sourcing' ? '0v' : '24v';
  const landing = loadTo || expected;
  if (!comOk) return { loadOn: false, status: 'no-com', message: 'COM is not connected, so no current can flow through any output in this group.' };
  if (landing !== expected) {
    return {
      loadOn: false, status: 'wrong-side',
      message: kind === 'sourcing'
        ? 'Wrong side: a sourcing output already pushes +24 V out, so the other side of the load must go to 0 V.'
        : 'Wrong side: a sinking output pulls current down to 0 V, so the other side of the load must be fed from +24 V.',
    };
  }
  return {
    loadOn: !!commandOn, status: commandOn ? 'on' : 'off',
    message: commandOn
      ? (kind === 'sourcing' ? 'Load ON: current flows from +24 V through COM, out of the output terminal, through the load, back to 0 V.' : 'Load ON: current flows from +24 V through the load, into the output terminal, out of COM to 0 V.')
      : 'Output OFF: the transistor blocks current, so the load is off.',
  };
}

// ---- 7. Output common ----
export function evalOutputGroup({ comOk = true, commands = [] }) {
  return commands.map((c) => !!(comOk && c));
}

// ---- 8. Output ratings and load sizing ----
export const EXAMPLE_RATINGS = { perPoint: 0.5, perGroup: 2.0 };

export function evalOutputLoad({ loadAmps = 0, perPoint = EXAMPLE_RATINGS.perPoint, inrushAmps = null }) {
  const peak = inrushAmps == null ? loadAmps : inrushAmps;
  if (loadAmps > perPoint) return { ok: false, status: 'over-running', message: 'The load draws more than the output rating. Use an interposing relay or a bigger output.' };
  if (peak > perPoint) return { ok: false, status: 'over-inrush', message: 'The running current fits, but the switch-on inrush is above the output rating. Use an interposing relay.' };
  return { ok: true, status: 'ok', message: 'The load current is within the example output rating.' };
}

export function groupCurrent(loads = []) {
  return r2(loads.reduce((a, b) => a + b, 0));
}

export function evalGroupLoad({ loads = [], perGroup = EXAMPLE_RATINGS.perGroup }) {
  const total = groupCurrent(loads);
  return { total, ok: total <= perGroup, message: total <= perGroup ? 'Group total is within the example group rating.' : 'Group total is above the example group rating, even if each point is fine.' };
}

// Suggested example fuse: at or above the load current, at or below the output point rating.
export function suggestOutputFuse({ loadAmps, perPoint = EXAMPLE_RATINGS.perPoint, sizes = [0.1, 0.25, 0.5, 1, 2] }) {
  const fit = sizes.filter((s) => s >= loadAmps && s <= perPoint);
  return fit.length ? fit[0] : null;
}

// ---- 9. Output fuses ----
export function evalOutputFuse({ fuse = 'ok', shorted = false, commandOn = true }) {
  if (fuse === 'none' && shorted) return { loadOn: false, outputDamaged: true, status: 'damaged', message: 'No fuse: the short-circuit current flows through the output switch and can destroy it.' };
  if (shorted && fuse === 'ok') return { loadOn: false, outputDamaged: false, status: 'fuse-blown', message: 'The fuse opens first and protects the output switch. Fix the short, then replace the fuse.' };
  if (fuse === 'blown') return { loadOn: false, outputDamaged: false, status: 'fuse-open', message: 'The fuse is open, so the load stays off even though the output is commanded ON.' };
  return { loadOn: !!commandOn, outputDamaged: false, status: commandOn ? 'on' : 'off', message: commandOn ? 'Fuse healthy: current flows to the load.' : 'Output OFF.' };
}

// ---- 10. Wiring a pilot light (sourcing output) ----
export function evalLampCircuit({ commandOn = false, lampOk = true, wireOk = true, fuseOk = true, comOk = true }) {
  const ledOn = !!commandOn;
  const lampOn = !!(commandOn && lampOk && wireOk && fuseOk && comOk);
  let fault = null;
  if (commandOn && !fuseOk) fault = 'fuse';
  else if (commandOn && !comOk) fault = 'com';
  else if (commandOn && !wireOk) fault = 'wire';
  else if (commandOn && !lampOk) fault = 'lamp';
  return { ledOn, lampOn, fault };
}

// ---- 11-12. Inductive loads and suppression ----
export function evalInductiveTurnOff({ loadKind = 'inductive', suppressor = 'none', supply = 'dc' }) {
  if (loadKind !== 'inductive') return { spike: 'none', level: 0, message: 'A lamp or heater does not store magnetic energy, so turning it off makes no big spike.' };
  if (suppressor === 'none') return { spike: 'high', level: 100, message: 'No suppressor: the collapsing magnetic field makes a high voltage spike that can arc contacts or damage a transistor.' };
  if (supply === 'dc' && suppressor === 'diode') return { spike: 'clamped', level: 1, message: 'The flyback diode gives the coil current a loop to fade away in, so the spike is clamped to a safe level.' };
  if (supply === 'dc' && suppressor === 'diode-reversed') return { spike: 'short', level: 0, message: 'A reversed diode conducts as soon as the output turns ON and acts like a short circuit across the supply.' };
  if (suppressor === 'varistor') return { spike: 'limited', level: 20, message: 'A varistor limits the spike to a set level. It works on AC or DC coils.' };
  if (suppressor === 'rc') return { spike: 'limited', level: 15, message: 'An RC snubber absorbs the spike. It is common on AC coils.' };
  if (supply === 'ac' && suppressor === 'diode') return { spike: 'short', level: 0, message: 'A plain diode only suits DC. On AC it conducts on one half cycle and acts like a short.' };
  return { spike: 'high', level: 100, message: 'Unknown suppressor.' };
}

// ---- 13. Interposing relays ----
export function evalInterposing({ loadAmps = 1.2, perPoint = EXAMPLE_RATINGS.perPoint, useRelay = false, relayCoilAmps = 0.02, contactRatingAmps = 5 }) {
  if (!useRelay) {
    const direct = evalOutputLoad({ loadAmps, perPoint });
    return { ok: direct.ok, outputAmps: loadAmps, loadOn: direct.ok, status: direct.ok ? 'direct-ok' : 'direct-overload', message: direct.ok ? 'The load fits the output rating, so it can be wired directly.' : 'The load is above the output rating. Driving it directly can overheat and destroy the output.' };
  }
  const relayOk = relayCoilAmps <= perPoint && loadAmps <= contactRatingAmps;
  return { ok: relayOk, outputAmps: relayCoilAmps, loadOn: relayOk, status: relayOk ? 'relay-ok' : 'relay-bad', message: relayOk ? 'The output only drives the small relay coil. The relay contact switches the bigger load from its own supply.' : 'Check the relay coil current and the relay contact rating.' };
}

// ---- 14. Output status LEDs ----
export const OUTPUT_TROUBLE_CASES = [
  { id: 'program', title: 'Case 1: LED 0 is OFF and lamp H1 is OFF, although Start was pressed.', led: false, lamp: false, correctSide: 'plc', explain: 'The output LED is off, so the PLC never commanded the output ON. Check RUN mode, the program logic and the inputs.' },
  { id: 'blown-fuse', title: 'Case 2: LED 0 is ON, but lamp H1 is OFF.', led: true, lamp: false, correctSide: 'field', explain: 'The LED shows the command reached the output. The problem is after the terminal: a blown output fuse, a broken wire, a missing COM or a burnt-out lamp.' },
  { id: 'healthy', title: 'Case 3: LED 0 is ON and lamp H1 is ON.', led: true, lamp: true, correctSide: 'ok', explain: 'Both are on, so the output and the field circuit are working.' },
];

// ---- 15. Safety ----
export function evalOutputSafety({ mode = 'safety-relay', estopPressed = false, outputStuckOn = false, programSaysOn = true }) {
  const plcOutputOn = outputStuckOn || (programSaysOn && !estopPressed);
  if (mode === 'safety-relay') {
    const motorPower = plcOutputOn && !estopPressed;
    return { plcOutputOn, motorPower, safe: !(estopPressed && motorPower), message: estopPressed ? 'E-stop pressed: the safety relay opens its own contacts and removes motor power, even if the PLC output is stuck ON.' : 'Running: the safety relay contacts are closed and the PLC output controls the motor.' };
  }
  const motorPower = plcOutputOn;
  const unsafe = estopPressed && motorPower;
  return { plcOutputOn, motorPower, safe: !unsafe, message: unsafe ? 'Unsafe: the E-stop only told the PLC, and the stuck PLC output keeps the motor running.' : (estopPressed ? 'E-stop pressed: the PLC turned its output OFF this time, but nothing guarantees it.' : 'Running under PLC control only.') };
}
