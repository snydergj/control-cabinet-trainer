import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ReactFlow, ReactFlowProvider, Background, Controls, Handle, Position, useNodesState, useEdgesState, useReactFlow, ConnectionMode, addEdge } from '@xyflow/react';
import { PARTS, PALETTE, WIRE_COLORS, SCENARIO } from './data/parts.js';
import { PLATE, fixedNodes, referenceBuild, VARIANTS, variantBuild, nextTag } from './data/scenario.js';
import { TIPS, tipPool } from './data/tips.js';
import { createTipGate, TIP_DEFAULTS } from './engine/tipGate.js';
import { CabRand } from './engine/rand.js';
import { LLM_CONFIG } from './data/quiz.js';
import PartSvg from './components/PartSvg.jsx';
import { QuizView, ReviewView, FindingList } from './components/Views.jsx';
import SlideDeck from './components/SlideDeck.jsx';
import GlossaryPage from './components/GlossaryPage.jsx';
import Home from './components/Home.jsx';
import MiniBuild from './components/MiniBuild.jsx';
import Feedback from './components/Feedback.jsx';
import { BUILD_EXAMPLES } from './content/buildExamples.js';
import { parseHash as parseRoute, href, STEP_LABELS } from './routes.js';
import { lockInfo } from './engine/progress.js';
import { COURSE } from './config.js';
import { GlossaryProvider } from './components/Rich.jsx';
import { LESSONS, getLesson } from './content/index.js';
import { runChecks } from './engine/rules.js';
import { buildModel } from './engine/nets.js';
import { simulate } from './engine/sim.js';

const STORE = 'cct.m1.v1';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } };
const save = (s) => { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* private mode */ } };

const plateNode = { id: '__plate', type: 'plate', position: { x: 0, y: 0 }, data: {}, draggable: false, selectable: false, deletable: false, focusable: false, zIndex: -1, style: { pointerEvents: 'none' } };

function PlateNode() {
  return (
    <div className="plate" style={{ width: PLATE.w, height: PLATE.h }}>
      <div className="duct" style={{ top: 120 }} /><div className="duct" style={{ top: 455 }} /><div className="duct" style={{ top: 815 }} />
      <span className="platelabel">BACKPLATE · drop parts anywhere</span>
    </div>
  );
}

function PartNode({ data, selected }) {
  const def = PARTS[data.defId];
  if (!def) return null;
  return (
    <div className={'part' + (data.flagged ? ' flagged' : '') + (selected ? ' sel' : '') + (def.fixed ? ' fixed' : '')} style={{ width: def.w, height: def.h }} data-part={data.defId} data-tag={data.tag} title={def.name}>
      <PartSvg def={def} state={data.live || {}} />
      <div className="ptag">{data.tag}</div>
      {def.terminals.map((t) => (
        <Handle key={t.id} id={t.id} type="source" position={t.side === 'top' ? Position.Top : Position.Bottom} style={{ left: t.x }} className={'term term-' + t.type} data-term={t.id} title={`${data.tag}:${t.id} (${t.type})`} />
      ))}
      {def.terminals.map((t) => <span key={'l' + t.id} className={'tlabel t-' + t.side} style={{ left: t.x }}>{t.label}</span>)}
    </div>
  );
}
const nodeTypes = { part: PartNode, plate: PlateNode };

const termType = (nodes, id, h) => { const n = nodes.find((x) => x.id === id); return n && PARTS[n.data.defId] ? (PARTS[n.data.defId].terminals.find((t) => t.id === h) || {}).type : null; };
const wireKind = (nodes, e) => {
  const a = termType(nodes, e.source, e.sourceHandle), b = termType(nodes, e.target, e.targetHandle);
  if (a === b) return a;
  if ((a === 'pe' && e.targetHandle === 'X2') || (b === 'pe' && e.sourceHandle === 'X2')) return 'pe';
  return 'mixed';
};

