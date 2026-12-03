// The 21-lesson beginner roadmap, as shown on the home screen ("coming soon" cards).
// Keep in sync with CURRICULUM.md: tests/content.test.mjs checks every title matches a
// "## Lesson NN: Title" heading there. When a lesson is written, add it to
// src/content/lessons/index.js; its roadmap entry here stays as-is (the registry wins).
export const ROADMAP = [
  { number: 1, title: 'The motor starter, one part at a time', build: true },
  { number: 2, title: 'Ohm\'s law and using a multimeter', build: false },
  { number: 3, title: 'Wire, AWG and wire color', build: false },
  { number: 4, title: 'Terminal blocks and wire numbering', build: false },
  { number: 5, title: 'Grounding and bonding', build: false },
  { number: 6, title: 'Pushbuttons, selector switches and pilot lights', build: false },
  { number: 7, title: 'Relays and relay logic', build: false },
  { number: 8, title: '24 V DC power supplies', build: false },
  { number: 9, title: 'PLC inputs', build: false },
  { number: 10, title: 'PLC outputs', build: false },
  { number: 11, title: 'Sensors: proximity, photoelectric, PNP and NPN', build: false },
  { number: 12, title: 'Motor basics and nameplates', build: false },
  { number: 13, title: 'Contactors vs relays', build: false },
  { number: 14, title: 'Overload relays in depth', build: false },
  { number: 15, title: 'The reversing starter', build: false },
  { number: 16, title: 'Variable frequency drive (VFD) basics', build: false },
  { number: 17, title: 'Safety relays and E-stop categories', build: false },
  { number: 18, title: 'Enclosures, NEMA ratings and heat load', build: false },
  { number: 19, title: 'Reading a full schematic set', build: false },
  { number: 20, title: 'Short-circuit current rating (SCCR) basics', build: false },
  { number: 21, title: 'Capstone: design review of a complete panel', build: false },
];
