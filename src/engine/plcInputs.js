// Pure logic for Lesson 9: PLC inputs (no React, no DOM).
// Used by src/components/widgets/PlcInputLab.jsx and tested by tests/plcInputs.test.mjs.
// All numbers are example training values, not copied from any manufacturer manual or code table.

export const PLC_RACK_MODULES = [
  {
    id: 'psu',
    slot: 'Power',
    tag: 'G1',
    name: '24 V DC Power Supply',
    voltage: '120 V AC in → 24 V DC out',
    role: 'Feeds steady +24 V DC and 0 V to the PLC rack and field input circuits.',
    ifMissing: 'The entire PLC rack stays dark; no inputs can be read and no outputs can run.',
  },
  {
    id: 'cpu',
    slot: 'Slot 0',
    tag: 'A1',
    name: 'PLC CPU',
    voltage: '24 V DC rack power (5 V internal)',
    role: 'Runs the scan cycle: reads the input table, solves your ladder program, and updates outputs.',
    ifMissing: 'Input LEDs may still light from field power, but no logic runs and outputs stay off.',
  },
  {
    id: 'in',
    slot: 'Slot 1',
    tag: 'IN1',
    name: 'Discrete Input Module',
    voltage: '24 V DC field signals',
    role: 'Turns 24 V DC ON/OFF signals from pushbuttons and sensors into safe 1s and 0s for the CPU.',
    ifMissing: 'The CPU cannot see buttons or sensors on the machine.',
  },
  {
    id: 'out',
    slot: 'Slot 2',
    tag: 'OUT1',
    name: 'Discrete Output Module',
    voltage: '24 V DC or relay contacts',
    role: 'Switches pilot lights, relays and coils on or off based on the CPU program.',
    ifMissing: 'The CPU can read buttons and solve logic, but nothing on the machine turns on.',
  },
];

export const SCAN_STEPS = [
  { id: 'read', label: '1. Read inputs', detail: 'Copy every physical input terminal (0 V or +24 V) into the input image table in memory.' },
  { id: 'solve', label: '2. Run program', detail: 'Solve the ladder logic from top to bottom using the input table, and write results to the output table.' },
  { id: 'write', label: '3. Write outputs', detail: 'Copy the output table to the physical output terminals so lamps and coils turn on or off.' },
];

export function stepScan(state) {
  const nextStep = (state.step + 1) % 3;
  let inputBit = state.inputBit;
  let logicOut = state.logicOut;
  let outputOn = state.outputOn;
  let scans = state.scans;
  if (nextStep === 0) {
    inputBit = state.fieldPressed ? 1 : 0;
  } else if (nextStep === 1) {
    logicOut = inputBit === 1 ? 1 : 0;
  } else {
    outputOn = logicOut === 1;
    scans += 1;
  }
  return { ...state, step: nextStep, inputBit, logicOut, outputOn, scans };
}

export const DISCRETE_DEVICES = [
  { id: 'start', tag: 'START_PB', desig: 'S1', name: 'Start pushbutton (NO)', restClosed: false, note: 'Open at rest (0 V = 0). Pressed closes the contact (+24 V = 1).' },
  { id: 'stop', tag: 'STOP_PB', desig: 'S2', name: 'Stop pushbutton (NC)', restClosed: true, note: 'Closed at rest (+24 V = 1). Pressing it or breaking the wire drops it to 0 V = 0.' },
  { id: 'prox', tag: 'PART_PROX', desig: 'B1', name: 'Proximity sensor (PNP)', restClosed: false, note: 'Outputs 0 V (0) with no part, and +24 V (1) when a metal part is in front of it.' },
  { id: 'limit', tag: 'DOOR_LS', desig: 'S3', name: 'Guard limit switch (NO)', restClosed: false, note: 'Open when the guard is open (0 V = 0), closed when the guard is shut (+24 V = 1).' },
];

