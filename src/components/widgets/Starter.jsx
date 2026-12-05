// The power path as a live picture: supply, disconnect, fuses, contactor, overload, motor.
// Each lesson slide shows only the parts introduced so far (cumulative) plus the controls that teach that part.
// With control:true the hardwired Start/Stop circuit is attached, so the whole starter works.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HoldBtn, ToggleBtn, RungDrawing, RungDevices, OutputIcon, useEmit, useRungs } from './common.jsx';

import { POWER_PARTS } from '../../content/widgetTypes.js';
import { PHASE } from '../../content/palette.js';
const PH = PHASE, DEAD = '#3b4b6b', XW = [46, 76, 106];
const FULL_RUNGS = [{ logic: ['NC:ESTOP_PB', 'NC:STOP_PB', { or: [['NO:START_PB'], ['K:K1']] }, 'NC:MOTOR_OL'], coil: 'K1', label: 'coil' }];
const FULL_DEVICES = [
  { tag: 'ESTOP_PB', desig: 'S1', label: 'E-STOP', kind: 'latch', wiring: 'NC', color: 'red' },
  { tag: 'STOP_PB', desig: 'S2', label: 'STOP', kind: 'pb', wiring: 'NC', color: 'red' },
  { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' },
  { tag: 'MOTOR_OL', desig: 'OL1', hidden: true },
];

function Seg({ y1, y2, live }) {
  return <>{XW.map((x, i) => <line key={i} x1={x} y1={y1} x2={x} y2={y2} className={'pw' + (live[i] ? ' on' : '')} style={{ stroke: live[i] ? PH[i] : DEAD }} />)}</>;
}

export default function Starter({ w }) {
  const parts = w.parts || POWER_PARTS;
  const controls = w.controls || [];
  const has = (p) => parts.includes(p);
  const { emit } = useEmit();
  const [disc, setDisc] = useState(w.startOff ? false : true);
  const [locked, setLocked] = useState(false);
  const [blown, setBlown] = useState([false, false, false]);
  const [coilHeld, setCoilHeld] = useState(false);
  const [jam, setJam] = useState(false);
  const [heat, setHeat] = useState(0);
  const [tripped, setTripped] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const full = !!w.control;

  const afterDisc = has('disconnect') && !disc ? [0, 0, 0] : [1, 1, 1];
  const afterFuse = afterDisc.map((v, i) => (has('fuses') && blown[i] ? 0 : v));
  const controlSupply = !!(afterFuse[0] && afterFuse[1]);
  const rb = useRungs(FULL_RUNGS, { supply: full && controlSupply });
  useEffect(() => { if (full) rb.setDev('MOTOR_OL', tripped); }, [tripped]); // eslint-disable-line
  const coilOn = full ? !!rb.solved.coils.K1 : !!(coilHeld && controlSupply && !tripped);
  const afterK = has('contactor') ? (coilOn ? afterFuse : [0, 0, 0]) : afterFuse;
  const nLive = afterK.reduce((a, b) => a + b, 0);
  const motorState = !has('motor') ? 'none' : nLive === 3 ? 'running' : nLive === 2 ? 'single' : 'stopped';

  // overload heating: only while the motor is actually drawing current and the load is jammed
  const drawing = has('motor') && nLive >= 2;
  useEffect(() => {
    const t = setInterval(() => setHeat((h) => {
      const next = jam && drawing ? Math.min(1, h + 0.075) : Math.max(0, h - 0.04);
      return next;
    }), 100);
    return () => clearInterval(t);
  }, [jam, drawing]);
  useEffect(() => { if (heat >= 1 && !tripped && has('overload')) { setTripped(true); emit('tripped'); } }, [heat]); // eslint-disable-line
  useEffect(() => { if (motorState === 'running') emit('running'); if (motorState === 'single') emit('single-phase'); }, [motorState]); // eslint-disable-line
  useEffect(() => { if (has('contactor') && coilOn) emit('coil-on'); }, [coilOn]); // eslint-disable-line
  useEffect(() => { if (has('contactor') && coilOn && afterFuse[0]) emit('closed'); }, [coilOn]); // eslint-disable-line

  const toggleDisc = () => { if (locked && disc === false) return; const v = !disc; setDisc(v); emit(v ? 'disc-on' : 'disc-off'); };
  const blowN = (i) => { setBlown((b) => b.map((x, k) => (k === i ? !x : x))); emit(blown[i] ? 'replace' : 'blown'); };
  const reset = () => { if (heat > 0.5) return; setTripped(false); emit('reset'); };
  const doSwap = () => { setSwapped((s) => !s); emit('swap'); };

  // layout
  const RH = 86, top = 8;
  let y = top; const rows = [];
  const add = (id, h, node) => { rows.push({ id, y, h, node }); y += h; };
  const liveAt = {};
  add('supply', 66);
  liveAt.supply = [1, 1, 1];
  let cur = [1, 1, 1];
  const order = POWER_PARTS.filter((p) => has(p) && p !== 'supply');
  order.forEach((p) => { add(p, RH); });
  if (!has('motor')) add('down', 76);
  const H = y + 6;
  // live state before/after each row
  const state = {};
  { let c = [1, 1, 1]; state.supply = { in: c, out: c };
    for (const p of order) {
      let o = c;
      if (p === 'disconnect') o = afterDisc;
      if (p === 'fuses') o = afterFuse;
      if (p === 'contactor') o = afterK;
      state[p] = { in: c, out: o }; c = o;
    }
    state.down = { in: c, out: c }; }
  const rowY = (id) => rows.find((r) => r.id === id);

  return (
    <div className="pp" data-motor={motorState} data-disc={disc ? '1' : '0'} data-tripped={tripped ? '1' : '0'} data-coil={coilOn ? '1' : '0'} data-live={afterK.join('')} data-blown={blown.map((b) => (b ? 1 : 0)).join('')} data-locked={locked ? '1' : '0'}>
      <svg className="ppsvg" viewBox={`0 0 460 ${H}`} role="img" aria-label="Live power path">
        {rows.map((r) => {
          const ym = r.y + r.h / 2; const st = state[r.id];
          if (r.id === 'supply') return (
            <g key="supply" data-part="supply">
              {XW.map((x, i) => <g key={i}><circle cx={x} cy={r.y + 22} r="5" fill={PH[i]} /><text className="rtag" x={x} y={r.y + 12} textAnchor="middle">{['L1', 'L2', 'L3'][i]}</text></g>)}
              <Seg y1={r.y + 22} y2={r.y + r.h} live={[1, 1, 1]} />
              <text className="ptitle" x="150" y={r.y + 26}>480 V supply</text><text className="psub" x="150" y={r.y + 42}>Always live. 480 V between any two wires.</text>
            </g>
          );
          if (r.id === 'down') return (
            <g key="down" data-part="down">
              <Seg y1={r.y} y2={r.y + 28} live={st.in} />
              {XW.map((x, i) => <path key={i} d={`M${x - 5} ${r.y + 28} l5 8 l5 -8 z`} fill={st.in[i] ? PH[i] : DEAD} />)}
              <text className="ptitle" x="150" y={r.y + 20}>Everything downstream</text>
              <text className="psub" x="150" y={r.y + 38}>{st.in.every(Boolean) ? 'All three wires live: the rest of the panel has power.' : st.in.some(Boolean) ? `Only ${st.in.filter(Boolean).length} of 3 wires live.` : 'No power below this point.'}</text>
              <text className="psub" x="150" y={r.y + 54}>{['L1', 'L2', 'L3'].map((n, i) => n + (st.in[i] ? ' live' : ' dead')).join('  ·  ')}</text>
            </g>
          );
          if (r.id === 'disconnect') return (
            <g key="disc" data-part="disconnect">
              <Seg y1={r.y} y2={ym - 14} live={st.in} /><Seg y1={ym + 14} y2={r.y + r.h} live={st.out} />
              {XW.map((x, i) => <g key={i}><circle cx={x} cy={ym - 14} r="3" className="pdot" /><circle cx={x} cy={ym + 14} r="3" className="pdot" />
                <line className="pblade" x1={x} y1={ym + 14} x2={disc ? x : x + 12} y2={disc ? ym - 14 : ym - 8} /></g>)}
              <text className="psub" x="116" y={ym - 18} textAnchor="start" style={{ fill: '#ffb020' }}>{disc ? '' : 'line side still live ↑'}</text>
              <g className={'phandle' + (disc ? ' on' : ' off') + (locked ? ' locked' : '')} transform={`translate(150 ${ym - 24})`} onClick={toggleDisc} role="button" aria-label="Disconnect handle" style={{ cursor: 'pointer' }}>
                <rect width="78" height="48" rx="8" /><text x="39" y="22" textAnchor="middle" className="ptitle2">{disc ? 'ON' : 'OFF'}</text><text x="39" y="38" textAnchor="middle" className="psub2">{locked ? '🔒 locked out' : 'handle'}</text>
              </g>
              <text className="ptitle" x="244" y={ym - 4}>Disconnect Q1</text><text className="psub" x="244" y={ym + 12}>{disc ? 'ON: power passes through' : 'OFF: load side is dead'}</text>
            </g>
          );
          if (r.id === 'fuses') return (
            <g key="fuses" data-part="fuses">
              <Seg y1={r.y} y2={ym - 14} live={st.in} /><Seg y1={ym + 14} y2={r.y + r.h} live={st.out} />
              {XW.map((x, i) => (
                <g key={i} className={'pfuse' + (blown[i] ? ' blown' : '')} data-fuse={i} onClick={() => blowN(i)} role="button" aria-label={`Fuse L${i + 1}`} style={{ cursor: 'pointer' }}>
                  <rect x={x - 7} y={ym - 14} width="14" height="28" rx="2" />{blown[i] ? <text x={x} y={ym + 5} textAnchor="middle" className="pblown">✖</text> : <line x1={x} y1={ym - 11} x2={x} y2={ym + 11} />}
                </g>))}
              <text className="ptitle" x="150" y={ym - 4}>Branch fuses F1–F3</text>
              <text className="psub" x="150" y={ym + 12}>{blown.some(Boolean) ? `Blown: ${blown.map((b, i) => (b ? 'L' + (i + 1) : null)).filter(Boolean).join(', ')}. Click a fuse to swap it.` : 'All three intact. Click a fuse to blow it.'}</text>
            </g>
          );
          if (r.id === 'contactor') return (
            <g key="contactor" data-part="contactor">
              <Seg y1={r.y} y2={ym - 14} live={st.in} /><Seg y1={ym + 14} y2={r.y + r.h} live={st.out} />
              {XW.map((x, i) => <g key={i}><circle cx={x} cy={ym - 14} r="3" className="pdot" /><circle cx={x} cy={ym + 14} r="3" className="pdot" /><line className="pblade" x1={x} y1={ym + 14} x2={coilOn ? x : x + 12} y2={coilOn ? ym - 14 : ym - 6} /></g>)}
              <line x1={XW[0]} y1={ym + 2} x2={XW[2] + 14} y2={ym + 2} className="pbar" />
              <g className={'pcoil' + (coilOn ? ' on' : '')} transform={`translate(150 ${ym - 24})`}><rect width="78" height="48" rx="8" /><text x="39" y="20" textAnchor="middle" className="ptitle2">K1 coil</text><text x="39" y="37" textAnchor="middle" className="psub2">{coilOn ? '120 V on A1–A2' : 'no voltage'}</text></g>
              <text className="ptitle" x="244" y={ym - 4}>Contactor K1</text><text className="psub" x="244" y={ym + 12}>{coilOn ? 'Coil on: 3 poles CLOSED' : 'Coil off: 3 poles OPEN'}</text>
            </g>
          );
          if (r.id === 'overload') return (
            <g key="overload" data-part="overload">
              <Seg y1={r.y} y2={ym - 14} live={st.in} /><Seg y1={ym + 14} y2={r.y + r.h} live={st.out} />
              {XW.map((x, i) => <g key={i} className="pheat"><rect x={x - 8} y={ym - 14} width="16" height="28" rx="3" style={{ fill: `rgba(255,${Math.round(176 - heat * 120)},32,${0.12 + heat * 0.55})` }} /><path d={`M${x} ${ym - 10} l-4 5 l8 5 l-8 5 l4 5`} /></g>)}
              <g className={'pol' + (tripped ? ' tripped' : '')} transform={`translate(150 ${ym - 28})`}>
                <rect width="96" height="56" rx="8" /><text x="8" y="16" className="psub2">OL contact 95–96</text>
                <line x1="14" y1="30" x2="30" y2="30" className="pcont" /><line x1="64" y1="30" x2="82" y2="30" className="pcont" /><line x1="30" y1="30" x2={tripped ? 56 : 64} y2={tripped ? 18 : 30} className="pcont blade" />
                <rect x="8" y="42" width="80" height="6" rx="3" className="pbarbg" /><rect x="8" y="42" width={80 * heat} height="6" rx="3" className="pbarfg" />
              </g>
              <text className="ptitle" x="256" y={ym - 6}>Overload relay OL1</text><text className="psub" x="256" y={ym + 10}>{tripped ? 'TRIPPED: contact open' : heat > 0.15 ? 'Heating up…' : 'Cool: contact closed'}</text>
            </g>
          );
          if (r.id === 'motor') return (
            <g key="motor" data-part="motor">
              <Seg y1={r.y} y2={ym - 12} live={st.in} />
              <line x1={XW[0] - 8} y1={ym - 12} x2={XW[2] + 8} y2={ym - 12} className="pterm" />
              <g transform={`translate(${XW[1]} ${ym + 14})`} className={'pmotor ' + motorState + (swapped ? ' rev' : '')}>
                <circle r="25" /><text y="5" textAnchor="middle" className="ptitle2">M</text>
                <g className="pspin"><path d="M0 -20 a20 20 0 0 1 17 10" className="parc" /><path d="M14 -13 l5 3 l-6 3" className="parc" /></g>
              </g>
              <g className={'pphase' + (swapped ? ' on' : '')}><text className="psub" x="116" y={ym - 16}>{swapped ? 'L1 and L2 swapped' : ''}</text></g>
              <text className="ptitle" x="150" y={ym + 6}>Motor M1</text>
              <text className="psub" x="150" y={ym + 22}>{motorState === 'running' ? (swapped ? 'Running (backwards)' : 'Running') : motorState === 'single' ? 'Humming on 2 wires: hot and weak' : 'Stopped'}</text>
              {motorState === 'single' && <text className="pwarn" x="150" y={ym + 38}>⚠ single-phasing: it can burn out</text>}
            </g>
          );
          return null;
        })}
      </svg>
      {full && (
        <div className="ppcontrol">
          <RungDrawing rungs={FULL_RUNGS} solved={rb.solved} devices={FULL_DEVICES} />
          <RungDevices devices={FULL_DEVICES.filter((d) => !d.hidden).map((d) => ({ ...d, cuttable: (w.cuttable || []).includes(d.tag) }))} rb={rb} />
        </div>
      )}
      <div className="wctrls">
        {controls.includes('disc') && <ToggleBtn act="disc" on={disc} onClick={toggleDisc}>{disc ? '⏻ Disconnect: ON (click to switch off)' : '⏻ Disconnect: OFF (click to switch on)'}</ToggleBtn>}
        {controls.includes('loto') && <ToggleBtn act="loto" on={locked} onClick={() => { if (!locked && disc) { setDisc(false); emit('disc-off'); } setLocked((l) => { if (!l) emit('locked'); return !l; }); }}>{locked ? '🔓 Remove my lock' : '🔒 Lock it out'}</ToggleBtn>}
        {controls.includes('blow') && <>
          {[0, 1, 2].map((i) => <ToggleBtn key={i} act={'blow-' + i} on={blown[i]} onClick={() => blowN(i)}>{blown[i] ? `↺ Replace L${i + 1} fuse` : `💥 Blow L${i + 1} fuse`}</ToggleBtn>)}
        </>}
        {controls.includes('coiltoggle') && <ToggleBtn act="coiltoggle" on={coilHeld} onClick={() => setCoilHeld((c) => !c)}>{coilHeld ? '⚡ Coil ON (click to switch off)' : '⚡ Coil OFF (click to energize)'}</ToggleBtn>}
        {controls.includes('coil') && <HoldBtn act="coil" className="amber" onChange={(v) => { setCoilHeld(v); }}>⚡ Hold to energize the coil</HoldBtn>}
        {controls.includes('jam') && <ToggleBtn act="jam" on={jam} onClick={() => { setJam((j) => { if (!j) emit('jam'); return !j; }); }}>{jam ? '🧱 Load jammed (click to free it)' : '🧱 Jam the load (overload the motor)'}</ToggleBtn>}
        {controls.includes('reset') && <button type="button" className="wbtn" data-act="reset" onClick={reset} disabled={!tripped || heat > 0.5} title={heat > 0.5 ? 'Let it cool first' : ''}>↺ Reset overload{tripped && heat > 0.5 ? ' (cooling…)' : ''}</button>}
        {controls.includes('swap') && <ToggleBtn act="swap" on={swapped} onClick={doSwap}>🔀 Swap two wires (L1 ↔ L2)</ToggleBtn>}
      </div>
      {w.outputs && <div className="wouts">{w.outputs.map((o) => <OutputIcon key={o.coil} out={o} on={motorState === 'running'} />)}</div>}
      {full && <div className="wouts"><OutputIcon out={{ coil: 'M1', label: 'Motor M1', show: 'motor', onText: motorState === 'running' ? 'RUNNING' : 'HUMMING', offText: motorState === 'single' ? 'HUMMING' : 'STOPPED' }} on={motorState === 'running'} /></div>}
    </div>
  );
}
