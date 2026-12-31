// Data-driven sensor widgets. Pure logic: src/engine/sensors.js.
// Device tags and wire identifiers come from the widget config.
import React, { useId, useState } from 'react';
import { TARGETS, SENSING, detectTarget, sensorWireNumbers, CABLE_WIRES, sensorCircuit, SENSOR_FAULTS, evalSensorSafety } from '../../engine/sensors.js';
import { COLORS as C } from '../../content/palette.js';
import { useEmit } from './common.jsx';
import '../../lab11.css';

const Btn = ({ act, sel, fault, onClick, children }) => (
  <button type="button" data-act={act} aria-pressed={!!sel} className={'sn-btn' + (sel ? ' sel' : '') + (fault ? ' fault' : '')} onClick={onClick}>{children}</button>
);
const Txt = ({ x, y, children, fill = C.text, size = 13, anchor = 'middle' }) => (
  <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor}>{children}</text>
);
const Led = ({ on, children }) => <p><span className={'sn-led' + (on ? ' on' : '')} aria-hidden="true" />{children}</p>;
const Msg = ({ r, children }) => (
  <div className={'sn-msg' + (r === 'on' ? ' ok' : r === 'fault' ? ' err' : r === 'warn' ? ' warn' : '')} role="status">{children}</div>
);

// Real cable colours are used only in the physical cable illustrations.
const CABLE = { brown: '#a8673b', blue: '#3b82f6', black: '#111111', white: '#eeeeee' };

