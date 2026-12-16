// Widgets for lesson 6 (pushbuttons, selector switches and pilot lights). All data-driven: the lesson names the operators,
// lamps and goals. The logic lives in src/engine/operators.js (pure), so a shared circuit playground can reuse it.
import React, { useState } from 'react';
import { HoldBtn, ToggleBtn, useEmit } from './common.jsx';
import '../../lab6.css';
import { OPERATORS, isMomentary, restState, press, release, twistRelease, select, stackState, blocksFor, lampLit, LAMP_SOURCES } from '../../engine/operators.js';

const HEAD = { flush: 'k', extended: 'k', mushroom: 'k', estop: 'r', selector2: 'k', selector3: 'k', springsel: 'k' };

function OperatorHead({ id, pos, color }) {
  const o = OPERATORS[id];
  const down = pos === 'pressed' || pos === 'latched';
  const sel = o.kind === 'selector' || o.kind === 'springsel';
  const idx = sel ? o.positions.indexOf(pos) : 0;
  const ang = sel ? (idx - (o.positions.length - 1) / 2) * 45 : 0;
  return (
    <svg viewBox="0 0 120 90" className="g6-op" role="img" aria-label={`${o.name}: ${pos}`} data-pos={pos}>
      <rect x="10" y="10" width="100" height="70" rx="6" className="g6-plate" />
      {sel ? (<g transform={`rotate(${ang} 60 45)`}><circle cx="60" cy="45" r="22" className={'g6-head ' + color} /><path d="M60 45 V26" className="g6-ptr" /></g>)
        : (<circle cx="60" cy="45" r={id === 'mushroom' || id === 'estop' ? (down ? 25 : 28) : id === 'extended' ? (down ? 15 : 18) : 20} className={'g6-head ' + color + (down ? ' down' : '')} />)}
      {sel && o.positions.map((p, i) => <text key={p} x={60 + 40 * Math.sin(((i - (o.positions.length - 1) / 2) * 45 * Math.PI) / 180)} y={20 - 8 * Math.cos(((i - (o.positions.length - 1) / 2) * 45 * Math.PI) / 180) + 8} textAnchor="middle" className="g6-lbl">{p}</text>)}
    </svg>
  );
}

function BlockRows({ rows }) {
  return (
    <ul className="g6-blocks" aria-label="Contact blocks">
      {rows.map((b, i) => (
        <li key={i} data-closed={b.closed ? '1' : '0'} data-kind={b.kind}>
          <span className="g6-bk">{b.label ? b.label + ' ' : ''}{b.kind}</span>
          <svg viewBox="0 0 90 20" className="g6-bw" aria-hidden="true"><path d="M0 10 H28" className={b.closed ? 'on' : ''} /><path d="M62 10 H90" className={b.closed ? 'on' : ''} /><path d={b.closed ? 'M28 10 H62' : 'M28 10 L58 -1'} className={b.closed ? 'on' : 'sw'} /></svg>
          <b>{b.closed ? 'CLOSED: current flows' : 'OPEN: no current'}</b>
        </li>
      ))}
    </ul>
  );
}

