import React from 'react';
import { LESSONS, ROADMAP, GLOSSARY } from '../content/index.js';

export default function Home({ passed }) {
  return (
    <section id="homeView" className="view home">
      <div className="hero">
        <h2>Learn control panels, one lesson at a time</h2>
        <p>Short slide lessons for interns new to electronics and automation. Each lesson explains the words, shows the parts in the order power flows through them, and ends with a quick check. Lesson 1 also lets you wire a real starter on a virtual panel.</p>
        <p className="small muted">Need a word explained? Open the <a href="#/glossary">Glossary</a> ({GLOSSARY.length} terms), or tap any underlined word inside a lesson.</p>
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
          return (
            <a key={r.number} className="lcard ready" href={`#/lesson/${l.id}/learn/1`} data-lesson={l.id}>
              <div className="lnum">{l.number}</div>
              <div><h4>{l.title}</h4><p className="small muted">{l.summary}</p>
                <div className="meta"><span>{l.level}</span><span>{l.slides.length} slides</span><span>~{l.minutes} min</span>{l.build && <span className="hasbuild">Includes Build</span>}{passed[l.id] && <span className="done">✓ Check passed</span>}</div></div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
