// Widgets for lesson 3 (wire, AWG and wire colour). All data-driven: the lesson supplies sizes, currents and labels.
// The maths lives in src/engine/wire.js (pure), so a shared circuit playground can reuse it.
import React, { useState } from 'react';
import Rich from '../Rich.jsx';
import { ToggleBtn, useEmit } from './common.jsx';
import '../../lab3.css';
import { awgDiameterMm, awgAreaMm2, ohmsPer1000ft, heatRatio, heatState, runDrop, judgeStrip, bendResult } from '../../engine/wire.js';

const nice = (n, d = 2) => (Number.isFinite(n) ? String(Number(n.toFixed(d))) : '-');
const SizeRow = ({ sizes, awg, pick, label = 'Wire size' }) => (
  <div className="wctrls" role="group" aria-label={label}><span className="small muted">{label}:</span>
    {sizes.map((n) => <ToggleBtn key={n} act={'awg-' + n} on={awg === n} onClick={() => pick(n)}>{n} AWG</ToggleBtn>)}</div>
);

// ---------- AWG: a bigger number is a thinner wire ----------
export function GaugeLab({ w }) {
  const { emit } = useEmit();
  const sizes = w.sizes;
  const [awg, setAwg] = useState(w.start ?? sizes[Math.floor(sizes.length / 2)]);
  const thin = Math.max(...sizes), thick = Math.min(...sizes);
  const pick = (n) => { setAwg(n); emit('size:' + n); if (n === thin) emit('thinnest'); if (n === thick) emit('thickest'); };
  const maxD = awgDiameterMm(thick);
  const r = (awgDiameterMm(awg) / maxD) * 52;
  return (
    <div className="gauge3" data-awg={awg}>
      <svg viewBox="0 0 440 130" className="flowsvg" role="img" aria-label={`Cross-section of a ${awg} AWG copper wire`}>
        <circle cx="70" cy="65" r={r + 7} className="w3-jacket" />
        <circle cx="70" cy="65" r={r} className="w3-copper" />
        <text x="170" y="40" className="ftxt bold">{awg} AWG</text>
        <text x="170" y="62" className="ftxt">copper about {nice(awgDiameterMm(awg), 2)} mm across</text>
        <text x="170" y="82" className="ftxt">area about {nice(awgAreaMm2(awg), 2)} mm²</text>
        <text x="170" y="102" className="ftxt">{nice(ohmsPer1000ft(awg), 2)} Ω per 1000 ft</text>
      </svg>
      <SizeRow sizes={sizes} awg={awg} pick={pick} />
      <p className="freadout small" data-act="note">Bigger number, thinner wire. Every 3 steps down in number roughly doubles the copper. Values come from the gauge formula, as examples.</p>
    </div>
  );
}

// ---------- ampacity: current makes heat; too much for the size is too hot ----------
const HEAT_TEXT = { cool: 'Cool. Plenty of room.', warm: 'Warm, but inside the example limit.', hot: 'Too hot. The insulation would be damaged.' };
export function WireHeat({ w }) {
  const { emit } = useEmit();
  const sizes = w.sizes, amps = w.amps;
  const [awg, setAwg] = useState(w.start?.awg ?? sizes[0]);
  const [a, setA] = useState(w.start?.amps ?? amps[0]);
  const [wasHot, setWasHot] = useState(false);
  const after = (n, x) => {
    const st = heatState(heatRatio(n, x));
    if (st === 'hot') { setWasHot(true); emit('hot'); }
    else { if (wasHot) emit('fixed'); if (st === 'cool') emit('cool'); }
  };
  const ratio = heatRatio(awg, a);
  const st = heatState(ratio);
  const pct = Math.min(100, Math.round(ratio * 66));
  return (
    <div className="heat3" data-awg={awg} data-amps={a} data-state={st}>
      <svg viewBox="0 0 440 64" className="flowsvg" role="img" aria-label={`A ${awg} AWG wire carrying ${a} amps: ${HEAT_TEXT[st]}`}>
        <rect x="10" y={30 - Math.max(6, 30 - awg) / 2} width="420" height={Math.max(6, 30 - awg)} rx="6" className={'w3-run ' + st} />
        <text x="220" y="58" textAnchor="middle" className="ftxt">{a} A through {awg} AWG</text>
      </svg>
      <div className="w3-bar" aria-hidden="true"><span className={'w3-fill ' + st} style={{ width: pct + '%' }} /><span className="w3-mark" /></div>
      <p className={'freadout w3-state ' + st} data-act="state" role="status"><b>{HEAT_TEXT[st]}</b></p>
      <SizeRow sizes={sizes} awg={awg} pick={(n) => { setAwg(n); after(n, a); }} />
      <div className="wctrls" role="group" aria-label="Load current"><span className="small muted">Current (example):</span>
        {amps.map((x) => <ToggleBtn key={x} act={'amp-' + x} on={a === x} onClick={() => { setA(x); after(awg, x); }}>{x} A</ToggleBtn>)}</div>
      <p className="freadout small muted">Training model only: heat from current, shared over the wire's surface. Real ampacity comes from the code tables, which this course does not copy.</p>
    </div>
  );
}

