// Headless end-to-end check for lesson 6's widgets, Quiz and Build. Usage: npm run build && node tests/verify-lab6.cjs
// (serves dist/ itself; APP_URL=... checks a live site; CHROME=/path overrides Chrome; needs playwright-core).
// It clicks through every widget of lesson 6 until its challenge is done, passes the Quiz and solves the Build. Shared widget types use tests/widgetDriver.cjs.
const path = require('path'); const fs = require('fs'); const http = require('http'); const { pathToFileURL } = require('url');
let pw; try { pw = require('playwright-core'); } catch (e) { pw = require('/workspace/pw-tools/node_modules/playwright-core'); }
const { drive: baseDrive, hold } = require('./widgetDriver.cjs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const root = path.resolve(__dirname, '..');
const exe = process.env.CHROME || '/usr/bin/google-chrome';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

function serve() {
  const dist = path.join(root, 'dist'); const base = '/control-cabinet-trainer/';
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (!u.startsWith(base)) { res.writeHead(404); return res.end(); }
    let f = path.join(dist, u.slice(base.length) || 'index.html');
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, () => r({ srv, url: `http://127.0.0.1:${srv.address().port}${base}` })));
}

// ---- lesson 6 widgets (plus match, symbolguide, stopcmp, rungs and checklist from earlier lessons) ----
const evs = async (root) => ((await root.getAttribute('data-events')) || '').split(' ');
async function chaseMeter(page, root, w, ev) {
  const has = async () => (await evs(root)).includes(ev);
  if (await has()) return;
  const dials = w.dials || ['off', 'vdc', 'vac', 'ohm', 'cont'];
  let m;
  if ((m = /^dial:(\w+)$/.exec(ev))) { await root.locator(`[data-act="dial-${m[1]}"]`).click(); return; }
  for (const d of dials) {
    await root.locator(`[data-act="dial-${d}"]`).click();
    for (const t of w.tests) { await root.locator(`[data-act="test-${t.id}"]`).click(); if (await has()) return; }
  }
  throw new Error('meter: could not produce event ' + ev);
}

const LAB6 = {
  opbench: async (page, root, w) => {
    const { OPERATORS } = await import(pathToFileURL(path.join(__dirname, '../src/engine/operators.js')).href);
    const q = (a) => root.locator(`[data-act="${a}"]`);
    for (const id of w.ops) {
      if (w.ops.length > 1) await q('op-' + id).click();
      const o = OPERATORS[id];
      if (o.kind === 'push') await hold(page, q('hold'));
      else if (o.kind === 'latching') { await hold(page, q('hold')); await q('twist').click(); }
      else if (o.kind === 'selector') { await q('pos-' + o.positions.find((p) => p !== o.rest)).click(); await q('pos-' + o.rest).click(); }
      else if (o.kind === 'springsel') await hold(page, q('pos-' + o.positions.find((p) => p !== o.rest)));
      await wait(60);
    }
  },
  blockstack: async (page, root, w) => {
    const q = (a) => root.locator(`[data-act="${a}"]`);
    await hold(page, q('hold'));
    await q('add-NC').click(); await q('add-NO').click(); await q('remove').click();
    const g = w.goal || { NO: 1, NC: 1 };
    const have = { NO: (w.start || ['NO']).filter((k) => k === 'NO').length + 1, NC: 1 };
    // the click above added one NC and one NO and removed the last (the NO); top up to the goal
    for (const k of ['NO', 'NC']) { let c = (k === 'NO' ? (w.start || ['NO']).filter((x) => x === 'NO').length : 0) + (k === 'NC' ? 1 : 0); while (c < (g[k] || 0)) { await q('add-' + k).click(); c++; } }
    await hold(page, q('hold'));
  },
  pilotbench: async (page, root, w) => {
    const q = (a) => root.locator(`[data-act="${a}"]`);
    const c = w.controls || ['run', 'trip', 'ptt', 'burn'];
    if (c.includes('run')) await q('run').click();
    if (c.includes('trip')) { await q('trip').click(); await q('trip').click(); }
    if (c.includes('burn')) { await q('burn-' + w.lamps[0].id).click(); if (c.includes('ptt')) await hold(page, q('ptt')); await q('burn-' + w.lamps[0].id).click(); }
    if (c.includes('ptt')) await hold(page, q('ptt'));
    if (c.includes('run')) { const on = await q('run').getAttribute('data-on'); if (on === '1') await q('run').click(); else { await q('run').click(); await q('run').click(); } }
  },
  match: async (page, root, w) => { for (const it of w.items) await root.locator(`[data-act="pick-${it.id}-${[].concat(it.answer)[0]}"]`).click(); },
};
async function driveWidget(page, w) {
  if (!LAB6[w.type]) return baseDrive(page, w);
  const r = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await r.waitFor();
  await LAB6[w.type](page, r, w);
  await wait(200);
  return { done: (await r.getAttribute('data-done')) === '1', events: await r.getAttribute('data-events') };
}

