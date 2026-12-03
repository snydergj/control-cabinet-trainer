# CABINET//LAB: Control Cabinet Trainer (beginner lessons)

A browser-based trainer for industrial control panels. Lesson 1 is a single **5 HP, 480 V, 3-phase across-the-line motor starter**: disconnect, branch fuses, contactor, overload relay, control transformer with primary and secondary fuses, E-stop, Stop/Start with seal-in, and grounding. You learn with interactive slides, pass a short test, wire it on a virtual backplate, and get a scorecard.

**Live demo:** https://snydergj.github.io/control-cabinet-trainer/ (after GitHub Pages is enabled, see Hosting)
**Instant mirror:** https://raw.githack.com/snydergj/control-cabinet-trainer/main/docs/index.html (served from the prebuilt `docs/` folder)

> **Training only.** This is not a design tool, not engineering advice, and not a certification or proof of competency. Ratings and values are simplified teaching examples. NEC and UL 508A are cited **by section number only**; no code text is reproduced. Always work to the code edition your jurisdiction has adopted, the manufacturer's data, and a qualified person's review. All parts are generic (no vendor- or employer-specific content).

## What is in it
Lessons are **slide decks for beginners** (interns new to electronics and automation). Open the app, pick a lesson on the home screen, and move through it.

1. **Learn**: an interactive slide deck that follows the power through the circuit. Intro slides first (voltage, current, AC vs DC, three-phase and L1/L2/L3, power vs control circuit, NO/NC), then **one slide per component** in power-flow order (supply, disconnect, fuses, contactor, overload, motor, then control transformer, its fuses, E-stop, Stop, Start, coil, seal-in). Each slide adds its part, highlighted, to a cumulative one-line diagram, and shows what the part is, what it is used for, its symbol and abbreviation, terminal labels, a real-world analogy, and do's and don'ts. **24 of the 25 slides have a hands-on widget**: flip the disconnect (and lock it out), blow a fuse or drop one phase, energize the contactor coil, trip the overload and watch the 95-96 contact open the coil circuit, press Start/Stop to see the seal-in latch, and a side-by-side **NC Stop vs NO Stop "Cut the wire"** fail-safe comparison. Use Next/Back, the progress dots, or the arrow keys.
2. **Glossary**: 74 plain-English terms, searchable, reachable from every screen (header). Underlined words in any lesson open a popover definition. Each entry has the term, abbreviation and what it stands for, definition, "what it's used for", related terms and the lessons it appears in. Abbreviations are spelled out at first use.
3. **Test**: a beginner test (8 questions, pass 7, shuffled each attempt) with a prewritten explanation for every answer. Passing unlocks the next step. An LLM tutor hook (`explainWrongAnswer` / `LLM_CONFIG` in `src/data/quiz.js`) is **stubbed and off**; there are no API keys anywhere in this repo.
4. **Build** (lesson 1 only): React Flow canvas styled as a backplate. Drag parts from the palette (or click a part, then the backplate). Wire typed terminals (power / control / PE, color coded) by dragging or with the **Wire tool**. A **Live test** panel lets you hold Start/Stop, latch the E-stop, trip the overload and open the disconnect.
5. **Review** (lesson 1 only): scorecard (**Correct / Unsafe / Sloppy / Broken**), findings with section refs, bill of materials, and a printable wiring list.

The roadmap has 21 lessons (see `CURRICULUM.md`). Lessons 2 to 21 are written one per day from that roadmap, **lesson 2 on Dec 4, 2026 through lesson 21 on Dec 23, 2026**, following `CONTENT_GUIDE.md`. Only lesson 1 has a Build scenario. The flow is **Learn / Test / Build / Review**.

### One program with the Ladder Logic course
The lesson format (interactive widgets on most slides, a glossary with deep links, an 8-question test with 7 to pass, a recap slide, random occasional pro tips, one lesson a day) follows the format approved for the Ladder Logic course: https://snydergj.github.io/ladder-logic-trainer/ . Shared terms (NC, NO, E-stop, safety relay, I/O, contactor, overload, coil, seal-in, ...) use the same ids and wording, and each links across to the other course's glossary (`#glossary/<id>`).

Links: `#home`, `#lesson/1`, `#lesson/1/s/5` (slide 5), `#lesson/1/quiz` (the Test), `#lesson/1/build`, `#lesson/1/review`, `#glossary/<id>`. The longer `#/lesson/lesson-01/learn/5` form still works.

Standards: **UL 508A** is the reference standard, plus the **NEC** where needed, cited by section number only.

## Content layout
```
src/content/glossary.js            all glossary terms (data) + ladder cross-references
src/content/ladderShared.js        snapshot of the terms shared with the Ladder Logic glossary
src/content/widgetTypes.js         widget types, events and validation
src/components/widgets/            the widget components (no per-lesson React needed)
src/content/lessons/lesson-NN.js   one file per lesson (slides, diagram layers, quiz)
src/content/lessons/index.js       the lesson registry
src/content/roadmap.js             titles of all 21 lessons (for "coming soon" cards)
CONTENT_GUIDE.md                   how to add a lesson
CURRICULUM.md                      the 21-lesson roadmap and status
```

