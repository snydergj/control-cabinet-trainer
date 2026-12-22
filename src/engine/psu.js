// Pure 24 V DC power supply simulation logic for Lesson 8 (and reusable by the future circuit playground).
// All numbers are training examples, not manufacturer specs or code tables.

export const PSU_STAGES = [
  { id: 'ac-in', label: 'AC Input', detail: '120/240 V AC enters on L, N and PE.' },
  { id: 'rectifier', label: 'Rectifier', detail: 'Converts alternating current (AC) to rough direct current (DC).' },
  { id: 'switcher', label: 'Switcher & Transformer', detail: 'Chops DC at high frequency, steps voltage down, and isolates input from output.' },
  { id: 'regulator', label: '24 V DC Regulator', detail: 'Holds a steady +24 V and 0 V output even as loads turn on and off.' },
];

export const PSU_LABEL_ITEMS = {
  input: { id: 'input', title: 'AC Input (L, N, PE)', text: 'Accepts 100–240 V AC (example wide-range supply). Always land PE first for safety.' },
  output: { id: 'output', title: 'DC Output (+V, -V / 0 V)', text: 'Provides +24 V DC (amber) and 0 V common (cyan). Never swap + and -.' },
  rating: { id: 'rating', title: 'Output Rating (24 V DC, 5 A, 120 W)', text: 'Maximum continuous current at rated temperature. Size with 20–30% spare margin.' },
  dcok: { id: 'dcok', title: 'DC OK LED / Contact', text: 'Green when output is within range (about 21.6–26.4 V). Turns off on overload or short.' },
  vadj: { id: 'vadj', title: 'V adj (Trim Pot)', text: 'Small screwdriver trim to fine-tune 24.0 V under load (example range 22–28 V). Do not crank it up blindly.' },
};

export const EXAMPLE_LOADS = [
  { id: 'plc', name: 'PLC CPU & I/O rack', amps: 1.2 },
  { id: 'relays', name: '6 control relays (K1–K6)', amps: 0.6 },
  { id: 'lamps', name: '4 LED pilot lights (H1–H4)', amps: 0.2 },
  { id: 'sensors', name: '8 proximity sensors (B1–B8)', amps: 0.8 },
  { id: 'solenoid', name: '2 solenoid valves', amps: 1.5 },
  { id: 'hmi', name: 'Operator touchscreen (HMI)', amps: 0.9 },
];

export const PSU_RATINGS = [2.5, 5, 10];

// Simulate a 24 V DC switch-mode power supply under normal load, overload, or short circuit.
export function psuStageSim({ inputOn = true, loadAmps = 2.0, ratedAmps = 5.0, shortCircuit = false, nominalVolts = 24 } = {}) {
  if (!inputOn) {
    return {
      inputOn: false,
      outputVolts: 0,
      outputAmps: 0,
      watts: 0,
      loadPct: 0,
      dcOkLed: false,
      status: 'off',
      note: 'AC input is off. Every internal stage is dead and output is 0 V.',
    };
  }
  if (shortCircuit) {
    return {
      inputOn: true,
      outputVolts: 0,
      outputAmps: 0,
      watts: 0,
      loadPct: 100,
      dcOkLed: false,
      status: 'short',
      note: 'Dead short on the output! Current limit trips into hiccup mode and drops output to 0 V to protect the supply.',
    };
  }
  const safeLoad = Math.max(0, Number(loadAmps) || 0);
  const safeRated = Math.max(0.5, Number(ratedAmps) || 5);
  const loadPct = Math.round((safeLoad / safeRated) * 100);
  if (safeLoad > safeRated) {
    const clampedAmps = Number((safeRated * 1.05).toFixed(2));
    const sagVolts = Number(Math.max(4, nominalVolts * (safeRated / safeLoad) * 0.7).toFixed(1));
    return {
      inputOn: true,
      outputVolts: sagVolts,
      outputAmps: clampedAmps,
      watts: Number((sagVolts * clampedAmps).toFixed(1)),
      loadPct,
      dcOkLed: false,
      status: 'overload',
      note: 'Overload! Current limit clamps output current and voltage sags. DC OK goes out and PLC/relays may drop out.',
    };
  }
  const status = loadPct > 80 ? 'margin-warn' : 'ok';
  const note = status === 'margin-warn'
    ? 'Running, but above 80% of rated current. There is little spare margin for heat or future loads.'
    : 'Steady 24.0 V DC output with healthy spare margin. DC OK is green.';
  return {
    inputOn: true,
    outputVolts: nominalVolts,
    outputAmps: Number(safeLoad.toFixed(2)),
    watts: Number((nominalVolts * safeLoad).toFixed(1)),
    loadPct,
    dcOkLed: true,
    status,
    note,
  };
}