function Palette({ armed, setArmed }) {
  return (
    <aside className="palette" id="palette">
      <h3>Parts</h3>
      <p className="small muted">Drag onto the backplate, or click a part then click the backplate.</p>
      {PALETTE.map((g) => (
        <div key={g.group} className="pgroup">
          <div className="pgname">{g.group}</div>
          {g.items.map((id) => {
            const d = PARTS[id];
            return (
              <div key={id} className={'chip' + (armed === id ? ' armed' : '')} draggable data-def={id}
                onDragStart={(e) => { e.dataTransfer.setData('application/cct', id); e.dataTransfer.effectAllowed = 'move'; }}
                onClick={() => setArmed(armed === id ? null : id)} title={d.desc}>
                <div className="chipsvg"><PartSvg def={d} /></div>
                <div><span className="nm">{d.short}</span><span className="ds">{d.desc}</span></div>
              </div>
            );
          })}
        </div>
      ))}
    </aside>
  );
}

function Builder({ nodes, setNodes, onNodesChange, edges, setEdges, onEdgesChange, tips, apiRef, onClean }) {
  const rf = useReactFlow();
  const wrap = useRef(null);
  const [armed, setArmed] = useState(null);
  const [wireMode, setWireMode] = useState(false);
  const [result, setResult] = useState(null);
  const [inputs, setInputs] = useState({ disc: true, startPressed: false, stopPressed: false, estopOpen: false, olTrip: false });
  const [coils, setCoils] = useState(new Set());

  const partNodes = useMemo(() => nodes.filter((n) => n.type === 'part'), [nodes]);
  const model = useMemo(() => buildModel(partNodes, edges), [partNodes, edges]);
  const live = useMemo(() => simulate(model, inputs, coils), [model, inputs, coils]);
  useEffect(() => { const a = [...live.coils].sort().join(), b = [...coils].sort().join(); if (a !== b) setCoils(new Set(live.coils)); }, [live, coils]);

  const addPart = useCallback((defId, pos) => {
    setNodes((ns) => {
      const def = PARTS[defId];
      const id = defId + '_' + Math.random().toString(36).slice(2, 7);
      const tag = nextTag(defId, ns.filter((n) => n.type === 'part'));
      return [...ns, { id, type: 'part', position: { x: Math.round(pos.x - def.w / 2), y: Math.round(pos.y - def.h / 2) }, data: { defId, tag } }];
    });
    tips.offer('place:' + PARTS[defId].role, tipPool.place(PARTS[defId].role), 'on place');
  }, [setNodes, tips]);

  const onDrop = (e) => { e.preventDefault(); const id = e.dataTransfer.getData('application/cct'); if (!id || !PARTS[id]) return; addPart(id, rf.screenToFlowPosition({ x: e.clientX, y: e.clientY })); };
  const onPaneClick = (e) => { if (!armed) return; addPart(armed, rf.screenToFlowPosition({ x: e.clientX, y: e.clientY })); setArmed(null); };
  const isValidConnection = useCallback((c) => {
    if (c.source === c.target && c.sourceHandle === c.targetHandle) return false;
    const a = termType(nodes, c.source, c.sourceHandle), b = termType(nodes, c.target, c.targetHandle);
    if (!a || !b) return false;
    const peOk = (x, y, h) => x !== 'pe' || y === 'pe' || h === 'X2';
    if (!peOk(a, b, c.targetHandle) || !peOk(b, a, c.sourceHandle)) return false;
    return !edges.some((e) => (e.source === c.source && e.sourceHandle === c.sourceHandle && e.target === c.target && e.targetHandle === c.targetHandle) || (e.source === c.target && e.sourceHandle === c.targetHandle && e.target === c.source && e.targetHandle === c.sourceHandle));
  }, [nodes, edges]);
  const onConnect = useCallback((c) => setEdges((es) => addEdge({ ...c, id: 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }, es)), [setEdges]);

  const flagged = useMemo(() => new Set(result ? result.findings.flatMap((f) => f.nodeIds) : []), [result]);
  const shownNodes = useMemo(() => [plateNode, ...nodes.map((n) => {
    const def = PARTS[n.data.defId]; if (!def) return n;
    const lv = def.role === 'contactor' ? { energized: live.coils.has(n.id) } : def.role === 'motor' ? { running: live.running } : def.role === 'estop' ? { pressed: inputs.estopOpen } : def.role === 'stop' ? { pressed: inputs.stopPressed } : def.role === 'start' ? { pressed: inputs.startPressed } : def.role === 'overload' ? { tripped: inputs.olTrip } : {};
    return { ...n, data: { ...n.data, flagged: flagged.has(n.id), live: lv }, zIndex: 1 };
  })], [nodes, flagged, live, inputs]);
  const shownEdges = useMemo(() => edges.map((e) => { const k = wireKind(nodes, e); return { ...e, type: 'smoothstep', className: 'wire wire-' + k, style: { stroke: WIRE_COLORS[k], strokeWidth: e.selected ? 4 : 2.5, strokeDasharray: k === 'mixed' ? '6 4' : undefined }, data: { kind: k } }; }), [edges, nodes]);

  const check = useCallback(() => {
    const r = runChecks(nodes, edges); setResult(r);
    if (r.clean && onClean) onClean();
    const f = r.findings.find((x) => x.mistake && tipPool.mistake(x.mistake).length);
    if (f) tips.offer('mistake:' + f.mistake, tipPool.mistake(f.mistake), 'after mistake: ' + f.title);
    return r;
  }, [nodes, edges, tips, onClean]);
  useEffect(() => { setResult(null); }, [edges.length, nodes.length]);

  const setBuild = useCallback((b) => { setNodes(b.nodes); setEdges(b.edges); setCoils(new Set()); setTimeout(() => rf.fitView({ padding: 0.04 }), 30); }, [setNodes, setEdges, rf]);
  const deleteSelected = () => {
    const del = new Set(nodes.filter((n) => n.selected && !PARTS[n.data.defId]?.fixed).map((n) => n.id));
    setNodes((ns) => ns.filter((n) => !del.has(n.id)));
    setEdges((es) => es.filter((e) => !e.selected && !del.has(e.source) && !del.has(e.target)));
  };
  apiRef.current = { setBuild, check, addPart, inputs: setInputs, live: () => ({ coils: [...live.coils], running: live.running }), fitView: () => rf.fitView({ padding: 0.04 }) };

  const hold = (key) => ({ onPointerDown: () => setInputs((s) => ({ ...s, [key]: true })), onPointerUp: () => setInputs((s) => ({ ...s, [key]: false })), onPointerLeave: () => setInputs((s) => (s[key] ? { ...s, [key]: false } : s)) });
  const k1 = partNodes.find((n) => PARTS[n.data.defId].role === 'contactor');

  return (
    <div className="builder">
      <Palette armed={armed} setArmed={setArmed} />
      <div className="canvascol">
        <div className="toolbar">
          <div className="seg"><button className={'btn sm' + (!wireMode ? ' on' : '')} id="toolSelect" onClick={() => setWireMode(false)}>Select / move</button><button className={'btn sm' + (wireMode ? ' on' : '')} id="toolWire" onClick={() => setWireMode(true)}>Wire tool</button></div>
          <button className="btn sm" id="delBtn" onClick={deleteSelected}>Delete selected</button>
          <button className="btn sm ghost" id="clearBtn" onClick={() => setBuild({ nodes: fixedNodes(), edges: [] })}>Clear backplate</button>
          <span className="sp" />
          <select className="btn sm" id="demoSel" value="" onChange={(e) => { const v = e.target.value; if (v === 'ref') setBuild(referenceBuild()); else if (v) setBuild(variantBuild(v)); }}>
            <option value="">Load example…</option><option value="ref">Reference build (answer key)</option>
            {Object.entries(VARIANTS).map(([k, v]) => <option key={k} value={k}>Broken demo: {v.label}</option>)}
          </select>
          <button className="btn sm primary" id="checkBtn" onClick={check}>Check build</button>
        </div>
        <div className={'canvas' + (wireMode ? ' wiring' : '') + (armed ? ' armedpane' : '')} ref={wrap} onDrop={onDrop} onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}>
          <ReactFlow nodes={shownNodes} edges={shownEdges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
            onConnect={onConnect} isValidConnection={isValidConnection} connectionMode={ConnectionMode.Loose} onPaneClick={onPaneClick}
            nodesDraggable={!wireMode} deleteKeyCode={['Backspace', 'Delete']} fitView fitViewOptions={{ padding: 0.04 }} minZoom={0.25} maxZoom={2.5}
            connectionLineStyle={{ stroke: '#e07b00', strokeWidth: 2.5 }} snapToGrid snapGrid={[5, 5]} proOptions={{ hideAttribution: false }}>
            <Background gap={20} color="#26324a" />
            <Controls showInteractive={false} />
          </ReactFlow>
          <div className="legend"><span><i style={{ background: WIRE_COLORS.power }} />Power</span><span><i style={{ background: WIRE_COLORS.control }} />Control</span><span><i style={{ background: WIRE_COLORS.pe }} />PE</span><span><i style={{ background: WIRE_COLORS.mixed }} />Mixed</span></div>
        </div>
      </div>
      <aside className="side">
        <div className="panel" id="livePanel">
          <h3>Live test</h3>
          <div className="livebtns">
            <button className={'btn sm' + (inputs.disc ? ' on' : '')} id="liveDisc" onClick={() => setInputs((s) => ({ ...s, disc: !s.disc }))}>Q1 {inputs.disc ? 'ON' : 'OFF'}</button>
            <button className="btn sm green" id="liveStart" {...hold('startPressed')}>Start (hold)</button>
            <button className="btn sm red" id="liveStop" {...hold('stopPressed')}>Stop (hold)</button>
            <button className={'btn sm estop' + (inputs.estopOpen ? ' on' : '')} id="liveEstop" onClick={() => setInputs((s) => ({ ...s, estopOpen: !s.estopOpen }))}>{inputs.estopOpen ? 'E-stop latched (twist)' : 'E-stop'}</button>
            <button className={'btn sm' + (inputs.olTrip ? ' on' : '')} id="liveOL" onClick={() => setInputs((s) => ({ ...s, olTrip: !s.olTrip }))}>{inputs.olTrip ? 'OL tripped (reset)' : 'Trip overload'}</button>
          </div>
          <div className="status" id="liveStatus"><span className={'dot ' + (k1 && live.coils.has(k1.id) ? 'on' : '')} />{k1 ? `${k1.data.tag} coil ${live.coils.has(k1.id) ? 'energized' : 'off'}` : 'No contactor yet'} · <span className={'dot ' + (live.running ? 'on' : '')} />Motor {live.running ? 'running' : 'stopped'}</div>
          {live.shorts.length > 0 && <div className="small bad">Short circuit: {live.shorts.join(', ')}</div>}
        </div>
        <div className="panel" id="checkPanel">
          <h3>Checker {result && <span className="small muted">· {result.counts.unsafe} unsafe · {result.counts.broken} broken · {result.counts.sloppy} sloppy</span>}</h3>
          {!result ? <p className="small muted">Place parts, wire them, then press <b>Check build</b>. Offending parts get a red outline.</p> : <FindingList result={result} />}
        </div>
        <TipPanel tips={tips} />
      </aside>
    </div>
  );
}

