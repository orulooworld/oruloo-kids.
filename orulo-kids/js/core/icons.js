/*
 * Original line icons for children's navigation (no emoji, no third-party assets).
 * Each icon is a 48x48 SVG inner markup. Stroke/fill use currentColor.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var S = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  var F = 'fill="currentColor"';

  var ICONS = {
    back: '<path d="M30 11 L17 24 L30 37"' + ' ' + S + '/>',
    play: '<path d="M18 12 Q16 11 17 14 L36 23 Q38 24 36 25 L17 34 Q16 37 18 36 Z" ' + F + ' stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
    refresh: '<path d="M36 17 A14 14 0 1 0 38 26" ' + S + '/><path d="M37 8 L37 18 L27 18" ' + S + '/>',
    lock: '<rect x="13" y="22" width="22" height="16" rx="5" ' + F + '/><path d="M18 22 V17 A6 6 0 0 1 30 17 V22" ' + S + '/>',
    star: '<polygon points="24,6 28.7,17.5 41.1,18.4 31.6,26.5 34.6,38.6 24,32 13.4,38.6 16.4,26.5 6.9,18.4 19.3,17.5" ' + F + ' stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    paw: '<ellipse cx="24" cy="31" rx="9" ry="7.5" ' + F + '/><circle cx="12" cy="20" r="3.8" ' + F + '/><circle cx="19" cy="12" r="3.8" ' + F + '/><circle cx="29" cy="12" r="3.8" ' + F + '/><circle cx="36" cy="20" r="3.8" ' + F + '/>',
    apple: '<path d="M24 16 C18 10 8 14 9 26 C10 36 18 42 24 39 C30 42 38 36 39 26 C40 14 30 10 24 16 Z" ' + F + '/><path d="M24 14 C24 9 27 6 31 6" ' + S + '/>',
    shapes: '<circle cx="15" cy="15" r="7.5" ' + F + '/><rect x="26" y="8" width="15" height="15" rx="3" ' + F + '/><path d="M16 42 L26 26 L38 42 Z" ' + F + '/>',
    numbers: '<text x="24" y="31" text-anchor="middle" font-size="20" font-weight="800" font-family="Fredoka, Nunito, ui-rounded, sans-serif" ' + F + '>123</text>',
    letters: '<text x="24" y="34" text-anchor="middle" font-size="26" font-weight="800" font-family="Fredoka, Nunito, ui-rounded, sans-serif" ' + F + '>Aa</text>',
    car: '<path d="M7 30 L11 19 Q12 16 15 16 H33 Q36 16 37 19 L41 30 V35 H7 Z" ' + F + '/><circle cx="15" cy="36" r="4" ' + F + '/><circle cx="33" cy="36" r="4" ' + F + '/>',
    ball: '<circle cx="24" cy="24" r="16" ' + F + '/><ellipse cx="18" cy="16" rx="4" ry="2.5" fill="#FFFFFF" opacity=".7" transform="rotate(-30 18 16)"/>',
    speaker: '<path d="M8 19 H16 L27 10 V38 L16 29 H8Z" ' + F + ' stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M33 17 Q38 24 33 31 M37 12 Q46 24 37 36" ' + S + '/>',
    bulb: '<path d="M24 6 a13 13 0 0 1 8 23 v5 h-16 v-5 a13 13 0 0 1 8 -23Z" ' + F + '/><path d="M18 39 h12 M20 43 h8" ' + S + '/>',
    close: '<path d="M14 14 L34 34 M34 14 L14 34" ' + S + '/>',
    next: '<path d="M18 11 L31 24 L18 37" ' + S + '/>',
    explore: '<circle cx="21" cy="21" r="11" ' + S + '/><path d="M29 29 L39 39" ' + S + '/>',
    erase: '<path d="M10 30 L26 14 L38 26 L24 40 H14 Z" ' + F + ' opacity=".9"/><path d="M24 40 H40" ' + S + '/>',
    hand: '<path d="M18 26 V12 a3 3 0 0 1 6 0 V24 V9 a3 3 0 0 1 6 0 V24 V12 a3 3 0 0 1 6 0 V30 Q36 42 26 42 Q18 42 14 34 L9 26 a3 3 0 0 1 5 -3 Z" ' + F + '/>',
    home: '<path d="M10 22 L24 10 L38 22" ' + S + '/><path d="M14 20 V37 H34 V20" ' + S + '/>'
  };

  O.icons = {
    /** Returns an <svg> element string. size is CSS size, e.g. "40px". */
    svg: function (name, size) {
      var inner = ICONS[name] || '';
      var s = size || '40px';
      return '<svg class="icon" viewBox="0 0 48 48" width="' + s + '" height="' + s + '" aria-hidden="true" focusable="false">' + inner + '</svg>';
    },
    has: function (name) { return !!ICONS[name]; }
  };
})();
