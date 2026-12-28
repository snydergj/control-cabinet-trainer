// Lesson 10: PLC outputs.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.
// All numbers are EXAMPLE values for training. Nothing here is copied from a code table or a maker's datasheet.
// Pure logic lives in src/engine/plcOutputs.js; widgets live in src/components/widgets/PlcOutputLab.jsx.
// This is training, not a design or certification tool: real panel design follows the drawing, maker data and adopted code.

const C = 'signal';

const lesson = {
  id: 'lesson-10',
  number: 10,
  title: 'PLC outputs',
  summary: 'Follow a PLC decision out to the machine: the output module, relay, transistor and triac outputs, sourcing and sinking wiring, output commons and fuses, inductive loads and suppression, interposing relays, and why a PLC output is never the only safety function.',
  level: 'Beginner',
  minutes: 32,
  standards: ['UL 508A', 'NFPA 79'],
  build: {
    kind: 'mini',
    title: 'Land a lamp and a coil on PLC outputs',
    brief: 'You are wiring a 24 [[voltage|V]] [[dc|DC]] sourcing [[transistor-output]] module (A3). Output O0 drives pilot light H1 (0.02 A example). Output O1 must run a large contactor [[coil]] K2 (1.2 A example). Choose each landing point, the protection, and the right part for the big coil.',
    calc: 'ohms',
    task: {
      type: 'assign',
      slots: [
        {
          id: 'com-tie',
          label: '1. Where must the sourcing output group COM terminal connect?',
          options: [
            { value: '24v', text: 'To the +24 V rail, so each output can push +24 V out to its load' },
            { value: '0v', text: 'To the 0 V common bus' },
            { value: 'pe', text: 'To the protective earth (PE) ground bar' },
          ],
        },
        {
          id: 'o0-lamp',
          label: '2. Where does the wire from output O0 go?',
          options: [
            { value: 'f2', text: 'To output fuse F2, then on to terminal X1:1 and pilot light H1' },
            { value: 'com', text: 'Back onto the COM terminal' },
            { value: 'input', text: 'To an input terminal on the input module' },
          ],
        },
        {
          id: 'lamp-return',
          label: '3. Where does the other side of pilot light H1 land?',
          options: [
            { value: '0v', text: 'To the 0 V common bus, through terminal X1:2' },
            { value: '24v', text: 'To the +24 V rail' },
            { value: 'open', text: 'Leave it open; the lamp only needs one wire' },
          ],
        },
        {
          id: 'fuse',
          label: '4. H1 draws 0.02 A and the example output rating is 0.5 A. Which output fuse fits F2?',
          options: [
            { value: 'half', text: '0.5 A: above the lamp current and not above the output rating' },
            { value: 'five', text: '5 A: bigger is always safer' },
            { value: 'none', text: 'No fuse: the lamp is too small to matter' },
          ],
        },
        {
          id: 'o1-coil',
          label: '5. Contactor coil K2 draws 1.2 A, above the 0.5 A example output rating. How should O1 drive it?',
          options: [
            { value: 'interpose', text: 'O1 drives the small coil of interposing relay K1; a K1 contact switches K2' },
            { value: 'direct', text: 'Wire K2 straight to O1; outputs can handle short overloads' },
            { value: 'parallel', text: 'Wire K2 to O1 and O2 in parallel with no relay' },
          ],
        },
        {
          id: 'suppress',
          label: '6. Relay coil K1 is a DC inductive load. What goes across the K1 coil?',
          options: [
            { value: 'diode', text: 'A flyback diode, stripe (cathode) toward the +24 V side of the coil' },
            { value: 'diode-rev', text: 'A flyback diode, stripe toward the 0 V side of the coil' },
            { value: 'nothing', text: 'Nothing; a small relay coil cannot make a spike' },
          ],
        },
        {
          id: 'safety',
          label: '7. The motor contactor must drop out when the E-stop is pressed. What removes motor power?',
          options: [
            { value: 'safety', text: 'Certified safety relay contacts in the contactor coil circuit; the PLC output only commands normal stops' },
            { value: 'plc', text: 'The PLC output alone, because the program turns it off on E-stop' },
            { value: 'lamp', text: 'Pilot light H1, which shows the motor is off' },
          ],
        },
      ],
    },
    checks: [
      { id: 'c-com', label: 'Sourcing output COM is fed from +24 V', slot: 'com-tie', equals: '24v', hint: 'A sourcing output pushes +24 V out of its terminal, so its COM must be fed from +24 V.' },
      { id: 'c-o0', label: 'O0 feeds pilot light H1 through output fuse F2 and X1:1', slot: 'o0-lamp', equals: 'f2', hint: 'The output terminal feeds the load through its fuse and a numbered field terminal.' },
      { id: 'c-ret', label: 'H1 returns to the 0 V common bus', slot: 'lamp-return', equals: '0v', hint: 'With a sourcing output, the load sits between the output terminal and 0 V so current can complete the loop.' },
      { id: 'c-fuse', label: 'F2 is sized for the lamp but not above the output rating', slot: 'fuse', equals: 'half', hint: 'A fuse must carry the normal load current, but it must open before the current passes what the output can survive. A 5 A fuse would let the output burn first.' },
      { id: 'c-k2', label: 'The 1.2 A contactor coil is switched by interposing relay K1', slot: 'o1-coil', equals: 'interpose', hint: 'Compare 1.2 A with the 0.5 A example rating. The output can drive a small relay coil, and the relay contact carries the bigger current.' },
      { id: 'c-supp', label: 'K1 coil has a flyback diode fitted the correct way', slot: 'suppress', equals: 'diode', hint: 'A DC coil stores energy and makes a spike when turned off. The diode stripe faces the + side, so it blocks during normal running and conducts only when the coil turns off.' },
      { id: 'c-safe', label: 'Motor power is removed by certified safety hardware, not the PLC output alone', slot: 'safety', equals: 'safety', hint: 'An output can fail stuck ON. A safety function needs certified hardware that removes power even if the PLC or its output fails.' },
    ],
    solution: { 'com-tie': '24v', 'o0-lamp': 'f2', 'lamp-return': '0v', fuse: 'half', 'o1-coil': 'interpose', suppress: 'diode', safety: 'safety' },
    success: 'Nice work! H1 is fused and returned to 0 V, K2 runs through interposing relay K1 with a flyback diode, and the E-stop relies on certified safety hardware.',
  },
  seeAlso: [
    { kind: 'program', course: 'ladder', lesson: 2, title: 'Inputs, outputs and your first rung', why: 'See how an output coil such as RUN_LAMP is turned on by ladder logic.' },
    { kind: 'device', course: 'automation', lesson: 4, title: 'Actuators: solenoids, valves and relays', why: 'Learn about the field loads that PLC outputs switch.' },
  ],
  slides: [
    // 1. Intro
    {
      id: 'outputs-intro', type: 'intro', short: 'Outputs', trail: false,
      title: 'From a PLC decision to a real machine action',
      widget: {
        type: 'outbench', mode: 'scan',
        caption: 'Turn START_PB (S1) on and step through the scan to see when lamp H1 really turns on.',
        tryIt: ['Click "Turn START_PB (S1) ON".', 'Click "Next scan step" until step 3, Write outputs, and watch lamp H1.'],
        challenge: { need: ['start-on', 'step-write'], text: 'Turn START_PB on and step to Write outputs.', doneText: 'You saw the output change only at the Write outputs step.' },
      },
      body: [
        'In Lesson 9 you saw how a [[plc|Programmable Logic Controller (PLC)]] reads buttons and [[sensor|sensors]] on its inputs.',
        'This lesson follows the other direction: how the PLC turns things **on** in the machine.',
        'An [[output]] is a point where the PLC sends a command out to a [[field-device]], such as a [[lamp|pilot light]], a relay or a valve.',
        'The [[scan-cycle]] ends with **Write outputs**. Only then does the result of the program reach the output terminals.',
      ],
      remember: 'Inputs bring information in. Outputs send commands out to the machine.',
    },

    // 2. Output module
    {
      id: 'output-module', type: 'component', section: C, short: 'Output module', tag: 'A3',
      title: 'The discrete output module',
      widget: {
        type: 'outbench', mode: 'inside',
        caption: 'Click each part inside output module A3, then command output O0 on and off.',
        tryIt: ['Click the optocoupler, the output switch and the common terminal.', 'Command O0 ON and watch the status LED and the output switch.'],
        challenge: { need: ['part-opto', 'part-switch', 'part-com', 'cmd-on'], text: 'Inspect the optocoupler, output switch and COM, then command O0 ON.', doneText: 'You know the main parts inside an output module.' },
      },
      what: 'An [[output-module]] is a PLC card with screw terminals. Each point takes an ON or OFF command from the [[cpu|CPU]] and uses a small electronic or mechanical switch to connect power to a load.',
      usedFor: 'Switching [[discrete-signal|discrete (ON/OFF) signals]] out to pilot lights, relays, [[solenoid|solenoids]] and contactor coils.',
      analogy: 'Like a row of light switches that a computer flips for you, one switch per lamp.',
      terminals: [
        { label: 'O0..O7', meaning: 'Output terminals where the wire to each field load lands' },
        { label: 'COM', meaning: 'Shared common terminal for a group of outputs' },
      ],
      dos: [
        'Check the module label for its voltage (for example 24 V [[dc|DC]]) and output type before wiring.',
        'Keep output wiring separate from sensitive signal cables where the drawing asks for it.',
      ],
      donts: [
        'Do not land a voltage on an output that the module is not rated for.',
        'Do not assume the output terminal supplies power by itself; it only switches power that comes from a supply.',
      ],
      note: 'Some brands call a plug-in output card an output module, and small brick PLCs build the outputs into the same box as the CPU.',
      remember: 'An output module turns CPU commands into real switched power for field loads.',
    },

    // 3. Relay outputs
    {
      id: 'relay-outputs', type: 'component', section: C, short: 'Relay output', tag: 'A3',
      title: 'Relay outputs: a small contact for AC or DC',
      widget: {
        type: 'outbench', mode: 'types',
        caption: 'Pick an output type and a load supply ([[ac|AC]] or DC), then command the output on and off.',
        tryIt: ['Choose Relay output and try both the 24 V DC load and the 120 V AC load.', 'Command the output ON and OFF for each.'],
        challenge: { need: ['type-relay', 'load-ac', 'load-dc', 'cmd-on'], text: 'Run a relay output with both an AC load and a DC load.', doneText: 'You saw that a relay output can switch AC or DC loads.' },
      },
      what: 'A [[relay-output]] uses a tiny relay inside the module. The CPU energizes the relay [[coil]], and the relay [[contact]] closes to connect the load. It can switch [[ac|AC]] or DC loads.',
      usedFor: 'Switching AC or DC loads, and loads that need full separation from the PLC, because the contact is its own separate circuit.',
      analogy: 'Like a light switch in another room: the person pressing it never touches the lamp wires.',
      terminals: [
        { label: 'COM', meaning: 'One side of the relay contact, fed from the load supply' },
        { label: 'O0', meaning: 'The other side of the relay contact, wired to the load' },
      ],
      dos: [
        'Use relay outputs when the load is AC, or when the load supply is different from the PLC supply.',
        'Check the contact rating for the load voltage and current.',
      ],
      donts: [
        'Do not use relay outputs for very fast or very frequent switching; contacts wear out.',
        'Do not forget that relay contacts can weld closed if they switch too much current.',
      ],
      note: 'Relay outputs are slower than electronic outputs, often taking several milliseconds to close, which is fine for most lamps and coils.',
      remember: 'Relay output = small contact, AC or DC, slower, wears over time.',
    },

    // 4. Transistor outputs
    {
      id: 'transistor-outputs', type: 'component', section: C, short: 'Transistor', tag: 'A3',
      title: 'Transistor outputs: fast DC switching',
      widget: {
        type: 'outbench', mode: 'types',
        caption: 'Choose Transistor output and compare a DC load with an AC load.',
        tryIt: ['Choose Transistor output with the 24 V DC load and command it ON.', 'Switch to the 120 V AC load and see what the widget reports.'],
        challenge: { need: ['type-transistor', 'load-dc', 'load-ac'], text: 'Try a transistor output with a DC load and with an AC load.', doneText: 'You saw that transistor outputs are for DC loads only.' },
      },
      what: 'A [[transistor-output]] uses a [[transistor]], an electronic switch with no moving parts, to connect or block DC current.',
      usedFor: 'Fast, frequent DC switching, such as 24 V DC pilot lights, relay coils and small solenoid valves.',
      analogy: 'Like a water valve that opens and closes thousands of times without wearing out, but only works with flow in one direction.',
      terminals: [
        { label: 'O0', meaning: 'Switched DC output terminal to the load' },
        { label: 'COM', meaning: 'Fed from +24 V (sourcing) or tied to 0 V (sinking)' },
      ],
      dos: [
        'Use transistor outputs for 24 V DC loads that switch often.',
        'Check whether the module is sourcing or sinking before you wire the loads.',
      ],
      donts: [
        'Do not connect an AC load to a transistor output.',
        'Do not reverse the DC polarity on a transistor output.',
      ],
      note: 'Transistor outputs switch in microseconds and last for many millions of operations, but each point usually carries less current than a relay output.',
      remember: 'Transistor output = DC only, fast, long life, direction matters.',
    },

    // 5. Triac outputs
    {
      id: 'triac-outputs', type: 'component', section: C, short: 'Triac', tag: 'A3',
      title: 'Triac outputs: electronic switching for AC',
      widget: {
        type: 'outbench', mode: 'types',
        caption: 'Choose Triac output and compare an AC load with a DC load.',
        tryIt: ['Choose Triac output with the 120 V AC load and command it ON and OFF.', 'Switch to the 24 V DC load, command ON, then OFF, and watch for a stuck load.'],
        challenge: { need: ['type-triac', 'load-ac', 'load-dc'], text: 'Try a triac output with an AC load and with a DC load.', doneText: 'You saw why a triac output is for AC loads only.' },
      },
      what: 'A [[triac-output]] uses a [[triac]], an electronic switch that conducts AC current in both directions.',
      usedFor: 'Switching AC loads, such as 120 V AC pilot lights or small AC coils, quickly and without contact wear.',
      analogy: 'Like a gate that lets a tide flow in and out, but only closes when the water stops moving for a moment.',
      terminals: [
        { label: 'COM', meaning: 'Fed from one side of the AC load supply' },
        { label: 'O0', meaning: 'Switched AC output terminal to the load' },
      ],
      dos: [
        'Use triac outputs only with AC loads.',
        'Remember that a triac turns off when the AC current passes through zero.',
      ],
      donts: [
        'Do not use a triac output on a DC load; it may stay on after the command turns off.',
        'Do not ignore small leakage current: a triac that is OFF can still pass a tiny current that keeps a small LED lamp glowing.',
      ],
      note: 'If a small indicator stays dimly lit with a triac output OFF, leakage current is a common cause; the load maker may suggest a bleeder resistor.',
      remember: 'Triac output = AC only.',
    },

    // 6. Sourcing and sinking transistor outputs
    {
      id: 'sourcing-sinking-outputs', type: 'component', section: C, short: 'Source / sink', tag: 'H1',
      title: 'Sourcing and sinking transistor outputs',
      widget: {
        type: 'outwirebench', mode: 'sinksource',
        caption: 'Switch between a sourcing and a sinking output, command O0 ON, and land the other side of lamp H1 on 0 V or +24 V.',
        tryIt: ['With the sourcing output, command O0 ON and land H1 on 0 V.', 'Land H1 on +24 V and see why it stays off, then switch to the sinking output and land H1 on +24 V.'],
        challenge: { need: ['cmd-on', 'load-24v', 'kind-sinking'], text: 'Command O0 ON, try landing H1 on +24 V, then switch to a sinking output.', doneText: 'You matched the load return to sourcing and sinking outputs.' },
      },
      what: 'A [[sourcing]] transistor output pushes +24 V out of its terminal to the load. A [[sinking]] transistor output pulls current from the load down to 0 V.',
      usedFor: 'Deciding where the other side of each load must connect so current can flow in a complete loop.',
      analogy: 'Like a water pump and a drain: a sourcing output is the pump pushing water out, and a sinking output is the drain letting water out.',
      terminals: [
        { label: 'Sourcing: COM → +24 V', meaning: 'Loads connect from O0 to 0 V (common in North America)' },
        { label: 'Sinking: COM → 0 V', meaning: 'Loads connect from +24 V to O0' },
      ],
      dos: [
        'With a sourcing output, return each load to the [[zero-volt-common|0 V common]] bus.',
        'With a sinking output, feed each load from +24 V and let the output pull it to 0 V.',
      ],
      donts: [
        'Do not return a sourcing output load to +24 V; both sides would be at the same voltage and no current flows.',
        'Do not mix the wiring style of a sourcing module with a sinking module.',
      ],
      note: 'Lesson 9 used the same two words for inputs: a sourcing device pushes current out, and a sinking device pulls current in.',
      remember: 'Sourcing output: COM on +24 V, load returns to 0 V. Sinking output: COM on 0 V, load fed from +24 V.',
    },

    // 7. Output common
    {
      id: 'output-common', type: 'component', section: C, short: 'Output COM', tag: 'A3',
      title: 'The output common: one feed for a whole group',
      widget: {
        type: 'outwirebench', mode: 'common',
        caption: 'Command outputs O0, O1 and O2 on, then disconnect the group COM and watch the lamps.',
        tryIt: ['Command all three outputs ON.', 'Click "Disconnect COM" and compare the status LEDs with the lamps.'],
        challenge: { need: ['o0-on', 'o1-on', 'o2-on', 'com-off'], text: 'Turn on all three outputs, then disconnect COM.', doneText: 'You saw one missing COM turn off a whole group of loads.' },
      },
      what: 'The [[output-common]] (COM) is the shared terminal that feeds, or returns, current for a group of outputs on the module.',
      usedFor: 'Bringing the load supply to several outputs through one terminal instead of one supply wire per output.',
      analogy: 'Like one water main feeding a row of garden taps: close the main and every tap runs dry.',
      terminals: [
        { label: 'COM', meaning: 'Group common: +24 V for a sourcing group, 0 V for a sinking group, or the load supply for relay outputs' },
        { label: 'O0..O3', meaning: 'Outputs that share this COM' },
      ],
      dos: [
        'Wire COM exactly as the module drawing shows for that group.',
        'If every load in one group is dead, check the COM wire first.',
      ],
      donts: [
        'Do not assume a lit status LED means the load has power; the LED can light while COM is open.',
        'Do not join COM terminals of groups that use different voltages unless the maker allows it.',
      ],
      note: 'Some modules have one COM per group of four or eight outputs, and some have a separate COM for every output.',
      remember: 'One open COM can stop every output in its group.',
    },

    // 8. Output ratings
    {
      id: 'output-ratings', type: 'component', section: C, short: 'Ratings', tag: 'A3', calc: 'ohms',
      title: 'Output ratings: how much current each point can switch',
      widget: {
        type: 'outpowerbench', mode: 'rating', perPoint: 0.5, perGroup: 2.0,
        caption: 'Pick loads with different example currents and compare them with the example output rating of 0.5 A per point.',
        tryIt: ['Pick the LED pilot light and the solenoid valve.', 'Pick the incandescent lamp to see inrush, then the large contactor coil.', 'Add 0.5 A loads to the group until the group total passes 2.0 A.'],
        challenge: { need: ['load-incand', 'load-big', 'group-add'], text: 'Try the incandescent lamp and the large contactor coil, and add a load to the group.', doneText: 'You compared running current, inrush and group totals with the output ratings.' },
      },
      what: 'An [[output-rating]] is the largest current an output point can switch safely. Modules also give a group rating for all outputs in a COM group together.',
      usedFor: 'Choosing whether a load can be wired straight to an output or needs a relay in between.',
      analogy: 'Like a power strip rated for a set number of amps: each socket has a limit, and the whole strip has a limit too.',
      terminals: [
        { label: 'Per point', meaning: 'Example: 0.5 A per output' },
        { label: 'Per group', meaning: 'Example: 2.0 A for all outputs sharing one COM' },
      ],
      dos: [
        'Add up the current of every load on one output, and of every output in one group.',
        'Check the [[inrush-current|inrush current]] of lamps and coils, which is the short burst of current at switch-on.',
        'Use the Ohm’s law calculator below to turn a load’s watts into amps: current = power ÷ voltage.',
      ],
      donts: [
        'Do not judge a load only by its running current; inrush can be several times higher.',
        'Do not treat the example ratings here as real values; always read the module data.',
      ],
      note: 'An incandescent lamp can draw a large inrush because its cold filament has low resistance, while an LED pilot light draws very little.',
      remember: 'Check per-point rating, group rating and inrush before wiring a load straight to an output.',
    },

    // 9. Output fuses
    {
      id: 'output-fuses', type: 'component', section: C, short: 'Output fuse', tag: 'F2', symbol: 'fuse', calc: 'ohms',
      title: 'Output fuses: protecting the output switch',
      widget: {
        type: 'outpowerbench', mode: 'fuse',
        caption: 'Short the load wires with fuse F2 fitted, then without a fuse, and compare what happens to the output switch.',
        tryIt: ['With F2 fitted, click "Short the load wires".', 'Replace F2, choose "No fuse", and short the wires again.'],
        challenge: { need: ['short', 'fuse-none'], text: 'Cause a short with the fuse fitted, then try a short with no fuse.', doneText: 'You saw the fuse protect the output switch.' },
      },
      what: 'An [[output-fuse]] is a small [[fuse]] placed in series with an output, or with a group of outputs, so a [[short-circuit]] opens the fuse before it destroys the output.',
      usedFor: 'Protecting transistor and triac outputs, which can be damaged quickly by too much current, and protecting the wiring.',
      analogy: 'Like a weak link in a chain that breaks first to save the expensive part.',
      terminals: [
        { label: 'F2 in', meaning: 'From the output terminal O0 (wire 1)' },
        { label: 'F2 out', meaning: 'To the field terminal and the load (wire 2)' },
      ],
      dos: [
        'Choose a fuse that carries the normal load current but is not rated above the output rating.',
        'Find out why a fuse opened before replacing it.',
      ],
      donts: [
        'Do not fit a much bigger fuse "to stop nuisance blows"; the output may burn before the fuse opens.',
        'Do not bypass or bridge a fuse with wire.',
      ],
      note: 'Some output modules have internal electronic protection that turns the output off on overload, but many panels still add fuses as the drawing shows.',
      remember: 'The fuse should open before the output is damaged.',
    },

    // 10. Wiring a pilot light
    {
      id: 'wiring-pilot-light', type: 'component', section: C, short: 'Pilot light', tag: 'H1', symbol: 'lamp',
      title: 'Wiring a pilot light to a sourcing output',
      widget: {
        type: 'outwirebench', mode: 'lamp',
        caption: 'Command O0 ON, then blow fuse F2, break the wire to H1, or burn out H1, and compare the status LED with the lamp.',
        tryIt: ['Command O0 ON and trace wire numbers 1, 2 and 3.', 'Blow fuse F2 and see that LED 0 stays on while H1 goes off.'],
        challenge: { need: ['cmd-on', 'fuse-bad', 'lamp-bad'], text: 'Light H1, then try a blown fuse and a burnt-out lamp.', doneText: 'You traced a pilot light circuit from the output to 0 V.' },
      },
      what: 'A pilot light on a sourcing output is wired in a loop: +24 V enters COM, leaves at O0, passes through output fuse F2 and terminal X1:1 to lamp H1, and returns to 0 V.',
      usedFor: 'Showing machine status to the operator, such as running, ready or fault.',
      analogy: 'Like a garden hose loop: water must leave the tap, pass through the sprinkler and drain away.',
      terminals: [
        { label: 'Wire 1', meaning: 'O0 to fuse F2' },
        { label: 'Wire 2', meaning: 'F2 to X1:1 and on to H1' },
        { label: 'Wire 3', meaning: 'H1 back to the 0 V common bus' },
      ],
      dos: [
        'Use node-based wire numbers: one number per electrical node, the same at both ends.',
        'Land field wires on terminal blocks such as X1:1 instead of straight on the module where the drawing shows terminals.',
      ],
      donts: [
        'Do not forget the 0 V return; a lamp with no return never lights.',
        'Do not share one output between loads that together exceed its rating.',
      ],
      note: 'Wire numbers change only when the circuit passes through a device such as a fuse or lamp; a terminal block passes the same number through.',
      remember: 'Output → fuse → terminal → lamp → 0 V.',
    },

    // 11. Inductive loads
    {
      id: 'inductive-loads', type: 'component', section: C, short: 'Inductive', tag: 'K1', symbol: 'coil',
      title: 'Inductive loads: the spike when a coil turns off',
      widget: {
        type: 'outloadbench', mode: 'spike',
        caption: 'Turn a lamp and a relay coil on and off, and watch the voltage spike when each turns off.',
        tryIt: ['Choose lamp H1, turn it ON, then OFF.', 'Choose relay coil K1, turn it ON, then OFF, and watch the spike meter.'],
        challenge: { need: ['load-inductive', 'spike-seen'], text: 'Turn the relay coil off and see the voltage spike.', doneText: 'You saw why coils need protection when they turn off.' },
      },
      what: 'An [[inductive-load]] is a load with a coil of wire, such as a relay, contactor or solenoid. Current in the coil builds a magnetic field that stores energy.',
      usedFor: 'Understanding why coils behave differently from lamps and heaters when they are switched off.',
      analogy: 'Like a spinning flywheel: when you stop pushing it, it keeps turning and pushes back.',
      terminals: [
        { label: 'K1 A1', meaning: 'One side of the relay coil' },
        { label: 'K1 A2', meaning: 'The other side of the relay coil' },
      ],
      dos: [
        'Treat relay coils, contactor coils and solenoid valves as inductive loads.',
        'Plan suppression for inductive loads on PLC outputs.',
      ],
      donts: [
        'Do not assume a coil is harmless because its running current is small.',
        'Do not ignore repeated arcing on relay output contacts; it wears them out.',
      ],
      note: 'The turn-off spike can be many times the supply voltage, high enough to arc a contact or damage a transistor.',
      remember: 'A coil stores energy and releases it as a voltage spike when switched off.',
    },

    // 12. Suppression
    {
      id: 'surge-suppression', type: 'component', section: C, short: 'Suppression', tag: 'K1',
      title: 'Flyback diodes and other surge suppressors',
      widget: {
        type: 'outloadbench', mode: 'suppress',
        caption: 'Fit different suppressors across a DC or AC coil, then turn the output off and watch the spike.',
        tryIt: ['On a 24 V DC coil, turn off with no suppressor, then with the flyback diode fitted correctly.', 'Try the reversed diode, then switch to a 120 V AC coil and try the diode and the RC snubber.'],
        challenge: { need: ['supp-diode', 'supp-diode-reversed', 'supply-ac', 'turn-off'], text: 'Try the correct and reversed diode, then an AC coil, and turn the output off.', doneText: 'You matched suppressors to DC and AC coils.' },
      },
      what: 'A [[surge-suppressor]] is a small part wired across a coil to absorb the turn-off spike. On DC coils, a [[flyback-diode]] is common.',
      usedFor: 'Protecting PLC outputs and relay contacts from spike damage and arcing.',
      analogy: 'Like a soft-close hinge on a door: it lets the stored push fade away instead of slamming.',
      terminals: [
        { label: 'Diode stripe (cathode)', meaning: 'Goes to the + side of a DC coil' },
        { label: 'Diode plain end (anode)', meaning: 'Goes to the 0 V side of a DC coil' },
      ],
      dos: [
        'Fit the suppressor close to the coil, across its two terminals.',
        'Use a diode only on DC coils, and check its direction.',
        'Use a varistor or RC snubber on AC coils.',
      ],
      donts: [
        'Do not reverse the diode; it acts like a short circuit as soon as the output turns on.',
        'Do not fit a plain diode across an AC coil.',
      ],
      note: 'A flyback diode can make a relay release slightly slower, which matters only for very fast switching.',
      remember: 'DC coil: flyback diode, stripe to +. AC coil: varistor or RC snubber.',
    },

    // 13. Interposing relays
    {
      id: 'interposing-relays', type: 'component', section: C, short: 'Interposing', tag: 'K1',
      title: 'Interposing relays for bigger loads',
      widget: {
        type: 'outloadbench', mode: 'interpose',
        caption: 'Drive a 1.2 A contactor coil straight from O0, then add interposing relay K1 and compare the output current.',
        tryIt: ['Choose "Wire K2 coil straight to O0" and read the output current.', 'Choose "Add interposing relay K1" and command O0 ON.'],
        challenge: { need: ['direct', 'relay-added', 'cmd-on'], text: 'Try the direct connection, then add the interposing relay and turn O0 on.', doneText: 'You saw an interposing relay protect the output from a big load.' },
      },
      what: 'An [[interposing-relay]] is a small relay placed between a PLC output and a load. The output drives the relay coil, and the relay contact switches the load.',
      usedFor: 'Switching loads that draw more current than the output rating, loads with a different voltage, and isolating the PLC from field circuits.',
      analogy: 'Like using a small key to open a big gate: the key does little work, and the gate does the heavy job.',
      terminals: [
        { label: 'K1 coil', meaning: 'Driven by PLC output O1 (small current)' },
        { label: 'K1 contact', meaning: 'Switches the bigger load K2 from its own supply' },
      ],
      dos: [
        'Use an interposing relay when the load current or inrush is above the output rating.',
        'Add suppression across the relay coil if it is DC.',
      ],
      donts: [
        'Do not wire a load above the output rating straight to the output.',
        'Do not forget to check the relay contact rating against the load.',
      ],
      note: 'Interposing relays also make replacement easy: a worn relay is cheap to swap, while a damaged output module is not.',
      remember: 'Small output current drives the relay; the relay contact drives the big load.',
    },

    // 14. Status LEDs
    {
      id: 'output-status-leds', type: 'component', section: C, short: 'Status LEDs', tag: 'A3',
      title: 'Troubleshooting with output status LEDs',
      widget: {
        type: 'outdiagbench', mode: 'leds',
        caption: 'Compare the output status LED with the lamp, then decide which side to check.',
        tryIt: ['Read each case.', 'Pick the right side for all three cases.'],
        challenge: { need: ['solve-program', 'solve-blown-fuse', 'solve-healthy'], text: 'Diagnose all three cases correctly.', doneText: 'You can split an output fault into the PLC side and the field side.' },
      },
      what: 'Each output has a [[status-led]] that lights when the CPU has commanded that output ON.',
      usedFor: 'Splitting a fault in half: if the LED is off, the PLC never asked for the output; if the LED is on but the load is off, look after the output terminal.',
      analogy: 'Like a dashboard switch light: it shows you flipped the switch, not that the bulb is good.',
      terminals: [
        { label: 'LED OFF', meaning: 'Check PLC RUN mode, program logic and inputs' },
        { label: 'LED ON, load OFF', meaning: 'Check output fuse, wiring, COM, and the load itself' },
      ],
      dos: [
        'Look at the output LED and the load together.',
        'Measure voltage at the output terminal and at the load to find where it stops.',
      ],
      donts: [
        'Do not assume a lit output LED proves the load is powered.',
        'Do not change the program before checking fuses and wiring.',
      ],
      note: 'On outputs, a lit LED with a dead load is the opposite clue from Lesson 9 inputs, where a lit LED proved the field signal arrived.',
      remember: 'LED off: check the PLC side. LED on but load off: check the field side.',
    },

    // 15. Safety
    {
      id: 'output-safety', type: 'component', section: C, short: 'Safety rule', tag: 'S0',
      title: 'Never use a PLC output as the only safety function',
      widget: {
        type: 'outdiagbench', mode: 'safety',
        caption: 'Make the PLC output fail stuck ON, then press the E-stop with and without a safety relay.',
        tryIt: ['Click "Simulate output failed stuck ON", then press the E-stop with the safety relay.', 'Switch to "PLC output only" and press the E-stop again.'],
        challenge: { need: ['stuck-on', 'estop-press', 'mode-plc'], text: 'Make the output stick ON and press the E-stop in both modes.', doneText: 'You saw why safety functions need certified hardware.' },
      },
      what: 'A PLC output can fail stuck ON, and a PLC can freeze. So a standard PLC output must **never** be the only thing that removes power in a safety function.',
      usedFor: 'Understanding why [[e-stop|emergency stops]], guard interlocks and other safety functions use certified [[safety-relay]] hardware or safety-rated controllers.',
      analogy: 'Like a door lock that could jam open: you still want a second, trusted lock for safety.',
      terminals: [
        { label: 'Safety relay contacts', meaning: 'Wired in the contactor coil circuit to remove power directly' },
        { label: 'PLC output', meaning: 'Commands normal running and normal stops only' },
      ],
      dos: [
        'Remove hazardous power with certified safety hardware that works even if the PLC fails.',
        'Follow the machine risk assessment and the safety drawing.',
      ],
      donts: [
        'Do not rely on a standard PLC output alone to stop a motor in an emergency.',
        'Do not treat this training simulator as a safety design or certification tool.',
      ],
      note: 'Standards such as NFPA 79 and [[ul-508a|UL 508A]] cover how safety circuits are built; Lesson 17 looks at safety relays in more depth.',
      remember: 'A PLC output controls. Certified safety hardware protects.',
    },

    // 16. Recap
    {
      id: 'recap', type: 'recap', short: 'Recap', trail: false, abbrTable: true,
      title: 'Lesson 10 recap: PLC outputs',
      widget: {
        type: 'checklist',
        caption: 'Tick off each key idea from Lesson 10 before taking the 8-question Quiz.',
        items: [
          'Outputs change at the Write outputs step of the scan.',
          'Relay outputs switch AC or DC; transistor outputs are DC only; triac outputs are AC only.',
          'Sourcing outputs push +24 V out; sinking outputs pull to 0 V; one COM serves a group.',
          'Check output ratings, inrush and fuses; use an interposing relay for bigger loads.',
          'Suppress inductive loads, read status LEDs with the load, and never use a PLC output as the only safety function.',
        ],
        tryIt: ['Tick all five boxes once each idea feels solid.'],
        challenge: { need: ['all'], text: 'Check off all five Lesson 10 takeaways.', doneText: 'Ready for the Quiz and the output-wiring Build!' },
      },
      body: [
        'An **output module** switches field loads when the **scan cycle** reaches **Write outputs**.',
        '**Relay outputs** switch **AC** (alternating current) or **DC** (direct current). **Transistor outputs** are DC only. **Triac outputs** are AC only.',
        'A **sourcing** output has **COM** on +24 V and the load returns to 0 V. A **sinking** output has COM on 0 V and the load is fed from +24 V.',
        'Stay within the **output rating**, allow for **inrush current**, and protect outputs with an **output fuse**.',
        '**Inductive loads** make a spike when turned off, so fit a **flyback diode** on DC coils. Use an **interposing relay** for bigger loads.',
        'A **status LED** shows the command, not the load. Safety functions need certified hardware, not a PLC output alone.',
      ],
      remember: 'Match the output type to the load, protect it, and keep safety in certified hardware.',
    },
  ],

  quiz: {
    passMark: 7,
    questions: [
      {
        id: 'Q1', topic: 'Scan cycle',
        q: 'At which step of the [[scan-cycle]] does a physical PLC output change?',
        opts: [
          { text: 'Write outputs', ok: true, why: 'Right. The output table is copied to the output terminals at the Write outputs step.' },
          { text: 'Read inputs', ok: false, why: 'Read inputs only copies input terminals into memory.' },
          { text: 'The moment the program solves the rung, mid-scan', ok: false, why: 'The result waits in the output table until the Write outputs step.' },
        ],
      },
      {
        id: 'Q2', topic: 'Output types',
        q: 'You must switch a 120 V [[ac|AC]] pilot light, and you want no contact wear. Which output type fits best?',
        opts: [
          { text: 'Triac output', ok: true, why: 'Right. Triac outputs are electronic AC switches with no moving parts.' },
          { text: 'Transistor output', ok: false, why: 'Transistor outputs are for DC loads only.' },
          { text: 'Any DC output, because voltage does not matter', ok: false, why: 'The output type must match the load supply.' },
          { text: 'An input module', ok: false, why: 'Input modules read signals; they do not switch loads.' },
        ],
      },
      {
        id: 'Q3', topic: 'Sourcing outputs',
        q: 'A sourcing [[transistor-output]] drives lamp H1. Where does the other side of H1 connect?',
        opts: [
          { text: 'To the 0 V common bus', ok: true, why: 'Right. The sourcing output pushes +24 V out, so the lamp returns to 0 V.' },
          { text: 'To the +24 V rail', ok: false, why: 'Both sides would be at +24 V, so no current flows.' },
          { text: 'To protective earth (PE)', ok: false, why: 'PE is for safety grounding, not the DC current return.' },
        ],
      },
      {
        id: 'Q4', topic: 'Output common',
        q: 'All four lamps on one output group are OFF, but their status LEDs light when commanded. What is a likely cause?',
        opts: [
          { text: 'The group COM wire is open', ok: true, why: 'Right. The LEDs show the commands, but without COM no load current can flow in the group.' },
          { text: 'The CPU is in STOP mode', ok: false, why: 'In STOP mode the outputs would not be commanded, so the LEDs would be off.' },
          { text: 'All four lamps burnt out at the same moment', ok: false, why: 'Possible in theory, but one open COM is far more likely.' },
        ],
      },
      {
        id: 'Q5', topic: 'Output ratings', calc: 'ohms',
        q: 'An output is rated 0.5 A (example). A load draws 0.9 A. What should you do?',
        opts: [
          { text: 'Drive the load through an interposing relay', ok: true, why: 'Right. The output drives the small relay coil, and the relay contact switches the bigger load.' },
          { text: 'Wire it directly; 0.9 A is close enough', ok: false, why: 'Going above the rating can overheat and destroy the output.' },
          { text: 'Fit a 5 A fuse to protect the output', ok: false, why: 'A 5 A fuse would not open until far above the output rating.' },
        ],
      },
      {
        id: 'Q6', topic: 'Output fuses',
        q: 'What happens if a short circuit occurs on an output that has no fuse and no protection?',
        opts: [
          { text: 'The output switch can be destroyed', ok: true, why: 'Right. The short-circuit current flows through the output switch.' },
          { text: 'Nothing; outputs cannot be damaged', ok: false, why: 'Transistor and triac outputs can be damaged quickly by excess current.' },
          { text: 'The PLC input module opens instead', ok: false, why: 'Inputs are separate circuits and do not protect outputs.' },
        ],
      },
      {
        id: 'Q7', topic: 'Inductive loads',
        q: 'Why is a [[flyback-diode]] fitted across a DC relay coil?',
        opts: [
          { text: 'To give the coil current a path so the turn-off voltage spike is clamped', ok: true, why: 'Right. The diode lets the stored energy fade in a loop instead of spiking across the output.' },
          { text: 'To make the coil draw more current', ok: false, why: 'The diode blocks during normal running and does not add current.' },
          { text: 'To turn the DC coil into an AC coil', ok: false, why: 'A diode does not change the supply type of the coil.' },
          { text: 'To replace the output fuse', ok: false, why: 'A diode across the coil does not protect against short circuits like a fuse.' },
        ],
      },
      {
        id: 'Q8', topic: 'Safety',
        q: 'Can a standard PLC output be the only thing that removes motor power when the E-stop is pressed?',
        opts: [
          { text: 'No. Certified safety hardware must remove power even if the PLC or output fails', ok: true, why: 'Right. An output can fail stuck ON, so safety functions need certified hardware.' },
          { text: 'Yes, if the program is tested', ok: false, why: 'Testing does not prevent a later hardware failure or a frozen CPU.' },
          { text: 'Yes, if the output is a relay output', ok: false, why: 'Relay contacts can weld closed, so this is still not a safety function on its own.' },
        ],
      },
    ],
  },
};

export default lesson;
