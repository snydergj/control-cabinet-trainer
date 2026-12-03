// Pro tips, triggered by context: on place (by role), on mistake (by finding tag), on idle.
export const TIPS = {
  T01: { trigger: 'place', role: 'overload', text: 'Dial the overload to nameplate FLA. The table value sizes the fuses and wire, not the overload.' },
  T02: { trigger: 'place', role: 'estop', text: 'E-stop is NC. A broken wire should stop the machine, so it goes in series ahead of the coil.' },
  T03: { trigger: 'place', role: 'contactor', text: 'Coil voltage is part of the part number. Read it before you wire; the same frame comes in 24 VDC, 120 VAC and 480 VAC.' },
  T04: { trigger: 'place', role: 'xfmr', text: 'For 480 V: line on H1 and H4, jumper H2-H3. The wrong jumpers give you the wrong secondary voltage.' },
  T05: { trigger: 'place', role: 'branchfuse', text: 'Time-delay fuses ride through starting inrush and can be sized near 175% of table FLA; non-time-delay fuses go higher but are twitchier on starts.' },
  T11: { trigger: 'place', role: 'disconnect', text: 'The disconnect is your lockout point. Line side on top, load side on the bottom, every time.' },
  T12: { trigger: 'place', role: 'start', text: 'Start is NO and momentary. It needs the contactor\'s own aux contact in parallel to hold the circuit in (seal-in).' },
  T13: { trigger: 'place', role: 'pebar', text: 'Land one ground per terminal on the PE bar: incoming PE, motor frame, backplate, and the X2 bond.' },
  T14: { trigger: 'place', role: 'pfuse', text: 'Fuse both 480 V legs feeding the transformer primary. The 15 A branch fuses are far too big for a 100 VA transformer.' },
  T15: { trigger: 'place', role: 'stop', text: 'Stop is NC and goes in series, before the Start/seal-in pair, so it always wins.' },
  T06: { trigger: 'mistake', tag: 'missing-overload', text: 'A contactor isn\'t motor protection. The overload relay sits between contactor and motor, on all three phases.' },
  T07: { trigger: 'mistake', tag: 'coil-wrong-voltage', text: 'Trace the net on A1/A2 back to its source. Is it the 120 V secondary, or a line terminal? And does the coil rating match?' },
  T08: { trigger: 'mistake', tag: 'estop-bypass', text: 'Find every path from X1 to the coil. If one skips the E-stop, you have a bypass.' },
  T09: { trigger: 'mistake', tag: 'x2-not-bonded', text: 'Bond X2 and fuse X1. A ground fault then blows a fuse instead of lurking.' },
  T16: { trigger: 'mistake', tag: 'no-seal-in', text: 'Seal-in = contactor aux 13/14 wired across the Start button. Press Start, the coil pulls in, the aux closes and takes over.' },
  T17: { trigger: 'mistake', tag: 'xfmr-fusing', text: 'Control transformers get primary fuses on both 480 V legs and a secondary fuse on X1. Size them from the transformer VA, not the motor.' },
  T18: { trigger: 'mistake', tag: 'missing-ground', text: 'Every exposed metal part needs a path back to PE: motor frame, backplate, door. Use the PE bar.' },
  T19: { trigger: 'mistake', tag: 'wrong-taps', text: 'Series = high voltage, parallel = low voltage. For 480 V the primary windings go in series: H2-H3 jumpered.' },
  T20: { trigger: 'mistake', tag: 'short', text: 'Two different sources on one net is a short. Check for a stray jumper or a wire landed on the wrong side of a device.' },
  T21: { trigger: 'mistake', tag: 'fuse-oversized', text: 'Bigger is not safer. An oversized branch fuse lets a fault cook the wiring before it clears.' },
  T10: { trigger: 'idle', text: 'Stuck? Walk the power path left to right: disconnect, fuses, contactor, overload, motor. Then the control path: X1, fuse, E-stop, Stop, Start, coil, overload contact, X2.' },
};

export const tipFor = {
  place: (role) => Object.entries(TIPS).find(([, t]) => t.trigger === 'place' && t.role === role),
  mistake: (tag) => Object.entries(TIPS).find(([, t]) => t.trigger === 'mistake' && t.tag === tag),
  idle: () => ['T10', TIPS.T10],
};

// ---- more tips (v0.3): widget tips show after the first touch of a widget of that type; general tips can show when
// a new slide opens. All tips are random and rate-limited by src/engine/tipGate.js.
Object.assign(TIPS, {
  W01: { trigger: 'widget', widget: ['powerpath', 'starter'], text: 'Lockout/tagout: switch off, lock it, tag it, then test with a meter that the wires really are dead. Never trust the handle alone.' },
  W02: { trigger: 'widget', widget: ['powerpath', 'starter'], text: 'If a motor hums and will not turn on one phase, switch it off fast. A single-phased motor overheats quickly.' },
  W03: { trigger: 'widget', widget: ['rungs', 'starter', 'stopcmp'], text: 'Real controls often add a small relay or a safety relay so one E-stop press drops several things at once.' },
  W04: { trigger: 'widget', widget: ['stopcmp', 'rungs'], text: 'Fail-safe wiring means a broken wire looks like a pressed Stop. That is why Stop and E-stop are wired normally closed.' },
  W05: { trigger: 'widget', widget: ['phases', 'probes', 'flow', 'acdc'], text: 'Always measure with a meter that is rated for the voltage, and check the meter on a known live source first.' },
  W06: { trigger: 'widget', widget: ['faults', 'shortfuse', 'ground'], text: 'A fuse or breaker protects the wire, not the person. Keeping people safe is the job of grounding, guards and lockout.' },
  G01: { trigger: 'general', text: 'Read a drawing the way the power flows: supply, disconnect, fuses, contactor, overload, motor. Then read the control rung from left to right.' },
  G02: { trigger: 'general', text: 'Tag everything. A wire or device with a label can be found at 2 a.m. when the machine is down; one without cannot.' },
  G03: { trigger: 'general', text: 'Two minutes with the drawing beats twenty minutes with a meter. Find the part on the drawing first, then go and measure.' },
  G04: { trigger: 'general', text: 'Treat every wire as live until you have tested it dead yourself. Tested yesterday does not count.' },
  G05: { trigger: 'general', text: 'Tighten terminals to the torque on the label. Loose connections make heat, and heat finds the weak spot.' },
});

const bucket = (t) => (t.trigger === 'place' || t.trigger === 'mistake' ? t.trigger + ':' + (t.role || t.tag) : t.trigger);
// Candidate tip ids for a trigger; the gate picks one at random.
export const tipPool = {
  place: (role) => Object.entries(TIPS).filter(([, t]) => t.trigger === 'place' && t.role === role).map(([id]) => id),
  mistake: (tag) => Object.entries(TIPS).filter(([, t]) => t.trigger === 'mistake' && t.tag === tag).map(([id]) => id),
  widget: (type) => Object.entries(TIPS).filter(([, t]) => t.trigger === 'widget' && t.widget.includes(type)).map(([id]) => id),
  general: () => Object.entries(TIPS).filter(([, t]) => t.trigger === 'general').map(([id]) => id),
  idle: () => Object.entries(TIPS).filter(([, t]) => t.trigger === 'idle' || t.trigger === 'general').map(([id]) => id),
};
export { bucket as tipBucket };
