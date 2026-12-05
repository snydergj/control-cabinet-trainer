// The 21-lesson beginner roadmap, as shown on the home screen ("coming soon" cards).
// Keep in sync with CURRICULUM.md: tests/content.test.mjs checks every title matches a
// "## Lesson NN: Title" heading there. When a lesson is written, add it to
// src/content/lessons/index.js; its roadmap entry here stays as-is (the registry wins).
export const ROADMAP = [
  { number: 1, title: 'The motor starter, one part at a time', build: true },
  { number: 2, title: 'Ohm\'s law and using a multimeter', build: true },
  { number: 3, title: 'Wire, AWG and wire color', build: true },
  { number: 4, title: 'Terminal blocks and wire numbering', build: true },
  { number: 5, title: 'Grounding and bonding', build: true },
  { number: 6, title: 'Pushbuttons, selector switches and pilot lights', build: true },
  { number: 7, title: 'Relays and relay logic', build: true },
  { number: 8, title: '24 V DC power supplies', build: true },
  { number: 9, title: 'PLC inputs', build: true },
  { number: 10, title: 'PLC outputs', build: true },
  { number: 11, title: 'Sensors: proximity, photoelectric, PNP and NPN', build: true },
  { number: 12, title: 'Motor basics and nameplates', build: true },
  { number: 13, title: 'Contactors vs relays', build: true },
  { number: 14, title: 'Overload relays in depth', build: true },
  { number: 15, title: 'The reversing starter', build: true },
  { number: 16, title: 'Variable frequency drive (VFD) basics', build: true },
  { number: 17, title: 'Safety relays and E-stop categories', build: true },
  { number: 18, title: 'Enclosures, NEMA ratings and heat load', build: true },
  { number: 19, title: 'Reading a full schematic set', build: true },
  { number: 20, title: 'Short-circuit current rating (SCCR) basics', build: true },
  { number: 21, title: 'Capstone: design review of a complete panel', build: true },
];
