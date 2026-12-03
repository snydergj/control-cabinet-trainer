// Concept figures for intro slides. Names are listed in src/content/symbolNames.js (FIGURE_NAMES).
import React from 'react';
import { SymbolShape } from './Symbols.jsx';
import { SYMBOL_NAMES } from '../content/symbolNames.js';

const T = (p) => <text className="ftxt" {...p} />;
const wave = (amp, phase, x0, x1, y0, cycles = 2) => {
  const pts = [];
  for (let x = x0; x <= x1; x += 3) pts.push(`${x},${(y0 - amp * Math.sin(((x - x0) / (x1 - x0)) * cycles * 2 * Math.PI + phase)).toFixed(1)}`);
  return pts.join(' ');
};

const Water = () => (
  <svg viewBox="0 0 420 270" className="fig">
    <text className="ftitle" x="10" y="18">Water in a pipe</text>
    <rect x="20" y="40" width="70" height="70" rx="6" className="fbox" /><rect x="22" y="58" width="66" height="50" className="fwater" />
    <path d="M90 90 H200 M90 112 H200" className="fpipe" />
    <path d="M200 84 L225 98 L250 84 M200 118 L225 104 L250 118" className="fpipe" />
    <path d="M250 90 H340 M250 112 H340" className="fpipe" /><rect x="340" y="76" width="64" height="48" rx="8" className="fbox" />
    <path d="M110 101 H150 M135 95 L150 101 L135 107" className="farrow" />
    <path d="M276 101 H316 M301 95 L316 101 L301 107" className="farrow" />
    {T({ x: 22, y: 134, children: 'Tank = pressure' })}{T({ x: 190, y: 136, children: 'Narrow = resistance' })}{T({ x: 340, y: 140, children: 'Wheel = load' })}
    <text className="ftitle" x="10" y="172">The same idea in a circuit</text>
    <rect x="40" y="190" width="340" height="60" rx="6" className="fwire" fill="none" />
    <rect x="52" y="182" width="16" height="16" className="fbg" /><path d="M54 190 H66 M58 184 V196" className="fwire" />
    <circle cx="300" cy="250" r="14" className="fbox" fill="#0b1220" /><path d="M293 243 L307 257 M307 243 L293 257" className="fwire" />
    {T({ x: 74, y: 204, children: 'Battery: voltage (V)' })}{T({ x: 150, y: 244, children: '→ current (A) flows' })}{T({ x: 292, y: 206, children: 'Lamp: load' })}
  </svg>
);
const AcDc = () => (
  <svg viewBox="0 0 420 250" className="fig">
    <text className="ftitle" x="10" y="18">DC: one direction</text>
    <path d="M20 40 V100 H400" className="faxis" /><path d="M20 55 H400" className="fwire dcline" />
    {T({ x: 24, y: 118, children: '24 V steady, same direction' })}
    <text className="ftitle" x="10" y="150">AC: flips direction (60 times each second)</text>
    <path d="M20 160 V240 H400" className="faxis" /><path d="M20 200 H400" className="faxis" />
    <polyline points={wave(34, 0, 20, 400, 200, 3)} className="fwire acline" fill="none" />
    {T({ x: 24, y: 168, children: '+' })}{T({ x: 24, y: 236, children: '−' })}
  </svg>
);
const ThreePhase = () => (
  <svg viewBox="0 0 420 250" className="fig">
    <text className="ftitle" x="10" y="18">Three AC waves, each a third of a cycle apart</text>
    <path d="M20 40 V150 H400" className="faxis" /><path d="M20 95 H400" className="faxis" />
    <polyline points={wave(40, 0, 20, 400, 95, 2)} className="fwire l1" fill="none" />
    <polyline points={wave(40, -2.094, 20, 400, 95, 2)} className="fwire l2" fill="none" />
    <polyline points={wave(40, -4.188, 20, 400, 95, 2)} className="fwire l3" fill="none" />
    {T({ x: 330, y: 40, children: 'L1', className: 'ftxt l1t' })}{T({ x: 350, y: 40, children: 'L2', className: 'ftxt l2t' })}{T({ x: 370, y: 40, children: 'L3', className: 'ftxt l3t' })}
    <text className="ftitle" x="10" y="184">Three wires feed one motor</text>
    <circle cx="300" cy="215" r="22" className="fbox" fill="#0b1220" />{T({ x: 294, y: 221, children: 'M', fontSize: 16 })}
    <path d="M40 200 H278" className="fwire l1" /><path d="M40 215 H278" className="fwire l2" /><path d="M40 230 H280" className="fwire l3" />
    {T({ x: 44, y: 196, children: 'L1' })}{T({ x: 44, y: 211, children: 'L2' })}{T({ x: 44, y: 244, children: 'L3' })}
  </svg>
);
const TwoCircuits = () => (
  <svg viewBox="0 0 420 270" className="fig">
    <rect x="10" y="14" width="190" height="236" rx="10" className="fbox" />
    <text className="ftitle" x="22" y="36">POWER CIRCUIT</text>{T({ x: 22, y: 52, children: '480 V · big current' })}
    <path d="M60 70 V140" className="fwire thick" /><rect x="40" y="140" width="40" height="30" className="fbox" fill="#18233a" />{T({ x: 44, y: 160, children: 'poles' })}
    <path d="M60 170 V190" className="fwire thick" /><circle cx="60" cy="214" r="22" className="fbox" fill="#0b1220" />{T({ x: 54, y: 220, children: 'M', fontSize: 16 })}
    <rect x="220" y="14" width="190" height="236" rx="10" className="fbox" />
    <text className="ftitle" x="232" y="36">CONTROL CIRCUIT</text>{T({ x: 232, y: 52, children: '120 V · tiny current' })}
    <path d="M250 80 H330" className="fwire ctl" /><rect x="262" y="70" width="24" height="20" className="fbox" fill="#18233a" />{T({ x: 258, y: 112, children: 'buttons' })}
    <circle cx="352" cy="80" r="14" className="fbox" fill="#0b1220" />{T({ x: 340, y: 112, children: 'coil' })}
    <path d="M352 94 V150" className="fwire ctl" /><path d="M352 150 H86" className="farrow dashed" /><path d="M96 144 L84 150 L96 156" className="farrow" />
    {T({ x: 220, y: 176, children: 'The coil moves the poles.' })}{T({ x: 220, y: 192, children: 'Small signal switches big power.' })}
  </svg>
);
const Switch = ({ x, y, closed, label, sub, lit }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx="10" cy="40" r="3" className="fdot" /><circle cx="90" cy="40" r="3" className="fdot" />
    <path d="M0 40 H10 M90 40 H100" className="fwire" />
    <path d={closed ? 'M10 40 L90 40' : 'M10 40 L82 14'} className="fwire sw" />
    <circle cx="50" cy="90" r="12" className={lit ? 'flamp on' : 'flamp'} />
    {T({ x: 0, y: 12, children: label, className: 'ftxt bold' })}{T({ x: 0, y: 125, children: sub })}
  </g>
);
const NoNc = () => (
  <svg viewBox="0 0 420 270" className="fig">
    <Switch x={8} y={0} closed={false} label="NO, at rest" sub="open: lamp off" lit={false} />
    <Switch x={212} y={0} closed label="NO, pressed" sub="closed: lamp on" lit />
    <Switch x={8} y={140} closed label="NC, at rest" sub="closed: lamp on" lit />
    <Switch x={212} y={140} closed={false} label="NC, pressed" sub="open: lamp off" lit={false} />
  </svg>
);
const Faults = () => (
  <svg viewBox="0 0 420 250" className="fig">
    <g><text className="ftitle" x="10" y="18">Short circuit</text>
      <path d="M12 60 H70 M12 90 H70" className="fwire" /><path d="M70 60 L92 75 L70 90" className="fwire l2" />
      <path d="M96 56 l8 -10 M100 76 h14 M96 94 l8 10" className="fwire spark" />{T({ x: 10, y: 120, children: 'Wires touch.' })}{T({ x: 10, y: 134, children: 'Huge current,' })}{T({ x: 10, y: 148, children: 'instantly.' })}{T({ x: 10, y: 168, children: 'Fuse stops it.', className: 'ftxt bold' })}</g>
    <g transform="translate(145 0)"><text className="ftitle" x="10" y="18">Overload</text>
      <circle cx="50" cy="75" r="26" className="fbox" fill="#0b1220" />{T({ x: 44, y: 81, children: 'M', fontSize: 16 })}
      <path d="M32 38 q4 -8 0 -14 M50 36 q4 -8 0 -14 M68 38 q4 -8 0 -14" className="fwire spark" />{T({ x: 10, y: 120, children: 'Working too hard' })}{T({ x: 10, y: 134, children: 'for too long.' })}{T({ x: 10, y: 148, children: 'Slow heating.' })}{T({ x: 10, y: 168, children: 'Overload relay stops it.', className: 'ftxt bold' })}</g>
    <g transform="translate(285 0)"><text className="ftitle" x="10" y="18">Ground fault</text>
      <rect x="20" y="52" width="70" height="50" rx="4" className="fbox" fill="#18233a" />{T({ x: 28, y: 82, children: 'metal box' })}
      <path d="M8 40 H46 L52 52" className="fwire l2" /><path d="M55 102 V118 M44 118 H66 M48 122 H62" className="fwire pe" />{T({ x: 10, y: 140, children: 'Live wire touches' })}{T({ x: 10, y: 154, children: 'grounded metal.' })}{T({ x: 10, y: 174, children: 'Ground wire gives', className: 'ftxt bold' })}{T({ x: 10, y: 188, children: 'it a safe path.', className: 'ftxt bold' })}</g>
  </svg>
);
const Symbols = () => {
  const names = { supply: 'Supply', disconnect: 'Disconnect', fuse: 'Fuse', 'contactor-poles': 'Contactor poles', overload: 'Overload', motor: 'Motor', ground: 'Ground', transformer: 'Transformer', 'nc-contact': 'NC contact', 'no-contact': 'NO contact', coil: 'Coil', estop: 'E-stop', 'push-stop': 'Stop', 'push-start': 'Start' };
  return (
    <svg viewBox="0 0 420 270" className="fig">
      {SYMBOL_NAMES.map((n, i) => (
        <g key={n} transform={`translate(${52 + (i % 4) * 100} ${52 + Math.floor(i / 4) * 66}) scale(0.8)`}>
          <SymbolShape name={n} />
          <text className="ftxt" x="0" y="46" textAnchor="middle" fontSize="12" transform="scale(1.25)">{names[n]}</text>
        </g>
      ))}
    </svg>
  );
};

export const FIGURES = { water: Water, acdc: AcDc, threephase: ThreePhase, twocircuits: TwoCircuits, nonc: NoNc, faults: Faults, symbols: Symbols };
export default function Figure({ name }) {
  const F = FIGURES[name];
  return F ? <div className="figwrap" data-figure={name}><F /></div> : <div className="figwrap bad">Missing figure: {name}</div>;
}
