/*
 * ORULOO KIDS — content inventory and markup contract (Tahap 2.0).
 * Usage:  node tests/e2e-inventory.js
 *         ORULOO_UPDATE_CONTRACT=1 node tests/e2e-inventory.js   rewrite tests/contract.json (only for an approved change)
 * Env:    ORULOO_URL, CHROME_PATH (see tests/visual-helpers.js)
 *
 * A visual redesign must not lose content, rename ids, or remove the hooks that taps, tests and saved progress use.
 * This suite checks, against tests/contract.json (generated from the approved main):
 *   - 7 worlds with their subcategories, 170 objects, every object id, picture name and audio file names, in order
 *   - 44 activities (30 world activities + 14 mini games) with id, world, engine and number of levels
 *   - 4 avatars and 3 age groups (saved profiles point at these ids)
 *   - every object picture draws a visible SVG
 *   - every one of the 44 activities starts and shows the controls its engine needs (selectors below)
 *   - every screen keeps the same set of actions (data-act / data-go / data-g values)
 * Badge ids are derived from these ids (hello, game_<id>, act_<id>, explore_<world>), so they are covered too.
 */
const fs = require('fs');
const path = require('path');
const H = require('./visual-helpers');

const CONTRACT = path.join(__dirname, 'contract.json');
const UPDATE = process.env.ORULOO_UPDATE_CONTRACT === '1';
const EXPECTED = { worlds: 7, objects: 170, activities: 44, worldActivities: 30, miniGames: 14 };

/* What every engine must show once a round is on screen. Tests and drag/tap handlers rely on these. */
const ENGINE_SELECTORS = {
  quiz: ['.opt[data-g="pick"]', '#game-root[data-answer]'],
  drag: ['.drag-item[data-g="item"]', '.drop-bin[data-g="bin"]'],
  order: ['.tile[data-g="tile"]'],
  trace: ['.trace-wrap', '[data-g="erase"]'],
  puzzle: ['.pz-board[data-g="board"]', '.pz-piece'],
  memory: ['.mcard[data-g="card"]'],
  balloon: ['.balloon[data-g="pop"]'],
  build: ['.sb-board[data-g="board"]', '.sb-slot[data-g="slot"]']
};
const GAME_COMMON = ['#game-root', '.g-assist .lumi'];

const results = [];
const ok = (m) => results.push('ok: ' + m);
const fail = (m) => results.push('FAIL: ' + m);
const check = (c, m, d) => (c ? ok(m) : fail(m + (d !== undefined ? ' — ' + d : '')));

function readInventory() {
  const O = window.ORULOO;
  const worlds = O.learning.worlds().map((w) => ({
    id: w.id,
    subs: (w.subs || []).map((s) => s.id + ':' + w.items.filter((i) => i.sub === s.id).length),
    items: w.items.map((i) => [i.id, i.sub || '', i.art, [i.audio.name_id, i.audio.name_en, i.audio.desc_id, i.audio.desc_en, i.audio.sound]
      .filter(Boolean).join(' ')].join(' | '))
  }));
  const games = O.games.all().map((g) => [g.id, g.world || 'library', g.engine, (g.levels || []).length].join(' | '));
  return {
    worlds,
    worldOrder: (O.worlds || []).map((w) => w.id),
    games,
    avatars: (O.avatars || []).map((a) => a.id),
    ageGroups: (O.ageGroups || []).map((a) => a.id)
  };
}

/* Draws every object picture and returns the ones that come out empty. */
function drawAll() {
  const O = window.ORULOO;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:0;top:0;width:120px;height:120px;opacity:0;pointer-events:none';
  document.body.appendChild(host);
  const bad = [];
  let n = 0;
  for (const w of O.learning.worlds()) {
    for (const i of w.items) {
      n++;
      try {
        if (!O.art.has(i.art)) { bad.push(w.id + '/' + i.id + ': unknown picture ' + i.art); continue; }
        host.innerHTML = O.art.svg(i.art);
        const svg = host.querySelector('svg');
        const b = svg.getBBox();
        // Numbers and letters are a single <text>; everything else is drawn shapes. Either way it must have size.
        if (!(b.width > 4 && b.height > 4) || !svg.querySelector('*')) bad.push(w.id + '/' + i.id + ': empty picture');
      } catch (e) { bad.push(w.id + '/' + i.id + ': ' + e.message); }
    }
  }
  host.remove();
  return { n, bad };
}

const actionsOnScreen = () => Array.from(new Set(Array.from(document.querySelectorAll('#app [data-act], #app [data-go], #app [data-g]'))
  .map((el) => (el.dataset.act ? 'act:' + el.dataset.act : el.dataset.go ? 'go:' + el.dataset.go : 'g:' + el.dataset.g)))).sort();

function diffList(name, want, got) {
  const missing = want.filter((x) => !got.includes(x));
  const extra = got.filter((x) => !want.includes(x));
  const sameOrder = !missing.length && !extra.length && want.every((x, i) => got[i] === x);
  if (sameOrder) return ok(name + ': unchanged (' + got.length + ')');
  if (missing.length) fail(name + ': missing ' + missing.slice(0, 8).join(', ') + (missing.length > 8 ? ' … (' + missing.length + ')' : ''));
  if (extra.length) fail(name + ': new ' + extra.slice(0, 8).join(', ') + (extra.length > 8 ? ' … (' + extra.length + ')' : '') +
    ' (if approved: ORULOO_UPDATE_CONTRACT=1)');
  if (!missing.length && !extra.length) fail(name + ': order changed');
}

