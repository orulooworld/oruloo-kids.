/* Original vehicle illustrations (20), side view facing right. No weapons on any vehicle. */
(function () {
  'use strict';
  var A = window.ORULOO.art;
  var k = A.k, G = k.G, E = k.E, C = k.C, R = k.R, P = k.P, S = k.S, rot = k.rot;
  var GLASS = '#BEE3F8';

  function waves() { return S('M4 106 Q16 98 28 106 T52 106 T76 106 T100 106 T124 106', '#7FC4EE', 4); }
  function road() { return R(6, 98, 108, 4, 2, '#D9CFC2'); }
  function eyeLight(x, y) { return C(x, y, 4, '#FCE6B8') + C(x, y, 2, '#F7C948'); }

  function car(color, sign) {
    return road() +
      P('M12 78 Q12 62 26 60 L38 60 Q46 42 60 42 L78 42 Q90 44 96 60 L102 61 Q112 63 112 76 Q112 86 104 86 L18 86 Q12 86 12 78Z', G(color)) +
      P('M44 60 Q50 48 60 48 L66 48 L66 60Z', GLASS) + P('M70 48 L78 48 Q86 50 90 60 L70 60Z', GLASS) +
      eyeLight(106, 70) + R(12, 72, 8, 6, 2, '#E8473B') + k.wheel(34, 88, 11) + k.wheel(90, 88, 11) +
      k.shine(40, 66, 12, 3) + (sign ? R(48, 32, 24, 10, 3, G('#F7C948')) + k.txt(60, 40.5, 'TAKSI', 7.4, '#35205E') : '');
  }

  A.def('vehicle_car', function () { return car('#E5484D'); });
  A.param('car', function (c) { return car(c); });
  A.def('vehicle_taxi', function () { return car('#4FA7DE', true); });

  A.def('vehicle_bus', function () {
    var win = '';
    for (var i = 0; i < 4; i++) win += R(18 + i * 18, 42, 14, 16, 3, GLASS);
    return road() + R(10, 32, 100, 56, 12, G('#F7C948')) + win +
      R(92, 42, 14, 30, 3, GLASS) + R(10, 66, 100, 5, 2, '#E8897B') + eyeLight(104, 80) +
      k.wheel(30, 88, 11) + k.wheel(88, 88, 11) + k.shine(30, 38, 14, 2.6);
  });

  A.def('vehicle_bicycle', function () {
    return road() +
      C(30, 80, 18, 'none', 'stroke="#3A3340" stroke-width="5"') + C(90, 80, 18, 'none', 'stroke="#3A3340" stroke-width="5"') +
      C(30, 80, 3, '#9C95A8') + C(90, 80, 3, '#9C95A8') +
      S('M30 80 L50 54 L80 54 L90 80 M50 54 L60 80 L80 54 M60 80 L30 80', '#E8897B', 5) +
      S('M44 46 H58 M50 46 L50 54', '#35205E', 4) + S('M80 54 L84 40 L94 38', '#35205E', 4) + C(60, 80, 5, '#35205E');
  });

  A.def('vehicle_motorbike', function () {
    return road() +
      k.wheel(28, 84, 15) + k.wheel(92, 84, 15) +
      P('M36 84 Q34 66 52 64 L78 64 Q82 52 80 42 L88 40 Q96 58 94 72 L100 84Z', G('#4C98C8')) +
      E(58, 62, 17, 6, G('#3A3340')) + S('M82 42 L80 34 L92 32', '#3A3340', 4) + eyeLight(92, 50) +
      k.shine(52, 72, 10, 3);
  });

  A.def('vehicle_truck', function () {
    return road() + R(8, 32, 70, 54, 6, G('#F59A2E')) +
      P('M80 46 L98 46 Q108 48 110 64 L110 86 L80 86Z', G('#4C98C8')) + P('M86 52 L98 52 Q102 54 104 64 L86 64Z', GLASS) +
      eyeLight(106, 76) + k.wheel(26, 90, 11) + k.wheel(52, 90, 11) + k.wheel(94, 90, 11) + k.shine(28, 40, 14, 3);
  });

  A.def('vehicle_train', function () {
    return R(4, 100, 112, 4, 2, '#9C8A74') +
      C(84, 18, 7, '#EEE7F3') + C(94, 10, 5, '#EEE7F3') +
      R(14, 30, 34, 58, 6, G('#5FA36A')) + R(20, 38, 22, 16, 3, GLASS) +
      R(44, 52, 54, 34, 14, G('#E5484D')) + R(76, 28, 12, 24, 3, G('#3A3340')) +
      P('M98 76 L112 92 L98 92Z', '#3A3340') + eyeLight(98, 64) +
      R(44, 64, 54, 4, 2, '#F7C948') +
      k.wheel(28, 92, 9) + k.wheel(56, 92, 9) + k.wheel(80, 92, 9) + k.shine(56, 58, 12, 3);
  });

  A.def('vehicle_ambulance', function () {
    return road() +
      P('M10 44 Q10 34 20 34 L76 34 Q84 34 90 44 L104 60 Q112 62 112 72 L112 86 L10 86Z', G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="2"') +
      P('M82 42 L96 58 L82 58Z', GLASS) + R(10, 66, 102, 6, 2, '#E5484D') +
      R(34, 42, 8, 22, 2, '#E5484D') + R(27, 49, 22, 8, 2, '#E5484D') +
      R(46, 26, 14, 8, 3, '#E5484D') + R(62, 26, 10, 8, 3, '#4C98C8') +
      eyeLight(106, 76) + k.wheel(32, 88, 11) + k.wheel(88, 88, 11);
  });

  A.def('vehicle_firetruck', function () {
    var rungs = '';
    for (var i = 0; i < 6; i++) rungs += S('M' + (22 + i * 11) + ' ' + (37 - i * 1.1) + ' V' + (29 - i * 1.1), '#E7DCEB', 2.4);
    return road() + R(8, 44, 76, 42, 6, G('#E5484D')) +
      R(82, 40, 28, 46, 8, G('#E5484D')) + R(88, 46, 16, 14, 3, GLASS) +
      S('M14 38 L84 30 M14 30 L84 22', '#E7DCEB', 3) + rungs +
      C(40, 66, 9, '#F7C948') + C(40, 66, 4, '#E8897B') + R(90, 32, 12, 8, 3, '#4C98C8') +
      eyeLight(106, 76) + k.wheel(26, 88, 11) + k.wheel(58, 88, 11) + k.wheel(96, 88, 11);
  });

  A.def('vehicle_tractor', function () {
    return road() +
      R(28, 24, 30, 6, 3, G('#3A3340')) + R(31, 30, 4, 26, 2, '#3A3340') + R(51, 30, 4, 26, 2, '#3A3340') + R(35, 34, 16, 16, 2, GLASS) +
      R(28, 54, 64, 22, 6, G('#7CC36B')) + R(80, 34, 5, 20, 2, '#3A3340') +
      C(36, 76, 22, G('#3A3340')) + C(36, 76, 10, '#F7C948') + C(92, 86, 12, G('#3A3340')) + C(92, 86, 5, '#F7C948') +
      k.shine(60, 60, 12, 3);
  });

  A.def('vehicle_boat', function () {
    return waves() +
      P('M14 74 L106 74 Q100 96 84 98 L36 98 Q20 96 14 74Z', G('#B07A4E')) + R(14, 74, 92, 5, 2, '#8A5A3A') +
      S('M60 74 V18', '#7A4A2A', 4) +
      P('M63 20 L63 68 L100 68Z', G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') +
      P('M57 26 L57 68 L26 68Z', G('#F59A2E'));
  });

  A.def('vehicle_ship', function () {
    return waves() +
      R(56, 14, 14, 22, 3, G('#E5484D')) + R(56, 14, 14, 6, 2, '#3A3340') +
      R(40, 34, 44, 16, 4, G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') +
      R(26, 50, 70, 20, 4, G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') +
      C(38, 60, 4, GLASS) + C(52, 60, 4, GLASS) + C(66, 60, 4, GLASS) + C(80, 60, 4, GLASS) +
      P('M6 70 L114 70 L100 98 L20 98Z', G('#3D5A99')) + R(12, 76, 98, 5, 2, '#E5484D');
  });

  A.def('vehicle_submarine', function () {
    return C(16, 40, 4, '#BEE3F8') + C(10, 28, 3, '#BEE3F8') + C(20, 22, 2.4, '#BEE3F8') +
      R(48, 34, 24, 22, 6, G('#F59A2E')) + S('M60 34 V20 H72', '#3A3340', 4) +
      E(60, 68, 46, 22, G('#F59A2E')) +
      C(42, 68, 7, GLASS, 'stroke="#3A3340" stroke-width="3"') + C(62, 68, 7, GLASS, 'stroke="#3A3340" stroke-width="3"') + C(82, 68, 7, GLASS, 'stroke="#3A3340" stroke-width="3"') +
      P('M14 60 L6 52 L6 84 L14 76Z', '#3A3340') + waves() + k.shine(52, 54, 14, 3);
  });

  A.def('vehicle_ferry', function () {
    var w1 = '', w2 = '';
    for (var i = 0; i < 7; i++) w1 += R(20 + i * 12, 54, 8, 8, 2, '#4C98C8');
    for (var j = 0; j < 4; j++) w2 += R(36 + j * 12, 38, 8, 8, 2, '#4C98C8');
    return waves() +
      R(70, 20, 10, 14, 3, G('#4C98C8')) +
      R(32, 34, 56, 16, 4, G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') + w2 +
      R(14, 48, 92, 22, 4, G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') + w1 +
      P('M4 70 L116 70 L104 98 L16 98Z', G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') +
      R(10, 78, 100, 6, 2, '#4C98C8') + P('M104 70 L116 70 L110 84Z', '#E5484D');
  });

  A.def('vehicle_jetski', function () {
    return waves() +
      P('M4 84 Q10 70 20 78 Q14 86 22 92 Q10 94 4 84Z', '#BEE3F8') +
      P('M16 80 Q14 66 30 66 L70 66 Q92 64 106 72 Q112 78 106 86 L26 88 Q16 88 16 80Z', G('#E5484D')) +
      R(16, 80, 92, 6, 3, '#FFFFFF', 'opacity=".8"') +
      E(50, 64, 17, 6, G('#3A3340')) + S('M76 64 L82 48 L92 46', '#3A3340', 4) + k.shine(40, 72, 12, 3);
  });

  A.def('vehicle_plane', function () {
    var win = '';
    for (var i = 0; i < 5; i++) win += C(46 + i * 10, 58, 3, GLASS);
    return P('M16 58 L10 32 L24 32 L36 56Z', G('#E5484D')) +
      E(62, 62, 50, 13, G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') +
      P('M100 56 Q108 56 110 62 L100 62Z', GLASS) + win +
      P('M48 64 L74 64 L58 96 L44 96Z', G('#4C98C8')) + P('M20 62 L34 62 L26 74 L18 74Z', G('#4C98C8'));
  });

  A.def('vehicle_helicopter', function () {
    return S('M10 34 H104', '#3A3340', 4) + R(54, 34, 6, 12, 2, '#3A3340') +
      R(80, 60, 32, 8, 4, G('#F7C948')) + C(110, 58, 8, 'none', 'stroke="#3A3340" stroke-width="3"') +
      E(56, 66, 32, 22, G('#F7C948')) + P('M66 50 Q86 52 86 66 L66 66Z', GLASS) +
      S('M30 96 H84 M42 86 V96 M70 86 V96', '#3A3340', 4) + k.shine(44, 56, 12, 4);
  });

  A.def('vehicle_balloon', function () {
    return P('M60 12 C28 12 20 46 34 66 C42 78 52 84 54 88 L66 88 C68 84 78 78 86 66 C100 46 92 12 60 12Z', G('#E5484D')) +
      P('M60 12 C48 14 44 46 52 70 L56 88 L64 88 L68 70 C76 46 72 14 60 12Z', G('#F7C948')) +
      P('M60 12 C56 16 56 50 58 88 L62 88 C64 50 64 16 60 12Z', G('#4C98C8')) +
      S('M54 88 L52 98 M66 88 L68 98', '#7A4A2A', 2) + R(48, 96, 24, 16, 4, G('#B07A4E')) + k.shine(42, 34, 6, 12, 20);
  });

  A.def('vehicle_jet', function () {
    return P('M18 62 L10 38 L28 58Z', G('#7E8898')) +
      P('M10 64 L92 56 Q114 62 92 68Z', G('#9AA4B2')) +
      P('M40 64 L78 64 L50 94Z', G('#7E8898')) + P('M40 60 L70 60 L52 40Z', G('#B4BCC8')) +
      E(86, 58, 11, 5, GLASS) + k.star(30, 63, 5, 2.2, '#F7C948') + k.shine(60, 60, 14, 2);
  });

  A.def('vehicle_rocket', function () {
    return P('M50 92 Q60 118 70 92Z', '#F7C948') + P('M54 92 Q60 108 66 92Z', '#F59A2E') +
      P('M44 70 L30 92 L46 88Z', G('#E5484D')) + P('M76 70 L90 92 L74 88Z', G('#E5484D')) +
      P('M60 8 Q84 30 80 90 L40 90 Q36 30 60 8Z', G('#FFFFFF'), 'stroke="#E4D6F0" stroke-width="1.5"') +
      P('M60 8 Q72 18 77 30 L43 30 Q48 18 60 8Z', G('#E5484D')) +
      C(60, 50, 10, GLASS, 'stroke="#4C98C8" stroke-width="4"') + k.shine(50, 46, 3, 14);
  });
})();