function TipPanel({ tips }) {
  return (
    <div className="panel tips" id="tipPanel">
      <h3>Pro tips</h3>
      {tips.log.length === 0 ? <p className="small muted">Tips show up as you place parts, make mistakes, or get stuck.</p> :
        tips.log.slice(0, 5).map((t, k) => <div key={t.at + t.id} className={'tip' + (k === 0 ? ' latest' : '')} data-tip={t.id}><span className="why">{t.reason}</span>{TIPS[t.id].text}</div>)}
    </div>
  );
}

const TIPS_KEY = 'cct.tips.on';
function useTips() {
  const [log, setLog] = useState([]);
  const [toast, setToast] = useState(null);
  const [on, setOnState] = useState(() => { try { return localStorage.getItem(TIPS_KEY) !== '0'; } catch { return true; } });
  const cfg = useRef({ ...TIP_DEFAULTS });
  const gate = useRef(null);
  if (!gate.current) gate.current = createTipGate({ rand: CabRand, cfg: cfg.current });
  gate.current.enabled = on;
  const push = useCallback((id, reason) => { const at = Date.now(); setLog((l) => [{ id, reason, at }, ...l].slice(0, 30)); setToast({ id, reason, at }); }, []);
  // random + occasional: chance roll, cooldown, no repeats until the pool is used up
  const offer = useCallback((key, ids, reason) => { const id = gate.current.offer(key, ids); if (id) push(id, reason); return id; }, [push]);
  // forced (tests, hand-made): skips the dice, still starts the cooldown
  const show = useCallback((id, reason) => { gate.current.force('forced', id); push(id, reason); }, [push]);
  const setOn = useCallback((v) => { setOnState(v); try { localStorage.setItem(TIPS_KEY, v ? '1' : '0'); } catch { /* ignore */ } if (!v) setToast(null); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), cfg.current.hideMs); return () => clearTimeout(t); }, [toast]);
  return useMemo(() => ({ log, toast, show, offer, cfg, gate: gate.current, on, setOn, dismiss: () => setToast(null) }), [log, toast, show, offer, on, setOn]);
}

