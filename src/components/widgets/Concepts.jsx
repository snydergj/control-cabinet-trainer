// Small concept widgets for the intro slides and the single-part slides (supply, ground, transformer, ...).
import React, { useEffect, useMemo, useState } from 'react';
import Rich from '../Rich.jsx';
import Diagram from '../Diagram.jsx';
import { SymbolShape, SYMBOL_KIND, SymbolImage } from '../Symbols.jsx';
import { SYMBOLS, symbolInfo } from '../../content/symbols.js';
import { PHASE } from '../../content/palette.js';
import { HoldBtn, ToggleBtn, RungDrawing, RungDevices, OutputIcon, useEmit, useRungs, useWidgetCtx } from './common.jsx';

// ---------- voltage, current, resistance ----------
export function Flow({ w }) {
  const { emit } = useEmit();
  const [v, setV] = useState(60), [r, setR] = useState(10);
  const amps = v / r;
  const dur = v === 0 ? 0 : Math.max(0.35, 3.2 / Math.max(0.2, amps));
  return (
    <div className="flow" data-volts={v} data-ohms={r} data-amps={amps.toFixed(1)}>
      <svg viewBox="0 0 440 150" className="flowsvg" role="img" aria-label="A loop: battery, wire, lamp">
        <rect x="30" y="30" width="380" height="90" rx="14" className="floop" />
        <rect x="30" y="30" width="380" height="90" rx="14" className="fflow" style={{ strokeWidth: Math.max(3, 15 - r * 0.55), animationDuration: dur + 's', opacity: v === 0 ? 0.15 : 1 }} />
        <rect x="52" y="52" width="40" height="46" rx="6" className="fbat" /><rect x="52" y={98 - 46 * (v / 120)} width="40" height={46 * (v / 120)} rx="4" className="fbatfill" />
        <text x="72" y="44" textAnchor="middle" className="ftxt">{v} V</text>
        <g transform="translate(330 75)"><circle r="24" className="fbulb" style={{ fill: `rgba(255,200,60,${Math.min(1, amps / 12)})`, filter: amps > 6 ? 'drop-shadow(0 0 8px rgba(255,200,60,.8))' : 'none' }} /><path d="M-10 -10 L10 10 M10 -10 L-10 10" className="fx" /></g>
        <text x="330" y="118" textAnchor="middle" className="ftxt">{r} Ω squeeze</text>
      </svg>
      <div className="fsliders">
        <label>Push (voltage): <b>{v} V</b><input type="range" min="0" max="120" step="10" value={v} data-act="volts" onChange={(e) => { setV(+e.target.value); emit('volts'); }} /></label>
        <label>Squeeze (resistance): <b>{r} Ω</b><input type="range" min="2" max="20" step="1" value={r} data-act="ohms" onChange={(e) => { setR(+e.target.value); emit('ohms'); }} /></label>
      </div>
      <div className="freadout"><span className="big">{amps.toFixed(1)} A</span> of current flows <small>(more push = more flow, more squeeze = less flow)</small></div>
    </div>
  );
}

// ---------- AC vs DC ----------
export function AcDc({ w }) {
  const { emit } = useEmit();
  const [mode, setMode] = useState('ac');
  const sine = useMemo(() => { let d = ''; for (let x = 0; x <= 880; x += 8) d += (x ? 'L' : 'M') + (x - 440) + ' ' + (-Math.sin((x / 880) * Math.PI * 4) * 36).toFixed(1) + ' '; return d; }, []);
  return (
    <div className="acdc" data-mode={mode}>
      <div className="wctrls"><ToggleBtn act="ac" on={mode === 'ac'} onClick={() => { setMode('ac'); emit('ac'); }}>AC (alternating)</ToggleBtn><ToggleBtn act="dc" on={mode === 'dc'} onClick={() => { setMode('dc'); emit('dc'); }}>DC (direct)</ToggleBtn></div>
      <svg viewBox="0 0 440 130" className="flowsvg" role="img" aria-label="Voltage over time">
        <line x1="10" y1="65" x2="430" y2="65" className="faxis" /><text x="14" y="22" className="ftxt">+ voltage</text><text x="14" y="124" className="ftxt">– voltage</text>
        <clipPath id="acclip"><rect x="10" y="8" width="420" height="114" /></clipPath>
        <g clipPath="url(#acclip)" transform="translate(220 65)">{mode === 'ac' ? <path d={sine} className="fsine ac" /> : <line x1="-210" y1="-36" x2="210" y2="-36" className="fsine dc" />}</g>
      </svg>
      <p className="freadout">{mode === 'ac' ? <><b>AC</b> swings between + and – again and again. In North America it does this 60 times every second (60 Hz).</> : <><b>DC</b> pushes one way only, like a battery. Used by electronics, sensors and controllers, often at 24 V.</>}</p>
    </div>
  );
}

