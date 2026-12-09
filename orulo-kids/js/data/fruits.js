/* World 2 — Dunia Buah: 20 fruits. Content only. Colors refer to ORULOO.COLORS (colors-shapes.js). */
(function () {
  'use strict';
  var O = window.ORULOO;
  function f(id, nid, nen, color, anim, extra) {
    return Object.assign({ id: id, name: { id: nid, en: nen }, art: 'fruit_' + id, color: color, anim: anim || 'bounce', hasSound: false }, extra || {});
  }

  O.learning.define('fruits', {
    prefix: 'fruit',
    lines: {
      id: [{ tag: 'name', text: 'Ini adalah {name}.' }, { tag: 'color', text: '{colorLine}' }],
      en: [{ tag: 'name', text: 'This is {a} {name}.' }, { tag: 'color', text: '{colorLine}' }]
    },
    vars: function (item, lang) {
      if (item.colorLine) return { colorLine: item.colorLine[lang] };
      var c = O.colorById(item.color).name[lang].toLowerCase();
      var n = item.name[lang].toLowerCase();
      return { colorLine: lang === 'en' ? 'The ' + n + ' is ' + c + '.' : O.learning.cap(n) + ' berwarna ' + c + '.' };
    },
    items: [
      f('apple', 'Apel', 'Apple', 'red', 'wiggle'),
      f('banana', 'Pisang', 'Banana', 'yellow', 'sway'),
      f('orange', 'Jeruk', 'Orange', 'orange', 'spin'),
      f('mango', 'Mangga', 'Mango', 'yellow', 'wiggle'),
      f('watermelon', 'Semangka', 'Watermelon', 'red', 'bounce', {
        colorLine: { id: 'Semangka berwarna hijau di luar dan merah di dalam.', en: 'Watermelon is green outside and red inside.' } }),
      f('strawberry', 'Stroberi', 'Strawberry', 'red', 'bounce'),
      f('grape', 'Anggur', 'Grapes', 'purple', 'sway', { a: 'some' }),
      f('pineapple', 'Nanas', 'Pineapple', 'yellow', 'wiggle'),
      f('papaya', 'Pepaya', 'Papaya', 'orange', 'bounce'),
      f('pear', 'Pir', 'Pear', 'green', 'wiggle'),
      f('rambutan', 'Rambutan', 'Rambutan', 'red', 'spin'),
      f('durian', 'Durian', 'Durian', 'green', 'wiggle'),
      f('salak', 'Salak', 'Snake fruit', 'brown', 'bounce'),
      f('guava', 'Jambu air', 'Water apple', 'pink', 'wiggle'),
      f('dragonfruit', 'Buah naga', 'Dragon fruit', 'pink', 'bounce'),
      f('avocado', 'Alpukat', 'Avocado', 'green', 'wiggle', { a: 'an' }),
      f('melon', 'Melon', 'Melon', 'green', 'spin'),
      f('coconut', 'Kelapa', 'Coconut', 'green', 'bounce'),
      f('mangosteen', 'Manggis', 'Mangosteen', 'purple', 'spin'),
      f('soursop', 'Sirsak', 'Soursop', 'green', 'wiggle')
    ]
  });
})();
