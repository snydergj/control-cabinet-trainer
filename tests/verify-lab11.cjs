// Headless end-to-end check for lesson 11's widgets, Quiz, Build, glossary and phone layout.
// Usage: npm run build && node tests/verify-lab11.cjs
const path = require('path'); const fs = require('fs'); const http = require('http'); const { pathToFileURL } = require('url');
let pw; try { pw = require('playwright-core'); } catch (e) { pw = require('/workspace/pw-tools/node_modules/playwright-core'); }
const { drive } = require('./widgetDriver.cjs');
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
  return new Promise((r) => srv.listen(0, () => r({ srv, url: 'http://127.0.0.1:' + srv.address().port + base })));
}

(async () => {
  const lesson = (await import(pathToFileURL(path.join(root, 'src/content/lessons/lesson-11.js')).href)).default;
  const { GLOSSARY } = await import(pathToFileURL(path.join(root, 'src/content/glossary.js')).href);
  const server = process.env.APP_URL ? null : await serve();
  const url = process.env.APP_URL || server.url;
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
  const errors = [];
  page.on('pageerror', (e) => { console.error('PAGEERROR:', e); errors.push(String(e)); });
  page.on('console', (m) => { if (m.type() === 'error') { console.error('CONSOLE ERROR:', m.text()); errors.push(m.text()); } });

  // 1. Every slide and widget
  for (let i = 0; i < lesson.slides.length; i++) {
    const sl = lesson.slides[i];
    await page.goto(url + '#lesson/11/s/' + sl.id, { waitUntil: 'networkidle' });
    await wait(120);
    const r = await drive(page, sl.widget);
    ok(r.done, 'lesson 11 slide ' + (i + 1) + ' (' + sl.id + ') ' + sl.widget.type + ': challenge complete [' + r.events + ']');
  }

  // 2. All 15 new glossary terms resolve by deep link
  for (const id of ['target', 'three-wire-sensor', 'm12-connector', 'inductive-sensor', 'capacitive-sensor', 'sensing-range', 'photoelectric-sensor', 'emitter', 'receiver', 'through-beam', 'retroreflective', 'retroreflector', 'diffuse-sensor', 'pnp', 'npn']) {
    const g = GLOSSARY.find((x) => x.id === id);
    await page.goto(url + '#glossary/' + id); await wait(120);
    ok(g && (await page.textContent('body')).includes(g.def.slice(0, 40)), 'glossary deep link #glossary/' + id + ' resolves');
  }

  // 3. Recap slide: see-also card and abbreviation table
  await page.goto(url + '#lesson/11/s/' + lesson.slides.length); await page.waitForSelector('#learnView .slide');
  ok((await page.locator('#seeAlso a').count()) >= 1, 'lesson 11 last slide shows the see-also card');
  ok((await page.locator('#abbrTable').count()) === 1 && /PLC/.test(await page.textContent('#abbrTable')), 'the recap lists abbreviations including PLC');

  // 4. Quiz: pass 8 of 8, unlock Build
  await page.goto(url + '#lesson/11/quiz'); await page.waitForSelector('.qcard');
  const q = await page.evaluate(() => window.CCT.quiz.state());
  ok(q.total === 8 && q.passMark === 7, 'lesson 11 Quiz has 8 questions, 7 to pass (' + q.total + '/' + q.passMark + ')');
  for (let i = 0; i < q.total; i++) {
    const c = await page.evaluate(() => window.CCT.quiz.correctIndex());
    await page.click('.qopt[data-i="' + c + '"]');
    await page.waitForSelector('#qFeedback');
    await page.click('#qNext');
  }
  ok(await page.isVisible('#goBuild'), 'lesson 11 Quiz passes and offers the Build');

  // 5. Mini-Build: empty fails, solution passes every check
  await page.click('#goBuild'); await page.waitForSelector('#miniBuild');
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildChecks');
  ok((await page.locator('#buildChecks li[data-ok="0"]').count()) >= 1, 'an empty lesson 11 Build fails checks');
  for (const [k, v] of Object.entries(lesson.build.solution)) {
    await page.locator('#miniBuild [data-slot="' + k + '"]').selectOption(String(v));
  }
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildSuccess');
  ok((await page.locator('#buildChecks li[data-ok="0"]').count()) === 0, 'the solution passes every lesson 11 Build check');

  // 6. Phone width (390x844): widgets visible and no horizontal overflow
  await page.setViewportSize({ width: 390, height: 844 });
  for (const sid of ['sensor-power', 'three-wire-cable', 'through-beam', 'npn-output', 'no-nc-sensors', 'sensor-troubleshooting']) {
    await page.goto(url + '#lesson/11/s/' + sid); await page.waitForSelector('#learnView .slide .wgt');
    ok(await page.locator('#learnView .slide .wgt').isVisible(), 'phone width shows the ' + sid + ' widget');
    ok(!(await page.evaluate(() => [...document.querySelectorAll('.wgt, .wgt *:not(svg *)')].some((e) => e.getBoundingClientRect().right > window.innerWidth + 2))), 'the ' + sid + ' widget fits a phone screen');
  }

  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (server) server.srv.close();
  console.log(fails ? '\n' + fails + ' FAILED' : '\nALL LESSON 11 CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
