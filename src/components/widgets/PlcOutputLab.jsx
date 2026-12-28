// Interactive PLC output widgets for Lesson 10 (pure logic in src/engine/plcOutputs.js).
// Every widget is data-driven: the lesson file picks a widget type and a mode.
import React, { useState } from 'react';
import {
  SCAN_STEPS, stepOutputScan, OUTPUT_MODULE_PARTS, OUTPUT_TYPES, evalOutputType, evalTransistorOutput,
  evalOutputGroup, EXAMPLE_RATINGS, evalOutputLoad, evalGroupLoad, suggestOutputFuse, evalOutputFuse,
  evalLampCircuit, evalInductiveTurnOff, evalInterposing, OUTPUT_TROUBLE_CASES, evalOutputSafety,
} from '../../engine/plcOutputs.js';
import '../../lab10.css';
import { useEmit } from './common.jsx';

const AMBER = '#ffb020';
const CYAN = '#38bdf8';
const GREEN = '#25e07c';
const RED = '#ff4d5e';
const OFF = '#3a4a68';
const TXT = '#e6edf7';

const Led = ({ on, tone }) => <span className={'plc10-led' + (on ? ' ' + (tone || 'on') : '')} aria-hidden="true" />;
const Btn = ({ act, on, sel, danger, onClick, children }) => (
  <button type="button" data-act={act} className={'plc10-btn' + (on ? ' on' : '') + (sel ? ' sel' : '') + (danger ? ' danger' : '')} onClick={onClick}>{children}</button>
);
const Msg = ({ tone, children }) => <div className={'plc10-msg' + (tone ? ' ' + tone : '')}>{children}</div>;

// Small schematic: sourcing or sinking transistor output driving a load. Node-based wire numbers.
function OutputSvg({ kind, loadOn, comOk = true, loadTo }) {
  const sourcing = kind === 'sourcing';
  const wire = loadOn ? GREEN : OFF;
  const landing = loadTo || (sourcing ? '0v' : '24v');
  return (
    <svg className="plc10-svg" viewBox="0 0 520 230" role="img" aria-label={(sourcing ? 'Sourcing' : 'Sinking') + ' transistor output driving a load'}>
      <line x1="20" y1="30" x2="500" y2="30" stroke={AMBER} strokeWidth="4" />
      <text x="24" y="20" fill={AMBER} fontSize="13" fontFamily="monospace">+24V</text>
      <line x1="20" y1="205" x2="500" y2="205" stroke={CYAN} strokeWidth="4" />
      <text x="24" y="224" fill={CYAN} fontSize="13" fontFamily="monospace">0V</text>

      <rect x="40" y="62" width="170" height="116" rx="8" fill="#111826" stroke="#1f2b41" />
      <text x="125" y="80" fill={TXT} fontSize="12" textAnchor="middle" fontFamily="monospace">Output module A3</text>
      <rect x="95" y="92" width="60" height="34" rx="4" fill={loadOn ? 'rgba(37,224,124,0.18)' : '#0e1420'} stroke={loadOn ? GREEN : OFF} />
      <text x="125" y="113" fill={TXT} fontSize="11" textAnchor="middle">transistor</text>
      <text x="68" y="168" fill={TXT} fontSize="11" fontFamily="monospace">COM</text>
      <text x="170" y="168" fill={TXT} fontSize="11" fontFamily="monospace">O0</text>

      {sourcing ? (
        <>
          <polyline points="60,170 60,30" fill="none" stroke={comOk ? AMBER : RED} strokeWidth="3" strokeDasharray={comOk ? '' : '6 5'} />
          
        </>
      ) : (
        <>
          <polyline points="60,170 60,205" fill="none" stroke={comOk ? CYAN : RED} strokeWidth="3" strokeDasharray={comOk ? '' : '6 5'} />
        </>
      )}
      {!comOk && <text x="66" y="190" fill={RED} fontSize="11">COM open</text>}

      <polyline points="190,150 300,150" fill="none" stroke={wire} strokeWidth="3" />
      <text x="240" y="142" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">{sourcing ? '1' : '2'}</text>

      <circle cx="330" cy="150" r="24" fill={loadOn ? 'rgba(37,224,124,0.25)' : '#0e1420'} stroke={loadOn ? GREEN : OFF} strokeWidth="2" />
      <path d="M314 134 L346 166 M346 134 L314 166" stroke={loadOn ? GREEN : TXT} strokeWidth="2" />
      <text x="330" y="192" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">H1 lamp</text>

      {sourcing ? (
        <polyline points="354,150 420,150 420,205" fill="none" stroke={wire} strokeWidth="3" />
      ) : (
        <polyline points="306,150 270,150" fill="none" stroke={wire} strokeWidth="3" />
      )}
      {!sourcing && (
        landing === '24v'
          ? <polyline points="354,150 420,150 420,30" fill="none" stroke={wire} strokeWidth="3" />
          : <polyline points="354,150 420,150 420,205" fill="none" stroke={RED} strokeWidth="3" strokeDasharray="6 5" />
      )}
      {sourcing && landing === '24v' && <text x="372" y="120" fill={RED} fontSize="11">to +24V?</text>}
      <text x="426" y={sourcing ? 180 : (landing === '24v' ? 60 : 180)} fill={TXT} fontSize="11" fontFamily="monospace">{sourcing ? '2' : (landing === '24v' ? '1' : '2')}</text>
    </svg>
  );
}

