/*
 * Writes assets/audio/REQUIRED.csv: every recording the app can use, with the exact line to record.
 * Usage: node tools/audio-list.js
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const store = { lang: 'id', bilingual: false };
const sandbox = { window: {}, console };
sandbox.window.ORULOO = { store: { get: () => store } };
sandbox.ORULOO = sandbox.window.ORULOO;
vm.createContext(sandbox);
['js/content.js', 'js/core/learning.js', 'js/data/colors-shapes.js', 'js/data/animals.js', 'js/data/fruits.js',
  'js/data/numbers-letters.js', 'js/data/vehicles-objects.js'].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox, { filename: f });
});
const O = sandbox.window.ORULOO;
const rows = [['path', 'type', 'language', 'world', 'item', 'text_to_record']];
const csv = (v) => '"' + String(v).replace(/"/g, '""') + '"';
O.learning.worlds().forEach((w) => {
  w.items.forEach((it) => {
    ['id', 'en'].forEach((lang) => {
      O.learning.lines(it, lang).forEach((l) => {
        rows.push(['assets/audio/' + lang + '/' + l.key + '.mp3', 'narration', lang, w.id, it.id, l.text]);
      });
    });
    if (it.audio.sound && w.soundFolder) {
      rows.push(['assets/audio/' + w.soundFolder + '/' + it.audio.sound + '.mp3', 'sound effect (licensed recording)', '-', w.id, it.id,
        'Real ' + it.name.en.toLowerCase() + ' sound (' + (it.sound ? it.sound.en : '') + ')']);
    }
  });
});
fs.writeFileSync(path.join(root, 'assets/audio/REQUIRED.csv'), rows.map((r) => r.map(csv).join(',')).join('\n') + '\n');
console.log('REQUIRED.csv: ' + (rows.length - 1) + ' recordings listed');
