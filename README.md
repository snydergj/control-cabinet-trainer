# CABINET//LAB: Control Cabinet Trainer (Module 1, prototype)

A browser-based trainer for industrial control panel wiring. Module 1 is a single **5 HP, 480 V, 3-phase across-the-line motor starter**: disconnect, branch fuses, contactor, overload relay, control transformer with primary and secondary fuses, E-stop, Stop/Start with seal-in, and grounding. You read, pass a short check, wire it on a virtual backplate, and get a scorecard.

**Live demo:** https://snydergj.github.io/control-cabinet-trainer/ (after GitHub Pages is enabled, see Hosting)
**Instant mirror:** https://raw.githack.com/snydergj/control-cabinet-trainer/main/docs/index.html (served from the prebuilt `docs/` folder)

> **Training only.** This is not a design tool, not engineering advice, and not a certification or proof of competency. Ratings and values are simplified teaching examples. NEC and UL 508A are cited **by section number only**; no code text is reproduced. Always work to the code edition your jurisdiction has adopted, the manufacturer's data, and a qualified person's review. All parts are generic (no vendor- or employer-specific content).

## The four steps
1. **Learn**: 10 short reading cards (big picture, disconnect, branch fuses, contactor, overload, motor nameplate, control transformer and taps, 3-wire control, PE/bonding, a real-world "shelf spare" example), with SVG figures.
2. **Check**: 6-question quiz, pass mark 5/6. Passing unlocks Build. Every wrong answer has a prewritten explanation. An LLM tutor hook (`explainWrongAnswer` / `LLM_CONFIG` in `src/data/quiz.js`) is **stubbed and off**; there are no API keys anywhere in this repo. If you ever enable it, point it at your own backend that keeps any key server-side.
3. **Build**: React Flow canvas styled as a backplate. Drag parts from the palette (or click a part, then click the backplate). Wire typed terminals (power / control / PE, color coded; PE only lands on PE or the X2 bond) by dragging between terminals or with the **Wire tool** (click one terminal, then another). Supply, motor and the backplate bond stud are pre-mounted. A **Live test** panel lets you hold Start/Stop, latch the E-stop, trip the overload and open the disconnect, and watch the coil and motor.
4. **Review**: scorecard (**Correct / Unsafe / Sloppy / Broken**), findings with section refs, bill of materials with an empty affiliate-link slot per line, and a printable wiring list with wire numbers (Print button uses a print stylesheet).

The palette includes deliberate traps: 30 A fuses, a 24 VDC-coil contactor, and a 1.6-2.5 A overload.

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

Pro tips are context triggered: **on place** (per part type), **on mistake** (after Check, keyed to the finding), and **on idle** (60 s without input on the Build step).

## Run it
```bash
npm install
npm run dev          # local dev server
npm run build        # production build to dist/ (relative base, works under /control-cabinet-trainer/)
npm run build:docs   # also refresh the prebuilt docs/ copy
```

## Verify
```bash
npm run test:engine                    # rule-engine unit tests (no browser)
npm i -D playwright-core && npm run build && node tests/verify.cjs
# CHROME=/path/to/chrome to override the browser; SHOTS=/dir for screenshots;
# APP_URL=https://snydergj.github.io/control-cabinet-trainer/ node tests/verify.cjs to test the deployed copy
```
The e2e script checks: no console errors, disclaimer, quiz gating (4/6 fails, 5/6 passes), drag-and-drop and click-to-place, drawing a wire, PE typing, the reference build scores clean, live test (start, seal-in, E-stop), the missing-overload build gets flagged, each required mistake is caught, Review scorecard/BOM/wiring list, and the idle tip.

Console API for testing and demos: `window.CCT` (`loadReference()`, `loadVariant(name)`, `variants`, `check()`, `getBuild()`, `sim.set({...})`, `goto(step)`).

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