// ---- outbench: scan write step, inside the module, output types ----
export function OutBench({ w }) {
  const mode = (w && w.mode) || 'scan';
  const { emit } = useEmit();
  const [st, setSt] = useState({ step: 1, startBit: false, logicOut: 0, outputOn: false, scans: 0 });
  const [part, setPart] = useState('opto');
  const [cmd, setCmd] = useState(false);
  const [type, setType] = useState('relay');
  const [loadKind, setLoadKind] = useState('dc');

  if (mode === 'scan') {
    const toggle = () => { const n = !st.startBit; setSt({ ...st, startBit: n }); emit(n ? 'start-on' : 'start-off'); };
    const advance = () => { const n = stepOutputScan(st); setSt(n); emit('step-' + SCAN_STEPS[n.step].id); };
    return (
      <div className="plc10">
        <div className="plc10-row">
          <Btn act="start" on={st.startBit} onClick={toggle}>{st.startBit ? 'START_PB (S1): input ON' : 'Turn START_PB (S1) ON'}</Btn>
          <Btn act="step" sel onClick={advance}>Next scan step →</Btn>
          <span className="plc10-mono muted">Completed scans: {st.scans}</span>
        </div>
        <div className="plc10-steps">
          {SCAN_STEPS.map((s, i) => (
            <div key={s.id} className={'plc10-step' + (st.step === i ? ' active' : '')}>
              <strong>{s.label}</strong>
              <p className="muted" style={{ margin: '4px 0 0' }}>{s.detail}</p>
            </div>
          ))}
        </div>
        <div className="plc10-grid">
          <div className="plc10-card"><span className="plc10-mono">Output table (RUN_LAMP): <strong style={{ color: st.logicOut ? GREEN : TXT }}>{st.logicOut}</strong></span></div>
          <div className="plc10-card"><span className="plc10-mono"><Led on={st.outputOn} />Output O0 → lamp H1: <strong>{st.outputOn ? 'ON' : 'OFF'}</strong></span></div>
        </div>
      </div>
    );
  }

  if (mode === 'inside') {
    const cur = OUTPUT_MODULE_PARTS.find((p) => p.id === part) || OUTPUT_MODULE_PARTS[0];
    const pick = (id) => { setPart(id); emit('part-' + id); };
    const toggle = () => { const n = !cmd; setCmd(n); emit(n ? 'cmd-on' : 'cmd-off'); };
    return (
      <div className="plc10">
        <div className="plc10-row">
          {OUTPUT_MODULE_PARTS.map((p) => <Btn key={p.id} act={'part-' + p.id} sel={part === p.id} onClick={() => pick(p.id)}>{p.name}</Btn>)}
        </div>
        <div className="plc10-row">
          <Btn act="cmd" on={cmd} onClick={toggle}>{cmd ? 'Command O0 OFF' : 'Command O0 ON'}</Btn>
          <span className="plc10-mono"><Led on={cmd} />Status LED 0: <strong>{cmd ? 'ON' : 'OFF'}</strong></span>
          <span className="plc10-mono">Output switch: <strong style={{ color: cmd ? GREEN : TXT }}>{cmd ? 'closed' : 'open'}</strong></span>
        </div>
        <Msg tone="ok"><strong>{cur.name}:</strong> {cur.role}</Msg>
      </div>
    );
  }

  // mode: types
  const res = evalOutputType({ type, loadKind, commandOn: cmd });
  const pickType = (t) => { setType(t); emit('type-' + t); };
  const pickLoad = (k) => { setLoadKind(k); emit('load-' + k); };
  const toggle = () => { const n = !cmd; setCmd(n); emit(n ? 'cmd-on' : 'cmd-off'); };
  const t = OUTPUT_TYPES[type];
  const bad = res.status === 'wrong-supply' || res.status === 'stuck-on';
  return (
    <div className="plc10">
      <div className="plc10-row">
        {Object.values(OUTPUT_TYPES).map((x) => <Btn key={x.id} act={'type-' + x.id} sel={type === x.id} onClick={() => pickType(x.id)}>{x.name}</Btn>)}
      </div>
      <div className="plc10-row">
        <Btn act="load-dc" sel={loadKind === 'dc'} onClick={() => pickLoad('dc')}>24 V DC load</Btn>
        <Btn act="load-ac" sel={loadKind === 'ac'} onClick={() => pickLoad('ac')}>120 V AC load</Btn>
        <Btn act="cmd" on={cmd} onClick={toggle}>{cmd ? 'Command OFF' : 'Command ON'}</Btn>
      </div>
      <table className="plc10-table">
        <tbody>
          <tr><th>Switch inside</th><td>{t.switchPart}</td></tr>
          <tr><th>Load supply</th><td>{t.loads}</td></tr>
          <tr><th>Speed</th><td>{t.speed}</td></tr>
          <tr><th>Life</th><td>{t.wear}</td></tr>
        </tbody>
      </table>
      <div className="plc10-row">
        <span className="plc10-mono"><Led on={res.loadOn} tone={res.stuck ? 'amb' : 'on'} />Load: <strong>{res.stuck ? 'STUCK ON' : (res.loadOn ? 'ON' : 'OFF')}</strong></span>
      </div>
      <Msg tone={bad ? (res.status === 'stuck-on' ? 'err' : 'warn') : (res.loadOn ? 'ok' : '')}>{res.message}</Msg>
    </div>
  );
}

