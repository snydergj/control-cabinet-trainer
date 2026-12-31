# Curriculum: 21-lesson beginner roadmap

**Audience:** interns who are new to electronics and industrial automation. No prior knowledge assumed.
**Reference standard:** UL 508A (industrial control panels), plus the NEC where needed. Cite **section numbers only**, never copy text. Other standards (IEC, ISO, NFPA) may be mentioned **by name only**, with no numbers or quotes.

Lessons 1-21 build on each other. Order matters: a lesson may only use a glossary term that an earlier lesson (or itself) introduced. The course is called **Cabinet Lab** and follows the shared style guide v1.1. Every lesson follows the **Slides / Quiz / Build** flow (Review is an extra step only for the wiring-canvas Build in lesson 1). The Quiz has 8 questions and needs 7 to pass. **Every lesson has a Build:** lesson 1 uses the wiring canvas; lessons 2-21 each get a short **rule-graded mini-Build** (see `CONTENT_GUIDE.md`, section "Build"). Each lesson is 12-20 slides (lesson 1 is the one documented exception); the slide outlines below are short sketches, not the final slide count. A lesson that does maths embeds one of the shared **calculators**.

## Dated plan (one lesson every 3 days)

Lesson 1 shipped on 2026-12-03. The series was then paused, so lesson 2 was due on 2026-12-06 and lesson 3 on 2026-12-07. After a second two-day pause, lesson 4 shipped on 2026-12-10. From lesson 5 the plan is **one lesson every 3 days**, slowed so Gabe has time to proofread and bug-check each lesson: lesson 5 on 2026-12-13, then every third day, and lesson 21 lands on 2027-01-30. The Ladder Logic and Automation courses moved to the same every-3-days rhythm on the same days. If a build day is missed, publish the lowest-numbered `Todo` lesson on the next run; do not skip ahead. Keep this table and the `**Date:**` / `**Status:**` lines in each lesson section below in sync (the tests check the dates).

| # | Date | Day | Title | Build | Status |
|---|------|-----|-------|-------|--------|
| 1 | 2026-12-03 | Thu | The motor starter, one part at a time | Canvas | Done |
| 2 | 2026-12-06 | Sun | Ohm's law and using a multimeter | Mini-Build | Done |
| 3 | 2026-12-07 | Mon | Wire, AWG and wire color | Mini-Build | Done |
| 4 | 2026-12-10 | Thu | Terminal blocks and wire numbering | Mini-Build | Done ✅ |
| 5 | 2026-12-13 | Sun | Grounding and bonding | Mini-Build | Done ✅ |
| 6 | 2026-12-16 | Wed | Pushbuttons, selector switches and pilot lights | Mini-Build | Done ✅ |
| 7 | 2026-12-19 | Sat | Relays and relay logic | Mini-Build | Done ✅ |
| 8 | 2026-12-22 | Tue | 24 V DC power supplies | Mini-Build | Done ✅ |
| 9 | 2026-12-25 | Fri | PLC inputs | Mini-Build | Done |
| 10 | 2026-12-28 | Mon | PLC outputs | Mini-Build | Done |
| 11 | 2026-12-31 | Thu | Sensors: proximity, photoelectric, PNP and NPN | Mini-Build | Done ✅ |
| 12 | 2027-01-03 | Sun | Motor basics and nameplates | Mini-Build | Todo |
| 13 | 2027-01-06 | Wed | Contactors vs relays | Mini-Build | Todo |
| 14 | 2027-01-09 | Sat | Overload relays in depth | Mini-Build | Todo |
| 15 | 2027-01-12 | Tue | The reversing starter | Mini-Build | Todo |
| 16 | 2027-01-15 | Fri | Variable frequency drive (VFD) basics | Mini-Build | Todo |
| 17 | 2027-01-18 | Mon | Safety relays and E-stop categories | Mini-Build | Todo |
| 18 | 2027-01-21 | Thu | Enclosures, NEMA ratings and heat load | Mini-Build | Todo |
| 19 | 2027-01-24 | Sun | Reading a full schematic set | Mini-Build | Todo |
| 20 | 2027-01-27 | Wed | Short-circuit current rating (SCCR) basics | Mini-Build | Todo |
| 21 | 2027-01-30 | Sat | Capstone: design review of a complete panel | Mini-Build | Todo |

