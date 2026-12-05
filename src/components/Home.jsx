import React from 'react';
import { LESSONS, ROADMAP, GLOSSARY } from '../content/index.js';
import { lockInfo } from '../engine/progress.js';
import { href } from '../routes.js';

export default function Home({ passed, built = {} }) {
  const progress = { passed, built };
  return (
    <section id="homeView" className="view home">
      <div className="hero">
        <h2>Learn control panels, one lesson at a time</h2>
        <p>Short slide lessons for interns new to electronics and automation. Each lesson explains the words, shows the parts in the order power flows through them, then gives you an 8-question Quiz and a hands-on Build.</p>
        <p className="small muted">Need a word or a drawing symbol explained? Open the <a href="#/glossary">Glossary</a> ({GLOSSARY.length} terms, with symbol drawings), or tap any underlined word inside a lesson.</p>
      </div>
      <h3 className="pickhead">Choose a lesson</h3>
      <div className="lesson-grid" id="lessonPicker">
        {ROADMAP.map((r) => {
          const l = LESSONS.find((x) => x.number === r.number);
          if (!l) return (
            <div key={r.number} className="lcard soon" data-lesson={'lesson-' + String(r.number).padStart(2, '0')} aria-disabled="true">
              <div className="lnum">{r.number}</div><div><h4>{r.title}</h4><span className="badge-soon">Coming soon</span></div>
            </div>
          );
          const lock = lockInfo(l.number, LESSONS, progress);
          return (
            <div key={r.number} className={'lcard ready' + (lock ? ' softlocked' : '')} data-lesson={l.id} data-locked={lock ? '1' : '0'}>
              <a className="lcard-link" href={href.lesson(l)}>
                <div className="lnum">{l.number}</div>
                <div><h4>{l.title}</h4><p className="small muted">{l.summary}</p>
                  <div className="meta"><span>{l.level}</span><span>{l.slides.length} slides</span><span>~{l.minutes} min</span>{l.build && <span className="hasbuild">Includes Build</span>}{passed[l.id] && <span className="done">✓ Quiz passed</span>}{built[l.id] && <span className="done">✓ Build done</span>}</div></div>
              </a>
              {lock && <div className="lockrow"><span className="badge-locked">🔒 Finish Lesson {lock.needs} first ({[lock.quiz && 'Quiz', lock.build && 'Build'].filter(Boolean).join(' and ')})</span> <a className="peek" href={href.lesson(l)}>peek anyway</a></div>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
