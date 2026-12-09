/*
 * Reusable learning components (render to HTML strings; behaviour lives in js/screens/worlds.js):
 *   ui.card(item)              LearningObjectCard
 *   ui.grid(items)             LearningGrid
 *   ui.categoryCard(sub, on)   CategoryCard
 *   ui.audioButton(act, big)   AudioButton (replay)
 *   ui.assistant(text)         LumiAssistant (Lumi + live caption bubble)
 *   ui.detail(item)            LearningObjectDetail (overlay)
 *   ui.languageSelector()      LanguageSelector (parent area)
 *   ui.narrate(item, hooks)    NarratorController: plays the item's narration in the
 *                              interface language, then English/Indonesian if bilingual is on.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var t = function (k, v) { return O.i18n.t(k, v); };
  var label = function (o) { return O.i18n.label(o); };
  var art = function (id, cls) { return O.art.svg(id, cls); };

  function otherLang() { return O.i18n.lang() === 'en' ? 'id' : 'en'; }

  function itemTitle(item) {
    if (item.world === 'numbers') return item.label;
    if (item.world === 'letters') return item.letter + item.lower;
    return label(item.name);
  }

  function itemSub(item) {
    if (item.world === 'numbers') return label(item.name);
    if (item.world === 'letters') return label(item.word);
    return '';
  }

  var ui = {
    title: itemTitle,

    card: function (item) {
      var sub = itemSub(item);
      return '<button class="lo-card" data-act="open-item" data-id="' + O.esc(item.id) + '" aria-label="' + O.esc(itemTitle(item) + (sub ? ' ' + sub : '')) + '">' +
        '<span class="lo-art anim-target">' + art(item.art) + '</span>' +
        '<span class="lo-name">' + O.esc(item.world === 'letters' ? item.letter + ' · ' + label(item.word) : itemTitle(item)) + '</span>' +
      '</button>';
    },

    grid: function (items) {
      return '<div class="lo-grid">' + items.map(ui.card).join('') + '</div>';
    },

    categoryCard: function (sub, on) {
      return '<button class="cat-card' + (on ? ' on' : '') + '" data-act="pick-sub" data-id="' + O.esc(sub.id) + '" aria-pressed="' + !!on + '">' +
        '<span class="cat-art">' + art(sub.art) + '</span><span class="cat-name">' + O.esc(label(sub.name)) + '</span></button>';
    },

    audioButton: function (act, big) {
      return '<button class="audio-btn' + (big ? ' big' : '') + '" data-act="' + act + '" aria-label="' + O.esc(t('listenAgain')) + '">' +
        O.icons.svg('speaker', big ? '40px' : '30px') + (big ? '<span>' + t('listenAgain') + '</span>' : '') + '</button>';
    },

    assistant: function (text, cls) {
      return '<div class="assistant ' + (cls || '') + '">' + O.lumi('mini') +
        '<div class="bubble" id="lumi-caption" aria-live="polite">' + O.esc(text || '') + '</div></div>';
    },

    detail: function (item) {
      var lang = O.i18n.lang();
      var s = O.store.get();
      var extra = '';
      var w = item.world;

      if (w === 'fruits') {
        var c = O.colorById(item.color);
        extra = '<div class="color-chip"><span class="dot" style="background:' + c.hex + '"></span>' + O.esc(label(c.name)) + '</div>';
      }
      if (w === 'numbers') {
        var objs = '';
        for (var i = 1; i <= item.value; i++) objs += '<span class="count-obj" data-n="' + i + '">' + art(item.countArt) + '</span>';
        extra = '<div class="count-row' + (item.value > 10 ? ' many' : '') + '">' + objs + '</div>';
      }
      if (w === 'letters') {
        var word = label(item.word);
        var wordId = item.word.id;
        extra = '<button class="word-card" data-act="say-word">' + '<span class="word-art">' + art(item.wordArt) + '</span>' +
          '<span class="word-text"><b>' + O.esc(wordId.charAt(0)) + '</b>' + O.esc(wordId.slice(1)) + '</span>' +
          (lang === 'en' || s.bilingual ? '<span class="word-en">' + O.esc(item.word.en) + '</span>' : '') + '</button>';
        void word;
      }
      if (item.examples) {
        extra = '<div class="examples">' + item.examples.map(function (ex, i) {
          return '<button class="ex-card" data-act="say-example" data-i="' + i + '"><span class="anim-target">' + art(ex.art) + '</span>' +
            '<span>' + O.esc(O.learning.world(w).exampleLabel(item, ex, lang)) + '</span></button>';
        }).join('') + '</div>';
      }

      var secondName = s.bilingual && w !== 'numbers' && w !== 'letters'
        ? '<p class="detail-second">' + O.esc(item.name[otherLang()]) + '</p>' : '';
      var nameLine = w === 'numbers' ? item.label + ' · ' + label(item.name) : w === 'letters' ? item.letter + ' ' + item.lower : label(item.name);
      var desc = item.desc ? '<p class="detail-desc">' + O.esc(label(item.desc)) + '</p>' : '';

      return '<div class="detail-overlay" role="dialog" aria-modal="true" aria-label="' + O.esc(nameLine) + '">' +
        '<div class="detail-card">' +
          '<button class="round-btn detail-close" data-act="close-item" aria-label="' + t('close') + '">' + O.icons.svg('close', '32px') + '</button>' +
          '<div class="detail-stage">' +
            '<button class="detail-art anim-target" data-act="tap-art" aria-label="' + O.esc(t('listenAgain')) + '">' + art(item.art) + '</button>' +
            '<div class="sound-bubble" id="sound-bubble"></div>' +
          '</div>' +
          '<h2 class="detail-name">' + O.esc(nameLine) + '</h2>' + secondName + extra + desc +
          '<div class="detail-nav">' +
            '<button class="round-btn" data-act="prev-item" aria-label="' + t('previous') + '">' + O.icons.svg('back', '34px') + '</button>' +
            ui.audioButton('replay-item', true) +
            '<button class="round-btn" data-act="next-item" aria-label="' + t('next') + '">' + O.icons.svg('next', '34px') + '</button>' +
          '</div>' +
        '</div></div>';
    },

    languageSelector: function () {
      var cur = O.i18n.lang();
      return '<div class="seg">' + ['id', 'en'].map(function (l) {
        return '<button class="' + (cur === l ? 'on' : '') + '" data-act="set-lang" data-v="' + l + '">' + (l === 'id' ? 'Bahasa Indonesia' : 'English') + '</button>';
      }).join('') + '</div>';
    },

    /** Builds and plays the narration for an item. hooks.onLine(line) runs as each line starts. */
    narrate: function (item, hooks) {
      hooks = hooks || {};
      var def = O.learning.world(item.world);
      var langs = [O.i18n.lang()];
      if (O.store.get().bilingual) langs.push(otherLang());
      var steps = [];
      langs.forEach(function (lang, li) {
        var lines = O.learning.lines(item, lang);
        // The second language only repeats the name and short lines, to keep it brief.
        if (li > 0) lines = lines.filter(function (l) { return l.tag === 'name' || l.tag === 'word' || l.tag === 'color'; });
        lines.forEach(function (line) {
          steps.push({ fn: function () { if (hooks.onLine) hooks.onLine(line); } });
          steps.push({ say: line.text, lang: lang, key: line.key });
          if (li === 0 && def.sfxAfter === line.tag && item.audio.sound) {
            steps.push({
              sfx: item.audio.sound, folder: def.soundFolder,
              synth: item.world === 'vehicles' ? item.id : null,
              bubble: item.sound ? item.sound[O.i18n.lang()] : null
            });
          }
        });
      });
      steps.push({ fn: function () { if (hooks.onEnd) hooks.onEnd(); } });
      return O.audio.playSeq(steps);
    }
  };

  O.ui = ui;
})();