## How a fresh agent should use this file

1. Read `CONTENT_GUIDE.md` completely first. It is the contract for file shape, tone, glossary, widgets, the Quiz format and the Build rules. It follows the Ladder Logic course's approved `LESSON_FORMAT.md` (`/workspace/ladder-trainer/curriculum/LESSON_FORMAT.md`, read-only reference) so all three courses feel like one program.
2. Find the lowest-numbered lesson below whose `**Status:**` is `Todo` (normally the one dated today in the plan table). Write **only that one lesson per run**.
3. Create `src/content/lessons/lesson-NN.js` (two digits), register it in `src/content/lessons/index.js`, add every new glossary term to `src/content/glossary.js`, and link each one in the lesson text with `[[term-id]]`. Reuse the Ladder Logic glossary ids and wording for shared terms (`src/content/ladderShared.js`).
4. Change that lesson's `**Status:**` here, and its row in the plan table, from `Todo` to `Done`. (The test suite fails if Status and the registry disagree.)
5. Run `npm test` (content, style, engine, rungs and tips tests), `npm run build`, and the browser check (`npm run test:e2e`, which clicks through every widget). All must pass.
6. Commit and push to `main`. Do not post anywhere else.

If you are unsure about a UL 508A or NEC section number, **omit `refs`** for that slide and add a line "Verify: ..." under the lesson's notes below. Never invent a section number. The numbers listed under "Standards pointers" were taken from public tables of contents and are the only ones pre-approved.

Slide ordering rule for every lesson: **follow the flow** (power in, then through each part, then out; or signal in, then processing, then out). Each slide adds one thing to the previous one. Every lesson starts with 1-3 short "what you need to know first" slides and ends with a "put it together" recap slide (type `recap`, last in the deck).

Term list notation below: `term (ABBR)` becomes glossary id `term` in kebab-case. A term already defined in an earlier lesson is not repeated.

---

## Lesson 1: The motor starter, one part at a time
**Date:** 2026-12-03
**Build:** Wiring canvas, scenario `m1` (5 HP, 480 V across-the-line starter), rule-checked by the engine.
**Calculator:** ohms (on the voltage / current / resistance slide)
**Status:** Done
**Learning goals:**
- Voltage, current, resistance, AC vs DC, three-phase and L1/L2/L3.
- Power circuit vs control circuit; NO/NC contacts; what can go wrong.
- What every part in a starter does, in power-flow order, and how Start/Stop/seal-in works.
**Components:** supply, disconnect, branch fuses, contactor, overload relay, motor, ground, control transformer and its fuses, E-stop, Stop, Start, coil, seal-in.
**New glossary terms:** 78 terms (20 with a drawing symbol), 24 of them shared with the Ladder Logic course (see `src/content/glossary.js`).
**Standards pointers:** UL 508A Sections 14, 16, 24, 30, 31, 33, 34; NEC 250.118, 430.32, 430.52, 430.72, 450.3(B).
**Quiz focus:** 8 questions, pass 7 (the shared format).
**Interactives:** 25 of 26 slides have a widget, plus the symbol slides (a symbol guide with an ungraded warm-up, then the symbol picker) (power path, fuses, contactor coil, overload trip, NC-vs-NO stop comparison, seal-in).

## Lesson 2: Ohm's law and using a multimeter
**Date:** 2026-12-06
**Build:** mini-Build `assign`: set up the meter and probes for a live-dead-live test.
**Calculator:** ohms
**Status:** Done
**Learning goals:**
- Relationship between voltage, current and resistance (V = I x R) with simple numbers.
- Power in watts (P = V x I).
- Measure DC volts, AC volts and continuity safely with a multimeter; do a live-dead-live test.
**Components:** resistor, battery/DC source, lamp, multimeter, test leads and probes.
**New glossary terms:** 12 terms (2 with a drawing symbol): ohm, Ohm's law, watt (W), resistor, battery, multimeter, probe, test lead, continuity, meter range, CAT rating, live-dead-live test.
**Slide outline:** (1) quantities recap; (2) Ohm's law triangle; (3) watts; (4) the multimeter and its jacks; (5) measuring volts; (6) measuring continuity; (7) safe testing, live-dead-live; (8) recap.
**Standards pointers:** none needed. Mention meter category (CAT) ratings by name only.
**Quiz focus:** simple Ohm's law arithmetic (whole numbers), which meter setting to use, why test a meter on a known live source first.

