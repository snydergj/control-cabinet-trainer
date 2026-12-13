// Headless end-to-end check for lesson 5's widgets, Quiz and Build. Usage: npm run build && node tests/verify-lab5.cjs
// (serves dist/ itself; APP_URL=... checks a live site; CHROME=/path overrides Chrome; needs playwright-core).
// It clicks through every widget of lesson 5 until its challenge is done, passes the Quiz and solves the Build. Shared widget types use tests/widgetDriver.cjs.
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

// ---- lesson 5 widgets (plus match, spot, sequence and meter from lessons 2 to 4) ----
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
const LAB5 = {
  faultloop: async (page, root, w) => {
    for (const p of w.paths) { await root.locator(`[data-act="path-${p.id}"]`).click(); await wait(60); }
    // touch the box on the path where the fuse never opens, then on the last path
    const { faultLoop } = await import(pathToFileURL(path.join(__dirname, '../src/engine/grounding.js')).href);
    const never = w.paths.find((p) => faultLoop({ ...w, rPath: p.ohms }).clears === 'never');
    if (never) { await root.locator(`[data-act="path-${never.id}"]`).click(); await hold(page, root.locator('[data-act="touch"]')); }
  },
  bondmap: async (page, root, w) => {
    const { BOND_PARTS } = await import(pathToFileURL(path.join(__dirname, '../src/engine/grounding.js')).href);
    const first = w.parts.find((p) => !(w.start || {})[p]) || w.parts[0];
    const bad = BOND_PARTS[first].methods.find((m) => !m.good);
    await root.locator(`[data-act="m-${first}-${bad.id}"]`).click();
    for (const p of w.parts) { const g = BOND_PARTS[p].methods.find((m) => m.good); if ((w.start || {})[p] !== g.id || p === first) await root.locator(`[data-act="m-${p}-${g.id}"]`).click(); }
  },
  x2bond: async (page, root, w) => {
    const q = (a) => root.locator(`[data-act="${a}"]`);
    const faults = w.faults || ['2', '3'];
    const last = faults[faults.length - 1];
    for (const ev of w.challenge.need) {
      if (ev.startsWith('bond:')) await q('bond-' + ev.slice(5)).click();
      else if (ev === 'running') { await q('bond-X2').click(); await q('start').click(); }
      else if (ev === 'stopped') { await q('bond-X2').click(); await q('start').click(); await q('stop').click(); }
      else if (ev === 'blown') { await q('bond-X2').click(); await q('start').click(); await q('fault-' + faults[0]).click(); }
      else if (ev === 'hidden') { await q('bond-none').click(); await q('fault-' + last).click(); }
      else if (ev === 'runaway') { await q('bond-X1').click(); await q('fault-' + last).click(); await q('stop').click(); }
      await wait(80);
    }
  },
  meter: async (page, root, w) => { for (const ev of w.challenge.need) await chaseMeter(page, root, w, ev); },
  match: async (page, root, w) => { for (const it of w.items) await root.locator(`[data-act="pick-${it.id}-${[].concat(it.answer)[0]}"]`).click(); },
  spot: async (page, root, w) => { for (const x of w.items.filter((i) => i.bad)) await root.locator(`[data-act="spot-${x.id}"]`).click(); },
  sequence: async (page, root, w) => { for (let i = 0; i < w.steps.length; i++) await root.locator(`[data-act="step-${i}"]`).click(); },
};
async function driveWidget(page, w) {
  if (!LAB5[w.type]) return baseDrive(page, w);
  const r = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await r.waitFor();
  await LAB5[w.type](page, r, w);
  await wait(200);
  return { done: (await r.getAttribute('data-done')) === '1', events: await r.getAttribute('data-events') };
}

