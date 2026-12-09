/* Original fruit illustrations (20). */
(function () {
  'use strict';
  var A = window.ORULOO.art;
  var k = A.k, G = k.G, E = k.E, C = k.C, R = k.R, P = k.P, S = k.S, rot = k.rot;

  function leaf(x, y, deg, c) { return P('M' + x + ' ' + y + ' q12 -14 24 -6 q-10 14 -24 6Z', G(c || '#7CC36B'), rot(deg || 0, x, y)); }
  function stem(d) { return S(d, '#7A4A2A', 4); }

  A.def('fruit_apple', function () {
    return k.ground(60, 108, 32) +
      P('M60 38 C48 28 22 32 24 60 C26 90 46 104 60 97 C74 104 94 90 96 60 C98 32 72 28 60 38Z', G('#E5484D')) +
      stem('M60 38 Q60 26 66 18') + leaf(64, 28, -10) + k.shine(42, 52, 7, 12, 20);
  });

  A.def('fruit_banana', function () {
    return k.ground(64, 106, 34) +
      P('M18 34 Q20 92 80 98 Q102 98 108 86 Q96 84 84 82 Q40 74 32 30Z', G('#F7D44C')) +
      S('M30 40 Q36 74 86 86', '#E2B92F', 2) + R(16, 26, 10, 10, 3, '#7A5A2A', rot(-20, 21, 31)) +
      P('M104 84 L112 84 L110 90 L104 90Z', '#7A5A2A') + k.shine(34, 56, 4, 14, -18);
  });

  A.def('fruit_orange', function () {
    var dots = '';
    [[44, 52], [70, 46], [80, 66], [52, 78], [66, 88], [38, 70]].forEach(function (p) { dots += C(p[0], p[1], 1.4, '#D9781E', 'opacity=".6"'); });
    return k.ground(60, 108, 32) + C(60, 66, 35, G('#F59A2E')) + dots +
      stem('M60 32 V26') + leaf(60, 28, -6, '#5FA36A') + k.shine(44, 50, 8, 12, 25);
  });

  A.def('fruit_mango', function () {
    return k.ground(62, 108, 32) +
      P('M28 72 C24 40 60 20 86 34 C106 46 100 86 74 98 C52 108 32 96 28 72Z', G('#F7C04A')) +
      E(80, 48, 15, 13, '#F07F5A', 'opacity=".45"') +
      stem('M84 32 Q88 24 94 22') + leaf(90, 24, 10, '#5FA36A') + k.shine(44, 64, 6, 14, 20);
  });

  A.def('fruit_watermelon', function () {
    var seeds = '';
    [[52, 58], [68, 58], [60, 72], [46, 76], [74, 76], [60, 48]].forEach(function (p) { seeds += E(p[0], p[1], 2, 3.4, '#35205E', rot(10, p[0], p[1])); });
    return k.ground(60, 110, 40) +
      P('M60 14 L108 88 Q60 108 12 88Z', G('#4E9A5A')) +
      P('M60 22 L101 86 Q60 101 19 86Z', '#E7F3D6') +
      P('M60 27 L96 83 Q60 95 24 83Z', G('#F25C6B')) + seeds;
  });

  A.def('fruit_strawberry', function () {
    var seeds = '';
    [[46, 50], [60, 48], [74, 50], [40, 64], [54, 62], [68, 62], [80, 64], [48, 76], [62, 76], [74, 76], [54, 88], [66, 88]].forEach(function (p) {
      seeds += E(p[0], p[1], 1.6, 2.6, '#F7D44C');
    });
    return k.ground(60, 110, 26) +
      P('M60 104 C28 88 22 52 34 40 C44 32 76 32 86 40 C98 52 92 88 60 104Z', G('#E5484D')) + seeds +
      P('M60 40 L46 28 L56 32 L60 20 L64 32 L74 28 Z', G('#5FA36A')) + P('M60 40 L38 38 L50 34Z', G('#5FA36A')) + P('M60 40 L82 38 L70 34Z', G('#5FA36A')) +
      k.shine(44, 56, 5, 10, 20);
  });

  A.def('fruit_grape', function () {
    var out = '';
    var rows = [[38, 50, 62, 74, 86], [44, 56, 68, 80], [50, 62, 74], [56, 68], [62]];
    rows.forEach(function (row, ri) {
      row.forEach(function (x) { out += C(x - 2, 40 + ri * 13, 8.6, G('#8E5BB5')); });
    });
    return k.ground(60, 110, 22) + stem('M60 34 Q60 22 66 16') + leaf(64, 24, -8, '#5FA36A') + out;
  });

  A.def('fruit_pineapple', function () {
    var marks = '';
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
      var x = 48 + c * 12 + (r % 2) * 6, y = 58 + r * 12;
      marks += S('M' + (x - 4) + ' ' + (y - 4) + ' L' + (x + 4) + ' ' + (y + 4) + ' M' + (x + 4) + ' ' + (y - 4) + ' L' + (x - 4) + ' ' + (y + 4), '#C98A1F', 2);
    }
    return k.ground(60, 112, 28) +
      P('M60 42 L50 10 L58 26 L60 4 L64 26 L72 10 Z', G('#5FA36A')) + P('M60 44 L36 22 L54 34Z', G('#4E9A5A')) + P('M60 44 L84 22 L66 34Z', G('#4E9A5A')) +
      E(60, 78, 27, 33, G('#F4B942')) + marks + k.shine(46, 66, 5, 12, 15);
  });

  A.def('fruit_papaya', function () {
    var seeds = '';
    [[56, 50], [64, 52], [58, 60], [64, 64], [56, 70], [62, 74], [58, 80]].forEach(function (p) { seeds += C(p[0], p[1], 3, '#35205E'); });
    return k.ground(60, 112, 30) +
      E(60, 62, 31, 46, G('#9CC45A')) + E(60, 62, 26, 41, G('#F58A3A')) +
      E(60, 64, 11, 24, '#F9D07A') + seeds;
  });

  A.def('fruit_pear', function () {
    return k.ground(60, 110, 30) +
      P('M60 24 C50 24 50 42 46 52 C28 62 26 98 60 102 C94 98 92 62 74 52 C70 42 70 24 60 24Z', G('#B5D35A')) +
      stem('M60 26 Q60 16 64 12') + leaf(62, 18, -12, '#5FA36A') + k.shine(46, 72, 6, 12, 15);
  });

  A.def('fruit_rambutan', function () {
    var hair = '';
    for (var i = 0; i < 24; i++) {
      var ang = i * Math.PI / 12;
      var x1 = 60 + 27 * Math.cos(ang), y1 = 64 + 27 * Math.sin(ang);
      var x2 = 60 + 39 * Math.cos(ang + 0.12), y2 = 64 + 39 * Math.sin(ang + 0.12);
      hair += S('M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Q' + (60 + 36 * Math.cos(ang - 0.1)).toFixed(1) + ' ' + (64 + 36 * Math.sin(ang - 0.1)).toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1), i % 3 ? '#D23A40' : '#8CC152', 3);
    }
    return k.ground(60, 110, 30) + hair + C(60, 64, 29, G('#E5484D')) + k.shine(48, 52, 6, 9, 25);
  });

  A.def('fruit_durian', function () {
    var sp = '';
    for (var i = 0; i < 14; i++) {
      var ang = i * Math.PI / 7;
      var bx = 60 + 34 * Math.cos(ang), by = 66 + 31 * Math.sin(ang);
      var tx = 60 + 44 * Math.cos(ang), ty = 66 + 41 * Math.sin(ang);
      var px = -Math.sin(ang) * 6, py = Math.cos(ang) * 6;
      sp += P('M' + (bx + px).toFixed(1) + ' ' + (by + py).toFixed(1) + ' L' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' L' + (bx - px).toFixed(1) + ' ' + (by - py).toFixed(1) + 'Z', '#8E9A36');
    }
    var inner = '';
    [[48, 56], [66, 50], [78, 68], [56, 74], [40, 72], [68, 86], [50, 90]].forEach(function (p) { inner += P('M' + (p[0] - 4) + ' ' + (p[1] + 3) + ' L' + p[0] + ' ' + (p[1] - 5) + ' L' + (p[0] + 4) + ' ' + (p[1] + 3) + 'Z', '#8E9A36'); });
    return sp + E(60, 66, 36, 33, G('#B5B84A')) + inner + stem('M60 34 V22') + k.shine(44, 54, 5, 9, 25);
  });

  A.def('fruit_salak', function () {
    var sc = '';
    for (var r = 0; r < 5; r++) for (var c = -2; c <= 2; c++) {
      var x = 60 + c * 11 + (r % 2) * 5, y = 50 + r * 11;
      if (Math.abs(x - 60) > 10 + r * 6) continue;
      sc += S('M' + (x - 4) + ' ' + y + ' L' + x + ' ' + (y + 5) + ' L' + (x + 4) + ' ' + y, '#C49064', 2);
    }
    return k.ground(60, 110, 28) +
      P('M60 20 C74 40 94 56 92 78 C90 98 76 106 60 106 C44 106 30 98 28 78 C26 56 46 40 60 20Z', G('#8A5A3A')) + sc +
      k.shine(46, 70, 5, 12, 15);
  });

  A.def('fruit_guava', function () {
    return k.ground(60, 110, 30) +
      P('M48 30 Q60 24 72 30 Q74 44 84 60 Q98 84 86 96 Q74 104 60 100 Q46 104 34 96 Q22 84 36 60 Q46 44 48 30Z', G('#F0607A')) +
      E(60, 99, 10, 3, '#B33A52') + stem('M60 28 V18') + leaf(60, 20, -10, '#5FA36A') + k.shine(46, 62, 5, 14, 15);
  });

  A.def('fruit_dragonfruit', function () {
    var sc = '';
    [[34, 52, -40], [86, 52, 40], [30, 76, -70], [90, 76, 70], [48, 40, -15], [72, 40, 15], [44, 96, -120], [76, 96, 120], [60, 70, 0]].forEach(function (p) {
      sc += '<g ' + rot(p[2], p[0], p[1]) + '>' + P('M' + (p[0] - 6) + ' ' + (p[1] + 6) + ' Q' + p[0] + ' ' + (p[1] - 2) + ' ' + p[0] + ' ' + (p[1] - 14) + ' Q' + (p[0] + 2) + ' ' + (p[1] - 2) + ' ' + (p[0] + 6) + ' ' + (p[1] + 6) + 'Z', '#F070A6') +
        C(p[0], p[1] - 13, 2.4, '#8CC152') + '</g>';
    });
    return k.ground(60, 110, 30) + E(60, 68, 31, 37, G('#E8478B')) + sc + k.shine(46, 56, 5, 11, 20);
  });

  A.def('fruit_avocado', function () {
    return k.ground(60, 110, 30) +
      P('M60 14 C46 14 42 34 36 48 C22 70 28 104 60 104 C92 104 98 70 84 48 C78 34 74 14 60 14Z', G('#3E7A3A')) +
      P('M60 22 C50 22 48 38 43 50 C32 70 36 98 60 98 C84 98 88 70 77 50 C72 38 70 22 60 22Z', G('#DDEBA0')) +
      C(60, 72, 15, G('#8A5A3A')) + k.shine(54, 66, 4, 5, 20);
  });

  A.def('fruit_melon', function () {
    return k.ground(60, 110, 32) + C(60, 66, 36, G('#A9CF7A')) +
      S('M60 30 Q40 66 60 102 M60 30 Q80 66 60 102 M60 30 Q24 66 60 102 M60 30 Q96 66 60 102 M26 60 Q60 70 94 60 M28 80 Q60 88 92 80', '#E8F3D2', 2) +
      stem('M60 30 V22') + k.shine(44, 50, 7, 11, 25);
  });

  A.def('fruit_coconut', function () {
    return k.ground(60, 110, 32) + C(60, 68, 36, G('#6DAA4A')) +
      E(60, 38, 14, 6, '#E9F1D0') + E(60, 38, 7, 3, '#C9D9A6') +
      S('M44 52 Q40 70 46 88 M76 52 Q80 70 74 88', '#5A8F3C', 2) + k.shine(42, 58, 7, 12, 20);
  });

  A.def('fruit_mangosteen', function () {
    var cap = '';
    [-60, -20, 20, 60].forEach(function (d) { cap += P('M60 42 Q48 34 50 24 Q58 28 60 42Z', G('#6FA04A'), rot(d, 60, 42)); });
    return k.ground(60, 110, 32) + C(60, 72, 32, G('#6B2D5C')) + cap + stem('M60 34 V22') + k.shine(44, 62, 6, 10, 25);
  });

  A.def('fruit_soursop', function () {
    var sp = '';
    [[42, 50], [58, 44], [74, 50], [36, 68], [52, 62], [68, 64], [82, 70], [44, 84], [60, 80], [76, 86], [54, 98], [68, 98]].forEach(function (p) {
      sp += S('M' + (p[0] - 3) + ' ' + (p[1] + 2) + ' Q' + p[0] + ' ' + (p[1] - 2) + ' ' + (p[0] + 4) + ' ' + (p[1] - 4), '#3E6E32', 2.4);
    });
    return k.ground(60, 112, 30) +
      E(60, 72, 30, 38, G('#5E9A4A'), rot(-12, 60, 72)) + sp +
      stem('M64 34 Q66 24 70 20') + leaf(68, 24, 0, '#4E8A3A') + k.shine(46, 60, 5, 12, 10);
  });
})();
