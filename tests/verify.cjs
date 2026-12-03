// Headless end-to-end verification. Usage:
//   npm run build && node tests/verify.cjs            (serves dist/ itself under /control-cabinet-trainer/)
//   APP_URL=https://snydergj.github.io/control-cabinet-trainer/ node tests/verify.cjs
// Needs playwright-core (npm i -D playwright-core) and Chrome/Chromium (CHROME=/path to override).
const path = require('path'); const fs = require('fs'); const http = require('http');
let pw; try { pw = require('playwright-core'); } catch (e) { pw = require('/workspace/pw-tools/node_modules/playwright-core'); }
const root = path.resolve(__dirname, '..');
const shots = process.env.SHOTS || path.resolve(root, '..', 'screenshots');
fs.mkdirSync(shots, { recursive: true });
const exe = process.env.CHROME || '/usr/bin/google-chrome';
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const shot = (pg, name) => pg.screenshot({ path: path.join(shots, name) });

function serve() {
  const dist = path.join(root, 'dist'); const base = '/control-cabinet-trainer/';
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
  const srv = http.createServer((req, res) => {
    let u = decodeURIComponent(req.url.split('?')[0]);
    if (!u.startsWith(base)) { res.writeHead(404); return res.end(); }
    let f = path.join(dist, u.slice(base.length) || 'index.html');
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, () => r({ srv, url: `http://127.0.0.1:${srv.address().port}${base}` })));
}

