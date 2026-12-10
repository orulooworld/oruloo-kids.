/*
 * ORULOO KIDS — stability regression tests (Tahap 1: router, stored data, registries, error recovery).
 * Usage:  node tests/e2e-stability.js [router|store|registry|recovery]
 *         ORULOO_URL=http://localhost:8000/index.html node tests/e2e-stability.js
 * Env:    CHROME_PATH   path to Chrome/Chromium (default: /usr/bin/google-chrome if present,
 *                       otherwise Playwright's own Chromium)
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const BASE = process.env.ORULOO_URL || ('file://' + path.join(ROOT, 'index.html'));
const KEY = 'orulooKids.v1';
const RECOVERY_KEY = 'orulooKids.v1.recovery';
const results = [];
const ok = (m) => results.push('ok: ' + m);
const fail = (m) => results.push('FAIL: ' + m);
const check = (cond, m, detail) => (cond ? ok(m) : fail(m + (detail !== undefined ? ' — ' + detail : '')));
const IGNORED = ['ERR_TUNNEL_CONNECTION_FAILED', 'ERR_INTERNET_DISCONNECTED', 'ERR_NAME_NOT_RESOLVED', 'ERR_PROXY', 'ERR_CONNECTION', 'fonts.googleapis', 'fonts.gstatic'];
const SCREENS = ['splash', 'welcome', 'profile', 'age', 'home', 'map', 'world', 'explore', 'game', 'games', 'gate', 'parent'];
const GOOD = { lang: 'id', bilingual: false, volume: 'mid', narration: false, sfx: false, stars: 2, badges: ['hello', 'explore_animals'],
  lastWorld: 'animals', progress: {}, profile: { name: 'Sari', avatar: 'a2', age: '3-4' } };

/** New page with raw localStorage content (a string, or null for empty storage). Seeds once per context. */
async function open(browser, raw, query, hash) {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true });
  await ctx.addInitScript(([k, s]) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    if (s !== null) localStorage.setItem(k, s);
  }, [KEY, raw]);
  const page = await ctx.newPage();
  page.errors = [];
  page.logged = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error' || IGNORED.some((i) => m.text().includes(i))) return;
    if (m.text().includes('[ORULOO]')) page.logged.push(m.text()); else page.errors.push(m.text());
  });
  await page.goto(BASE + '?test&fast&r=' + Math.random() + (hash === undefined ? '#/home' : hash) + '');
  await page.waitForTimeout(400);
  return page;
}
const screen = (page) => page.getAttribute('#app', 'data-screen');

/* ---------- A. router (H1) ---------- */

async function testRouter(browser) {
  const seed = JSON.stringify(GOOD);
  const cases = [
    ['#/game/%E0%A4%A', 'malformed escape in arg'],
    ['#/world/%ZZ', 'invalid percent escape'],
    ['#/explore/%', 'lone percent sign'],
    ['#/game/%E0%A4%A/%C3', 'several bad escapes'],
    ['', 'empty hash'],
    ['#', 'bare #'],
    ['#/', 'hash without a screen'],
    ['#/foo', 'unknown route'],
    ['#/foo/bar', 'unknown route with arg'],
    ['#/constructor', 'prototype name as screen'],
    ['#/toString', 'prototype name as screen (toString)'],
    ['#/__proto__', 'prototype name as screen (__proto__)'],
    ['#/hasOwnProperty/x', 'prototype name with arg'],
  ];
  for (const [hash, label] of cases) {
    const page = await open(browser, seed, '', hash);
    await page.waitForTimeout(2700); // past the splash timer
    const s = await screen(page);
    check(SCREENS.includes(s) && s !== 'error', `router: ${label} (${hash || 'none'}) boots to a real screen`, s);
    check(!page.errors.length, `router: ${label} — no uncaught errors`, page.errors.join(' | '));
    await page.context().close();
  }
  // A valid encoded arg still works, and the restore keeps working after a refresh.
  const page = await open(browser, seed, '', '#/world/animals');
  check(await screen(page) === 'world', 'router: valid saved route is restored');
  await page.reload(); await page.waitForTimeout(400);
  check(await screen(page) === 'world', 'router: valid route survives refresh');
  // Navigating to an unknown screen from code falls back safely.
  await page.evaluate(() => ORULOO.router.go('nope'));
  check(await screen(page) === 'home', 'router: go(unknown) falls back to home');
  await page.evaluate(() => ORULOO.router.go('constructor'));
  check(await screen(page) === 'home', 'router: go("constructor") falls back to home');
  check(!page.errors.length, 'router: no errors on valid routes', page.errors.join(' | '));
  await page.context().close();
}

