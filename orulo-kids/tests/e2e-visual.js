/*
 * ORULOO KIDS — visual regression test (Tahap 2.0).
 * Usage (recommended: the baseline is the approved main, served next to the branch under test):
 *         git worktree add /tmp/oruloo-base <approved commit, e.g. main>
 *         (serve both folders, e.g. python3 -m http.server from each, on two ports)
 *         ORULOO_URL=http://localhost:8000/orulo-kids/index.html \
 *         ORULOO_BASELINE_URL=http://localhost:8001/orulo-kids/index.html node tests/e2e-visual.js
 *       Or with saved images (not committed: about 80 MB for all 12 sizes):
 *         ORULOO_UPDATE_BASELINE=1 node tests/e2e-visual.js   save the current look as baseline
 *         node tests/e2e-visual.js                           compare with the saved baseline
 *       Subsets: ORULOO_VIEWPORTS=ipad-land,iphone-13 ORULOO_SCREENS=home,map
 * Env:    ORULOO_URL, CHROME_PATH, ORULOO_OFFLINE (see tests/visual-helpers.js)
 *         ORULOO_BASELINE_URL   approved version to compare with (captured in the same run)
 *         ORULOO_BASELINE_DIR   saved baseline images (default: tests/visual-baseline, ignored by git)
 *         ORULOO_VISUAL_OUT     report folder (default: <tmp>/oruloo-visual)
 *         ORULOO_VISUAL_STRICT  1 = a changed screenshot fails the run (Tahap 2.0: nothing may change)
 *         ORULOO_JOBS           screens captured at the same time (default 4)
 *
 * Every screen of tests/visual-helpers.js is captured (full page, animations stopped, Math.random seeded) on the
 * 12 screen sizes and compared pixel by pixel with the baseline. Differences are not hidden and not auto-approved:
 * each one is listed as REVIEW and drawn in red in <out>/report.html, next to the baseline and the new screenshot,
 * for a person to judge. A script error, a screen that does not open, or a missing baseline fails.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const H = require('./visual-helpers');

const BASE_URL = process.env.ORULOO_BASELINE_URL || '';
const BASE_DIR = process.env.ORULOO_BASELINE_DIR || path.join(__dirname, 'visual-baseline');
const OUT = process.env.ORULOO_VISUAL_OUT || path.join(os.tmpdir(), 'oruloo-visual');
const UPDATE = process.env.ORULOO_UPDATE_BASELINE === '1';
const STRICT = process.env.ORULOO_VISUAL_STRICT === '1';
const PIXEL_TOLERANCE = 24;      // per colour channel, 0-255: absorbs anti-aliasing noise
const AREA_TOLERANCE = 0.0005;   // share of pixels that may differ before a screen is listed for review
const EXPECT = { 'detail': 'explore', 'world': 'world', 'explore': 'explore', 'game': 'game' };

const results = [];

/* Pixel comparison runs inside the browser (canvas), so the suite needs nothing but Playwright. */
async function compare(cmpPage, a, b, diffPath) {
  const r = await cmpPage.evaluate(async ([A, B, tol]) => {
    const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const [ia, ib] = await Promise.all([load(A), load(B)]);
    const w = Math.max(ia.width, ib.width), h = Math.max(ia.height, ib.height);
    const px = (img) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      x.fillStyle = '#ff00ff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h); };
    const da = px(ia), db = px(ib);
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    const ox = out.getContext('2d'); const od = ox.createImageData(w, h);
    let n = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const d = Math.max(Math.abs(da.data[i] - db.data[i]), Math.abs(da.data[i + 1] - db.data[i + 1]), Math.abs(da.data[i + 2] - db.data[i + 2]));
      const g = (da.data[i] + da.data[i + 1] + da.data[i + 2]) / 3;
      if (d > tol) { n++; od.data[i] = 230; od.data[i + 1] = 30; od.data[i + 2] = 40; od.data[i + 3] = 255; }
      else { od.data[i] = od.data[i + 1] = od.data[i + 2] = 200 + g / 5; od.data[i + 3] = 255; }
    }
    ox.putImageData(od, 0, 0);
    return { n, total: w * h, sizeA: [ia.width, ia.height], sizeB: [ib.width, ib.height], diff: n ? out.toDataURL('image/png') : null };
  }, ['data:image/png;base64,' + a.toString('base64'), 'data:image/png;base64,' + b.toString('base64'), PIXEL_TOLERANCE]);
  if (r.diff) fs.writeFileSync(diffPath, Buffer.from(r.diff.split(',')[1], 'base64'));
  return r;
}