// ---------- three-phase ----------
export function Phases({ w }) {
  const { emit } = useEmit();
  const [swapped, setSwapped] = useState(false), [lost, setLost] = useState(false);
  const wave = (ph) => { let d = ''; for (let x = 0; x <= 840; x += 8) d += (x ? 'L' : 'M') + (x - 420) + ' ' + (-Math.sin((x / 840) * Math.PI * 4 + ph) * 22).toFixed(1) + ' '; return d; };
  const cols = PHASE;
  const names = swapped ? ['L2', 'L1', 'L3'] : ['L1', 'L2', 'L3'];
  const state = lost ? 'single' : swapped ? 'reverse' : 'forward';
  return (
    <div className="phases" data-state={state} data-swapped={swapped ? '1' : '0'} data-lost={lost ? '1' : '0'}>
      <svg viewBox="0 0 440 170" className="flowsvg" role="img" aria-label="Three waves and a motor">
        <clipPath id="phclip"><rect x="10" y="4" width="260" height="110" /></clipPath>
        <g clipPath="url(#phclip)" transform="translate(140 62)">
          {[0, 2.094, 4.188].map((ph, i) => (lost && i === 2 ? null : <path key={i} d={wave(ph)} className="fsine ph" style={{ stroke: cols[i] }} />))}
        </g>
        {[0, 1, 2].map((i) => <g key={i}><text x="292" y={34 + i * 24} className="ftxt" style={{ fill: cols[i] }}>{['L1', 'L2', 'L3'][i]} → {names[i] === ['L1', 'L2', 'L3'][i] ? 'motor T' + (i + 1) : 'motor T' + (names.indexOf(['L1', 'L2', 'L3'][i]) + 1)}{lost && i === 2 ? '  ✖ lost' : ''}</text></g>)}
        <g transform="translate(330 128)" className={'pmotor2 ' + state}><circle r="24" /><text y="5" textAnchor="middle" className="ptitle2">M</text><g className="pspin"><path d="M0 -17 a17 17 0 0 1 15 8" className="parc" /><path d="M12 -12 l5 2 l-5 5" className="parc" /></g></g>
        <text x="30" y="150" className="ftxt wbold">{lost ? '⚠ Only two phases: humming, weak, overheating' : swapped ? 'Two wires swapped: spins the OTHER way' : 'Order L1, L2, L3: spins the right way'}</text>
      </svg>
      <div className="wctrls"><ToggleBtn act="swap" on={swapped} onClick={() => { setSwapped((s) => { if (!s) emit('swap'); return !s; }); }}>🔀 Swap two wires</ToggleBtn><ToggleBtn act="lose" on={lost} onClick={() => { setLost((s) => { if (!s) emit('lose'); return !s; }); }}>✂ Lose one phase (L3)</ToggleBtn></div>
    </div>
  );
}

// ---------- meter probes on the supply ----------
export function Probes({ w }) {
  const { emit } = useEmit();
  const [a, setA] = useState(null), [b, setB] = useState(null);
  const pick = (t) => { if (a && !b && t !== a) { setB(t); const pe = a === 'PE' || t === 'PE'; emit(pe ? 'lpe' : 'll'); } else { setA(t); setB(null); } };
  const reading = a && b ? ((a === 'PE' || b === 'PE') ? '≈ 277 V' : '480 V') : '— — —';
  const note = a && b ? ((a === 'PE' || b === 'PE') ? 'Line to ground: about 277 V on a typical 480 V system. Still deadly.' : 'Between any two of L1, L2, L3 you get the full 480 V.') : a ? `Red probe on ${a}. Now tap the second terminal.` : 'Tap one terminal for the red probe, then another for the black probe.';
  return (
    <div className="probes" data-a={a || ''} data-b={b || ''} data-reading={reading}>
      <div className="pterms">{['L1', 'L2', 'L3', 'PE'].map((t, i) => <button key={t} type="button" data-act={'probe-' + t} className={'wbtn pterm' + (a === t ? ' red' : b === t ? ' blk' : '')} style={{ borderColor: i < 3 ? PHASE[i] : '#25e07c' }} onClick={() => pick(t)}>{t}</button>)}</div>
      <div className="meter"><div className="mread" data-act="reading">{reading}</div><div className="mlabel">AC volts · be careful, this is only a model</div></div>
      <p className="freadout small">{note}</p>
    </div>
  );
}

