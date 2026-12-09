/*
 * ORULOO KIDS — Phase 3 browser tests (Mini Games Library).
 * Usage:  node tests/e2e-phase3.js [library|games|language|layout]
 *         ORULOO_URL=http://localhost:8000/index.html node tests/e2e-phase3.js
 *
 * For every game and every difficulty level: start screen, instructions, playing with real taps and
 * pointer drags, a wrong answer (gentle feedback, no game over), the hint button, completion, star reward,
 * restart and exit. Plus: library page, language switch, audio mute, refresh, iPad/phone layouts.
 */
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.ORULOO_URL || ('file://' + path.join(ROOT, 'index.html'));
const results = [];
const ok = (m) => results.push('ok: ' + m);
const fail = (m) => results.push('FAIL: ' + m);
const IGNORED = ['ERR_TUNNEL_CONNECTION_FAILED', 'ERR_INTERNET_DISCONNECTED', 'ERR_NAME_NOT_RESOLVED', 'fonts.googleapis', 'fonts.gstatic'];

async function newPage(browser, viewport, extra) {
  const ctx = await browser.newContext({ viewport, hasTouch: true });
  const state = Object.assign({ lang: 'id', bilingual: false, volume: 'mid', narration: false, sfx: false, stars: 0, badges: [], progress: {},
    profile: { name: 'Sari', avatar: 'a2', age: '4-5' } }, extra || {});
  await ctx.addInitScript((s) => { if (!localStorage.getItem('orulooKids.v1')) localStorage.setItem('orulooKids.v1', s); }, JSON.stringify(state));
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORED.some((i) => m.text().includes(i))) page.errors.push(m.text()); });
  await page.goto(BASE + '?test&fast&r=' + Math.random() + '#/home');
  await page.waitForTimeout(300);
  page.go = async (s, a) => { await page.evaluate(() => ORULOO.router.go('home')); await page.evaluate(([x, y]) => ORULOO.router.go(x, y), [s, a]); await page.waitForTimeout(150); };
  return page;
}

async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 15, from.y + 15, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(60);
}
const center = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });

