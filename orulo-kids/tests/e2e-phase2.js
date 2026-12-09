/*
 * ORULOO KIDS — Phase 2 browser tests (Playwright + Chrome).
 * Usage:  node tests/e2e-phase2.js            (CHROME_PATH=/path/to/chrome optional)
 *
 * Covers: every world, every learning object, every activity played to the end (in each age group
 * where it appears), drag & drop with real pointer moves, letter tracing, audio sequencing and
 * missing-file fallback, real audio file playback, language + bilingual switching, browser refresh,
 * layout overflow on iPad portrait/landscape and phone, and console errors.
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.ORULOO_URL || ('file://' + path.join(ROOT, 'index.html'));
const results = [];
const ok = (m) => results.push('ok: ' + m);
const fail = (m) => results.push('FAIL: ' + m);
const IGNORED = ['ERR_TUNNEL_CONNECTION_FAILED', 'ERR_INTERNET_DISCONNECTED', 'ERR_NAME_NOT_RESOLVED', 'fonts.googleapis', 'fonts.gstatic'];

function seed(extra) {
  return JSON.stringify(Object.assign({ lang: 'id', bilingual: false, volume: 'mid', narration: false, sfx: false, stars: 0, badges: [],
    lastWorld: null, progress: {}, profile: { name: 'Sari', avatar: 'a2', age: '4-5' } }, extra || {}));
}

async function newPage(browser, viewport, state) {
  const ctx = await browser.newContext({ viewport, hasTouch: true });
  await ctx.addInitScript((s) => { if (!localStorage.getItem('orulooKids.v1')) localStorage.setItem('orulooKids.v1', s); }, state || seed());
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORED.some((i) => m.text().includes(i))) page.errors.push(m.text()); });
  page.open = async (route, q) => {
    await page.goto(BASE + '?test&fast' + (q || '') + '&r=' + Math.random() + '#/' + route);
    await page.waitForTimeout(250);
  };
  page.screen = () => page.getAttribute('#app', 'data-screen');
  return page;
}

async function setAge(page, age) {
  await page.evaluate((a) => { ORULOO.store.get().profile.age = a; ORULOO.store.save(); }, age);
}

/* ---------- play one activity to the end ---------- */
async function playActivity(page, id) {
  // Navigate inside the app (no page reload), the same way a child moves between games.
  await page.evaluate((g) => ORULOO.router.go('game', g), id);
  await page.waitForTimeout(120);
  const root = page.locator('#game-root');
  for (let guard = 0; guard < 80; guard++) {
    if (await page.locator('.g-finish').count()) { await page.waitForTimeout(300); return true; }
    if (await page.locator('.opt').count()) {
      const ans = await root.getAttribute('data-answer');
      const wrong = page.locator('.opt:not([data-id="' + ans + '"])').first();
      if (guard === 0 && await wrong.count()) {
        await wrong.click();
        await page.waitForTimeout(80);
        if (await page.locator('.g-finish').count()) return false; // a wrong answer must never finish a game
      }
      await page.locator('.opt[data-id="' + ans + '"]').click();
      await page.waitForFunction((a) => !document.querySelector('.opt[data-id="' + a + '"]') || document.querySelector('.g-finish') || document.querySelector('#game-root').dataset.answer !== a || true, ans);
      await page.waitForTimeout(220);
      continue;
    }
    if (await page.locator('.drop-bin').count()) {
      await playDragRound(page);
      await page.waitForTimeout(250);
      continue;
    }
    if (await page.locator('.tile').count()) {
      const order = (await root.getAttribute('data-answer')).split(',');
      for (const o of order) {
        const t = page.locator('.tile-row .tile[data-order="' + o + '"]');
        if (await t.count()) await t.click();
        await page.waitForTimeout(30);
      }
      await page.waitForTimeout(250);
      continue;
    }
    if (await page.locator('.trace-ink').count()) {
      await traceLetter(page);
      await page.waitForTimeout(300);
      continue;
    }
    await page.waitForTimeout(100);
  }
  return !!(await page.locator('.g-finish').count());
}

