/*
 * Phase 3 engines: memory, puzzle (real jigsaw pieces with snap + validation), balloon, build (shapes into outlines).
 * They reuse the shared shell, finish screen, audio and reward logic from js/games/engine.js.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var K = O.engineKit;
  var L = K.L, lang = K.lang, delay = K.delay;

  function praise() { return { say: O.pick(L(K.PRAISE)), lang: lang() }; }
  function retry() { return { say: O.pick(L(K.RETRY)), lang: lang() }; }

  /* Pointer drag helper shared by puzzle and build. Calls back with page coordinates. */
  function dragger(root, selector, cb) {
    var d = null;
    function down(e) {
      var el = e.target.closest(selector);
      if (!el || !root.contains(el) || el.classList.contains('locked')) return;
      e.preventDefault();
      var r = el.getBoundingClientRect();
      d = { el: el, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, moved: false };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    function move(e) {
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved && Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) < 8) return;
      if (!d.moved) { d.moved = true; cb.start(d.el); }
      cb.move(d.el, e.clientX - d.ox, e.clientY - d.oy);
    }
    function up(e) {
      if (!d || e.pointerId !== d.id) return;
      var x = d;
      d = null;
      if (x.moved) cb.drop(x.el, e.clientX, e.clientY);
      else cb.tap(x.el);
    }
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    return function off() {
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', up);
      root.removeEventListener('pointercancel', up);
    };
  }

  /* ================= MEMORY ================= */

  function memory(def) {
    return function mount(root, api) {
      var ctx, sh, cur, alive = true, onG = null, open = [], busy = false, matched = 0, total;

      function start() {
        ctx = K.makeCtx(def);
        cur = def.setup(ctx);
        total = cur.pairs.length;
        sh = K.shell(root, total, def);
        onG = null; open = []; busy = false; matched = 0;
        var deck = ctx.shuffle(cur.pairs.concat(cur.pairs));
        var cards = deck.map(function (c, k) {
          return '<button class="mcard" data-g="card" data-k="' + k + '" data-key="' + O.esc(c.key) + '" aria-label="' + O.esc(O.i18n.t('card')) + '">' +
            '<span class="mcard-inner"><span class="mcard-back">' + O.icons.svg('star', '40%') + '</span>' +
            '<span class="mcard-front">' + O.art.svg(c.art) + '</span></span></button>';
        }).join('');
        sh.stage.innerHTML = '<div class="mgrid c' + deck.length + '">' + cards + '</div>';
        if (O.debug) root.dataset.deck = deck.map(function (c) { return c.key; }).join(',');
        var steps = [{ say: L(cur.ask), lang: lang() }];
        if (cur.demo) {
          // Toddlers see every card first, then the cards turn over.
          busy = true;
          all().forEach(function (c) { c.classList.add('flip'); });
          steps.unshift({ say: L({ id: 'Lihat baik-baik!', en: 'Look carefully!' }), lang: lang() });
          O.audio.playSeq(steps.concat([{ wait: 1800 }])).then(function () {
            if (!alive) return;
            all().forEach(function (c) { c.classList.remove('flip'); });
            busy = false;
          });
        } else {
          O.audio.playSeq(steps);
        }
      }

      function all() { return Array.prototype.slice.call(root.querySelectorAll('.mcard')); }

      function tap(el) {
        if (busy || el.classList.contains('flip') || el.classList.contains('matched')) return;
        el.classList.add('flip');
        O.feedback.tap();
        open.push(el);
        if (open.length < 2) return;
        var a = open[0], b = open[1];
        open = [];
        if (a.dataset.key === b.dataset.key) {
          a.classList.add('matched'); b.classList.add('matched');
          matched++;
          sh.progress(matched);
          O.feedback.chime();
          sh.lumi('dance');
          var pair = cur.pairs.filter(function (p) { return p.key === a.dataset.key; })[0];
          var steps = [{ say: L({ id: 'Sama! ', en: 'A match! ' }) + (pair ? L(pair.name) : ''), lang: lang() }];
          if (matched >= total) {
            busy = true;
            O.audio.playSeq(steps.concat([praise()])).then(function () { return delay(300); }).then(function () {
              if (alive) onG = K.finish(root, def, api, start);
            });
          } else O.audio.playSeq(steps);
        } else {
          busy = true;
          setTimeout(function () {
            if (!alive) return;
            a.classList.remove('flip'); b.classList.remove('flip');
            busy = false;
          }, O.fast ? 60 : 1100);
        }
      }

      function hint() {
        if (busy) return;
        var rest = all().filter(function (c) { return !c.classList.contains('matched') && !c.classList.contains('flip'); });
        if (!rest.length) return;
        var key = rest[0].dataset.key;
        var two = rest.filter(function (c) { return c.dataset.key === key; });
        busy = true;
        two.forEach(function (c) { c.classList.add('flip', 'peek'); });
        O.audio.say(L({ id: 'Ini pasangannya. Ingat ya!', en: 'Here is a pair. Remember it!' }));
        setTimeout(function () {
          if (!alive) return;
          two.forEach(function (c) { c.classList.remove('flip', 'peek'); });
          busy = false;
        }, O.fast ? 60 : 1400);
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (onG) { onG(g.dataset.g); return; }
        if (g.dataset.g === 'card') tap(g);
        if (g.dataset.g === 'replay' && cur) O.audio.say(L(cur.ask));
        if (g.dataset.g === 'hint') hint();
      }

      root.addEventListener('click', onClick);
      start();
      return { destroy: function () { alive = false; root.removeEventListener('click', onClick); O.audio.stop(); } };
    };
  }

  /* ================= PUZZLE (jigsaw) ================= */

  var uid = 0;

  /** One jigsaw edge from a to b; s = +1 knob out, -1 knob in, 0 flat. Returns path segment commands. */
  function edge(ax, ay, bx, by, s, kn) {
    if (!s) return ' L' + bx.toFixed(2) + ' ' + by.toFixed(2);
    var len = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / len, dy = (by - ay) / len;
    var nx = dy, ny = -dx;
    function P(t, o) { return (ax + dx * t * len + nx * o * s * kn).toFixed(2) + ' ' + (ay + dy * t * len + ny * o * s * kn).toFixed(2); }
    return ' L' + P(0.36, 0) +
      ' C' + P(0.42, 0.05) + ' ' + P(0.28, 1) + ' ' + P(0.5, 1.05) +
      ' C' + P(0.72, 1) + ' ' + P(0.58, 0.05) + ' ' + P(0.64, 0) +
      ' L' + bx.toFixed(2) + ' ' + by.toFixed(2);
  }

  function puzzle(def) {
    return function mount(root, api) {
      var ctx, sh, cur, alive = true, onG = null, i, total, pieces, placed, selected = null, off = null, geo = null, id;

      function start() {
        ctx = K.makeCtx(def);
        total = def.rounds ? def.rounds[ctx.level] : 1;
        i = 0;
        sh = K.shell(root, total, def);
        onG = null;
        next();
      }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = K.finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        id = 'pz' + (++uid);
        placed = 0;
        selected = null;
        var cols = cur.cols, rows = cur.rows;
        var u = 120 / cols, v = 120 / rows, kn = Math.min(u, v) * 0.2;
        var hTab = [], vTab = [];
        for (var r = 0; r < rows; r++) {
          hTab.push([]); vTab.push([]);
          for (var c = 0; c < cols; c++) { hTab[r].push(Math.random() < 0.5 ? 1 : -1); vTab[r].push(Math.random() < 0.5 ? 1 : -1); }
        }
        pieces = [];
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
          var x0 = c * u, y0 = r * v, x1 = x0 + u, y1 = y0 + v;
          var d = 'M' + x0 + ' ' + y0 +
            edge(x0, y0, x1, y0, r === 0 ? 0 : -hTab[r - 1][c], kn) +
            edge(x1, y0, x1, y1, c === cols - 1 ? 0 : vTab[r][c], kn) +
            edge(x1, y1, x0, y1, r === rows - 1 ? 0 : hTab[r][c], kn) +
            edge(x0, y1, x0, y0, c === 0 ? 0 : -vTab[r][c - 1], kn) + 'Z';
          pieces.push({ k: pieces.length, r: r, c: c, d: d, vb: [x0 - kn, y0 - kn, u + 2 * kn, v + 2 * kn] });
        }
        var inner = cur.inner;
        var outlines = pieces.map(function (p) { return '<path d="' + p.d + '"/>'; }).join('');
        var html = '<div class="pz-area">' +
          '<div class="pz-board" data-g="board">' +
            '<svg class="pz-ghost" viewBox="0 0 120 120">' + inner + '</svg>' +
            '<svg class="pz-lines" viewBox="0 0 120 120">' + outlines + '</svg>' +
            '<svg class="pz-hint" viewBox="0 0 120 120"><path d=""/></svg>' +
          '</div>' +
          pieces.map(function (p) {
            return '<div class="pz-piece" data-k="' + p.k + '"><svg viewBox="' + p.vb.join(' ') + '">' +
              '<defs><clipPath id="' + id + '_' + p.k + '"><path d="' + p.d + '"/></clipPath></defs>' +
              '<g clip-path="url(#' + id + '_' + p.k + ')"><rect x="-10" y="-10" width="140" height="140" fill="#FFFFFF"/>' + inner + '</g>' +
              '<path d="' + p.d + '" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/></svg></div>';
          }).join('') +
          '<div class="pz-full"><svg viewBox="0 0 120 120">' + inner + '</svg></div>' +
        '</div>';
        sh.stage.innerHTML = html;
        sh.stage.classList.add('top');
        layout(true);
        // Show the finished picture first, then scatter the pieces into the tray.
        O.audio.playSeq([{ say: L(cur.ask), lang: lang() }, { wait: 1200 }]).then(function () {
          if (!alive) return;
          scatter();
        });
      }

      function area() { return root.querySelector('.pz-area'); }

      function layout(solved) {
        var a = area();
        if (!a) return;
        var W = a.clientWidth;
        var H = Math.max(320, window.innerHeight - sh.stage.getBoundingClientRect().top - 30);
        var landscape = W > H * 1.05;
        var B = Math.floor(landscape ? Math.min(W * 0.55, H - 20) : Math.min(W - 20, H * 0.5));
        var bx = landscape ? 10 : Math.round((W - B) / 2), by = 10;
        a.style.height = (landscape ? B + 20 : by + B + 20 + B * 0.62) + 'px';
        var board = a.querySelector('.pz-board');
        board.style.left = bx + 'px'; board.style.top = by + 'px'; board.style.width = B + 'px'; board.style.height = B + 'px';
        var full = a.querySelector('.pz-full');
        full.style.left = bx + 'px'; full.style.top = by + 'px'; full.style.width = B + 'px'; full.style.height = B + 'px';
        var sc = B / 120;
        geo = { bx: bx, by: by, B: B, sc: sc, W: W, H: parseFloat(a.style.height), landscape: landscape,
          tray: landscape ? { x: bx + B + 24, y: 10, w: W - (bx + B + 34), h: B } : { x: 10, y: by + B + 20, w: W - 20, h: B * 0.62 } };
        pieces.forEach(function (p) {
          var el = a.querySelector('.pz-piece[data-k="' + p.k + '"]');
          p.el = el;
          p.w = p.vb[2] * sc; p.h = p.vb[3] * sc;
          p.tx = bx + p.vb[0] * sc; p.ty = by + p.vb[1] * sc;
          el.style.width = p.w + 'px'; el.style.height = p.h + 'px';
          if (solved || p.placed) { el.style.left = p.tx + 'px'; el.style.top = p.ty + 'px'; }
        });
      }

      function scatter() {
        var t = geo.tray;
        var order = ctx.shuffle(pieces.slice());
        var n = order.length;
        var cols = Math.max(1, Math.round(Math.sqrt(n * t.w / Math.max(t.h, 1))));
        var rows = Math.ceil(n / cols);
        order.forEach(function (p, k) {
          var cx = t.x + ((k % cols) + 0.5) * t.w / cols, cy = t.y + (Math.floor(k / cols) + 0.5) * t.h / rows;
          var x = Math.max(0, Math.min(geo.W - p.w, cx - p.w / 2 + (Math.random() - 0.5) * 16));
          var y = Math.max(0, Math.min(geo.H - p.h, cy - p.h / 2 + (Math.random() - 0.5) * 16));
          p.el.style.left = x + 'px'; p.el.style.top = y + 'px';
          p.el.style.zIndex = 10 + k;
        });
        area().classList.add('playing');
        if (O.debug) root.__pz = pieces;
      }

      var z = 100;
      function place(p) {
        p.placed = true;
        p.el.classList.add('locked', 'placed');
        p.el.classList.remove('selected');
        p.el.style.left = p.tx + 'px'; p.el.style.top = p.ty + 'px';
        p.el.style.zIndex = 5;
        placed++;
        O.feedback.drop();
        if (placed >= pieces.length) done();
      }

      function done() {
        var a = area();
        a.classList.add('solved');
        O.feedback.chime();
        sh.lumi('dance');
        sh.progress(i + 1);
        O.audio.playSeq([praise(), { say: L(cur.after), lang: lang() }]).then(function () { return delay(500); })
          .then(function () { if (alive) { i++; next(); } });
      }

      function nearTarget(p, x, y) {
        var tol = Math.min(geo.B / cur.cols, geo.B / cur.rows) * (ctx.level === 0 ? 0.55 : 0.38);
        return Math.hypot(x - p.tx, y - p.ty) < tol;
      }

      function cellAt(px, py) {
        var r = area().getBoundingClientRect();
        var x = px - r.left - geo.bx, y = py - r.top - geo.by;
        if (x < 0 || y < 0 || x > geo.B || y > geo.B) return null;
        return { c: Math.floor(x / (geo.B / cur.cols)), r: Math.floor(y / (geo.B / cur.rows)) };
      }

      function pieceOf(el) { return pieces[Number(el.dataset.k)]; }

      function gentle(el) {
        O.animate(el, 'wrong');
        O.audio.say(L({ id: 'Coba tempat lain, ya.', en: 'Try another spot.' }));
      }

      function bind() {
        off = dragger(root, '.pz-area.playing .pz-piece', {
          start: function (el) { el.style.zIndex = ++z; el.classList.add('dragging'); if (selected) selected.classList.remove('selected'); selected = null; },
          move: function (el, x, y) {
            var r = area().getBoundingClientRect();
            el.style.left = (x - r.left) + 'px'; el.style.top = (y - r.top) + 'px';
          },
          drop: function (el) {
            el.classList.remove('dragging');
            var p = pieceOf(el);
            if (nearTarget(p, parseFloat(el.style.left), parseFloat(el.style.top))) place(p);
            else O.feedback.tap();
          },
          tap: function (el) {
            if (selected === el) { el.classList.remove('selected'); selected = null; return; }
            if (selected) selected.classList.remove('selected');
            selected = el;
            el.classList.add('selected');
            el.style.zIndex = ++z;
            O.feedback.tap();
          }
        });
      }

      function hint() {
        var p = pieces.filter(function (q) { return !q.placed; })[0];
        if (!p) return;
        var h = root.querySelector('.pz-hint path');
        h.setAttribute('d', p.d);
        O.animate(root.querySelector('.pz-hint'), 'show');
        O.animate(p.el, 'hint');
        O.audio.say(L({ id: 'Potongan yang bersinar masuk ke sini.', en: 'The glowing piece goes here.' }));
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (onG) { onG(g.dataset.g); return; }
        if (g.dataset.g === 'replay' && cur) O.audio.say(L(cur.ask));
        if (g.dataset.g === 'hint' && cur) hint();
        if (g.dataset.g === 'board' && selected) {
          var p = pieceOf(selected), cell = cellAt(e.clientX, e.clientY);
          if (cell && cell.r === p.r && cell.c === p.c) { selected = null; place(p); }
          else gentle(selected);
        }
      }

      function onResize() { if (pieces && geo) { layout(false); } }

      root.addEventListener('click', onClick);
      window.addEventListener('resize', onResize);
      start();
      bind();
      return {
        destroy: function () {
          alive = false;
          root.removeEventListener('click', onClick);
          window.removeEventListener('resize', onResize);
          if (off) off();
          O.audio.stop();
        }
      };
    };
  }

  /* ================= BALLOON ================= */

  function balloon(def) {
    return function mount(root, api) {
      var ctx, sh, cur, alive = true, onG = null, i, total, locked;

      function start() {
        ctx = K.makeCtx(def);
        total = def.rounds ? def.rounds[ctx.level] : [3, 5, 5, 5][ctx.level];
        i = 0;
        sh = K.shell(root, total, def);
        onG = null;
        next();
      }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = K.finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        locked = false;
        var n = cur.balloons.length;
        var html = cur.balloons.map(function (b, k) {
          var left = ((k + 0.5) / n) * 100;
          var dur = 11 + Math.random() * 5;
          return '<button class="balloon" data-g="pop" data-id="' + O.esc(b.id) + '" aria-label="' + O.esc(b.label || '') + '"' +
            ' style="left:' + left + '%;animation-duration:' + dur.toFixed(1) + 's;animation-delay:-' + (Math.random() * dur * 0.5 + dur * 0.25).toFixed(1) + 's">' +
            '<span class="b-sway" style="animation-delay:-' + (Math.random() * 3).toFixed(1) + 's">' +
              O.art.svg('balloon:' + b.color) +
              (b.content ? '<span class="b-content">' + b.content + '</span>' : '') +
            '</span><span class="b-burst"></span></button>';
        }).join('');
        sh.stage.innerHTML = '<div class="sky n' + n + '">' + html + '<span class="cloud c1"></span><span class="cloud c2"></span></div>';
        if (O.debug) root.dataset.answer = cur.answer;
        O.audio.say(L(cur.ask));
      }

      function pop(el) {
        if (locked || el.classList.contains('popped')) return;
        if (el.dataset.id === String(cur.answer)) {
          locked = true;
          el.classList.add('popped');
          O.sfx.play('pop');
          sh.lumi('dance');
          sh.progress(i + 1);
          var steps = [praise()];
          if (cur.after) steps.push({ say: L(cur.after), lang: lang() });
          O.audio.playSeq(steps).then(function () { return delay(250); }).then(function () { if (alive) { i++; next(); } });
        } else {
          O.animate(el.querySelector('.b-sway'), 'wrong');
          O.feedback.retry();
          O.audio.playSeq([retry(), { say: L(cur.ask), lang: lang() }]);
        }
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (onG) { onG(g.dataset.g); return; }
        if (g.dataset.g === 'pop') pop(g);
        if (g.dataset.g === 'replay' && cur) O.audio.say(L(cur.ask));
        if (g.dataset.g === 'hint' && cur && !locked) {
          var right = root.querySelector('.balloon[data-id="' + cur.answer + '"]');
          if (right) O.animate(right, 'hint');
          O.audio.say(L(K.HINT));
        }
      }

      root.addEventListener('click', onClick);
      start();
      return { destroy: function () { alive = false; root.removeEventListener('click', onClick); O.audio.stop(); } };
    };
  }

  /* ================= BUILD (shapes into an outline picture) ================= */

  var GEOM = {
    circle: function () { return '<ellipse cx="50" cy="50" rx="50" ry="50"/>'; },
    square: function () { return '<rect x="0" y="0" width="100" height="100" rx="8"/>'; },
    rectangle: function () { return '<rect x="0" y="0" width="100" height="100" rx="8"/>'; },
    triangle: function () { return '<polygon points="50,0 100,100 0,100"/>'; },
    oval: function () { return '<ellipse cx="50" cy="50" rx="50" ry="50"/>'; },
    star: function () { return '<polygon points="50,0 61.8,35.4 99,35.4 69,57.3 80.3,92.7 50,70.8 19.7,92.7 31,57.3 1,35.4 38.2,35.4"/>'; }
  };
  function shapeSVG(kind, color, outline) {
    var g = GEOM[kind]();
    var attrs = outline
      ? 'fill="rgba(255,255,255,.55)" stroke="#35205E" stroke-width="3" stroke-dasharray="7 5" vector-effect="non-scaling-stroke"'
      : 'fill="' + color + '" stroke="rgba(0,0,0,.12)" stroke-width="2" vector-effect="non-scaling-stroke"';
    return '<svg viewBox="-2 -2 104 104" preserveAspectRatio="none"><g ' + attrs + '>' + g + '</g></svg>';
  }

  function build(def) {
    return function mount(root, api) {
      var ctx, sh, cur, alive = true, onG = null, i, total, filled, selected = null, off = null, z = 50;

      function start() {
        ctx = K.makeCtx(def);
        total = def.rounds ? def.rounds[ctx.level] : 2;
        i = 0;
        sh = K.shell(root, total, def);
        onG = null;
        next();
      }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = K.finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        filled = 0;
        selected = null;
        var slots = cur.slots.map(function (s, k) {
          return '<div class="sb-slot" data-g="slot" data-k="' + k + '" data-shape="' + s.shape + '" style="left:' + s.x + '%;top:' + s.y + '%;width:' + s.w + '%;height:' + s.h + '%;transform:rotate(' + (s.rot || 0) + 'deg);z-index:' + (k + 1) + '">' +
            shapeSVG(s.shape, null, true) + '</div>';
        }).join('');
        var tray = ctx.shuffle(cur.slots.map(function (s, k) { return { shape: s.shape, color: s.color, w: s.w, h: s.h, k: k }; }).concat(cur.extras || []));
        var pieces = tray.map(function (p, k) {
          return '<div class="sb-piece" data-p="' + k + '" data-shape="' + p.shape + '" data-w="' + p.w + '" data-h="' + p.h + '" aria-label="' + O.esc(p.shape) + '">' + shapeSVG(p.shape, p.color) + '</div>';
        }).join('');
        sh.stage.innerHTML = '<div class="sb-wrap"><div class="sb-board" data-g="board"><div class="sb-pic">' + slots + '</div></div>' +
          '<div class="sb-tray">' + pieces + '</div></div>';
        sizePieces();
        O.audio.say(L(cur.ask));
      }

      function board() { return root.querySelector('.sb-board'); }

      function sizePieces() {
        var B = board().clientWidth;
        var ps = root.querySelectorAll('.sb-tray .sb-piece');
        for (var k = 0; k < ps.length; k++) {
          ps[k].style.width = (Number(ps[k].dataset.w) / 100 * B) + 'px';
          ps[k].style.height = (Number(ps[k].dataset.h) / 100 * B) + 'px';
        }
      }

      function slotFor(el, px, py) {
        var best = null, bestD = Infinity;
        var ss = root.querySelectorAll('.sb-slot:not(.filled)');
        for (var k = 0; k < ss.length; k++) {
          if (ss[k].dataset.shape !== el.dataset.shape) continue;
          var r = ss[k].getBoundingClientRect();
          var d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2));
          var tol = Math.max(r.width, r.height) * 0.6 + 24;
          if (d < tol && d < bestD) { best = ss[k]; bestD = d; }
        }
        return best;
      }

      function fill(el, slot) {
        var s = cur.slots[Number(slot.dataset.k)];
        slot.classList.add('filled');
        slot.innerHTML = shapeSVG(s.shape, s.color);
        el.remove();
        filled++;
        O.feedback.drop();
        O.animate(slot, 'got');
        if (filled >= cur.slots.length) done();
      }

      function done() {
        var pic = root.querySelector('.sb-pic');
        O.animate(pic, 'anim-' + (cur.anim || 'bounce'));
        O.feedback.chime();
        sh.lumi('dance');
        sh.progress(i + 1);
        var loose = root.querySelectorAll('.sb-piece');
        for (var k = 0; k < loose.length; k++) loose[k].classList.add('locked');
        O.audio.playSeq([praise(), { say: L(cur.after), lang: lang() }]).then(function () { return delay(500); })
          .then(function () { if (alive) { i++; next(); } });
      }

      function bind() {
        off = dragger(root, '.sb-piece', {
          start: function (el) {
            if (selected) selected.classList.remove('selected');
            selected = null;
            var r = el.getBoundingClientRect();
            el.classList.add('dragging');
            el.style.position = 'fixed';
            el.style.left = r.left + 'px'; el.style.top = r.top + 'px';
            el.style.zIndex = ++z;
          },
          move: function (el, x, y) { el.style.left = x + 'px'; el.style.top = y + 'px'; },
          drop: function (el, px, py) {
            el.classList.remove('dragging');
            var r = el.getBoundingClientRect();
            var slot = slotFor(el, r.left + r.width / 2, r.top + r.height / 2);
            if (slot) { fill(el, slot); return; }
            var b = board().getBoundingClientRect();
            if (px > b.left && px < b.right && py > b.top && py < b.bottom) {
              // Free placement on the picture is allowed: no error, the piece stays where the child put it.
              var pic = root.querySelector('.sb-pic').getBoundingClientRect();
              el.style.position = 'absolute';
              el.style.left = (r.left - pic.left) + 'px'; el.style.top = (r.top - pic.top) + 'px';
              root.querySelector('.sb-pic').appendChild(el);
              el.classList.add('free');
              O.feedback.tap();
            } else {
              el.style.position = ''; el.style.left = ''; el.style.top = '';
              el.classList.remove('free');
              root.querySelector('.sb-tray').appendChild(el);
            }
          },
          tap: function (el) {
            if (selected === el) { el.classList.remove('selected'); selected = null; return; }
            if (selected) selected.classList.remove('selected');
            selected = el;
            el.classList.add('selected');
            O.feedback.tap();
          }
        });
      }

      function hint() {
        var slot = root.querySelector('.sb-slot:not(.filled)');
        if (!slot) return;
        var piece = root.querySelector('.sb-piece[data-shape="' + slot.dataset.shape + '"]');
        O.animate(slot, 'hint');
        if (piece) O.animate(piece, 'hint');
        O.audio.say(L(K.HINT));
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (onG) { onG(g.dataset.g); return; }
        if (g.dataset.g === 'replay' && cur) O.audio.say(L(cur.ask));
        if (g.dataset.g === 'hint' && cur) hint();
        if (g.dataset.g === 'slot' && selected) {
          if (selected.dataset.shape === g.dataset.shape && !g.classList.contains('filled')) { var s = selected; selected = null; fill(s, g); }
          else { O.animate(selected, 'wrong'); O.audio.say(L({ id: 'Bentuknya belum cocok. Coba yang lain, ya.', en: 'That shape does not fit there. Try another one.' })); }
        }
      }

      function onResize() { if (cur) sizePieces(); }

      root.addEventListener('click', onClick);
      window.addEventListener('resize', onResize);
      start();
      bind();
      return {
        destroy: function () {
          alive = false;
          root.removeEventListener('click', onClick);
          window.removeEventListener('resize', onResize);
          if (off) off();
          O.audio.stop();
        }
      };
    };
  }

  K.ENGINES.memory = memory;
  K.ENGINES.puzzle = puzzle;
  K.ENGINES.balloon = balloon;
  K.ENGINES.build = build;
})();