(async () => {
  let srv = null; let url = process.env.APP_URL;
  if (!url) { const s = await serve(); srv = s.srv; url = s.url; }
  const lesson = (await import(pathToFileURL(path.join(root, 'src/content/lessons/lesson-06.js')).href)).default;
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const withW = lesson.slides.map((sl, i) => ({ sl, n: i + 1 })).filter((x) => x.sl.widget);
  ok(withW.length / lesson.slides.length >= 0.7, `lesson 6 has widgets on ${withW.length} of ${lesson.slides.length} slides`);
  for (const { sl, n } of withW) {
    await page.goto(url + `#lesson/6/s/${n}`); await page.waitForSelector('#learnView .slide .wgt'); await wait(150);
    let r;
    try { r = await driveWidget(page, sl.widget); } catch (e) { r = { done: false, events: 'driver error: ' + e.message.split('\n')[0] }; }
    ok(r.done, `lesson 6 slide ${n} (${sl.id}) ${sl.widget.type}: clicked through, challenge complete [${r.events}]`);
  }
  // the burnt-bulb story: a burnt lamp stays dark, even with push-to-test
  await page.goto(url + '#lesson/6/s/ptt'); await page.waitForSelector('.wgt-pilotbench');
  await page.click('[data-act="run"]'); await page.click('[data-act="burn-h1"]');
  ok((await page.getAttribute('[data-lamp="h1"]', 'data-lit')) === '0', 'a burnt-out RUN lamp is dark while the motor runs');
  await hold(page, page.locator('[data-act="ptt"]'));
  await page.click('[data-act="burn-h1"]'); await hold(page, page.locator('[data-act="ptt"]'));
  // the lamp sources slide: tripping the overload lights the red lamp and drops the green one
  await page.goto(url + '#lesson/6/s/lamp-sources'); await page.waitForSelector('.wgt-pilotbench');
  await page.click('[data-act="run"]');
  ok((await page.getAttribute('[data-lamp="h2"]', 'data-lit')) === '1' && (await page.getAttribute('[data-lamp="h3"]', 'data-lit')) === '0', 'running: the green lamp is lit and the fault lamp is dark');
  await page.click('[data-act="trip"]');
  ok((await page.getAttribute('[data-lamp="h2"]', 'data-lit')) === '0' && (await page.getAttribute('[data-lamp="h3"]', 'data-lit')) === '1', 'tripped: the red fault lamp is lit and the green lamp is dark');
  // the block stack: an NC block is closed at rest and opens when pressed
  await page.goto(url + '#lesson/6/s/blocks'); await page.waitForSelector('.wgt-blockstack');
  await page.click('[data-act="add-NC"]');
  ok((await page.locator('.g6-blocks li[data-kind="NC"]').getAttribute('data-closed')) === '1' && (await page.locator('.g6-blocks li[data-kind="NO"]').getAttribute('data-closed')) === '0', 'at rest the NC block is closed and the NO block is open');
  await page.locator('[data-act="hold"]').dispatchEvent('pointerdown');
  ok((await page.locator('.g6-blocks li[data-kind="NC"]').getAttribute('data-closed')) === '0' && (await page.locator('.g6-blocks li[data-kind="NO"]').getAttribute('data-closed')) === '1', 'pressed: the NC block opens and the NO block closes');
  await page.locator('[data-act="hold"]').dispatchEvent('pointerup');
  // the emergency stop latches until it is twisted
  await page.goto(url + '#lesson/6/s/estop'); await page.waitForSelector('.wgt-opbench');
  await hold(page, page.locator('[data-act="hold"]'));
  ok((await page.getAttribute('.g6', 'data-pos')) === 'latched', 'the emergency stop stays latched after release');
  await page.click('[data-act="twist"]');
  ok((await page.getAttribute('.g6', 'data-pos')) === 'rest', 'twisting releases the emergency stop');
  // new glossary terms resolve by deep link
  const { GLOSSARY } = await import(pathToFileURL(path.join(root, 'src/content/glossary.js')).href);
  for (const id of ['operator', 'contact-block', 'maintained', 'selector-switch', 'spring-return', 'detent', 'hoa', 'legend-plate', 'mm-22', 'indicator-color-code', 'push-to-test', 'lens']) {
    const g = GLOSSARY.find((x) => x.id === id);
    await page.goto(url + '#glossary/' + id); await wait(150);
    ok(g && (await page.textContent('body')).includes(g.def.slice(0, 40)), `glossary deep link #glossary/${id} resolves and shows its definition`);
  }
  await page.goto(url + `#lesson/6/s/${lesson.slides.length}`); await page.waitForSelector('#learnView .slide');
  ok(await page.locator('#seeAlso a').count() >= 1, 'lesson 6 last slide shows the see-also card');
  ok(await page.locator('#abbrTable').count() === 1 && /HOA/.test(await page.textContent('#abbrTable')), 'the recap lists the abbreviations, including HOA');
  // Quiz: pass with 8 of 8, then the Build unlocks
  await page.goto(url + '#lesson/6/quiz'); await page.waitForSelector('.qcard');
  const q = await page.evaluate(() => window.CCT.quiz.state());
  ok(q.total === 8 && q.passMark === 7, `lesson 6 Quiz has 8 questions, 7 to pass (${q.total}/${q.passMark})`);
  for (let i = 0; i < q.total; i++) { const c = await page.evaluate(() => window.CCT.quiz.correctIndex()); await page.click(`.qopt[data-i="${c}"]`); await page.waitForSelector('#qFeedback'); await page.click('#qNext'); }
  ok(await page.isVisible('#goBuild'), 'lesson 6 Quiz passes and offers the Build');
  await page.click('#goBuild'); await page.waitForSelector('#miniBuild');
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildChecks');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === lesson.build.checks.length, 'an empty lesson 6 Build fails every check');
  for (const [k, v] of Object.entries(lesson.build.solution)) { const el = page.locator(`#miniBuild [data-slot="${k}"]`); if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption(String(v)); else await el.fill(String(v)); }
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildSuccess');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === 0, 'the right answers pass every lesson 6 Build check');
  // phone width: the widgets come first and fit the screen
  await page.setViewportSize({ width: 390, height: 844 });
  for (const sid of ['estop', 'blocks', 'lamp-sources']) {
    await page.goto(url + '#lesson/6/s/' + sid); await page.waitForSelector('#learnView .slide .wgt');
    ok(await page.locator('#learnView .slide .wgt').isVisible(), `phone width shows the ${sid} widget`);
    ok(!(await page.evaluate(() => [...document.querySelectorAll('.wgt, .wgt *:not(svg *)')].some((e) => e.getBoundingClientRect().right > window.innerWidth + 2))), `the ${sid} widget fits a phone screen`);
  }
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (srv) srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL LESSON 6 CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