## Rules engine
`src/engine/` builds nets from the React Flow edges (union-find), turns each part into conduction elements (poles, fuses, heaters, NO/NC contacts, coils, windings), and runs a fixed-point simulation so seal-in works. Rules walk the net graph and the simulated scenarios (idle, Start pressed, Start released, Stop, E-stop, overload trip):

| Rule | Checks | Severity |
|---|---|---|
| R01 | Any motor phase reaches the supply without an overload heater (missing or bypassed) | Unsafe |
| R02 | Overload trip doesn't drop the contactor (95/96 not in the coil circuit) | Unsafe |
| R03 / R04 | Branch fuses missing / oversized for 7.6 A table FLA | Unsafe |
| R05 | Motor fed around the disconnect | Unsafe |
| R06 | Coil on the wrong voltage (480 V on a 120 V coil, AC on a DC coil, mixed line/control) | Unsafe |
| R07 | E-stop does not drop the contactor (or Start overrides it), or no E-stop | Unsafe |
| R08 | Start/stop logic: missing seal-in, never pulls in, runs without Start, Stop doesn't drop | Broken / Unsafe |
| R09 | Transformer taps wrong for 480 V (240 V on the secondary) or primary open | Unsafe / Broken |
| R10 | Transformer primary not fused, or X1 not fused before the control devices | Unsafe |
| R11 | Motor frame or backplate not bonded to PE | Unsafe |
| R12 | Sloppy: X2 not bonded, unused parts, >2 wires per terminal, power/control wire mismatch, no PE bar | Sloppy |
| R13 | Short circuits / live conductor to ground in any simulated state | Unsafe |
| R14 / R15 | Motor not connected, open or doubled phase; overload range doesn't fit the nameplate FLA | Broken |

Pro tips are **random and occasional**: context triggers are kept (**on place**, **on mistake** after Check build, **on idle** after 60 s, **after the first touch of a widget**, and a quiet general tip when a slide opens), but each trigger only shows a tip about one time in three (chance 0.33), at most one every 25 s, fading after 16 s, with no repeats until every tip for that trigger has been shown. There is a 💡 Tips on/off button in the header (remembered in your browser).

## Run it
```bash
npm install
npm run dev          # local dev server
npm run build        # production build to dist/ (relative base, works under /control-cabinet-trainer/)
npm run build:docs   # also refresh the prebuilt docs/ copy (deletes old docs/ first)
```

## Verify
```bash
npm test                # content, rule-engine, hardwired-rung and tip tests (no browser)
npm run test:content    # lessons, glossary links, abbreviations, quiz format, roadmap agreement
npm run build && npm run test:e2e
# test:e2e uses playwright-core + Chrome (CHROME=/path/to/chrome to override); SHOTS=/dir for screenshots;
# APP_URL=https://snydergj.github.io/control-cabinet-trainer/ npm run test:e2e tests the deployed copy
```
The e2e script checks: no console errors, the lesson picker, slide Next/Back/dots/arrow keys and both link formats, **every widget clicked through until its challenge is complete**, glossary popovers, the glossary page, deep links and ladder cross-links, the Test (8 questions, 7 to pass) gate, and for lesson 1 the whole Build and Review flow.

Console API for testing and demos: `window.CCT` (`open(lessonId, step, slide)`, `home()`, `glossary(id)`, `lessons`, `loadReference()`, `loadVariant(name)`, `check()`, `getBuild()`, `sim`, `quiz`, `tips`, `goto(step)`).

## Hosting
`.github/workflows/pages.yml` ("Deploy static site to GitHub Pages") builds with Vite and deploys `dist/` on every push to `main`. **One-time setup:** Settings > Pages > Source: **GitHub Actions**, then re-run the workflow from the Actions tab. Alternatively, Settings > Pages > Deploy from a branch > `main` / `docs` serves the prebuilt copy.

## Limitations
- Module 1 only, one fixed scenario; ratings are fixed per part (no editable dial settings or wire sizes yet).
- Sizing rules check the specific parts on offer; there's no general sizing calculator, SCCR, or wire-gauge check yet.
- Simulation is logical (which sources reach which nets), not electrical (no impedance, inrush, or voltage drop).
- Code values are from the author's summary and must be verified against the edition you teach; v1 doesn't pin an edition.
- Work is saved in your browser's localStorage only.
- Touch devices: click-to-place works; terminal wiring is easiest with a mouse.

## Layout
`src/data/` parts library, scenario and reference build, reading, quiz, tips · `src/engine/` nets, simulation, rules · `src/components/` part SVGs and the step views · `tests/` engine and e2e tests · `docs/` prebuilt static copy.
