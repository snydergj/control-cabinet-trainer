// Tutor hook for wrong quiz answers. Prewritten explanations live with each question in the lesson
// file (src/content/lessons/lesson-NN.js). The LLM hook below is stubbed and OFF.
// If you ever enable it, point `endpoint` at your own backend that holds any provider key
// server-side. Never put an API key in this app.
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
