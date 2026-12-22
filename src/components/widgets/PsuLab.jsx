// Interactive 24 V DC power supply widgets for Lesson 8 (pure logic in src/engine/psu.js).
import React, { useState } from 'react';
import {
  PSU_STAGES, PSU_LABEL_ITEMS, EXAMPLE_LOADS, PSU_RATINGS,
  psuStageSim, sizePsu, polarityCheck, breakerSim, distributionSim,
} from '../../engine/psu.js';
import '../../lab8.css';
import { useEmit } from './common.jsx';

const AMBER = '#ffb020';
const CYAN = '#38bdf8';
const GREEN = '#25e07c';
const RED = '#ff4d5e';
const OFF = '#3a4a68';
const TXT = '#e6edf7';
const MUTED = '#8796b2';

// 1. psubench: modes 'stages' | 'label' | 'limit'
export function PsuBench({ w }) {
  const { emit } = useEmit();
  const mode = w.mode || 'stages';
  const [inputOn, setInputOn] = useState(w.startOn !== false);
  const [selectedStage, setSelectedStage] = useState('ac-in');
  const [selectedLabel, setSelectedLabel] = useState('input');
  const [loadAmps, setLoadAmps] = useState(w.startAmps ?? 2.0);
  const [shortOn, setShortOn] = useState(false);
  const rated = w.ratedAmps ?? 5.0;

  const sim = psuStageSim({ inputOn, loadAmps, ratedAmps: rated, shortCircuit: shortOn });

  if (mode === 'stages') {
    const stageInfo = PSU_STAGES.find((s) => s.id === selectedStage) || PSU_STAGES[0];
    const toggleAc = () => {
      const next = !inputOn;
      setInputOn(next);
      emit(next ? 'ac-on' : 'ac-off');
    };
    const pickStage = (id) => {
      setSelectedStage(id);
      emit('stage-' + id);
    };
    return (
      <div className="psu-box" data-widget="psubench" data-mode="stages">
        <div className="psu-bar">
          <button type="button" className={'btn' + (inputOn ? ' primary' : '')} data-action="toggle-ac" onClick={toggleAc}>
            AC Input (120 V): {inputOn ? 'ON' : 'OFF'}
          </button>
          <span className={'psu-pill ' + (sim.dcOkLed ? 'ok' : 'bad')}>
            Output: {sim.outputVolts.toFixed(1)} V DC
          </span>
        </div>
        <svg className="psu-svg" viewBox="0 0 600 175" role="img" aria-label="Switch-mode 24 V DC power supply internal stages">
          <line x1="126" y1="86" x2="162" y2="86" stroke={inputOn ? AMBER : OFF} strokeWidth="3.5" />
          <line x1="274" y1="86" x2="310" y2="86" stroke={inputOn ? AMBER : OFF} strokeWidth="3.5" />
          <line x1="432" y1="86" x2="466" y2="86" stroke={inputOn ? AMBER : OFF} strokeWidth="3.5" />
          <line x1="566" y1="68" x2="594" y2="68" stroke={inputOn ? AMBER : OFF} strokeWidth="3.5" />
          <line x1="566" y1="104" x2="594" y2="104" stroke={inputOn ? CYAN : OFF} strokeWidth="3.5" />
          <text x="580" y="58" textAnchor="middle" fill={inputOn ? AMBER : MUTED} fontSize="10" fontFamily="monospace">+24V</text>
          <text x="580" y="122" textAnchor="middle" fill={inputOn ? CYAN : MUTED} fontSize="10" fontFamily="monospace">0V</text>
          {[
            { id: 'ac-in', x: 14, w: 112, t1: '1. AC Input', t2: 'L / N / PE' },
            { id: 'rectifier', x: 162, w: 112, t1: '2. Rectifier', t2: 'AC -> DC' },
            { id: 'switcher', x: 310, w: 122, t1: '3. Switcher', t2: 'Isolate & step' },
            { id: 'regulator', x: 466, w: 100, t1: '4. 24 V Out', t2: 'Steady DC' },
          ].map((b) => {
            const active = selectedStage === b.id;
            return (
              <g key={b.id} className="psu-hotspot" data-stage={b.id} onClick={() => pickStage(b.id)}>
                <rect x={b.x} y="46" width={b.w} height="80" rx="8"
                  fill={active ? '#192438' : '#111826'}
                  stroke={active ? CYAN : (inputOn ? GREEN : OFF)}
                  strokeWidth={active ? '2.5' : '1.5'} />
                <text x={b.x + b.w / 2} y="80" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">{b.t1}</text>
                <text x={b.x + b.w / 2} y="100" textAnchor="middle" fill={inputOn ? GREEN : MUTED} fontSize="11" fontFamily="monospace">{b.t2}</text>
              </g>
            );
          })}
          <text x="300" y="24" textAnchor="middle" fill={MUTED} fontSize="11">Click any stage inside G1 to inspect what it does</text>
          <text x="300" y="156" textAnchor="middle" fill={inputOn ? GREEN : MUTED} fontSize="11" fontFamily="monospace">
            {inputOn ? 'G1 DC OK: ON  ·  Galvanic isolation between AC line and 24 V DC' : 'G1 OFF  ·  Turn AC Input ON to energize stages'}
          </text>
        </svg>
        <p className={'psu-note ' + (inputOn ? 'ok' : '')}><b>{stageInfo.label}:</b> {stageInfo.detail}</p>
      </div>
    );
  }

  if (mode === 'label') {
    const item = PSU_LABEL_ITEMS[selectedLabel] || PSU_LABEL_ITEMS.input;
    const pick = (k) => {
      setSelectedLabel(k);
      emit('inspect-' + k);
    };
    return (
      <div className="psu-box" data-widget="psubench" data-mode="label">
        <div className="psu-bar">
          {Object.keys(PSU_LABEL_ITEMS).map((k) => (
            <button key={k} type="button" className={'btn' + (selectedLabel === k ? ' primary' : '')} data-inspect={k} onClick={() => pick(k)}>
              {k === 'input' ? 'AC Input' : k === 'output' ? 'DC Output' : k === 'rating' ? 'Rating' : k === 'dcok' ? 'DC OK LED' : 'V adj'}
            </button>
          ))}
        </div>
        <svg className="psu-svg" viewBox="0 0 560 220" role="img" aria-label="24 V DC power supply front label and terminals">
          <rect x="170" y="14" width="220" height="192" rx="10" fill="#111826" stroke="#2c3e5e" strokeWidth="2" />
          <text x="184" y="34" fill={MUTED} fontSize="11" fontFamily="monospace">G1  ·  24 V DC PSU (Example)</text>

          <g className="psu-hotspot" data-inspect="output" onClick={() => pick('output')}>
            <rect x="184" y="42" width="192" height="30" rx="5" fill={selectedLabel === 'output' ? '#1c2b44' : '#0e1420'} stroke={selectedLabel === 'output' ? CYAN : '#2c3e5e'} strokeWidth="1.6" />
            <text x="218" y="61" textAnchor="middle" fill={AMBER} fontSize="11" fontFamily="monospace" fontWeight="700">+V</text>
            <text x="260" y="61" textAnchor="middle" fill={AMBER} fontSize="11" fontFamily="monospace" fontWeight="700">+V</text>
            <text x="302" y="61" textAnchor="middle" fill={CYAN} fontSize="11" fontFamily="monospace" fontWeight="700">-V</text>
            <text x="344" y="61" textAnchor="middle" fill={CYAN} fontSize="11" fontFamily="monospace" fontWeight="700">-V</text>
          </g>

          <g className="psu-hotspot" data-inspect="dcok" onClick={() => pick('dcok')}>
            <rect x="184" y="82" width="88" height="32" rx="5" fill={selectedLabel === 'dcok' ? '#1c2b44' : '#0e1420'} stroke={selectedLabel === 'dcok' ? CYAN : '#2c3e5e'} strokeWidth="1.6" />
            <circle cx="200" cy="98" r="5" fill={GREEN} />
            <text x="214" y="102" fill={TXT} fontSize="11" fontFamily="monospace">DC OK</text>
          </g>
          <g className="psu-hotspot" data-inspect="vadj" onClick={() => pick('vadj')}>
            <rect x="282" y="82" width="94" height="32" rx="5" fill={selectedLabel === 'vadj' ? '#1c2b44' : '#0e1420'} stroke={selectedLabel === 'vadj' ? CYAN : '#2c3e5e'} strokeWidth="1.6" />
            <circle cx="300" cy="98" r="6" fill="none" stroke={AMBER} strokeWidth="1.5" />
            <line x1="296" y1="98" x2="304" y2="98" stroke={AMBER} strokeWidth="1.5" />
            <text x="314" y="102" fill={TXT} fontSize="11" fontFamily="monospace">V adj</text>
          </g>

          <g className="psu-hotspot" data-inspect="rating" onClick={() => pick('rating')}>
            <rect x="184" y="122" width="192" height="36" rx="5" fill={selectedLabel === 'rating' ? '#1c2b44' : '#0e1420'} stroke={selectedLabel === 'rating' ? CYAN : '#2c3e5e'} strokeWidth="1.6" />
            <text x="280" y="137" textAnchor="middle" fill={TXT} fontSize="11" fontFamily="monospace" fontWeight="700">OUT: 24 V DC · 5 A · 120 W</text>
            <text x="280" y="152" textAnchor="middle" fill={MUTED} fontSize="10" fontFamily="monospace">IN: 100-240 V AC 50/60 Hz</text>
          </g>

          <g className="psu-hotspot" data-inspect="input" onClick={() => pick('input')}>
            <rect x="184" y="166" width="192" height="30" rx="5" fill={selectedLabel === 'input' ? '#1c2b44' : '#0e1420'} stroke={selectedLabel === 'input' ? CYAN : '#2c3e5e'} strokeWidth="1.6" />
            <text x="220" y="185" textAnchor="middle" fill={TXT} fontSize="11" fontFamily="monospace" fontWeight="700">L</text>
            <text x="280" y="185" textAnchor="middle" fill={TXT} fontSize="11" fontFamily="monospace" fontWeight="700">N</text>
            <text x="340" y="185" textAnchor="middle" fill={GREEN} fontSize="11" fontFamily="monospace" fontWeight="700">PE</text>
          </g>

          <text x="20" y="61" fill={AMBER} fontSize="11" fontFamily="monospace">DC Out (top)</text>
          <text x="20" y="185" fill={MUTED} fontSize="11" fontFamily="monospace">AC In (bottom)</text>
          <text x="406" y="102" fill={MUTED} fontSize="11">Click a zone</text>
          <text x="406" y="118" fill={MUTED} fontSize="11">to read it</text>
        </svg>
        <p className="psu-note ok"><b>{item.title}:</b> {item.text}</p>
      </div>
    );
  }

  const onSlide = (val) => {
    setShortOn(false);
    setLoadAmps(val);
    const next = psuStageSim({ inputOn: true, loadAmps: val, ratedAmps: rated, shortCircuit: false });
    if (next.status === 'overload') emit('overload');
    else emit('normal');
  };
  const toggleShort = () => {
    const next = !shortOn;
    setShortOn(next);
    if (next) emit('short');
    else emit('clear-short');
  };

  const pillCls = sim.status === 'ok' ? 'ok' : sim.status === 'margin-warn' ? 'warn' : 'bad';
  return (
    <div className="psu-box" data-widget="psubench" data-mode="limit">
      <div className="psu-slider-row">
        <label htmlFor="psuLoadSlider"><b>Load demand:</b> {loadAmps.toFixed(1)} A (G1 rated {rated.toFixed(1)} A)</label>
        <input id="psuLoadSlider" data-action="load-slider" type="range" min="0.5" max="7.5" step="0.5" value={loadAmps} onChange={(e) => onSlide(Number(e.target.value))} />
        <button type="button" className={'btn' + (shortOn ? ' primary' : '')} data-action="toggle-short" onClick={toggleShort}>
          {shortOn ? 'Clear dead short' : 'Trigger dead short'}
        </button>
      </div>
      <div className="psu-readout">
        <div className="psu-stat"><span>Output Volts</span><strong className={pillCls}>{sim.outputVolts.toFixed(1)} V</strong></div>
        <div className="psu-stat"><span>Output Amps</span><strong className={pillCls}>{sim.outputAmps.toFixed(2)} A</strong></div>
        <div className="psu-stat"><span>DC OK LED</span><strong className={sim.dcOkLed ? 'ok' : 'bad'}>{sim.dcOkLed ? 'GREEN (OK)' : 'OFF (FAULT)'}</strong></div>
        <div className="psu-stat"><span>State</span><strong className={pillCls}>{sim.status.toUpperCase()}</strong></div>
      </div>
      <p className={'psu-note ' + pillCls}>{sim.note}</p>
    </div>
  );
}

