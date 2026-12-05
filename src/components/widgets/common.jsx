// Shared pieces for the interactive lesson widgets: the frame, press-and-hold buttons, and the hardwired-rung panel.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Rich from '../Rich.jsx';
import { solve } from '../../engine/rungs.js';

// ---- context given by the slide deck: the lesson, and a hook for pro tips ----
export const WidgetCtx = createContext({ lesson: null, onTip: () => {} });
export const useWidgetCtx = () => useContext(WidgetCtx);

// ---- the frame: caption, the widget, challenge strip, "try it" steps ----
const FrameCtx = createContext({ emit: () => {}, has: () => false });
export const useEmit = () => useContext(FrameCtx);

export function WidgetFrame({ w, children }) {
  const [events, setEvents] = useState(() => new Set());
  const { onTip } = useWidgetCtx();
  const touched = useRef(false);
  const emit = useCallback((name) => {
    setEvents((s) => (s.has(name) ? s : new Set(s).add(name)));
    if (!touched.current) { touched.current = true; onTip('widget', w.type); }
  }, [onTip, w.type]);
  const need = w.challenge?.need || [];
  const done = need.length > 0 && need.every((n) => events.has(n));
  const value = useMemo(() => ({ emit, has: (n) => events.has(n) }), [emit, events]);
  return (
    <div className={'wgt wgt-' + w.type} data-type={w.type} data-done={done ? '1' : '0'} data-events={[...events].join(' ')}>
      <span className="wgt-badge">👆 TRY IT</span>
      {w.caption && <p className="wcap"><Rich text={w.caption} /></p>}
      <FrameCtx.Provider value={value}>{children}</FrameCtx.Provider>
      {w.challenge && (
        <div className={'wchal' + (done ? ' done' : '')} data-done={done ? '1' : '0'} role="status">
          <span className="wchk">{done ? '✅' : '⬜'}</span> <Rich text={done ? (w.challenge.doneText || 'Nice work.') : w.challenge.text} />
        </div>
      )}
      {w.tryIt && w.tryIt.length > 0 && <ul className="wtry">{w.tryIt.map((t, i) => <li key={i}><span aria-hidden="true">👉</span> <Rich text={t} /></li>)}</ul>}
    </div>
  );
}

// ---- press-and-hold button (mouse, touch, keyboard) ----
export function HoldBtn({ children, onChange, act, className = '', title, disabled }) {
  const [down, setDown] = useState(false);
  const set = (v) => { if (disabled && v) return; setDown(v); onChange(v); };
  useEffect(() => () => onChange(false), []); // eslint-disable-line
  return (
    <button type="button" className={'wbtn hold ' + className + (down ? ' down' : '')} data-act={act} data-pressed={down ? '1' : '0'} title={title} disabled={disabled}
      onPointerDown={(e) => { e.preventDefault(); set(true); }} onPointerUp={() => set(false)} onPointerLeave={() => down && set(false)} onPointerCancel={() => set(false)}
      onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); set(true); } }} onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') set(false); }}
      onBlur={() => down && set(false)}>{children}</button>
  );
}
export function ToggleBtn({ on, onClick, act, children, className = '', title }) {
  return <button type="button" className={'wbtn tog ' + className + (on ? ' on' : '')} data-act={act} data-on={on ? '1' : '0'} aria-pressed={!!on} title={title} onClick={onClick}>{children}</button>;
}

// ---- rung state hook: devices, cut wires, coil memory ----
export function useRungs(rungs, { supply = true, prefix = '' } = {}) {
  const frame = useEmit();
  const emit = useCallback((n) => frame.emit(prefix + n), [frame.emit, prefix]); // eslint-disable-line
  const [s, setS] = useState({ dev: {}, cut: {}, coils: {} });
  const ever = useRef(false);
  const solved = useMemo(() => solve(rungs, { dev: s.dev, cut: s.cut, supply, prev: s.coils }), [rungs, s.dev, s.cut, s.coils, supply]);
  const prevCoils = useRef({});
  useEffect(() => {
    const c = solved.coils;
    const differ = Object.keys({ ...c, ...s.coils }).some((k) => !!c[k] !== !!s.coils[k]);
    if (differ) setS((x) => ({ ...x, coils: c }));
    Object.keys(c).forEach((k) => {
      if (c[k] && !prevCoils.current[k]) emit('on:' + k);
      if (!c[k] && prevCoils.current[k]) emit('off:' + k);
      if (c[k] && !Object.values(s.dev).some(Boolean) && ever.current) emit('hold:' + k);
    });
    prevCoils.current = { ...c };
  }, [solved]); // eslint-disable-line
  const setDev = useCallback((tag, v) => {
    if (v) ever.current = true;
    setS((x) => (!!x.dev[tag] === !!v ? x : { ...x, dev: { ...x.dev, [tag]: !!v } }));
    if (v) emit('press:' + tag);
  }, [emit]);
  const toggleCut = useCallback((tag) => setS((x) => { const v = !x.cut[tag]; if (v) emit('cut:' + tag); return { ...x, cut: { ...x.cut, [tag]: v } }; }), [emit]);
  const reset = useCallback(() => { setS({ dev: {}, cut: {}, coils: {} }); ever.current = false; }, []);
  return { s, solved, setDev, toggleCut, reset };
}

