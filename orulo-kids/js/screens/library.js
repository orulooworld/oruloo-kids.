/* "AYO BERMAIN!" — the Mini Games Library page. Games are grouped in six categories. */
(function () {
  'use strict';
  var O = window.ORULOO;
  var t = function (k, v) { return O.i18n.t(k, v); };
  var label = function (o) { return O.i18n.label(o); };

  function ageText(g) {
    var a = g.ages || ['1-2', '3-4', '4-5'];
    return t('ageRange', { a: a[0].split('-')[0] + '–' + a[a.length - 1].split('-')[1] });
  }

  function card(g, cat) {
    var levels = g.levels || O.engineKit.LEVEL_NAMES.slice(0, 3);
    var badges = O.store.get().badges;
    var done = levels.filter(function (lv, k) { return badges.indexOf('game_' + g.id + '_' + k) >= 0; }).length;
    var dots = levels.map(function (lv, k) { return '<i class="' + (badges.indexOf('game_' + g.id + '_' + k) >= 0 ? 'on' : '') + '"></i>'; }).join('');
    return '<button class="gcard" data-go="game" data-id="' + g.id + '" style="--c:' + cat.color + '" aria-label="' + O.esc(label(g.title)) + '">' +
      '<span class="gcard-art anim-target">' + O.art.svg(g.icon) + '</span>' +
      '<span class="gcard-body">' +
        '<span class="gcard-title">' + O.esc(label(g.title)) + '</span>' +
        '<span class="gcard-desc">' + O.esc(label(g.desc)) + '</span>' +
        '<span class="gcard-meta"><span class="pill">' + O.esc(ageText(g)) + '</span>' +
          '<span class="pill diff" title="' + O.esc(t('levelsDone', { n: done, t: levels.length })) + '">' +
            O.esc(label(levels[0])) + ' – ' + O.esc(label(levels[levels.length - 1])) + ' <span class="ldots">' + dots + '</span></span></span>' +
      '</span>' +
      '<span class="gcard-play">' + O.icons.svg('play', '26px') + '<span>' + O.esc(t('playGame')) + '</span></span>' +
    '</button>';
  }

  O.router.register('games', {
    guard: function () { return !!O.store.get().profile; },
    fallback: 'welcome',
    render: function () {
      var chips = O.GAME_CATEGORIES.map(function (c) {
        return '<button class="cat-card" data-act="jump" data-id="' + c.id + '" style="--c:' + c.color + '"><span class="cat-art">' + O.art.svg(c.icon) + '</span>' +
          '<span class="cat-name">' + O.esc(label(c.name)) + '</span></button>';
      }).join('');
      var sections = O.GAME_CATEGORIES.map(function (c, ci) {
        var gs = O.games.all().filter(function (g) { return g.library && g.category === c.id; });
        if (!gs.length) return '';
        return '<section class="gsection" id="cat-' + c.id + '">' +
          '<h3 class="gsection-title" style="--c:' + c.color + '"><span class="badge-letter">' + 'ABCDEF'.charAt(ci) + '</span>' + O.esc(label(c.name)) + '</h3>' +
          '<div class="gcard-grid">' + gs.map(function (g) { return card(g, c); }).join('') + '</div></section>';
      }).join('');
      var th = O.LIBRARY_THEME;
      return '<div class="scene world-scene games-scene" style="--tint:' + th.tint + ';--accent:' + th.color + ';--deep:' + th.deep + ';--accent-ink:#fff">' +
        '<header class="topbar">' + O.backButton('home') + '<h2 class="title title-sm games-title">' + t('gamesTitle') + '</h2>' + O.starsPill() + '</header>' +
        '<section class="games-hero">' +
          '<span class="float-b b1">' + O.art.svg('balloon:#F2A0B8') + '</span>' +
          '<span class="float-b b2">' + O.art.svg('balloon:#8DB5A5') + '</span>' +
          '<span class="float-b b3">' + O.art.svg('obj_star') + '</span>' +
          O.ui.assistant(t('gamesHello')) +
        '</section>' +
        '<div class="cat-row">' + chips + '</div>' +
        sections +
      '</div>';
    },
    enter: function () { O.feedback.speak(t('gamesHello')); },
    leave: function () { O.audio.stop(); },
    actions: {
      jump: function (el) {
        var sec = document.getElementById('cat-' + el.dataset.id);
        O.feedback.tap();
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });
})();
