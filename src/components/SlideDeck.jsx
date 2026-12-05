import React, { useEffect, useMemo } from 'react';
import Rich, { GlossTerm } from './Rich.jsx';
import Diagram from './Diagram.jsx';
import Figure from './Figures.jsx';
import { SymbolCard } from './Symbols.jsx';
import Widget from './widgets/index.jsx';
import Calculator from './Calculator.jsx';
import SeeAlso from './SeeAlso.jsx';
import { WidgetCtx } from './widgets/common.jsx';
import { firstUseMap, slideFields, parseRich } from '../content/text.js';
import { glossaryMap, GLOSSARY, termLessons } from '../content/index.js';

const SECTION_LABEL = { power: 'Power path', control: 'Control path', signal: 'Signal path', general: 'Tool or concept' };

export default function SlideDeck({ lesson, index, onIndex, onFinish, onTip = () => {} }) {
  const n = lesson.slides.length;
  const i = Math.max(0, Math.min(index, n - 1));
  const slide = lesson.slides[i];
  const fm = useMemo(() => firstUseMap(lesson), [lesson]);
  const first = fm[i];
  const compIdx = lesson.slides.slice(0, i + 1).filter((s) => s.type === 'component').length;
  const compTotal = lesson.slides.filter((s) => s.type === 'component').length;

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest && e.target.closest('input, textarea, select')) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); if (i < n - 1) onIndex(i + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (i > 0) onIndex(i - 1); }
      else if (e.key === 'Home') { onIndex(0); } else if (e.key === 'End') { onIndex(n - 1); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [i, n, onIndex]);

  // terms first used on this slide ("new words")
  const newWords = useMemo(() => {
    const ids = [];
    for (const [key, text] of slideFields(slide)) {
      const set = first[key]; if (!set) continue;
      parseRich(text).forEach((p) => { if (p.t === 'term' && set.has(p.n) && !ids.includes(p.id)) ids.push(p.id); });
    }
    return ids;
  }, [slide, first]);

  const trail = useMemo(() => lesson.slides.map((x, k) => ({ id: x.id, k, short: x.short || x.title, show: x.trail ?? x.type === 'component' })).filter((x) => x.show), [lesson]);
  const wctx = useMemo(() => ({ lesson, onTip }), [lesson, onTip]);
  const abbrChips = useMemo(() => newWords.map((id) => glossaryMap().get(id)).filter((g) => g && g.abbr && g.expand && g.expand !== g.abbr).map((g) => ({ id: g.id, abbr: g.abbr, expand: g.expand || g.term })), [newWords]);
  const abbrRows = useMemo(() => (slide.abbrTable ? GLOSSARY.filter((g) => g.abbr && termLessons(g.id).includes(lesson.id)).map((g) => ({ id: g.id, abbr: g.abbr, expand: g.expand || g.term })) : []), [slide, lesson]);
  const R = (key, text) => <Rich text={text} first={first[key]} />;
  const kicker = slide.type === 'component' ? `Part ${compIdx} of ${compTotal} · ${SECTION_LABEL[slide.section] || 'Part'}` : slide.type === 'recap' ? 'Put it together' : 'Basics first';

  return (
    <section id="learnView" className="view deck" data-slide={slide.id} data-index={i}>
      <div className="deckhead">
        <div><h2>Step 1 · Slides</h2><p className="muted small">{lesson.title}</p></div>
        <div className="slidecount" id="slideCount" aria-live="polite">Slide {i + 1} / {n}</div>
      </div>
      {trail.length > 0 && (
        <nav className="trail" aria-label="Build-up trail" id="slideTrail">
          {trail.map((t) => <button key={t.id} type="button" data-slide-id={t.id} className={'trail-chip' + (t.k === i ? ' cur' : t.k < i ? ' done' : '')} onClick={() => onIndex(t.k)}>{t.short}</button>)}
        </nav>
      )}
      <article className={'slide t-' + slide.type + (slide.widget ? ' has-widget' : '')}>
        <div className="stext">
          <div className="kicker">{kicker}</div>
          <div className="titlerow">
            <h3 className="stitle">{slide.title}</h3>
            {slide.type === 'component' && slide.symbol && <SymbolCard name={slide.symbol} caption={slide.tag} />}
          </div>
          {abbrChips.length > 0 && <div className="chips" id="abbrChips">{abbrChips.map((c) => <span key={c.id} className="chip-info" data-abbr={c.abbr}><b>{c.abbr}</b> = {c.expand}</span>)}</div>}
          {slide.type === 'component' && slide.tag && <div className="chips"><span className="chip-info"><b>Tag on drawings:</b> {slide.tag}</span></div>}
          {(slide.body || []).map((t, k) => <p key={'b' + k} className="lead">{R('body.' + k, t)}</p>)}
          {slide.what && <p className="lead">{R('what', slide.what)}</p>}
          {slide.bullets && <ul className="sbullets">{slide.bullets.map((t, k) => <li key={k}>{R('bullets.' + k, t)}</li>)}</ul>}
          {slide.steps && <ol className="ssteps">{slide.steps.map((t, k) => <li key={k}>{R('steps.' + k, t)}</li>)}</ol>}
          {(slide.usedFor || slide.analogy) && (
            <div className="cards2">
              {slide.usedFor && <div className="card"><h4>🔧 What it's used for</h4><p>{R('usedFor', slide.usedFor)}</p></div>}
              {slide.analogy && <div className="card ana"><h4>🏠 Real-world analogy</h4><p>{R('analogy', slide.analogy)}</p></div>}
            </div>
          )}
          {slide.terminals && (
            <div className="sblock"><h4>Terminal labels</h4>
              <table className="tbl terms"><tbody>{slide.terminals.map((t, k) => <tr key={k}><td className="mono term-label">{t.label}</td><td>{R('terminals.' + k, t.meaning)}</td></tr>)}</tbody></table>
            </div>
          )}
          {(slide.dos || slide.donts) && (
            <div className="dd">
              <div className="do"><h4>✔ Do</h4><ul>{(slide.dos || []).map((t, k) => <li key={k}>{R('dos.' + k, t)}</li>)}</ul></div>
              <div className="dont"><h4>✖ Don't</h4><ul>{(slide.donts || []).map((t, k) => <li key={k}>{R('donts.' + k, t)}</li>)}</ul></div>
            </div>
          )}
          {slide.remember && <div className="remember"><b>Remember:</b> {R('remember', slide.remember)}</div>}
          {slide.note && <p className="snote small muted" data-note="real-world"><b>In the real world:</b> {R('note', slide.note)}</p>}
          {slide.brands && <p className="snote small muted" data-note="brands"><b>Some brands call this:</b> {R('brands', slide.brands)}</p>}
          {slide.abbrTable && (
            <div className="sblock" id="abbrTable"><h4>Abbreviations in this lesson</h4>
              <table className="tbl abbrs"><tbody>{abbrRows.map((r) => <tr key={r.id}><td className="mono term-label">{r.abbr}</td><td>{r.expand}</td></tr>)}</tbody></table>
            </div>
          )}
          {slide.refs && slide.refs.length > 0 && <div className="refline">Reference (section numbers only): {slide.refs.join(' · ')}</div>}
          {newWords.length > 0 && (
            <div className="newwords"><span className="small muted">Words on this slide:</span> {newWords.map((id) => <GlossTerm key={id} id={id}>{glossaryMap().get(id).term}</GlossTerm>)}</div>
          )}
        </div>
        <div className="svisual">
          <WidgetCtx.Provider value={wctx}>
            {slide.widget && <Widget key={slide.id} w={slide.widget} />}
          </WidgetCtx.Provider>
          {slide.figure && !slide.widget && <Figure name={slide.figure} />}
          {slide.calc && <Calculator id={slide.calc} />}
          {slide.layer != null && lesson.diagram && !(slide.widget && slide.widget.type === 'explorer') && (
            <div className="diagwrap"><div className="diaglabel small muted">The drawing so far</div><Diagram diagram={lesson.diagram} upTo={slide.layer} highlight={slide.highlight} /></div>
          )}
        </div>
      </article>
      <div className="deckbar">
        <button className="btn" id="slideBack" onClick={() => onIndex(i - 1)} disabled={i === 0}>‹ Back</button>
        <div className="dots" id="slideDots" role="tablist" aria-label="Slide progress">
          {lesson.slides.map((s, k) => (
            <button key={s.id} role="tab" aria-selected={k === i} aria-label={`Slide ${k + 1}: ${s.title}`} title={`${k + 1}. ${s.title}`} className={'dot-nav' + (k === i ? ' cur' : k < i ? ' seen' : '')} onClick={() => onIndex(k)} />
          ))}
        </div>
        {i < n - 1
          ? <button className="btn primary" id="slideNext" onClick={() => onIndex(i + 1)}>Next ›</button>
          : <button className="btn primary" id="toQuiz" onClick={onFinish}>Take the Quiz ›</button>}
      </div>
      {i === n - 1 && <SeeAlso items={lesson.seeAlso} />}
      <p className="hint small muted">Tip: use the ← and → arrow keys. Tap any underlined word for its meaning.</p>
    </section>
  );
}
