# Content guide: how to add a lesson

This is the contract for adding lessons to **Cabinet Lab** (the Control Cabinet Trainer; the repo and the web address keep the name `control-cabinet-trainer`). A fresh agent (or a person) should be able to follow it end to end. The roadmap of what to write is in `CURRICULUM.md`. This file says **how**.

**Audience:** interns who are new to electronics and automation. If a word could be new to them, it goes in the glossary and gets linked.

Everything is plain data (JavaScript objects). You do not touch React code to add a normal lesson.

**This guide follows the shared style guide v1.1** (`/workspace/training-coordinator/style-guide.md`, read-only for lesson writers) that keeps Ladder Lab, Cabinet Lab and Automation Lab looking and behaving alike. Where this file and the style guide differ, the style guide wins; tell the coordinator.

**Names the learner sees:** the course is **Cabinet Lab** (plain text; the old all-caps, slashed logo styling is retired). The steps are **Slides**, **Quiz**, **Build** and (lesson 1's wiring canvas only) **Review**. Route names stay `learn`, `quiz`, `build`, `review`.

## 0. One program with the Ladder Logic course

Gabe's courses are meant to feel like one program. This guide therefore follows the **approved lesson format of the Ladder Logic course**. When in doubt, read the reference (read-only, never edit it):

- `/workspace/ladder-trainer/curriculum/LESSON_FORMAT.md` (the format), `PLAN.md` and `DAILY_RUN.md` (the daily rhythm)
- the live example `/workspace/ladder-trainer/lessons/lesson-01.js`, `glossary.js` and `widgets.js`
- live site: https://snydergj.github.io/ladder-logic-trainer/

The shared rules, in short:

1. **Beginners.** Every abbreviation is spelled out at first use. Lesson 1 is very basic.
2. **One concept per slide**: what it is, what it is used for, a real-world analogy, do's and don'ts, and a short real-world note.
3. **Slides follow the real system's order** and the last slide is a **recap** (type `recap`).
4. **Interactivity is the core.** A **widget on most slides (70% or more; the tests enforce it)** with a "try it" list and a challenge. Wherever it fits, include a side-by-side NC-vs-NO "cut the wire" comparison (see the `stopcmp` widget).
5. **A glossary with deep links**; shared terms keep the same ids and wording as the ladder glossary (section 4).
6. **A Quiz of 8 questions with a pass mark of 7, then a Build.** Every lesson has a Build (section 6b). The flow is **Slides / Quiz / Build** (plus **Review** for the wiring-canvas Build in lesson 1).
7. **Pro tips are random and occasional** (chance 0.33, 25 s cooldown, no repeats until the pool is used up, can be turned off). Do not make them fire every time.
8. **One lesson every 3 days** on the dated plan in `CURRICULUM.md` (since lesson 5, so each lesson can be proofread; lessons 1 to 4 were daily or near-daily).

The step is called **Quiz** everywhere the learner sees it (it was briefly "Check", then "Test"). The Build step's **Check build** button, which grades the work, keeps its name. The route is `#lesson/N/quiz`.

---

## 1. The 10-step recipe

1. Open `CURRICULUM.md`. Find the **lowest-numbered lesson with `**Status:** Todo`**. Write only that one.
2. Copy `src/content/lessons/lesson-01.js` to `src/content/lessons/lesson-NN.js` (two digits: `lesson-02.js`). Keep its comments; remove lesson 1's content.
3. Fill in the lesson (sections 2 to 6 below, widgets in section 5b).
4. Add every new term to `src/content/glossary.js` (section 4).
5. Register the lesson in `src/content/lessons/index.js`: add an `import` and append it to `LESSONS`, in number order.
6. In `CURRICULUM.md`, change that lesson's `**Status:** Todo` to `**Status:** Done` (also in the dated plan table). Fill in `**New glossary terms:**` with what you really added if it changed.
7. Run `npm run test:content`. Fix every failure (they tell you exactly what is wrong).
8. Run `npm test` (content, style, engine, rungs, tips), `npm run build`, then `npm run test:e2e` (it clicks through every widget of every lesson). All must pass.
9. Look at it: `npm run preview`, open `#lesson/NN/s/1`, and click through every slide. Check nothing overlaps, every underlined word opens a definition, every widget responds and its challenge can be finished, and the Quiz and the Build work (on a phone-width window too: the interactive part comes first).
10. Commit with a message like `Add lesson NN: <title>` and push to `main`. Do not post anywhere else. Do not delete files.

**Every lesson has a Build.** Lesson 1 uses the wiring canvas (`build: { scenario: 'm1' }`). Lessons 2 to 21 each use a rule-graded **mini-Build** (`build: { kind: 'mini', ... }`, section 6b). Add the lesson's `seeAlso` card (section 6c).

---

## 2. File shape (`lesson-NN.js`)

```js
const lesson = {
  id: 'lesson-02',            // 'lesson-' + two-digit number. Must match the file name.
  number: 2,
  title: "Ohm's law and using a multimeter",   // must match the heading in CURRICULUM.md
  summary: 'One or two plain sentences for the lesson card on the home screen.',
  level: 'Beginner',
  minutes: 30,
  standards: ['UL 508A', 'NEC'],   // standards cited by section number in this lesson (may be [])
  build: { kind: 'mini', title, brief, task, checks, solution, success },   // section 6b. (Lesson 1 only: { scenario: 'm1' }.)
  seeAlso: [ { kind: 'program', course: 'ladder', lesson: 5, title: '...' } ],   // section 6c; 1 to 3 links

  diagram: { width: 780, height: 420, layers: [ /* optional, section 5 */ ] },

  slides: [ /* section 3 */ ],

  quiz: { passMark: 7, questions: [ /* section 6 */ ] },
};
export default lesson;
```

`diagram` is optional. A lesson with no diagram simply shows slides with text and figures.

---

## 3. Slides

A lesson is **12 to 20 slides** (a test enforces it; lesson 1 has 26 and carries a `lengthException` note because it also teaches the symbol set and the electricity basics). There are three slide types. **Every slide needs a `short` label (14 characters or fewer; shown in the build-up trail) and, on 70% or more of the slides, a `widget` (section 5b).** Every slide has a unique `id` (kebab-case) and a `title` of 60 characters or fewer, with no markup.

### Slide ordering (the flow rule)

**Slides follow the flow.** Follow the way power (or a signal) moves through the circuit: source first, then each part in the order the current reaches it, then the load or output. Each slide adds exactly one part to the picture built up so far.

- Start with 1 to 3 short `intro` slides: "what you need to know first".
- Then one `component` slide per part, in flow order.
- If a lesson has both a power path and a control path, **all power slides come before all control slides** (a test enforces this).
- End with a `recap` slide (type `recap`, the last slide of the lesson) that traces the whole thing, usually with a checklist widget. Set `abbrTable: true` on it to list every abbreviation used in the lesson.
- `trail: false` keeps an intro or recap slide out of the trail chips (component slides are in the trail by default).

### `intro` slide

```js
{ id: 'ac-dc', type: 'intro', title: 'AC and DC', short: 'AC vs DC', trail: false,
  widget: { type: 'acdc', caption: '...', tryIt: ['...'], challenge: { need: ['ac', 'dc'], text: '...', doneText: '...' } },
  figure: 'acdc',   // figure optional (shown only when there is no widget)
  body: ['Paragraph. Each string is one paragraph.', 'Another paragraph.'],   // required, at least 1
  bullets: ['Short bullet.'],            // optional
  remember: 'One sentence to remember.', // optional (shown in an amber box: amber is for caution and "remember" boxes)
  layer: 14, highlight: 'none' }         // optional: show the diagram up to this layer
```

Available `figure` names are in `src/content/symbolNames.js` (`FIGURE_NAMES`): `water, acdc, threephase, twocircuits, nonc, faults, symbols`. To make a new figure, add a small SVG component to `src/components/Figures.jsx` and its name to `FIGURE_NAMES`. Keep to the existing colors and style.

### `component` slide (one per part)

```js
{
  id: 'fuses', type: 'component', section: 'power',   // 'power' | 'control' | 'signal' | 'general'
  title: 'Branch fuses', short: 'Fuses',
  widget: { /* section 5b */ },
  abbr: 'F',                       // the abbreviation, if there is one (optional)
  tag: 'F1, F2, F3',               // required: the label used on drawings (section 5c: one letter plus a number)
  symbol: 'fuse',                  // optional: a name from SYMBOL_NAMES (symbolNames.js)
  layer: 2,                        // required if the lesson has a diagram: index in diagram.layers
  what: 'What it is, in one or two plain sentences.',          // required
  usedFor: 'What it is used for, in plain words.',              // required
  analogy: 'It works like the breaker in your house.',          // required (the "real-world analogy" card)
  terminals: [ { label: 'L1, L2, L3 (top)', meaning: 'Power in from the disconnect.' } ],  // at least 1
  dos:    ['At least two.', 'Short, concrete.'],
  donts:  ['At least two.', 'Short, concrete.'],
  remember: 'One sentence.',
  note: 'One short, practical real-world sentence a technician would tell you.',   // REQUIRED on component slides (shown as "In the real world:")
  brands: 'a magnetic contactor or a motor starter.',   // optional: "Some brands call this..." (generic names only, no vendor names)
  calc: 'ohms',                         // optional: embeds a shared calculator card (section 5e)
  refs: ['UL 508A Section 31', 'NEC 430.52'],   // optional, see section 7
}
```

Rules:

- `section: 'power'` and `'control'` are for circuit parts. Use `'signal'` for sensors and PLC I/O, and `'general'` for tools or concepts that are not circuit parts (a multimeter, a wire gauge chart).
- For things without a drawing symbol, omit `symbol`. For things with no diagram position, omit `layer` (only if the lesson has no `diagram`).
- Layers must never go backwards from one component slide to the next. This keeps the picture cumulative.
- If you need a new drawing symbol, add it to `src/components/Symbols.jsx` (see how `fuse` is drawn: vertical, leads at plus or minus 26) and add its name to `SYMBOL_NAMES` in `src/content/symbolNames.js`. The test suite checks every symbol name used exists.

### `recap` slide

Like `intro`, plus an optional `steps: ['...', '...']` list (rendered as a numbered list).

---

## 4. The glossary and the linking rules

Terms live in `src/content/glossary.js`, one entry per term:

```js
E('fuse', 'fuse', 'FU',
  'A part with a thin link inside that melts and opens the circuit if too much current flows.',   // plain definition
  'Protects wiring and equipment from short circuits.',                                           // what it is used for
  ['short-circuit', 'branch-circuit', 'time-delay-fuse']),                                         // related term ids
```

Arguments in order: `id` (kebab-case, unique), `term` (lower case unless a proper noun), `abbr` (abbreviation, or `null`; this is also the spelled-out `expand` for shared terms), plain definition, "what it's used for", related ids (each must exist).

### Shared terms (same ids and wording as the Ladder Logic course)

`src/content/ladderShared.js` holds a snapshot of the terms the ladder glossary and this one have in common (`plc, io, input, output, field-device, pb, momentary, no, nc, normally, lamp, motor, contactor, ol, e-stop, safety-relay, seal-in, latch, contact, coil, series, fail-safe, wire-break, energized`) plus `sensor` and `interlock`, which this course has not needed yet. Rules:

- **Use the ladder id** (for example `ol`, not `overload-relay`; `pb`, not `pushbutton`) so deep links match across courses. If you need a term that exists in the ladder glossary (`/workspace/ladder-trainer/glossary.js`), copy its id and `expand` and use its `def` word for word; if the wording is PLC-specific, add an `adapted` entry in `ladderShared.js` and write our own `def`.
- The `shared` mode is `same` (the `def` is replaced by the ladder wording automatically), or `adapted` (we keep our wording but still link across).
- When you add a term the ladder course also has, add it to `LADDER_SHARED` with its `mode`. The tests check that ids, expansions and `same` definitions are identical to the snapshot.
- In text you can write `[[ol]]`, `[[ol|overload]]`, or `[[Overload|ol]]`. Aliases from the ladder glossary (`aka`) also resolve.

### Deep links and cross-references

Every term has a deep link in the same shape as the ladder course: `https://snydergj.github.io/control-cabinet-trainer/#glossary/<id>` (the `url` field). Terms shared with the ladder course also get a `ladder` field, `https://snydergj.github.io/ladder-logic-trainer/#glossary/<id>`, shown as "Also in the Ladder Logic course" in the definition popover and on the glossary page. These fields are computed in `glossary.js`; you never type them.

**Do not write the "lessons it appears in" list.** It is computed from the lesson text, so it can never go stale. A glossary term that no lesson uses fails the tests; remove it or use it.

### Linking in lesson text

In **any** string of a lesson (slides and quiz), write:

| You write | Shown as |
|---|---|
| `[[fuse]]` | fuse (tappable, opens the popover) |
| `[[fuse\|Fuses]]` | Fuses (your own wording; use it for plurals, capital letters, or inflections) |
| `**bold**` | bold |

Rules (the tests enforce the starred ones):

1. \* **Every link must resolve** to a glossary id.
2. \* **Every abbreviation is defined at first use.** The first time a term is linked in a lesson, the app automatically adds its abbreviation, so `[[overload-relay]]` shows as "overload relay (OL)". You never type the abbreviation next to it yourself. But you **must not use an abbreviation as a bare word before** the term has been linked in that lesson. If you want to write "PE", link `[[ground]]` or the PE term first.
3. Link a term the **first time** it appears in the lesson. Linking it again later is fine but not needed.
4. A term defined in an earlier lesson is already in the glossary, so do not add it again, but link it again the first time you use it in the new lesson.
5. Link terms in slide text. Option text in quiz answers must **not** contain links (the question text may).
6. Never copy text from UL 508A, the NEC, or a vendor manual into a definition. Write your own words.
7. Definitions are 1 to 3 short sentences. No jargon inside a definition unless that jargon is also linked or is listed in `related`.

---

## 5. Diagram layers (optional, for lessons with a drawing)

A diagram is a stack of layers drawn in order. A slide's `layer: N` shows layers 0 to N, with layer N glowing cyan (set `highlight: 'none'` to glow nothing, or `highlight: [2, 3]` to glow specific layers). Each layer is `{ id, items: [...] }`. Items:

```js
{ t: 'line', pts: [[x, y], [x, y]], kind: 'power' | 'control' | 'pe', dash: true }
{ t: 'dot', x, y, kind }
{ t: 'text', x, y, text, anchor: 'start' | 'middle' | 'end', kind }
{ t: 'wno', x, y, text: '3' }          // a node-based wire number (section 5c)
{ t: 'sym', name: 'fuse', x, y, rot: 0 | -90, label: 'F1-F3', sub: 'Branch fuses', lx: 22, ly: -4, anchor, inner, kind }
```

The drawing is 780 by 420. Power runs top to bottom on the left, control runs left to right on the right. Keep labels clear of symbols: use `lx` and `ly` to move them, and **look at the rendered slide** before you commit. See `lesson-01.js` for a worked example.

---

## 5c. Tags, wire numbers and colours (style guide sections 5 and 6)

**Tags on drawings** are one letter plus a number: `Q1` disconnect or breaker, `F1` fuse, `K1` contactor or relay, `S1` switch or pushbutton, `H1` lamp, `M1` motor, `T1` transformer, `G1` supply, `B1` sensor, `X1:3` terminal 3 of strip X1, `PE` protective earth. **`OL1` is the only two-letter exception.** Old two-letter forms (`QS`, `FU`, `SB`, `CR`) are not used. In a slide's `tag` field write them like `F1, F2, F3`.

**Program tags** (widget `devices[].tag`, rung tokens) are `UPPER_SNAKE` and say what the device does: `START_PB`, `STOP_PB`, `ESTOP_PB`, `MOTOR_OL`, `LAMP_A`. Give each device a `desig` (the drawing tag, for example `S3`) so the picture and the program agree. Never use a bare `START`, `STOP` or `ESTOP`. (`FU:` in `rungs.js` is engine syntax for a fuse and stays.)

**Wire numbers are node-based.** One number per electrical node, the same number at every end of every wire that touches it. Control nodes are numbered `1, 2, 3 ...` in rung order (from the transformer's `X1`, through the fuse, E-stop, Stop, Start with its seal-in, the coil and the overload contact, to `X2`). Line side is `L1/L2/L3`, ground is `PE`. In this course the power nodes after the disconnect continue the count (6, 7, 8 ...) in flow order. A terminal block passes a wire straight through, so both of its sides carry the same number; terminal numbers (`X1:3`) and wire numbers are separate and often differ (lesson 4 teaches this, and `chainNumbers` in `src/engine/terminals.js` is the reference). In drawings use `{ t: 'wno' }` items (diagram layers) or let `RungDrawing` number them. The Build's printable wiring list (`wiringList` in `src/engine/rules.js`) uses the same scheme.

**Drawings** show contacts at rest (NO open, NC closed) and number the rungs.

**Colours** (tokens in `src/styles.css`, constants in `src/content/palette.js`):

| Colour | Use |
|---|---|
| **Red** `#ff4d5e` | **stop, fault, alarm, fail, E-stop only.** Never a supply rail, a phase or "control wiring". |
| Amber `#ffb020` | caution, "remember" boxes, +V / L+ rails |
| Cyan `#38bdf8` | 0 V rails, links, selection, focus, the newest part |
| Green `#25e07c` | energized, on, pass. Wire-off `#3a4a68`, wire-on `#25e07c` |
| Violet `#a78bfa` | AC control wiring in this course's drawings (a training colour) |
| Brown / pink / grey | the three phases in drawings (training colours) |

Real panel wire colours are taught in lesson 3 as "common practice, check your site's standard". Text uses system fonts at 14px with a mono stack for tags. **Every animation must respect `prefers-reduced-motion`** (one global rule in `styles.css` does it; keep animations on CSS, not on timers).

## 5d. Symbols (a reusable module) and the glossary

Drawing symbols are a **registry**, not per-lesson code: `src/content/symbols.js` holds `SYMBOLS` keyed by `UPPER_SNAKE` ids (`CONTACT_NO`, `CONTACT_NC`, `COIL`, `PB_NO`, `PB_NC`, `FUSE`, `OVERLOAD`, `MOTOR`, and more). Each entry has a `shape` (the drawing in `src/components/Symbols.jsx`), a `name`, a `meaning`, a "how to spot it" line, its drawing `designation` letter and its glossary `term`. `SymbolImage` draws any entry as inline SVG. Ids shared with the Ladder Lab (`PB_NO`, `PB_NC`, `MOTOR`, `LAMP`; `SW_NO`/`SW_NC` resolve to the contacts) **must keep the same id**; do not rename them. To add a symbol: draw it in `Symbols.jsx`, add the shape to `symbolNames.js`, add the registry entry and a glossary term, and the tests check the rest.

**Teach before you test.** Core symbols are taught by a `symbolguide` widget (with the optional ungraded warm-up) and only then asked by a `symbols` picker. The test fails if the picker asks a symbol no earlier slide taught.

**Glossary symbols.** Terms for devices show their symbol (image, name, designation, meaning, "Spot it") on the glossary page and in the popover. The glossary page has a **Symbols** filter. A term links to its symbol through `SYMBOL_FOR` in `glossary.js`; four terms exist only for symbols (`no-contact`, `nc-contact`, `pb-no`, `pb-nc`). Deep link example: `#glossary/no-contact`.

## 5e. Calculators (shared set)

Embed a calculator when the lesson does maths: add `calc: '<id>'` to a slide (or `calc` to a quiz question). The shared set, defined once in `src/content/calcs.js` and drawn by `Calculator.jsx`, is `ohms` (lessons 1, 2 and 8), `vdrop` (lesson 3), `fla` (lessons 12 to 14), `loop-scale` and `timer-preset` (used by the other Labs). Rules for every calculator: fields labelled with units; the formula shown in words and as an equation; a **Reset** button; default values marked as examples; **red only for invalid input**; no network, no AI, no copied code tables. The DOM hooks are `.calc`, `.calc-result`, `.calc-invalid` and `data-calc`. Add a new calculator by adding an entry to `CALCS` (inputs, `compute`) and a line in `tests/style.test.mjs`.


---

## 5b. Interactive widgets (the core of every lesson)

Most slides carry a `widget`. A widget is **data**, not React code:

```js
widget: {
  type: 'rungs',                       // one of the types below
  caption: 'One line above the widget. Glossary links are allowed.',
  tryIt: ['Hold START: the motor runs.', 'Let go: it stops.'],            // 1 to 3 "👉" steps
  challenge: { need: ['on:K1', 'off:K1'],                                  // named events; turns green when all happened
               text: 'Hold the button, then let go.', doneText: 'You just saw a coil switch a motor.' },
  /* ...config for the type... */
}
```

The slide shows it on the right under a green **TRY IT** badge. All text in a widget is checked like slide text (links resolve, sentence length, abbreviation first use). `npm run test:content` validates every widget against `src/content/widgetTypes.js`, including that each `challenge.need` event can really be emitted.

| type | what it is | config | events |
|---|---|---|---|
| `explorer` | tap parts of the lesson's finished drawing | (needs `diagram`) | `explored` |
| `powerpath` | the live power path: supply, disconnect (flip, lock out), fuses (click to blow), contactor coil, overload (jam, trip, reset), motor (spin, swap phases, single-phase) | `parts` (subset of supply, disconnect, fuses, contactor, overload, motor, in order), `controls` (disc, loto, blow, coil, coiltoggle, jam, reset, swap) | `disc-on disc-off locked blown replace coil-on closed jam tripped reset swap running single-phase` |
| `starter` | the whole starter with the Start/Stop circuit attached | `controls` | all of the above plus `press:`/`cut:`/`on:`/`hold:` events |
| `rungs` | **the generic hardwired-rung lab**: draw a rung, press/latch/cut real devices, watch the coil and motor/lamp | `rungs`, `devices`, `outputs` (below) | `press:TAG cut:TAG on:COIL off:COIL hold:COIL` |
| `stopcmp` | NC Stop vs NO Stop + relay side by side, each with a **Cut the wire** button | none | same, prefixed `L:` or `R:` |
| `flow`, `acdc`, `phases`, `probes`, `faults`, `ground`, `transformer`, `shortfuse` | concept widgets used in lesson 1 | none | see `widgetTypes.js` |
| `symbolguide` | **teaches** symbols: tap a card to read the name, meaning and how to spot it; an optional ungraded "what do you already know" warm-up | `symbols: [registry ids]` | `all-seen` |
| `symbols` | **tests** symbols: tap the matching drawing for each name. It may only ask symbols an earlier `symbolguide` slide taught (a test enforces this) | `ask: [{symbol, name}]`, `choices: [registry ids]` | `solved` |
| `checklist` | tick-off list | `items: [...]` | `all` |
| `gauge` | AWG sizes drawn to scale from the gauge formula (lesson 3) | `sizes: [AWG]`, `start` | `thinnest thickest size:N` |
| `wireheat` | current vs wire size on a labelled training heat model, not an ampacity table (lesson 3) | `sizes`, `amps`, `start` | `hot fixed cool` |
| `vrun` | voltage drop along a two-wire run; uses the `vdrop` calculator maths (lesson 3) | `volts`, `amps`, `lengths`, `sizes`, `limit` | `long size big-drop fixed` |
| `bend` | bend solid and stranded wire until the solid one cracks (lesson 3) | `solidLife` | `bend:solid bend:stranded cracked` |
| `strip` | pick a strip length for a ferrule (lesson 3) | `target`, `tol`, `lengths` (mm) | `short long right` |
| `match` | match each item to one shared option, with a `why` per item (generic; lesson 3 uses it for materials, jacket print and wire colours) | `options: [{value,text,swatch?}]`, `items: [{id,text,answer,why}]` | `matched wrong` |
| `tstrip` | a terminal strip on a DIN rail: add jumpers and see which terminals become one node; warns about a jumper the drawing does not show (lesson 4) | `count`, `strip`, `labels`, `goal: [[terminal numbers]]`, `start` | `jumper unjumper goal wrong` |
| `wirenum` | node-based wire numbers along one series path; a terminal block (`pass: true`) keeps the number, a device starts the next one; uses `chainNumbers` in `src/engine/terminals.js` (lesson 4) | `chain: [{tag,name,pass}]`, `from`, `to`, `numbers` | `numbered same wrong` |
| `torque` | tighten a screw clamp to example torques: too loose, right, too tight, shown in N·m and lb-in (lesson 4) | `target`, `tol`, `values`, `unit` | `loose right tight` |
| `faultloop` | a live wire touches a metal box: pick the fault path and read the fault current (Ohm's law), the box voltage and whether the fuse opens fast, slowly or never; hold to touch the box. Uses `faultLoop` in `src/engine/grounding.js` (lesson 5) | `paths: [{id,label,ohms (null = none)}]`, `volts`, `rLine`, `fuseAmps`, `rBody` (example values) | `fast slow never touch shock path:ID` |
| `bondmap` | bond each metal part back to the ground bar; a part counts only when its own bond is good and the part it bonds to is grounded. Uses `bondState` (lesson 5) | `parts` (subset of backplate, rail, enclosure, door, motor), `start: {part: method}` | `all-bonded bad bonded:PART` |
| `x2bond` | a 120 V control circuit fed from X1/X2: choose which side is bonded, rub wire 2 or 3 against grounded metal, press Start and Stop. Uses `controlState` (lesson 5) | `bonds` (subset of X2, X1, none), `faults` (subset of 1, 2, 3), `start` | `bond:X2 bond:X1 bond:none blown runaway hidden running stopped` |
| `opbench` | press, hold, twist or turn an operator (flush, extended, mushroom, emergency stop, selectors) and watch its contact blocks open and close. Uses `src/engine/operators.js` (lesson 6) | `ops` (operator ids), `blocks` (optional per-operator blocks), `colors` | `used returned stayed released` and `used:ID returned:ID stayed:ID released:ID` |
| `blockstack` | add NO and NC contact blocks behind one operator and press it; one press flips every block (lesson 6) | `op`, `max`, `start`, `goal`, `goalText` | `add:NO add:NC removed pressed goal` |
| `pilotbench` | pilot lights wired to power, the contactor or the overload; start the motor, trip the overload, push-to-test, burn out a bulb. Uses `lampLit` (lesson 6) | `lamps: [{id,desig,label,color,source}]`, `controls`, `start` | `run stop tripped ptt ptt-lit burnt found-bulb lit:ID` |

### The `rungs` widget (use this one most; it needs no React)

```js
widget: { type: 'rungs',
  rungs: [{ logic: ['NC:ESTOP_PB', 'NC:STOP_PB', { or: [['NO:START_PB'], ['K:K1']] }, 'NC:MOTOR_OL'], coil: 'K1', label: 'coil' }],
  devices: [ { tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red', cuttable: true },
             { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' } ],   // tag = program name, desig = drawing tag   // kind: pb (hold) | latch | switch (click)
  outputs: [{ coil: 'K1', label: 'Motor', show: 'motor', onText: 'RUNNING', offText: 'STOPPED' }],  // show: motor | lamp
  /* caption, tryIt, challenge as above */ }
```

Rung tokens are hardwired relay-panel contacts (this mirrors the ladder course's compact rung format, but in panel terms):
`NO:TAG` closed while device TAG is pressed; `NC:TAG` closed unless TAG is pressed (Stop, E-stop, overload contact); `K:COIL` the coil's own auxiliary NO contact (the seal-in); `KB:COIL` its NC contact; `FU:TAG` a fuse; `{ or: [[...], [...]] }` parallel branches. Every device in a rung needs a button in `devices`, and every `output.coil` must be a rung coil (tests check both). A **cut wire** makes that device's contact open, whatever it is: an NC device with a cut wire looks pressed (fail-safe), an NO device with a cut wire can never close. Coil memory from the last solve gives the seal-in behaviour.

### Rules of thumb (from the ladder format)

- The widget teaches the slide's one concept. Keep it small. Prefer something the learner can **break** (cut a wire, blow a fuse, trip the overload) over something they only watch.
- Include a **challenge** on every widget, phrased so a beginner knows when they are done.
- Wherever a lesson could be wired fail-safe or not, show the **NC vs NO "cut the wire"** comparison (`stopcmp`, or two `rungs` widgets).
- Need a new kind of widget? Add a small component to `src/components/widgets/Concepts.jsx`, register it in `widgets/index.jsx`, and describe it in `src/content/widgetTypes.js` (events and validation). Add a check for it to `tests/verify.cjs`.

---

## 6. Quiz format


```js
quiz: {
  passMark: 7,                 // always 7 of 8 (the shared format)
  questions: [
    { id: 'Q1', topic: 'Voltage and current', q: 'In the water-pipe comparison, what does [[voltage]] match?',
      opts: [
        { text: 'The water pressure pushing the flow', ok: true,  why: 'Right. Voltage is the push.' },
        { text: 'How much water flows each second',   ok: false, why: 'That is current (amps).' },
        { text: 'The size of the pipe',               ok: false, why: 'Pipe size is closer to resistance.' },
      ] },
  ],
}
```

- **Exactly 8 questions per lesson** and **`passMark: 7`**, 3 to 4 options each, **exactly one** `ok: true`. The tests enforce both. Passing unlocks the Build (section 6b). On a fail the learner sees **Back to the slides** and **Retry**. Keep this gate.
- Questions and answers are shuffled on every attempt, so never write "all of the above" or "the first option".
- Cover the lesson's main concepts, one question each; at least two should be "what happens if..." questions that match a widget the learner played with.
- **Every option needs a `why`**, written in advance. The "why" is shown when someone picks that option, and it must say why that answer is right or wrong in beginner words. Never leave it empty. (The optional AI tutor is off. Do not add keys or secrets.)
- Question ids are `Q1`, `Q2`, and so on, unique within the lesson. Mix up where the correct answer sits.
- Test understanding, not memory of numbers. Prefer "what would happen if..." and "which part does...".

---

## 6b. Build (every lesson)

Every lesson ends with a **Build** after the Quiz. Lesson 1's Build is the wiring canvas. **Lessons 2 to 21 use a mini-Build**: a short, hands-on task graded by rules (never by "looks right"). The framework is `src/engine/minibuild.js` (pure, tested) with the UI in `src/components/MiniBuild.jsx`. Two task types exist:

```js
build: { kind: 'mini', title: 'Set up the meter', brief: 'Plain-language task.',
  task: { type: 'assign',                       // pick a value for each slot
          slots: [ { id: 'dial', label: 'Meter dial', options: [ { value: 'vac', text: 'AC volts' }, ... ] } ] },
          // (a slot may also be a number field)
  checks: [ { id: 'dial', label: 'The dial is on AC volts', slot: 'dial', equals: 'vac', hint: 'Why, in beginner words.' } ],   // equals | oneOf | range | tolerance
  solution: { dial: 'vac' },                     // must pass every check (the tests verify it)
  success: 'One friendly sentence.' }
// or task: { type: 'relay', coil: 'K1', desig: 'K1', palette: [...], layout: ['a','b',{ or: [['c'],['d']] },'e'], scenarios: [...] }
//   the learner fills a hardwired rung; each scenario is a list of steps { press, cut, expect } that is run on the rung solver
```

If the Build needs maths, add `calc: '<id>'` to the build object and the shared calculator card is shown beside the task (lesson 3 uses `vdrop`). Behaviour you get for free: a **Check build** button; a tick or cross per check with its hint; after **two misses** a **Show solution** button; a **Reset** button; a success box. Working examples to copy are in `src/content/buildExamples.js` and can be opened in the app at `#demo/build/meter` and `#demo/build/relay`. The planned Build idea for each lesson is in `CURRICULUM.md` (the **Build:** line). Passing the Quiz unlocks the Build; finishing the Build completes the lesson (lesson 1 counts as built when **Check build** comes back clean).

## 6c. Locking, phones, see-also and feedback

- **Soft lock.** The next lesson stays "locked" until the previous lesson's Quiz **and** Build are done, but is never blocked: the home card and the lesson page show **peek anyway**. The rule is the pure helper `src/engine/progress.js` (`lockInfo`).
- **Phones.** On a narrow screen the interactive part (widget, calculator, build) goes **first**, then the text.
- **See-also card.** The last slide of every lesson ends with a card of 1 to 3 links to the other Labs: **Program it** (Ladder Lab), **Wire it** (Cabinet Lab), **Pick or understand the device** (Automation Lab), in that order. Write it as the lesson's `seeAlso: [{ kind, course, lesson | term, title, why }]`. Lesson numbers and titles come from each course's own roadmap; links to lessons that are not published yet may not open until they are.
- **Report an issue.** A button and form (`Feedback.jsx`) that is **hidden** until `FEEDBACK.enabled` and `FEEDBACK.endpoint` are set in `src/config.js` (the shared endpoint does not exist yet). The form sends the comment, an optional screenshot (under 2 MB) and an optional name, plus the course, lesson, slide, page address and browser. **No token or key ever goes in this repo.**
- **Deep links** use a slide id: `#lesson/1/s/symbols-intro`. Do not rename a slide id after it has shipped. Slide numbers (`#lesson/1/s/9`) and the older `#/lesson/lesson-01/learn/9` form still work.

---

## 7. Beginner tone and the standards rule

**Tone**

- Short sentences. The tests fail any sentence longer than 45 words; aim for under 20.
- Explain the idea before the word. Use an everyday comparison where it helps (water pipe, door, house breaker).
- Second person ("you"), calm and friendly. No slang, no jokes at the learner's expense.
- Define in plain words, then use the term. Never define a word with another unexplained word.
- Safety things get a clear "Don't" and are never presented as optional.
- Numbers are example values and are labelled as such.

**Citing UL 508A and the NEC**

- The reference standard is **UL 508A** (industrial control panels), plus the **NEC** (NFPA 70) where needed. **The editions are still undecided: never name an edition or year.**
- **Cite section numbers only.** Put them in a slide's `refs`, like `'UL 508A Section 30'` or `'NEC 430.52'`. Each ref must start with `UL 508A` or `NEC` and be a short number, never quoted text.
- **Never copy, quote or closely paraphrase** the text of any standard.
- If you are not sure of a section number, **leave `refs` off.** Never guess or invent a number. The section numbers pre-approved for this project are listed in `CURRICULUM.md` under "Standards pointers".
- Other standards (IEC, ISO, NFPA 79, etc.) may be mentioned by name only, with no numbers.
- Do not use vendor part numbers or copy vendor data. Use generic examples. The course is **generic training**, not an employer's procedures; real values always come from the nameplate, the manufacturer and the adopted code.

---

## 8. Test and build commands

Run from the project root (`app/`):

| Command | What it checks |
|---|---|
| `npm install` | Install dependencies (first time). |
| `npm run test:content` | Lesson registry, slide shape, glossary links, abbreviation first-use, quiz format, roadmap and curriculum agreement. **Run this constantly while writing.** |
| `npm run test:style` | Style-guide checks: routes, calculators, the mini-Build engine, soft-lock rules, palette, CSS sanity. |
| `npm run test:engine` | Wiring simulator and checker (lesson 1's Build). |
| `npm run test:rungs` | The hardwired rung solver behind the widgets. |
| `npm run test:tips` | The pro-tip gate (chance, cooldown, no repeats, toggle). |
| `npm run build` | Production build into `dist/`. |
| `npm run test:terminals` | Terminal strip nodes, node-based wire numbers and torque judging (lesson 4), and that lesson 4's widgets and Build agree with them. |
| `npm run test:grounding` | Fault-loop maths, the bond map and the control-transformer bond model (lesson 5), and that lesson 5's widgets and Build agree with them. |
| `npm run test:operators` | Operators, contact blocks, pilot lights, the colour code and the Start/Stop station (lesson 6), and that lesson 6's widgets and Build agree with them. |
| `npm run test:relays` | Control relays, Form A/B/C contacts, DIN-rail sockets, DC/AC surge suppression and relay logic (lesson 7), and that lesson 7's widgets and Build agree with them. |
| `npm run test:e2e:lab2`, `test:e2e:lab3`, `test:e2e:lab4`, `test:e2e:lab5`, `test:e2e:lab6`, `test:e2e:lab7` | Headless Chrome run for one lesson: every widget clicked to its challenge, glossary deep links, the Quiz and the mini-Build. Run after `npm run build`. |
| `npm run test:e2e` | Headless Chrome run: no console errors, slide navigation, every widget clicked through until its challenge is done, glossary popover and deep links, the Quiz (8 questions, 7 to pass), the Build gate, the symbol slides, the glossary symbols and the mini-Build demos. Needs Chrome (set `CHROME=/path` if not at `/usr/bin/google-chrome`) and `playwright-core`; see the top of `tests/verify.cjs`. |
| `npm test` | Content, style, engine, rungs and tips tests together. |
| `npm run dev` | Local dev server. |

Common test failures and fixes:

- `glossary link [[x]] resolves`: add the term to `glossary.js` or fix the id.
- `abbreviation "XX" is used before its first link`: link the term with `[[id]]` before writing the abbreviation as a bare word.
- `sentence too long`: split it.
- `every lesson-NN.js file is registered`: you forgot to add it to `src/content/lessons/index.js`.
- `CURRICULUM.md status`: change `Todo` to `Done` for the lesson you added.
- A glossary term appears in no lesson: use it, or remove it.

---

## 9. Quick checklist before you push

- [ ] Slides are in flow order, one part per slide, each with what / used for / analogy / do's / don'ts, and a `short` label.
- [ ] A widget on at least 70% of the slides, each with try-it steps and a challenge. The last slide is a `recap`.
- [ ] No new idea appears without a glossary entry and a link.
- [ ] The Quiz has exactly 8 questions, `passMark: 7`, one right answer each, and a `why` on every option.
- [ ] Shared terms use the ladder glossary ids and wording (`ladderShared.js`).
- [ ] `refs` are section numbers only, or omitted.
- [ ] `CURRICULUM.md` status is `Done` (section and plan table), and the lesson is in `lessons/index.js`.
- [ ] `npm test`, `build` and `test:e2e` pass.
- [ ] I looked at the rendered slides and nothing overlaps.
- [ ] No keys, secrets or vendor data were added. Nothing was deleted. Nothing was posted publicly.

---

## 10. The shared circuit playground (planned, not built yet)

A shared circuit playground is coming for all three Labs, and lessons will teach its tools (place a part, wire it, press a button, read a meter). Nothing of it is built here. To keep that door open, **new code must stay modular**:

- **Symbols are a reusable module.** `src/content/symbols.js` (the registry, plus `palette.js` for colours) and `SymbolImage` do not know about lessons or React Flow, so the playground can import them as they are. Keep ids stable and shared with the Ladder Lab.
- **Widgets are data-driven.** A widget is a `type` plus config in `widgetTypes.js`; the components read that config. Do not hard-code a lesson's parts or tags inside a component. The rung solver (`rungs.js`), the mini-Build engine (`minibuild.js`), the calculators (`calcs.js`) and the progress rules (`progress.js`) are pure functions that a playground can call.
- **No new copies of data.** One symbol list, one palette, one wire-numbering scheme.

When the playground exists, a lesson will teach its tool with a new widget type, not a new page.
