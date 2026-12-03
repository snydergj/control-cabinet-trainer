import React, { useState } from 'react';
import { LEARN } from '../data/learn.jsx';
import { QUIZ, PASS_MARK, explainWrongAnswer } from '../data/quiz.js';
import { PARTS, WIRE_COLORS, SCENARIO } from '../data/parts.js';
import { runChecks, wiringList, SEVERITY } from '../engine/rules.js';

export function LearnView({ onDone }) {
  return (
    <section id="learnView" className="view learn">
      <div className="viewhead"><div><h2>Step 1 · Learn</h2><p className="muted">{SCENARIO.title}. Read through the parts and how they work together, then take the check.</p></div>
        <button className="btn primary" id="toQuiz" onClick={onDone}>I'm ready: take the check ›</button></div>
      <div id="learnBody" className="lgrid">
        {LEARN.map((c, i) => (
          <article className="lcard" key={c.id} data-id={c.id}>
            <h3><span className="num">{i}</span>{c.title}</h3>
            {c.fig && <div className="figwrap">{c.fig}</div>}
            <div className="lbody">{c.body}</div>
          </article>
        ))}
      </div>
      <p className="refnote">Code references are section numbers only (NEC / UL 508A). Values change between editions; verify every number against the edition your jurisdiction has adopted.</p>
      <div className="center"><button className="btn primary" onClick={onDone}>Take the check ›</button></div>
    </section>
  );
}

export function QuizView({ passed, onPass, onGoBuild, api }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [expl, setExpl] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const q = QUIZ[i];
  api.current = { correctIndex: () => QUIZ[i].opts.findIndex((o) => o.ok), state: () => ({ index: i, total: QUIZ.length, score, done, passed }) };
  const pick = async (k) => {
    if (picked !== null) return;
    setPicked(k);
    const ok = q.opts[k].ok;
    if (ok) setScore((s) => s + 1);
    const e = ok ? { source: 'prewritten', text: q.opts[k].why } : await explainWrongAnswer(q, k);
    setExpl(e);
  };
  const next = () => {
    if (i + 1 < QUIZ.length) { setI(i + 1); setPicked(null); setExpl(null); return; }
    setDone(true);
    if (score >= PASS_MARK) onPass();
  };
  const retry = () => { setI(0); setPicked(null); setExpl(null); setScore(0); setDone(false); };
  if (done) {
    const ok = score >= PASS_MARK;
    return (
      <section id="quizView" className="view quiz">
        <div className={'qresult ' + (ok ? 'good' : 'bad')} id="quizResult">
          <h2>{ok ? 'Check passed' : 'Not yet'}</h2>
          <p className="big">{score} / {QUIZ.length}</p>
          <p>{ok ? 'Build is unlocked. Time to put it on the backplate.' : `You need ${PASS_MARK} of ${QUIZ.length} to unlock Build. Re-read the cards you missed and try again.`}</p>
          {ok ? <button className="btn primary" id="goBuild" onClick={onGoBuild}>Go to Build ›</button> : <button className="btn" id="retryQuiz" onClick={retry}>Try again</button>}
        </div>
      </section>
    );
  }
  return (
    <section id="quizView" className="view quiz">
      <div className="viewhead"><div><h2>Step 2 · Check</h2><p className="muted">Pass mark {PASS_MARK} of {QUIZ.length}. Passing unlocks Build.{passed ? ' (Already passed. Retake any time.)' : ''}</p></div>
        <div className="qprog">Question {i + 1} / {QUIZ.length} · score {score}</div></div>
      <div className="qcard" data-qid={q.id}>
        <div className="qtopic">{q.topic}</div>
        <p className="qtext">{q.q}</p>
        <div className="qopts">
          {q.opts.map((o, k) => {
            const cls = picked === null ? '' : o.ok ? 'right' : k === picked ? 'wrong' : 'dim';
            return <button key={k} className={'qopt ' + cls} data-i={k} onClick={() => pick(k)} disabled={picked !== null}>{String.fromCharCode(65 + k)}. {o.text}</button>;
          })}
        </div>
        {expl && (
          <div className={'qfeedback ' + (q.opts[picked].ok ? 'good' : 'bad')} id="qFeedback">
            <b>{q.opts[picked].ok ? 'Correct.' : 'Not quite.'}</b> {expl.text}
            {!q.opts[picked].ok && <div className="small muted">Correct answer: {q.opts.find((o) => o.ok).text}. {q.opts.find((o) => o.ok).why}</div>}
          </div>
        )}
        <div className="qnav"><button className="btn primary" id="qNext" disabled={picked === null} onClick={next}>{i + 1 < QUIZ.length ? 'Next ›' : 'Finish'}</button></div>
      </div>
    </section>
  );
}

