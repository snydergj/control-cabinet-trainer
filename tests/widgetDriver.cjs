// Clicks through one interactive widget the way a learner would, until its challenge is done.
// Used by tests/verify.cjs. `w` is the widget config from the lesson file, `root` the .wgt locator.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function hold(page, loc, ms = 350) {
  await loc.scrollIntoViewIfNeeded();
  const b = await loc.boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down(); await wait(ms); await page.mouse.up();
  await page.mouse.move(2, 2); await wait(120);
}
async function setRange(loc, v) {
  await loc.evaluate((el, val) => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(val)); el.dispatchEvent(new Event('input', { bubbles: true })); }, v);
}

// hardwired rung lab: press everything, latch and release switches, cut each wire and press again
async function exerciseRungs(page, root, passes = 2) {
  const devs = root.locator('.wdev');
  const n = await devs.count();
  const pressAll = async (rev = false) => {
    const idxs = Array.from({ length: n }, (_, k) => (rev ? n - 1 - k : k));
    for (const i of idxs) {
      const btn = devs.nth(i).locator('[data-act^="dev-"]');
      if ((await btn.getAttribute('class')).includes('hold')) await hold(page, btn);
      else {
        await btn.click(); await wait(120);
        // hold any pushbuttons while this switch is toggled on (covers AND logic)
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          const ob = devs.nth(j).locator('[data-act^="dev-"]');
          if ((await ob.getAttribute('class')).includes('hold')) await hold(page, ob, 180);
        }
        await btn.click(); await wait(120);
      }
    }
  };
  for (let p = 0; p < passes; p++) await pressAll(p > 0);
  for (let i = 0; i < n; i++) {
    const cut = devs.nth(i).locator('[data-act^="cut-"]');
    if (await cut.count()) { await cut.click(); await wait(150); await pressAll(); await cut.click(); await wait(150); }
  }
}

async function powerpath(page, root, w) {
  const pp = root.locator('.pp').first();
  const q = (a) => root.locator(`[data-act="${a}"]`).first();
  const st = (k) => pp.getAttribute('data-' + k);
  const controls = w.controls || [];
  const ensureUnlocked = async () => { if ((await st('locked')) === '1') await q('loto').click(); };
  const ensureDisc = async (on) => { if (!controls.includes('disc')) return; await ensureUnlocked(); if ((await st('disc')) !== (on ? '1' : '0')) { await q('disc').click(); await wait(100); } };
  const ensureRunning = async () => {
    await ensureDisc(true);
    if ((await st('coil')) === '1') return;
    if (await root.locator('[data-act="dev-START"]').count()) await hold(page, q('dev-START'));
    else if (controls.includes('coiltoggle')) await q('coiltoggle').click(); else await hold(page, q('coil'), 600);
    await wait(200);
  };
  for (const ev of w.challenge.need) {
    if (ev === 'disc-off') { if ((await st('disc')) === '0') { await ensureDisc(true); } await q('disc').click(); }
    else if (ev === 'disc-on') await ensureDisc(true);
    else if (ev === 'locked') { if ((await st('locked')) !== '1') await q('loto').click(); }
    else if (ev === 'blown') { if ((await st('blown'))[0] === '1') await q('blow-0').click(); await q('blow-0').click(); }
    else if (ev === 'replace') { if ((await st('blown'))[0] === '0') await q('blow-0').click(); await q('blow-0').click(); }
    else if (ev === 'closed' || ev === 'running' || ev === 'coil-on') { if (controls.includes('coil') && !controls.includes('coiltoggle')) { await ensureDisc(true); await hold(page, q('coil'), 600); } else await ensureRunning(); }
    else if (ev === 'jam') { await ensureRunning(); if ((await q('jam').getAttribute('data-on')) !== '1') await q('jam').click(); }
    else if (ev === 'tripped') { if (controls.includes('jam') && (await q('jam').getAttribute('data-on')) !== '1') { await ensureRunning(); await q('jam').click(); } await page.waitForFunction(() => document.querySelector('.pp') && document.querySelector('.pp').getAttribute('data-tripped') === '1', null, { timeout: 12000 }); }
    else if (ev === 'reset') { await page.waitForFunction(() => { const b = document.querySelector('.pp [data-act="reset"], .wgt [data-act="reset"]'); return b && !b.disabled; }, null, { timeout: 12000 }); await q('reset').click(); }
    else if (ev === 'swap') { await ensureRunning(); await q('swap').click(); }
    else if (ev === 'single-phase') { await ensureRunning(); if ((await st('blown'))[2] === '1') await q('blow-2').click(); await q('blow-2').click(); }
    else if (/^(hold|press|on|off|cut):/.test(ev)) { await exerciseRungs(page, root, 1); }
    await wait(150);
  }
}

