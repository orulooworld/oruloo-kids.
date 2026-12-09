/* Onboarding: splash, welcome, child profile, age group. */
(function () {
  'use strict';
  var O = window.ORULOO;
  var t = O.i18n.t;
  var label = O.i18n.label;

  // Draft profile while the child is typing; committed when the age is chosen.
  var draft = { name: '', avatar: 'a1' };

  function captureName() {
    var inp = document.getElementById('name');
    if (inp) draft.name = inp.value.trim().slice(0, 16);
  }

  O.onboarding = {
    startDraft: function (profile) {
      draft = profile ? { name: profile.name, avatar: profile.avatar } : { name: '', avatar: 'a1' };
    }
  };

  O.router.register('splash', {
    persist: false,
    render: function () {
      return '<section class="screen splash">' + O.lumi('wave big') +
        '<h1 class="logo"><img class="logo-img" src="assets/logo-oruloo.png" alt="oruloo world"></h1>' +
        '<p class="tagline">' + t('tagline') + '</p>' +
      '</section>';
    },
    enter: function () {
      setTimeout(function () {
        if (O.router.current() === 'splash') O.router.go(O.store.get().profile ? 'home' : 'welcome');
      }, 2400);
    }
  });

  O.router.register('welcome', {
    persist: false,
    render: function () {
      return '<section class="screen">' + '<img class="logo-img small" src="assets/logo-oruloo.png" alt="oruloo world">' + O.lumi('wave big') +
        '<h2 class="title">' + t('welcomeTitle') + '</h2>' +
        '<p class="lead">' + t('welcomeBody') + '</p>' +
        '<button class="btn-big primary" data-go="profile">' + O.icons.svg('play', '30px') + '<span>' + t('start') + '</span></button>' +
      '</section>';
    },
    enter: function () { O.feedback.speak(t('welcomeTitle') + ' ' + t('welcomeBody')); }
  });

  O.router.register('profile', {
    persist: false,
    render: function () {
      var opts = O.avatars.map(function (a) {
        return '<button class="avatar-btn" data-act="pick-avatar" data-id="' + a.id + '" aria-label="' + O.esc(label(a.name)) + '">' +
          '<span class="avatar' + (draft.avatar === a.id ? ' selected' : '') + '" style="background:' + a.color + '"></span>' +
        '</button>';
      }).join('');
      return '<section class="screen">' +
        '<h2 class="title">' + t('profileTitle') + '</h2>' +
        '<p class="lead">' + t('profileHint') + '</p>' +
        '<input id="name" class="field" maxlength="16" autocomplete="off" data-submit="to-age" value="' + O.esc(draft.name) + '" placeholder="' + O.esc(t('namePlaceholder')) + '">' +
        '<p class="lead">' + t('pickAvatar') + '</p>' +
        '<div class="avatar-row">' + opts + '</div>' +
        '<button class="btn-big primary" data-act="to-age"><span>' + t('next') + '</span></button>' +
      '</section>';
    },
    actions: {
      'pick-avatar': function (el) {
        captureName();
        draft.avatar = el.dataset.id;
        O.router.go('profile');
      },
      'to-age': function () {
        captureName();
        if (!draft.name) { O.feedback.toast(t('nameRequired')); return; }
        O.router.go('age');
      }
    }
  });

  O.router.register('age', {
    persist: false,
    render: function () {
      var cards = O.ageGroups.map(function (g) {
        return '<button class="card age-card" data-act="pick-age" data-id="' + g.id + '" style="--accent:' + g.color + ';--deep:' + g.deep + '">' +
          '<span class="age-num">' + O.esc(g.num) + '</span>' +
          '<h3>' + O.esc(label(g.title)) + '</h3><p>' + O.esc(label(g.desc)) + '</p>' +
        '</button>';
      }).join('');
      return '<section class="screen"><h2 class="title">' + t('ageTitle') + '</h2><div class="age-grid">' + cards + '</div></section>';
    },
    actions: {
      'pick-age': function (el) {
        var s = O.store.get();
        s.profile = { name: draft.name, avatar: draft.avatar, age: el.dataset.id };
        O.store.save();
        O.feedback.chime();
        O.router.go('home');
      }
    }
  });
})();
