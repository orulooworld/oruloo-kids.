/*
 * Gentle synthesized sound effects (Web Audio). Used for UI feedback and as the temporary
 * fallback for vehicle sounds until licensed recordings are added to assets/audio/vehicles/.
 * All recipes are short and quiet on purpose (max gain ~0.18 before the volume setting).
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var active = [];
  var noiseBuf = null;

  function c() { return O.audio.ctx(); }
  function master() { return 0.9 * O.audio.volume(); }

  function track(node, end) { active.push(node); node.onended = function () { active = active.filter(function (n) { return n !== node; }); }; node.stop(end); }

  function tone(type, f0, t, dur, gain, f1) {
    var ac = c(); if (!ac) return;
    var o = ac.createOscillator(), g = ac.createGain();
    var t0 = ac.currentTime + t;
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.linearRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain * master() + 0.0001, t0 + Math.min(0.03, dur / 3));
    g.gain.setValueAtTime(gain * master() + 0.0001, t0 + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ac.destination);
    o.start(t0);
    track(o, t0 + dur + 0.05);
  }

  function noise(t, dur, gain, type, f0, f1, q) {
    var ac = c(); if (!ac) return;
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    var src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    var t0 = ac.currentTime + t;
    src.buffer = noiseBuf;
    src.loop = true;
    f.type = type || 'lowpass';
    f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t0);
    if (f1) f.frequency.linearRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain * master() + 0.0001, t0 + Math.min(0.15, dur / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(ac.destination);
    src.start(t0);
    track(src, t0 + dur + 0.05);
  }

  function horn(f, t, dur, g) { tone('triangle', f, t, dur, g); tone('triangle', f * 1.26, t, dur, g * 0.7); }

  var R = {
    car: function () { horn(440, 0, 0.16, 0.14); horn(440, 0.24, 0.16, 0.14); return 0.45; },
    taxi: function () { horn(520, 0, 0.14, 0.13); horn(520, 0.2, 0.14, 0.13); return 0.4; },
    bus: function () { horn(330, 0, 0.22, 0.15); horn(330, 0.3, 0.3, 0.15); return 0.65; },
    truck: function () { horn(220, 0, 0.55, 0.16); return 0.6; },
    bicycle: function () { [0, 0.22].forEach(function (t) { tone('sine', 2100, t, 0.35, 0.09); tone('sine', 2730, t, 0.3, 0.05); }); return 0.6; },
    motorbike: function () { tone('sawtooth', 70, 0, 0.9, 0.05, 130); noise(0, 0.9, 0.05, 'lowpass', 300, 600); return 0.95; },
    train: function () { [0, 0.38].forEach(function (t) { tone('sine', 620, t, 0.3, 0.12); tone('sine', 780, t, 0.3, 0.08); }); return 0.75; },
    ambulance: function () { for (var i = 0; i < 4; i++) tone('sine', i % 2 ? 900 : 700, i * 0.28, 0.27, 0.07); return 1.15; },
    firetruck: function () { tone('sine', 600, 0, 0.7, 0.07, 980); tone('sine', 980, 0.7, 0.7, 0.07, 600); return 1.45; },
    tractor: function () { for (var i = 0; i < 7; i++) tone('square', 62, i * 0.13, 0.08, 0.05); return 0.95; },
    boat: function () { noise(0, 0.45, 0.12, 'bandpass', 1400, 700, 0.8); noise(0.4, 0.4, 0.08, 'bandpass', 1200, 600, 0.8); return 0.85; },
    ship: function () { horn(110, 0, 1.1, 0.16); return 1.15; },
    ferry: function () { horn(140, 0, 0.9, 0.15); return 0.95; },
    submarine: function () { for (var i = 0; i < 5; i++) tone('sine', 300 + i * 40, i * 0.16, 0.12, 0.08, 900 + i * 60); return 0.9; },
    jetski: function () { tone('sawtooth', 170, 0, 0.9, 0.04, 260); noise(0, 0.9, 0.05, 'bandpass', 1500, 900, 0.7); return 0.95; },
    plane: function () { noise(0, 1.4, 0.14, 'lowpass', 400, 2000); return 1.45; },
    helicopter: function () { for (var i = 0; i < 12; i++) noise(i * 0.09, 0.06, 0.14, 'lowpass', 500, 400); return 1.15; },
    balloon: function () { noise(0, 1.0, 0.1, 'bandpass', 700, 900, 0.6); return 1.05; },
    jet: function () { noise(0, 1.2, 0.12, 'highpass', 800, 2500); return 1.25; },
    rocket: function () { noise(0, 1.3, 0.12, 'lowpass', 300, 2400); tone('sine', 180, 0, 1.3, 0.04, 700); return 1.35; },
    // everyday sounds (Tebak Suara)
    clock: function () { for (var i = 0; i < 6; i++) noise(i * 0.24, 0.04, 0.16, 'bandpass', i % 2 ? 2600 : 1800, 0, 6); return 1.45; },
    rain: function () { noise(0, 1.8, 0.1, 'highpass', 2500, 3500); noise(0, 1.8, 0.05, 'lowpass', 900, 700); return 1.85; },
    drum: function () { [0, 0.3, 0.5, 0.8].forEach(function (t) { tone('sine', 120, t, 0.22, 0.2, 60); noise(t, 0.06, 0.05, 'lowpass', 600); }); return 1.1; },
    doorbell: function () { tone('sine', 659.25, 0, 0.6, 0.14); tone('sine', 523.25, 0.55, 0.9, 0.14); return 1.5; },
    clap: function () { [0, 0.28, 0.56, 0.84].forEach(function (t) { noise(t, 0.07, 0.2, 'bandpass', 1400, 1200, 1.5); }); return 1.0; },
    // UI feedback
    success: function () { tone('triangle', 523.25, 0, 0.3, 0.16); tone('triangle', 659.25, 0.1, 0.3, 0.16); tone('triangle', 783.99, 0.2, 0.5, 0.16); return 0.7; },
    retry: function () { tone('sine', 392, 0, 0.18, 0.1); tone('sine', 330, 0.16, 0.25, 0.1); return 0.45; },
    pop: function () { tone('sine', 880, 0, 0.1, 0.12, 1320); return 0.12; },
    tap: function () { tone('triangle', 660, 0, 0.08, 0.1); return 0.1; },
    drop: function () { tone('sine', 520, 0, 0.12, 0.12, 780); return 0.15; },
    fanfare: function () { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone('triangle', f, i * 0.12, 0.35, 0.14); }); return 0.85; }
  };

  O.sfx = {
    has: function (id) { return !!R[id]; },
    /** Plays a recipe and returns its length in seconds (0 if sound effects are off). */
    play: function (id) {
      if (!O.store.get().sfx || !R[id]) return 0;
      try { return R[id]() || 0; } catch (e) { return 0; }
    },
    stopAll: function () {
      active.forEach(function (n) { try { n.stop(); } catch (e) { /* already stopped */ } });
      active = [];
    }
  };
})();
