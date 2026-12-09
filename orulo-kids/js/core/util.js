/* Small shared helpers used by screens and games. */
(function () {
  'use strict';
  var O = window.ORULOO;

  O.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  O.pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

  O.findWorld = function (id) {
    return O.worlds.filter(function (w) { return w.id === id; })[0] || null;
  };

  O.findAvatar = function (id) {
    return O.avatars.filter(function (a) { return a.id === id; })[0] || O.avatars[0];
  };

  O.avatarHTML = function (id, name, cls) {
    var a = O.findAvatar(id);
    var initial = O.esc(((name || '').trim().charAt(0) || '?').toUpperCase());
    return '<div class="avatar ' + (cls || '') + '" style="background:' + a.color + ';color:' + a.ink + '">' + initial + '</div>';
  };

  O.updateStars = function () {
    var el = document.getElementById('star-count');
    if (el) el.textContent = O.store.get().stars;
  };

  O.starsPill = function () {
    return '<div class="stars" aria-live="polite">' + O.icons.svg('star', '26px') +
      '<span id="star-count">' + O.store.get().stars + '</span></div>';
  };

  /** Human label for a badge id (explore_<world>, act_<game>, or a fixed badge). */
  O.badgeLabel = function (b) {
    if (b.indexOf('explore_') === 0) {
      var w = O.findWorld(b.slice(8));
      return w ? O.i18n.t('badgeExplore', { world: O.i18n.label(w.name) }) : b;
    }
    if (b.indexOf('game_') === 0) {
      var m = /^game_(.+)_(\d)$/.exec(b);
      var gg = m && O.games && O.games.get(m[1]);
      if (gg) return O.i18n.label(gg.title) + ' · ' + O.i18n.label((gg.levels || O.engineKit.LEVEL_NAMES)[Number(m[2])]);
    }
    if (b.indexOf('act_') === 0) {
      var g = O.games && O.games.get(b.slice(4));
      return g ? O.i18n.label(g.title) : b;
    }
    return O.i18n.t('badge_' + b);
  };

  O.shuffle = function (list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; }
    return a;
  };
  O.sample = function (list, n) { return O.shuffle(list).slice(0, n); };

  /** Restarts a CSS animation class on an element. */
  O.animate = function (el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // force reflow so the animation can replay
    el.classList.add(cls);
  };

  /** Large round back button with an icon, for pre-readers. */
  O.backButton = function (target, id) {
    return '<button class="round-btn back-btn" data-go="' + target + '"' + (id ? ' data-id="' + O.esc(id) + '"' : '') +
      ' aria-label="' + O.i18n.t('back') + '">' + O.icons.svg('back', '36px') + '</button>';
  };
})();
