// Colour rules (style guide v1.1 section 6). Tokens live in src/styles.css; the few colours drawn inside SVG code live here.
//   red    #ff4d5e  stop, fault, alarm, fail, E-stop ONLY. Never a supply rail, never a phase, never a plain "control wire".
//   amber  #ffb020  +V / L+ supply rails and "remember" boxes
//   cyan   #38bdf8  0 V rails, links, selection and focus (also "the part just added" highlight)
//   green  #25e07c  energized / on / pass;  wire-on #25e07c, wire-off #3a4a68
// Training colours for the three phase wires and AC control wiring avoid those meanings. Real panel wire colours are
// introduced in Cabinet lesson 3 and are labelled "common practice, check your site's standard".
export const COLORS = { bg: '#0a0e16', panel: '#111826', panel2: '#0e1420', line: '#1f2b41', text: '#e6edf7', muted: '#8796b2', green: '#25e07c', greenD: '#0f5a36', red: '#ff4d5e', amber: '#ffb020', cyan: '#38bdf8', wireOff: '#3a4a68', wireOn: '#25e07c' };
export const PHASE = ['#c08457', '#f472b6', '#cbd5e1']; // L1 brown, L2 pink, L3 light grey (training colours)
export const CONTROL_WIRE = '#a78bfa'; // AC control wiring in drawings (training colour)
export const PHASE_LABEL = 'L1 brown · L2 pink · L3 grey';
