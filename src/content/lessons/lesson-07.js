// Lesson 7: Relays and relay logic.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.
// All values are EXAMPLES for training. Nothing here is copied from a standard or a maker's datasheet.
// Pure logic lives in src/engine/relays.js and src/engine/rungs.js; widgets are in RelayLab.jsx and Concepts.jsx.
// This is training, not a design or certification tool: real ratings, pinouts and wiring come from the drawing and maker.

const C = 'control';

const lesson = {
  id: 'lesson-07',
  number: 7,
  title: 'Relays and relay logic',
  summary: 'Learn how a control relay uses a small coil to move separate contacts, how Form A, B and C contacts and relay sockets work, how to build AND, OR, NOT and seal-in circuits, and why coils need surge suppressors.',
  level: 'Beginner',
  minutes: 30,
  standards: [],
  build: {
    kind: 'mini',
    title: 'Build a relay seal-in circuit for a pilot lamp',
    brief: 'Fill the rung for [[control-relay]] K1 (whose contact lights [[lamp|pilot lamp]] H1). Pressing Start must turn K1 on and hold it on after you let go. Pressing Stop or the [[e-stop|emergency stop]], or cutting the Stop wire, must drop K1 out right away.',
    task: {
      type: 'relay',
      coil: 'K1',
      desig: 'K1',
      label: 'Relay K1 (feeds lamp H1)',
      show: 'lamp',
      onText: 'LIT',
      offText: 'OFF',
      layout: ['a', 'b', { or: [['c'], ['d']] }],
      note: 'Boxes 1 and 2 are in series. Boxes 3 and 4 are in parallel. Hold the buttons below to test your relay rung.',
      palette: [
        { value: 'NC:ESTOP_PB', text: 'E-stop S1 (NC)' },
        { value: 'NC:STOP_PB', text: 'Stop S2 (NC)' },
        { value: 'NO:START_PB', text: 'Start S3 (NO)' },
        { value: 'K:K1', text: 'Relay K1 contact (NO seal-in)' },
        { value: 'NO:ESTOP_PB', text: 'E-stop S1 (NO)' },
        { value: 'NO:STOP_PB', text: 'Stop S2 (NO)' },
      ],
      devices: [
        { tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red' },
        { tag: 'STOP_PB', desig: 'S2', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' },
        { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' },
      ],
      scenarios: {
        idle: { steps: [{ press: [], expect: { K1: false } }] },
        start: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: [], expect: { K1: true } }] },
        stop: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: ['STOP_PB'], expect: { K1: false } }, { press: [], expect: { K1: false } }] },
        estop: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: ['ESTOP_PB'], expect: { K1: false } }] },
        cutStop: { steps: [{ press: ['START_PB'], expect: { K1: true } }, { press: [], cut: ['STOP_PB'], expect: { K1: false } }] },
      },
    },
    checks: [
      { id: 'idle', label: 'Relay K1 stays off until Start is pressed', scenario: 'idle', hint: 'With nothing pressed, an open Start contact and open K1 seal-in must keep the coil off.' },
      { id: 'start', label: 'Start turns K1 on and K1 holds itself on after release', scenario: 'start', hint: 'Put the NO Start button and K1\u2019s own NO contact in parallel (OR logic) so K1 seals itself in.' },
      { id: 'stop', label: 'Pressing Stop drops K1 out', scenario: 'stop', hint: 'Stop must be normally closed (NC) and wired in series ahead of the Start / K1 parallel pair.' },
      { id: 'estop', label: 'Pressing the E-stop drops K1 out', scenario: 'estop', hint: 'The E-stop is normally closed (NC) and sits in series with the rung so it always breaks the path.' },
      { id: 'cutStop', label: 'A broken Stop wire fails safe and drops K1 out', scenario: 'cutStop', hint: 'Because Stop is an NC contact in series, cutting its wire opens the circuit just like pressing Stop.' },
    ],
    solution: { a: 'NC:ESTOP_PB', b: 'NC:STOP_PB', c: 'NO:START_PB', d: 'K:K1' },
    success: 'Nice work! You built a classic three-wire relay seal-in: NC stops in series, and NO Start in parallel with K1.',
  },
  seeAlso: [
    { kind: 'program', course: 'ladder', lesson: 5, title: 'AND, OR and seal-in rungs in Ladder Lab', why: 'See how the same series, parallel and seal-in logic looks inside a PLC program.' },
    { kind: 'wire', course: 'cabinet', lesson: 6, title: 'Pushbuttons, selector switches and pilot lights', why: 'Review the door buttons and pilot lamps that feed and follow your control relays.' },
    { kind: 'device', course: 'automation', lesson: 2, title: 'Relays, sensors and field devices in Automation Lab', why: 'See how field devices trigger control relays out on the machine.' },
  ],
  slides: [
    // 1. Intro: what a control relay is
    {
      id: 'relay-intro', type: 'intro', short: 'Relay basics', trail: false,
      title: 'What a control relay is',
      widget: {
        type: 'relaybench',
        caption: 'Energize coil K1 and watch the magnetic pull move the contact blade.',
        mode: 'single',
        tryIt: ['Click Energize coil K1 to power the coil.', 'Watch the blade swing over and switch the lamps.', 'Click De-energize coil K1 to watch the spring pull it back.'],
        challenge: { text: 'Energize K1 and then de-energize it to watch one full cycle.', doneText: 'You saw the coil pull the contact over and the spring return it.', need: ['energize', 'switched'] },
      },
      body: [
        'A [[control-relay]] is a small electrical switch moved by an electromagnet instead of your finger. You send a small signal to its [[coil]], and its [[no|normally open]] and [[nc|normally closed]] [[contact|contacts]] snap open or closed.',
        'Control relays are the building blocks of hardwired [[control-circuit]] logic. They multiply contacts, invert signals, and let one small button or controller run several loads.',
        'On drawings, a [[relay]] uses the single letter **K** (such as K1 or K2). Every contact moved by that coil carries the same tag.',
        'This is training. Real panel ratings, pinouts and wiring always come from the drawing and the maker\u2019s instructions.',
      ],
      remember: 'A small signal powers the coil; the coil\u2019s magnet moves the contacts.',
    },

    // 2. Coil and electrical isolation
    {
      id: 'coil-isolation', type: 'component', section: C, short: 'Coil (A1/A2)', tag: 'K1', symbol: 'coil',
      title: 'The coil (A1/A2) and electrical isolation',
      widget: {
        type: 'relaybench',
        caption: 'The coil side and contact side are electrically isolated — only magnetism links them.',
        mode: 'single',
        coilLabel: 'K1 coil (24 V DC example, A1 / A2)',
        loads: [
          { pole: 1, term: 'NC', label: '120 V AC standby lamp (separate supply)' },
          { pole: 1, term: 'NO', label: '120 V AC run lamp (separate supply)' },
        ],
        tryIt: ['Energize the 24 V DC coil.', 'Notice the 120 V AC lamps switch even though the two supplies never touch.'],
        challenge: { text: 'Switch the isolated 120 V AC lamps on and back off using the 24 V DC coil.', doneText: 'You switched an isolated load with a low-voltage coil.', need: ['energize', 'switched'] },
      },
      what: 'A relay has two separate sides: the coil (terminals **A1** and **A2**) and the contacts. Only a magnetic field crosses the gap, so no [[current]] flows from the coil into the contact circuit.',
      usedFor: 'Electrical isolation lets a safe low-[[voltage]] control signal (such as 24 V [[dc]]) switch a higher-voltage load (such as a 120 V [[ac]] lamp or valve) without tying the two supplies together.',
      analogy: 'Like holding a magnet under a wooden table to slide a paperclip on top. The magnet moves the clip, yet the two never touch.',
      terminals: [
        { label: 'A1 and A2', meaning: 'The two ends of the coil winding. Apply the rated control voltage here to pull the contacts over.' },
        { label: 'Contact side', meaning: 'Electrically separate from A1/A2. Carries its own supply and load.' },
      ],
      dos: [
        'Match the coil voltage printed on the relay to your control supply.',
        'Verify the contact current rating is high enough for the load you are switching.',
      ],
      donts: [
        'Never put 120 V AC onto a 24 V DC coil. It will overheat and burn out fast.',
        'Do not use a small control relay to switch a large motor directly; that job belongs to a [[contactor]].',
      ],
      remember: 'Coil and contacts share only a magnetic field — never a wire.',
      note: 'On a DC coil with a built-in LED or diode, A1 is usually positive (+24 V) and A2 is 0 V. Always check the diagram printed on the relay case.',
    },

    // 3. Contact forms: Form A, Form B, Form C
    {
      id: 'contact-forms', type: 'component', section: C, short: 'Form A, B, C', tag: 'K1',
      title: 'Contact forms: Form A, Form B and Form C',
      widget: {
        type: 'relaybench',
        caption: 'Compare Form A (NO), Form B (NC) and Form C (COM/NC/NO) as you energize K1.',
        mode: 'forms',
        tryIt: ['Click Form A, Form B and Form C to see each terminal layout.', 'Energize K1 on Form C and watch COM swing from NC to NO.'],
        challenge: { text: 'Inspect all three forms (A, B, C) and energize the coil.', doneText: 'You compared Form A, Form B and Form C contacts.', need: ['form-A', 'form-B', 'form-C', 'energize'] },
      },
      what: 'Relay contacts come in three classic shapes. **Form A** is [[no|normally open]], **Form B** is [[nc|normally closed]], and a [[form-c]] combines both on one shared [[common-terminal]] blade.',
      usedFor: 'Knowing the contact form tells you what each contact does [[normally|at rest]] (coil off) and what happens when the coil is [[energized]].',
      analogy: 'A Form C contact works like a railroad track switch. The incoming rail (COM) feeds one track (NC) at rest, and flips to the other track (NO) when you throw the lever.',
      terminals: [
        { label: 'COM (common)', meaning: 'The shared moving blade. Supply enters here.' },
        { label: 'NC and NO', meaning: 'COM touches NC at rest, and swings over to NO when the coil energizes.' },
      ],
      dos: [
        'Always read contact states at rest (coil off, sitting on the shelf).',
        'Use a Form C pole when one load must turn off at the exact moment another turns on.',
      ],
      donts: [
        'Do not confuse COM with ground or neutral. COM simply means the moving blade of that contact set.',
        'Do not expect COM to touch both NC and NO at once; it breaks one before making the other.',
      ],
      remember: 'Form A is NO, Form B is NC, and Form C is COM switching between NC and NO.',
      note: 'Most plug-in industrial control relays use Form C contacts because you can wire them as NO, as NC, or as both.',
    },

    // 4. Symbol guide (teaches CONTACT_C before anything asks about it)
    {
      id: 'relay-symbols', type: 'intro', short: 'Relay symbols', trail: false,
      title: 'Reading relay symbols on a drawing',
      widget: {
        type: 'symbolguide',
        caption: 'Tap all four relay symbols to learn them (including the new Form C changeover symbol).',
        symbols: ['COIL', 'CONTACT_NO', 'CONTACT_NC', 'CONTACT_C'],
        tryIt: ['Click each of the four symbol cards.', 'Pay close attention to the Form C symbol: one moving blade at COM touching NC at rest.'],
        challenge: { text: 'Inspect all four relay symbols.', doneText: 'You know the coil, NO, NC and Form C drawing symbols.', need: ['all-seen'] },
      },
      body: [
        'On a schematic, a relay is drawn in pieces. Its coil sits on the right side of one rung, while its contacts can sit anywhere else on the drawing.',
        'Every piece carries the same tag (like **K1**) so you know which coil moves which contacts.',
        'Tap all four cards above to learn the coil, NO, NC and Form C changeover symbols.',
      ],
      remember: 'Match the K tag to link any contact back to its coil.',
    },

    // 5. SPDT and DPDT
    {
      id: 'spdt-dpdt', type: 'component', section: C, short: 'SPDT & DPDT', tag: 'K1',
      title: 'SPDT and DPDT: one coil, multiple poles',
      widget: {
        type: 'relaybench',
        caption: 'Energize this DPDT relay and watch both independent poles switch together.',
        mode: 'dpdt',
        tryIt: ['Click Energize coil K1.', 'Notice Pole 1 (24 V DC lamp) and Pole 2 (120 V AC fan) both turn on together.'],
        challenge: { text: 'Energize and de-energize the DPDT relay to see both poles move in lockstep.', doneText: 'Both isolated poles switched together from one coil.', need: ['energize', 'switched'] },
      },
      what: 'One Form C contact set is called [[spdt]]. Put two separate Form C sets inside the same relay and you get [[dpdt]] — two independent [[pole|poles]] moved together by one coil.',
      usedFor: 'A DPDT relay lets one control signal do two separate jobs at once, such as lighting a 24 V DC [[lamp|pilot light]] on Pole 1 while switching a 120 V AC valve on Pole 2.',
      analogy: 'Like two light switches linked by a wooden bar. Flip one handle and both rooms switch together, even if they are on different breakers.',
      terminals: [
        { label: 'Pole 1 (COM / NC / NO)', meaning: 'First independent changeover switch.' },
        { label: 'Pole 2 (COM / NC / NO)', meaning: 'Second independent changeover switch, isolated from Pole 1.' },
      ],
      dos: [
        'Keep the two poles electrically separate when they carry different voltages.',
        'Pick a DPDT or 4PDT relay when you need extra contacts for seal-in, lamps or interlocking.',
      ],
      donts: [
        'Do not jumper two poles together across different power supplies or voltages.',
        'Do not overload one tiny contact with two heavy loads when a spare pole is available.',
      ],
      remember: 'SPDT = 1 changeover pole. DPDT = 2 isolated changeover poles moved by 1 coil.',
      note: 'DPDT (2 Form C) and 4PDT (4 Form C) "ice-cube" relays are the workhorses of industrial control panels.',
    },

    // 6. Relay sockets and DIN rail terminals
    {
      id: 'relay-socket', type: 'component', section: C, short: 'Relay socket', tag: 'K1',
      title: 'The relay socket and terminal numbers',
      widget: {
        type: 'socketmap',
        caption: 'Test continuity across terminal pairs on an example DPDT socket while toggling K1.',
        pairs: ['A1-A2', '11-12', '11-14', '21-22', '21-24', 'A1-11'],
        tryIt: ['Test 11 to 12 (COM–NC) at rest, then energize K1 and watch it open.', 'Test 11 to 14 (COM–NO) with K1 energized.', 'Test A1 to 11 to confirm the coil is isolated from the contacts.'],
        challenge: { text: 'Check COM–NC, COM–NO and Coil-to-COM isolation, and energize K1.', doneText: 'You verified COM–NC, COM–NO and coil-to-contact isolation on the socket.', need: ['check-com-nc', 'check-com-no', 'check-isolated', 'coil-on'] },
      },
      what: 'Instead of wiring straight to a relay\u2019s pins, the relay plugs into a [[relay-socket]] snapped onto a [[din-rail]]. Your panel wires land on the socket\u2019s screw [[terminal|terminals]].',
      usedFor: 'When a relay wears out after hundreds of thousands of cycles, you unclip it and plug in a matching spare in seconds without unwiring anything.',
      analogy: 'Just like a light bulb in a lamp socket. You replace the bulb without rewiring the wall.',
      terminals: [
        { label: 'A1 / A2 (example coil)', meaning: 'Coil winding terminals, usually at one end of the socket.' },
        { label: '11/12/14, 21/22/24', meaning: 'Example IEC numbers for Pole 1 and Pole 2 (COM / NC / NO). Always read your relay\u2019s printed diagram.' },
      ],
      dos: [
        'Read the wiring diagram printed right on the relay body or socket — pinouts vary by maker.',
        'Label every wire with its [[wire-number]] and verify [[continuity]] with power locked out.',
      ],
      donts: [
        'Never assume every 8-pin or 11-pin relay has the same pinout without checking the diagram.',
        'Never test continuity (ohms) on a live powered circuit.',
      ],
      remember: 'Sockets make relays plug-and-play; always verify the diagram on the relay case.',
      note: 'A retaining bail (metal or plastic clip) holds the relay firmly in its socket so machine vibration cannot shake it loose.',
    },

    // 7. AND logic (series)
    {
      id: 'and-logic', type: 'component', section: C, short: 'AND logic', tag: 'S1, S2',
      title: 'AND logic: contacts wired in series',
      widget: {
        type: 'rungs',
        caption: 'Two NO contacts in series (AND logic). Both must be closed to energize K1.',
        devices: [
          { tag: 'GUARD_SW', desig: 'S1', label: 'GUARD CLOSED', kind: 'switch', wiring: 'NO', color: 'black' },
          { tag: 'RUN_PB', desig: 'S2', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' },
        ],
        rungs: [{ logic: ['NO:GUARD_SW', 'NO:RUN_PB'], coil: 'K1', desig: 'K1', label: 'relay K1' }],
        outputs: [{ coil: 'K1', label: 'Relay K1', show: 'lamp', onText: 'ENERGIZED', offText: 'OFF' }],
        tryIt: ['Press START alone — K1 stays off because the guard is open.', 'Close GUARD CLOSED, then hold START — now K1 turns on!'],
        challenge: { text: 'Energize relay K1 by closing both series contacts.', doneText: 'Both series contacts closed, so K1 energized (AND logic).', need: ['on:K1'] },
      },
      what: 'Wiring two contacts in [[series]] (end to end on one path) creates [[and-logic]]. Current only reaches the coil when the first contact **and** the second contact are both closed.',
      usedFor: 'Enforces conditions that must all be true at once — for example, the safety guard is closed AND the operator presses the [[pb|pushbutton]].',
      analogy: 'Two drawbridges in a row across one river. A car can only cross if Bridge 1 AND Bridge 2 are both down.',
      terminals: [
        { label: 'S1 output to S2 input', meaning: 'One wire chains the first contact into the second.' },
        { label: 'S2 output to K1 A1', meaning: 'Only receives voltage when both contacts are closed.' },
      ],
      dos: [
        'Wire every required permissive contact in series on the rung.',
        'Trace from left to right: any single open contact stops current to the coil.',
      ],
      donts: [
        'Do not wire a required safety permissive in parallel with Start — that would bypass it.',
        'Do not forget that a loose wire anywhere in a series chain opens the whole path.',
      ],
      remember: 'Series = AND. Every contact in the line must be closed.',
      note: 'In Lesson 4 you learned wire numbering: each wire between series contacts is its own node and gets its own wire number.',
    },

    // 8. OR logic (parallel)
    {
      id: 'or-logic', type: 'component', section: C, short: 'OR logic', tag: 'S1, S2',
      title: 'OR logic: contacts wired in parallel',
      widget: {
        type: 'rungs',
        caption: 'Two NO buttons in parallel (OR logic). Pressing either one energizes K1.',
        devices: [
          { tag: 'FRONT_PB', desig: 'S1', label: 'FRONT START', kind: 'pb', wiring: 'NO', color: 'green' },
          { tag: 'REAR_PB', desig: 'S2', label: 'REAR START', kind: 'pb', wiring: 'NO', color: 'green' },
        ],
        rungs: [{ logic: [{ or: [['NO:FRONT_PB'], ['NO:REAR_PB']] }], coil: 'K1', desig: 'K1', label: 'relay K1' }],
        outputs: [{ coil: 'K1', label: 'Relay K1', show: 'lamp', onText: 'ENERGIZED', offText: 'OFF' }],
        tryIt: ['Hold FRONT START — K1 turns on.', 'Release it, then hold REAR START — K1 turns on again.'],
        challenge: { text: 'Turn K1 on using the parallel OR branch.', doneText: 'Either parallel branch energized K1 (OR logic).', need: ['on:K1'] },
      },
      what: 'Wiring two contacts in [[parallel]] (side by side on two branches) creates [[or-logic]]. Closing the first contact **or** the second contact sends current to the coil.',
      usedFor: 'Lets a machine start from two different stations (Front Start OR Rear Start), and lets a seal-in contact bypass a momentary Start button.',
      analogy: 'Two side-by-side lanes through a toll plaza. If either lane opens, traffic flows right through.',
      terminals: [
        { label: 'Left tie point', meaning: 'Both branches share the same incoming node and wire number.' },
        { label: 'Right tie point', meaning: 'Both branches rejoin on one node feeding coil K1.' },
      ],
      dos: [
        'Use parallel branches when any one of several Start buttons should energize the coil.',
        'Keep the same wire number on every conductor connected to the same parallel tie point.',
      ],
      donts: [
        'Never wire Stop buttons in parallel — someone would have to hold every Stop button at once to stop the machine.',
        'Do not accidentally jump around a Stop contact when adding a parallel branch.',
      ],
      remember: 'Parallel = OR. Any closed branch powers the coil.',
      note: 'Long conveyors commonly wire multiple Start stations in parallel (OR) and multiple Stop stations in series (AND of NC contacts).',
    },

    // 9. NOT logic (NC contact)
    {
      id: 'not-logic', type: 'component', section: C, short: 'NOT logic', tag: 'K1',
      title: 'NOT logic: inverting with an NC contact',
      widget: {
        type: 'rungs',
        caption: 'Rung 1 drives K1. Rung 2 uses an NC contact of K1 (NOT logic) to light the STANDBY lamp only when K1 is OFF.',
        devices: [
          { tag: 'RUN_SW', desig: 'S1', label: 'RUN SWITCH', kind: 'switch', wiring: 'NO', color: 'green' },
        ],
        rungs: [
          { logic: ['NO:RUN_SW'], coil: 'K1', desig: 'K1', label: 'relay K1' },
          { logic: ['KB:K1'], coil: 'H2', desig: 'H2', label: 'STANDBY lamp (NOT K1)' },
        ],
        outputs: [
          { coil: 'K1', label: 'Relay K1', show: 'lamp', onText: 'ON', offText: 'OFF' },
          { coil: 'H2', label: 'Standby lamp H2 (NOT K1)', show: 'lamp', onText: 'LIT', offText: 'OFF' },
        ],
        tryIt: ['Notice H2 is LIT at rest because K1 is OFF.', 'Flip RUN SWITCH on: K1 turns ON and H2 turns OFF.'],
        challenge: { text: 'Turn K1 on and watch the NOT-logic lamp H2 turn off.', doneText: 'K1 turned on and its NC contact inverted the signal to turn H2 off.', need: ['on:K1', 'off:H2'] },
      },
      what: 'A normally closed contact conducts when its coil is **off**, and opens when its coil turns **on**. That flips the signal around and gives you [[not-logic]].',
      usedFor: 'Lights a "STANDBY / STOPPED" lamp whenever a machine is NOT running, or blocks a second coil whenever the first coil is active.',
      analogy: 'A refrigerator door switch. When the door is NOT pressing the switch (door open), the interior light turns ON.',
      terminals: [
        { label: 'K1 NC contact', meaning: 'Closed while K1 is off; opens the moment K1 energizes.' },
        { label: 'Lamp H2', meaning: 'Lit only when K1 is NOT energized.' },
      ],
      dos: [
        'Use an NC contact of K1 when an output should be ON only while K1 is OFF.',
        'Look for the diagonal slash across the contact bars on a schematic — that marks NC.',
      ],
      donts: [
        'Do not forget that a load behind an NC contact turns on as soon as control power is switched on.',
        'Do not swap NO and NC contacts without checking how the load behaves at rest.',
      ],
      remember: 'NC = NOT. Output is ON when the relay is OFF.',
      note: 'With one Form C pole you get both RUN (NO) and STANDBY (NC) from the exact same relay coil.',
    },

    // 10. Fail-safe NC vs NO ("cut the wire" comparison)
    {
      id: 'fail-safe-cut', type: 'component', section: C, short: 'Cut the wire', tag: 'S1',
      title: 'Why Stop uses NC: the cut-the-wire test',
      widget: {
        type: 'stopcmp',
        caption: 'Compare NC Stop (left, fail-safe) against NO Stop (right, unsafe). Cut the Stop wire on both!',
        tryIt: ['Start both circuits.', 'Click Cut wire on the NC Stop side — K1 drops out safely.', 'Click Cut wire on the NO Stop side — K1 keeps running and Stop is dead!'],
        challenge: { text: 'Cut the Stop wire on both sides to see the fail-safe difference.', doneText: 'You saw why NC fails safe when a wire breaks.', need: ['L:cut:STOP_PB', 'R:cut:STOP_PB'] },
      },
      what: 'In real cabinets, wires vibrate loose and get pinched. An NC Stop contact is [[fail-safe]]: if a [[wire-break]] happens, the path opens and the relay drops out safely.',
      usedFor: 'Every Stop button, [[e-stop|emergency stop]] and fault contact uses NC in series so a broken wire stops the machine instead of leaving Stop dead.',
      analogy: 'Like a dead-man handle on a lawnmower. If you let go — or if the cable snaps — the blade stops.',
      terminals: [
        { label: 'NC Stop (left)', meaning: 'Wired in series. A broken wire acts just like pressing Stop.' },
        { label: 'NO Stop (right, unsafe)', meaning: 'A broken wire cannot trigger Stop, leaving the machine stuck on.' },
      ],
      dos: [
        'Always wire Stop and E-stop contacts as NC in series with the coil.',
        'Ask "what happens if this wire breaks?" on every safety or stop input.',
      ],
      donts: [
        'Never wire a Stop button as NO just to save a contact or wire.',
        'Never assume a panel wire cannot come loose over years of vibration.',
      ],
      remember: 'If a Stop wire breaks, the machine must stop — not keep running.',
      note: 'Real emergency-stop circuits use certified safety hardware and dual channels (covered in Lesson 17).',
    },

    // 11. Seal-in with a control relay
    {
      id: 'relay-seal-in', type: 'component', section: C, short: 'Relay seal-in', tag: 'K1',
      title: 'Seal-in: holding a relay on with its own contact',
      widget: {
        type: 'rungs',
        caption: 'Press and release START. Watch K1 seal itself in on Rung 1 and keep lamp H1 lit on Rung 2.',
        devices: [
          { tag: 'STOP_PB', desig: 'S1', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' },
          { tag: 'START_PB', desig: 'S2', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' },
        ],
        rungs: [
          { logic: ['NC:STOP_PB', { or: [['NO:START_PB'], ['K:K1']] }], coil: 'K1', desig: 'K1', label: 'relay K1' },
          { logic: ['K:K1'], coil: 'H1', desig: 'H1', label: 'RUN lamp H1' },
        ],
        outputs: [
          { coil: 'K1', label: 'Relay K1', show: 'lamp', onText: 'SEALED IN', offText: 'OFF' },
          { coil: 'H1', label: 'Pilot lamp H1', show: 'lamp', onText: 'LIT', offText: 'OFF' },
        ],
        tryIt: ['Press and release START — K1 stays sealed in and H1 stays lit.', 'Press STOP — the seal-in breaks and both turn off.'],
        challenge: { text: 'Seal K1 in with START, release START, then drop it out with STOP.', doneText: 'You ran a complete relay seal-in cycle.', need: ['hold:K1', 'off:K1'] },
      },
      what: 'A [[momentary]] Start button only closes while you hold it. Put an NO contact of **K1** in parallel with Start, and K1 holds itself on after you let go — a [[seal-in]] ([[three-wire-control]]).',
      usedFor: 'Turns a quick tap of Start into a steady run state, while dropping out safely if power fails (unlike a mechanical [[latch]]).',
      analogy: 'Like propping a door open with a wedge that only works while power is on. If power fails, the door closes and stays closed.',
      terminals: [
        { label: 'K1 seal-in contact (NO)', meaning: 'Wired in parallel with Start (OR logic) to keep K1 energized.' },
        { label: 'Second K1 contact (NO)', meaning: 'Feeds lamp H1 on Rung 2 whenever K1 is sealed in.' },
      ],
      dos: [
        'Place the NO K1 seal-in contact in parallel with Start, after the NC Stop contact.',
        'Test that releasing Start keeps K1 on, and pressing Stop drops it out.',
      ],
      donts: [
        'Never put the seal-in contact in parallel with Stop — Stop would never be able to turn K1 off.',
        'Do not use an NC contact of K1 as the seal-in; it would chatter on and off like a buzzer.',
      ],
      remember: 'NC Stop in series + (NO Start OR NO K1) = classic three-wire seal-in.',
      note: 'You will wire this exact circuit in the Lesson 7 Build right after the Quiz.',
    },

    // 12. Relay interlocking (two rungs blocking each other)
    {
      id: 'relay-interlock', type: 'component', section: C, short: 'Interlocking', tag: 'K1, K2',
      title: 'Interlocking: keeping two coils apart',
      widget: {
        type: 'rungs',
        caption: 'K1 and K2 interlock each other with NC contacts. While K1 is on, K2 is blocked.',
        devices: [
          { tag: 'STOP_PB', desig: 'S1', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' },
          { tag: 'FWD_PB', desig: 'S2', label: 'FORWARD', kind: 'pb', wiring: 'NO', color: 'green' },
          { tag: 'REV_PB', desig: 'S3', label: 'REVERSE', kind: 'pb', wiring: 'NO', color: 'green' },
        ],
        rungs: [
          { logic: ['NC:STOP_PB', { or: [['NO:FWD_PB'], ['K:K1']] }, 'KB:K2'], coil: 'K1', desig: 'K1', label: 'Forward K1' },
          { logic: ['NC:STOP_PB', { or: [['NO:REV_PB'], ['K:K2']] }, 'KB:K1'], coil: 'K2', desig: 'K2', label: 'Reverse K2' },
        ],
        outputs: [
          { coil: 'K1', label: 'Forward K1', show: 'lamp', onText: 'ON', offText: 'OFF' },
          { coil: 'K2', label: 'Reverse K2', show: 'lamp', onText: 'ON', offText: 'OFF' },
        ],
        tryIt: ['Tap FORWARD to seal K1 in.', 'Now try pressing REVERSE — K1\u2019s NC contact blocks K2!', 'Press STOP, then tap REVERSE to run K2 instead.'],
        challenge: { text: 'Run Forward (K1), stop it, then run Reverse (K2).', doneText: 'You tested both sides of an interlocked relay pair.', need: ['on:K1', 'on:K2'] },
      },
      what: 'When two outputs must never turn on at the same time (such as Forward and Reverse), put an NC contact of **K2** in K1\u2019s rung and an NC contact of **K1** in K2\u2019s rung.',
      usedFor: 'Electrical interlocking prevents destructive conflicts even if someone presses both buttons at once.',
      analogy: 'Like an airlock with two doors. Opening the inner door locks the outer door shut so both can never open together.',
      terminals: [
        { label: 'K2 NC in Rung 1', meaning: 'Opens whenever K2 is energized, blocking K1.' },
        { label: 'K1 NC in Rung 2', meaning: 'Opens whenever K1 is energized, blocking K2.' },
      ],
      dos: [
        'Use cross-wired NC contacts (NOT logic) whenever two coils must be mutually exclusive.',
        'Test pressing both buttons to verify only one coil can energize.',
      ],
      donts: [
        'Do not rely only on operator training ("never press both buttons"). Always wire the interlock.',
        'Do not skip mechanical interlocks on reversing motor contactors (Lesson 15 covers that).',
      ],
      remember: 'Cross-wired NC contacts guarantee K1 and K2 can never energize together.',
      note: 'Electrical interlocking is one of the smartest ways to combine AND, OR and NOT relay logic.',
    },

    // 13. Latching relays (and why they are different from seal-in)
    {
      id: 'latching-relay', type: 'component', section: C, short: 'Latching relay', tag: 'K1',
      title: 'Latching relays vs seal-in circuits',
      widget: {
        type: 'relaybench',
        caption: 'Pulse SET, then cut control power. Notice the latching relay stays ON even with power off!',
        mode: 'latch',
        coilLabel: 'K1 mechanical latching relay (SET / RESET)',
        loads: [{ pole: 1, term: 'NO', label: 'Latched memory contact (stays closed after power loss)' }],
        tryIt: ['Click Pulse SET coil to latch K1 on.', 'Click Cut control power — notice the contact stays closed!', 'Restore power and click Pulse RESET coil to release it.'],
        challenge: { text: 'Latch K1 on and cut control power to see it hold without power.', doneText: 'You saw why a latching relay remembers through a power outage — and why motors use seal-in instead.', need: ['set', 'held-after-loss'] },
      },
      what: 'A [[latching-relay]] locks mechanically or magnetically when pulsed by its SET coil. It stays locked even if control power disappears, until a RESET coil releases it.',
      usedFor: 'Remembers a fault flag or mode selection through a power outage so maintenance knows what tripped before the breaker opened.',
      analogy: 'Like a ballpoint pen clicker. One click locks the tip out; it stays out even if you set the pen down, until you click again.',
      terminals: [
        { label: 'SET coil', meaning: 'A brief pulse latches the contacts into the ON position.' },
        { label: 'RESET coil', meaning: 'A brief pulse releases the mechanical latch back to rest.' },
      ],
      dos: [
        'Use a latching relay only when a state deliberately needs to survive a power loss.',
        'Use a standard seal-in relay for motor or machine run circuits so power loss stops the machine.',
      ],
      donts: [
        'Never use a latching relay to hold a motor running — if power returns later, the machine would restart by itself.',
        'Do not swap a standard relay for a latching relay without checking the schematic.',
      ],
      remember: 'Seal-in drops out when power fails; a latching relay remembers through power loss.',
      note: 'Because unexpected restart is a serious hazard, motor start/stop circuits use three-wire seal-in, not latching relays.',
    },

    // 14. Surge suppressors (DC flyback diode)
    {
      id: 'surge-suppressor-dc', type: 'component', section: C, short: 'DC suppressor', tag: 'K1',
      title: 'Why a coil needs a surge suppressor (DC)',
      widget: {
        type: 'suppressor',
        caption: 'Turn this example 24 V DC coil ON and OFF with no suppressor, then with a flyback diode.',
        supply: 'dc',
        parts: ['none', 'diode', 'diode-rev'],
        tryIt: ['With No suppressor selected, close then open the switch — watch the huge voltage spike!', 'Pick Flyback diode (band to +24 V), close then open the switch — the spike is safely clamped.', 'Try Diode wired backwards to see why polarity matters.'],
        challenge: { text: 'Trigger an unsuppressed spike, then clamp it safely with a flyback diode.', doneText: 'You saw the inductive kick and clamped it safely with a DC flyback diode.', need: ['spike', 'suppressed'] },
      },
      what: 'A relay coil stores energy in its magnetic field. When you open the switch, that collapsing field kicks back a sharp voltage spike. A [[surge-suppressor]] across the coil absorbs it.',
      usedFor: 'On a DC coil (such as 24 V DC driven by a [[plc]] [[output]]), a flyback diode across A1 and A2 clamps the spike so it cannot arc switches or destroy the PLC output.',
      analogy: 'Like a pressure-relief loop on a fast-closing water valve. Without it, slamming the valve shut causes a water-hammer bang.',
      terminals: [
        { label: 'Diode band → A1 (+24 V)', meaning: 'Blocks normal supply current while the coil is ON.' },
        { label: 'Other end → A2 (0 V)', meaning: 'Gives the reverse turn-off spike a safe loop back around the coil.' },
      ],
      dos: [
        'Fit a flyback diode across every DC relay coil (many sockets take a plug-in diode module).',
        'Point the diode\u2019s stripe (cathode) toward the positive (+24 V) terminal A1.',
      ],
      donts: [
        'Never wire a DC flyback diode backwards — it causes a dead [[short-circuit]] across the supply!',
        'Do not leave DC coils unsuppressed when driven by solid-state PLC outputs.',
      ],
      remember: 'DC coil = flyback diode, stripe to +24 V.',
      note: 'A flyback diode slightly slows relay drop-out by a few milliseconds, which is fine for almost all control circuits.',
    },

    // 15. AC coil suppression (RC snubber)
    {
      id: 'surge-suppressor-ac', type: 'component', section: C, short: 'AC suppressor', tag: 'K1',
      title: 'AC coil suppressors: RC snubbers and MOVs',
      widget: {
        type: 'suppressor',
        caption: 'Test an example 120 V AC coil with no suppressor, with an RC snubber, and with a wrong DC diode.',
        supply: 'ac',
        parts: ['none', 'rc', 'diode'],
        tryIt: ['With No suppressor, close then open the switch to see the AC turn-off spike.', 'Switch to RC snubber and test again — safely damped!', 'Try putting a DC diode on AC to see the instant short circuit.'],
        challenge: { text: 'Trigger the AC spike and then damp it safely with an RC snubber.', doneText: 'You damped an AC coil spike with an RC snubber.', need: ['spike', 'suppressed'] },
      },
      what: 'An AC coil flips polarity every half-cycle, so a plain DC diode would short it out. Instead, AC coils use an **RC snubber** (resistor + capacitor) or a varistor (MOV) across A1 and A2.',
      usedFor: 'Damps turn-off voltage spikes on 120 V AC relay and contactor coils so opening contacts do not pit and nearby electronics do not glitch.',
      analogy: 'An RC snubber works like a shock absorber on a car — it damps bumps equally well in both directions.',
      terminals: [
        { label: 'Across A1 and A2', meaning: 'RC snubbers and MOVs have no polarity; either lead can go to A1 or A2.' },
        { label: 'Plug-in socket module', meaning: 'Clips right onto the relay socket so the spike is clamped at the source.' },
      ],
      dos: [
        'Use an RC snubber or varistor rated for your AC coil voltage.',
        'Mount the suppressor right at the coil terminals A1 and A2.',
      ],
      donts: [
        'Never put a plain DC flyback diode across an AC coil — it conducts on every reverse half-cycle and blows the fuse.',
        'Do not skip suppression on AC coils located near PLC racks or sensitive instruments.',
      ],
      remember: 'AC coil = RC snubber or MOV (never a plain DC diode).',
      note: 'Most industrial relay sockets accept color-coded plug-in modules: one style for DC coils, another for AC coils.',
    },

    // 16. Recap
    {
      id: 'recap', type: 'recap', short: 'Recap', trail: false, abbrTable: true,
      title: 'Put it together: relays and relay logic',
      widget: {
        type: 'checklist',
        caption: 'Check off each skill before you take the Quiz.',
        items: [
          'A relay coil (A1/A2) moves isolated contacts using a magnetic field.',
          'Form C (SPDT) has COM, NC and NO; DPDT has two independent Form C poles.',
          'AND = contacts in series; OR = contacts in parallel; NOT = an NC contact.',
          'A seal-in puts K1\u2019s NO contact in parallel with Start; Stop stays NC in series.',
          'Every coil needs a surge suppressor: flyback diode for DC, RC/MOV for AC.',
        ],
        tryIt: ['Tick every box you feel comfortable explaining in your own words.'],
        challenge: { text: 'Tick all five recap points.', doneText: 'Ready for the Quiz and the relay seal-in Build!', need: ['all'] },
      },
      body: [
        'A control relay is the workhorse of hardwired panel logic. Its coil isolates the control signal from the load, and its contacts let you build AND, OR, NOT, seal-in and interlock circuits.',
        'Always wire Stop and E-stop as NC in series so a broken wire fails safe. Use a seal-in (never a latching relay) to hold a motor or run circuit.',
        'Protect every relay coil with the right surge suppressor: a flyback diode for DC (stripe to +24 V) or an RC snubber / MOV for AC.',
      ],
      steps: [
        'Check the coil voltage and contact ratings against the drawing.',
        'Verify the socket terminal diagram printed on the relay case.',
        'Wire stops as NC in series, Start and seal-in as NO in parallel.',
        'Fit a DC diode or AC RC suppressor across A1 and A2.',
        'Test every button and verify the coil drops out on Stop.',
      ],
    },
  ],

  quiz: {
    passMark: 7,
    questions: [
      {
        id: 'Q1', topic: 'Coil and isolation',
        q: 'How does a [[control-relay]] coil move its contacts?',
        opts: [
          { text: 'Through a magnetic field across an air gap, with no electrical connection between coil and contacts', ok: true, why: 'Right. The coil and contacts are electrically isolated; only magnetism links them.' },
          { text: 'By sending coil current directly into the load wires', ok: false, why: 'Coil current stays in the coil circuit. The contacts switch a separate circuit.' },
          { text: 'By heating a metal strip until it bends', ok: false, why: 'That describes a thermal overload relay, not a standard control relay.' },
          { text: 'Only when a PLC program tells the contacts to move', ok: false, why: 'A hardwired control relay works purely from its coil voltage, with or without a PLC.' },
        ],
      },
      {
        id: 'Q2', topic: 'Form C contact',
        q: 'A [[form-c]] (SPDT) relay is sitting on a shelf with no power on its coil. Which terminals are connected?',
        opts: [
          { text: 'COM and NC are connected; COM and NO are open', ok: true, why: 'Right. At rest (normally), the moving blade at COM touches the NC terminal.' },
          { text: 'COM and NO are connected; COM and NC are open', ok: false, why: 'COM only switches to NO after the coil is energized.' },
          { text: 'All three terminals (COM, NC and NO) are tied together', ok: false, why: 'COM only touches one fixed terminal at a time.' },
          { text: 'None of the terminals are connected at rest', ok: false, why: 'In a Form C contact, COM rests against NC when the coil is off.' },
        ],
      },
      {
        id: 'Q3', topic: 'DPDT relays',
        q: 'You need one 24 V DC signal to light a 24 V DC pilot lamp AND switch a separate 120 V AC fan valve at the same time. Which relay fits best?',
        opts: [
          { text: 'A DPDT relay with two isolated poles rated for the loads', ok: true, why: 'Right. Each pole of a DPDT relay is electrically separate, so one coil can safely switch two different voltage circuits.' },
          { text: 'A single Form A contact with both supplies tied to COM', ok: false, why: 'Never tie 24 V DC and 120 V AC together on one contact.' },
          { text: 'A relay socket with no relay plugged in', ok: false, why: 'A socket only holds terminals; it needs a relay to switch.' },
          { text: 'A plain terminal block jumper', ok: false, why: 'A jumper connects wires permanently and cannot isolate two voltages.' },
        ],
      },
      {
        id: 'Q4', topic: 'Reading a symbol',
        q: 'On a drawing you see a contact symbol with one moving blade pivoted at COM, touching an NC dot at rest with an NO dot beside it. What symbol is it?',
        opts: [
          { text: 'A Form C (SPDT) changeover contact', ok: true, why: 'Right. One common blade switching between NC and NO is the Form C symbol.' },
          { text: 'A relay coil', ok: false, why: 'A coil is drawn as a circle on the right side of the rung.' },
          { text: 'A fuse', ok: false, why: 'A fuse is a small rectangle with a line through it.' },
          { text: 'A three-phase motor', ok: false, why: 'A motor is a circle with the letter M inside.' },
        ],
      },
      {
        id: 'Q5', topic: 'AND vs OR logic',
        q: 'A press must only cycle when the safety guard switch is closed AND the Start button is pressed. How should those two contacts be wired?',
        opts: [
          { text: 'In series (AND logic), so both contacts must be closed', ok: true, why: 'Right. Series wiring requires every contact in the path to be closed before current reaches the coil.' },
          { text: 'In parallel (OR logic), so either contact turns the coil on', ok: false, why: 'Parallel wiring would let Start run the press even with the guard open.' },
          { text: 'Wired straight across the coil terminals A1 and A2', ok: false, why: 'Wiring switches across the supply would short the control fuse.' },
          { text: 'On two separate relays with no connection between them', ok: false, why: 'If they are not connected in the same path, the guard cannot stop Start.' },
        ],
      },
      {
        id: 'Q6', topic: 'Fail-safe NC Stop',
        q: 'A relay seal-in circuit is running. Suddenly, a wire breaks on the [[nc|NC]] Stop button. What happens?',
        opts: [
          { text: 'The path opens, the relay drops out, and the output turns off safely', ok: true, why: 'Right. Because Stop is NC in series, a broken wire looks just like pressing Stop and fails safe.' },
          { text: 'The relay stays sealed in and can no longer be stopped', ok: false, why: 'That is the danger of an NO Stop. An NC Stop drops out on a wire break.' },
          { text: 'The control fuse blows immediately', ok: false, why: 'A broken wire is an open circuit, not a short circuit.' },
          { text: 'The relay switches from DC to AC', ok: false, why: 'A wire break simply interrupts current flow.' },
        ],
      },
      {
        id: 'Q7', topic: 'Latching relay safety',
        q: 'Why should you NOT use a [[latching-relay]] to hold a motor running?',
        opts: [
          { text: 'It stays latched through a power outage, so the motor could restart unexpectedly when power returns', ok: true, why: 'Right. A standard seal-in drops out when power fails, requiring a person to press Start again.' },
          { text: 'A latching relay cannot switch pilot lights or coils', ok: false, why: 'It can switch loads, but its memory through power loss is unsafe for motor start/stop.' },
          { text: 'Latching relays only work with three-phase power', ok: false, why: 'Latching relays are control devices used on standard control voltages.' },
          { text: 'Latching relays do not have contacts', ok: false, why: 'They have contacts just like standard relays, plus a mechanical or magnetic latch.' },
        ],
      },
      {
        id: 'Q8', topic: 'Surge suppressors',
        q: 'Why do you wire a flyback diode across a 24 V DC relay coil, and what happens if you wire it backwards?',
        opts: [
          { text: 'It clamps the turn-off voltage spike safely; wired backwards, it causes a short circuit when the coil is powered', ok: true, why: 'Right. The stripe goes to +24 V so it blocks normal power and only conducts the reverse turn-off spike.' },
          { text: 'It doubles the coil voltage; wired backwards, it makes the relay switch faster', ok: false, why: 'A diode never doubles voltage, and wiring it backwards shorts the supply.' },
          { text: 'It turns 24 V DC into 120 V AC; polarity does not matter', ok: false, why: 'A diode cannot convert DC to AC, and polarity is critical on DC coils.' },
          { text: 'It only lights an LED; leaving it out never harms switches or PLC outputs', ok: false, why: 'Without suppression, inductive kick spikes can arc contacts and destroy PLC outputs.' },
        ],
      },
    ],
  },
};

export default lesson;
