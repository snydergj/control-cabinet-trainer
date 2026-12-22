// Lesson 8: 24 V DC power supplies.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.
// All numbers are EXAMPLE values for training. Nothing here is copied from a code table or a maker's datasheet.
// Pure logic lives in src/engine/psu.js; widgets live in src/components/widgets/PsuLab.jsx.
// This is training, not a design or certification tool: real panel design follows the drawing, maker data and adopted code.

const P = 'power';
const C = 'control';

const lesson = {
  id: 'lesson-08',
  number: 8,
  title: '24 V DC power supplies',
  summary: 'See why control panels run on 24 V DC, how a switch-mode power supply turns AC into steady DC, how to read its label and size it with margin and derating, and how to wire +24 V and 0 V safely.',
  level: 'Beginner',
  minutes: 30,
  standards: ['UL 508A', 'NEC'],
  build: {
    kind: 'mini',
    title: 'Size and wire a 24 V DC power supply',
    brief: 'An example training panel has a 24 V [[dc]] control load totaling 3.2 A inside a 40 °C [[enclosure]]. You must size [[power-supply]] G1 with at least 25% spare margin, land its [[ac]] input and DC output terminals, protect the +24 V branch, and set up the [[zero-volt-common|0 V common]] return.',
    task: {
      type: 'assign',
      slots: [
        {
          id: 'sizing',
          label: '1. For a 3.2 A load (plus 25% spare margin), pick the G1 rating',
          options: [
            { value: '2.5a', text: '24 V DC, 2.5 A (60 W)' },
            { value: '5a', text: '24 V DC, 5 A (120 W)' },
            { value: '3a', text: '24 V DC, 3 A (72 W)' },
          ],
        },
        {
          id: 'ac-in',
          label: '2. Where do the incoming 120 V AC wires (L, N, PE) land on G1?',
          options: [
            { value: 'input', text: 'On the AC Input terminals (L, N, and PE ground)' },
            { value: 'output', text: 'On the +V and -V output terminals' },
            { value: 'no-pe', text: 'On L and N only; leave PE empty' },
          ],
        },
        {
          id: 'breaker',
          label: '3. How do you protect a +24 V DC sensor branch leaving G1?',
          options: [
            { value: 'dc-breaker', text: 'A DC-rated breaker or fuse in the +24 V wire' },
            { value: 'ac-breaker', text: 'An AC-only breaker in the 0 V wire' },
            { value: 'none', text: 'No protection; rely on thin wire to melt' },
          ],
        },
        {
          id: 'polarity',
          label: '4. How do you land +24 V and 0 V on a 24 V relay coil with a flyback diode?',
          options: [
            { value: 'match', text: '+24 V to the + (stripe) side, and 0 V to the - side' },
            { value: 'either', text: 'Either way; polarity does not matter on DC' },
            { value: 'reverse', text: '0 V to the + side and +24 V to the - side' },
          ],
        },
        {
          id: 'return-bus',
          label: '5. How should all the 24 V DC loads return to G1’s minus (-V) terminal?',
          options: [
            { value: 'common-bus', text: 'Through a jumpered 0 V common terminal block row (X2)' },
            { value: 'stacked', text: 'Stack six wires under one screw on G1’s -V terminal' },
            { value: 'door', text: 'Through the painted enclosure door hinges' },
          ],
        },
        {
          id: 'verify',
          label: '6. Before turning on the PLC and sensors, how do you check G1’s output?',
          options: [
            { value: 'meter', text: 'Confirm DC OK is green and measure +24 V and polarity with a multimeter' },
            { value: 'spark', text: 'Tap the +24 V and 0 V wires together to see a spark' },
            { value: 'skip', text: 'Power all cards immediately without checking voltage' },
          ],
        },
      ],
    },
    checks: [
      { id: 'sizing', label: 'G1 is sized with spare margin (5 A for 3.2 A × 1.25 = 4.0 A)', slot: 'sizing', equals: '5a', hint: '3.2 A × 1.25 = 4.0 A needed. A 2.5 A or 3 A supply would overload; 5 A gives healthy headroom.' },
      { id: 'ac-in', label: 'AC input lands on L, N and PE', slot: 'ac-in', equals: 'input', hint: 'Line power goes to the AC Input terminals, and PE must be bonded for safety.' },
      { id: 'breaker', label: 'The +24 V branch uses a DC-rated breaker or fuse', slot: 'breaker', equals: 'dc-breaker', hint: 'Put a DC-rated breaker or fuse in the +24 V wire so a steady DC arc clears cleanly.' },
      { id: 'polarity', label: 'DC polarity matches the device markings (+ to +, - to -)', slot: 'polarity', equals: 'match', hint: 'Reversing polarity on a coil with a flyback diode creates a dead short.' },
      { id: 'return-bus', label: 'Loads return through a jumpered 0 V common terminal block row', slot: 'return-bus', equals: 'common-bus', hint: 'Use a jumpered terminal block row (X2) for 0 V common instead of cramming wires under one screw.' },
      { id: 'verify', label: 'Output voltage and polarity are verified with a multimeter', slot: 'verify', equals: 'meter', hint: 'Check the DC OK LED and verify +24 V with a meter before energizing sensitive electronics.' },
    ],
    solution: { sizing: '5a', 'ac-in': 'input', breaker: 'dc-breaker', polarity: 'match', 'return-bus': 'common-bus', verify: 'meter' },
    success: 'Clean build! G1 has healthy spare margin, safe AC input wiring, DC-rated branch protection, right polarity, and a tidy 0 V common return.',
  },
  seeAlso: [
    { kind: 'program', course: 'ladder', lesson: 2, title: 'Inputs, outputs and 24 V signals in Ladder Lab', why: 'See how the 24 V DC supply powers the PLC inputs and outputs you program.' },
    { kind: 'wire', course: 'cabinet', lesson: 7, title: 'Relays and relay logic', why: 'Review the 24 V DC relay coils and flyback diodes that G1 powers.' },
    { kind: 'device', course: 'automation', lesson: 1, title: '24 V DC field sensors in Automation Lab', why: 'See how proximity and photoelectric sensors draw power from the +24 V and 0 V rails.' },
  ],
  slides: [
    // 1. Intro: why 24 V DC
    {
      id: 'why-24v-dc', type: 'intro', short: 'Why 24 V DC', trail: false,
      title: 'Why control panels run on 24 V DC',
      widget: {
        type: 'psubench', mode: 'stages', startOn: true,
        caption: 'Power supply G1 turns incoming 120 V AC into steady 24 V DC. Click each internal stage and toggle AC input.',
        tryIt: ['Turn AC Input OFF, then back ON.', 'Click stage 2 (Rectifier) and stage 4 (24 V Out) to see what each does.'],
        challenge: { need: ['ac-off', 'ac-on', 'stage-rectifier'], text: 'Toggle AC power off and on, and inspect the Rectifier stage.', doneText: 'You traced how G1 turns wall power into safe 24 V DC.' },
      },
      body: [
        'Motors need high [[voltage]] [[ac|AC]] power to spin. Control electronics do not.',
        'Modern panels power [[plc|PLCs]], sensors, [[relay|relays]] and [[lamp|pilot lights]] from 24 volts [[dc|direct current (DC)]].',
        '24 V DC is much safer to troubleshoot than 120 V AC, and electronics need steady one-way current to run.',
        'The box that makes this 24 V DC from incoming AC line power is the [[power-supply]] (tag **G1**).',
      ],
      remember: 'High-voltage AC drives the muscle (motors). Low-voltage 24 V DC drives the brains (controls).',
    },

    // 2. AC in, DC out: SMPS & rectifier (Power section)
    {
      id: 'ac-in-dc-out', type: 'component', section: P, short: 'AC in, DC out', tag: 'G1', symbol: 'psu',
      title: 'AC in, DC out: the switch-mode power supply',
      widget: {
        type: 'psubench', mode: 'stages', startOn: true,
        caption: 'Follow the four stages inside a switch-mode power supply (SMPS): AC Input, Rectifier, Switcher, and 24 V Regulator.',
        tryIt: ['Click all four blocks from left to right in power-flow order.', 'Notice that the switcher isolates the 24 V output from the AC line.'],
        challenge: { need: ['stage-ac-in', 'stage-rectifier', 'stage-switcher', 'stage-regulator'], text: 'Inspect all four internal stages of G1.', doneText: 'You know every stage inside a modern switch-mode power supply.' },
      },
      what: 'A [[smps]] converts incoming AC (such as 120 V or 240 V AC) into tightly regulated 24 V DC in a compact [[din-rail]] housing.',
      usedFor: 'Replacing heavy linear transformers so a small, efficient unit can power all 24 V DC controls in the cabinet.',
      analogy: 'Like a pressure regulator on a shop air line: wall pressure can wobble, yet the tool side stays steady at one exact setting.',
      terminals: [
        { label: 'L / N', meaning: 'Incoming AC line and neutral (often 100–240 V AC wide range)' },
        { label: 'PE', meaning: 'Protective earth ground bonded to the panel ground bar' },
        { label: '+V / -V', meaning: 'Regulated +24 V DC and 0 V DC output terminals' },
      ],
      dos: [
        'Mount G1 upright on the DIN rail with clear airflow above and below.',
        'Land the [[equipment-grounding-conductor|PE]] ground wire before powering up.',
      ],
      donts: [
        'Do not block the cooling vents with wire duct or tight parts.',
        'Do not assume an old 120 V AC control transformer gives DC without a [[rectifier]].',
      ],
      note: 'Inside an SMPS, a rectifier turns AC into rough DC, then a high-frequency switcher and small transformer step it down and isolate it.',
      remember: 'An SMPS is small, cool and steady because it switches at high frequency instead of using a giant iron core.',
    },

    // 3. Symbol guide: teaches PSU symbol before any quiz question asks it
    {
      id: 'psu-symbol', type: 'intro', short: 'PSU symbol', trail: false,
      title: 'Reading the power supply symbol on a drawing',
      widget: {
        type: 'symbolguide',
        symbols: ['DISCONNECT', 'FUSE', 'TRANSFORMER', 'PSU'],
        caption: 'Click each symbol to see its drawing tag and shape cues. Look closely at the new PSU symbol (tag G).',
        tryIt: ['Click the 24 V DC power supply symbol (PSU).', 'Compare it with the AC transformer symbol beside it.'],
        challenge: { need: ['all-seen'], text: 'Inspect every symbol in the strip, including the new PSU symbol.', doneText: 'You can tell an AC transformer (T1) from an AC-to-DC power supply (G1) at a glance.' },
      },
      body: [
        'On a panel schematic, a [[power-supply]] gets the single-letter [[device-tag]] **G** (such as **G1**, **G2**).',
        'Its symbol is a box split by a diagonal line with **~** (AC) on one side and **=** (DC) on the other.',
        'A [[control-transformer]] (tag **T1**) shows two coils because it outputs AC. A PSU (tag **G1**) shows **~ / =** because it outputs DC.',
      ],
      remember: 'Tag T is a transformer (AC to AC). Tag G is a DC power supply (AC to DC).',
    },

    // 4. Reading the label (Power section)
    {
      id: 'reading-label', type: 'component', section: P, short: 'PSU label', tag: 'G1', symbol: 'psu',
      title: 'Reading the power supply label and terminals',
      widget: {
        type: 'psubench', mode: 'label',
        caption: 'Click each zone on G1’s front face to see what it means before you ever land a wire.',
        tryIt: ['Inspect AC Input, DC Output, Rating, DC OK LED, and V adj.', 'Notice that AC input is kept physically separate from DC output.'],
        challenge: { need: ['inspect-input', 'inspect-output', 'inspect-rating', 'inspect-dcok'], text: 'Inspect the AC Input, DC Output, Rating, and DC OK LED zones.', doneText: 'Reading the label first prevents wiring 120 V AC into the 24 V DC side.' },
      },
      what: 'The front [[nameplate|label]] on G1 lists its allowed input voltage, its DC output voltage and amps, its **DC OK** indicator, and its **V adj** trim pot.',
      usedFor: 'Confirming the supply matches your incoming AC line, checking how many amps it can deliver, and troubleshooting fast with the DC OK light.',
      analogy: 'Like the nutrition and allergy label on food: reading it takes ten seconds and prevents an expensive mistake.',
      terminals: [
        { label: 'L, N, PE', meaning: 'Bottom terminals for incoming AC power and protective earth' },
        { label: '+V, -V', meaning: 'Top terminals for +24 V DC and 0 V output (often doubled for convenience)' },
        { label: 'DC OK', meaning: 'Green LED (and sometimes a relay contact) proving output is healthy' },
        { label: 'V adj', meaning: 'Small potentiometer to trim output to 24.0 V under load' },
      ],
      dos: [
        'Check the input voltage range (for example 100–240 V AC) before wiring.',
        'Use a [[multimeter]] to verify 24.0 V DC if you ever adjust V adj.',
      ],
      donts: [
        'Do not turn V adj all the way up; 28 V can stress 24 V electronics.',
        'Do not land AC line wires on the DC output side.',
      ],
      note: 'Many wide-range supplies accept 100–240 V AC automatically, while others have a 115/230 V switch on the side. Always look.',
      remember: 'Check input range, output amps, and terminal markings on the label before you strip a single wire.',
    },

    // 5. Load calculation (Power section, with ohms calculator)
    {
      id: 'load-calc', type: 'component', section: P, short: 'Load calc', tag: 'G1', calc: 'ohms',
      title: 'Load calculation: adding up your 24 V amps',
      widget: {
        type: 'psusizer', showTemp: false, startLoads: ['plc', 'relays'], startRating: 2.5,
        caption: 'Toggle example 24 V DC devices on and off. Watch total amps and watts add up as you build a panel load list.',
        tryIt: ['Turn on the proximity sensors and solenoid valves.', 'Watch the 2.5 A supply overload, then switch to 5 A or 10 A.'],
        challenge: { need: ['toggle-load', 'overload', 'pick-psu', 'fits'], text: 'Add loads until the 2.5 A supply overloads, then pick a supply that fits with margin.', doneText: 'You just completed a real 24 V DC load calculation.' },
      },
      what: 'A [[load-calculation]] adds up the [[current]] (in amps) drawn by every 24 V DC device that can run at the same time.',
      usedFor: 'Choosing a power supply rating that will not sag or shut down when the machine is running at full load.',
      analogy: 'Like checking the total weight of passengers and luggage before loading a small elevator.',
      terminals: [
        { label: 'Total A', meaning: 'Sum of every 24 V DC device’s current draw (from each datasheet)' },
        { label: 'Total W', meaning: 'Power in watts: P = V × I (24 V × total amps)' },
      ],
      dos: [
        'List every 24 V load: PLC rack, relays, sensors, pilot lights, HMI, and solenoids.',
        'Convert any device listed in [[watt|watts]] to amps using I = P ÷ 24 V (use the calculator below).',
      ],
      donts: [
        'Do not forget field sensors and door pilot lights in your total.',
        'Do not size a supply for the exact sum with zero spare room.',
      ],
      note: 'Example: a 1.2 A PLC, 0.6 A of relays, 0.8 A of sensors, and 0.2 A of lamps total 2.8 A (67.2 W at 24 V DC).',
      remember: 'If a datasheet gives watts instead of amps, divide watts by 24 V.',
    },

    // 6. Sizing with margin (Intro, with ohms calculator)
    {
      id: 'sizing-margin', type: 'intro', short: 'Spare margin', trail: false, calc: 'ohms',
      title: 'Why you always add 20–30% spare margin',
      widget: {
        type: 'psusizer', showTemp: false, startLoads: ['plc', 'relays', 'sensors', 'lamps'], startRating: 2.5,
        caption: 'This example panel draws 2.8 A. See why a 2.5 A or tight supply is not enough once you add 25% spare margin.',
        tryIt: ['Look at Total Load (2.80 A) versus With +25% Margin (3.50 A).', 'Pick the 5 A (120 W) supply so Result turns GREEN.'],
        challenge: { need: ['pick-psu', 'fits'], text: 'Pick the smallest standard PSU rating that meets the 25% margin rule.', doneText: '5 A (120 W) covers 2.8 A plus 25% headroom cleanly.' },
      },
      body: [
        'Never run a [[power-supply]] at 100% of its rating all day long.',
        'Panel builders multiply the continuous load by **1.25** (25% spare margin) and round up to the next standard size.',
        'Spare margin covers startup surges (inrush), warm cabinet air, aging parts, and the extra sensor someone adds next year.',
        'Use the Ohm’s law and power calculator below: at 24 V, a 5 A supply delivers **120 W** (24 V × 5 A = 120 W).',
      ],
      remember: 'Rule of thumb: total amps × 1.25, then round up to the next standard supply size.',
    },

    // 7. Temperature derating (Power section)
    {
      id: 'derating', type: 'component', section: P, short: 'Derating', tag: 'G1',
      title: 'Temperature derating in a warm cabinet',
      widget: {
        type: 'psusizer', showTemp: true, startLoads: ['plc', 'relays', 'sensors', 'hmi'], startRating: 5, startTemp: 40,
        caption: 'Slide the cabinet temperature above 50 °C and watch G1’s usable amp rating shrink (example: 2.5% per °C).',
        tryIt: ['Slide Cabinet temp up to 65 °C and watch Usable G1 Rating drop.', 'Step up to the 10 A supply so the panel still fits with margin.'],
        challenge: { need: ['derate', 'pick-psu', 'fits'], text: 'Push cabinet temperature into derating, then re-size G1 so it fits.', doneText: 'You caught heat derating before the panel ever tripped in summer.' },
      },
      what: '[[derating]] means a power supply can safely deliver fewer amps when the air inside the [[enclosure]] gets hotter than its rated ambient temperature.',
      usedFor: 'Preventing overheating and random 24 V shutdowns in hot factories, outdoor cabinets, or crowded panels.',
      analogy: 'Like running a marathon in 100 °F heat: your body cannot hold the same pace as on a cool morning.',
      terminals: [
        { label: 'Rated T', meaning: 'Top ambient air temperature for 100% output (often 50 °C or 60 °C, example)' },
        { label: 'Derate %', meaning: 'How many percent of output you lose for each degree above rated temperature' },
      ],
      dos: [
        'Check the datasheet derating curve for your panel’s worst-case summer temperature.',
        'Leave the maker’s required clearance above and below G1 for natural airflow.',
      ],
      donts: [
        'Do not mount G1 right above a hot VFD or resistor bank.',
        'Do not assume room temperature equals inside-the-cabinet temperature.',
      ],
      note: 'Example: a 5 A supply rated to 50 °C that derates 2.5% per °C can only deliver 3.75 A at 60 °C (25% less).',
      remember: 'Heat steals amp capacity. Check the derating curve whenever a panel runs warm.',
    },

    // 8. Current limit & short-circuit behaviour (Control section starts here)
    {
      id: 'current-limit', type: 'component', section: C, short: 'Current limit', tag: 'G1',
      title: 'Current limit: how G1 survives a short',
      widget: {
        type: 'psubench', mode: 'limit', startAmps: 2.0, ratedAmps: 5.0,
        caption: 'Slide the load above 5 A to hit current limit, then trigger a dead short to see hiccup protection.',
        tryIt: ['Drag Load demand above 5.0 A and watch voltage sag and DC OK go out.', 'Press Trigger dead short, then Clear dead short.'],
        challenge: { need: ['overload', 'short', 'clear-short'], text: 'Trigger an overload, a dead short, and then clear the short.', doneText: 'Current limit saves G1, but notice it takes down every load on that supply.' },
      },
      what: '[[current-limit]] is electronic protection built into G1 that caps output current—or pulses on and off ("hiccup mode")—when a load draws too much.',
      usedFor: 'Keeping G1 from destroying itself during an [[overload]] or [[short-circuit]] on the 24 V rail.',
      analogy: 'Like a bouncer at a doorway who stops letting people in the moment the room hits its safe limit.',
      terminals: [
        { label: 'DC OK', meaning: 'Turns OFF the instant output voltage sags below normal range' },
        { label: '+V / -V', meaning: 'Voltage drops toward 0 V during a dead short until the fault clears' },
      ],
      dos: [
        'Watch the DC OK LED first when a 24 V panel suddenly goes dark.',
        'Still install branch [[dc-breaker|DC breakers]] so one shorted sensor does not kill the PLC.',
      ],
      donts: [
        'Do not rely on G1’s current limit alone to protect thin branch wires.',
        'Do not forget that a sagging 24 V rail can reboot the PLC unexpectedly.',
      ],
      note: 'Because an SMPS limits fault current tightly, a large mechanical breaker might not trip fast unless you size branch protection to match G1.',
      remember: 'Current limit saves the power supply, not your selective branch uptime.',
    },

    // 9. Class 2 circuits (Control section, with ohms calculator)
    {
      id: 'class-2', type: 'component', section: C, short: 'Class 2', tag: 'G1', calc: 'ohms',
      title: 'Class 2 circuits: limiting fault energy',
      widget: {
        type: 'dcwirebench', mode: 'breaker',
        caption: 'Explore DC fault protection. Use the Ohm’s law calculator below to check 100 VA ÷ 24 V = 4.17 A (example Class 2 limit).',
        tryIt: ['Test the DC-rated breaker on a short fault.', 'In the calculator below, enter 24 V and 4 A to see 96 W (under 100 VA).'],
        challenge: { need: ['pick-dc', 'clear-dc'], text: 'Clear a 24 V DC fault cleanly with a DC-rated breaker.', doneText: 'Class 2 limits energy at the source; DC breakers isolate faults per branch.' },
      },
      what: 'A [[class-2]] is a low-voltage, power-limited circuit (such as a listed 24 V DC supply capped at 100 [[volt-amp|VA]]) designed to keep shock and fire energy low.',
      usedFor: 'Feeding small control circuits, sensors, and PLC [[io|I/O]] with simpler wiring rules under [[nec|NEC]] Article 725.',
      analogy: 'Like a garden hose compared to a fire hydrant: even if it bursts, the limited flow cannot cause the same damage.',
      terminals: [
        { label: 'Class 2', meaning: 'Printed on the PSU label if the unit is listed as a Class 2 source' },
        { label: '≤ 100 VA', meaning: 'At 24 V DC, 100 W / 24 V is about 4 A maximum (example)' },
      ],
      dos: [
        'Look for the "NEC Class 2" listing mark on the supply label when a drawing calls for Class 2.',
        'Keep Class 2 control wiring separated from high-voltage power conductors as required by code.',
      ],
      donts: [
        'Do not call a 10 A (240 W) supply "Class 2" unless its outputs are split through listed Class 2 limiters.',
        'Do not mix Class 2 and 480 V power wires carelessly in the same duct without proper insulation ratings.',
      ],
      note: 'NEC Article 725 defines Class 2 circuits, and [[ul-508a|UL 508A]] covers how power supplies and low-voltage circuits are built inside panels.',
      refs: ['NEC Article 725', 'UL 508A Section 35'],
      remember: 'Class 2 is about limited energy (≤ 100 VA at 24 V DC), not just low voltage.',
    },

    // 10. DC breaker vs AC-only breaker (Control section)
    {
      id: 'dc-breaker', type: 'component', section: C, short: 'DC breaker', tag: 'F1', symbol: 'fuse',
      title: 'Protecting the output: why DC needs DC ratings',
      widget: {
        type: 'dcwirebench', mode: 'breaker',
        caption: 'Compare a DC-rated breaker with an AC-only breaker when a 24 V DC branch shorts out.',
        tryIt: ['Pick AC-only breaker and create a 24 V DC short.', 'Reset, switch to DC-rated breaker (F1), and create the short again.'],
        challenge: { need: ['pick-ac', 'arc-ac', 'pick-dc', 'clear-dc'], text: 'See what happens with an AC-only breaker, then clear the fault with a DC-rated breaker.', doneText: 'You saw why DC circuits need DC-rated breakers or fuses.' },
      },
      what: 'A [[dc-breaker]] (or DC-rated [[fuse]]) is built to interrupt steady direct current safely, using arc chutes or magnets to pull and extinguish the arc.',
      usedFor: 'Protecting individual +24 V branches (such as PLC, sensors, and outputs) and keeping a fault on one branch from taking down the rest.',
      analogy: 'AC flips through zero volts 120 times a second, giving an arc a pause to die out. DC never pauses, so it needs a stronger extinguisher.',
      terminals: [
        { label: 'Line (+)', meaning: 'Connects to G1’s +24 V output (check + / - markings on polarized DC breakers)' },
        { label: 'Load', meaning: 'Feeds the protected +24 V branch circuit' },
      ],
      dos: [
        'Verify the DC voltage rating (such as 48 V DC or 60 V DC) printed on the breaker or fuse.',
        'Put the breaker in the **+24 V** wire, never only in the 0 V wire.',
      ],
      donts: [
        'Do not use an AC-only breaker or switch on a DC circuit.',
        'Do not ignore polarity markings on DC miniature circuit breakers.',
      ],
      note: 'Electronic DC circuit protectors are also popular on 24 V SMPS rails because they trip reliably even when G1 limits fault current.',
      remember: 'AC crosses zero volts; DC does not. Always check for a DC rating on breakers and fuses.',
    },

    // 11. Polarity: +24 V and 0 V (Control section)
    {
      id: 'polarity', type: 'component', section: C, short: 'Polarity', tag: 'G1, H1',
      title: 'Polarity: +24 V and 0 V are not interchangeable',
      widget: {
        type: 'dcwirebench', mode: 'polarity', startDevice: 'lamp',
        caption: 'Test normal and reversed polarity on three real 24 V DC loads: an LED lamp, a relay with a flyback diode, and a PLC card.',
        tryIt: ['Swap +24 V and 0 V on the LED lamp H1.', 'Now pick Relay K1 + Diode and swap polarity to see the dead short.'],
        challenge: { need: ['dev-lamp', 'reversed', 'dev-relay-diode'], text: 'Test reversed polarity on both the LED lamp and the relay with a diode.', doneText: 'Polarity mistakes can leave a lamp dark, short a diode, or ruin a PLC card.' },
      },
      what: '[[polarity]] means which conductor is positive (**+24 V**, shown in amber) and which is negative (**0 V**, shown in cyan).',
      usedFor: 'Ensuring one-way DC devices—LEDs, sensors, PLC modules, and coil flyback diodes—receive current in the right direction.',
      analogy: 'Like a one-way check valve in a pipe: push water the right way and it flows; push backwards and it blocks or breaks.',
      terminals: [
        { label: '+24 V (+V)', meaning: 'Positive DC supply rail (often dark blue wire in US panels)' },
        { label: '0 V (-V)', meaning: 'Negative DC return rail (often blue with white stripe in US panels)' },
      ],
      dos: [
        'Follow the panel’s [[wire-color-code]] consistently for +24 V and 0 V.',
        'Check polarity with a multimeter (+24.0 V, not -24.0 V) before landing a PLC card.',
      ],
      donts: [
        'Do not guess which wire is +24 V when both wires look similar.',
        'Do not power a coil with a built-in [[surge-suppressor|flyback diode]] backwards.',
      ],
      note: 'On Cabinet Lab schematic drawings, +24 V is amber and 0 V is cyan. Red is reserved strictly for stop, fault, alarm, and [[e-stop|E-stop]].',
      remember: 'Reverse polarity can mean a dark LED, a dead short across a diode, or a damaged PLC module.',
    },

    // 12. 0 V common and bonding (Control section)
    {
      id: 'zero-volt-common', type: 'component', section: C, short: '0 V common', tag: 'X2', symbol: 'terminal',
      title: 'The 0 V common bus and single-point bonding',
      widget: {
        type: 'dcwirebench', mode: 'distribute',
        caption: 'Open the 0 V common jumper to see what happens when the return path breaks, then toggle the single-point PE bond.',
        tryIt: ['Click Open 0 V common jumper—both branches go dead.', 'Restore the jumper, then toggle the 0 V to PE bond.'],
        challenge: { need: ['0v-open', '0v-closed', 'bond-off', 'bond-on'], text: 'Open and restore the 0 V common jumper, and toggle the PE bond.', doneText: 'Every 24 V load needs an unbroken 0 V return back to G1.' },
      },
      what: 'The [[zero-volt-common]] is the shared negative return bus (often a jumpered row of [[terminal-block|terminal blocks]], tag **X2**) wired back to G1’s **-V** terminal.',
      usedFor: 'Giving every 24 V sensor, relay, lamp, and PLC card a clean, labeled return path to G1.',
      analogy: 'Like the return lane of a highway: cars cannot finish the trip if the return bridge is out.',
      terminals: [
        { label: 'X2 (0 V)', meaning: 'Jumpered terminal blocks sharing one wire number back to G1 -V' },
        { label: '0 V -> PE', meaning: 'Optional single-point bond to ground when the drawing calls for a grounded DC circuit' },
      ],
      dos: [
        'Use a [[jumper-bar]] across the 0 V terminal blocks so every return wire gets its own screw.',
        'If the drawing bonds 0 V to [[ground|PE]], make that bond at **one point only**, right beside G1.',
      ],
      donts: [
        'Do not cram four 0 V wires under one screw on G1.',
        'Do not bond 0 V to PE in multiple places—that creates ground loops and stray currents.',
      ],
      note: 'Bonding 0 V to PE at one point (just like X2 on an AC control transformer) lets a +24 V wire touching metal trip the DC breaker instead of hiding silently.',
      remember: 'One tidy jumpered 0 V bus, and if bonded to PE, bond at one point only.',
    },

    // 13. Distributing +24 V and 0 V cleanly (Control section)
    {
      id: 'distributing-dc', type: 'component', section: C, short: 'Distribution', tag: 'X1, X2',
      title: 'Distributing +24 V branches and 0 V returns',
      widget: {
        type: 'dcwirebench', mode: 'distribute',
        caption: 'Fault Branch 1 (Sensors) and watch F1 isolate the fault while Branch 2 (PLC CPU) keeps running!',
        tryIt: ['Click Fault Branch 1 (Sensors) and notice Branch 2 stays ON.', 'Clear the fault and trace the +24 V (amber) and 0 V (cyan) loops.'],
        challenge: { need: ['fault-b1', 'clear-b1'], text: 'Trip Branch 1 with a fault and verify Branch 2 stays powered, then clear it.', doneText: 'Separate branch breakers keep one field fault from blinding the whole PLC.' },
      },
      what: 'DC distribution splits G1’s **+24 V** output through separate branch [[dc-breaker|DC breakers]] (**F1**, **F2**) to +24 V terminal blocks (**X1**), paired with the **0 V** bus (**X2**).',
      usedFor: 'Isolating field wiring faults so a crushed sensor cable trips only the sensor breaker while the PLC stays online to report the alarm.',
      analogy: 'Like separate breakers in your home panel: tripping the kitchen toaster does not turn off the bedroom lights.',
      terminals: [
        { label: 'X1 (+24 V)', meaning: 'Protected +24 V distribution terminals fed from branch breakers F1, F2' },
        { label: 'X2 (0 V)', meaning: 'Shared 0 V common return terminals tied back to G1 -V' },
      ],
      dos: [
        'Split the PLC CPU, field sensors, and outputs onto separate DC breakers.',
        'Label every +24 V branch and 0 V wire with clear [[wire-number|wire numbers]].',
      ],
      donts: [
        'Do not run the PLC CPU and rough field cables on the same unprotected wire.',
        'Do not daisy-chain 24 V power through ten devices if a terminal block row is available.',
      ],
      note: 'Good distribution makes troubleshooting ten times faster: if F1 is tripped, you immediately know the fault is on Branch 1.',
      remember: 'Split +24 V into protected branches so one field short never kills the whole panel.',
    },

    // 14. Recap
    {
      id: 'recap', type: 'recap', short: 'Recap', trail: false, abbrTable: true,
      title: 'Recap: 24 V DC power supplies',
      widget: {
        type: 'checklist',
        caption: 'Tick off each power-supply habit before you take the Quiz.',
        items: [
          'G1 (an SMPS) rectifies AC to DC, isolates it, and outputs steady 24 V DC.',
          'Read the label first: AC input range, DC output amps, DC OK LED, and V adj.',
          'Add up all 24 V loads, add 25% spare margin, and check temperature derating.',
          'Protect +24 V branches with DC-rated breakers (or Class 2 limiters) and keep polarity right (+24 V to +, 0 V to -).',
          'Return all loads cleanly to a jumpered 0 V common terminal block row (X2).',
        ],
        tryIt: ['Tick every item you can explain in your own words.'],
        challenge: { need: ['all'], text: 'Tick all five recap checks.', doneText: 'You are ready for the Lesson 8 Quiz and Build!' },
      },
      body: [
        'You followed 24 V DC power from incoming AC line terminals through **G1** all the way to protected branches and the **0 V common** return.',
        'Next, pass the 8-question **Quiz** (7 right to unlock), then complete the **Build** to size and wire an example 24 V DC supply.',
      ],
      remember: 'Read the label, size with margin and derating, protect with DC ratings, and never swap +24 V and 0 V.',
    },
  ],

  quiz: {
    passMark: 7,
    questions: [
      {
        id: 'Q1', topic: 'Why 24 V DC',
        q: 'Why do modern industrial control panels power PLCs, sensors and control relays from 24 V [[dc|DC]] instead of 480 V AC?',
        opts: [
          { text: '24 V DC is much safer to troubleshoot and gives electronics the steady one-way power they need', ok: true, why: 'Right. Low-voltage DC lowers shock risk and matches what solid-state electronics require.' },
          { text: '480 V AC cannot travel through copper wire', ok: false, why: '480 V AC travels through copper wire to feed motors, but it is far too high and unsafe for control electronics.' },
          { text: '24 V DC supplies do not need any overcurrent protection', ok: false, why: '24 V DC circuits still need proper DC-rated breakers or fuses (or Class 2 limiting).' },
          { text: '24 V DC has no polarity, so wires can be landed in any order', ok: false, why: 'DC definitely has polarity (+24 V and 0 V) and reversing it can cause faults or damage.' },
        ],
      },
      {
        id: 'Q2', topic: 'PSU symbol and tag',
        q: 'On a panel schematic, what device tag and symbol mark a 24 V DC [[power-supply]]?',
        opts: [
          { text: 'Tag G (such as G1), shown as a box split diagonally with ~ (AC) and = (DC)', ok: true, why: 'Right. Tag G stands for the DC power supply, and the ~ / = box shows AC converting to DC.' },
          { text: 'Tag T (such as T1), shown as two coils facing each other', ok: false, why: 'Tag T with two coils is an AC-to-AC control transformer, not a DC power supply.' },
          { text: 'Tag K (such as K1), shown as a circle with A1 and A2', ok: false, why: 'Tag K is a contactor or control relay coil.' },
          { text: 'Tag M (such as M1), shown as a circle with the letter M', ok: false, why: 'Tag M is a motor.' },
        ],
      },
      {
        id: 'Q3', topic: 'Reading terminals',
        q: 'You are wiring a new 24 V DC [[smps]] (G1). Where do the incoming 120 V AC line, neutral and ground wires land?',
        opts: [
          { text: 'On the AC Input terminals marked L, N and PE', ok: true, why: 'Right. AC line power lands on L and N, and the protective earth ground lands on PE.' },
          { text: 'On the +V and -V terminals at the top of the unit', ok: false, why: '+V and -V are the 24 V DC outputs. Putting 120 V AC there will destroy the supply.' },
          { text: 'On L and N only; PE is optional on metal-cased supplies', ok: false, why: 'PE must always be bonded to the panel ground bar for safety.' },
          { text: 'On the DC OK contact terminals', ok: false, why: 'DC OK is a status indicator or dry contact, never an AC power input.' },
        ],
      },
      {
        id: 'Q4', topic: 'Load calculation and margin',
        q: 'Your 24 V DC [[load-calculation]] totals 3.6 A. Adding 25% spare margin, what is the smallest standard supply rating (2.5 A, 5 A, or 10 A) you should choose?',
        opts: [
          { text: '5 A (120 W), because 3.6 A × 1.25 = 4.5 A', ok: true, why: 'Right. 3.6 A plus 25% margin equals 4.5 A, so a 5 A supply covers the load with healthy headroom.' },
          { text: '2.5 A (60 W), because current limit will boost it to 3.6 A', ok: false, why: 'Current limit caps output and sags voltage; a 2.5 A supply cannot run a 3.6 A load.' },
          { text: '10 A (240 W), because 3.6 A × 1.25 = 7.2 A', ok: false, why: 'Check the math: 3.6 × 1.25 = 4.5 A, not 7.2 A, so 5 A is already enough.' },
          { text: '3.6 A exactly, because spare margin wastes electricity', ok: false, why: 'A supply only delivers what the load draws; spare margin does not waste power and prevents overheating.' },
        ],
      },
      {
        id: 'Q5', topic: 'Temperature derating',
        q: 'What does [[derating]] mean on a 24 V DC power supply datasheet?',
        opts: [
          { text: 'The supply can safely deliver fewer amps when the cabinet air gets hotter than its rated temperature', ok: true, why: 'Right. Above its rated ambient temperature (for example 50 °C), usable amp capacity drops.' },
          { text: 'The output voltage automatically doubles in cold weather', ok: false, why: 'Regulated supplies hold 24 V DC steady; derating reduces allowable current, not voltage.' },
          { text: 'You can run the supply above its rated amps if you mount it sideways', ok: false, why: 'Mounting sideways actually reduces airflow and makes derating worse.' },
          { text: 'The supply turns itself into an AC transformer', ok: false, why: 'Derating is strictly about reduced current capacity in hot environments.' },
        ],
      },
      {
        id: 'Q6', topic: 'Reverse polarity',
        q: 'What happens if you accidentally swap +24 V and 0 V (reverse [[polarity]]) on a 24 V relay coil that has a built-in flyback diode?',
        opts: [
          { text: 'The flyback diode conducts straight across the supply, causing a dead short that trips protection', ok: true, why: 'Right. A flyback diode blocks normal polarity but acts like a direct short when wired backwards.' },
          { text: 'The relay works normally with no problem', ok: false, why: 'A bare coil might pull in, but a built-in flyback diode shorts out immediately under reverse polarity.' },
          { text: 'The relay turns into a latching relay', ok: false, why: 'Reverse polarity does not create a mechanical latch; it shorts the diode.' },
          { text: 'The AC input breaker flips to 480 V', ok: false, why: 'A DC polarity error cannot change the incoming AC line voltage.' },
        ],
      },
      {
        id: 'Q7', topic: 'DC breaker vs AC breaker',
        q: 'Why must you use a [[dc-breaker]] (or DC-rated fuse) on a 24 V DC branch instead of an AC-only breaker?',
        opts: [
          { text: 'DC never crosses zero volts, so an AC-only breaker can sustain a burning arc and fail to clear', ok: true, why: 'Right. DC breakers have arc chutes or magnets built to extinguish a steady DC arc safely.' },
          { text: 'AC breakers only fit on 480 V busbars, never on DIN rail', ok: false, why: 'AC and DC miniature breakers can look identical on DIN rail—you must read the rating label.' },
          { text: 'DC breakers are wired in the 0 V common wire instead of +24 V', ok: false, why: 'Branch protection goes in the +24 V wire, not the 0 V common return.' },
          { text: 'DC circuits cannot have short circuits', ok: false, why: 'DC circuits can certainly short out and need proper DC-rated protection.' },
        ],
      },
      {
        id: 'Q8', topic: '0 V common and branch distribution',
        q: 'Why do panel builders split +24 V through separate branch breakers (F1, F2) and return loads via a jumpered [[zero-volt-common|0 V common]] terminal block row (X2)?',
        opts: [
          { text: 'One field short trips only its own branch while the PLC stays up, and every 0 V wire gets a clean screw', ok: true, why: 'Right. Separate breakers isolate faults and a jumpered 0 V row avoids stacking wires under one screw.' },
          { text: 'So the PLC can run without any 0 V return path', ok: false, why: 'Every DC circuit must have a complete loop back to G1’s -V terminal.' },
          { text: 'Because NEC Article 725 bans terminal blocks on 24 V circuits', ok: false, why: 'Terminal blocks are standard practice on 24 V DC panels.' },
          { text: 'To bond 0 V to the painted enclosure door in three different places', ok: false, why: 'If 0 V is bonded to PE, it is bonded at one single point on bare metal, never in multiple places.' },
        ],
      },
    ],
  },
};

export default lesson;
