import React, { useEffect, useMemo } from 'react';
import Rich, { GlossTerm } from './Rich.jsx';
import Diagram from './Diagram.jsx';
import Figure from './Figures.jsx';
import { SymbolCard } from './Symbols.jsx';
import { firstUseMap, slideFields, parseRich } from '../content/text.js';
import { glossaryMap } from '../content/index.js';

const SECTION_LABEL = { power: 'Power path', control: 'Control path', signal: 'Signal path', general: 'Tool or concept' };

export default function SlideDeck({ lesson, index, onIndex, onFinish }) {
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

  const R = (key, text) => <Rich text={text} first={first[key]} />;
  const kicker = slide.type === 'component' ? `Part ${compIdx} of ${compTotal} · ${SECTION_LABEL[slide.section] || 'Part'}` : slide.type === 'recap' ? 'Put it together' : 'Basics first';

  return (
    <section id="learnView" className="view deck" data-slide={slide.id} data-index={i}>
      <div className="deckhead">
        <div><h2>Step 1 · Learn</h2><p className="muted small">{lesson.title}</p></div>
        <div className="slidecount" id="slideCount" aria-live="polite">Slide {i + 1} / {n}</div>
      </div>
      <article className={'slide t-' + slide.type} aria-label={slide.title}>
        <div className="stext">
          <div className="kicker">{kicker}</div>
          <h3 className="stitle">{slide.title}</h3>
          {slide.type === 'component' && (
            <div className="chips">
              {slide.abbr && <span className="chip-info"><b>Abbreviation:</b> {slide.abbr}</span>}
              <span className="chip-info"><b>Tag on drawings:</b> {slide.tag}</span>
            </div>
          )}
          {(slide.body || []).map((t, k) => <p key={'b' + k}>{R('body.' + k, t)}</p>)}
          {slide.bullets && <ul className="sbullets">{slide.bullets.map((t, k) => <li key={k}>{R('bullets.' + k, t)}</li>)}</ul>}
          {slide.steps && <ol className="ssteps">{slide.steps.map((t, k) => <li key={k}>{R('steps.' + k, t)}</li>)}</ol>}
          {slide.what && <div className="sblock"><h4>What it is</h4><p>{R('what', slide.what)}</p></div>}
          {slide.usedFor && <div className="sblock"><h4>What it is used for</h4><p>{R('usedFor', slide.usedFor)}</p></div>}
          {slide.analogy && <p className="analogy">{R('analogy', slide.analogy)}</p>}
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
          {slide.refs && slide.refs.length > 0 && <div className="refline">Reference (section numbers only): {slide.refs.join(' · ')}</div>}
          {newWords.length > 0 && (
            <div className="newwords"><span className="small muted">New words:</span> {newWords.map((id) => <GlossTerm key={id} id={id}>{glossaryMap().get(id).term}</GlossTerm>)}</div>
          )}
        </div>
        <div className="svisual">
          {slide.type === 'component' && slide.symbol && <SymbolCard name={slide.symbol} caption={`Symbol: ${slide.title}`} />}
          {slide.figure && <Figure name={slide.figure} />}
          {slide.layer != null && lesson.diagram && <Diagram diagram={lesson.diagram} upTo={slide.layer} highlight={slide.highlight} />}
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
          : <button className="btn primary" id="toQuiz" onClick={onFinish}>Take the check ›</button>}
      </div>
      <p className="hint small muted">Tip: use the ← and → arrow keys. Tap any underlined word for its meaning.</p>
    </section>
  );
}
