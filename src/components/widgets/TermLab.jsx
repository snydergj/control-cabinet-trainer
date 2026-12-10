// Widgets for lesson 4 (terminal blocks and wire numbering). All data-driven: the lesson supplies the strip, the chain
// of devices and the example torque values. The logic lives in src/engine/terminals.js (pure), so a shared circuit
// playground can reuse it.
import React, { useState } from 'react';
import { ToggleBtn, useEmit } from './common.jsx';
import '../../lab4.css';
import { stripNodes, stripMatches, chainNumbers, judgeTorque, nmToLbIn } from '../../engine/terminals.js';

const nice = (n, d = 2) => (Number.isFinite(n) ? String(Number(n.toFixed(d))) : '-');
const nodeText = (strip, g) => (g.length > 1 ? `${strip}:${g[0]} to ${strip}:${g[g.length - 1]}` : `${strip}:${g[0]}`);

// ---------- a terminal strip on a DIN rail: add jumpers, see which terminals become one node ----------
export function TermStrip({ w }) {
  const { emit } = useEmit();
  const count = w.count; const strip = w.strip || 'X1';
  const [jp, setJp] = useState(() => new Set(w.start || []));
  const groups = stripNodes(count, [...jp]);
  const inGoal = (t) => (w.goal || []).some((g) => g.includes(t) && g.includes(t + 1));
  const toggle = (t) => {
    const n = new Set(jp);
    if (n.has(t)) { n.delete(t); emit('unjumper'); } else { n.add(t); emit('jumper'); if (w.goal && !inGoal(t)) emit('wrong'); }
    setJp(n);
    if (w.goal && stripMatches(count, [...n], w.goal)) emit('goal');
  };
  const X = (t) => 16 + (t - 1) * 50;
  const done = w.goal && stripMatches(count, [...jp], w.goal);
  return (
    <div className="tstrip4" data-jumpers={[...jp].sort((a, b) => a - b).join(' ')} data-goal={done ? '1' : '0'}>
      <svg viewBox={`0 0 ${X(count) + 56} 150`} className="flowsvg" role="img" aria-label={`Terminal strip ${strip} with ${count} terminals. Joined: ${groups.filter((g) => g.length > 1).map((g) => nodeText(strip, g)).join(', ') || 'none'}`}>
        <rect x="4" y="104" width={X(count) + 48} height="14" rx="2" className="t4-rail" />
        <rect x="6" y="28" width="8" height="96" rx="2" className="t4-stop" /><rect x={X(count) + 44} y="28" width="8" height="96" rx="2" className="t4-stop" />
        {groups.map((g, gi) => g.length > 1 && <rect key={'g' + gi} x={X(g[0]) - 3} y="24" width={X(g[g.length - 1]) - X(g[0]) + 46} height="104" rx="6" className="t4-node" />)}
        {Array.from({ length: count }, (_, i) => i + 1).map((t) => (
          <g key={t} data-term={t}>
            <rect x={X(t)} y="30" width="40" height="92" rx="4" className="t4-block" />
            <circle cx={X(t) + 20} cy="46" r="7" className="t4-screw" /><circle cx={X(t) + 20} cy="96" r="7" className="t4-screw" />
            <text x={X(t) + 20} y="75" textAnchor="middle" className="ftxt bold mono">{t}</text>
            {w.labels && w.labels[t - 1] && <text x={X(t) + 20} y="16" textAnchor="middle" className="ftxt t4-lab">{w.labels[t - 1]}</text>}
            <text x={X(t) + 20} y="142" textAnchor="middle" className="ftxt mono t4-tag">{strip}:{t}</text>
          </g>
        ))}
        {[...jp].map((t) => <rect key={'j' + t} x={X(t) + 14} y="57" width="62" height="7" rx="3" className="t4-jumper" />)}
      </svg>
      <div className="wctrls" role="group" aria-label="Jumpers"><span className="small muted">Jumper:</span>
        {Array.from({ length: count - 1 }, (_, i) => i + 1).map((t) => <ToggleBtn key={t} act={'jp-' + t} on={jp.has(t)} onClick={() => toggle(t)}>{t}–{t + 1}</ToggleBtn>)}</div>
      {w.goal && [...jp].some((t) => !inGoal(t)) && <p className="freadout small w3-caution" data-act="warn">A jumper the drawing does not show joins two nodes that should stay apart. Take it off.</p>}
      <p className="freadout small" data-act="nodes" role="status">{groups.length} separate nodes. {groups.filter((g) => g.length > 1).map((g) => `${nodeText(strip, g)} are one node.`).join(' ') || 'No terminals are joined yet.'}</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setJp(new Set(w.start || []))}>Reset</button></div>
    </div>
  );
}

