/* World 3 — Dunia Warna dan Bentuk: 10 colors and 8 shapes. Content only. */
(function () {
  'use strict';
  var O = window.ORULOO;

  // Shared color table, also used by fruits and color games.
  O.COLORS = [
    { id: 'red', hex: '#E5484D', name: { id: 'Merah', en: 'Red' } },
    { id: 'yellow', hex: '#F7C948', name: { id: 'Kuning', en: 'Yellow' } },
    { id: 'blue', hex: '#4C98C8', name: { id: 'Biru', en: 'Blue' } },
    { id: 'green', hex: '#5FA36A', name: { id: 'Hijau', en: 'Green' } },
    { id: 'orange', hex: '#F59A2E', name: { id: 'Oranye', en: 'Orange' } },
    { id: 'purple', hex: '#8E5BB5', name: { id: 'Ungu', en: 'Purple' } },
    { id: 'pink', hex: '#F2A0B8', name: { id: 'Merah muda', en: 'Pink' } },
    { id: 'brown', hex: '#8A5A3A', name: { id: 'Cokelat', en: 'Brown' } },
    { id: 'black', hex: '#3A3340', name: { id: 'Hitam', en: 'Black' } },
    { id: 'white', hex: '#FFFFFF', name: { id: 'Putih', en: 'White' } }
  ];
  O.colorById = function (id) { return O.COLORS.filter(function (c) { return c.id === id; })[0] || null; };

  function ex(art, nid, nen) { return { art: art, name: { id: nid, en: nen } }; }

  var EXAMPLES = {
    red: [ex('fruit_apple', 'Apel', 'apple'), ex('ball:#E5484D', 'Bola', 'ball'), ex('balloon:#E5484D', 'Balon', 'balloon')],
    yellow: [ex('fruit_banana', 'Pisang', 'banana'), ex('obj_sun', 'Matahari', 'sun'), ex('balloon:#F7C948', 'Balon', 'balloon')],
    blue: [ex('ball:#4C98C8', 'Bola', 'ball'), ex('balloon:#4C98C8', 'Balon', 'balloon'), ex('obj_pants', 'Celana', 'pants')],
    green: [ex('obj_tree', 'Pohon', 'tree'), ex('animal_frog', 'Katak', 'frog'), ex('obj_hat', 'Topi', 'hat')],
    orange: [ex('fruit_orange', 'Jeruk', 'orange'), ex('animal_fish', 'Ikan', 'fish'), ex('ball:#F59A2E', 'Bola', 'ball')],
    purple: [ex('fruit_grape', 'Anggur', 'grapes'), ex('fruit_mangosteen', 'Manggis', 'mangosteen'), ex('balloon:#8E5BB5', 'Balon', 'balloon')],
    pink: [ex('fruit_dragonfruit', 'Buah naga', 'dragon fruit'), ex('obj_flower', 'Bunga', 'flower'), ex('balloon:#F2A0B8', 'Balon', 'balloon')],
    brown: [ex('animal_bear', 'Beruang', 'bear'), ex('obj_table', 'Meja', 'table'), ex('fruit_salak', 'Salak', 'snake fruit')],
    black: [ex('obj_shoe', 'Sepatu', 'shoe'), ex('ball:#3A3340', 'Bola', 'ball'), ex('balloon:#3A3340', 'Balon', 'balloon')],
    white: [ex('animal_sheep', 'Domba', 'sheep'), ex('obj_cloud', 'Awan', 'cloud'), ex('obj_plate', 'Piring', 'plate')]
  };

  var SHAPES = [
    { id: 'circle', name: { id: 'Lingkaran', en: 'Circle' }, hex: '#E5484D', anim: 'spin',
      examples: [ex('obj_ball', 'Bola', 'ball'), ex('fruit_orange', 'Jeruk', 'orange'), ex('word_yoyo', 'Yoyo', 'yo-yo')] },
    { id: 'square', name: { id: 'Persegi', en: 'Square' }, hex: '#4C98C8', anim: 'wiggle',
      examples: [ex('block:#8DB5A5', 'Balok', 'block'), ex('obj_blocks', 'Balok huruf', 'letter blocks')] },
    { id: 'triangle', name: { id: 'Segitiga', en: 'Triangle' }, hex: '#F7C948', anim: 'bounce',
      examples: [ex('fruit_watermelon', 'Semangka', 'watermelon'), ex('vehicle_boat', 'Layar perahu', 'boat sail')] },
    { id: 'rectangle', name: { id: 'Persegi panjang', en: 'Rectangle' }, hex: '#5FA36A', anim: 'sway',
      examples: [ex('obj_door', 'Pintu', 'door'), ex('vehicle_bus', 'Bus', 'bus')] },
    { id: 'oval', name: { id: 'Oval', en: 'Oval' }, hex: '#8E5BB5', anim: 'wiggle',
      examples: [ex('word_egg', 'Telur', 'egg'), ex('fruit_papaya', 'Pepaya', 'papaya'), ex('obj_sandal', 'Sandal', 'sandal')] },
    { id: 'star', name: { id: 'Bintang', en: 'Star' }, hex: '#F59A2E', anim: 'spin',
      examples: [ex('obj_star', 'Bintang', 'star'), ex('star:#7CC36B', 'Hiasan bintang', 'star decoration')] },
    { id: 'heart', name: { id: 'Hati', en: 'Heart' }, hex: '#F2A0B8', anim: 'pulse',
      examples: [ex('fruit_strawberry', 'Stroberi', 'strawberry')] },
    { id: 'crescent', name: { id: 'Bulan sabit', en: 'Crescent' }, hex: '#F2B84B', anim: 'sway',
      examples: [ex('obj_moon', 'Bulan', 'moon'), ex('fruit_banana', 'Pisang', 'banana')] }
  ];

  var items = O.COLORS.map(function (c) {
    return { id: c.id, audioKey: 'color_' + c.id, sub: 'colors', kind: 'color', name: c.name, hex: c.hex, art: 'swatch:' + c.hex, anim: 'pulse',
      examples: EXAMPLES[c.id], hasSound: false };
  }).concat(SHAPES.map(function (s) {
    return { id: 'shape_' + s.id, audioKey: 'shape_' + s.id, shape: s.id, sub: 'shapes', kind: 'shape', name: s.name, hex: s.hex,
      art: 'shape-' + s.id + ':' + s.hex, anim: s.anim, examples: s.examples, hasSound: false };
  }));

  O.learning.define('shapes', {
    prefix: 'cs',
    subs: [
      { id: 'colors', name: { id: 'Warna', en: 'Colors' }, art: 'swatch:#E5484D' },
      { id: 'shapes', name: { id: 'Bentuk', en: 'Shapes' }, art: 'shape-star:#F59A2E' }
    ],
    narrate: function (item, lang) {
      var n = item.name[lang].toLowerCase();
      if (item.kind === 'color') {
        return [{ tag: 'name', text: lang === 'en' ? 'This is the color ' + n + '.' : 'Ini warna ' + n + '.' }];
      }
      return [{ tag: 'name', text: lang === 'en' ? 'This is a ' + n + '.' : 'Ini bentuk ' + n + '.' }];
    },
    /** Spoken label for an example object, e.g. "Apel merah" / "Red apple". */
    exampleLabel: function (item, ex, lang) {
      var n = item.name[lang].toLowerCase();
      if (item.kind === 'color') return lang === 'en' ? O.learning.cap(n) + ' ' + ex.name.en : ex.name.id + ' ' + n;
      return lang === 'en' ? 'The ' + ex.name.en + ' is a ' + n + '.' : ex.name.id + ' berbentuk ' + n + '.';
    },
    items: items
  });
})();
