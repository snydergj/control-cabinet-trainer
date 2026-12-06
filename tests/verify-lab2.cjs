// Headless end-to-end check for lesson 2's widgets. Usage: npm run build && node tests/verify-lab2.cjs
// (serves dist/ itself; APP_URL=... checks a live site; CHROME=/path overrides Chrome; needs playwright-core).
// It clicks through every widget of lesson 2 until its challenge is done. Widget types shared with lesson 1 use tests/widgetDriver.cjs.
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

// ---- lesson 2 widgets ----
async function chaseMeter(page, root, w, ev) {
  const has = async () => ((await root.getAttribute('data-events')) || '').split(' ').includes(ev);
  if (await has()) return;
  const dials = w.dials || ['off', 'vdc', 'vac', 'ohm', 'cont'];
  let m;
  if ((m = /^dial:(\w+)$/.exec(ev))) { await root.locator(`[data-act="dial-${m[1]}"]`).click(); return; }
  if ((m = /^jack:(\w+)$/.exec(ev))) { await root.locator(`[data-act="jack-${m[1]}"]`).click(); return; }
  // read:, beep, warn-, blind, negative: try every jack, dial and test point until the event appears
  for (const jack of ['vohm', 'amps']) {
    await root.locator(`[data-act="jack-${jack}"]`).click();
    for (const d of [...dials, 'amps']) {
      if (!(await root.locator(`[data-act="dial-${d}"]`).count())) continue;
      await root.locator(`[data-act="dial-${d}"]`).click();
      for (const t of w.tests) { await root.locator(`[data-act="test-${t.id}"]`).click(); if (await has()) { await root.locator('[data-act="jack-vohm"]').click(); return; } }
    }
  }
  throw new Error('meter: could not produce event ' + ev);
}
async function meter(page, root, w) { for (const ev of w.challenge.need) await chaseMeter(page, root, w, ev); }
async function dcloop(page, root, w) {
  const volts = w.voltages || [1.5, 6, 12, 24];
  for (const ev of w.challenge.need) {
    if (ev === 'volts') { await root.locator(`[data-act="v-${volts[0]}"]`).click(); await root.locator(`[data-act="v-${volts[volts.length - 1]}"]`).click(); }
    else if (ev === 'ohms') { const o = w.ohms || [3, 12, 47, 100]; await root.locator(`[data-act="r-${o[0]}"]`).click(); await root.locator(`[data-act="r-${o[o.length - 1]}"]`).click(); }
    else if (ev === 'open') { const sw = root.locator('[data-act="switch"]'); if ((await sw.getAttribute('data-on')) === '0') await sw.click(); }
    else if (ev === 'close') { const sw = root.locator('[data-act="switch"]'); if ((await sw.getAttribute('data-on')) === '0') await sw.click(); await sw.click(); }
    else if (ev === 'hot' || ev === 'bright') { const o = w.ohms || [3, 12, 47, 100]; await root.locator(`[data-act="v-${volts[volts.length - 1]}"]`).click(); for (const x of o) { await root.locator(`[data-act="r-${x}"]`).click(); if (((await root.getAttribute('data-events')) || '').includes(ev)) break; } }
  }
}


const LAB2 = {
  triangle: async (page, root) => { for (const k of ['v', 'i', 'r']) await root.locator(`[data-act="cover-${k}"]`).click(); await root.locator('[data-act="newset"]').click(); },
  dcloop, meter,
  rangepick: async (page, root, w) => { const n = w.ranges.length; await root.locator('[data-act="range-0"]').click(); await root.locator(`[data-act="range-${n - 1}"]`).click(); await root.locator(`[data-act="sig-${w.signals.length - 1}"]`).click(); await root.locator(`[data-act="range-${n - 1}"]`).click(); await root.locator('[data-act="auto"]').click(); await root.locator('[data-act="sig-0"]').click(); await root.locator('[data-act="range-0"]').click(); },
  spot: async (page, root, w) => { for (const x of w.items.filter((i) => i.bad)) await root.locator(`[data-act="spot-${x.id}"]`).click(); },
  sequence: async (page, root, w) => { if ((w.challenge.need || []).includes('wrong')) await root.locator(`[data-act="step-${w.steps.length - 1}"]`).click(); for (let i = 0; i < w.steps.length; i++) await root.locator(`[data-act="step-${i}"]`).click(); },
};
async function driveWidget(page, w) {
  if (!LAB2[w.type]) return baseDrive(page, w);
  const r = page.locator(`.wgt[data-type="${w.type}"]`).first();
  await r.waitFor();
  await LAB2[w.type](page, r, w);
  await wait(200);
  return { done: (await r.getAttribute('data-done')) === '1', events: await r.getAttribute('data-events') };
}

(async () => {
  let srv = null; let url = process.env.APP_URL;
  if (!url) { const s = await serve(); srv = s.srv; url = s.url; }
  const lesson = (await import(pathToFileURL(path.join(root, 'src/content/lessons/lesson-02.js')).href)).default;
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  const withW = lesson.slides.map((sl, i) => ({ sl, n: i + 1 })).filter((x) => x.sl.widget);
  ok(withW.length / lesson.slides.length >= 0.7, `lesson 2 has widgets on ${withW.length} of ${lesson.slides.length} slides`);
  for (const { sl, n } of withW) {
    await page.goto(url + `#lesson/2/s/${n}`); await page.waitForSelector('#learnView .slide .wgt'); await wait(150);
    let r;
    try { r = await driveWidget(page, sl.widget); } catch (e) { r = { done: false, events: 'driver error: ' + e.message.split('\n')[0] }; }
    ok(r.done, `lesson 2 slide ${n} (${sl.id}) ${sl.widget.type}: clicked through, challenge complete [${r.events}]`);
  }
  await page.goto(url + '#lesson/2/s/' + lesson.slides.length); await page.waitForSelector('#learnView .slide');
  ok(await page.locator('#seeAlso a').count() >= 1, 'lesson 2 last slide shows the see-also card');
  ok(errors.length === 0, 'no console errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (srv) srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL LESSON 2 CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