## Lesson 3: Wire, AWG and wire color
**Date:** 2026-12-07
**Build:** mini-Build `assign`: pick the wire size and colour for three loads and check the voltage drop.
**Calculator:** vdrop
**Status:** Done
**Learning goals:**
- Why wire size matters (current, heat). Read AWG: smaller number is thicker.
- Stranded vs solid; insulation and temperature rating; common colors in panels.
- Cut, strip and crimp a ferrule correctly.
**Components:** machine tool wire, stranded and solid conductors, wire stripper, ferrule, crimp tool.
**New glossary terms:** 13 terms: wire gauge (AWG), ampacity, voltage drop, stranded wire, solid wire, insulation, temperature rating, machine tool wire (MTW), wire color code, neutral (grounded conductor), wire stripper, ferrule, crimp.
**Slide outline:** (1) wire as a conductor; (2) AWG sizes; (3) ampacity; (4) stranded vs solid; (5) insulation; (6) color code (common real-world practice: black power, red AC control, blue DC control, white grounded, green ground; say "check your site's standard" and note that the course drawings use their own training colours); (7) ferrules and crimping; (8) recap.
**Standards pointers:** UL 508A Section 29 (internal wiring); NEC 310.16, 200.6, 250.119. Verify specifics before citing.
**Quiz focus:** which is thicker, which color goes where, why use ferrules.

## Lesson 4: Terminal blocks and wire numbering
**Date:** 2026-12-10
**Build:** mini-Build `assign`: number the terminals and wires of a remote Start/Stop station (three-wire control on strip X1), land its ground and finish the strip.
**Calculator:** none
**Status:** Done ✅
**Learning goals:**
- What a terminal block is and why panels use them for field wiring.
- Read wire numbers and wire markers; tighten to the right torque.
- Where field wires land versus internal wiring.
**Components:** DIN rail, terminal block, jumper bar, end stop, ground terminal block, wire marker.
**New glossary terms:** 12 terms (1 with a new drawing symbol, `TERMINAL`): field wiring, internal wiring, DIN rail, terminal block, end stop, ground terminal block, jumper bar, node, wire number, wire marker, torque, torque screwdriver.
**Slide outline:** (1) why terminal blocks; (2) DIN rail; (3) one terminal block; (4) jumpers; (5) ground block; (6) wire numbers; (7) torque; (8) recap.
**Standards pointers:** UL 508A Sections 28 (field wiring), 29 (internal wiring), 37 (field wiring terminals for control circuits).
**Quiz focus:** field vs internal wiring, what a wire number tells you, why torque matters.

## Lesson 5: Grounding and bonding
**Date:** 2026-12-13
**Build:** mini-Build `assign`: bond an example panel (ground bar on bare metal, backplate jumper, door strap, motor ground wire), bond X2 of the control transformer with F1 on the X1 side, and prove the bonds with a meter.
**Calculator:** ohms (on the fault-path slide and Quiz question 2: fault current = voltage ÷ loop resistance)
**Status:** Done ✅
**Learning goals:**
- Difference between a grounded conductor and a grounding (protective) conductor.
- How a ground fault clears; why a low-resistance path matters.
- Bond the enclosure, backplate, door and motor; bond X2 on a control transformer.
**Components:** ground bar, bonding jumper, star washer, door ground strap, ground lug.
**New glossary terms:** 11 terms (no new drawing symbol): fault current, fault path, touch voltage, equipment grounding conductor (EGC), earth, ground bar, ground lug, bonding jumper, star washer, ground strap, grounded control circuit. Reused: neutral (grounded conductor), ground (PE), bonding, ground fault, continuity, control transformer, secondary.
**Slide outline:** (1) shock basics; (2) what is a fault path; (3) ground bar; (4) bonding the backplate; (5) door and motor; (6) X2 bond; (7) testing continuity; (8) recap.
**Standards pointers:** UL 508A Sections 14, 15, 16, 17, 24; NEC 250.4, 250.118, 250.122. (Checked against the public UL 508A table of contents: 14 grounding, general; 15 size of grounding and bonding conductors; 16 transformer and power-supply secondary grounding; 17 identification of grounding and grounded conductors; 24 bonding.)
**Quiz focus:** trace a fault path; which parts must be bonded; what X2 bonding does.
**Interactives:** 14 of 14 slides have a widget. New widget types: `faultloop` (fault current, box voltage and fuse speed for each fault path), `bondmap` (bond each metal part back to the ground bar) and `x2bond` (which side of the control transformer is bonded, with ground faults, Start and Stop). Logic in `src/engine/grounding.js`.