export function evalDiscreteSignal(closed) {
  const volts = closed ? 24 : 0;
  const bit = volts >= 15 ? 1 : 0;
  return { volts, bit, stateText: bit ? 'ON (Logic 1)' : 'OFF (Logic 0)' };
}

export function evalInputCircuit({ supplyOn = true, switchClosed = false, comConnected = true, wireBroken = false, contactType = 'NO' }) {
  if (!supplyOn) {
    return { currentFlow: false, ledOn: false, optoOn: false, plcBit: 0, fault: 'no-supply', message: 'G1 power supply is OFF (0 V). No current can flow to the input card.' };
  }
  if (wireBroken) {
    const safeNote = contactType === 'NC'
      ? 'Wire broken! Because this NC input normally reads 1, dropping to 0 tells the PLC to stop (fail-safe).'
      : 'Wire broken! Because this NO input already reads 0 at rest, the PLC cannot tell the wire is broken.';
    return { currentFlow: false, ledOn: false, optoOn: false, plcBit: 0, fault: 'wire-break', message: safeNote };
  }
  if (!switchClosed) {
    return { currentFlow: false, ledOn: false, optoOn: false, plcBit: 0, fault: null, message: 'Field contact is OPEN. No current reaches input I0, so the status LED is OFF and the bit is 0.' };
  }
  if (!comConnected) {
    return { currentFlow: false, ledOn: false, optoOn: false, plcBit: 0, fault: 'no-com', message: 'Input common (COM) is disconnected! +24 V reaches I0, but without a return path to 0 V, zero current flows and the LED stays OFF.' };
  }
  return { currentFlow: true, ledOn: true, optoOn: true, plcBit: 1, fault: null, message: 'Loop complete: +24 V → switch → I0 → status LED & optocoupler → COM → 0 V. LED is ON and CPU reads 1.' };
}

export function evalSinkSource({ sensorType = 'pnp', comTie = '0v', targetPresent = false, blueOpen = false, swappedPower = false }) {
  if (swappedPower) {
    return {
      compatible: false, currentFlow: false, ledOn: false, plcBit: 0, status: 'fault',
      message: 'Brown (+24 V) and blue (0 V) are swapped! Reverse polarity prevents the DC sensor from operating and can damage electronics.',
    };
  }
  if (blueOpen) {
    return {
      compatible: true, currentFlow: false, ledOn: false, plcBit: 0, status: 'fault',
      message: 'Blue (0 V) wire is open! A 3-wire sensor needs both brown (+24 V) and blue (0 V) to power its own internal circuit.',
    };
  }
  const compatible = (sensorType === 'pnp' && comTie === '0v') || (sensorType === 'npn' && comTie === '24v');
  if (!compatible) {
    const why = sensorType === 'pnp'
      ? 'Mismatch: a PNP (sourcing) sensor pushes +24 V out, and COM is also tied to +24 V. Both ends are +24 V, so zero current flows.'
      : 'Mismatch: an NPN (sinking) sensor pulls to 0 V, and COM is also tied to 0 V. Both ends are 0 V, so zero current flows.';
    return { compatible: false, currentFlow: false, ledOn: false, plcBit: 0, status: 'mismatch', message: why };
  }
  if (!targetPresent) {
    const pairText = sensorType === 'pnp' ? 'PNP sourcing sensor + sinking input (COM on 0 V)' : 'NPN sinking sensor + sourcing input (COM on +24 V)';
    return { compatible: true, currentFlow: false, ledOn: false, plcBit: 0, status: 'idle', message: pairText + ' is a valid match. No target in front of B1 yet, so input reads 0.' };
  }
  const dir = sensorType === 'pnp'
    ? 'Current flows OUT of PNP sensor B1 (+24 V) → into PLC input I0 → through LED/optocoupler → out COM to 0 V.'
    : 'Current flows from +24 V → into COM → through LED/optocoupler → out of PLC input I0 → into NPN sensor B1 to 0 V.';
  return { compatible: true, currentFlow: true, ledOn: true, plcBit: 1, status: 'active', message: 'Valid match & target detected! ' + dir };
}

