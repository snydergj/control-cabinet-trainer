// Lesson 11: Sensors: proximity, photoelectric, PNP and NPN.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.
// All numbers are EXAMPLE values for training. Nothing here is copied from a code table or a maker's datasheet.
// Pure logic lives in src/engine/sensors.js; widgets live in src/components/widgets/SensorLab.jsx.
// This is training, not a design or certification tool: real panel design follows the drawing, maker data and adopted code.

const tags = { desig: 'B1', supplyDesig: 'G1', fuseDesig: 'F1', terminal: 'X1:1', plcDesig: 'A1' };
const wire = (mode, caption, tryIt, need, text, doneText, extra = {}) => ({
  type: 'sensorwire', mode, ...tags, ...extra, caption, tryIt, challenge: { need, text, doneText },
});
const detect = (mode, caption, tryIt, need, text, doneText, extra = {}) => ({
  type: 'sensordetect', mode, desig: 'B1', secondDesig: 'B2', ...extra, caption, tryIt, challenge: { need, text, doneText },
});
const t = (label, meaning) => ({ label, meaning });
const yes = (text, why) => ({ text, ok: true, why });
const no = (text, why) => ({ text, ok: false, why });

const slides = [
  {
    id: 'sensors-intro', type: 'intro', short: 'Why sensors', trail: false,
    title: 'Why machines use sensors',
    widget: detect('intro', 'A conveyor part passes sensor B1. The controller reads the result.',
      ['Press "Place target" to bring a part in front of B1.', 'Press "Remove target" and watch the signal change.'],
      ['present', 'absent'], 'Place the target, then remove it.', 'You saw a sensor report a part without anyone pressing a button.'),
    body: [
      'A machine often needs to know that a part has arrived. The object it looks for is called the [[target]].',
      'A [[sensor]] detects that object automatically. This lesson follows power from the supply, through the sensor, and into the [[plc|Programmable Logic Controller]].',
      'By the end, you will choose a sensor for a job and connect it to a matching [[input]].',
      'Cabinet Lab is training only. It is not a design or certification tool.',
    ],
  },
  {
    id: 'sensor-symbols', type: 'intro', short: 'Symbols', trail: false,
    title: 'Reading sensor and wiring symbols',
    widget: {
      type: 'symbolguide', symbols: ['SENSOR', 'PSU', 'FUSE', 'TERMINAL'],
      caption: 'Tap each drawing symbol to see its name and how to spot it.',
      tryIt: ['Open the sensor symbol first.', 'Then open the power supply, fuse and terminal symbols.'],
      challenge: { need: ['all-seen'], text: 'Open all four symbol cards.', doneText: 'You can now read the symbols used in this lesson.' },
    },
    body: [
      'A [[symbol]] is a small drawing that stands for a part. In this course, a diamond with a dot stands for a sensor.',
      'Each part also has a [[device-tag]]. Sensors use B, so B1 and B2 are sensors.',
      'Inductive and photoelectric sensors use this same general symbol here. The drawing or parts list tells you which type each one is.',
      'Other drawings may use different symbols. Always check the symbol list on that drawing.',
    ],
  },
  {
    id: 'sensor-power', type: 'component', section: 'power', short: 'Power supply', tag: 'G1', symbol: 'psu',
    title: 'Starting at the 24 V power supply',
    widget: wire('supply', 'Power supply G1 feeds sensor B1.',
      ['Turn the supply on.', 'Place a target in front of B1, then turn the supply off while the target stays there.'],
      ['supply-on', 'present', 'supply-off'], 'Turn the supply on, place a target, and then turn the supply off.', 'A sensor cannot report a part without power.'),
    what: 'A [[power-supply]] (G1) provides [[dc|direct current]] power for the sensor. Direct current flows in one direction.',
    usedFor: 'It runs the electronics inside the sensor and provides the [[voltage]] for its signal.',
    analogy: 'It is like the batteries in a flashlight. Without them, pressing the switch does nothing.',
    terminals: [
      t('+24V', 'Positive side of G1, drawn in amber.'),
      t('0V', 'The [[zero-volt-common]], where current returns to G1. Drawn in cyan.'),
    ],
    dos: [
      'Check the sensor label for the voltage it needs.',
      'Check [[polarity]] before connecting the sensor.',
    ],
    donts: [
      'Do not assume every sensor runs on 24 V. Read its label.',
      'Do not touch or change wiring until you follow [[lockout-tagout]] and prove the circuit is dead.',
    ],
    note: 'Many sensors have a small light that turns on when they have power or detect a part. Check the label to learn what that light means.',
    remember: 'Every sensor signal starts with a working power supply.',
  },
  {
    id: 'sensor-fuse', type: 'component', section: 'power', short: 'Sensor fuse', tag: 'F1', symbol: 'fuse',
    title: 'Protecting the sensor circuit with a fuse',
    widget: wire('fuse', 'Fuse F1 sits between power supply G1 and sensor B1.',
      ['Place a target and see that B1 has power.', 'Blow the fuse, then replace it.'],
      ['fuse-blown', 'fuse-good'], 'Blow fuse F1 and then replace it.', 'You saw how one blown fuse removes sensor power.', { logic: 'NO' }),
    what: 'A [[fuse]] (F1) opens when too much [[current]] flows. This cuts power to the sensor branch.',
    usedFor: 'It protects sensor wiring if a damaged cable causes a [[short-circuit]].',
    analogy: 'It works like a weak link in a chain that breaks first to protect the rest.',
    terminals: [
      t('+24V', 'Supply side of F1, coming from G1.'),
      t('Wire 1', 'In this example drawing, F1 starts a new [[node]], numbered 1. This wire still carries the protected 24 V supply.'),
    ],
    dos: [
      'Find and fix the cause before you replace a blown fuse.',
      'Replace the fuse with the type and rating shown on the drawing.',
    ],
    donts: [
      'Do not bypass a fuse with a piece of wire.',
      'Do not replace a fuse while the circuit is energized unless an approved procedure allows it.',
    ],
    note: 'Several sensors often share one fuse. If many sensors stop together, check their shared fuse and power supply first.',
  },
  {
    id: 'three-wire-cable', type: 'component', section: 'signal', short: 'Three wires', tag: 'B1', symbol: 'sensor',
    title: 'The three wires in a sensor cable',
    widget: wire('cable', 'This illustration shows the colours of a real DC sensor cable.',
      ['Tap each colour to see what that wire does.', 'Place a target, then cut the black signal wire.', 'Repair it and try cutting a power wire.'],
      ['wire-brown', 'wire-blue', 'wire-black', 'cut-signal'], 'Inspect all three wires and cut the black signal wire.', 'Brown powers the sensor, blue returns power, and black carries the signal.'),
    what: 'Power reaches the sensor through its cable. A common [[three-wire-sensor]] has separate wires for positive power, 0 V and the signal.',
    usedFor: 'The brown and blue wires power the sensor. The black wire carries its [[output]] signal back toward the control panel.',
    analogy: 'A desk phone uses one connection for power and another to carry your message. Each wire has its own job.',
    terminals: [
      t('Brown', 'Positive supply, here +24 V through F1.'),
      t('Blue', '0 V return.'),
      t('Black', 'Switched signal output.'),
      t('White', 'Second output, on some four-wire sensors.'),
    ],
    dos: [
      'Confirm the wire functions on the sensor label or its instructions.',
      'Fit insulating material over an unused second-output wire, following the drawing.',
    ],
    donts: [
      'Do not connect the black signal wire directly to a power rail unless the drawing calls for it.',
      'Do not rely on colour alone if the cable has been repaired or replaced.',
    ],
    note: 'The International Electrotechnical Commission (IEC) publishes common sensor cable colours in IEC 60947-5-2. Panel wires beyond the cable may use other colours: common practice, check your site\'s standard.',
  },
  {
    id: 'm12-connector', type: 'component', section: 'signal', short: 'M12 connector', tag: 'B1', symbol: 'sensor',
    title: 'Plugging in with an M12 connector',
    widget: wire('connector', 'Look at a common four-pin connector used with DC sensors.',
      ['Tap pin 1, pin 3 and pin 4.', 'Place a target, unplug the connector, and reconnect it.'],
      ['wire-brown', 'wire-blue', 'wire-black', 'unplugged', 'connected'], 'Inspect pins 1, 3 and 4, then unplug and reconnect the cable.', 'Each pin carries one wire through the connector.', { fuseDesig: 'F1' }),
    what: 'Many sensor cables plug into the sensor with an [[m12-connector]]. Its screw ring holds the plug in place.',
    usedFor: 'It lets you replace a sensor quickly while keeping the longer cable installed.',
    analogy: 'It is like a threaded hose coupling. Line it up, push it in, and turn the ring to secure it.',
    terminals: [
      t('Pin 1', 'Brown wire: positive supply.'),
      t('Pin 2', 'White wire: second output, if the sensor has one.'),
      t('Pin 3', 'Blue wire: 0 V.'),
      t('Pin 4', 'Black wire: main signal output.'),
    ],
    dos: [
      'Line up the connector key before pushing the plug together.',
      'Tighten the ring as the maker describes so dirt and water stay out.',
    ],
    donts: [
      'Do not plug or unplug a sensor while it is powered unless the maker and your procedure allow it.',
      'Do not force a connector that does not line up. Bent pins can cause faults.',
    ],
    note: 'The pin drawing here is a simple learning diagram, not a view of a real plug. Check the pinout because some sensors use different pin assignments.',
  },
  {
    id: 'inductive-sensor', type: 'component', section: 'signal', short: 'Inductive', tag: 'B1', symbol: 'sensor',
    title: 'Inductive proximity sensors detect metal',
    widget: detect('inductive', 'Try different materials close to inductive sensor B1.',
      ['Place steel in front of the sensor.', 'Try light cardboard or black rubber, then aluminum.'],
      ['detected', 'nonmetal'], 'Make B1 detect a metal target, then try a non-metal target.', 'The inductive sensor detects metal and ignores the non-metal parts.',
      { targets: ['steel', 'aluminum', 'cardboard', 'black'], startTarget: 'steel' }),
    what: 'An [[inductive-sensor]] creates a small changing magnetic field at its front face. A nearby piece of metal changes that field.',
    usedFor: 'It detects metal parts or checks whether a metal machine part has reached a position.',
    analogy: 'It is like a metal detector that only works when the metal is very close.',
    terminals: [
      t('Brown / blue', 'Power and return for the sensor electronics.'),
      t('Black', 'Signal that changes when the sensor detects metal.'),
    ],
    dos: [
      'Use this sensor when you need to detect metal parts close up.',
      'Mount it as the maker describes, especially near other metal brackets.',
    ],
    donts: [
      'Do not use it to detect plain cardboard or plastic parts.',
      'Do not let passing parts strike the sensor face.',
    ],
    note: 'A different device, the [[capacitive-sensor]], can detect many non-metal materials. Check the label, because the two can look alike.',
    brands: 'a proximity switch or an inductive proximity switch.',
  },
  {
    id: 'sensing-range', type: 'component', section: 'signal', short: 'Sensing range', tag: 'B1', symbol: 'sensor',
    title: 'Sensing range depends on the target',
    widget: detect('range', 'Move the target and compare example distances for different metals.',
      ['Choose steel and move it close.', 'Choose aluminum at the same distance, then move each target farther away.', 'Move far away to see the sensor lose the target.'],
      ['target-steel', 'target-aluminum', 'detected', 'moved'], 'Try steel and aluminum, and move a target away from the sensor.', 'You saw that distance and material both affect detection.',
      { targets: ['steel', 'aluminum'], startTarget: 'steel' }),
    what: 'Every sensor has a limited distance over which it can see its target. That distance is its [[sensing-range]].',
    usedFor: 'You use the range to decide where to mount the sensor.',
    analogy: 'Your phone recognizes your face only when you hold it close enough.',
    terminals: [
      t('B1', 'The sensor whose range you are checking.'),
      t('Black', 'Changes state when the target moves into or out of range.'),
    ],
    dos: [
      'Mount the sensor well within its range, with room for vibration.',
      'Test with the actual target material before finishing the job.',
    ],
    donts: [
      'Do not mount the sensor right at the edge of its stated range.',
      'Do not leave metal chips piled up on an inductive sensor face.',
    ],
    note: 'In this example, steel is detected up to 8 mm and aluminum up to 4 mm. Real values come from the sensor maker, and a smaller target may also reduce the range.',
  },
];
slides.push(
  {
    id: 'through-beam', type: 'component', section: 'signal', short: 'Through-beam', tag: 'B1, B2', symbol: 'sensor',
    title: 'Photoelectric sensors: light across a gap',
    widget: detect('throughbeam', 'B1 sends light to B2. This example reports a target when the beam is blocked.',
      ['Place cardboard between the two units.', 'Remove it, then dirty the lens or knock the beam out of alignment.', 'Clean and realign the units to restore normal working.'],
      ['detected', 'misaligned'], 'Detect a target, then see what happens when the beam is misaligned.', 'A blocked beam and a misaligned beam can give the same signal.',
      { targets: ['cardboard', 'steel', 'black', 'glass'], startTarget: 'cardboard' }),
    what: 'A [[photoelectric-sensor]] uses light instead of a magnetic field. Its [[emitter]] sends light out, and its [[receiver]] collects it.',
    usedFor: 'It counts or locates metal and non-metal objects. In a [[through-beam]] pair, the emitter and receiver face each other on opposite sides.',
    analogy: 'It is like one person shining a flashlight at another. If someone walks between them, the second person stops seeing the light.',
    terminals: [
      t('B1', 'Emitter: sends the light.'),
      t('B2', 'Receiver: sends the detection signal to the controller.'),
      t('Black', 'On the receiver, the switched output signal.'),
    ],
    dos: [
      'Line up the emitter and receiver so the light reaches the receiver.',
      'Use this type for longer gaps or when dust makes detection harder.',
    ],
    donts: [
      'Do not ignore a signal that stays on. A dirty lens or misalignment can look like a blocked beam.',
      'Do not use an ordinary photoelectric sensor to protect people from a moving machine.',
    ],
    note: 'Both units of a through-beam pair usually need power. Only the receiver sends the detection signal in this example.',
    brands: 'a photo-eye, a beam sensor, or an opposed-mode sensor.',
  },
  {
    id: 'retroreflective', type: 'component', section: 'signal', short: 'Reflective', tag: 'B1', symbol: 'sensor',
    title: 'Retroreflective sensors: light back from a reflector',
    widget: detect('retro', 'B1 sends light to a reflector and watches for its return.',
      ['Place a cardboard target to block the returning light.', 'Remove the target and check that the signal clears.', 'Dirty the lens, then clean it.'],
      ['detected', 'dirty'], 'Detect a target, then see the effect of a dirty lens.', 'You saw how returned light tells this sensor whether the path is clear.',
      { targets: ['cardboard', 'black', 'steel', 'glass'], startTarget: 'cardboard' }),
    what: 'A [[retroreflective]] sensor puts the emitter and receiver in one housing. A [[retroreflector]] on the other side sends the light back.',
    usedFor: 'It detects objects crossing a path when you want to run cable to only one side.',
    analogy: 'It is like shining a flashlight at a bicycle reflector and seeing the light come back to you.',
    terminals: [
      t('B1', 'The powered sensor unit.'),
      t('Reflector', 'Passive part with no wires.'),
      t('Black', 'Switched signal from B1.'),
    ],
    dos: [
      'Aim the sensor at its reflector and keep both surfaces clean.',
      'Check whether shiny targets need a sensor made to ignore their reflections.',
    ],
    donts: [
      'Do not assume any shiny surface can replace the reflector.',
      'Do not cover or move the reflector while the machine is running.',
    ],
    note: 'A shiny package can sometimes reflect light back to the sensor. Polarized retroreflective sensors are made to reduce this problem.',
    brands: 'a reflex sensor.',
  },
  {
    id: 'diffuse', type: 'component', section: 'signal', short: 'Diffuse', tag: 'B1', symbol: 'sensor',
    title: 'Diffuse sensors: light back from the object',
    widget: detect('diffuse', 'B1 watches for light reflected by the target itself. Distances are examples.',
      ['Place light cardboard close to the sensor.', 'Try black rubber and clear glass.', 'Move light cardboard far away.'],
      ['detected', 'target-black', 'missed'], 'Detect one target, try black rubber, and find a case the sensor misses.', 'A diffuse sensor depends on how much light the target reflects.',
      { targets: ['cardboard', 'black', 'glass', 'steel'], startTarget: 'cardboard' }),
    what: 'A [[diffuse-sensor]] also sends and receives light in one housing. It detects light that bounces directly off the target.',
    usedFor: 'It detects boxes, bottles and other objects where mounting a second unit or reflector is difficult.',
    analogy: 'In a dark room, your flashlight lets you see a white wall more easily than a black curtain.',
    terminals: [
      t('B1', 'Single powered unit facing the target.'),
      t('Black', 'Switched signal to the controller.'),
    ],
    dos: [
      'Test the darkest, lightest and clearest products the machine will carry.',
      'Check what is behind the target, because a background wall may also reflect light.',
    ],
    donts: [
      'Do not expect every material and colour to be detected at the same distance.',
      'Do not forget to clean the lens during maintenance.',
    ],
    note: 'Some diffuse sensors can be set to ignore objects beyond a chosen distance. This helps when there is a background behind the target.',
  },
  {
    id: 'pnp-output', type: 'component', section: 'signal', short: 'PNP output', tag: 'B1, A1', symbol: 'sensor',
    title: 'PNP output: sending positive power out',
    widget: wire('pnp', 'Switch sensor B1 and change where the PLC input common connects.',
      ['Place a target with the input common on 0 V.', 'Move the input common to +24 V and compare.', 'Return the common to 0 V.'],
      ['on-pnp', 'mismatch-pnp'], 'Turn on the input with a PNP sensor, then try the wrong common connection.', 'A PNP sensor needs the input common on 0 V.',
      { kind: 'pnp' }),
    what: 'Inside a [[pnp|PNP]] sensor, an electronic switch called a [[transistor]] connects the black wire to positive power. PNP names its positive-negative-positive layers.',
    usedFor: 'It is a [[sourcing]] output. When it switches on, it sends +24 V into the PLC [[input-module]].',
    analogy: 'It is like a tap that sends water from a pressurized supply into a pipe.',
    terminals: [
      t('Brown / blue', 'Sensor power: +24 V and 0 V.'),
      t('Black, wire 2', 'Sends +24 V to the PLC input when the output is on.'),
      t('COM', 'PLC [[input-common]]: connect to 0 V for this PNP sensor.'),
    ],
    dos: [
      'Read the sensor label to confirm that its output is PNP.',
      'Connect a matching PLC input common to 0 V.',
    ],
    donts: [
      'Do not connect two active sensor outputs together unless the maker allows it.',
      'Do not connect a motor or another large load directly to a small sensor output.',
    ],
    note: 'PNP describes the electrical output, not how the sensor detects things. Both inductive and photoelectric sensors can have PNP outputs.',
    brands: 'a sourcing sensor or a positive-switching sensor.',
  },
  {
    id: 'npn-output', type: 'component', section: 'signal', short: 'NPN output', tag: 'B1, A1', symbol: 'sensor',
    title: 'NPN output: pulling the signal to 0 V',
    widget: wire('npn', 'Swap between NPN and PNP sensors. Moving a common in real life requires isolating power first.',
      ['Place a target and see the NPN sensor work with the common on +24 V.', 'Move the common to 0 V.', 'Swap to PNP and set the matching common.'],
      ['on-npn', 'mismatch-npn', 'on-pnp'], 'Make an NPN circuit work, try a mismatch, and then make a PNP circuit work.', 'Each sensor type works only with the matching input common.',
      { kind: 'npn' }),
    what: 'An [[npn|NPN]] sensor uses a transistor with negative-positive-negative layers. When it switches on, it connects the black wire to 0 V.',
    usedFor: 'It is a [[sinking]] output. Current flows from +24 V through the PLC input, then through the sensor to 0 V.',
    analogy: 'It is like opening a drain at the bottom of a pipe so water can flow out.',
    terminals: [
      t('Brown / blue', 'Same sensor power as PNP: brown is +24 V and blue is 0 V.'),
      t('Black, wire 2', 'Pulls the PLC input toward 0 V when the output is on.'),
      t('COM', 'PLC input common: connect to +24 V for this NPN sensor.'),
    ],
    dos: [
      'Connect the matching PLC input common to +24 V.',
      'Use the same 0 V reference for the sensor supply and the PLC input circuit.',
    ],
    donts: [
      'Do not replace an NPN sensor with a PNP sensor without checking the input wiring.',
      'Do not change the common wiring while the circuit has power.',
    ],
    note: 'This lesson uses input modules that accept one current direction. Some modules accept either direction, but you must check the module instructions.',
    brands: 'a sinking sensor or a negative-switching sensor.',
  },
  {
    id: 'no-nc-sensors', type: 'component', section: 'signal', short: 'NO and NC', tag: 'B1, B2', symbol: 'sensor',
    title: 'Normally open and normally closed sensors',
    widget: wire('compare', 'Compare two PNP sensors with no target at rest. Then cut both signal wires.',
      ['Place and remove the target.', 'With no target present, cut both signal wires.', 'Repair the wires.'],
      ['compare-present', 'compare-cut'], 'Place a target, then cut the signal wires.', 'Cutting either signal wire turns its input off.'),
    what: 'A sensor can also behave as [[no|normally open]] or [[nc|normally closed]]. This tells you what its output does when no target is present.',
    usedFor: 'An NO sensor turns on when it detects a target. An NC sensor is on with no target and turns off when it detects one.',
    analogy: 'Most doorbells are silent until pressed. Some alarms sound until a door is closed.',
    terminals: [
      t('NO', 'Output off at rest; output on with a target.'),
      t('NC', 'Output on at rest; output off with a target.'),
      t('Black', 'Carries either kind of switched signal.'),
    ],
    dos: [
      'Check both the output type, PNP or NPN, and whether it is NO or NC.',
      'Consider what the controller will see after a [[wire-break]].',
    ],
    donts: [
      'Do not confuse NC with NPN. They describe different features.',
      'Do not treat an NC process sensor as a complete safety system.',
    ],
    note: 'Photoelectric sensors may instead be marked light-on or dark-on. Those labels say whether the output turns on when light arrives or when light is blocked.',
  },
  {
    id: 'sensor-to-plc', type: 'component', section: 'signal', short: 'PLC input', tag: 'X1:1', symbol: 'terminal',
    title: 'Through the terminal block to the PLC input',
    widget: wire('input', 'The signal from B1 passes through terminal X1:1 to PLC input module A1.',
      ['Place a target and follow wire 2 across X1:1.', 'Disconnect the input common and reconnect it.', 'Swap sensor types and match the common again.'],
      ['on-pnp', 'com-open', 'on-npn'], 'Turn on a PNP input, disconnect the common, and then turn on an NPN input.', 'The terminal carries the same signal onward to the PLC.',
      { kind: 'pnp' }),
    what: 'The cable enters the panel at a [[terminal-block]]. From there, a panel wire carries the signal to the PLC input.',
    usedFor: 'The terminal gives you a clear place to connect, label and test [[field-wiring]]. The PLC reads the result as a [[discrete-signal]].',
    analogy: 'It is like a handover desk between a delivery driver and the people inside a building.',
    terminals: [
      t('X1:1', 'Terminal 1 of terminal strip X1.'),
      t('Wire 2', 'Same [[wire-number]] on both sides of X1:1, because the terminal is one continuous connection.'),
      t('A1', 'PLC input module. Example: Input card slot 1, point 0.'),
    ],
    dos: [
      'Group sensors that need the same common connection on the same input group.',
      'Record each signal with its location, such as Input card slot 1, point 0.',
    ],
    donts: [
      'Do not mix PNP and NPN sensors on one shared common unless the module instructions allow it.',
      'Do not confuse the terminal number X1:1 with the wire number 2.',
    ],
    note: 'For field wiring and its terminals, the cabinet reference is [[ul-508a]]. The program may name these signals PART_PROX or BOX_EYE by their function.',
    refs: ['UL 508A Section 28', 'UL 508A Section 37'],
  },
  {
    id: 'sensor-troubleshooting', type: 'component', section: 'signal', short: 'Troubleshoot', tag: 'B1, A1', symbol: 'sensor',
    title: 'Finding a sensor problem with indicator lights',
    widget: {
      type: 'sensordiag', mode: 'diagnose', desig: 'B1',
      cases: ['misaligned', 'signal', 'common', 'fuse', 'healthy'],
      caption: 'Read the lights in each case and choose the likely cause.',
      tryIt: ['Start with the sensor power light.', 'Then compare the sensor detection light with the PLC input light.'],
      challenge: { need: ['solved-misaligned', 'solved-signal', 'solved-common'], text: 'Solve cases 1, 2 and 3.', doneText: 'You traced faults from the sensor to the PLC input.' },
    },
    what: 'Troubleshooting means checking a circuit in order until you find where the expected signal disappears.',
    usedFor: 'Comparing the sensor lights with the PLC [[status-led]] helps you decide whether to check the target, the power or the wiring.',
    analogy: 'If a lamp is dark, you check whether it is plugged in before replacing the bulb.',
    terminals: [
      t('B1 lights', 'Show whether the sensor has power and whether it detects a target.'),
      t('X1:1', 'Convenient point to measure the signal voltage.'),
      t('A1 light', 'Shows whether the PLC input is receiving the signal.'),
    ],
    dos: [
      'Check alignment, distance and cleanliness before replacing a sensor.',
      'Have only qualified people take live measurements, using the correct [[multimeter]] setting and procedure.',
    ],
    donts: [
      'Do not replace a sensor just because the PLC input is off.',
      'Do not put your hands into moving machinery to trigger a sensor.',
    ],
    note: 'An active PNP signal is near +24 V when measured to 0 V. An active NPN signal is near 0 V, so read the voltage with the sensor type in mind.',
  },
  {
    id: 'sensor-safety', type: 'component', section: 'signal', short: 'Safety', tag: 'B1', symbol: 'sensor',
    title: 'Standard sensors are not safety devices',
    widget: {
      type: 'sensordiag', mode: 'safety',
      caption: 'Compare certified safety hardware with a standard process sensor.',
      tryIt: ['With certified hardware selected, let a person enter the area.', 'Switch to the standard sensor and make it fail while the person is present.'],
      challenge: { need: ['safety-stopped', 'safety-unsafe'], text: 'See a safe stop, then see what a failed standard sensor can cause.', doneText: 'Protecting people requires certified safety hardware.' },
    },
    what: 'The sensors in this lesson tell a machine about parts and positions. Certified safety devices are built and checked to protect people.',
    usedFor: 'A safety light curtain or guard switch connects to suitable safety hardware, such as a [[safety-relay]], to stop dangerous motion.',
    analogy: 'A shop doorbell tells staff that someone entered. It does not stop a car.',
    terminals: [
      t('B1', 'Standard process sensor reporting to an ordinary PLC input.'),
      t('Safety device', 'Certified device connected to the safety circuit shown on the drawing.'),
    ],
    dos: [
      'Use certified safety hardware for guarding, emergency stops and interlocks.',
      'Isolate and lock out energy before entering a danger area for maintenance.',
    ],
    donts: [
      'Do not use a standard sensor or this training simulator as a person-protection device.',
      'Do not bypass a safety device to keep a machine running.',
    ],
    note: 'A standard sensor and a safety light curtain may both use light. Their appearance does not make them interchangeable.',
  },
  {
    id: 'recap', type: 'recap', short: 'Recap', trail: false, abbrTable: true,
    title: 'Lesson 11 recap: sensors',
    widget: {
      type: 'checklist',
      caption: 'Tick off each idea before you start the Quiz.',
      items: [
        'Power flows from G1 through F1 to the sensor.',
        'Brown is positive power, blue is 0 V, and black is the signal.',
        'Inductive sensors detect metal; photoelectric sensors use light.',
        'PNP sends +24 V; NPN pulls the signal to 0 V.',
        'Match the PLC input common to the sensor, and keep safety in certified hardware.',
      ],
      tryIt: ['Tick each box when the idea is clear.'],
      challenge: { need: ['all'], text: 'Check off all five takeaways.', doneText: 'You are ready for the Quiz.' },
    },
    body: [
      'Choose the sensing method to suit the target, its material and its distance.',
      'Then choose an output that matches the PLC input. This lesson is training only, not a design or certification tool.',
    ],
    steps: [
      'G1 supplies 24 V DC through fuse F1.',
      'The cable and M12 connector carry power to B1.',
      'B1 detects the target and switches its black output wire.',
      'The signal passes through X1:1 to a matching PLC input on A1.',
    ],
    remember: 'PNP sources +24 V to an input with common on 0 V. NPN sinks to 0 V from an input with common on +24 V.',
  },
);

