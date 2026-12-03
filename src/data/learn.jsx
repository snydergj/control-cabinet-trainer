// Learn step: reading for Module 1. Original plain-language text; code sections cited by number only.
import React from 'react';

const S = { stroke: '#cfe0ff', strokeWidth: 2, fill: 'none' };
const lbl = { fill: '#9fb3d6', fontSize: 11, fontFamily: 'ui-monospace,monospace' };

const FigOverview = () => (
  <svg viewBox="0 0 360 150" className="fig">
    <text x="10" y="14" style={lbl}>POWER (480 V)</text>
    {[30, 50, 70].map((x) => <line key={x} x1={x} y1="22" x2={x} y2="140" {...S} stroke="#e6edf7" />)}
    {[['QS1', 34], ['FU1-3', 62], ['K1', 90], ['F2', 116]].map(([t, y]) => (<g key={t}><rect x="22" y={y - 8} width="56" height="16" rx="3" fill="#18233a" stroke="#ffb020" /><text x="84" y={y + 4} style={lbl}>{t}</text></g>))}
    <circle cx="50" cy="138" r="10" fill="#18233a" stroke="#25e07c" strokeWidth="2" /><text x="45" y="142" style={{ ...lbl, fill: '#25e07c' }}>M</text>
    <text x="180" y="14" style={lbl}>CONTROL (120 V)</text>
    <line x1="190" y1="24" x2="190" y2="140" {...S} /><line x1="345" y1="24" x2="345" y2="140" {...S} />
    <text x="183" y="150" style={lbl}>X1</text><text x="338" y="150" style={lbl}>X2</text>
    <line x1="190" y1="70" x2="345" y2="70" {...S} stroke="#ff4d5e" />
    {[['ES', 210], ['STOP', 240], ['START', 272]].map(([t, x]) => <text key={t} x={x - 8} y="62" style={lbl}>{t}</text>)}
    <circle cx="318" cy="70" r="9" fill="#111826" stroke="#ff4d5e" strokeWidth="2" /><text x="311" y="92" style={lbl}>K1</text>
    <path d="M250 70 v22 h44 v-22" {...S} stroke="#ff4d5e" /><text x="255" y="106" style={lbl}>K1 13/14</text>
  </svg>
);
const FigContactor = () => (
  <svg viewBox="0 0 380 130" className="fig">
    <rect x="10" y="10" width="160" height="110" rx="8" fill="#18233a" stroke="#4a6aa0" />
    {[40, 70, 100].map((x, i) => (<g key={x}><line x1={x} y1="20" x2={x} y2="45" {...S} /><line x1={x} y1="45" x2={x + 10} y2="70" {...S} /><line x1={x} y1="80" x2={x} y2="110" {...S} /><text x={x - 6} y="18" style={lbl}>{'L' + (i + 1)}</text></g>))}
    <rect x="122" y="50" width="40" height="26" rx="4" fill="#111826" stroke="#ff4d5e" /><text x="125" y="67" style={lbl}>A1/A2</text>
    <text x="182" y="40" style={lbl}>3 poles: switch the motor</text><text x="182" y="66" style={lbl}>coil: 120 VAC (read it!)</text><text x="182" y="92" style={lbl}>aux 13/14: seal-in</text>
  </svg>
);
const FigOverload = () => (
  <svg viewBox="0 0 360 132" className="fig">
    {[50, 90, 130].map((x) => (<g key={x}><line x1={x} y1="10" x2={x} y2="30" {...S} /><path d={`M${x} 30 l8 6 -16 8 16 8 -16 8 8 6`} {...S} stroke="#ffb020" /><line x1={x} y1="66" x2={x} y2="110" {...S} /></g>))}
    <text x="34" y="122" style={lbl}>heaters in series with T1-T3</text>
    <line x1="230" y1="30" x2="230" y2="50" {...S} stroke="#ff4d5e" /><line x1="222" y1="50" x2="238" y2="62" {...S} stroke="#ff4d5e" /><line x1="230" y1="62" x2="230" y2="90" {...S} stroke="#ff4d5e" />
    <line x1="218" y1="56" x2="242" y2="56" stroke="#ff4d5e" strokeWidth="2" /><text x="250" y="60" style={lbl}>95/96 NC in coil circuit</text>
  </svg>
);
const FigTaps = () => (
  <svg viewBox="0 0 360 130" className="fig">
    {[['H1', 40], ['H3', 90], ['H2', 140], ['H4', 190]].map(([t, x]) => (<g key={t}><circle cx={x} cy="30" r="6" fill="#18233a" stroke="#cfe0ff" /><text x={x - 8} y="16" style={lbl}>{t}</text></g>))}
    <path d="M90 36 q25 18 50 0" fill="none" stroke="#25e07c" strokeWidth="3" /><text x="92" y="64" style={{ ...lbl, fill: '#25e07c' }}>H2-H3 jumper</text>
    <text x="16" y="88" style={lbl}>480 V on H1 + H4, jumper H2-H3  = series  = 120 V out</text>
    <text x="16" y="106" style={lbl}>240 V: jumper H1-H3 and H2-H4 = parallel</text>
    <text x="16" y="124" style={lbl}>480 V on the 240 V jumpers = 240 V on your 120 V coils</text>
  </svg>
);
const FigRung = () => (
  <svg viewBox="0 0 360 120" className="fig">
    <line x1="14" y1="10" x2="14" y2="110" {...S} /><line x1="346" y1="10" x2="346" y2="110" {...S} />
    <line x1="14" y1="40" x2="346" y2="40" stroke="#ff4d5e" strokeWidth="2" />
    {[['FU6', 40], ['E-STOP', 92], ['STOP', 146], ['START', 202], ['95/96', 296]].map(([t, x]) => <text key={t} x={x - 10} y="30" style={lbl}>{t}</text>)}
    <circle cx="258" cy="40" r="9" fill="#111826" stroke="#ff4d5e" strokeWidth="2" /><text x="250" y="64" style={lbl}>K1</text>
    <path d="M178 40 v36 h46 v-36" fill="none" stroke="#ff4d5e" strokeWidth="2" /><text x="180" y="92" style={lbl}>K1 13/14 seal-in</text>
    <text x="6" y="122" style={lbl}>X1</text><text x="336" y="122" style={lbl}>X2</text>
  </svg>
);
const FigPE = () => (
  <svg viewBox="0 0 360 100" className="fig">
    <rect x="40" y="20" width="280" height="18" rx="4" fill="#1f9d3a" />
    {[70, 120, 170, 220, 270].map((x) => <circle key={x} cx={x} cy="29" r="5" fill="#d9e6d0" />)}
    {[['PE in', 70], ['motor', 120], ['backplate', 170], ['door', 220], ['X2', 270]].map(([t, x]) => (<g key={t}><line x1={x} y1="38" x2={x} y2="70" stroke="#25e07c" strokeWidth="2" /><text x={x - 18} y="84" style={lbl}>{t}</text></g>))}
  </svg>
);

