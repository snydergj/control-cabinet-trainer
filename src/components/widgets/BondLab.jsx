// Widgets for lesson 5 (grounding and bonding). All data-driven: the lesson supplies the example values, the parts on the
// bond map and the choices. The logic lives in src/engine/grounding.js (pure), so a shared circuit playground can reuse it.
import React, { useState } from 'react';
import { HoldBtn, ToggleBtn, useEmit } from './common.jsx';
import '../../lab5.css';
import { faultLoop, BOND_PARTS, bondState, controlState } from '../../engine/grounding.js';

const nice = (n, d = 1) => (Number.isFinite(n) ? String(Number(n.toFixed(d))) : '-');
const CLEAR_TEXT = {
  fast: 'The fault current is many times the fuse rating, so F1 opens in a fraction of a second. The box is safe again.',
  slow: 'The current is above the fuse rating, but not by much. F1 takes a long time to open, and the box stays live while it waits.',
  never: 'The current is too small to open F1. Nothing trips, and the metal box stays live for the next person who touches it.',
};

// ---------- 1. the fault loop: a live wire touches a metal box ----------
export function FaultLoopLab({ w }) {
  const { emit } = useEmit();
  const volts = w.volts || 120; const rLine = w.rLine ?? 0.2; const fuseAmps = w.fuseAmps || 15; const rBody = w.rBody || 1000;
  const [pid, setPid] = useState(null);
  const [touch, setTouch] = useState(false);
  const p = w.paths.find((x) => x.id === pid);
  const r = p ? faultLoop({ volts, rLine, rPath: p.ohms, fuseAmps, rBody }) : null;
  const pick = (x) => { setPid(x.id); const o = faultLoop({ volts, rLine, rPath: x.ohms, fuseAmps, rBody }); emit('path:' + x.id); emit(o.clears); };
  const onTouch = (v) => { setTouch(v); if (v && r) { emit('touch'); if (r.clears === 'never') emit('shock'); } };
  const live = r && r.clears !== 'fast';
  const pathCls = !p ? 'g5-path none' : p.ohms == null ? 'g5-path none' : r.clears === 'fast' ? 'g5-path good' : 'g5-path weak';
  return (
    <div className="floop5" data-path={pid || ''} data-clears={r ? r.clears : ''}>
      <svg viewBox="0 0 460 170" className="flowsvg" role="img" aria-label={r ? `Fault path: ${p.label}. Fault current ${nice(r.amps)} amps. ${CLEAR_TEXT[r.clears]}` : 'A live wire touching a metal box. Pick a fault path.'}>
        <circle cx="46" cy="70" r="26" className="g5-src" /><text x="46" y="67" textAnchor="middle" className="ftxt bold">{volts} V</text><text x="46" y="82" textAnchor="middle" className="ftxt g5-small">source</text>
        <path d="M72 60 H150" className="g5-line" /><rect x="150" y="50" width="44" height="20" rx="3" className={'g5-fuse' + (r && r.clears === 'fast' ? ' open' : '')} />
        <text x="172" y="44" textAnchor="middle" className="ftxt mono">F1 {fuseAmps} A</text>
        <path d="M194 60 H300" className="g5-line" />
        <rect x="300" y="30" width="120" height="80" rx="6" className={'g5-box' + (live ? ' live' : '')} />
        <text x="360" y="62" textAnchor="middle" className="ftxt bold">Metal box</text>
        <text x="360" y="80" textAnchor="middle" className="ftxt">{r ? `${nice(r.touchVolts, 0)} V to ground` : '0 V'}</text>
        {pid && <path d="M290 52 L304 62 L296 64 L310 74" className="g5-spark" />}
        <path d="M360 110 V140 H46 V96" className={pathCls} />
        <text x="200" y="158" textAnchor="middle" className="ftxt">{p ? `Fault path: ${p.label}${p.ohms == null ? '' : ` (${p.ohms} Ω, example)`}` : 'Fault path: pick one below'}</text>
        {touch && r && <text x="360" y="126" textAnchor="middle" className={'ftxt bold ' + (live ? 'g5-bad' : 'g5-ok')}>{live ? `✋ about ${nice(r.bodyMa, 0)} mA through you` : '✋ fuse already open: safe'}</text>}
      </svg>
      <div className="wctrls" role="group" aria-label="Fault path"><span className="small muted">Fault path:</span>
        {w.paths.map((x) => <ToggleBtn key={x.id} act={'path-' + x.id} on={pid === x.id} onClick={() => pick(x)}>{x.label}</ToggleBtn>)}</div>
      {r && <p className="freadout small mono" data-act="maths">I = V ÷ R = {volts} ÷ ({rLine} + {p.ohms == null ? '∞' : p.ohms}) = {nice(r.amps)} A, which is {nice(r.ratio)} × the {fuseAmps} A fuse rating.</p>}
      <p className={'freadout small' + (r && r.clears !== 'fast' ? ' w3-caution' : '')} data-act="note" role="status">{r ? CLEAR_TEXT[r.clears] : 'Pick a fault path and read what the fuse does.'}</p>
      <div className="wctrls"><HoldBtn act="touch" onChange={onTouch} disabled={!r}>✋ Hold to touch the box</HoldBtn></div>
      <p className="small muted">Training model: example resistances, a {rBody} Ω body, and a fuse that opens fast at 5 times its rating. Real fuses follow the maker's curve.</p>
    </div>
  );
}