// ---------- voltage drop along a run ----------
export function VoltRun({ w }) {
  const { emit } = useEmit();
  const { volts, amps } = w;
  const lengths = w.lengths, sizes = w.sizes, limit = w.limit ?? 3;
  const [ft, setFt] = useState(lengths[0]);
  const [awg, setAwg] = useState(w.start ?? sizes[0]);
  const [wasBig, setWasBig] = useState(false);
  const r = runDrop({ volts, amps, feet: ft, awg });
  const check = (f, n) => { const x = runDrop({ volts, amps, feet: f, awg: n }); if (!x.ok) return; if (x.pct > limit) { setWasBig(true); emit('big-drop'); } else if (wasBig) emit('fixed'); };
  const pickFt = (f) => { setFt(f); if (f === Math.max(...lengths)) emit('long'); check(f, awg); };
  const pickAwg = (n) => { setAwg(n); emit('size'); check(ft, n); };
  const big = r.ok && r.pct > limit;
  const bright = r.ok ? Math.max(0.15, Math.pow(r.atLoad / volts, 6)) : 0;
  const x2 = 90 + Math.min(300, (ft / Math.max(...lengths)) * 300);
  return (
    <div className="vrun3" data-feet={ft} data-awg={awg} data-pct={r.ok ? nice(r.pct, 1) : ''} data-big={big ? '1' : '0'}>
      <svg viewBox="0 0 440 110" className="flowsvg" role="img" aria-label={`A ${volts} volt supply feeding a lamp ${ft} feet away on ${awg} AWG wire`}>
        <rect x="10" y="34" width="44" height="40" rx="6" className="fbat" /><text x="32" y="58" textAnchor="middle" className="ftxt bold">{volts} V</text>
        <path d={`M54 42 H${x2}`} className="w3-plus" /><path d={`M54 66 H${x2}`} className="w3-zero" />
        <g transform={`translate(${x2 + 14} 54)`}><circle r="14" className="fbulb" style={{ fill: `rgba(255,200,60,${bright})` }} /></g>
        <text x="220" y="22" textAnchor="middle" className="ftxt">{ft} ft each way · {awg} AWG</text>
        <text x="220" y="96" textAnchor="middle" className="ftxt">{amps} A load (example)</text>
      </svg>
      <div className="wctrls" role="group" aria-label="Run length"><span className="small muted">One-way length:</span>
        {lengths.map((f) => <ToggleBtn key={f} act={'ft-' + f} on={ft === f} onClick={() => pickFt(f)}>{f} ft</ToggleBtn>)}</div>
      <SizeRow sizes={sizes} awg={awg} pick={pickAwg} />
      {r.ok && <p className={'freadout' + (big ? ' w3-caution' : '')} data-act="readout" role="status"><span className="big">{nice(r.atLoad, 2)} V</span> at the lamp. The wire loses <b className="mono">{nice(r.drop, 2)} V</b> ({nice(r.pct, 1)} %).{big ? ` That is more than the ${limit} % example limit. Try a thicker wire.` : ''}</p>}
    </div>
  );
}

// ---------- stranded vs solid: bend it ----------
export function BendLab({ w }) {
  const { emit } = useEmit();
  const life = w.solidLife ?? 6;
  const [b, setB] = useState({ solid: 0, stranded: 0 });
  const bend = (k) => setB((x) => { const n = { ...x, [k]: x[k] + 1 }; emit('bend:' + k); if (bendResult(k, n[k], life) === 'cracked') emit('cracked'); return n; });
  const card = (k, label) => {
    const st = bendResult(k, b[k], life);
    const angle = b[k] % 2 ? 28 : -28;
    return (
      <div className={'w3-bend ' + st} data-kind={k} data-bends={b[k]} data-state={st}>
        <svg viewBox="0 0 140 56" className="flowsvg" role="img" aria-label={`${label}: ${st}`}>
          <path d="M10 26 H70" className={'w3-cond ' + k} />
          {st === 'cracked' ? <><path d="M74 26 L120 26" className={'w3-cond ' + k} transform="rotate(12 74 26)" /><text x="72" y="50" textAnchor="middle" className="ftxt w3-crack">cracked</text></> : <path d="M70 26 L124 26" className={'w3-cond ' + k} transform={`rotate(${b[k] ? angle : 0} 70 26)`} />}
          {k === 'stranded' && <path d="M10 23 H70 M10 29 H70" className="w3-strands" />}
        </svg>
        <p className="small"><b>{label}</b>: bent {b[k]} times. {st === 'cracked' ? 'The copper broke inside.' : st === 'stressed' ? 'It is getting stiff and tired.' : 'Still fine.'}</p>
        <button type="button" className="wbtn" data-act={'bend-' + k} disabled={st === 'cracked'} onClick={() => bend(k)}>Bend it</button>
      </div>
    );
  };
  return (
    <div className="bend3">
      <div className="w3-pair">{card('solid', 'Solid wire')}{card('stranded', 'Stranded wire')}</div>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setB({ solid: 0, stranded: 0 })}>Reset</button></div>
    </div>
  );
}

