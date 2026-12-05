// Worked examples of the mini Build framework (src/engine/minibuild.js). Open them at #demo/build/meter and #demo/build/relay.
// Copy one into a lesson's `build:` field and change the words. They also serve as the test fixtures.
export const BUILD_EXAMPLES = {
  meter: {
    kind: 'mini', title: 'Set up the meter to test the 480 V supply',
    brief: 'You are about to work in a panel fed by a 480 V three-phase supply. Before you touch anything, set up the meter and choose where to put the probes to confirm the supply voltage between two lines.',
    task: {
      type: 'assign',
      slots: [
        { id: 'dial', label: 'Meter dial', options: [{ value: 'vac', text: 'AC volts (V~)' }, { value: 'vdc', text: 'DC volts (V⎓)' }, { value: 'ohms', text: 'Resistance (Ω)' }, { value: 'amps', text: 'Current (A)' }] },
        { id: 'jack', label: 'Red lead plugged into', options: [{ value: 'vohm', text: 'The volts / ohms jack' }, { value: 'amps', text: 'The amps jack' }] },
        { id: 'probes', label: 'Probes on', options: [{ value: 'l1l2', text: 'L1 and L2' }, { value: 'l1pe', text: 'L1 and PE' }, { value: 'across-closed', text: 'The two ends of a closed switch' }] },
        { id: 'first', label: 'Before measuring', options: [{ value: 'known', text: 'Prove the meter on a known live source' }, { value: 'skip', text: 'Go straight to the panel' }] },
      ],
    },
    checks: [
      { id: 'dial', label: 'The dial is on AC volts', slot: 'dial', equals: 'vac', hint: 'The supply is alternating current, so use the AC volts setting. DC volts would read near zero.' },
      { id: 'jack', label: 'The red lead is in the volts jack', slot: 'jack', equals: 'vohm', hint: 'Measuring voltage uses the volts / ohms jack. The amps jack is a near short circuit and can blow the meter.' },
      { id: 'probes', label: 'The probes are between two lines', slot: 'probes', equals: 'l1l2', hint: 'Line to line is the 480 V you want to confirm. Line to PE is a different test.' },
      { id: 'first', label: 'You proved the meter first', slot: 'first', equals: 'known', hint: 'Prove the meter on a known live source before and after, so a dead meter cannot fool you into thinking power is off.' },
    ],
    solution: { dial: 'vac', jack: 'vohm', probes: 'l1l2', first: 'known' },
    success: 'The meter is set up the safe way. Every one of those four choices matters before you open a panel.',
  },
  relay: {
    kind: 'mini', title: 'Build the Start/Stop rung',
    brief: 'Fill the rung so the motor starts when Start is pressed, keeps running after you let go, and stops for Stop, the E-stop or an overload trip. Each box takes one contact.',
    task: {
      type: 'relay', coil: 'K1', desig: 'K1', label: 'motor coil',
      layout: ['a', 'b', { or: [['c'], ['d']] }, 'e'],
      note: 'Boxes 3 and 4 are in parallel, side by side on the rung. Hold the buttons below to try your circuit.',
      palette: [
        { value: 'NC:ESTOP_PB', text: 'E-stop S1 (NC)' }, { value: 'NC:STOP_PB', text: 'Stop S2 (NC)' }, { value: 'NO:START_PB', text: 'Start S3 (NO)' },
        { value: 'K:K1', text: 'K1 auxiliary contact (NO)' }, { value: 'NC:MOTOR_OL', text: 'Overload OL1 contact (NC)' }, { value: 'NO:STOP_PB', text: 'Stop S2 (NO)' },
      ],
      devices: [
        { tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red' }, { tag: 'STOP_PB', desig: 'S2', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' },
        { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' }, { tag: 'MOTOR_OL', desig: 'OL1', label: 'OVERLOAD', kind: 'switch', wiring: 'NC', color: 'black' },
      ],
      scenarios: {
        start: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: [], expect: { K1: true } }] },
        idle: { steps: [{ press: [], expect: { K1: false } }] },
        stop: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: ['START_PB', 'STOP_PB'], expect: { K1: false } }] },
        estop: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: ['START_PB', 'ESTOP_PB'], expect: { K1: false } }] },
        overload: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: ['START_PB', 'MOTOR_OL'], expect: { K1: false } }] },
      },
    },
    checks: [
      { id: 'start', label: 'Start runs the motor and it keeps running after release', scenario: 'start', hint: 'Start is a normally open contact. To keep running after you let go, put K1\'s own auxiliary contact in parallel with Start.' },
      { id: 'idle', label: 'The motor stays off until Start is pressed', scenario: 'idle', hint: 'With nothing pressed, an open Start contact must keep the coil off. Check that no box shorts past Start.' },
      { id: 'stop', label: 'Stop stops the motor', scenario: 'stop', hint: 'Stop must be normally closed and sit in series, ahead of the Start / K1 pair, so opening it breaks the whole path.' },
      { id: 'estop', label: 'The E-stop stops the motor', scenario: 'estop', hint: 'The E-stop is also normally closed and in series. It must break the path no matter what else is closed.' },
      { id: 'overload', label: 'An overload trip stops the motor', scenario: 'overload', hint: 'The overload contact is normally closed and in series with the coil, so a trip drops it out.' },
    ],
    solution: { a: 'NC:ESTOP_PB', b: 'NC:STOP_PB', c: 'NO:START_PB', d: 'K:K1', e: 'NC:MOTOR_OL' },
    success: 'That is the classic three-wire Start/Stop circuit: NC stops in series, NO Start with a seal-in in parallel, and the overload last.',
  },
};
