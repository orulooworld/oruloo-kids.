/* Play area: home (Lumi + world doors), world map and the generic game host. World pages: js/screens/worlds.js */
(function () {
  'use strict';
  var O = window.ORULOO;
  var t = O.i18n.t;
  var label = O.i18n.label;

  var MAP_POSITIONS = [[16, 14], [50, 14], [84, 14], [84, 50], [50, 50], [16, 50], [50, 86]];

  function starsPill() { return O.starsPill(); }

  function doorIcon(w) {
    return O.icons.svg(w.icon, '44px');
  }

  function openWorldOrSay(w, el) {
    if (w.unlocked) { O.router.go('world', w.id); return; }
    O.animate(el, 'nudge');
    O.feedback.tap();
    O.feedback.speak(t('lockedSay'));
    O.feedback.toast(t('comingSoon'));
  }

  /* ---------- home ---------- */

  O.router.register('home', {
    guard: function () { return !!O.store.get().profile; },
    fallback: 'welcome',
    render: function () {
      var s = O.store.get();
      var p = s.profile;
      var doors = O.worlds.map(function (w) {
        return '<button class="door-btn" data-act="door" data-id="' + w.id + '" aria-label="' + O.esc(label(w.name)) + '"' +
          ' style="--c:' + w.color + ';--ink:' + w.ink + '">' +
          '<span class="door-s' + (w.unlocked ? '' : ' locked') + '">' + doorIcon(w) +
            (w.unlocked ? '' : '<span class="lock-badge">' + O.icons.svg('lock', '18px') + '</span>') +
          '</span></button>';
      }).join('');
      return '<div class="scene scene-home">' +
        '<header class="topbar">' + starsPill() +
          '<img class="logo-img tiny" src="assets/logo-oruloo.png" alt="oruloo world">' +
          '<button class="parent-btn" data-go="gate">' + O.icons.svg('lock', '20px') + '<span>' + t('parentArea') + '</span></button>' +
        '</header>' +
        '<div class="home-main">' +
          '<h2 class="greet">' + t('homeGreeting', { name: O.esc(p.name) }) + '</h2>' +
          '<div class="stage">' + O.lumi('big') +
            '<span class="spark s1"></span><span class="spark s2"></span><span class="spark s3"></span>' +
          '</div>' +
          '<div class="doors-row" aria-label="' + O.esc(t('mapTitle')) + '">' + doors + '</div>' +
        '</div>' +
        '<div class="home-actions">' +
          '<button class="btn-big primary" data-go="games">' + O.icons.svg('play', '30px') + '<span>' + t('play') + '</span></button>' +
          '<button class="btn-big map-btn" data-go="map">' + O.icons.svg('explore', '30px') + '<span>' + t('worldMap') + '</span></button>' +
          '<button class="round-btn" data-act="continue" aria-label="' + t('continue') + '">' + O.icons.svg('refresh', '36px') + '</button>' +
        '</div>' +
      '</div>';
    },
    enter: function () { O.feedback.speak(t('homeGreeting', { name: O.store.get().profile.name })); },
    actions: {
      door: function (el) { openWorldOrSay(O.findWorld(el.dataset.id), el); },
      continue: function () {
        var w = O.findWorld(O.store.get().lastWorld);
        if (w && w.unlocked) O.router.go('world', w.id);
        else O.router.go('map');
      }
    }
  });

  /* ---------- map ---------- */

  O.router.register('map', {
    render: function () {
      var doors = O.worlds.map(function (w, i) {
        var pos = MAP_POSITIONS[i];
        return '<button class="map-door" data-act="door" data-id="' + w.id + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%;--c:' + w.color + ';--ink:' + w.ink + '"' +
          ' aria-label="' + O.esc(label(w.name)) + '">' +
          '<span class="door-s' + (w.unlocked ? '' : ' locked') + '">' + doorIcon(w) +
            '<span class="door-num">' + (i + 1) + '</span>' +
            (w.unlocked ? '' : '<span class="lock-badge">' + O.icons.svg('lock', '18px') + '</span>') +
          '</span>' +
          '<span class="door-label">' + O.esc(label(w.name)) + '</span>' +
        '</button>';
      }).join('');
      return '<div class="scene scene-map">' +
        '<header class="topbar">' + O.backButton('home') + '<h2 class="title title-sm">' + t('mapTitle') + '</h2><span class="spacer"></span></header>' +
        '<p class="lead center">' + t('mapHint') + '</p>' +
        '<div class="map-stage">' +
          '<svg class="trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
            '<path d="M16 14 L84 14 L84 50 L16 50 L16 86 L50 86" /></svg>' +
          doors +
        '</div>' +
      '</div>';
    },
    enter: function () { O.feedback.speak(t('mapTitle')); },
    actions: {
      door: function (el) { openWorldOrSay(O.findWorld(el.dataset.id), el); }
    }
  });

  /* ---------- game host: mounts a registered game module ---------- */

  var activeGame = null;

  O.router.register('game', {
    guard: function (id) { return !!O.games.get(id); },
    fallback: 'map',
    render: function (id) {
      var g = O.games.get(id);
      var w = g.library ? O.LIBRARY_THEME : O.findWorld(g.world);
      var back = g.library ? O.backButton('games') : O.backButton('world', g.world);
      return '<div class="scene world-scene game-scene" style="--tint:' + w.tint + ';--accent:' + w.color + ';--deep:' + w.deep + '">' +
        '<header class="topbar">' + back + '<h2 class="title title-sm">' + O.esc(label(g.title)) + '</h2>' + starsPill() + '</header>' +
        '<div id="game-root" class="game-root"></div>' +
      '</div>';
    },
    enter: function (id) {
      var g = O.games.get(id);
      var api = {
        back: function () { if (g.library) O.router.go('games'); else O.router.go('world', g.world); },
        award: function (badge) {
          if (O.store.awardBadge(badge)) { O.updateStars(); O.feedback.toast(t('starEarned')); return true; }
          return false;
        },
        game: g,
        audio: O.audio,
        feedback: O.feedback,
        lumi: O.lumi,
        t: t,
        label: label,
        pick: O.pick
      };
      activeGame = g.mount(document.getElementById('game-root'), api) || null;
    },
    leave: function () {
      O.audio.stop();
      if (activeGame && typeof activeGame.destroy === 'function') activeGame.destroy();
      activeGame = null;
    }
  });
})();