function writeReport(rows, meta) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const img = (p) => p ? '<a href="' + esc(p) + '"><img loading="lazy" src="' + esc(p) + '"></a>' : '<div class="none">—</div>';
  const body = rows.map((r) => '<tr class="' + r.status + '"><td><b>' + esc(r.screen) + '</b><br>' + esc(r.vp) + '<br><span>' + esc(r.status) +
    (r.ratio !== undefined ? ' · ' + (r.ratio * 100).toFixed(3) + '%' : '') + '</span></td><td>' + img(r.base) + '</td><td>' + img(r.cur) +
    '</td><td>' + img(r.diff) + '</td></tr>').join('\n');
  fs.writeFileSync(path.join(OUT, 'report.html'), '<!DOCTYPE html><meta charset="utf-8"><title>ORULOO visual report</title><style>' +
    'body{font:14px system-ui;margin:16px;color:#35205E}table{border-collapse:collapse;width:100%}td{border-top:1px solid #ddd;vertical-align:top;padding:8px}' +
    'img{max-width:300px;max-height:420px;border:1px solid #ccc}tr.same{opacity:.55}tr.changed td:first-child span,tr.new td:first-child span{color:#C0392B;font-weight:700}' +
    '</style><h1>ORULOO visual report</h1><p>' + esc(meta) + '</p><table><tr><th></th><th>Baseline</th><th>Sekarang</th><th>Selisih (merah)</th></tr>' +
    body + '</table>');
}