/* ---------- B. stored data (H2) ---------- */

async function visitAll(page) {
  const routes = [['home'], ['map'], ['games'], ['world', 'animals'], ['explore', 'animals'], ['explore', 'numbers'], ['game', 'g-memory'], ['parent'], ['home']];
  const bad = [];
  for (const [a, b] of routes) {
    await page.evaluate(([x, y]) => ORULOO.router.go(x, y), [a, b]);
    await page.waitForTimeout(120);
    const s = await screen(page);
    if (s === 'error' || s === null) bad.push(a + '→' + s);
  }
  await page.evaluate(() => ORULOO.router.go('home'));
  await page.waitForTimeout(100);
  const lumi = await page.$('.lumi');
  if (lumi) { await lumi.click(); await page.waitForTimeout(100); }
  return bad;
}

async function testStore(browser) {
  // [label, raw stored string, expectations on the loaded state]
  const P = GOOD.profile;
  const cases = [
    ['unreadable JSON', 'not json{', (s) => s.profile === null && Array.isArray(s.badges) && s.lang === 'id', true],
    ['"null"', 'null', (s) => s.profile === null && Array.isArray(s.badges), false],
    ['array root', '[1,2]', (s) => s.profile === null && Array.isArray(s.badges), true],
    ['number root', '42', (s) => s.profile === null, true],
    ['badges null', JSON.stringify(Object.assign({}, GOOD, { badges: null })), (s) => Array.isArray(s.badges) && s.badges.length === 0 && s.profile.name === 'Sari' && s.stars === 2, true],
    ['badges string', JSON.stringify(Object.assign({}, GOOD, { badges: 'hello' })), (s) => Array.isArray(s.badges) && s.profile.name === 'Sari', true],
    ['badges mixed', JSON.stringify(Object.assign({}, GOOD, { badges: ['hello', 7, null, 'hello', 'act_x'] })), (s) => JSON.stringify(s.badges) === '["hello","act_x"]', true],
    ['profile without age', JSON.stringify(Object.assign({}, GOOD, { profile: { name: 'Sari', avatar: 'a2' } })), (s) => s.profile.age === '3-4' && s.profile.name === 'Sari' && s.profile.avatar === 'a2' && s.stars === 2, true],
    ['profile bad age', JSON.stringify(Object.assign({}, GOOD, { profile: { name: 'Sari', avatar: 'a2', age: '9-9' } })), (s) => s.profile.age === '3-4', true],
    ['profile bad avatar', JSON.stringify(Object.assign({}, GOOD, { profile: { name: 'Sari', avatar: 'zz', age: '4-5' } })), (s) => s.profile.avatar === 'a1' && s.profile.age === '4-5', true],
    ['profile without name', JSON.stringify(Object.assign({}, GOOD, { profile: { age: '4-5' } })), (s) => s.profile === null && s.stars === 2 && s.badges.length === 2, true],
    ['profile is a string', JSON.stringify(Object.assign({}, GOOD, { profile: 'Sari' })), (s) => s.profile === null && s.stars === 2, true],
    ['lang fr', JSON.stringify(Object.assign({}, GOOD, { lang: 'fr' })), (s) => s.lang === 'id' && s.profile.name === 'Sari', true],
    ['lang en kept', JSON.stringify(Object.assign({}, GOOD, { lang: 'en' })), (s) => s.lang === 'en', false],
    ['stars NaN-ish', JSON.stringify(Object.assign({}, GOOD, { stars: 'lots' })), (s) => s.stars === 2, true],
    ['stars negative', JSON.stringify(Object.assign({}, GOOD, { stars: -3 })), (s) => s.stars === 2, true],
    ['volume/toggles wrong type', JSON.stringify(Object.assign({}, GOOD, { volume: 'max', narration: 'yes', sfx: 1, bilingual: null })), (s) => s.volume === 'mid' && s.narration === true && s.sfx === true && s.bilingual === false, true],
    ['progress null', JSON.stringify(Object.assign({}, GOOD, { progress: null })), (s) => JSON.stringify(s.progress) === '{}' && s.stars === 2, true],
    ['progress partly broken', JSON.stringify(Object.assign({}, GOOD, { progress: { 'g-memory': { plays: 3, levels: [0, 1], last: '2026-12-01T00:00:00.000Z' }, 'g-puzzle': 'oops', 'g-count': { plays: -1, levels: 'x' } } })),
      (s) => s.progress['g-memory'].plays === 3 && JSON.stringify(s.progress['g-memory'].levels) === '[0,1]' && s.progress['g-memory'].last === '2026-12-01T00:00:00.000Z' && !s.progress['g-puzzle'] && s.progress['g-count'].plays === 0 && Array.isArray(s.progress['g-count'].levels), true],
    ['difficulty invalid', JSON.stringify(Object.assign({}, GOOD, { difficulty: 'hard' })), (s) => s.difficulty === undefined, true],
    ['difficulty valid', JSON.stringify(Object.assign({}, GOOD, { difficulty: 2 })), (s) => s.difficulty === 2, false],
    ['lastWorld wrong type', JSON.stringify(Object.assign({}, GOOD, { lastWorld: 5 })), (s) => s.lastWorld === null, true],
    ['future/unknown keys kept', JSON.stringify(Object.assign({}, GOOD, { schemaVersion: 9, futureThing: { a: 1 } })), (s) => s.schemaVersion === 9 && s.futureThing && s.futureThing.a === 1, false],
    ['bad schemaVersion', JSON.stringify(Object.assign({}, GOOD, { schemaVersion: 'v2' })), (s) => s.schemaVersion === 1 && s.profile.name === 'Sari', true],
  ];
  for (const [label, raw, expect, shouldBackup] of cases) {
    const page = await open(browser, raw);
    const s = await page.evaluate(() => JSON.parse(JSON.stringify(ORULOO.store.get())));
    let passed = false;
    try { passed = !!expect(s); } catch (e) { passed = false; }
    check(passed, `store: ${label} — valid data kept, broken field repaired`, JSON.stringify(s).slice(0, 300));
    const bad = await visitAll(page);
    check(!bad.length && !page.errors.length, `store: ${label} — every screen opens without errors`, bad.concat(page.errors).join(' | '));
    const backup = await page.evaluate((k) => localStorage.getItem(k), RECOVERY_KEY);
    if (shouldBackup) check(!!backup && JSON.parse(backup).raw === raw, `store: ${label} — original kept in recovery key`);
    else check(!backup, `store: ${label} — no recovery copy needed`);
    await page.context().close();
  }

  // F1: a "__proto__" key must not change the state's prototype or smuggle in unvalidated values.
  {
    const raw = '{"__proto__":{"difficulty":"evil","lang":"fr"},"lang":"en","stars":3,"badges":["hello","explore_animals","game_g-memory_1"],' +
      '"difficulty":1,"lastWorld":"fruits","profile":{"name":"Sari","avatar":"a2","age":"4-5","__proto__":{"age":"9-9"}},' +
      '"progress":{"__proto__":{"plays":99,"levels":[0]},"g-memory":{"plays":3,"levels":[1],"last":"2026-12-01T00:00:00.000Z","__proto__":{"plays":-1}}}}';
    const page = await open(browser, raw);
    const r = await page.evaluate(() => {
      const s = ORULOO.store.get();
      const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
      const plain = (o) => Object.getPrototypeOf(o) === Object.prototype;
      return {
        prototypesIntact: plain(s) && plain(s.profile) && plain(s.progress) && plain(s.progress['g-memory']),
        inheritedEvil: ['difficulty', 'lang'].filter((k) => !own(s, k) && s[k] !== undefined),
        difficulty: s.difficulty, lang: s.lang, stars: s.stars, badges: s.badges, lastWorld: s.lastWorld,
        profile: s.profile, progressKeys: Object.keys(s.progress), memory: s.progress['g-memory'], inheritedPlays: s.progress.plays,
        repairs: ORULOO.store.repairs(),
      };
    });
    check(r.prototypesIntact && !r.inheritedEvil.length && r.inheritedPlays === undefined,
      'store: "__proto__" payload cannot change prototypes or inject difficulty:"evil"', JSON.stringify(r));
    check(r.difficulty === 1 && r.lang === 'en' && r.stars === 3 && JSON.stringify(r.badges) === '["hello","explore_animals","game_g-memory_1"]' &&
      r.lastWorld === 'fruits' && JSON.stringify(r.profile) === '{"name":"Sari","avatar":"a2","age":"4-5"}' &&
      JSON.stringify(r.progressKeys) === '["g-memory"]' && r.memory.plays === 3 && JSON.stringify(r.memory.levels) === '[1]' && r.memory.last === '2026-12-01T00:00:00.000Z',
      'store: "__proto__" payload — valid profile, badges, stars, progress and difficulty are kept', JSON.stringify(r));
    const backup = await page.evaluate((k) => localStorage.getItem(k), RECOVERY_KEY);
    check(r.repairs.length > 0 && !!backup && JSON.parse(backup).raw === raw, 'store: "__proto__" payload — reported as repaired, original kept in recovery key');
    // The library uses the validated difficulty (level 1), not an inherited value.
    await page.evaluate(() => ORULOO.router.go('game', 'g-memory'));
    await page.waitForTimeout(200);
    const chosen = await page.evaluate(() => { const on = document.querySelector('.diff-chip.on'); return on ? on.dataset.l : null; });
    check(chosen === '1', 'store: "__proto__" payload — games start at the validated difficulty', chosen);
    await page.evaluate(() => ORULOO.store.save());
    const saved = await page.evaluate((k) => localStorage.getItem(k), KEY);
    check(!/__proto__|evil|"fr"/.test(saved), 'store: "__proto__" payload — saved data is clean', saved);
    check(!page.errors.length, 'store: "__proto__" payload — no errors', page.errors.join(' | '));
    await page.context().close();

    // Without an own difficulty, an inherited "evil" would be the value the games read.
    const bare = await open(browser, '{"__proto__":{"difficulty":"evil"},"profile":{"name":"Sari","avatar":"a2","age":"4-5"},"badges":["hello"],"stars":1}');
    const b = await bare.evaluate(() => {
      const s = ORULOO.store.get();
      return { difficulty: s.difficulty, inherits: 'difficulty' in s && !Object.prototype.hasOwnProperty.call(s, 'difficulty'), profile: s.profile, stars: s.stars };
    });
    await bare.evaluate(() => ORULOO.router.go('game', 'g-memory'));
    await bare.waitForTimeout(200);
    const lvl = await bare.evaluate(() => { const on = document.querySelector('.diff-chip.on'); return on ? on.dataset.l : null; });
    check(b.difficulty === undefined && !b.inherits && lvl === '2' && b.profile.age === '4-5' && b.stars === 1,
      'store: "__proto__" payload — difficulty "evil" is not injected (games use the age default)', JSON.stringify(Object.assign(b, { lvl })));
    check(!bare.errors.length, 'store: "__proto__" payload (no own difficulty) — no errors', bare.errors.join(' | '));
    await bare.context().close();
  }

  // Legacy data (saved before schemaVersion existed) must load unchanged, plus the version.
  const legacy = { lang: 'en', bilingual: true, volume: 'high', narration: false, sfx: true, stars: 5, difficulty: 'auto',
    badges: ['hello', 'explore_animals', 'act_a-find', 'game_g-memory_0', 'game_g-memory_1'], lastWorld: 'fruits',
    progress: { 'g-memory': { plays: 4, levels: [0, 1], last: '2026-12-01T10:00:00.000Z' } }, profile: { name: 'Budi', avatar: 'a3', age: '4-5' } };
  let page = await open(browser, JSON.stringify(legacy));
  const loaded = await page.evaluate(() => JSON.parse(JSON.stringify(ORULOO.store.get())));
  const expected = Object.assign({ schemaVersion: 1 }, legacy);
  const sortKeys = (o) => JSON.stringify(Object.keys(o).sort().reduce((a, k) => { a[k] = o[k]; return a; }, {}));
  check(sortKeys(loaded) === sortKeys(expected), 'store: legacy (v0) data migrates to v1 with nothing lost', sortKeys(loaded));
  check(await page.evaluate(() => ORULOO.store.repairs().length) === 0, 'store: legacy data needs no repairs');
  check(!(await page.evaluate((k) => localStorage.getItem(k), RECOVERY_KEY)), 'store: legacy data makes no recovery copy');
  // Saving writes the version; reloading keeps it.
  await page.evaluate(() => ORULOO.store.save());
  await page.reload(); await page.waitForTimeout(300);
  const again = await page.evaluate(() => JSON.parse(JSON.stringify(ORULOO.store.get())));
  check(sortKeys(again) === sortKeys(expected), 'store: data round-trips after save and refresh');
  await page.context().close();

  // Empty storage still starts the onboarding.
  page = await open(browser, null, '', '');
  await page.waitForTimeout(2700);
  check(await screen(page) === 'welcome', 'store: empty storage starts at welcome');
  check(!page.errors.length, 'store: empty storage — no errors', page.errors.join(' | '));
  await page.context().close();

  // sanitize() never throws, whatever it gets.
  page = await open(browser, JSON.stringify(GOOD));
  const fuzz = await page.evaluate(() => {
    const inputs = [undefined, null, 0, '', 'x', [], {}, { profile: [] }, { badges: {} }, { progress: [] }, { progress: { a: null } }, { stars: Infinity }, { profile: { name: 123 } }];
    const out = [];
    inputs.forEach((v) => { try { const r = ORULOO.store.sanitize(v); if (!Array.isArray(r.state.badges) || typeof r.state.progress !== 'object') out.push('shape ' + JSON.stringify(v)); } catch (e) { out.push(String(e)); } });
    return out;
  });
  check(!fuzz.length, 'store: sanitize() never throws and always returns a safe shape', fuzz.join(' | '));
  await page.context().close();
}

