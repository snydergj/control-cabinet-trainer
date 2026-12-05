// Progress rules (pure). A lesson is complete when its Quiz is passed and, if it has a Build, the Build is done.
// The NEXT lesson is soft-locked until then: it still opens through a "peek anyway" link (nothing is ever hard-blocked).
export const hasBuild = (lesson) => !!lesson.build;
export const isComplete = (lesson, progress) => !!(progress.passed && progress.passed[lesson.id]) && (!hasBuild(lesson) || !!(progress.built && progress.built[lesson.id]));
// -> null when open, or { needs: <previous lesson number>, quiz: bool, build: bool } when soft-locked
export function lockInfo(number, lessons, progress) {
  if (number <= 1) return null;
  const prev = lessons.find((l) => l.number === number - 1);
  if (!prev) return null; // the previous lesson is not published yet; the picker shows "coming soon" for this one anyway
  if (isComplete(prev, progress)) return null;
  return { needs: prev.number, quiz: !(progress.passed && progress.passed[prev.id]), build: hasBuild(prev) && !(progress.built && progress.built[prev.id]) };
}