const sevClass = { unsafe: 'unsafe', broken: 'broken', sloppy: 'sloppy' };
export function FindingList({ result, compact }) {
  if (!result) return null;
  return (
    <div className="findings">
      {result.findings.length === 0 && <div className="finding ok"><b>Clean build.</b> No unsafe, broken or sloppy findings.</div>}
      {result.findings.map((f, k) => (
        <div key={k} className={'finding ' + sevClass[f.sev]} data-rule={f.id} data-sev={f.sev}>
          <div className="fhead"><span className={'badge ' + f.sev}>{SEVERITY[f.sev]}</span><b>{f.title}</b><span className="rid">{f.id}</span></div>
          {!compact && <p>{f.msg}</p>}
          {!compact && f.refs.length > 0 && <div className="refs">Refs: {f.refs.join(' · ')}</div>}
        </div>
      ))}
    </div>
  );
}

export function ReviewView({ nodes, edges, onBack }) {
  const r = runChecks(nodes, edges);
  const rows = wiringList(nodes, edges);
  const parts = nodes.filter((n) => n.type === 'part' && PARTS[n.data.defId] && !PARTS[n.data.defId].fixed);
  const bom = parts.map((n) => ({ tag: n.data.tag, def: PARTS[n.data.defId] }));
  return (
    <section id="reviewView" className="view review">
      <div className="viewhead noprint"><div><h2>Step 4 · Review</h2><p className="muted">Scorecard, bill of materials and a printable wiring list for your build.</p></div>
        <div className="tools"><button className="btn" onClick={onBack}>‹ Back to Build</button><button className="btn primary" id="printBtn" onClick={() => window.print()}>Print wiring list</button></div></div>
      <div className="printhead"><h2>{SCENARIO.title}</h2><p>Training exercise output. Not a design document.</p></div>
      <div className="scorecard" id="scorecard">
        <div className="sc correct"><span className="n" data-k="correct">{r.counts.correct}</span><span>Correct</span></div>
        <div className="sc unsafe"><span className="n" data-k="unsafe">{r.counts.unsafe}</span><span>Unsafe</span></div>
        <div className="sc sloppy"><span className="n" data-k="sloppy">{r.counts.sloppy}</span><span>Sloppy</span></div>
        <div className="sc broken"><span className="n" data-k="broken">{r.counts.broken}</span><span>Broken</span></div>
      </div>
      <div className={'verdict ' + (r.clean ? 'good' : 'bad')} id="verdict">{r.clean ? 'Clean build: every check passed.' : `${r.findings.length} finding${r.findings.length === 1 ? '' : 's'} to fix.`}</div>
      <div className="rgrid">
        <div className="panel"><h3>Findings</h3><FindingList result={r} /></div>
        <div className="panel"><h3>Passed checks</h3><ul className="passed">{r.correct.map((c, k) => <li key={k}><span className="rid">{c.id}</span> {c.text}</li>)}</ul></div>
      </div>
      <div className="panel"><h3>Bill of materials</h3>
        <table className="tbl" id="bomTable"><thead><tr><th>Tag</th><th>Description</th><th>Qty</th><th>Rating</th><th>Mfr / part no.</th><th>Price</th><th>Buy</th></tr></thead>
          <tbody>{bom.map((b, k) => <tr key={k}><td>{b.tag}</td><td>{b.def.name}</td><td>{b.def.bom?.qty ?? 1}</td><td>{b.def.bom?.rating}</td><td className="muted">TBD</td><td className="muted">TBD</td><td><a className="affiliate-slot" data-affiliate="" href={undefined} aria-disabled="true">link slot</a></td></tr>)}
            {bom.length === 0 && <tr><td colSpan="7" className="muted">No parts placed yet.</td></tr>}</tbody></table>
        <p className="small muted">Ratings are illustrative training values. Supplier links are empty placeholders; any future affiliate links will be disclosed here.</p>
      </div>
      <div className="panel wiring"><h3>Wiring list</h3>
        <table className="tbl" id="wireTable"><thead><tr><th>Wire no.</th><th>From</th><th>To</th><th>Type / color</th></tr></thead>
          <tbody>{rows.map((w) => <tr key={w.id}><td className="mono">{w.wire}</td><td className="mono">{w.from}</td><td className="mono">{w.to}</td><td><span className="swatch" style={{ background: WIRE_COLORS[w.kind] }} />{w.kind === 'power' ? 'Power, black' : w.kind === 'control' ? 'AC control, red' : w.kind === 'pe' ? 'PE, green' : 'Mixed (check!)'}</td></tr>)}
            {rows.length === 0 && <tr><td colSpan="4" className="muted">No wires yet.</td></tr>}</tbody></table>
      </div>
    </section>
  );
}