const DRIVERS = {
  explorer: async (page, root) => { const hits = root.locator('.dlayer.pick rect.hit'); for (let i = 1; i <= 4; i++) { await hits.nth(i).click({ force: true }); await wait(100); } },
  flow: async (page, root) => { await setRange(root.locator('[data-act="volts"]'), 90); await setRange(root.locator('[data-act="ohms"]'), 6); },
  acdc: async (page, root) => { await root.locator('[data-act="ac"]').click(); await root.locator('[data-act="dc"]').click(); },
  phases: async (page, root) => { await root.locator('[data-act="swap"]').click(); await root.locator('[data-act="lose"]').click(); },
  probes: async (page, root) => { for (const t of ['L1', 'L2', 'L1', 'PE']) await root.locator(`[data-act="probe-${t}"]`).click(); },
  faults: async (page, root) => { for (const f of ['short', 'overload', 'ground', 'open']) await root.locator(`[data-act="fault-${f}"]`).click(); },
  symbolguide: async (page, root, w) => { for (const id of w.symbols) { await root.locator(`.symtile[data-symbol="${id}"]`).click(); await wait(60); } },
  symbols: async (page, root, w) => { for (const a of w.ask) { await root.locator(`[data-symbol="${a.symbol}"]`).click(); await wait(150); } },
  ground: async (page, root) => { const q = (a) => root.locator(`[data-act="${a}"]`); await q('fault').click(); await hold(page, q('touch')); await q('fault').click(); await q('ground').click(); await q('fault').click(); await hold(page, q('touch')); },
  transformer: async (page, root) => { await root.locator('[data-act="taps-240"]').click(); await root.locator('[data-act="taps-480"]').click(); },
  shortfuse: async (page, root) => { const q = (a) => root.locator(`[data-act="${a}"]`); await q('short').click(); await q('short').click(); await q('fuse').click(); await q('short').click(); },
  relaybench: async (page, root, w) => {
    const mode = w.mode || 'single';
    if (mode === 'forms') {
      for (const f of ['A', 'B', 'C']) { await root.locator(`[data-act="form-${f}"]`).click(); await wait(60); }
      await root.locator('[data-act="coil"]').click();
      return;
    }
    if (mode === 'latch') {
      await root.locator('[data-act="set"]').click(); await wait(60);
      await root.locator('[data-act="power"]').click(); await wait(60);
      return;
    }
    await root.locator('[data-act="coil"]').click(); await wait(60);
    await root.locator('[data-act="coil"]').click();
  },
  socketmap: async (page, root) => {
    for (const id of ['11-12', '11-14', 'A1-11']) { await root.locator(`[data-act="pair-${id}"]`).click(); await wait(50); }
    await root.locator('[data-act="coil"]').click();
  },
  suppressor: async (page, root, w) => {
    const good = (w.supply || 'dc') === 'dc' ? 'diode' : 'rc';
    await root.locator('[data-act="part-none"]').click(); await wait(40);
    await root.locator('[data-act="switch"]').click(); await wait(40);
    await root.locator('[data-act="switch"]').click(); await wait(40);
    await root.locator(`[data-act="part-${good}"]`).click(); await wait(40);
    await root.locator('[data-act="switch"]').click(); await wait(40);
    await root.locator('[data-act="switch"]').click();
  },
  checklist: async (page, root, w) => { for (let i = 0; i < w.items.length; i++) await root.locator(`[data-act="item-${i}"]`).check(); },
  rungs: async (page, root, w) => exerciseRungs(page, root, w && w.rungs && w.rungs.length > 1 ? 3 : 2),
  stopcmp: async (page, root) => exerciseRungs(page, root),
  powerpath,
  starter: powerpath,
};

async function drive(page, w) {
  const root = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await root.waitFor();
  await DRIVERS[w.type](page, root, w);
  await wait(200);
  return { done: (await root.getAttribute('data-done')) === '1', events: (await root.getAttribute('data-events')) };
}
module.exports = { drive, hold, wait };
