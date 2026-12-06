// Widgets for lesson 2 (Ohm's law and the multimeter). All data-driven: the lesson supplies the numbers and the labels.
// The maths lives in src/engine/meter.js (pure), so a shared circuit playground can reuse it.
import React, { useMemo, useState } from 'react';
import Rich from '../Rich.jsx';
import { ToggleBtn, useEmit } from './common.jsx';
import '../../lab2.css';
import { reading, DIALS, JACKS, amps, rangeDisplay, autoRange, shownOrder } from '../../engine/meter.js';

const nice = (n, d = 2) => (Number.isFinite(n) ? String(Number(n.toFixed(d))) : '-');

// ---------- Ohm's law triangle: cover the one you want ----------
export function OhmTriangle({ w }) {
  const { emit } = useEmit();
  const sets = w.sets;
  const [si, setSi] = useState(0);
  const [cover, setCover] = useState(null);
  const s = sets[si];
  const pick = (k) => { setCover(k); emit('cover:' + k); };
  const formula = { v: ['V = I × R', `${s.i} × ${s.r} = ${s.v} V`], i: ['I = V ÷ R', `${s.v} ÷ ${s.r} = ${s.i} A`], r: ['R = V ÷ I', `${s.v} ÷ ${s.i} = ${s.r} Ω`] };
  const cell = (k, x, y, label, val) => (
    <g key={k} className={'otri-cell' + (cover === k ? ' covered' : '')} data-act={'cover-' + k} role="button" tabIndex={0} aria-label={`Cover ${label}`} onClick={() => pick(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k); } }}>
      <circle cx={x} cy={y} r="26" />
      <text x={x} y={y - 2} textAnchor="middle" className="otri-l">{cover === k ? '?' : k.toUpperCase()}</text>
      <text x={x} y={y + 14} textAnchor="middle" className="otri-v">{cover === k ? '' : val}</text>
    </g>
  );
  return (
    <div className="otri" data-cover={cover || ''} data-set={si}>
      <svg viewBox="0 0 300 190" className="flowsvg" role="group" aria-label="Ohm's law triangle">
        <path d="M150 8 L286 182 H14 Z" className="otri-tri" /><path d="M40 112 H260" className="otri-bar" />
        {cell('v', 150, 70, 'voltage', s.v + ' V')}{cell('i', 88, 150, 'current', s.i + ' A')}{cell('r', 212, 150, 'resistance', s.r + ' Ω')}
      </svg>
      <p className="freadout" data-act="formula">{cover ? <><b className="mono">{formula[cover][0]}</b> → <span className="mono">{formula[cover][1]}</span></> : 'Tap V, I or R to cover it.'}</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="newset" onClick={() => { setSi((i) => (i + 1) % sets.length); setCover(null); emit('new'); }}>New example numbers</button></div>
    </div>
  );
}