// 2. psusizer: interactive load calculation + spare margin + temperature derating
export function PsuSizer({ w }) {
  const { emit } = useEmit();
  const showTemp = Boolean(w.showTemp);
  const [picked, setPicked] = useState(() => new Set(w.startLoads || ['plc', 'relays']));
  const [ratingA, setRatingA] = useState(w.startRating ?? 2.5);
  const [tempC, setTempC] = useState(w.startTemp ?? 40);

  const activeLoads = EXAMPLE_LOADS.filter((l) => picked.has(l.id));
  const res = sizePsu({ loads: activeLoads, marginPct: 25, tempC, supplyRatingA: ratingA });

  const toggleLoad = (id) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id); else next.add(id);
    setPicked(next);
    const nextRes = sizePsu({ loads: EXAMPLE_LOADS.filter((l) => next.has(l.id)), marginPct: 25, tempC, supplyRatingA: ratingA });
    emit('toggle-load');
    if (nextRes.overloaded) emit('overload');
    else if (nextRes.fits) emit('fits');
  };

  const pickRating = (r) => {
    setRatingA(r);
    const nextRes = sizePsu({ loads: activeLoads, marginPct: 25, tempC, supplyRatingA: r });
    emit('pick-psu');
    if (nextRes.overloaded) emit('overload');
    else if (nextRes.fits) emit('fits');
  };

  const onTemp = (t) => {
    setTempC(t);
    const nextRes = sizePsu({ loads: activeLoads, marginPct: 25, tempC: t, supplyRatingA: ratingA });
    if (nextRes.derated) emit('derate');
    if (nextRes.overloaded) emit('overload');
    else if (nextRes.fits) emit('fits');
  };

  const statusCls = res.overloaded ? 'bad' : res.fits ? 'ok' : 'warn';
  const noteText = res.overloaded
    ? 'Total load (' + res.totalAmps.toFixed(2) + ' A) exceeds usable G1 rating (' + res.effectiveRatingA.toFixed(2) + ' A). Pick a larger supply or cool the cabinet.'
    : res.fits
      ? 'Good sizing: G1 can deliver ' + res.effectiveRatingA.toFixed(2) + ' A, covering the ' + res.totalAmps.toFixed(2) + ' A load plus 25% spare margin.'
      : 'Running, but spare margin is under 25% (need ' + res.requiredAmps.toFixed(2) + ' A). Step up to the next size.';

  return (
    <div className="psu-box" data-widget="psusizer">
      <div className="psu-grid">
        {EXAMPLE_LOADS.map((l) => {
          const on = picked.has(l.id);
          return (
            <button key={l.id} type="button" className={'psu-load-btn' + (on ? ' on' : '')} data-load={l.id} onClick={() => toggleLoad(l.id)}>
              <span>{on ? '☑ ' : '☐ '}{l.name}</span>
              <span className="amps">{l.amps.toFixed(1)} A</span>
            </button>
          );
        })}
      </div>
      <div className="psu-bar">
        <span><b>Pick G1 rating (24 V DC):</b></span>
        {PSU_RATINGS.map((r) => (
          <button key={r} type="button" className={'btn' + (ratingA === r ? ' primary' : '')} data-rating={String(r)} onClick={() => pickRating(r)}>
            {r} A ({Math.round(r * 24)} W)
          </button>
        ))}
      </div>
      {showTemp && (
        <div className="psu-slider-row">
          <label htmlFor="psuTempSlider"><b>Cabinet temp:</b> {tempC} °C (derates above 50 °C at 2.5%/°C, example)</label>
          <input id="psuTempSlider" data-action="temp-slider" type="range" min="25" max="70" step="5" value={tempC} onChange={(e) => onTemp(Number(e.target.value))} />
        </div>
      )}
      <div className="psu-readout">
        <div className="psu-stat"><span>Total Load</span><strong>{res.totalAmps.toFixed(2)} A ({res.totalWatts.toFixed(0)} W)</strong></div>
        <div className="psu-stat"><span>With +25% Margin</span><strong>{res.requiredAmps.toFixed(2)} A</strong></div>
        <div className="psu-stat"><span>Usable G1 Rating</span><strong className={res.derated ? 'warn' : ''}>{res.effectiveRatingA.toFixed(2)} A</strong></div>
        <div className="psu-stat"><span>Result</span><strong className={statusCls}>{res.overloaded ? 'OVERLOADED' : res.fits ? 'GOOD MARGIN' : 'TIGHT (<25%)'}</strong></div>
      </div>
      <p className={'psu-note ' + statusCls}>{noteText}</p>
    </div>
  );
}