async function dragTo(page, item, bin) {
  const a = await item.boundingBox();
  const b = await bin.boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2 + 20, { steps: 3 });
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await page.waitForTimeout(60);
}

async function playDragRound(page) {
  const count = await page.locator('#bin-count').count();
  // 1) a wrong drop must bounce back to the pile
  const wrongItem = count
    ? page.locator('.drag-pile .drag-item[data-bin=""]').first()
    : page.locator('.drag-pile .drag-item').first();
  if (await wrongItem.count()) {
    const want = await wrongItem.getAttribute('data-bin');
    const otherBin = page.locator('.drop-bin:not([data-bin="' + want + '"])').first();
    if (await otherBin.count()) {
      const before = await page.locator('.drag-pile .drag-item').count();
      await dragTo(page, wrongItem, otherBin);
      const after = await page.locator('.drag-pile .drag-item').count();
      if (after !== before) page.errors.push('wrong drop was accepted');
    }
  }
  // 2) correct drops; the first one uses tap-to-select, tap-the-basket
  let first = true;
  for (let k = 0; k < 20; k++) {
    if (!(await page.locator('.drag-pile .drag-item').count()) || await page.locator('.pdot.on').count() > (await page.locator('.pdot').count())) break;
    const item = page.locator('.drag-pile .drag-item:not([data-bin=""]):not([disabled])').first();
    if (!(await item.count())) break;
    const bin = page.locator('.drop-bin[data-bin="' + await item.getAttribute('data-bin') + '"]');
    if (first) { await item.click(); await bin.click(); first = false; }
    else await dragTo(page, item, bin);
    if (await page.locator('.drag-pile .drag-item[disabled]').count()) break; // round finished
  }
}

async function traceLetter(page) {
  const glyph = await page.evaluate(() => document.getElementById('game-root').__traceGlyph);
  const box = await page.locator('.trace-ink').boundingBox();
  const rows = {};
  glyph.forEach(([x, y]) => { (rows[y] = rows[y] || []).push(x); });
  const ys = Object.keys(rows).map(Number).sort((a, b) => a - b);
  for (const y of ys) {
    const xs = rows[y].sort((a, b) => a - b);
    let start = xs[0], prev = xs[0];
    const flush = async (s, e) => {
      await page.mouse.move(box.x + s, box.y + y);
      await page.mouse.down();
      await page.mouse.move(box.x + e, box.y + y, { steps: 2 });
      await page.mouse.up();
    };
    for (let i = 1; i <= xs.length; i++) {
      if (i === xs.length || xs[i] - prev > 12) { await flush(start, prev); start = xs[i]; }
      prev = xs[i];
    }
    if (await page.locator('.trace-ink.done').count()) break;
  }
}

