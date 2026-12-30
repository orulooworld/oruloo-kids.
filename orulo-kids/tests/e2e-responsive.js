/*
 * ORULOO KIDS — responsive layout and accessibility audit (Tahap 2.0).
 * Usage:  node tests/e2e-responsive.js
 *         ORULOO_UPDATE_KNOWN=1 node tests/e2e-responsive.js   rewrite tests/visual-known-issues.json (after review)
 * Env:    ORULOO_URL, CHROME_PATH, ORULOO_OFFLINE, ORULOO_VIEWPORTS, ORULOO_SCREENS, ORULOO_JOBS (see visual-helpers.js)
 *
 * Every screen is opened on the 12 screen sizes and checked for:
 *   h-scroll      the page scrolls sideways
 *   offscreen     a button or other control sticks out of the left or right edge
 *   covered       a control inside the window is hidden under another element (a tap would miss it)
 *   small-target  a control smaller than 48 x 48 px (Tahap 2 minimum, section C)
 *   small-text    visible text smaller than 13 px
 *   contrast      text below WCAG AA against its own solid background (4.5:1, large text 3:1)
 *   motion        an animation still running when the device asks for reduced motion (iPad landscape only)
 *   external      a request to another server (privacy: children's app; Google Fonts until Tahap 2.1)
 *
 * The app as it is today already has some of these. They are listed in tests/visual-known-issues.json: that file
 * is the list of redesign targets. The suite fails only on an issue that is NOT in the file (a regression).
 * An issue in the file that no longer appears is reported as FIXED, so the file can be shortened after review.
 */
const fs = require('fs');
const path = require('path');
const H = require('./visual-helpers');

const KNOWN_FILE = path.join(__dirname, 'visual-known-issues.json');
const UPDATE = process.env.ORULOO_UPDATE_KNOWN === '1';
const MOTION_VIEWPORT = 'ipad-land';

/* Runs in the page. Returns [{ check, what, detail }] for the screen as it is now. */
function audit() {
  const out = [];
  const W = window.innerWidth, Hh = window.innerHeight;
  // Controls, plus the game pieces a child taps or drags (puzzle pieces carry no data-g of their own).
  const CONTROL = 'button, a[href], input, select, textarea, [role="button"], [data-act], [data-go], [data-g], .pz-piece';
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05 && !el.closest('[aria-hidden="true"]');
  };
  // A stable name for an element: tag, first class, and the action it runs (never an item id).
  const name = (el) => {
    let s = el.tagName.toLowerCase();
    const c = (el.getAttribute('class') || '').trim().split(/\s+/)[0];
    if (c) s += '.' + c;
    for (const a of ['data-act', 'data-go', 'data-g']) if (el.hasAttribute(a)) { s += '[' + a + '=' + el.getAttribute(a) + ']'; break; }
    return s;
  };
  const add = (check, what, detail) => out.push({ check, what, detail });

  if (document.documentElement.scrollWidth > W + 1) add('h-scroll', 'page', document.documentElement.scrollWidth + 'px > ' + W + 'px');

  // While a dialog is open (object detail), only its own controls are reachable, by design.
  const dialog = document.querySelector('#app [aria-modal="true"]');
  const controls = Array.from(document.querySelectorAll('#app ' + CONTROL.split(', ').join(', #app ')))
    .filter((el) => !el.parentElement.closest(CONTROL) && visible(el) && (!dialog || dialog.contains(el)));
  for (const el of controls) {
    const r = el.getBoundingClientRect();
    if (r.right > W + 1 || r.left < -1) add('offscreen', name(el), Math.round(r.left) + '..' + Math.round(r.right) + ' of ' + W);
    if (r.width < 47.5 || r.height < 47.5) add('small-target', name(el), Math.round(r.width) + 'x' + Math.round(r.height));
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    // Puzzle pieces lie on top of each other in the tray by design (see tests/puzzle-steps.js).
    if (cx > 0 && cx < W && cy > 0 && cy < Hh && !el.classList.contains('pz-piece')) {
      const hit = document.elementFromPoint(cx, cy);
      if (hit && hit !== el && !el.contains(hit)) {
        const owner = hit.closest(CONTROL);
        if (owner !== el) add('covered', name(el), 'under ' + name(hit));
      }
    }
  }

  // Text: every element that directly holds visible text.
  const lum = (c) => {
    const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const rgba = (s) => { const m = s.match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;   // gradient or picture: not measurable here
      const c = rgba(cs.backgroundColor);
      if (c && (c.length < 4 || c[3] > 0.95)) return c.slice(0, 3);
      if (c && c[3] > 0.05) return null;                                     // translucent layer: not measurable here
    }
    return [255, 255, 255];
  };
  const seen = new Set();
  const walker = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || seen.has(el) || el.closest('svg') || !visible(el)) continue;
    seen.add(el);
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const label = name(el.closest(CONTROL) || el) + (el.closest(CONTROL) && el.closest(CONTROL) !== el ? ' ' + name(el) : '');
    if (size < 12.5) add('small-text', label, size + 'px');
    const fg = rgba(cs.color);
    const bg = bgOf(el);
    if (!fg || !bg || (fg.length > 3 && fg[3] < 0.95)) continue;
    const a = lum(fg.slice(0, 3)), b = lum(bg);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const large = size >= 24 || (size >= 18.5 && Number(cs.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) add('contrast', label, ratio.toFixed(2) + ':1 (' + cs.color + ' on rgb(' + bg.join(', ') + '))');
  }
  return out;
}