const landing = [
  { value: 'a1', text: 'Input card A1, slot 1, point 0 (PART_PROX)' },
  { value: 'a2', text: 'Input card A2, slot 2, point 0 (BOX_EYE)' },
  { value: '24v', text: '+24 V supply rail' },
  { value: 'pe', text: 'Protective earth bar' },
];
const commons = [
  { value: '0v', text: '0 V' },
  { value: '24v', text: '+24 V' },
  { value: 'open', text: 'Leave disconnected' },
];

const lesson = {
  id: 'lesson-11',
  number: 11,
  title: 'Sensors: proximity, photoelectric, PNP and NPN',
  summary: 'Choose an inductive or photoelectric sensor for a target, follow its three wires, and connect PNP and NPN sensors to matching PLC inputs.',
  level: 'Beginner',
  minutes: 30,
  standards: ['UL 508A'],
  build: {
    kind: 'mini',
    title: 'Wire a PNP and an NPN sensor to the right inputs',
    brief: 'A conveyor needs B1 to detect steel brackets passing very close to it, and B2 to detect cardboard boxes from one side with no reflector. B1 will be a [[pnp]] sensor and B2 an [[npn]] sensor. Wire both sensors, then set the separate commons on input cards A1 and A2. The drawing reserves A1 for B1 and A2 for B2. Isolate the circuit before wiring.',
    task: {
      type: 'assign',
      slots: [
        { id: 'b1-type', label: '1. Which sensing method should B1 use for close steel brackets?', options: [
          { value: 'inductive', text: 'Inductive proximity sensor' },
          { value: 'capacitive-none', text: 'A passive reflector with no sensor' },
          { value: 'none', text: 'A terminal block' },
        ] },
        { id: 'b2-type', label: '2. Which sensing method should B2 use for cardboard boxes, mounted on one side only?', options: [
          { value: 'inductive', text: 'Inductive proximity sensor' },
          { value: 'diffuse', text: 'Diffuse photoelectric sensor' },
          { value: 'throughbeam', text: 'Through-beam photoelectric sensor' },
        ] },
        { id: 'power', label: '3. Where do the brown and blue wires of both sensors land?', options: [
          { value: 'correct', text: 'Brown to +24 V through F1; blue to 0 V' },
          { value: 'reverse', text: 'Brown to 0 V; blue to +24 V through F1' },
          { value: 'npn', text: 'B1 brown to +24 V; B2 brown to 0 V because B2 is NPN' },
        ] },
        { id: 'b1-signal', label: '4. Where does the black signal wire from B1 land?', options: landing },
        { id: 'a1-com', label: '5. Where does the common of input card A1 connect?', options: commons },
        { id: 'b2-signal', label: '6. Where does the black signal wire from B2 land?', options: landing },
        { id: 'a2-com', label: '7. Where does the common of input card A2 connect?', options: commons },
        { id: 'wire-no', label: '8. B1 signal wire 2 enters terminal X1:1. What number goes on the wire from X1:1 to A1?', options: [
          { value: '1', text: '1' },
          { value: '2', text: '2' },
          { value: '3', text: '3' },
        ] },
      ],
    },
    checks: [
      { id: 'c-b1-type', label: 'B1 detects the steel brackets', slot: 'b1-type', equals: 'inductive', hint: 'An inductive proximity sensor detects nearby metal.' },
      { id: 'c-b2-type', label: 'B2 detects cardboard from one side', slot: 'b2-type', equals: 'diffuse', hint: 'Cardboard is not metal. A diffuse sensor needs only one unit and no reflector.' },
      { id: 'c-power', label: 'Both sensors receive power with the correct polarity', slot: 'power', equals: 'correct', hint: 'Both PNP and NPN sensors use brown for +24 V and blue for 0 V.' },
      { id: 'c-b1-signal', label: 'B1 signal reaches A1', slot: 'b1-signal', equals: 'a1', hint: 'The black signal wire of B1 goes to its assigned input, PART_PROX on A1.' },
      { id: 'c-a1-com', label: 'A1 common matches the PNP sensor', slot: 'a1-com', equals: '0v', hint: 'PNP sends +24 V out, so its input common connects to 0 V.' },
      { id: 'c-b2-signal', label: 'B2 signal reaches A2', slot: 'b2-signal', equals: 'a2', hint: 'The black signal wire of B2 goes to its assigned input, BOX_EYE on A2.' },
      { id: 'c-a2-com', label: 'A2 common matches the NPN sensor', slot: 'a2-com', equals: '24v', hint: 'NPN pulls its signal to 0 V, so its input common connects to +24 V.' },
      { id: 'c-wire-no', label: 'The signal keeps its wire number across X1:1', slot: 'wire-no', equals: '2', hint: 'A terminal block passes the wire straight through. Both sides belong to the same node.' },
    ],
    solution: { 'b1-type': 'inductive', 'b2-type': 'diffuse', power: 'correct', 'b1-signal': 'a1', 'a1-com': '0v', 'b2-signal': 'a2', 'a2-com': '24v', 'wire-no': '2' },
    success: 'Well done. B1 and B2 detect their targets, and each sensor reaches a matching PLC input.',
  },
  seeAlso: [
    { kind: 'program', course: 'ladder', lesson: 2, title: 'Inputs, outputs and your first rung', why: 'See how a program uses signals from inputs.' },
    { kind: 'wire', course: 'cabinet', lesson: 9, title: 'PLC inputs', why: 'Review PLC input modules, commons and addresses.' },
    { kind: 'device', course: 'automation', lesson: 3, title: 'Proximity and photoelectric sensors', why: 'Learn more about choosing and using these sensors.' },
  ],
  slides,
  quiz: {
    passMark: 7,
    questions: [
      { id: 'Q1', topic: 'Inductive sensors', q: 'You need to detect a steel part a few millimetres from a sensor. Plastic parts also pass by and should be ignored. Which sensor fits best?',
        opts: [
          yes('An inductive proximity sensor', 'Right. An inductive sensor detects nearby metal and ignores plain plastic.'),
          no('A diffuse photoelectric sensor', 'A diffuse sensor can detect plastic as well as steel if enough light returns.'),
          no('A through-beam photoelectric sensor', 'A through-beam sensor detects anything that blocks its beam, including plastic.'),
        ] },
      { id: 'Q2', topic: 'Photoelectric sensors', q: 'Which photoelectric setup has a separate powered light sender and light receiver on opposite sides of a conveyor?',
        opts: [
          no('Retroreflective', 'A retroreflective sensor sends and receives light in one housing. Only a passive reflector sits opposite it.'),
          yes('Through-beam', 'Right. A through-beam pair has an emitter on one side and a receiver on the other.'),
          no('Diffuse', 'A diffuse sensor uses one housing and receives light reflected from the target.'),
        ] },
      { id: 'Q3', topic: 'Cable colours', q: 'On a standard three-wire DC sensor cable, what does the blue wire do?',
        opts: [
          no('It supplies +24 V to the sensor', 'The brown wire supplies positive power.'),
          yes('It connects the sensor to 0 V', 'Right. Blue is the 0 V return.'),
          no('It carries the switched signal to the PLC', 'The black wire carries the switched signal.'),
        ] },
      { id: 'Q4', topic: 'PNP wiring', q: 'What happens if a PNP sensor detects a target while its matching PLC input common is connected to 0 V?',
        opts: [
          yes('The sensor sends +24 V to the input, and the input turns on', 'Right. A PNP output sources +24 V. The input returns current to 0 V through its common.'),
          no('The sensor pulls the input to 0 V', 'That is what an NPN sensor does when it turns on.'),
          no('The sensor loses its own power', 'The brown and blue wires keep powering the sensor when its output switches.'),
        ] },
      { id: 'Q5', topic: 'NPN wiring', q: 'What happens if you replace an NPN sensor with a PNP sensor and leave the input common connected as it was for NPN?',
        opts: [
          no('It works because both sensors have the same wire colours', 'The colours describe the wire functions, but the outputs switch in opposite ways.'),
          no('The PLC automatically changes the common connection', 'The common is a physical wire. The PLC does not move it.'),
          yes('The input does not work correctly because the common no longer matches', 'Right. NPN needs the common on +24 V in this lesson, while PNP needs it on 0 V.'),
        ] },
      { id: 'Q6', topic: 'Sensing range', q: 'An inductive sensor detects steel reliably but misses an aluminum part at a slightly greater distance. What is the best first adjustment?',
        opts: [
          no('Swap the brown and blue wires', 'Reversing power can damage the sensor and does not fix the sensing distance.'),
          yes('Move the sensor a little closer, keeping a safe gap from the part', 'Right. Aluminum is often detected over a shorter distance than steel.'),
          no('Change the wire number on the drawing', 'A wire number identifies a connection. Changing it does not change detection.'),
        ] },
      { id: 'Q7', topic: 'Troubleshooting', q: 'A PNP sensor light shows that it detects the target, but the PLC input stays off. Which check is most useful next?',
        opts: [
          yes('Check the black signal wire, its terminal and the input common', 'Right. The sensor sees the target, so follow the signal from the sensor to the PLC.'),
          no('Replace the whole conveyor', 'The symptoms point to the signal circuit, not the conveyor.'),
          no('Assume the PLC program is the only possible cause', 'A dark input light usually means the signal has not reached the input. Check the circuit first.'),
        ] },
      { id: 'Q8', topic: 'NO and NC', q: 'An NC sensor is powered and no target is present. What happens to its PLC input if the signal wire breaks?',
        opts: [
          no('The input turns on and stays on', 'A broken signal wire cannot carry current to keep the input on.'),
          yes('The input turns off', 'Right. The broken wire stops the current, so the input turns off.'),
          no('The input switches between on and off continuously', 'A complete break leaves the input off. It does not create a repeating signal.'),
        ] },
    ],
  },
};

export default lesson;
