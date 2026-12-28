/* Boot: attach the router, then show the splash — or, after a refresh, return to the saved screen. */
(function () {
  'use strict';
  var O = window.ORULOO;
  O.debug = /[?&]test\b/.test(window.location.search);
  O.fast = O.debug && /[?&]fast\b/.test(window.location.search);
  var appEl = document.getElementById('app');

  /*
   * Global error recovery. Errors that escape the router (timers, promises, game event handlers)
   * are still logged by the browser as usual: nothing is swallowed. If one leaves the child
   * looking at a blank page, the friendly "back to home" view is shown. The handler never
   * reloads and ignores errors raised while it is already running, so it cannot loop.
   */
  var handling = false;

  function isBlank() {
    if (!appEl) return false;
    if (!appEl.firstElementChild) return true;
    var gameRoot = document.getElementById('game-root');
    return !!(gameRoot && !gameRoot.firstElementChild);
  }

  function recover(err, where) {
    if (handling || !O.router || O.router.showingError()) return;
    handling = true;
    try {
      if (isBlank()) O.router.showError(err, where);
    } catch (e) {
      if (window.console) console.error('[ORULOO] recovery failed:', e);
    } finally {
      handling = false;
    }
  }

  window.addEventListener('error', function (e) {
    // Script errors only: failed images or fonts do not reach this (non-capturing) listener.
    if (!e || (!e.error && !e.message)) return;
    var err = e.error || e.message;
    // Let the current task finish first (a game may empty its root and redraw it right after).
    setTimeout(function () { recover(err, 'uncaught error'); }, 0);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var err = e && e.reason;
    setTimeout(function () { recover(err, 'unhandled promise rejection'); }, 0);
  });

  try {
    O.router.init(appEl);
    var saved = O.router.fromHash();
    if (saved && O.store.get().profile) O.router.go(saved.name, saved.arg);
    else O.router.go('splash');
  } catch (err) {
    if (O.router && O.router.showError) O.router.showError(err, 'boot failed');
    else throw err;
  }
})();
