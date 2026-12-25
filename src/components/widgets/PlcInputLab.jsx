// Interactive PLC input widgets for Lesson 9 (pure logic in src/engine/plcInputs.js).
import React, { useState } from 'react';
import {
  PLC_RACK_MODULES, SCAN_STEPS, stepScan, DISCRETE_DEVICES, evalDiscreteSignal,
  evalInputCircuit, evalSinkSource, INPUT_POINTS, TROUBLESHOOT_CASES, evalSafetyStop,
} from '../../engine/plcInputs.js';
import '../../lab9.css';
import { useEmit } from './common.jsx';

const AMBER = '#ffb020';
const CYAN = '#38bdf8';
const GREEN = '#25e07c';
const RED = '#ff4d5e';
const OFF = '#3a4a68';
const TXT = '#e6edf7';
const BROWN = '#c27838';
const BLUE = '#3b82f6';
const BLACK_WIRE = '#94a3b8';

export function PlcBench({ w }) {
  const mode = (w && w.mode) || 'compare';
  const { emit } = useEmit();

  // mode: compare (hardwired relays vs PLC)
  const [arch, setArch] = useState('relay');
  const [rule, setRule] = useState('start-stop');

  // mode: rack
  const [modId, setModId] = useState('psu');

  // mode: discrete
  const [devId, setDevId] = useState('start');
  const [actuated, setActuated] = useState(false);

  // mode: safety
  const [safetyMode, setSafetyMode] = useState('hardwired');
  const [estop, setEstop] = useState(false);
  const [cpuFrozen, setCpuFrozen] = useState(false);

  if (mode === 'compare') {
    const pickArch = (a) => { setArch(a); emit('arch-' + a); };
    const changeRule = () => {
      const next = rule === 'start-stop' ? 'add-interlock' : 'start-stop';
      setRule(next);
      emit('change-rule');
    };
    return (
      <div className="plc9">
        <div className="plc9-row">
          <button type="button" data-act="arch-relay" className={'plc9-btn' + (arch === 'relay' ? ' sel' : '')} onClick={() => pickArch('relay')}>Hardwired Relay Panel</button>
          <button type="button" data-act="arch-plc" className={'plc9-btn' + (arch === 'plc' ? ' sel' : '')} onClick={() => pickArch('plc')}>PLC Panel</button>
          <button type="button" data-act="change-rule" className="plc9-btn" onClick={changeRule}>
            {rule === 'start-stop' ? 'Add a door interlock rule' : 'Reset to basic Start/Stop'}
          </button>
        </div>
        <div className="plc9-grid">
          <div className="plc9-card sel">
            <strong>{arch === 'relay' ? 'Hardwired Relay Logic' : 'PLC Software Logic'}</strong>
            <p className="muted" style={{ margin: '6px 0 0' }}>
              {arch === 'relay'
                ? (rule === 'start-stop'
                  ? 'Uses 2 control relays and 10 panel wires to hold a motor starter.'
                  : 'Adding a door interlock means shutting down power, adding a relay socket, and pulling 6 new wires!')
                : (rule === 'start-stop'
                  ? 'Pushbuttons and sensors land once on the PLC input card. Logic lives in the CPU program.'
                  : 'Adding a door interlock needs 1 input wire for the switch and 1 quick program edit — zero relay rewiring!')}
            </p>
          </div>
          <div className="plc9-card">
            <div className="plc9-mono"><strong>Rule:</strong> {rule === 'start-stop' ? 'Basic Start / Stop' : 'Start / Stop + Guard Door Interlock'}</div>
            <div className="plc9-mono" style={{ marginTop: 6 }}>
              <strong>Panel rewiring needed:</strong>{' '}
              <span style={{ color: arch === 'relay' && rule === 'add-interlock' ? AMBER : GREEN }}>
                {arch === 'relay' ? (rule === 'add-interlock' ? 'High (6+ panel wires)' : 'Medium') : 'Minimal (edit program)'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'rack') {
    const cur = PLC_RACK_MODULES.find((m) => m.id === modId) || PLC_RACK_MODULES[0];
    const pick = (id) => { setModId(id); emit('mod-' + id); };
    return (
      <div className="plc9">
        <div className="plc9-rack">
          {PLC_RACK_MODULES.map((m) => (
            <button key={m.id} type="button" data-act={'mod-' + m.id} className={'plc9-mod' + (modId === m.id ? ' sel' : '')} onClick={() => pick(m.id)}>
              <span className="plc9-slot">{m.slot}</span>
              <span className="plc9-tag">{m.tag}</span>
              <span>{m.name}</span>
            </button>
          ))}
        </div>
        <div className="plc9-card sel">
          <div><strong>{cur.tag} — {cur.name}</strong> <span className="plc9-mono muted">({cur.slot})</span></div>
          <div className="plc9-mono" style={{ marginTop: 4, color: AMBER }}>Power / Signal: {cur.voltage}</div>
          <p style={{ margin: '6px 0 4px' }}><strong>Job:</strong> {cur.role}</p>
          <p className="muted" style={{ margin: 0 }}><strong>If missing or off:</strong> {cur.ifMissing}</p>
        </div>
      </div>
    );
  }

  if (mode === 'discrete') {
    const dev = DISCRETE_DEVICES.find((d) => d.id === devId) || DISCRETE_DEVICES[0];
    const closed = dev.restClosed ? !actuated : actuated;
    const res = evalDiscreteSignal(closed);
    const pickDev = (id) => { setDevId(id); setActuated(false); emit('dev-' + id); };
    const toggle = () => {
      const next = !actuated;
      setActuated(next);
      emit(next ? 'actuate-on' : 'actuate-off');
    };
    return (
      <div className="plc9">
        <div className="plc9-row">
          {DISCRETE_DEVICES.map((d) => (
            <button key={d.id} type="button" data-act={'dev-' + d.id} className={'plc9-btn' + (devId === d.id ? ' sel' : '')} onClick={() => pickDev(d.id)}>
              {d.desig} ({d.tag})
            </button>
          ))}
        </div>
        <div className="plc9-row">
          <button type="button" data-act="actuate" className={'plc9-btn' + (actuated ? ' on' : '')} onClick={toggle}>
            {actuated ? 'Release / Clear ' + dev.desig : 'Press / Trigger ' + dev.desig}
          </button>
          <span className="plc9-mono">
            Voltage: <strong style={{ color: res.volts ? AMBER : CYAN }}>{res.volts} V DC</strong>
          </span>
          <span className="plc9-mono">
            <span className={'plc9-led' + (res.bit ? ' on' : '')} />
            PLC Bit: <strong style={{ color: res.bit ? GREEN : TXT }}>{res.bit} ({res.stateText})</strong>
          </span>
        </div>
        <div className={'plc9-msg' + (res.bit ? ' ok' : '')}>
          <strong>{dev.name}:</strong> {dev.note}
        </div>
      </div>
    );
  }

  // mode: safety
  const res = evalSafetyStop({ mode: safetyMode, estopPressed: estop, cpuFrozen });
  const pickSafety = (m) => { setSafetyMode(m); emit('mode-' + m); };
  const toggleEstop = () => { const n = !estop; setEstop(n); emit(n ? 'estop-press' : 'estop-reset'); };
  const toggleFreeze = () => { const n = !cpuFrozen; setCpuFrozen(n); emit(n ? 'cpu-freeze' : 'cpu-run'); };
  return (
    <div className="plc9">
      <div className="plc9-row">
        <button type="button" data-act="mode-hardwired" className={'plc9-btn' + (safetyMode === 'hardwired' ? ' sel' : '')} onClick={() => pickSafety('hardwired')}>Hardwired Safety Relay</button>
        <button type="button" data-act="mode-plc-only" className={'plc9-btn' + (safetyMode === 'plc-only' ? ' sel' : '')} onClick={() => pickSafety('plc-only')}>PLC Input Only (Unsafe!)</button>
      </div>
      <div className="plc9-row">
        <button type="button" data-act="estop" className={'plc9-btn' + (estop ? ' danger' : '')} onClick={toggleEstop}>
          {estop ? 'Reset E-stop (S0)' : 'Press Red E-stop (S0)'}
        </button>
        <button type="button" data-act="freeze" className={'plc9-btn' + (cpuFrozen ? ' danger' : '')} onClick={toggleFreeze}>
          {cpuFrozen ? 'Unfreeze PLC CPU' : 'Simulate Frozen PLC CPU'}
        </button>
        <span className="plc9-mono">
          <span className={'plc9-led' + (res.motorPower ? (estop ? ' err' : ' on') : '')} />
          Motor Power: <strong>{res.motorPower ? 'ENERGIZED' : 'DROPPED (OFF)'}</strong>
        </span>
      </div>
      <div className={'plc9-msg ' + (res.safe ? 'ok' : (estop && cpuFrozen ? 'err' : 'warn'))}>{res.message}</div>
    </div>
  );
}

export function ScanBench({ w }) {
  const { emit } = useEmit();
  const [st, setSt] = useState({ step: 2, fieldPressed: false, inputBit: 0, logicOut: 0, outputOn: false, scans: 0 });

  const toggleBtn = () => {
    const next = !st.fieldPressed;
    setSt((s) => ({ ...s, fieldPressed: next }));
    emit(next ? 'btn-on' : 'btn-off');
  };

  const advance = () => {
    const next = stepScan(st);
    setSt(next);
    emit('step-' + SCAN_STEPS[next.step].id);
  };

  return (
    <div className="plc9">
      <div className="plc9-row">
        <button type="button" data-act="btn" className={'plc9-btn' + (st.fieldPressed ? ' on' : '')} onClick={toggleBtn}>
          {st.fieldPressed ? 'START_PB (S1): HELD (+24 V)' : 'Press START_PB (S1)'}
        </button>
        <button type="button" data-act="step" className="plc9-btn sel" onClick={advance}>
          Next Scan Step →
        </button>
        <span className="plc9-mono muted">Completed scans: {st.scans}</span>
      </div>
      <div className="plc9-steps">
        {SCAN_STEPS.map((s, idx) => (
          <div key={s.id} className={'plc9-step' + (st.step === idx ? ' active' : '')}>
            <strong>{s.label}</strong>
            <p className="muted" style={{ margin: '4px 0 0' }}>{s.detail}</p>
          </div>
        ))}
      </div>
      <div className="plc9-grid">
        <div className="plc9-card">
          <div className="plc9-mono">Input table (START_PB): <strong style={{ color: st.inputBit ? GREEN : TXT }}>{st.inputBit}</strong></div>
        </div>
        <div className="plc9-card">
          <div className="plc9-mono">Program result (RUN_LAMP): <strong style={{ color: st.logicOut ? GREEN : TXT }}>{st.logicOut}</strong></div>
        </div>
        <div className="plc9-card">
          <div className="plc9-mono">
            <span className={'plc9-led' + (st.outputOn ? ' on' : '')} />
            Physical Lamp H1: <strong>{st.outputOn ? 'ON' : 'OFF'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InputWireBench({ w }) {
  const mode = (w && w.mode) || 'inside';
  const { emit } = useEmit();

  const [sw, setSw] = useState(false);
  const [comOk, setComOk] = useState(true);
  const [noBroken, setNoBroken] = useState(false);
  const [ncBroken, setNcBroken] = useState(false);
  const [startHeld, setStartHeld] = useState(false);
  const [stopHeld, setStopHeld] = useState(false);

  if (mode === 'cutwire') {
    const noRes = evalInputCircuit({ supplyOn: true, switchClosed: startHeld, comConnected: true, wireBroken: noBroken, contactType: 'NO' });
    const ncRes = evalInputCircuit({ supplyOn: true, switchClosed: !stopHeld, comConnected: true, wireBroken: ncBroken, contactType: 'NC' });
    return (
      <div className="plc9">
        <div className="plc9-grid">
          <div className={'plc9-card' + (noBroken ? ' warn' : '')}>
            <strong>NO Start Button (START_PB / S1)</strong>
            <div className="plc9-row" style={{ marginTop: 8 }}>
              <button type="button" data-act="no-press" className={'plc9-btn' + (startHeld ? ' on' : '')} onClick={() => { setStartHeld(!startHeld); emit('no-press'); }}>
                {startHeld ? 'Release S1' : 'Press S1'}
              </button>
              <button type="button" data-act="no-cut" className={'plc9-btn' + (noBroken ? ' danger' : '')} onClick={() => { setNoBroken(!noBroken); emit(noBroken ? 'no-fix' : 'no-cut'); }}>
                {noBroken ? 'Repair wire' : 'Cut wire'}
              </button>
            </div>
            <div className="plc9-mono" style={{ marginTop: 8 }}>
              <span className={'plc9-led' + (noRes.ledOn ? ' on' : '')} />
              LED 0: <strong>{noRes.ledOn ? 'ON (1)' : 'OFF (0)'}</strong>
            </div>
            <p className="muted" style={{ margin: '6px 0 0', fontSize: 12 }}>{noRes.message}</p>
          </div>
          <div className={'plc9-card' + (ncBroken ? ' err' : (ncRes.ledOn ? ' ok' : ''))}>
            <strong>NC Stop Button (STOP_PB / S2)</strong>
            <div className="plc9-row" style={{ marginTop: 8 }}>
              <button type="button" data-act="nc-press" className={'plc9-btn' + (stopHeld ? ' danger' : '')} onClick={() => { setStopHeld(!stopHeld); emit('nc-press'); }}>
                {stopHeld ? 'Release S2' : 'Press S2'}
              </button>
              <button type="button" data-act="nc-cut" className={'plc9-btn' + (ncBroken ? ' danger' : '')} onClick={() => { setNcBroken(!ncBroken); emit(ncBroken ? 'nc-fix' : 'nc-cut'); }}>
                {ncBroken ? 'Repair wire' : 'Cut wire'}
              </button>
            </div>
            <div className="plc9-mono" style={{ marginTop: 8 }}>
              <span className={'plc9-led' + (ncRes.ledOn ? ' on' : (ncBroken ? ' err' : ''))} />
              LED 1: <strong>{ncRes.ledOn ? 'ON (1 = OK to run)' : 'OFF (0 = STOP!)'}</strong>
            </div>
            <p className="muted" style={{ margin: '6px 0 0', fontSize: 12 }}>{ncRes.message}</p>
          </div>
        </div>
      </div>
    );
  }

  const res = evalInputCircuit({ supplyOn: true, switchClosed: sw, comConnected: mode === 'pb' ? comOk : true, wireBroken: false, contactType: 'NO' });
  const toggleSw = () => { const n = !sw; setSw(n); emit(n ? 'sw-on' : 'sw-off'); };
  const toggleCom = () => { const n = !comOk; setComOk(n); emit(n ? 'com-on' : 'com-off'); };

  return (
    <div className="plc9">
      <div className="plc9-row">
        <button type="button" data-act="sw" className={'plc9-btn' + (sw ? ' on' : '')} onClick={toggleSw}>
          {sw ? 'Release S1 (START_PB)' : 'Press S1 (START_PB)'}
        </button>
        {mode === 'pb' && (
          <button type="button" data-act="com" className={'plc9-btn' + (!comOk ? ' danger' : '')} onClick={toggleCom}>
            {comOk ? 'Disconnect COM (0 V return)' : 'Reconnect COM to 0 V bus X2'}
          </button>
        )}
      </div>
      <svg className="plc9-svg" viewBox="0 0 540 165" role="img" aria-label="PLC discrete input wiring diagram">
        <text x="16" y="24" fill={AMBER} fontSize="12" fontFamily="monospace">+24V (G1 → F1)</text>
        <line x1="20" y1="44" x2="120" y2="44" stroke={AMBER} strokeWidth="3" />
        {/* Switch S1 */}
        <circle cx="120" cy="44" r="4" fill={AMBER} />
        <line x1="120" y1="44" x2={sw ? '168' : '162'} y2={sw ? '44' : '24'} stroke={sw ? GREEN : AMBER} strokeWidth="3" />
        <circle cx="168" cy="44" r="4" fill={sw ? GREEN : OFF} />
        <text x="118" y="66" fill={TXT} fontSize="11" fontFamily="monospace">S1 (START_PB)</text>
        {/* Wire to X1:1 and I0 */}
        <line x1="168" y1="44" x2="265" y2="44" stroke={sw ? (res.currentFlow ? GREEN : AMBER) : OFF} strokeWidth="3" />
        <circle cx="215" cy="44" r="5" fill="#111826" stroke={TXT} strokeWidth="2" />
        <text x="202" y="66" fill={TXT} fontSize="10" fontFamily="monospace">X1:1</text>
        {/* Input module box */}
        <rect x="265" y="16" width="255" height="132" rx="8" fill="#111826" stroke={res.ledOn ? GREEN : '#1f2b41'} strokeWidth="2" />
        <text x="278" y="34" fill={TXT} fontSize="11" fontFamily="monospace">PLC Input Card (Slot 1)</text>
        <text x="273" y="50" fill={TXT} fontSize="11" fontFamily="monospace">I0</text>
        {/* Resistor + LED + Opto */}
        <line x1="292" y1="44" x2="345" y2="44" stroke={res.currentFlow ? GREEN : OFF} strokeWidth="2.5" />
        <rect x="305" y="37" width="28" height="14" fill="#0e1420" stroke={TXT} strokeWidth="1.5" />
        <circle cx="362" cy="44" r="9" fill={res.ledOn ? GREEN : '#1f2b41'} stroke={TXT} strokeWidth="1.5" />
        <text x="348" y="68" fill={res.ledOn ? GREEN : '#8796b2'} fontSize="10" fontFamily="monospace">LED 0</text>
        {/* Optical barrier */}
        <line x1="406" y1="28" x2="406" y2="128" stroke={CYAN} strokeDasharray="4 4" strokeWidth="1.5" />
        <text x="390" y="140" fill={CYAN} fontSize="10" fontFamily="monospace">Opto barrier</text>
        {/* CPU side */}
        <rect x="424" y="42" width="82" height="58" rx="6" fill="#0e1420" stroke={res.optoOn ? GREEN : '#1f2b41'} strokeWidth="1.5" />
        <text x="434" y="63" fill={TXT} fontSize="11" fontFamily="monospace">5 V CPU</text>
        <text x="434" y="84" fill={res.plcBit ? GREEN : '#8796b2'} fontSize="13" fontFamily="monospace">Bit = {res.plcBit}</text>
        {/* Return through COM to 0V */}
        <line x1="362" y1="53" x2="362" y2="112" stroke={res.currentFlow ? CYAN : OFF} strokeWidth="2.5" />
        <line x1="362" y1="112" x2="265" y2="112" stroke={res.currentFlow ? CYAN : OFF} strokeWidth="2.5" />
        <text x="273" y="106" fill={CYAN} fontSize="11" fontFamily="monospace">COM</text>
        <line x1="265" y1="112" x2={comOk || mode !== 'pb' ? '20' : '160'} y2="112" stroke={comOk || mode !== 'pb' ? CYAN : RED} strokeWidth="3" strokeDasharray={comOk || mode !== 'pb' ? '' : '6 4'} />
        <text x="16" y="132" fill={CYAN} fontSize="12" fontFamily="monospace">0V Common Bus (X2 → G1 -V)</text>
      </svg>
      <div className={'plc9-msg ' + (res.ledOn ? 'ok' : (res.fault ? 'err' : ''))}>{res.message}</div>
    </div>
  );
}

export function SinkSourceBench({ w }) {
  const mode = (w && w.mode) || 'match';
  const { emit } = useEmit();

  const [sensorType, setSensorType] = useState('pnp');
  const [comTie, setComTie] = useState('0v');
  const [target, setTarget] = useState(false);
  const [blueOpen, setBlueOpen] = useState(false);
  const [swapped, setSwapped] = useState(false);

  const res = evalSinkSource({
    sensorType: mode === 'sensor3' ? 'pnp' : sensorType,
    comTie: mode === 'sensor3' ? '0v' : comTie,
    targetPresent: target,
    blueOpen: mode === 'sensor3' ? blueOpen : false,
    swappedPower: mode === 'sensor3' ? swapped : false,
  });

  if (mode === 'sensor3') {
    return (
      <div className="plc9">
        <div className="plc9-row">
          <button type="button" data-act="target" className={'plc9-btn' + (target ? ' on' : '')} onClick={() => { const n = !target; setTarget(n); emit(n ? 'target-on' : 'target-off'); }}>
            {target ? 'Remove metal part from B1' : 'Place metal part in front of B1'}
          </button>
          <button type="button" data-act="blue" className={'plc9-btn' + (blueOpen ? ' danger' : '')} onClick={() => { const n = !blueOpen; setBlueOpen(n); emit(n ? 'blue-open' : 'blue-fix'); }}>
            {blueOpen ? 'Reconnect Blue (0 V)' : 'Disconnect Blue (0 V)'}
          </button>
          <button type="button" data-act="swap" className={'plc9-btn' + (swapped ? ' danger' : '')} onClick={() => { const n = !swapped; setSwapped(n); emit(n ? 'swap-on' : 'swap-fix'); }}>
            {swapped ? 'Fix Brown/Blue Polarity' : 'Swap Brown & Blue'}
          </button>
        </div>
        <div className="plc9-grid">
          <div className="plc9-card" style={{ borderColor: BROWN }}>
            <strong style={{ color: BROWN }}>Brown wire (+24 V)</strong>
            <div className="muted">Powers the sensor from +24 V rail (via F1).</div>
          </div>
          <div className="plc9-card" style={{ borderColor: BLUE }}>
            <strong style={{ color: BLUE }}>Blue wire (0 V)</strong>
            <div className="muted">Returns sensor power to 0 V common bus X2.</div>
          </div>
          <div className="plc9-card" style={{ borderColor: BLACK_WIRE }}>
            <strong style={{ color: TXT }}>Black wire (Signal output)</strong>
            <div className="muted">Lands on PLC input terminal (Input card slot 1, point 0).</div>
          </div>
        </div>
        <div className={'plc9-msg ' + (res.ledOn ? 'ok' : (res.status === 'fault' ? 'err' : ''))}>
          <span className={'plc9-led' + (res.ledOn ? ' on' : (res.status === 'fault' ? ' err' : ''))} />
          <strong>LED 0: {res.ledOn ? 'ON (Bit 1)' : 'OFF (Bit 0)'}</strong> — {res.message}
        </div>
      </div>
    );
  }

  return (
    <div className="plc9">
      <div className="plc9-row">
        <span className="plc9-mono muted">Sensor B1:</span>
        <button type="button" data-act="sens-pnp" className={'plc9-btn' + (sensorType === 'pnp' ? ' sel' : '')} onClick={() => { setSensorType('pnp'); emit('sens-pnp'); }}>PNP (Sourcing)</button>
        <button type="button" data-act="sens-npn" className={'plc9-btn' + (sensorType === 'npn' ? ' sel' : '')} onClick={() => { setSensorType('npn'); emit('sens-npn'); }}>NPN (Sinking)</button>
      </div>
      <div className="plc9-row">
        <span className="plc9-mono muted">PLC COM tied to:</span>
        <button type="button" data-act="com-0v" className={'plc9-btn' + (comTie === '0v' ? ' sel' : '')} onClick={() => { setComTie('0v'); emit('com-0v'); }}>0 V (Sinking Input)</button>
        <button type="button" data-act="com-24v" className={'plc9-btn' + (comTie === '24v' ? ' sel' : '')} onClick={() => { setComTie('24v'); emit('com-24v'); }}>+24 V (Sourcing Input)</button>
      </div>
      <div className="plc9-row">
        <button type="button" data-act="target" className={'plc9-btn' + (target ? ' on' : '')} onClick={() => { const n = !target; setTarget(n); emit(n ? 'target-on' : 'target-off'); }}>
          {target ? 'Clear target' : 'Trigger sensor B1'}
        </button>
        <span className="plc9-mono">
          <span className={'plc9-led' + (res.ledOn ? ' on' : (!res.compatible ? ' amb' : ''))} />
          Pairing: <strong>{res.compatible ? 'MATCHED' : 'MISMATCH'}</strong> | Bit: <strong>{res.plcBit}</strong>
        </span>
      </div>
      <div className={'plc9-msg ' + (res.ledOn ? 'ok' : (!res.compatible ? 'warn' : ''))}>{res.message}</div>
    </div>
  );
}

export function InputDiagBench({ w }) {
  const mode = (w && w.mode) || 'address';
  const { emit } = useEmit();

  // mode: address
  const [ptIdx, setPtIdx] = useState(0);
  const [activePts, setActivePts] = useState({ 0: false, 1: true, 2: false, 3: false });

  // mode: troubleshoot
  const [caseIdx, setCaseIdx] = useState(0);
  const [guess, setGuess] = useState(null);

  if (mode === 'troubleshoot') {
    const cur = TROUBLESHOOT_CASES[caseIdx] || TROUBLESHOOT_CASES[0];
    const pickCase = (i) => { setCaseIdx(i); setGuess(null); emit('case-' + TROUBLESHOOT_CASES[i].id); };
    const answer = (side) => {
      setGuess(side);
      if (side === cur.correctSide) emit('solve-' + cur.id);
      else emit('miss');
    };
    const right = guess === cur.correctSide;
    return (
      <div className="plc9">
        <div className="plc9-row">
          {TROUBLESHOOT_CASES.map((c, i) => (
            <button key={c.id} type="button" data-act={'case-' + c.id} className={'plc9-btn' + (caseIdx === i ? ' sel' : '')} onClick={() => pickCase(i)}>
              Case {i + 1}
            </button>
          ))}
        </div>
        <div className="plc9-card sel">
          <div>
            <span className={'plc9-led' + (cur.ledOn ? ' on' : '')} />
            <strong>{cur.title}</strong>
          </div>
          <p style={{ margin: '6px 0 0' }}>{cur.clue}</p>
        </div>
        <div className="plc9-row">
          <button type="button" data-act="guess-field" className={'plc9-btn' + (guess === 'field' ? (right ? ' on' : ' danger') : '')} onClick={() => answer('field')}>
            Fault is in Field Wiring / Power / COM
          </button>
          <button type="button" data-act="guess-plc" className={'plc9-btn' + (guess === 'plc' ? (right ? ' on' : ' danger') : '')} onClick={() => answer('plc')}>
            Field Input OK — Check PLC Mode / Program / Outputs
          </button>
        </div>
        {guess && (
          <div className={'plc9-msg ' + (right ? 'ok' : 'err')}>
            <strong>{right ? 'Correct! ' : 'Try again: '}</strong>{cur.explain}
          </div>
        )}
      </div>
    );
  }

  const cur = INPUT_POINTS[ptIdx] || INPUT_POINTS[0];
  const togglePt = (pt) => {
    setPtIdx(pt);
    setActivePts((prev) => ({ ...prev, [pt]: !prev[pt] }));
    emit('pt-' + pt);
  };
  return (
    <div className="plc9">
      <div className="plc9-grid">
        {INPUT_POINTS.map((p) => {
          const on = !!activePts[p.point];
          return (
            <div key={p.point} className={'plc9-card' + (ptIdx === p.point ? ' sel' : '')}>
              <div className="plc9-row" style={{ justifyContent: 'space-between' }}>
                <strong className="plc9-mono">{p.tag}</strong>
                <span className="plc9-mono muted">{p.terminal}</span>
              </div>
              <div className="plc9-mono muted" style={{ fontSize: 11, marginTop: 4 }}>{p.address}</div>
              <div style={{ fontSize: 12, margin: '4px 0 8px' }}>{p.desig}: {p.device}</div>
              <button type="button" data-act={'pt-' + p.point} className={'plc9-btn' + (on ? ' on' : '')} onClick={() => togglePt(p.point)}>
                <span className={'plc9-led' + (on ? ' on' : '')} />
                {on ? '1 (ON)' : '0 (OFF)'}
              </button>
            </div>
          );
        })}
      </div>
      <div className="plc9-msg">
        <strong>Selected:</strong> <span className="plc9-mono">{cur.address}</span> → tag <span className="plc9-mono">{cur.tag}</span>.{' '}
        <span className="muted">Some brands write this as {cur.brandEx}.</span>
      </div>
    </div>
  );
}
