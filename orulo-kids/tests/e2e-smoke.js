/*
 * ORULOO KIDS — browser smoke test (Playwright + Chrome).
 * Usage:  node tests/e2e-smoke.js
 * Env:    CHROME_PATH   path to Chrome/Chromium (default: /usr/bin/google-chrome)
 * Needs:  `playwright` installed (npm i -D playwright). Runs on iPad portrait and landscape viewports.
 */
const path = require('path');
const { chromium } = require('playwright');

const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const SEED = JSON.stringify({ lang: 'id', narration: false, sfx: false, stars: 0, badges: [], lastWorld: null,
  profile: { name: 'Sari', avatar: 'a2', age: '3-4' } });
const results = [];
const ok = (m) => results.push('ok: ' + m);
const fail = (m) => results.push('FAIL: ' + m);

// Chrome reports blocked Google Fonts as a resource error in offline sandboxes; not an app error.
const IGNORED = ['ERR_TUNNEL_CONNECTION_FAILED', 'ERR_INTERNET_DISCONNECTED', 'ERR_NAME_NOT_RESOLVED', 'fonts.googleapis'];

async function run(browser, vn, vp) {
  const ctx = await browser.newContext({ viewport: vp, hasTouch: true });
  await ctx.addInitScript((s) => {
    if (!sessionStorage.getItem('seeded')) { localStorage.setItem('orulooKids.v1', s); sessionStorage.setItem('seeded', '1'); }
  }, SEED);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(URL);
  await page.waitForTimeout(2800);

  const screen = () => page.getAttribute('#app', 'data-screen');
  const expectScreen = async (n) => { const s = await screen(); s === n ? ok(`${vn}: ${n}`) : fail(`${vn}: expected ${n}, got ${s}`); };

  await expectScreen('home');

  // Lumi: one markup source, tap gives first star
  const lumiMarkup = await page.evaluate(() => document.querySelector('.lumi svg').outerHTML);
  await page.click('.lumi');
  await page.waitForTimeout(300);
  (await page.textContent('#star-count')) === '1' ? ok(`${vn}: lumi tap awards star`) : fail(`${vn}: lumi star`);

  // Every home control is reachable (not covered by another element)
  const targets = [
    page.locator('.parent-btn'), page.locator('.round-btn'), page.locator('.btn-big.primary'),
    page.locator('.door-btn').nth(0), page.locator('.door-btn').nth(6)
  ];
  for (const loc of targets) {
    await loc.scrollIntoViewIfNeeded();
    const box = await loc.boundingBox();
    const hit = box && await page.evaluate(([x, y]) => {
      const el = document.elementFromPoint(x, y);
      return !!el && !!el.closest('[data-act],[data-go]');
    }, [box.x + box.width / 2, box.y + box.height / 2]);
    hit ? ok(`${vn}: reachable control`) : fail(`${vn}: control covered or missing`);
  }

  // Phase 2: world doors are open. Home door -> world -> back to map -> world -> back -> home
  await page.locator('.doors-row .door-btn').first().click();
  await page.waitForTimeout(300);
  await expectScreen('world');
  await page.click('.topbar .round-btn');
  await page.waitForTimeout(300);
  await expectScreen('map');
  await page.locator('.map-door').nth(1).click();
  await page.waitForTimeout(300);
  await expectScreen('world');
  await page.click('.topbar .round-btn');
  await page.waitForTimeout(300);
  await page.click('.topbar .round-btn');
  await page.waitForTimeout(500);
  await expectScreen('home');

  // Parent gate (arithmetic) -> parent area
  await page.click('.parent-btn');
  await page.waitForTimeout(500);
  await expectScreen('gate');
  const q = (await page.textContent('.gate-q')).match(/(\d+)\s*\+\s*(\d+)/);
  await page.fill('#ans', '0');
  await page.click('[data-act="gate-submit"]');
  await page.waitForTimeout(200);
  await expectScreen('gate'); // wrong answer must not pass
  await page.fill('#ans', String(+q[1] + +q[2]));
  await page.click('[data-act="gate-submit"]');
  await page.waitForTimeout(500);
  await expectScreen('parent');

  await page.click('[data-act="set-lang"][data-v="en"]');
  await page.waitForTimeout(200);
  (await page.textContent('.title-sm')).includes('Parent Area') ? ok(`${vn}: english switch`) : fail(`${vn}: english switch`);
  await page.click('[data-act="set-lang"][data-v="id"]');
  await page.waitForTimeout(200);

  await page.click('[data-act="toggle"][data-k="sfx"]');
  await page.waitForTimeout(150);
  (await page.evaluate(() => JSON.parse(localStorage.getItem('orulooKids.v1')).sfx)) === true ? ok(`${vn}: sfx toggled`) : fail(`${vn}: sfx toggle`);

  await page.click('[data-act="reset"]');
  await page.waitForTimeout(150);
  await page.click('[data-act="reset-no"]');
  await page.waitForTimeout(150);
  await expectScreen('parent');

  await page.click('[data-act="rename"]');
  await page.waitForTimeout(400);
  await expectScreen('profile');
  await page.fill('#name', 'Bintang');
  await page.click('[data-act="to-age"]');
  await page.waitForTimeout(400);
  await expectScreen('age');
  await page.click('[data-act="pick-age"][data-id="4-5"]');
  await page.waitForTimeout(500);
  await expectScreen('home');
  (await page.textContent('.greet')).includes('Bintang') ? ok(`${vn}: rename shows on home`) : fail(`${vn}: rename`);

  // Game host: register a stub game, open it, leave it and check destroy() ran
  await page.evaluate(() => {
    window.__destroyed = 0;
    ORULOO.games.register({
      id: 'test-stub', world: 'animals', title: { id: 'Uji', en: 'Test' }, minAge: '3-4',
      mount: function (root, api) {
        root.innerHTML = '<p class="lead">stub</p>' + api.lumi('');
        return { destroy: function () { window.__destroyed++; } };
      }
    });
  });
  await page.click('.doors-row .door-btn >> nth=0');
  await page.waitForTimeout(400);
  await expectScreen('world');
  await page.evaluate(() => ORULOO.router.go('world', 'animals')); // re-render so the stub card appears
  const lumiWorld = await page.evaluate(() => document.querySelector('.lumi svg').outerHTML);
  lumiMarkup === lumiWorld ? ok(`${vn}: lumi artwork identical on world screen`) : fail(`${vn}: lumi artwork differs`);
  await page.click('[data-go="game"][data-id="test-stub"]');
  await page.waitForTimeout(300);
  await expectScreen('game');
  (await page.textContent('#game-root')).includes('stub') ? ok(`${vn}: game mounted`) : fail(`${vn}: game not mounted`);
  await page.click('.topbar .round-btn');
  await page.waitForTimeout(300);
  await expectScreen('world');
  (await page.evaluate(() => window.__destroyed)) === 1 ? ok(`${vn}: game destroyed on leave`) : fail(`${vn}: destroy not called`);

  const real = errs.filter((e) => !IGNORED.some((i) => e.includes(i)));
  real.length ? fail(`${vn}: console errors: ${real.join(' | ')}`) : ok(`${vn}: no console errors`);
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
    args: ['--no-sandbox']
  });
  await run(browser, 'ipad-portrait', { width: 820, height: 1180 });
  await run(browser, 'ipad-landscape', { width: 1180, height: 820 });
  await browser.close();
  console.log(results.join('\n'));
  console.log(results.some((r) => r.startsWith('FAIL')) ? 'RESULT: FAILURES' : 'RESULT: ALL PASSED');
  process.exitCode = results.some((r) => r.startsWith('FAIL')) ? 1 : 0;
})().catch((e) => { console.error('CRASH', e); process.exit(1); });