// ---------- what goes wrong ----------
const FAULTS = {
  short: { name: 'Short circuit', guard: 'Branch fuse', body: 'Live wires touch each other. Current is huge, instantly. The branch fuse melts in a fraction of a second and opens the circuit.' },
  overload: { name: 'Overload', guard: 'Overload relay', body: 'The motor works too hard (a jammed conveyor). Current is only a little too high, but for a long time. The overload relay heats up and trips.' },
  ground: { name: 'Ground fault', guard: 'Ground wire + fuse', body: 'A live wire touches the metal frame. The ground wire gives the current an easy path home, so the fuse blows instead of the frame staying live.' },
  open: { name: 'Open wire', guard: 'Normally closed stop circuit', body: 'A wire comes loose or a stop button is pressed. The loop is open, nothing flows. In a stop circuit that is exactly what we want: the machine stops.' },
};
export function Faults({ w }) {
  const { emit } = useEmit();
  const [f, setF] = useState(null);
  return (
    <div className="faults" data-fault={f || ''}>
      <div className="wctrls">{Object.entries(FAULTS).map(([k, v]) => <ToggleBtn key={k} act={'fault-' + k} on={f === k} onClick={() => { setF(k); emit(k); }}>{v.name}</ToggleBtn>)}</div>
      <div className="fguards">{Object.entries(FAULTS).map(([k, v]) => <div key={k} className={'fguard' + (f === k ? ' hit' : '')}>{v.guard}</div>)}</div>
      <p className="freadout">{f ? <><b>{FAULTS[f].name}:</b> {FAULTS[f].body}</> : 'Pick a fault to see which part protects you.'}</p>
    </div>
  );
}

