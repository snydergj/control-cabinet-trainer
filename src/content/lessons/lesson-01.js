// Lesson 1: The motor starter, one part at a time.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.

import { CORE_SYMBOLS } from '../symbols.js';

const P = 'power', C = 'control';
// Diagram helpers (data only). Coordinates are in a 780 x 420 drawing.
const line = (pts, kind = P, extra = {}) => ({ t: 'line', pts, kind, ...extra });
const sym = (name, x, y, o = {}) => ({ t: 'sym', name, x, y, ...o });
const dot = (x, y, kind = P) => ({ t: 'dot', x, y, kind });
const wno = (x, y, text) => ({ t: 'wno', x, y, text }); // node-based wire number: one per node, written at every end of that wire

const lesson = {
  id: 'lesson-01',
  number: 1,
  title: 'The motor starter, one part at a time',
  summary: 'Start from zero: voltage, current and three-phase, then follow the power from the wall to a 5 HP motor and learn what every part does.',
  level: 'Beginner',
  minutes: 45,
  standards: ['UL 508A', 'NEC'],
  build: { scenario: 'm1' },
  // Style guide: 12-20 slides per lesson. Lesson 1 has 26 because it also teaches the whole symbol set and the basics
  // (voltage, AC/DC, three-phase) before the first part. Later lessons stay within 20. tests/content.test.mjs allows the exception.
  lengthException: 'Lesson 1 carries the symbol teaching and the electricity basics.',
  seeAlso: [
    { kind: 'program', course: 'ladder', lesson: 5, title: 'Start/Stop with a seal-in', why: 'The same seal-in circuit, written as a PLC program.' },
    { kind: 'wire', course: 'cabinet', lesson: 6, title: 'Pushbuttons, selector switches and pilot lights', why: 'Wire the operator devices you met here.' },
    { kind: 'device', course: 'automation', lesson: '1.1', title: 'Push buttons and selector switches', why: 'How these devices are built and chosen.' },
  ],

  diagram: {
    width: 780, height: 420,
    layers: [
      { id: 'supply', items: [sym('supply', 70, 28, { label: 'X0', sub: '480 V supply', lx: 52, ly: 2 })] },
      { id: 'disconnect', items: [line([[70, 36], [70, 54]]), sym('disconnect', 70, 80, { label: 'Q1', sub: 'Disconnect', lx: 50, ly: -4 })] },
      { id: 'fuses', items: [line([[70, 106], [70, 114]]), sym('fuse', 70, 140, { label: 'F1-F3', sub: 'Branch fuses', lx: 22, ly: -4 })] },
      { id: 'contactor', items: [line([[70, 166], [70, 189]]), sym('contactor-poles', 70, 215, { label: 'K1', sub: 'Contactor poles', lx: 44, ly: -4 })] },
      { id: 'overload', items: [line([[70, 241], [70, 259]]), sym('overload', 70, 285, { label: 'OL1', sub: 'Overload relay', lx: 24, ly: -4 })] },
      { id: 'motor', items: [line([[70, 311], [70, 341]]), sym('motor', 70, 365, { label: 'M1', sub: '5 HP motor', lx: 34, ly: -2 })] },
      { id: 'pe', items: [line([[30, 28], [12, 28], [12, 365], [46, 365]], 'pe', { dash: true }), sym('ground', 12, 200, { label: 'PE', lx: 12, ly: 4 })] },
      { id: 'transformer', items: [dot(70, 178), line([[70, 178], [280, 178]]), sym('transformer', 310, 178, { label: 'T1', sub: '480 V in, 120 V out', lx: 30, ly: 44, anchor: 'end' })] },
      { id: 'pfuses', items: [sym('fuse', 225, 178, { rot: -90, label: 'F4-F5', lx: 0, ly: -22, anchor: 'middle' })] },
      { id: 'sfuse', items: [line([[340, 162], [358, 162]], C), sym('fuse', 384, 162, { rot: -90, kind: C, label: 'F6', lx: 0, ly: -22, anchor: 'middle' }), line([[410, 162], [430, 162], [430, 300]], C)] },
      { id: 'estop', items: [wno(439, 224, '1'), line([[430, 230], [448, 230]], C), sym('estop', 470, 230, { rot: -90, label: 'S1', sub: 'E-stop', lx: 0, ly: -36, anchor: 'middle' })] },
      { id: 'stop', items: [wno(497, 224, '2'), line([[492, 230], [502, 230]], C), sym('push-stop', 524, 230, { rot: -90, label: 'S2', sub: 'Stop', lx: 0, ly: -36, anchor: 'middle' })] },
      { id: 'start', items: [wno(551, 224, '3'), line([[546, 230], [556, 230]], C), sym('push-start', 578, 230, { rot: -90, label: 'S3', sub: 'Start', lx: 0, ly: -36, anchor: 'middle' })] },
      { id: 'coil', items: [wno(607, 224, '4'), wno(663, 224, '5'), line([[600, 230], [614, 230]], C), sym('coil', 636, 230, { rot: -90, kind: C, inner: 'K1', label: 'Coil', lx: 0, ly: -36, anchor: 'middle' }), line([[658, 230], [668, 230]], C), sym('nc-contact', 690, 230, { rot: -90, kind: C, label: 'OL1', sub: 'OL contact 95/96', lx: 0, ly: -36, anchor: 'middle' }), line([[712, 230], [740, 230], [740, 360], [360, 360], [360, 194], [340, 194]], C), { t: 'text', x: 750, y: 300, text: 'X2', anchor: 'start', kind: C }, { t: 'text', x: 412, y: 316, text: 'X1', anchor: 'end', kind: C }] },
      { id: 'sealin', items: [dot(546, 230, C), line([[546, 230], [546, 290], [556, 290]], C), sym('no-contact', 578, 290, { rot: -90, kind: C, label: 'K1', sub: 'aux 13/14 (seal-in)', lx: 0, ly: 30, anchor: 'middle' }), line([[600, 290], [612, 290], [612, 230]], C), dot(612, 230, C)] },
    ],
  },

  slides: [
    // =========================== INTRO ===========================
    {
      id: 'welcome', type: 'intro', widget: { tryIt: ['Tap any part of the drawing to read what it is.', 'Tap three different parts to finish the challenge.'], type: 'explorer', caption: 'This is the whole circuit we will build. Tap any part of the drawing to see what it is. Each slide adds one part, in the order the power flows.', challenge: { need: ['explored'], text: 'Tap three different parts of the drawing.', doneText: 'Nice. You will meet every one of these, one at a time.' } }, short: 'Welcome', trail: false, title: 'Welcome: what you will learn', layer: 14, highlight: 'none',
      body: [
        'In this lesson you will learn how a machine turns a **small button press** into a **big motor starting**. We will do it one part at a time, in the same order the electricity flows.',
        'The finished circuit starts and stops a 5 [[horsepower]] motor. It has two halves: a [[power-circuit]] that carries the big current, and a [[control-circuit]] that decides when to turn it on.',
        'Do not worry if the words are new. Every term is explained the first time you see it, and you can tap any underlined word to read its meaning.',
      ],
      bullets: [
        'The drawing on the right is the whole circuit. Each slide adds one more part to it.',
        'At the end you will wire this circuit yourself on a virtual panel.',
      ],
      remember: 'Rules come from the [[ul-508a]] standard, with the [[nec]] where needed. We name sections only; always read the real documents for your job.',
    },
    {
      id: 'v-i-r', type: 'intro', calc: 'ohms', widget: { type: 'flow', caption: 'Slide the push (voltage) and the squeeze (resistance) and watch how much flows (current).', tryIt: ['Turn the push up: more current flows and the lamp gets brighter.', 'Turn the squeeze up: less current flows.'], challenge: { need: ['volts', 'ohms'], text: 'Change both the push and the squeeze.', doneText: 'That is the whole idea: more push means more flow, more squeeze means less flow.' } }, short: 'Volts & amps', trail: false, title: 'Voltage, current and resistance',
      body: [
        'Think of electricity like water in a pipe. [[voltage]] is the pressure pushing the water. [[current]] is how much water flows past each second. [[resistance]] is anything that squeezes the pipe and makes it harder to flow.',
        'Electricity only flows in a [[circuit]], which is a complete loop. It starts at a [[source]], travels along a [[conductor]] (a wire) to a [[load]] that does the work, and returns to the source.',
      ],
      bullets: [
        'Voltage is measured in volts (V). Our power circuit is 480 V; our control circuit is 120 V.',
        'Current is measured in amps (A). A 5 HP motor draws a bit over 7 A when running.',
        'More current means more heat in the wire. That is why wire and protection are chosen by amps.',
      ],
      remember: 'No loop, no flow. A switch simply opens or closes the loop.',
    },
    {
      id: 'ac-dc', type: 'intro', widget: { tryIt: ['Switch between AC and DC and watch the wave.', 'Try both to finish the challenge.'], type: 'acdc', caption: 'Switch between AC and DC and watch what the voltage does over time.', challenge: { need: ['ac', 'dc'], text: 'Look at both AC and DC.', doneText: 'AC swings back and forth. DC pushes one way.' } }, short: 'AC vs DC', trail: false, title: 'AC and DC',
      body: [
        '[[dc]] flows one way only, like a battery. It is used for electronics, sensors and controllers, often at 24 V.',
        '[[ac]] swings back and forth, 60 times every second in North America. Wall power and big motors use AC, because it is easy to change the voltage with a transformer.',
      ],
      bullets: [
        'Everything in this lesson is AC.',
        'Later lessons add 24 V DC for controllers and sensors.',
      ],
      remember: 'Always check whether a part is AC or DC. A part built for one can be damaged by the other.',
    },
    {
      id: 'three-phase', type: 'intro', widget: { type: 'phases', caption: 'Three waves, each a third of a cycle apart, feed one motor.', tryIt: ['Swap two wires: the motor spins the other way.', 'Lose one phase: the motor hums, runs weak and gets hot.'], challenge: { need: ['swap', 'lose'], text: 'Try swapping two wires, then losing one phase.', doneText: 'Order matters, and all three wires must be there.' } }, short: 'Three-phase', trail: false, title: 'Three-phase power and L1, L2, L3',
      body: [
        'Factories use [[three-phase]] power. Instead of one AC supply there are three, each one third of a cycle behind the last. Each one is called a [[phase]].',
        'The three live wires are named [[line-conductor|L1, L2 and L3]]. They are not a hot and a neutral. All three are live, and a three-phase motor needs all three connected.',
      ],
      bullets: [
        'Our supply is 480 V between any two of the three wires.',
        'Keep the order: L1 goes to L1, L2 to L2, L3 to L3 through every part.',
        'Swapping two phases makes the motor spin the other way.',
      ],
      remember: 'Three wires in, three wires out. If one is missing, the motor will not run well and can overheat.',
    },
    {
      id: 'two-circuits', type: 'intro', widget: { type: 'rungs', caption: 'The small 120 V circuit on top decides. The big circuit below it does the work.', rungs: [{ logic: ['NO:RUN_PB'], coil: 'K1', label: '120 V coil' }], devices: [{ tag: 'RUN_PB', desig: 'S1', label: 'BUTTON', kind: 'pb', wiring: 'NO', color: 'green' }], outputs: [{ coil: 'K1', label: '480 V motor', show: 'motor', onText: 'RUNNING', offText: 'STOPPED' }], tryIt: ['Hold the button: a tiny current in the control circuit switches on the big motor.', 'Let go: the motor stops again.'], challenge: { need: ['on:K1', 'off:K1'], text: 'Hold the button, then let go.', doneText: 'A small, safe circuit controls a big, dangerous one.' } }, short: 'Two circuits', trail: false, title: 'Two circuits: power and control',
      body: [
        'A motor starter has two circuits. The [[power-circuit]] feeds the motor: heavy wire, 480 V, large current.',
        'The [[control-circuit]] is the brain: small wire, 120 V, tiny current. Buttons in the control circuit decide when the power circuit switches on.',
        'This is much safer than running a 480 V cable to the Start button.',
        'The buttons are [[input|inputs]] to the control circuit and the coil is an [[output]]. On a [[plc]] machine they connect to the controller\'s [[io]] terminals. This course wires the control circuit by hand first, so you know exactly what a PLC replaces.',
      ],
      bullets: [
        'To [[energized|energize]] something means to put voltage on it so it turns on.',
        'To [[energized|de-energize]] it means to take the voltage off.',
      ],
      remember: 'Small circuit controls big circuit. The two meet at the contactor, which you will meet soon.',
    },
    {
      id: 'no-nc', type: 'intro', widget: { type: 'rungs', caption: 'Two buttons, two lamps. One is NO, one is NC. Press each and compare.', rungs: [{ logic: ['NO:GREEN_PB'], coil: 'LAMP_A', desig: 'H1', label: 'lamp A' }, { logic: ['NC:RED_PB'], coil: 'LAMP_B', desig: 'H2', label: 'lamp B' }], devices: [{ tag: 'GREEN_PB', desig: 'S1', label: 'GREEN', kind: 'pb', wiring: 'NO', color: 'green' }, { tag: 'RED_PB', desig: 'S2', label: 'RED', kind: 'pb', wiring: 'NC', color: 'red' }], outputs: [{ coil: 'LAMP_A', label: 'Lamp A (NO button)', show: 'lamp' }, { coil: 'LAMP_B', label: 'Lamp B (NC button)', show: 'lamp' }], tryIt: ['At rest, lamp B is already on: the NC contact is closed.', 'Press the red button: lamp B goes out. Press the green one: lamp A comes on.'], challenge: { need: ['press:GREEN_PB', 'press:RED_PB'], text: 'Press both buttons.', doneText: 'NO closes when pressed. NC opens when pressed.' } }, short: 'NO vs NC', trail: false, title: 'Switches, contacts and NO / NC',
      body: [
        'Every switch, button and relay works with [[contact|contacts]], two metal surfaces that touch (current flows) or separate (current stops).',
        'A [[no]] contact is open at rest and closes when pressed. A [[nc]] contact is closed at rest and opens when pressed. "Rest" (the [[normally|normal]] state) means nothing is pressed and nothing is powered.',
        'A [[pb]] holds one or more contacts. A [[relay]] is a switch that is moved by electricity instead of by a finger.',
        'Buttons, switches and lamps out on the machine are [[field-device|field devices]]. A [[lamp|pilot light]] is a small panel lamp that shows a status, like green for running.',
      ],
      bullets: [
        'Parts in a row, one after another, are in [[series]]. If any one opens, the whole path stops.',
        'Parts side by side are in [[parallel]]. If either one closes, current can flow.',
      ],
      remember: 'Start is NO (press to run). Stop is NC (press to break the path).',
    },
    {
      id: 'faults', type: 'intro', widget: { tryIt: ['Press each fault button and see which part reacts.', 'Try all four faults to finish.'], type: 'faults', caption: 'Pick a fault and see which part protects you.', challenge: { need: ['short', 'overload', 'ground', 'open'], text: 'Look at all four faults.', doneText: 'Every fault has a part whose job is to deal with it.' } }, short: 'Faults', trail: false, title: 'What can go wrong',
      body: [
        'Any current higher than a wire or device can handle is an [[overcurrent]]. There are three kinds you must know.',
        'A [[short-circuit]] is a wire touching another wire with nothing in between, so current is huge for a split second. An [[overload]] is a motor working too hard for too long, with only a modest extra current. A [[ground-fault]] is a live wire touching grounded metal.',
      ],
      bullets: [
        'A short circuit needs a very fast device: a fuse.',
        'An overload is slow and needs a heat-sensing device: an overload relay.',
        'A ground fault is why metal parts are connected to ground.',
      ],
      remember: 'Different problems need different protection. No one part does all three jobs.',
    },
    {
      id: 'rulebooks', type: 'intro', short: 'Rulebooks', trail: false, title: 'Where the rules come from', 
      body: [
        'Control panels in North America are built to the [[ul-508a]] safety standard. Installations also follow the [[nec]], a set of electrical rules for the United States.',
        'These standards are long and technical. In this course we only point you to the **section number** so you know where to look. We never copy their text, and the numbers are for learning, not for design work.',
      ],
      bullets: [
        'Look for "UL 508A Section 30" or "NEC 430.52" in a slide\'s reference line.',
        'Rules change between editions. Check the edition your site or customer requires.',
      ],
      remember: 'This course is training only. It is not a design tool and not a certification.',
    },
    {
      id: 'symbols-intro', type: 'intro', widget: { type: 'symbolguide', symbols: CORE_SYMBOLS, caption: 'Eight symbols do most of the work in a motor starter drawing. Tap each one to read what it is.', tryIt: ['Tap a symbol to read its name, its meaning and how to spot it.', 'Not sure what you already know? Press the warm-up button first: it hides the names so you can guess. Nothing is scored.'], challenge: { need: ['all-seen'], text: 'Open all eight symbols.', doneText: 'That is the whole set. The next slide checks them, so look once more at the pairs that look alike.' } }, short: 'Symbols', trail: false, title: 'Meet the core symbols',
      body: [
        'Electricians draw each part as a [[symbol]], the way a map uses icons. You will see eight of them again and again: the [[no-contact|NO contact]], the [[nc-contact|NC contact]], the [[coil]], the [[pb-no|NO pushbutton]], the [[pb-nc|NC pushbutton]], the [[fuse]], the [[ol|overload relay]] and the [[motor]].',
        'Every part also has a [[device-tag]]: one letter plus a number, such as Q1, F1, K1, S1 or M1. The letter says what it is. The number tells similar parts apart. The overload relay is the one two-letter tag, OL1.',
      ],
      bullets: [
        'A contact is two bars with a gap. A slanted line across them means normally closed (NC).',
        'Every symbol is drawn at rest: nothing pressed, nothing powered.',
        'A [[one-line-diagram]] draws the three power wires as one line. A [[ladder-diagram]] draws the control circuit as numbered rungs between two vertical rails.',
        'Each connection point on a part is a [[terminal]]. Each wire number belongs to a point where wires join, and the same number is written at both ends of that wire.',
        'On this lesson\'s drawings power is white, control is violet and ground is dashed green. Red is kept for stop and fault only. The part just added glows cyan.',
      ],
      remember: 'The tag on the drawing matches the label on the part in the panel, and the wire number on the drawing matches the label on the wire.',
    },
    {
      id: 'symbol-check', type: 'intro', widget: { type: 'symbols', caption: 'Now check yourself. Tap the symbol that matches each name.', ask: [{ symbol: 'FUSE', name: 'a fuse' }, { symbol: 'PB_NC', name: 'a normally closed (NC) pushbutton' }, { symbol: 'COIL', name: 'a coil' }, { symbol: 'MOTOR', name: 'a motor' }, { symbol: 'CONTACT_NO', name: 'a normally open (NO) contact' }, { symbol: 'OVERLOAD', name: 'an overload relay' }, { symbol: 'PB_NO', name: 'a normally open (NO) pushbutton' }, { symbol: 'CONTACT_NC', name: 'a normally closed (NC) contact' }], choices: CORE_SYMBOLS, tryIt: ['Read the name, then tap the matching symbol.', 'A wrong tap tells you what you picked. If you are guessing, go back one slide and open the symbols again.'], challenge: { need: ['solved'], text: 'Find all eight symbols.', doneText: 'You can now read the core symbols in the drawing.' } }, short: 'Symbol check', trail: false, title: 'Symbol check: find each one',
      body: [
        'This is practice, not the Quiz. It only asks about the eight symbols from the last slide, so nothing here should be a guess.',
        'The pairs that look alike are the NO and NC contacts (the slash), and the contact and the pushbutton (the push stem).',
      ],
      bullets: [
        'Look for the slash to tell NC from NO.',
        'Look for the push stem to tell a pushbutton from a plain contact.',
      ],
      remember: 'You will read these symbols on every slide from here on. The drawing on the right gets one new part per slide.',
    },

    // =========================== POWER PATH ===========================
    {
      id: 'supply', type: 'component', widget: { type: 'probes', caption: 'Pretend you hold a meter. Tap two terminals to measure between them.', tryIt: ['Tap L1, then L2: that is the full 480 V.', 'Tap a line, then PE: that is still a lot of voltage.'], challenge: { need: ['ll', 'lpe'], text: 'Measure between two lines, then between a line and PE.', doneText: 'Every one of those wires is dangerous. Always test before you touch.' } }, short: 'Supply', section: 'power', title: 'Incoming supply', tag: 'X0', symbol: 'supply', layer: 0,
      what: 'This is where power enters the panel. A [[feeder]] cable brings the [[supply]]: three live wires named L1, L2 and L3, plus a [[ground|ground wire]].',
      usedFor: 'The supply is the [[source]] for everything else. Every slide from here follows its power down the page.',
      analogy: "It is like the water main under the street: always full of pressure, whether or not anyone opens a tap.",
      terminals: [
        { label: 'L1, L2, L3', meaning: 'The three live [[line-conductor|line conductors]]. 480 V between any two.' },
        { label: 'PE', meaning: 'Protective earth, the safety ground wire. Never carries current when everything is healthy.' },
      ],
      dos: ['Treat L1, L2 and L3 as live all the time.', 'Confirm the supply voltage matches the equipment before wiring.'],
      donts: ['Do not assume the supply is off. Check it with a meter.', 'Do not mix up L1, L2 and L3 as you go down the panel.'],
      note: 'Real panels have a label that states the supply voltage and the number of phases. Read it before you wire anything. Voltages differ between plants and countries.',
      remember: 'Everything below this part is live until the disconnect is opened.',
      refs: ['NEC 430.6'],
    },
    {
      id: 'disconnect', type: 'component', widget: { type: 'powerpath', parts: ['supply', 'disconnect'], controls: ['disc', 'loto'], caption: 'Flip the handle and watch the power below it.', tryIt: ['Switch it OFF: the wires below go dead, but the wires above stay live.', 'Press Lock it out to put your own lock on. It cannot be switched back on while locked.'], challenge: { need: ['disc-off', 'locked'], text: 'Switch it off, then lock it out.', doneText: 'The handle only cuts what is below it. Lock out, then test, before you work.' } }, short: 'Disconnect', section: 'power', title: 'Disconnect switch', abbr: 'Q', tag: 'Q1', symbol: 'disconnect', layer: 1,
      what: 'A [[disconnect]] is a big handle switch that cuts all three phases at once. It has a line side (power comes in at the top) and a load side (power leaves at the bottom).',
      usedFor: 'It is the main off switch for the panel and the place you do [[lockout-tagout]]: switch off, put your own padlock and tag on the handle, and test that the power is really gone before touching anything.',
      analogy: 'Think of the main water shut-off valve for a building.',
      terminals: [
        { label: 'L1, L2, L3 (top)', meaning: 'Line side. Power comes in here from the supply. These terminals stay live even when the handle is off.' },
        { label: 'T1, T2, T3 (bottom)', meaning: 'Load side. Power goes out here to the rest of the circuit, only when the handle is on.' },
      ],
      dos: ['Switch it off, lock it out and test before working inside.', 'Use a disconnect rated for the motor, with room to spare.'],
      donts: ['Do not trust the handle alone. The line side stays live.', 'Do not remove someone else\'s lock.'],
      note: "Many sites require a personal padlock on every disconnect before anyone works inside. Follow your site's lockout rules; this slide only shows the idea.",
      remember: 'Off at the handle still leaves the top terminals live.',
      refs: ['UL 508A Section 30', 'NEC 430.102'],
    },
    {
      id: 'fuses', type: 'component', widget: { type: 'powerpath', parts: ['supply', 'disconnect', 'fuses'], controls: ['blow'], caption: 'Click a fuse to blow it, and see what loses power.', tryIt: ['Blow one fuse: that wire goes dead below it. The other two stay live.', 'Click it again to fit a new one.'], challenge: { need: ['blown', 'replace'], text: 'Blow a fuse, then replace it.', doneText: 'A fuse opens one wire only. That is why a motor can lose one phase.' } }, short: 'Fuses', section: 'power', title: 'Branch fuses', abbr: 'F', tag: 'F1, F2, F3', symbol: 'fuse', layer: 2,
      what: 'A [[fuse]] has a thin metal link inside. If too much current flows, the link melts and the circuit opens. We use three, one per phase. They protect the [[branch-circuit]], which is the wiring from here to the motor.',
      usedFor: 'Fuses stop a [[short-circuit]] almost instantly, before the wires overheat or something catches fire. Motor circuits use [[time-delay-fuse|time-delay fuses]], which ignore the short surge when a motor starts but still open on a real short.',
      analogy: 'It works like the breaker in your house, but it is used once and then replaced.',
      terminals: [
        { label: 'L1, L2, L3 (top)', meaning: 'Power in from the disconnect.' },
        { label: 'T1, T2, T3 (bottom)', meaning: 'Power out toward the contactor.' },
      ],
      dos: ['Match the fuse size and type to the motor.', 'Replace a blown fuse with the same type and rating, after finding out why it blew.'],
      donts: ['Never put in a bigger fuse because it keeps blowing.', 'Never bridge a fuse with a wire.'],
      note: 'Real fuse sizes come from tables in the codes and from the ratings of the equipment. Never pick a size by guessing; look it up for the job.',
      remember: 'Fuses are for short circuits. They are too slow to notice an overload.',
      refs: ['UL 508A Section 31', 'NEC 430.52'],
    },
    {
      id: 'contactor', type: 'component', widget: { type: 'powerpath', parts: ['supply', 'disconnect', 'fuses', 'contactor', 'motor'], controls: ['coil'], caption: 'The small coil is the muscle behind the three big switches.', tryIt: ['Hold the button: 120 V reaches the coil and all three poles close at the same moment.', 'Let go: the poles spring open and the motor stops.'], challenge: { need: ['closed', 'running'], text: 'Energize the coil and get the motor running.', doneText: 'One small signal switched three big wires at once.' } }, short: 'Contactor', section: 'power', title: 'Contactor (power poles)', abbr: 'K', tag: 'K1', symbol: 'contactor-poles', layer: 3,
      what: 'A [[contactor]] is a heavy-duty relay that is the motor\'s on/off switch. It has three [[pole|poles]], one per phase, plus a [[coil]]. When the coil is energized, a magnet pulls all three poles closed together.',
      usedFor: 'It lets the small control circuit switch the big motor current. On this slide we draw only the poles. The coil and its small extra [[auxiliary-contact]] come later in the control section.',
      analogy: 'It is a remote-controlled light switch for the motor.',
      terminals: [
        { label: 'L1, L2, L3 (top)', meaning: 'Power in from the fuses.' },
        { label: 'T1, T2, T3 (bottom)', meaning: 'Power out toward the overload relay and motor.' },
        { label: 'A1, A2', meaning: 'The coil terminals (used in the control circuit).' },
        { label: '13, 14', meaning: 'The auxiliary contact terminals (used for the seal-in).' },
      ],
      dos: ['Read the coil voltage on the label before wiring (this one is 120 V AC).', 'Keep L1 to T1, L2 to T2, L3 to T3.'],
      donts: ['Do not treat a contactor as protection. It only switches.', 'Do not put a 24 V DC coil on a 120 V AC supply.'],
      note: 'Contactors are rated for a largest motor size, and the coil voltage differs between models. Check the label on the real device.',
      brands: 'a magnetic contactor, a power contactor or, when an overload relay is attached, a motor starter.',
      remember: 'The coil voltage is part of the part number. The same-looking contactor comes in several coil voltages.',
      refs: ['UL 508A Section 33'],
    },
    {
      id: 'overload', type: 'component', widget: { type: 'powerpath', parts: ['supply', 'disconnect', 'fuses', 'contactor', 'overload', 'motor'], controls: ['coiltoggle', 'jam', 'reset'], caption: 'Run the motor, then make it work too hard.', tryIt: ['Switch the coil on so the motor runs.', 'Jam the load and watch the heat bar climb. At the top the overload trips and its 95–96 contact opens the coil circuit.', 'Wait for it to cool, then reset it.'], challenge: { need: ['running', 'jam', 'tripped', 'reset'], text: 'Run, jam, trip, then reset.', doneText: 'The overload cut the coil circuit and the motor stopped. It never needed a fuse to blow.' } }, short: 'Overload', section: 'power', title: 'Overload relay', abbr: 'OL', tag: 'OL1', symbol: 'overload', layer: 4,
      what: 'An [[ol]] measures the current to the motor with a small heater in each phase. If the current stays too high for too long, it heats up and opens a small contact. We say it has [[trip|tripped]].',
      usedFor: 'It protects the motor from an [[overload]], for example a jammed conveyor or too heavy a load. It is set to the motor\'s [[full-load-amps]], which you read from the [[nameplate]].',
      analogy: 'It is like a smoke detector for motor heat, not a hammer for sudden bangs.',
      terminals: [
        { label: 'L1, L2, L3 (top)', meaning: 'Motor current in from the contactor.' },
        { label: 'T1, T2, T3 (bottom)', meaning: 'Motor current out to the motor.' },
        { label: '95, 96', meaning: 'A [[nc]] contact that opens on a trip. It goes in the coil circuit.' },
        { label: '97, 98', meaning: 'A [[no]] contact that closes on a trip, often used for an alarm light.' },
      ],
      dos: ['Set the dial from the motor nameplate.', 'Wire the 95/96 contact into the coil circuit so a trip stops the motor.'],
      donts: ['Do not set it to its highest value "just to stop tripping".', 'Do not skip it: a contactor alone will not protect a motor.'],
      note: "Many overload relays have a dial that you set to the motor's nameplate current. The right setting comes from the nameplate, not from this course.",
      brands: 'a thermal overload, a motor protection relay or an electronic overload relay.',
      remember: 'The overload relay does not cut motor power itself. It opens 95/96, which drops the contactor.',
      refs: ['UL 508A Section 34', 'NEC 430.32'],
    },
    {
      id: 'motor', type: 'component', widget: { type: 'powerpath', parts: ['supply', 'disconnect', 'fuses', 'contactor', 'overload', 'motor'], controls: ['coiltoggle', 'swap', 'blow'], caption: 'The end of the power path. See what the motor does when the wires change.', tryIt: ['Run the motor, then swap two wires: it spins the other way.', 'Blow one fuse while it runs: it goes down to two phases and hums.'], challenge: { need: ['running', 'swap', 'single-phase'], text: 'Run it, swap two wires, then lose a phase.', doneText: 'Phase order sets the direction. Losing one phase cooks a motor.' } }, short: 'Motor', section: 'power', title: 'Motor', abbr: 'M', tag: 'M1', symbol: 'motor', layer: 5,
      what: 'A [[motor]] turns electricity into rotation. Ours is a 5 [[horsepower]] (HP), 480 V, three-phase motor. It is the [[load]] at the end of the power path.',
      usedFor: 'It drives the machine: a pump, fan or conveyor. Its [[nameplate]] lists the voltage, [[full-load-amps]] (FLA) and other ratings. Ours is about 7 A.',
      analogy: "It works like a water wheel: the flow of current turns the shaft.",
      terminals: [
        { label: 'T1, T2, T3', meaning: 'The three power leads, wired to the overload relay\'s T1, T2, T3.' },
        { label: 'PE', meaning: 'The ground connection on the motor frame.' },
      ],
      dos: ['Read the nameplate before choosing protection.', 'Connect the frame to PE.'],
      donts: ['Do not wire a motor to the wrong voltage.', 'Do not leave the ground off "because it runs fine".'],
      note: 'Every motor has a nameplate that lists its voltage, full-load current and horsepower. Always read the nameplate on the actual motor.',
      remember: 'Table values size the wiring and fuses. The nameplate sets the overload.',
      refs: ['NEC 430.6', 'NEC Table 430.250'],
    },
    {
      id: 'pe', type: 'component', widget: { type: 'ground', caption: 'A live wire touches the metal motor frame. Does the ground wire make a difference?', tryIt: ['With the ground wire connected, press Insulation fails: the fuse blows and the frame stays safe.', 'Remove the ground wire and try again. Then hold the frame.'], challenge: { need: ['grounded-fault', 'ungrounded-fault'], text: 'Cause a fault with and without the ground wire.', doneText: 'The ground wire turns a hidden shock hazard into a blown fuse.' } }, short: 'Ground', section: 'power', title: 'Ground and bonding', abbr: 'PE', tag: 'PE', symbol: 'ground', layer: 6,
      what: '[[ground|Ground (PE)]] is the safety wire, green or green/yellow. [[bonding]] means joining all the metal parts (the [[enclosure]], the [[backplate]] and the motor frame) together and to ground.',
      usedFor: 'If a live wire ever touches metal, that is a [[ground-fault]]. A good ground gives the current an easy path home, so a fuse opens instead of the metal staying live for someone to touch.',
      analogy: "Think of the ground wire as a floor drain: if something spills, it has an easy way out instead of flooding the room.",
      terminals: [
        { label: 'PE (supply)', meaning: 'The incoming ground, landed on the ground bar.' },
        { label: 'PE (motor)', meaning: 'A ground wire to the motor frame.' },
        { label: 'Backplate stud', meaning: 'A bonding point so the mounting plate is grounded.' },
      ],
      dos: ['Land every ground on the ground bar, one wire per terminal.', 'Bond the backplate, enclosure and motor.'],
      donts: ['Never remove or bypass a ground.', 'Do not use the ground wire to carry normal current.'],
      note: 'Real installations bond the metal frame of every part to the ground system. Do not trust a drawing alone; test the connection with the right instrument.',
      remember: 'Missing ground is one of the first things an inspector looks for.',
      refs: ['UL 508A Sections 14, 24', 'NEC 250.118'],
    },

    // =========================== CONTROL PATH ===========================
    {
      id: 'transformer', type: 'component', widget: { type: 'transformer', caption: 'The transformer is wired for 480 V in. The jumpers decide what comes out.', tryIt: ['Right taps: 120 V out, and the 120 V coil is happy.', 'Wrong taps: 240 V out, and the coil burns.'], challenge: { need: ['wrong'], text: 'Wire it wrong on purpose and look at the coil.', doneText: 'Taps are a real-world mistake. Always check them before you power up.' } }, short: 'Transformer', section: 'control', title: 'Control transformer', abbr: 'T', tag: 'T1', symbol: 'transformer', layer: 7,
      what: 'A [[control-transformer]] steps 480 V down to 120 V for the [[control-circuit]]. The [[primary]] side (H1 to H4) takes the 480 V in. The [[secondary]] side (X1 and X2) gives 120 V out.',
      usedFor: 'It gives the buttons and the coil a lower, safer voltage. Its size is given in [[volt-amp|volt-amps]] (VA), which tells you how much it can power. Ours is 100 VA, plenty for one coil.',
      analogy: 'Like a phone charger brick, it takes high voltage in and gives lower voltage out.',
      terminals: [
        { label: 'H1, H2, H3, H4', meaning: 'Primary terminals. For 480 V, connect line to H1 and H4, and add a [[tap-jumper]] between H2 and H3.' },
        { label: 'X1', meaning: 'Secondary hot side (120 V). It feeds the control circuit.' },
        { label: 'X2', meaning: 'Secondary return side. It is connected to ground.' },
      ],
      dos: ['Check the tap-jumper diagram on the transformer for your input voltage.', 'Connect X2 to ground.'],
      donts: ['Do not apply 480 V with the 240 V jumpers: the output will be too high.', 'Do not overload it with too many coils or lamps.'],
      note: 'Control transformers have taps for different supply voltages and a size rating in volt-amps. The label on the real transformer shows how to jumper it.',
      remember: 'The drawing shows the input as one line, but it really connects to two of the three phases.',
      refs: ['UL 508A Section 16', 'NEC 450.3(B)'],
    },
    {
      id: 'tfuses', type: 'component', widget: { type: 'shortfuse', caption: 'A short circuit on the 120 V wiring, with and without a fuse.', tryIt: ['With the fuse fitted, short the wiring: the fuse blows at once.', 'Take the fuse out and short it again.'], challenge: { need: ['fuse-saved', 'no-fuse'], text: 'Short it with the fuse, then without.', doneText: 'A fuse sized for the small wire protects it. Without one, the wire becomes the fuse.' } }, short: 'Control fuses', section: 'control', title: 'Transformer fuses', abbr: 'F', tag: 'F4, F5, F6', symbol: 'fuse', layer: 9, highlight: [8, 9],
      what: 'The transformer gets its own small fuses. F4 and F5 protect the primary side (one in each 480 V wire). F6 protects the secondary on X1.',
      usedFor: 'The big branch fuses are far too large to protect a small transformer or thin control wires. Small fuses open fast when something goes wrong in the [[control-circuit]].',
      analogy: "It is the small breaker for one room of a house, sized for that room's thin wiring.",
      terminals: [
        { label: 'F4 / F5', meaning: 'Primary fuses, 0.5 A. They sit between the 480 V supply and H1 / H4.' },
        { label: 'F6', meaning: 'Secondary fuse, 1.25 A. It sits on the X1 wire before any control device.' },
      ],
      dos: ['Fuse both ungrounded primary wires.', 'Put the secondary fuse on the X1 side, not on the grounded X2.'],
      donts: ['Do not skip the transformer fuses because "it is only 120 V".', 'Do not use the big motor fuses to protect the transformer.'],
      note: "Real control circuits are fused on the transformer's output side, and the fuse size depends on the transformer and the wire. The sizes here are examples only.",
      remember: 'Every different size of wire or device in the circuit needs protection sized for it.',
      refs: ['NEC 450.3(B)', 'NEC 430.72(C)'],
    },
    {
      id: 'estop', type: 'component', widget: { type: 'rungs', caption: 'The emergency stop sits first in the control path, so it can always win.', rungs: [{ logic: ['NC:ESTOP_PB', { or: [['NO:START_PB'], ['K:K1']] }], coil: 'K1', label: 'coil' }], devices: [{ tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red', cuttable: true }, { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' }], outputs: [{ coil: 'K1', label: 'Motor', show: 'motor', onText: 'RUNNING', offText: 'STOPPED' }], tryIt: ['Hold START and let go: the motor keeps running (that is the seal-in, coming soon).', 'Hit the E-stop: it drops out at once. Release it and the motor stays off until you press START again.', 'Cut the wire: the machine stops, even though no one pressed anything.'], challenge: { need: ['hold:K1', 'press:ESTOP_PB', 'cut:ESTOP_PB'], text: 'Run the motor, hit the E-stop, then cut its wire.', doneText: 'Either way the motor stops. A normally closed E-stop fails safe.' } }, short: 'E-stop', section: 'control', title: 'Emergency stop', abbr: 'E-stop', tag: 'S1', symbol: 'estop', layer: 10,
      what: 'An [[e-stop]] is the big red mushroom [[pb]]. It uses a [[nc]] contact, so it is closed at rest and opens when pressed. It latches down until someone twists it back out.',
      usedFor: 'It lets anyone stop the machine fast. It sits in [[series]] first in the control path, so opening it [[energized|de-energizes]] the coil and the motor stops. NC is [[fail-safe]]: if the wire breaks, the machine stops too.',
      analogy: "Like the big red cord on a treadmill: anyone can yank it, and it always wins.",
      terminals: [{ label: '11, 12', meaning: 'The NC contact. Wire it in series with the control circuit.' }],
      dos: ['Mount it where it is easy to reach.', 'Test it every time you commission a machine.'],
      donts: ['Never wire it in parallel with another path that skips it.', 'Never use a normally open contact as the E-stop.'],
      note: 'Real machines that need a certified emergency stop wire it through a [[safety-relay]], not just a plain button in series. This slide teaches the basic idea.',
      remember: 'Pressing the E-stop must always win, even when Start is held down.',
    },
    {
      id: 'stop', type: 'component', widget: { type: 'stopcmp', caption: 'Two ways to wire a Stop button. They look the same until a wire breaks.', tryIt: ['Press START, then STOP, on each side. They behave the same.', 'Now cut the wire on each side and try again.'], challenge: { need: ['L:cut:STOP_PB', 'R:cut:STOP_PB'], text: 'Cut the wire on both sides.', doneText: 'The NC stop failed safe. The NO stop kept running with a dead Stop button.' } }, short: 'Stop', section: 'control', title: 'Stop pushbutton', abbr: 'PB', tag: 'S2', symbol: 'push-stop', layer: 11,
      what: 'The Stop button is another NC contact in series. It is closed at rest and opens while you press it.',
      usedFor: 'It is the normal way to stop the motor. Pressing Stop opens the circuit, the coil drops out, and the motor stops. If its wire ever breaks (a [[wire-break]]), the circuit opens in just the same way, so the machine stops.',
      analogy: "Like a drawbridge that is normally down: lifting it breaks the road, and nothing can cross.",
      terminals: [{ label: '11, 12', meaning: 'The NC contact, in series after the E-stop.' }],
      dos: ['Use a red button, marked "Stop" or "O".', 'Wire it in series, ahead of Start.'],
      donts: ['Do not wire Stop as normally open.', 'Do not put the Stop after the seal-in: it must break the whole path.'],
      note: 'Wiring an ordinary Stop as normally closed is common practice. For a safety stop, use certified safety hardware instead.',
      remember: 'Stop is NC, Start is NO. Never swap them.',
    },
    {
      id: 'start', type: 'component', widget: { type: 'rungs', caption: 'Right now Start is the only thing holding the coil on.', rungs: [{ logic: ['NO:START_PB'], coil: 'K1', label: 'coil' }], devices: [{ tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' }], outputs: [{ coil: 'K1', label: 'Motor', show: 'motor', onText: 'RUNNING', offText: 'STOPPED' }], tryIt: ['Hold START: the motor runs.', 'Let go: it stops again. That is a problem the next slides fix.'], challenge: { need: ['on:K1', 'off:K1'], text: 'Press START and let go.', doneText: 'The motor only runs while your finger is on the button. We need a way to hold it on.' } }, short: 'Start', section: 'control', title: 'Start pushbutton', abbr: 'PB', tag: 'S3', symbol: 'push-start', layer: 12,
      what: 'The Start button is a NO contact. It is open at rest and closes only while you hold it down. It is [[momentary]]: when you let go, it springs back open.',
      usedFor: 'Holding Start completes the circuit and energizes the coil. But the button only stays closed while pressed, so the motor would stop as soon as you let go. The next slides fix that.',
      analogy: "Like a doorbell: it only rings while you hold the button.",
      terminals: [{ label: '13, 14', meaning: 'The NO contact. Its terminals are also where the seal-in contact connects in parallel.' }],
      dos: ['Use a green button, marked "Start" or "I".', 'Wire it after Stop and the E-stop.'],
      donts: ['Do not put Start in series with the coil without a seal-in and expect it to latch.', 'Do not wire Start so it can bypass the E-stop.'],
      note: "Start buttons are usually green and Stop buttons red, so mistakes are easier to spot. Check your site's colour conventions.",
      remember: 'Press Start and the coil turns on. Let go and, without a seal-in, it turns off.',
    },
    {
      id: 'coil', type: 'component', widget: { type: 'rungs', caption: 'Follow the control path from X1 to X2. Any open contact in the way stops the coil.', rungs: [{ logic: ['NC:ESTOP_PB', 'NC:STOP_PB', 'NO:START_PB', 'NC:MOTOR_OL'], coil: 'K1', label: 'coil' }], devices: [{ tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red' }, { tag: 'STOP_PB', desig: 'S2', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' }, { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' }, { tag: 'MOTOR_OL', desig: 'OL1', label: 'OVERLOAD', kind: 'switch', wiring: 'NC', color: 'black' }], outputs: [{ coil: 'K1', label: 'Contactor K1', show: 'motor', onText: 'CLOSED', offText: 'OPEN' }], tryIt: ['Trip the overload contact first, then hold START: nothing happens.', 'Release the overload and hold START: the coil pulls in.'], challenge: { need: ['press:MOTOR_OL', 'on:K1'], text: 'Trip the overload contact, then get the coil on.', doneText: 'Every NC part in series can stop the coil. The overload contact is one of them.' } }, short: 'Coil', section: 'control', title: 'Contactor coil and overload contact', abbr: 'K', tag: 'K1 coil, OL1 95/96', symbol: 'coil', layer: 13,
      what: 'The [[coil]] of K1 is the magnet inside the contactor. When 120 V reaches it, it pulls the three poles closed. On the way back to X2, the circuit passes through the overload relay\'s NC contact (95/96).',
      usedFor: 'The coil turns the small control signal into the big motor switch. The overload contact makes sure that if the motor overheats, the coil loses power and the motor stops. This closes the loop: X1, fuse, E-stop, Stop, Start, coil, overload contact, X2.',
      analogy: "Like an electromagnet picking up a steel plate: current on and it grabs, current off and it lets go.",
      terminals: [
        { label: 'A1', meaning: 'Coil terminal that receives power from the Start button.' },
        { label: 'A2', meaning: 'Coil terminal that returns toward X2 through the overload contact.' },
        { label: '95, 96 (on OL1)', meaning: 'The overload relay\'s NC contact, in series with the coil.' },
      ],
      dos: ['Check the coil rating is 120 V AC for this circuit.', 'Wire the overload contact in series with the coil.'],
      donts: ['Do not connect the 120 V coil to 480 V. It will burn out.', 'Do not leave the overload contact out of the coil circuit.'],
      note: 'Coils come in different voltages. A coil made for 24 V would burn out on a 120 V circuit, so always match the coil label to the circuit.',
      remember: 'The coil only cares about voltage across A1 and A2. Anything in series that opens will drop it.',
      refs: ['NEC 430.72'],
    },
    {
      id: 'sealin', type: 'component', widget: { type: 'rungs', caption: 'The coil\'s own contact now holds the circuit on.', rungs: [{ logic: ['NC:ESTOP_PB', 'NC:STOP_PB', { or: [['NO:START_PB'], ['K:K1']] }], coil: 'K1', label: 'coil' }], devices: [{ tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red' }, { tag: 'STOP_PB', desig: 'S2', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' }, { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' }], outputs: [{ coil: 'K1', label: 'Motor', show: 'motor', onText: 'RUNNING', offText: 'STOPPED' }], tryIt: ['Hold START and let go: the K1 contact in parallel keeps the coil on.', 'Press STOP: the path breaks and the coil drops.'], challenge: { need: ['on:K1', 'hold:K1', 'press:STOP_PB', 'off:K1'], text: 'Start it, let go, then stop it.', doneText: 'That is the whole three-wire circuit: Stop in series, Start in parallel with the seal-in.' } }, short: 'Seal-in', section: 'control', title: 'Seal-in contact', abbr: 'AUX', tag: 'K1 13/14', symbol: 'no-contact', layer: 14,
      what: 'The [[seal-in]] is the contactor\'s own [[auxiliary-contact]], a NO contact that closes whenever the contactor closes. It is wired in [[parallel]] with the Start button, so it can [[latch]] the coil on.',
      usedFor: 'When you press Start, the coil pulls in, the aux contact closes, and now it keeps the coil powered by itself. You can let go of Start and the motor keeps running. This standard setup is called [[three-wire-control]].',
      analogy: 'It is like holding a door open with your foot after you let go of the handle.',
      terminals: [
        { label: '13, 14', meaning: 'The aux contact terminals on K1. Wire 13 and 14 across the two Start button terminals.' },
      ],
      dos: ['Wire it across Start, not across Stop.', 'Test it: press Start, release, the motor must keep running.'],
      donts: ['Do not wire it in series with Start.', 'Do not forget it: without a seal-in the motor stops when you let go.'],
      note: 'Auxiliary contacts usually snap onto the side or front of the contactor as a small block. The wiring is the same idea as this drawing.',
      remember: 'Stop, E-stop or an overload trip opens the circuit, the coil drops, the seal-in opens, and the circuit stays off until Start is pressed again.',
    },

    // =========================== RECAP ===========================
    {
      id: 'follow', type: 'recap', widget: { type: 'starter', caption: 'The whole starter, working. Everything you met is in this one picture.', controls: ['disc', 'jam', 'reset', 'blow'], tryIt: ['Press START, let go, and watch the power path and the control path together.', 'Jam the load and let the overload trip the whole starter. Then reset and start again.'], challenge: { need: ['hold:K1', 'tripped', 'reset'], text: 'Start it, jam it until it trips, then reset it.', doneText: 'You just ran, protected and restarted a 5 HP starter.' } }, short: 'Follow it', trail: false, title: 'Follow the current', layer: 14, highlight: 'none',
      body: ['Here is the whole circuit working. Trace it with your finger on the drawing.'],
      steps: [
        'Close the disconnect. Power is available up to the open contactor poles. The transformer is alive and gives 120 V at X1 and X2.',
        'Press Start. Current flows from X1 through F6, E-stop, Stop and Start into the coil and back through the overload contact to X2.',
        'The coil pulls the contactor closed. The three poles close and the motor starts. The aux contact closes too (the seal-in).',
        'Let go of Start. The seal-in keeps the coil powered. The motor keeps running.',
        'Press Stop or the E-stop, or let the overload trip. The path opens, the coil drops, the poles open, and the motor stops.',
      ],
      remember: 'Power flows left-to-right through the fuses, contactor and overload to the motor. Control flows through every NC device in series, then Start (or the seal-in), then the coil.',
    },
    {
      id: 'checklist', type: 'recap', abbrTable: true, widget: { tryIt: ['Tick each item as you are sure of it.', 'Tick all seven to finish.'], type: 'checklist', caption: 'Tick each item as you check it. In the Build step the checker looks for exactly these.', items: ['Power path in order: supply, disconnect, fuses, contactor, overload, motor.', 'All three phases on every part: L1 to L1, L2 to L2, L3 to L3.', 'The overload is there and its 95–96 contact is in series with the coil.', 'The coil is rated 120 V and fed from the transformer secondary.', 'Transformer wired for 480 V with primary and secondary fuses.', 'E-stop and Stop are NC in series. Start is NO. The seal-in is across Start.', 'Ground is connected to the motor, the backplate and the transformer X2.'], challenge: { need: ['all'], text: 'Tick all seven items.', doneText: 'Ready for the Test. Pass it to unlock the Build step.' } }, short: 'Checklist', trail: false, title: 'Your checklist for the Build step', layer: 14, highlight: 'none',
      body: ['When you wire this circuit yourself, the checker will look for these things. Use this as your list.'],
      bullets: [
        'Power path in order: supply, disconnect, fuses, contactor, overload, motor.',
        'All three phases on every part: L1 to L1, L2 to L2, L3 to L3.',
        'The overload is present and its 95/96 contact is in series with the coil.',
        'The coil is rated for 120 V and fed from the transformer\'s secondary.',
        'The transformer is wired for 480 V (H2 to H3) with primary and secondary fuses.',
        'E-stop and Stop are NC and in series. Start is NO. The seal-in is across Start.',
        'Ground is connected to the motor, backplate and the transformer X2.',
      ],
      remember: 'Next: take the Quiz. Pass it (7 of 8) to unlock the Build.',
    },
  ],

  quiz: {
    passMark: 7,
    questions: [
      { id: 'Q1', topic: 'Voltage and current', q: 'In the water-pipe comparison, what does [[voltage]] match?',
        opts: [
          { text: 'The water pressure pushing the flow', ok: true, why: 'Right. Voltage is the push. Current is how much flows, like water per second.' },
          { text: 'How much water flows each second', ok: false, why: 'That is current (measured in amps). Voltage is the pressure that causes the flow.' },
          { text: 'The size of the pipe', ok: false, why: 'Pipe size is closer to a wire\'s thickness. A thin pipe resists flow, which is resistance.' },
          { text: 'The color of the water', ok: false, why: 'Color has no electrical meaning. The comparison is only about pressure, flow and squeezing.' },
        ] },
      { id: 'Q2', topic: 'L1, L2, L3', q: 'What are L1, L2 and L3 on a three-phase supply?',
        opts: [
          { text: 'Three live wires, one for each phase', ok: true, why: 'Right. All three are live, and a three-phase motor needs all three.' },
          { text: 'Two live wires and one ground', ok: false, why: 'Ground is a separate wire called PE. L1, L2 and L3 are all live.' },
          { text: 'Three separate motors', ok: false, why: 'They are wires, not motors. One motor uses all three.' },
          { text: 'Lamp 1, lamp 2 and lamp 3', ok: false, why: 'The L stands for line (the live supply wires), not lamp.' },
        ] },
      { id: 'Q3', topic: 'Two circuits', q: 'The buttons and the contactor coil run on 120 V, but the supply is 480 V. What does the [[control-transformer]] do about that?',
        opts: [
          { text: 'It steps 480 V down to 120 V so the small control circuit is safer and matches the coil rating', ok: true, why: 'Right. The control circuit is the brain, the power circuit is the muscle, and the transformer gives the brain a safe, lower voltage. The coil must be rated for that 120 V.' },
          { text: 'It makes the motor run faster', ok: false, why: 'The transformer is not in the motor circuit at all. It only feeds the control circuit.' },
          { text: 'It lets the control circuit run on 480 V like the motor', ok: false, why: 'The point is the opposite: control stays at 120 V. A 120 V coil on 480 V would burn out.' },
          { text: 'It stores power for when the supply is off', ok: false, why: 'A transformer cannot store energy. It only changes voltage while power is on.' },
        ] },
      { id: 'Q4', topic: 'NO and NC', q: 'You press a [[nc]] contact. What happens?',
        opts: [
          { text: 'It opens and stops the current', ok: true, why: 'Right. Normally closed means closed at rest, so pressing it opens it.' },
          { text: 'It closes and lets current flow', ok: false, why: 'That is what a normally open contact does when pressed, like Start.' },
          { text: 'Nothing happens', ok: false, why: 'Pressing any contact device changes its state. NC contacts open when pressed.' },
          { text: 'It becomes a fuse', ok: false, why: 'A contact is a switch, not a protection device.' },
        ] },
      { id: 'Q5', topic: 'The disconnect', q: 'What is the main job of the disconnect switch?',
        opts: [
          { text: 'To switch off all power so people can work safely (lockout)', ok: true, why: 'Right. It is the lockout point. Remember the top terminals stay live.' },
          { text: 'To protect the motor from overload', ok: false, why: 'That is the overload relay\'s job. The disconnect is a manual switch.' },
          { text: 'To step down the voltage', ok: false, why: 'Stepping voltage down is the transformer\'s job.' },
          { text: 'To start and stop the motor during normal use', ok: false, why: 'Normal start and stop is done by the contactor and the buttons.' },
        ] },
      { id: 'Q6', topic: 'Fuses vs overload', q: 'Which part protects against a **short circuit**?',
        opts: [
          { text: 'The branch fuses', ok: true, why: 'Right. Fuses act in a tiny fraction of a second on a huge current.' },
          { text: 'The overload relay', ok: false, why: 'It is far too slow for a short circuit. It watches for long, modest overcurrent.' },
          { text: 'The Stop button', ok: false, why: 'A Stop button is an operator switch, not protection.' },
          { text: 'The contactor', ok: false, why: 'A contactor only switches. It does not protect.' },
        ] },
      { id: 'Q7', topic: 'E-stop', q: 'Why is the E-stop wired as a normally closed contact?',
        opts: [
          { text: 'So a broken wire also stops the machine (fail-safe)', ok: true, why: 'Right. Any break in the loop drops the coil, so failures lead to a stop.' },
          { text: 'Because NC contacts are cheaper', ok: false, why: 'Cost is not the reason. The reason is safety when something fails.' },
          { text: 'So it can start the motor', ok: false, why: 'The E-stop never starts anything. Start is a different, NO button.' },
          { text: 'So it can reset the overload', ok: false, why: 'Resetting an overload is done at the overload relay.' },
        ] },
      { id: 'Q8', topic: 'Seal-in', q: 'You press Start, then let go, and the motor keeps running. What is holding the coil on?',
        opts: [
          { text: 'The contactor\'s own auxiliary contact (seal-in) wired across Start', ok: true, why: 'Right. Once the contactor closes, its aux contact closes in parallel with Start and keeps the coil powered.' },
          { text: 'The Start button locks down', ok: false, why: 'Start is momentary and springs back. The E-stop is the one that latches.' },
          { text: 'The overload relay', ok: false, why: 'The overload only opens when there is a problem. It does not hold the coil on.' },
          { text: 'The disconnect', ok: false, why: 'The disconnect only supplies power. It does not control the coil.' },
        ] },
    ],
  },
};

export default lesson;
