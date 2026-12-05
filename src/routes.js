// Hash routes (pure: importable by node tests). Same shapes as the other two Labs:
//   #                      the lesson picker (the old #/ and #home forms also work)
//   #glossary  #glossary/<id>
//   #lesson/<n>            slides, from slide 1
//   #lesson/<n>/s/<slide>  one slide; <slide> is a slide id (#lesson/1/s/symbols-intro) or a number (#lesson/1/s/9)
//   #lesson/<n>/quiz  #lesson/<n>/build  #lesson/<n>/review
//   #demo/build/<name>     a worked example of the Build framework (not linked from the app)
// <n> is the lesson number (1) or the lesson id (lesson-01). The longer #/lesson/lesson-01/learn/5 form keeps working.
export const STEPS = ['learn', 'quiz', 'build', 'review'];
// What learners see. Internal route keys stay learn/quiz/build/review.
export const STEP_LABELS = { learn: 'Slides', quiz: 'Quiz', build: 'Build', review: 'Review' };

export const lessonKey = (x) => (/^\d+$/.test(String(x)) ? 'lesson-' + String(x).padStart(2, '0') : String(x));
export const lessonNumberPart = (lessonId) => { const m = /^lesson-0*(\d+)$/.exec(String(lessonId)); return m ? m[1] : String(lessonId); };

export function parseHash(hash) {
  const parts = String(hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  if (parts[0] === 'glossary') return { view: 'glossary', id: parts[1] || null, key: 'glossary' };
  if (parts[0] === 'demo' && parts[1] === 'build') return { view: 'demo-build', name: parts[2] || null, key: 'demo-build' };
  if (parts[0] === 'lesson' && parts[1]) {
    const id = lessonKey(parts[1]);
    let step = 'learn', slideTok = null;
    if (parts[2] === 's' || parts[2] === 'learn' || parts[2] === 'slides') slideTok = parts[3] || null;
    else if (STEPS.includes(parts[2])) { step = parts[2]; if (step === 'learn') slideTok = parts[3] || null; }
    const slide = slideTok && /^\d+$/.test(slideTok) ? Math.max(1, parseInt(slideTok, 10)) : 1;
    const slideId = slideTok && !/^\d+$/.test(slideTok) ? slideTok : null;
    return { view: 'lesson', lessonId: id, step, slide, slideId, key: `lesson/${id}/${step}` };
  }
  return { view: 'home', key: 'home' };
}

// Canonical links (what the app writes and what we publish). Slide ids make links survive re-ordering.
export const href = {
  home: () => '#/',
  glossary: (id) => '#glossary' + (id ? '/' + id : ''),
  slide: (lesson, slideId) => `#lesson/${lesson.number}/s/${slideId}`,
  lesson: (lesson, step = 'learn', slideId = null) => (step === 'learn' ? (slideId ? `#lesson/${lesson.number}/s/${slideId}` : `#lesson/${lesson.number}`) : `#lesson/${lesson.number}/${step}`),
};
export const go = (hash) => { window.location.hash = String(hash).replace(/^#/, ''); };