export function SensorDetect({ w }) {
  const { emit } = useEmit();
  const mode = w.mode || 'inductive';
  const type = mode === 'range' ? 'inductive' : mode;
  const spec = SENSING[type] || SENSING.inductive;
  const targetIds = w.targets || Object.keys(TARGETS);
  const initial = { target: w.startTarget || targetIds[0], present: false, distance: spec.start, dirty: false, misaligned: false };
  const [s, setS] = useState(initial);
  const sliderId = useId();
  const generic = mode === 'intro';
  const tag = w.desig || 'B1';
  const second = w.secondDesig || 'B2';

  const result = (st) => {
    if (generic) return { detected: st.present, range: 0, fault: false, reason: st.present ? 'The sensor detects the part and sends an ON signal to the controller.' : 'No part is present. The controller receives an OFF signal.' };
    return detectTarget({ type, ...st });
  };
  const update = (patch) => {
    const n = { ...s, ...patch };
    const r = result(n);
    setS(n);
    if (patch.target) emit('target-' + patch.target);
    if (patch.present === true) emit('present');
    if (patch.present === false) emit('absent');
    if (r.detected && !r.fault) emit('detected');
    if (n.present && !r.detected) emit('missed');
    if (n.present && !r.detected && !TARGETS[n.target].metal) emit('nonmetal');
    if (n.present && n.distance > spec.start) emit('moved');
    if (n.dirty) emit('dirty');
    if (n.misaligned) emit('misaligned');
    if (r.fault) emit('false-detection');
  };
  const r = result(s);
  const optical = !generic && type !== 'inductive';
  const far = type === 'throughbeam' || type === 'retro';
  const targetX = far
    ? 206
    : 126 + (s.distance / spec.max) * 220;
  const beamEnd = 376;
  const blocked = s.present && TARGETS[s.target].opaque && far;
  const lightColor = r.fault ? C.amber : '#e6edf7';

  return (
    <div className="sn">
      <svg className="sn-svg" viewBox="0 0 440 210" role="img" aria-label={(generic ? 'Generic sensor' : spec.label + ' sensor') + ': ' + (r.detected ? 'target detected' : 'no target detected')}>
        <rect x="24" y="66" width="78" height="78" rx="6" fill={C.panel} stroke={r.detected && !r.fault ? C.green : C.muted} strokeWidth="2" />
        <Txt x={63} y={98}>{tag}</Txt>
        <circle cx="63" cy="122" r="7" fill={r.detected ? (r.fault ? C.amber : C.green) : C.wireOff} />
        <Txt x={63} y={168} size={12} fill={C.muted}>{type === 'throughbeam' ? 'Emitter' : 'Sensor'}</Txt>

        {generic || type === 'inductive' ? (
          <>
            {!generic && [0, 1, 2].map((i) => (
              <path key={i} d={'M ' + (112 + i * 17) + ' ' + (78 - i * 3) + ' Q ' + (128 + i * 23) + ' 105 ' + (112 + i * 17) + ' ' + (132 + i * 3)} fill="none" stroke={C.cyan} strokeWidth="2" opacity={0.8 - i * 0.2} />
            ))}
          </>
        ) : (
          <>
            <line x1="102" y1="96" x2={blocked ? targetX : (far ? beamEnd : (s.present ? targetX : 400))} y2={s.misaligned ? 48 : 96} stroke={r.fault ? C.amber : C.muted} strokeWidth="2" strokeDasharray="6 4" />
            {type !== 'throughbeam' && <line x1={far ? beamEnd : (s.present ? targetX : 400)} y1="116" x2={blocked ? targetX + 38 : 102} y2="116" stroke={blocked ? C.wireOff : r.detected && !r.fault ? C.green : lightColor} strokeWidth="2" strokeDasharray="6 4" opacity={type === 'diffuse' && (!s.present || !r.detected) ? 0 : 1} />}
            {type === 'throughbeam' && blocked && <line x1={targetX + 38} y1="96" x2={beamEnd} y2="96" stroke={C.wireOff} strokeWidth="2" strokeDasharray="3 5" />}
          </>
        )}

        {far && (
          <>
            {type === 'throughbeam' ? (
              <>
                <rect x="376" y="66" width="54" height="78" rx="6" fill={C.panel} stroke={C.muted} strokeWidth="2" />
                <Txt x={403} y={109}>{second}</Txt>
              </>
            ) : (
              <>
                <rect x="390" y="72" width="22" height="66" rx="2" fill={C.panel} stroke={C.text} strokeWidth="2" />
                <path d="M394 84 L408 76 M394 102 L408 90 M394 120 L408 106 M394 134 L408 122" stroke={C.muted} />
              </>
            )}
            <Txt x={type === 'throughbeam' ? 400 : 397} y={168} size={12} fill={C.muted}>{type === 'throughbeam' ? 'Receiver' : 'Reflector'}</Txt>
          </>
        )}

        {s.present && (
          <g>
            <rect x={targetX} y="70" width="38" height="70" rx="3"
              fill={s.target === 'black' ? '#050505' : s.target === 'glass' ? 'rgba(148,163,184,0.12)' : s.target === 'cardboard' ? '#b59a72' : '#9aa7bd'}
              stroke={C.text} strokeWidth="1.5" />
            <Txt x={Math.min(380, Math.max(80, targetX + 19))} y={52} size={12}>{TARGETS[s.target].label}</Txt>
          </g>
        )}
        {!s.present && <Txt x={220} y={52} fill={C.muted} size={12}>No target present</Txt>}
        <path d="M20 182 H420" stroke={C.line} strokeWidth="3" />
        <Txt x={220} y={203} size={13} fill={r.fault ? C.amber : r.detected ? C.green : C.muted}>
          {r.fault ? 'False detection' : r.detected ? 'Target detected' : 'No target detected'}
        </Txt>
      </svg>

      <div className="sn-row">
        <Btn act="present" sel={s.present} onClick={() => update({ present: !s.present })}>{s.present ? 'Remove target' : 'Place target'}</Btn>
      </div>
      {!generic && (
        <div className="sn-row" aria-label="Target material">
          {targetIds.map((id) => <Btn key={id} act={'target-' + id} sel={s.target === id} onClick={() => update({ target: id, present: true })}>{TARGETS[id].label}</Btn>)}
        </div>
      )}
      {(mode === 'range' || mode === 'diffuse') && (
        <div className="sn-label">
          <label htmlFor={sliderId}>Distance from sensor (example): <strong>{s.distance} mm</strong></label>
          <input id={sliderId} type="range" data-act="distance" min="1" max={spec.max} step={spec.step === 10 ? 1 : spec.step} value={s.distance}
            onChange={(e) => update({ distance: Number(e.target.value), present: true })} />
          <div className="sn-row">
            <Btn act="near" onClick={() => update({ distance: spec.start, present: true })}>Move close</Btn>
            <Btn act="far" onClick={() => update({ distance: spec.max, present: true })}>Move far away</Btn>
          </div>
        </div>
      )}
      {optical && (
        <div className="sn-row">
          <Btn act="dirty" fault={s.dirty} onClick={() => update({ dirty: !s.dirty })}>{s.dirty ? 'Clean the lens' : 'Dirty the lens'}</Btn>
          {far && <Btn act="align" fault={s.misaligned} onClick={() => update({ misaligned: !s.misaligned })}>{s.misaligned ? 'Realign the beam' : 'Knock out of alignment'}</Btn>}
        </div>
      )}
      <Msg r={r.fault ? 'warn' : r.detected ? 'on' : 'off'}>
        {r.reason}
        {!generic && type !== 'throughbeam' && type !== 'retro' && r.range > 0 && s.present && <> Example limit for this target: {r.range} mm.</>}
      </Msg>
    </div>
  );
}

