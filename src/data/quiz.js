// Check step: 6 questions. Wrong-answer explanations are prewritten (no LLM needed).
// Section numbers only; verify every value against the code edition you work to.
export const PASS_MARK = 5; // of 6

export const QUIZ = [
  { id: 'Q1', topic: 'Which FLA', q: 'A 5 HP, 3-phase, 460 V motor. Which full-load current do you use to size the disconnect, branch fuses and conductors?',
    opts: [
      { text: 'Nameplate FLA, say 7.0 A', ok: false, why: 'Nameplate FLA is for setting the overload relay (NEC 430.6(A)(2)). The disconnect, branch device and conductors are sized from the table value, so swapping in a motor with a different nameplate does not invalidate the circuit.' },
      { text: '7.6 A from Table 430.250', ok: true, why: 'Right. 5 HP in the 460 V column. A 480 V system uses the 460 V motor column.' },
      { text: '15.2 A', ok: false, why: 'That is the 230 V column, about double. Same horsepower at half the voltage draws twice the current. Check the column against the motor voltage.' },
      { text: '4.5 A from 3730 W / (1.73 x 480 V)', ok: false, why: 'That assumes 100% efficiency and unity power factor. Real motors draw more; the code table already accounts for typical efficiency and power factor, which is why you look it up.' },
    ] },
  { id: 'Q2', topic: 'What the overload does', q: 'What is the overload relay actually protecting against?',
    opts: [
      { text: 'Phase-to-phase short circuits', ok: false, why: 'Far too slow for that. Short circuits are the branch fuses\' job; a thermal overload takes seconds to minutes to act.' },
      { text: 'Sustained overcurrent that overheats the motor and its conductors', ok: true, why: 'Right. Jams, locked rotor, single-phasing, or simply too much load. It responds to heating over time, not instantaneous current.' },
      { text: 'Loss of control voltage', ok: false, why: 'It does not sense voltage. Losing control power just drops the coil, which is a different function.' },
      { text: 'Wrong direction of rotation', ok: false, why: 'Phase reversal needs a phase monitor relay. An overload can\'t tell L1-L2-L3 from L3-L2-L1.' },
    ] },
  { id: 'Q3', topic: 'Overload setting', q: 'Motor nameplate: 7.0 A FLA, service factor 1.15. What is the maximum overload trip setting under the general rule in NEC 430.32(A)(1)?',
    opts: [
      { text: '7.0 A', ok: false, why: 'That is 100%, a common place to start the dial, but the question asks for the maximum.' },
      { text: '8.75 A', ok: true, why: 'Right. 125% of 7.0 A for a service factor of 1.15 or more (motors without that marking get a lower percentage).' },
      { text: '9.5 A', ok: false, why: 'That is 125% of the table value (7.6 A). Overloads are set from the nameplate, not the table.' },
      { text: '9.8 A', ok: false, why: 'That is 140%, an exception ceiling for when the normal setting won\'t ride through starting (430.32(C)). Not the starting point.' },
    ] },
  { id: 'Q4', topic: 'Branch fuse size', q: 'Using dual-element time-delay fuses, what is the largest standard fuse the general rule in Table 430.52 allows for 7.6 A table FLA?',
    opts: [
      { text: '10 A', ok: false, why: 'Allowed and often fine if the motor starts reliably, but it is below the maximum.' },
      { text: '15 A', ok: true, why: 'Right. 175% x 7.6 A = 13.3 A, then round up to the next standard size, 15 A (430.52(C)(1), standard sizes in 240.6(A)).' },
      { text: '20 A', ok: false, why: 'You only get there through the exception for when 15 A won\'t carry the starting current. Not the general rule.' },
      { text: '25 A', ok: false, why: 'That comes from the non-time-delay fuse row (300%). Wrong fuse type for this question.' },
    ] },
  { id: 'Q5', topic: 'E-stop wiring', q: 'Where does the E-stop go in this starter, and what kind of contact is it?',
    opts: [
      { text: 'NC contact in series with the coil circuit', ok: true, why: 'Right. Pressing it, or a broken wire, de-energizes the coil. Fail-safe by construction.' },
      { text: 'NO contact in parallel with Start', ok: false, why: 'Pressing it would try to start the motor. Series vs parallel and NO vs NC are the whole game here.' },
      { text: 'NO contact across the coil to short it', ok: false, why: 'That deliberately shorts the control transformer and relies on a fuse to clear, and it does nothing if the wire breaks.' },
      { text: 'NC contact in the 480 V line to the contactor', ok: false, why: 'A 22 mm pilot device isn\'t rated to break motor current at 480 V. Stopping is done in the control circuit; the contactor does the power switching.' },
    ] },
  { id: 'Q6', topic: 'Transformer sizing', q: 'Which check is easiest to miss when sizing a 480 to 120 V control transformer?',
    opts: [
      { text: 'Total sealed VA of every coil and lamp', ok: false, why: 'Necessary but not enough. Sealed VA is the steady-state load and most people stop there.' },
      { text: 'Sealed VA plus the pull-in (inrush) VA of the biggest coil, at low input voltage', ok: true, why: 'Right. A coil pulling in draws several times its sealed VA and the secondary sags; sag too far and the contactor chatters or won\'t close.' },
      { text: 'The motor horsepower', ok: false, why: 'The control transformer never sees the motor. Its load is the coils, pilot lights and other 120 V devices.' },
      { text: 'The motor\'s FLA', ok: false, why: 'The motor is on the power side. Transformer current comes from VA divided by voltage, not from the motor.' },
    ] },
];

// LLM tutor hook: stubbed and OFF. If you ever enable it, point `endpoint` at your own
// backend that holds any provider key server-side. Never put an API key in this app.
export const LLM_CONFIG = { enabled: false, endpoint: '' };

export async function explainWrongAnswer(question, chosenIndex) {
  const pre = question.opts[chosenIndex].why;
  if (!LLM_CONFIG.enabled || !LLM_CONFIG.endpoint) return { source: 'prewritten', text: pre };
  try {
    const r = await fetch(LLM_CONFIG.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ questionId: question.id, chosenIndex, prewritten: pre }) });
    const j = await r.json();
    return { source: 'llm', text: j.text || pre };
  } catch { return { source: 'prewritten', text: pre }; }
}
