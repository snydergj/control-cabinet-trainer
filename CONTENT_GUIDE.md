# Content guide: how to add a lesson

This is the contract for adding lessons to the Control Cabinet Trainer. A fresh agent (or a person) should be able to follow it end to end. The roadmap of what to write is in `CURRICULUM.md`. This file says **how**.

**Audience:** interns who are new to electronics and automation. If a word could be new to them, it goes in the glossary and gets linked.

Everything is plain data (JavaScript objects). You do not touch React code to add a normal lesson.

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
6. **A Test of 8 questions with a pass mark of 7**, then (for lessons that have one) a Build. The flow is **Learn / Test / Build / Review**.
7. **Pro tips are random and occasional** (chance 0.33, 25 s cooldown, no repeats until the pool is used up, can be turned off). Do not make them fire every time.
8. **One lesson a day** on the dated plan in `CURRICULUM.md`.

The step that used to be called "Check" is now called **Test** everywhere the learner sees it. (The Build step's **Check build** button, which grades the wiring, keeps its name.) Route names keep `quiz`: `#lesson/N/quiz`.

---

## 1. The 10-step recipe

1. Open `CURRICULUM.md`. Find the **lowest-numbered lesson with `**Status:** Todo`**. Write only that one.
2. Copy `src/content/lessons/lesson-01.js` to `src/content/lessons/lesson-NN.js` (two digits: `lesson-02.js`). Keep its comments; remove lesson 1's content.
3. Fill in the lesson (sections 2 to 6 below, widgets in section 5b).
4. Add every new term to `src/content/glossary.js` (section 4).
5. Register the lesson in `src/content/lessons/index.js`: add an `import` and append it to `LESSONS`, in number order.
6. In `CURRICULUM.md`, change that lesson's `**Status:** Todo` to `**Status:** Done` (also in the dated plan table). Fill in `**New glossary terms:**` with what you really added if it changed.
7. Run `npm run test:content`. Fix every failure (they tell you exactly what is wrong).
8. Run `npm test` (content, engine, rungs, tips), `npm run build`, then `npm run test:e2e` (it clicks through every widget of every lesson). All must pass.
9. Look at it: `npm run preview`, open `#lesson/NN/s/1`, and click through every slide. Check nothing overlaps, every underlined word opens a definition, every widget responds and its challenge can be finished, and the Test works.
10. Commit with a message like `Add lesson NN: <title>` and push to `main`. Do not post anywhere else. Do not delete files.

Only lesson 1 has a **Build scenario**. Do not add `build` to other lessons unless a human asks for it (the Build step only exists for scenario `m1`).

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
  // build: { scenario: 'm1' },    // ONLY lesson 1. Omit for every other lesson.

  diagram: { width: 780, height: 420, layers: [ /* optional, section 5 */ ] },

  slides: [ /* section 3 */ ],

  quiz: { passMark: 7, questions: [ /* section 6 */ ] },
};
export default lesson;
```

`diagram` is optional. A lesson with no diagram simply shows slides with text and figures.

---

## 3. Slides

A lesson is 15 to 30 slides. There are three slide types. **Every slide needs a `short` label (14 characters or fewer; shown in the build-up trail) and, on 70% or more of the slides, a `widget` (section 5b).** Every slide has a unique `id` (kebab-case) and a `title` of 60 characters or fewer, with no markup.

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
  remember: 'One sentence to remember.', // optional (shown in an amber box)
  layer: 14, highlight: 'none' }         // optional: show the diagram up to this layer
```

Available `figure` names are in `src/content/symbolNames.js` (`FIGURE_NAMES`): `water, acdc, threephase, twocircuits, nonc, faults, symbols`. To make a new figure, add a small SVG component to `src/components/Figures.jsx` and its name to `FIGURE_NAMES`. Keep to the existing colors and style.

### `component` slide (one per part)