## Lesson 6: Pushbuttons, selector switches and pilot lights
**Date:** 2026-12-16
**Build:** mini-Build `assign`: wire a Start/Stop station with the right contact types.
**Calculator:** none
**Status:** Done
**Learning goals:**
- Operator vs contact block; NO and NC blocks stacked behind one button.
- Momentary vs maintained; common colors and what they mean.
- Pilot lights and how they are wired.
**Components:** 22 mm pushbutton, selector switch, contact block, pilot light, legend plate.
**New glossary terms:** operator, contact block, maintained, selector switch, spring return, detent, Hand-Off-Auto (HOA), legend plate, 22 mm, indicator color code, push-to-test, lens. (Momentary, pilot light and latching reuse the shared ids `momentary`, `lamp` and `latch`.)
**Slide outline:** (1) operators; (2) contact blocks; (3) momentary vs maintained; (4) selector switch; (5) pilot light; (6) color meanings; (7) recap.
**Standards pointers:** none confirmed. Omit refs unless verified.
**Quiz focus:** pick the right operator, color choices, NO/NC blocks.
**Interactives:** 17 of 17 slides have a widget. New widget types: `opbench` (press, hold, twist or turn an operator and watch its contact blocks), `blockstack` (stack NO and NC blocks behind one operator) and `pilotbench` (what each pilot light is wired to, push-to-test, a burnt bulb). New symbol: SELECTOR. Logic in `src/engine/operators.js`.
**Verify:** no UL 508A or NEC section numbers were cited because none for operator devices are pre-approved. IEC 60204-1 and NFPA 79 are named for the color code only, with no numbers.

## Lesson 7: Relays and relay logic
**Date:** 2026-12-19
**Build:** mini-Build `relay`: build a relay circuit that turns a lamp on and holds it.
**Calculator:** none
**Status:** Done
**Learning goals:**
- How a control relay works; coil vs contacts; Form A/B/C contacts.
- Build AND, OR and NOT with contacts; seal-in with a relay.
- Why a coil needs a surge suppressor.
**Components:** control relay, relay socket, SPDT and DPDT contacts, surge suppressor, coil.
**New glossary terms:** control relay, relay socket, SPDT, DPDT, form C contact, common (COM), AND logic, OR logic, NOT logic, surge suppressor, latching relay.
**Slide outline:** (1) the relay as a switch moved by a coil; (2) contacts and forms; (3) socket and terminals; (4) AND (series); (5) OR (parallel); (6) NOT (NC); (7) seal-in revisited; (8) suppressors; (9) recap.
**Standards pointers:** none confirmed.
**Quiz focus:** which contact combination makes AND/OR, contact forms, why suppress.

## Lesson 8: 24 V DC power supplies
**Date:** 2026-12-22
**Build:** mini-Build `assign`: size a 24 V supply and connect it to a load.
**Calculator:** ohms
**Status:** Done
**Learning goals:**
- Why controls use 24 V DC; what a switch-mode supply does.
- Read the label: input, output, current rating; size with margin.
- Polarity (+24 V and 0 V) and protecting a DC circuit.
**Components:** 24 V DC power supply, DC circuit breaker or fuse, 0 V bus, terminal blocks.
**New glossary terms:** power supply (PSU), switch-mode power supply, rectifier, polarity, 0 V common, current limit, Class 2 circuit, DC breaker, derating, load calculation.
**Slide outline:** (1) why DC; (2) AC in, DC out; (3) reading the label; (4) sizing; (5) protecting the output; (6) distributing +24 V and 0 V; (7) recap.
**Standards pointers:** UL 508A Section 35 (power transformers, verify scope); NEC Article 725 for Class 2 circuits.
**Quiz focus:** which terminal is which, sizing with margin, what happens with reverse polarity.