/* ---------- C. registries (M1) ---------- */

async function testRegistry(browser) {
  const page = await open(browser, JSON.stringify(GOOD));
  const names = ['toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf', 'isPrototypeOf'];
  const r = await page.evaluate((names) => names.map((n) => [n, ORULOO.games.get(n), ORULOO.learning.world(n), ORULOO.learning.item('animals', n), ORULOO.router.has(n)]), names);
  r.forEach(([n, g, w, it, sc]) => check(g === null && w === null && it === null && sc === false, `registry: "${n}" is not a game, world, item or screen`, JSON.stringify([g, w, it, sc])));
  check(await page.evaluate(() => !!ORULOO.games.get('g-memory') && !!ORULOO.learning.world('animals') && !!ORULOO.learning.item('animals', 'cow')),
    'registry: real game, world and item are still found');
  for (const n of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
    for (const scr of ['game', 'world', 'explore']) {
      await page.goto(BASE + '?test&fast&r=' + Math.random() + '#/' + scr + '/' + n);
      await page.waitForTimeout(350);
      const s = await screen(page);
      check(s === 'map', `registry: #/${scr}/${n} falls back to the map`, s);
    }
  }
  check(!page.errors.length, 'registry: no uncaught errors', page.errors.join(' | '));
  await page.context().close();
}