// ---------- 1. the operator bench: press, hold, twist, turn ----------
export function OpBench({ w }) {
  const { emit } = useEmit();
  const ids = w.ops;
  const [id, setId] = useState(ids[0]);
  const [st, setSt] = useState(() => restState(ids[0]));
  const o = OPERATORS[id];
  const choose = (x) => { setId(x); setSt(restState(x)); };
  const rows = stackState(id, st, blocksFor(id, w.blocks));
  const down = (v) => {
    if (v) { setSt(press(id, st)); emit('used:' + id); emit('used'); }
    else { if (st.pos === 'rest') return; const n = release(id, st); setSt(n); if (isMomentary(id)) { emit('returned:' + id); emit('returned'); } else { emit('stayed:' + id); emit('stayed'); } }
  };
  const pick = (p) => { setSt(select(id, st, p)); emit('used:' + id); emit('used'); emit('stayed:' + id); emit('stayed'); };
  const hold = (p) => (v) => { if (v) { setSt(select(id, st, p)); emit('used:' + id); emit('used'); } else { if (st.pos === o.rest) return; setSt(release(id, st)); emit('returned:' + id); emit('returned'); } };
  const twist = () => { setSt(twistRelease(id, st)); emit('released:' + id); emit('released'); };
  const sel = o.kind === 'selector';
  return (
    <div className="g6" data-op={id} data-pos={st.pos}>
      {ids.length > 1 && <div className="wctrls" role="group" aria-label="Operator">{ids.map((x) => <ToggleBtn key={x} act={'op-' + x} on={x === id} onClick={() => choose(x)}>{OPERATORS[x].name.replace(/ \(.*\)/, '')}</ToggleBtn>)}</div>}
      <div className="g6-row"><OperatorHead id={id} pos={st.pos} color={(w.colors && w.colors[id]) || HEAD[id]} />
        <div><p className="small"><b>{o.name}</b></p><p className="small muted">{o.note}</p>
          <p className="freadout small" data-act="state" role="status">{o.kind === 'latching' && st.pos === 'latched' ? 'Latched down. It stays down until you twist it.' : st.pos === 'rest' ? 'At rest.' : sel || o.kind === 'springsel' ? `Position: ${st.pos}.` : 'Pressed.'}</p></div></div>
      <BlockRows rows={rows} />
      <div className="wctrls">
        {(o.kind === 'push' || o.kind === 'latching') && <HoldBtn act="hold" onChange={down}>{o.kind === 'latching' ? 'Press the head' : 'Press and hold'}</HoldBtn>}
        {o.kind === 'latching' && <ToggleBtn act="twist" on={false} onClick={twist}>Twist to release</ToggleBtn>}
        {sel && o.positions.map((p) => <ToggleBtn key={p} act={'pos-' + p} on={st.pos === p} onClick={() => pick(p)}>{p}</ToggleBtn>)}
        {o.kind === 'springsel' && o.positions.filter((p) => p !== o.rest).map((p) => <HoldBtn key={p} act={'pos-' + p} onChange={hold(p)}>Turn and hold {p}</HoldBtn>)}
      </div>
    </div>
  );
}

// ---------- 2. the contact-block stack behind one operator ----------
export function BlockStack({ w }) {
  const { emit } = useEmit();
  const id = w.op || 'flush';
  const max = w.max || 4;
  const [blocks, setBlocks] = useState(() => (w.start || ['NO']).map((kind) => ({ kind })));
  const [pressed, setPressed] = useState(false);
  const goal = w.goal || { NO: 1, NC: 1 };
  const count = (k) => blocks.filter((b) => b.kind === k).length;
  const metGoal = (bl) => ['NO', 'NC'].every((k) => bl.filter((b) => b.kind === k).length >= (goal[k] || 0));
  const add = (kind) => { if (blocks.length >= max) return; const n = [...blocks, { kind }]; setBlocks(n); emit('add:' + kind); if (pressed && metGoal(n)) emit('goal'); };
  const remove = () => { if (blocks.length) { setBlocks(blocks.slice(0, -1)); emit('removed'); } };
  const hold = (v) => { setPressed(v); if (v) { emit('pressed'); if (metGoal(blocks)) emit('goal'); } };
  const st = pressed ? { pos: 'pressed' } : restState(id);
  const rows = stackState(id, st, blocks);
  return (
    <div className="g6" data-count={blocks.length} data-pressed={pressed ? '1' : '0'}>
      <div className="g6-row"><OperatorHead id={id} pos={st.pos} color={(w.colors && w.colors[id]) || HEAD[id]} />
        <div><p className="small"><b>One operator, {blocks.length} block{blocks.length === 1 ? '' : 's'}</b></p>
          <p className="small muted">{count('NO')} NO and {count('NC')} NC. One press moves them all together. Room for {max}.</p></div></div>
      {blocks.length ? <BlockRows rows={rows} /> : <p className="small muted">No blocks yet. An operator with no block switches nothing.</p>}
      <div className="wctrls">
        <ToggleBtn act="add-NO" on={false} onClick={() => add('NO')}>+ NO block</ToggleBtn>
        <ToggleBtn act="add-NC" on={false} onClick={() => add('NC')}>+ NC block</ToggleBtn>
        <ToggleBtn act="remove" on={false} onClick={remove}>Remove last</ToggleBtn>
        <HoldBtn act="hold" onChange={hold}>Press and hold</HoldBtn>
      </div>
      {w.goalText && <p className={'freadout small' + (metGoal(blocks) ? '' : ' muted')} data-act="goal" role="status">{metGoal(blocks) ? 'Goal stack built: ' : 'Goal: '}{w.goalText}</p>}
    </div>
  );
}