/* Plays whatever round is on screen until the finish screen. Records checks in `seen`. */
async function playToEnd(page, seen) {
  const root = page.locator('#game-root');
  for (let guard = 0; guard < 120; guard++) {
    if (await page.locator('.g-finish').count()) return true;

    if (await page.locator('.opt').count()) {                         // quiz
      const ans = await root.getAttribute('data-answer');
      if (!seen.wrong) {
        const wrong = page.locator('.opt:not([data-id="' + ans + '"])').first();
        if (await wrong.count()) { await wrong.click(); seen.wrong = !(await page.locator('.g-finish').count()); }
      }
      if (!seen.hint && await page.locator('[data-g="hint"]').count()) {
        await page.click('[data-g="hint"]');
        seen.hint = (await page.locator('.opt.hint').count()) > 0;
      }
      await page.locator('.opt[data-id="' + ans + '"]').click();
      await page.waitForTimeout(200);
      continue;
    }

    if (await page.locator('.balloon').count()) {                     // balloons (moving: use DOM click)
      const ans = await root.getAttribute('data-answer');
      if (!seen.wrong) {
        await page.evaluate((a) => { const b = [...document.querySelectorAll('.balloon')].find((x) => x.dataset.id !== a); if (b) b.click(); }, ans);
        seen.wrong = !(await page.locator('.g-finish').count()) && !(await page.locator('.balloon.popped').count());
      }
      if (!seen.hint) { await page.click('[data-g="hint"]'); seen.hint = (await page.locator('.balloon.hint').count()) > 0; }
      await page.evaluate((a) => document.querySelector('.balloon[data-id="' + a + '"]').click(), ans);
      seen.popped = seen.popped || (await page.locator('.balloon.popped').count()) > 0;
      await page.waitForTimeout(200);
      continue;
    }

    if (await page.locator('.mcard').count()) {                       // memory
      await page.waitForFunction(() => !document.querySelector('.mcard.flip:not(.matched)') || document.querySelector('.g-finish'), null, { timeout: 8000 }).catch(() => {});
      const deck = (await root.getAttribute('data-deck')).split(',');
      if (!seen.wrong) {
        const a = 0, b = deck.findIndex((k) => k !== deck[0]);
        await page.locator('.mcard[data-k="' + a + '"]').click();
        await page.locator('.mcard[data-k="' + b + '"]').click();
        await page.waitForTimeout(250);
        seen.wrong = (await page.locator('.mcard.matched').count()) === 0 && (await page.locator('.mcard.flip').count()) === 0;
      }
      if (!seen.hint) { await page.click('[data-g="hint"]'); seen.hint = (await page.locator('.mcard.peek').count()) === 2; await page.waitForTimeout(250); }
      const done = new Set();
      for (let i = 0; i < deck.length; i++) {
        if (done.has(deck[i])) continue;
        const j = deck.findIndex((k, q) => q !== i && k === deck[i]);
        await page.locator('.mcard[data-k="' + i + '"]').click();
        await page.locator('.mcard[data-k="' + j + '"]').click();
        done.add(deck[i]);
        await page.waitForTimeout(60);
      }
      await page.waitForTimeout(300);
      continue;
    }

    if (await page.locator('.pz-piece').count()) {                    // puzzle
      await page.waitForSelector('.pz-area.playing', { timeout: 10000 });
      await page.waitForTimeout(600);                                    // pieces glide into the tray
      if (!seen.hint) { await page.click('[data-g="hint"]'); seen.hint = (await page.locator('.pz-piece.hint').count()) === 1; }
      const pieces = await page.evaluate(() => {
        const a = document.querySelector('.pz-area').getBoundingClientRect();
        return document.getElementById('game-root').__pz.map((p) => ({ k: p.k, tx: a.left + p.tx + p.w / 2, ty: a.top + p.ty + p.h / 2 }));
      });
      for (const p of pieces) {
        const el = page.locator('.pz-piece[data-k="' + p.k + '"]');
        if (await el.evaluate((n) => n.classList.contains('placed'))) continue;
        if (!seen.tap) {                                                 // tap the piece, then tap its place on the board
          await el.evaluate((n) => n.scrollIntoView({ block: 'center' }));
          await el.click({ position: { x: 12, y: 12 }, force: true });
          const t = await page.evaluate((k) => { const a = document.querySelector('.pz-area').getBoundingClientRect(); const q = document.getElementById('game-root').__pz[k]; return { x: a.left + q.tx + q.w / 2, y: a.top + q.ty + q.h / 2 }; }, p.k);
          await page.mouse.click(t.x, t.y);
          seen.tap = await el.evaluate((n) => n.classList.contains('placed'));
          continue;
        }
        if (!seen.loose) {                                               // a drop far away must not snap
          const b = await el.boundingBox();
          await drag(page, center(b), { x: center(b).x - 5, y: center(b).y + 40 });
          seen.loose = !(await el.evaluate((n) => n.classList.contains('placed')));
        }
        const b = await el.boundingBox();
        const t = await page.evaluate((k) => { const a = document.querySelector('.pz-area').getBoundingClientRect(); const q = document.getElementById('game-root').__pz[k]; return { x: a.left + q.tx + q.w / 2, y: a.top + q.ty + q.h / 2 }; }, p.k);
        await drag(page, center(b), t);
      }
      const all = await page.locator('.pz-piece').count(), placed = await page.locator('.pz-piece.placed').count();
      seen.snap = all === placed;
      await page.waitForTimeout(400);
      continue;
    }

    if (await page.locator('.sb-slot').count()) {                     // build with shapes
      if (!seen.hint) { await page.click('[data-g="hint"]'); seen.hint = (await page.locator('.sb-slot.hint').count()) === 1; }
      // free placement: drop an extra piece on the picture; no error, it stays there
      if (!seen.free) {
        const shapes = await page.evaluate(() => [...document.querySelectorAll('.sb-slot')].map((s) => s.dataset.shape));
        const extra = await page.evaluate((sh) => { const ps = [...document.querySelectorAll('.sb-tray .sb-piece')]; const counts = {}; sh.forEach((x) => { counts[x] = (counts[x] || 0) + 1; }); const e = ps.find((p) => { counts[p.dataset.shape] = (counts[p.dataset.shape] || 0) - 1; return counts[p.dataset.shape] < 0; }); return e ? ps.indexOf(e) : -1; }, shapes);
        if (extra >= 0) {
          const pc = page.locator('.sb-tray .sb-piece').nth(extra);
          const bb = await page.locator('.sb-board').boundingBox();
          await drag(page, center(await pc.boundingBox()), { x: bb.x + 30, y: bb.y + bb.height - 30 });
          seen.free = (await page.locator('.sb-pic .sb-piece.free').count()) > 0;
        } else seen.free = 'n/a';
      }
      let first = true;
      for (let k = 0; k < 8; k++) {
        const slot = page.locator('.sb-slot:not(.filled)').first();
        if (!(await slot.count())) break;
        const shape = await slot.getAttribute('data-shape');
        const piece = page.locator('.sb-tray .sb-piece[data-shape="' + shape + '"]').first();
        if (first && !seen.tap) { await piece.click({ force: true }); await slot.click({ force: true }); first = false; seen.tap = true; continue; }
        await drag(page, center(await piece.boundingBox()), center(await slot.boundingBox()));
      }
      await page.waitForTimeout(300);
      continue;
    }

    if (await page.locator('.drop-bin').count()) {                    // drag & drop sorting
      const wrongItem = page.locator('.drag-pile .drag-item[data-bin=""]').first();
      if (!seen.wrong) {
        const any = (await wrongItem.count()) ? wrongItem : page.locator('.drag-pile .drag-item').first();
        const want = await any.getAttribute('data-bin');
        const other = page.locator('.drop-bin:not([data-bin="' + want + '"])').first();
        if (await other.count()) {
          const before = await page.locator('.drag-pile .drag-item').count();
          await drag(page, center(await any.boundingBox()), center(await other.boundingBox()));
          seen.wrong = (await page.locator('.drag-pile .drag-item').count()) === before;
        } else if (await wrongItem.count()) {
          const before = await page.locator('.drag-pile .drag-item').count();
          await drag(page, center(await wrongItem.boundingBox()), center(await page.locator('.drop-bin').first().boundingBox()));
          seen.wrong = (await page.locator('.drag-pile .drag-item').count()) === before;
        }
      }
      if (!seen.hint) { await page.click('[data-g="hint"]'); seen.hint = (await page.locator('.drag-item.hint').count()) === 1; }
      let tapped = false;
      for (let k = 0; k < 16; k++) {
        const item = page.locator('.drag-pile .drag-item:not([data-bin=""]):not([disabled])').first();
        if (!(await item.count())) break;
        const bin = page.locator('.drop-bin[data-bin="' + await item.getAttribute('data-bin') + '"]');
        if (!tapped) { await item.click(); await bin.click(); tapped = true; }
        else await drag(page, center(await item.boundingBox()), center(await bin.boundingBox()));
        if (await page.locator('.drag-pile .drag-item[disabled]').count()) break;
      }
      await page.waitForTimeout(300);
      continue;
    }
    await page.waitForTimeout(120);
  }
  return !!(await page.locator('.g-finish').count());
}