// 3. dcwirebench: modes 'polarity' | 'breaker' | 'distribute'
export function DcWireBench({ w }) {
  const { emit } = useEmit();
  const mode = w.mode || 'polarity';
  const [device, setDevice] = useState(w.startDevice || 'lamp');
  const [swapped, setSwapped] = useState(false);
  const [ratedForDc, setRatedForDc] = useState(true);
  const [faultOn, setFaultOn] = useState(false);
  const [zeroVOk, setZeroVOk] = useState(true);
  const [zeroVBond, setZeroVBond] = useState(true);

  if (mode === 'polarity') {
    const res = polarityCheck({ device, swapped });
    const cls = res.ok ? 'ok' : res.status === 'dark' ? 'warn' : 'bad';
    return (
      <div className="psu-box" data-widget="dcwirebench" data-mode="polarity">
        <div className="psu-bar">
          {[
            { id: 'lamp', label: 'LED Lamp H1' },
            { id: 'relay-diode', label: 'Relay K1 + Diode' },
            { id: 'plc', label: 'PLC Input Card' },
          ].map((d) => (
            <button key={d.id} type="button" className={'btn' + (device === d.id ? ' primary' : '')} data-device={d.id}
              onClick={() => { setDevice(d.id); emit('dev-' + d.id); }}>
              {d.label}
            </button>
          ))}
          <button type="button" className={'btn' + (swapped ? ' primary' : '')} data-action="swap-polarity"
            onClick={() => { const n = !swapped; setSwapped(n); emit(n ? 'reversed' : 'normal'); }}>
            {swapped ? 'Fix polarity (+ to +, - to -)' : 'Swap +24 V and 0 V leads'}
          </button>
        </div>
        <svg className="psu-svg" viewBox="0 0 560 155" role="img" aria-label="24 V DC polarity test bench">
          <rect x="20" y="28" width="120" height="96" rx="8" fill="#111826" stroke="#2c3e5e" strokeWidth="1.8" />
          <text x="80" y="54" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">G1 (24 V DC)</text>
          <text x="116" y="76" textAnchor="end" fill={AMBER} fontSize="11" fontFamily="monospace">+24V</text>
          <text x="116" y="106" textAnchor="end" fill={CYAN} fontSize="11" fontFamily="monospace">0V</text>

          {!swapped ? (
            <>
              <line x1="140" y1="72" x2="360" y2="72" stroke={AMBER} strokeWidth="3.5" />
              <line x1="140" y1="102" x2="360" y2="102" stroke={CYAN} strokeWidth="3.5" />
            </>
          ) : (
            <>
              <path d="M140 72 C 230 72, 270 102, 360 102" fill="none" stroke={AMBER} strokeWidth="3.5" />
              <path d="M140 102 C 230 102, 270 72, 360 72" fill="none" stroke={CYAN} strokeWidth="3.5" />
            </>
          )}

          <rect x="360" y="28" width="180" height="96" rx="8" fill="#111826"
            stroke={res.ok ? GREEN : (res.status === 'dark' ? AMBER : RED)} strokeWidth="2.2" />
          <text x="374" y="76" fill={AMBER} fontSize="11" fontFamily="monospace">+</text>
          <text x="374" y="106" fill={CYAN} fontSize="11" fontFamily="monospace">-</text>
          <text x="458" y="64" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">{res.deviceName.split(' ')[0]} {res.deviceName.split(' ')[1]}</text>
          <text x="458" y="88" textAnchor="middle" fill={res.ok ? GREEN : (res.status === 'dark' ? AMBER : RED)} fontSize="12" fontFamily="monospace" fontWeight="700">
            {res.ok ? 'OK · NORMAL' : res.status === 'dark' ? 'DARK · BLOCKED' : res.status === 'short' ? 'DEAD SHORT!' : 'FAULT / DAMAGE!'}
          </text>
        </svg>
        <p className={'psu-note ' + cls}>{res.note}</p>
      </div>
    );
  }

  if (mode === 'breaker') {
    const res = breakerSim({ ratedForDc, fault: faultOn });
    const cls = res.status === 'normal' ? '' : res.cleared ? 'ok' : 'bad';
    return (
      <div className="psu-box" data-widget="dcwirebench" data-mode="breaker">
        <div className="psu-bar">
          <button type="button" className={'btn' + (ratedForDc ? ' primary' : '')} data-breaker="dc"
            onClick={() => { setRatedForDc(true); emit('pick-dc'); }}>
            DC-rated breaker (F1)
          </button>
          <button type="button" className={'btn' + (!ratedForDc ? ' primary' : '')} data-breaker="ac"
            onClick={() => { setRatedForDc(false); emit('pick-ac'); }}>
            AC-only breaker
          </button>
          <button type="button" className={'btn' + (faultOn ? ' primary' : '')} data-action="toggle-fault"
            onClick={() => {
              const next = !faultOn;
              setFaultOn(next);
              if (next) emit(ratedForDc ? 'clear-dc' : 'arc-ac');
              else emit('reset');
            }}>
            {faultOn ? 'Reset fault' : 'Create 24 V DC short'}
          </button>
        </div>
        <svg className="psu-svg" viewBox="0 0 560 140" role="img" aria-label="DC breaker versus AC-only breaker on a DC short">
          <rect x="20" y="34" width="110" height="72" rx="8" fill="#111826" stroke="#2c3e5e" strokeWidth="1.6" />
          <text x="75" y="66" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">G1 +24 V</text>
          <text x="75" y="84" textAnchor="middle" fill={AMBER} fontSize="10" fontFamily="monospace">steady DC</text>

          <line x1="130" y1="70" x2="215" y2="70" stroke={AMBER} strokeWidth="3.5" />
          <rect x="215" y="34" width="140" height="72" rx="8" fill="#111826"
            stroke={res.arcDanger ? RED : (res.cleared ? GREEN : CYAN)} strokeWidth="2" />
          <text x="285" y="62" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">{ratedForDc ? 'DC-Rated F1' : 'AC-Only Breaker'}</text>
          <text x="285" y="84" textAnchor="middle" fill={res.arcDanger ? RED : (res.cleared ? GREEN : MUTED)} fontSize="11" fontFamily="monospace">
            {!faultOn ? 'CLOSED' : res.cleared ? 'TRIPPED · SAFE' : 'SUSTAINED ARC!'}
          </text>

          <line x1="355" y1="70" x2="430" y2="70" stroke={res.cleared ? OFF : (faultOn ? RED : AMBER)} strokeWidth="3.5" />
          <rect x="430" y="34" width="110" height="72" rx="8" fill="#111826" stroke={faultOn ? RED : '#2c3e5e'} strokeWidth="1.8" />
          <text x="485" y="66" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">DC Branch</text>
          <text x="485" y="84" textAnchor="middle" fill={faultOn ? RED : GREEN} fontSize="10" fontFamily="monospace">{faultOn ? 'SHORT FAULT' : 'Normal load'}</text>
        </svg>
        <p className={'psu-note ' + cls}>{res.note}</p>
      </div>
    );
  }

  const res = distributionSim({ psuOn: true, branch1Fault: faultOn, zeroVConnected: zeroVOk, zeroVBonded: zeroVBond });
  const cls = !zeroVOk ? 'bad' : faultOn ? 'warn' : 'ok';
  return (
    <div className="psu-box" data-widget="dcwirebench" data-mode="distribute">
      <div className="psu-bar">
        <button type="button" className={'btn' + (faultOn ? ' primary' : '')} data-action="fault-b1"
          onClick={() => { const n = !faultOn; setFaultOn(n); emit(n ? 'fault-b1' : 'clear-b1'); }}>
          {faultOn ? 'Clear Branch 1 fault' : 'Fault Branch 1 (Sensors)'}
        </button>
        <button type="button" className={'btn' + (!zeroVOk ? ' primary' : '')} data-action="toggle-0v"
          onClick={() => { const n = !zeroVOk; setZeroVOk(n); emit(n ? '0v-closed' : '0v-open'); }}>
          {zeroVOk ? 'Open 0 V common jumper' : 'Restore 0 V common jumper'}
        </button>
        <button type="button" className={'btn' + (zeroVBond ? ' primary' : '')} data-action="toggle-bond"
          onClick={() => { const n = !zeroVBond; setZeroVBond(n); emit(n ? 'bond-on' : 'bond-off'); }}>
          0 V to PE bond: {zeroVBond ? 'BONDED' : 'FLOATING'}
        </button>
      </div>
      <svg className="psu-svg" viewBox="0 0 580 185" role="img" aria-label="24 V DC distribution with branch breakers and 0 V common bus">
        <rect x="16" y="42" width="96" height="96" rx="8" fill="#111826" stroke="#2c3e5e" strokeWidth="1.8" />
        <text x="64" y="84" textAnchor="middle" fill={TXT} fontSize="12" fontWeight="700">G1</text>
        <text x="64" y="102" textAnchor="middle" fill={MUTED} fontSize="10" fontFamily="monospace">24 V DC</text>

        <line x1="112" y1="64" x2="180" y2="64" stroke={AMBER} strokeWidth="3.5" />
        <line x1="180" y1="42" x2="180" y2="96" stroke={AMBER} strokeWidth="3.5" />
        <line x1="180" y1="42" x2="230" y2="42" stroke={AMBER} strokeWidth="3" />
        <line x1="180" y1="96" x2="230" y2="96" stroke={AMBER} strokeWidth="3" />

        <rect x="230" y="26" width="84" height="32" rx="5" fill="#111826" stroke={res.f1Tripped ? RED : GREEN} strokeWidth="1.8" />
        <text x="272" y="46" textAnchor="middle" fill={res.f1Tripped ? RED : TXT} fontSize="11" fontFamily="monospace">{res.f1Tripped ? 'F1 TRIP' : 'F1 · 2 A'}</text>
        <rect x="230" y="80" width="84" height="32" rx="5" fill="#111826" stroke={GREEN} strokeWidth="1.8" />
        <text x="272" y="100" textAnchor="middle" fill={TXT} fontSize="11" fontFamily="monospace">F2 · 2 A</text>

        <line x1="314" y1="42" x2="380" y2="42" stroke={res.branch1On ? AMBER : OFF} strokeWidth="3" />
        <line x1="314" y1="96" x2="380" y2="96" stroke={res.branch2On ? AMBER : OFF} strokeWidth="3" />
        <rect x="380" y="24" width="160" height="36" rx="6" fill="#111826" stroke={res.branch1On ? GREEN : (faultOn ? RED : OFF)} strokeWidth="1.8" />
        <text x="460" y="46" textAnchor="middle" fill={TXT} fontSize="11">Branch 1: Sensors {res.branch1On ? '● ON' : '○ OFF'}</text>
        <rect x="380" y="78" width="160" height="36" rx="6" fill="#111826" stroke={res.branch2On ? GREEN : OFF} strokeWidth="1.8" />
        <text x="460" y="100" textAnchor="middle" fill={TXT} fontSize="11">Branch 2: PLC CPU {res.branch2On ? '● ON' : '○ OFF'}</text>

        <line x1="112" y1="120" x2="210" y2="120" stroke={CYAN} strokeWidth="3.5" />
        <line x1="210" y1="120" x2="210" y2="150" stroke={CYAN} strokeWidth="3.5" />
        <line x1="210" y1="150" x2="280" y2="150" stroke={zeroVOk ? CYAN : RED} strokeWidth="3.5" strokeDasharray={zeroVOk ? '' : '6 5'} />
        <rect x="280" y="136" width="260" height="28" rx="5" fill="#111826" stroke={zeroVOk ? CYAN : RED} strokeWidth="1.8" />
        <text x="410" y="154" textAnchor="middle" fill={zeroVOk ? CYAN : RED} fontSize="11" fontFamily="monospace">
          {zeroVOk ? 'X2: 0 V Common Bus (jumpered)' : 'X2: 0 V RETURN OPEN!'}
        </text>
        <line x1="540" y1="42" x2="558" y2="42" stroke={zeroVOk ? CYAN : OFF} strokeWidth="2.5" />
        <line x1="540" y1="96" x2="558" y2="96" stroke={zeroVOk ? CYAN : OFF} strokeWidth="2.5" />
        <line x1="558" y1="42" x2="558" y2="150" stroke={zeroVOk ? CYAN : OFF} strokeWidth="2.5" />
        <line x1="540" y1="150" x2="558" y2="150" stroke={zeroVOk ? CYAN : OFF} strokeWidth="2.5" />

        <line x1="160" y1="120" x2="160" y2="158" stroke={zeroVBond ? GREEN : OFF} strokeWidth="2.5" strokeDasharray={zeroVBond ? '' : '4 4'} />
        <text x="160" y="174" textAnchor="middle" fill={zeroVBond ? GREEN : MUTED} fontSize="10" fontFamily="monospace">
          {zeroVBond ? 'PE (bonded)' : 'PE (unbonded)'}
        </text>
      </svg>
      <p className={'psu-note ' + cls}>{res.note}</p>
    </div>
  );
}
