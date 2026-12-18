/*
 * ORULOO KIDS — deterministic puzzle tests (g-puzzle only).
 * Usage:  node tests/e2e-puzzle.js
 *         ORULOO_SEEDS=1,2,5,12 ORULOO_URL=http://localhost:8000/index.html node tests/e2e-puzzle.js
 *
 * Every seed fixes Math.random in the page, so the picture, the knob shapes, the tray order and the jitter
 * are the same on every run. For each seed: every level is played to the end with real taps and drags
 * (tap-to-place, a loose drop that must not snap, drag-to-snap, hint), reward is checked, and level 0 is
 * replayed (restart, no extra star). A failure names its seed so it can be rerun alone.
 */
const path = require('path');
const { chromium } = require('playwright');
const { seedRandom, puzzlePass } = require('./puzzle-steps');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.ORULOO_URL || ('file://' + path.join(ROOT, 'index.html'));
const SEEDS = (process.env.ORULOO_SEEDS || '1,2,3,4,5,6,7,8,9,10,11,12').split(',').map(Number).filter((n) => !isNaN(n));
const IGNORED = ['ERR_TUNNEL_CONNECTION_FAILED', 'ERR_INTERNET_DISCONNECTED', 'ERR_NAME_NOT_RESOLVED', 'fonts.googleapis', 'fonts.gstatic'];
const results = [];
const ok = (m) => results.push('ok: ' + m);
const fail = (m) => results.push('FAIL: ' + m);

async function newPage(browser, seed) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true });
  await seedRandom(ctx, seed);
  const state = { lang: 'id', bilingual: false, volume: 'mid', narration: false, sfx: false, stars: 0, badges: [], progress: {},
    profile: { name: 'Sari', avatar: 'a2', age: '4-5' } };
  await ctx.addInitScript((s) => { if (!localStorage.getItem('orulooKids.v1')) localStorage.setItem('orulooKids.v1', s); }, JSON.stringify(state));
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORED.some((i) => m.text().includes(i))) page.errors.push(m.text()); });
  await page.goto(BASE + '?test&fast#/home');
  await page.waitForTimeout(300);
  return page;
}

async function play(page, seen) {
  for (let pass = 0; pass < 30; pass++) {
    if (await page.locator('.g-finish').count()) return true;
    if (await page.locator('.pz-piece').count()) await puzzlePass(page, seen);
    else await page.waitForTimeout(200);
  }
  return !!(await page.locator('.g-finish').count());
}

async function runSeed(browser, seed) {
  const page = await newPage(browser, seed);
  const tag = 'seed ' + seed;
  try {
    await page.evaluate(() => ORULOO.router.go('games'));
    const levels = await page.evaluate(() => { const g = ORULOO.games.get('g-puzzle'); return (g.levels || ORULOO.engineKit.LEVEL_NAMES.slice(0, 3)).length; });
    const bad = [];
    for (let lv = 0; lv < levels; lv++) {
      await page.evaluate(() => ORULOO.router.go('home'));
      await page.evaluate(() => ORULOO.router.go('game', 'g-puzzle'));
      await page.waitForTimeout(150);
      await page.locator('.diff-chip').nth(lv).click();
      const before = await page.evaluate(() => ORULOO.store.get().stars);
      await page.click('[data-g="start"]');
      const seen = {};
      if (!(await play(page, seen))) { bad.push('level ' + lv + ' did not finish'); continue; }
      const st = await page.evaluate(() => ({ stars: ORULOO.store.get().stars, badges: ORULOO.store.get().badges }));
      if (!(st.stars === before + 1 && st.badges.indexOf('game_g-puzzle_' + lv) >= 0)) bad.push('level ' + lv + ' reward');
      const missing = ['hint', 'tap', 'loose', 'snap'].filter((k) => !seen[k]);
      if (missing.length) bad.push('level ' + lv + ' checks: ' + missing.join('/'));
      if (lv === 0) {
        await page.click('[data-g="again"]');
        const restarted = !(await page.locator('.g-finish').count());
        const again = await play(page, {});
        const st2 = await page.evaluate(() => ORULOO.store.get().stars);
        if (!(restarted && again && st2 === st.stars)) bad.push('replay (' + restarted + '/' + again + '/' + st2 + ' vs ' + st.stars + ')');
      }
    }
    if (page.errors.length) bad.push('console: ' + page.errors.join(' | '));
    bad.length ? fail(tag + ': ' + bad.join(', ')) : ok(tag + ': all ' + levels + ' levels + replay finished (hint, tap, loose drop, snap)');
  } catch (e) {
    fail(tag + ' crashed: ' + e.message.split('\n')[0]);
  }
  await page.context().close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const seed of SEEDS) await runSeed(browser, seed);
  await browser.close();
  console.log(results.join('\n'));
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  console.log(failed ? 'RESULT: ' + failed + ' FAILURE(S)' : 'RESULT: ALL PASSED');
  process.exitCode = failed ? 1 : 0;
})();
