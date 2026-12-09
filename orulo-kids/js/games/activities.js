/*
 * Learning activities for the seven worlds (Phase 2). Each one is data on top of an engine
 * in js/games/engine.js. Age groups decide which activities appear and how hard they are:
 *   1–2: 2 choices, 3 rounds, small numbers     3–4: 3 choices     4–5: 4 choices, bigger ranges
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var act = O.activity;
  var ALL = ['1-2', '3-4', '4-5'];
  var MID = ['3-4', '4-5'];
  var BIG = ['4-5'];

  function Q(id, en) { return { id: id, en: en }; }
  function nm(item, lang) { return item.name[lang].toLowerCase(); }
  function Nm(item, lang) { return O.learning.cap(nm(item, lang)); }
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function fresh(pool, ctx) {
    var f = pool.filter(function (x) { return (ctx.recent || []).indexOf(x.id) < 0; });
    return O.pick(f.length ? f : pool);
  }
  function itemOpt(it, cls) { return { id: it.id, art: it.art, cls: cls, aria: it.name[O.i18n.lang()] }; }

  /** Generic "pick the right object" quiz. */
  function pickQuiz(cfg) {
    return act({
      id: cfg.id, world: cfg.world, title: cfg.title, icon: cfg.icon, ages: cfg.ages || ALL, engine: 'quiz',
      round: function (ctx) {
        var pool = ctx.items({ where: cfg.filter });
        var target = fresh(pool, ctx);
        var same = cfg.sameSub ? pool.filter(function (x) { return x.sub === target.sub; }) : pool;
        if (same.length < ctx.n) same = pool;
        var others = ctx.by(same, ctx.n - 1, [target]);
        return {
          ask: cfg.ask(target),
          askExtra: cfg.askExtra ? cfg.askExtra(target) : null,
          after: cfg.after ? cfg.after(target) : null,
          visual: cfg.visual ? cfg.visual(target) : null,
          visualClass: cfg.visualClass,
          options: ctx.shuffle([target].concat(others)).map(function (it) { return itemOpt(it, cfg.optionCls); }),
          answer: target.id
        };
      }
    });
  }

  function findQuiz(world, id, title, icon, ages, filter, sameSub) {
    return pickQuiz({
      id: id, world: world, title: title, icon: icon, ages: ages, filter: filter, sameSub: sameSub,
      ask: function (t) { return Q('Di mana ' + nm(t, 'id') + '?', 'Where is the ' + nm(t, 'en') + '?'); },
      after: function (t) { return Q('Ini ' + nm(t, 'id') + '!', 'This is the ' + nm(t, 'en') + '!'); }
    });
  }

  function shadowQuiz(world, id, icon, filter) {
    return pickQuiz({
      id: id, world: world, title: Q('Cari Bayangan', 'Find the Shadow'), icon: icon, ages: MID, filter: filter,
      visual: function (t) { return O.art.svg(t.art, 'silhouette'); },
      visualClass: 'shadow',
      ask: function () { return Q('Bayangan siapa ini?', 'Whose shadow is this?'); },
      after: function (t) { return Q('Itu bayangan ' + nm(t, 'id') + '!', 'It is the ' + nm(t, 'en') + '!'); }
    });
  }

  function speakerVisual() { return '<div class="sound-visual">' + O.icons.svg('speaker', '96px') + '</div>'; }

  /** Drag items into their subcategory baskets. */
  function sortDrag(world, id, title, icon, ages, subFilter) {
    return act({
      id: id, world: world, title: title, icon: icon, ages: ages, engine: 'drag',
      round: function (ctx) {
        var subs = O.learning.subs(world, ctx.age).filter(function (s) { return !subFilter || subFilter(s); });
        var bins = ctx.sample(subs, ctx.level >= 2 ? 3 : 2);
        var items = [];
        bins.forEach(function (b) {
          var pool = ctx.items({ sub: b.id }).filter(function (it) { return it.art !== b.art; });
          ctx.sample(pool, 2).forEach(function (it) { items.push({ art: it.art, bin: b.id, name: it.name[ctx.lang] }); });
        });
        return {
          ask: Q('Masukkan setiap gambar ke kelompoknya.', 'Put each picture in its group.'),
          bins: bins.map(function (b) { return { id: b.id, art: b.art, label: ctx.L(b.name) }; }),
          items: items,
          goal: { type: 'sort' },
          hint: function () { return Q('Coba kelompok lain ya.', 'Try another group.'); }
        };
      }
    });
  }

  /* ================= World 1: Animals ================= */

  findQuiz('animals', 'animals-find', Q('Cari Hewan', 'Find the Animal'), 'animal_lion', ALL);

  pickQuiz({
    id: 'animals-sound', world: 'animals', title: Q('Tebak Suara Hewan', 'Guess the Animal Sound'), icon: 'animal_dog', ages: ALL,
    filter: function (it) { return !!it.sound; },
    visual: speakerVisual,
    ask: function () { return Q('Dengar baik-baik. Suara siapa ini?', 'Listen carefully. Who makes this sound?'); },
    askExtra: function (t) {
      var lang = O.i18n.lang();
      return [{ sfx: t.audio.sound, folder: 'animals', sayFallback: t.sound[lang], lang: lang }];
    },
    after: function (t) { return Q(Nm(t, 'id') + ' berbunyi ' + t.sound.id, 'The ' + nm(t, 'en') + ' says ' + t.sound.en); }
  });

  shadowQuiz('animals', 'animals-shadow', 'animal_elephant');
  sortDrag('animals', 'animals-sort', Q('Kelompokkan Hewan', 'Sort the Animals'), 'animal_penguin', BIG);

  /* ================= World 2: Fruits ================= */

  findQuiz('fruits', 'fruits-find', Q('Cari Buah', 'Find the Fruit'), 'fruit_mango', ALL);

  pickQuiz({
    id: 'fruits-same', world: 'fruits', title: Q('Pilih Buah yang Sama', 'Find the Same Fruit'), icon: 'fruit_strawberry', ages: ALL,
    visual: function (t) { return O.art.svg(t.art); },
    ask: function () { return Q('Mana buah yang sama?', 'Which fruit is the same?'); },
    after: function (t) { return Q('Sama! Ini ' + nm(t, 'id') + '.', 'Same! This is the ' + nm(t, 'en') + '.'); }
  });

  act({
    id: 'fruits-color', world: 'fruits', title: Q('Warna Buah', 'Fruit Colors'), icon: 'fruit_banana', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var target = fresh(ctx.items({ where: function (f) { return f.id !== 'watermelon'; } }), ctx);
      var right = O.colorById(target.color);
      var others = ctx.sample(O.COLORS.filter(function (c) { return c.id !== right.id; }), ctx.n - 1);
      return {
        ask: Q('Apa warna ' + nm(target, 'id') + '?', 'What color is the ' + nm(target, 'en') + '?'),
        visual: O.art.svg(target.art),
        after: Q(Nm(target, 'id') + ' berwarna ' + right.name.id.toLowerCase() + '.', 'The ' + nm(target, 'en') + ' is ' + right.name.en.toLowerCase() + '.'),
        options: ctx.shuffle([right].concat(others)).map(function (c) { return { id: c.id, art: 'swatch:' + c.hex, label: ctx.L(c.name) }; }),
        answer: right.id,
        // keep the fruit in `recent` so it does not repeat right away
        recentId: target.id
      };
    }
  });

  act({
    id: 'fruits-basket', world: 'fruits', title: Q('Masukkan Buah ke Keranjang', 'Fill the Basket'), icon: 'basket', ages: MID, engine: 'drag',
    round: function (ctx) {
      var fruits = ctx.items();
      var target = O.pick(fruits);
      var n = ctx.level >= 2 ? rint(3, 5) : rint(2, 3);
      var items = [];
      for (var k = 0; k < n + 1; k++) items.push({ art: target.art, bin: 'basket', name: target.name[ctx.lang] });
      ctx.by(fruits, ctx.level >= 2 ? 3 : 2, [target]).forEach(function (f) { items.push({ art: f.art, bin: '', name: f.name[ctx.lang] }); });
      var w = { id: O.numberWord(n, 'id'), en: O.numberWord(n, 'en') };
      return {
        ask: Q('Masukkan ' + w.id + ' ' + nm(target, 'id') + ' ke keranjang.', 'Put ' + w.en + ' ' + nm(target, 'en') + ' in the basket.'),
        bins: [{ id: 'basket', art: 'basket', label: '' }],
        items: items,
        goal: { type: 'count', bin: 'basket', n: n },
        hint: function (name) { return Q('Itu ' + String(name).toLowerCase() + '. Cari ' + nm(target, 'id') + ' ya.', 'That is ' + String(name).toLowerCase() + '. Find the ' + nm(target, 'en') + '.'); }
      };
    }
  });

  /* ================= World 3: Colors & Shapes ================= */

  function colorItems(ctx) { return ctx.items({ sub: 'colors' }); }
  function shapeItems(ctx) { return ctx.items({ sub: 'shapes' }); }

  act({
    id: 'colors-tap', world: 'shapes', title: Q('Sentuh Warnanya', 'Touch the Color'), icon: 'swatch:#E5484D', ages: ALL, engine: 'quiz',
    round: function (ctx) {
      var pool = colorItems(ctx);
      var target = fresh(pool, ctx);
      return {
        ask: Q('Mana warna ' + nm(target, 'id') + '?', 'Where is ' + nm(target, 'en') + '?'),
        after: Q('Ini warna ' + nm(target, 'id') + '!', 'This is ' + nm(target, 'en') + '!'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (c) { return { id: c.id, art: c.art, label: ctx.L(c.name) }; }),
        answer: target.id
      };
    }
  });

  act({
    id: 'colors-same', world: 'shapes', title: Q('Cari Warna yang Sama', 'Match the Color'), icon: 'balloon:#4C98C8', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var pool = colorItems(ctx);
      var target = fresh(pool, ctx);
      return {
        ask: Q('Cari bola yang warnanya sama dengan balon!', 'Find the ball with the same color as the balloon!'),
        visual: O.art.svg('balloon:' + target.hex),
        after: Q('Sama-sama ' + nm(target, 'id') + '!', 'Both are ' + nm(target, 'en') + '!'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (c) { return { id: c.id, art: 'ball:' + c.hex, label: ctx.L(c.name) }; }),
        answer: target.id
      };
    }
  });

  act({
    id: 'colors-sort', world: 'shapes', title: Q('Kelompokkan Warna', 'Sort by Color'), icon: 'block:#F7C948', ages: MID, engine: 'drag',
    round: function (ctx) {
      var bins = ctx.sample(colorItems(ctx), ctx.level >= 2 ? 3 : 2);
      var kinds = [['balloon', 'Balon', 'balloon'], ['ball', 'Bola', 'ball'], ['star', 'Bintang', 'star'], ['block', 'Balok', 'block']];
      var items = [];
      bins.forEach(function (c) {
        ctx.sample(kinds, 2).forEach(function (k) {
          items.push({ art: k[0] + ':' + c.hex, bin: c.id, name: ctx.lang === 'en' ? c.name.en + ' ' + k[2] : k[1] + ' ' + c.name.id.toLowerCase() });
        });
      });
      return {
        ask: Q('Masukkan setiap benda ke warna yang sama.', 'Put each thing with the same color.'),
        bins: bins.map(function (c) { return { id: c.id, art: c.art, label: ctx.L(c.name) }; }),
        items: items,
        goal: { type: 'sort' },
        hint: function (name) { return Q('Itu ' + String(name).toLowerCase() + '.', 'That is a ' + String(name).toLowerCase() + '.'); }
      };
    }
  });

  act({
    id: 'shapes-match', world: 'shapes', title: Q('Cocokkan Bentuk', 'Match the Shape'), icon: 'shape-triangle:#F7C948', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var pool = shapeItems(ctx);
      var target = fresh(pool, ctx);
      return {
        ask: Q('Bentuk mana yang cocok dengan garis ini?', 'Which shape fits this outline?'),
        visual: O.art.svg('outline-' + target.shape + ':x'),
        visualClass: 'outline',
        after: Q('Cocok! Ini ' + nm(target, 'id') + '.', 'It fits! This is a ' + nm(target, 'en') + '.'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (s) { return { id: s.id, art: s.art, aria: ctx.L(s.name) }; }),
        answer: target.id
      };
    }
  });

  act({
    id: 'shapes-objects', world: 'shapes', title: Q('Bentuk Benda', 'Shapes Around Us'), icon: 'word_egg', ages: BIG, engine: 'quiz',
    round: function (ctx) {
      var pool = shapeItems(ctx);
      var target = fresh(pool, ctx);
      var ex = O.pick(target.examples);
      return {
        ask: Q(O.learning.cap(ex.name.id.toLowerCase()) + ' berbentuk apa?', 'What shape is the ' + ex.name.en + '?'),
        visual: O.art.svg(ex.art),
        after: Q(ex.name.id + ' berbentuk ' + nm(target, 'id') + '.', 'The ' + ex.name.en + ' is a ' + nm(target, 'en') + '.'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (s) { return { id: s.id, art: s.art, label: ctx.L(s.name) }; }),
        answer: target.id
      };
    }
  });

  /* ================= World 4: Numbers ================= */

  var COUNTABLES = [
    { art: 'obj_star', id: 'bintang', en: 'stars' }, { art: 'fruit_apple', id: 'apel', en: 'apples' },
    { art: 'ball:#4C98C8', id: 'bola', en: 'balls' }, { art: 'animal_duck', id: 'bebek', en: 'ducks' },
    { art: 'obj_flower', id: 'bunga', en: 'flowers' }, { art: 'fruit_orange', id: 'jeruk', en: 'oranges' }
  ];
  function group(artId, k, cls) {
    var s = '';
    for (var j = 0; j < k; j++) s += '<span class="cnt">' + O.art.svg(artId) + '</span>';
    return '<span class="count-grid ' + (cls || '') + ' c' + k + '">' + s + '</span>';
  }
  function numberOptions(ctx, n, max) {
    var nums = [n];
    var all = [];
    for (var k = 1; k <= max; k++) if (k !== n) all.push(k);
    all = ctx.shuffle(all).sort(function (a, b) { return Math.abs(a - n) - Math.abs(b - n); });
    return nums.concat(all.slice(0, ctx.n - 1));
  }
  function word(n) { return { id: O.numberWord(n, 'id'), en: O.numberWord(n, 'en') }; }
  function countAloud(n, lang) {
    var w = [];
    for (var k = 1; k <= n; k++) w.push(O.numberWord(k, lang));
    return O.learning.cap(w.join(', ')) + '!';
  }

  act({
    id: 'numbers-count', world: 'numbers', title: Q('Ayo Berhitung', "Let's Count"), icon: 'fruit_apple', ages: ALL, engine: 'quiz',
    round: function (ctx) {
      var max = [3, 5, 10][ctx.level];
      var n = rint(1, max);
      var thing = O.pick(COUNTABLES);
      return {
        ask: Q('Ada berapa ' + thing.id + '?', 'How many ' + thing.en + '?'),
        visual: group(thing.art, n, 'big'),
        visualClass: 'counting',
        after: Q(countAloud(n, 'id'), countAloud(n, 'en')),
        options: ctx.shuffle(numberOptions(ctx, n, max)).map(function (k) { return { id: String(k), art: 'num_' + k, aria: String(k) }; }),
        answer: String(n)
      };
    }
  });

  act({
    id: 'numbers-find', world: 'numbers', title: Q('Cari Angka', 'Find the Number'), icon: 'num_5', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var max = ctx.level >= 2 ? 10 : 5;
      var n = rint(1, max);
      var w = word(n);
      return {
        ask: Q('Di mana angka ' + w.id + '?', 'Where is the number ' + w.en + '?'),
        after: Q('Ini angka ' + w.id + '!', 'This is ' + w.en + '!'),
        options: ctx.shuffle(numberOptions(ctx, n, max)).map(function (k) { return { id: String(k), art: 'num_' + k, aria: String(k) }; }),
        answer: String(n)
      };
    }
  });

  act({
    id: 'numbers-match', world: 'numbers', title: Q('Cocokkan Jumlah', 'Match the Amount'), icon: 'num_3', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var max = ctx.level >= 2 ? 8 : 5;
      var n = rint(1, max);
      var thing = O.pick(COUNTABLES);
      var w = word(n);
      return {
        ask: Q('Mana yang jumlahnya ' + w.id + '?', 'Which group has ' + w.en + '?'),
        visual: O.art.svg('num_' + n),
        after: Q(countAloud(n, 'id'), countAloud(n, 'en')),
        optionClass: 'group-opt',
        options: ctx.shuffle(numberOptions(ctx, n, max)).map(function (k) { return { id: String(k), html: group(thing.art, k, 'small'), aria: String(k) }; }),
        answer: String(n)
      };
    }
  });

  act({
    id: 'numbers-order', world: 'numbers', title: Q('Urutkan Angka', 'Put Numbers in Order'), icon: 'num_1', ages: MID, engine: 'order',
    round: function (ctx) {
      var m = ctx.level >= 2 ? 5 : 3 + Math.floor(Math.random() * 2);
      var start = ctx.level >= 2 ? rint(1, 6) : 1;
      var tiles = [];
      for (var k = start; k < start + m; k++) tiles.push({ order: k, art: 'num_' + k, label: String(k), say: O.learning.cap(O.numberWord(k, ctx.lang)) });
      return {
        ask: Q('Urutkan angka dari yang paling kecil!', 'Put the numbers in order, smallest first!'),
        tiles: tiles,
        hint: function (want) { var w = word(want.order); return Q('Cari angka ' + w.id + '.', 'Find the number ' + w.en + '.'); }
      };
    }
  });

  act({
    id: 'numbers-basket', world: 'numbers', title: Q('Masukkan ke Keranjang', 'Count into the Basket'), icon: 'basket', ages: ALL, engine: 'drag',
    round: function (ctx) {
      var n = rint(1, [2, 4, 6][ctx.level]);
      var colors = ['#E5484D', '#4C98C8', '#F7C948', '#5FA36A', '#F59A2E', '#8E5BB5', '#F2A0B8', '#E8897B'];
      var items = [];
      for (var k = 0; k < n + 2; k++) items.push({ art: 'ball:' + colors[k % colors.length], bin: 'basket', name: ctx.lang === 'en' ? 'ball' : 'bola' });
      var w = word(n);
      return {
        ask: Q('Masukkan ' + w.id + ' bola ke keranjang.', 'Put ' + w.en + ' ' + (n === 1 ? 'ball' : 'balls') + ' in the basket.'),
        bins: [{ id: 'basket', art: 'basket', label: '' }],
        items: items,
        goal: { type: 'count', bin: 'basket', n: n }
      };
    }
  });

  /* ================= World 5: Letters ================= */

  var EASY = ['A', 'B', 'C', 'D', 'I', 'K', 'M', 'O', 'S', 'U'];
  function letterPool(ctx) {
    var all = ctx.items();
    return ctx.level >= 2 ? all : all.filter(function (l) { return EASY.indexOf(l.letter) >= 0; });
  }
  function sayL(l) { return Q('huruf ' + l.say, 'the letter ' + l.letter); }

  act({
    id: 'letters-find', world: 'letters', title: Q('Cari Huruf', 'Find the Letter'), icon: 'upper_A', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var pool = letterPool(ctx);
      var target = fresh(pool, ctx);
      var s = sayL(target);
      return {
        ask: Q('Di mana ' + s.id + '?', 'Where is ' + s.en + '?'),
        after: Q(O.learning.cap(target.say) + ' untuk ' + target.word.id.toLowerCase() + '!', target.letter + '! ' + target.word.id + '.'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (l) { return { id: l.id, art: 'upper_' + l.letter, aria: l.letter }; }),
        answer: target.id
      };
    }
  });

  act({
    id: 'letters-case', world: 'letters', title: Q('Huruf Besar dan Kecil', 'Big and Small Letters'), icon: 'letter_B', ages: BIG, engine: 'quiz',
    round: function (ctx) {
      var pool = ctx.items();
      var target = fresh(pool, ctx);
      return {
        ask: Q('Mana huruf kecil ' + target.say + '?', 'Which one is small ' + target.letter + '?'),
        visual: O.art.svg('upper_' + target.letter),
        after: Q('Besar ' + target.letter + ', kecil ' + target.lower + '.', 'Big ' + target.letter + ', small ' + target.lower + '.'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (l) { return { id: l.id, art: 'lower_' + l.letter, aria: l.lower }; }),
        answer: target.id
      };
    }
  });

  act({
    id: 'letters-picture', world: 'letters', title: Q('Huruf dan Gambar', 'Letters and Pictures'), icon: 'word_bee', ages: BIG, engine: 'quiz',
    round: function (ctx) {
      var pool = ctx.items().filter(function (l) { return l.letter !== 'Q' && l.letter !== 'X'; });
      var target = fresh(pool, ctx);
      return {
        ask: Q('Gambar mana yang dimulai dengan huruf ' + target.say + '?', 'Which picture starts with ' + target.letter + ' in Indonesian?'),
        visual: O.art.svg('upper_' + target.letter),
        after: Q(target.word.id + ' dimulai dengan huruf ' + target.say + '.', target.word.id + ' starts with ' + target.letter + '. In English: ' + target.word.en + '.'),
        options: ctx.shuffle([target].concat(ctx.by(pool, ctx.n - 1, [target]))).map(function (l) { return { id: l.id, art: l.wordArt, aria: l.word.id }; }),
        answer: target.id
      };
    }
  });

  act({
    id: 'letters-trace', world: 'letters', title: Q('Telusuri Huruf', 'Trace the Letter'), icon: 'trace_icon', ages: MID, engine: 'trace',
    round: function (ctx) {
      var target = fresh(letterPool(ctx), ctx);
      ctx.recent = (ctx.recent || []).concat([target.id]).slice(-4);
      return {
        letter: target.letter,
        ask: Q('Telusuri huruf ' + target.say + ' dengan jarimu. Mulai dari titik.', 'Trace the letter ' + target.letter + ' with your finger. Start at the dot.'),
        after: Q('Huruf ' + target.say + '!', 'The letter ' + target.letter + '!'),
        hint: Q('Ikuti garis putus-putus ya.', 'Follow the dotted line.')
      };
    }
  });

  /* ================= World 6: Vehicles ================= */

  pickQuiz({
    id: 'vehicles-sound', world: 'vehicles', title: Q('Tebak Suara Kendaraan', 'Guess the Vehicle Sound'), icon: 'vehicle_train', ages: ALL,
    // similar-sounding pairs are left out so every sound is easy to tell apart
    filter: function (v) { return ['taxi', 'jet', 'ferry', 'firetruck', 'jetski'].indexOf(v.id) < 0; },
    visual: speakerVisual,
    ask: function () { return Q('Dengar baik-baik. Suara apa ini?', 'Listen carefully. What makes this sound?'); },
    askExtra: function (t) { return [{ sfx: t.audio.sound, folder: 'vehicles', synth: t.id }]; },
    after: function (t) { return Q(Nm(t, 'id') + ' berbunyi ' + t.sound.id, 'The ' + nm(t, 'en') + ' goes ' + t.sound.en); }
  });

  findQuiz('vehicles', 'vehicles-find', Q('Cari Kendaraan', 'Find the Vehicle'), 'vehicle_bus', ALL);
  shadowQuiz('vehicles', 'vehicles-shadow', 'vehicle_helicopter');

  act({
    id: 'vehicles-fly', world: 'vehicles', title: Q('Mana yang Bisa Terbang?', 'Which One Can Fly?'), icon: 'vehicle_plane', ages: MID, engine: 'quiz',
    round: function (ctx) {
      var all = ctx.items();
      var target = fresh(all.filter(function (v) { return v.sub === 'air'; }), ctx);
      var others = ctx.sample(all.filter(function (v) { return v.sub !== 'air'; }), ctx.n - 1);
      return {
        ask: Q('Mana kendaraan yang bisa terbang?', 'Which vehicle can fly?'),
        after: Q(Nm(target, 'id') + ' bisa terbang!', 'The ' + nm(target, 'en') + ' can fly!'),
        options: ctx.shuffle([target].concat(others)).map(function (it) { return itemOpt(it); }),
        answer: target.id
      };
    }
  });

  sortDrag('vehicles', 'vehicles-sort', Q('Darat, Air, Udara', 'Land, Water, Air'), 'vehicle_ship', BIG);

  /* ================= World 7: Everyday things ================= */

  function notBody(it) { return it.sub !== 'body'; }
  act({
    id: 'objects-find', world: 'objects', title: Q('Cari Benda', 'Find the Thing'), icon: 'obj_teddy', ages: ALL, engine: 'quiz',
    round: function (ctx) {
      // toddlers skip body parts here: the faces look alike at a glance
      var pool = ctx.items({ where: ctx.level === 0 ? notBody : null });
      var target = fresh(pool, ctx);
      var same = pool.filter(function (x) { return x.sub === target.sub; });
      var others = ctx.by(same.length >= ctx.n ? same : pool, ctx.n - 1, [target]);
      var body = target.sub === 'body';
      return {
        ask: body ? Q('Tunjuk ' + nm(target, 'id') + '!', 'Point to the ' + nm(target, 'en') + '!') : Q('Di mana ' + nm(target, 'id') + '?', 'Where is the ' + nm(target, 'en') + '?'),
        after: Q('Ini ' + nm(target, 'id') + '!', 'Yes, ' + nm(target, 'en') + '!'),
        options: ctx.shuffle([target].concat(others)).map(function (it) { return itemOpt(it); }),
        answer: target.id
      };
    }
  });

  shadowQuiz('objects', 'objects-shadow', 'obj_kite', notBody);
  sortDrag('objects', 'objects-sort', Q('Kelompokkan Benda', 'Sort Everyday Things'), 'obj_shirt', BIG, function (s) { return s.id !== 'body'; });
})();