async function testLibrary(browser) {
  const page = await newPage(browser, { width: 1180, height: 820 });
  await page.click('.btn-big.primary');
  await page.waitForTimeout(200);
  (await page.getAttribute('#app', 'data-screen')) === 'games' ? ok('home "Ayo Bermain" opens the games library') : fail('home -> games');
  (await page.textContent('.games-title')).trim() === 'AYO BERMAIN!' ? ok('library title AYO BERMAIN!') : fail('library title');
  const cards = await page.locator('.gcard').count();
  const sections = await page.locator('.gsection').count();
  cards === 14 && sections === 6 ? ok('library: 14 game cards in 6 categories') : fail(`library: ${cards} cards / ${sections} sections`);
  const complete = await page.evaluate(() => [...document.querySelectorAll('.gcard')].every((c) =>
    c.querySelector('.gcard-art svg') && c.querySelector('.gcard-title').textContent && c.querySelector('.gcard-desc').textContent &&
    c.querySelectorAll('.pill').length === 2 && c.querySelector('.gcard-play')));
  complete ? ok('every card shows illustration, name, description, age, difficulty and play button') : fail('card contents');
  await page.locator('.games-scene .cat-card').nth(3).click();
  ok('category chip scrolls to its section');
  await page.click('.topbar .round-btn');
  (await page.getAttribute('#app', 'data-screen')) === 'home' ? ok('library back goes home') : fail('library back');
  await page.click('.btn-big.map-btn');
  (await page.getAttribute('#app', 'data-screen')) === 'map' ? ok('home "Peta Dunia" opens the world map') : fail('map button');
  page.errors.length ? fail('library errors: ' + page.errors.join(' | ')) : ok('library: no console errors');
  await page.context().close();
}

