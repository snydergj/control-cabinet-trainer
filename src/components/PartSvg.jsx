// SVG part graphics (generic, drawn here; not copied from any vendor).
import React from 'react';

const body = (w, h, fill = '#eef1f5') => <rect x="1" y="9" width={w - 2} height={h - 18} rx="6" fill={fill} stroke="#5d6b80" strokeWidth="1.5" />;
const screws = (def) => def.terminals.map((t) => <circle key={t.id} cx={t.x} cy={t.side === 'top' ? 15 : def.h - 15} r="4.5" fill="#c9ced6" stroke="#6b7685" />);
const txt = (x, y, s, size = 10, fill = '#2b3546', anchor = 'middle') => <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontFamily="system-ui,sans-serif" fontWeight="600">{s}</text>;

export default function PartSvg({ def, state = {} }) {
  const { w, h } = def;
  const g = def.graphic;
  let inner = null;
  if (g === 'supply') inner = (<>
    {body(w, h, '#e3e7ee')}
    {def.terminals.map((t) => <rect key={t.id} x={t.x - 14} y="18" width="28" height={h - 30} rx="3" fill={t.type === 'pe' ? '#3aa04f' : '#9aa5b5'} stroke="#5d6b80" />)}
    {txt(w / 2, 30, '480 V 3~ INCOMING', 9, '#1c2433')}
  </>);
  else if (g === 'motor') inner = (<>
    <rect x="1" y="9" width={w - 2} height={h - 18} rx="10" fill="#dfe6ee" stroke="#5d6b80" strokeWidth="1.5" />
    <circle cx={w / 2} cy={h / 2 + 8} r="34" fill={state.running ? '#c6f5d8' : '#f6f8fa'} stroke={state.running ? '#16a34a' : '#5d6b80'} strokeWidth="3" />
    <g className={state.running ? 'spin' : ''} style={{ transformOrigin: `${w / 2}px ${h / 2 + 8}px` }}>
      <line x1={w / 2} y1={h / 2 - 18} x2={w / 2} y2={h / 2 + 34} stroke="#94a3b8" strokeWidth="2" />
      <line x1={w / 2 - 26} y1={h / 2 + 8} x2={w / 2 + 26} y2={h / 2 + 8} stroke="#94a3b8" strokeWidth="2" />
    </g>
    {txt(w / 2, h / 2 + 14, 'M', 20, '#1c2433')}{txt(w / 2, h / 2 + 30, '3~', 10)}
    {txt(w / 2, h - 14, '5 HP  480 V  FLA 7.0', 9)}
  </>);
  else if (g === 'stud') inner = (<>
    <rect x="1" y="9" width={w - 2} height={h - 18} rx="6" fill="#d7dbe2" stroke="#5d6b80" strokeDasharray="4 3" />
    {txt(w / 2, 28, 'BOND', 9)}{txt(w / 2, 39, 'STUD', 9)}
  </>);
  else if (g === 'disconnect') inner = (<>
    {body(w, h, '#e7eaef')}{screws(def)}
    {[40, 80, 120].map((x) => <g key={x}><line x1={x} y1="22" x2={x} y2="46" stroke="#334155" strokeWidth="2" /><line x1={x} y1="46" x2={x + 12} y2="68" stroke="#334155" strokeWidth="2" /><line x1={x} y1="74" x2={x} y2={h - 22} stroke="#334155" strokeWidth="2" /></g>)}
    <line x1="34" y1="58" x2="130" y2="58" stroke="#334155" strokeDasharray="3 3" />
    <rect x={w - 30} y="40" width="22" height="38" rx="4" fill="#d81e2e" stroke="#7f1d1d" />{txt(w - 19, 90, 'ON', 8)}
  </>);
  else if (g === 'fuse3' || g === 'fuse2' || g === 'fuse1') inner = (<>
    {body(w, h, '#e9ecef')}{screws(def)}
    {def.terminals.filter((t) => t.side === 'top').map((t) => <g key={t.id}><rect x={t.x - 9} y="26" width="18" height={h - 52} rx="4" fill="#f4e7c3" stroke="#8a6d1f" /><line x1={t.x} y1="30" x2={t.x} y2={h - 30} stroke="#8a6d1f" /></g>)}
    <rect x={w / 2 - 18} y={h / 2 - 8} width="36" height="14" rx="3" fill="#fff" stroke="#8a6d1f" />{txt(w / 2, h / 2 + 3, def.ratings.amps + ' A', 9)}
  </>);
  else if (g === 'contactor') inner = (<>
    {body(w, h, state.energized ? '#d9f7e6' : '#e8ebf0')}{screws(def)}
    {[30, 60, 90].map((x) => <g key={x}><line x1={x} y1="22" x2={x} y2="56" stroke="#334155" strokeWidth="2" />
      {state.energized ? <line x1={x} y1="56" x2={x} y2="84" stroke="#16a34a" strokeWidth="2.5" /> : <line x1={x} y1="56" x2={x + 10} y2="80" stroke="#334155" strokeWidth="2" />}
      <line x1={x} y1="84" x2={x} y2={h - 22} stroke="#334155" strokeWidth="2" /></g>)}
    <rect x="112" y="56" width="32" height="28" rx="4" fill={state.energized ? '#22c55e' : '#fff'} stroke="#b91c1c" strokeWidth="2" />
    {txt(128, 74, def.ratings.coilType === 'DC' ? '24V=' : '120V~', 8, def.ratings.coilType === 'DC' ? '#1d4ed8' : '#b91c1c')}
    <line x1="156" y1="26" x2="156" y2="56" stroke="#b91c1c" strokeWidth="1.5" /><line x1="156" y1="84" x2="156" y2={h - 26} stroke="#b91c1c" strokeWidth="1.5" />
    {txt(128, 98, def.ratings.amps + ' A', 8)}
  </>);
  else if (g === 'overload') inner = (<>
    {body(w, h, state.tripped ? '#fde2e2' : '#e8ebf0')}{screws(def)}
    {[30, 60, 90].map((x) => <path key={x} d={`M${x} 24 v10 l6 5 -12 7 12 7 -12 7 12 7 -6 5 v${h - 98}`} fill="none" stroke="#b45309" strokeWidth="2" />)}
    <line x1="128" y1="24" x2="128" y2="48" stroke="#b91c1c" strokeWidth="1.5" /><line x1="121" y1="48" x2="135" y2="62" stroke="#b91c1c" strokeWidth="1.5" /><line x1="118" y1="56" x2="138" y2="56" stroke="#b91c1c" /><line x1="128" y1="62" x2="128" y2={h - 24} stroke="#b91c1c" strokeWidth="1.5" />
    <circle cx="156" cy={h / 2} r="9" fill="#e0e7ef" stroke="#475569" />{txt(156, h / 2 + 3, 'A', 8)}
    {txt(156, h / 2 + 22, def.ratings.range.join('-'), 7)}{txt(156, h / 2 + 31, 'A', 7)}
  </>);
  else if (g === 'xfmr') inner = (<>
    {body(w, h, '#e6e9ee')}{screws(def)}
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${24 + i * 34} 50 q8 -10 16 0 q8 -10 16 0`} fill="none" stroke="#334155" strokeWidth="2" />)}
    <line x1="20" y1="60" x2={w - 20} y2="60" stroke="#334155" strokeWidth="2" /><line x1="20" y1="66" x2={w - 20} y2="66" stroke="#334155" strokeWidth="2" />
    {[0, 1].map((i) => <path key={i} d={`M${30 + i * 62} 80 q12 10 24 0 q12 10 24 0`} fill="none" stroke="#b91c1c" strokeWidth="2" />)}
    {txt(w / 2, 102, '100 VA', 8)}
  </>);
  else if (g === 'estop' || g === 'stop' || g === 'start') {
    const col = g === 'start' ? '#16a34a' : '#dc2626';
    inner = (<>
      <rect x="6" y="20" width={w - 12} height={h - 30} rx="8" fill="#e9ecf1" stroke="#5d6b80" strokeWidth="1.5" />
      {g === 'estop' && <circle cx={w / 2} cy="42" r="26" fill="#facc15" stroke="#a16207" />}
      <circle cx={w / 2} cy="42" r={g === 'estop' ? 19 : 15} fill={state.pressed ? '#7f1d1d' : col} stroke="#1f2937" strokeWidth="2" opacity={state.pressed ? 0.75 : 1} />
      {txt(w / 2, 46, g === 'estop' ? '' : g === 'stop' ? 'O' : 'I', 12, '#fff')}
      {txt(w / 2, h - 26, g === 'start' ? 'NO' : 'NC', 9)}
    </>);
  }
  else if (g === 'pebar') inner = (<>
    <rect x="4" y="8" width={w - 8} height={h - 18} rx="5" fill="#2f9e4a" stroke="#14532d" />
    <rect x="4" y="8" width={w - 8} height="8" rx="4" fill="#f5d90a" opacity="0.8" />
    {screws(def)}
  </>);
  return <svg className="psvg" width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{inner}</svg>;
}