// ---------- meet the symbols (teaching, optional ungraded warm-up) ----------
// Config: symbols [registry ids]. Tap a card to read what it is. "Warm-up" hides the names first and lets you guess;
// guesses are never scored or saved.
export function SymbolGuide({ w }) {
  const { emit } = useEmit();
  const ids = w.symbols;
  const [sel, setSel] = useState(null); const [seen, setSeen] = useState(() => new Set());
  const [warm, setWarm] = useState(false); const [guess, setGuess] = useState({});
  const pick = (id) => { setSel(id); setSeen((s) => { const n = new Set(s).add(id); if (n.size === ids.length) emit('all-seen'); return n; }); };
  const info = sel ? symbolInfo(sel) : null;
  const hidden = warm && sel && guess[sel] == null;
  const options = useMemo(() => { // the right name plus three others, in a fixed (not random) order so tests are stable
    if (!sel) return [];
    const others = ids.filter((x) => x !== sel); const start = ids.indexOf(sel);
    const three = [0, 1, 2].map((k) => others[(start + k) % others.length]).filter((x, k, a) => a.indexOf(x) === k);
    const out = [...three]; out.splice(start % (three.length + 1), 0, sel); return out;
  }, [sel, ids]);
  const knew = Object.entries(guess).filter(([k, v]) => k === v).length;
  const answered = Object.keys(guess).length;
  return (
    <div className="sguide" data-seen={seen.size} data-warm={warm ? '1' : '0'}>
      <div className="sg-tools">
        <button type="button" className={'btn sm' + (warm ? ' on' : '')} id="warmToggle" aria-pressed={warm} onClick={() => { setWarm((v) => !v); }}>{warm ? 'Warm-up on (not graded)' : 'Try a quick warm-up first'}</button>
        {warm && <span className="small muted" role="status">What do you already know? Nothing here is scored. {answered > 0 && <>You knew <b>{knew}</b> of {answered} so far.</>}</span>}
      </div>
      <div className="sgrid sg-cards">{ids.map((id) => {
        const i = SYMBOLS[id];
        return (
          <button key={id} type="button" className={'symtile' + (sel === id ? ' cur' : '') + (seen.has(id) ? ' seen' : '')} data-symbol={id} onClick={() => pick(id)} aria-pressed={sel === id} aria-label={warm && guess[id] == null ? 'unnamed symbol' : i.name + ' symbol'}>
            <SymbolImage id={id} size="sm" />
            <span className="symname">{warm && guess[id] == null ? '?' : i.short}</span>
          </button>
        );
      })}</div>
      <div className="sg-info" aria-live="polite" data-sel={sel || ''}>
        {!info && <p className="muted">Tap a symbol to read what it is.</p>}
        {info && hidden && (
          <div className="sg-guess" data-guess-for={sel}>
            <p><b>What do you think this one is?</b> <span className="muted small">Not graded, just to find out what you already know.</span></p>
            <div className="sg-opts">{options.map((o) => <button key={o} type="button" className="btn sm" data-guess={o} onClick={() => setGuess((g) => ({ ...g, [sel]: o }))}>{SYMBOLS[o].name}</button>)}</div>
          </div>
        )}
        {info && !hidden && (
          <div className="sg-detail">
            {warm && guess[sel] != null && <p className={'sg-fb ' + (guess[sel] === sel ? 'knew' : 'notyet')}>{guess[sel] === sel ? '✔ You already knew this one.' : '➜ Not quite, and that is fine. Here is what it is.'}</p>}
            <h4>{info.name} <span className="mono tag">{info.designation}</span></h4>
            <p>{info.meaning}</p>
            <p className="small muted"><b>Spot it:</b> {info.look}</p>
            <a className="chip-sm" href={'#glossary/' + info.term} data-gloss-link={info.term}>Glossary entry ›</a>
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- tap the symbol (the test) ----------
// Config: ask [{ symbol: id, name }], choices [ids]. Only test symbols an earlier slide taught.
export function SymbolPicker({ w }) {
  const { emit } = useEmit();
  const ask = w.ask; const [i, setI] = useState(0); const [msg, setMsg] = useState(''); const [score, setScore] = useState(0); const [misses, setMisses] = useState(0);
  const done = i >= ask.length;
  const choose = (id) => {
    if (done) return;
    if (id === ask[i].symbol) { setMsg('✔ Yes! That is ' + ask[i].name + '.'); setScore((s) => s + 1); setI(i + 1); if (i + 1 === ask.length) emit('solved'); }
    else { setMisses((m) => m + 1); setMsg('✖ Not that one, that is ' + (SYMBOLS[id] ? SYMBOLS[id].name.toLowerCase() : id) + '. Look for ' + ask[i].name + '.'); }
  };
  return (
    <div className="spick" data-index={i} data-done={done ? '1' : '0'} data-misses={misses}>
      <p className="freadout"><b>{done ? `All ${ask.length} found!` : `Tap the symbol for: ${ask[i].name}`}</b> <span className="muted small">{!done && `(${i + 1} of ${ask.length})`}</span></p>
      <div className="sgrid">{w.choices.map((id) => (
        <button key={id} type="button" className="wbtn sbtn" data-symbol={id} onClick={() => choose(id)} aria-label={'symbol ' + (SYMBOLS[id] ? SYMBOLS[id].name : id)}>
          <SymbolImage id={id} size="sm" />
        </button>))}</div>
      <p className="freadout small" aria-live="polite">{msg}</p>
    </div>
  );
}

// ---------- tap a part of the whole drawing ----------
export function Explorer({ w }) {
  const { lesson } = useWidgetCtx(); const { emit } = useEmit();
  const [sel, setSel] = useState(null); const [seen, setSeen] = useState(() => new Set());
  const slide = lesson.slides.find((s) => s.type === 'component' && s.layer === sel);
  const pick = (i) => { setSel(i); setSeen((s) => { const n = new Set(s).add(i); if (n.size >= 3) emit('explored'); return n; }); };
  return (
    <div className="explorer" data-sel={sel == null ? '' : sel} data-seen={seen.size}>
      <Diagram diagram={lesson.diagram} upTo={lesson.diagram.layers.length - 1} highlight={sel == null ? 'none' : [sel]} onPick={pick} />
      <div className="exinfo">{slide ? <><b>{slide.title}</b> <span className="mono">{slide.tag}</span><p><Rich text={slide.what} /></p></> : <p className="muted">Tap any part of the drawing.</p>}</div>
    </div>
  );
}

// ---------- ground fault ----------
export function GroundLab({ w }) {
  const { emit } = useEmit();
  const [grounded, setGrounded] = useState(true), [fault, setFault] = useState(false), [touch, setTouch] = useState(false);
  const cleared = fault && grounded;
  const live = fault && !grounded;
  useEffect(() => { if (cleared) emit('grounded-fault'); if (live) emit('ungrounded-fault'); }, [cleared, live]); // eslint-disable-line
  return (
    <div className="glab" data-grounded={grounded ? '1' : '0'} data-fault={fault ? '1' : '0'} data-state={cleared ? 'cleared' : live ? 'live' : 'ok'}>
      <svg viewBox="0 0 440 150" className="flowsvg" role="img" aria-label="Motor frame with and without a ground wire">
        <rect x="40" y="30" width="150" height="80" rx="12" className={'gframe' + (live ? ' live' : '')} /><text x="115" y="64" textAnchor="middle" className="ptitle2">Motor frame</text><text x="115" y="84" textAnchor="middle" className="psub2">{live ? '277 V: DANGER' : '0 V: safe'}</text>
        {fault && <path d="M10 20 L40 55" className={'gspark'} />}
        {grounded && <path d="M190 100 L260 100 L260 130 L300 130" className="gwire" />}
        {grounded && <g><rect x="300" y="118" width="50" height="24" rx="4" className="gbar" /><text x="325" y="134" textAnchor="middle" className="psub2">PE bar</text></g>}
        {cleared && <g><rect x="215" y="40" width="40" height="22" rx="4" className="gblown" /><text x="235" y="55" textAnchor="middle" className="psub2">✖ fuse</text></g>}
        <text x="225" y="22" className="ftxt wbold">{cleared ? 'Fault current flows through the ground wire, the fuse blows, and the frame is safe.' : live ? 'No ground wire: nothing trips, and the frame stays live.' : 'Everything normal.'}</text>
        {touch && <text x="115" y="140" textAnchor="middle" className={'ftxt wbold'} style={{ fill: live ? '#ff4d5e' : '#25e07c' }}>{live ? '⚡ OUCH: you complete the circuit' : '🙂 You touch the frame: nothing happens'}</text>}
      </svg>
      <div className="wctrls">
        <ToggleBtn act="ground" on={grounded} onClick={() => { setGrounded((g) => !g); setFault(false); }}>{grounded ? '🟢 Ground wire connected' : '⚪ Ground wire missing'}</ToggleBtn>
        <ToggleBtn act="fault" on={fault} onClick={() => setFault((f) => !f)}>{fault ? '🔧 Repair the insulation' : '💥 Insulation fails'}</ToggleBtn>
        <HoldBtn act="touch" onChange={setTouch}>✋ Hold to touch the frame</HoldBtn>
      </div>
    </div>
  );
}

// ---------- transformer taps ----------
export function XfmrLab({ w }) {
  const { emit } = useEmit();
  const [taps, setTaps] = useState('480'); const [burnt, setBurnt] = useState(false);
  const out = taps === '480' ? 120 : 240;
  useEffect(() => { if (taps === '480') emit('right'); else { emit('wrong'); setBurnt(true); } }, [taps]); // eslint-disable-line
  const right = taps === '480';
  return (
    <div className="xfmr" data-taps={taps} data-out={out} data-burnt={burnt && !right ? '1' : '0'}>
      <svg viewBox="0 0 440 170" className="flowsvg" role="img" aria-label="Transformer terminals H1 to H4 and X1, X2">
        {['H1', 'H2', 'H3', 'H4'].map((t, i) => <g key={t}><circle cx={40 + i * 50} cy="60" r="7" className="xterm" /><text x={40 + i * 50} y="46" textAnchor="middle" className="rtag">{t}</text></g>)}
        <text x="40" y="26" className="ftxt">480 V in on H1 and H4</text>
        {right ? <path d="M90 60 Q115 100 140 60" className="xjump ok" /> : <><path d="M40 60 Q90 105 140 60" className="xjump bad" /><path d="M90 60 Q140 105 190 60" className="xjump bad" /></>}
        <text x="115" y="108" textAnchor="middle" className="psub2">{right ? 'jumper H2–H3' : 'jumpers H1–H3 and H2–H4'}</text>
        <rect x="240" y="40" width="80" height="50" rx="8" className="xcore" /><text x="280" y="70" textAnchor="middle" className="ptitle2">T1</text>
        <circle cx="345" cy="55" r="6" className="xterm" /><text x="345" y="42" className="rtag">X1</text><circle cx="345" cy="80" r="6" className="xterm" /><text x="345" y="100" className="rtag">X2</text>
        <text x="375" y="72" className={'ftxt wbold'} style={{ fill: right ? '#25e07c' : '#ff4d5e' }}>{out} V</text>
        <g transform="translate(300 135)"><rect x="-40" y="-14" width="80" height="28" rx="14" className={'xcoil' + (burnt && !right ? ' burnt' : '')} /><text y="5" textAnchor="middle" className="psub2">{burnt && !right ? '🔥 coil burnt' : '120 V coil'}</text></g>
        <text x="30" y="150" className="ftxt">{right ? 'Right taps: the 120 V coil is happy.' : 'Wrong taps: double the voltage on a 120 V coil.'}</text>
      </svg>
      <div className="wctrls"><ToggleBtn act="taps-480" on={right} onClick={() => setTaps('480')}>Wire for 480 V (H2–H3)</ToggleBtn><ToggleBtn act="taps-240" on={!right} onClick={() => setTaps('240')}>Wire for 240 V (wrong here)</ToggleBtn><button type="button" className="wbtn" data-act="newcoil" disabled={!burnt || !right} onClick={() => setBurnt(false)}>Fit a new coil</button></div>
    </div>
  );
}

// ---------- fuse on the control side ----------
export function ShortFuse({ w }) {
  const { emit } = useEmit();
  const [fuse, setFuse] = useState(true), [shorted, setShorted] = useState(false);
  const blown = fuse && shorted;
  useEffect(() => { if (blown) emit('fuse-saved'); if (shorted && !fuse) emit('no-fuse'); }, [blown, shorted, fuse]); // eslint-disable-line
  const state = !shorted ? 'ok' : fuse ? 'blown' : 'hot';
  return (
    <div className="sfuse" data-state={state} data-fuse={fuse ? '1' : '0'}>
      <svg viewBox="0 0 440 130" className="flowsvg" role="img" aria-label="Control transformer secondary with a fuse and a short circuit">
        <rect x="20" y="40" width="60" height="50" rx="8" className="xcore" /><text x="50" y="70" textAnchor="middle" className="ptitle2">T1</text>
        <line x1="80" y1="52" x2={fuse ? 150 : 330} y2="52" className={'sw ' + (state === 'hot' ? 'hot' : shorted && fuse ? 'dead' : 'live')} />
        {fuse && <g><rect x="150" y="40" width="40" height="24" rx="4" className={'gfuse' + (blown ? ' blown' : '')} /><text x="170" y="56" textAnchor="middle" className="psub2">{blown ? '✖ F6' : 'F6'}</text></g>}
        {fuse && <line x1="190" y1="52" x2="330" y2="52" className={'sw ' + (blown ? 'dead' : 'live')} />}
        <rect x="330" y="40" width="80" height="50" rx="8" className="xcore" /><text x="370" y="70" textAnchor="middle" className="ptitle2">control</text>
        <line x1="80" y1="78" x2="330" y2="78" className={'sw ' + (blown ? 'dead' : state === 'hot' ? 'hot' : 'live')} />
        {shorted && <text x="250" y="48" className="gspark2">⚡</text>}
        <text x="20" y="116" className="ftxt wbold">{state === 'ok' ? 'Normal: 120 V reaches the control devices.' : state === 'blown' ? 'Short circuit: F6 blew in an instant. The wire stayed cool.' : 'No fuse: huge current, the wire overheats. Fire risk!'}</text>
      </svg>
      <div className="wctrls"><ToggleBtn act="fuse" on={fuse} onClick={() => { setFuse((f) => !f); setShorted(false); }}>{fuse ? '🛡 Fuse fitted' : '⛔ No fuse'}</ToggleBtn><ToggleBtn act="short" on={shorted} onClick={() => setShorted((s) => !s)}>{shorted ? '↺ Clear the short' : '⚡ Short the 120 V wiring'}</ToggleBtn></div>
    </div>
  );
}

// ---------- checklist ----------
export function Checklist({ w }) {
  const { emit } = useEmit();
  const [on, setOn] = useState(() => new Set());
  const flip = (i) => setOn((s) => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); if (n.size === w.items.length) emit('all'); return n; });
  return (
    <div className="chk" data-count={on.size}>
      <ul>{w.items.map((t, i) => <li key={i}><label className={on.has(i) ? 'on' : ''}><input type="checkbox" checked={on.has(i)} data-act={'item-' + i} onChange={() => flip(i)} /> <Rich text={t} /></label></li>)}</ul>
      <p className="freadout small">{on.size} of {w.items.length} ready</p>
    </div>
  );
}

// ---------- NC + stop vs NO + relay: cut the wire ----------
const L_RUNGS = [{ logic: ['NC:STOP_PB', { or: [['NO:START_PB'], ['K:K1']] }], coil: 'K1', label: 'motor coil' }];
const R_RUNGS = [{ logic: ['NO:STOP_PB'], coil: 'K2', label: 'stop relay' }, { logic: ['KB:K2', { or: [['NO:START_PB'], ['K:K1']] }], coil: 'K1', label: 'motor coil' }];
function Side({ kind }) {
  const left = kind === 'L';
  const rungs = left ? L_RUNGS : R_RUNGS;
  const rb = useRungs(rungs, { prefix: kind + ':' });
  const k1 = !!rb.solved.coils.K1; const cut = !!rb.s.cut.STOP_PB; const pressed = !!rb.s.dev.STOP_PB;
  const hazard = !left && cut && k1;
  const devices = [{ tag: 'STOP_PB', desig: 'S2', label: 'STOP', kind: 'pb', wiring: left ? 'NC' : 'NO', color: 'red', cuttable: true }, { tag: 'START_PB', desig: 'S3', label: 'START', kind: 'pb', wiring: 'NO', color: 'green' }];
  return (
    <div className={'side ' + (left ? 'good' : 'bad')} data-kind={left ? 'nc' : 'no'} data-motor={k1 ? '1' : '0'} data-cut={cut ? '1' : '0'} data-hazard={hazard ? '1' : '0'}>
      <div className="shead"><b>{left ? 'Stop wired NC' : 'Stop wired NO + relay'}</b><span className={'stag ' + (left ? 'ok' : 'no')}>{left ? 'FAIL-SAFE' : 'NOT FAIL-SAFE'}</span></div>
      <p className="small muted">{left ? 'The Stop contact is in series with the coil. Closed at rest.' : 'Stop only energizes relay K2; K2\'s NC contact is in series with the coil.'}</p>
      <RungDrawing rungs={rungs} solved={rb.solved} devices={devices} />
      <RungDevices devices={devices} rb={rb} />
      <OutputIcon out={{ coil: 'K1', label: 'Motor', onText: 'RUNNING', offText: 'STOPPED' }} on={k1} />
      <p className={'sresult small' + (hazard ? ' haz' : '')}>{
        left ? (cut ? 'Wire cut: the coil loses power at once and the motor will not start. You notice immediately. That is fail-safe.' : pressed ? 'Stop pressed: the NC contact opens and the motor stops.' : 'Normal: Start runs it, Stop stops it.')
          : (cut ? (k1 ? 'Wire cut: the motor keeps running and pressing STOP does nothing. DANGEROUS.' : 'Wire cut: the relay can never energize, so the motor can run with no working Stop.') : pressed ? 'Stop pressed: K2 energizes, its NC contact opens, motor stops.' : 'Normal: works the same as the left side...until a wire breaks.')}</p>
    </div>
  );
}
export function StopCompare() { return <div className="stopcmp"><Side kind="L" /><Side kind="R" /></div>; }

// ---------- generic mini lab: rungs + devices + outputs ----------
export function RungLabWidget({ w }) {
  const rb = useRungs(w.rungs);
  return (
    <div className="rlab" data-coils={Object.entries(rb.solved.coils).filter(([, v]) => v).map(([k]) => k).join(' ')}>
      <RungDrawing rungs={w.rungs} solved={rb.solved} devices={w.devices} />
      <RungDevices devices={w.devices} rb={rb} />
      <div className="wouts">{(w.outputs || []).map((o) => <OutputIcon key={o.coil} out={o} on={!!rb.solved.coils[o.coil]} />)}</div>
    </div>
  );
}
