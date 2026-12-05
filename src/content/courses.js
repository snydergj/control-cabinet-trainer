// The three Labs and how they link to each other ("See also" cards, glossary cross-links). Display names only; the
// repo/URL slugs stay as they are until the planned rename (see README).
export const COURSES = {
  ladder: { name: 'Ladder Lab', base: 'https://snydergj.github.io/ladder-logic-trainer/', lessonUrl: (n) => `https://snydergj.github.io/ladder-logic-trainer/#lesson/${n}`, termUrl: (id) => `https://snydergj.github.io/ladder-logic-trainer/#glossary/${id}` },
  cabinet: { name: 'Cabinet Lab', base: 'https://snydergj.github.io/control-cabinet-trainer/', lessonUrl: (n) => `https://snydergj.github.io/control-cabinet-trainer/#lesson/${n}`, termUrl: (id) => `https://snydergj.github.io/control-cabinet-trainer/#glossary/${id}` },
  automation: { name: 'Automation Lab', base: 'https://snydergj.github.io/automation-lab/', lessonUrl: (n) => `https://snydergj.github.io/automation-lab/#lesson/${n}`, termUrl: (id) => `https://snydergj.github.io/automation-lab/#glossary/${id}` },
};
// See-also kinds, in the order the card shows them (style guide section 7). Max three links per lesson.
export const SEE_ALSO_KINDS = {
  program: { label: 'Program it', course: 'ladder' },
  wire: { label: 'Wire it', course: 'cabinet' },
  device: { label: 'Pick or understand the device', course: 'automation' },
};
export const SEE_ALSO_ORDER = ['program', 'wire', 'device'];
export const seeAlsoUrl = (x) => (x.term ? COURSES[x.course].termUrl(x.term) : COURSES[x.course].lessonUrl(x.lesson));
