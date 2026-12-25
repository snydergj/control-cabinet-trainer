// Schematic symbol registry: ONE place that says which symbols exist, what they are called and what they mean.
// Pure data (importable by node tests). The drawings live in src/components/Symbols.jsx; the glossary, the symbol
// slides, the symbol picker and (later) the shared circuit playground all read this list, so a symbol added here
// shows up everywhere. Keep the ids stable: they are also used as `symbol` keys in the glossary.
//
// Ids shared with the Ladder course (same meaning, same id): PB_NO PB_NC SW_NO SW_NC LAMP MOTOR.
// Ladder's XIC / XIO / OTE are PLC *instructions*, a different thing, so they are NOT used here: the hardwired
// contact and coil are CONTACT_NO, CONTACT_NC and COIL.
//
//   id        UPPER_SNAKE key (glossary `symbol`, widget `ask[].symbol`, `data-symbol` attribute)
//   shape     the drawing name in src/content/symbolNames.js
//   name      the plain name a learner reads
//   short     one line used under the drawing
//   meaning   what the symbol stands for, in beginner words
//   look      how to recognise it in a drawing (shape cues)
//   designation  the single-letter tag the part gets on a drawing (style guide: Q F K OL S H M T X)
//   kind      power | control | pe   (which half of a drawing it normally sits in)
//   core      true for the handful lesson 1 teaches before the symbol picker tests them
//   term      glossary entry that explains the part itself
export const SYMBOLS = {
  CONTACT_NO: { shape: 'no-contact', name: 'NO contact', short: 'Normally open contact', designation: 'K or S', kind: 'control', core: true, term: 'no-contact',
    meaning: 'A pair of contact points that are OPEN when nothing is happening. When the device is pressed or energized they close and let current through.',
    look: 'Two short parallel bars with a gap between them, and nothing slanting across.' },
  PSU: {
    id: 'PSU', shape: 'psu', name: '24 V DC power supply', short: 'AC to DC power supply', designation: 'G', kind: 'power', term: 'power-supply',
    meaning: 'Converts incoming AC line power into steady 24 V DC for the control circuit (+24 V and 0 V).',
    look: 'A box split by a diagonal line with AC (~) on one side and DC (=) on the other.',
  },
  CONTACT_C: {
    id: 'CONTACT_C', shape: 'form-c', name: 'Form C (SPDT) contact', designation: 'K', term: 'form-c',
    meaning: 'One common (COM) terminal that connects to NC at rest and switches to NO when the coil is energized.',
    look: 'One moving blade pivoted at COM, touching the NC dot at rest with the NO dot beside it.',
  },
  CONTACT_NC: { shape: 'nc-contact', name: 'NC contact', short: 'Normally closed contact', designation: 'K or S', kind: 'control', core: true, term: 'nc-contact',
    meaning: 'A pair of contact points that are CLOSED at rest. When the device is pressed or energized they open and stop the current.',
    look: 'The same two bars as the NO contact, with a slanted line cutting across them.' },
  COIL: { shape: 'coil', name: 'Coil', short: 'Relay or contactor coil', designation: 'K', kind: 'control', core: true, term: 'coil',
    meaning: 'The electromagnet inside a relay or contactor. When current flows through it, it pulls the contacts to their other state.',
    look: 'A circle (or box) with one wire at each side, and its tag, such as K1, inside or beside it.' },
  PB_NO: { shape: 'pb-no', name: 'Pushbutton, NO', short: 'Pushbutton, normally open', designation: 'S', kind: 'control', core: true, term: 'pb-no', shared: 'ladder',
    meaning: 'A button whose contact is open until you press it. A Start button is wired like this.',
    look: 'A contact (two bars, no slash) with a short push-button stem on the side.' },
  PB_NC: { shape: 'pb-nc', name: 'Pushbutton, NC', short: 'Pushbutton, normally closed', designation: 'S', kind: 'control', core: true, term: 'pb-nc', shared: 'ladder',
    meaning: 'A button whose contact is closed until you press it. A Stop button is wired like this, so pressing it breaks the circuit.',
    look: 'A contact with a slash across the bars and a short push-button stem on the side.' },
  SELECTOR: { shape: 'selector', name: 'Selector switch', short: 'Selector switch, maintained', designation: 'S', kind: 'control', term: 'selector-switch',
    meaning: 'A knob switch that STAYS in the position you turn it to. Its contact closes in the marked position. A Hand-Off-Auto switch is drawn as several of these.',
    look: 'A contact (two bars, no slash) with a dashed stem ending in a small round knob.' },
  FUSE: { shape: 'fuse', name: 'Fuse', short: 'Fuse', designation: 'F', kind: 'power', core: true, term: 'fuse',
    meaning: 'A sacrificial link in the wire. If too much current flows, it melts and opens the circuit to protect the wiring.',
    look: 'A narrow rectangle in the line with the wire running through the middle of it.' },
  OVERLOAD: { shape: 'overload', name: 'Overload relay', short: 'Overload relay (heater)', designation: 'OL', kind: 'power', core: true, term: 'ol',
    meaning: 'A device that watches the motor current with a small heater. If the motor works too hard for too long it trips and opens a contact in the control circuit.',
    look: 'A zig-zag (the heater) in the power line, inside a dashed box that shows it belongs to one device.' },
  MOTOR: { shape: 'motor', name: 'Motor', short: 'Three-phase motor', designation: 'M', kind: 'power', core: true, term: 'motor', shared: 'ladder',
    meaning: 'The load that does the work. The circle with an M inside stands for a motor; 3~ means three-phase.',
    look: 'A circle with the letter M, with three power wires arriving.' },
  DISCONNECT: { shape: 'disconnect', name: 'Disconnect switch', short: 'Disconnect switch', designation: 'Q', kind: 'power', term: 'disconnect',
    meaning: 'A handle switch that opens all three phases at once so the panel can be worked on safely.',
    look: 'A slanted blade between two terminals, with a dashed line to the handle.' },
  CONTACTOR_POLES: { shape: 'contactor-poles', name: 'Contactor power poles', short: 'Contactor poles', designation: 'K', kind: 'power', term: 'contactor',
    meaning: 'The heavy switches of a contactor that carry motor current. The dashed line shows they are moved by the coil.',
    look: 'A slanted blade like the disconnect, with a dashed link to the coil.' },
  TRANSFORMER: { shape: 'transformer', name: 'Control transformer', short: 'Transformer', designation: 'T', kind: 'power', term: 'control-transformer',
    meaning: 'Two coils side by side that step a voltage up or down. In a starter, 480 V in becomes 120 V out for the control circuit.',
    look: 'Two sets of loops facing each other, with the input on one side and the output on the other.' },
  GROUND: { shape: 'ground', name: 'Ground (PE)', short: 'Protective earth', designation: 'PE', kind: 'pe', term: 'ground',
    meaning: 'The connection to earth that keeps metal parts from becoming live in a fault.',
    look: 'A vertical wire ending in a set of shrinking horizontal bars.' },
  ESTOP: { shape: 'estop', name: 'Emergency stop', short: 'E-stop pushbutton', designation: 'S', kind: 'control', term: 'e-stop',
    meaning: 'A big red mushroom button with a normally closed contact. Pressing it opens the circuit and stops the machine.',
    look: 'A normally closed contact with a mushroom-shaped head.' },
  LAMP: { shape: 'lamp', name: 'Pilot light', short: 'Pilot light', designation: 'H', kind: 'control', term: 'lamp', shared: 'ladder',
    meaning: 'A small lamp that shows a status, such as running. The cross inside the circle marks it as a lamp.',
    look: 'A circle with a cross inside.' },
  RESISTOR: { shape: 'resistor', name: 'Resistor', short: 'Resistor', designation: 'R', kind: 'power', term: 'resistor',
    meaning: 'A part that holds back the current on purpose. Its value is given in ohms.',
    look: 'A narrow rectangle in the line. Some drawings use a zig-zag line instead.' },
  DC_SOURCE: { shape: 'battery', name: 'DC source (battery)', short: 'DC source', designation: 'G', kind: 'power', term: 'battery',
    meaning: 'A source of direct-current voltage. The long plate is the plus side and the short plate is the minus side.',
    look: 'Two parallel plates, one long and one short, with a wire to each.' },
  SENSOR: { shape: 'sensor', name: 'Sensor (proximity / photo-eye)', short: 'Sensor', designation: 'B', kind: 'control', term: 'sensor',
    meaning: 'An automatic input device (such as a proximity sensor or photo-eye) that detects a part or position and sends a 24 V DC signal to a PLC input.',
    look: 'A diamond in the circuit line with a small target dot inside, tagged B1, B2, and so on.' },
  TERMINAL: { shape: 'terminal', name: 'Terminal (terminal block)', short: 'Terminal', designation: 'X', kind: 'power', term: 'terminal-block',
    meaning: 'A point where a wire is clamped. On a terminal strip it is tagged with the strip and its number, such as X1:3. The wire passes straight through, so both sides are the same node.',
    look: 'A small open circle in the wire, with a tag such as X1:3 beside it. Some drawings use a small square instead.' },
};

export const SYMBOL_IDS = Object.keys(SYMBOLS);
// the handful lesson 1 teaches first; the symbol picker then tests exactly these
export const CORE_SYMBOLS = SYMBOL_IDS.filter((id) => SYMBOLS[id].core);
// ids that also exist in the Ladder course's symbol list, with the same meaning
export const SHARED_WITH_LADDER = SYMBOL_IDS.filter((id) => SYMBOLS[id].shared === 'ladder');
// Ladder SW_NO / SW_NC (maintained switches) are accepted as ids so cross-links never break; they draw as the NO/NC contact.
export const ID_ALIASES = { SW_NO: 'CONTACT_NO', SW_NC: 'CONTACT_NC' };
export const resolveSymbolId = (id) => (SYMBOLS[id] ? id : ID_ALIASES[id] || null);
export const symbolShape = (id) => { const r = resolveSymbolId(id); return r ? SYMBOLS[r].shape : null; };
export const symbolInfo = (id) => { const r = resolveSymbolId(id); return r ? { id: r, ...SYMBOLS[r] } : null; };