/* ---------- tests ---------- */
async function testObjectsAndWorlds(browser) {
  const page = await newPage(browser, { width: 1180, height: 820 });
  await page.open('map');
  const worlds = await page.evaluate(() => ORULOO.worlds.map((w) => w.id));
  let objects = 0;
  for (const w of worlds) {
    await page.open('world/' + w);
    if ((await page.screen()) !== 'world') { fail('world page ' + w); continue; }
    const items = await page.evaluate((id) => ORULOO.learning.items(id, { age: '4-5' }).map((i) => ({ id: i.id, title: ORULOO.ui.title(i) })), w);
    await page.click('.explore-card');
    await page.waitForTimeout(150);
    if ((await page.screen()) !== 'explore') { fail('explore ' + w); continue; }
    const cards = await page.locator('.lo-card').count();
    cards === items.length ? ok(`${w}: ${cards} cards`) : fail(`${w}: ${cards} cards, expected ${items.length}`);
    let bad = 0;
    for (let k = 0; k < cards; k++) {
      await page.locator('.lo-card').nth(k).click();
      const name = await page.textContent('.detail-name');
      const art = await page.locator('.detail-art svg').innerHTML();
      if (!name || art.length < 50) bad++;
      objects++;
      // replay, next, prev all respond
      if (k === 0) {
        await page.click('[data-act="replay-item"]');
        await page.click('[data-act="next-item"]');
        const n2 = await page.textContent('.detail-name');
        await page.click('[data-act="prev-item"]');
        const n3 = await page.textContent('.detail-name');
        (n2 !== name && n3 === name) ? ok(`${w}: prev/next/replay`) : fail(`${w}: prev/next`);
        const ex = page.locator('[data-act="say-example"], [data-act="say-word"]').first();
        if (await ex.count()) await ex.click();
      }
      await page.click('[data-act="close-item"]');
    }
    bad ? fail(`${w}: ${bad} objects without name/art`) : ok(`${w}: every object opens with art and name`);
    // category chips
    const subs = await page.locator('.cat-card').count();
    if (subs > 1) {
      await page.locator('.cat-card').nth(1).click();
      const n = await page.locator('.lo-card').count();
      n > 0 && n < cards ? ok(`${w}: category filter`) : fail(`${w}: category filter (${n})`);
    }
  }
  ok('objects opened: ' + objects);
  page.errors.length ? fail('objects console errors: ' + page.errors.join(' | ')) : ok('objects: no console errors');
  await page.context().close();
  return objects;
}

async function testActivities(browser) {
  const page = await newPage(browser, { width: 1180, height: 820 });
  await page.open('map');
  const games = await page.evaluate(() => ORULOO.worlds.map((w) => ORULOO.games.forWorld(w.id).map((g) => ({ id: g.id, ages: g.ages }))).flat());
  let played = 0;
  for (const age of ['1-2', '3-4', '4-5']) {
    await setAge(page, age);
    for (const g of games) {
      if (g.ages.indexOf(age) < 0) continue;
      const done = await playActivity(page, g.id);
      done ? played++ : fail(`activity ${g.id} (age ${age}) did not finish`);
    }
    ok(`age ${age}: activities played to the end`);
  }
  // finish screen buttons
  await page.click('[data-g="again"]');
  (await page.locator('.g-finish').count()) === 0 ? ok('play again restarts') : fail('play again');
  ok('activities: ' + games.length + ' defined, ' + played + ' age/activity runs finished');
  const got = await page.evaluate(() => ORULOO.store.get().badges.filter((b) => b.indexOf('act_') === 0));
  const missing = games.map((g) => 'act_' + g.id).filter((b) => got.indexOf(b) < 0);
  !missing.length ? ok('every activity awarded its star once') : fail('activity badges missing: ' + missing.join(', '));
  page.errors.length ? fail('activities console errors: ' + page.errors.join(' | ')) : ok('activities: no console errors');
  await page.context().close();
}

async function testAgeFiltering(browser) {
  const page = await newPage(browser, { width: 1180, height: 820 });
  const counts = {};
  await page.open('map');
  for (const age of ['1-2', '3-4', '4-5']) {
    await setAge(page, age);
    await page.evaluate(() => ORULOO.router.go('world', 'numbers'));
    counts[age] = await page.locator('.act-card').count();
    await page.evaluate(() => ORULOO.router.go('explore', 'numbers'));
    counts[age + 'n'] = await page.locator('.lo-card').count();
  }
  counts['1-2'] < counts['3-4'] && counts['3-4'] <= counts['4-5'] ? ok(`age filtering: activities ${counts['1-2']}/${counts['3-4']}/${counts['4-5']}`) : fail('age filtering ' + JSON.stringify(counts));
  counts['1-2n'] === 5 && counts['3-4n'] === 10 && counts['4-5n'] === 20 ? ok('numbers 1–5 / 1–10 / 1–20 by age') : fail('number ranges ' + JSON.stringify(counts));
  await page.context().close();
}

