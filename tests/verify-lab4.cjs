// Headless end-to-end check for lesson 4's widgets, Quiz and Build. Usage: npm run build && node tests/verify-lab4.cjs
// (serves dist/ itself; APP_URL=... checks a live site; CHROME=/path overrides Chrome; needs playwright-core).
// It clicks through every widget of lesson 4 until its challenge is done, passes the Quiz and solves the Build. Shared widget types use tests/widgetDriver.cjs.
const path = require('path'); const fs = require('fs'); const http = require('http'); const { pathToFileURL } = require('url');
let pw; try { pw = require('playwright-core'); } catch (e) { pw = require('/workspace/pw-tools/node_modules/playwright-core'); }
const { drive: baseDrive } = require('./widgetDriver.cjs');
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

// ---- lesson 4 widgets (plus match, spot and sequence from lessons 2 and 3) ----
const evs = async (root) => ((await root.getAttribute('data-events')) || '').split(' ');
const LAB4 = {
  tstrip: async (page, root, w) => {
    const goal = w.goal.flatMap((g) => [...g].sort((a, b) => a - b).slice(0, -1));
    const wrong = [...Array(w.count - 1).keys()].map((i) => i + 1).find((t) => !goal.includes(t));
    if (wrong) { await root.locator(`[data-act="jp-${wrong}"]`).click(); await root.locator(`[data-act="jp-${wrong}"]`).click(); }
    for (const t of goal) await root.locator(`[data-act="jp-${t}"]`).click();
  },
  wirenum: async (page, root, w) => {
    const sels = root.locator('select[data-act^="wire-"]');
    const n = await sels.count();
    // first a wrong pick, then the right number for every wire (read the right answer by trying each option)
    for (let i = 0; i < n; i++) {
      const sel = sels.nth(i);
      for (const v of (w.numbers || ['1', '2', '3', '4'])) { await sel.selectOption(v); const li = sel.locator('xpath=ancestor::li[1]'); if ((await li.textContent()).includes('✔')) break; }
    }
  },
  torque: async (page, root, w) => { const v = [...w.values].sort((a, b) => a - b); await root.locator(`[data-act="tq-${v[0]}"]`).click(); await root.locator(`[data-act="tq-${v[v.length - 1]}"]`).click(); await root.locator(`[data-act="tq-${w.target}"]`).click(); },
  match: async (page, root, w) => { for (const it of w.items) await root.locator(`[data-act="pick-${it.id}-${[].concat(it.answer)[0]}"]`).click(); },
  spot: async (page, root, w) => { for (const x of w.items.filter((i) => i.bad)) await root.locator(`[data-act="spot-${x.id}"]`).click(); },
  sequence: async (page, root, w) => { for (let i = 0; i < w.steps.length; i++) await root.locator(`[data-act="step-${i}"]`).click(); },
};
async function driveWidget(page, w) {
  if (!LAB4[w.type]) return baseDrive(page, w);
  const r = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await r.waitFor();
  await LAB4[w.type](page, r, w);
  await wait(200);
  return { done: (await r.getAttribute('data-done')) === '1', events: await r.getAttribute('data-events') };
}

