// Snapshot of the terms this course shares with the Ladder Logic course (repo snydergj/ladder-logic-trainer).
// Source of truth for ids, expansions and aliases. Do NOT edit by hand to change wording: the ladder course owns it.
//   mode 'same'    = our glossary entry uses this definition word for word.
//   mode 'adapted' = same id and expansion, but our definition is rewritten for hardwired panels (the ladder one talks about PLC programs).
// Deep-link format is identical in both courses: <base>#glossary/<id>.
export const LADDER_BASE = 'https://snydergj.github.io/ladder-logic-trainer/';
export const ladderUrl = (id) => LADDER_BASE + '#glossary/' + id;
export const LADDER_SHARED = {
  "plc": {
    "term": "PLC",
    "expand": "Programmable Logic Controller",
    "aka": [],
    "mode": "same",
    "def": "A rugged little computer that runs a machine. It reads its inputs (buttons, sensors), runs your program, and switches its outputs (lamps, motors) on or off — over and over, many times a second."
  },
  "io": {
    "term": "I/O",
    "expand": "Inputs / Outputs",
    "aka": [
      "IO"
    ],
    "mode": "same",
    "def": "Everything wired to the PLC. Inputs bring information in (is the button pressed?). Outputs send commands out (turn the lamp on)."
  },
  "input": {
    "term": "Input",
    "expand": null,
    "aka": [
      "inputs"
    ],
    "mode": "same",
    "def": "A signal coming INTO the PLC from the machine, like a pushbutton or a sensor. The PLC only reads inputs; it never changes them."
  },
  "output": {
    "term": "Output",
    "expand": null,
    "aka": [
      "outputs"
    ],
    "mode": "same",
    "def": "A signal going OUT of the PLC to the machine, like a lamp, a horn or a motor starter. Your program decides when each output is on."
  },
  "field-device": {
    "term": "Field device",
    "expand": null,
    "aka": [
      "field devices"
    ],
    "mode": "same",
    "def": "A real piece of hardware out on the machine (“in the field”) that is wired to the PLC: buttons, switches, sensors, lamps, motors."
  },
  "pb": {
    "term": "PB",
    "expand": "PushButton",
    "aka": [
      "pushbutton",
      "push button",
      "pushbuttons"
    ],
    "mode": "same",
    "def": "A button you press with your finger. Most are momentary: they spring back when you let go. Tag names often end in _PB, like START_PB."
  },
  "momentary": {
    "term": "Momentary",
    "expand": null,
    "aka": [
      "momentary button",
      "spring return"
    ],
    "mode": "same",
    "def": "A device that only changes while you hold it, then springs back — like a doorbell button."
  },
  "no": {
    "term": "NO",
    "expand": "Normally Open",
    "aka": [
      "normally open",
      "N.O."
    ],
    "mode": "same",
    "def": "A device whose contacts are OPEN (no current) when nobody touches it. Press it and they close. A START button is usually NO."
  },
  "nc": {
    "term": "NC",
    "expand": "Normally Closed",
    "aka": [
      "normally closed",
      "N.C."
    ],
    "mode": "same",
    "def": "A device whose contacts are CLOSED (current flows) when nobody touches it. Press it and they open. A STOP button is usually NC."
  },
  "normally": {
    "term": "“Normally”",
    "expand": null,
    "aka": [
      "normal state",
      "at rest",
      "shelf state"
    ],
    "mode": "same",
    "def": "In NO / NC, “normally” means the device’s resting state: not pressed, not triggered, sitting on the shelf."
  },
  "lamp": {
    "term": "Pilot light",
    "expand": null,
    "aka": [
      "lamp",
      "indicator light",
      "pilot lamp",
      "LAMP"
    ],
    "mode": "same",
    "def": "A small panel light that shows a status, e.g. green = running. In ladder it is just an output bit."
  },
  "motor": {
    "term": "Motor",
    "expand": null,
    "aka": [
      "motors"
    ],
    "mode": "same",
    "def": "Turns electricity into motion (spins a conveyor, pump or fan). A PLC output usually switches a contactor that powers the motor."
  },
  "contactor": {
    "term": "Contactor",
    "expand": null,
    "aka": [
      "motor starter",
      "starter"
    ],
    "mode": "same",
    "def": "A heavy-duty electrically operated switch. The PLC’s small output energizes the contactor coil, and the contactor switches the big motor power."
  },
  "ol": {
    "term": "OL",
    "expand": "Overload (relay)",
    "aka": [
      "overload",
      "overload relay"
    ],
    "mode": "same",
    "def": "A protective device that trips if a motor draws too much current for too long. Its contact is usually NC: 1 = healthy, 0 = tripped."
  },
  "sensor": {
    "term": "Sensor",
    "expand": null,
    "aka": [
      "sensors",
      "prox",
      "proximity sensor",
      "photo eye",
      "limit switch"
    ],
    "mode": "same",
    "def": "An input device that detects something automatically — a part, a level, a position — without a person pressing it."
  },
  "e-stop": {
    "term": "E-stop",
    "expand": "Emergency stop",
    "aka": [
      "estop",
      "emergency stop"
    ],
    "mode": "same",
    "def": "The big red mushroom button. Real e-stops are wired to cut power through safety hardware, not just through the PLC program."
  },
  "safety-relay": {
    "term": "Safety relay",
    "expand": null,
    "aka": [
      "safety relays",
      "safety circuit",
      "safety PLC",
      "hardwired safety"
    ],
    "mode": "same",
    "def": "Certified hardware that cuts power when an E-stop or guard opens. Real emergency stops go through a safety relay (or a safety PLC), not just a normal PLC input and a rung."
  },
  "seal-in": {
    "term": "Seal-in",
    "expand": null,
    "aka": [
      "seal in",
      "holding contact",
      "self-holding"
    ],
    "mode": "same",
    "def": "A trick that keeps an output ON after a momentary START button is released: a contact of the output itself is placed in parallel with START, so the output “holds itself in”."
  },
  "latch": {
    "term": "Latch",
    "expand": null,
    "aka": [
      "latching",
      "latched"
    ],
    "mode": "same",
    "def": "Anything that stays ON after the thing that turned it on goes away — a seal-in rung or an OTL coil."
  },
  "contact": {
    "term": "Contact",
    "expand": null,
    "aka": [
      "contacts"
    ],
    "mode": "adapted",
    "def": "A condition on the left side of a rung. It looks like two short vertical bars ‑| |‑. It checks a bit and either lets power through or blocks it."
  },
  "coil": {
    "term": "Coil",
    "expand": null,
    "aka": [
      "coils",
      "output coil"
    ],
    "mode": "adapted",
    "def": "An output instruction at the right end of a rung, drawn as ‑( )‑. When power reaches it, it turns its bit ON."
  },
  "series": {
    "term": "Series",
    "expand": null,
    "aka": [
      "in series",
      "AND logic"
    ],
    "mode": "adapted",
    "def": "Contacts placed one after another on the same line. Power must get through ALL of them, so series means AND."
  },
  "fail-safe": {
    "term": "Fail-safe",
    "expand": null,
    "aka": [
      "failsafe"
    ],
    "mode": "adapted",
    "def": "Designing so that a failure (a broken wire, lost power) leads to the SAFE state. Example: STOP buttons are wired NC and programmed with XIC, so a broken wire makes the bit 0 and stops the machine."
  },
  "wire-break": {
    "term": "Wire-break",
    "expand": null,
    "aka": [
      "broken wire",
      "cut wire",
      "open wire",
      "open circuit",
      "wire break"
    ],
    "mode": "adapted",
    "def": "A field wire that comes loose or is cut. The PLC input then reads 0 (no current). With NC + XIC that stops the machine — you notice immediately. With NO + XIO the machine can keep running and the button no longer works."
  },
  "energized": {
    "term": "Energized",
    "expand": null,
    "aka": [
      "de-energized",
      "energize",
      "energise"
    ],
    "mode": "adapted",
    "def": "Energized = has power = ON. De-energized = no power = OFF. “Output energize” (OTE) means “turn this output on”."
  },
  "interlock": {
    "term": "Interlock",
    "expand": null,
    "aka": [
      "interlocks",
      "permissive"
    ],
    "mode": "adapted",
    "def": "A condition that must be OK before something is allowed to run, e.g. “guard door closed” in series with the motor rung."
  }
};