function motionAudit() {
  return document.getAnimations()
    .filter((a) => a.playState === 'running')
    .map((a) => {
      const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {};
      const el = a.effect && a.effect.target;
      const dur = Number(t.duration) || 0;
      return { name: (a.animationName || a.constructor.name) + ' on ' + (el ? el.tagName.toLowerCase() + '.' + ((el.getAttribute('class') || '').split(' ')[0]) : '?'),
        long: t.iterations === Infinity || dur > 50 };
    })
    .filter((a) => a.long)
    .map((a) => ({ check: 'motion', what: a.name, detail: 'still animating with reduced motion' }));
}

(async () => {
  const vps = H.pick(H.VIEWPORTS, 'ORULOO_VIEWPORTS');
  const screens = H.pick(H.SCREENS, 'ORULOO_SCREENS');
  const known = fs.existsSync(KNOWN_FILE) ? JSON.parse(fs.readFileSync(KNOWN_FILE, 'utf8')).issues : {};
  const found = {};   // key "check | screen | what" -> { viewports: Set, detail }
  const results = [];
  const note = (k, vp, detail) => {
    if (!found[k]) found[k] = { viewports: new Set(), detail };
    found[k].viewports.add(vp);
  };
  const jobs = [];
  for (const vp of vps) for (const sc of screens) jobs.push({ vp, sc });
  const browser = await H.launch();
  const crashes = [];
  await H.pool(jobs, H.JOBS, async ({ vp, sc }) => {
    let s;
    try {
      s = await H.openScreen(browser, vp, sc);
      const issues = await s.page.evaluate(audit);
      for (const i of issues) note(i.check + ' | ' + sc.name + ' | ' + i.what, vp.name, i.detail);
      for (const h of new Set(s.external)) note('external | * | ' + h, vp.name, 'request to ' + h + ' (every screen)');
      if (s.errors.length) crashes.push(vp.name + '/' + sc.name + ': script errors: ' + s.errors.join(' | '));
    } catch (e) {
      crashes.push(vp.name + '/' + sc.name + ': crashed: ' + e.message.split('\n')[0]);
    } finally { if (s) await s.ctx.close(); }
    if (vp.name !== MOTION_VIEWPORT) return;
    let m;
    try {
      m = await H.openScreen(browser, vp, sc, { reducedMotion: 'reduce' });
      for (const i of await m.page.evaluate(motionAudit)) note(i.check + ' | ' + sc.name + ' | ' + i.what, vp.name, i.detail);
    } catch (e) {
      crashes.push(vp.name + '/' + sc.name + ' (reduced motion): crashed: ' + e.message.split('\n')[0]);
    } finally { if (m) await m.ctx.close(); }
  });
  await browser.close();

  crashes.sort().forEach((c) => results.push('FAIL: ' + c));
  const keys = Object.keys(found).sort();
  let regressions = 0, knownCount = 0;
  for (const k of keys) {
    const vpsNow = [...found[k].viewports];
    const allowed = known[k] ? known[k].viewports : [];
    const extra = vpsNow.filter((v) => !allowed.includes(v));
    if (extra.length && !UPDATE) { regressions++; results.push('FAIL: new issue: ' + k + ' on ' + extra.join(', ') + ' (' + found[k].detail + ')'); }
    else knownCount++;
  }
  for (const k of Object.keys(known).sort()) {
    const now = found[k] ? [...found[k].viewports] : [];
    const sc = k.split(' | ')[1];
    const gone = known[k].viewports.filter((v) => vps.some((x) => x.name === v) && !now.includes(v) &&
      (sc === '*' || screens.some((s) => sc === s.name)));
    if (gone.length && !UPDATE) results.push('FIXED: ' + k + ' no longer on ' + gone.join(', ') + ' (shorten tests/visual-known-issues.json after review)');
  }
  if (UPDATE) {
    const issues = {};
    for (const k of keys) issues[k] = { viewports: [...found[k].viewports].sort(), example: found[k].detail };
    fs.writeFileSync(KNOWN_FILE, JSON.stringify({
      note: 'Layout and accessibility issues the app already has (redesign targets of Tahap 2). Generated by tests/e2e-responsive.js ' +
        'with ORULOO_UPDATE_KNOWN=1. A new entry here must be reviewed: it means a screen got worse. Remove entries as they are fixed.',
      issues }, null, 2) + '\n');
    results.push('ok: wrote ' + keys.length + ' known issues to tests/visual-known-issues.json');
  }
  // Summary per check: how many screens x sizes have it (the size of each redesign target).
  const by = {};
  for (const k of keys) { const c = k.split(' | ')[0]; by[c] = (by[c] || 0) + found[k].viewports.size; }
  results.push('SUMMARY: ' + jobs.length + ' screen x size combinations, ' + knownCount + ' known issue groups, ' + regressions + ' new · ' +
    Object.keys(by).sort().map((c) => c + ' ' + by[c]).join(', '));
  if (!regressions && !crashes.length) results.unshift('ok: no new layout or accessibility issues');
  H.report(results);
})();