function Wire({ d, color, cut = false, cutAt, width = 3 }) {
  return (
    <g>
      <path d={d} fill="none" stroke={cut ? C.red : color} strokeWidth={width} strokeDasharray={cut ? '5 5' : undefined} />
      {cut && cutAt && <path d={'M' + (cutAt[0] - 5) + ' ' + (cutAt[1] - 5) + 'l10 10m0 -10l-10 10'} stroke={C.red} strokeWidth="2.5" />}
    </g>
  );
}

export function SensorCircuitSvg({ w = {}, r, s }) {
  const stage = w.stage || 'full';
  const showFuse = stage !== 'supply';
  const showPlc = stage === 'full';
  const tag = w.desig || 'B1';
  const supply = w.supplyDesig || 'G1';
  const fuse = w.fuseDesig || 'F1';
  const term = w.terminal || 'X1:1';
  const plc = w.plcDesig || 'A1';
  const n = sensorWireNumbers(w.wireStart || 1);
  const feed = showFuse ? n.feed : '+24V';
  const signalColor = r.inputOn ? C.green : C.wireOff;
  const feedColor = s.supplyOn && s.fuseOk ? C.amber : C.wireOff;
  const sourceColor = s.supplyOn ? C.amber : C.wireOff;
  const com24 = r.com === '24v';
  const kind = s.kind || 'pnp';

  return (
    <svg className="sn-svg" viewBox="0 0 440 292" role="img" aria-label={'Sensor wiring diagram. ' + r.message}>
      {/* Supply */}
      <rect x="10" y="104" width="60" height="112" rx="6" fill={C.panel} stroke={C.muted} strokeWidth="2" />
      <Txt x={40} y={153}>{supply}</Txt>
      <Txt x={40} y={172} size={12} fill={C.muted}>24 V</Txt>
      <Txt x={62} y={128} size={12} fill={C.amber} anchor="end">+</Txt>

      {showFuse ? (
        <>
          <Wire d="M70 124 H86 V42 H142" color={sourceColor} />
          <rect x="142" y="35" width="42" height="14" fill={C.panel2} stroke={s.fuseOk ? C.text : C.red} strokeWidth="2" />
          <path d={s.fuseOk ? 'M136 42 H190' : 'M136 42 H156 M170 42 H190'} stroke={s.fuseOk ? C.text : C.red} strokeWidth="2" />
          <Txt x={163} y={25} fill={s.fuseOk ? C.text : C.red}>{fuse}{s.fuseOk ? '' : ' blown'}</Txt>
          <Txt x={114} y={33} fill={C.amber}>+24V</Txt>
          <Wire d={'M184 42 H208 V106' + (showPlc && com24 ? ' M208 42 H382 V106' : '')} color={feedColor} />
          <Txt x={232} y={33} size={13}>{feed}</Txt>
        </>
      ) : (
        <>
          <Wire d={'M70 124 H86 V42 H208 V106' + (showPlc && com24 ? ' M208 42 H382 V106' : '')} color={sourceColor} />
          <Txt x={146} y={33} fill={C.amber}>+24V</Txt>
        </>
      )}

      {/* Brown supply lead into the sensor */}
      {s.brownOk === false && <Wire d="M208 64 V96" color={C.red} cut cutAt={[208, 80]} />}
      <Txt x={216} y={98} anchor="start" size={12} fill={feedColor === C.wireOff ? C.muted : C.text}>{feed}</Txt>

      {/* 0 V return */}
      <Wire d="M40 216 V270 H420" color={C.cyan} />
      <Wire d="M158 218 V270" color={C.cyan} cut={s.blueOk === false || s.connectorOk === false} cutAt={[158, 244]} />
      <Txt x={76} y={258} fill={C.cyan}>0V</Txt>
      <Txt x={300} y={287} fill={C.cyan}>0V</Txt>

      {/* Sensor */}
      <rect x="112" y="106" width="120" height="112" rx="6" fill={C.panel} stroke={r.powered ? C.muted : C.wireOff} strokeWidth="2" />
      <path d="M132 116 L144 128 L132 140 L120 128 Z" fill="none" stroke={C.text} strokeWidth="1.5" />
      <circle cx="132" cy="128" r="2" fill={C.text} />
      <Txt x={164} y={133}>{tag}</Txt>
      <Txt x={172} y={160} size={13}>{showPlc && w.showType !== false ? (kind === 'pnp' ? 'PNP' : 'NPN') : 'Sensor'}</Txt>
      <circle cx="136" cy="190" r="6" fill={r.outputOn ? C.green : C.wireOff} />
      <Txt x={150} y={195} anchor="start" size={12} fill={C.muted}>{r.powered ? (r.outputOn ? 'Output ON' : 'Output OFF') : 'No power'}</Txt>

      {showPlc && (
        <>
          <Wire d="M232 160 H280 V160 H330" color={signalColor} cut={s.signalOk === false || s.connectorOk === false} cutAt={[256, 160]} />
          <circle cx="282" cy="160" r="6" fill={C.panel2} stroke={C.text} strokeWidth="2" />
          <Txt x={282} y={188} size={12}>{term}</Txt>
          <Txt x={256} y={146} size={13}>{n.signalSensor}</Txt>
          <Txt x={308} y={146} size={13}>{n.signalPlc}</Txt>

          <rect x="330" y="106" width="100" height="112" rx="6" fill={C.panel} stroke={r.inputOn ? C.green : C.muted} strokeWidth="2" />
          <Txt x={380} y={128}>{plc} PLC</Txt>
          <Txt x={380} y={164} size={12}>Input 0</Txt>
          <circle cx="380" cy="180" r="6" fill={r.inputOn ? C.green : C.wireOff} />
          <Txt x={380} y={com24 ? 142 : 207} size={12}>COM</Txt>
          {com24 ? (
            <>
              <circle cx="208" cy="42" r="3.5" fill={feedColor} />
              <Txt x={330} y={33} size={13}>{feed}</Txt>
              {s.comOpen && <Wire d="M382 64 V96" color={C.red} cut cutAt={[382, 80]} />}
            </>
          ) : (
            <Wire d="M382 218 V270" color={C.cyan} cut={s.comOpen} cutAt={[382, 244]} />
          )}
          <Txt x={380} y={96} size={12} fill={com24 ? C.amber : C.muted}>{com24 ? (showFuse ? feed : '+24V') : ''}</Txt>
          {!com24 && <Txt x={400} y={244} size={12} fill={C.cyan}>0V</Txt>}
        </>
      )}
    </svg>
  );
}

