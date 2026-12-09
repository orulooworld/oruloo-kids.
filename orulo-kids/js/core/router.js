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
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var screens = {};
  var globalActions = {};
  var appEl = null;
  var currentName = null;
  var currentArg;

  function actionFor(name) {
    var d = currentName && screens[currentName];
    return (d && d.actions && d.actions[name]) || globalActions[name] || null;
  }

  function go(name, arg) {
    var d = screens[name];
    if (!d) { name = 'home'; arg = undefined; d = screens.home; }
    if (d.guard && !d.guard(arg)) { name = d.fallback; arg = undefined; d = screens[name]; }

    var same = name === currentName && arg === currentArg;
    if (!same && currentName && screens[currentName].leave) screens[currentName].leave();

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
    if (!m || !screens[m[1]] || screens[m[1]].persist === false) return null;
    return { name: m[1], arg: m[2] ? decodeURIComponent(m[2]) : undefined };
  }

  function onClick(e) {
    var actEl = e.target.closest('[data-act]');
    if (actEl) {
      var fn = actionFor(actEl.dataset.act);
      if (fn) fn(actEl, currentArg);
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
      if (sub) { e.preventDefault(); sub(el, currentArg); }
      return;
    }
    if (el.dataset.act && el.getAttribute('role') === 'button') {
      var act = actionFor(el.dataset.act);
      if (act) act(el, currentArg);
    }
  }

  O.router = {
    init: function (el) {
      appEl = el;
      el.addEventListener('click', onClick);
      el.addEventListener('keydown', onKey);
    },
    register: function (name, def) {
      if (screens[name]) throw new Error('Screen already registered: ' + name);
      screens[name] = def;
    },
    /** Global action, available from every screen. */
    action: function (name, fn) { globalActions[name] = fn; },
    go: go,
    current: function () { return currentName; },
    /** Screen saved in the URL (for restoring after a browser refresh), or null. */
    fromHash: readHash
  };
})();