/* ---------- D. global error recovery (M2) ---------- */

async function recoveryShown(page) {
  return page.evaluate(() => {
    const app = document.getElementById('app');
    const btn = app.querySelector('[data-act="recover-home"]');
    return { screen: app.dataset.screen, hasButton: !!btn, text: app.innerText, hash: location.hash };
  });
}
function looksTechnical(text) { return /Error|undefined|null|stack|\bat\s+\S+\s*\(|\.js|TypeError|Cannot read/i.test(text); }

async function testRecovery(browser) {
  let page = await open(browser, JSON.stringify(GOOD));
  // 1. A screen whose render throws.
  await page.evaluate(() => {
    ORULOO.router.register('boom', { render: function () { throw new Error('render exploded'); } });
    ORULOO.router.register('boom-enter', { render: function () { return '<div>ok</div>'; }, enter: function () { throw new Error('enter exploded'); } });
    ORULOO.router.register('boom-act', { render: function () { return '<button id="ba" data-act="explode">x</button>'; }, actions: { explode: function () { throw new Error('action exploded'); } } });
  });
  await page.evaluate(() => ORULOO.router.go('boom'));
  let r = await recoveryShown(page);
  check(r.screen === 'error' && r.hasButton, 'recovery: failing render shows the friendly recovery view', JSON.stringify(r));
  check(!looksTechnical(r.text), 'recovery: no technical details shown to the child', r.text);
  check(page.logged.some((t) => t.includes('render exploded') || t.includes('boom')), 'recovery: the error is still logged to the console for debugging', page.logged.join(' | '));
  check(!/boom/.test(r.hash), 'recovery: failing route is removed from the URL', r.hash);
  await page.click('[data-act="recover-home"]');
  await page.waitForTimeout(200);
  check(await screen(page) === 'home', 'recovery: "Kembali ke Beranda" returns home');

  // 2. A screen whose enter throws, and an action that throws.
  await page.evaluate(() => ORULOO.router.go('boom-enter'));
  r = await recoveryShown(page);
  check(r.screen === 'error' && r.hasButton, 'recovery: failing enter() shows the recovery view');
  await page.click('[data-act="recover-home"]'); await page.waitForTimeout(150);
  await page.evaluate(() => ORULOO.router.go('boom-act'));
  await page.click('#ba'); await page.waitForTimeout(150);
  r = await recoveryShown(page);
  check(r.screen === 'error' && r.hasButton, 'recovery: failing action shows the recovery view');
  await page.click('[data-act="recover-home"]'); await page.waitForTimeout(150);
  check(await screen(page) === 'home', 'recovery: back home after a failing action');

  // 3. Home itself is broken: no loop, the view stays, each tap retries exactly once.
  const loops = await page.evaluate(async () => {
    window.__homeCalls = 0;
    // Break the home screen for this test only (the registry has no unregister).
    const realStore = ORULOO.store.get;
    ORULOO.store.get = function () { window.__homeCalls++; throw new Error('store exploded'); };
    ORULOO.router.go('home');
    await new Promise((r) => setTimeout(r, 600));
    const afterFirst = window.__homeCalls;
    await new Promise((r) => setTimeout(r, 1000));
    const idle = window.__homeCalls - afterFirst; // must stay 0: nothing retries on its own
    document.querySelector('[data-act="recover-home"]').click();
    await new Promise((r) => setTimeout(r, 600));
    const perTap = window.__homeCalls - afterFirst - idle; // one attempt, same cost as the first
    await new Promise((r) => setTimeout(r, 1000));
    const idleAfterTap = window.__homeCalls - afterFirst - idle - perTap;
    ORULOO.store.get = realStore;
    return { afterFirst, idle, perTap, idleAfterTap, screen: document.getElementById('app').dataset.screen };
  });
  check(loops.screen === 'error' && loops.idle === 0 && loops.idleAfterTap === 0 && loops.perTap <= loops.afterFirst,
    'recovery: a broken home screen does not loop (bounded retries, no reload)', JSON.stringify(loops));
  await page.click('[data-act="recover-home"]'); await page.waitForTimeout(200);
  check(await screen(page) === 'home', 'recovery: once fixed, the button brings the child home');

  // 4. An async error that leaves the page blank is caught by the global handler.
  await page.evaluate(() => {
    document.getElementById('app').innerHTML = '';
    setTimeout(() => { throw new Error('async exploded'); }, 0);
  });
  await page.waitForTimeout(300);
  r = await recoveryShown(page);
  check(r.screen === 'error' && r.hasButton, 'recovery: async error on a blank page shows the recovery view', JSON.stringify(r));
  check(page.errors.some((t) => t.includes('async exploded')), 'recovery: async error is not swallowed (still reported)');

  // 5. An async error while the page is fine does not interrupt play.
  await page.click('[data-act="recover-home"]'); await page.waitForTimeout(150);
  await page.evaluate(() => ORULOO.router.go('game', 'g-memory')); await page.waitForTimeout(200);
  await page.evaluate(() => { setTimeout(() => { throw new Error('harmless'); }, 0); Promise.reject(new Error('harmless rejection')); });
  await page.waitForTimeout(300);
  check(await screen(page) === 'game', 'recovery: errors that leave the screen intact do not interrupt the game');

  // 6. The recovery view never triggers a reload.
  const nav = await page.evaluate(() => performance.getEntriesByType('navigation').length);
  check(nav === 1, 'recovery: no page reloads happened');
  await page.context().close();

  // 7. English recovery text.
  page = await open(browser, JSON.stringify(Object.assign({}, GOOD, { lang: 'en' })));
  await page.evaluate(() => { ORULOO.router.register('boom', { render: function () { throw new Error('x'); } }); ORULOO.router.go('boom'); });
  r = await recoveryShown(page);
  check(/Back to Home/.test(r.text), 'recovery: text follows the chosen language', r.text);
  await page.context().close();
}

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  return fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined;
}

(async () => {
  const browser = await chromium.launch({ executablePath: chromePath(), args: ['--no-sandbox'] });
  const only = process.argv[2];
  const suites = { router: testRouter, store: testStore, registry: testRegistry, recovery: testRecovery };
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