// ---- outwirebench: sourcing/sinking, output common, lamp circuit ----
export function OutWireBench({ w }) {
  const mode = (w && w.mode) || 'sinksource';
  const { emit } = useEmit();
  const [kind, setKind] = useState('sourcing');
  const [cmd, setCmd] = useState(false);
  const [loadTo, setLoadTo] = useState(null);
  const [comOk, setComOk] = useState(true);
  const [cmds, setCmds] = useState([false, false, false]);
  const [lamp, setLamp] = useState({ lampOk: true, wireOk: true, fuseOk: true });

  if (mode === 'sinksource') {
    const res = evalTransistorOutput({ kind, commandOn: cmd, loadTo, comOk: true });
    const pickKind = (k) => { setKind(k); setLoadTo(null); emit('kind-' + k); };
    const toggle = () => { const n = !cmd; setCmd(n); emit(n ? 'cmd-on' : 'cmd-off'); };
    const land = (side) => { setLoadTo(side); emit('load-' + side); };
    return (
      <div className="plc10">
        <div className="plc10-row">
          <Btn act="kind-sourcing" sel={kind === 'sourcing'} onClick={() => pickKind('sourcing')}>Sourcing output (COM on +24 V)</Btn>
          <Btn act="kind-sinking" sel={kind === 'sinking'} onClick={() => pickKind('sinking')}>Sinking output (COM on 0 V)</Btn>
        </div>
        <div className="plc10-row">
          <Btn act="cmd" on={cmd} onClick={toggle}>{cmd ? 'Command O0 OFF' : 'Command O0 ON'}</Btn>
          <Btn act="load-0v" sel={(loadTo || (kind === 'sourcing' ? '0v' : '24v')) === '0v'} onClick={() => land('0v')}>Land other side of H1 on 0 V</Btn>
          <Btn act="load-24v" sel={(loadTo || (kind === 'sourcing' ? '0v' : '24v')) === '24v'} onClick={() => land('24v')}>Land other side of H1 on +24 V</Btn>
        </div>
        <OutputSvg kind={kind} loadOn={res.loadOn} loadTo={loadTo} />
        <Msg tone={res.status === 'wrong-side' ? 'err' : (res.loadOn ? 'ok' : '')}>{res.message}</Msg>
      </div>
    );
  }

  if (mode === 'common') {
    const lamps = evalOutputGroup({ comOk, commands: cmds });
    const toggleCom = () => { const n = !comOk; setComOk(n); emit(n ? 'com-on' : 'com-off'); };
    const toggleOut = (i) => { const n = cmds.slice(); n[i] = !n[i]; setCmds(n); emit('o' + i + (n[i] ? '-on' : '-off')); };
    return (
      <div className="plc10">
        <div className="plc10-row">
          <Btn act="com" danger={!comOk} onClick={toggleCom}>{comOk ? 'Disconnect COM (sourcing group, fed from +24 V)' : 'Reconnect COM to +24 V'}</Btn>
        </div>
        <div className="plc10-grid">
          {cmds.map((c, i) => (
            <div key={i} className="plc10-card">
              <div className="plc10-mono"><strong>O{i}</strong> → lamp H{i + 1}</div>
              <div style={{ margin: '6px 0' }}><Btn act={'o' + i} on={c} onClick={() => toggleOut(i)}>{c ? 'Command OFF' : 'Command ON'}</Btn></div>
              <div className="plc10-mono"><Led on={c} />LED {i}: {c ? 'ON' : 'OFF'}</div>
              <div className="plc10-mono"><Led on={lamps[i]} />Lamp H{i + 1}: {lamps[i] ? 'ON' : 'OFF'}</div>
            </div>
          ))}
        </div>
        <Msg tone={!comOk ? 'err' : ''}>{comOk ? 'COM feeds +24 V to every output switch in the group.' : 'COM is open: every status LED still follows its command, but no lamp can get current.'}</Msg>
      </div>
    );
  }

  // mode: lamp
  const res = evalLampCircuit({ commandOn: cmd, comOk: true, ...lamp });
  const toggle = () => { const n = !cmd; setCmd(n); emit(n ? 'cmd-on' : 'cmd-off'); };
  const flip = (k, ev) => { setLamp({ ...lamp, [k]: !lamp[k] }); emit(ev + (lamp[k] ? '-bad' : '-good')); };
  const notes = { fuse: 'Output fuse F2 is open: LED on, lamp off.', com: 'COM missing.', wire: 'The wire to H1 is broken: LED on, lamp off.', lamp: 'Lamp H1 is burnt out: LED on, lamp off.' };
  return (
    <div className="plc10">
      <div className="plc10-row">
        <Btn act="cmd" on={cmd} onClick={toggle}>{cmd ? 'Command O0 OFF' : 'Command O0 ON'}</Btn>
        <Btn act="fuse" danger={!lamp.fuseOk} onClick={() => flip('fuseOk', 'fuse')}>{lamp.fuseOk ? 'Blow fuse F2' : 'Replace fuse F2'}</Btn>
        <Btn act="wire" danger={!lamp.wireOk} onClick={() => flip('wireOk', 'wire')}>{lamp.wireOk ? 'Break wire to H1' : 'Repair wire to H1'}</Btn>
        <Btn act="lamp" danger={!lamp.lampOk} onClick={() => flip('lampOk', 'lamp')}>{lamp.lampOk ? 'Burn out lamp H1' : 'Replace lamp H1'}</Btn>
      </div>
      <svg className="plc10-svg" viewBox="0 0 560 200" role="img" aria-label="Sourcing output O0 wired through fuse F2 and terminal X1:1 to lamp H1">
        <line x1="15" y1="25" x2="545" y2="25" stroke={AMBER} strokeWidth="4" />
        <text x="18" y="17" fill={AMBER} fontSize="12" fontFamily="monospace">+24V</text>
        <line x1="15" y1="180" x2="545" y2="180" stroke={CYAN} strokeWidth="4" />
        <text x="18" y="196" fill={CYAN} fontSize="12" fontFamily="monospace">0V</text>
        <rect x="30" y="60" width="120" height="80" rx="8" fill="#111826" stroke="#1f2b41" />
        <text x="90" y="80" fill={TXT} fontSize="12" textAnchor="middle" fontFamily="monospace">A3 output</text>
        <circle cx="125" cy="105" r="6" fill={res.ledOn ? GREEN : OFF} />
        <text x="62" y="100" fill={TXT} fontSize="11" fontFamily="monospace">LED 0</text>
        <text x="58" y="132" fill={TXT} fontSize="11" fontFamily="monospace">COM</text>
        <text x="128" y="132" fill={TXT} fontSize="11" fontFamily="monospace">O0</text>
        <polyline points="50,140 50,25" fill="none" stroke={AMBER} strokeWidth="3" />
        <polyline points="150,110 215,110" fill="none" stroke={res.ledOn ? GREEN : OFF} strokeWidth="3" />
        <text x="180" y="102" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">1</text>
        <rect x="215" y="100" width="44" height="20" rx="3" fill="#0e1420" stroke={lamp.fuseOk ? TXT : RED} strokeWidth="2" />
        {!lamp.fuseOk && <line x1="222" y1="118" x2="252" y2="102" stroke={RED} strokeWidth="2" />}
        <text x="237" y="94" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">F2</text>
        <polyline points="259,110 330,110" fill="none" stroke={res.lampOn ? GREEN : OFF} strokeWidth="3" strokeDasharray={lamp.wireOk ? '' : '6 5'} />
        <text x="295" y="102" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">2</text>
        <rect x="330" y="102" width="16" height="16" fill="#0e1420" stroke={TXT} />
        <text x="338" y="136" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">X1:1</text>
        <polyline points="346,110 400,110" fill="none" stroke={res.lampOn ? GREEN : OFF} strokeWidth="3" />
        <circle cx="425" cy="110" r="22" fill={res.lampOn ? 'rgba(37,224,124,0.25)' : '#0e1420'} stroke={res.lampOn ? GREEN : (lamp.lampOk ? OFF : RED)} strokeWidth="2" />
        <path d="M410 95 L440 125 M440 95 L410 125" stroke={res.lampOn ? GREEN : TXT} strokeWidth="2" />
        <text x="425" y="150" fill={TXT} fontSize="11" textAnchor="middle" fontFamily="monospace">H1</text>
        <polyline points="447,110 500,110 500,180" fill="none" stroke={res.lampOn ? GREEN : OFF} strokeWidth="3" />
        <text x="506" y="160" fill={TXT} fontSize="11" fontFamily="monospace">3</text>
      </svg>
      <div className="plc10-row">
        <span className="plc10-mono"><Led on={res.ledOn} />LED 0: {res.ledOn ? 'ON' : 'OFF'}</span>
        <span className="plc10-mono"><Led on={res.lampOn} />Lamp H1: {res.lampOn ? 'ON' : 'OFF'}</span>
      </div>
      <Msg tone={res.fault ? 'warn' : (res.lampOn ? 'ok' : '')}>
        {res.fault ? notes[res.fault] : (cmd ? 'Current path: +24 V → COM → output switch → O0 (wire 1) → F2 → wire 2 → X1:1 → H1 → wire 3 → 0 V.' : 'Output OFF: command O0 ON to light H1.')}
      </Msg>
    </div>
  );
}