```js
{
  id: 'fuses', type: 'component', section: 'power',   // 'power' | 'control' | 'signal' | 'general'
  title: 'Branch fuses', short: 'Fuses',
  widget: { /* section 5b */ },
  abbr: 'FU',                      // the abbreviation, if there is one (optional)
  tag: 'FU1, FU2, FU3',            // required: the label used on drawings
  symbol: 'fuse',                  // optional: a name from SYMBOL_NAMES (symbolNames.js)
  layer: 2,                        // required if the lesson has a diagram: index in diagram.layers
  what: 'What it is, in one or two plain sentences.',          // required
  usedFor: 'What it is used for, in plain words.',              // required
  analogy: 'It works like the breaker in your house.',          // required (the "real-world analogy" card)
  terminals: [ { label: 'L1, L2, L3 (top)', meaning: 'Power in from the disconnect.' } ],  // at least 1
  dos:    ['At least two.', 'Short, concrete.'],
  donts:  ['At least two.', 'Short, concrete.'],
  remember: 'One sentence.',
  note: 'Real-world note: one short, practical sentence a technician would tell you.',   // optional but encouraged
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

A diagram is a stack of layers drawn in order. A slide's `layer: N` shows layers 0 to N, with layer N glowing amber (set `highlight: 'none'` to glow nothing, or `highlight: [2, 3]` to glow specific layers). Each layer is `{ id, items: [...] }`. Items:

```js
{ t: 'line', pts: [[x, y], [x, y]], kind: 'power' | 'control' | 'pe', dash: true }
{ t: 'dot', x, y, kind }
{ t: 'text', x, y, text, anchor: 'start' | 'middle' | 'end', kind }
{ t: 'sym', name: 'fuse', x, y, rot: 0 | -90, label: 'FU1-3', sub: 'Branch fuses', lx: 22, ly: -4, anchor, inner, kind }
```

The drawing is 780 by 420. Power runs top to bottom on the left, control runs left to right on the right. Keep labels clear of symbols: use `lx` and `ly` to move them, and **look at the rendered slide** before you commit. See `lesson-01.js` for a worked example.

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
| `symbols` | tap the matching drawing symbol | `ask: [{symbol, name}]`, `choices: [symbol names]` | `solved` |
| `checklist` | tick-off list | `items: [...]` | `all` |

### The `rungs` widget (use this one most; it needs no React)

```js
widget: { type: 'rungs',
  rungs: [{ logic: ['NC:ESTOP', 'NC:STOP', { or: [['NO:START'], ['K:K1']] }, 'NC:OL'], coil: 'K1', label: 'coil' }],
  devices: [ { tag: 'ESTOP', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red', cuttable: true },
             { tag: 'START', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' } ],   // kind: pb (hold) | latch | switch (click)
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

## 6. Test format (the quiz step)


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

- **Exactly 8 questions per lesson** and **`passMark: 7`**, 3 to 4 options each, **exactly one** `ok: true`. The tests enforce both. Passing is required to unlock the next step (in lesson 1, Build). Keep this gate.
- Questions and answers are shuffled on every attempt, so never write "all of the above" or "the first option".
- Cover the lesson's main concepts, one question each; at least two should be "what happens if..." questions that match a widget the learner played with.
- **Every option needs a `why`**, written in advance. The "why" is shown when someone picks that option, and it must say why that answer is right or wrong in beginner words. Never leave it empty. (The optional AI tutor is off. Do not add keys or secrets.)
- Question ids are `Q1`, `Q2`, and so on, unique within the lesson. Mix up where the correct answer sits.
- Test understanding, not memory of numbers. Prefer "what would happen if..." and "which part does...".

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

- The reference standard is **UL 508A** (industrial control panels), plus the **NEC** (NFPA 70) where needed.
- **Cite section numbers only.** Put them in a slide's `refs`, like `'UL 508A Section 30'` or `'NEC 430.52'`. Each ref must start with `UL 508A` or `NEC` and be a short number, never quoted text.
- **Never copy, quote or closely paraphrase** the text of any standard.
- If you are not sure of a section number, **leave `refs` off.** Never guess or invent a number. The section numbers pre-approved for this project are listed in `CURRICULUM.md` under "Standards pointers".
- Other standards (IEC, ISO, NFPA 79, etc.) may be mentioned by name only, with no numbers.
- Do not use vendor part numbers or copy vendor data. Use generic examples.

---

## 8. Test and build commands

Run from the project root (`app/`):

| Command | What it checks |
|---|---|
| `npm install` | Install dependencies (first time). |
| `npm run test:content` | Lesson registry, slide shape, glossary links, abbreviation first-use, quiz format, roadmap and curriculum agreement. **Run this constantly while writing.** |
| `npm run test:engine` | Wiring simulator and checker (lesson 1's Build). |
| `npm run test:rungs` | The hardwired rung solver behind the widgets. |
| `npm run test:tips` | The pro-tip gate (chance, cooldown, no repeats, toggle). |
| `npm run build` | Production build into `dist/`. |
| `npm run test:e2e` | Headless Chrome run: no console errors, slide navigation, every widget clicked through until its challenge is done, glossary popover and deep links, the Test (8 questions, 7 to pass), the Build gate. Needs Chrome (set `CHROME=/path` if not at `/usr/bin/google-chrome`) and `playwright-core`; see the top of `tests/verify.cjs`. |
| `npm test` | Content, engine, rungs and tips tests together. |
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
- [ ] The Test has exactly 8 questions, `passMark: 7`, one right answer each, and a `why` on every option.
- [ ] Shared terms use the ladder glossary ids and wording (`ladderShared.js`).
- [ ] `refs` are section numbers only, or omitted.
- [ ] `CURRICULUM.md` status is `Done` (section and plan table), and the lesson is in `lessons/index.js`.
- [ ] `npm test`, `build` and `test:e2e` pass.
- [ ] I looked at the rendered slides and nothing overlaps.
- [ ] No keys, secrets or vendor data were added. Nothing was deleted. Nothing was posted publicly.
