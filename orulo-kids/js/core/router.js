/*
 * Screen router and action dispatcher.
 *
 * A screen is registered with:
 *   ORULOO.router.register(name, {
 *     render(arg)   -> HTML string (required)
 *     enter(arg)    -> runs once when the screen is entered (optional)
 *     leave()       -> runs before another screen replaces this one (optional)
 *     guard(arg)    -> return false to redirect to `fallback` (optional)
 *     fallback      -> screen name used when guard fails
 *     actions       -> { actionName: function (el, arg) {} } handlers for [data-act]
 *     persist       -> false to keep this screen out of the URL (it won't be restored on refresh)
 *   });
 *
 * Markup hooks:
 *   data-go="screen" [data-id="..."]   navigate
 *   data-act="name"                    run an action (screen-local first, then global)
 *   data-submit="name"                 run an action when Enter is pressed in this input
 *
 * Error recovery: if a screen fails to render or enter, or an action throws, the error is logged
 * to the console (with the screen name) and a friendly "back to home" view is shown instead of a
 * blank page. Children never see technical details. Recovery never reloads the page, and the
 * failing route is removed from the URL so a refresh cannot loop into the same error.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var screens = {};
  var globalActions = {};
  var appEl = null;
  var currentName = null;
  var currentArg;
  var showingError = false;

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function screenDef(name) { return typeof name === 'string' && has(screens, name) ? screens[name] : null; }

  function actionFor(name) {
    var d = currentName && screenDef(currentName);
    var own = d && d.actions && has(d.actions, name) ? d.actions[name] : null;
    var fn = own || (has(globalActions, name) ? globalActions[name] : null);
    return typeof fn === 'function' ? fn : null;
  }

  /* ---------- error recovery ---------- */

  function text(key, fallback) {
    try { var s = O.i18n.t(key); return s && s !== key ? s : fallback; } catch (e) { return fallback; }
  }

  function errorView() {
    var lumi = '';
    try { lumi = O.lumi('big'); } catch (e) { lumi = ''; }
    return '<section class="screen">' + lumi +
      '<h2 class="title">' + O.esc(text('errorTitle', 'Ups, ada yang tersandung!')) + '</h2>' +
      '<p class="lead">' + O.esc(text('errorBody', 'Yuk, kita kembali ke beranda.')) + '</p>' +
      '<button class="btn-big primary" data-act="recover-home"><span>' + O.esc(text('backHome', 'Kembali ke Beranda')) + '</span></button>' +
    '</section>';
  }

  function clearHash() {
    try { if (window.history && history.replaceState) history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* ignore */ }
  }

  /**
   * Shows the recovery view. Logs the error for debugging (never shown to the child).
   * Safe to call repeatedly: it never navigates or reloads by itself.
   */
  function showError(err, where) {
    try { if (window.console) console.error('[ORULOO] ' + (where || 'error') + ':', err); } catch (e) { /* ignore */ }
    if (!appEl) return;
    // Stop whatever the broken screen was doing (audio, game listeners), but never let that throw.
    var prev = currentName && screenDef(currentName);
    currentName = null;
    currentArg = undefined;
    if (prev && prev.leave) { try { prev.leave(); } catch (e) { if (window.console) console.error('[ORULOO] leave failed:', e); } }
    try { if (O.audio) O.audio.stop(); } catch (e) { /* ignore */ }
    clearHash();
    showingError = true;
    appEl.dataset.anim = 'on';
    appEl.dataset.screen = 'error';
    try {
      appEl.innerHTML = errorView();
    } catch (e) {
      appEl.innerHTML = '<section class="screen"><button class="btn-big primary" data-act="recover-home"><span>Kembali ke Beranda</span></button></section>';
    }
  }

  function go(name, arg) {
    try {
      render(name, arg);
      showingError = false;
    } catch (err) {
      showError(err, 'screen "' + name + '" failed');
    }
  }

  function render(name, arg) {
    var d = screenDef(name);
    if (!d) { name = 'home'; arg = undefined; d = screens.home; }
    if (d.guard && !d.guard(arg)) { name = d.fallback; arg = undefined; d = screenDef(name) || screens.home; }

    var same = name === currentName && arg === currentArg;
    var prev = currentName && screenDef(currentName);
    if (!same && prev && prev.leave) prev.leave();

    currentName = name;
    currentArg = arg;
    appEl.dataset.anim = same ? 'off' : 'on'; // no fade-in when only re-rendering a screen
    appEl.dataset.screen = name;
    appEl.innerHTML = d.render(arg);
    if (!same) window.scrollTo(0, 0);
    writeHash(name, arg, d);
    if (!same && d.enter) d.enter(arg);
  }

  function writeHash(name, arg, d) {
    if (d.persist === false || !window.history || !history.replaceState) return;
    try { history.replaceState(null, '', '#/' + name + (arg !== undefined && arg !== null ? '/' + encodeURIComponent(arg) : '')); } catch (e) { /* file:// may refuse */ }
  }

  function readHash() {
    var m = /^#\/([\w-]+)(?:\/(.+))?$/.exec(window.location.hash || '');
    var d = m && screenDef(m[1]);
    if (!d || d.persist === false) return null;
    var arg;
    if (m[2]) {
      // A malformed escape (e.g. "%E0%A4%A") must not stop the app from booting.
      try { arg = decodeURIComponent(m[2]); } catch (e) { return null; }
    }
    return { name: m[1], arg: arg };
  }

  function runAction(fn, el) {
    try { fn(el, currentArg); } catch (err) { showError(err, 'action "' + (el.dataset.act || el.dataset.submit) + '" failed'); }
  }

  function onClick(e) {
    var actEl = e.target.closest('[data-act]');
    if (actEl) {
      var fn = actionFor(actEl.dataset.act);
      if (fn) runAction(fn, actEl);
      return;
    }
    var goEl = e.target.closest('[data-go]');
    if (goEl) go(goEl.dataset.go, goEl.dataset.id);
  }

  function onKey(e) {
    if (e.key !== 'Enter') return;
    var el = e.target;
    if (!el || !el.dataset) return;
    if (el.dataset.submit) {
      var sub = actionFor(el.dataset.submit);
      if (sub) { e.preventDefault(); runAction(sub, el); }
      return;
    }
    if (el.dataset.act && el.getAttribute('role') === 'button') {
      var act = actionFor(el.dataset.act);
      if (act) runAction(act, el);
    }
  }

  // The recovery view's only button. Reached by a tap, so it can never loop on its own.
  globalActions['recover-home'] = function () { go('home'); };

  O.router = {
    init: function (el) {
      appEl = el;
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', onKey);
    },
    register: function (name, def) {
      if (has(screens, name)) throw new Error('Screen already registered: ' + name);
      screens[name] = def;
    },
    /** Global action, available from every screen. */
    action: function (name, fn) { globalActions[name] = fn; },
    go: go,
    current: function () { return currentName; },
    /** Shows the friendly recovery view (used by the global error handler in main.js). */
    showError: showError,
    /** True while the recovery view is on screen. */
    showingError: function () { return showingError; },
    /** True when a screen is registered under exactly this name (prototype names never match). */
    has: function (name) { return !!screenDef(name); },
    /** Screen saved in the URL (for restoring after a browser refresh), or null. */
    fromHash: readHash
  };
})();