(async () => {
  let srv = null; let url = process.env.APP_URL;
  if (!url) { const s = await serve(); srv = s.srv; url = s.url; }
  const lesson = (await import(pathToFileURL(path.join(root, 'src/content/lessons/lesson-05.js')).href)).default;
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const withW = lesson.slides.map((sl, i) => ({ sl, n: i + 1 })).filter((x) => x.sl.widget);
  ok(withW.length / lesson.slides.length >= 0.7, `lesson 5 has widgets on ${withW.length} of ${lesson.slides.length} slides`);
  for (const { sl, n } of withW) {
    await page.goto(url + `#lesson/5/s/${n}`); await page.waitForSelector('#learnView .slide .wgt'); await wait(150);
    let r;
    try { r = await driveWidget(page, sl.widget); } catch (e) { r = { done: false, events: 'driver error: ' + e.message.split('\n')[0] }; }
    ok(r.done, `lesson 5 slide ${n} (${sl.id}) ${sl.widget.type}: clicked through, challenge complete [${r.events}]`);
  }
  // the fault-path slide does maths, so it embeds the Ohm's law calculator, and the maths line matches the engine
  await page.goto(url + '#lesson/5/s/fault-path'); await page.waitForSelector('.floop5');
  ok(await page.locator('#learnView .calc[data-calc="ohms"]').count() === 1, 'the fault-path slide embeds the ohms calculator');
  await page.click('[data-act="path-good"]');
  ok(/= 300 A/.test(await page.textContent('[data-act="maths"]')), 'the fault-loop widget shows 120 ÷ (0.2 + 0.2) = 300 A');
  // the X2 widget: X1 bonded plus a fault on wire 3 starts the machine; Stop cannot stop it
  await page.goto(url + '#lesson/5/s/x2'); await page.waitForSelector('.x2lab5');
  await page.click('[data-act="bond-X1"]'); await page.click('[data-act="fault-3"]');
  ok((await page.getAttribute('.x2lab5', 'data-coil')) === '1', 'X1 bonded + fault on wire 3: K1 pulls in by itself');
  await page.click('[data-act="stop"]');
  ok((await page.getAttribute('.x2lab5', 'data-coil')) === '1', 'and pressing Stop does not drop it');
  await page.click('[data-act="bond-X2"]'); await page.click('[data-act="start"]'); await page.click('[data-act="fault-2"]');
  ok((await page.getAttribute('.x2lab5', 'data-fuse')) === '0' && (await page.getAttribute('.x2lab5', 'data-coil')) === '0', 'X2 bonded + fault on wire 2: F1 blows and K1 drops out');
  // new glossary terms resolve by deep link
  const { GLOSSARY } = await import(pathToFileURL(path.join(root, 'src/content/glossary.js')).href);
  for (const id of ['fault-current', 'fault-path', 'touch-voltage', 'equipment-grounding-conductor', 'earth', 'ground-bar', 'ground-lug', 'bonding-jumper', 'star-washer', 'ground-strap', 'grounded-control-circuit']) {
    const g = GLOSSARY.find((x) => x.id === id);
    await page.goto(url + '#glossary/' + id); await wait(150);
    ok(g && (await page.textContent('body')).includes(g.def.slice(0, 40)), `glossary deep link #glossary/${id} resolves and shows its definition`);
  }
  await page.goto(url + `#lesson/5/s/${lesson.slides.length}`); await page.waitForSelector('#learnView .slide');
  ok(await page.locator('#seeAlso a').count() >= 1, 'lesson 5 last slide shows the see-also card');
  ok(await page.locator('#abbrTable').count() === 1 && /EGC/.test(await page.textContent('#abbrTable')), 'the recap lists the abbreviations, including EGC');
  // Quiz: pass with 8 of 8, then the Build unlocks
  await page.goto(url + '#lesson/5/quiz'); await page.waitForSelector('.qcard');
  const q = await page.evaluate(() => window.CCT.quiz.state());
  ok(q.total === 8 && q.passMark === 7, `lesson 5 Quiz has 8 questions, 7 to pass (${q.total}/${q.passMark})`);
  let sawCalc = false;
  for (let i = 0; i < q.total; i++) { if (await page.locator('#quizView .calc').count()) sawCalc = true; const c = await page.evaluate(() => window.CCT.quiz.correctIndex()); await page.click(`.qopt[data-i="${c}"]`); await page.waitForSelector('#qFeedback'); await page.click('#qNext'); }
  ok(sawCalc, 'the maths question in the lesson 5 Quiz shows the ohms calculator');
  ok(await page.isVisible('#goBuild'), 'lesson 5 Quiz passes and offers the Build');
  await page.click('#goBuild'); await page.waitForSelector('#miniBuild');
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildChecks');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === lesson.build.checks.length, 'an empty lesson 5 Build fails every check');
  for (const [k, v] of Object.entries(lesson.build.solution)) { const el = page.locator(`#miniBuild [data-slot="${k}"]`); if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption(String(v)); else await el.fill(String(v)); }
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildSuccess');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === 0, 'the right answers pass every lesson 5 Build check');
  // phone width: the widgets come first and fit the screen
  await page.setViewportSize({ width: 390, height: 844 });
  for (const sid of ['fault-path', 'motor', 'x2']) {
    await page.goto(url + '#lesson/5/s/' + sid); await page.waitForSelector('#learnView .slide .wgt');
    ok(await page.locator('#learnView .slide .wgt').isVisible(), `phone width shows the ${sid} widget`);
    ok(!(await page.evaluate(() => [...document.querySelectorAll('.wgt, .wgt *:not(svg *)')].some((e) => e.getBoundingClientRect().right > window.innerWidth + 2))), `the ${sid} widget fits a phone screen`);
  }
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (srv) srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL LESSON 5 CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
