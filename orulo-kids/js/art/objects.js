/* Original everyday-object illustrations: body parts, home, clothes, toys, nature. */
(function () {
  'use strict';
  var A = window.ORULOO.art;
  var k = A.k, G = k.G, E = k.E, C = k.C, R = k.R, P = k.P, S = k.S, rot = k.rot;
  var D = k.DARK;
  var SKIN = '#F6CBA3';
  var HL = 'stroke="#E8897B" stroke-width="4" stroke-dasharray="7 5" class="hl"';
  var OUT = 'stroke="#E4D6F0" stroke-width="2"';

  /* A child's face; `part` gets a dashed coral highlight ring. */
  function kid(part) {
    var hl = {
      head: C(60, 58, 46, 'none', HL),
      eyes: E(60, 58, 30, 13, 'none', HL),
      nose: C(60, 70, 9, 'none', HL),
      mouth: E(60, 82, 15, 9, 'none', HL),
      ears: C(22, 62, 12, 'none', HL) + C(98, 62, 12, 'none', HL)
    }[part] || '';
    return C(22, 62, 8, G(SKIN)) + C(98, 62, 8, G(SKIN)) +
      C(60, 60, 36, G(SKIN)) +
      P('M24 56 Q22 20 60 20 Q98 20 96 56 Q88 34 60 32 Q36 32 24 56Z', G('#5B3A29')) +
      k.eyes(46, 74, 58) + E(60, 70, 4, 5, '#E9A985') +
      P('M50 80 Q60 90 70 80 Q60 84 50 80Z', '#E5484D') + k.blush(38, 82, 72) + hl;
  }

  function hand(finger) {
    var f = [[38, 34, -18], [50, 24, -6], [62, 22, 4], [74, 28, 14]];
    var out = '';
    f.forEach(function (p) { out += R(p[0] - 6, p[1], 12, 40, 6, G(SKIN), rot(p[2], p[0], p[1] + 40)); });
    out += R(84, 60, 12, 30, 6, G(SKIN), rot(52, 84, 76));
    out += E(58, 78, 26, 24, G(SKIN));
    if (finger) out += C(52, 28, 11, 'none', HL) + C(64, 26, 11, 'none', HL) + C(40, 36, 11, 'none', HL) + C(76, 32, 11, 'none', HL);
    return k.ground(60, 110, 26) + out + S('M50 86 Q58 92 66 86', '#E9A985', 2);
  }

  A.def('obj_head', function () { return kid('head'); });
  A.def('obj_eye', function () { return kid('eyes'); });
  A.def('obj_nose', function () { return kid('nose'); });
  A.def('obj_mouth', function () { return kid('mouth'); });
  A.def('obj_ear', function () { return kid('ears'); });
  A.def('obj_hand', function () { return hand(false); });
  A.def('obj_finger', function () { return hand(true); });
  A.def('obj_foot', function () {
    return k.ground(64, 108, 36) + R(42, 10, 26, 66, 12, G(SKIN)) + R(40, 10, 30, 18, 6, G('#4C98C8')) +
      P('M42 70 Q40 100 60 102 L96 102 Q108 100 104 90 Q100 82 84 82 L68 72Z', G(SKIN)) +
      C(98, 88, 4.6, G(SKIN)) + C(90, 86, 4, G(SKIN)) + C(83, 85, 3.6, G(SKIN)) + C(77, 85, 3.2, G(SKIN));
  });

  A.def('obj_table', function () {
    return k.ground(60, 106, 46) + R(22, 54, 9, 48, 3, G('#A8703F')) + R(89, 54, 9, 48, 3, G('#A8703F')) +
      R(10, 42, 100, 14, 6, G('#C98E5F')) + k.shine(40, 46, 18, 2.4);
  });

  A.def('obj_chair', function () {
    return k.ground(60, 108, 34) + R(32, 16, 10, 50, 4, G('#C98E5F')) + R(78, 16, 10, 50, 4, G('#C98E5F')) +
      R(32, 20, 56, 9, 4, G('#C98E5F')) + R(32, 36, 56, 9, 4, G('#C98E5F')) +
      R(28, 62, 64, 11, 4, G('#A8703F')) + R(32, 72, 8, 32, 3, G('#A8703F')) + R(80, 72, 8, 32, 3, G('#A8703F'));
  });

  A.def('obj_plate', function () {
    return k.ground(60, 92, 46) + E(60, 70, 48, 20, G('#FFFFFF'), OUT) + E(60, 68, 31, 11, '#F3EEF8') +
      E(60, 68, 31, 11, 'none', 'stroke="#E4D6F0" stroke-width="2"');
  });

  A.def('obj_glass', function () {
    return k.ground(60, 106, 22) +
      P('M38 20 L82 20 L76 100 L44 100Z', '#E3F2FD', 'stroke="#BEE3F8" stroke-width="3"') +
      P('M41 50 L79 50 L76 100 L44 100Z', G('#7FC4EE'), 'opacity=".85"') + k.shine(48, 48, 3, 20, 4);
  });

  A.def('obj_spoon', function () {
    return k.ground(60, 110, 20) + R(55, 50, 10, 58, 5, G('#C9CED8'), rot(10, 60, 79)) +
      E(56, 32, 17, 23, G('#C9CED8'), rot(10, 56, 32)) + E(56, 32, 11, 16, '#E7EAF0', rot(10, 56, 32)) + k.shine(50, 26, 3, 7, 10);
  });

  A.def('obj_bed', function () {
    return k.ground(64, 104, 48) + R(10, 34, 14, 66, 5, G('#A8703F')) + R(100, 62, 10, 38, 4, G('#A8703F')) +
      R(18, 62, 90, 22, 7, G('#FFFFFF'), OUT) + E(38, 58, 15, 9, G('#FFFFFF'), OUT) +
      R(46, 56, 62, 30, 9, G('#8DB5A5')) + R(18, 84, 90, 8, 3, G('#C98E5F'));
  });

  A.def('obj_lamp', function () {
    return C(60, 38, 34, '#FCE6B8', 'opacity=".55"') + k.ground(60, 102, 26) +
      R(57, 56, 6, 34, 3, G('#9C8A74')) + E(60, 94, 22, 7, G('#9C8A74')) +
      P('M40 20 L80 20 L94 58 L26 58Z', G('#F4D6A9')) + E(60, 58, 34, 4, '#E8C489');
  });

  A.def('obj_door', function () {
    return R(26, 8, 68, 104, 6, G('#E7DCEB')) + R(32, 14, 56, 98, 5, G('#C98E5F')) +
      R(40, 22, 40, 32, 4, '#B47A4C') + R(40, 62, 40, 40, 4, '#B47A4C') + C(80, 62, 4.4, G('#F7C948'));
  });

  A.def('obj_shirt', function () {
    return k.ground(60, 108, 34) +
      P('M40 22 L52 18 Q60 28 68 18 L80 22 L102 40 L90 56 L82 48 L82 102 L38 102 L38 48 L30 56 L18 40Z', G('#E8897B')) +
      P('M52 18 Q60 28 68 18 Q60 34 52 18Z', '#C96E61') + C(60, 60, 8, '#F7C948');
  });

  A.def('obj_pants', function () {
    return k.ground(60, 108, 34) + P('M34 22 L86 22 L92 104 L66 104 L60 52 L54 104 L28 104Z', G('#4C98C8')) +
      R(34, 18, 52, 10, 3, G('#3D7FAD')) + S('M40 36 Q46 42 52 36 M80 36 Q74 42 68 36', '#3D7FAD', 2);
  });

  A.def('obj_shoe', function () {
    return k.ground(60, 96, 48) +
      P('M14 78 Q14 54 30 50 L48 48 Q56 60 72 64 L96 70 Q108 74 108 84 L108 86 L14 86Z', G('#3A3340')) +
      R(12, 84, 98, 8, 4, '#FFFFFF', OUT) + S('M50 58 L58 52 M56 62 L64 56 M62 66 L70 60', '#FFFFFF', 2.4) + k.shine(28, 62, 8, 3, -10);
  });

  A.def('obj_sandal', function () {
    return k.ground(60, 110, 26) + E(60, 62, 24, 46, G('#F59A2E')) + E(60, 62, 18, 40, '#F7B867') +
      S('M42 54 Q50 36 60 30 Q70 36 78 54', '#5FA36A', 6) + C(60, 30, 4, '#4E8A4A');
  });

  A.def('obj_hat', function () {
    return k.ground(60, 98, 46) + P('M22 74 Q22 30 60 30 Q98 30 98 74Z', G('#5FA36A')) +
      P('M58 74 L112 74 Q114 86 96 86 L58 86Z', G('#4E8A4A')) + R(22, 70, 78, 6, 3, '#4E8A4A') + C(60, 30, 5, '#F7C948') + k.shine(40, 46, 6, 12, 20);
  });

  A.def('obj_socks', function () {
    return k.ground(64, 108, 28) +
      P('M44 14 L72 14 L72 64 L92 76 Q106 86 96 100 Q86 108 72 100 L50 88 Q42 82 44 70Z', G('#F4D6A9')) +
      R(44, 20, 28, 7, 3, '#E8897B') + R(44, 32, 28, 7, 3, '#8DB5A5') +
      P('M80 82 Q100 82 98 98 Q88 104 80 98Z', '#E8897B', 'opacity=".75"');
  });

  A.def('obj_doll', function () {
    return k.ground(60, 110, 28) +
      S('M46 66 L32 84 M74 66 L88 84', G(SKIN), 7) +
      S('M52 96 V108 M68 96 V108', '#F6CBA3', 7) +
      P('M60 50 L86 98 L34 98Z', G('#B9A3E3')) +
      C(60, 38, 19, G(SKIN)) +
      P('M40 40 Q38 16 60 16 Q82 16 80 40 Q76 26 60 24 Q44 26 40 40Z', G('#E5484D')) +
      C(40, 44, 6, G('#E5484D')) + C(80, 44, 6, G('#E5484D')) +
      k.eyes(53, 67, 38, 0.75) + k.smile(60, 46, 4) + k.blush(48, 72, 44);
  });

  A.def('obj_ball', function () {
    return k.ground(60, 106, 32) + C(60, 62, 36, G('#FFFFFF'), OUT) +
      P('M60 26 Q36 44 36 62 Q36 80 60 98 Q48 80 48 62 Q48 44 60 26Z', G('#E5484D')) +
      P('M60 26 Q84 44 84 62 Q84 80 60 98 Q72 80 72 62 Q72 44 60 26Z', G('#4C98C8')) +
      P('M60 26 Q52 44 52 62 Q52 80 60 98 Q68 80 68 62 Q68 44 60 26Z', G('#F7C948')) + k.shine(44, 46, 6, 9, 25);
  });

  A.def('obj_toycar', function () {
    return '<g transform="translate(10 10) scale(.84)">' + A.inner('car:#F59A2E') + '</g>' +
      S('M14 84 Q8 70 18 64', '#7A4A2A', 2) + C(18, 62, 4, 'none', 'stroke="#7A4A2A" stroke-width="2"');
  });

  A.def('obj_blocks', function () {
    return k.ground(60, 102, 44) +
      R(18, 60, 38, 38, 7, G('#E8897B')) + R(62, 60, 38, 38, 7, G('#8DB5A5')) + R(40, 22, 38, 38, 7, G('#F7C948')) +
      k.txt(37, 88, 'A', 24, '#FFFFFF') + k.txt(81, 88, 'B', 24, '#FFFFFF') + k.txt(59, 50, 'C', 24, '#FFFFFF');
  });

  A.def('obj_teddy', function () {
    return k.ground(60, 110, 30) +
      C(38, 94, 10, G('#C9925E')) + C(82, 94, 10, G('#C9925E')) +
      E(60, 84, 23, 22, G('#C9925E')) + E(60, 88, 13, 12, '#EBD0AE') +
      C(36, 74, 9, G('#C9925E')) + C(84, 74, 9, G('#C9925E')) +
      C(40, 28, 10, G('#C9925E')) + C(80, 28, 10, G('#C9925E')) + C(40, 28, 5, '#EBD0AE') + C(80, 28, 5, '#EBD0AE') +
      C(60, 44, 23, G('#C9925E')) + E(60, 52, 11, 8, '#EBD0AE') + E(60, 48, 4, 3, D) +
      k.eyes(51, 69, 40, 0.8) + P('M50 64 L60 68 L70 64 L70 72 L60 68 L50 72Z', '#E8897B');
  });

  A.def('obj_kite', function () {
    return S('M60 96 Q50 104 60 110 Q70 116 62 120', '#7A4A2A', 2) +
      P('M56 102 L52 96 L60 98Z', '#E8897B') + P('M64 110 L68 104 L60 106Z', '#8DB5A5') +
      P('M60 8 L92 48 L60 96 L28 48Z', G('#E8897B')) + P('M60 8 L92 48 L60 48Z', G('#F7C948')) + P('M60 48 L60 96 L28 48Z', G('#F7C948')) +
      S('M60 8 V96 M28 48 H92', '#7A4A2A', 2);
  });

  A.def('obj_sun', function () {
    var rays = '';
    for (var i = 0; i < 12; i++) rays += P('M60 6 L66 22 L54 22Z', G('#F7C948'), rot(i * 30, 60, 60));
    return rays + C(60, 60, 30, G('#F7C948')) + k.eyes(50, 70, 56) + k.smile(60, 68, 7) + k.blush(43, 77, 66);
  });

  A.def('obj_moon', function () {
    return '<mask id="mskMoon"><rect width="120" height="120" fill="#fff"/><circle cx="80" cy="46" r="34" fill="#000"/></mask>' +
      C(58, 62, 42, G('#F4D6A9'), 'mask="url(#mskMoon)"') +
      S('M34 64 Q38 68 42 64', k.DARK, 2.6) + E(40, 74, 5, 3, '#F28C9E', 'opacity=".5"') +
      C(98, 92, 2.6, '#F7C948') + C(104, 76, 1.8, '#F7C948');
  });

  A.def('obj_star', function () {
    return k.star(60, 62, 46, 20, G('#F7C948')) + k.eyes(52, 68, 60, 0.75) + k.smile(60, 68, 5);
  });

  A.def('obj_cloud', function () {
    return C(36, 70, 20, '#FFFFFF', OUT) + C(60, 56, 27, '#FFFFFF', OUT) + C(86, 68, 21, '#FFFFFF', OUT) +
      R(24, 66, 74, 26, 13, '#FFFFFF') + E(60, 88, 34, 4, '#E4D6F0', 'opacity=".7"') +
      k.eyes(52, 70, 68, 0.8) + k.smile(61, 76, 5);
  });

  A.def('obj_rain', function () {
    var drops = '';
    [[38, 84], [58, 92], [78, 84], [48, 104], [70, 106]].forEach(function (p) {
      drops += P('M' + p[0] + ' ' + (p[1] - 8) + ' Q' + (p[0] + 6) + ' ' + p[1] + ' ' + p[0] + ' ' + (p[1] + 4) + ' Q' + (p[0] - 6) + ' ' + p[1] + ' ' + p[0] + ' ' + (p[1] - 8) + 'Z', G('#4C98C8'));
    });
    return C(36, 50, 18, G('#B4C4DA')) + C(60, 38, 24, G('#B4C4DA')) + C(84, 50, 18, G('#B4C4DA')) + R(24, 46, 74, 24, 12, G('#B4C4DA')) + drops;
  });

  A.def('obj_tree', function () {
    return k.ground(60, 108, 30) + R(52, 62, 16, 44, 5, G('#9C6B43')) +
      C(40, 54, 20, G('#5FA36A')) + C(80, 54, 20, G('#5FA36A')) + C(60, 38, 28, G('#6DB373')) + C(60, 62, 20, G('#5FA36A'));
  });

  A.def('obj_flower', function () {
    var pet = '';
    for (var i = 0; i < 6; i++) pet += E(60, 24, 10, 15, G('#F2A0B8'), rot(i * 60, 60, 42));
    return S('M60 54 Q58 80 60 108', '#5FA36A', 5) + P('M60 84 Q78 70 88 78 Q76 92 60 84Z', G('#7CC36B')) +
      pet + C(60, 42, 11, G('#F7C948'));
  });

  A.def('obj_mountain', function () {
    return P('M4 104 L44 32 L84 104Z', G('#8DB5A5')) + P('M44 104 L80 44 L116 104Z', G('#6E9C8B')) +
      P('M44 32 L34 50 L40 46 L46 52 L52 46 L54 50Z', '#FFFFFF') + P('M80 44 L72 58 L78 54 L84 58 L88 56Z', '#FFFFFF') +
      R(2, 102, 116, 6, 3, '#9CC45A');
  });
})();
