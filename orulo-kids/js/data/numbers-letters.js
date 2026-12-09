/* World 4 — Dunia Angka (1–10, extension 11–20) and World 5 — Dunia Huruf (A–Z). Content only. */
(function () {
  'use strict';
  var O = window.ORULOO;

  var WORDS_ID = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh',
    'sebelas', 'dua belas', 'tiga belas', 'empat belas', 'lima belas', 'enam belas', 'tujuh belas', 'delapan belas', 'sembilan belas', 'dua puluh'];
  var WORDS_EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  O.numberWord = function (n, lang) { return (lang === 'en' ? WORDS_EN : WORDS_ID)[n]; };

  // Objects used to show quantities, rotating so each number feels different.
  var COUNT_ART = ['obj_star', 'fruit_apple', 'ball:#4C98C8', 'animal_duck', 'obj_flower', 'fruit_orange', 'balloon:#E8897B', 'animal_fish', 'fruit_strawberry', 'obj_star'];

  var nums = [];
  for (var n = 1; n <= 20; n++) {
    nums.push({
      id: 'n' + n, audioKey: 'number_' + n, value: n, sub: n <= 10 ? '1-10' : '11-20',
      name: { id: O.learning.cap(WORDS_ID[n]), en: O.learning.cap(WORDS_EN[n]) },
      label: String(n), art: 'num_' + n, anim: 'bounce', hasSound: false,
      countArt: COUNT_ART[(n - 1) % COUNT_ART.length],
      ages: n <= 5 ? ['1-2', '3-4', '4-5'] : n <= 10 ? ['3-4', '4-5'] : ['4-5']
    });
  }

  O.learning.define('numbers', {
    prefix: 'number',
    subs: [
      { id: '1-10', name: { id: 'Angka 1–10', en: 'Numbers 1–10' }, art: 'num_5' },
      { id: '11-20', name: { id: 'Angka 11–20', en: 'Numbers 11–20' }, art: 'num_15' }
    ],
    narrate: function (item, lang) {
      var w = O.numberWord(item.value, lang);
      var out = [
        { tag: 'name', text: lang === 'en' ? 'This is the number ' + w + '.' : 'Ini angka ' + w + '.' },
        { tag: 'count', text: lang === 'en' ? "Let's count together." : 'Ayo hitung bersama.' }
      ];
      for (var i = 1; i <= item.value; i++) {
        out.push({ tag: 'c' + i, text: O.learning.cap(O.numberWord(i, lang)) + (i === item.value ? '!' : ''), hl: i });
      }
      return out;
    },
    items: nums
  });

  /* ---------- letters ---------- */
  // Indonesian letter names so the narrator reads "be", "ce", "ka" correctly.
  var SAY = { A: 'a', B: 'be', C: 'ce', D: 'de', E: 'e', F: 'ef', G: 'ge', H: 'ha', I: 'i', J: 'je', K: 'ka', L: 'el', M: 'em',
    N: 'en', O: 'o', P: 'pe', Q: 'ki', R: 'er', S: 'es', T: 'te', U: 'u', V: 've', W: 'we', X: 'eks', Y: 'ye', Z: 'zet' };

  var WORDS = {
    A: ['Apel', 'apple', 'fruit_apple'], B: ['Bola', 'ball', 'obj_ball'], C: ['Cicak', 'gecko', 'word_gecko'],
    D: ['Domba', 'sheep', 'animal_sheep'], E: ['Elang', 'eagle', 'word_eagle'], F: ['Flamingo', 'flamingo', 'word_flamingo'],
    G: ['Gajah', 'elephant', 'animal_elephant'], H: ['Harimau', 'tiger', 'animal_tiger'], I: ['Ikan', 'fish', 'animal_fish'],
    J: ['Jeruk', 'orange', 'fruit_orange'], K: ['Kucing', 'cat', 'animal_cat'], L: ['Lebah', 'bee', 'word_bee'],
    M: ['Mangga', 'mango', 'fruit_mango'], N: ['Nanas', 'pineapple', 'fruit_pineapple'], O: ['Orang utan', 'orangutan', 'word_orangutan'],
    P: ['Pisang', 'banana', 'fruit_banana'], Q: ['Quran', 'Quran', 'word_quran'], R: ['Rumah', 'house', 'word_house'],
    S: ['Sapi', 'cow', 'animal_cow'], T: ['Topi', 'hat', 'obj_hat'], U: ['Ular', 'snake', 'animal_snake'],
    V: ['Vas', 'vase', 'word_vase'], W: ['Wortel', 'carrot', 'word_carrot'], X: ['Xilofon', 'xylophone', 'word_xylophone'],
    Y: ['Yoyo', 'yo-yo', 'word_yoyo'], Z: ['Zebra', 'zebra', 'animal_zebra']
  };

  var letters = Object.keys(WORDS).map(function (L) {
    var w = WORDS[L];
    return {
      id: L, letter: L, lower: L.toLowerCase(), say: SAY[L], sub: 'az',
      name: { id: 'Huruf ' + L, en: 'Letter ' + L }, label: L + ' ' + L.toLowerCase(),
      word: { id: w[0], en: w[1] }, wordArt: w[2], art: 'letter_' + L, anim: 'bounce', hasSound: false,
      ages: ['3-4', '4-5']
    };
  });

  O.learning.define('letters', {
    prefix: 'letter',
    narrate: function (item, lang) {
      if (lang === 'en') {
        return [
          { tag: 'name', text: 'This is the letter ' + item.letter + '.' },
          { tag: 'word', text: item.word.id + '. In English, ' + item.word.en + '.' }
        ];
      }
      return [
        { tag: 'name', text: 'Ini huruf ' + item.say + '.' },
        { tag: 'word', text: O.learning.cap(item.say) + ' untuk ' + item.word.id.toLowerCase() + '.' }
      ];
    },
    items: letters
  });
})();