// ---------- a small DC loop: source, optional resistor, optional lamp, optional switch ----------
export function DcLoop({ w }) {
  const { emit } = useEmit();
  const parts = w.parts;
  const has = (p) => parts.includes(p);
  const volts = w.voltages || [1.5, 6, 12, 24];
  const ohmList = w.ohms || [3, 12, 47, 100];
  const lampR = w.lampOhms || 12;
  const [v, setV] = useState(w.start?.v ?? volts[Math.min(2, volts.length - 1)]);
  const [r, setR] = useState(w.start?.r ?? ohmList[Math.min(1, ohmList.length - 1)]);
  const [closed, setClosed] = useState(true);
  const complete = has('resistor') || has('lamp');
  const rTotal = (has('resistor') ? r : 0) + (has('lamp') ? lampR : 0);
  const i = complete && closed ? amps(v, rTotal) : 0;
  const pTotal = v * i;
  const pRes = has('resistor') ? i * i * r : 0;
  const pLamp = has('lamp') ? i * i * lampR : 0;
  const hot = w.rating != null && pRes > w.rating;
  const bright = Math.min(1, pLamp / (w.lampFull || 3));
  const dur = i === 0 ? 0 : Math.max(0.35, 3.2 / Math.max(0.2, i * 2));
  const after = (vv, rr, cl) => {
    if (!(has('resistor') || has('lamp')) || !cl) return;
    const ii = amps(vv, (has('resistor') ? rr : 0) + (has('lamp') ? lampR : 0));
    if (w.rating != null && has('resistor') && ii * ii * rr > w.rating) emit('hot');
    if (has('lamp') && Math.min(1, (ii * ii * lampR) / (w.lampFull || 3)) > 0.6) emit('bright');
  };
  const setVolts = (x) => { setV(x); emit('volts'); after(x, r, closed); };
  const setOhms = (x) => { setR(x); emit('ohms'); after(v, x, closed); };
  const toggle = () => setClosed((c) => { emit(c ? 'open' : 'close'); after(v, r, !c); return !c; });
  return (
    <div className="dcl" data-volts={v} data-ohms={r} data-closed={closed ? '1' : '0'} data-amps={nice(i, 3)} data-watts={nice(pTotal, 2)} data-hot={hot ? '1' : '0'}>
      <svg viewBox="0 0 440 150" className="flowsvg" role="img" aria-label="A loop with a source and the parts the slide has added so far">
        <rect x="40" y="30" width="360" height="90" rx="14" className="floop" />
        {complete && closed && <rect x="40" y="30" width="360" height="90" rx="14" className="fflow" style={{ strokeWidth: 6, animationDuration: dur + 's' }} />}
        <rect x="26" y="62" width="28" height="26" rx="4" className="fbat" /><text x="40" y="78" textAnchor="middle" className="ftxt wbold">{v} V</text>
        {has('resistor') && <g><rect x="160" y="18" width="70" height="24" rx="4" className={'dcl-res' + (hot ? ' hot' : '')} /><text x="195" y="34" textAnchor="middle" className="ftxt">{r} Ω</text></g>}
        {has('lamp') && <g transform="translate(375 75)"><circle r="22" className="fbulb" style={{ fill: `rgba(255,200,60,${bright})`, filter: bright > 0.6 ? 'drop-shadow(0 0 8px rgba(255,200,60,.8))' : 'none' }} /><path d="M-9 -9 L9 9 M9 -9 L-9 9" className="fx" /></g>}
        {has('switch') && <g><circle cx="200" cy="120" r="3" className="fx" /><path d={closed ? 'M200 120 H250' : 'M200 120 L246 100'} className="dcl-sw" /><circle cx="250" cy="120" r="3" className="fx" /></g>}
        {!complete && <text x="220" y="80" textAnchor="middle" className="ftxt">open loop: no flow yet</text>}
      </svg>
      <div className="fsliders">
        <div className="wctrls" role="group" aria-label="Source voltage"><span className="small muted">Source (example values):</span>{volts.map((x) => <ToggleBtn key={x} act={'v-' + x} on={v === x} onClick={() => setVolts(x)}>{x} V</ToggleBtn>)}</div>
        {has('resistor') && <div className="wctrls" role="group" aria-label="Resistor value"><span className="small muted">Resistor:</span>{ohmList.map((x) => <ToggleBtn key={x} act={'r-' + x} on={r === x} onClick={() => setOhms(x)}>{x} Ω</ToggleBtn>)}</div>}
        {has('switch') && <div className="wctrls"><ToggleBtn act="switch" on={!closed} onClick={toggle}>{closed ? 'Open the switch' : 'Close the switch'}</ToggleBtn></div>}
      </div>
      <div className="freadout" data-act="readout">
        {complete ? <><span className="big">{nice(i, 3)} A</span> flows{w.showPower ? <> · power <b className="mono">{nice(pTotal, 2)} W</b></> : null}</> : <><span className="big">{v} V</span> of push, but <b>0 A</b> flows: there is no loop.</>}
        {complete && !closed && <small> The switch is open, so nothing flows.</small>}
        {has('lamp') && closed && <small> Lamp power {nice(pLamp, 2)} W.</small>}
        {hot && <div className="dcl-warn" role="alert"><b>Too hot:</b> {nice(pRes, 1)} W is more than this resistor's {w.rating} W example rating. It would overheat.</div>}
      </div>
    </div>
  );
}

// ---------- the multimeter ----------
export function MeterWidget({ w }) {
  const { emit } = useEmit();
  const [dial, setDial] = useState('off');
  const [jack, setJack] = useState('vohm');
  const [tid, setTid] = useState(null);
  const test = w.tests.find((t) => t.id === tid) || null;
  const dials = w.dials || ['off', 'vdc', 'vac', 'ohm', 'cont'];
  const r = useMemo(() => reading({ dial, jack, test }), [dial, jack, test]);
  const fire = (d, j, t) => { const x = reading({ dial: d, jack: j, test: t }); if (x.event) emit(x.event); if (x.beep && t) emit('read:' + t.id); };
  const pickDial = (d) => { setDial(d); emit('dial:' + d); fire(d, jack, test); };
  const pickJack = (j) => { setJack(j); emit('jack:' + j); fire(dial, j, test); };
  const pickTest = (t) => { setTid(t.id); fire(dial, jack, t); };
  const info = r.note;
  return (
    <div className="m2" data-dial={dial} data-jack={jack} data-test={tid || ''} data-text={r.text} data-warn={r.warn || ''} data-beep={r.beep ? '1' : '0'}>
      <div className={'m2-body' + (r.warn ? ' warn' : '')}>
        <div className="m2-display" data-act="display" aria-live="polite"><span className="m2-text">{r.text || ' '}</span><span className="m2-unit">{r.unit}</span>{r.beep && <span className="m2-beep" aria-hidden="true">🔔</span>}</div>
        <div className="m2-dial" role="group" aria-label="Dial">{dials.map((d) => <ToggleBtn key={d} act={'dial-' + d} on={dial === d} onClick={() => pickDial(d)} title={DIALS[d].info}>{DIALS[d].label}</ToggleBtn>)}</div>
        <div className="m2-jacks" role="group" aria-label="Red lead jack"><span className="small muted">Red lead in:</span>{['vohm', 'amps'].map((j) => <ToggleBtn key={j} act={'jack-' + j} on={jack === j} onClick={() => pickJack(j)} title={JACKS[j].info}>{JACKS[j].label} jack</ToggleBtn>)}<span className="small muted">Black lead is always in COM.</span></div>
      </div>
      <div className="m2-tests" role="group" aria-label="Where to put the probes"><span className="small muted">Probes on:</span>{w.tests.map((t) => <ToggleBtn key={t.id} act={'test-' + t.id} on={tid === t.id} onClick={() => pickTest(t)}>{t.label}</ToggleBtn>)}</div>
      <p className={'freadout small m2-note' + (r.warn ? ' stop' : '')} data-act="note">{info}</p>
      {dial !== 'off' && !r.warn && <p className="freadout small muted">{DIALS[dial].info}</p>}
    </div>
  );
}

// ---------- pick a manual range ----------
export function RangePick({ w }) {
  const { emit } = useEmit();
  const [si, setSi] = useState(0);
  const [ri, setRi] = useState(w.ranges.length - 1);
  const [auto, setAuto] = useState(false);
  const sig = w.signals[si];
  const range = auto ? autoRange(sig.value, w.ranges) : w.ranges[ri];
  const d = rangeDisplay(sig.value, range);
  const note = d.ol ? 'OL means over limit: the signal is bigger than this range. Pick a bigger range.' : d.coarse ? 'It fits, but the range is so big that the reading has almost no detail. Pick a smaller range.' : 'A good fit: the signal is inside the range and the reading has detail.';
  const choose = (i, a, s) => { const sg = w.signals[s]; const rg = a ? autoRange(sg.value, w.ranges) : w.ranges[i]; const x = rangeDisplay(sg.value, rg); if (x.ol) emit('ol'); if (x.coarse) emit('coarse'); if (!x.ol && !x.coarse) emit('fit'); };
  return (
    <div className="rng" data-ol={d.ol ? '1' : '0'} data-coarse={d.coarse ? '1' : '0'} data-auto={auto ? '1' : '0'} data-text={d.text}>
      <div className="wctrls" role="group" aria-label="Signal to measure"><span className="small muted">Measure:</span>{w.signals.map((s, i) => <ToggleBtn key={i} act={'sig-' + i} on={si === i} onClick={() => { setSi(i); choose(ri, auto, i); }}>{s.label}</ToggleBtn>)}</div>
      <div className="wctrls" role="group" aria-label="Range"><span className="small muted">Range:</span>
        {w.ranges.map((x, i) => <ToggleBtn key={i} act={'range-' + i} on={!auto && ri === i} onClick={() => { setAuto(false); setRi(i); choose(i, false, si); }}>{x.max} V</ToggleBtn>)}
        <ToggleBtn act="auto" on={auto} onClick={() => { setAuto(true); emit('auto'); choose(ri, true, si); }}>Auto</ToggleBtn></div>
      <div className={'m2-display' + (d.ol ? ' ol' : '')} data-act="display"><span className="m2-text">{d.text}</span><span className="m2-unit">V · range {range.max} V</span></div>
      <p className="freadout small" data-act="note">{note}</p>
    </div>
  );
}

// ---------- tap every problem ----------
export function SpotLab({ w }) {
  const { emit } = useEmit();
  const [tapped, setTapped] = useState(() => new Set());
  const bad = w.items.filter((x) => x.bad);
  const tap = (x) => setTapped((s) => { if (s.has(x.id)) return s; const n = new Set(s); n.add(x.id); if (!x.bad) emit('wrong'); if (bad.every((b) => n.has(b.id))) emit('found-all'); return n; });
  const foundBad = bad.filter((b) => tapped.has(b.id)).length;
  return (
    <div className="spot" data-found={foundBad} data-total={bad.length}>
      <ul className="spot-list">{w.items.map((x) => {
        const t = tapped.has(x.id);
        return (<li key={x.id}><button type="button" className={'wbtn spot-item' + (t ? (x.bad ? ' hit' : ' miss') : '')} data-act={'spot-' + x.id} data-bad={x.bad ? '1' : '0'} aria-pressed={t} onClick={() => tap(x)}>{x.text}</button>
          {t && <span className="small spot-why"> {x.bad ? '✔ Reject it. ' : '✖ This one is fine. '}<Rich text={x.why} /></span>}</li>);
      })}</ul>
      <p className="freadout small">{foundBad} of {bad.length} problems found. Tap everything you would not use.</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setTapped(new Set())}>Reset</button></div>
    </div>
  );
}

