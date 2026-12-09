/*
 * Central audio manager.
 *
 * Files are looked up in assets/audio/ using consistent ids:
 *   assets/audio/id/animal_cow_name_id.mp3      narration, Indonesian
 *   assets/audio/en/animal_cow_name_en.mp3      narration, English
 *   assets/audio/animals/animal_cow_sound.mp3   real sound effect
 *   assets/audio/vehicles/vehicle_train_sound.mp3
 *   assets/audio/effects/, assets/audio/music/  reserved
 *
 * Only files listed in assets/audio/manifest.js are requested (run tools/build-audio-manifest.js after
 * adding files). Anything missing falls back gracefully:
 *   narration     -> device text-to-speech (Web Speech API)
 *   vehicle sound -> gentle synthesized effect (js/core/sfx.js)
 *   animal sound  -> the narrator line already says it ("Sapi berbunyi mooo"), plus a speech bubble
 *
 * playSeq([...steps]) stops whatever was playing, so narration never overlaps.
 *   { say: text, lang: 'id'|'en', key: 'animal_cow_name_id' }
 *   { sfx: 'animal_cow_sound', folder: 'animals', synth: 'train', bubble: 'Mooo!' }
 *   { fn: function () {} }      run code in sequence (e.g. highlight while counting)
 *   { wait: ms }
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var VOLUME = { low: 0.4, mid: 0.75, high: 1 };
  var ctx = null;
  var token = 0;
  var currentEl = null;
  var failed = {};
  var voices = [];
  var hooks = { caption: null, bubble: null };

  function settings() { return O.store.get(); }
  function volume() { return VOLUME[settings().volume] || VOLUME.mid; }

  function manifestHas(path) {
    var m = O.audioManifest;
    return !!(m && m.files && m.files.indexOf(path) >= 0);
  }

  function getCtx() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { ctx = null; }
    return ctx;
  }

  function loadVoices() {
    try { voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : []; } catch (e) { voices = []; }
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    loadVoices();
    try { window.speechSynthesis.onvoiceschanged = loadVoices; } catch (e) { /* ignore */ }
  }
  function voiceFor(lang) {
    var want = lang === 'en' ? 'en' : 'id';
    return voices.filter(function (v) { return v.lang && v.lang.toLowerCase().indexOf(want) === 0; })[0] || null;
  }

  // ?test&fast (automated tests only) shortens waits so every activity can be played through quickly.
  function delay(ms) { return new Promise(function (r) { setTimeout(r, O.fast ? Math.min(ms, 60) : ms); }); }

  function playFile(path) {
    return new Promise(function (resolve) {
      if (failed[path]) { resolve(false); return; }
      var el;
      try { el = new Audio(path); } catch (e) { resolve(false); return; }
      var settled = false;
      var guard = setTimeout(function () { done(true); }, 20000);
      function done(ok) {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        el.onended = el.onerror = null;
        if (currentEl === el) currentEl = null;
        resolve(ok);
      }
      el.volume = volume();
      el.onended = function () { done(true); };
      el.onerror = function () { failed[path] = true; done(false); };
      currentEl = el;
      var p = el.play();
      if (p && p.catch) p.catch(function () { done(false); });
    });
  }

  function speakTTS(text, lang) {
    var est = 700 + text.length * 75;
    if (!('speechSynthesis' in window)) return delay(Math.min(est, 2500));
    return new Promise(function (resolve) {
      var finished = false;
      var timer = setTimeout(fin, est + 2000);
      function fin() { if (finished) return; finished = true; clearTimeout(timer); resolve(); }
      try {
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang === 'en' ? 'en-US' : 'id-ID';
        var v = voiceFor(lang);
        if (v) u.voice = v;
        u.rate = 0.9;
        u.pitch = 1.1;
        u.volume = volume();
        u.onend = fin;
        u.onerror = fin;
        window.speechSynthesis.speak(u);
      } catch (e) { fin(); }
    });
  }

  function runSay(step, my) {
    var text = String(step.say);
    if (hooks.caption) hooks.caption(text, step.lang);
    if (!settings().narration) return delay(Math.min(500 + text.length * 35, 2200));
    var lang = step.lang || 'id';
    var path = step.key ? 'assets/audio/' + lang + '/' + step.key + '.mp3' : null;
    var tryFile = path && manifestHas(path) ? playFile(path) : Promise.resolve(false);
    return tryFile.then(function (ok) {
      if (ok || my !== token) return;
      return speakTTS(text, lang);
    });
  }

  function runSfx(step, my) {
    if (!settings().sfx) return Promise.resolve();
    var path = step.sfx && step.folder ? 'assets/audio/' + step.folder + '/' + step.sfx + '.mp3' : null;
    var tryFile = path && manifestHas(path) ? playFile(path) : Promise.resolve(false);
    return tryFile.then(function (ok) {
      if (ok || my !== token) return;
      if (step.bubble && hooks.bubble) hooks.bubble(step.bubble);
      if (step.synth && O.sfx && O.sfx.has(step.synth)) {
        var secs = O.sfx.play(step.synth);
        return delay(secs * 1000 + 150);
      }
      // No recording yet: the narrator imitates the sound (temporary, documented in assets/audio/README.md).
      if (step.sayFallback) {
        if (hooks.caption) hooks.caption(step.sayFallback, step.lang);
        return settings().narration ? speakTTS(step.sayFallback, step.lang || 'id') : delay(900);
      }
      if (step.bubble) return delay(800);
    });
  }

  function stop() {
    token++;
    if (currentEl) { try { currentEl.pause(); } catch (e) { /* ignore */ } currentEl = null; }
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    if (O.sfx) O.sfx.stopAll();
  }

  function playSeq(steps) {
    stop();
    var my = token;
    getCtx();
    var p = Promise.resolve();
    steps.forEach(function (s) {
      p = p.then(function () {
        if (my !== token) return;
        if (s.say) return runSay(s, my);
        if (s.sfx || s.synth || s.bubble || s.sayFallback) return runSfx(s, my);
        if (s.fn) { s.fn(); return; }
        if (s.wait) return delay(s.wait);
      });
    });
    return p.then(function () { return my === token; });
  }

  O.audio = {
    ctx: getCtx,
    volume: volume,
    playSeq: playSeq,
    say: function (text, lang, key) { return playSeq([{ say: text, lang: lang || O.i18n.lang(), key: key }]); },
    stop: stop,
    onCaption: function (fn) { hooks.caption = fn; },
    onBubble: function (fn) { hooks.bubble = fn; },
    manifestHas: manifestHas,
    fileCount: function () { return (O.audioManifest && O.audioManifest.files || []).length; },
    hasVoice: function (lang) { loadVoices(); return !!voiceFor(lang); }
  };
})();