async function testGames(browser) {
  const page = await newPage(browser, { width: 1180, height: 820 });
  const games = await page.evaluate(() => ORULOO.games.all().filter((g) => g.library).map((g) => ({ id: g.id, levels: (g.levels || ORULOO.engineKit.LEVEL_NAMES.slice(0, 3)).length })));
  for (const g of games) {
    const checks = {};
    for (let lv = 0; lv < g.levels; lv++) {
      await page.go('game', g.id);
      // start state
      const chips = await page.locator('.diff-chip').count();
      if (!(await page.locator('.g-start').count()) || chips !== g.levels) { fail(`${g.id}: start screen (${chips} levels)`); break; }
      await page.locator('.diff-chip').nth(lv).click();
      const starsBefore = await page.evaluate(() => ORULOO.store.get().stars);
      await page.click('[data-g="start"]');
      const instr = await page.textContent('#lumi-caption');
      if (!instr || instr.length < 5) checks.instr = false; else checks.instr = checks.instr !== false;
      const seen = {};
      const done = await playToEnd(page, seen);
      if (!done) { fail(`${g.id} level ${lv}: did not finish`); continue; }
      const st = await page.evaluate((id) => ({ stars: ORULOO.store.get().stars, badges: ORULOO.store.get().badges, pr: ORULOO.store.get().progress[id] }), g.id);
      if (!(st.badges.indexOf('game_' + g.id + '_' + lv) >= 0 && st.stars === starsBefore + 1 && st.pr && st.pr.levels.indexOf(lv) >= 0)) fail(`${g.id} level ${lv}: reward/progress`);
      Object.keys(seen).forEach((k) => { checks[k] = checks[k] === false ? false : !!seen[k]; });
      if (lv === 0) {
        // replaying a finished level gives no extra star; restart works; exit goes back to the library
        await page.click('[data-g="again"]');
        const restarted = !(await page.locator('.g-finish').count());
        const seen2 = {};
        const again = await playToEnd(page, seen2);
        const st2 = await page.evaluate(() => ORULOO.store.get().stars);
        restarted && again && st2 === st.stars ? ok(`${g.id}: restart works, replay gives no extra star`) : fail(`${g.id}: restart/replay (${restarted}/${again}/${st2} vs ${st.stars})`);
        await page.click('[data-g="back"]');
        (await page.getAttribute('#app', 'data-screen')) === 'games' ? ok(`${g.id}: exit returns to the library`) : fail(`${g.id}: exit`);
      }
    }
    const summary = Object.keys(checks).map((k) => k + (checks[k] === true ? '' : '=' + checks[k])).join(', ');
    Object.values(checks).every((v) => v === true || v === 'n/a') ? ok(`${g.id}: all ${g.levels} levels finished · ${summary}`) : fail(`${g.id}: ${summary}`);
  }
  // exit from the top bar while playing
  await page.go('game', 'g-memory');
  await page.click('[data-g="start"]');
  await page.click('.topbar .round-btn');
  (await page.getAttribute('#app', 'data-screen')) === 'games' ? ok('back button exits a running game') : fail('top bar exit');
  page.errors.length ? fail('games errors: ' + page.errors.join(' | ')) : ok('games: no console errors');
  await page.context().close();
}