async function testAudio(browser) {
  // A tiny real WAV file saved with the .mp3 name the app expects (browsers sniff the format).
  const wavPath = path.join(ROOT, 'assets/audio/id/animal_cow_name_id.mp3');
  const sr = 8000, n = 1600, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(i / 8) * 3000), 44 + i * 2);
  fs.writeFileSync(wavPath, buf);

  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 } });
  await ctx.addInitScript((s) => { localStorage.setItem('orulooKids.v1', s); }, seed({ narration: true, sfx: true }));
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.goto(BASE + '?test&r=1#/explore/animals');
  await page.waitForTimeout(300);
  const r = await page.evaluate(async () => {
    const O = window.ORULOO;
    const played = [];
    const RealAudio = window.Audio;
    window.Audio = function (src) { played.push(src); return new RealAudio(src); };
    O.audioManifest = { files: ['assets/audio/id/animal_cow_name_id.mp3', 'assets/audio/id/animal_cow_desc_id.mp3'] }; // 2nd is missing
    const spoken = [];
    const realSpeak = window.speechSynthesis.speak.bind(window.speechSynthesis);
    window.speechSynthesis.speak = function (u) { spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 30); };
    const cow = O.learning.item('animals', 'cow');
    const a = O.ui.narrate(cow);
    await new Promise((res) => setTimeout(res, 40));
    // selecting another object must stop the first narration
    const cat = O.learning.item('animals', 'cat');
    const b = O.ui.narrate(cat);
    const firstFinished = await a;
    const secondFinished = await b;
    await O.ui.narrate(cow);
    window.speechSynthesis.speak = realSpeak;
    return { played, spoken, firstFinished, secondFinished };
  });
  fs.unlinkSync(wavPath);
  r.played.some((p) => p.endsWith('animal_cow_name_id.mp3')) ? ok('audio: recorded file is played when present') : fail('audio file not played ' + JSON.stringify(r.played));
  r.firstFinished === false && r.secondFinished === true ? ok('audio: new object stops the previous narration') : fail('audio overlap ' + JSON.stringify(r));
  r.spoken.some((s) => s.indexOf('Sapi memberi kita susu') >= 0) ? ok('audio: missing file falls back to device voice') : fail('fallback ' + JSON.stringify(r.spoken));
  r.spoken.some((s) => s.indexOf('Kucing berbunyi meong') >= 0) ? ok('audio: narration text for animal sounds') : fail('animal line ' + JSON.stringify(r.spoken));
  // narration off: no speech at all
  const silent = await page.evaluate(async () => {
    const O = window.ORULOO;
    O.store.get().narration = false;
    let calls = 0;
    window.speechSynthesis.speak = function () { calls++; };
    await O.ui.narrate(O.learning.item('fruits', 'apple'));
    return calls;
  });
  silent === 0 ? ok('audio: narration toggle mutes the narrator') : fail('narration not muted');
  errs.length ? fail('audio errors: ' + errs.join(' | ')) : ok('audio: no errors');
  await ctx.close();
}