// ---------- node-based wire numbers along a series path ----------
export function WireNumbers({ w }) {
  const { emit } = useEmit();
  const chain = w.chain; const from = w.from || '+24V'; const to = w.to || '0V';
  const right = chainNumbers(chain, { from, to });
  const free = right.map((_, i) => i > 0 && i < right.length - 1);
  const [pick, setPick] = useState({});
  const choose = (i, v) => {
    const n = { ...pick, [i]: v };
    setPick(n);
    if (v && v !== right[i]) emit('wrong');
    chain.forEach((it, k) => { if (it.pass && free[k] && free[k + 1] && n[k] === right[k] && n[k + 1] === right[k + 1]) emit('same'); });
    if (free.every((f, k) => !f || n[k] === right[k])) emit('numbered');
  };
  const W = 64 + chain.length * 78; const X = (k) => 40 + k * 78 + 39;   // device k centre
  const segX = (i) => (i === 0 ? (16 + X(0) - 22) / 2 : i === chain.length ? (X(chain.length - 1) + 22 + W - 16) / 2 : (X(i - 1) + X(i)) / 2);
  const label = (i) => (free[i] ? pick[i] || '?' : right[i]);
  const ok = (i) => !free[i] || pick[i] === right[i];
  const between = (i) => `${i === 0 ? from : chain[i - 1].tag} to ${i === chain.length ? to : chain[i].tag}`;
  const all = free.every((f, k) => !f || pick[k] === right[k]);
  return (
    <div className="wnum4" data-right={free.filter((f, k) => f && pick[k] === right[k]).length} data-total={free.filter(Boolean).length}>
      <svg viewBox={`0 0 ${W} 120`} className="flowsvg" role="img" aria-label={`A rung from ${from} to ${to} through ${chain.map((c) => c.tag).join(', ')}`}>
        <path d={`M16 20 V100 M${W - 16} 20 V100`} className="t4-railv" />
        <text x="16" y="14" textAnchor="middle" className="ftxt mono t4-plus">{from}</text><text x={W - 16} y="14" textAnchor="middle" className="ftxt mono t4-zero">{to}</text>
        <path d={`M16 60 H${W - 16}`} className="t4-wire" />
        {chain.map((c, k) => (c.pass
          ? <g key={k} data-dev={c.tag}><circle cx={X(k)} cy="60" r="7" className="t4-term" /><text x={X(k)} y="88" textAnchor="middle" className="ftxt mono">{c.tag}</text>{c.name && <text x={X(k)} y="104" textAnchor="middle" className="ftxt t4-lab">{c.name}</text>}</g>
          : <g key={k} data-dev={c.tag}><rect x={X(k) - 22} y="46" width="44" height="28" rx="5" className="t4-dev" /><text x={X(k)} y="64" textAnchor="middle" className="ftxt bold mono">{c.tag}</text>{c.name && <text x={X(k)} y="92" textAnchor="middle" className="ftxt t4-lab">{c.name}</text>}</g>))}
        {right.map((_, i) => free[i] && <text key={'n' + i} x={segX(i)} y="50" textAnchor="middle" className={'ftxt mono t4-wno' + (free[i] ? (pick[i] ? (ok(i) ? ' ok' : ' miss') : ' unset') : '')}>{label(i)}</text>)}
      </svg>
      <ul className="t4-list">{right.map((r, i) => free[i] && (
        <li key={i}><label className="small">Wire {between(i)}{' '}
          <select className="t4-sel" data-act={'wire-' + i} value={pick[i] || ''} onChange={(e) => choose(i, e.target.value)}>
            <option value="">?</option>{(w.numbers || ['1', '2', '3', '4']).map((v) => <option key={v} value={v}>{v}</option>)}
          </select></label>
          {pick[i] && <span className="small"> {ok(i) ? '✔' : chain[i - 1]?.pass ? '✖ A terminal block passes the wire straight through. Same node, same number.' : '✖ After a device, the wire is on a new node, so it gets the next number.'}</span>}</li>))}</ul>
      <p className="freadout small" role="status">{all ? 'Every wire is numbered by its node.' : 'Number each wire. Wires on the same node share a number.'}</p>
      <div className="wctrls"><button type="button" className="wbtn" data-act="reset" onClick={() => setPick({})}>Reset</button></div>
    </div>
  );
}

