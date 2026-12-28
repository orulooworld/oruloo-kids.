/*
 * Mini-game registry. This is the extension point for Phase 3+ games.
 *
 * A game module calls ORULOO.games.register({...}) and must follow this contract:
 *   id:       unique string, e.g. 'count-apples'
 *   world:    id of the world it belongs to (see content.js), e.g. 'numbers'
 *   title:    { id: '...', en: '...' }
 *   minAge:   '1-2' | '3-4' | '4-5' (used by age filtering in later phases)
 *   mount(root, api) -> { destroy() }
 *       root: empty <div> the game draws into
 *       api.back()            return to the world screen
 *       api.award(badgeId)    give one star per badge (first time only)
 *       api.feedback          ORULOO.feedback (chime, pop, tap, speak, toast)
 *       api.lumi(cls)         Lumi markup for consistent mascot use
 *       api.t(key, vars)      localized strings
 *       api.label(obj)        localized {id, en} objects
 *       api.pick(list)        random pick helper
 *
 * Games stay in their own file under js/games/ and never touch router or store internals.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var games = {};

  // Own keys only: ids such as "toString", "constructor" or "__proto__" (e.g. from a URL) are never games.
  function has(id) { return typeof id === 'string' && Object.prototype.hasOwnProperty.call(games, id); }

  O.games = {
    register: function (game) {
      if (!game || !game.id || typeof game.mount !== 'function') throw new Error('Invalid game definition');
      if (has(game.id)) throw new Error('Duplicate game id: ' + game.id);
      games[game.id] = game;
      return game;
    },
    get: function (id) { return has(id) ? games[id] : null; },
    all: function () { return Object.keys(games).map(function (k) { return games[k]; }); },
    forWorld: function (worldId) {
      return Object.keys(games).map(function (k) { return games[k]; }).filter(function (g) { return g.world === worldId; });
    }
  };
})();