// ---- outpowerbench: ratings and fuses ----
const LOAD_CHOICES = [
  { id: 'lamp', name: 'LED pilot light H1', amps: 0.02, inrush: 0.02 },
  { id: 'relay', name: 'Interposing relay coil K1', amps: 0.03, inrush: 0.03 },
  { id: 'valve', name: 'Solenoid valve Y1', amps: 0.3, inrush: 0.3 },
  { id: 'incand', name: 'Incandescent lamp H2', amps: 0.2, inrush: 1.6 },
  { id: 'big', name: 'Large contactor coil K2', amps: 0.9, inrush: 0.9 },
];

export function OutPowerBench({ w }) {
  const mode = (w && w.mode) || 'rating';
  const { emit } = useEmit();
  const perPoint = (w && w.perPoint) || EXAMPLE_RATINGS.perPoint;
  const perGroup = (w && w.perGroup) || EXAMPLE_RATINGS.perGroup;
  const [loadId, setLoadId] = useState('lamp');
  const [group, setGroup] = useState([]);
  const [fuse, setFuse] = useState('ok');
  const [shorted, setShorted] = useState(false);

  if (mode === 'fuse') {
    const res = evalOutputFuse({ fuse, shorted, commandOn: true });
    const pickFuse = (f) => { setFuse(f); emit('fuse-' + f); };
    const toggleShort = () => { const n = !shorted; setShorted(n); emit(n ? 'short' : 'clear-short'); };
    return (
      <div className="plc10">
        <div className="plc10-row">
          <Btn act="fuse-ok" sel={fuse === 'ok'} onClick={() => pickFuse('ok')}>Fuse F2 fitted (0.5 A example)</Btn>
          <Btn act="fuse-none" sel={fuse === 'none'} onClick={() => pickFuse('none')}>No fuse</Btn>
          <Btn act="short" danger={shorted} onClick={toggleShort}>{shorted ? 'Clear the short circuit' : 'Short the load wires'}</Btn>
          {fuse === 'ok' && res.status === 'fuse-blown' && <Btn act="replace" onClick={() => { setShorted(false); emit('replace'); }}>Fix short and replace F2</Btn>}
        </div>
        <div className="plc10-row">
          <span className="plc10-mono"><Led on={res.loadOn} />Load: {res.loadOn ? 'ON' : 'OFF'}</span>
          <span className="plc10-mono">Output switch: <strong style={{ color: res.outputDamaged ? RED : GREEN }}>{res.outputDamaged ? 'DAMAGED' : 'protected / healthy'}</strong></span>
        </div>
        <Msg tone={res.outputDamaged ? 'err' : (res.status === 'fuse-blown' ? 'warn' : 'ok')}>{res.message}</Msg>
      </div>
    );
  }

  const load = LOAD_CHOICES.find((l) => l.id === loadId) || LOAD_CHOICES[0];
  const res = evalOutputLoad({ loadAmps: load.amps, perPoint, inrushAmps: load.inrush });
  const g = evalGroupLoad({ loads: group, perGroup });
  const fuseHint = suggestOutputFuse({ loadAmps: load.amps, perPoint });
  const pick = (id) => { setLoadId(id); emit('load-' + id); };
  const addGroup = () => { setGroup([...group, 0.5]); emit('group-add'); };
  const resetGroup = () => { setGroup([]); emit('group-reset'); };
  return (
    <div className="plc10">
      <div className="plc10-row">
        {LOAD_CHOICES.map((l) => <Btn key={l.id} act={'load-' + l.id} sel={loadId === l.id} onClick={() => pick(l.id)}>{l.name}</Btn>)}
      </div>
      <table className="plc10-table">
        <tbody>
          <tr><th>Example rating per output</th><td className="plc10-mono">{perPoint.toFixed(2)} A</td></tr>
          <tr><th>{load.name}: running current</th><td className="plc10-mono">{load.amps.toFixed(2)} A</td></tr>
          <tr><th>Switch-on inrush (example)</th><td className="plc10-mono">{load.inrush.toFixed(2)} A</td></tr>
          <tr><th>Smallest example fuse that fits</th><td className="plc10-mono">{fuseHint ? fuseHint + ' A' : 'none: use an interposing relay'}</td></tr>
        </tbody>
      </table>
      <Msg tone={res.ok ? 'ok' : 'err'}>{res.message}</Msg>
      <div className="plc10-row">
        <Btn act="group-add" onClick={addGroup}>Add a 0.5 A load to the group</Btn>
        <Btn act="group-reset" onClick={resetGroup}>Clear group</Btn>
        <span className="plc10-mono">Group total: <strong style={{ color: g.ok ? GREEN : RED }}>{g.total.toFixed(2)} A</strong> / example group rating {perGroup.toFixed(1)} A</span>
      </div>
      {!g.ok && <Msg tone="warn">{g.message}</Msg>}
    </div>
  );
}

