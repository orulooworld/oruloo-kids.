/*
 * Shared test helpers (not a test suite): deterministic randomness and robust puzzle moves.
 * Used by tests/e2e-phase3.js and tests/e2e-puzzle.js.
 *
 * Why: puzzle pieces are scattered into the tray with random order and jitter, and each piece's
 * box includes transparent margins for its knobs. Boxes therefore overlap, and a fixed point such as
 * (12, 12) inside one piece's box often lands on the piece stacked above it. The helpers below
 * only tap or grab a point where the browser's own hit test returns the intended piece.
 * The game itself is never changed or bypassed: pieces are still moved with real taps and drags.
 */

/** Default seed for Math.random in tests. Set ORULOO_SEED to a number, or to "random" for real randomness. */
function seedFromEnv(fallback) {
  const v = process.env.ORULOO_SEED;
  if (v === 'random') return null;
  if (v !== undefined && v !== '' && !isNaN(Number(v))) return Number(v);
  return fallback;
}

/** Replaces Math.random in every page of the context with a seeded PRNG (mulberry32). seed null = unchanged. */
async function seedRandom(ctx, seed) {
  if (seed === null || seed === undefined) return;
  await ctx.addInitScript((s) => {
    let a = s >>> 0;
    Math.random = function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }, seed);
}

/**
 * Waits until no piece is moving: the tray glide (left/top 0.5s), the snap glide (0.18s) and the
 * "wrong" wobble (a transform) all change where a piece really is on screen. The hint glow is only a
 * filter, so it is ignored. Replaces fixed sleeps, which were sometimes too short.
 */
async function settle(page) {
  await page.waitForFunction(() => [...document.querySelectorAll('.pz-piece')].every((el) =>
    el.getAnimations().every((a) => a.playState !== 'running' ||
      !(a.transitionProperty === 'left' || a.transitionProperty === 'top' || a.animationName === 'wobble'))),
  null, { timeout: 5000, polling: 50 });
}

async function drag(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 15, from.y + 15, { steps: 3 });
  await page.mouse.move(to.x, to.y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(60);
}

/**
 * Page coordinates for piece k: a point that really hits the piece (or null when it is fully covered),
 * its box center, and the center of its target cell on the board.
 */
async function pieceGeometry(page, k) {
  return page.evaluate((k) => {
    const el = document.querySelector('.pz-piece[data-k="' + k + '"]');
    const q = document.getElementById('game-root').__pz[k];
    const a = document.querySelector('.pz-area').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const hitsSelf = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && e.closest('.pz-piece') === el; };
    let grab = null;
    // Middle of the box first (the visible body of the piece), then a grid over the inner 80%.
    const fr = [0.5, 0.35, 0.65, 0.2, 0.8];
    for (const fy of fr) { for (const fx of fr) { const x = r.left + r.width * fx, y = r.top + r.height * fy; if (hitsSelf(x, y)) { grab = { x, y }; break; } } if (grab) break; }
    return {
      grab,
      center: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
      target: { x: a.left + q.tx + q.w / 2, y: a.top + q.ty + q.h / 2 },
      selected: el.classList.contains('selected'),
      placed: el.classList.contains('placed'),
    };
  }, k);
}

/**
 * Plays the puzzle round that is on screen (same checks as before: hint, tap-to-place, a loose drop
 * that must not snap, then drags). Returns after one pass over the pieces; call again until finished.
 */
async function puzzlePass(page, seen) {
  await page.waitForSelector('.pz-area.playing', { timeout: 10000 });
  await settle(page); // pieces glide into the tray
  if (!seen.hint) { await page.click('[data-g="hint"]'); seen.hint = (await page.locator('.pz-piece.hint').count()) === 1; }
  const keys = await page.evaluate(() => document.getElementById('game-root').__pz.map((p) => p.k));
  for (const k of keys) {
    const el = page.locator('.pz-piece[data-k="' + k + '"]');
    if (await el.evaluate((n) => n.classList.contains('placed'))) continue;
    await el.evaluate((n) => n.scrollIntoView({ block: 'center' }));
    await settle(page);
    let g = await pieceGeometry(page, k);
    if (!g.grab) continue; // fully covered by another piece: it is placed first, this one on the next pass

    if (!seen.tap) { // tap the piece, then tap its place on the board
      if (!g.selected) await page.mouse.click(g.grab.x, g.grab.y); // tapping a selected piece would deselect it
      await page.mouse.click(g.target.x, g.target.y);
      await settle(page);
      seen.tap = await el.evaluate((n) => n.classList.contains('placed'));
      if (seen.tap) continue;
      // Tap did not place it: the check above records the failure; finish the piece by dragging instead
      // (the game itself clears any selection when a drag starts).
      g = await pieceGeometry(page, k);
      if (!g.grab) continue;
    }
    if (!seen.loose) { // a drop far away must not snap
      await drag(page, g.grab, { x: g.grab.x - 5, y: g.grab.y + 40 });
      seen.loose = !(await el.evaluate((n) => n.classList.contains('placed')));
      await settle(page);
      g = await pieceGeometry(page, k);
      if (!g.grab) continue;
    }
    // The game keeps the grab offset, so move the grab point by the same amount as box center -> target.
    await drag(page, g.grab, { x: g.target.x + (g.grab.x - g.center.x), y: g.target.y + (g.grab.y - g.center.y) });
  }
  const all = await page.locator('.pz-piece').count(), placed = await page.locator('.pz-piece.placed').count();
  seen.snap = all === placed;
  await page.waitForTimeout(400);
}

module.exports = { seedFromEnv, seedRandom, settle, drag, pieceGeometry, puzzlePass };
