/*
 * Lumi, the mascot — follows "Lumi — official visual direction" (ORULOO Master Design Guide V1):
 * creamy baby cow, lavender patches, gold horns, big floppy ears with pink insides,
 * purple scarf with a yellow star, brown hooves, rosy cheeks, happy open smile.
 * The artwork lives in exactly one place so every screen shows the same character.
 * Only use the size and animation classes; never redraw Lumi per screen.
 */
(function () {
  'use strict';
  var O = window.ORULOO;

  var CREAM = 'url(#lumiCream)';
  var BODY =
    '<defs>' +
      '<radialGradient id="lumiCream" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#FBF1E6"/><stop offset="1" stop-color="#EBDCCB"/></radialGradient>' +
      '<radialGradient id="lumiLav" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#D9C6F2"/><stop offset="1" stop-color="#A98BD6"/></radialGradient>' +
      '<linearGradient id="lumiHorn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9BE78"/><stop offset="1" stop-color="#C08A43"/></linearGradient>' +
      '<linearGradient id="lumiScarf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C7BD0"/><stop offset="1" stop-color="#6E4BA8"/></linearGradient>' +
      '<clipPath id="lumiHeadClip"><ellipse cx="100" cy="86" rx="54" ry="47"/></clipPath>' +
      '<clipPath id="lumiBodyClip"><ellipse cx="100" cy="152" rx="40" ry="34"/></clipPath>' +
    '</defs>' +
    // ground shadow
    '<ellipse cx="100" cy="192" rx="46" ry="6" fill="#35205E" opacity=".12"/>' +
    // tail
    '<path d="M136 150 Q152 146 150 132" fill="none" stroke="#EBDCCB" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse cx="150" cy="128" rx="6" ry="8" fill="url(#lumiLav)" transform="rotate(20 150 128)"/>' +
    // body with lavender spots
    '<ellipse cx="100" cy="152" rx="40" ry="34" fill="' + CREAM + '"/>' +
    '<g clip-path="url(#lumiBodyClip)">' +
      '<ellipse cx="66" cy="160" rx="10" ry="13" fill="#C9B1EC" opacity=".9"/>' +
      '<ellipse cx="134" cy="156" rx="11" ry="14" fill="#C9B1EC" opacity=".9"/>' +
      '<ellipse cx="118" cy="176" rx="7" ry="6" fill="#C9B1EC" opacity=".9"/>' +
    '</g>' +
    // legs with brown hooves
    '<rect x="74" y="164" width="20" height="26" rx="9" fill="' + CREAM + '"/>' +
    '<rect x="106" y="164" width="20" height="26" rx="9" fill="' + CREAM + '"/>' +
    '<path d="M74 181 h20 v4 a6 6 0 0 1 -6 6 h-8 a6 6 0 0 1 -6 -6Z" fill="#6E4A3C"/>' +
    '<path d="M106 181 h20 v4 a6 6 0 0 1 -6 6 h-8 a6 6 0 0 1 -6 -6Z" fill="#6E4A3C"/>' +
    // scarf (under the head)
    '<path d="M64 124 Q100 140 136 124 L132 136 Q100 150 68 136Z" fill="url(#lumiScarf)"/>' +
    '<path d="M78 132 L122 132 L100 162Z" fill="url(#lumiScarf)"/>' +
    '<path d="M132 128 q14 -6 18 4 q-10 4 -18 2Z M132 132 q12 6 8 16 q-8 -6 -10 -12Z" fill="#8463BE"/>' +
    '<polygon points="100,134 103.1,141.4 111,141.9 104.9,146.9 106.9,154.6 100,150.3 93.1,154.6 95.1,146.9 89,141.9 96.9,141.4" fill="#F7D04A" stroke="#E2B12E" stroke-width="1"/>' +
    // ears
    '<g class="ear-l"><ellipse cx="40" cy="82" rx="27" ry="15" fill="' + CREAM + '" transform="rotate(-16 40 82)"/>' +
      '<ellipse cx="42" cy="83" rx="18" ry="9" fill="#F4A9A3" transform="rotate(-16 42 83)"/></g>' +
    '<g class="arm-r" style="transform-origin:146px 82px"><ellipse cx="160" cy="82" rx="27" ry="15" fill="' + CREAM + '" transform="rotate(16 160 82)"/>' +
      '<ellipse cx="158" cy="83" rx="18" ry="9" fill="#F4A9A3" transform="rotate(16 158 83)"/></g>' +
    // horns
    '<path d="M64 54 Q54 34 68 18 Q88 24 88 48Z" fill="url(#lumiHorn)"/>' +
    '<path d="M136 54 Q146 34 132 18 Q112 24 112 48Z" fill="url(#lumiHorn)"/>' +
    // head with lavender patches
    '<ellipse cx="100" cy="86" rx="54" ry="47" fill="' + CREAM + '"/>' +
    '<g clip-path="url(#lumiHeadClip)">' +
      '<path d="M100 36 Q132 30 156 60 Q150 80 134 80 Q116 78 112 62 Q106 48 92 44Z" fill="url(#lumiLav)"/>' +
      '<ellipse cx="66" cy="52" rx="13" ry="8" fill="#C9B1EC" transform="rotate(-20 66 52)"/>' +
    '</g>' +
    // eyebrows, eyes
    '<path d="M70 70 q6 -5 12 -2 M118 68 q6 -3 12 2" fill="none" stroke="#3B2440" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>' +
    '<ellipse cx="78" cy="88" rx="10" ry="12" fill="#3B2440"/><circle cx="81.5" cy="83" r="4" fill="#FFFFFF"/><circle cx="75" cy="93" r="1.8" fill="#FFFFFF" opacity=".8"/>' +
    '<ellipse cx="122" cy="88" rx="10" ry="12" fill="#3B2440"/><circle cx="125.5" cy="83" r="4" fill="#FFFFFF"/><circle cx="119" cy="93" r="1.8" fill="#FFFFFF" opacity=".8"/>' +
    // cheeks, nose, smile
    '<ellipse cx="62" cy="104" rx="11" ry="7" fill="#F6B2A8" opacity=".75"/>' +
    '<ellipse cx="138" cy="104" rx="11" ry="7" fill="#F6B2A8" opacity=".75"/>' +
    '<ellipse cx="100" cy="102" rx="7" ry="4.2" fill="#F3B3A7"/><circle cx="97.4" cy="102.4" r="1.1" fill="#C77F75"/><circle cx="102.6" cy="102.4" r="1.1" fill="#C77F75"/>' +
    '<path d="M88 110 Q100 128 112 110Z" fill="#7A2E3A"/>' +
    '<path d="M93 117 Q100 124 107 117 Q100 113 93 117Z" fill="#F08C8C"/>';

  /**
   * Lumi markup. cls: optional extra classes, e.g. "big", "mini", "wave".
   * Tapping Lumi is handled by the global `lumi` action below.
   */
  O.lumi = function (cls) {
    return '<div class="lumi ' + (cls || '') + '" data-act="lumi" role="button" tabindex="0" aria-label="Lumi">' +
      '<div class="lumi-float"><svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">' + BODY + '</svg></div>' +
    '</div>';
  };
  O.lumiSVGInner = BODY;

  // Tapping Lumi from any screen: jump or dance, cheer, and a star the first time.
  O.router.action('lumi', function (el) {
    O.animate(el, Math.random() < 0.5 ? 'jump' : 'dance');
    O.feedback.chime();
    O.feedback.speak(O.pick(O.lines[O.i18n.lang()].lumi));
    if (O.store.awardBadge('hello')) {
      O.updateStars();
      O.feedback.toast(O.i18n.t('starEarned') + ' · ' + O.i18n.t('badge_hello'));
    }
  });
})();
