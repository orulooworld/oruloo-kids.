/* Boot: attach the router, then show the splash — or, after a refresh, return to the saved screen. */
(function () {
  'use strict';
  var O = window.ORULOO;
  O.debug = /[?&]test\b/.test(window.location.search);
  O.fast = O.debug && /[?&]fast\b/.test(window.location.search);
  O.router.init(document.getElementById('app'));
  var saved = O.router.fromHash();
  if (saved && O.store.get().profile) O.router.go(saved.name, saved.arg);
  else O.router.go('splash');
})();
