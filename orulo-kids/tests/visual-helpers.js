/*
 * Shared helpers for the Tahap 2 visual tests (not a test suite).
 * Used by tests/e2e-visual.js, tests/e2e-responsive.js and tests/e2e-inventory.js.
 *
 * The app is never changed or bypassed: screens are opened with the app's own router
 * (ORULOO.router.go) and games are started with real taps, exactly as the other suites do.
 *
 * Env:  ORULOO_URL      page to test (default: file:// index.html next to this folder)
 *       CHROME_PATH     Chrome/Chromium binary (default: /usr/bin/google-chrome if present, else Playwright's)
 *       ORULOO_OFFLINE  1 = block every request to another host (Google Fonts), for runs without network
 *       ORULOO_VIEWPORTS / ORULOO_SCREENS  comma-separated names to run a subset
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { seedRandom } = require('./puzzle-steps');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.ORULOO_URL || ('file://' + path.join(ROOT, 'index.html'));
const OFFLINE = process.env.ORULOO_OFFLINE === '1';
const IGNORED = ['ERR_TUNNEL_CONNECTION_FAILED', 'ERR_INTERNET_DISCONNECTED', 'ERR_NAME_NOT_RESOLVED',
  'ERR_FAILED', 'fonts.googleapis', 'fonts.gstatic'];

/* The 12 screen sizes of the Tahap 2 plan (section G). CSS pixels, deviceScaleFactor 1. */
const VIEWPORTS = [
  { name: 'android-360', width: 360, height: 800, cls: 'HP kecil', touch: true, label: 'Android kecil 360x800' },
  { name: 'iphone-se', width: 375, height: 667, cls: 'HP kecil', touch: true, label: 'iPhone SE 375x667' },
  { name: 'iphone-13', width: 390, height: 844, cls: 'HP', touch: true, label: 'iPhone 13 390x844' },
  { name: 'android-412', width: 412, height: 915, cls: 'HP', touch: true, label: 'Android 412x915' },
  { name: 'phone-land', width: 844, height: 390, cls: 'HP', touch: true, label: 'HP mendatar 844x390' },
  { name: 'ipad-768', width: 768, height: 1024, cls: 'Tablet', touch: true, label: 'iPad 768x1024 (tegak)' },
  { name: 'tab-800', width: 800, height: 1280, cls: 'Tablet', touch: true, label: 'Tablet Android 800x1280 (tegak)' },
  { name: 'ipad-820', width: 820, height: 1180, cls: 'Tablet', touch: true, label: 'iPad Air 820x1180 (tegak)' },
  { name: 'ipad-land', width: 1180, height: 820, cls: 'Tablet besar', touch: true, label: 'iPad Air 1180x820 (mendatar)' },
  { name: 'ipad-pro', width: 1366, height: 1024, cls: 'Tablet besar', touch: true, label: 'iPad Pro 1366x1024 (mendatar)' },
  { name: 'desktop', width: 1440, height: 900, cls: 'Desktop', touch: false, label: 'Desktop 1440x900' },
  { name: 'desktop-fhd', width: 1920, height: 1080, cls: 'Desktop', touch: false, label: 'Desktop 1920x1080' }
];

const STATE = { lang: 'id', bilingual: false, volume: 'mid', narration: false, sfx: false, stars: 3, badges: ['hello'],
  progress: {}, lastWorld: null, profile: { name: 'Sari', avatar: 'a2', age: '4-5' } };

const go = (page, name, arg) => page.evaluate(([n, a]) => window.ORULOO.router.go(n, a), [name, arg]);
async function startGame(page, id) {
  await go(page, 'game', id);
  await page.waitForTimeout(250);
  // Library games open on an intro (difficulty + start); world activities start right away.
  if (await page.locator('[data-g="start"]').count()) await page.click('[data-g="start"]');
  await page.waitForTimeout(700);
}

/*
 * The screens every visual test covers. `fresh` = no saved profile (first-run screens).
 * `open` brings the page from the home screen to the screen; it only taps and navigates.
 */
const SCREENS = [
  { name: 'welcome', fresh: true, label: 'Sambutan', open: (p) => go(p, 'welcome') },
  { name: 'profile', fresh: true, label: 'Isi nama dan avatar', open: (p) => go(p, 'profile') },
  { name: 'age', label: 'Pilih usia', open: (p) => go(p, 'age') },
  { name: 'home', label: 'Beranda', open: (p) => go(p, 'home') },
  { name: 'map', label: 'Peta Dunia', open: (p) => go(p, 'map') },
  { name: 'world-animals', label: 'Halaman Dunia Hewan', open: (p) => go(p, 'world', 'animals') },
  { name: 'world-vehicles', label: 'Halaman Dunia Kendaraan', open: (p) => go(p, 'world', 'vehicles') },
  { name: 'explore-animals', label: 'Jelajah Dunia Hewan', open: (p) => go(p, 'explore', 'animals') },
  { name: 'detail-animal', label: 'Detail objek (sapi)', open: async (p) => {
    await go(p, 'explore', 'animals'); await p.waitForTimeout(250);
    await p.locator('#app .lo-card[data-act="open-item"]').first().click();
    await p.waitForTimeout(500);
  } },
  { name: 'games', label: 'Mini game', open: (p) => go(p, 'games') },
  { name: 'game-intro', label: 'Layar mulai game', open: (p) => go(p, 'game', 'g-count') },
  { name: 'game-quiz', label: 'Game kuis (Cari Hewan)', open: (p) => startGame(p, 'animals-find') },
  { name: 'game-drag', label: 'Game seret (Kelompokkan Hewan)', open: (p) => startGame(p, 'animals-sort') },
  { name: 'game-puzzle', label: 'Puzzle Ceria', open: (p) => startGame(p, 'g-puzzle') },
  { name: 'game-memory', label: 'Memory Match', open: (p) => startGame(p, 'g-memory') },
  { name: 'gate', label: 'Gerbang orang tua', open: (p) => go(p, 'gate') },
  { name: 'parent', label: 'Area Orang Tua', open: (p) => go(p, 'parent') }
];

