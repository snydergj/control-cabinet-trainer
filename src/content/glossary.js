// Glossary for all lessons. One entry per term.
//   id       kebab-case, unique. Lesson text links with [[id]] or [[id|shown text]].
//   term     the plain-English name, lower case unless it is a proper noun
//   abbr     abbreviation or the tag used on drawings/panels (optional)
//   def      plain definition, beginner words, 1-3 sentences
//   use      "what it's used for" in one or two sentences
//   related  ids of related entries (must exist)
// The "lessons it appears in" list is NOT written by hand: it is computed from the lessons
// (see src/content/index.js), so it can never go stale.
// Never paste text from UL 508A, the NEC, or a manufacturer manual. Write your own words.

import { LADDER_SHARED, ladderUrl } from './ladderShared.js';

const E = (id, term, abbr, def, use, related = []) => ({ id, term, abbr: abbr || null, def, use, related });

const BASE = [
  // ---- electricity basics ----
  E('voltage', 'voltage', 'V', 'The electrical "push" that makes current flow, measured in volts (V). Think of it as water pressure in a pipe.', 'Every device is built for a certain voltage. Using the wrong one can stop it working or damage it.', ['current', 'ac', 'dc']),
  E('current', 'current', 'A', 'How much electricity is flowing, measured in amps (A). Think of it as how much water moves through the pipe each second.', 'Wires, fuses and switches are all chosen based on how much current they must carry.', ['voltage', 'resistance', 'overcurrent']),
  E('resistance', 'resistance', null, 'How much something opposes the flow of current. Thin wire or a heating element has more than thick wire.', 'Explains why wires warm up when they carry a lot of current, and how overload heaters work.', ['current', 'voltage']),
  E('circuit', 'circuit', null, 'A complete loop that current can travel around: out from the source, through the load, and back.', 'Nothing runs unless the loop is complete. A switch works by opening or closing the loop.', ['source', 'load', 'series']),
  E('source', 'source', null, 'Where the electricity comes from, such as the building supply or a transformer.', 'The starting point when you trace a circuit.', ['circuit', 'load', 'supply']),
  E('load', 'load', null, 'The thing that uses the electricity to do work: a motor, a lamp, a coil.', 'Every circuit exists to feed a load. Protection devices are sized for the load.', ['circuit', 'source', 'motor']),
  E('series', 'series', null, 'Devices connected one after another in a single path, like beads on a string. Current must pass through all of them.', 'Stop buttons and the E-stop are wired in series so that opening any one of them stops the circuit.', ['parallel', 'circuit']),
  E('parallel', 'parallel', null, 'Devices connected side by side so current can take either path, like two lanes of a road.', 'The seal-in contact is wired in parallel with the Start button so either one can keep the coil on.', ['series', 'seal-in']),
  E('energized', 'energized', null, 'Energized means it has power and is on. De-energized means no power, so it is off.', 'When the coil is energized the contactor closes. The stop circuit works by de-energizing the coil.', ['coil', 'circuit']),
  E('conductor', 'conductor', null, 'Any wire or bar that carries electricity. Copper is the usual material.', 'Every connection in a panel is a conductor between two terminals.', ['terminal', 'current']),
  E('ac', 'alternating current', 'AC', 'Electricity whose direction flips back and forth many times a second (60 times a second in North America).', 'Building power and most motors use AC because it is easy to step up and down with transformers.', ['dc', 'three-phase', 'voltage']),
  E('dc', 'direct current', 'DC', 'Electricity that flows in one direction only, like from a battery.', 'Used for electronics, PLCs and sensors, often 24 volts.', ['ac', 'voltage']),
  E('three-phase', 'three-phase power', '3-phase', 'Three separate AC supplies running together, each timed one third of a cycle apart. Delivered on three wires.', 'Industrial motors run smoother and more efficiently on three-phase than on single-phase.', ['phase', 'line-conductor', 'ac']),
  E('phase', 'phase', null, 'One of the separate AC supplies in a three-phase system. Also used for the timing of an AC wave.', 'A motor needs all three phases connected to run properly.', ['three-phase', 'line-conductor']),
  E('line-conductor', 'line conductors', 'L1/L2/L3', 'The names for the three live wires of a three-phase supply: L1, L2 and L3.', 'Wire L1 to L1, L2 to L2 and L3 to L3 all the way through the starter so the phases stay in order.', ['three-phase', 'phase', 'supply']),
  // ---- two circuits ----
  E('power-circuit', 'power circuit', null, 'The part of a machine that carries the big current to the motor. In this lesson it is 480 volts, three-phase.', 'Delivers the energy that does the work.', ['control-circuit', 'motor']),
  E('control-circuit', 'control circuit', null, 'The low-power part that decides when the power circuit turns on and off. Here it is 120 volts and carries only a small current.', 'Lets small buttons and safe voltages control a big motor.', ['power-circuit', 'ladder-diagram']),
  E('contact', 'contact', null, 'A pair of metal surfaces inside a switch that touch to let current through or separate to stop it.', 'Buttons, relays and contactors all work by opening and closing contacts.', ['no', 'nc']),
  E('no', 'normally open', 'NO', 'A contact that is open (no current) when nothing is happening, and closes when it is pressed or energized.', 'Start buttons are normally open: nothing happens until you press.', ['nc', 'contact', 'pb']),
  E('nc', 'normally closed', 'NC', 'A contact that is closed (current flows) when nothing is happening, and opens when pressed or energized.', 'Stop buttons and E-stops are normally closed so a broken wire also stops the machine.', ['no', 'contact', 'fail-safe']),
  E('pb', 'pb', 'PB', 'A switch you press with your finger. Some are momentary (spring back) and some latch.', 'Start, Stop and E-stop are all pushbuttons.', ['no', 'nc', 'e-stop']),
  E('relay', 'relay', null, 'An electrically operated switch: a small current in a coil pulls contacts closed to switch something else.', 'Lets a small control signal switch a larger circuit. A contactor is a heavy-duty relay.', ['contactor', 'coil']),
  E('fail-safe', 'fail-safe', null, 'Designed so that when something breaks, the machine goes to the safe state (stopped).', 'Why stop circuits use normally closed contacts.', ['nc', 'e-stop']),
  // ---- diagrams ----
  E('one-line-diagram', 'one-line diagram', null, 'A simplified drawing that shows three-phase power as one line, so you can see the order of the parts.', 'Used in this lesson to show how power flows from the supply to the motor.', ['symbol', 'ladder-diagram']),
  E('ladder-diagram', 'ladder diagram', null, 'A drawing of a control circuit with two vertical rails and horizontal rungs, like a ladder.', 'The standard way to show control wiring such as Start/Stop circuits.', ['control-circuit', 'one-line-diagram']),
  E('symbol', 'symbol', null, 'A standard little picture that stands for a part on a drawing.', 'Lets anyone read a drawing without needing photos of the parts.', ['one-line-diagram', 'device-tag']),
  E('device-tag', 'device-tag', null, 'The short label for one part, like K1 or F2: one letter for the type plus a number.', 'Matches the part on the drawing to the part in the panel.', ['symbol']),
  E('terminal', 'terminal', null, 'A connection point on a device where a wire is attached, usually with a screw.', 'Each terminal has a label so you know where each wire belongs.', ['conductor', 'device-tag']),
  // ---- standards ----
  E('ul-508a', 'UL 508A', 'UL 508A', 'A safety standard for industrial control panels, published by UL. It covers how panels are built, wired and protected.', 'The standard this course uses as its main reference. Lessons cite section numbers only.', ['nec', 'enclosure']),
  E('nec', 'National Electrical Code', 'NEC', 'A set of rules for safe electrical installation in the United States. Also called NFPA 70.', 'Used with UL 508A where installation and motor rules apply. Lessons cite section numbers only.', ['ul-508a']),
  // ---- power path ----
  E('supply', 'incoming supply', null, 'The power coming into the panel from the building: L1, L2, L3 and a ground wire.', 'Where the one-line diagram starts.', ['source', 'line-conductor', 'ground']),
  E('feeder', 'feeder', null, 'The cable or conduit run that brings power from the main distribution to your panel.', 'Connects the building supply to the panel disconnect.', ['supply']),
  E('disconnect', 'disconnect switch', 'Q', 'A big handle switch that turns off all power to the panel so it can be worked on safely.', 'Your main off switch and the place you lock out before touching anything.', ['lockout-tagout', 'supply']),
  E('lockout-tagout', 'lockout/tagout', 'LOTO', 'A safety procedure: switch power off, put your personal padlock and tag on the disconnect, and prove it is dead before working.', 'Keeps anyone from turning power back on while you work.', ['disconnect']),
  E('fuse', 'fuse', 'F', 'A part with a thin link inside that melts and opens the circuit if too much current flows.', 'Protects wiring and equipment from short circuits.', ['short-circuit', 'branch-circuit', 'time-delay-fuse']),
  E('branch-circuit', 'branch circuit', null, 'The wiring and protection that runs from the last protective device out to the load. Here, from the fuses to the motor.', 'Needs its own fuses sized for the motor.', ['fuse', 'motor']),
  E('time-delay-fuse', 'time-delay fuse', null, 'A fuse that tolerates a brief surge, like a motor starting, but still opens quickly on a real short circuit.', 'Common for motor circuits because motors draw extra current when they start.', ['fuse', 'short-circuit']),
  E('short-circuit', 'short circuit', null, 'An unintended path with almost no resistance, so a huge current flows instantly.', 'The fault that fuses exist to stop.', ['fuse', 'overcurrent']),
  E('ground-fault', 'ground fault', null, 'A live wire touching metal that is grounded, so current flows where it should not.', 'Why equipment frames are connected to ground.', ['ground', 'short-circuit']),
  E('overcurrent', 'overcurrent', null, 'Any current higher than a wire or device is meant to carry. It includes short circuits and overloads.', 'The general problem that fuses and overload relays protect against.', ['short-circuit', 'overload']),
  E('overload', 'overload', null, 'A motor working harder than it should, drawing too much current for too long, but not a short circuit.', 'Causes heat and damages the motor. The overload relay guards against it.', ['ol', 'overcurrent']),
  E('contactor', 'contactor', 'K', 'A heavy-duty relay that uses a small control signal to switch the motor power on and off.', 'The motor\'s on/off switch in an automatic starter.', ['coil', 'pole', 'relay']),
  E('pole', 'pole', null, 'One set of contacts that switches one conductor. A 3-pole contactor switches L1, L2 and L3 together.', 'A three-phase motor needs a 3-pole contactor.', ['contactor', 'contact']),
  E('coil', 'coil', null, 'A winding of wire that becomes a magnet when current flows, pulling the contactor closed.', 'The part you energize to make the contactor close.', ['contactor', 'energized']),
  E('auxiliary-contact', 'auxiliary contact', 'AUX', 'A small extra contact that moves together with the contactor\'s main poles but carries only control current.', 'Used for the seal-in and for status signals.', ['contactor', 'seal-in']),
  E('ol', 'overload relay', 'OL', 'A device that senses motor current and, if it stays too high too long, opens a contact to stop the motor.', 'Protects the motor from overheating.', ['overload', 'trip', 'contactor']),
  E('trip', 'trip', null, 'When a protective device opens because it sensed a problem.', 'An overload relay trips and must be reset before the motor runs again.', ['ol']),
  E('motor', 'motor', 'M', 'A machine that turns electrical energy into rotation.', 'The load at the end of the power path.', ['load', 'horsepower', 'nameplate']),
  E('horsepower', 'horsepower', 'HP', 'A unit for how much work a motor can do. One HP is about 746 watts.', 'The size rating of a motor: ours is 5 HP.', ['motor', 'full-load-amps']),
  E('full-load-amps', 'full-load amps', 'FLA', 'The current a motor draws when fully loaded and running normally.', 'Used to pick the overload setting and other protection.', ['nameplate', 'ol']),
  E('nameplate', 'nameplate', null, 'The metal label on a motor that lists its voltage, current, horsepower and other ratings.', 'Always read it before wiring or setting an overload.', ['motor', 'full-load-amps']),
  E('ground', 'ground (protective earth)', 'PE', 'A safety connection from metal parts back to the earth and the supply ground. Wired in green or green/yellow.', 'Gives a fault a safe path so a fuse opens instead of someone getting shocked.', ['bonding', 'ground-fault']),
  E('bonding', 'bonding', null, 'Connecting metal parts together with wire so they are all at the same electrical level and tied to ground.', 'Keeps the enclosure, backplate and motor frame from becoming live.', ['ground', 'enclosure']),
  E('enclosure', 'enclosure', null, 'The metal or plastic box that houses the panel parts.', 'Protects the parts and keeps people away from live wiring.', ['backplate', 'bonding']),
  E('backplate', 'backplate', null, 'The flat metal plate inside the enclosure where all the parts are mounted.', 'The surface you lay out and wire in the Build step.', ['enclosure']),
  // ---- control path ----
  E('control-transformer', 'control transformer', 'T', 'A transformer that steps 480 volts down to 120 volts for the control circuit.', 'Gives the buttons and coil a safer, lower voltage.', ['primary', 'secondary', 'volt-amp']),
  E('primary', 'primary side', null, 'The input side of a transformer, connected to the higher voltage. Terminals H1 to H4.', 'Wired to two of the three 480 volt phases.', ['secondary', 'control-transformer']),
  E('secondary', 'secondary side', null, 'The output side of a transformer. Terminals X1 and X2.', 'Supplies the 120 volt control circuit.', ['primary', 'control-transformer']),
  E('tap-jumper', 'tap jumper', null, 'A short wire that links two terminals on a transformer to set which input voltage it is wired for.', 'For 480 volts you jumper H2 to H3.', ['primary', 'control-transformer']),
  E('volt-amp', 'volt-amps', 'VA', 'A way to rate small transformers: volts times amps. A 100 VA transformer can supply about 100 volt-amps.', 'Tells you how many coils and lamps a control transformer can power.', ['control-transformer']),
  E('e-stop', 'emergency stop', 'E-stop', 'A big red mushroom pushbutton that stops the machine quickly. It latches down until twisted to release.', 'The fast way for anyone to stop the machine.', ['pb', 'nc', 'fail-safe']),
  E('seal-in', 'seal-in', null, 'A contact on the contactor wired in parallel with Start so the coil keeps itself energized after you let go of Start.', 'Makes a momentary Start button run the motor continuously.', ['auxiliary-contact', 'three-wire-control', 'parallel']),
  E('three-wire-control', 'three-wire control', null, 'The standard Start/Stop circuit: a normally closed Stop, a normally open Start, and a seal-in contact.', 'The control circuit you wire in this lesson.', ['seal-in', 'pb']),
  // ---- shared with the Ladder Logic course (same ids; wording per src/content/ladderShared.js) ----
  E('plc', 'programmable logic controller', 'PLC', 'placeholder', 'Replaces the hardwired control circuit on many modern machines. This course wires the control circuit by hand first so you understand what a PLC replaces.', ['io', 'control-circuit']),
  E('io', 'inputs and outputs', 'I/O', 'placeholder', 'On a PLC machine, buttons and sensors wire to input terminals and coils and lamps wire to output terminals.', ['input', 'output', 'plc']),
  E('input', 'input', null, 'placeholder', 'Start, Stop and E-stop are inputs to the control circuit.', ['output', 'io']),
  E('output', 'output', null, 'placeholder', 'The contactor coil and pilot lights are outputs of the control circuit.', ['input', 'io']),
  E('field-device', 'field device', null, 'placeholder', 'Pushbuttons, motors, lamps and sensors out on the machine are field devices. They connect back to the panel with wires.', ['input', 'output']),
  E('momentary', 'momentary', null, 'placeholder', 'Start and Stop are momentary: they only act while you hold them.', ['pb', 'normally']),
  E('normally', 'normally', null, 'placeholder', 'Tells you what a contact does with nobody touching it, which is what NO and NC describe.', ['no', 'nc']),
  E('lamp', 'pilot light', null, 'placeholder', 'Shows the state of a machine at a glance: green for running, red for stopped.', ['output', 'energized']),
  E('safety-relay', 'safety relay', null, 'placeholder', 'Machines that need a certified emergency stop wire the E-stop through one of these.', ['e-stop', 'fail-safe']),
  E('latch', 'latch', null, 'placeholder', 'A seal-in latches the coil on until Stop is pressed.', ['seal-in', 'energized']),
  // ---- schematic symbols (each has a drawing; see src/content/symbols.js, shown on the card and in the popover) ----
  E('no-contact', 'NO contact symbol', null, 'The drawing symbol for a normally open contact: two short bars with a gap between them. The gap shows that no current can pass until the device is pressed or energized.', 'Start buttons, the seal-in contact and many relay contacts are drawn this way.', ['no', 'nc-contact', 'pb-no', 'auxiliary-contact']),
  E('nc-contact', 'NC contact symbol', null, 'The drawing symbol for a normally closed contact: the same two bars with a slanted line across them. The line means the path is closed at rest and opens when the device is pressed or energized.', 'Stop buttons, the E-stop and the overload contact are drawn this way.', ['nc', 'no-contact', 'pb-nc', 'fail-safe']),
  E('pb-no', 'pushbutton (NO) symbol', null, 'A normally open contact with a short push stem. Pressing the stem closes the contact; letting go springs it open again.', 'The Start button is drawn this way.', ['pb', 'no', 'no-contact']),
  E('pb-nc', 'pushbutton (NC) symbol', null, 'A normally closed contact with a short push stem. Pressing the stem opens the contact; letting go springs it closed again.', 'The Stop button is drawn this way.', ['pb', 'nc', 'nc-contact']),
  E('wire-break', 'wire break', null, 'A loose or cut wire. The circuit opens, so nothing flows through it any more.', 'In a stop circuit a wire break must make the machine stop, which is why stop devices are wired normally closed.', ['nc', 'fail-safe']),
  // ---- lesson 2: Ohm's law and the multimeter ----
  E('ohm', 'ohm', '\u03A9', 'The unit for resistance. A part with a higher number of ohms holds back more current.', 'Resistors, lamps and wires are all described by their resistance in ohms.', ['resistance', 'ohms-law', 'resistor']),
  E('ohms-law', "Ohm's law", null, 'The rule that voltage equals current times resistance (V = I \u00D7 R). If you know two of the three, you can work out the third.', 'Predict how much current a part will draw, or check that a meter reading makes sense.', ['voltage', 'current', 'resistance', 'ohm']),
  E('watt', 'watt', 'W', 'The unit of power: how fast energy is used or turned into heat. Power in watts is voltage times current (P = V \u00D7 I).', 'Parts such as resistors and lamps have a watt rating. Go past it and they overheat.', ['voltage', 'current', 'ohms-law']),
  E('resistor', 'resistor', null, 'A small part that holds back the current on purpose. Its value is given in ohms.', 'Limits current to protect small parts, and sets voltage levels in electronics.', ['resistance', 'ohm', 'watt']),
  E('battery', 'battery', null, 'A source of direct-current voltage made of one or more cells. It has a plus side and a minus side.', 'The simplest source to picture when you learn voltage and current. Power supplies do the same job from the wall.', ['source', 'dc', 'voltage']),
  E('multimeter', 'multimeter', null, 'A hand-held tool that measures voltage, resistance, continuity and more, using one dial and two test leads.', 'Checks whether power is present, whether a path is complete, and how big a resistance is.', ['probe', 'test-lead', 'continuity', 'meter-range']),
  E('probe', 'probe', null, 'The pointed metal tip, with an insulated grip, at the end of a test lead. You touch it to the point you want to measure.', 'Carries the measurement from the circuit to the meter while keeping your fingers away from live metal.', ['test-lead', 'multimeter']),
  E('test-lead', 'test lead', null, 'One of the two insulated wires that plug into a multimeter. Each ends in a probe.', 'Connects the meter to the circuit. Damaged leads make the meter unsafe to use.', ['probe', 'multimeter', 'cat-rating']),
  E('continuity', 'continuity', null, 'A complete path for current. On the continuity setting a meter sends a tiny current of its own and beeps when it finds a path.', 'Checks fuses, switches, cables and connections that are switched off.', ['multimeter', 'fuse', 'circuit']),
  E('meter-range', 'meter range', null, 'The biggest value a meter can show on its current setting. Many meters choose it for you (auto range).', 'A good range gives a clear reading. A range that is too small shows over limit; one that is too big hides detail.', ['multimeter', 'voltage']),
  E('cat-rating', 'CAT rating', null, 'CAT stands for category. It is a rating printed on a meter or test lead that says how big a power surge it can take safely.', 'Choose a meter and leads rated for the place you are working. A higher category number means more surge protection.', ['multimeter', 'test-lead']),
  E('live-dead-live', 'live-dead-live test', null, 'A three-step habit: prove the meter on a known live source, test the circuit you think is dead, then prove the meter again.', 'Shows that a zero reading means no voltage, not a dead meter or a failed lead.', ['multimeter', 'lockout-tagout', 'voltage']),
  // ---- lesson 3: wire, AWG and wire colour ----
  E('awg', 'wire gauge', 'AWG', 'AWG stands for American Wire Gauge. It is the number that gives a wire\'s size. A bigger number means a thinner wire.', 'Wire is ordered, labelled and chosen by its gauge number. The gauge sets how much current the wire can carry.', ['conductor', 'ampacity', 'voltage-drop']),
  E('ampacity', 'ampacity', null, 'The most current a wire can carry all the time without getting too hot for its insulation. The word joins "amp" and "capacity".', 'A wire is chosen so its ampacity is at least the current of the load. Real values come from the tables in the adopted code.', ['awg', 'current', 'temperature-rating', 'insulation']),
  E('voltage-drop', 'voltage drop', null, 'The voltage a wire uses up on its way to the load, because even copper has a little resistance. Longer and thinner wires lose more.', 'Keeps far-away loads working: if too much voltage is lost, lamps dim, relays chatter and sensors misbehave.', ['awg', 'resistance', 'ohms-law']),
  E('stranded-wire', 'stranded wire', null, 'Wire made of many thin copper strands twisted together inside one insulation jacket. It bends easily without breaking.', 'Most panel wiring, and anything that moves or vibrates, such as the wires to a door.', ['solid-wire', 'ferrule', 'conductor']),
  E('solid-wire', 'solid wire', null, 'Wire with one single copper core. It holds its shape but cracks if it is bent back and forth many times.', 'Building wiring in walls, where nothing moves. Rare inside control panels.', ['stranded-wire', 'conductor']),
  E('insulation', 'insulation', null, 'The plastic or rubber jacket around a wire. It does not let current through, so it keeps the copper from touching people or other metal.', 'Prevents shocks and short circuits. Damaged insulation means the wire must be replaced or cut back.', ['conductor', 'temperature-rating', 'short-circuit']),
  E('temperature-rating', 'temperature rating', null, 'The highest temperature a wire\'s insulation can stand all the time, printed on the jacket in degrees Celsius (for example 90 °C).', 'Tells you how hot the wire may run. It is one of the things that set the wire\'s ampacity.', ['insulation', 'ampacity']),
  E('mtw', 'machine tool wire', 'MTW', 'A common type of stranded, insulated wire made for wiring machines and control panels. The type letters are printed on the jacket.', 'A usual choice for the wires inside a control panel. Check the jacket print and your drawing for the type to use.', ['stranded-wire', 'insulation', 'temperature-rating']),
  E('wire-color-code', 'wire color code', null, 'An agreed set of insulation colours that tells you what a wire does, such as power, control or ground.', 'Lets anyone who opens the panel see at a glance which wires are which. Codes vary, so check your site\'s standard.', ['ground', 'neutral', 'control-circuit']),
  E('neutral', 'neutral (grounded conductor)', null, 'The return wire of an AC circuit that is tied to ground back at the source. It carries current, so it is not the same as the ground wire.', 'Completes AC circuits such as 120 V control circuits. In common practice its insulation is white or gray.', ['ground', 'ac', 'wire-color-code']),
  E('wire-stripper', 'wire stripper', null, 'A hand tool that cuts through the insulation and pulls it off the end of a wire, without cutting the copper.', 'Gets the wire end ready for a ferrule or a terminal. The right notch for the gauge keeps the strands from being nicked.', ['insulation', 'ferrule', 'awg']),
  E('ferrule', 'ferrule', null, 'A small metal sleeve, often with a plastic collar, that is squeezed onto the stripped end of a stranded wire.', 'Holds all the strands together so they land fully in the terminal and none stick out.', ['stranded-wire', 'crimp', 'terminal']),
  E('crimp', 'crimp', null, 'To squeeze a metal sleeve or connector onto a wire with a crimp tool until it grips tightly. The squeezed joint is also called a crimp.', 'Fixes a ferrule or connector to a wire. A good crimp passes a firm tug test.', ['ferrule', 'wire-stripper']),
  // ---- lesson 4: terminal blocks and wire numbering ----
  E('field-wiring', 'field wiring', null, 'The wires and cables that run between the panel and the machine or building, such as the cable to a push-button station or a motor. They are installed on site.', 'Field wires land on terminal blocks, so the panel can be built, tested and shipped first, then connected.', ['internal-wiring', 'terminal-block', 'field-device']),
  E('internal-wiring', 'internal wiring', null, 'The wires that stay inside the panel, from one device to another, such as from a fuse to a relay. The panel builder installs them.', 'Kept separate from field wiring, so the field side can be changed without touching the panel builder\'s wiring.', ['field-wiring', 'terminal-block', 'conductor']),
  E('din-rail', 'DIN rail', null, 'A standard metal mounting track, usually 35 mm wide, screwed to the backplate. Parts clip onto it. DIN stands for Deutsches Institut f\u00FCr Normung, the German standards body.', 'Lets you clip terminal blocks, relays and power supplies on in a neat row, and move or add them later.', ['terminal-block', 'end-stop', 'backplate']),
  E('terminal-block', 'terminal block', null, 'A small insulated block that clips onto a DIN rail. A metal bar inside joins a clamp on each side, so a wire landed on one side connects to the wire on the other. A row of them is a terminal strip.', 'The meeting point where field wires connect to internal wires, with a numbered place for every wire.', ['din-rail', 'field-wiring', 'internal-wiring', 'terminal']),
  E('end-stop', 'end stop', null, 'A small clamp that locks onto the DIN rail at each end of a row of terminal blocks.', 'Keeps the terminal blocks pressed together so they cannot slide apart along the rail.', ['din-rail', 'terminal-block']),
  E('ground-terminal-block', 'ground terminal block', null, 'A green-yellow terminal block whose foot connects straight to the metal DIN rail, and so to the backplate and ground.', 'Gives every ground wire its own clamp on the strip. It is used only for ground wires, never for 0 V or the neutral.', ['ground', 'terminal-block', 'din-rail']),
  E('jumper-bar', 'jumper bar', null, 'A short metal comb or bar that pushes into neighbouring terminal blocks and joins them together.', 'Shares one supply, such as 0 V, across several terminals without extra loose wires.', ['terminal-block', 'node']),
  E('node', 'node', null, 'All the points in a circuit that are joined by wire or metal with nothing in between, so they are always at the same voltage.', 'Each node gets one wire number. Measuring between two points on the same node reads about 0 volts.', ['wire-number', 'jumper-bar', 'circuit']),
  E('wire-number', 'wire number', null, 'The label given to a wire on the drawing and on the wire itself. In this course every wire on the same node has the same number.', 'Lets you find any wire on the drawing and in the panel, and tells you which wires are joined.', ['node', 'wire-marker', 'terminal-block']),
  E('wire-marker', 'wire marker', null, 'A printed sleeve or label on each end of a wire that shows its wire number.', 'Lets you read the wire number in the panel without tracing the wire.', ['wire-number', 'ferrule']),
  E('torque', 'torque', null, 'A twisting force, such as how hard a screw is turned. It is measured in newton-metres (N\u00B7m) or pound-inches (lb-in).', 'Each terminal has a tightening torque from its maker. Too little and the wire works loose; too much and the screw, clamp or wire is damaged.', ['torque-screwdriver', 'terminal-block']),
  E('torque-screwdriver', 'torque screwdriver', null, 'A screwdriver that you set to a torque value. It clicks or slips when that value is reached, so it cannot be over-tightened.', 'Tightens terminal screws to the maker\'s value every time, instead of by feel.', ['torque', 'terminal-block']),
  // ---- lesson 5: grounding and bonding ----
  E('fault-current', 'fault current', null, 'The current that flows when something goes wrong, such as a live wire touching metal. Through a good ground path it can be hundreds of amps for a moment.', 'A big fault current is what makes a fuse or breaker open fast and clear the fault.', ['ground-fault', 'fuse', 'fault-path']),
  E('fault-path', 'fault path', null, 'The route fault current takes from the fault back to the source: through the metal, the ground wires and the ground bar. A good one has very low resistance.', 'A low-resistance fault path lets enough current flow to open the fuse quickly.', ['fault-current', 'equipment-grounding-conductor', 'bonding']),
  E('touch-voltage', 'touch voltage', null, 'The voltage between a piece of metal you could touch and the ground you stand on. During a fault it can be dangerous.', 'Bonding keeps it low, and a fast fuse keeps it short.', ['ground-fault', 'bonding']),
  E('equipment-grounding-conductor', 'equipment grounding conductor', 'EGC', 'The protective ground wire that connects the metal parts of equipment back to the ground bar and the source. It is green, green-yellow or bare. Some metal conduits can also do this job.', 'Carries fault current home so the fuse opens. It carries no current in normal use.', ['ground', 'fault-path', 'neutral']),
  E('earth', 'earth', null, 'The ground under your feet, reached by a metal rod or pipe driven into the soil. Earth is a poor conductor compared with copper.', 'Ties the electrical system to the soil to limit surges such as lightning. It is not a path that opens a fuse.', ['ground', 'equipment-grounding-conductor']),
  E('ground-bar', 'ground bar', null, 'A copper or plated bar with screw terminals, bolted to bare metal in the panel. Every ground wire in the panel lands on it.', 'The one meeting point for all the ground wires, so each has a short path back to the incoming ground.', ['ground', 'ground-lug', 'backplate']),
  E('ground-lug', 'ground lug', null, 'A metal connector that clamps a large ground wire and bolts it to a bar, a stud or the enclosure.', 'Lands the incoming ground wire and the bonding jumpers on bare metal.', ['ground-bar', 'star-washer']),
  E('bonding-jumper', 'bonding jumper', null, 'A short wire or strap that joins two metal parts so they stay at the same voltage.', 'Bonds the backplate to the ground bar, or one metal part to the next.', ['bonding', 'ground-strap']),
  E('star-washer', 'star washer', null, 'A washer with sharp teeth around its edge. When the nut is tightened, the teeth bite through paint or a thin coating into bare metal.', 'Makes a reliable metal-to-metal bond where a ground screw meets a painted part.', ['ground-lug', 'bonding']),
  E('ground-strap', 'ground strap', null, 'A flexible braided strap or wire with a lug at each end, fixed from a door to the enclosure body.', 'Bonds a door that moves, because hinges are not a reliable bond.', ['bonding-jumper', 'enclosure']),
  E('grounded-control-circuit', 'grounded control circuit', null, 'A control circuit with one side of its supply bonded to ground: on a control transformer that is X2, the side that goes straight to the coils. The fuse and the switches go on the other side, X1.', 'Makes a ground fault blow the control fuse and stop the machine, instead of starting it by itself.', ['control-transformer', 'secondary', 'ground-fault']),
];

