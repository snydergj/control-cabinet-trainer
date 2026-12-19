// The small rule-graded Build (lessons 2-21). Data-driven from a `build` object, see src/engine/minibuild.js.
// "Check build" shows a tick or a cross per check with a hint; after two misses the solution is offered.
import React, { useMemo, useState } from 'react';
import Rich from './Rich.jsx';
import Calculator from './Calculator.jsx';
import { RungDrawing, RungDevices, OutputIcon, useRungs } from './widgets/common.jsx';
import { grade, emptyAnswers, relayRungs, MISSES_BEFORE_SOLUTION } from '../engine/minibuild.js';

function RelayPlayground({ build, answers }) {
  const rungs = useMemo(() => relayRungs(build, answers), [build, answers]);
  const rb = useRungs(rungs);
  const t = build.task;
  return (
    <div className="rlab mb-play">
      <RungDrawing rungs={rungs} solved={rb.solved} devices={t.devices} />
      <RungDevices devices={t.devices} rb={rb} />
      <div className="wouts"><OutputIcon out={{ coil: t.coil, label: t.label || 'Motor', show: t.show || 'motor', onText: t.onText || 'RUNNING', offText: t.offText || 'STOPPED' }} on={!!rb.solved.coils[t.coil]} /></div>
    </div>
  );
}

export default function MiniBuild({ build, done, onDone, fixedKey }) {
  const [answers, setAnswers] = useState(() => emptyAnswers(build));
  const [result, setResult] = useState(null);
  const [misses, setMisses] = useState(0);
  const [shown, setShown] = useState(false);
  const set = (id, v) => { setAnswers((a) => ({ ...a, [id]: v })); setResult(null); };
  const check = () => {
    const r = grade(build, answers); setResult(r);
    if (r.allOk) { onDone && onDone(); } else setMisses((m) => m + 1);
  };
  const reset = () => { setAnswers(emptyAnswers(build)); setResult(null); setMisses(0); setShown(false); };
  const showSolution = () => { setAnswers({ ...build.solution }); setShown(true); setResult(null); };
  const t = build.task;
  const palette = t.type === 'relay' ? t.palette : null;
  const slotsFlat = t.type === 'relay' ? flat(t.layout) : t.slots.map((s) => s.id);
  return (
    <section className="minibuild" id="miniBuild" data-build={fixedKey || ''} data-done={done || (result && result.allOk) ? '1' : '0'} data-misses={misses}>
      <div className="brief"><b>Build:</b> <b>{build.title}</b><p><Rich text={build.brief} /></p></div>
      {build.calc && <div className="mb-calc"><Calculator id={build.calc} compact /></div>}
      <div className="mb-task">
        {t.type === 'assign' && t.slots.map((s) => (
          <label key={s.id} className="mb-slot" htmlFor={'mb-' + s.id}>
            <span className="calc-label">{s.label}</span>
            {(s.type || 'select') === 'number'
              ? <span className="calc-inwrap"><input id={'mb-' + s.id} data-slot={s.id} type="number" inputMode="decimal" step="any" value={answers[s.id]} onChange={(e) => set(s.id, e.target.value)} />{s.unit && <span className="calc-unit">{s.unit}</span>}</span>
              : <select id={'mb-' + s.id} data-slot={s.id} value={answers[s.id]} onChange={(e) => set(s.id, e.target.value)}><option value="">Choose…</option>{s.options.map((o) => <option key={o.value} value={o.value}>{o.text}</option>)}</select>}
          </label>
        ))}
        {t.type === 'relay' && (
          <>
            <div className="mb-slots">{slotsFlat.map((id, k) => (
              <label key={id} className="mb-slot" htmlFor={'mb-' + id}><span className="calc-label">Box {k + 1}</span>
                <select id={'mb-' + id} data-slot={id} value={answers[id]} onChange={(e) => set(id, e.target.value)}><option value="">(empty: a plain wire)</option>{palette.map((p) => <option key={p.value} value={p.value}>{p.text}</option>)}</select></label>
            ))}</div>
            <p className="small muted">{t.note || 'Hold the buttons below to try your circuit.'}</p>
            <RelayPlayground build={build} answers={answers} />
          </>
        )}
      </div>
      <div className="mb-actions">
        <button type="button" className="btn primary" id="checkBuildBtn" onClick={check}>Check build</button>
        <button type="button" className="btn" id="resetBuildBtn" onClick={reset}>Reset</button>
        {misses >= MISSES_BEFORE_SOLUTION && !shown && !(result && result.allOk) && <button type="button" className="btn" id="showSolutionBtn" onClick={showSolution}>Show the solution</button>}
      </div>
      {shown && <p className="small muted" role="status">This is the solution. Press Check build to see every check pass, then read why each one matters.</p>}
      {result && (
        <ul className="mb-checks" id="buildChecks" aria-label="Build checks">
          {result.checks.map((c) => (
            <li key={c.id} className={c.ok ? 'ok' : 'no'} data-check={c.id} data-ok={c.ok ? '1' : '0'}>
              <span className="mb-mark" aria-hidden="true">{c.ok ? '✔' : '✖'}</span>
              <span><b><Rich text={c.label} /></b>{!c.ok && <span className="mb-hint"><Rich text={c.hint} /></span>}</span>
              <span className="sr-only">{c.ok ? 'passed' : 'not yet'}</span>
            </li>
          ))}
        </ul>
      )}
      {result && result.allOk && <div className="verdict good" id="buildSuccess" role="status"><Rich text={build.success} /></div>}
      {result && !result.allOk && <p className="small muted" role="status">{result.checks.filter((c) => c.ok).length} of {result.checks.length} checks pass. {misses < MISSES_BEFORE_SOLUTION ? `Fix the ✖ items and try again. The solution appears after ${MISSES_BEFORE_SOLUTION} tries.` : 'You can look at the solution now.'}</p>}
    </section>
  );
}
const flat = (layout) => layout.flatMap((it) => (typeof it === 'string' ? [it] : it.or.flatMap(flat)));