(async () => {
  const browser = await H.launch();
  const vp = H.VIEWPORTS.find((v) => v.name === 'ipad-land');
  const home = H.SCREENS.find((s) => s.name === 'home');

  // 1. Inventory and pictures.
  const s = await H.openScreen(browser, vp, home);
  const inv = await s.page.evaluate(readInventory);
  const art = await s.page.evaluate(drawAll);
  await s.ctx.close();
  const objects = inv.worlds.reduce((a, w) => a + w.items.length, 0);
  check(inv.worlds.length === EXPECTED.worlds, 'worlds: ' + inv.worlds.length + ' of ' + EXPECTED.worlds);
  check(objects === EXPECTED.objects, 'objects: ' + objects + ' of ' + EXPECTED.objects);
  check(inv.games.length === EXPECTED.activities, 'activities: ' + inv.games.length + ' of ' + EXPECTED.activities);
  const lib = inv.games.filter((g) => g.split(' | ')[1] === 'library').length;
  check(lib === EXPECTED.miniGames && inv.games.length - lib === EXPECTED.worldActivities,
    'world activities ' + (inv.games.length - lib) + ' / mini games ' + lib);
  check(art.n === EXPECTED.objects && !art.bad.length, 'pictures: ' + (art.n - art.bad.length) + ' of ' + art.n + ' draw', art.bad.join('; '));

  // 2. Every activity starts and shows its engine's controls; record each screen's actions.
  const engineOf = {};
  inv.games.forEach((g) => { const p = g.split(' | '); engineOf[p[0]] = p[2]; });
  const gameActions = {};
  const ids = Object.keys(engineOf);
  const lines = [];
  await H.pool(ids, H.JOBS, async (id, k) => {
    const out = [];
    const sc = { name: 'game', label: id, open: (p) => H.startGame(p, id) };
    let g;
    try {
      g = await H.openScreen(browser, vp, sc, { settle: 900 });
      const eng = engineOf[id];
      const need = GAME_COMMON.concat(ENGINE_SELECTORS[eng] || []);
      if (!ENGINE_SELECTORS[eng]) out.push('FAIL: ' + id + ': unknown engine ' + eng);
      const missing = [];
      for (const sel of need) if (!(await g.page.locator(sel).count())) missing.push(sel);
      out.push((missing.length ? 'FAIL: ' : 'ok: ') + id + ' (' + eng + '): ' + (missing.length ? 'missing ' + missing.join(', ') : 'controls present'));
      if (g.errors.length) out.push('FAIL: ' + id + ': script errors: ' + g.errors.join(' | '));
      gameActions[id] = await g.page.evaluate(actionsOnScreen);
    } catch (e) {
      out.push('FAIL: ' + id + ': crashed: ' + e.message.split('\n')[0]);
    } finally { if (g) await g.ctx.close(); }
    lines[k] = out;
  });
  lines.forEach((l) => l && l.forEach((x) => results.push(x)));

  const screenActions = {};
  for (const sc of H.SCREENS) {
    const p = await H.openScreen(browser, vp, sc);
    screenActions[sc.name] = await p.page.evaluate(actionsOnScreen);
    await p.ctx.close();
  }
  await browser.close();

  // 3. Compare with the approved contract.
  const now = { inventory: inv, screenActions, gameActions: Object.keys(gameActions).sort().reduce((o, k) => { o[k] = gameActions[k]; return o; }, {}) };
  if (UPDATE) {
    fs.writeFileSync(CONTRACT, JSON.stringify(Object.assign({ note: 'Approved content and markup contract. Generated by tests/e2e-inventory.js with ' +
      'ORULOO_UPDATE_CONTRACT=1. Change it only together with an approved change to content ids or screen actions.' }, now), null, 1) + '\n');
    ok('wrote tests/contract.json');
  } else if (!fs.existsSync(CONTRACT)) {
    fail('no tests/contract.json (create it from the approved main with ORULOO_UPDATE_CONTRACT=1)');
  } else {
    const want = JSON.parse(fs.readFileSync(CONTRACT, 'utf8'));
    diffList('world order', want.inventory.worldOrder, inv.worldOrder);
    for (const w of want.inventory.worlds) {
      const got = inv.worlds.find((x) => x.id === w.id);
      if (!got) { fail('world ' + w.id + ': missing'); continue; }
      diffList('world ' + w.id + ' subcategories', w.subs, got.subs);
      diffList('world ' + w.id + ' objects (id | sub | picture | audio)', w.items, got.items);
    }
    diffList('activities (id | world | engine | levels)', want.inventory.games, inv.games);
    diffList('avatars', want.inventory.avatars, inv.avatars);
    diffList('age groups', want.inventory.ageGroups, inv.ageGroups);
    for (const k of Object.keys(want.screenActions)) diffList('screen ' + k + ' actions', want.screenActions[k], screenActions[k] || []);
    for (const k of Object.keys(want.gameActions)) diffList('activity ' + k + ' actions', want.gameActions[k], gameActions[k] || []);
  }
  H.report(results);
})();