// ---- drawing a hardwired rung ----
const CW = 58, UNIT = 56, COILW = 74;
const seqW = (items) => items.reduce((w, it) => w + itemW(it), 0);
const itemW = (it) => (typeof it === 'string' ? CW : Math.max(...it.or.map(seqW)) + 24);
const seqH = (items) => Math.max(1, ...items.map((it) => (typeof it === 'string' ? 1 : it.or.reduce((a, b) => a + seqH(b), 0))));
const wire = (x1, y1, x2, y2, on, key) => <line key={key} className={'rw' + (on ? ' on' : '')} x1={x1} y1={y1} x2={x2} y2={y2} />;

// ctx = { k, num(), desig: { TAG: 'S3' }, coilDesig: { COIL: 'K1' } }. Wire numbers (node-based, in rung order) are written
// above the wire stub that feeds each item; first = the rail wire (labelled by the caller).
const wno = (x, y, label, key) => <text key={key} className="wno" x={x} y={y} textAnchor="middle" data-wire={label}>{label}</text>;
const labelOf = (n, ctx) => {
  if (n.kind === 'K' || n.kind === 'KB') return (ctx.coilDesig[n.tag] || n.tag) + ' aux';
  return ctx.desig[n.tag] || n.tag;
};
function drawSeq(items, nodes, x, y, parts, ctx, labelFirst = false) {
  let cx = x;
  items.forEach((it, i) => {
    const n = nodes[i]; const k = ctx.k++;
    if (i > 0 || labelFirst) parts.push(wno(cx - 10 + (i === 0 ? 20 : 0), y - 6, ctx.num(), 'w' + k));
    if (typeof it === 'string') {
      parts.push(wire(cx, y, cx + 20, y, n.inLive, 'a' + k));
      parts.push(wire(cx + 38, y, cx + CW, y, n.outLive, 'b' + k));
      const live = n.inLive;
      parts.push(<g key={'c' + k} className={'rc' + (n.closed ? ' closed' : ' open') + (n.cut ? ' cut' : '') + (live && n.closed ? ' on' : '')} data-tag={n.tag} data-kind={n.kind} data-closed={n.closed ? '1' : '0'}>
        <line x1={cx + 21} y1={y - 11} x2={cx + 21} y2={y + 11} /><line x1={cx + 37} y1={y - 11} x2={cx + 37} y2={y + 11} />
        {(n.kind === 'NC' || n.kind === 'KB') && <line className="slash" x1={cx + 16} y1={y + 13} x2={cx + 42} y2={y - 13} />}
        {n.kind === 'FU' && <rect x={cx + 19} y={y - 6} width="20" height="12" rx="2" />}
        <text className="rtag" x={cx + 29} y={y - 17} textAnchor="middle">{labelOf(n, ctx)}</text>
        <text className="rsub" x={cx + 29} y={y + 26} textAnchor="middle">{n.kind === 'K' ? 'NO' : n.kind === 'KB' ? 'NC' : n.kind === 'FU' ? 'fuse' : n.kind}</text>
        {n.cut && <text className="rcut" x={cx + 29} y={y + 5} textAnchor="middle">✂</text>}
      </g>);
      cx += CW;
    } else {
      const w = itemW(it);
      const bw = w - 24;
      let by = y; const ys = [];
      it.or.forEach((b, j) => {
        const bn = n.branches[j]; ys.push(by);
        parts.push(wire(cx, by, cx + 12, by, j === 0 ? n.inLive : n.inLive, `o${k}i${j}`));
        drawSeq(b, bn.nodes, cx + 12, by, parts, ctx, false);
        const used = seqW(b);
        parts.push(wire(cx + 12 + used, by, cx + w, by, bn.out, `o${k}p${j}`));
        by += seqH(b) * UNIT;
      });
      const last = ys[ys.length - 1];
      parts.push(wire(cx, y, cx, last, n.inLive, `o${k}vl`)); parts.push(wire(cx + w, y, cx + w, last, n.outLive, `o${k}vr`));
      cx += w;
    }
  });
  return cx;
}

