import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GLOSSARY, LESSONS, lessonsByTerm, glossaryMap } from '../content/index.js';
import { SymbolImage } from './Symbols.jsx';
import { symbolInfo } from '../content/symbols.js';

export default function GlossaryPage({ focusId }) {
  const [q, setQ] = useState('');
  const [lessonFilter, setLessonFilter] = useState('all');
  const [cat, setCat] = useState('all'); // all | symbols
  const byTerm = useMemo(() => lessonsByTerm(), []);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term)).filter((g) => {
      if (cat === 'symbols' && !g.symbol) return false;
      if (lessonFilter !== 'all' && !(byTerm.get(g.id) || []).includes(lessonFilter)) return false;
      if (!s) return true;
      return [g.term, g.abbr || '', g.expand || '', (g.aka || []).join(' '), g.def, g.use, g.id].some((x) => x.toLowerCase().includes(s));
    });
  }, [q, lessonFilter, cat, byTerm]);
  const nSymbols = GLOSSARY.filter((g) => g.symbol).length;
  const focusRef = useRef(null);
  useEffect(() => { if (focusId && focusRef.current) focusRef.current.scrollIntoView({ block: 'center' }); }, [focusId, list]);
  const gm = glossaryMap();
  return (
    <section id="glossaryView" className="view glossary">
      <div className="viewhead">
        <div><h2>Glossary</h2><p className="muted">Plain-English meanings for every term and abbreviation used in the lessons. <span id="glossCount">{list.length} of {GLOSSARY.length}</span> terms shown.</p></div>
        <div className="tools">
          <input id="gSearch" className="search" type="search" placeholder="Search terms, abbreviations, meanings…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the glossary" />
          <div className="seg" role="group" aria-label="Show">
            <button type="button" id="gcatAll" className={'btn sm' + (cat === 'all' ? ' on' : '')} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All terms</button>
            <button type="button" id="gcatSym" className={'btn sm' + (cat === 'symbols' ? ' on' : '')} aria-pressed={cat === 'symbols'} onClick={() => setCat('symbols')}>Symbols ({nSymbols})</button>
          </div>
          <select id="gLesson" className="btn" value={lessonFilter} onChange={(e) => setLessonFilter(e.target.value)} aria-label="Filter by lesson">
            <option value="all">All lessons</option>
            {LESSONS.map((l) => <option key={l.id} value={l.id}>Lesson {l.number}</option>)}
          </select>
        </div>
      </div>
      {list.length === 0 && <p className="muted">No terms match "{q}".</p>}
      <div className="gloss-list">
        {list.map((g) => (
          <article key={g.id} id={'g-' + g.id} ref={focusId === g.id ? focusRef : null} className={'gcard' + (focusId === g.id ? ' focus' : '') + (g.symbol ? ' hassym' : '')} data-term={g.id} data-symbol={g.symbol || undefined}>
            <h3>{g.term}{g.abbr && <span className="abbr">{g.abbr}</span>}</h3>
            {g.expand && g.expand !== g.abbr && g.expand !== g.term && <p className="gexp small muted">{g.abbr || g.term} stands for <b>{g.expand}</b>{g.aka && g.aka.length > 0 && <> · also called {g.aka.join(', ')}</>}</p>}
            <p>{g.def}</p>
            {g.symbol && <SymBlock id={g.symbol} />}
            <p className="guse"><b>Used for:</b> {g.use}</p>
            <div className="grow"><b>Related:</b> {g.related.map((r) => gm.get(r) ? <a key={r} className="chip-sm" href={'#/glossary/' + r}>{gm.get(r).term}</a> : null)}</div>
            <div className="grow glinks"><a className="chip-sm" href={'#glossary/' + g.id} data-deeplink={g.id} title={g.url} onClick={() => { try { navigator.clipboard && navigator.clipboard.writeText(g.url); } catch { /* ignore */ } }}>🔗 Link to this term</a>{g.ladder && <a className="chip-sm ladderlink" href={g.ladder} target="_blank" rel="noreferrer" data-ladder={g.id}>Ladder Lab ↗{g.shared === 'adapted' ? ' (PLC version)' : ''}</a>}</div>
            <div className="grow"><b>Appears in:</b> {(byTerm.get(g.id) || []).map((l) => { const L = LESSONS.find((x) => x.id === l); return <a key={l} className="chip-sm" href={`#lesson/${L?.number}`}>Lesson {L?.number}</a>; })}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

function SymBlock({ id }) {
  const info = symbolInfo(id);
  if (!info) return null;
  return (
    <div className="gsymblock">
      <SymbolImage id={id} size="md" />
      <div className="gsymtext"><b>{info.name}</b> <span className="mono tag" title="Tag letters used on drawings">{info.designation}</span>
        <p className="small muted">{info.meaning}</p>
        <p className="small muted"><b>Spot it:</b> {info.look}</p></div>
    </div>
  );
}
