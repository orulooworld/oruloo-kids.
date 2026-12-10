/* Parent area: a simple arithmetic gate, then language, sound, profile and reset settings. */
(function () {
  'use strict';
  var O = window.ORULOO;
  var t = O.i18n.t;
  var label = O.i18n.label;
  var gate = { a: 0, b: 0 };

  function toggle(k, on) {
    return '<button class="toggle' + (on ? ' on' : '') + '" data-act="toggle" data-k="' + k + '" aria-pressed="' + on + '" aria-label="' + O.esc(t(k)) + '"></button>';
  }

  // Both screens need a profile (the parent area shows it); without one, start the onboarding.
  function hasProfile() { return !!O.store.get().profile; }

  O.router.register('gate', {
    persist: false,
    guard: hasProfile,
    fallback: 'welcome',
    render: function () {
      gate = { a: 10 + Math.floor(Math.random() * 20), b: 10 + Math.floor(Math.random() * 20) };
      return '<div class="scene">' +
        '<header class="topbar">' + O.backButton('home') + '<span class="spacer"></span></header>' +
        '<section class="screen">' +
          '<h2 class="title">' + t('gateTitle') + '</h2>' +
          '<p class="gate-q">' + t('gateQ', { a: gate.a, b: gate.b }) + '</p>' +
          '<input id="ans" class="field" type="number" inputmode="numeric" autocomplete="off" data-submit="gate-submit">' +
          '<button class="btn-big primary" data-act="gate-submit"><span>' + t('check') + '</span></button>' +
        '</section>' +
      '</div>';
    },
    actions: {
      'gate-submit': function () {
        var inp = document.getElementById('ans');
        var v = inp && inp.value !== '' ? Number(inp.value) : NaN;
        if (v === gate.a + gate.b) {
          O.feedback.chime();
          O.router.go('parent');
          return;
        }
        O.feedback.toast(t('gateWrong'));
        if (inp) O.animate(inp, 'shake');
      }
    }
  });

  O.router.register('parent', {
    persist: false,
    guard: hasProfile,
    fallback: 'welcome',
    render: function (mode) {
      var s = O.store.get();
      var p = s.profile;
      var ageG = O.ageGroups.filter(function (g) { return g.id === p.age; })[0];

      var langSeg = O.ui.languageSelector();
      var ageSeg = '<div class="seg">' + O.ageGroups.map(function (g) {
        return '<button class="' + (p.age === g.id ? 'on' : '') + '" data-act="set-age" data-v="' + g.id + '">' + O.esc(label(g.title)) + '</button>';
      }).join('') + '</div>';
      var diff = s.difficulty === undefined ? 'auto' : String(s.difficulty);
      var diffSeg = '<div class="seg">' + [['auto', t('diff_auto')], ['0', O.i18n.label(O.engineKit.LEVEL_NAMES[0])], ['1', O.i18n.label(O.engineKit.LEVEL_NAMES[1])], ['2', O.i18n.label(O.engineKit.LEVEL_NAMES[2])]].map(function (d) {
        return '<button class="' + (diff === d[0] ? 'on' : '') + '" data-act="set-diff" data-v="' + d[0] + '">' + O.esc(d[1]) + '</button>';
      }).join('') + '</div>';
      var volSeg = '<div class="seg">' + ['low', 'mid', 'high'].map(function (v) {
        return '<button class="' + (s.volume === v ? 'on' : '') + '" data-act="set-volume" data-v="' + v + '">' + t('vol_' + v) + '</button>';
      }).join('') + '</div>';
      var files = O.audio.fileCount();
      var audioStatus = t(files ? 'audioFiles' : 'audioNone', { n: files }) + ' ' +
        t(O.audio.hasVoice('id') ? 'voiceIdYes' : 'voiceIdNo');

      var badges = s.badges.length
        ? '<div class="badge-list">' + s.badges.map(function (b) { return '<span class="badge">' + O.esc(O.badgeLabel(b)) + '</span>'; }).join('') + '</div>'
        : '<span class="lead">' + t('noBadges') + '</span>';

      var reset = mode === 'confirm'
        ? '<p class="lead">' + t('resetConfirm') + '</p>' +
          '<div class="actions"><button class="btn-big ghost" data-act="reset-no"><span>' + t('cancel') + '</span></button>' +
          '<button class="btn-big primary" data-act="reset-yes"><span>' + t('resetYes') + '</span></button></div>'
        : '<div class="actions"><button class="btn-big ghost" data-act="reset"><span>' + t('resetProgress') + '</span></button></div>';

      return '<div class="scene">' +
        '<header class="topbar">' + O.backButton('home') + '<h2 class="title title-sm">' + t('parentTitle') + '</h2><span class="spacer"></span></header>' +
        '<section class="screen screen-top">' +
          '<div class="panel">' +
            '<div class="row"><div class="profile-cell">' + O.avatarHTML(p.avatar, p.name, 'avatar-sm') +
              '<div><div class="row-label">' + O.esc(p.name) + '</div><div class="lead">' + O.esc(label(ageG.title)) + '</div></div></div>' +
              '<button class="chip" data-act="rename">' + t('rename') + '</button></div>' +
            '<div class="row"><span class="row-label">' + t('ageGroup') + '</span>' + ageSeg + '</div>' +
            '<div class="row"><span class="row-label">' + t('difficulty') + '</span>' + diffSeg + '</div>' +
            '<div class="row"><span class="row-label">' + t('language') + '</span>' + langSeg + '</div>' +
            '<div class="row"><div><div class="row-label">' + t('bilingual') + '</div><div class="hint">' + t('bilingualHint') + '</div></div>' + toggle('bilingual', s.bilingual) + '</div>' +
            '<div class="row"><span class="row-label">' + t('narration') + '</span>' + toggle('narration', s.narration) + '</div>' +
            '<div class="row"><span class="row-label">' + t('sfx') + '</span>' + toggle('sfx', s.sfx) + '</div>' +
            '<div class="row"><span class="row-label">' + t('volume') + '</span>' + volSeg + '</div>' +
            '<div class="row column"><span class="row-label">' + t('audioStatus') + '</span><span class="hint">' + O.esc(audioStatus) + '</span></div>' +
            '<div class="row"><span class="row-label">' + t('stars') + '</span><span class="badge">★ ' + s.stars + '</span></div>' +
            '<div class="row column"><span class="row-label">' + t('badges') + '</span>' + badges + '</div>' +
          '</div>' +
          '<div class="reset-zone">' + reset + '</div>' +
        '</section>' +
      '</div>';
    },
    actions: {
      'set-lang': function (el) {
        O.store.get().lang = el.dataset.v;
        O.store.save();
        O.router.go('parent');
      },
      'set-age': function (el) {
        O.store.get().profile.age = el.dataset.v;
        O.store.save();
        O.router.go('parent');
      },
      'set-diff': function (el) {
        var v = el.dataset.v;
        O.store.get().difficulty = v === 'auto' ? 'auto' : Number(v);
        O.store.save();
        O.router.go('parent');
      },
      'set-volume': function (el) {
        O.store.get().volume = el.dataset.v;
        O.store.save();
        O.feedback.pop();
        O.router.go('parent');
      },
      toggle: function (el) {
        var s = O.store.get();
        var k = el.dataset.k;
        s[k] = !s[k];
        O.store.save();
        if (k === 'sfx' && s.sfx) O.feedback.pop();
        O.router.go('parent');
      },
      rename: function () {
        O.onboarding.startDraft(O.store.get().profile);
        O.router.go('profile');
      },
      reset: function () { O.router.go('parent', 'confirm'); },
      'reset-no': function () { O.router.go('parent'); },
      'reset-yes': function () {
        O.store.reset();
        O.onboarding.startDraft(null);
        O.router.go('welcome');
      }
    }
  });
})();