function CableSvg({ w, s, selected, connector }) {
  const tag = w.desig || 'B1';
  const ids = connector || w.secondOutput ? ['brown', 'white', 'blue', 'black'] : ['brown', 'blue', 'black'];
  const dest = {
    brown: '+24V' + (w.fuseDesig ? ' via ' + w.fuseDesig : ''),
    white: 'Second output',
    blue: '0V',
    black: (w.terminal || 'X1:1') + ' → PLC input',
  };
  return (
    <svg className="sn-svg" viewBox="0 0 440 230" role="img" aria-label={connector ? 'Illustration of sensor connector pins and cable wires' : 'Illustration of a real sensor cable and its wire colours'}>
      {connector ? (
        <g>
          <circle cx="70" cy="115" r="57" fill={C.panel} stroke={C.muted} strokeWidth="3" />
          <circle cx="70" cy="115" r="47" fill="none" stroke={C.line} strokeWidth="2" />
          {[[51, 96, 1], [89, 96, 2], [89, 134, 3], [51, 134, 4]].map(([x, y, p]) => {
            const id = ids.find((k) => CABLE_WIRES[k].pin === p);
            return (
              <g key={p}>
                <circle cx={x} cy={y} r="15" fill={C.panel2} stroke={selected === id ? C.cyan : C.muted} strokeWidth={selected === id ? 3 : 1.5} />
                <Txt x={x} y={y + 4} size={13}>{p}</Txt>
              </g>
            );
          })}
          <Txt x={70} y={195} size={12} fill={C.muted}>Pin numbers</Txt>
        </g>
      ) : (
        <g>
          <rect x="12" y="78" width="76" height="74" rx="6" fill={C.panel} stroke={C.muted} strokeWidth="2" />
          <Txt x={50} y={120}>{tag}</Txt>
          <path d="M88 115 H128" stroke="#64748b" strokeWidth="22" strokeLinecap="round" />
        </g>
      )}
      {ids.map((id, i) => {
        const y = ids.length === 4 ? 31 + i * 54 : 48 + i * 67;
        const cut = (id === 'brown' && !s.brownOk) || (id === 'blue' && !s.blueOk) || (id === 'black' && !s.signalOk) || !s.connectorOk;
        const x0 = connector ? 130 : 126;
        return (
          <g key={id}>
            <path d={'M' + x0 + ' 115 C ' + (x0 + 28) + ' 115, ' + (x0 + 20) + ' ' + y + ', 190 ' + y + ' H 282'} fill="none" stroke="#8796b2" strokeWidth={selected === id ? 9 : 7} />
            <path d={'M' + x0 + ' 115 C ' + (x0 + 28) + ' 115, ' + (x0 + 20) + ' ' + y + ', 190 ' + y + ' H 282'} fill="none" stroke={CABLE[id]} strokeWidth={selected === id ? 6 : 4} />
            {cut && <>
              <rect x="226" y={y - 8} width="16" height="16" fill={C.panel2} />
              <path d={'M227 ' + (y - 7) + 'l14 14m0 -14l-14 14'} stroke={C.red} strokeWidth="2.5" />
            </>}
            <Txt x={292} y={y - 3} anchor="start" size={13} fill={id === 'brown' && !cut ? '#d6a17c' : C.text}>{connector ? CABLE_WIRES[id].pin + ' · ' : ''}{CABLE_WIRES[id].label}</Txt>
            <Txt x={292} y={y + 14} anchor="start" size={11} fill={C.muted}>{dest[id]}</Txt>
          </g>
        );
      })}
    </svg>
  );
}

