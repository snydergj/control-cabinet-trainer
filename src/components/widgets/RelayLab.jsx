// Lesson 7 interactive widgets: RelayBench (coil, forms A/B/C, DPDT, latching),
// SocketMap (DIN-rail socket terminals & isolation), SuppressorLab (DC/AC inductive kick).
// Pure logic lives in src/engine/relays.js. Colours follow style guide section 6 (+V amber, 0 V cyan, red stop/fault only).
import React, { useState } from 'react';
import '../../lab7.css';
import { ToggleBtn, useEmit } from './common.jsx';
import { CONTACT_FORMS, relayState, SOCKET_PAIRS, socketContinuity, SUPPRESSOR_PARTS, suppressorOutcome } from '../../engine/relays.js';

export function RelayBench({ w }) {
  const { emit } = useEmit();
  const mode = w.mode || 'single';
  const [form, setForm] = useState(w.form || 'C');
  const [energized, setEnergized] = useState(false);
  const [latched, setLatched] = useState(false);
  const [power, setPower] = useState(true);
  const [sawOn, setSawOn] = useState(false);

  const poles = mode === 'dpdt' ? 2 : 1;
  const activeForm = mode === 'forms' ? form : (w.form || 'C');
  const st = relayState({ poles, form: activeForm, energized, latch: mode === 'latch', latched, power });

  const toggleCoil = () => {
    const next = !energized;
    setEnergized(next);
    if (next) { setSawOn(true); emit('energize'); }
    else { emit('deenergize'); if (sawOn) emit('switched'); }
  };
  const pickForm = (f) => { setForm(f); emit('form-' + f); };
  const doSet = () => { if (!power) return; setLatched(true); emit('set'); };
  const doReset = () => { if (!power) return; setLatched(false); emit('reset'); };
  const togglePower = () => {
    const next = !power;
    setPower(next);
    if (!next) { emit('power-off'); if (mode === 'latch' && latched) emit('held-after-loss'); }
  };

  const loads = w.loads || (mode === 'dpdt'
    ? [{ pole: 1, term: 'NO', label: 'Pole 1: 24 V DC green run lamp (H1)' }, { pole: 2, term: 'NO', label: 'Pole 2: 120 V AC fan solenoid (separate circuit)' }]
    : [{ pole: 1, term: 'NC', label: 'NC load: amber standby lamp' }, { pole: 1, term: 'NO', label: 'NO load: green active lamp' }]);

  return (
    <div className="g7" data-active={st.active ? '1' : '0'} data-form={activeForm} data-power={power ? '1' : '0'}>
      {mode === 'forms' && (
        <div className="wctrls">
          {['A', 'B', 'C'].map((f) => (
            <ToggleBtn key={f} act={'form-' + f} on={activeForm === f} onClick={() => pickForm(f)}>
              {CONTACT_FORMS[f].name}
            </ToggleBtn>
          ))}
        </div>
      )}

      <div className="g7-grid">
        <div className={'g7-box' + (st.active ? ' on' : !power ? ' warn' : '')}>
          <div className="small muted">Coil side (control signal)</div>
          <div><b>{w.coilLabel || 'K1 control relay coil (A1 / A2)'}</b></div>
          <div>
            <span className={'g7-pill ' + (!power ? 'amber' : st.active ? 'on' : '')} role="status">
              {!power ? 'CONTROL POWER OFF' : mode === 'latch' ? (latched ? 'LATCHED ON' : 'RESET (OFF)') : (energized ? 'ENERGIZED (magnetic pull)' : 'DE-ENERGIZED (at rest)')}
            </span>
          </div>
          <div className="small muted">
            {mode === 'latch'
              ? 'Mechanical latch holds the blade even if control power disappears.'
              : 'The coil and contacts share only a magnetic field — no wire connects them.'}
          </div>
        </div>

        {st.poles.map((p) => (
          <div key={p.pole} className={'g7-box' + (p.noClosed ? ' on' : '')} data-pole={p.pole} data-path={p.comPath}>
            <div className="small muted">Pole {p.pole} — {CONTACT_FORMS[activeForm].short}</div>
            <svg className="g7-svg" viewBox="0 0 220 76" aria-label={`Pole ${p.pole} contact diagram`}>
              <line x1="14" y1="38" x2="72" y2="38" stroke="#ffb020" strokeWidth="3" />
              <circle cx="72" cy="38" r="4" fill="#ffb020" />
              <text x="14" y="28" fill="#8796b2" fontSize="10" fontFamily="monospace">COM</text>
              {activeForm !== 'A' && (
                <>
                  <circle cx="146" cy="20" r="4" fill={p.ncClosed ? '#25e07c' : '#3a4a68'} />
                  <line x1="146" y1="20" x2="206" y2="20" stroke={p.ncClosed ? '#25e07c' : '#3a4a68'} strokeWidth="3" />
                  <text x="184" y="13" fill="#8796b2" fontSize="10" fontFamily="monospace">NC</text>
                </>
              )}
              {activeForm !== 'B' && (
                <>
                  <circle cx="146" cy="56" r="4" fill={p.noClosed ? '#25e07c' : '#3a4a68'} />
                  <line x1="146" y1="56" x2="206" y2="56" stroke={p.noClosed ? '#25e07c' : '#3a4a68'} strokeWidth="3" />
                  <text x="184" y="70" fill="#8796b2" fontSize="10" fontFamily="monospace">NO</text>
                </>
              )}
              <line
                x1="72" y1="38"
                x2="144" y2={p.comPath === 'NO' ? 56 : p.comPath === 'NC' ? 20 : 38}
                stroke={p.comPath === 'open' ? '#3a4a68' : '#25e07c'}
                strokeWidth="3.5"
              />
            </svg>
            <div className="small">
              Active path: <b className="mono">{p.comPath === 'open' ? 'OPEN (no path)' : 'COM → ' + p.comPath}</b>
            </div>
            {loads.filter((l) => l.pole === p.pole).map((l, idx) => {
              const lit = (l.term === 'NO' && p.noClosed) || (l.term === 'NC' && p.ncClosed);
              return (
                <div key={idx} className="small">
                  <span className={'g7-pill ' + (lit ? 'on' : '')}>{lit ? 'ON' : 'off'}</span> {l.label}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="wctrls">
        {mode !== 'latch' && (
          <ToggleBtn act="coil" on={energized} onClick={toggleCoil}>
            {energized ? 'De-energize coil K1' : 'Energize coil K1'}
          </ToggleBtn>
        )}
        {mode === 'latch' && (
          <>
            <button type="button" className="wbtn" data-act="set" disabled={!power} onClick={doSet}>Pulse SET coil</button>
            <button type="button" className="wbtn" data-act="reset" disabled={!power} onClick={doReset}>Pulse RESET coil</button>
            <ToggleBtn act="power" on={!power} onClick={togglePower}>
              {power ? 'Cut control power' : 'Restore control power'}
            </ToggleBtn>
          </>
        )}
      </div>
      <p className="small muted">{CONTACT_FORMS[activeForm].desc}</p>
    </div>
  );
}

export function SocketMap({ w }) {
  const { emit } = useEmit();
  const pairs = w.pairs || Object.keys(SOCKET_PAIRS);
  const [pairId, setPairId] = useState(pairs[0] || '11-12');
  const [energized, setEnergized] = useState(false);

  const res = socketContinuity(pairId, energized);

  const pickPair = (id) => {
    setPairId(id);
    const p = SOCKET_PAIRS[id];
    if (p.group === 'com-nc') emit('check-com-nc');
    if (p.group === 'com-no') emit('check-com-no');
    if (p.group === 'isolated') emit('check-isolated');
    if (p.group === 'coil') emit('check-coil');
  };
  const toggleCoil = () => {
    const next = !energized;
    setEnergized(next);
    emit(next ? 'coil-on' : 'coil-off');
  };

  return (
    <div className="g7" data-pair={pairId} data-energized={energized ? '1' : '0'}>
      <div className="g7-box">
        <div className="small muted">Example DPDT DIN-rail relay socket (check your own relay's printed diagram — pin numbers vary by maker)</div>
        <div className="g7-pairs" role="group" aria-label="Socket terminal pairs to test">
          {pairs.map((id) => (
            <ToggleBtn key={id} act={'pair-' + id} on={pairId === id} onClick={() => pickPair(id)}>
              {SOCKET_PAIRS[id].label}
            </ToggleBtn>
          ))}
        </div>
      </div>

      <div className={'g7-meter ' + (res.closed ? 'closed' : 'open')} role="status">
        <div>
          <div className="small muted">Testing <b className="mono">{res.pair.a}</b> ↔ <b className="mono">{res.pair.b}</b> ({energized ? 'K1 energized' : 'K1 at rest'})</div>
          <div className="small">{res.note}</div>
        </div>
        <div className="read">{res.reading}</div>
      </div>

      <div className="wctrls">
        <ToggleBtn act="coil" on={energized} onClick={toggleCoil}>
          {energized ? 'De-energize K1' : 'Energize K1'}
        </ToggleBtn>
      </div>
    </div>
  );
}

export function SuppressorLab({ w }) {
  const { emit } = useEmit();
  const supply = w.supply || 'dc';
  const parts = w.parts || (supply === 'dc' ? ['none', 'diode', 'diode-rev'] : ['none', 'rc', 'diode']);
  const [part, setPart] = useState(parts[0] || 'none');
  const [coilOn, setCoilOn] = useState(false);
  const [lastEvent, setLastEvent] = useState(null);

  const pick = (p) => { setPart(p); setLastEvent(null); emit('pick-' + p); };

  const toggleCoil = () => {
    const out = suppressorOutcome({ supply, part });
    if (!coilOn) {
      if (out.severity === 'short') {
        setCoilOn(false);
        setLastEvent(out);
        emit('short');
        return;
      }
      setCoilOn(true);
      setLastEvent(null);
      emit('energize');
    } else {
      setCoilOn(false);
      setLastEvent(out);
      if (out.severity === 'danger') emit('spike');
      else if (out.severity === 'safe') emit('suppressed');
      else emit('short');
    }
  };

  const maxV = supply === 'dc' ? 300 : 700;
  const pct = lastEvent ? Math.min(100, Math.round((lastEvent.peakVolts / maxV) * 100)) : (coilOn ? Math.round(((supply === 'dc' ? 24 : 120) / maxV) * 100) : 0);

  return (
    <div className="g7" data-supply={supply} data-part={part} data-coil={coilOn ? '1' : '0'}>
      <div className="wctrls" role="group" aria-label="Surge suppressor choice">
        {parts.map((p) => (
          <ToggleBtn key={p} act={'part-' + p} on={part === p} onClick={() => pick(p)}>
            {SUPPRESSOR_PARTS[p].label}
          </ToggleBtn>
        ))}
      </div>

      <div className={'g7-box ' + (lastEvent ? (lastEvent.severity === 'danger' ? 'bad' : lastEvent.severity === 'short' ? 'warn' : 'on') : coilOn ? 'on' : '')}>
        <div className="small muted">Example {supply === 'dc' ? '24 V DC' : '120 V AC'} control relay coil K1</div>
        <div className="g7-barwrap" aria-hidden="true">
          <div className={'g7-bar ' + (lastEvent ? lastEvent.severity : 'safe')} style={{ width: pct + '%' }} />
        </div>
        <div className="small" role="status">
          {lastEvent
            ? <><b>{lastEvent.severity === 'short' ? 'SHORT CIRCUIT' : `Turn-off peak: ~${lastEvent.peakVolts} V (example)`}</b> — {lastEvent.note}</>
            : coilOn
              ? 'Coil K1 is energized and storing energy in its magnetic field. Now open the switch to turn it off.'
              : 'Coil K1 is off. Energize it, then turn it off to see the inductive kick.'}
        </div>
      </div>

      <div className="wctrls">
        <ToggleBtn act="switch" on={coilOn} onClick={toggleCoil}>
          {coilOn ? 'Open switch (turn K1 OFF)' : 'Close switch (turn K1 ON)'}
        </ToggleBtn>
      </div>
    </div>
  );
}