(async () => {
  const vps = H.pick(H.VIEWPORTS, 'ORULOO_VIEWPORTS');
  const screens = H.pick(H.SCREENS, 'ORULOO_SCREENS');
  for (const d of ['current', 'diff', 'baseline']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
  const metaPath = path.join(BASE_DIR, 'meta.json');
  const baseMeta = !BASE_URL && fs.existsSync(metaPath) ? JSON.parse(fs.readFileSync(metaPath, 'utf8')) : null;
  const browser = await H.launch();
  const cmpPage = await (await browser.newContext()).newPage();
  const jobs = [];
  for (const vp of vps) for (const sc of screens) jobs.push({ vp, sc });
  const lines = [];
  const rows = [];
  const fonts = {};

  // Captures one screen from one URL. Returns the PNG, or null after recording a failure.
  async function capture(vp, sc, base, tag, out) {
    const id = vp.name + '/' + sc.name + (tag ? ' [' + tag + ']' : '');
    let s;
    try {
      s = await H.openScreen(browser, vp, sc, { base });
      const got = await s.page.getAttribute('#app', 'data-screen');
      const want = EXPECT[sc.name.split('-')[0]] || sc.name;
      if (got !== want) { out.push('FAIL: ' + id + ': expected screen ' + want + ', got ' + got); return null; }
      if (!fonts[tag || 'cur']) fonts[tag || 'cur'] = await H.fontState(s.page);
      const shot = await s.page.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
      if (s.errors.length) out.push('FAIL: ' + id + ': script errors: ' + s.errors.join(' | '));
      return shot;
    } catch (e) {
      out.push('FAIL: ' + id + ': crashed: ' + e.message.split('\n')[0]);
      return null;
    } finally { if (s) await s.ctx.close(); }
  }

  await H.pool(jobs, H.JOBS, async ({ vp, sc }, k) => {
    const id = vp.name + '/' + sc.name;
    const out = [];
    const rel = vp.name + '/' + sc.name + '.png';
    const row = { k, screen: sc.label + ' (' + sc.name + ')', vp: vp.label, cur: 'current/' + rel };
    const shot = await capture(vp, sc, null, '', out);
    if (shot) {
      fs.mkdirSync(path.join(OUT, 'current', vp.name), { recursive: true });
      fs.writeFileSync(path.join(OUT, 'current', rel), shot);
      const basePath = path.join(BASE_DIR, rel);
      let baseShot = null;
      if (BASE_URL) baseShot = await capture(vp, sc, BASE_URL, 'baseline', out);
      else if (!UPDATE && fs.existsSync(basePath)) baseShot = fs.readFileSync(basePath);
      if (UPDATE && !BASE_URL) {
        fs.mkdirSync(path.dirname(basePath), { recursive: true });
        fs.writeFileSync(basePath, shot);
        row.status = 'baseline'; row.base = 'current/' + rel;
        out.push('ok: ' + id + ': baseline saved');
      } else if (!baseShot) {
        row.status = 'new';
        out.push('FAIL: ' + id + ': no baseline' + (BASE_URL ? ' captured' : ' (set ORULOO_BASELINE_URL, or save one with ORULOO_UPDATE_BASELINE=1)'));
      } else {
        fs.mkdirSync(path.join(OUT, 'baseline', vp.name), { recursive: true });
        fs.writeFileSync(path.join(OUT, 'baseline', rel), baseShot);
        row.base = 'baseline/' + rel;
        fs.mkdirSync(path.join(OUT, 'diff', vp.name), { recursive: true });
        const c = await compare(cmpPage, baseShot, shot, path.join(OUT, 'diff', rel));
        row.ratio = c.n / c.total;
        const sameSize = c.sizeA[0] === c.sizeB[0] && c.sizeA[1] === c.sizeB[1];
        if (sameSize && row.ratio <= AREA_TOLERANCE) { row.status = 'same'; out.push('ok: ' + id + ': matches baseline'); }
        else {
          row.status = 'changed'; row.diff = 'diff/' + rel;
          out.push((STRICT ? 'FAIL: ' : 'REVIEW: ') + id + ': differs from baseline (' + (row.ratio * 100).toFixed(2) + '% of pixels' +
            (sameSize ? '' : ', page size ' + c.sizeA.join('x') + ' -> ' + c.sizeB.join('x')) + ')');
        }
      }
      rows.push(row);
    }
    lines[k] = out;
  });
  await browser.close();
  rows.sort((a, b) => a.k - b.k);
  lines.forEach((l) => l && l.forEach((x) => results.push(x)));

  const fstr = (f) => f ? 'Fredoka ' + (f.fredoka ? 'loaded' : 'NOT loaded') + ', Nunito ' + (f.nunito ? 'loaded' : 'NOT loaded') : 'unknown';
  if (UPDATE && !BASE_URL) {
    fs.writeFileSync(metaPath, JSON.stringify({ created: new Date().toISOString().slice(0, 10), fonts: fonts.cur || null, offline: H.OFFLINE,
      url: H.BASE, viewports: vps.map((v) => v.name), screens: screens.map((s) => s.name),
      note: 'Saved look. Replace only after a visual change has been reviewed and approved.' }, null, 2) + '\n');
  }
  const fb = BASE_URL ? fonts.baseline : baseMeta && baseMeta.fonts;
  if (fb && fonts.cur && (fb.fredoka !== fonts.cur.fredoka || fb.nunito !== fonts.cur.nunito)) {
    results.unshift('NOTE: web fonts differ between baseline (' + fstr(fb) + ') and this run (' + fstr(fonts.cur) +
      '); text will differ everywhere. Use the same network setting for both.');
  }
  writeReport(rows, 'Fonts: ' + fstr(fonts.cur) + ' · baseline: ' + (BASE_URL || BASE_DIR) + ' · ' + rows.length + ' screenshots · ' + new Date().toISOString());
  const changed = rows.filter((r) => r.status === 'changed').length;
  results.push('SUMMARY: ' + rows.length + ' screenshots on ' + vps.length + ' screen sizes, ' + rows.filter((r) => r.status === 'same').length +
    ' same, ' + changed + ' to review · report: ' + path.join(OUT, 'report.html'));
  H.report(results);
})();