// Size a 24 V DC power supply with design margin and temperature derating.
export function sizePsu({ loads = [], marginPct = 25, tempC = 40, derateStartC = 50, deratePctPerC = 2.5, supplyRatingA = 5, nominalVolts = 24 } = {}) {
  const totalAmps = Number(loads.reduce((sum, l) => sum + (Number(l.amps) || 0), 0).toFixed(2));
  const totalWatts = Number((totalAmps * nominalVolts).toFixed(1));
  const requiredAmps = Number((totalAmps * (1 + marginPct / 100)).toFixed(2));
  const overTemp = Math.max(0, tempC - derateStartC);
  const derateFactor = Math.max(0, 1 - (overTemp * deratePctPerC) / 100);
  const effectiveRatingA = Number((supplyRatingA * derateFactor).toFixed(2));
  const headroomA = Number((effectiveRatingA - totalAmps).toFixed(2));
  const overloaded = totalAmps > effectiveRatingA;
  const fits = !overloaded && effectiveRatingA >= requiredAmps;
  const derated = overTemp > 0;
  return {
    totalAmps,
    totalWatts,
    requiredAmps,
    effectiveRatingA,
    headroomA,
    fits,
    overloaded,
    derated,
    class2Ok: (supplyRatingA * nominalVolts) <= 100,
  };
}

// Simulate DC polarity (normal vs reversed) on common 24 V DC panel devices.
export function polarityCheck({ device = 'lamp', swapped = false } = {}) {
  if (!swapped) {
    const names = {
      lamp: 'LED pilot light H1',
      'relay-diode': '24 V relay K1 with flyback diode',
      plc: '24 V DC PLC input module',
    };
    return {
      ok: true,
      status: 'normal',
      deviceName: names[device] || device,
      note: 'Correct polarity (+24 V on +, 0 V on -). The device works normally.',
    };
  }
  if (device === 'lamp') {
    return {
      ok: false,
      status: 'dark',
      deviceName: 'LED pilot light H1',
      note: 'Reversed polarity! A polarized LED blocks current backwards, so the lamp stays dark.',
    };
  }
  if (device === 'relay-diode') {
    return {
      ok: false,
      status: 'short',
      deviceName: '24 V relay K1 with flyback diode',
      note: 'Reversed polarity! The flyback diode now conducts straight across the supply, causing a dead short that trips the breaker or PSU current limit.',
    };
  }
  return {
    ok: false,
    status: 'damage',
    deviceName: '24 V DC PLC input module',
    note: 'Reversed polarity! Electronics can be damaged or blow an internal fuse. Always check +24 V and 0 V with a meter before landing power.',
  };
}

// Compare DC-rated breaker vs AC-only breaker when clearing a DC fault.
export function breakerSim({ ratedForDc = true, fault = false, class2 = false } = {}) {
  if (!fault) {
    return {
      status: 'normal',
      cleared: false,
      arcDanger: false,
      note: class2
        ? 'Normal current within Class 2 energy limits (100 VA / ~4 A max at 24 V DC).'
        : 'Normal load current flowing through the breaker to the +24 V branch.',
    };
  }
  if (ratedForDc) {
    return {
      status: 'tripped',
      cleared: true,
      arcDanger: false,
      note: 'DC-rated breaker trips cleanly! Its arc chute stretches and snuffs the steady DC arc.',
    };
  }
  return {
    status: 'arc-hazard',
    cleared: false,
    arcDanger: true,
    note: 'Danger! DC never crosses zero volts, so an AC-only breaker can hold a burning arc and fail to clear the fault.',
  };
}

// Simulate +24 V distribution through two branch DC breakers and a shared 0 V common terminal block.
export function distributionSim({ psuOn = true, branch1Fault = false, zeroVConnected = true, zeroVBonded = true } = {}) {
  if (!psuOn) {
    return {
      branch1On: false,
      branch2On: false,
      f1Tripped: false,
      f2Tripped: false,
      referenceStable: zeroVBonded,
      note: 'Power supply G1 is off. Both +24 V branches are dead.',
    };
  }
  if (!zeroVConnected) {
    return {
      branch1On: false,
      branch2On: false,
      f1Tripped: false,
      f2Tripped: false,
      referenceStable: zeroVBonded,
      note: 'The 0 V common jumper is open! Without the 0 V return path to G1, neither branch can complete a circuit.',
    };
  }
  if (branch1Fault) {
    return {
      branch1On: false,
      branch2On: true,
      f1Tripped: true,
      f2Tripped: false,
      referenceStable: zeroVBonded,
      note: 'Branch 1 shorted and tripped F1 cleanly. Branch 2 (F2) stays powered because each branch has its own DC breaker!',
    };
  }
  return {
    branch1On: true,
    branch2On: true,
    f1Tripped: false,
    f2Tripped: false,
    referenceStable: zeroVBonded,
    note: zeroVBonded
      ? 'Both branches run cleanly on +24 V (amber) and return on the shared 0 V common bar (cyan), bonded to PE at one point.'
      : 'Both branches run, but 0 V is floating (not bonded to PE). Ground-fault behaviour depends on panel design.',
  };
}
