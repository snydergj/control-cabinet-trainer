// "See also" card shown on the last slide of every lesson (style guide section 7).
import React from 'react';
import { COURSES, SEE_ALSO_KINDS, SEE_ALSO_ORDER, seeAlsoUrl } from '../content/courses.js';

export default function SeeAlso({ items }) {
  if (!items || !items.length) return null;
  const sorted = [...items].sort((a, b) => SEE_ALSO_ORDER.indexOf(a.kind) - SEE_ALSO_ORDER.indexOf(b.kind));
  return (
    <aside className="seealso card" id="seeAlso" aria-label="See also">
      <h4>🔗 See also in the other Labs</h4>
      <ul>
        {sorted.map((x) => {
          const c = COURSES[x.course]; const k = SEE_ALSO_KINDS[x.kind];
          const self = x.course === 'cabinet';
          return (
            <li key={x.kind + (x.lesson || x.term)}>
              <span className="sa-kind">{k.label}</span>
              <a href={self ? (x.term ? '#glossary/' + x.term : '#lesson/' + x.lesson) : seeAlsoUrl(x)} {...(self ? {} : { target: '_blank', rel: 'noreferrer' })} data-course={x.course} data-kind={x.kind}><b>{c.name}</b>{x.lesson != null ? ` · Lesson ${x.lesson}` : ' · glossary'}: {x.title}{self ? '' : ' ↗'}</a>
              {x.why && <span className="small muted"> {x.why}</span>}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