// ---------- strip length ----------
const STRIP_TEXT = { short: 'Too short. The copper will not reach the end of the ferrule, so the grip is weak.', long: 'Too long. Bare copper sticks out past the ferrule and could touch the next terminal.', right: 'Right length. The copper fills the ferrule and the insulation meets its collar.' };
export function StripLab({ w }) {
  const { emit } = useEmit();
  const [mm, setMm] = useState(null);
  const st = mm == null ? null : judgeStrip(mm, w.target, w.tol ?? 1);
  const pick = (x) => { setMm(x); emit(judgeStrip(x, w.target, w.tol ?? 1)); };
  const s = 8; const bare = (mm || 0) * s;
  return (
    <div className="strip3" data-mm={mm ?? ''} data-state={st || ''}>
      <svg viewBox="0 0 440 70" className="flowsvg" role="img" aria-label={mm == null ? 'A wire, not stripped yet' : `${mm} mm stripped: ${st}`}>
        <rect x="20" y="26" width="180" height="18" rx="5" className="w3-insul" />
        {mm != null && <rect x="200" y="30" width={bare} height="10" className="w3-copper" />}
        <rect x="200" y="22" width={w.target * s} height="26" rx="3" className="w3-ferrule" />
        <text x={200 + (w.target * s) / 2} y="64" textAnchor="middle" className="ftxt">ferrule {w.target} mm (example)</text>
      </svg>
      <div className="wctrls" role="group" aria-label="Strip length"><span className="small muted">Strip:</span>
        {w.lengths.map((x) => <ToggleBtn key={x} act={'len-' + x} on={mm === x} onClick={() => pick(x)}>{x} mm</ToggleBtn>)}</div>
      <p className={'freadout small' + (st && st !== 'right' ? ' w3-caution' : '')} data-act="note" role="status">{st ? STRIP_TEXT[st] : 'Pick a strip length.'}</p>
    </div>
  );
}

// ---------- match each item to the right choice ----------
export function MatchLab({ w }) {
  const { emit } = useEmit();
  const [pick, setPick] = useState({});
  const right = (it, v) => (Array.isArray(it.answer) ? it.answer.includes(v) : it.answer === v);
  const choose = (it, v) => setPick((p) => {
    const n = { ...p, [it.id]: v };
    if (!right(it, v)) emit('wrong');
    if (w.items.every((x) => n[x.id] != null && right(x, n[x.id]))) emit('matched');
    return n;
  });
  const done = w.items.filter((x) => pick[x.id] != null && right(x, pick[x.id])).length;
  return (
    <div className="match3" data-right={done} data-total={w.items.length}>
      <ul className="spot-list">{w.items.map((it) => {
        const v = pick[it.id]; const ok = v != null && right(it, v);
        return (
          <li key={it.id} className={'w3-row' + (v == null ? '' : ok ? ' hit' : ' miss')} data-item={it.id}>
            <div className="w3-q"><Rich text={it.text} /></div>
            <div className="wctrls" role="group" aria-label={it.text.replace(/\[\[([^\]|]+)\|?([^\]]*)\]\]/g, (m, a, b) => b || a)}>
              {w.options.map((o) => <ToggleBtn key={o.value} act={`pick-${it.id}-${o.value}`} on={v === o.value} onClick={() => choose(it, o.value)}>{o.swatch && <span className={'w3-sw'} style={{ background: o.swatch }} aria-hidden="true" />}{o.text}</ToggleBtn>)}
            </div>
            {v != null && <p className="small">{ok ? '✔ ' : '✖ Not this one. '}<Rich text={it.why} /></p>}
          </li>
        );
      })}</ul>
      <p className="freadout small">{done} of {w.items.length} right.</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setPick({})}>Reset</button></div>
    </div>
  );
}
