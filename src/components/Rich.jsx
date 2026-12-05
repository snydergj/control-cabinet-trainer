// Rich text with tappable glossary terms + the popover that shows a definition.
import React, { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { parseRich } from '../content/text.js';
import { glossaryMap, termLessons, getLesson } from '../content/index.js';
import { SymbolImage } from './Symbols.jsx';

const Ctx = createContext({ open: () => {}, close: () => {} });
export const useGlossary = () => useContext(Ctx);

export function GlossaryProvider({ children, routeKey }) {
  const [pop, setPop] = useState(null); // { id, rect }
  const open = useCallback((id, el) => setPop({ id, rect: el ? el.getBoundingClientRect() : null }), []);
  const close = useCallback(() => setPop(null), []);
  useEffect(() => {
    if (!pop) return;
    const key = (e) => { if (e.key === 'Escape') close(); };
    const click = (e) => { if (!e.target.closest('.gpop') && !e.target.closest('.gterm')) close(); };
    window.addEventListener('keydown', key); document.addEventListener('mousedown', click);
    return () => { window.removeEventListener('keydown', key); document.removeEventListener('mousedown', click); };
  }, [pop, close]);
  useEffect(() => { setPop(null); }, [routeKey]);
  return <Ctx.Provider value={{ open, close }}>{children}{pop && <Popover pop={pop} close={close} setPop={setPop} />}</Ctx.Provider>;
}

function Popover({ pop, close, setPop }) {
  const g = glossaryMap().get(pop.id);
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: 12, top: 80 });
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight, vw = window.innerWidth, vh = window.innerHeight;
    const r = pop.rect;
    let left = r ? r.left + r.width / 2 - w / 2 : (vw - w) / 2;
    let top = r ? r.bottom + 8 : 100;
    if (r && top + h > vh - 8) top = Math.max(8, r.top - h - 8);
    left = Math.max(8, Math.min(left, vw - w - 8));
    setPos({ left, top });
  }, [pop]);
  if (!g) return null;
  const lessons = termLessons(g.id);
  return (
    <div className="gpop" role="dialog" aria-label={'Definition of ' + g.term} ref={ref} style={{ left: pos.left, top: pos.top }} data-term={g.id}>
      <button className="gpop-x" aria-label="Close definition" onClick={close}>×</button>
      {g.symbol && <div className="gpop-sym"><SymbolImage id={g.symbol} size="sm" /></div>}
      <div className="gpop-title">{g.term}{g.abbr && <span className="abbr">{g.abbr}</span>}</div>
      {g.expand && g.expand !== g.abbr && g.expand !== g.term && <div className="gpop-exp small muted">{g.abbr || g.term} = {g.expand}</div>}
      <p>{g.def}</p>
      <div className="gpop-use"><b>Used for:</b> {g.use}</div>
      {g.related.length > 0 && <div className="gpop-rel"><b>Related:</b> {g.related.map((r) => { const rg = glossaryMap().get(r); return rg ? <button key={r} className="chip-sm" onClick={(e) => setPop({ id: r, rect: e.currentTarget.getBoundingClientRect() })}>{rg.term}</button> : null; })}</div>}
      <div className="gpop-foot">
        {lessons.length > 0 && <span className="small muted">In {lessons.map((l) => 'Lesson ' + (getLesson(l)?.number ?? l)).join(', ')}</span>}
        <a href={'#glossary/' + g.id} onClick={close}>Open in glossary ›</a>
        {g.ladder && <a className="gpop-ladder" href={g.ladder} target="_blank" rel="noreferrer" data-ladder={g.id}>Also in Ladder Lab ↗</a>}
      </div>
    </div>
  );
}

export function GlossTerm({ id, children }) {
  const { open } = useGlossary();
  const g = glossaryMap().get(id);
  if (!g) return <span className="gterm missing">{children || id}</span>;
  return <button type="button" className="gterm" data-term={id} aria-haspopup="dialog" onClick={(e) => open(id, e.currentTarget)}>{children}</button>;
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// text: string with markup. first: Set of term-occurrence indexes that should show their abbreviation.
export default function Rich({ text, first }) {
  const toks = parseRich(String(text));
  let prevEnd = '';
  return (
    <>
      {toks.map((p, i) => {
        let node;
        if (p.t === 'text') { node = p.s; prevEnd = p.s; }
        else if (p.t === 'bold') { node = <b key={i}>{p.s}</b>; prevEnd = p.s; }
        else {
          const g = glossaryMap().get(p.id);
          let shown = p.shown || (g ? g.term : p.id);
          const atStart = prevEnd === '' || /[.!?]\s*$/.test(prevEnd);
          if (atStart && !p.shown) shown = cap(shown);
          const withAbbr = first && first.has(p.n) && g && g.abbr && !shown.includes(g.abbr) && shown.toLowerCase() !== g.abbr.toLowerCase();
          node = <span key={i} className="gt-wrap"><GlossTerm id={p.id}>{shown}</GlossTerm>{withAbbr && <span className="abbr-inline"> ({g.abbr})</span>}</span>;
          prevEnd = shown;
        }
        return typeof node === 'string' ? <React.Fragment key={i}>{node}</React.Fragment> : node;
      })}
    </>
  );
}