// ---- outloadbench: inductive spike, suppression, interposing relay ----
export function OutLoadBench({ w }) {
  const mode = (w && w.mode) || 'spike';
  const { emit } = useEmit();
  const [loadKind, setLoadKind] = useState('lamp');
  const [supp, setSupp] = useState('none');
  const [supply, setSupply] = useState('dc');
  const [useRelay, setUseRelay] = useState(false);
  const [cmd, setCmd] = useState(false);

  if (mode === 'interpose') {
    const res = evalInterposing({ useRelay });
    const pick = (r) => { setUseRelay(r); emit(r ? 'relay-added' : 'direct'); };
    const toggle = () => { const n = !cmd; setCmd(n); emit(n ? 'cmd-on' : 'cmd-off'); };
    const loadOn = cmd && res.loadOn;
    return (
      <div className="plc10">
        <div className="plc10-row">
          <Btn act="direct" sel={!useRelay} onClick={() => pick(false)}>Wire K2 coil straight to O0</Btn>
          <Btn act="relay" sel={useRelay} onClick={() => pick(true)}>Add interposing relay K1</Btn>
          <Btn act="cmd" on={cmd} onClick={toggle}>{cmd ? 'Command O0 OFF' : 'Command O0 ON'}</Btn>
        </div>
        <div className="plc10-grid">
          <div className="plc10-card">
            <div className="plc10-mono">Output O0 current: <strong style={{ color: res.outputAmps > EXAMPLE_RATINGS.perPoint ? RED : GREEN }}>{(cmd ? res.outputAmps : 0).toFixed(2)} A</strong></div>
            <div className="muted" style={{ fontSize: 12 }}>Example rating per output: {EXAMPLE_RATINGS.perPoint.toFixed(2)} A</div>
          </div>
          <div className="plc10-card">
            <div className="plc10-mono"><Led on={loadOn} />Contactor coil K2 (1.20 A example): <strong>{loadOn ? 'ON' : 'OFF'}</strong></div>
            {useRelay && <div className="plc10-mono"><Led on={cmd} />Relay K1 coil (0.02 A example): {cmd ? 'ON' : 'OFF'}</div>}
          </div>
        </div>
        <Msg tone={res.ok ? 'ok' : 'err'}>{res.message}</Msg>
      </div>
    );
  }

  const res = evalInductiveTurnOff({ loadKind, suppressor: mode === 'spike' ? 'none' : supp, supply });
  const pickLoad = (k) => { setLoadKind(k); emit('load-' + k); };
  const turnOff = () => { setCmd(false); emit('turn-off'); if (res.spike === 'high') emit('spike-seen'); };
  const pickSupp = (s) => { setSupp(s); setCmd(true); emit('supp-' + s); };
  const pickSupply = (s) => { setSupply(s); emit('supply-' + s); };
  const tone = res.spike === 'high' ? 'err' : (res.spike === 'short' ? 'err' : 'ok');
  return (
    <div className="plc10">
      {mode === 'spike' ? (
        <div className="plc10-row">
          <Btn act="load-lamp" sel={loadKind === 'lamp'} onClick={() => pickLoad('lamp')}>Lamp H1 (not inductive)</Btn>
          <Btn act="load-inductive" sel={loadKind === 'inductive'} onClick={() => pickLoad('inductive')}>Relay coil K1 (inductive)</Btn>
        </div>
      ) : (
        <>
          <div className="plc10-row">
            <Btn act="supply-dc" sel={supply === 'dc'} onClick={() => pickSupply('dc')}>24 V DC coil</Btn>
            <Btn act="supply-ac" sel={supply === 'ac'} onClick={() => pickSupply('ac')}>120 V AC coil</Btn>
          </div>
          <div className="plc10-row">
            <Btn act="supp-none" sel={supp === 'none'} onClick={() => pickSupp('none')}>No suppressor</Btn>
            <Btn act="supp-diode" sel={supp === 'diode'} onClick={() => pickSupp('diode')}>Flyback diode (correct way)</Btn>
            <Btn act="supp-diode-reversed" sel={supp === 'diode-reversed'} onClick={() => pickSupp('diode-reversed')}>Flyback diode (reversed)</Btn>
            <Btn act="supp-varistor" sel={supp === 'varistor'} onClick={() => pickSupp('varistor')}>Varistor</Btn>
            <Btn act="supp-rc" sel={supp === 'rc'} onClick={() => pickSupp('rc')}>RC snubber</Btn>
          </div>
        </>
      )}
      <div className="plc10-row">
        <Btn act="on" on={cmd} onClick={() => { setCmd(true); emit('turn-on'); }}>Turn output ON</Btn>
        <Btn act="off" onClick={turnOff}>Turn output OFF</Btn>
        <span className="plc10-mono">Output: <strong>{cmd ? 'ON' : 'OFF'}</strong></span>
      </div>
      <div className="plc10-meter" aria-label="Voltage spike at turn-off">
        <div className="plc10-meter-fill" style={{ width: (cmd ? 0 : res.level) + '%', background: res.level > 50 ? RED : (res.level > 5 ? AMBER : GREEN) }} />
      </div>
      <div className="plc10-mono muted">Voltage spike when the output turns off: {cmd ? '— (turn it off to see)' : (res.spike === 'high' ? 'HIGH' : res.spike === 'short' ? 'short circuit while ON' : res.spike === 'none' ? 'none' : 'limited')}</div>
      {mode === 'suppress' && supp === 'diode-reversed' && cmd && supply === 'dc' && <Msg tone="err">{evalInductiveTurnOff({ loadKind: 'inductive', suppressor: 'diode-reversed', supply: 'dc' }).message}</Msg>}
      {mode === 'suppress' && supp === 'diode' && supply === 'ac' && <Msg tone="err">{evalInductiveTurnOff({ loadKind: 'inductive', suppressor: 'diode', supply: 'ac' }).message}</Msg>}
      {!cmd && <Msg tone={tone}>{res.message}</Msg>}
    </div>
  );
}

