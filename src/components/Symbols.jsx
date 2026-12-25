// Drawing symbols for lesson diagrams. Each is drawn around (0,0). Power symbols are vertical with
// leads at (0,-26) and (0,26); control symbols have half-length 22. Rotate with rot=-90 to lay a
// control symbol along a ladder rung.
import React from 'react';
import { SYMBOL_NAMES } from '../content/symbolNames.js';
import { symbolInfo } from '../content/symbols.js';

const BG = '#0e1420';
const contactBase = (nc) => (<>
  <path d="M0 -22 V-6 M0 6 V22 M-9 -6 H9 M-9 6 H9" />
  {nc && <path d="M-11 10 L11 -10" />}
</>);

export const SYMBOL_KIND = {
  supply: 'power', disconnect: 'power', fuse: 'power', 'contactor-poles': 'power', overload: 'power', motor: 'power', transformer: 'power',
  ground: 'pe', 'nc-contact': 'control', 'no-contact': 'control', coil: 'control', estop: 'control', 'push-stop': 'control', 'push-start': 'control',
  'pb-no': 'control', 'pb-nc': 'control', selector: 'control', 'form-c': 'control', lamp: 'control', resistor: 'power', battery: 'power', terminal: 'power',
};

const SHAPES = {
  supply: () => (<>
    <rect x="-40" y="-8" width="80" height="16" rx="3" fill={BG} />
    <text x="0" y="3.5" textAnchor="middle" fontSize="9" className="symtxt">L1   L2   L3</text>
  </>),
  disconnect: () => (<>
    <path d="M0 -26 V-10 M0 14 V26 M0 -10 L14 10" />
    <circle cx="0" cy="-10" r="2.5" fill={BG} /><circle cx="0" cy="14" r="2.5" fill={BG} />
    <path d="M7 0 H26" strokeDasharray="3 2" /><rect x="26" y="-6" width="8" height="12" className="fillk" />
  </>),
  fuse: () => (<>
    <path d="M0 -26 V-14 M0 14 V26" />
    <rect x="-6" y="-14" width="12" height="28" fill={BG} /><path d="M0 -14 V14" />
  </>),
  'contactor-poles': () => (<>
    <path d="M0 -26 V-10 M0 14 V26 M0 -10 L14 10 M-6 14 H6" />
    <circle cx="0" cy="-10" r="2.5" fill={BG} />
    <path d="M7 0 H28" strokeDasharray="3 2" />
  </>),
  overload: () => (<>
    <path d="M0 -26 V-16 M0 16 V26 M0 -16 L-7 -11 L7 -4 L-7 3 L7 10 L0 16" />
    <rect x="-13" y="-19" width="26" height="38" rx="3" fill="none" strokeDasharray="3 2" />
  </>),
  motor: () => (<>
    <circle cx="0" cy="0" r="24" fill={BG} />
    <text x="0" y="5" textAnchor="middle" fontSize="18" fontWeight="700" className="symtxt">M</text>
    <text x="0" y="17" textAnchor="middle" fontSize="9" className="symtxt">3~</text>
  </>),
  ground: () => <path d="M0 -8 V0 M-10 0 H10 M-6 4 H6 M-2 8 H2" />,
  transformer: () => (<>
    <path d="M-30 0 H-19 M18.5 -4 L24 -16 H30 M18.5 4 L24 16 H30" />
    <circle cx="-7" cy="0" r="12" fill={BG} /><circle cx="7" cy="0" r="12" fill={BG} />
    <path d="M-7 -12 A12 12 0 0 0 -7 12" /><path d="M7 -12 A12 12 0 0 1 7 12" />
  </>),
  'nc-contact': () => contactBase(true),
  'no-contact': () => contactBase(false),
  coil: () => (<><path d="M0 -22 V-14 M0 14 V22" /><circle cx="0" cy="0" r="14" fill={BG} /></>),
  'push-stop': () => (<>{contactBase(true)}<path d="M0 0 H16 M16 -8 V8" className="stopk" /></>),
  'push-start': () => (<>{contactBase(false)}<path d="M0 0 H16 M16 -8 V8" className="startk" /></>),
  'pb-no': () => (<>{contactBase(false)}<path d="M0 0 H16 M16 -8 V8" className="pbk" /></>),
  'pb-nc': () => (<>{contactBase(true)}<path d="M0 0 H16 M16 -8 V8" className="pbk" /></>),
  selector: () => (<>{contactBase(false)}<path d="M0 0 H11" strokeDasharray="3 2" /><circle cx="17" cy="0" r="5" className="pbk" /><path d="M17 -5 V-9" className="pbk" /></>),
  'form-c': () => (<><path d="M0 -22 V-8 M-10 8 V22 M10 8 V22" /><circle cx="0" cy="-8" r="2.5" fill={BG} /><circle cx="-10" cy="8" r="2.5" fill={BG} /><circle cx="10" cy="8" r="2.5" fill={BG} /><path d="M0 -8 L-9 8" /></>),
  lamp: () => (<><path d="M0 -22 V-14 M0 14 V22" /><circle cx="0" cy="0" r="14" fill={BG} /><path d="M-10 -10 L10 10 M10 -10 L-10 10" /></>),
  resistor: () => (<><path d="M0 -26 V-14 M0 14 V26" /><rect x="-7" y="-14" width="14" height="28" fill={BG} /></>),
  battery: () => (<><path d="M0 -26 V-4 M0 4 V26 M-13 -4 H13 M-7 4 H7" /><text x="-20" y="-8" fontSize="10" className="symtxt">+</text></>),
  terminal: () => (<><path d="M0 -26 V-7 M0 7 V26" /><circle cx="0" cy="0" r="7" fill={BG} /></>),
  sensor: () => (<><path d="M0 -24 V-14 M0 14 V24" /><path d="M0 -14 L14 0 L0 14 L-14 0 Z" fill={BG} /><circle cx="0" cy="0" r="3.5" className="pbk" /></>),
  psu: () => (<><path d="M0 -28 V-18 M0 18 V28" /><rect x="-18" y="-18" width="36" height="36" rx="3" fill={BG} /><path d="M-18 18 L18 -18" /><text x="-10" y="-3" fontSize="11" className="symtxt">~</text><text x="4" y="12" fontSize="11" className="symtxt">=</text></>),
  estop: () => (<>{contactBase(true)}<path d="M0 0 H10" /><path d="M10 -11 Q27 0 10 11 Z" className="estopk" /></>),
};

