// Pro-tip gate: tips are RANDOM and OCCASIONAL, like the Ladder Logic course.
//  - a chance roll (default 0.33) on every trigger
//  - a cooldown after a tip is shown (default 25 s)
//  - a per-trigger no-repeat pool: no tip repeats until all the tips for that trigger were shown
export const TIP_DEFAULTS = { chance: 0.33, cooldownMs: 25000, hideMs: 16000, idleMs: 60000 };

export function createTipGate({ rand, now = () => Date.now(), cfg = TIP_DEFAULTS }) {
  let lastShown = null;
  const used = {};
  const gate = {
    cfg,
    enabled: true,
    // key: the trigger bucket ("place:overload", "widget:starter" ...). ids: candidate tip ids. Returns an id or null.
    offer(key, ids) {
      if (!gate.enabled || !ids.length) return null;
      if (lastShown !== null && now() - lastShown < cfg.cooldownMs) return null;
      if (rand.next() >= cfg.chance) return null;
      const seen = (used[key] = used[key] || new Set());
      let pool = ids.filter((id) => !seen.has(id));
      if (!pool.length) { seen.clear(); pool = ids.slice(); }
      const id = pool[Math.floor(rand.next() * pool.length)];
      seen.add(id); lastShown = now();
      return id;
    },
    // a tip shown by hand (tests / "show me a tip") skips the dice but still starts the cooldown
    force(key, id) { (used[key] = used[key] || new Set()).add(id); lastShown = now(); },
    reset() { lastShown = null; Object.keys(used).forEach((k) => delete used[k]); },
  };
  return gate;
}