// ---------- screw torque: too loose, right, too tight ----------
const TQ_TEXT = {
  loose: 'Too loose. The wire passes a quick look but can work free. A loose joint gets hot and can fail without warning.',
  tight: 'Too tight. The screw can strip, the clamp can crack, and the strands or ferrule get crushed. It can fail later, too.',
  right: 'Right. The clamp holds the wire firmly without damage. It passes the tug test.',
};
export function TorqueLab({ w }) {
  const { emit } = useEmit();
  const unit = w.unit || 'N·m';
  const [v, setV] = useState(null);
  const st = v == null ? null : judgeTorque(v, w.target, w.tol ?? 0.1);
  const pick = (x) => { setV(x); emit(judgeTorque(x, w.target, w.tol ?? 0.1)); };
  const gap = st === 'loose' ? 10 : st === 'tight' ? -3 : 0;
  return (
    <div className="torque4" data-value={v ?? ''} data-state={st || ''}>
      <svg viewBox="0 0 440 110" className="flowsvg" role="img" aria-label={v == null ? 'A screw clamp with a wire in it, not tightened yet' : `Screw tightened to ${v} ${unit}: ${st}`}>
        <rect x="150" y="30" width="110" height="64" rx="6" className="t4-block" />
        <rect x="186" y={8 + (st === 'tight' ? 6 : 0)} width="38" height="14" rx="3" className="t4-screwhead" />
        <path d={`M205 22 V${52 + gap}`} className="t4-shaft" />
        <rect x="174" y={52 + gap} width="62" height="8" rx="2" className={'t4-clamp' + (st === 'tight' ? ' crushed' : '')} />
        <rect x="30" y="64" width="150" height="12" rx="4" className="w3-insul" /><rect x="180" y={65 + (st === 'tight' ? 2 : 0)} width="50" height={st === 'tight' ? 6 : 10} className="w3-copper" />
        <text x="360" y="54" textAnchor="middle" className="ftxt bold">{v == null ? 'not set' : `${v} ${unit}`}</text>
        <text x="360" y="72" textAnchor="middle" className="ftxt">{v == null ? '' : `about ${nice(nmToLbIn(v), 1)} lb-in`}</text>
        <text x="360" y="92" textAnchor="middle" className="ftxt small">label says {w.target} {unit} (example)</text>
      </svg>
      <div className="wctrls" role="group" aria-label="Torque"><span className="small muted">Tighten to:</span>
        {w.values.map((x) => <ToggleBtn key={x} act={'tq-' + x} on={v === x} onClick={() => pick(x)}>{x} {unit}</ToggleBtn>)}</div>
      <p className={'freadout small' + (st && st !== 'right' ? ' w3-caution' : '')} data-act="note" role="status">{st ? TQ_TEXT[st] : 'Pick a torque. The value on the label is the target.'}</p>
    </div>
  );
}