export const hasSymbol = (n) => SYMBOL_NAMES.includes(n) && !!SHAPES[n];

export function SymbolShape({ name, kind }) {
  const f = SHAPES[name];
  if (!f) return <text fill="#ff4d5e" fontSize="9">?{name}</text>;
  return <g className={'sym k-' + (kind || SYMBOL_KIND[name] || 'power')}>{f()}</g>;
}

// A standalone symbol on a card
export function SymbolCard({ name, caption }) {
  const horizontalFirst = ['supply', 'transformer', 'motor'].includes(name);
  return (
    <figure className="symcard">
      <svg viewBox="-60 -50 120 100" width="150" height="125" role="img" aria-label={'Symbol: ' + name}>
        <g transform={horizontalFirst ? '' : ''}><SymbolShape name={name} /></g>
      </svg>
      <figcaption>{caption || 'Symbol'}</figcaption>
    </figure>
  );
}

// A symbol drawn by registry id (CONTACT_NO, FUSE, MOTOR ...), centred and laid out the way it appears on a rung
// (control symbols horizontal, power symbols vertical). Used by the glossary, the symbol slides and the picker.
export function SymbolImage({ id, size = 'md', title }) {
  const info = symbolInfo(id);
  if (!info) return null;
  const control = (SYMBOL_KIND[info.shape] || 'power') === 'control';
  return (
    <svg className={'symimg ' + size} viewBox="-44 -34 88 68" role="img" aria-label={(title || info.name) + ' symbol'} data-symbol-img={info.id}>
      <g transform={control ? 'rotate(-90)' : ''}><SymbolShape name={info.shape} kind={SYMBOL_KIND[info.shape]} /></g>
    </svg>
  );
}