function CompareBench({ w }) {
  const { emit } = useEmit();
  const [present, setPresent] = useState(false);
  const [cut, setCut] = useState(false);
  const kind = w.kind || 'pnp';
  const set = (p, c) => {
    setPresent(p); setCut(c);
    if (c) emit('compare-cut');
    else {
      emit(p ? 'compare-present' : 'compare-absent');
      if (cut) emit('compare-repaired');
    }
  };
  return (
    <div className="sn">
      <div className="sn-row">
        <Btn act="target" sel={present} onClick={() => set(!present, cut)}>{present ? 'Remove target' : 'Place target'}</Btn>
        <Btn act="cut" fault={cut} onClick={() => set(present, !cut)}>{cut ? 'Repair both signal wires' : 'Cut both signal wires'}</Btn>
      </div>
      <div className="sn-grid">
        {['NO', 'NC'].map((logic, i) => {
          const r = sensorCircuit({ kind, logic, detected: present, signalOk: !cut });
          const tag = (w.designations || ['B1', 'B2'])[i];
          return (
            <div className="sn-card" key={logic} data-logic={logic} data-input={r.inputOn ? '1' : '0'}>
              <h4>{tag}: {logic === 'NO' ? 'Normally open (NO)' : 'Normally closed (NC)'}</h4>
              <p>{logic === 'NO' ? 'At rest, with no target: output off.' : 'At rest, with no target: output on.'}</p>
              <p>Target: {present ? 'present' : 'absent'}</p>
              <p style={{ color: cut ? C.red : C.text }}>Signal wire: {cut ? 'cut' : 'connected'}</p>
              <Led on={r.inputOn}><strong>PLC input {r.inputOn ? 'ON' : 'OFF'}</strong></Led>
            </div>
          );
        })}
      </div>
      <Msg r={cut ? 'fault' : 'off'}>
        {cut ? 'Both inputs are now off. If the machine normally watches an NC sensor while it is on, losing that signal shows a problem.' : 'Move the target, then cut the signal wires to compare the two sensors.'}
      </Msg>
    </div>
  );
}