(async () => {
  let srv = null; let url = process.env.APP_URL;
  if (!url) { const s = await serve(); srv = s.srv; url = s.url; }
  const lesson = (await import(pathToFileURL(path.join(root, 'src/content/lessons/lesson-04.js')).href)).default;
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const withW = lesson.slides.map((sl, i) => ({ sl, n: i + 1 })).filter((x) => x.sl.widget);
  ok(withW.length / lesson.slides.length >= 0.7, `lesson 4 has widgets on ${withW.length} of ${lesson.slides.length} slides`);
  for (const { sl, n } of withW) {
    await page.goto(url + `#lesson/4/s/${n}`); await page.waitForSelector('#learnView .slide .wgt'); await wait(150);
    let r;
    try { r = await driveWidget(page, sl.widget); } catch (e) { r = { done: false, events: 'driver error: ' + e.message.split('\n')[0] }; }
    ok(r.done, `lesson 4 slide ${n} (${sl.id}) ${sl.widget.type}: clicked through, challenge complete [${r.events}]`);
  }
  // lesson 4 has no maths, so no calculator; the new drawing symbol shows on the glossary page
  await page.goto(url + '#glossary/terminal-block'); await wait(300);
  ok(/clips onto a DIN rail/i.test(await page.textContent('body')), 'deep link #glossary/terminal-block opens the new term');
  ok(await page.locator('[data-symbol-img="TERMINAL"]').count() >= 1, 'the terminal block term shows its new drawing symbol');
  const { GLOSSARY } = await import(pathToFileURL(path.join(root, 'src/content/glossary.js')).href);
  for (const id of ['field-wiring', 'internal-wiring', 'din-rail', 'end-stop', 'ground-terminal-block', 'jumper-bar', 'node', 'wire-number', 'wire-marker', 'torque', 'torque-screwdriver']) {
    const g = GLOSSARY.find((x) => x.id === id);
    await page.goto(url + '#glossary/' + id); await wait(150);
    ok(g && (await page.textContent('body')).includes(g.def.slice(0, 40)), `glossary deep link #glossary/${id} resolves and shows its definition`);
  }
  // the jumper widget warns about a jumper the drawing does not show
  await page.goto(url + '#lesson/4/s/jumper'); await page.waitForSelector('.tstrip4');
  await page.click('[data-act="jp-4"]'); ok(await page.locator('[data-act="warn"]').count() === 1, 'a jumper outside the drawing shows a warning');
  await page.click('[data-act="jp-4"]'); ok(await page.locator('[data-act="warn"]').count() === 0, 'removing it clears the warning');
  await page.goto(url + `#lesson/4/s/${lesson.slides.length}`); await page.waitForSelector('#learnView .slide');
  ok(await page.locator('#seeAlso a').count() >= 1, 'lesson 4 last slide shows the see-also card');
  // Quiz: pass with 8 of 8, then the Build unlocks
  await page.goto(url + '#lesson/4/quiz'); await page.waitForSelector('.qcard');
  const q = await page.evaluate(() => window.CCT.quiz.state());
  ok(q.total === 8 && q.passMark === 7, `lesson 4 Quiz has 8 questions, 7 to pass (${q.total}/${q.passMark})`);
  for (let i = 0; i < q.total; i++) { const c = await page.evaluate(() => window.CCT.quiz.correctIndex()); await page.click(`.qopt[data-i="${c}"]`); await page.waitForSelector('#qFeedback'); await page.click('#qNext'); }
  ok(await page.isVisible('#goBuild'), 'lesson 4 Quiz passes and offers the Build');
  await page.click('#goBuild'); await page.waitForSelector('#miniBuild');
  ok(await page.locator('#miniBuild .calc').count() === 0, 'lesson 4 Build has no calculator (no maths)');
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildChecks');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === lesson.build.checks.length, 'an empty lesson 4 Build fails every check');
  for (const [k, v] of Object.entries(lesson.build.solution)) { const el = page.locator(`#miniBuild [data-slot="${k}"]`); if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption(String(v)); else await el.fill(String(v)); }
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildSuccess');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === 0, 'the right answers pass every lesson 4 Build check');
  // phone width: still renders the widget first
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(url + '#lesson/4/s/wire-number'); await page.waitForSelector('#learnView .slide .wgt');
  ok(await page.locator('#learnView .slide .wgt').isVisible(), 'phone width shows the wire-number widget');
  ok(!(await page.evaluate(() => [...document.querySelectorAll('.wgt, .wgt *:not(svg *)')].some((e) => e.getBoundingClientRect().right > window.innerWidth + 2))), 'the wire-number widget fits a phone screen');
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (srv) srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL LESSON 4 CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
