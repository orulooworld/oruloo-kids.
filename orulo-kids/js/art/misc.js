/* Shapes, color swatches, parametric colored objects, numbers, letters and extra alphabet words. */
(function () {
  'use strict';
  var A = window.ORULOO.art;
  var k = A.k, G = k.G, E = k.E, C = k.C, R = k.R, P = k.P, S = k.S, rot = k.rot;
  var D = k.DARK;

  function light(c) { return /^#?(f{3}|f{6}|fff8ee|ffffff)$/i.test(c.replace('#', '')) || c.toLowerCase() === '#ffffff'; }
  function outline(c) { return light(c) ? 'stroke="#D9CDE6" stroke-width="2"' : ''; }
  function face(y, ink) { return k.eyes(50, 70, y, 0.8).replace(new RegExp(D, 'g'), ink || D) + k.smile(60, y + 9, 5); }

  /* ---------- parametric colored objects (used by color learning and sorting) ---------- */
  A.param('balloon', function (c) {
    return S('M60 86 Q54 98 62 106 Q68 114 60 120', '#9C8A74', 2) +
      P('M60 12 C38 12 28 32 30 50 C32 70 50 84 60 86 C70 84 88 70 90 50 C92 32 82 12 60 12Z', G(c), outline(c)) +
      P('M56 86 L64 86 L60 92Z', G(c)) + k.shine(46, 34, 6, 11, 25);
  });
  A.param('ball', function (c) {
    return k.ground(60, 104, 30) + C(60, 62, 35, G(c), outline(c)) +
      S('M27 54 Q60 74 93 54', '#FFFFFF', 6, 'opacity=".7"') + k.shine(44, 44, 7, 10, 25);
  });
  A.param('star', function (c) { return k.star(60, 62, 46, 20, G(c), outline(c)); });
  A.param('block', function (c) { return k.ground(60, 104, 36) + R(24, 24, 72, 72, 12, G(c), outline(c)) + k.shine(40, 38, 10, 4, -20); });
  A.param('swatch', function (c) {
    return k.ground(60, 108, 40) +
      P('M60 12 C86 10 106 30 104 56 C102 82 92 104 62 106 C34 108 16 92 14 66 C12 40 32 14 60 12Z', G(c), outline(c)) +
      k.shine(40, 36, 9, 14, 30);
  });

  /* ---------- shapes with friendly faces ---------- */
  var SHAPES = {
    circle: function (f) { return C(60, 60, 42, f); },
    square: function (f) { return R(18, 18, 84, 84, 14, f); },
    triangle: function (f) { return P('M60 12 Q66 12 70 20 L108 92 Q112 104 100 104 L20 104 Q8 104 12 92 L50 20 Q54 12 60 12Z', f); },
    rectangle: function (f) { return R(6, 30, 108, 60, 14, f); },
    oval: function (f) { return E(60, 60, 32, 46, f); },
    star: function (f) { return k.star(60, 62, 50, 22, f); },
    heart: function (f) { return P('M60 104 C18 76 8 50 20 32 C32 14 54 18 60 36 C66 18 88 14 100 32 C112 50 102 76 60 104Z', f); },
    crescent: function (f) {
      return '<mask id="mskCres"><rect width="120" height="120" fill="#fff"/><circle cx="82" cy="44" r="36" fill="#000"/></mask>' +
        C(56, 62, 44, f, 'mask="url(#mskCres)"');
    }
  };
  var SHAPE_FACE_Y = { circle: 58, square: 58, triangle: 74, rectangle: 58, oval: 58, star: 60, heart: 56, crescent: 70 };

  Object.keys(SHAPES).forEach(function (id) {
    A.param('shape-' + id, function (c) {
      var body = SHAPES[id](G(c));
      var f = id === 'crescent'
        ? S('M30 70 Q34 74 38 70', D, 2.6) + E(34, 80, 5, 3, '#F28C9E', 'opacity=".5"')
        : face(SHAPE_FACE_Y[id]);
      return body + f;
    });
    A.param('outline-' + id, function () {
      return SHAPES[id]('none').replace('fill="none"', 'fill="none" stroke="#35205E" stroke-width="4" stroke-dasharray="8 6"');
    });
  });

  /* ---------- numbers and letters ---------- */
  var NUM_COLORS = ['#E8897B', '#8DB5A5', '#B9A3E3', '#F2B84B', '#6BB7E6'];
  for (var n = 0; n <= 20; n++) {
    (function (n) {
      A.def('num_' + n, function () {
        var c = NUM_COLORS[n % NUM_COLORS.length];
        var size = n >= 10 ? 74 : 96;
        return k.txt(60, n >= 10 ? 86 : 94, String(n), size, G(c), 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"');
      });
    })(n);
  }

  var L_COLORS = ['#E8897B', '#8DB5A5', '#B9A3E3', '#F2B84B', '#6BB7E6', '#F2A0B8'];
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (ch, i) {
    var c = L_COLORS[i % L_COLORS.length];
    A.def('letter_' + ch, function () {
      return k.txt(46, 86, ch, 78, G(c), 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"') +
        k.txt(92, 92, ch.toLowerCase(), 50, G(k.mix(c, '#35205E', 0.25)), 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"');
    });
    A.def('upper_' + ch, function () { return k.txt(60, 92, ch, 92, G(c), 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"'); });
    A.def('lower_' + ch, function () { return k.txt(60, 90, ch.toLowerCase(), 92, G(k.mix(c, '#35205E', 0.25)), 'stroke="#FFFFFF" stroke-width="4" paint-order="stroke"'); });
  });

  /* ---------- extra pictures for the alphabet ---------- */
  A.def('word_gecko', function () {
    return S('M60 84 Q62 104 80 110 Q92 112 96 104', '#A8B86A', 8) +
      S('M48 40 L30 30 M72 40 L90 30 M48 78 L30 90 M72 78 L90 90', '#A8B86A', 6) +
      C(28, 29, 4, '#A8B86A') + C(92, 29, 4, '#A8B86A') + C(28, 91, 4, '#A8B86A') + C(92, 91, 4, '#A8B86A') +
      E(60, 60, 14, 30, G('#B8C47A')) + E(60, 24, 13, 14, G('#B8C47A')) +
      C(54, 52, 2, '#8E9A50') + C(66, 64, 2, '#8E9A50') + C(58, 74, 2, '#8E9A50') +
      k.eyes(54, 66, 22, 0.75);
  });

  A.def('word_eagle', function () {
    return P('M60 60 Q30 40 6 46 Q24 54 20 62 Q36 58 44 70Z', G('#7A4A2A')) +
      P('M60 60 Q90 40 114 46 Q96 54 100 62 Q84 58 76 70Z', G('#7A4A2A')) +
      E(60, 76, 18, 24, G('#8A5A3A')) + C(60, 46, 15, G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="2"') +
      P('M56 50 L68 50 Q72 56 64 60 L60 56Z', G('#F7C948')) + k.eyes(54, 66, 44, 0.75) +
      S('M52 98 V106 M68 98 V106', '#F7C948', 3);
  });

  A.def('word_flamingo', function () {
    return S('M56 76 V112 M64 76 L72 92 L62 104', '#E86B8E', 3) +
      E(62, 66, 24, 15, G('#F48FB1')) + P('M74 62 Q92 56 96 66 Q84 70 74 68Z', G('#E86B8E')) +
      S('M44 64 Q30 52 34 34 Q38 20 48 22', '#F48FB1', 7) + C(48, 22, 8, G('#F48FB1')) +
      P('M54 22 L66 28 L58 30Z', '#FFFFFF') + P('M62 27 L66 28 L60 31Z', '#35205E') + k.eye(48, 20, 0.6);
  });

  A.def('word_bee', function () {
    return E(46, 36, 13, 18, '#E3F2FD', rot(-25, 46, 36) + ' opacity=".9" stroke="#BEE3F8" stroke-width="2"') +
      E(70, 34, 13, 18, '#E3F2FD', rot(20, 70, 34) + ' opacity=".9" stroke="#BEE3F8" stroke-width="2"') +
      P('M96 66 L108 64 L96 72Z', D) +
      E(62, 66, 34, 24, G('#F7C948')) +
      R(58, 42, 9, 48, 4, D) + R(76, 46, 8, 40, 4, D) +
      C(34, 64, 16, G('#F7C948')) + k.eyes(29, 40, 62, 0.7) + k.smile(34, 70, 4) +
      S('M28 50 Q24 38 18 36 M36 48 Q38 36 34 32', D, 2);
  });

  A.def('word_orangutan', function () {
    return k.ground(60, 108, 32) +
      P('M36 36 L40 20 L48 32 L54 16 L60 30 L66 16 L72 32 L80 20 L84 36Z', G('#C2602F')) +
      C(26, 60, 10, G('#C2602F')) + C(94, 60, 10, G('#C2602F')) +
      C(60, 60, 32, G('#C2602F')) + E(60, 68, 21, 24, G('#E8B48A')) +
      k.eyes(51, 69, 60) + E(56, 72, 2, 2.4, '#7A4A2A') + E(64, 72, 2, 2.4, '#7A4A2A') + k.smile(60, 80, 7);
  });

  A.def('word_quran', function () {
    return k.ground(60, 110, 34) +
      P('M18 96 L60 74 L102 96 L96 100 L60 82 L24 100Z', G('#A8703F')) +
      R(30, 16, 60, 74, 6, G('#3E8E5E')) + R(30, 16, 9, 74, 4, '#2F7049') +
      R(44, 24, 40, 58, 4, 'none', 'stroke="#F4D6A9" stroke-width="2.4"') +
      k.star(64, 53, 13, 7, G('#F4D6A9')) + C(64, 53, 4, '#3E8E5E');
  });

  A.def('word_house', function () {
    return k.ground(60, 108, 44) + R(80, 26, 10, 22, 2, G('#9C6B43')) +
      R(24, 54, 72, 50, 5, G('#F4D6A9')) + P('M14 58 L60 18 L106 58Z', G('#E5484D')) +
      R(52, 72, 18, 32, 4, G('#9C6B43')) + C(66, 88, 2, '#F7C948') +
      R(30, 64, 16, 14, 3, '#BEE3F8') + R(76, 64, 14, 14, 3, '#BEE3F8');
  });

  A.def('word_vase', function () {
    return S('M50 60 Q46 40 40 30 M60 60 V22 M70 60 Q76 42 82 34', '#5FA36A', 4) +
      C(40, 28, 9, G('#F2A0B8')) + C(60, 20, 10, G('#F7C948')) + C(82, 32, 9, G('#B9A3E3')) +
      C(40, 28, 3, '#F7C948') + C(60, 20, 3.4, '#E8897B') + C(82, 32, 3, '#F7C948') +
      P('M46 60 Q34 80 42 104 L78 104 Q86 80 74 60Z', G('#4C98C8')) + R(44, 56, 32, 8, 4, G('#3D7FAD')) + k.shine(48, 80, 3, 10, 10);
  });

  A.def('word_carrot', function () {
    return P('M58 32 Q48 14 40 14 Q50 22 54 34Z', G('#5FA36A')) + P('M62 32 Q66 10 74 8 Q70 22 66 34Z', G('#5FA36A')) +
      P('M60 32 Q58 14 60 6 Q64 18 64 32Z', G('#7CC36B')) +
      P('M44 38 Q60 28 76 38 L62 110 Q60 114 58 110Z', G('#F59A2E')) +
      S('M52 50 H58 M62 64 H68 M56 80 H61 M60 94 H64', '#D9781E', 2.4);
  });

  A.def('word_xylophone', function () {
    var bars = '', cols = ['#E5484D', '#F59A2E', '#F7C948', '#7CC36B', '#4C98C8', '#B9A3E3'];
    cols.forEach(function (c, i) { bars += R(14 + i * 16, 30 + i * 6, 12, 64 - i * 10, 4, G(c)); });
    return R(10, 50, 100, 5, 2, '#9C6B43') + R(10, 74, 100, 5, 2, '#9C6B43') + bars +
      S('M92 20 L108 8', '#9C6B43', 3) + C(90, 22, 5, G('#E8897B'));
  });

  A.def('word_yoyo', function () {
    return S('M60 64 Q62 30 60 6', '#9C8A74', 2) + C(60, 6, 4, 'none', 'stroke="#9C8A74" stroke-width="2"') +
      C(60, 70, 34, G('#B9A3E3')) + C(60, 70, 22, G('#E8897B')) + C(60, 70, 6, '#FFFFFF') + k.shine(44, 56, 6, 9, 30);
  });

  A.def('basket', function () {
    var weave = '';
    for (var x = 26; x <= 94; x += 12) weave += S('M' + x + ' 56 L' + (x + 4) + ' 100', '#9C6B43', 2);
    return k.ground(60, 108, 42) + S('M24 58 Q60 6 96 58', '#A8703F', 7) +
      P('M14 52 L106 52 L96 102 Q94 106 88 106 L32 106 Q26 106 24 102Z', G('#C98E5F')) + weave +
      S('M20 70 H100 M22 86 H98', '#9C6B43', 2) + R(10, 46, 100, 12, 6, G('#B47A4C'));
  });

  A.def('trace_icon', function () {
    return k.txt(52, 96, 'A', 100, 'none', 'stroke="#B9A3E3" stroke-width="4" stroke-dasharray="8 6"') +
      S('M24 96 L40 52', '#E8897B', 9) + C(24, 96, 6, '#E8897B') +
      P('M86 30 L104 12 L112 20 L94 38Z', G('#F7C948')) + P('M86 30 L94 38 L82 42Z', '#F4D6A9');
  });

  A.def('word_egg', function () {
    return k.ground(60, 106, 26) + E(60, 62, 30, 40, G('#FFF6E5'), 'stroke="#E7DCC8" stroke-width="2"') + k.shine(48, 44, 6, 12, 15);
  });
})();
