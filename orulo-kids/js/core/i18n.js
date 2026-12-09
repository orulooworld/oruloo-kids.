/* Localization helpers. Strings live in js/content.js. */
(function () {
  'use strict';
  var O = window.ORULOO;

  O.i18n = {
    lang: function () { return O.store.get().lang; },

    /** Translate a key, filling {placeholders} from vars. Falls back to Indonesian, then to the key. */
    t: function (key, vars) {
      var dict = O.strings[O.i18n.lang()] || O.strings.id;
      var s = dict[key] !== undefined ? dict[key] : O.strings.id[key];
      if (s === undefined) s = key;
      if (vars) {
        Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
      }
      return s;
    },

    /** Pick the current language from a {id, en} object. */
    label: function (obj) { return obj[O.i18n.lang()] || obj.id; }
  };
})();