export function SensorWire({ w }) {
  const mode = w.mode || 'input';
  const { emit } = useEmit();
  const startKind = w.kind || (mode === 'npn' ? 'npn' : 'pnp');
  const [s, setS] = useState({
    supplyOn: mode === 'supply' ? false : true, fuseOk: true, brownOk: true, blueOk: true,
    connectorOk: true, signalOk: true, detected: false, kind: startKind,
    com: startKind === 'npn' ? '24v' : '0v', comOpen: false, logic: w.logic || 'NO',
  });
  const [selected, setSelected] = useState(null);
  if (mode === 'compare') return <CompareBench w={w} />;

  const update = (patch) => {
    const n = { ...s, ...patch };
    setS(n);
    const r = sensorCircuit(n);
    Object.entries(patch).forEach(([k, v]) => {
      if (k === 'supplyOn') emit(v ? 'supply-on' : 'supply-off');
      if (k === 'fuseOk') emit(v ? 'fuse-good' : 'fuse-blown');
      if (k === 'brownOk' && !v) emit('cut-brown');
      if (k === 'blueOk' && !v) emit('cut-blue');
      if (k === 'signalOk' && !v) emit('cut-signal');
      if (k === 'connectorOk') emit(v ? 'connected' : 'unplugged');
      if (k === 'com') emit('com-' + v);
      if (k === 'comOpen' && v) emit('com-open');
      if (k === 'kind') emit('kind-' + v);
      if (k === 'detected') emit(v ? 'present' : 'absent');
    });
    if (r.inputOn) emit('on-' + n.kind);
    if (r.powered && r.outputOn && !r.matched) emit('mismatch-' + n.kind);
    if (r.powered && patch.com && !r.matched) emit('mismatch-' + n.kind);
  };
  const select = (id) => { setSelected(id); emit('wire-' + id); };
  const r = sensorCircuit(s);
  const isCable = mode === 'cable' || mode === 'connector';
  const wires = mode === 'connector' || w.secondOutput ? ['brown', 'white', 'blue', 'black'] : ['brown', 'blue', 'black'];
  const genericStage = mode === 'supply' ? 'supply' : mode === 'fuse' ? 'fuse' : 'full';

  return (
    <div className="sn" data-input={r.inputOn ? '1' : '0'} data-powered={r.powered ? '1' : '0'}>
      {isCable ? <CableSvg w={w} s={s} selected={selected} connector={mode === 'connector'} /> : <SensorCircuitSvg w={{ ...w, stage: w.stage || genericStage }} r={r} s={s} />}

      {isCable && (
        <div className="sn-row">
          {wires.map((id) => <Btn key={id} act={'wire-' + id} sel={selected === id} onClick={() => select(id)}>{mode === 'connector' ? 'Pin ' + CABLE_WIRES[id].pin : CABLE_WIRES[id].label}</Btn>)}
        </div>
      )}
      {isCable && selected && <div className="sn-card"><strong>{CABLE_WIRES[selected].label}</strong> (pin {CABLE_WIRES[selected].pin}): {CABLE_WIRES[selected].role}.</div>}

      <div className="sn-row">
        {mode === 'supply' && <Btn act="supply" sel={s.supplyOn} onClick={() => update({ supplyOn: !s.supplyOn })}>{s.supplyOn ? 'Turn supply off' : 'Turn supply on'}</Btn>}
        {mode === 'fuse' && <>
          <Btn act="fuse" fault={!s.fuseOk} onClick={() => update({ fuseOk: !s.fuseOk })}>{s.fuseOk ? 'Blow fuse ' + (w.fuseDesig || 'F1') : 'Replace fuse ' + (w.fuseDesig || 'F1')}</Btn>
        </>}
        {mode === 'cable' && <>
          <Btn act="cut-brown" fault={!s.brownOk} onClick={() => update({ brownOk: !s.brownOk })}>{s.brownOk ? 'Cut brown wire' : 'Repair brown wire'}</Btn>
          <Btn act="cut-blue" fault={!s.blueOk} onClick={() => update({ blueOk: !s.blueOk })}>{s.blueOk ? 'Cut blue wire' : 'Repair blue wire'}</Btn>
          <Btn act="cut-black" fault={!s.signalOk} onClick={() => update({ signalOk: !s.signalOk })}>{s.signalOk ? 'Cut black wire' : 'Repair black wire'}</Btn>
        </>}
        {mode === 'connector' && <Btn act="connector" fault={!s.connectorOk} onClick={() => update({ connectorOk: !s.connectorOk })}>{s.connectorOk ? 'Unplug connector' : 'Reconnect connector'}</Btn>}

        {(['pnp', 'npn', 'input'].includes(mode)) && <>
          {(mode === 'npn' || mode === 'input' || w.allowSwap) && <>
            <Btn act="kind-pnp" sel={s.kind === 'pnp'} onClick={() => update({ kind: 'pnp' })}>PNP sensor</Btn>
            <Btn act="kind-npn" sel={s.kind === 'npn'} onClick={() => update({ kind: 'npn' })}>NPN sensor</Btn>
          </>}
        </>}
        <Btn act="target" sel={s.detected} onClick={() => update({ detected: !s.detected })}>{s.detected ? 'Remove target' : 'Place target'}</Btn>
      </div>

      {['pnp', 'npn', 'input'].includes(mode) && (
        <div className="sn-row">
          <Btn act="com-0v" sel={!s.comOpen && s.com === '0v'} onClick={() => update({ com: '0v', comOpen: false })}>Input common to 0 V</Btn>
          <Btn act="com-24v" sel={!s.comOpen && s.com === '24v'} onClick={() => update({ com: '24v', comOpen: false })}>Input common to +24 V</Btn>
          {mode === 'input' && <Btn act="com-open" fault={s.comOpen} onClick={() => update({ comOpen: !s.comOpen })}>{s.comOpen ? 'Reconnect common' : 'Disconnect common'}</Btn>}
        </div>
      )}

      <div className="sn-grid">
        <div className="sn-card"><Led on={r.powered}>Sensor power: <strong>{r.powered ? 'ON' : 'OFF'}</strong></Led></div>
        <div className="sn-card"><Led on={r.outputOn}>Sensor output: <strong>{r.outputOn ? 'ON' : 'OFF'}</strong></Led></div>
        {!['supply', 'fuse'].includes(mode) && <div className="sn-card"><Led on={r.inputOn}>PLC input: <strong>{r.inputOn ? 'ON' : 'OFF'}</strong></Led></div>}
      </div>
      <Msg r={r.status}>
        {['supply', 'fuse'].includes(mode) && r.powered
          ? (r.outputOn ? 'The sensor has power and detects the target.' : 'The sensor has power. Place a target to switch it on.')
          : isCable && r.inputOn
            ? 'All three connections are intact. The black wire carries the signal to the PLC input.'
            : r.message}
      </Msg>
    </div>
  );
}