// ---------- put the steps in order ----------
export function SequenceLab({ w }) {
  const { emit } = useEmit();
  const n = w.steps.length;
  const order = useMemo(() => shownOrder(n), [n]);
  const [next, setNext] = useState(0);
  const [miss, setMiss] = useState(null);
  const tap = (i) => {
    if (i < next) return;
    if (i === next) { setMiss(null); setNext(next + 1); if (next + 1 === n) emit('ordered'); }
    else { setMiss(i); emit('wrong'); }
  };
  return (
    <div className="seq" data-next={next} data-done={next === n ? '1' : '0'}>
      <ol className="seq-list">{order.map((i) => {
        const done = i < next;
        return (<li key={i}><button type="button" className={'wbtn seq-step' + (done ? ' done' : '') + (miss === i ? ' miss' : '')} data-act={'step-' + i} aria-disabled={done} onClick={() => tap(i)}>
          <span className="seq-n">{done ? i + 1 : '?'}</span> <Rich text={w.steps[i].text} /></button></li>);
      })}</ol>
      <p className="freadout small" data-act="note" role="status">{miss != null ? <><b>Not yet.</b> {w.steps[next].hint || 'Think about what has to be true before this step.'}</> : next === n ? <><b>That is the order.</b> {w.doneNote || ''}</> : `Tap step ${next + 1} of ${n}.`}</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => { setNext(0); setMiss(null); }}>Start again</button></div>
    </div>
  );
}