function pick(list, env) {
  const only = (process.env[env] || '').split(',').map((s) => s.trim()).filter(Boolean);
  return only.length ? list.filter((x) => only.includes(x.name)) : list;
}

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  return fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined;
}
const fontCache = new Map();
async function serveCached(route, url) {
  if (!fontCache.has(url)) {
    fontCache.set(url, (async () => {
      for (let i = 0; i < 3; i++) {
        try {
          const r = await route.fetch();
          if (r.ok()) return { status: r.status(), headers: r.headers(), body: await r.body() };
        } catch (e) { /* retry */ }
      }
      return null;
    })());
  }
  const hit = await fontCache.get(url);
  if (!hit) { fontCache.delete(url); return route.abort(); }
  return route.fulfill(hit);
}

const launch = () => chromium.launch({ executablePath: chromePath(), args: ['--no-sandbox'] });

/**
 * Opens one screen in a fresh context and returns { page, ctx, errors, external }.
 * opts: { base: other page URL (e.g. the approved main), reducedMotion, seed, settle }.
 * Math.random is seeded (same seed as the puzzle suite) so shuffled games look the same on every run.
 */
async function openScreen(browser, vp, screen, opts) {
  opts = opts || {};
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1,
    hasTouch: vp.touch, isMobile: false, reducedMotion: opts.reducedMotion || 'no-preference', locale: 'id-ID',
    timezoneId: 'Asia/Jakarta' });
  await seedRandom(ctx, opts.seed === undefined ? 7 : opts.seed);
  if (!screen.fresh) {
    await ctx.addInitScript((s) => { if (!localStorage.getItem('orulooKids.v1')) localStorage.setItem('orulooKids.v1', s); },
      JSON.stringify(STATE));
  }
  const external = [];
  await ctx.route('**/*', (route) => {
    const u = route.request().url();
    if (/^(file:|data:|blob:)/.test(u)) return route.continue();
    let host = '';
    try { host = new URL(u).host; } catch (e) { /* ignore */ }
    const base = opts.base || BASE;
    const own = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(u) || (base.startsWith('http') && host === new URL(base).host);
    if (own) return route.continue();
    external.push(host);
    if (OFFLINE) return route.abort();
    // Web fonts are fetched once per run and served from memory afterwards, so every screenshot (baseline
    // and branch alike) is drawn with the very same font files, whatever the network does in between.
    if (/fonts\.(googleapis|gstatic)\.com/.test(host)) return serveCached(route, u);
    return route.continue();
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !IGNORED.some((i) => m.text().includes(i))) errors.push(m.text()); });
  await page.goto((opts.base || BASE) + '?test&fast#/home');
  await page.waitForTimeout(400);
  await screen.open(page);
  await page.waitForTimeout(opts.settle === undefined ? 600 : opts.settle);
  await settleFonts(page);
  return { page, ctx, errors, external };
}

/*
 * Waits until every weight the app uses has loaded (or failed), then one more frame.
 * Without this a screenshot can catch text in the fallback font while Fredoka is still downloading.
 */
async function settleFonts(page) {
  await page.evaluate(async () => {
    if (!document.fonts) return;
    const want = ['500 20px Fredoka', '600 20px Fredoka', '700 20px Fredoka', '600 16px Nunito', '700 16px Nunito', '800 16px Nunito'];
    await Promise.race([Promise.all(want.map((f) => document.fonts.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 5000))]);
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

/** Which web fonts actually rendered. Screenshots are only comparable between runs with the same answer. */
const fontState = (page) => page.evaluate(() => ({
  fredoka: document.fonts.check('600 20px Fredoka'), nunito: document.fonts.check('700 16px Nunito')
}));

/** Runs async jobs with at most `n` at a time (each job opens its own browser context). */
async function pool(items, n, fn) {
  let i = 0;
  const worker = async () => { while (i < items.length) { const k = i++; await fn(items[k], k); } };
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, worker));
}
const JOBS = Math.max(1, Number(process.env.ORULOO_JOBS) || 4);

function report(results) {
  console.log(results.join('\n'));
  const failed = results.filter((r) => r.startsWith('FAIL')).length;
  console.log(failed ? 'RESULT: ' + failed + ' FAILURE(S)' : 'RESULT: ALL PASSED');
  process.exitCode = failed ? 1 : 0;
}

module.exports = { ROOT, BASE, OFFLINE, VIEWPORTS, SCREENS, STATE, go, startGame, pick, launch, openScreen, settleFonts, fontState, pool, JOBS, report };