// ---------- 3. pilot lights: what each lamp is wired to, push-to-test, a burnt bulb ----------
const LAMP_NAMES = { red: 'Red', yellow: 'Yellow', green: 'Green', blue: 'Blue', white: 'White' };
export function PilotBench({ w }) {
  const { emit } = useEmit();
  const controls = w.controls || ['run', 'trip', 'ptt', 'burn'];
  const [sys, setSys] = useState({ power: true, run: false, tripped: false, ...(w.start || {}) });
  const [ptt, setPtt] = useState(false);
  const [burnt, setBurnt] = useState({});
  const lit = (l, p = ptt, b = burnt) => lampLit(l, sys, { ptt: p, burnt: !!b[l.id] });
  const upd = (patch) => { const n = { ...sys, ...patch }; setSys(n); w.lamps.forEach((l) => { if (lampLit(l, n, { ptt: false, burnt: !!burnt[l.id] })) emit('lit:' + l.id); }); };
  const toggleRun = () => { const run = !sys.run; upd({ run }); emit(run ? 'run' : 'stop'); };
  const toggleTrip = () => { const tripped = !sys.tripped; upd({ tripped, run: tripped ? false : sys.run }); if (tripped) emit('tripped'); };
  const toggleBurn = (l) => { const n = { ...burnt, [l.id]: !burnt[l.id] }; setBurnt(n); if (n[l.id]) emit('burnt'); };
  const onPtt = (v) => {
    setPtt(v);
    if (v) { emit('ptt'); w.lamps.forEach((l) => { const on = lampLit(l, sys, { ptt: true, burnt: !!burnt[l.id] }); if (on && !lampLit(l, sys, { ptt: false, burnt: false })) emit('ptt-lit'); if (burnt[l.id]) emit('found-bulb'); }); }
  };
  return (
    <div className="g6" data-run={sys.run ? '1' : '0'} data-tripped={sys.tripped ? '1' : '0'}>
      <ul className="g6-lamps" aria-label="Pilot lights">
        {w.lamps.map((l) => { const on = lit(l); return (
          <li key={l.id} data-lamp={l.id} data-lit={on ? '1' : '0'} data-burnt={burnt[l.id] ? '1' : '0'}>
            <span className={'g6-lamp ' + l.color + (on ? ' on' : '')} aria-hidden="true" />
            <span className="small"><b>{l.desig} {l.label}</b> ({LAMP_NAMES[l.color]})<br /><span className="muted">Lit when {LAMP_SOURCES[l.source].label}.</span></span>
            <b className="small" role="status">{burnt[l.id] ? 'BULB BURNT OUT' : on ? 'LIT' : 'dark'}</b>
            {controls.includes('burn') && <ToggleBtn act={'burn-' + l.id} on={!!burnt[l.id]} onClick={() => toggleBurn(l)}>{burnt[l.id] ? 'Replace bulb' : 'Burn out bulb'}</ToggleBtn>}
          </li>); })}
      </ul>
      <div className="wctrls">
        {controls.includes('run') && <ToggleBtn act="run" on={sys.run} onClick={toggleRun}>{sys.run ? 'Stop the motor (K1 off)' : 'Start the motor (K1 on)'}</ToggleBtn>}
        {controls.includes('trip') && <ToggleBtn act="trip" on={sys.tripped} onClick={toggleTrip}>{sys.tripped ? 'Reset the overload' : 'Trip the overload'}</ToggleBtn>}
        {controls.includes('ptt') && <HoldBtn act="ptt" onChange={onPtt}>Push to test (hold)</HoldBtn>}
      </div>
      <p className="small muted">Training model with example lamps. A real lamp is chosen to match its circuit voltage; check the drawing and the lamp's label.</p>
    </div>
  );
}