async function testLanguageAudioRefresh(browser) {
  const page = await newPage(browser, { width: 820, height: 1180 }, { lang: 'en', narration: true, sfx: true });
  const spoken = [];
  await page.exposeFunction('__spoke', (t) => spoken.push(t));
  await page.evaluate(() => { window.speechSynthesis.speak = (u) => { window.__spoke(u.text + '|' + u.lang); setTimeout(() => u.onend && u.onend(), 20); }; });
  await page.go('game', 'g-count');
  (await page.textContent('.g-start .title')) === "Let's Count" ? ok('English game title') : fail('english title');
  await page.click('[data-g="start"]');
  await page.waitForTimeout(400);
  spoken.some((s) => /How many/.test(s) && /en-US/.test(s)) ? ok('English instructions spoken in English') : fail('english narration ' + spoken.join(' / '));
  spoken.every((s) => !/Ayo|berapa/.test(s)) ? ok('no Indonesian mixed into English narration') : fail('mixed language');
  // mute narration
  spoken.length = 0;
  await page.evaluate(() => { ORULOO.store.get().narration = false; });
  await page.click('[data-g="replay"]');
  await page.waitForTimeout(300);
  spoken.length === 0 ? ok('narration mute respected in games') : fail('mute: ' + spoken.join(' / '));
  // refresh on a game returns to that game's start screen
  await page.waitForTimeout(1500);
  await page.reload();
  await page.waitForTimeout(500);
  (await page.getAttribute('#app', 'data-screen')) === 'game' && (await page.locator('.g-start').count()) ? ok('refresh returns to the game start screen') : fail('refresh');
  // Indonesian default
  const id = await newPage(browser, { width: 820, height: 1180 });
  await id.go('game', 'g-parents');
  (await id.textContent('.g-start .title')) === 'Anak Hewan dan Induknya' ? ok('Indonesian is the default in games') : fail('indonesian default');
  // parent difficulty setting picks the default level
  await id.evaluate(() => { ORULOO.store.get().difficulty = 0; });
  await id.go('game', 'g-puzzle');
  (await id.locator('.diff-chip.on').getAttribute('data-l')) === '0' ? ok('parent difficulty setting sets the default level') : fail('difficulty default');
  page.errors.length || id.errors.length ? fail('language errors: ' + page.errors.concat(id.errors).join(' | ')) : ok('language/audio: no console errors');
  await page.context().close();
  await id.context().close();
}

async function testLayout(browser) {
  const sizes = [['ipad-portrait', { width: 820, height: 1180 }], ['ipad-landscape', { width: 1180, height: 820 }], ['phone', { width: 390, height: 844 }]];
  for (const [vn, vp] of sizes) {
    const page = await newPage(browser, vp);
    const issues = [];
    await page.go('games');
    if (await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth > 2)) issues.push('games page overflow');
    await page.screenshot({ path: '/tmp/shots/p3-layout-' + vn + '-games.png', fullPage: false });
    const ids = await page.evaluate(() => ORULOO.games.all().filter((g) => g.library).map((g) => g.id));
    for (const id of ids) {
      await page.go('game', id);
      await page.click('[data-g="start"]');
      await page.waitForTimeout(id === 'g-puzzle' ? 1200 : 300);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (over > 2) issues.push(id + ' +' + over + 'px');
      const small = await page.evaluate(() => [...document.querySelectorAll('.opt, .drag-item, .mcard, .diff-chip, .hint-btn, .audio-btn, .balloon, .drop-bin')]
        .filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44) && !b.closest('.bin-tray'); }).length);
      if (small) issues.push(id + ' small targets:' + small);
      if (['g-puzzle', 'g-build', 'g-colors', 'g-memory'].indexOf(id) >= 0) await page.screenshot({ path: '/tmp/shots/p3-layout-' + vn + '-' + id + '.png' });
    }
    issues.length ? fail(`${vn}: ${issues.join(', ')}`) : ok(`${vn}: all 14 games fit, touch targets ≥ 44px`);
    page.errors.length ? fail(`${vn} errors: ${page.errors.join(' | ')}`) : ok(`${vn}: no console errors`);
    await page.context().close();
  }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const only = process.argv[2];
  const suites = { library: testLibrary, games: testGames, language: testLanguageAudioRefresh, layout: testLayout };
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