// ---------- 2. the bond map: bond every metal part back to the ground bar ----------
// where each part's bond leaves it (drawn to the nearest edge of the ground bar, never across a label)
const ANCHOR = { backplate: [312, 150], rail: [200, 84], enclosure: [242, 198], door: [395, 198], motor: [112, 140] };
const BOX = { backplate: [150, 40, 184, 140], rail: [168, 70, 148, 14], enclosure: [132, 22, 220, 176], door: [362, 22, 66, 176], motor: [8, 110, 104, 50] };
export function BondMap({ w }) {
  const { emit } = useEmit();
  const parts = w.parts;
  const [ch, setCh] = useState(() => ({ ...(w.start || {}) }));
  const st = bondState(parts, ch);
  const choose = (id, m) => {
    const n = { ...ch, [id]: m.id }; setCh(n);
    const s = bondState(parts, n);
    if (!m.good) emit('bad'); else if (s.grounded[id]) emit('bonded:' + id);
    parts.forEach((pId) => { if (s.grounded[pId]) emit('bonded:' + pId); });
    if (s.all) emit('all-bonded');
  };
  const order = ['enclosure', 'door', 'backplate', 'rail', 'motor'].filter((id) => parts.includes(id));
  return (
    <div className="bmap5" data-all={st.all ? '1' : '0'} data-grounded={parts.filter((id) => st.grounded[id]).join(' ')}>
      <svg viewBox="0 0 440 210" className="flowsvg" role="img" aria-label={`Bond map. Grounded: ${parts.filter((id) => st.grounded[id]).map((id) => BOND_PARTS[id].label).join(', ') || 'none'}. Not yet: ${parts.filter((id) => !st.grounded[id]).map((id) => BOND_PARTS[id].label).join(', ') || 'none'}.`}>
        {order.map((id) => { const [x, y, wd, ht] = BOX[id]; return (
          <g key={id} data-part={id}>
            <rect x={x} y={y} width={wd} height={ht} rx="6" className={'g5-part ' + id + (st.grounded[id] ? ' ok' : ' notyet')} />
            <text x={x + 6} y={y + (id === 'rail' ? 11 : 14)} className="ftxt g5-small">{BOND_PARTS[id].label} {st.grounded[id] ? '✔' : '?'}</text>
          </g>); })}
        {order.map((id) => { if (!st.grounded[id]) return null; const [ax, ay] = ANCHOR[id]; const tx = Math.min(293, Math.max(191, ax)); const [ex, ey] = ay < 150 ? [tx, 150] : ay > 166 ? [tx, 166] : [ax < 187 ? 187 : 297, 158]; return <path key={'b' + id} d={`M${ax} ${ay} L${ex} ${ey}`} className="g5-bond" />; })}
        <rect x="187" y="150" width="110" height="16" rx="3" className="g5-bar" /><text x="242" y="162" textAnchor="middle" className="ftxt g5-small">ground bar (PE)</text>
      </svg>
      <ul className="g5-list">{parts.map((id) => (
        <li key={id} data-part={id}><span className="small"><b>{BOND_PARTS[id].label}</b> {st.grounded[id] ? '✔ grounded' : '… not grounded yet'}</span>
          <div className="wctrls">{BOND_PARTS[id].methods.map((m) => <ToggleBtn key={m.id} act={`m-${id}-${m.id}`} on={ch[id] === m.id} onClick={() => choose(id, m)}>{m.text}</ToggleBtn>)}</div>
          {ch[id] && <span className="small">{BOND_PARTS[id].methods.find((m) => m.id === ch[id]).good ? '✔ ' : '✖ '}{BOND_PARTS[id].methods.find((m) => m.id === ch[id]).why}</span>}</li>))}</ul>
      <p className={'freadout small' + (st.all ? '' : ' w3-caution')} role="status">{st.all ? 'Every metal part has a low-resistance path back to the ground bar.' : 'A part counts as grounded only when its own bond is good and the part it bonds to is grounded.'}</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setCh({ ...(w.start || {}) })}>Reset</button></div>
    </div>
  );
}

