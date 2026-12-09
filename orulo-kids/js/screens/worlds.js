/* World landing pages and the explore screen (cards → detail with narration, sound and animation). */
(function () {
  'use strict';
  var O = window.ORULOO;
  var t = function (k, v) { return O.i18n.t(k, v); };
  var label = function (o) { return O.i18n.label(o); };

  var chosenSub = {};     // worldId -> sub id ('all' by default)
  var openItem = null;    // item shown in the detail overlay
  var visible = [];       // items currently in the grid (for prev/next)

  function age() { var p = O.store.get().profile; return p ? p.age : '3-4'; }
  function themeStyle(w) { return '--tint:' + w.tint + ';--accent:' + w.color + ';--deep:' + w.deep + ';--accent-ink:' + w.ink; }

  // Captions and sound bubbles follow whatever the narrator is saying.
  O.audio.onCaption(function (text) {
    var el = document.getElementById('lumi-caption');
    if (el) el.textContent = text;
  });
  O.audio.onBubble(function (text) {
    var el = document.getElementById('sound-bubble');
    if (!el) return;
    el.textContent = text;
    O.animate(el, 'show');
  });

  /* ---------- world landing ---------- */

  O.router.register('world', {
    guard: function (id) { var w = O.findWorld(id); return !!(w && w.unlocked && O.learning.world(id)); },
    fallback: 'map',
    render: function (id) {
      var w = O.findWorld(id);
      var count = O.learning.items(id, { age: age() }).length;
      var games = O.games.forWorld(id).filter(function (g) { return !g.ages || g.ages.indexOf(age()) >= 0; });
      var badges = O.store.get().badges;
      var hero = w.hero.map(function (a, i) { return '<span class="hero-art h' + i + '">' + O.art.svg(a) + '</span>'; }).join('');
      var acts = games.map(function (g) {
        var done = badges.indexOf('act_' + g.id) >= 0;
        return '<button class="act-card" data-go="game" data-id="' + g.id + '">' +
          '<span class="act-art">' + O.art.svg(g.icon) + '</span>' +
          '<span class="act-title">' + O.esc(label(g.title)) + '</span>' +
          (done ? '<span class="act-done" aria-label="' + O.esc(t('done')) + '">' + O.icons.svg('star', '22px') + '</span>' : '') +
        '</button>';
      }).join('');

      return '<div class="scene world-scene" style="' + themeStyle(w) + '">' +
        '<header class="topbar">' + O.backButton('map') + '<h2 class="title title-sm">' + O.esc(label(w.name)) + '</h2>' + O.starsPill() + '</header>' +
        '<section class="world-hero">' + hero + O.ui.assistant(t('worldHello', { world: label(w.name) })) + '</section>' +
        '<button class="explore-card" data-go="explore" data-id="' + id + '">' +
          '<span class="explore-icon">' + O.icons.svg('explore', '40px') + '</span>' +
          '<span class="explore-text"><b>' + t('explore') + '</b><small>' + t('exploreCount', { n: count }) + '</small></span>' +
          '<span class="explore-go">' + O.icons.svg('play', '30px') + '</span>' +
        '</button>' +
        (acts ? '<h3 class="section-title">' + t('letsPlay') + '</h3><div class="act-grid">' + acts + '</div>' : '') +
      '</div>';
    },
    enter: function (id) {
      var w = O.findWorld(id);
      O.store.get().lastWorld = id;
      O.store.save();
      O.feedback.speak(t('worldHello', { world: label(w.name) }));
    },
    leave: function () { O.audio.stop(); }
  });

  /* ---------- explore ---------- */

  function itemsFor(id) {
    var sub = chosenSub[id] || 'all';
    return O.learning.items(id, { age: age(), sub: sub === 'all' ? null : sub });
  }

  function host() { return document.getElementById('detail-host'); }

  function play(item) {
    var overlay = host();
    var artEl = overlay && overlay.querySelector('.detail-art');
    if (artEl) O.animate(artEl, 'anim-' + item.anim);
    var objs = overlay ? overlay.querySelectorAll('.count-obj') : [];
    for (var i = 0; i < objs.length; i++) objs[i].classList.remove('lit');
    return O.ui.narrate(item, {
      onLine: function (line) {
        if (line.hl && overlay) {
          var el = overlay.querySelector('.count-obj[data-n="' + line.hl + '"]');
          if (el) el.classList.add('lit');
        }
      }
    });
  }

  function open(item) {
    if (!item) return;
    openItem = item;
    host().innerHTML = O.ui.detail(item);
    O.feedback.pop();
    if (O.store.awardBadge('explore_' + item.world)) {
      O.updateStars();
      O.feedback.toast(t('starEarned'));
    }
    play(item);
  }

  function close() {
    O.audio.stop();
    openItem = null;
    var h = host();
    if (h) h.innerHTML = '';
  }

  function step(dir) {
    if (!openItem) return;
    var i = visible.indexOf(openItem);
    var next = visible[(i + dir + visible.length) % visible.length];
    open(next);
  }

  // Swipe left/right on the detail card to move between objects.
  var swipe = null;
  document.addEventListener('pointerdown', function (e) {
    if (!openItem || !e.target.closest('.detail-card')) return;
    swipe = { x: e.clientX, y: e.clientY };
  });
  document.addEventListener('pointerup', function (e) {
    if (!swipe || !openItem) { swipe = null; return; }
    var dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  });
  document.addEventListener('keydown', function (e) {
    if (!openItem) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });

  O.router.register('explore', {
    guard: function (id) { return !!O.learning.world(id) && !!O.findWorld(id); },
    fallback: 'map',
    render: function (id) {
      var w = O.findWorld(id);
      var subs = O.learning.subs(id, age());
      var sub = chosenSub[id] || 'all';
      visible = itemsFor(id);
      var cats = subs.length > 1
        ? '<div class="cat-row" role="tablist">' +
            O.ui.categoryCard({ id: 'all', name: { id: 'Semua', en: 'All' }, art: w.hero[0] }, sub === 'all') +
            subs.map(function (s) { return O.ui.categoryCard(s, sub === s.id); }).join('') +
          '</div>'
        : '';
      return '<div class="scene world-scene explore-scene age-' + age().replace('-', '') + '" style="' + themeStyle(w) + '">' +
        '<header class="topbar">' + O.backButton('world', id) + '<h2 class="title title-sm">' + O.esc(label(w.name)) + '</h2>' + O.starsPill() + '</header>' +
        O.ui.assistant(t('tapToHear'), 'compact') +
        cats + O.ui.grid(visible) +
        '<div id="detail-host"></div>' +
      '</div>';
    },
    leave: function () { close(); },
    actions: {
      'pick-sub': function (el, id) {
        chosenSub[id] = el.dataset.id;
        O.feedback.tap();
        O.router.go('explore', id);
      },
      'open-item': function (el, id) {
        var card = el.querySelector('.anim-target');
        if (card) O.animate(card, 'anim-bounce');
        open(O.learning.item(id, el.dataset.id));
      },
      'close-item': close,
      'prev-item': function () { step(-1); },
      'next-item': function () { step(1); },
      'tap-art': function () { if (openItem) play(openItem); },
      'replay-item': function () { if (openItem) play(openItem); },
      'say-example': function (el) {
        if (!openItem) return;
        var ex = openItem.examples[Number(el.dataset.i)];
        var target = el.querySelector('.anim-target');
        if (target) O.animate(target, 'anim-bounce');
        var lang = O.i18n.lang();
        var steps = [{ say: O.learning.world(openItem.world).exampleLabel(openItem, ex, lang), lang: lang }];
        if (O.store.get().bilingual) {
          var other = lang === 'en' ? 'id' : 'en';
          steps.push({ say: O.learning.world(openItem.world).exampleLabel(openItem, ex, other), lang: other });
        }
        O.audio.playSeq(steps);
      },
      'say-word': function (el) {
        if (!openItem) return;
        var a = el.querySelector('.word-art');
        if (a) O.animate(a, 'anim-bounce');
        var steps = [{ say: openItem.word.id, lang: 'id', key: openItem.key + '_word_id' }];
        if (O.i18n.lang() === 'en' || O.store.get().bilingual) steps.push({ say: openItem.word.en, lang: 'en', key: openItem.key + '_word_en' });
        O.audio.playSeq(steps);
      }
    }
  });
})();
