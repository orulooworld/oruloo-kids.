/*
 * ORULOO art kit — original vector illustrations, drawn in code.
 *
 * Every illustration uses a 120x120 viewBox. Fills made with G(hex) get a soft radial
 * gradient (light top-left, darker edge) for a rounded, toy-like 3D look.
 *
 *   ORULOO.art.def(id, fn)          register an illustration (fn returns SVG inner markup)
 *   ORULOO.art.param(kind, fn)      register a parametric illustration: id "kind:#hex"
 *   ORULOO.art.svg(id, cls)         full <svg> markup for an id
 *   ORULOO.art.has(id)
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var reg = {};
  var params = {};
  var cache = {};
  var grads = {};
  var pending = [];

  var DARK = '#35205E';

  function rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mix(h, to, t) {
    var a = rgb(h), b = rgb(to);
    return '#' + a.map(function (v, i) {
      var c = Math.round(v + (b[i] - v) * t).toString(16);
      return c.length < 2 ? '0' + c : c;
    }).join('');
  }

  function defsEl() {
    if (typeof document === 'undefined') return null;
    var holder = document.getElementById('art-defs');
    return holder ? holder.querySelector('defs') : null;
  }

  function flush() {
    var d = defsEl();
    if (!d || !pending.length) return;
    d.insertAdjacentHTML('beforeend', pending.join(''));
    pending = [];
  }

  /** Gradient fill for a base color. */
  function G(hex) {
    var id = 'g' + hex.replace('#', '').toLowerCase();
    if (!grads[id]) {
      grads[id] = true;
      pending.push('<radialGradient id="' + id + '" cx="36%" cy="30%" r="78%">' +
        '<stop offset="0" stop-color="' + mix(hex, '#ffffff', 0.42) + '"/>' +
        '<stop offset=".55" stop-color="' + hex + '"/>' +
        '<stop offset="1" stop-color="' + mix(hex, '#000000', 0.18) + '"/></radialGradient>');
      flush();
    }
    return 'url(#' + id + ')';
  }

  function a(extra) { return extra ? ' ' + extra : ''; }
  function E(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + a(x) + '/>'; }
  function C(cx, cy, r, f, x) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + f + '"' + a(x) + '/>'; }
  function R(x, y, w, h, r, f, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + a(ex) + '/>'; }
  function P(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + a(x) + '/>'; }
  function S(d, c, w, x) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + a(x) + '/>'; }
  function rot(deg, cx, cy) { return 'transform="rotate(' + deg + ' ' + cx + ' ' + cy + ')"'; }
  function shine(cx, cy, rx, ry, deg) { return E(cx, cy, rx, ry, '#FFFFFF', 'opacity=".55"' + (deg ? ' ' + rot(deg, cx, cy) : '')); }
  function eye(x, y, s) {
    s = s || 1;
    return E(x, y, 4.4 * s, 5.4 * s, DARK) + C(x + 1.6 * s, y - 2 * s, 1.7 * s, '#FFFFFF');
  }
  function eyes(x1, x2, y, s) { return eye(x1, y, s) + eye(x2, y, s); }
  function smile(cx, cy, w) { return S('M' + (cx - w) + ' ' + cy + ' Q' + cx + ' ' + (cy + w * 0.8) + ' ' + (cx + w) + ' ' + cy, DARK, 2.6); }
  function blush(x1, x2, y) { return E(x1, y, 6, 3.6, '#F28C9E', 'opacity=".5"') + E(x2, y, 6, 3.6, '#F28C9E', 'opacity=".5"'); }
  function ground(cx, cy, rx) { return E(cx, cy, rx, rx * 0.16, DARK, 'opacity=".12"'); }
  function wheel(cx, cy, r) { return C(cx, cy, r, G('#3A3340')) + C(cx, cy, r * 0.45, '#D9D4E0') + C(cx - r * 0.12, cy - r * 0.15, r * 0.15, '#FFFFFF', 'opacity=".7"'); }
  function star(cx, cy, ro, ri, f, x) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var r = i % 2 ? ri : ro;
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      pts.push((cx + r * Math.cos(ang)).toFixed(1) + ',' + (cy + r * Math.sin(ang)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + f + '" stroke-linejoin="round"' + a(x) + '/>';
  }
  function txt(x, y, s, size, f, x2) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="800"' +
      ' font-family="Fredoka, Nunito, ui-rounded, system-ui, sans-serif" fill="' + f + '"' + a(x2) + '>' + s + '</text>';
  }

  O.art = {
    k: { G: G, E: E, C: C, R: R, P: P, S: S, rot: rot, shine: shine, eye: eye, eyes: eyes, smile: smile, blush: blush,
      ground: ground, wheel: wheel, star: star, txt: txt, mix: mix, DARK: DARK },
    def: function (id, fn) { reg[id] = fn; },
    param: function (kind, fn) { params[kind] = fn; },
    has: function (id) {
      if (reg[id]) return true;
      var p = String(id).split(':');
      return p.length === 2 && !!params[p[0]];
    },
    inner: function (id) {
      if (cache[id] !== undefined) return cache[id];
      var out = '';
      if (reg[id]) out = reg[id]();
      else {
        var p = String(id).split(':');
        if (p.length === 2 && params[p[0]]) out = params[p[0]](p[1]);
      }
      cache[id] = out;
      return out;
    },
    svg: function (id, cls) {
      flush();
      return '<svg class="art ' + (cls || '') + '" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
        O.art.inner(id) + '</svg>';
    },
    flush: flush,
    ids: function () { return Object.keys(reg); }
  };
})();