// ---- outdiagbench: status LEDs and safety ----
export function OutDiagBench({ w }) {
  const mode = (w && w.mode) || 'leds';
  const { emit } = useEmit();
  const [caseId, setCaseId] = useState('program');
  const [guess, setGuess] = useState(null);
  const [safetyMode, setSafetyMode] = useState('safety-relay');
  const [estop, setEstop] = useState(false);
  const [stuck, setStuck] = useState(false);

  if (mode === 'safety') {
    const res = evalOutputSafety({ mode: safetyMode, estopPressed: estop, outputStuckOn: stuck });
    const pickMode = (m) => { setSafetyMode(m); emit(m === 'plc-only' ? 'mode-plc' : 'mode-safety'); };
    const toggleE = () => { const n = !estop; setEstop(n); emit(n ? 'estop-press' : 'estop-reset'); };
    const toggleS = () => { const n = !stuck; setStuck(n); emit(n ? 'stuck-on' : 'stuck-off'); };
    return (
      <div className="plc10">
        <div className="plc10-row">
          <Btn act="mode-safety" sel={safetyMode === 'safety-relay'} onClick={() => pickMode('safety-relay')}>Safety relay removes motor power</Btn>
          <Btn act="mode-plc" sel={safetyMode === 'plc-only'} onClick={() => pickMode('plc-only')}>PLC output only (unsafe)</Btn>
        </div>
        <div className="plc10-row">
          <Btn act="stuck" danger={stuck} onClick={toggleS}>{stuck ? 'Repair the output (not stuck)' : 'Simulate output failed stuck ON'}</Btn>
          <Btn act="estop" danger={estop} onClick={toggleE}>{estop ? 'Reset E-stop (S0)' : 'Press red E-stop (S0)'}</Btn>
        </div>
        <div className="plc10-row">
          <span className="plc10-mono"><Led on={res.plcOutputOn} tone={stuck ? 'amb' : 'on'} />PLC output: {res.plcOutputOn ? 'ON' : 'OFF'}{stuck ? ' (failed stuck ON)' : ''}</span>
          <span className="plc10-mono"><Led on={res.motorPower} tone={estop && res.motorPower ? 'err' : 'on'} />Motor power: <strong>{res.motorPower ? 'ON' : 'REMOVED'}</strong></span>
        </div>
        <Msg tone={res.safe ? 'ok' : 'err'}>{res.message}</Msg>
      </div>
    );
  }

  const cur = OUTPUT_TROUBLE_CASES.find((c) => c.id === caseId) || OUTPUT_TROUBLE_CASES[0];
  const pickCase = (id) => { setCaseId(id); setGuess(null); emit('case-' + id); };
  const answer = (g) => { setGuess(g); emit(g === cur.correctSide ? 'solve-' + cur.id : 'miss'); };
  return (
    <div className="plc10">
      <div className="plc10-row">
        {OUTPUT_TROUBLE_CASES.map((c, i) => <Btn key={c.id} act={'case-' + c.id} sel={caseId === c.id} onClick={() => pickCase(c.id)}>Case {i + 1}</Btn>)}
      </div>
      <div className="plc10-card sel">
        <p style={{ margin: '0 0 6px' }}>{cur.title}</p>
        <div className="plc10-row">
          <span className="plc10-mono"><Led on={cur.led} />Output LED 0: {cur.led ? 'ON' : 'OFF'}</span>
          <span className="plc10-mono"><Led on={cur.lamp} />Lamp H1: {cur.lamp ? 'ON' : 'OFF'}</span>
        </div>
      </div>
      <div className="plc10-row">
        <Btn act="guess-plc" sel={guess === 'plc'} onClick={() => answer('plc')}>Check PLC side (mode, program, inputs)</Btn>
        <Btn act="guess-field" sel={guess === 'field'} onClick={() => answer('field')}>Check field side (fuse, wire, COM, lamp)</Btn>
        <Btn act="guess-ok" sel={guess === 'ok'} onClick={() => answer('ok')}>Nothing wrong</Btn>
      </div>
      {guess && <Msg tone={guess === cur.correctSide ? 'ok' : 'warn'}><strong>{guess === cur.correctSide ? 'Correct. ' : 'Not quite. '}</strong>{cur.explain}</Msg>}
    </div>
  );
}
