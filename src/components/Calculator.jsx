// The shared calculator card (style guide section 8). Data-driven from src/content/calcs.js.
// Classes: .calc (card), .calc-result (answers, aria-live), .calc-invalid (the only red text). data-calc="<id>".
import React, { useState } from 'react';
import { CALCS, defaultValues, visibleInputs, runCalc, formatValue } from '../content/calcs.js';

export default function Calculator({ id, compact = false }) {
  const c = CALCS[id];
  const [vals, setVals] = useState(() => defaultValues(id));
  const [touched, setTouched] = useState(false);
  if (!c) return <div className="calc calc-missing">Unknown calculator "{id}"</div>;
  const res = runCalc(id, vals);
  const set = (k, v) => { setTouched(true); setVals((x) => ({ ...x, [k]: v })); };
  const reset = () => { setVals(defaultValues(id)); setTouched(false); };
  const uid = 'calc-' + id;
  return (
    <section className={'calc' + (compact ? ' compact' : '')} data-calc={id} aria-labelledby={uid + '-t'}>
      <header>
        <h4 id={uid + '-t'}>🧮 {c.title}</h4>
        <p className="small muted calc-what">{c.what}</p>
      </header>
      <div className="calc-fields">
        {visibleInputs(id, vals).map((i) => (
          <label key={i.id} className="calc-field" htmlFor={uid + '-' + i.id}>
            <span className="calc-label">{i.label}</span>
            {i.options
              ? <select id={uid + '-' + i.id} data-field={i.id} value={vals[i.id]} onChange={(e) => set(i.id, e.target.value)}>{i.options.map((o) => <option key={o.value} value={o.value}>{o.text}</option>)}</select>
              : <span className="calc-inwrap"><input id={uid + '-' + i.id} data-field={i.id} type="number" inputMode="decimal" step={i.step || 'any'} min={i.min} max={i.max} value={vals[i.id]} onChange={(e) => set(i.id, e.target.value)} />{i.unit && <span className="calc-unit">{i.unit}</span>}</span>}
          </label>
        ))}
      </div>
      <p className="small muted calc-example">{touched ? 'You changed the example values.' : 'These are example values. Change them to try your own numbers.'}</p>
      {res.ok
        ? <div className="calc-result" role="status" aria-live="polite" data-ok="1">{res.outputs.map((o) => <div key={o.label} className="calc-out" data-out={o.label}><span>{o.label}</span><b className="mono">{formatValue(o.value, o.digits)}</b><span className="calc-unit">{o.unit}</span></div>)}{res.note && <p className="small muted calc-note">{res.note}</p>}</div>
        : <div className="calc-invalid" role="alert" data-ok="0">{res.error}</div>}
      <div className="calc-formula small"><b>In words:</b> {c.words}<br /><b>As an equation:</b> <code className="mono">{c.equation}</code></div>
      <button type="button" className="btn sm" data-calc-reset onClick={reset}>Reset</button>
    </section>
  );
}
