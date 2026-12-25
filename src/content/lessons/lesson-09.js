// Lesson 9: PLC inputs.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.
// All numbers are EXAMPLE values for training. Nothing here is copied from a code table or a maker's datasheet.
// Pure logic lives in src/engine/plcInputs.js; widgets live in src/components/widgets/PlcInputLab.jsx.
// This is training, not a design or certification tool: real panel design follows the drawing, maker data and adopted code.

const C = 'control';

const lesson = {
  id: 'lesson-09',
  number: 9,
  title: 'PLC inputs',
  summary: 'Meet the PLC and its three-step scan cycle, see how a discrete input module reads 24 V DC pushbuttons and sensors, match sinking and sourcing wiring, and troubleshoot fast with status LEDs.',
  level: 'Beginner',
  minutes: 30,
  standards: ['UL 508A', 'NFPA 79'],
  build: {
    kind: 'mini',
    title: 'Land a 24 V DC sensor on a PLC input',
    brief: 'You are wiring a 3-wire PNP ([[sourcing]]) proximity [[sensor]] (B1) and a Stop pushbutton (S2) onto a 24 [[voltage|V]] [[dc|DC]] [[input-module]] (Slot 1) powered by [[power-supply]] G1. Choose the right landing point for each wire and diagnose a dark [[status-led]].',
    task: {
      type: 'assign',
      slots: [
        {
          id: 'brown',
          label: '1. Where does B1’s brown wire (+24 V sensor power) land?',
          options: [
            { value: '24v', text: 'To the +24 V rail after DC branch breaker F1' },
            { value: '0v', text: 'To the 0 V common bus X2' },
            { value: 'pe', text: 'To the protective earth (PE) ground bar' },
          ],
        },
        {
          id: 'blue',
          label: '2. Where does B1’s blue wire (0 V sensor return) land?',
          options: [
            { value: '0v', text: 'To the 0 V common bus X2 (back to G1 -V)' },
            { value: '24v', text: 'To the +24 V rail' },
            { value: 'unconnected', text: 'Leave it taped off; a 3-wire sensor only uses two wires' },
          ],
        },
        {
          id: 'black',
          label: '3. Where does B1’s black signal wire land?',
          options: [
            { value: 'in0', text: 'To terminal X1:1 feeding Input card slot 1, point 0' },
            { value: 'com', text: 'Directly onto the input card COM terminal' },
            { value: 'ac', text: 'Directly onto incoming 120 V AC line L1' },
          ],
        },
        {
          id: 'com-tie',
          label: '4. B1 is a PNP (sourcing) sensor. Where must the input module COM terminal connect?',
          options: [
            { value: '0v', text: 'To 0 V common bus X2 so the PLC input acts as a sinking input' },
            { value: '24v', text: 'To +24 V so both ends sit at +24 V' },
            { value: 'open', text: 'Leave COM empty so the card floats' },
          ],
        },
        {
          id: 'stop-contact',
          label: '5. Which contact type should Stop pushbutton S2 (STOP_PB) use on its PLC input?',
          options: [
            { value: 'nc', text: 'Normally closed (NC), so a broken wire drops the input to 0 (fail-safe)' },
            { value: 'no', text: 'Normally open (NO), so a broken wire is invisible at rest' },
            { value: 'none', text: 'No switch needed; pull the fuse to stop' },
          ],
        },
        {
          id: 'diag',
          label: '6. You trigger B1, and input status LED 0 stays OFF. Where do you check first?',
          options: [
            { value: 'field', text: 'Field side: 24 V power, F1, sensor wiring, or the input module COM wire' },
            { value: 'program', text: 'Rewrite the PLC ladder program before checking any wires' },
            { value: 'motor', text: 'Replace the motor starter contactor right away' },
          ],
        },
      ],
    },
    checks: [
      { id: 'c-brown', label: 'Brown wire supplies +24 V to B1 through F1', slot: 'brown', equals: '24v', hint: 'On an IEC 60947-5-2 3-wire sensor cable, brown is always +V (+24 V DC).' },
      { id: 'c-blue', label: 'Blue wire returns B1 power to 0 V common bus X2', slot: 'blue', equals: '0v', hint: 'Blue is always 0 V. Without it, the sensor’s own electronics cannot run.' },
      { id: 'c-black', label: 'Black wire carries the signal to Input card slot 1, point 0', slot: 'black', equals: 'in0', hint: 'Black is the switching output wire that feeds the PLC input screw terminal.' },
      { id: 'c-com', label: 'Input module COM ties to 0 V to match the PNP sourcing sensor', slot: 'com-tie', equals: '0v', hint: 'A sourcing (PNP) sensor pushes +24 V out, so the PLC input must sink to 0 V via COM.' },
      { id: 'c-stop', label: 'Stop button S2 uses an NC contact for wire-break safety', slot: 'stop-contact', equals: 'nc', hint: 'An NC contact holds the input at 1 while healthy; pressing Stop or breaking a wire drops it to 0.' },
      { id: 'c-diag', label: 'A dark input status LED points to the field wiring side first', slot: 'diag', equals: 'field', hint: 'The status LED sits right at the input terminal. If it stays OFF, the signal never reached the card.' },
    ],
    solution: { brown: '24v', blue: '0v', black: 'in0', 'com-tie': '0v', 'stop-contact': 'nc', diag: 'field' },
    success: 'Nice work! B1 has clean 24 V DC power, a matched sinking PLC input, fail-safe Stop wiring, and solid LED diagnostics.',
  },
  seeAlso: [
    { kind: 'program', course: 'ladder', lesson: 2, title: 'Inputs, outputs and your first rung', why: 'See how PLC input bits like START_PB and STOP_PB drive contacts in ladder logic.' },
    { kind: 'device', course: 'automation', lesson: 3, title: 'Proximity and photoelectric sensors', why: 'Learn how 3-wire PNP and NPN industrial sensors detect parts on a machine.' },
  ],
  slides: [
    // 1. Intro: What a PLC replaces
    {
      id: 'plc-intro', type: 'intro', short: 'Meet the PLC', trail: false,
      title: 'Meet the PLC: replacing a wall of relays',
      widget: {
        type: 'plcbench', mode: 'compare',
        caption: 'Compare a hardwired relay panel with a PLC panel when a machine needs one new door interlock rule.',
        tryIt: ['Click "Add a door interlock rule" while viewing the Hardwired Relay Panel.', 'Switch to "PLC Panel" and compare how much rewiring is needed.'],
        challenge: { need: ['arch-plc', 'change-rule'], text: 'Switch to the PLC Panel and test adding a new machine rule.', doneText: 'You saw why PLCs replace walls of control relays.' },
      },
      body: [
        'In Lesson 7 you wired [[control-relay|control relays]] to build logic. That works for two or three rules.',
        'Real machines have dozens of [[pb|pushbuttons (PB)]], [[sensor|sensors]], timers and interlocks. Wiring all that logic with physical relays fills a huge cabinet.',
        'A [[plc|Programmable Logic Controller (PLC)]] is a rugged industrial computer that runs that logic in software instead.',
        'You wire every [[field-device]] once to a terminal on the PLC. When a rule changes, you edit the program instead of rewiring the panel.',
      ],
      remember: 'Hardwired relays keep logic in copper wires. A PLC keeps logic in a program while field wires stay clean and simple.',
    },

    // 2. PLC parts: power, CPU and I/O
    {
      id: 'plc-parts', type: 'component', section: C, short: 'PLC parts', tag: 'A1',
      title: 'Inside a PLC rack: power, CPU and I/O',
      widget: {
        type: 'plcbench', mode: 'rack',
        caption: 'Click each module on the DIN-rail PLC rack from left to right to see its job and voltage.',
        tryIt: ['Click G1 (Power Supply), A1 (CPU), IN1 (Input Module), and OUT1 (Output Module).', 'Notice how 24 V DC power feeds the rack while field signals land on the I/O cards.'],
        challenge: { need: ['mod-psu', 'mod-cpu', 'mod-in', 'mod-out'], text: 'Inspect all four modules in the PLC rack.', doneText: 'You know the four main blocks of a PLC system.' },
      },
      what: 'A modular PLC snaps onto [[din-rail]] in four main blocks: a 24 [[voltage|V]] [[dc|DC]] [[power-supply]] (G1), a [[cpu|Central Processing Unit (CPU)]] (A1), and plug-in [[io|Input/Output (I/O)]] cards.',
      usedFor: 'Reading buttons and sensors through [[input-module|input modules]], making decisions in the CPU, and switching lamps or coils through output modules.',
      analogy: 'Like a human body: the power supply is your heartbeat, the input card is your eyes and ears, the CPU is your brain, and the output card is your hands.',
      terminals: [
        { label: '+24V / 0V', meaning: 'Rack power from G1 to run the CPU and backplane' },
        { label: 'Slot 1 (IN)', meaning: 'Discrete input screw terminals for buttons, switches and sensors' },
        { label: 'Slot 2 (OUT)', meaning: 'Discrete output screw terminals for pilot lights, relays and coils' },
      ],
      dos: [
        'Power the PLC from a clean, properly sized 24 V DC supply (Lesson 8).',
        'Leave room around the rack for airflow and neatly routed field wires.',
      ],
      donts: [
        'Do not swap or pull I/O cards while rack power is turned on unless the hardware is rated for hot-swap.',
        'Do not land 120 V [[ac|AC]] wires on a 24 V DC input card.',
      ],
      note: 'Small "brick" PLCs pack the power terminals, CPU, inputs and outputs into one box, but the four functional blocks inside are the exact same.',
      remember: 'Power feeds the rack, inputs bring signals in, the CPU solves the program, and outputs send commands out.',
    },

    // 3. The scan cycle
    {
      id: 'scan-cycle', type: 'component', section: C, short: 'Scan cycle', tag: 'A1',
      title: 'The PLC scan cycle: read, solve, write',
      widget: {
        type: 'scanbench',
        caption: 'Press START_PB (S1) and step through the three phases of the PLC scan cycle one click at a time.',
        tryIt: ['Click "Press START_PB (S1)" to hold the button down.', 'Click "Next Scan Step" three times to watch Read → Solve → Write turn on Lamp H1.'],
        challenge: { need: ['btn-on', 'step-read', 'step-solve', 'step-write'], text: 'Hold START_PB and step through one full Read → Solve → Write scan.', doneText: 'You traced a complete PLC scan cycle!' },
      },
      what: 'The [[scan-cycle]] is the repeating three-step loop the CPU runs over and over: (1) Read inputs, (2) Run the program, (3) Write outputs.',
      usedFor: 'Keeping the PLC’s decisions consistent during each pass so inputs do not change halfway through solving the logic.',
      analogy: 'Like a referee taking a photo of the field, checking the rulebook against that photo, blowing the whistle, and immediately taking the next photo.',
      terminals: [
        { label: 'Step 1: Read', meaning: 'Snapshot every physical input terminal into the input image table' },
        { label: 'Step 2: Solve', meaning: 'Run the ladder program top to bottom using that snapshot' },
        { label: 'Step 3: Write', meaning: 'Update every physical output terminal from the output table' },
      ],
      dos: [
        'Remember that a typical scan takes only a few milliseconds (thousandths of a second).',
        'Check whether the CPU is in RUN mode when an input LED lights up but nothing happens.',
      ],
      donts: [
        'Do not assume an output changes the instant a button moves; it waits for Step 3 of the scan.',
        'Do not feed ultra-fast pulses (faster than one scan) into a normal input without a high-speed counter card.',
      ],
      note: 'Because a PLC scans in milliseconds, it feels instant to a human pressing a button, yet a tiny 1 ms sensor blink between scans can be missed.',
      remember: 'Every PLC obeys one steady rhythm: Read inputs, Run program, Write outputs — repeat.',
    },

    // 4. Discrete signals: ON or OFF
    {
      id: 'discrete-signals', type: 'component', section: C, short: 'Discrete I/O', tag: 'S1',
      title: 'Discrete signals: simple ON or OFF',
      widget: {
        type: 'plcbench', mode: 'discrete',
        caption: 'Select each field device and press or trigger it to see its 24 V DC voltage and PLC bit (0 or 1).',
        tryIt: ['Trigger START_PB (S1) and watch it jump from 0 V (0) to 24 V (1).', 'Switch to STOP_PB (S2) and notice it starts at 24 V (1) and drops to 0 V (0) when pressed.'],
        challenge: { need: ['dev-stop', 'dev-prox', 'actuate-on'], text: 'Inspect STOP_PB and PART_PROX, and actuate a device.', doneText: 'You know how discrete 24 V DC signals become 1s and 0s.' },
      },
      what: 'A [[discrete-signal]] (also called a digital signal) has only two states: OFF (0 V = bit **0**) or ON (+24 V DC = bit **1**).',
      usedFor: 'Reading yes/no questions from the machine: Is Start pressed? Is the guard closed? Is a part in front of the sensor?',
      analogy: 'Like a light switch on a wall — it is either flipped ON or flipped OFF, never halfway like a dimmer dial.',
      terminals: [
        { label: '0 V DC (<= 5 V)', meaning: 'Read by the input card as logic 0 (OFF)' },
        { label: '+24 V DC (>= 15 V)', meaning: 'Read by the input card as logic 1 (ON)' },
      ],
      dos: [
        'Use discrete inputs for pushbuttons, selector switches, limit switches and ON/OFF proximity sensors.',
        'Check the card’s voltage label (for example, 24 V DC nominal) before landing a wire.',
      ],
      donts: [
        'Do not wire a variable 4–20 mA pressure transmitter to a discrete input; continuous readings need an analog card.',
        'Do not leave a 24 V DC input hovering around 10 V — loose connections cause flickering bits.',
      ],
      note: 'Most 24 V DC input cards treat anything below about 5 V as a solid 0 and anything above about 15 V as a solid 1, leaving a deadband in the middle to reject electrical noise.',
      remember: 'Discrete means two states only: 0 V is 0 (OFF), and +24 V is 1 (ON).',
    },

    // 5. Symbol guide: Sensor symbol (teaches SENSOR before quiz!)
    {
      id: 'sensor-symbol', type: 'intro', short: 'Sensor symbol', trail: false,
      title: 'Reading the sensor symbol on a drawing',
      widget: {
        type: 'symbolguide',
        symbols: ['PB_NO', 'PB_NC', 'PSU', 'SENSOR'],
        caption: 'Click each symbol to check its tag letter and shape. Pay special attention to the new Sensor symbol (tag B).',
        tryIt: ['Click the Sensor symbol (diamond with a center dot) to see its tag letter B.', 'Compare it with the [[no|NO]] and [[nc|NC]] pushbutton symbols you already know.'],
        challenge: { need: ['all-seen'], text: 'Click all four symbols so you recognize them on PLC input drawings.', doneText: 'You can spot pushbuttons, power supplies and sensors on a schematic.' },
      },
      body: [
        'On US industrial drawings, every component gets one letter plus a number (style guide section 5).',
        'Pushbuttons and manual switches use **S** (like **S1**, **S2**). The 24 V DC power supply uses **G** (**G1**).',
        'An automatic [[sensor]] — such as an inductive proximity switch or a photo-eye — uses the letter **B** (like **B1**, **B2**).',
        'Its schematic symbol is a diamond with a small target dot inside. You will see **B1** on the wiring slides and in the Quiz.',
      ],
      remember: 'Tag B (B1, B2) marks a sensor on a drawing; tag S marks a human-operated switch or pushbutton.',
    },

    // 6. Inside a discrete input module (optocoupler + status LED)
    {
      id: 'input-module-inside', type: 'component', section: C, short: 'Input module', tag: 'A2',
      title: 'Inside a discrete input module',
      widget: {
        type: 'inputwirebench', mode: 'inside',
        caption: 'Press S1 (START_PB) and watch 24 V DC field current light the status LED and cross the optocoupler barrier to the 5 V CPU.',
        tryIt: ['Click "Press S1 (START_PB)" to close the field switch.', 'Watch the green LED and the dashed cyan optocoupler barrier separate 24 V field power from the 5 V CPU.'],
        challenge: { need: ['sw-on', 'sw-off'], text: 'Close and release S1 to watch the optocoupler isolate the CPU.', doneText: 'You saw how an input card protects the CPU with light!' },
      },
      what: 'Inside each channel of an [[input-module]], incoming 24 V DC passes through a current-limiting resistor, a [[status-led|status LED (LED)]], and an [[optocoupler]] before returning out [[input-common|input common (COM)]].',
      usedFor: 'Reading rugged 24 V DC machine signals while keeping electrical spikes completely isolated from the delicate 5 V CPU.',
      analogy: 'Like signaling a friend through a thick glass window with a flashlight: the message crosses instantly, but rain and wind stay outside.',
      terminals: [
        { label: 'I0..I7', meaning: 'Individual input screw terminals where field signal wires land' },
        { label: 'COM', meaning: 'Shared return terminal (input common) for that group of inputs' },
      ],
      dos: [
        'Trust the optocoupler to separate field noise from CPU logic, while still keeping clean wiring.',
        'Watch the front status LED on the card to confirm real current is flowing through that channel.',
      ],
      donts: [
        'Do not touch bare 24 V DC terminals with loose wire strands that could bridge across adjacent input screws.',
        'Do not exceed the module’s rated input voltage — a 120 V AC wire can destroy a 24 V DC optocoupler.',
      ],
      note: 'Each 24 V DC input channel draws only a tiny [[current|current (A)]] — typically 4 to 8 milliamps (0.004 to 0.008 A) — just enough to light the status LED and optocoupler.',
      remember: 'An optocoupler uses light across an insulating gap so 24 V field wiring never touches the 5 V CPU.',
    },

    // 7. Wiring a pushbutton to a PLC input (+24V -> S1 -> I0 -> COM -> 0V)
    {
      id: 'wiring-pushbutton', type: 'component', section: C, short: 'Wire a button', tag: 'X1:1',
      title: 'Wiring a pushbutton to a PLC input',
      widget: {
        type: 'inputwirebench', mode: 'pb',
        caption: 'Trace the complete loop from +24 V through S1, X1:1, input I0, and back through COM to 0 V bus X2.',
        tryIt: ['Press S1 while COM is connected and watch LED 0 light green.', 'Click "Disconnect COM" while S1 is pressed and see why the LED goes dark!'],
        challenge: { need: ['sw-on', 'com-off', 'com-on'], text: 'Press S1, disconnect COM to see the loop break, then reconnect COM.', doneText: 'You proved that an input needs BOTH the signal wire and the COM return.' },
      },
      what: 'A PLC input is a real electrical [[circuit]] loop: +24 V leaves G1 through DC breaker F1, goes through pushbutton S1 and terminal block X1:1 to input I0, then returns out COM to the [[zero-volt-common|0 V common]] bus X2.',
      usedFor: 'Bringing a human operator command (like START_PB) cleanly from the cabinet door or field station into the PLC.',
      analogy: 'Like a garden hose feeding a waterwheel: water only spins the wheel if it has both a pressurized inlet and an open drain.',
      terminals: [
        { label: 'X1:1', meaning: 'Field terminal block passing wire 1 from S1 to PLC input I0' },
        { label: 'COM', meaning: 'Input module common landed on 0 V common bus X2' },
      ],
      dos: [
        'Land every field pushbutton wire on a numbered terminal block (like X1:1) before jumping to the PLC card.',
        'Double-check that the input module COM terminal is landed firmly on the 0 V common bus X2.',
      ],
      donts: [
        'Do not forget the COM wire — a missing COM makes every single input in that group stay dark.',
        'Do not land field cables straight onto tiny PLC terminal screws when a field terminal strip is available.',
      ],
      note: 'One of the most common first-panel wiring mistakes is landing all the pushbutton wires on I0–I7 and forgetting the single jumper from COM to 0 V.',
      remember: 'No loop, no light: current must enter at I0 and exit through COM back to 0 V.',
    },

    // 8. NO vs NC inputs: "cut the wire" comparison
    {
      id: 'no-vs-nc-inputs', type: 'component', section: C, short: 'NO vs NC', tag: 'S2',
      title: 'NO vs NC inputs: why Stop uses a closed contact',
      widget: {
        type: 'inputwirebench', mode: 'cutwire',
        caption: 'Compare NO Start (S1) and NC Stop (S2) side by side. Cut the field wire on each to see what the PLC sees.',
        tryIt: ['Press S1 and S2 to see their normal states (S1 rests at 0; S2 rests at 1).', 'Click "Cut wire" on S1, then click "Cut wire" on S2 to compare what happens on a wire break.'],
        challenge: { need: ['no-cut', 'nc-cut'], text: 'Cut the wire on both the NO Start button and the NC Stop button.', doneText: 'You saw why NC wiring makes a Stop button fail-safe on a broken wire.' },
      },
      what: 'A Start button uses a [[no|Normally Open (NO)]] contact (reads 0 at rest, 1 when pressed). A Stop button uses a [[nc|Normally Closed (NC)]] contact (reads 1 at rest, 0 when pressed).',
      usedFor: 'Ensuring a [[wire-break]], loose terminal screw or blown fuse on a Stop circuit drops the input to 0 and stops the machine instead of letting it keep running.',
      analogy: 'Like a dead-man switch on a lawnmower handle: letting go — or breaking the cable — immediately shuts the blade off.',
      terminals: [
        { label: 'S1 (13–14 NO)', meaning: 'Open at rest → PLC bit 0; pressed → PLC bit 1' },
        { label: 'S2 (11–12 NC)', meaning: 'Closed at rest → PLC bit 1; pressed or broken wire → PLC bit 0' },
      ],
      dos: [
        'Wire normal Stop pushbuttons (STOP_PB) as NC contacts so a broken wire acts just like pressing Stop.',
        'Remember that an NC Stop input glows green (1) whenever the machine is healthy and ready.',
      ],
      donts: [
        'Do not wire a Stop button as NO — if the wire falls off, pressing Stop will do nothing.',
        'Do not rely on a standard PLC input alone for an [[e-stop]]; real E-stops require certified hardwired [[safety-relay]] hardware.',
      ],
      note: 'Because S2 is wired NC, its status LED on the PLC input card stays lit green all day while the machine is idle. Beginners often think that means Stop is stuck — it actually means the Stop loop is healthy!',
      remember: 'NC Stop = fail-safe: a broken wire drops the bit from 1 to 0, just like pressing Stop.',
    },

    // 9. Sinking and sourcing
    {
      id: 'sinking-sourcing', type: 'component', section: C, short: 'Sink / Source', tag: 'B1',
      title: 'Sinking and sourcing: matching current direction',
      widget: {
        type: 'sinksourcebench', mode: 'match',
        caption: 'Pair a PNP (sourcing) or NPN (sinking) sensor with a sinking (COM = 0 V) or sourcing (COM = +24 V) PLC input.',
        tryIt: ['Try PNP sensor with COM on 0 V and trigger B1 — watch it match and light LED 0.', 'Now move COM to +24 V with the same PNP sensor to see a mismatch, then switch to NPN to make it match again!'],
        challenge: { need: ['sens-pnp', 'com-24v', 'sens-npn', 'target-on'], text: 'Test a mismatch, then pair an NPN sensor with a sourcing input (+24 V COM) and trigger it.', doneText: 'You mastered sinking and sourcing pairings!' },
      },
      what: '[[sourcing]] means pushing current out from +24 V (like a PNP sensor). [[sinking]] means pulling current down to 0 V (like an NPN sensor or a PLC input with COM on 0 V).',
      usedFor: 'Making sure the field sensor and the PLC input module push and pull in opposite directions so current can actually flow.',
      analogy: 'Like a relay race handoff: one runner must pass the baton out (sourcing) and the other must receive it (sinking). Two passers or two receivers drop the baton.',
      terminals: [
        { label: 'PNP + COM on 0 V', meaning: 'Sourcing sensor feeds a sinking PLC input (most common in North America)' },
        { label: 'NPN + COM on +24 V', meaning: 'Sinking sensor pulls down a sourcing PLC input' },
      ],
      dos: [
        'Always pair one sourcing side with one sinking side — never source-to-source or sink-to-sink.',
        'Keep every sensor sharing the same PLC input COM group the same type (all PNP or all NPN).',
      ],
      donts: [
        'Do not mix PNP and NPN sensors on one shared COM group — half of them will never turn on.',
        'Do not guess sensor type; read "PNP" or "NPN" right on the sensor barrel or datasheet.',
      ],
      note: 'In North American and European panels, PNP (sourcing) sensors paired with sinking PLC inputs (COM tied to 0 V) are by far the most common standard.',
      remember: 'PNP pushes +24 V (source) → tie PLC COM to 0 V (sink). NPN pulls 0 V (sink) → tie PLC COM to +24 V (source).',
    },

    // 10. Wiring a 3-wire 24 V DC sensor (IEC 60947-5-2 colors)
    {
      id: 'three-wire-sensor', type: 'component', section: C, short: '3-wire sensor', tag: 'B1', symbol: 'sensor',
      title: 'Wiring a 3-wire 24 V DC sensor',
      widget: {
        type: 'sinksourcebench', mode: 'sensor3',
        caption: 'Wire and test a 3-wire PNP proximity sensor (B1) using IEC 60947-5-2 cable colors: brown (+24 V), blue (0 V), black (signal).',
        tryIt: ['Place a metal part in front of B1 to see LED 0 light green.', 'Disconnect the blue (0 V) wire, then test swapping brown and blue to see what fails.'],
        challenge: { need: ['target-on', 'blue-open', 'swap-on'], text: 'Trigger B1 normally, then test both a missing blue wire and swapped power wires.', doneText: 'You know every wire on a standard 3-wire 24 V DC sensor.' },
      },
      what: 'Unlike a passive pushbutton (2 wires), a 3-wire [[sensor]] has active electronics inside, so it needs two wires for its own 24 V DC power plus a third wire for its output signal.',
      usedFor: 'Detecting metal parts, bottles, boxes or cylinder positions automatically with no physical contact.',
      analogy: 'Like a motion-sensing porch light: it needs constant power to watch the porch, plus a switched wire that turns the light on when someone walks up.',
      terminals: [
        { label: 'Brown', meaning: '+24 V DC power to the sensor (IEC 60947-5-2)' },
        { label: 'Blue', meaning: '0 V DC power return to common bus X2 (IEC 60947-5-2)' },
        { label: 'Black', meaning: 'Switched signal output wire to the PLC input terminal' },
      ],
      dos: [
        'Memorize the IEC 60947-5-2 cable colors: Brown = +24 V, Blue = 0 V, Black = signal output.',
        'Check the tiny LED on the back of the sensor body to see if the sensor itself is powered and detecting the target.',
      ],
      donts: [
        'Do not swap brown and blue — reverse [[polarity]] stops the sensor from working and can damage it.',
        'Do not leave the blue 0 V wire disconnected; the sensor cannot power its internal circuit without it.',
      ],
      note: 'Some 4-wire sensors add a white wire as a second output (often an NC contact alongside the black NO output).',
      remember: 'Brown is +24 V, Blue is 0 V, Black is the signal to the PLC input.',
    },

    // 11. Input addresses and program tags
    {
      id: 'input-addresses', type: 'component', section: C, short: 'Addresses', tag: 'A2',
      title: 'Input addresses and program tags',
      widget: {
        type: 'inputdiagbench', mode: 'address',
        caption: 'Click the LED button on each point of Input card slot 1 to see how physical terminals map to addresses and tags.',
        tryIt: ['Toggle points 0, 1, 2 and 3 in the table.', 'Read the generic address and the "Some brands write this as..." note below the table.'],
        challenge: { need: ['pt-0', 'pt-1', 'pt-2', 'pt-3'], text: 'Toggle all four input points on Slot 1.', doneText: 'You can map any screw terminal to its PLC address and program tag.' },
      },
      what: 'Every screw terminal on an input card has a unique [[address]] (such as **Input card slot 1, point 0**) that the PLC program maps to a readable tag like **START_PB**.',
      usedFor: 'Letting the electrician wiring the cabinet and the programmer writing ladder logic agree on the exact same terminal.',
      analogy: 'Like a street address paired with a shop name: "100 Main St" tells the mail carrier which door to use, while "Bakery" tells everyone what happens inside.',
      terminals: [
        { label: 'Slot 1, point 0', meaning: 'START_PB (S1) — Start pushbutton, terminal X1:1' },
        { label: 'Slot 1, point 1', meaning: 'STOP_PB (S2) — Stop pushbutton, terminal X1:2' },
        { label: 'Slot 1, point 2', meaning: 'PART_PROX (B1) — Part proximity sensor, terminal X1:3' },
      ],
      dos: [
        'Use clear UPPER_SNAKE_CASE program tags that name the function (START_PB, PART_PROX), not just "IN0".',
        'Keep the electrical drawing’s I/O table updated whenever a wire moves to a spare input point.',
      ],
      donts: [
        'Do not skip point 0 — most PLC cards start numbering at **0**, not 1 (points 0 through 7 on an 8-point card).',
        'Do not use bare words like START or STOP as program tags; include the device suffix (_PB, _PROX, _LS).',
      ],
      note: 'Each PLC brand formats addresses slightly differently — some brands write **Local:1:I.Data.0**, while others write **I0.0** or **X001** — but every one means the same slot and point.',
      remember: 'The address names the physical screw terminal; the program tag names what the device does.',
    },

    // 12. Troubleshooting with status LEDs
    {
      id: 'status-leds', type: 'component', section: C, short: 'Status LEDs', tag: 'A2',
      title: 'Troubleshooting with input status LEDs',
      widget: {
        type: 'inputdiagbench', mode: 'troubleshoot',
        caption: 'Use the input status LED to split each fault in half: is the problem in the field wiring or inside the PLC?',
        tryIt: ['Read Case 1, Case 2 and Case 3 carefully.', 'Pick the right half of the system for all three cases to finish the challenge.'],
        challenge: { need: ['solve-broken-wire', 'solve-missing-com', 'solve-plc-stop'], text: 'Diagnose all three troubleshooting cases correctly.', doneText: 'You can split any PLC input fault in half in ten seconds!' },
      },
      what: 'Every input terminal has a matching [[status-led]] on the front of the card that lights green whenever real current flows through that input’s optocoupler.',
      usedFor: 'Splitting any machine problem in half without opening a laptop: field wiring on one side, PLC program and outputs on the other.',
      analogy: 'Like checking whether the hallway porch light turns on before blaming the lightbulb or the breaker panel.',
      terminals: [
        { label: 'LED stays OFF', meaning: 'Signal never reached the card — check 24 V power, fuse, switch, wire or COM' },
        { label: 'LED turns ON', meaning: 'Field wiring is healthy — check PLC RUN mode, program logic or output side' },
      ],
      dos: [
        'Look at the input card’s status LED first whenever an operator says "the button does not work".',
        'Use a multimeter between the input terminal and COM (0 V) when an LED stays dark to confirm if 24 V is arriving.',
      ],
      donts: [
        'Do not open the PLC software and edit logic before verifying that the physical input LED responds.',
        'Do not assume a single dark LED means the whole PLC is broken; check if other LEDs on the card are lit.',
      ],
      note: 'If EVERY LED on an input card stays off even when you measure +24 V at the terminals, check the card’s single COM wire first — an open COM kills the entire group.',
      remember: 'LED OFF = check field wiring and COM. LED ON = field wiring is good, check the PLC or outputs.',
    },

    // 13. Safety boundary: what does NOT belong on a standard PLC input alone
    {
      id: 'safety-boundary', type: 'component', section: C, short: 'Safety rule', tag: 'S0',
      title: 'What belongs on a PLC input — and what does not',
      widget: {
        type: 'plcbench', mode: 'safety',
        caption: 'Freeze the PLC CPU and press the red E-stop to compare a hardwired safety relay against an unsafe PLC-only stop.',
        tryIt: ['Click "Simulate Frozen PLC CPU", then press E-stop in "Hardwired Safety Relay" mode.', 'Switch to "PLC Input Only (Unsafe!)" with the CPU frozen and see why standard PLCs are never enough for E-stop.'],
        challenge: { need: ['cpu-freeze', 'estop-press', 'mode-plc-only'], text: 'Test a frozen CPU with E-stop in both modes to see the safety difference.', doneText: 'You saw why real safety functions need certified hardwired safety hardware.' },
      },
      what: 'A standard PLC input is built for normal machine control and status monitoring — **never** as the sole path that stops hazardous motion in an emergency.',
      usedFor: 'Showing an E-stop message on an operator screen (via a spare auxiliary contact) while certified hardwired [[safety-relay]] hardware removes power directly.',
      analogy: 'Like a smoke alarm sending a text to your phone: helpful information, but you still want the fire sprinkler to work even if the Wi-Fi goes down.',
      terminals: [
        { label: 'Safety relay path', meaning: 'Dual-channel NC E-stop contacts wired to a certified safety relay (NFPA 79 / [[ul-508a|UL 508A]] Section 38)' },
        { label: 'PLC status input', meaning: 'Separate auxiliary contact wired to a PLC input only to display "E-stop Pressed"' },
      ],
      dos: [
        'Use certified hardwired safety relays (or dedicated safety-rated PLCs) for E-stops and guard interlocks.',
        'Land an extra auxiliary contact from the E-stop or safety relay onto a standard PLC input so the screen tells the operator why the machine stopped.',
      ],
      donts: [
        'Do not wire an E-stop only to a standard PLC input and rely on ladder logic to stop the motor.',
        'Do not treat a training simulator or standard PLC as a safety certification tool.',
      ],
      note: 'Standards such as NFPA 79 and UL 508A (Section 38) govern emergency stop circuits so that a single software crash or frozen CPU can never prevent a safe stop.',
      remember: 'Standard PLC inputs report E-stop status; certified hardwired safety hardware removes hazardous power.',
    },

    // 14. Recap
    {
      id: 'recap', type: 'recap', short: 'Recap', trail: false, abbrTable: true,
      title: 'Lesson 9 recap: PLC inputs',
      widget: {
        type: 'checklist',
        caption: 'Tick off each key idea from Lesson 9 before taking the 8-question Quiz.',
        items: [
          'A PLC runs a repeating 3-step scan cycle: Read inputs → Run program → Write outputs.',
          'Discrete 24 V DC inputs read two states: 0 V = 0 (OFF) and +24 V = 1 (ON), isolated by an optocoupler.',
          'Input current needs a complete loop through the field switch, input terminal, and COM return.',
          'Pair sourcing (PNP) sensors with sinking inputs (COM on 0 V), and follow Brown (+24 V), Blue (0 V), Black (signal).',
          'Status LEDs split faults in half; real E-stops always use certified hardwired safety hardware.',
        ],
        tryIt: ['Tick all five boxes once each idea feels solid.'],
        challenge: { need: ['all'], text: 'Check off all five Lesson 9 takeaways.', doneText: 'Ready for the Quiz and the sensor-wiring Build!' },
      },
      body: [
        'A **PLC** (Programmable Logic Controller) replaces walls of control relays with a **CPU** (Central Processing Unit) and plug-in **I/O** (Input/Output) modules.',
        'Every scan follows one order: **Read inputs → Run program → Write outputs**.',
        'An **input module** uses a resistor, **status LED** (Light-Emitting Diode) and **optocoupler** to turn 24 V **DC** (Direct Current) field signals into 1s and 0s safely.',
        'Always match **sinking** and **sourcing**: PNP sensors push +24 V into a sinking input (**COM** on 0 V); 3-wire cables use **Brown (+24 V)**, **Blue (0 V)** and **Black (signal)**.',
        'Wire **Stop** buttons **NC** (Normally Closed) for fail-safe wire-break detection, use **NO** (Normally Open) for Start, and always keep real E-stops on certified hardwired **safety relays**.',
      ],
      remember: 'Check the status LED first: dark LED means field wiring or COM; lit LED means check the PLC or outputs.',
    },
  ],

  quiz: {
    passMark: 7,
    questions: [
      {
        id: 'Q1', topic: 'Scan cycle order',
        q: 'In what exact order does a [[plc]] execute its repeating [[scan-cycle]]?',
        opts: [
          { text: 'Read inputs → Run program → Write outputs', ok: true, why: 'Right. The CPU snapshots all inputs, solves the ladder program from that snapshot, and then updates physical outputs.' },
          { text: 'Write outputs → Read inputs → Run program', ok: false, why: 'The PLC cannot write updated outputs before reading inputs and running the program.' },
          { text: 'Run program → Read inputs → Turn off power supply', ok: false, why: 'Inputs must be read before the program can evaluate them, and the power supply stays on.' },
          { text: 'Read outputs → Wait 10 seconds → Read inputs', ok: false, why: 'A PLC scans in milliseconds and reads inputs, solves logic, then writes outputs.' },
        ],
      },
      {
        id: 'Q2', topic: 'Sensor drawing symbol',
        q: 'On a control cabinet schematic, what does a diamond symbol with a center dot tagged **B1** represent?',
        opts: [
          { text: 'An automatic sensor (such as a proximity sensor or photo-eye)', ok: true, why: 'Right. Tag letter B and the diamond symbol identify a sensor or transducer on US industrial drawings.' },
          { text: 'A 24 V DC switch-mode power supply', ok: false, why: 'A power supply uses tag G and a box divided with AC (~) and DC (=) signs.' },
          { text: 'A manual normally closed Stop pushbutton', ok: false, why: 'Manual pushbuttons use tag S (like S1 or S2), not B.' },
          { text: 'A three-phase motor overload relay', ok: false, why: 'An overload relay uses tag OL (like OL1), not B.' },
        ],
      },
      {
        id: 'Q3', topic: 'Discrete vs analog signals',
        q: 'Which field device produces a [[discrete-signal]] suitable for a standard 24 V DC digital [[input-module]]?',
        opts: [
          { text: 'A momentary Start pushbutton that sends either 0 V (OFF) or +24 V DC (ON)', ok: true, why: 'Right. A discrete signal has only two states: ON (1) or OFF (0).' },
          { text: 'A temperature transmitter that varies smoothly from 4 mA to 20 mA', ok: false, why: 'A continuously varying 4–20 mA signal is analog, not discrete.' },
          { text: 'A 480 V AC three-phase motor feeder', ok: false, why: '480 V AC motor power would instantly destroy a 24 V DC input card.' },
          { text: 'A speed dial outputting 0 V to 10 V continuously', ok: false, why: 'A continuous 0–10 V signal requires an analog input module.' },
        ],
      },
      {
        id: 'Q4', topic: 'Missing input common (COM)',
        q: 'You wire eight 24 V DC pushbuttons to Slot 1 (points 0–7) and measure +24 V at terminal 0 when S1 is pressed, yet EVERY [[status-led]] on Slot 1 stays OFF. What is the most likely wiring error?',
        opts: [
          { text: 'The input module COM terminal is not wired back to the 0 V common bus X2', ok: true, why: 'Right. Without the COM return wire, no current can flow through any input optocoupler or status LED in that group.' },
          { text: 'The PLC program needs a timer added to rung 1', ok: false, why: 'Input status LEDs are driven directly by field current, regardless of what the ladder program says.' },
          { text: 'You used stranded MTW wire instead of solid wire', ok: false, why: 'Stranded MTW wire is standard in panels and conducts 24 V DC cleanly.' },
          { text: 'The motor starter overload relay is tripped', ok: false, why: 'An overload trip on a motor starter does not disable every LED on an input card.' },
        ],
      },
      {
        id: 'Q5', topic: 'NC Stop wire-break safety',
        q: 'Why is a normal Stop pushbutton (STOP_PB) wired with a normally closed (NC) contact to a PLC input instead of a normally open (NO) contact?',
        opts: [
          { text: 'Because an NC contact holds the input at 1 while healthy, so a broken wire drops it to 0 and stops the machine', ok: true, why: 'Right. NC wiring is fail-safe against a wire break or loose terminal screw.' },
          { text: 'Because PLC input cards cannot read NO contacts', ok: false, why: 'Input cards read both NO and NC contacts; Start buttons are normally wired NO.' },
          { text: 'Because NC contacts use 120 V AC while NO contacts use 24 V DC', ok: false, why: 'Both NO and NC contacts on the same 24 V DC input card use 24 V DC.' },
          { text: 'Because NC contacts turn off the status LED while the machine is running', ok: false, why: 'An NC Stop contact keeps its input status LED ON (1) while healthy and idle or running.' },
        ],
      },
      {
        id: 'Q6', topic: 'Sinking and sourcing pairing',
        q: 'You have a PNP ([[sourcing]]) 24 V DC proximity sensor that pushes +24 V out its black signal wire when a part is present. How must you wire the PLC input module’s [[input-common]] (COM)?',
        opts: [
          { text: 'Connect COM to 0 V common bus X2 so the PLC input acts as a sinking input', ok: true, why: 'Right. A sourcing (PNP) sensor pushes +24 V out, so the PLC input must sink that current to 0 V through COM.' },
          { text: 'Connect COM to +24 V so both ends match at +24 V', ok: false, why: 'With +24 V on both the signal wire and COM, the voltage difference is 0 V and no current flows.' },
          { text: 'Connect COM to the PE earth ground bar only', ok: false, why: 'Control circuit return current belongs on the 0 V common bus X2, not the PE safety ground.' },
          { text: 'Leave COM disconnected because PNP sensors supply their own return', ok: false, why: 'Current entering the input terminal still needs a return path out of COM to complete the loop.' },
        ],
      },
      {
        id: 'Q7', topic: '3-wire sensor colors',
        q: 'On a standard IEC 60947-5-2 3-wire 24 V DC proximity [[sensor]] cable, what are the brown, blue and black wires for?',
        opts: [
          { text: 'Brown = +24 V power, Blue = 0 V return, Black = switched signal output to the PLC input', ok: true, why: 'Right. Brown (+V), Blue (0 V), and Black (output) is the universal IEC 60947-5-2 color code.' },
          { text: 'Brown = 0 V return, Blue = signal output, Black = +24 V power', ok: false, why: 'Swapping brown and blue reverses sensor polarity, and black is always the signal output.' },
          { text: 'Brown = PE ground, Blue = 120 V AC, Black = COM jumper', ok: false, why: 'A 24 V DC 3-wire sensor cable does not carry 120 V AC or PE on brown/blue.' },
          { text: 'All three wires are identical and can be landed in any order', ok: false, why: 'DC sensors are polarity-sensitive; landing brown, blue and black in the wrong places prevents operation or damages the sensor.' },
        ],
      },
      {
        id: 'Q8', topic: 'Troubleshooting with status LEDs',
        q: 'An operator presses START_PB (S1). You look at the PLC input module and see [[status-led]] 0 light bright green, yet the machine still does not start. What does that tell you?',
        opts: [
          { text: 'The field pushbutton, power, wire and COM are healthy — check the PLC mode (RUN/STOP), program logic, or output side next', ok: true, why: 'Right. A lit input status LED proves the 24 V signal arrived at the card cleanly, splitting the fault to the PLC/output half.' },
          { text: 'The Start pushbutton contact block is broken and must be replaced first', ok: false, why: 'If the pushbutton were broken open, status LED 0 would stay OFF.' },
          { text: 'The 0 V common wire on the input card is disconnected', ok: false, why: 'If COM were disconnected, status LED 0 could not light up.' },
          { text: 'The 24 V DC power supply G1 is turned off', ok: false, why: 'Status LED 0 needs 24 V DC field current from G1 to light up.' },
        ],
      },
    ],
  },
};

export default lesson;
