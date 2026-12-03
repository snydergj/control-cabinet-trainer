// Pro-tip gate: random + occasional (chance, cooldown, no repeats until the pool is used up). Usage: node tests/tips.test.mjs
import { createTipGate, TIP_DEFAULTS } from '../src/engine/tipGate.js';
import { makeRand, shuffle } from '../src/engine/rand.js';
let fails = 0, checks = 0;
const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
ok(TIP_DEFAULTS.chance === 0.33 && TIP_DEFAULTS.cooldownMs === 25000 && TIP_DEFAULTS.hideMs === 16000, 'defaults match the ladder course (0.33 / 25 s / 16 s)');
{ // seedable
  const a = makeRand(7), b = makeRand(7); ok([1, 2, 3].every(() => a.next() === b.next()), 'same seed, same numbers');
  const s = shuffle([1, 2, 3, 4, 5, 6], makeRand(3)); ok(s.length === 6 && new Set(s).size === 6, 'shuffle keeps every item');
}
{ // a tip shows roughly one time in three, never inside the cooldown
  let t = 0; const rand = makeRand(42); const g = createTipGate({ rand, now: () => t });
  let shown = 0, tries = 0;
  for (let i = 0; i < 3000; i++) { t += 30000; tries++; if (g.offer('k', ['a', 'b', 'c'])) shown++; }
  ok(shown / tries > 0.25 && shown / tries < 0.42, `about one in three offers show (${(shown / tries).toFixed(2)})`);
}
{ // cooldown
  let t = 0; const g = createTipGate({ rand: { next: () => 0 }, now: () => t });
  ok(g.offer('k', ['a', 'b']) !== null, 'first offer (dice 0) shows');
  t += 24000; ok(g.offer('k', ['a', 'b']) === null, 'blocked inside the 25 s cooldown');
  t += 2000; ok(g.offer('k', ['a', 'b']) !== null, 'allowed after the cooldown');
}
{ // no repeats until the pool is used up, then it starts over
  let t = 0; const g = createTipGate({ rand: makeRand(5), cfg: { ...TIP_DEFAULTS, chance: 1 }, now: () => t });
  const got = []; for (let i = 0; i < 3; i++) { t += 30000; got.push(g.offer('k', ['a', 'b', 'c'])); }
  ok(new Set(got).size === 3, `no repeats until all three were shown (${got})`);
  t += 30000; ok(['a', 'b', 'c'].includes(g.offer('k', ['a', 'b', 'c'])), 'pool starts over after it is used up');
  t += 30000; const other = g.offer('other', ['a']); ok(other === 'a', 'each trigger has its own pool');
}
{ // toggle
  let t = 0; const g = createTipGate({ rand: { next: () => 0 }, now: () => t }); g.enabled = false;
  ok(g.offer('k', ['a']) === null, 'nothing shows when tips are off'); g.enabled = true; ok(g.offer('k', ['a']) === 'a', 'shows again when turned on');
}
console.log(`${checks} checks, ${fails} failed`); console.log(fails ? 'TIP TESTS FAILED' : 'ALL TIP TESTS PASSED'); process.exit(fails ? 1 : 0);
