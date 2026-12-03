// Lesson 1: The motor starter, one part at a time.
// Shape and rules: see CONTENT_GUIDE.md. Text markup: [[glossary-id]], [[glossary-id|shown]], **bold**.

const P = 'power', C = 'control';
// Diagram helpers (data only). Coordinates are in a 780 x 420 drawing.
const line = (pts, kind = P, extra = {}) => ({ t: 'line', pts, kind, ...extra });
const sym = (name, x, y, o = {}) => ({ t: 'sym', name, x, y, ...o });
const dot = (x, y, kind = P) => ({ t: 'dot', x, y, kind });

const lesson = {
  id: 'lesson-01',
  number: 1,
  title: 'The motor starter, one part at a time',
  summary: 'Start from zero: voltage, current and three-phase, then follow the power from the wall to a 5 HP motor and learn what every part does.',
  level: 'Beginner',
  minutes: 45,
  standards: ['UL 508A', 'NEC'],
  build: { scenario: 'm1' },

  diagram: {
    width: 780, height: 420,
    layers: [
      { id: 'supply', items: [sym('supply', 70, 28, { label: 'X0', sub: '480 V supply', lx: 52, ly: 2 })] },
      { id: 'disconnect', items: [line([[70, 36], [70, 54]]), sym('disconnect', 70, 80, { label: 'QS1', sub: 'Disconnect', lx: 50, ly: -4 })] },
      { id: 'fuses', items: [line([[70, 106], [70, 114]]), sym('fuse', 70, 140, { label: 'FU1-3', sub: 'Branch fuses', lx: 22, ly: -4 })] },
      { id: 'contactor', items: [line([[70, 166], [70, 189]]), sym('contactor-poles', 70, 215, { label: 'K1', sub: 'Contactor poles', lx: 44, ly: -4 })] },
      { id: 'overload', items: [line([[70, 241], [70, 259]]), sym('overload', 70, 285, { label: 'F2', sub: 'Overload relay', lx: 24, ly: -4 })] },
      { id: 'motor', items: [line([[70, 311], [70, 341]]), sym('motor', 70, 365, { label: 'M1', sub: '5 HP motor', lx: 34, ly: -2 })] },
      { id: 'pe', items: [line([[30, 28], [12, 28], [12, 365], [46, 365]], 'pe', { dash: true }), sym('ground', 12, 200, { label: 'PE', lx: 12, ly: 4 })] },
      { id: 'transformer', items: [dot(70, 178), line([[70, 178], [280, 178]]), sym('transformer', 310, 178, { label: 'T1', sub: '480 V in, 120 V out', lx: 30, ly: 44, anchor: 'end' })] },
      { id: 'pfuses', items: [sym('fuse', 225, 178, { rot: -90, label: 'FU4-5', lx: 0, ly: -22, anchor: 'middle' })] },
      { id: 'sfuse', items: [line([[340, 162], [358, 162]], C), sym('fuse', 384, 162, { rot: -90, kind: C, label: 'FU6', lx: 0, ly: -22, anchor: 'middle' }), line([[410, 162], [430, 162], [430, 300]], C)] },
      { id: 'estop', items: [line([[430, 230], [448, 230]], C), sym('estop', 470, 230, { rot: -90, label: 'SB1', sub: 'E-stop', lx: 0, ly: -36, anchor: 'middle' })] },
      { id: 'stop', items: [line([[492, 230], [502, 230]], C), sym('push-stop', 524, 230, { rot: -90, label: 'SB2', sub: 'Stop', lx: 0, ly: -36, anchor: 'middle' })] },
      { id: 'start', items: [line([[546, 230], [556, 230]], C), sym('push-start', 578, 230, { rot: -90, label: 'SB3', sub: 'Start', lx: 0, ly: -36, anchor: 'middle' })] },
      { id: 'coil', items: [line([[600, 230], [614, 230]], C), sym('coil', 636, 230, { rot: -90, kind: C, inner: 'K1', label: 'Coil', lx: 0, ly: -36, anchor: 'middle' }), line([[658, 230], [668, 230]], C), sym('nc-contact', 690, 230, { rot: -90, kind: C, label: 'F2', sub: 'OL contact 95/96', lx: 0, ly: -36, anchor: 'middle' }), line([[712, 230], [740, 230], [740, 360], [360, 360], [360, 194], [340, 194]], C), { t: 'text', x: 750, y: 300, text: 'X2', anchor: 'start', kind: C }, { t: 'text', x: 412, y: 316, text: 'X1', anchor: 'end', kind: C }] },
      { id: 'sealin', items: [dot(546, 230, C), line([[546, 230], [546, 290], [556, 290]], C), sym('no-contact', 578, 290, { rot: -90, kind: C, label: 'K1', sub: 'aux 13/14 (seal-in)', lx: 0, ly: 30, anchor: 'middle' }), line([[600, 290], [612, 290], [612, 230]], C), dot(612, 230, C)] },
    ],
  },

  slides: [
    // =========================== INTRO ===========================
    {
      id: 'welcome', type: 'intro', title: 'Welcome: what you will learn', layer: 14, highlight: 'none',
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
      id: 'v-i-r', type: 'intro', title: 'Voltage, current and resistance', figure: 'water',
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
      id: 'ac-dc', type: 'intro', title: 'AC and DC', figure: 'acdc',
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
      id: 'three-phase', type: 'intro', title: 'Three-phase power and L1, L2, L3', figure: 'threephase',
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
      id: 'two-circuits', type: 'intro', title: 'Two circuits: power and control', figure: 'twocircuits',
      body: [
        'A motor starter has two circuits. The [[power-circuit]] feeds the motor: heavy wire, 480 V, large current.',
        'The [[control-circuit]] is the brain: small wire, 120 V, tiny current. Buttons in the control circuit decide when the power circuit switches on.',
        'This is much safer than running a 480 V cable to the Start button.',
      ],
      bullets: [
        'To [[energize]] something means to put voltage on it so it turns on.',
        'To [[de-energize]] it means to take the voltage off.',
      ],
      remember: 'Small circuit controls big circuit. The two meet at the contactor, which you will meet soon.',
    },
    {
      id: 'no-nc', type: 'intro', title: 'Switches, contacts and NO / NC', figure: 'nonc',
      body: [
        'Every switch, button and relay works with [[contact|contacts]], two metal surfaces that touch (current flows) or separate (current stops).',
        'A [[no]] contact is open at rest and closes when pressed. A [[nc]] contact is closed at rest and opens when pressed. "Rest" means nothing is pressed and nothing is powered.',
        'A [[pushbutton]] holds one or more contacts. A [[relay]] is a switch that is moved by electricity instead of by a finger.',
      ],
      bullets: [
        'Parts in a row, one after another, are in [[series]]. If any one opens, the whole path stops.',
        'Parts side by side are in [[parallel]]. If either one closes, current can flow.',
      ],
      remember: 'Start is NO (press to run). Stop is NC (press to break the path).',
    },
    {
      id: 'faults', type: 'intro', title: 'What can go wrong', figure: 'faults',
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
      id: 'rulebooks', type: 'intro', title: 'Where the rules come from', 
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
      id: 'reading', type: 'intro', title: 'How to read the drawings', figure: 'symbols',
      body: [
        'Electricians use a [[symbol]] for each part, the same way a map uses icons. Every part also has a [[tag]], a short label such as K1 or FU2. The letter says what it is and the number tells it apart from similar parts.',
        'A [[one-line-diagram]] draws all three power wires as one line, so you can see the order of the parts. A [[ladder-diagram]] shows the control circuit as rungs between two rails.',
        'Each connection point on a part is a [[terminal]], and each terminal has a printed label such as L1 or A1.',
      ],
      bullets: [
        'On this lesson\'s drawing, power is white, control is red, and ground is dashed green.',
        'The part just added on each slide glows amber.',
      ],
      remember: 'The tag on the drawing matches the label on the part in the panel.',
    },

    // =========================== POWER PATH ===========================
    {
      id: 'supply', type: 'component', section: 'power', title: 'Incoming supply', tag: 'X0', symbol: 'supply', layer: 0,
      what: 'This is where power enters the panel. A [[feeder]] cable brings the [[supply]]: three live wires named L1, L2 and L3, plus a [[ground|ground wire]].',
      usedFor: 'The supply is the [[source]] for everything else. Every slide from here follows its power down the page.',
      terminals: [
        { label: 'L1, L2, L3', meaning: 'The three live [[line-conductor|line conductors]]. 480 V between any two.' },
        { label: 'PE', meaning: 'Protective earth, the safety ground wire. Never carries current when everything is healthy.' },
      ],
      dos: ['Treat L1, L2 and L3 as live all the time.', 'Confirm the supply voltage matches the equipment before wiring.'],
      donts: ['Do not assume the supply is off. Check it with a meter.', 'Do not mix up L1, L2 and L3 as you go down the panel.'],
      remember: 'Everything below this part is live until the disconnect is opened.',
      refs: ['NEC 430.6'],
    },
    {
      id: 'disconnect', type: 'component', section: 'power', title: 'Disconnect switch', abbr: 'QS', tag: 'QS1', symbol: 'disconnect', layer: 1,
      what: 'A [[disconnect]] is a big handle switch that cuts all three phases at once. It has a line side (power comes in at the top) and a load side (power leaves at the bottom).',
      usedFor: 'It is the main off switch for the panel and the place you do [[lockout-tagout]]: switch off, put your own padlock and tag on the handle, and test that the power is really gone before touching anything.',
      analogy: 'Think of the main water shut-off valve for a building.',
      terminals: [
        { label: 'L1, L2, L3 (top)', meaning: 'Line side. Power comes in here from the supply. These terminals stay live even when the handle is off.' },
        { label: 'T1, T2, T3 (bottom)', meaning: 'Load side. Power goes out here to the rest of the circuit, only when the handle is on.' },
      ],
      dos: ['Switch it off, lock it out and test before working inside.', 'Use a disconnect rated for the motor, with room to spare.'],
      donts: ['Do not trust the handle alone. The line side stays live.', 'Do not remove someone else\'s lock.'],
      remember: 'Off at the handle still leaves the top terminals live.',
      refs: ['UL 508A Section 30', 'NEC 430.102'],
    },
    {
      id: 'fuses', type: 'component', section: 'power', title: 'Branch fuses', abbr: 'FU', tag: 'FU1, FU2, FU3', symbol: 'fuse', layer: 2,
      what: 'A [[fuse]] has a thin metal link inside. If too much current flows, the link melts and the circuit opens. We use three, one per phase. They protect the [[branch-circuit]], which is the wiring from here to the motor.',
      usedFor: 'Fuses stop a [[short-circuit]] almost instantly, before the wires overheat or something catches fire. Motor circuits use [[time-delay-fuse|time-delay fuses]], which ignore the short surge when a motor starts but still open on a real short.',
      analogy: 'It works like the breaker in your house, but it is used once and then replaced.',
      terminals: [
        { label: 'L1, L2, L3 (top)', meaning: 'Power in from the disconnect.' },
        { label: 'T1, T2, T3 (bottom)', meaning: 'Power out toward the contactor.' },
      ],
      dos: ['Match the fuse size and type to the motor.', 'Replace a blown fuse with the same type and rating, after finding out why it blew.'],
      donts: ['Never put in a bigger fuse because it keeps blowing.', 'Never bridge a fuse with a wire.'],
      remember: 'Fuses are for short circuits. They are too slow to notice an overload.',
      refs: ['UL 508A Section 31', 'NEC 430.52'],
    },
    {
      id: 'contactor', type: 'component', section: 'power', title: 'Contactor (power poles)', abbr: 'K', tag: 'K1', symbol: 'contactor-poles', layer: 3,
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
      remember: 'The coil voltage is part of the part number. The same-looking contactor comes in several coil voltages.',
      refs: ['UL 508A Section 33'],
    },
    {
      id: 'overload', type: 'component', section: 'power', title: 'Overload relay', abbr: 'OL', tag: 'F2', symbol: 'overload', layer: 4,
      what: 'An [[overload-relay]] measures the current to the motor with a small heater in each phase. If the current stays too high for too long, it heats up and opens a small contact. We say it has [[trip|tripped]].',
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
      remember: 'The overload relay does not cut motor power itself. It opens 95/96, which drops the contactor.',
      refs: ['UL 508A Section 34', 'NEC 430.32'],
    },
    {
      id: 'motor', type: 'component', section: 'power', title: 'Motor', abbr: 'M', tag: 'M1', symbol: 'motor', layer: 5,
      what: 'A [[motor]] turns electricity into rotation. Ours is a 5 [[horsepower]] (HP), 480 V, three-phase motor. It is the [[load]] at the end of the power path.',
      usedFor: 'It drives the machine: a pump, fan or conveyor. Its [[nameplate]] lists the voltage, [[full-load-amps]] (FLA) and other ratings. Ours is about 7 A.',
      terminals: [
        { label: 'T1, T2, T3', meaning: 'The three power leads, wired to the overload relay\'s T1, T2, T3.' },
        { label: 'PE', meaning: 'The ground connection on the motor frame.' },
      ],
      dos: ['Read the nameplate before choosing protection.', 'Connect the frame to PE.'],
      donts: ['Do not wire a motor to the wrong voltage.', 'Do not leave the ground off "because it runs fine".'],
      remember: 'Table values size the wiring and fuses. The nameplate sets the overload.',
      refs: ['NEC 430.6', 'NEC Table 430.250'],
    },
    {
      id: 'pe', type: 'component', section: 'power', title: 'Ground and bonding', abbr: 'PE', tag: 'PE', symbol: 'ground', layer: 6,
      what: '[[ground|Ground (PE)]] is the safety wire, green or green/yellow. [[bonding]] means joining all the metal parts (the [[enclosure]], the [[backplate]] and the motor frame) together and to ground.',
      usedFor: 'If a live wire ever touches metal, that is a [[ground-fault]]. A good ground gives the current an easy path home, so a fuse opens instead of the metal staying live for someone to touch.',
      terminals: [
        { label: 'PE (supply)', meaning: 'The incoming ground, landed on the ground bar.' },
        { label: 'PE (motor)', meaning: 'A ground wire to the motor frame.' },
        { label: 'Backplate stud', meaning: 'A bonding point so the mounting plate is grounded.' },
      ],
      dos: ['Land every ground on the ground bar, one wire per terminal.', 'Bond the backplate, enclosure and motor.'],
      donts: ['Never remove or bypass a ground.', 'Do not use the ground wire to carry normal current.'],
      remember: 'Missing ground is one of the first things an inspector looks for.',
      refs: ['UL 508A Sections 14, 24', 'NEC 250.118'],
    },

    // =========================== CONTROL PATH ===========================
    {
      id: 'transformer', type: 'component', section: 'control', title: 'Control transformer', abbr: 'T', tag: 'T1', symbol: 'transformer', layer: 7,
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
      remember: 'The drawing shows the input as one line, but it really connects to two of the three phases.',
      refs: ['UL 508A Section 16', 'NEC 450.3(B)'],
    },
    {
      id: 'tfuses', type: 'component', section: 'control', title: 'Transformer fuses', abbr: 'FU', tag: 'FU4, FU5, FU6', symbol: 'fuse', layer: 9, highlight: [8, 9],
      what: 'The transformer gets its own small fuses. FU4 and FU5 protect the primary side (one in each 480 V wire). FU6 protects the secondary on X1.',
      usedFor: 'The big branch fuses are far too large to protect a small transformer or thin control wires. Small fuses open fast when something goes wrong in the [[control-circuit]].',
      terminals: [
        { label: 'FU4 / FU5', meaning: 'Primary fuses, 0.5 A. They sit between the 480 V supply and H1 / H4.' },
        { label: 'FU6', meaning: 'Secondary fuse, 1.25 A. It sits on the X1 wire before any control device.' },
      ],
      dos: ['Fuse both ungrounded primary wires.', 'Put the secondary fuse on the X1 side, not on the grounded X2.'],
      donts: ['Do not skip the transformer fuses because "it is only 120 V".', 'Do not use the big motor fuses to protect the transformer.'],
      remember: 'Every different size of wire or device in the circuit needs protection sized for it.',
      refs: ['NEC 450.3(B)', 'NEC 430.72(C)'],
    },
    {
      id: 'estop', type: 'component', section: 'control', title: 'Emergency stop', abbr: 'E-stop', tag: 'SB1', symbol: 'estop', layer: 10,
      what: 'An [[e-stop]] is the big red mushroom [[pushbutton]]. It uses a [[nc]] contact, so it is closed at rest and opens when pressed. It latches down until someone twists it back out.',
      usedFor: 'It lets anyone stop the machine fast. It sits in [[series]] first in the control path, so opening it [[de-energize|de-energizes]] the coil and the motor stops. NC is [[fail-safe]]: if the wire breaks, the machine stops too.',
      terminals: [{ label: '11, 12', meaning: 'The NC contact. Wire it in series with the control circuit.' }],
      dos: ['Mount it where it is easy to reach.', 'Test it every time you commission a machine.'],
      donts: ['Never wire it in parallel with another path that skips it.', 'Never use a normally open contact as the E-stop.'],
      remember: 'Pressing the E-stop must always win, even when Start is held down.',
    },
    {
      id: 'stop', type: 'component', section: 'control', title: 'Stop pushbutton', abbr: 'PB', tag: 'SB2', symbol: 'push-stop', layer: 11,
      what: 'The Stop button is another NC contact in series. It is closed at rest and opens while you press it.',
      usedFor: 'It is the normal way to stop the motor. Pressing Stop opens the circuit, the coil drops out, and the motor stops.',
      terminals: [{ label: '11, 12', meaning: 'The NC contact, in series after the E-stop.' }],
      dos: ['Use a red button, marked "Stop" or "O".', 'Wire it in series, ahead of Start.'],
      donts: ['Do not wire Stop as normally open.', 'Do not put the Stop after the seal-in: it must break the whole path.'],
      remember: 'Stop is NC, Start is NO. Never swap them.',
    },
    {
      id: 'start', type: 'component', section: 'control', title: 'Start pushbutton', abbr: 'PB', tag: 'SB3', symbol: 'push-start', layer: 12,
      what: 'The Start button is a NO contact. It is open at rest and closes only while you hold it down. It is momentary: when you let go, it springs back open.',
      usedFor: 'Holding Start completes the circuit and energizes the coil. But the button only stays closed while pressed, so the motor would stop as soon as you let go. The next slides fix that.',
      terminals: [{ label: '13, 14', meaning: 'The NO contact. Its terminals are also where the seal-in contact connects in parallel.' }],
      dos: ['Use a green button, marked "Start" or "I".', 'Wire it after Stop and the E-stop.'],
      donts: ['Do not put Start in series with the coil without a seal-in and expect it to latch.', 'Do not wire Start so it can bypass the E-stop.'],
      remember: 'Press Start and the coil turns on. Let go and, without a seal-in, it turns off.',
    },
    {
      id: 'coil', type: 'component', section: 'control', title: 'Contactor coil and overload contact', abbr: 'K', tag: 'K1 coil, F2 95/96', symbol: 'coil', layer: 13,
      what: 'The [[coil]] of K1 is the magnet inside the contactor. When 120 V reaches it, it pulls the three poles closed. On the way back to X2, the circuit passes through the overload relay\'s NC contact (95/96).',
      usedFor: 'The coil turns the small control signal into the big motor switch. The overload contact makes sure that if the motor overheats, the coil loses power and the motor stops. This closes the loop: X1, fuse, E-stop, Stop, Start, coil, overload contact, X2.',
      terminals: [
        { label: 'A1', meaning: 'Coil terminal that receives power from the Start button.' },
        { label: 'A2', meaning: 'Coil terminal that returns toward X2 through the overload contact.' },
        { label: '95, 96 (on F2)', meaning: 'The overload relay\'s NC contact, in series with the coil.' },
      ],
      dos: ['Check the coil rating is 120 V AC for this circuit.', 'Wire the overload contact in series with the coil.'],
      donts: ['Do not connect the 120 V coil to 480 V. It will burn out.', 'Do not leave the overload contact out of the coil circuit.'],
      remember: 'The coil only cares about voltage across A1 and A2. Anything in series that opens will drop it.',
      refs: ['NEC 430.72'],
    },
    {
      id: 'sealin', type: 'component', section: 'control', title: 'Seal-in contact', abbr: 'AUX', tag: 'K1 13/14', symbol: 'no-contact', layer: 14,
      what: 'The [[seal-in]] is the contactor\'s own [[auxiliary-contact]], a NO contact that closes whenever the contactor closes. It is wired in [[parallel]] with the Start button.',
      usedFor: 'When you press Start, the coil pulls in, the aux contact closes, and now it keeps the coil powered by itself. You can let go of Start and the motor keeps running. This standard setup is called [[three-wire-control]].',
      analogy: 'It is like holding a door open with your foot after you let go of the handle.',
      terminals: [
        { label: '13, 14', meaning: 'The aux contact terminals on K1. Wire 13 and 14 across the two Start button terminals.' },
      ],
      dos: ['Wire it across Start, not across Stop.', 'Test it: press Start, release, the motor must keep running.'],
      donts: ['Do not wire it in series with Start.', 'Do not forget it: without a seal-in the motor stops when you let go.'],
      remember: 'Stop, E-stop or an overload trip opens the circuit, the coil drops, the seal-in opens, and the circuit stays off until Start is pressed again.',
    },

    // =========================== RECAP ===========================
    {
      id: 'follow', type: 'recap', title: 'Follow the current', layer: 14, highlight: 'none',
      body: ['Here is the whole circuit working. Trace it with your finger on the drawing.'],
      steps: [
        'Close the disconnect. Power is available up to the open contactor poles. The transformer is alive and gives 120 V at X1 and X2.',
        'Press Start. Current flows from X1 through FU6, E-stop, Stop and Start into the coil and back through the overload contact to X2.',
        'The coil pulls the contactor closed. The three poles close and the motor starts. The aux contact closes too (the seal-in).',
        'Let go of Start. The seal-in keeps the coil powered. The motor keeps running.',
        'Press Stop or the E-stop, or let the overload trip. The path opens, the coil drops, the poles open, and the motor stops.',
      ],
      remember: 'Power flows left-to-right through the fuses, contactor and overload to the motor. Control flows through every NC device in series, then Start (or the seal-in), then the coil.',
    },
    {
      id: 'checklist', type: 'recap', title: 'Your checklist for the Build step', layer: 14, highlight: 'none',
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
      remember: 'Next: take the short check. Pass it to unlock Build.',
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
      { id: 'Q3', topic: 'Two circuits', q: 'What does the control circuit do compared with the power circuit?',
        opts: [
          { text: 'It uses a small current at a lower voltage to decide when to switch the power circuit', ok: true, why: 'Right. The control circuit is the brain; the power circuit is the muscle.' },
          { text: 'It carries the motor current', ok: false, why: 'The motor current goes through the power circuit: disconnect, fuses, contactor, overload, motor.' },
          { text: 'It is always 480 V', ok: false, why: 'In this lesson the control circuit is 120 V, from the control transformer.' },
          { text: 'It is only used when the power is off', ok: false, why: 'The control circuit must be alive to start the motor. It is powered whenever the disconnect is on.' },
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
      { id: 'Q9', topic: 'Coil voltage', q: 'A contactor with a 24 V DC coil is wired to the 120 V AC control circuit. What is the problem?',
        opts: [
          { text: 'The coil is the wrong voltage and may be damaged or fail to work', ok: true, why: 'Right. Always read the coil rating before wiring. It is part of the part number.' },
          { text: 'Nothing, coils accept any voltage', ok: false, why: 'Coils are built for one voltage and type. The wrong one can burn out or not pull in.' },
          { text: 'The motor will run backwards', ok: false, why: 'Direction is set by phase order, not by the coil.' },
          { text: 'The fuses will not blow', ok: false, why: 'That is a different matter. The issue here is the coil rating.' },
        ] },
    ],
  },
};

export default lesson;