const DIAG_ANSWERS = [
  { id: 'healthy', label: 'The circuit is healthy' },
  { id: 'align', label: 'Target distance, alignment or lens' },
  { id: 'signal', label: 'Cut signal wire' },
  { id: 'common', label: 'Wrong input common' },
  { id: 'power', label: 'Missing sensor power' },
];

function Diagnose({ w }) {
  const { emit } = useEmit();
  const cases = w.cases || Object.keys(SENSOR_FAULTS);
  const [idx, setIdx] = useState(0);
  const [guess, setGuess] = useState(null);
  const id = cases[idx];
  const c = SENSOR_FAULTS[id];
  const state = { kind: 'pnp', ...c.state };
  // These cases are shown with a target in front of the sensor.
  const r = sensorCircuit({ detected: true, ...state });
  const kind = state.kind;
  const answer = (a) => {
    setGuess(a);
    emit(a === c.answer ? 'solved-' + id : 'miss');
  };
  return (
    <div className="sn">
      <div className="sn-row">
        {cases.map((k, i) => <Btn key={k} act={'case-' + k} sel={i === idx} onClick={() => { setIdx(i); setGuess(null); }}>{'Case ' + (i + 1)}</Btn>)}
      </div>
      <div className="sn-card" data-case={id}>
        <h4>Case {idx + 1}: a target is in front of {w.desig || 'B1'}</h4>
        <p>Sensor label: {kind === 'pnp' ? 'PNP' : 'NPN'}</p>
        <p>Input common: {r.com === '24v' ? '+24 V' : '0 V'}</p>
        <Led on={r.powered}>Sensor power light: <strong>{r.powered ? 'ON' : 'OFF'}</strong></Led>
        <Led on={r.outputOn}>Sensor detection light: <strong>{r.outputOn ? 'ON' : 'OFF'}</strong></Led>
        <Led on={r.inputOn}>PLC input light: <strong>{r.inputOn ? 'ON' : 'OFF'}</strong></Led>
      </div>
      <div className="sn-row">
        {DIAG_ANSWERS.map((a) => <Btn key={a.id} act={'guess-' + a.id} sel={guess === a.id} onClick={() => answer(a.id)}>{a.label}</Btn>)}
      </div>
      {guess && <Msg r={guess === c.answer ? 'on' : 'fault'}>{guess === c.answer ? 'Right. ' + c.explain : 'Not this one. Start at the sensor lights, then follow the signal to the PLC.'}</Msg>}
    </div>
  );
}