## Lesson 9: PLC inputs
**Date:** 2026-12-25
**Build:** mini-Build `assign`: land a sensor on a PLC input, sinking or sourcing.
**Calculator:** none
**Status:** Done
**Learning goals:**
- What a PLC is and how it scans (read inputs, run program, write outputs).
- Discrete input modules, input common, and how to wire a pushbutton or switch.
- Reading an input address and an LED status light.
**Components:** PLC CPU, power supply, discrete input module, pushbutton, field device.
**New glossary terms:** programmable logic controller (PLC), CPU, I/O (input/output), discrete signal, input module, address, scan cycle, sinking, sourcing, field device.
**Slide outline:** (1) what a PLC replaces; (2) the PLC parts; (3) the scan; (4) input module; (5) wiring a pushbutton; (6) addresses and status LEDs; (7) recap.
**Standards pointers:** none confirmed.
**Quiz focus:** scan order, how an input wires, discrete vs analog.

## Lesson 10: PLC outputs
**Date:** 2026-12-28
**Build:** mini-Build `assign`: land a lamp and a coil on PLC outputs.
**Calculator:** ohms (output current and load sizing)
**Status:** Done
**Learning goals:**
- Relay, transistor and triac outputs: when to use each.
- Output current limits; interposing relays for bigger loads.
- Wire a pilot light and a contactor coil to an output.
**Components:** discrete output module, interposing relay, pilot light, contactor coil, output fuse.
**New glossary terms:** output module, relay output, transistor output, triac output, interposing relay, output rating, inductive load, flyback diode, output fuse, common (output).
**Slide outline:** (1) what outputs do; (2) three output types; (3) ratings; (4) wiring a lamp; (5) driving a coil through an interposing relay; (6) protection; (7) recap.
**Standards pointers:** none confirmed.
**Quiz focus:** pick the output type; why use an interposing relay; why a flyback diode.

## Lesson 11: Sensors: proximity, photoelectric, PNP and NPN
**Date:** 2026-12-31
**Build:** mini-Build `assign`: wire a PNP and an NPN sensor to the right inputs.
**Calculator:** none
**Status:** Done
**Learning goals:**
- Inductive proximity and photoelectric sensor types and what each detects.
- Three-wire sensors: brown/blue/black; PNP (sourcing) vs NPN (sinking).
- Match a sensor to a PLC input.
**Components:** inductive proximity sensor, photoelectric sensor (through-beam, retroreflective, diffuse), M12 cable, PLC input.
**New glossary terms:** target, three-wire sensor, M12 connector, inductive proximity sensor, capacitive sensor, sensing range, photoelectric sensor, emitter, receiver, through-beam, retroreflective, retroreflector, diffuse, PNP, NPN.
**Slide outline:** (1) why sensors; (2) proximity; (3) photoelectric types; (4) three wires; (5) PNP vs NPN; (6) matching to inputs; (7) recap.
**Standards pointers:** UL 508A Sections 28 and 37 (field wiring and field wiring terminals, as used in lesson 4). Verify: no sensor-specific UL 508A section is confirmed.
**Quiz focus:** PNP vs NPN, pick a sensor for a task.

## Lesson 12: Motor basics and nameplates
**Date:** 2027-01-03
**Build:** mini-Build `assign`: read a nameplate and compare it with the estimated full-load amps.
**Calculator:** fla
**Status:** Todo
**Learning goals:**
- How an AC induction motor turns (stator, rotor) in plain words.
- Read every line of a nameplate.
- Why a motor draws more current at start.
**Components:** AC induction motor, nameplate, terminal box, fan cover.
**New glossary terms:** induction motor, stator, rotor, RPM, slip, service factor, frame size, insulation class, locked-rotor current, efficiency, power factor.
**Slide outline:** (1) magnetism and rotation; (2) stator and rotor; (3) speed and poles; (4) nameplate line by line; (5) starting current; (6) terminal box; (7) recap.
**Standards pointers:** NEC 430.6 (nameplate use), NEC Table 430.250.
**Quiz focus:** nameplate reading and what each item is used for.

