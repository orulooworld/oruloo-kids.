/*
 * Persistent state. Single source of truth for profile, language, settings and progress.
 * Modules must read state through ORULOO.store.get() and never keep a copy,
 * because reset() replaces the object.
 */
(function () {
  'use strict';
  var KEY = 'orulooKids.v1';
  var DEFAULT = { lang: 'id', bilingual: false, volume: 'mid', narration: true, sfx: true, profile: null, stars: 0, badges: [], lastWorld: null, progress: {} };
  var state = load();

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    try {
      return Object.assign(clone(DEFAULT), JSON.parse(localStorage.getItem(KEY)) || {});
    } catch (e) {
      return clone(DEFAULT);
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage may be blocked */ }
  }

  window.ORULOO = window.ORULOO || {};
  window.ORULOO.store = {
    get: function () { return state; },
    save: save,
    /** Awards one star per badge id. Returns true only the first time. */
    awardBadge: function (badge) {
      if (state.badges.indexOf(badge) >= 0) return false;
      state.badges.push(badge);
      state.stars += 1;
      save();
      return true;
    },
    /** Erases profile and progress but keeps the chosen language. */
    reset: function () {
      var lang = state.lang;
      state = clone(DEFAULT);
      state.lang = lang;
      save();
    }
  };
})();
