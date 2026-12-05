// Cumulative one-line diagram: draws layers 0..upTo of lesson.diagram, highlighting the newest.
import React from 'react';
import { SymbolShape, SYMBOL_KIND } from './Symbols.jsx';

function Item({ it }) {
  if (it.t === 'line') return <polyline className={'dline k-' + (it.kind || 'power') + (it.dash ? ' dash' : '')} points={it.pts.map((p) => p.join(',')).join(' ')} fill="none" />;
  if (it.t === 'dot') return <circle className={'ddot k-' + (it.kind || 'power')} cx={it.x} cy={it.y} r="3.5" />;
  if (it.t === 'text') return <text className={'dtext k-' + (it.kind || 'power')} x={it.x} y={it.y} textAnchor={it.anchor || 'start'} fontSize={it.size || 11}>{it.text}</text>;
  if (it.t === 'wno') return <text className="wno" x={it.x} y={it.y} textAnchor="middle" data-wire={it.text}>{it.text}</text>;
  if (it.t === 'sym') {
    const kind = it.kind || SYMBOL_KIND[it.name] || 'power';
    return (
      <g>
        <g transform={`translate(${it.x} ${it.y}) rotate(${it.rot || 0})`}><SymbolShape name={it.name} kind={kind} /></g>
        {it.inner && <text className="dtext inner" x={it.x} y={it.y + 4} textAnchor="middle" fontSize="11" fontWeight="700">{it.inner}</text>}
        {it.label && <text className={'dtext tag k-' + kind} x={it.x + (it.lx || 0)} y={it.y + (it.ly || 0)} textAnchor={it.anchor || 'start'} fontSize="12" fontWeight="700">{it.label}</text>}
        {it.sub && <text className="dtext sub" x={it.x + (it.lx || 0)} y={it.y + (it.ly || 0) + 12} textAnchor={it.anchor || 'start'} fontSize="10">{it.sub}</text>}
      </g>
    );
  }
  return null;
}

function bounds(layer) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const add = (x, y, r = 0) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  layer.items.forEach((it) => { if (it.t === 'line') it.pts.forEach(([x, y]) => add(x, y, 6)); else if (it.t === 'sym') add(it.x, it.y, 28); else if (it.t === 'dot') add(it.x, it.y, 6); });
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export default function Diagram({ diagram, upTo, highlight, onPick }) {
  const hl = highlight === 'none' ? [] : Array.isArray(highlight) ? highlight : [upTo];
  return (
    <svg className="diagram" viewBox={`0 0 ${diagram.width} ${diagram.height}`} role="img" aria-label="Cumulative one-line diagram of the motor starter" data-upto={upTo}>
      {diagram.layers.slice(0, upTo + 1).map((layer, i) => (
        <g key={layer.id} className={'dlayer' + (hl.includes(i) ? ' hl' : '') + (onPick ? ' pick' : '')} data-layer={layer.id} data-layer-index={i} onClick={onPick ? () => onPick(i) : undefined}>
          {onPick && (() => { const b = bounds(layer); return <rect className="hit" x={b.x} y={b.y} width={b.w} height={b.h} fill="transparent" />; })()}
          {layer.items.map((it, k) => <Item key={k} it={it} />)}
        </g>
      ))}
      <g className="dkey" fontSize="10"><text x="8" y={diagram.height - 8} className="dtext sub">power = white · control = violet · ground = green dashed · small numbers = wire numbers · newest part glows cyan</text></g>
    </svg>
  );
}