// ---------- 3. which side of the control transformer is bonded ----------
const BOND_TEXT = { X2: 'X2 bonded to ground', X1: 'X1 bonded to ground', none: 'Nothing bonded' };
export function X2Lab({ w }) {
  const { emit } = useEmit();
  const bonds = w.bonds || ['X2', 'X1', 'none'];
  const faultsAllowed = w.faults || ['2', '3'];
  const fresh = (bond) => ({ bond, faults: [], coil: false, fuseOk: true, msg: '' });
  const [s, setS] = useState(() => fresh(w.start || bonds[0]));
  const step = (cur, inp) => controlState({ bond: cur.bond, faults: cur.faults, coilPrev: cur.coil, fuseOk: cur.fuseOk, ...inp });
  const pressStart = () => {
    const a = step(s, { start: true }); const b = controlState({ bond: s.bond, faults: s.faults, coilPrev: a.coil, fuseOk: a.fuseOk });
    if (a.blew || b.blew) emit('blown');
    if (b.coil) emit('running');
    setS({ ...s, coil: b.coil, fuseOk: b.fuseOk, msg: !b.fuseOk ? 'F1 is open. Nothing runs until the fault is found and the fuse replaced.' : b.coil ? 'K1 pulls in and seals in. The machine runs.' : 'K1 does not pull in.' });
  };
  const pressStop = () => {
    const a = step(s, { stop: true }); const b = controlState({ bond: s.bond, faults: s.faults, coilPrev: a.coil, fuseOk: a.fuseOk });
    if (a.coil) emit('runaway'); else emit('stopped');
    setS({ ...s, coil: b.coil, fuseOk: b.fuseOk, msg: a.coil ? 'DANGER: you pressed Stop and K1 stayed on. The fault feeds the coil around the Stop button.' : 'K1 drops out. The machine stops.' });
  };
  const toggleFault = (f) => {
    const faults = s.faults.includes(f) ? s.faults.filter((x) => x !== f) : [...s.faults, f];
    const r = controlState({ bond: s.bond, faults, coilPrev: s.coil, fuseOk: s.fuseOk });
    let msg = '';
    if (r.blew) { emit('blown'); msg = `Wire ${f} touched grounded metal. With X2 bonded that is a short circuit, so F1 blows and K1 drops out. The machine stops safely.`; }
    else if (r.coil && !s.coil) { emit('runaway'); msg = `DANGER: wire ${f} touched grounded metal and K1 pulled in by itself. Nobody pressed Start.`; }
    else if (!s.faults.includes(f) && s.bond === 'none') { emit('hidden'); msg = 'Nothing happened. With nothing bonded, the first fault is hidden. It waits for a second fault.'; }
    else msg = s.faults.includes(f) ? `Fault on wire ${f} repaired.` : `Wire ${f} touches grounded metal.`;
    setS({ ...s, faults, coil: r.coil, fuseOk: r.fuseOk, msg });
  };
  const setBond = (b) => { emit('bond:' + b); setS(fresh(b)); };
  const k1 = s.coil; const fx = (f) => s.faults.includes(f);
  const NX = { X1: 30, 1: 130, 2: 230, 3: 330, X2: 430 };
  const WX = { 1: 130, 2: 225, 3: 335 };   // wire-number labels
  const SX = { 1: 112, 2: 208, 3: 358 };   // where a fault touches each wire (clear of the labels and the seal-in branch)
  return (
    <div className="x2lab5" data-bond={s.bond} data-coil={k1 ? '1' : '0'} data-fuse={s.fuseOk ? '1' : '0'} data-faults={s.faults.join(' ')}>
      <svg viewBox="0 0 460 170" className="flowsvg" role="img" aria-label={`Control circuit with ${BOND_TEXT[s.bond]}. Fuse F1 ${s.fuseOk ? 'good' : 'blown'}. Coil K1 ${k1 ? 'on' : 'off'}. Faults on wires: ${s.faults.join(', ') || 'none'}.`}>
        <text x="30" y="20" textAnchor="middle" className="ftxt mono bold">X1</text><text x="430" y="20" textAnchor="middle" className="ftxt mono bold">X2</text>
        <path d="M30 26 V60 M430 26 V60" className="g5-rail" />
        <path d="M30 60 H62 M98 60 H162 M198 60 H262 M298 60 H392 M412 60 H430" className={'g5-line' + (k1 ? ' on' : '')} />
        <rect x="62" y="51" width="36" height="18" rx="3" className={'g5-fuse' + (s.fuseOk ? '' : ' open')} /><text x="80" y="44" textAnchor="middle" className="ftxt mono">F1</text>
        <rect x="162" y="51" width="36" height="18" rx="3" className="g5-dev" /><text x="180" y="44" textAnchor="middle" className="ftxt mono">S1 Stop</text>
        <rect x="262" y="51" width="36" height="18" rx="3" className="g5-dev" /><text x="280" y="44" textAnchor="middle" className="ftxt mono">S2 Start</text>
        <path d="M245 60 V86 H315 V60" className={'g5-line' + (k1 ? ' on' : '')} /><text x="280" y="98" textAnchor="middle" className="ftxt mono g5-small">K1 seal-in</text>
        <circle cx="402" cy="60" r="12" className={'g5-coil' + (k1 ? ' on' : '')} /><text x="402" y="64" textAnchor="middle" className="ftxt mono bold">K1</text>
        {['1', '2', '3'].map((n) => <text key={n} x={WX[n]} y="76" textAnchor="middle" className="ftxt mono g5-wno">{n}</text>)}
        <rect x="20" y="138" width="420" height="12" rx="3" className="g5-bar" /><text x="230" y="164" textAnchor="middle" className="ftxt g5-small">grounded metal: backplate and ground bar (PE)</text>
        {s.bond !== 'none' && <path d={`M${NX[s.bond]} 60 V138`} className="g5-bond" />}
        {faultsAllowed.map((f) => fx(f) && <path key={'f' + f} d={`M${SX[f]} 62 L${SX[f] + 8} 100 L${SX[f] - 4} 104 L${SX[f] + 4} 138`} className="g5-spark" />)}
      </svg>
      <div className="wctrls" role="group" aria-label="Bond"><span className="small muted">Bond:</span>
        {bonds.map((b) => <ToggleBtn key={b} act={'bond-' + b} on={s.bond === b} onClick={() => setBond(b)}>{BOND_TEXT[b]}</ToggleBtn>)}</div>
      <div className="wctrls" role="group" aria-label="Machine"><button type="button" className="wbtn" data-act="start" onClick={pressStart}>▶ Press Start</button>
        <button type="button" className="wbtn g5-stopbtn" data-act="stop" onClick={pressStop}>■ Press Stop</button>
        {faultsAllowed.map((f) => <ToggleBtn key={f} act={'fault-' + f} on={fx(f)} onClick={() => toggleFault(f)}>{fx(f) ? `🔧 Repair wire ${f}` : `💥 Wire ${f} rubs the box`}</ToggleBtn>)}</div>
      <p className={'freadout small' + (/DANGER|hidden/.test(s.msg) ? ' w3-caution' : '')} data-act="note" role="status">{s.msg || `${BOND_TEXT[s.bond]}. Press Start, then make a fault.`}</p>
      <p className="freadout small">K1 is <b>{k1 ? 'ON' : 'off'}</b>. F1 is <b>{s.fuseOk ? 'good' : 'blown'}</b>.</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setS(fresh(s.bond))}>Replace F1 and repair all</button></div>
    </div>
  );
}
