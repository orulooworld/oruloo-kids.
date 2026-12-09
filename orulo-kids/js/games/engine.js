/*
 * Activity engines. Each engine turns a small data-driven definition into a playable game
 * that plugs into the game registry (js/core/games.js).
 *
 *   ORULOO.activity({ id, world, title, icon, ages, engine: 'quiz'|'drag'|'order'|'trace', round(ctx), rounds })
 *
 * ctx passed to round(): { age, level (0|1|2), n (options for this age), lang, say(obj), items(opts), ... }
 * Engines never punish: wrong answers get a gentle wobble and "Ayo coba lagi!", and every game ends
 * with a celebration regardless of how many tries it took.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var LEVEL = { '1-2': 0, '3-4': 1, '4-5': 2 };

  function lang() { return O.i18n.lang(); }
  function L(obj) { return typeof obj === 'string' ? obj : (obj[lang()] || obj.id); }
  function art(id, cls) { return O.art.svg(id, cls); }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, O.fast ? 30 : ms); }); }

  var PRAISE = {
    id: ['Hebat sekali!', 'Wah, kamu pintar!', 'Yeay, berhasil!', 'Kamu luar biasa!', 'Pintar!'],
    en: ['Great job!', 'Wow, you are clever!', 'Yay, you did it!', 'You are amazing!', 'Well done!']
  };
  var RETRY = { id: ['Kita coba lagi, yuk!', 'Ayo coba lagi!', 'Hampir! Coba lagi ya.'], en: ['Let\'s try again!', 'Almost! Try again.', 'Have another go!'] };
  var HINT = { id: 'Lihat yang bersinar, ya!', en: 'Look at the one that is glowing!' };

  /** Default difficulty: the parent's setting, or the child's age group when set to "auto". */
  function defaultLevel() {
    var s = O.store.get();
    if (s.difficulty !== undefined && s.difficulty !== 'auto') return Number(s.difficulty);
    var age = s.profile ? s.profile.age : '3-4';
    return LEVEL[age] !== undefined ? LEVEL[age] : 1;
  }

  function makeCtx(game) {
    var p = O.store.get().profile;
    var age = p ? p.age : '3-4';
    var level = game.level !== undefined ? game.level : defaultLevel();
    return {
      age: age,
      level: level,
      n: [2, 3, 4, 4][level],
      lang: lang(),
      L: L,
      art: art,
      items: function (opts) { opts = opts || {}; opts.age = opts.age || age; return O.learning.items(opts.world || game.world, opts); },
      sample: O.sample,
      shuffle: O.shuffle,
      pick: O.pick,
      by: function (list, n, exclude) { return O.sample(list.filter(function (x) { return exclude.indexOf(x) < 0; }), n); },
      name: function (item) { return item.name[lang()].toLowerCase(); }
    };
  }

  /* ---------- shared shell: prompt bar, stage, finish screen ---------- */

  function shell(root, total, game) {
    var dots = '';
    for (var i = 0; i < total; i++) dots += '<span class="pdot" data-i="' + i + '"></span>';
    root.innerHTML =
      '<div class="g-top">' + O.ui.assistant('', 'g-assist') +
        '<button class="audio-btn" data-g="replay" aria-label="' + O.esc(O.i18n.t('listenAgain')) + '">' + O.icons.svg('speaker', '30px') + '</button>' +
        (game && game.library ? '<button class="hint-btn" data-g="hint" aria-label="' + O.esc(O.i18n.t('hint')) + '">' + O.icons.svg('bulb', '30px') + '</button>' : '') +
      '</div>' +
      '<div class="g-progress" aria-hidden="true">' + dots + '</div>' +
      '<div class="g-stage"></div>';
    return {
      stage: root.querySelector('.g-stage'),
      progress: function (i) {
        var ds = root.querySelectorAll('.pdot');
        for (var k = 0; k < ds.length; k++) ds[k].classList.toggle('on', k < i);
      },
      lumi: function (cls) { var el = root.querySelector('.g-assist .lumi'); if (el) O.animate(el, cls); }
    };
  }

  function finish(root, game, api, restart) {
    if (game.library) {
      // One star per difficulty level, the first time it is finished (no rewards for replaying fast).
      api.award('game_' + game.id + '_' + game.level);
      var s = O.store.get();
      var pr = s.progress[game.id] = s.progress[game.id] || { plays: 0, levels: [] };
      pr.plays += 1;
      pr.last = new Date().toISOString();
      if (pr.levels.indexOf(game.level) < 0) pr.levels.push(game.level);
      O.store.save();
    } else {
      api.award('act_' + game.id);
    }
    O.feedback.fanfare();
    var stars = '';
    for (var i = 0; i < 3; i++) stars += '<span class="big-star s' + i + '">' + O.icons.svg('star', '56px') + '</span>';
    root.innerHTML =
      '<div class="g-finish">' +
        '<div class="confetti" aria-hidden="true">' + new Array(14).join('<i></i>') + '</div>' +
        O.lumi('big dance') +
        '<div class="star-row">' + stars + '</div>' +
        '<h2 class="title">' + O.esc(L(PRAISE)[0]) + '</h2>' +
        '<p class="lead">' + O.esc(O.i18n.t('gameDone')) + '</p>' +
        '<div class="actions">' +
          '<button class="btn-big primary" data-g="again">' + O.icons.svg('refresh', '28px') + '<span>' + O.esc(O.i18n.t('playAgain')) + '</span></button>' +
          '<button class="btn-big ghost" data-g="back"><span>' + O.esc(O.i18n.t(game.library ? 'backToGames' : 'backToWorld')) + '</span></button>' +
        '</div>' +
      '</div>';
    if (game.doneSay) O.audio.playSeq([{ say: L(PRAISE)[0], lang: lang() }, { say: L(game.doneSay), lang: lang() }]);
    else O.audio.say(L(PRAISE)[0] + ' ' + O.i18n.t('gameDone'));
    return function onG(action) {
      if (action === 'again') restart();
      if (action === 'back') api.back();
    };
  }

  function speakSteps(r, ctx) {
    var steps = [{ say: L(r.ask), lang: lang() }];
    (r.askExtra || []).forEach(function (s) { steps.push(s); });
    return steps;
  }

  /* ---------- QUIZ: one prompt, pick the right option ---------- */

  function quiz(def) {
    return function mount(root, api) {
      var ctx, total, i, cur, locked, sh, onG, alive = true, recent = [];

      function start() {
        ctx = makeCtx(def);
        ctx.recent = recent;
        total = def.rounds ? def.rounds[ctx.level] : [3, 5, 5][ctx.level];
        i = 0;
        sh = shell(root, total, def);
        onG = null;
        next();
      }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        recent.push(cur.answer);
        if (recent.length > 4) recent.shift();
        locked = false;
        var opts = cur.options.map(function (o) {
          return '<button class="opt ' + (cur.optionClass || '') + '" data-g="pick" data-id="' + O.esc(o.id) + '" aria-label="' + O.esc(o.aria || o.label || '') + '">' +
            '<span class="opt-art">' + (o.html || art(o.art, o.cls)) + '</span>' +
            (o.label ? '<span class="opt-label">' + O.esc(o.label) + '</span>' : '') +
          '</button>';
        }).join('');
        sh.stage.innerHTML =
          (cur.visual ? '<div class="q-visual ' + (cur.visualClass || '') + '">' + cur.visual + '</div>' : '') +
          '<div class="q-options n' + cur.options.length + '">' + opts + '</div>';
        if (O.debug) root.dataset.answer = cur.answer;
        O.audio.playSeq(speakSteps(cur, ctx));
      }

      function pick(el) {
        if (locked) return;
        var id = el.dataset.id;
        if (id === String(cur.answer)) {
          locked = true;
          el.classList.add('correct');
          if (cur.onCorrect) cur.onCorrect(root);
          O.feedback.chime();
          sh.lumi('dance');
          sh.progress(i + 1);
          var praise = O.pick(L(PRAISE));
          var steps = [{ say: praise, lang: lang() }];
          if (cur.after) steps.push({ say: L(cur.after), lang: lang() });
          if (cur.afterExtra) steps = steps.concat(cur.afterExtra);
          O.audio.playSeq(steps).then(function () { return delay(250); }).then(function () { if (alive) { i++; next(); } });
        } else {
          O.animate(el, 'wrong');
          O.feedback.retry();
          var retry = [{ say: O.pick(L(RETRY)) + (cur.hint ? ' ' + L(cur.hint) : ''), lang: lang() }];
          O.audio.playSeq(cur.onWrong ? retry.concat(cur.onWrong(root)) : retry);
        }
      }

      function hint() {
        var right = root.querySelector('.opt[data-id="' + String(cur.answer).replace(/"/g, '') + '"]');
        if (right) O.animate(right, 'hint');
        var steps = [{ say: L(HINT), lang: lang() }];
        O.audio.playSeq(cur.onWrong ? steps.concat(cur.onWrong(root)) : steps);
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        var a = g.dataset.g;
        if (onG) { onG(a); return; }
        if (a === 'pick') pick(g);
        if (a === 'replay' && cur) O.audio.playSeq(speakSteps(cur, ctx));
        if (a === 'hint' && cur && !locked) hint();
      }

      root.addEventListener('click', onClick);
      start();
      return { destroy: function () { alive = false; root.removeEventListener('click', onClick); O.audio.stop(); } };
    };
  }

  /* ---------- DRAG: drag (or tap, then tap a basket) items into the right basket ---------- */

  function drag(def) {
    return function mount(root, api) {
      var ctx, total, i, cur, sh, onG, alive = true, selected = null, placed, count, drag = null;

      function start() {
        ctx = makeCtx(def);
        total = def.rounds ? def.rounds[ctx.level] : [2, 3, 3][ctx.level];
        i = 0;
        sh = shell(root, total, def);
        onG = null;
        next();
      }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        placed = 0;
        count = 0;
        selected = null;
        var bins = cur.bins.map(function (b) {
          return '<div class="drop-bin' + (b.cls ? ' ' + b.cls : '') + '" data-bin="' + O.esc(b.id) + '" data-g="bin" role="button" tabindex="0" aria-label="' + O.esc(b.label || '') + '"' + (b.tint ? ' style="--bin:' + b.tint + '"' : '') + '>' +
            '<span class="bin-art">' + art(b.art) + '</span>' +
            (b.label ? '<span class="bin-label">' + O.esc(b.label) + '</span>' : '') +
            '<span class="bin-tray"></span>' +
            (cur.goal.type === 'count' && !cur.goal.silent ? '<span class="bin-count" id="bin-count">0</span>' : '') +
          '</div>';
        }).join('');
        var items = O.shuffle(cur.items).map(function (it, k) {
          return '<button class="drag-item" data-g="item" data-k="' + k + '" data-bin="' + O.esc(it.bin || '') + '" data-name="' + O.esc(it.name || '') + '" aria-label="' + O.esc(it.name || '') + '">' + art(it.art) + '</button>';
        }).join('');
        sh.stage.innerHTML = '<div class="drag-pile">' + items + '</div><div class="drop-row n' + cur.bins.length + '">' + bins + '</div>';
        O.audio.playSeq(speakSteps(cur, ctx));
      }

      function remaining() { return root.querySelectorAll('.drag-pile .drag-item').length; }

      function accept(itemEl, binEl) {
        var tray = binEl.querySelector('.bin-tray');
        itemEl.style.transform = '';
        itemEl.classList.remove('dragging', 'selected');
        itemEl.disabled = true;
        tray.appendChild(itemEl);
        O.animate(binEl, 'got');
        O.feedback.drop();
        placed++;
        var extra = cur.onAccept ? cur.onAccept(itemEl.dataset.name, binEl.dataset.bin, binEl) : null;
        if (cur.goal.type === 'count') {
          count++;
          var c = root.querySelector('#bin-count');
          if (c) c.textContent = count;
          if (!cur.goal.silent) O.audio.say(O.learning.cap(O.numberWord(count, lang())) + (count === cur.goal.n ? '!' : ''));
          else if (extra) O.audio.playSeq(extra);
          if (count >= cur.goal.n) return roundDone(extra && cur.goal.silent);
        } else {
          if (extra) O.audio.playSeq(extra);
          if (!remaining() || (cur.goal.type === 'pairs' && !root.querySelector('.drag-pile .drag-item:not([data-bin=""])'))) return roundDone(!!extra);
        }
      }

      function reject(itemEl, binEl) {
        itemEl.style.transform = '';
        itemEl.classList.remove('dragging', 'selected');
        O.animate(itemEl, 'wrong');
        if (binEl) O.animate(binEl, 'nope');
        O.feedback.retry();
        var hint = cur.hint ? L(cur.hint(itemEl.dataset.name, binEl && binEl.dataset.bin)) : '';
        O.audio.say(O.pick(L(RETRY)) + (hint ? ' ' + hint : ''));
      }

      function roundDone(keepVoice) {
        O.feedback.chime();
        sh.lumi('dance');
        sh.progress(i + 1);
        var pile = root.querySelectorAll('.drag-pile .drag-item');
        for (var k = 0; k < pile.length; k++) pile[k].disabled = true;
        var wait = keepVoice ? delay(O.fast ? 60 : 2600) : Promise.resolve();
        wait.then(function () { return O.audio.playSeq([{ wait: 350 }, { say: O.pick(L(PRAISE)), lang: lang() }]); })
          .then(function () { return delay(300); })
          .then(function () { if (alive) { i++; next(); } });
      }

      function hint() {
        var item = root.querySelector('.drag-pile .drag-item:not([data-bin=""]):not([disabled])');
        if (!item) return;
        var bin = root.querySelector('.drop-bin[data-bin="' + item.dataset.bin + '"]');
        O.animate(item, 'hint');
        if (bin) O.animate(bin, 'hint');
        O.audio.say(L(HINT));
      }

      function tryDrop(itemEl, binEl) {
        if (!binEl) { itemEl.style.transform = ''; itemEl.classList.remove('dragging'); return; }
        var want = itemEl.dataset.bin;
        if (want && want === binEl.dataset.bin) accept(itemEl, binEl);
        else reject(itemEl, binEl);
      }

      function binAt(x, y, itemEl) {
        itemEl.style.visibility = 'hidden';
        var el = document.elementFromPoint(x, y);
        itemEl.style.visibility = '';
        return el ? el.closest('.drop-bin') : null;
      }

      function onDown(e) {
        var it = e.target.closest('.drag-item');
        if (!it || it.disabled || !root.contains(it) || onG) return;
        e.preventDefault();
        drag = { el: it, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
        try { it.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      function onMove(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 8) return;
        drag.moved = true;
        drag.el.classList.add('dragging');
        drag.el.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.12)';
        var bins = root.querySelectorAll('.drop-bin');
        var over = binAt(e.clientX, e.clientY, drag.el);
        for (var k = 0; k < bins.length; k++) bins[k].classList.toggle('over', bins[k] === over);
      }
      function onUp(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var d = drag;
        drag = null;
        var bins = root.querySelectorAll('.drop-bin');
        for (var k = 0; k < bins.length; k++) bins[k].classList.remove('over');
        if (!d.moved) {
          // Tap to pick up, then tap a basket.
          if (selected && selected !== d.el) selected.classList.remove('selected');
          selected = d.el.classList.toggle('selected') ? d.el : null;
          O.feedback.tap();
          if (selected && d.el.dataset.name) O.audio.say(d.el.dataset.name);
          return;
        }
        tryDrop(d.el, binAt(e.clientX, e.clientY, d.el));
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        var a = g.dataset.g;
        if (onG) { onG(a); return; }
        if (a === 'replay' && cur) O.audio.playSeq(speakSteps(cur, ctx));
        if (a === 'hint' && cur) hint();
        if (a === 'bin' && selected) { var s = selected; selected = null; tryDrop(s, g); }
      }

      root.addEventListener('pointerdown', onDown);
      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerup', onUp);
      root.addEventListener('pointercancel', onUp);
      root.addEventListener('click', onClick);
      start();
      return {
        destroy: function () {
          alive = false;
          root.removeEventListener('pointerdown', onDown);
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerup', onUp);
          root.removeEventListener('pointercancel', onUp);
          root.removeEventListener('click', onClick);
          O.audio.stop();
        }
      };
    };
  }

  /* ---------- ORDER: tap tiles in the right order ---------- */

  function order(def) {
    return function mount(root, api) {
      var ctx, total, i, cur, sh, onG, alive = true, nextIdx;

      function start() {
        ctx = makeCtx(def);
        total = def.rounds ? def.rounds[ctx.level] : [2, 3, 3][ctx.level];
        i = 0;
        sh = shell(root, total, def);
        onG = null;
        next();
      }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        nextIdx = 0;
        var slots = cur.tiles.map(function (t, k) { return '<span class="slot" data-k="' + k + '"></span>'; }).join('');
        var tiles = O.shuffle(cur.tiles).map(function (t) {
          return '<button class="tile" data-g="tile" data-order="' + t.order + '" aria-label="' + O.esc(t.label) + '">' + art(t.art) + '</button>';
        }).join('');
        sh.stage.innerHTML = '<div class="slot-row">' + slots + '</div><div class="tile-row">' + tiles + '</div>';
        if (O.debug) root.dataset.answer = cur.tiles.map(function (t) { return t.order; }).join(',');
        O.audio.playSeq(speakSteps(cur, ctx));
      }

      function tap(el) {
        var want = cur.tiles[nextIdx];
        if (Number(el.dataset.order) === want.order) {
          var slot = root.querySelector('.slot[data-k="' + nextIdx + '"]');
          el.disabled = true;
          slot.appendChild(el);
          O.animate(slot, 'got');
          O.feedback.drop();
          nextIdx++;
          O.audio.say(want.say);
          if (nextIdx >= cur.tiles.length) {
            O.feedback.chime();
            sh.lumi('dance');
            sh.progress(i + 1);
            O.audio.playSeq([{ wait: 500 }, { say: O.pick(L(PRAISE)), lang: lang() }]).then(function () { return delay(300); })
              .then(function () { if (alive) { i++; next(); } });
          }
        } else {
          O.animate(el, 'wrong');
          O.feedback.retry();
          O.audio.say(L(cur.hint(want)));
        }
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (onG) { onG(g.dataset.g); return; }
        if (g.dataset.g === 'tile' && !g.disabled) tap(g);
        if (g.dataset.g === 'replay' && cur) O.audio.playSeq(speakSteps(cur, ctx));
      }

      root.addEventListener('click', onClick);
      start();
      return { destroy: function () { alive = false; root.removeEventListener('click', onClick); O.audio.stop(); } };
    };
  }

  /* ---------- TRACE: trace a big letter with a finger ---------- */

  function trace(def) {
    return function mount(root, api) {
      var ctx, total, i, cur, sh, onG, alive = true;
      var guide, ink, gctx, ictx, size, dpr, glyph = [], halo = null, drawing = false, last = null, checking = false;

      function start() {
        ctx = makeCtx(def);
        total = def.rounds ? def.rounds[ctx.level] : [2, 3, 3][ctx.level];
        i = 0;
        sh = shell(root, total, def);
        onG = null;
        next();
      }

      function font(px) { return '700 ' + px + 'px Fredoka, Nunito, ui-rounded, system-ui, sans-serif'; }

      function next() {
        if (!alive) return;
        if (i >= total) { onG = finish(root, def, api, start); return; }
        sh.progress(i);
        cur = def.round(ctx);
        sh.stage.innerHTML =
          '<div class="trace-wrap"><canvas class="trace-guide"></canvas><canvas class="trace-ink"></canvas><span class="trace-start"></span></div>' +
          '<div class="trace-tools">' +
            '<button class="round-btn" data-g="erase" aria-label="' + O.esc(O.i18n.t('erase')) + '">' + O.icons.svg('erase', '34px') + '</button>' +
          '</div>';
        guide = root.querySelector('.trace-guide');
        ink = root.querySelector('.trace-ink');
        layout();
        O.audio.playSeq(speakSteps(cur, ctx));
      }

      function layout() {
        var wrap = root.querySelector('.trace-wrap');
        var box = wrap.getBoundingClientRect();
        size = Math.max(200, Math.floor(Math.min(box.width, box.height)));
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        [guide, ink].forEach(function (c) {
          c.width = size * dpr; c.height = size * dpr;
          c.style.width = size + 'px'; c.style.height = size + 'px';
        });
        gctx = guide.getContext('2d');
        ictx = ink.getContext('2d');
        gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ictx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var fs = size * 0.82;
        gctx.clearRect(0, 0, size, size);
        gctx.font = font(fs);
        gctx.textAlign = 'center';
        gctx.textBaseline = 'middle';
        gctx.fillStyle = '#EFE7F7';
        gctx.fillText(cur.letter, size / 2, size * 0.54);
        gctx.setLineDash([size * 0.03, size * 0.025]);
        gctx.lineWidth = Math.max(2, size * 0.012);
        gctx.strokeStyle = '#B9A3E3';
        gctx.strokeText(cur.letter, size / 2, size * 0.54);

        // Glyph sample points (where the child should draw) and a wider halo (allowed area).
        var m = document.createElement('canvas');
        m.width = size; m.height = size;
        var mc = m.getContext('2d');
        mc.font = font(fs); mc.textAlign = 'center'; mc.textBaseline = 'middle';
        mc.fillStyle = '#000';
        mc.fillText(cur.letter, size / 2, size * 0.54);
        var data = mc.getImageData(0, 0, size, size).data;
        var stepPx = Math.max(4, Math.round(size / 60));
        glyph = [];
        for (var y = 0; y < size; y += stepPx) for (var x = 0; x < size; x += stepPx) {
          if (data[(y * size + x) * 4 + 3] > 128) glyph.push([x, y]);
        }
        mc.lineWidth = size * 0.14; mc.strokeStyle = '#000'; mc.lineJoin = 'round';
        mc.strokeText(cur.letter, size / 2, size * 0.54);
        halo = mc.getImageData(0, 0, size, size).data;

        // Starting hint: the topmost-left point of the letter.
        var first = glyph.slice().sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; })[0];
        var dot = root.querySelector('.trace-start');
        if (first && dot) { dot.style.left = first[0] + 'px'; dot.style.top = first[1] + 'px'; }
        if (O.debug) root.__traceGlyph = glyph;
      }

      function pt(e) {
        var r = ink.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      }
      function onDown(e) {
        if (!ink || e.target !== ink || onG || checking) return;
        e.preventDefault();
        drawing = true;
        try { ink.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        last = pt(e);
        var dot = root.querySelector('.trace-start');
        if (dot) dot.classList.add('hide');
        line(last, last);
      }
      function onMove(e) {
        if (!drawing) return;
        var p = pt(e);
        line(last, p);
        last = p;
      }
      function onUp() {
        if (!drawing) return;
        drawing = false;
        check();
      }
      function line(a, b) {
        ictx.strokeStyle = '#E8897B';
        ictx.lineWidth = size * 0.09;
        ictx.lineCap = 'round';
        ictx.lineJoin = 'round';
        ictx.beginPath();
        ictx.moveTo(a[0], a[1]);
        ictx.lineTo(b[0], b[1]);
        ictx.stroke();
      }

      function check() {
        var d = ictx.getImageData(0, 0, size * dpr, size * dpr).data;
        var W = size * dpr;
        function inkAt(x, y) { return d[(Math.round(y * dpr) * W + Math.round(x * dpr)) * 4 + 3] > 40; }
        var covered = 0;
        glyph.forEach(function (p) { if (inkAt(p[0], p[1])) covered++; });
        var stepPx = Math.max(4, Math.round(size / 60));
        var inkPts = 0, inside = 0;
        for (var y = 0; y < size; y += stepPx) for (var x = 0; x < size; x += stepPx) {
          if (inkAt(x, y)) { inkPts++; if (halo[(y * size + x) * 4 + 3] > 0) inside++; }
        }
        var coverage = glyph.length ? covered / glyph.length : 0;
        var neat = inkPts ? inside / inkPts : 0;
        if (O.debug) root.dataset.trace = coverage.toFixed(2) + ',' + neat.toFixed(2);
        if (coverage >= 0.6 && neat >= 0.7) {
          checking = true;
          O.feedback.chime();
          sh.lumi('dance');
          sh.progress(i + 1);
          ink.classList.add('done');
          O.audio.playSeq([{ say: O.pick(L(PRAISE)), lang: lang() }, { say: L(cur.after), lang: lang() }])
            .then(function () { return delay(300); })
            .then(function () { checking = false; if (alive) { i++; next(); } });
        } else if (neat < 0.5 && inkPts > 20) {
          O.audio.say(L(cur.hint));
        }
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (onG) { onG(g.dataset.g); return; }
        if (g.dataset.g === 'erase' && ictx) { ictx.clearRect(0, 0, size, size); O.feedback.tap(); }
        if (g.dataset.g === 'replay' && cur) O.audio.playSeq(speakSteps(cur, ctx));
      }

      root.addEventListener('pointerdown', onDown);
      root.addEventListener('pointermove', onMove);
      root.addEventListener('pointerup', onUp);
      root.addEventListener('pointercancel', onUp);
      root.addEventListener('click', onClick);
      start();
      return {
        destroy: function () {
          alive = false;
          root.removeEventListener('pointerdown', onDown);
          root.removeEventListener('pointermove', onMove);
          root.removeEventListener('pointerup', onUp);
          root.removeEventListener('pointercancel', onUp);
          root.removeEventListener('click', onClick);
          O.audio.stop();
        }
      };
    };
  }

  var ENGINES = { quiz: quiz, drag: drag, order: order, trace: trace };
  var LEVEL_NAMES = [{ id: 'Mudah', en: 'Easy' }, { id: 'Sedang', en: 'Medium' }, { id: 'Sulit', en: 'Hard' }, { id: 'Tantangan', en: 'Challenge' }];

  /*
   * Library games (Phase 3) get a start screen (GameInstruction + DifficultySelector) before play.
   * States: start -> playing -> feedback (per answer) -> completion -> restart / exit.
   */
  function libraryMount(def) {
    return function mount(root, api) {
      var inst = null;
      var levels = def.levels || LEVEL_NAMES.slice(0, 3);
      var chosen = Math.min(defaultLevel(), levels.length - 1);
      var badges = O.store.get().badges;

      function render() {
        var chips = levels.map(function (lv, k) {
          var done = badges.indexOf('game_' + def.id + '_' + k) >= 0;
          return '<button class="diff-chip' + (k === chosen ? ' on' : '') + '" data-g="level" data-l="' + k + '" aria-pressed="' + (k === chosen) + '">' +
            O.esc(L(lv)) + (done ? ' ' + O.icons.svg('star', '18px') : '') + '</button>';
        }).join('');
        root.innerHTML =
          '<div class="g-start">' +
            '<div class="start-art anim-target">' + O.art.svg(def.icon) + '</div>' +
            '<h2 class="title">' + O.esc(L(def.title)) + '</h2>' +
            '<p class="lead">' + O.esc(L(def.desc)) + '</p>' +
            '<div class="diff-select" role="group" aria-label="' + O.esc(O.i18n.t('difficulty')) + '">' + chips + '</div>' +
            '<button class="btn-big primary start-btn" data-g="start">' + O.icons.svg('play', '30px') + '<span>' + O.esc(O.i18n.t('start')) + '</span></button>' +
          '</div>';
        var a = root.querySelector('.start-art');
        if (a) O.animate(a, 'anim-bounce');
      }

      function onClick(e) {
        var g = e.target.closest('[data-g]');
        if (!g || !root.contains(g)) return;
        if (g.dataset.g === 'level') { chosen = Number(g.dataset.l); O.feedback.tap(); render(); }
        if (g.dataset.g === 'start') {
          root.removeEventListener('click', onClick);
          O.feedback.pop();
          var game = Object.assign({}, def, { level: chosen });
          inst = ENGINES[def.engine](game)(root, api);
        }
      }

      root.addEventListener('click', onClick);
      render();
      O.audio.say(L(def.title) + '. ' + L(def.desc));
      return {
        destroy: function () {
          root.removeEventListener('click', onClick);
          if (inst && inst.destroy) inst.destroy();
          O.audio.stop();
        }
      };
    };
  }

  O.activity = function (def) {
    def.ages = def.ages || ['1-2', '3-4', '4-5'];
    def.mount = def.library ? libraryMount(def) : ENGINES[def.engine](def);
    return O.games.register(def);
  };

  // Shared building blocks for additional engines (js/games/engine-extra.js).
  O.engineKit = {
    ENGINES: ENGINES, LEVEL_NAMES: LEVEL_NAMES, PRAISE: PRAISE, RETRY: RETRY, HINT: HINT,
    makeCtx: makeCtx, shell: shell, finish: finish, speakSteps: speakSteps, L: L, lang: lang, art: art, delay: delay,
    defaultLevel: defaultLevel
  };
})();