function Safety({ w }) {
  const { emit } = useEmit();
  const [s, setS] = useState({ certified: true, personPresent: false, sensorFailed: false });
  const update = (p) => {
    const n = { ...s, ...p };
    setS(n);
    const r = evalSensorSafety(n);
    if (r.unsafe) emit('safety-unsafe');
    if (n.certified && n.personPresent && !r.motion) emit('safety-stopped');
  };
  const r = evalSensorSafety(s);
  return (
    <div className="sn">
      <div className="sn-row">
        <Btn act="certified" sel={s.certified} onClick={() => update({ certified: true })}>{w.certifiedLabel || 'Certified safety hardware'}</Btn>
        <Btn act="standard" sel={!s.certified} onClick={() => update({ certified: false })}>{w.standardLabel || 'Standard sensor only'}</Btn>
      </div>
      <div className="sn-row">
        <Btn act="person" sel={s.personPresent} onClick={() => update({ personPresent: !s.personPresent })}>{s.personPresent ? 'Person leaves' : 'Person enters area'}</Btn>
        <Btn act="fail" fault={s.sensorFailed} onClick={() => update({ sensorFailed: !s.sensorFailed })}>{s.sensorFailed ? 'Repair standard sensor' : 'Make standard sensor fail'}</Btn>
      </div>
      <div className="sn-card"><Led on={r.motion}>Machine: <strong>{r.motion ? 'MOVING' : 'STOPPED'}</strong></Led></div>
      <Msg r={r.unsafe ? 'fault' : s.personPresent ? 'warn' : 'off'}>{r.message}</Msg>
    </div>
  );
}

export function SensorDiag({ w }) {
  return w.mode === 'safety' ? <Safety w={w} /> : <Diagnose w={w} />;
}