export const LEARN = [
  { id: 'L0', title: 'Big picture: two circuits on one backplate', fig: <FigOverview />, body: (<>
    <p>Every starter has a <b>power circuit</b> (480 V, three phases, heavy wire, carries motor current) and a <b>control circuit</b> (120 V from a small transformer, carries only coil current). The power circuit is drawn as a one-line or three-line; the control circuit is drawn as a ladder.</p>
    <p>Reading a backplate: power flows top to bottom: disconnect, fuses, contactor, overload, out to the motor. The control circuit decides when the contactor closes.</p></>) },
  { id: 'L1', title: 'Disconnect (QS1)', body: (<>
    <p>The disconnect is where you lock out. It must open all ungrounded conductors, be rated for the motor (the general rule is at least 115% of table FLA, NEC 430.110), and be within sight of the controller or lockable (NEC 430.102).</p>
    <p>A fusible disconnect holds the branch fuses in the same box; a non-fusible one needs a separate fuse block. In this module they are separate parts so you can see each job.</p></>) },
  { id: 'L2', title: 'Branch fuses (FU1-FU3)', body: (<>
    <p>Branch fuses clear <b>short circuits and ground faults</b>. They are deliberately too big to protect against overload, because the motor draws 6 to 8 times its running current while starting.</p>
    <p>Maximum size comes from a percentage of <b>table</b> FLA that depends on the device type (NEC Table 430.52): time-delay fuses at a lower percentage, non-time-delay fuses higher. Round up to the next standard size (NEC 240.6(A)) when the math lands between sizes.</p></>) },
  { id: 'L3', title: 'Contactor (K1)', fig: <FigContactor />, body: (<>
    <p>A contactor is a heavy-duty relay: three power poles, a coil (A1/A2) and auxiliary contacts (13/14). Energize the coil and the poles close.</p>
    <p>The coil voltage is part of the part number. The same frame comes with 24 VDC, 120 VAC or 480 VAC coils. <b>A contactor switches; it doesn't protect.</b></p></>) },
  { id: 'L4', title: 'Overload relay (F2)', fig: <FigOverload />, body: (<>
    <p>The overload protects the motor and its conductors from sustained overcurrent: jams, too much load, a lost phase. It sits between the contactor and the motor with a heater element in every phase (NEC 430.37 says how many units).</p>
    <p>Set it from the <b>nameplate</b> FLA (NEC 430.6(A)(2)), not the table, and no higher than the maximum in NEC 430.32. It doesn't open the power wires itself: its NC contact 95/96 goes in series with the coil, so a trip drops the contactor.</p></>) },
  { id: 'L5', title: 'Motor (M1) and the nameplate', body: (<>
    <p>Our motor: 5 HP, 480 V, 3-phase, nameplate FLA 7.0 A, service factor 1.15. The code table lists 7.6 A for 5 HP in the 460 V column (NEC Table 430.250).</p>
    <p>Rule of thumb: <b>table FLA sizes the disconnect, fuses and wire; nameplate FLA sets the overload.</b></p></>) },
  { id: 'L6', title: 'Control transformer (T1)', fig: <FigTaps />, body: (<>
    <p>The transformer steps 480 V down to 120 V for the coil and pushbuttons. Its primary has two windings: wire them in series for 480 V (line on H1 and H4, H2-H3 jumpered) or in parallel for 240 V.</p>
    <p>Fuse it: primary fuses on both 480 V legs and a secondary fuse on X1 (NEC 450.3(B) and 430.72(C) cover the sizing). Bond X2 to ground so it becomes the grounded side. Size the VA for the sealed load <i>plus</i> the inrush of the coil pulling in.</p></>) },
  { id: 'L7', title: 'E-stop, Stop and Start: 3-wire control', fig: <FigRung />, body: (<>
    <p>From X1: secondary fuse, then the <b>E-stop (NC)</b>, then <b>Stop (NC)</b>, then <b>Start (NO)</b> to coil A1. A2 goes through the overload contact 95/96 back to X2.</p>
    <p>Start is momentary, so the contactor's own aux contact 13/14 is wired <b>in parallel with Start</b>. Once K1 pulls in, the aux holds it in: that's the <b>seal-in</b>. Anything in series ahead of that pair (E-stop, Stop, overload contact) drops the contactor when it opens. NC devices fail safe: a broken wire stops the motor.</p></>) },
  { id: 'L8', title: 'PE and bonding', fig: <FigPE />, body: (<>
    <p>The PE (protective earth) bar ties together the incoming ground, the backplate and enclosure, the motor frame, and the transformer X2 bond. If a live wire touches metal, the fault current has a low-impedance path back and the fuse clears fast (NEC 250.4, 250.118 and 250.122 cover the conductors).</p></>) },
  { id: 'L9', title: 'Real-world example: the shelf spare', body: (<>
    <p>A starter fails and the replacement contactor from the shelf looks identical, but it has a 24 VDC coil and the old one was 120 VAC. Before power-up a good tech checks three things:</p>
    <ol><li><b>Coil voltage</b> matches the control circuit.</li><li><b>Overload</b> range covers nameplate FLA, and the dial is set to it.</li><li><b>E-stop test</b>: start the motor, hit the E-stop, confirm it drops and that Start won't restart it while the E-stop is latched.</li></ol>
    <p>You'll build exactly this starter next, and the checker will catch these mistakes.</p></>) },
];