const go = (hash) => { window.location.hash = String(hash).replace(/^#/, ''); };
const parseHash = () => parseRoute(window.location.hash);

function DemoBuild({ name }) {
  const b = BUILD_EXAMPLES[name];
  return (
    <section className="view build mini" id="demoBuild">
      <div className="viewhead"><div><h2>Build framework demo</h2><p className="muted">Examples: {Object.keys(BUILD_EXAMPLES).map((k) => <a key={k} className="chip-sm" href={'#demo/build/' + k}>{k}</a>)}</p></div></div>
      {b ? <MiniBuild key={name} build={b} fixedKey={name} /> : <p className="muted">Pick an example above.</p>}
    </section>
  );
}

export default function App() {
  const saved = useRef(load()).current;
  const [route, setRoute] = useState(parseHash());
  useEffect(() => { const f = () => setRoute(parseHash()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const [passed, setPassed] = useState(saved.passedLessons || (saved.passed ? { 'lesson-01': true } : {}));
  const [built, setBuilt] = useState(saved.builtLessons || {});
  const init = saved.nodes && saved.nodes.length ? { nodes: saved.nodes, edges: saved.edges || [] } : { nodes: fixedNodes(), edges: [] };
  const [nodes, setNodes, onNodesChange] = useNodesState(init.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(init.edges);
  const tips = useTips();
  const buildApi = useRef(null);
  const quizApi = useRef(null);

  const lesson = route.view === 'lesson' ? getLesson(route.lessonId) : null;
  const step = route.view === 'lesson' && lesson ? route.step : null;
  const canvasBuild = !!(lesson && lesson.build && lesson.build.scenario);
  const miniBuild = !!(lesson && lesson.build && lesson.build.kind === 'mini');
  const steps = lesson ? (canvasBuild ? ['learn', 'quiz', 'build', 'review'] : miniBuild ? ['learn', 'quiz', 'build'] : ['learn', 'quiz']) : [];
  const isPassed = lesson ? !!passed[lesson.id] : false;
  const locked = (k) => (k === 'build' || k === 'review') && !isPassed;

  useEffect(() => { save({ passedLessons: passed, builtLessons: built, nodes: nodes.map(({ id, type, position, data, deletable }) => ({ id, type, position, data: { defId: data.defId, tag: data.tag }, deletable })), edges: edges.map(({ id, source, sourceHandle, target, targetHandle }) => ({ id, source, sourceHandle, target, targetHandle })) }); }, [passed, built, nodes, edges]);
  useEffect(() => { document.body.dataset.step = step || route.view; window.scrollTo(0, 0); }, [step, route.view, route.key]);
  // a locked step in the URL falls back to Learn
  useEffect(() => { if (lesson && (locked(route.step) || !steps.includes(route.step))) go(href.lesson(lesson)); }); // eslint-disable-line

  // idle tip while on Build
  useEffect(() => {
    if (step !== 'build') return;
    let t;
    const arm = () => { clearTimeout(t); t = setTimeout(() => tips.offer('idle', ['T10', ...tipPool.general()], 'on idle'), tips.cfg.current.idleMs); };
    arm();
    const ev = ['pointerdown', 'keydown', 'wheel'];
    ev.forEach((x) => window.addEventListener(x, arm));
    return () => { clearTimeout(t); ev.forEach((x) => window.removeEventListener(x, arm)); };
  }, [step, tips]);

  const gotoStep = (k) => { if (!lesson || locked(k) || !steps.includes(k)) return; go(href.lesson(lesson, k)); };
  useEffect(() => {
    window.CCT = {
      version: '0.4.0', LLM_CONFIG, built: () => ({ ...built }), course: COURSE.name, goto: gotoStep, step: () => step, route: () => route,
      open: (lessonId, st = 'learn', slide = 1) => go(`/lesson/${lessonId}/${st}/${slide}`), home: () => go('/'), glossary: (id) => go('/glossary' + (id ? '/' + id : '')),
      slideIds: (lessonId) => (getLesson(lessonId)?.slides || []).map((x) => x.id),
      lessons: LESSONS.map((l) => ({ id: l.id, slides: l.slides.length, quiz: l.quiz.questions.length })),
      loadReference: () => buildApi.current?.setBuild(referenceBuild()),
      loadVariant: (k) => buildApi.current?.setBuild(variantBuild(k)),
      variants: Object.keys(VARIANTS),
      clear: () => buildApi.current?.setBuild({ nodes: fixedNodes(), edges: [] }),
      check: () => { const r = buildApi.current ? buildApi.current.check() : runChecks(nodes, edges); return { clean: r.clean, counts: r.counts, rules: r.findings.map((f) => f.id), findings: r.findings.map(({ id, sev, title }) => ({ id, sev, title })) }; },
      getBuild: () => ({ nodes: nodes.filter((n) => n.type === 'part').map((n) => ({ id: n.id, defId: n.data.defId, tag: n.data.tag, position: n.position })), edges: edges.map(({ id, source, sourceHandle, target, targetHandle }) => ({ id, source, sourceHandle, target, targetHandle })) }),
      sim: { set: (s) => buildApi.current?.inputs((x) => ({ ...x, ...s })), state: () => buildApi.current?.live() },
      quiz: { correctIndex: () => quizApi.current?.correctIndex(), state: () => quizApi.current?.state() },
      tips: { cfg: tips.cfg.current, log: () => tips.log, show: tips.show, offer: tips.offer, on: () => tips.on, setOn: tips.setOn, seed: (n) => { CabRand.seed(n); tips.gate.reset(); } },
    };
  });

  const onTip = useCallback((kind, arg) => {
    if (kind === 'widget') tips.offer('widget:' + arg, tipPool.widget(arg), 'while you play with it');
    else if (kind === 'slide') tips.offer('general', tipPool.general(), 'a quick tip');
  }, [tips]);
  const slideIndex = route.view === 'lesson' ? (route.slideId && lesson ? Math.max(0, lesson.slides.findIndex((x) => x.id === route.slideId)) : route.slide - 1) : 0;
  useEffect(() => { if (step === 'learn' && slideIndex > 0) onTip('slide'); }, [step, slideIndex, lesson && lesson.id]); // eslint-disable-line
  const markPassed = () => lesson && setPassed((p) => ({ ...p, [lesson.id]: true }));
  const markBuilt = useCallback(() => lesson && setBuilt((p) => (p[lesson.id] ? p : { ...p, [lesson.id]: true })), [lesson]);
  const lock = lesson ? lockInfo(lesson.number, LESSONS, { passed, built }) : null;
  const curSlide = lesson && step === 'learn' ? lesson.slides[Math.max(0, Math.min(slideIndex, lesson.slides.length - 1))] : null;

  return (
    <GlossaryProvider routeKey={route.key + ':' + (route.slide || '')}>
      <div className="app">
        <header className="top">
          <a className="brand" href="#/" aria-label="Home: lesson picker"><div className="logo"><span /><span /><span /></div>
            <div><h1>Cabinet Lab</h1><p className="sub">Control panels, step by step · beginner lessons</p></div></a>
          {lesson && (
            <nav id="stepper" className="stepper" aria-label={lesson.title}>
              <span className="lessonchip">Lesson {lesson.number}</span>
              {steps.map((k, i) => (
                <React.Fragment key={k}>{i > 0 && <span className="chev">›</span>}
                  <button data-step={k} aria-current={step === k ? 'step' : undefined} aria-disabled={locked(k) ? 'true' : 'false'} className={(step === k ? 'cur ' : '') + (locked(k) ? 'locked' : '')} onClick={() => gotoStep(k)} title={locked(k) ? 'Pass the Quiz (7 of 8) to unlock' : ''}>
                    <span className="n">{i + 1}</span>{STEP_LABELS[k]}{locked(k) && <span className="lock">🔒</span>}</button></React.Fragment>
              ))}
            </nav>
          )}
          <div className="topnav">
            <a className={'btn sm' + (route.view === 'home' ? ' on' : '')} id="homeLink" href="#/">Lessons</a>
            {lesson && <Feedback lesson={lesson} slideNumber={curSlide ? slideIndex + 1 : null} slideId={curSlide ? curSlide.id : null} step={step} />}
            <button type="button" className={'btn sm' + (tips.on ? ' on' : '')} id="tipsToggle" aria-pressed={tips.on} onClick={() => tips.setOn(!tips.on)} title="Pro tips pop up now and then. Click to turn them off or on.">💡 Tips: {tips.on ? 'on' : 'off'}</button>
            <a className={'btn sm' + (route.view === 'glossary' ? ' on' : '')} id="glossaryLink" href="#/glossary">📖 Glossary</a>
          </div>
        </header>
        <div className="disclaimer" id="disclaimer" role="note"><b>Training only.</b> Not a design tool, not engineering advice, and not a certification or proof of competency. Values are simplified examples; code references are section numbers only. Always follow the code edition your jurisdiction adopted, manufacturer data, and a qualified person.</div>
        <main>
          {route.view === 'home' && <Home passed={passed} built={built} />}
          {route.view === 'demo-build' && <DemoBuild name={route.name} />}
          {route.view === 'glossary' && <GlossaryPage focusId={route.id} />}
          {route.view === 'lesson' && !lesson && <div className="view"><h2>Lesson not found</h2><p><a href="#/">Back to the lesson picker</a></p></div>}
          {lesson && lock && <div className="view locknote" id="lockNote" role="note">🔒 <b>Soft lock.</b> Lesson {lock.needs} comes first ({[lock.quiz && 'its Quiz', lock.build && 'its Build'].filter(Boolean).join(' and ')} not done yet). You can read on anyway: nothing is blocked. <a href={href.lesson(LESSONS.find((l) => l.number === lock.needs))}>Go to Lesson {lock.needs}</a></div>}
          {lesson && step === 'learn' && <SlideDeck lesson={lesson} index={slideIndex} onIndex={(k) => go(href.slide(lesson, lesson.slides[k].id))} onFinish={() => go(href.lesson(lesson, 'quiz'))} onTip={onTip} />}
          {lesson && step === 'quiz' && <QuizView key={lesson.id} lesson={lesson} passed={isPassed} api={quizApi} onPass={markPassed}
            nextLabel={lesson.build ? 'Go to Build ›' : 'Back to lessons ›'} onNext={() => (lesson.build ? go(href.lesson(lesson, 'build')) : go('/'))} />}
          {lesson && miniBuild && step === 'build' && (
            <section id="buildView" className="view build mini">
              <div className="viewhead"><div><h2>Step 3 · Build</h2><p className="muted">A short hands-on task, graded by rules. {built[lesson.id] ? '✓ Done. You can redo it any time.' : ''}</p></div></div>
              <MiniBuild key={lesson.id} build={lesson.build} done={!!built[lesson.id]} onDone={markBuilt} />
              {built[lesson.id] && <p className="center"><a className="btn primary" id="backToLessons" href="#/">Back to lessons ›</a></p>}
            </section>
          )}
          {lesson && canvasBuild && step === 'build' && (
            <section id="buildView" className="view build">
              <div className="brief"><b>Job:</b> wire a 5 HP, 480 V across-the-line starter: disconnect, branch fuses, contactor with 120 VAC coil, overload, control transformer with primary and secondary fuses, E-stop, Stop and Start with seal-in, and grounding. Supply, motor and the backplate bond stud are already mounted. Stuck on a word? Tap <a href="#/glossary" target="_blank" rel="noreferrer">Glossary</a>. <button className="linkbtn" onClick={() => gotoStep('review')} id="toReview">Go to Review ›</button></div>
              <Builder nodes={nodes} setNodes={setNodes} onNodesChange={onNodesChange} edges={edges} setEdges={setEdges} onEdgesChange={onEdgesChange} tips={tips} apiRef={buildApi} onClean={markBuilt} />
            </section>
          )}
          {lesson && canvasBuild && step === 'review' && <ReviewView nodes={nodes} edges={edges} onBack={() => gotoStep('build')} />}
        </main>
        {tips.on && tips.toast && <div className="toast" id="toast" data-tip={tips.toast.id} onClick={tips.dismiss}><b>Pro tip</b> <span className="why">{tips.toast.reason}</span><div>{TIPS[tips.toast.id].text}</div></div>}
        <footer className="foot">Training only · not a design tool or certification · UL 508A and NEC cited by section number only; no code text reproduced · generic example parts, no vendor data · <span className="muted">LLM tutor: off</span></footer>
      </div>
    </GlossaryProvider>
  );
}

export function Root() { return <ReactFlowProvider><App /></ReactFlowProvider>; }