// Merge in the wording shared with the Ladder Logic course. Entries whose id exists there get:
//   expand / aka     always taken from the ladder glossary
//   def              word for word when the ladder entry is mode 'same' (adapted entries keep our own def)
//   ladder           deep link to the same term in the ladder course: <base>#glossary/<id>
// Deep link to a term in THIS course (same shape as the ladder course: <base>#glossary/<id>).
export const CABINET_BASE = 'https://snydergj.github.io/control-cabinet-trainer/';
export const cabinetUrl = (id) => CABINET_BASE + '#glossary/' + id;
// Which registry symbol (src/content/symbols.js) each glossary entry shows. Shared ids with the Ladder course are kept:
// no/pb -> PB_NO, nc -> PB_NC, lamp -> LAMP, motor -> MOTOR.
export const SYMBOL_FOR = {
  'no-contact': 'CONTACT_NO', 'nc-contact': 'CONTACT_NC', coil: 'COIL', 'pb-no': 'PB_NO', 'pb-nc': 'PB_NC', fuse: 'FUSE', ol: 'OVERLOAD', motor: 'MOTOR',
  disconnect: 'DISCONNECT', contactor: 'CONTACTOR_POLES', 'control-transformer': 'TRANSFORMER', ground: 'GROUND', 'e-stop': 'ESTOP', lamp: 'LAMP',
  no: 'PB_NO', nc: 'PB_NC', resistor: 'RESISTOR', battery: 'DC_SOURCE', pb: 'PB_NO', contact: 'CONTACT_NO', 'auxiliary-contact': 'CONTACT_NO', pole: 'CONTACT_NO',
  'terminal-block': 'TERMINAL', 'ground-terminal-block': 'GROUND',
};
export const GLOSSARY = BASE.map((g) => {
  const s = LADDER_SHARED[g.id];
  const out = { ...g, url: cabinetUrl(g.id), expand: g.expand || null, aka: g.aka || [], shared: null, ladder: null, symbol: SYMBOL_FOR[g.id] || null };
  if (s) {
    out.expand = s.expand; out.aka = s.aka; out.shared = s.mode; out.ladder = ladderUrl(g.id);
    if (s.mode === 'same') out.def = s.def;
  }
  return out;
});