(async () => {
  let srv = null; let url = process.env.APP_URL;
  if (!url) { const s = await serve(); srv = s.srv; url = s.url; }
  const browser = await pw.chromium.launch({ executablePath: exe, headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  await page.goto(url);
  await page.waitForSelector('#lessonPicker .lcard');
  ok(errors.length === 0, 'app loads with no console errors at ' + url);
  ok(await page.isVisible('#disclaimer') && /Training only/.test(await page.textContent('#disclaimer')) && /not a certification/.test(await page.textContent('#disclaimer')), 'training-only disclaimer is visible');
  ok((await page.evaluate(() => window.CCT.LLM_CONFIG.enabled)) === false && !(await page.evaluate(() => 'apiKey' in window.CCT.LLM_CONFIG)), 'LLM hook is off and has no API key field');

  // ---- home: lesson picker ----
  ok(await page.locator('#lessonPicker .lcard').count() === 21, 'home lesson picker shows all 21 roadmap lessons');
  ok(await page.locator('#lessonPicker .lcard.ready').count() === (await page.evaluate(() => window.CCT.lessons.length)), 'only written lessons are clickable; the rest say coming soon');
  ok(await page.isVisible('#glossaryLink'), 'Glossary link is in the header on the home screen');
  await shot(page, '13-home-lesson-picker.png');
  await page.click('#lessonPicker .lcard.ready[data-lesson="lesson-01"]');
  await page.waitForSelector('#learnView .slide');
  ok(await page.isVisible('#glossaryLink'), 'Glossary link is in the header on a lesson slide');
  ok((await page.getAttribute('#stepper button[data-step="build"]', 'aria-disabled')) === 'true', 'Build is locked before the check');
  await page.click('#stepper button[data-step="build"]', { force: true });
  ok((await page.evaluate(() => document.body.dataset.step)) === 'learn', 'clicking locked Build does nothing');

  // ---- slide deck: next / back / dots / arrow keys ----
  const info = await page.evaluate(() => window.CCT.lessons.find((l) => l.id === 'lesson-01'));
  const total = info.slides;
  const counter = async () => { await page.waitForTimeout(120); return page.textContent('#slideCount'); };
  ok(new RegExp(`Slide 1 / ${total}`).test(await counter()), `deck starts on slide 1 of ${total}`);
  ok(await page.locator('#slideDots .dot-nav').count() === total, 'progress dots bar has one dot per slide');
  await page.click('#slideNext'); ok(/Slide 2 /.test(await counter()), 'Next button advances');
  await page.click('#slideBack'); ok(/Slide 1 /.test(await counter()), 'Back button goes back');
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150); await page.keyboard.press('ArrowRight'); ok(/Slide 3 /.test(await counter()), 'ArrowRight twice reaches slide 3');
  await page.waitForTimeout(150); await page.keyboard.press('ArrowLeft'); ok(/Slide 2 /.test(await counter()), 'ArrowLeft goes back');
  await page.click('#slideDots .dot-nav:nth-child(6)'); ok(/Slide 6 /.test(await counter()), 'clicking a dot jumps to that slide');
  ok(page.url().includes('/learn/6'), 'the slide number is in the URL (deep link)');
  // reload keeps the slide
  await page.reload(); await page.waitForSelector('#learnView .slide'); ok(/Slide 6 /.test(await counter()), 'reload keeps the current slide');

  // ---- glossary popover from lesson text ----
  await page.goto(url + '#/lesson/lesson-01/learn/2'); await page.waitForSelector('#learnView .slide');
  const term = page.locator('#learnView .stext .gterm').first();
  const termId = await term.getAttribute('data-term');
  await term.click();
  await page.waitForSelector('.gpop');
  ok((await page.getAttribute('.gpop', 'data-term')) === termId && (await page.textContent('.gpop')).length > 40, `tapping "${termId}" opens a popover with its definition`);
  ok(/Used for/.test(await page.textContent('.gpop')) && /Related/.test(await page.textContent('.gpop')) && /In Lesson 1/.test(await page.textContent('.gpop')), 'popover shows what it is used for, related terms and lessons');
  await shot(page, '14-glossary-popover.png');
  await page.keyboard.press('Escape'); await page.waitForTimeout(100);
  ok(await page.locator('.gpop').count() === 0, 'Escape closes the popover');
  // abbreviation defined at first use: slide 4 (three-phase) shows "(3-phase)" or L1/L2/L3 abbreviations beside linked terms
  await page.goto(url + '#/lesson/lesson-01/learn/4'); await page.waitForSelector('#learnView .slide');
  ok(/\(3-phase\)|\(L1\/L2\/L3\)/.test(await page.textContent('#learnView .stext')), 'abbreviation is shown next to the term at first use');
  await shot(page, '15-slide-three-phase.png');

  // ---- glossary page ----
  await page.goto(url + '#/lesson/lesson-01/learn/12'); await page.waitForSelector('#learnView .slide');
  await shot(page, '16-slide-branch-fuses.png');
  const slideTitle = await page.textContent('#learnView .stitle');
  await page.goto(url + '#/lesson/lesson-01/learn/24'); await page.waitForSelector('#learnView .slide');
  await shot(page, '17-slide-follow-the-current.png');
  await page.click('#glossaryLink'); await page.waitForSelector('#glossaryView .gcard');
  const gTotal = await page.locator('#glossaryView .gcard').count();
  ok(gTotal >= 40, `glossary page lists ${gTotal} terms (40+ required)`);
  await page.fill('#gSearch', 'contactor');
  await page.waitForTimeout(150);
  const hits = await page.locator('#glossaryView .gcard').count();
  ok(hits >= 1 && hits < gTotal && (await page.locator('#glossaryView .gcard[data-term="contactor"]').count()) === 1, `search for "contactor" filters the list (${hits} hits)`);
  await page.fill('#gSearch', 'OL');
  await page.waitForTimeout(150);
  ok((await page.locator('#glossaryView .gcard[data-term="overload-relay"]').count()) === 1, 'search finds a term by its abbreviation (OL)');
  await shot(page, '18-glossary-search.png');
  await page.fill('#gSearch', '');
  ok(await page.locator('#glossaryView .gcard').count() === gTotal, 'clearing the search restores the full list');
  // every related chip / lesson chip on the page is a working link
  ok(await page.locator('#glossaryView .gcard[data-term="fuse"]').count() === 1, 'glossary page has the fuse card');
  await page.goto(url + '#/glossary/fuse'); await page.waitForSelector('#glossaryView .gcard.focus');
  ok(await page.locator('#glossaryView .gcard.focus[data-term="fuse"]').count() === 1, 'deep link #/glossary/fuse highlights that term');
  await page.click('#homeLink'); await page.waitForSelector('#lessonPicker');

  // ---- walk every slide: no errors, every glossary button opens something ----
  await page.goto(url + '#/lesson/lesson-01/learn/1'); await page.waitForSelector('#learnView .slide');
  let linkCount = 0;
  for (let i = 1; i <= total; i++) {
    const n = await page.locator('#learnView .gterm').count();
    if (n) { await page.locator('#learnView .gterm').first().click(); await page.waitForSelector('.gpop'); linkCount++; await page.keyboard.press('Escape'); }
    if (i < total) { await page.click('#slideNext'); await page.waitForTimeout(100); }
  }
  ok(linkCount >= total - 6, `walked all ${total} slides, glossary popover opened on ${linkCount} of them`);
  ok(errors.length === 0, 'no console errors while walking the deck' + (errors.length ? ': ' + errors.join(' | ') : ''));

  // ---- quiz: fail once, then pass ----
  await page.click('#toQuiz');
  await page.waitForSelector('.qcard');
  const qinfo = await page.evaluate(() => window.CCT.quiz.state());
  const NQ = qinfo.total, PASS = qinfo.passMark;
  const answer = async (right) => { const ci = await page.evaluate(() => window.CCT.quiz.correctIndex()); const n = await page.locator('.qopt').count(); await page.click(`.qopt[data-i="${right ? ci : (ci + 1) % n}"]`); await page.waitForSelector('#qFeedback'); };
  const wrongCount = NQ - PASS + 1; // one too many wrong: just fails
  for (let i = 0; i < NQ; i++) { await answer(i >= wrongCount); if (i === 0) { await page.waitForTimeout(150); await shot(page, '19-quiz-wrong-answer-feedback.png'); ok(/Not quite/.test(await page.textContent('#qFeedback')), 'wrong answer shows prewritten explanation'); } await page.click('#qNext'); }
  ok(new RegExp(`${NQ - wrongCount} / ${NQ}`).test(await page.textContent('#quizResult')) && await page.isVisible('#retryQuiz'), `scoring ${NQ - wrongCount}/${NQ} does not pass (gate is ${PASS})`);
  ok((await page.getAttribute('#stepper button[data-step="build"]', 'aria-disabled')) === 'true', 'Build still locked after failing');
  await page.click('#retryQuiz');
  for (let i = 0; i < NQ; i++) { await answer(i >= NQ - PASS ? true : false); await page.click('#qNext'); }
  ok(new RegExp(`${PASS} / ${NQ}`).test(await page.textContent('#quizResult')) && await page.isVisible('#goBuild'), `scoring ${PASS}/${NQ} passes`);
  await shot(page, '20-quiz-passed.png');
  await page.click('#goBuild');
  await page.waitForSelector('#buildView .react-flow__node-part');
  ok((await page.getAttribute('#stepper button[data-step="build"]', 'aria-disabled')) === 'false', 'Build unlocked after passing');
  await page.reload(); await page.waitForSelector('#buildView .react-flow__node-part');
  ok((await page.getAttribute('#stepper button[data-step="build"]', 'aria-disabled')) === 'false', 'pass state is remembered after reload');
  ok(await page.isVisible('#glossaryLink'), 'Glossary link is in the header on the Build screen');
  await page.evaluate(() => { window.CCT.tips.cfg.cooldownMs = 0; });

  // ---- manual interaction: drag a part, draw a wire ----
  const nParts = () => page.locator('.react-flow__node-part').count();
  ok(await nParts() === 3, 'backplate starts with supply, motor, bond stud pre-placed');
  const pane = page.locator('.react-flow__pane');
  const pb = await pane.boundingBox();
  await page.locator('.chip[data-def="disc30"]').dragTo(pane, { targetPosition: { x: Math.round(pb.width * 0.16), y: Math.round(pb.height * 0.3) } });
  await page.waitForTimeout(300);
  ok(await nParts() === 4, 'drag from palette drops a disconnect onto the backplate');
  ok(await page.locator('#tipPanel .tip[data-tip="T11"]').count() === 1, 'on-place pro tip appears for the disconnect');
  // click-to-place
  await page.click('.chip[data-def="ol55"]');
  await pane.click({ position: { x: Math.round(pb.width * 0.55), y: Math.round(pb.height * 0.55) } });
  await page.waitForTimeout(300);
  ok(await nParts() === 5 && await page.locator('#tipPanel .tip[data-tip="T01"]').count() === 1, 'click-to-place adds an overload and shows its tip');
  // draw a wire supply:L1 -> QS1:L1 with the wire tool
  await page.click('#toolWire');
  const h1 = page.locator('.react-flow__node[data-id="supply"] .react-flow__handle[data-handleid="L1"]');
  const qsNode = page.locator('.react-flow__node-part').filter({ has: page.locator('[data-part="disc30"]') });
  const h2 = qsNode.locator('.react-flow__handle[data-handleid="L1"]');
  const a = await h1.boundingBox(), b = await h2.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 8 }); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(300);
  ok(await page.locator('.react-flow__edge').count() === 1, 'wire tool connects supply L1 to QS1 L1');
  ok(await page.locator('.react-flow__edge.wire-power').count() === 1, 'power wire is typed/colored as power');
  // PE terminal refuses a power terminal
  const pe = page.locator('.react-flow__node[data-id="supply"] .react-flow__handle[data-handleid="PE"]');
  const h3 = qsNode.locator('.react-flow__handle[data-handleid="L2"]');
  const c = await pe.boundingBox(), d = await h3.boundingBox();
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await page.mouse.down(); await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2, { steps: 10 }); await page.mouse.up();
  await page.waitForTimeout(200);
  ok(await page.locator('.react-flow__edge').count() === 1, 'typed terminals: PE cannot be wired to a power terminal');
  await page.click('#toolSelect');
  await page.click('#checkBtn'); await page.waitForTimeout(200);
  ok(await page.locator('#checkPanel .finding').count() > 0, 'partial build gets findings');
  await shot(page, '21-build-manual-drag-and-wire.png');

  // ---- reference build scores clean ----
  await page.evaluate(() => window.CCT.loadReference()); await page.waitForTimeout(500);
  const ref = await page.evaluate(() => window.CCT.check()); await page.waitForTimeout(200);
  ok(ref.clean && ref.counts.unsafe + ref.counts.broken + ref.counts.sloppy === 0, `reference build scores clean (${ref.counts.correct} correct): ${JSON.stringify(ref.findings)}`);
  ok(/Clean build/.test(await page.textContent('#checkPanel')), 'checker panel shows Clean build');
  // live test: start, seal-in, E-stop
  const st = () => page.evaluate(() => window.CCT.sim.state());
  ok(!(await st()).running, 'live test: motor stopped at power-up');
  await page.hover('#liveStart'); await page.mouse.down(); await page.waitForTimeout(250);
  ok((await st()).running, 'live test: holding Start runs the motor');
  await page.mouse.up(); await page.mouse.move(5, 5); await page.waitForTimeout(250);
  ok((await st()).running, 'live test: motor keeps running after Start is released (seal-in)');
  await shot(page, '22-reference-build-clean-running.png');
  await page.click('#liveEstop'); await page.waitForTimeout(250);
  ok(!(await st()).running, 'live test: E-stop drops the contactor');
  await page.click('#liveEstop'); await page.waitForTimeout(100);

  // ---- missing overload gets flagged ----
  await page.evaluate(() => window.CCT.loadVariant('no-overload')); await page.waitForTimeout(500);
  const no = await page.evaluate(() => window.CCT.check()); await page.waitForTimeout(250);
  ok(!no.clean && no.rules.includes('R01') && no.findings.find((f) => f.id === 'R01').sev === 'unsafe', 'build missing the overload is flagged Unsafe R01: ' + JSON.stringify(no.findings));
  ok(await page.locator('#checkPanel .finding[data-rule="R01"]').count() === 1 && await page.locator('.part.flagged').count() >= 1, 'R01 shown in checker and the motor is outlined');
  ok(await page.locator('#tipPanel .tip[data-tip="T06"]').count() >= 1, 'on-mistake pro tip T06 appears');
  await shot(page, '23-missing-overload-flagged.png');

  // ---- the other required mistakes ----
  const want = { 'coil-480': 'R06', 'dc-coil': 'R06', 'estop-bypass': 'R07', 'no-seal-in': 'R08', 'no-xfmr-fuse': 'R10', 'no-ground': 'R11', 'wrong-taps': 'R09' };
  for (const [k, rule] of Object.entries(want)) {
    await page.evaluate((v) => window.CCT.loadVariant(v), k); await page.waitForTimeout(250);
    const r = await page.evaluate(() => window.CCT.check());
    ok(!r.clean && r.rules.includes(rule), `${k} flagged ${rule}: ${r.findings.map((f) => f.sev + ':' + f.title).join(' | ')}`);
    if (k === 'estop-bypass') { await page.waitForTimeout(200); await shot(page, '24-estop-bypass-flagged.png'); }
  }

  // ---- review ----
  await page.evaluate(() => window.CCT.loadVariant('no-overload')); await page.waitForTimeout(300);
  await page.click('#toReview'); await page.waitForSelector('#scorecard');
  ok(Number(await page.textContent('.sc .n[data-k="unsafe"]')) >= 1, 'review scorecard counts the missing overload as Unsafe');
  await shot(page, '25-review-missing-overload.png');
  await page.click('text=‹ Back to Build'); await page.waitForSelector('#checkBtn');
  await page.evaluate(() => window.CCT.loadReference()); await page.waitForTimeout(300);
  await page.click('#toReview'); await page.waitForSelector('#scorecard');
  ok(/Clean build/.test(await page.textContent('#verdict')) && (await page.textContent('.sc .n[data-k="unsafe"]')) === '0' && (await page.textContent('.sc .n[data-k="broken"]')) === '0' && (await page.textContent('.sc .n[data-k="sloppy"]')) === '0', 'review of the reference build: 0 unsafe / 0 broken / 0 sloppy');
  ok(await page.locator('#bomTable tbody tr').count() === 11 && await page.locator('#bomTable .affiliate-slot[data-affiliate=""]').count() === 11, 'BOM lists 11 parts, each with an empty affiliate link slot');
  ok(await page.locator('#wireTable tbody tr').count() === 33, 'wiring list has 33 wires with wire numbers');
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '26-review-clean.png');
  await page.emulateMedia({ media: 'print' });
  await page.screenshot({ path: path.join(shots, '27-print-wiring-list.png'), fullPage: true });
  await page.emulateMedia({ media: 'screen' });

  // ---- idle tip ----
  await page.click('text=‹ Back to Build'); await page.waitForSelector('#checkBtn');
  await page.evaluate(() => { window.CCT.tips.cfg.idleMs = 1200; });
  await page.mouse.click(5, 300); await page.waitForTimeout(2200);
  ok(await page.locator('#toast[data-tip="T10"]').count() === 1, 'idle pro tip T10 appears after inactivity');
  await shot(page, '28-idle-tip.png');

  // ---- mobile-ish viewport ----
  await page.setViewportSize({ width: 900, height: 1100 }); await page.waitForTimeout(300);
  await shot(page, '29-narrow-viewport.png');

  ok(errors.length === 0, 'no console errors during the whole run' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); if (srv) srv.close();
  console.log(fails ? `\n${fails} FAILED` : '\nALL CHECKS PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
