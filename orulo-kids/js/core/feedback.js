/*
 * Feedback: short UI sounds, narration and toast messages.
 * Narration goes through ORULOO.audio so it never overlaps other narration.
 * Respects the parent's sound, narration and volume settings.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var toastEl = null;
  var toastTimer = null;

  function fx(id) { if (O.sfx) O.sfx.play(id); }

  O.feedback = {
    chime: function () { fx('success'); },
    pop: function () { fx('pop'); },
    tap: function () { fx('tap'); },
    retry: function () { fx('retry'); },
    drop: function () { fx('drop'); },
    fanfare: function () { fx('fanfare'); },

    /** Speak one line in the interface language (stops earlier narration). */
    speak: function (text, lang) {
      if (O.audio) O.audio.say(text, lang || O.i18n.lang());
    },

    toast: function (msg) {
      toastEl = toastEl || document.getElementById('toast');
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 1800);
    }
  };
})();