export const INPUT_POINTS = [
  { point: 0, address: 'Input card slot 1, point 0', brandEx: 'Local:1:I.Data.0 or I0.0', tag: 'START_PB', desig: 'S1', device: 'Start pushbutton (NO)', terminal: 'X1:1', restBit: 0 },
  { point: 1, address: 'Input card slot 1, point 1', brandEx: 'Local:1:I.Data.1 or I0.1', tag: 'STOP_PB', desig: 'S2', device: 'Stop pushbutton (NC)', terminal: 'X1:2', restBit: 1 },
  { point: 2, address: 'Input card slot 1, point 2', brandEx: 'Local:1:I.Data.2 or I0.2', tag: 'PART_PROX', desig: 'B1', device: 'Part proximity sensor (PNP)', terminal: 'X1:3', restBit: 0 },
  { point: 3, address: 'Input card slot 1, point 3', brandEx: 'Local:1:I.Data.3 or I0.3', tag: 'DOOR_LS', desig: 'S3', device: 'Guard limit switch (NO)', terminal: 'X1:4', restBit: 0 },
];

export const TROUBLESHOOT_CASES = [
  {
    id: 'broken-wire',
    title: 'Case 1: Start button pressed, machine does nothing',
    clue: 'Operator holds START_PB (S1). On the PLC input card, status LED 0 stays OFF. Meter shows +24 V leaving S1, but 0 V at input terminal 0.',
    ledOn: false,
    correctSide: 'field',
    explain: 'LED 0 is OFF, so the signal never reached the input card. The open circuit is in the field wire between S1 and terminal 0.',
  },
  {
    id: 'missing-com',
    title: 'Case 2: Every input LED on Slot 1 stays OFF',
    clue: 'You measure +24 V at terminal 0 when S1 is pressed, yet LED 0 (and every other LED on Slot 1) stays OFF. The COM terminal screw is empty.',
    ledOn: false,
    correctSide: 'field',
    explain: 'All LEDs stay OFF because the input module COM terminal has no wire back to the 0 V common bus X2. Field wiring fault.',
  },
  {
    id: 'plc-stop',
    title: 'Case 3: LED 0 lights green, but lamp H1 never turns on',
    clue: 'Operator presses START_PB (S1). Status LED 0 on the PLC input card lights bright green! Still, nothing on the machine starts.',
    ledOn: true,
    correctSide: 'plc',
    explain: 'Because LED 0 turns ON cleanly, the field button, power, wire and COM return are all healthy. Check the PLC mode (RUN vs STOP), program logic, or output side next.',
  },
];

export function evalSafetyStop({ mode = 'hardwired', estopPressed = false, cpuFrozen = false }) {
  if (!estopPressed) {
    return { motorPower: true, safe: true, message: 'Machine running normally. Press the red E-stop button to test both designs.' };
  }
  if (mode === 'hardwired') {
    return {
      motorPower: false, safe: true,
      message: cpuFrozen
        ? 'SAFE: Even though the PLC CPU is frozen, the hardwired safety relay physically opened contactor power and stopped the motor!'
        : 'SAFE: Pressing E-stop opened the hardwired safety relay circuit directly. The PLC input only reports E-stop status for the screen.',
    };
  }
  if (cpuFrozen) {
    return {
      motorPower: true, safe: false,
      message: 'DANGER: The PLC CPU is frozen, so it never scanned the E-stop input! The motor stays dangerously energized. Never rely on a standard PLC input alone for E-stop.',
    };
  }
  return {
    motorPower: false, safe: false,
    message: 'It stopped this time, but only because the CPU happened to be healthy. Now click "Freeze CPU" to see why standard PLC inputs are NOT safety-rated.',
  };
}
