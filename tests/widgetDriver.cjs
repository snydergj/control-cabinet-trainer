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
  psubench: async (page, root, w) => {
    if (w.mode === 'label') {
      for (const k of ['input', 'output', 'rating', 'dcok', 'vadj']) {
        const el = root.locator('button[data-inspect="' + k + '"]');
        if (await el.count()) { await el.click(); await wait(60); }
      }
    } else if (w.mode === 'limit') {
      const sl = root.locator('[data-action="load-slider"]');
      if (await sl.count()) { await setRange(sl, 6.5); await wait(80); }
      const sh = root.locator('[data-action="toggle-short"]');
      if (await sh.count()) { await sh.click(); await wait(80); await sh.click(); await wait(80); }
    } else {
      const btn = root.locator('[data-action="toggle-ac"]');
      if (await btn.count()) { await btn.click(); await wait(60); await btn.click(); await wait(60); }
      for (const st of ['ac-in', 'rectifier', 'switcher', 'regulator']) {
        const el = root.locator('[data-stage="' + st + '"]');
        if (await el.count()) { await el.click(); await wait(60); }
      }
    }
  },
  psusizer: async (page, root) => {
    const sol = root.locator('[data-load="solenoid"]');
    if (await sol.count()) { await sol.click(); await wait(80); }
    const temp = root.locator('[data-action="temp-slider"]');
    if (await temp.count()) { await setRange(temp, 65); await wait(80); }
    const r10 = root.locator('[data-rating="10"]');
    if (await r10.count()) { await r10.click(); await wait(80); }
    const r5 = root.locator('[data-rating="5"]');
    if (await r5.count() && !(await temp.count())) { await r5.click(); await wait(80); }
  },
  dcwirebench: async (page, root, w) => {
    if (w.mode === 'breaker') {
      const ac = root.locator('[data-breaker="ac"]');
      const dc = root.locator('[data-breaker="dc"]');
      const ft = root.locator('[data-action="toggle-fault"]');
      if (await ac.count()) { await ac.click(); await wait(60); }
      if (await ft.count()) { await ft.click(); await wait(60); await ft.click(); await wait(60); }
      if (await dc.count()) { await dc.click(); await wait(60); }
      if (await ft.count()) { await ft.click(); await wait(60); }
    } else if (w.mode === 'distribute') {
      const fb = root.locator('[data-action="fault-b1"]');
      if (await fb.count()) { await fb.click(); await wait(60); await fb.click(); await wait(60); }
      const z = root.locator('[data-action="toggle-0v"]');
      if (await z.count()) { await z.click(); await wait(60); await z.click(); await wait(60); }
      const b = root.locator('[data-action="toggle-bond"]');
      if (await b.count()) { await b.click(); await wait(60); await b.click(); await wait(60); }
    } else {
      const dl = root.locator('[data-device="lamp"]');
      if (await dl.count()) { await dl.click(); await wait(60); }
      const sw = root.locator('[data-action="swap-polarity"]');
      if (await sw.count()) { await sw.click(); await wait(60); }
      const rd = root.locator('[data-device="relay-diode"]');
      if (await rd.count()) { await rd.click(); await wait(60); }
    }
  },
  plcbench: async (page, root, w) => {
    const mode = w.mode || 'compare';
    if (mode === 'compare') {
      await root.locator('[data-act="arch-plc"]').click(); await wait(40);
      await root.locator('[data-act="change-rule"]').click(); await wait(40);
      return;
    }
    if (mode === 'rack') {
      for (const m of ['psu', 'cpu', 'in', 'out']) { await root.locator('[data-act="mod-' + m + '"]').click(); await wait(40); }
      return;
    }
    if (mode === 'discrete') {
      await root.locator('[data-act="dev-stop"]').click(); await wait(40);
      await root.locator('[data-act="dev-prox"]').click(); await wait(40);
      await root.locator('[data-act="actuate"]').click(); await wait(40);
      return;
    }
    if (mode === 'safety') {
      await root.locator('[data-act="freeze"]').click(); await wait(40);
      await root.locator('[data-act="estop"]').click(); await wait(40);
      await root.locator('[data-act="mode-plc-only"]').click(); await wait(40);
    }
  },
  scanbench: async (page, root) => {
    await root.locator('[data-act="btn"]').click(); await wait(40);
    for (let i = 0; i < 3; i++) { await root.locator('[data-act="step"]').click(); await wait(40); }
  },
  inputwirebench: async (page, root, w) => {
    const mode = w.mode || 'inside';
    if (mode === 'cutwire') {
      await root.locator('[data-act="no-cut"]').click(); await wait(40);
      await root.locator('[data-act="nc-cut"]').click(); await wait(40);
      return;
    }
    if (mode === 'pb') {
      await root.locator('[data-act="sw"]').click(); await wait(40);
      await root.locator('[data-act="com"]').click(); await wait(40);
      await root.locator('[data-act="com"]').click(); await wait(40);
      return;
    }
    await root.locator('[data-act="sw"]').click(); await wait(40);
    await root.locator('[data-act="sw"]').click(); await wait(40);
  },
  sinksourcebench: async (page, root, w) => {
    const mode = w.mode || 'match';
    if (mode === 'sensor3') {
      await root.locator('[data-act="target"]').click(); await wait(40);
      await root.locator('[data-act="blue"]').click(); await wait(40);
      await root.locator('[data-act="swap"]').click(); await wait(40);
      return;
    }
    await root.locator('[data-act="sens-pnp"]').click(); await wait(40);
    await root.locator('[data-act="com-24v"]').click(); await wait(40);
    await root.locator('[data-act="sens-npn"]').click(); await wait(40);
    await root.locator('[data-act="target"]').click(); await wait(40);
  },
  inputdiagbench: async (page, root, w) => {
    const mode = w.mode || 'address';
    if (mode === 'troubleshoot') {
      await root.locator('[data-act="case-broken-wire"]').click(); await wait(40);
      await root.locator('[data-act="guess-field"]').click(); await wait(40);
      await root.locator('[data-act="case-missing-com"]').click(); await wait(40);
      await root.locator('[data-act="guess-field"]').click(); await wait(40);
      await root.locator('[data-act="case-plc-stop"]').click(); await wait(40);
      await root.locator('[data-act="guess-plc"]').click(); await wait(40);
      return;
    }
    for (const p of [0, 1, 2, 3]) { await root.locator('[data-act="pt-' + p + '"]').click(); await wait(40); }
  },
  checklist: async (page, root, w) => { for (let i = 0; i < w.items.length; i++) await root.locator(`[data-act="item-${i}"]`).check(); },
  rungs: async (page, root, w) => exerciseRungs(page, root, w && w.rungs && w.rungs.length > 1 ? 3 : 2),
  stopcmp: async (page, root) => exerciseRungs(page, root),
  powerpath,
  starter: powerpath,
  outbench: async (page, root, w) => {
    const mode = w.mode || 'scan';
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    if (mode === 'inside') { for (const a of ['part-opto', 'part-switch', 'part-com', 'cmd']) await c(a); return; }
    if (mode === 'types') { for (const a of ['type-relay', 'type-transistor', 'type-triac', 'load-dc', 'load-ac', 'cmd']) await c(a); return; }
    await c('start');
    for (let i = 0; i < 3; i++) await c('step');
  },
  outwirebench: async (page, root, w) => {
    const mode = w.mode || 'sinksource';
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    if (mode === 'common') { for (const a of ['o0', 'o1', 'o2', 'com']) await c(a); return; }
    if (mode === 'lamp') { for (const a of ['cmd', 'fuse', 'lamp']) await c(a); return; }
    for (const a of ['cmd', 'load-24v', 'kind-sinking']) await c(a);
  },
  outpowerbench: async (page, root, w) => {
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    if (w.mode === 'fuse') { await c('short'); await c('fuse-none'); return; }
    for (const a of ['load-incand', 'load-big', 'group-add']) await c(a);
  },
  outloadbench: async (page, root, w) => {
    const mode = w.mode || 'spike';
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    if (mode === 'suppress') { for (const a of ['supp-diode', 'supp-diode-reversed', 'supply-ac', 'off']) await c(a); return; }
    if (mode === 'interpose') { for (const a of ['direct', 'relay', 'cmd']) await c(a); return; }
    await c('load-inductive'); await c('off');
  },
  outdiagbench: async (page, root, w) => {
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    if (w.mode === 'safety') { for (const a of ['stuck', 'estop', 'mode-plc']) await c(a); return; }
    await c('case-program'); await c('guess-plc');
    await c('case-blown-fuse'); await c('guess-field');
    await c('case-healthy'); await c('guess-ok');
  },
  sensordetect: async (page, root, w) => {
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    const sensors = async (a, want) => { const el = root.locator('[data-act="' + a + '"]'); if ((await el.getAttribute('aria-pressed')) !== String(want)) await c(a); };
    await sensors('present', true);
    if (w.mode === 'intro') { await c('present'); return; }
    if (w.mode === 'inductive') { await c('target-steel'); await c('target-cardboard'); return; }
    if (w.mode === 'range') { await c('target-steel'); await c('target-aluminum'); await c('far'); return; }
    if (w.mode === 'throughbeam') { await c('align'); return; }
    if (w.mode === 'retro') { await c('dirty'); return; }
    if (w.mode === 'diffuse') { await c('target-black'); await c('far'); }
  },
  sensorwire: async (page, root, w) => {
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    switch (w.mode) {
      case 'supply': await c('supply'); await c('target'); await c('supply'); return;
      case 'fuse': await c('fuse'); await c('fuse'); return;
      case 'cable': for (const a of ['wire-brown', 'wire-blue', 'wire-black', 'cut-black']) await c(a); return;
      case 'connector': for (const a of ['wire-brown', 'wire-blue', 'wire-black', 'connector', 'connector']) await c(a); return;
      case 'pnp': await c('target'); await c('com-24v'); await c('com-0v'); return;
      case 'npn': await c('target'); await c('com-0v'); await c('kind-pnp'); return;
      case 'input': await c('target'); await c('com-open'); await c('com-24v'); await c('kind-npn'); return;
      case 'compare': await c('target'); await c('cut'); return;
    }
  },
  sensordiag: async (page, root, w) => {
    const c = async (a) => { await root.locator('[data-act="' + a + '"]').click(); await wait(40); };
    if (w.mode === 'safety') { await c('person'); await c('standard'); await c('fail'); return; }
    const answers = { healthy: 'healthy', misaligned: 'align', signal: 'signal', common: 'common', fuse: 'power' };
    for (const k of w.cases) { await c('case-' + k); await c('guess-' + answers[k]); }
  },
};

async function drive(page, w) {
  const root = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await root.waitFor();
  await DRIVERS[w.type](page, root, w);
  await wait(200);
  return { done: (await root.getAttribute('data-done')) === '1', events: (await root.getAttribute('data-events')) };
}
module.exports = { drive, hold, wait };