async function testLanguageAndRefresh(browser) {
  const page = await newPage(browser, { width: 820, height: 1180 });
  await page.open('world/animals');
  (await page.textContent('.title-sm')).includes('Dunia Hewan') ? ok('Indonesian is the default') : fail('default language');
  // switch to English through the parent area
  await page.open('home');
  await page.click('.parent-btn');
  const q = (await page.textContent('.gate-q')).match(/(\d+)\s*\+\s*(\d+)/);
  await page.fill('#ans', String(+q[1] + +q[2]));
  await page.click('[data-act="gate-submit"]');
  await page.click('[data-act="set-lang"][data-v="en"]');
  await page.click('[data-act="toggle"][data-k="bilingual"]');
  await page.click('[data-act="set-age"][data-v="3-4"]');
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('orulooKids.v1')));
  st.lang === 'en' && st.bilingual === true && st.profile.age === '3-4' ? ok('parent: language, bilingual, age saved') : fail('parent settings ' + JSON.stringify(st));
  await page.evaluate(() => ORULOO.router.go('explore', 'animals'));
  await page.locator('.lo-card').first().click();
  const name = await page.textContent('.detail-name');
  const second = await page.textContent('.detail-second');
  name === 'Cow' && second === 'Sapi' ? ok('English + bilingual names in detail') : fail(`detail names ${name}/${second}`);
  const caption = await page.textContent('#lumi-caption');
  /cow/i.test(caption) ? ok('English narration caption') : fail('caption ' + caption);
  // refresh keeps the screen (give the browser a moment to flush storage, as any real session would)
  await page.click('[data-act="close-item"]');
  await page.waitForTimeout(1500);
  await page.reload();
  await page.waitForTimeout(300);
  const afterScreen = await page.screen();
  const afterTitle = await page.textContent('.title-sm').catch(() => '');
  afterScreen === 'explore' && afterTitle.includes('Animal') ? ok('refresh keeps the current screen and language') : fail('refresh: ' + afterScreen + ' / ' + afterTitle + ' / ' + page.url());
  // the parent area is never restored by refresh (it would bypass the gate)
  await page.goto(BASE + '?test&fast&r=2#/parent');
  await page.waitForTimeout(400);
  (await page.screen()) !== 'parent' ? ok('refresh never opens the parent area without the gate') : fail('parent restored without gate');
  page.errors.length ? fail('language errors: ' + page.errors.join(' | ')) : ok('language: no errors');
  await page.context().close();
}

async function testLayout(browser) {
  const sizes = [['ipad-portrait', { width: 820, height: 1180 }], ['ipad-landscape', { width: 1180, height: 820 }], ['phone', { width: 390, height: 844 }]];
  const routes = ['home', 'map', 'world/animals', 'explore/animals', 'explore/numbers', 'game/animals-find', 'game/vehicles-sort', 'game/numbers-order', 'game/letters-trace', 'game/numbers-match', 'game/fruits-basket'];
  for (const [vn, vp] of sizes) {
    const page = await newPage(browser, vp);
    let over = [];
    for (const r of routes) {
      await page.open(r);
      await page.waitForTimeout(150);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 2) over.push(r + '(+' + wide + 'px)');
      if (r === 'explore/animals') {
        await page.locator('.lo-card').first().click();
        await page.waitForTimeout(450); // let the pop-in animation finish before measuring
        const d = await page.evaluate(() => { const c = document.querySelector('.detail-card').getBoundingClientRect(); return c.right <= window.innerWidth + 1 && c.left >= -1; });
        if (!d) over.push('detail');
        const small = await page.evaluate(() => [...document.querySelectorAll('.detail-nav button, .detail-close')].filter((b) => b.getBoundingClientRect().height < 48).length);
        if (small) over.push('small detail buttons');
        await page.click('[data-act="close-item"]');
      }
    }
    await page.screenshot({ path: '/tmp/shots/layout-' + vn + '.png' });
    over.length ? fail(`${vn}: layout issues ${over.join(', ')}`) : ok(`${vn}: no horizontal overflow, touch targets ≥ 48px`);
    page.errors.length ? fail(`${vn} errors: ${page.errors.join(' | ')}`) : ok(`${vn}: no console errors`);
    await page.context().close();
  }
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });
  const only = process.argv[2];
  const suites = { objects: testObjectsAndWorlds, activities: testActivities, ages: testAgeFiltering, audio: testAudio, language: testLanguageAndRefresh, layout: testLayout };
  for (const k of Object.keys(suites)) {
    if (only && only !== k) continue;
    try { await suites[k](browser); } catch (e) { fail(k + ' crashed: ' + e.message.split('\n')[0]); }
  }
  await browser.close();
  console.log(results.join('\n'));
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  console.log(failed ? 'RESULT: ' + failed + ' FAILURE(S)' : 'RESULT: ALL PASSED');
  process.exitCode = failed ? 1 : 0;
})();
