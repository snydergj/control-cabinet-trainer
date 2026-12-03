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
