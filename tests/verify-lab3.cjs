// Headless end-to-end check for lesson 3's widgets, Quiz and Build. Usage: npm run build && node tests/verify-lab3.cjs
// (serves dist/ itself; APP_URL=... checks a live site; CHROME=/path overrides Chrome; needs playwright-core).
// It clicks through every widget of lesson 3 until its challenge is done, passes the Quiz and solves the Build. Shared widget types use tests/widgetDriver.cjs.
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

// ---- lesson 3 widgets (plus spot and sequence from lesson 2) ----
const evs = async (root) => ((await root.getAttribute('data-events')) || '').split(' ');
const LAB3 = {
  gauge: async (page, root, w) => { await root.locator(`[data-act="awg-${Math.max(...w.sizes)}"]`).click(); await root.locator(`[data-act="awg-${Math.min(...w.sizes)}"]`).click(); },
  wireheat: async (page, root, w) => {
    await root.locator(`[data-act="awg-${Math.max(...w.sizes)}"]`).click(); await root.locator(`[data-act="amp-${Math.max(...w.amps)}"]`).click();
    for (const n of [...w.sizes].sort((a, b) => b - a)) { await root.locator(`[data-act="awg-${n}"]`).click(); if ((await evs(root)).includes('fixed')) break; }
  },
  vrun: async (page, root, w) => {
    await root.locator(`[data-act="awg-${Math.max(...w.sizes)}"]`).click(); await root.locator(`[data-act="ft-${Math.max(...w.lengths)}"]`).click();
    for (const n of [...w.sizes].sort((a, b) => b - a)) { await root.locator(`[data-act="awg-${n}"]`).click(); if ((await evs(root)).includes('fixed')) return; }
    await root.locator(`[data-act="ft-${Math.min(...w.lengths)}"]`).click();
  },
  bend: async (page, root, w) => { await root.locator('[data-act="bend-stranded"]').click(); for (let i = 0; i < (w.solidLife || 6); i++) await root.locator('[data-act="bend-solid"]').click(); },
  strip: async (page, root, w) => { const L = [...w.lengths].sort((a, b) => a - b); await root.locator(`[data-act="len-${L[0]}"]`).click(); await root.locator(`[data-act="len-${L[L.length - 1]}"]`).click(); await root.locator(`[data-act="len-${w.target}"]`).click(); },
  match: async (page, root, w) => { for (const it of w.items) await root.locator(`[data-act="pick-${it.id}-${[].concat(it.answer)[0]}"]`).click(); },
  spot: async (page, root, w) => { for (const x of w.items.filter((i) => i.bad)) await root.locator(`[data-act="spot-${x.id}"]`).click(); },
  sequence: async (page, root, w) => { for (let i = 0; i < w.steps.length; i++) await root.locator(`[data-act="step-${i}"]`).click(); },
};
async function driveWidget(page, w) {
  if (!LAB3[w.type]) return baseDrive(page, w);
  const r = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await r.waitFor();
  await LAB3[w.type](page, r, w);
  await wait(200);
  return { done: (await r.getAttribute('data-done')) === '1', events: await r.getAttribute('data-events') };
}

(async () => {
  let srv = null; let url = process.env.APP_URL;
  if (!url) { const s = await serve(); srv = s.srv; url = s.url; }
  const lesson = (await import(pathToFileURL(path.join(root, 'src/content/lessons/lesson-03.js')).href)).default;
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const withW = lesson.slides.map((sl, i) => ({ sl, n: i + 1 })).filter((x) => x.sl.widget);
  ok(withW.length / lesson.slides.length >= 0.7, `lesson 3 has widgets on ${withW.length} of ${lesson.slides.length} slides`);
  for (const { sl, n } of withW) {
    await page.goto(url + `#lesson/3/s/${n}`); await page.waitForSelector('#learnView .slide .wgt'); await wait(150);
    let r;
    try { r = await driveWidget(page, sl.widget); } catch (e) { r = { done: false, events: 'driver error: ' + e.message.split('\n')[0] }; }
    ok(r.done, `lesson 3 slide ${n} (${sl.id}) ${sl.widget.type}: clicked through, challenge complete [${r.events}]`);
  }
  // the slide with a calculator shows it
  const ci = lesson.slides.findIndex((s) => s.calc === 'vdrop') + 1;
  await page.goto(url + `#lesson/3/s/${ci}`); await page.waitForSelector('#learnView .slide');
  ok(await page.locator('.calc[data-calc="vdrop"]').count() === 1, 'the voltage drop slide embeds the vdrop calculator');
  // glossary popover for a new term
  await page.goto(url + '#glossary/ferrule'); await wait(300);
  ok(/sleeve/i.test(await page.textContent('body')), 'deep link #glossary/ferrule opens the new term');
  await page.goto(url + `#lesson/3/s/${lesson.slides.length}`); await page.waitForSelector('#learnView .slide');
  ok(await page.locator('#seeAlso a').count() >= 1, 'lesson 3 last slide shows the see-also card');
  // Quiz: pass with 8 of 8, then the Build unlocks
  await page.goto(url + '#lesson/3/quiz'); await page.waitForSelector('.qcard');
  const q = await page.evaluate(() => window.CCT.quiz.state());
  ok(q.total === 8 && q.passMark === 7, `lesson 3 Quiz has 8 questions, 7 to pass (${q.total}/${q.passMark})`);
  for (let i = 0; i < q.total; i++) { const c = await page.evaluate(() => window.CCT.quiz.correctIndex()); await page.click(`.qopt[data-i="${c}"]`); await page.waitForSelector('#qFeedback'); await page.click('#qNext'); }
  ok(await page.isVisible('#goBuild'), 'lesson 3 Quiz passes and offers the Build');
  await page.click('#goBuild'); await page.waitForSelector('#miniBuild');
  ok(await page.locator('#miniBuild .calc[data-calc="vdrop"]').count() === 1, 'lesson 3 Build embeds the vdrop calculator');
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildChecks');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === lesson.build.checks.length, 'an empty lesson 3 Build fails every check');
  for (const [k, v] of Object.entries(lesson.build.solution)) { const el = page.locator(`#miniBuild [data-slot="${k}"]`); if ((await el.evaluate((e) => e.tagName)) === 'SELECT') await el.selectOption(String(v)); else await el.fill(String(v)); }
  await page.click('#checkBuildBtn'); await page.waitForSelector('#buildSuccess');
  ok(await page.locator('#buildChecks li[data-ok="0"]').count() === 0, 'the right answers pass every lesson 3 Build check');
  // phone width: still renders the widget first
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(url + '#lesson/3/s/colors'); await page.waitForSelector('#learnView .slide .wgt');
  ok(await page.locator('#learnView .slide .wgt').isVisible(), 'phone width shows the colour widget');
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (srv) srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL LESSON 3 CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