export function RungDrawing({ rungs, solved, devices = [] }) {
  const desig = Object.fromEntries(devices.filter((d) => d.desig).map((d) => [d.tag, d.desig]));
  const coilDesig = Object.fromEntries(rungs.map((r) => [r.coil, r.desig || r.coil]));
  let counter = 0; const num = () => String(++counter);
  const natW = 16 + Math.max(...rungs.map((r) => seqW(r.logic))) + COILW + 16;
  const heights = rungs.map((r) => seqH(r.logic) * UNIT + 28);
  const total = heights.reduce((a, b) => a + b, 0) + 6;
  let y0 = 0;
  return (
    <svg className="rungsvg" viewBox={`0 0 ${natW} ${total}`} role="img" aria-label="Live control circuit">
      {rungs.map((r, ri) => {
        const rs = solved.rungs[ri]; const parts = []; const y = y0 + 40; const ctx = { k: 0, num, desig, coilDesig };
        const endX = drawSeq(r.logic, rs.nodes, 16, y, parts, ctx, true);
        parts.push(wno(endX + 6, y - 6, num(), 'wend'));
        const coilOn = rs.coilOn; const cxx = endX + 30;
        parts.push(wire(endX, y, cxx - 17, y, rs.nodes.length ? (rs.nodes[rs.nodes.length - 1].outLive) : rs.live, 'cw'));
        parts.push(wire(cxx + 17, y, natW - 8, y, coilOn, 'cw2'));
        const g = (
          <g key={ri} data-rung={r.coil} data-coil-on={coilOn ? '1' : '0'}>
            <text className="rtag rail" x="8" y={y0 + 12} textAnchor="middle">X1</text><text className="rtag rail" x={natW - 8} y={y0 + 12} textAnchor="middle">X2</text><text className="rrung" x={natW / 2} y={y0 + 12} textAnchor="middle">Rung {ri + 1}</text>
            <line className={'rw rail' + (rs.live ? ' on' : '')} x1="8" y1={y0 + 18} x2="8" y2={y0 + heights[ri] - 4} /><line className={'rw rail' + (coilOn ? ' on' : '')} x1={natW - 8} y1={y0 + 18} x2={natW - 8} y2={y0 + heights[ri] - 4} />
            <line className={'rw' + (rs.live ? ' on' : '')} x1="8" y1={y} x2="16" y2={y} />
            {parts}
            <g className={'rcoil' + (coilOn ? ' on' : '')}><circle cx={cxx} cy={y} r="17" /><text x={cxx} y={y + 4} textAnchor="middle" className="rcoiltxt">{r.desig || r.coil}</text><text className="rsub" x={cxx} y={y + 32} textAnchor="middle">{r.label || 'coil'}</text></g>
          </g>
        );
        y0 += heights[ri];
        return g;
      })}
    </svg>
  );
}

const DEV_COLOR = { green: 'g', red: 'r', yellow: 'y', black: 'k' };
export function RungDevices({ devices, rb, disabledAll }) {
  return (
    <div className="wdevs">
      {devices.map((d) => {
        const on = !!rb.s.dev[d.tag]; const cut = !!rb.s.cut[d.tag];
        const kind = d.kind || 'pb';
        return (
          <div key={d.tag} className={'wdev ' + (DEV_COLOR[d.color] || '')} data-tag={d.tag} data-on={on ? '1' : '0'} data-cut={cut ? '1' : '0'}>
            {kind === 'pb'
              ? <HoldBtn act={'dev-' + d.tag} className={'pb ' + (DEV_COLOR[d.color] || '')} onChange={(v) => rb.setDev(d.tag, v)} disabled={disabledAll}><b>{d.label}</b><small>{d.desig ? d.desig + ' · ' : ''}HOLD · {d.wiring}</small></HoldBtn>
              : <ToggleBtn act={'dev-' + d.tag} on={on} className={'pb ' + (DEV_COLOR[d.color] || '')} onClick={() => rb.setDev(d.tag, !on)}><b>{d.label}</b><small>{d.desig ? d.desig + ' · ' : ''}{kind === 'latch' ? (on ? 'LATCHED · click to release' : 'click to latch') : on ? 'ON' : 'OFF'} · {d.wiring}</small></ToggleBtn>}
            {d.cuttable && <ToggleBtn act={'cut-' + d.tag} on={cut} className="cut" onClick={() => rb.toggleCut(d.tag)} title="Cut the field wire to this device">✂ {cut ? 'Wire cut — repair' : 'Cut the wire'}</ToggleBtn>}
          </div>
        );
      })}
    </div>
  );
}

export function OutputIcon({ out, on }) {
  const show = out.show || 'motor';
  return (
    <div className={'wout ' + show + (on ? ' on' : '')} data-coil={out.coil} data-v={on ? '1' : '0'}>
      {show === 'lamp' ? <span className="lampdot" /> : <svg viewBox="0 0 40 40" className={'mot' + (on ? ' spin' : '')}><circle cx="20" cy="20" r="17" /><g className="blades"><path d="M20 5 A15 15 0 0 1 35 20" /></g><text x="20" y="25" textAnchor="middle" className="motm">M</text></svg>}
      <span><b>{out.label}</b> <em>{on ? (out.onText || 'ON') : (out.offText || 'OFF')}</em></span>
    </div>
  );
}

// A complete mini-lab: rungs + device buttons + outputs. Config: { rungs, devices, outputs, supply }
export function RungLab({ w }) {
  const rb = useRungs(w.rungs);
  return (
    <div className="rlab">
      <RungDrawing rungs={w.rungs} solved={rb.solved} devices={w.devices} />
      <RungDevices devices={w.devices} rb={rb} />
      <div className="wouts">{(w.outputs || []).map((o) => <OutputIcon key={o.coil} out={o} on={!!rb.solved.coils[o.coil]} />)}</div>
      {w.note && <p className="wnote small muted"><Rich text={w.note} /></p>}
    </div>
  );
}
