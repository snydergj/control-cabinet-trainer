// Small seedable random source (mulberry32). The app uses CabRand; tests seed it for repeatable tips.
export function makeRand(seed) {
  let s = (seed == null ? (Date.now() ^ 0x9e3779b9) : seed) >>> 0;
  return {
    seed(n) { s = n >>> 0; },
    next() { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  };
}
export const CabRand = makeRand();
export function shuffle(arr, rand = CabRand) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
