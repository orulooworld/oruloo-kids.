/*
 * Phase 3 — Mini Games Library ("AYO BERMAIN!"). 14 games built on the shared engines.
 * Every game: start screen with difficulty, playing, gentle feedback, completion, restart and exit.
 * Content is reused from Phase 2 (js/data/*.js) and the shared art kit.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var act = O.activity;
  var ALL = ['1-2', '3-4', '4-5'];

  function Q(id, en) { return { id: id, en: en }; }
  function nm(item, lang) { return item.name[lang].toLowerCase(); }
  function cap(s) { return O.learning.cap(s); }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function items(world, opts) { return O.learning.items(world, opts || {}); }
  function fresh(pool, recent) {
    var f = pool.filter(function (x) { return recent.indexOf(x.id) < 0; });
    var p = O.pick(f.length ? f : pool);
    recent.push(p.id);
    if (recent.length > 5) recent.shift();
    return p;
  }
  function word(n) { return Q(O.numberWord(n, 'id'), O.numberWord(n, 'en')); }
  function opt(it, cls) { return { id: it.id, art: it.art, cls: cls, aria: it.name[O.i18n.lang()] }; }
  function speaker() { return '<div class="sound-visual">' + O.icons.svg('speaker', '96px') + '</div>'; }

  O.LIBRARY_THEME = { tint: '#FDEFE6', color: '#E8897B', deep: '#B45A4C', ink: '#FFFFFF' };

  O.GAME_CATEGORIES = [
    { id: 'numbers', name: Q('Permainan Angka', 'Number Games'), color: '#B9A3E3', icon: 'num_3' },
    { id: 'match', name: Q('Permainan Mencocokkan', 'Matching Games'), color: '#8DB5A5', icon: 'animal_cow' },
    { id: 'logic', name: Q('Permainan Logika', 'Logic Games'), color: '#F2B84B', icon: 'shape-triangle:#F7C948' },
    { id: 'puzzle', name: Q('Permainan Puzzle', 'Puzzle Games'), color: '#E8897B', icon: 'scene_landscape' },
    { id: 'creative', name: Q('Permainan Kreativitas', 'Creative Games'), color: '#F2A0B8', icon: 'balloon:#F2A0B8' },
    { id: 'sound', name: Q('Permainan Suara', 'Sound Games'), color: '#6BB7E6', icon: 'obj_drum' }
  ];

  var COLORS6 = ['red', 'blue', 'yellow', 'green', 'orange', 'purple'];
  function color(id) { return O.colorById(id); }

  /* ================= 01 Ayo Berhitung ================= */
  var COUNTABLES = [
    { art: 'fruit_apple', id: 'apel', en: 'apples' }, { art: 'obj_star', id: 'bintang', en: 'stars' },
    { art: 'ball:#4C98C8', id: 'bola', en: 'balls' }, { art: 'animal_duck', id: 'bebek', en: 'ducks' },
    { art: 'obj_flower', id: 'bunga', en: 'flowers' }, { art: 'fruit_orange', id: 'jeruk', en: 'oranges' },
    { art: 'animal_fish', id: 'ikan', en: 'fish' }, { art: 'balloon:#E8897B', id: 'balon', en: 'balloons' }
  ];

  act({
    id: 'g-count', library: true, category: 'numbers', engine: 'quiz', icon: 'fruit_apple', ages: ALL,
    title: Q('Ayo Berhitung', "Let's Count"),
    desc: Q('Hitung benda-benda di gambar, lalu pilih angkanya.', 'Count the things in the picture, then pick the number.'),
    levels: [Q('1–3', '1–3'), Q('1–5', '1–5'), Q('1–10', '1–10')],
    rounds: [3, 5, 5],
    round: function (ctx) {
      var max = [3, 5, 10][ctx.level];
      var n = rint(1, max);
      var thing = O.pick(COUNTABLES);
      // Random arrangement on a grid with jitter, so children count rather than memorise positions.
      var cols = n <= 3 ? 3 : n <= 6 ? 4 : 5, rows = Math.ceil(Math.max(n, cols * 2) / cols);
      var cells = [];
      for (var c = 0; c < cols * rows; c++) cells.push(c);
      cells = O.shuffle(cells).slice(0, n);
      var objs = cells.map(function (cell, k) {
        var x = ((cell % cols) + 0.5) / cols * 100 + (Math.random() - 0.5) * (40 / cols);
        var y = (Math.floor(cell / cols) + 0.5) / rows * 100 + (Math.random() - 0.5) * (30 / rows);
        return '<span class="cnt pop-in" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;animation-delay:' + (k * 0.25).toFixed(2) + 's">' + O.art.svg(thing.art) + '</span>';
      }).join('');
      var k = ctx.level === 0 ? 2 : 3;
      var nums = [n];
      var cand = [];
      for (var v = 1; v <= Math.max(max, 3); v++) if (v !== n) cand.push(v);
      nums = nums.concat(O.shuffle(cand).sort(function (a, b) { return Math.abs(a - n) - Math.abs(b - n); }).slice(0, k - 1));
      var w = word(n);
      return {
        ask: Q('Ayo hitung bersama! Ada berapa ' + thing.id + '?', "Let's count together! How many " + thing.en + '?'),
        visual: '<div class="count-scene r' + rows + '">' + objs + '</div>',
        visualClass: 'scene',
        after: Q('Hebat! Ada ' + w.id + ' ' + thing.id + '!', 'Great! There are ' + w.en + ' ' + thing.en + '!'),
        options: O.shuffle(nums).map(function (v) { return { id: String(v), art: 'num_' + v, aria: String(v) }; }),
        answer: String(n),
        // Visual counting hint: light up each object while counting aloud.
        onWrong: function (root) {
          var steps = [{ fn: function () { var l = root.querySelectorAll('.count-scene .cnt'); for (var q = 0; q < l.length; q++) l[q].classList.remove('lit'); } }];
          for (var q = 1; q <= n; q++) {
            (function (q) {
              steps.push({ fn: function () { var el = root.querySelectorAll('.count-scene .cnt')[q - 1]; if (el) el.classList.add('lit'); } });
              steps.push({ say: cap(O.numberWord(q, O.i18n.lang())), lang: O.i18n.lang() });
            })(q);
          }
          return steps;
        }
      };
    }
  });

  /* ================= 02 Kelompokkan Warna ================= */
  var COLOR_THINGS = {
    red: [['fruit_apple', 'Apel merah', 'red apple'], ['fruit_strawberry', 'Stroberi merah', 'red strawberry']],
    yellow: [['fruit_banana', 'Pisang kuning', 'yellow banana']],
    green: [['fruit_pear', 'Pir hijau', 'green pear']],
    orange: [['fruit_orange', 'Jeruk oranye', 'orange']],
    purple: [['fruit_grape', 'Anggur ungu', 'purple grapes']],
    blue: []
  };
  var KINDS = [['ball', 'Bola', 'ball'], ['star', 'Bintang', 'star'], ['flower', 'Bunga', 'flower'], ['block', 'Balok', 'block']];

  act({
    id: 'g-colors', library: true, category: 'logic', engine: 'drag', icon: 'basket:#E5484D', ages: ALL,
    title: Q('Kelompokkan Warna', 'Sort by Color'),
    desc: Q('Seret setiap benda ke keranjang yang warnanya sama.', 'Drag each thing into the basket of the same color.'),
    levels: [Q('2 warna', '2 colors'), Q('3 warna', '3 colors'), Q('4 warna', '4 colors'), Q('6 warna', '6 colors')],
    rounds: [2, 2, 2, 2],
    round: function (ctx) {
      var k = [2, 3, 4, 6][ctx.level];
      var cs = COLORS6.slice(0, k).map(color);
      var per = k >= 6 ? 1 : 2;
      var list = [];
      cs.forEach(function (c) {
        var pool = KINDS.map(function (kd) { return [kd[0] + ':' + c.hex, kd[1] + ' ' + c.name.id.toLowerCase(), c.name.en.toLowerCase() + ' ' + kd[2]]; })
          .concat(COLOR_THINGS[c.id]);
        O.sample(pool, per + (k >= 6 && Math.random() < 0.5 ? 1 : 0)).forEach(function (t) {
          list.push({ art: t[0], bin: c.id, name: ctx.lang === 'en' ? t[2] : t[1] });
        });
      });
      return {
        ask: Q('Masukkan setiap benda ke keranjang yang warnanya sama!', 'Put each thing in the basket with the same color!'),
        bins: cs.map(function (c) { return { id: c.id, art: 'basket:' + c.hex, label: ctx.lang === 'en' ? c.name.en + ' basket' : 'Keranjang ' + c.name.id.toLowerCase(), tint: c.hex, cls: 'color-bin' }; }),
        items: list,
        goal: { type: 'sort' },
        onAccept: function (name, bin) { var c = color(bin); return [{ say: ctx.lang === 'en' ? 'Yes, ' + c.name.en.toLowerCase() + '!' : 'Ya, ' + c.name.id.toLowerCase() + '!', lang: ctx.lang }]; },
        hint: function (name) { return Q(cap(String(name)) + '. Cari keranjang yang warnanya sama, ya.', cap(String(name)) + '. Find the basket with the same color.'); }
      };
    }
  });

  /* ================= 03 Anak Hewan dan Induknya ================= */
  var PARENTS = ['cow', 'cat', 'dog', 'chicken', 'duck', 'goat', 'horse', 'lion', 'elephant', 'sheep'];

  act({
    id: 'g-parents', library: true, category: 'match', engine: 'drag', icon: 'baby:animal_cow', ages: ALL,
    title: Q('Anak Hewan dan Induknya', 'Baby Animals and Their Mothers'),
    desc: Q('Bantu anak hewan menemukan induknya.', 'Help each baby animal find its mother.'),
    levels: [Q('2 pasang', '2 pairs'), Q('3 pasang', '3 pairs'), Q('4 pasang', '4 pairs')],
    rounds: [2, 3, 3],
    round: function (ctx) {
      // Chick and duckling are both small yellow birds, so they never appear in the same round.
      var ids = O.sample(PARENTS, [2, 3, 4][ctx.level]);
      if (ids.indexOf('chicken') >= 0 && ids.indexOf('duck') >= 0) ids[ids.indexOf('duck')] = O.pick(PARENTS.filter(function (x) { return ids.indexOf(x) < 0 && x !== 'duck'; }));
      var animals = ids.map(function (id) { return O.learning.item('animals', id); });
      var first = animals[0];
      return {
        ask: Q('Yuk, bantu anak ' + nm(first, 'id') + ' dan teman-temannya menemukan induknya!', "Let's help the baby " + nm(first, 'en') + ' and friends find their mothers!'),
        bins: animals.map(function (a) { return { id: a.id, art: a.art, label: a.name[ctx.lang], cls: 'parent-bin' }; }),
        items: animals.map(function (a) {
          return { art: a.id === 'chicken' ? 'baby_chicken' : 'baby:' + a.art, bin: a.id, name: ctx.lang === 'en' ? 'baby ' + nm(a, 'en') : 'Anak ' + nm(a, 'id') };
        }),
        goal: { type: 'sort' },
        onAccept: function (name, bin, binEl) {
          var a = O.learning.item('animals', bin);
          var art = binEl.querySelector('.bin-art');
          if (art) O.animate(art, 'anim-hop');
          var steps = [{ say: ctx.lang === 'en' ? 'Yay! The baby ' + nm(a, 'en') + ' found its mother!' : 'Yeay! Anak ' + nm(a, 'id') + ' bertemu induknya!', lang: ctx.lang }];
          if (a.sound) steps.push({ sfx: a.audio.sound, folder: 'animals', sayFallback: a.sound[ctx.lang], lang: ctx.lang });
          return steps;
        },
        hint: function () { return Q('Itu bukan induknya. Coba yang lain, ya.', 'That is not its mother. Try another one.'); }
      };
    }
  });

  /* ================= 04 Puzzle Ceria ================= */
  var PUZZLE_THEMES = [
    { id: 'lumi', name: Q('Lumi', 'Lumi'), bg: '#F3ECFB' },
    { id: 'animal', name: Q('hewan', 'animal'), bg: '#E6F2EC' },
    { id: 'fruit', name: Q('buah', 'fruit'), bg: '#FCE9E4' },
    { id: 'vehicle', name: Q('kendaraan', 'vehicle'), bg: '#E6F1FA' },
    { id: 'scene', name: Q('pemandangan', 'landscape'), bg: null },
    { id: 'toy', name: Q('mainan', 'toy'), bg: '#FDF3E1' }
  ];
  var puzzleRecent = [];

  act({
    id: 'g-puzzle', library: true, category: 'puzzle', engine: 'puzzle', icon: 'scene_landscape', ages: ALL,
    title: Q('Puzzle Ceria', 'Happy Puzzle'),
    desc: Q('Seret potongan puzzle ke tempatnya sampai gambarnya utuh.', 'Drag the puzzle pieces into place until the picture is whole.'),
    levels: [Q('2 keping', '2 pieces'), Q('4 keping', '4 pieces'), Q('6 keping', '6 pieces'), Q('9 keping', '9 pieces'), Q('12 keping', '12 pieces')],
    rounds: [1, 1, 1, 1, 1],
    round: function (ctx) {
      var grid = [[2, 1], [2, 2], [3, 2], [3, 3], [4, 3]][ctx.level];
      var theme = fresh(PUZZLE_THEMES, puzzleRecent);
      var inner, name;
      if (theme.id === 'lumi') { inner = '<g transform="translate(0 4) scale(.6)">' + O.lumiSVGInner + '</g>'; name = theme.name; }
      else if (theme.id === 'scene') { inner = O.art.inner('scene_landscape'); name = theme.name; }
      else {
        var it = O.pick({ animal: items('animals'), fruit: items('fruits'), vehicle: items('vehicles'), toy: items('objects', { sub: 'toys' }) }[theme.id]);
        inner = '<g transform="translate(10 10) scale(.84)">' + O.art.inner(it.art) + '</g>';
        name = Q(nm(it, 'id'), nm(it, 'en'));
      }
      if (theme.bg) inner = '<rect width="120" height="120" fill="' + theme.bg + '"/><circle cx="20" cy="18" r="10" fill="#FFFFFF" opacity=".7"/><circle cx="104" cy="100" r="14" fill="#FFFFFF" opacity=".6"/>' + inner;
      return {
        cols: grid[0], rows: grid[1], inner: inner,
        ask: Q('Ayo susun puzzlenya! Lihat gambarnya dulu, ya.', "Let's build the puzzle! Look at the picture first."),
        after: Q('Hore! Gambar ' + name.id + ' sudah jadi!', 'Hooray! The ' + name.en + ' picture is finished!')
      };
    }
  });

  /* ================= 05 Memory Match ================= */
  var MEMORY_THEMES = [
    { name: Q('hewan', 'animals'), list: function () { return items('animals'); } },
    { name: Q('buah', 'fruits'), list: function () { return items('fruits'); } },
    { name: Q('warna', 'colors'), list: function () { return items('shapes', { sub: 'colors' }); } },
    { name: Q('kendaraan', 'vehicles'), list: function () { return items('vehicles'); } },
    { name: Q('bentuk', 'shapes'), list: function () { return items('shapes', { sub: 'shapes' }); } }
  ];

  act({
    id: 'g-memory', library: true, category: 'match', engine: 'memory', icon: 'fruit_strawberry', ages: ALL,
    title: Q('Memory Match', 'Memory Match'),
    desc: Q('Buka kartu dan temukan pasangan gambar yang sama.', 'Turn over the cards and find the matching pairs.'),
    levels: [Q('2 pasang', '2 pairs'), Q('3 pasang', '3 pairs'), Q('4 pasang', '4 pairs'), Q('6 pasang', '6 pairs')],
    setup: function (ctx) {
      var theme = O.pick(MEMORY_THEMES);
      var pairs = O.sample(theme.list(), [2, 3, 4, 6][ctx.level]).map(function (it) { return { key: it.id, art: it.art, name: it.name }; });
      return {
        pairs: pairs,
        demo: ctx.level === 0,
        ask: Q('Cari gambar ' + theme.name.id + ' yang sama!', 'Find the matching ' + theme.name.en + '!')
      };
    }
  });

  /* ================= 06 Cari Bayangannya ================= */
  function shadowPool() {
    return items('animals').concat(items('fruits'), items('vehicles'), items('objects', { where: function (o) { return o.sub !== 'body'; } }));
  }
  var shadowRecent = [];

  act({
    id: 'g-shadow', library: true, category: 'match', engine: 'quiz', icon: 'animal_cat', ages: ALL,
    title: Q('Cari Bayangannya', 'Find the Shadow'),
    desc: Q('Lihat bayangannya, lalu pilih gambar yang cocok.', 'Look at the shadow, then pick the matching picture.'),
    round: function (ctx) {
      var pool = shadowPool();
      var target = fresh(pool, shadowRecent);
      var same = pool.filter(function (x) { return x.world === target.world && x.id !== target.id; });
      var others = O.sample(same, ctx.n - 1);
      return {
        ask: Q('Mana gambar yang cocok dengan bayangan ini?', 'Which picture matches this shadow?'),
        visual: O.art.svg(target.art, 'silhouette'),
        visualClass: 'shadow',
        hint: Q('Lihat bentuknya baik-baik.', 'Look closely at the shape.'),
        after: Q('Betul, itu ' + nm(target, 'id') + '!', 'Yes, it is the ' + nm(target, 'en') + '!'),
        options: O.shuffle([target].concat(others)).map(function (it) { return opt(it); }),
        answer: target.id
      };
    }
  });

  /* ================= 07 Cari yang Berbeda ================= */
  function oddRound(ctx) {
    var n = [3, 4, 5][Math.min(ctx.level, 2)];
    var types = ctx.level === 0 ? ['same'] : ctx.level === 1 ? ['same', 'category'] : ['same', 'category', 'color', 'shape'];
    var type = O.pick(types);
    var list, odd, after;
    if (type === 'same') {
      var pair = O.sample(items('fruits').concat(items('animals')), 2);
      list = []; for (var k = 0; k < n - 1; k++) list.push(pair[0].art);
      odd = pair[1].art;
      after = Q('Yang lain ' + nm(pair[0], 'id') + ', yang ini ' + nm(pair[1], 'id') + '.', 'The others are ' + nm(pair[0], 'en') + ', this one is ' + nm(pair[1], 'en') + '.');
    } else if (type === 'category') {
      var groups = [
        [items('animals'), items('vehicles'), Q('hewan', 'animals'), Q('kendaraan', 'a vehicle')],
        [items('fruits'), items('objects', { sub: 'toys' }), Q('buah', 'fruits'), Q('mainan', 'a toy')],
        [items('vehicles'), items('fruits'), Q('kendaraan', 'vehicles'), Q('buah', 'a fruit')]
      ];
      var g = O.pick(groups);
      list = O.sample(g[0], n - 1).map(function (x) { return x.art; });
      odd = O.pick(g[1]).art;
      after = Q('Yang lain ' + g[2].id + ', yang ini ' + g[3].id + '.', 'The others are ' + g[2].en + ', this one is ' + g[3].en + '.');
    } else if (type === 'color') {
      var cs = O.sample(['red', 'blue', 'yellow', 'green'].map(color), 2);
      var kinds = ['ball', 'balloon', 'star', 'block', 'flower'];
      list = O.sample(kinds, n - 1).map(function (kd) { return kd + ':' + cs[0].hex; });
      odd = O.pick(kinds) + ':' + cs[1].hex;
      after = Q('Yang lain ' + cs[0].name.id.toLowerCase() + ', yang ini ' + cs[1].name.id.toLowerCase() + '.', 'The others are ' + cs[0].name.en.toLowerCase() + ', this one is ' + cs[1].name.en.toLowerCase() + '.');
    } else {
      var hexes = O.sample(['#E5484D', '#4C98C8', '#F7C948', '#5FA36A', '#F59A2E', '#8E5BB5'], n);
      list = hexes.slice(0, n - 1).map(function (h) { return 'shape-circle:' + h; });
      odd = 'shape-triangle:' + hexes[n - 1];
      after = Q('Yang lain lingkaran, yang ini segitiga.', 'The others are circles, this one is a triangle.');
    }
    var options = list.map(function (a, k) { return { id: 'o' + k, art: a }; }).concat([{ id: 'odd', art: odd }]);
    return {
      ask: Q('Mana yang berbeda?', 'Which one is different?'),
      after: after,
      optionClass: 'small-opt',
      options: O.shuffle(options),
      answer: 'odd'
    };
  }

  act({
    id: 'g-odd', library: true, category: 'logic', engine: 'quiz', icon: 'fruit_banana', ages: ALL,
    title: Q('Cari yang Berbeda', 'Find the Odd One'),
    desc: Q('Ada satu gambar yang tidak sama. Temukan!', 'One picture is not like the others. Find it!'),
    levels: [Q('3 gambar', '3 pictures'), Q('4 gambar', '4 pictures'), Q('5 gambar', '5 pictures')],
    round: oddRound
  });

  /* ================= 08 Apa yang Berikutnya? ================= */
  function patternSet(ctx, k) {
    var themes = [
      function () { return O.sample(['red', 'blue', 'yellow', 'green', 'purple'].map(color), k).map(function (c) { return { art: 'ball:' + c.hex, name: c.name }; }); },
      function () { return O.sample(items('animals'), k).map(function (a) { return { art: a.art, name: a.name }; }); },
      function () { return O.sample(items('fruits'), k).map(function (a) { return { art: a.art, name: a.name }; }); },
      function () { return O.sample(items('shapes', { sub: 'shapes' }), k).map(function (a) { return { art: a.art, name: a.name }; }); }
    ];
    return O.pick(ctx.level === 0 ? themes.slice(0, 3) : themes)();
  }

  act({
    id: 'g-pattern', library: true, category: 'logic', engine: 'quiz', icon: 'ball:#4C98C8', ages: ALL,
    title: Q('Apa yang Berikutnya?', 'What Comes Next?'),
    desc: Q('Lihat polanya, lalu pilih gambar berikutnya.', 'Look at the pattern and pick what comes next.'),
    levels: [Q('Pola AB', 'AB pattern'), Q('Pola AAB', 'AAB pattern'), Q('Pola ABC', 'ABC pattern')],
    round: function (ctx) {
      var unitIdx = [[0, 1], [0, 0, 1], [0, 1, 2]][ctx.level];
      var set = patternSet(ctx, ctx.level === 2 ? 4 : 3);
      var shown = ctx.level === 1 ? 5 : 5;
      var seq = [];
      for (var k = 0; k < shown + 1; k++) seq.push(unitIdx[k % unitIdx.length]);
      var answerIdx = seq[shown];
      var row = seq.slice(0, shown).map(function (ix) { return '<span class="pat-item">' + O.art.svg(set[ix].art) + '</span>'; }).join('') +
        '<span class="pat-item pat-q" id="pat-q">?</span>';
      var choices = [answerIdx];
      for (var c = 0; c < set.length && choices.length < ctx.n; c++) if (choices.indexOf(c) < 0) choices.push(c);
      return {
        ask: Q('Yuk, lanjutkan polanya! Apa yang berikutnya?', "Let's continue the pattern! What comes next?"),
        visual: '<div class="pattern-row">' + row + '</div>',
        visualClass: 'pattern',
        after: Q('Polanya lengkap!', 'The pattern is complete!'),
        options: O.shuffle(choices).map(function (ix) { return { id: 'p' + ix, art: set[ix].art, aria: O.i18n.label(set[ix].name) }; }),
        answer: 'p' + answerIdx,
        onCorrect: function (root) { var q = root.querySelector('#pat-q'); if (q) { q.innerHTML = O.art.svg(set[answerIdx].art); q.classList.add('filled'); } }
      };
    }
  });

  /* ================= 09 Pop Balon ================= */
  var BALLOON_COLORS = ['#E5484D', '#4C98C8', '#F7C948', '#5FA36A', '#F59A2E', '#8E5BB5', '#F2A0B8'];

  act({
    id: 'g-balloon', library: true, category: 'creative', engine: 'balloon', icon: 'balloon:#F2A0B8', ages: ALL,
    title: Q('Pop Balon', 'Balloon Pop'),
    desc: Q('Dengarkan Lumi, lalu sentuh balon yang benar. Pelan-pelan saja!', 'Listen to Lumi, then pop the right balloon. No hurry!'),
    round: function (ctx) {
      var n = [2, 3, 4][Math.min(ctx.level, 2)];
      var modes = [['color', 'animal'], ['color', 'animal', 'shape', 'number'], ['color', 'shape', 'number', 'letter']][Math.min(ctx.level, 2)];
      var mode = O.pick(modes);
      var palette = O.shuffle(BALLOON_COLORS);
      var balloons, target, ask, after;
      if (mode === 'color') {
        var cs = O.sample(['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'].map(color), n);
        target = cs[0];
        balloons = cs.map(function (c) { return { id: c.id, color: c.hex, label: O.i18n.label(c.name) }; });
        ask = Q('Sentuh balon warna ' + target.name.id.toLowerCase() + '!', 'Pop the ' + target.name.en.toLowerCase() + ' balloon!');
        after = Q('Pop! Balon ' + target.name.id.toLowerCase() + '!', 'Pop! The ' + target.name.en.toLowerCase() + ' balloon!');
      } else if (mode === 'number') {
        var max = ctx.level >= 2 ? 10 : 5;
        var nums = O.sample(Array.from({ length: max }, function (_, q) { return q + 1; }), n);
        target = nums[0];
        balloons = nums.map(function (v, q) { return { id: String(v), color: palette[q], label: String(v), content: '<span class="b-txt">' + v + '</span>' }; });
        var w = word(target);
        ask = Q('Sentuh balon angka ' + w.id + '!', 'Pop the balloon with the number ' + w.en + '!');
        after = Q('Angka ' + w.id + '!', 'Number ' + w.en + '!');
        target = String(target);
      } else if (mode === 'letter') {
        var ls = O.sample(items('letters'), n);
        target = ls[0];
        balloons = ls.map(function (l, q) { return { id: l.id, color: palette[q], label: l.letter, content: '<span class="b-txt">' + l.letter + '</span>' }; });
        ask = Q('Sentuh balon huruf ' + target.say + '!', 'Pop the balloon with the letter ' + target.letter + '!');
        after = Q('Huruf ' + target.say + '!', 'The letter ' + target.letter + '!');
        target = target.id;
      } else if (mode === 'animal') {
        var an = O.sample(items('animals'), n);
        target = an[0];
        balloons = an.map(function (a, q) { return { id: a.id, color: palette[q], label: a.name[ctx.lang], content: O.art.svg(a.art) }; });
        ask = Q('Sentuh balon bergambar ' + nm(target, 'id') + '!', 'Pop the balloon with the ' + nm(target, 'en') + '!');
        after = Q('Itu ' + nm(target, 'id') + '!', 'That is the ' + nm(target, 'en') + '!');
        target = target.id;
      } else {
        var sh = O.sample(items('shapes', { sub: 'shapes' }), n);
        target = sh[0];
        balloons = sh.map(function (s, q) { return { id: s.id, color: palette[q], label: s.name[ctx.lang], content: O.art.svg('shape-' + s.shape + ':#FFFFFF') }; });
        ask = Q('Sentuh balon bentuk ' + nm(target, 'id') + '!', 'Pop the balloon with the ' + nm(target, 'en') + '!');
        after = Q('Bentuk ' + nm(target, 'id') + '!', 'A ' + nm(target, 'en') + '!');
        target = target.id;
      }
      if (mode === 'color') target = target.id;
      return { ask: ask, after: after, balloons: O.shuffle(balloons), answer: target };
    }
  });

  /* ================= 10 Beri Makan Hewan ================= */
  var FEED = [
    { animal: 'monkey', food: 'fruit_banana', f: Q('pisang', 'bananas') },
    { animal: 'rabbit', food: 'word_carrot', f: Q('wortel', 'carrots') },
    { animal: 'cow', food: 'food_grass', f: Q('rumput', 'grass') },
    { animal: 'chicken', food: 'food_corn', f: Q('jagung', 'corn') },
    { animal: 'elephant', food: 'food_leaves', f: Q('daun', 'leaves') },
    { animal: 'panda', food: 'food_bamboo', f: Q('bambu', 'bamboo') },
    { animal: 'penguin', food: 'animal_fish', f: Q('ikan', 'fish') }
  ];
  var feedRecent = [];

  act({
    id: 'g-feed', library: true, category: 'match', engine: 'drag', icon: 'animal_monkey', ages: ALL,
    title: Q('Beri Makan Hewan', 'Feed the Animals'),
    desc: Q('Hewan sedang lapar. Berikan makanan kesukaannya!', 'The animals are hungry. Give them their favorite food!'),
    rounds: [3, 4, 5],
    round: function (ctx) {
      var pick = fresh(FEED.map(function (x, q) { return Object.assign({ id: 'f' + q }, x); }), feedRecent);
      var a = O.learning.item('animals', pick.animal);
      var others = O.sample(FEED.filter(function (x) { return x.animal !== pick.animal; }), [1, 2, 3][Math.min(ctx.level, 2)]);
      var list = [{ art: pick.food, bin: 'eat', name: pick.f[ctx.lang] }].concat(others.map(function (o) { return { art: o.food, bin: '', name: o.f[ctx.lang] }; }));
      return {
        ask: Q(cap(nm(a, 'id')) + ' lapar. Yuk, beri ' + nm(a, 'id') + ' ' + pick.f.id + '!', 'The ' + nm(a, 'en') + ' is hungry. Let\'s give it some ' + pick.f.en + '!'),
        bins: [{ id: 'eat', art: a.art, label: a.name[ctx.lang], cls: 'hungry' }],
        items: list,
        goal: { type: 'count', bin: 'eat', n: 1, silent: true },
        onAccept: function (name, bin, binEl) {
          var art = binEl.querySelector('.bin-art');
          if (art) O.animate(art, 'anim-nod');
          return [{ say: ctx.lang === 'en' ? 'Yum yum! The ' + nm(a, 'en') + ' likes ' + pick.f.en + '.' : 'Nyam nyam! ' + cap(nm(a, 'id')) + ' suka ' + pick.f.id + '.', lang: ctx.lang }];
        },
        hint: function (name) { return Q('Itu ' + String(name) + '. ' + cap(nm(a, 'id')) + ' ingin ' + pick.f.id + '.', 'That is ' + String(name) + '. The ' + nm(a, 'en') + ' wants ' + pick.f.en + '.'); }
      };
    }
  });

  /* ================= 11 Tebak Suara ================= */
  var EVERYDAY = [
    { id: 'clock', art: 'obj_clock', name: Q('Jam', 'Clock'), synth: 'clock' },
    { id: 'rain', art: 'obj_rain', name: Q('Hujan', 'Rain'), synth: 'rain' },
    { id: 'drum', art: 'obj_drum', name: Q('Drum', 'Drum'), synth: 'drum' },
    { id: 'doorbell', art: 'obj_door', name: Q('Bel pintu', 'Doorbell'), synth: 'doorbell' },
    { id: 'clap', art: 'obj_hand', name: Q('Tepuk tangan', 'Clapping'), synth: 'clap' }
  ];
  var soundRecent = [];

  act({
    id: 'g-sound', library: true, category: 'sound', engine: 'quiz', icon: 'obj_drum', ages: ALL,
    title: Q('Tebak Suara', 'Guess the Sound'),
    desc: Q('Dengarkan suaranya, lalu pilih gambar yang tepat.', 'Listen to the sound, then pick the right picture.'),
    round: function (ctx) {
      var cats = ctx.level === 0 ? ['animals', 'everyday'] : ['animals', 'vehicles', 'everyday'];
      var cat = O.pick(cats);
      var pool;
      if (cat === 'animals') pool = items('animals', { where: function (a) { return !!a.sound; } });
      else if (cat === 'vehicles') pool = items('vehicles', { where: function (v) { return ['car', 'bicycle', 'train', 'ambulance', 'tractor', 'ship', 'submarine', 'helicopter', 'plane'].indexOf(v.id) >= 0; } });
      else pool = EVERYDAY;
      var target = fresh(pool, soundRecent);
      var others = O.sample(pool.filter(function (x) { return x.id !== target.id; }), ctx.n - 1);
      var sound = cat === 'animals' ? { sfx: target.audio.sound, folder: 'animals', sayFallback: target.sound[ctx.lang], lang: ctx.lang }
        : cat === 'vehicles' ? { sfx: target.audio.sound, folder: 'vehicles', synth: target.id } : { synth: target.synth };
      var n = target.name;
      return {
        ask: Q('Dengarkan. Suara apakah ini?', 'Listen. What sound is this?'),
        askExtra: [sound],
        visual: speaker(),
        after: Q('Itu suara ' + n.id.toLowerCase() + '!', 'That is the sound of ' + (cat === 'everyday' ? '' : 'the ') + n.en.toLowerCase() + '!'),
        options: O.shuffle([target].concat(others)).map(function (it) { return { id: it.id, art: it.art, aria: it.name[ctx.lang] }; }),
        answer: target.id
      };
    }
  });

  /* ================= 12 Susun Bentuk ================= */
  var PICTURES = {
    tree: { name: Q('pohon', 'tree'), anim: 'sway', slots: [
      { shape: 'circle', x: 22, y: 6, w: 56, h: 56, color: '#5FA36A' },
      { shape: 'rectangle', x: 42, y: 58, w: 16, h: 36, color: '#9C6B43' }] },
    house: { name: Q('rumah', 'house'), anim: 'bounce', slots: [
      { shape: 'square', x: 20, y: 44, w: 60, h: 48, color: '#F4D6A9' },
      { shape: 'triangle', x: 12, y: 10, w: 76, h: 36, color: '#E5484D' },
      { shape: 'rectangle', x: 43, y: 62, w: 14, h: 30, color: '#9C6B43' }] },
    car: { name: Q('mobil', 'car'), anim: 'drive', slots: [
      { shape: 'rectangle', x: 8, y: 42, w: 84, h: 28, color: '#4C98C8' },
      { shape: 'rectangle', x: 28, y: 22, w: 42, h: 22, color: '#9FD0F0' },
      { shape: 'circle', x: 16, y: 60, w: 22, h: 22, color: '#3A3340' },
      { shape: 'circle', x: 62, y: 60, w: 22, h: 22, color: '#3A3340' }] },
    fish: { name: Q('ikan', 'fish'), anim: 'swim', slots: [
      { shape: 'triangle', x: 62, y: 30, w: 32, h: 40, rot: -90, color: '#F07F2E' },
      { shape: 'oval', x: 10, y: 28, w: 60, h: 44, color: '#F59A2E' },
      { shape: 'circle', x: 22, y: 40, w: 10, h: 10, color: '#35205E' }] },
    flower: { name: Q('bunga', 'flower'), anim: 'sway', slots: [
      { shape: 'rectangle', x: 46, y: 44, w: 8, h: 50, color: '#5FA36A' },
      { shape: 'star', x: 24, y: 4, w: 52, h: 50, color: '#F2A0B8' },
      { shape: 'circle', x: 42, y: 22, w: 16, h: 16, color: '#F7C948' }] }
  };
  var BUILD_ORDER = [['tree', 'house'], ['house', 'tree', 'car'], ['car', 'fish', 'flower']];

  act({
    id: 'g-build', library: true, category: 'creative', engine: 'build', icon: 'word_house', ages: ALL,
    title: Q('Susun Bentuk', 'Build with Shapes'),
    desc: Q('Seret bentuk ke garis putus-putus sampai gambarnya jadi.', 'Drag the shapes onto the dotted lines to make a picture.'),
    rounds: [2, 2, 3],
    round: function (ctx) {
      var list = BUILD_ORDER[Math.min(ctx.level, 2)];
      ctx._b = (ctx._b === undefined ? -1 : ctx._b) + 1;
      var p = PICTURES[list[ctx._b % list.length]];
      var extras = [];
      if (ctx.level >= 1) {
        var kinds = ['circle', 'square', 'triangle', 'star'];
        extras.push({ shape: O.pick(kinds), color: O.pick(BALLOON_COLORS), w: 22, h: 22 });
      }
      return {
        slots: p.slots, extras: extras, anim: p.anim,
        ask: Q('Ayo susun bentuk menjadi ' + p.name.id + '!', "Let's build a " + p.name.en + ' with shapes!'),
        after: Q('Hore! ' + cap(p.name.id) + ' sudah jadi!', 'Hooray! The ' + p.name.en + ' is ready!')
      };
    }
  });

  /* ================= 13 Masukkan ke Keranjang ================= */
  var ZONES = [
    { id: 'fruits', art: 'basket', label: Q('Keranjang buah', 'Fruit basket'), list: function () { return items('fruits'); } },
    { id: 'animals', art: 'zone_pen', label: Q('Kandang hewan', 'Animal pen'), list: function () { return items('animals', { where: function (a) { return a.sub === 'farm' || a.sub === 'pet'; } }); } },
    { id: 'vehicles', art: 'zone_parking', label: Q('Parkir kendaraan', 'Parking lot'), list: function () { return items('vehicles', { sub: 'land' }); } },
    { id: 'toys', art: 'zone_toybox', label: Q('Kotak mainan', 'Toy box'), list: function () { return items('objects', { sub: 'toys' }); } }
  ];

  act({
    id: 'g-sort', library: true, category: 'logic', engine: 'drag', icon: 'zone_toybox', ages: ALL,
    title: Q('Masukkan ke Tempatnya', 'Put Things Away'),
    desc: Q('Buah ke keranjang, hewan ke kandang, kendaraan ke parkiran, mainan ke kotak.', 'Fruit in the basket, animals in the pen, vehicles in the parking lot, toys in the box.'),
    levels: [Q('2 tempat', '2 places'), Q('3 tempat', '3 places'), Q('4 tempat', '4 places')],
    rounds: [2, 2, 3],
    round: function (ctx) {
      var zones = O.sample(ZONES, [2, 3, 4][Math.min(ctx.level, 2)]);
      var list = [];
      zones.forEach(function (z) { O.sample(z.list(), 2).forEach(function (it) { list.push({ art: it.art, bin: z.id, name: it.name[ctx.lang] }); }); });
      return {
        ask: Q('Masukkan setiap benda ke tempatnya!', 'Put everything in its place!'),
        bins: zones.map(function (z) { return { id: z.id, art: z.art, label: z.label[ctx.lang] }; }),
        items: list,
        goal: { type: 'sort' },
        hint: function () { return Q('Coba tempat lain, ya.', 'Try another place.'); }
      };
    }
  });

  /* ================= 14 Temukan Pasangannya ================= */
  function groupHTML(artId, k) {
    var s = '';
    for (var q = 0; q < k; q++) s += '<span class="cnt">' + O.art.svg(artId) + '</span>';
    return '<span class="count-grid small c' + k + '">' + s + '</span>';
  }

  var PAIR_MODES = {
    sound: function (ctx) {
      var pool = items('animals', { where: function (a) { return !!a.sound; } });
      var t = O.pick(pool);
      return { ask: Q('Hewan apa yang bersuara seperti ini?', 'Which animal makes this sound?'),
        askExtra: [{ sfx: t.audio.sound, folder: 'animals', sayFallback: t.sound[ctx.lang], lang: ctx.lang }],
        visual: speaker(), after: Q(cap(nm(t, 'id')) + ' berbunyi ' + t.sound.id.toLowerCase(), 'The ' + nm(t, 'en') + ' says ' + t.sound.en.toLowerCase()),
        options: O.shuffle([t].concat(O.sample(pool.filter(function (x) { return x !== t; }), ctx.n - 1))).map(function (it) { return opt(it); }), answer: t.id };
    },
    fruit: function (ctx) {
      var pool = items('fruits'), t = O.pick(pool);
      return { ask: Q('Mana bayangan buah ini?', 'Which shadow belongs to this fruit?'), visual: O.art.svg(t.art),
        after: Q('Cocok! Bayangan ' + nm(t, 'id') + '.', 'It matches! The ' + nm(t, 'en') + "'s shadow."),
        options: O.shuffle([t].concat(O.sample(pool.filter(function (x) { return x !== t; }), ctx.n - 1))).map(function (it) { return opt(it, 'silhouette'); }), answer: t.id };
    },
    vehicle: function (ctx) {
      var pool = items('vehicles'), t = O.pick(pool);
      return { ask: Q('Mana bayangan kendaraan ini?', 'Which shadow belongs to this vehicle?'), visual: O.art.svg(t.art),
        after: Q('Cocok! Bayangan ' + nm(t, 'id') + '.', 'It matches! The ' + nm(t, 'en') + "'s shadow."),
        options: O.shuffle([t].concat(O.sample(pool.filter(function (x) { return x !== t; }), ctx.n - 1))).map(function (it) { return opt(it, 'silhouette'); }), answer: t.id };
    },
    letter: function (ctx) {
      var pool = items('letters'), t = O.pick(pool);
      return { ask: Q('Mana pasangan huruf kecilnya?', 'Which small letter matches?'), visual: O.art.svg('upper_' + t.letter),
        after: Q('Besar ' + t.letter + ', kecil ' + t.lower + '.', 'Big ' + t.letter + ', small ' + t.lower + '.'),
        options: O.shuffle([t].concat(O.sample(pool.filter(function (x) { return x !== t; }), ctx.n - 1))).map(function (l) { return { id: l.id, art: 'lower_' + l.letter, aria: l.lower }; }), answer: t.id };
    },
    number: function (ctx) {
      var max = ctx.level >= 2 ? 8 : 5, n = rint(1, max), thing = O.pick(COUNTABLES);
      var nums = [n], cand = [];
      for (var v = 1; v <= max; v++) if (v !== n) cand.push(v);
      nums = nums.concat(O.sample(cand, ctx.n - 1));
      var w = word(n);
      return { ask: Q('Mana yang jumlahnya ' + w.id + '?', 'Which group has ' + w.en + '?'), visual: O.art.svg('num_' + n),
        after: Q('Ada ' + w.id + '!', 'There are ' + w.en + '!'), optionClass: 'group-opt',
        options: O.shuffle(nums).map(function (k) { return { id: String(k), html: groupHTML(thing.art, k), aria: String(k) }; }), answer: String(n) };
    },
    shape: function (ctx) {
      var pool = items('shapes', { sub: 'shapes' }), t = O.pick(pool);
      var hexes = O.shuffle(['#E5484D', '#4C98C8', '#F7C948', '#5FA36A', '#F59A2E', '#8E5BB5', '#F2A0B8']);
      var others = O.sample(pool.filter(function (x) { return x !== t; }), ctx.n - 1);
      return { ask: Q('Cari bentuk yang sama!', 'Find the same shape!'), visual: O.art.svg(t.art),
        after: Q('Sama-sama ' + nm(t, 'id') + '!', 'Both are ' + nm(t, 'en') + 's!'),
        options: O.shuffle([t].concat(others)).map(function (s, q) { return { id: s.id, art: 'shape-' + s.shape + ':' + hexes[q], aria: s.name[ctx.lang] }; }), answer: t.id };
    }
  };

  act({
    id: 'g-pairs', library: true, category: 'match', engine: 'quiz', icon: 'letter_A', ages: ALL,
    title: Q('Temukan Pasangannya', 'Find the Pair'),
    desc: Q('Cocokkan suara, bayangan, huruf, angka, dan bentuk.', 'Match sounds, shadows, letters, numbers and shapes.'),
    round: function (ctx) {
      var modes = [['fruit', 'vehicle', 'shape'], ['fruit', 'vehicle', 'shape', 'number', 'sound'], ['fruit', 'vehicle', 'shape', 'number', 'sound', 'letter']][Math.min(ctx.level, 2)];
      ctx._m = ((ctx._m === undefined ? Math.floor(Math.random() * modes.length) : ctx._m) + 1) % modes.length;
      return PAIR_MODES[modes[ctx._m]](ctx);
    }
  });
})();
