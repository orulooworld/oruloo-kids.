/* Extra original illustrations for the Phase 3 mini games. */
(function () {
  'use strict';
  var A = window.ORULOO.art;
  var k = A.k, G = k.G, E = k.E, C = k.C, R = k.R, P = k.P, S = k.S, rot = k.rot;

  /* Baby animals: the parent's artwork, smaller and rounder, with a little bow. */
  A.param('baby', function (artId) {
    return '<g transform="translate(16 22) scale(.74)">' + A.inner(artId) + '</g>' +
      P('M50 26 L42 20 L42 32Z', G('#F2A0B8')) + P('M50 26 L58 20 L58 32Z', G('#F2A0B8')) + C(50, 26, 3, '#E8897B');
  });

  A.def('baby_chicken', function () {
    return k.ground(60, 104, 26) +
      E(62, 76, 26, 23, G('#FBE07A')) + C(50, 50, 19, G('#FBE07A')) +
      P('M46 32 Q48 24 52 30 Q54 24 56 32Z', G('#F7C948')) +
      P('M34 50 L24 54 L34 58Z', '#F59A2E') + k.eye(47, 47, 0.9) + E(40, 56, 4, 2.4, '#F28C9E', 'opacity=".5"') +
      E(70, 78, 11, 8, G('#F7D44C'), rot(-15, 70, 78)) + S('M54 98 V106 M68 98 V106', '#F59A2E', 3);
  });

  /* Foods */
  A.def('food_grass', function () {
    var blades = '';
    for (var i = 0; i < 9; i++) {
      var x = 24 + i * 9, h = 46 + (i % 3) * 14;
      blades += P('M' + (x - 5) + ' 100 Q' + (x - 2) + ' ' + (100 - h * 0.6) + ' ' + (x + (i % 2 ? 6 : -6)) + ' ' + (100 - h) + ' Q' + (x + 2) + ' ' + (100 - h * 0.5) + ' ' + (x + 5) + ' 100Z', G(i % 2 ? '#6DB373' : '#5FA36A'));
    }
    return k.ground(60, 102, 40) + blades;
  });
  A.def('food_corn', function () {
    var kern = '';
    for (var r = 0; r < 7; r++) for (var c = 0; c < 3; c++) kern += E(50 + c * 10 + (r % 2) * 2, 28 + r * 10, 4.4, 4.6, G('#F7C948'));
    return P('M40 96 Q30 60 44 24 L54 100Z', G('#7CC36B')) + P('M80 96 Q90 60 76 24 L66 100Z', G('#6DB373')) +
      E(61, 58, 17, 40, G('#F2B84B')) + kern + P('M46 92 Q60 112 74 92 Q60 98 46 92Z', G('#5FA36A'));
  });
  A.def('food_bamboo', function () {
    function stalk(x, h, c) {
      var nodes = '';
      for (var y = 104 - 24; y > 104 - h; y -= 24) nodes += R(x - 1, y, 14, 4, 2, k.mix(c, '#000000', 0.2));
      return R(x, 104 - h, 12, h, 5, G(c)) + nodes;
    }
    return k.ground(60, 106, 38) + stalk(36, 92, '#8CC152') + stalk(56, 78, '#7CC36B') + stalk(76, 96, '#9CCF5A') +
      P('M88 14 Q104 8 110 20 Q98 22 88 14Z', G('#5FA36A')) + P('M48 30 Q30 20 22 32 Q36 36 48 30Z', G('#5FA36A'));
  });
  A.def('food_leaves', function () {
    var lv = '';
    [[40, 40, -30], [62, 30, 10], [80, 48, 40], [48, 62, -50], [74, 70, 60], [58, 52, 0]].forEach(function (p) {
      lv += E(p[0], p[1], 10, 20, G('#5FA36A'), rot(p[2], p[0], p[1]));
    });
    return k.ground(60, 106, 30) + S('M60 104 Q58 80 60 60 M60 80 Q48 70 40 40 M60 70 Q72 60 80 48', '#8A5A3A', 4) + lv;
  });

  /* Sorting areas */
  A.param('basket', function (c) {
    var weave = '';
    for (var x = 26; x <= 94; x += 12) weave += S('M' + x + ' 56 L' + (x + 4) + ' 100', 'rgba(0,0,0,.18)', 2);
    return k.ground(60, 108, 42) + S('M24 58 Q60 6 96 58', k.mix(c, '#000000', 0.25), 7) +
      P('M14 52 L106 52 L96 102 Q94 106 88 106 L32 106 Q26 106 24 102Z', G(c)) + weave +
      S('M20 70 H100 M22 86 H98', 'rgba(0,0,0,.15)', 2) + R(10, 46, 100, 12, 6, G(k.mix(c, '#000000', 0.12)));
  });
  A.def('zone_pen', function () {
    var posts = '';
    for (var x = 12; x <= 108; x += 16) posts += R(x - 4, 40, 8, 56, 3, G('#C98E5F'));
    return R(4, 74, 112, 32, 14, G('#9CCF5A')) + posts + R(6, 52, 108, 8, 4, G('#B47A4C')) + R(6, 72, 108, 8, 4, G('#B47A4C')) +
      C(30, 28, 8, '#FFFFFF') + C(40, 26, 10, '#FFFFFF') + C(52, 30, 7, '#FFFFFF');
  });
  A.def('zone_parking', function () {
    return R(6, 30, 108, 76, 12, G('#8E8A98')) + S('M40 36 V100 M80 36 V100', '#FFFFFF', 4) +
      R(44, 6, 32, 28, 8, G('#4C98C8')) + k.txt(60, 28, 'P', 24, '#FFFFFF');
  });
  A.def('zone_toybox', function () {
    return k.ground(60, 108, 44) + P('M14 30 L106 30 L100 16 L20 16Z', G('#B9A3E3')) +
      R(14, 40, 92, 64, 10, G('#8E5BB5')) + R(14, 30, 92, 14, 6, G('#A98BD6')) +
      k.star(60, 72, 14, 6, '#F7D04A') + C(34, 64, 5, '#F2A0B8') + C(86, 82, 5, '#8DB5A5');
  });

  /* Colored objects for color sorting */
  A.param('flower', function (c) {
    var pet = '';
    for (var i = 0; i < 6; i++) pet += E(60, 26, 11, 16, G(c), rot(i * 60, 60, 44));
    return S('M60 58 Q58 84 60 108', '#5FA36A', 5) + pet + C(60, 44, 10, G('#F7D04A'));
  });

  /* Everyday sound sources */
  A.def('obj_clock', function () {
    return k.ground(60, 108, 32) + C(32, 22, 10, G('#E8897B')) + C(88, 22, 10, G('#E8897B')) +
      C(60, 62, 40, G('#E8897B')) + C(60, 62, 31, '#FFFFFF') +
      S('M60 62 V40 M60 62 L74 70', '#35205E', 4) + C(60, 62, 3.5, '#35205E') +
      S('M60 35 V38 M87 62 H84 M60 89 V86 M33 62 H36', '#B9A3E3', 3) + S('M40 100 L34 108 M80 100 L86 108', '#35205E', 4);
  });
  A.def('obj_drum', function () {
    return k.ground(60, 108, 40) + R(20, 44, 80, 52, 8, G('#E5484D')) +
      S('M20 52 L40 92 L60 52 L80 92 L100 52', '#F7D04A', 3) +
      E(60, 44, 40, 12, G('#FFF6EA'), 'stroke="#E4D6F0" stroke-width="2"') + E(60, 96, 40, 10, '#C93A3F') +
      S('M28 10 L50 38 M92 10 L70 38', '#A8703F', 5) + C(28, 10, 5, G('#F4D6A9')) + C(92, 10, 5, G('#F4D6A9'));
  });

  /* Puzzle scene */
  A.def('scene_landscape', function () {
    return R(0, 0, 120, 120, 0, G('#BEE3F8')) + C(94, 24, 13, G('#F7C948')) +
      P('M-10 92 L34 38 L74 92Z', G('#8DB5A5')) + P('M40 92 L78 48 L130 92Z', G('#6E9C8B')) +
      P('M34 38 L26 48 L31 46 L36 51 L42 47Z', '#FFFFFF') +
      R(0, 86, 120, 34, 0, G('#9CCF5A')) + C(22, 22, 8, '#FFFFFF') + C(32, 20, 10, '#FFFFFF') + C(42, 24, 7, '#FFFFFF') +
      R(78, 74, 6, 22, 2, G('#9C6B43')) + C(81, 70, 12, G('#5FA36A')) +
      C(20, 102, 4, '#F2A0B8') + C(32, 108, 4, '#F7C948') + C(98, 104, 4, '#E8897B');
  });
})();