## Lesson 13: Contactors vs relays
**Date:** 2027-01-06
**Build:** mini-Build `assign`: choose a contactor or a relay for each of three jobs.
**Calculator:** fla
**Status:** Todo
**Learning goals:**
- Same idea, different jobs: ratings, size and arc handling.
- Read contactor ratings and coil data; AC-3 duty.
- Add auxiliary blocks and know sealed vs inrush coil current.
**Components:** contactor, auxiliary contact block, coil, arc chute, control relay.
**New glossary terms:** IEC, NEMA, utilization category (AC-3), inrush current, sealed current, arc, arc chute, auxiliary block, magnetic starter, NEMA size, contact wear.
**Slide outline:** (1) relay recap; (2) what makes a contactor bigger; (3) ratings; (4) coils; (5) aux blocks; (6) arcs; (7) replacing one; (8) recap.
**Standards pointers:** UL 508A Section 33.
**Quiz focus:** pick relay or contactor, read a rating, coil voltage.

## Lesson 14: Overload relays in depth
**Date:** 2027-01-09
**Build:** mini-Build `assign`: set the overload dial from the nameplate.
**Calculator:** fla
**Status:** Todo
**Learning goals:**
- Thermal vs electronic overloads, trip class, setting the dial.
- Manual vs automatic reset and why manual is safer.
- Phase loss and what happens on a jam.
**Components:** thermal overload relay, electronic overload relay, heater element, reset button, test button.
**New glossary terms:** trip class, thermal overload, electronic overload, manual reset, automatic reset, phase loss, ambient temperature, heater element, overload setting, trip curve.
**Slide outline:** (1) overload recap; (2) thermal; (3) electronic; (4) trip class; (5) setting from the nameplate; (6) reset modes; (7) troubleshooting trips; (8) recap.
**Standards pointers:** UL 508A Section 34; NEC 430.6(A)(2), 430.32.
**Quiz focus:** where to read the setting, trip class meaning, why a relay keeps tripping.

## Lesson 15: The reversing starter
**Date:** 2027-01-12
**Build:** mini-Build `relay`: build the reversing interlock.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- Swap two phases to reverse a motor.
- Two contactors, forward and reverse, with electrical and mechanical interlocks.
- Why both closing at once is a short circuit.
**Components:** two contactors, mechanical interlock, Forward/Reverse/Stop pushbuttons, overload, aux contacts.
**New glossary terms:** reversing starter, phase sequence, forward contactor, reverse contactor, electrical interlock, mechanical interlock, pushbutton interlock, jog, direction of rotation.
**Slide outline:** (1) phase order and rotation; (2) forward power path; (3) reverse power path; (4) the danger; (5) mechanical interlock; (6) electrical interlock; (7) control circuit; (8) recap.
**Standards pointers:** UL 508A Section 33.4 (reversing motor controllers).
**Quiz focus:** which two wires swap; why interlocks; trace a button press.

## Lesson 16: Variable frequency drive (VFD) basics
**Date:** 2027-01-15
**Build:** mini-Build `assign`: wire the control inputs of a VFD.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- A VFD changes motor speed by changing frequency.
- The three blocks inside: rectifier, DC bus, inverter.
- Basic wiring, key parameters and why shielded cable is used.
**Components:** VFD, line reactor, shielded motor cable, start/stop terminals, speed reference.
**New glossary terms:** variable frequency drive (VFD), frequency, hertz (Hz), inverter, DC bus, acceleration ramp, deceleration ramp, parameter, shielded cable, line reactor, drive fault, speed reference.
**Slide outline:** (1) speed and frequency; (2) inside a VFD; (3) power wiring; (4) control terminals; (5) parameters; (6) cables; (7) faults; (8) recap.
**Standards pointers:** UL 508A Section 33 (verify subsection); NEC 430.
**Quiz focus:** what changes motor speed, power vs control terminals, why parameters matter.

## Lesson 17: Safety relays and E-stop categories
**Date:** 2027-01-18
**Build:** mini-Build `relay`: build a safety-relay E-stop chain.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- Why a plain E-stop button is not always enough; what a safety relay adds.
- Dual-channel wiring, redundancy, monitored reset.
- Stop categories 0, 1 and 2 in plain words; guard doors and light curtains.
**Components:** safety relay, dual-channel E-stop, guard door switch, light curtain, reset button.
**New glossary terms:** safety relay, dual-channel, redundancy, safe state, stop category, guard interlock, light curtain, monitored reset, cross-fault, risk assessment.
**Slide outline:** (1) the risk; (2) E-stop recap; (3) two channels; (4) safety relay; (5) guards and curtains; (6) stop categories; (7) reset; (8) recap.
**Standards pointers:** name only: IEC 60204-1, ISO 13849. No numbers from them; no UL 508A or NEC citations unless verified.
**Quiz focus:** why two channels, category differences, manual reset.

