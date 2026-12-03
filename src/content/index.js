// Single entry point for content: lessons, glossary, and values derived from them.
import { GLOSSARY } from './glossary.js';
import { LESSONS } from './lessons/index.js';
import { ROADMAP } from './roadmap.js';
import { lessonTexts, termIdsIn } from './text.js';

export { GLOSSARY, LESSONS, ROADMAP };
export const getLesson = (id) => LESSONS.find((l) => l.id === id) || null;
export const getTerm = (id) => GLOSSARY.find((g) => g.id === id) || null;

const GLOSS_INDEX = new Map(GLOSSARY.map((g) => [g.id, g]));
export const glossaryMap = () => GLOSS_INDEX;

// term id -> sorted list of lesson ids whose text links to it (computed, never hand-written)
export function lessonsByTerm() {
  const m = new Map();
  for (const l of LESSONS) {
    for (const { text } of lessonTexts(l)) for (const id of termIdsIn(text)) {
      if (!m.has(id)) m.set(id, new Set());
      m.get(id).add(l.id);
    }
  }
  return new Map([...m].map(([k, v]) => [k, [...v].sort()]));
}
export const termLessons = (id) => lessonsByTerm().get(id) || [];