## Lesson 18: Enclosures, NEMA ratings and heat load
**Date:** 2027-01-21
**Build:** mini-Build `assign`: pick an enclosure and check the heat load.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- Pick an enclosure type for dust, water and oil; NEMA and IP ratings.
- Where heat comes from; add up watts; choose a fan or air conditioner.
- Layout basics: spacing, wire duct, door clearance.
**Components:** enclosure, gasket, filter fan, air conditioner, wire duct, backplate.
**New glossary terms:** NEMA rating, IP rating, gasket, wire duct, heat load, heat dissipation, filter fan, air conditioner, thermal management, temperature rise.
**Slide outline:** (1) why enclosures; (2) NEMA types; (3) IP codes; (4) heat; (5) adding up watts; (6) fans and cooling; (7) layout; (8) recap.
**Standards pointers:** UL 508A Sections 18-26 (enclosed panels, ventilation, environmental control).
**Quiz focus:** pick a NEMA type, sum a heat load, pick cooling.

## Lesson 19: Reading a full schematic set
**Date:** 2027-01-24
**Build:** mini-Build `assign`: find the mistakes in a short schematic set.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- Parts of a drawing set: title block, index, power, control, I/O, layout, BOM.
- Follow cross-references and line numbers from one sheet to the next.
- Compare a schematic to the actual panel.
**Components:** schematic sheets, title block, panel layout drawing, bill of materials, legend.
**New glossary terms:** schematic, title block, sheet index, cross-reference, line reference, panel layout, bill of materials (BOM), revision, legend, as-built drawing.
**Slide outline:** (1) the drawing set; (2) title block and index; (3) power page; (4) control page; (5) I/O pages; (6) cross-references; (7) layout and BOM; (8) recap.
**Standards pointers:** none confirmed.
**Quiz focus:** find a part from a reference; read a revision.

## Lesson 20: Short-circuit current rating (SCCR) basics
**Date:** 2027-01-27
**Build:** mini-Build `assign`: check a panel's SCCR from the part ratings.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- What available fault current is, and what SCCR means for a panel.
- The weakest-link rule for a panel; where to find the number on a part.
- Why current-limiting fuses can raise a rating.
**Components:** SCCR label, current-limiting fuse, circuit breaker, motor starter combination.
**New glossary terms:** short-circuit current rating (SCCR), available fault current, interrupting rating, current-limiting device, let-through current, kA (kiloamp), panel label, fault study, weakest link.
**Slide outline:** (1) big fault current; (2) available fault current; (3) interrupting rating; (4) panel SCCR; (5) weakest link; (6) improving a rating; (7) the label; (8) recap.
**Standards pointers:** UL 508A Section 66 and Supplement SB; NEC 110.10, 409.22. Do not publish default values until verified.
**Quiz focus:** what SCCR is, weakest link, where to find ratings.

## Lesson 21: Capstone: design review of a complete panel
**Date:** 2027-01-30
**Build:** mini-Build `assign`: fix the planted mistakes in a complete panel.
**Calculator:** none
**Status:** Todo
**Learning goals:**
- Combine everything: review a complete panel drawing and find the planted mistakes.
- Use a pre-power-up checklist; commissioning steps in order.
- Explain each mistake in plain words and cite the lesson that covers it.
**Components:** full starter panel with PLC, 24 V DC supply, sensors, safety relay, VFD or reversing starter.
**New glossary terms:** design review, commissioning, punch list, factory acceptance test (FAT), pre-power checklist, point-to-point check, troubleshooting.
**Slide outline:** (1) the review method; (2) power path review; (3) control path review; (4) I/O review; (5) safety review; (6) ground and labels; (7) commissioning; (8) recap.
**Standards pointers:** refer back to the lessons; add no new citations.
**Quiz focus:** spot the mistake from a described panel; order of commissioning steps.
