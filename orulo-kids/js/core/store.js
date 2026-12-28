/*
 * Persistent state. Single source of truth for profile, language, settings and progress.
 * Modules must read state through ORULOO.store.get() and never keep a copy,
 * because reset() replaces the object.
 *
 * Stored data is validated field by field on load (sanitize()). A broken field falls back to
 * its safe default; every valid field is kept, so one bad value never wipes a child's progress.
 * Unknown top-level keys are preserved for forward compatibility.
 *
 * Schema versions (field `schemaVersion`; data saved before it existed counts as v0):
 *   v0 -> v1  same shape, only adds schemaVersion. Nothing is renamed or removed.
 *
 * Recovery: if the saved data cannot be read at all, or had to be repaired, the original raw
 * string is copied to RECOVERY_KEY before anything overwrites it, so it can be restored by hand.
 */
(function () {
  'use strict';
  var KEY = 'orulooKids.v1';
  var RECOVERY_KEY = 'orulooKids.v1.recovery';
  var SCHEMA_VERSION = 1;
  var DEFAULT = { schemaVersion: SCHEMA_VERSION, lang: 'id', bilingual: false, volume: 'mid', narration: true, sfx: true, profile: null, stars: 0, badges: [], lastWorld: null, progress: {} };
  var LANGS = ['id', 'en'];
  var VOLUMES = ['low', 'mid', 'high'];
  var AGES_FALLBACK = ['1-2', '3-4', '4-5'];
  var DEFAULT_AGE = '3-4';
  var DEFAULT_AVATAR = 'a1';
  var NAME_MAX = 16;
  var DIFFICULTIES = [0, 1, 2];
  // JSON.parse turns "__proto__" into an ordinary key, but assigning it (obj[k] = v) replaces the
  // object's prototype, so a value such as { difficulty: 'evil' } would be inherited and skip validation.
  // These keys are never copied; the stored data is treated as repaired (and backed up).
  var UNSAFE_KEYS = ['__proto__', 'constructor', 'prototype'];

  var repairs = [];
  var state = load();

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function isPlainObject(v) { return v !== null && typeof v === 'object' && Object.prototype.toString.call(v) === '[object Object]'; }
  function isNonNegInt(v) { return typeof v === 'number' && isFinite(v) && v >= 0 && Math.floor(v) === v; }

  function isUnsafeKey(k) { return UNSAFE_KEYS.indexOf(k) >= 0; }

  /** Copies own keys of src onto dst, skipping (and reporting) prototype-changing keys. */
  function copyOwn(src, dst, fix, where) {
    Object.keys(src).forEach(function (k) {
      if (isUnsafeKey(k)) { fix(where + k); return; }
      dst[k] = src[k];
    });
    return dst;
  }

  // content.js loads first; fall back to built-in lists if it ever does not.
  function ageIds() {
    var g = window.ORULOO && window.ORULOO.ageGroups;
    return g && g.length ? g.map(function (x) { return x.id; }) : AGES_FALLBACK;
  }
  function avatarIds() {
    var a = window.ORULOO && window.ORULOO.avatars;
    return a && a.length ? a.map(function (x) { return x.id; }) : null;
  }

  function sanitizeProfile(p, fix) {
    if (p === null || p === undefined) return null;
    if (!isPlainObject(p)) { fix('profile'); return null; }
    var name = typeof p.name === 'string' ? p.name.trim().slice(0, NAME_MAX) : '';
    // Without a name the profile cannot be shown; the child enters it again. Stars and progress are kept.
    if (!name) { fix('profile.name'); return null; }
    var out = copyOwn(p, {}, fix, 'profile.');
    if (name !== p.name) fix('profile.name');
    out.name = name;
    var avatars = avatarIds();
    if (typeof p.avatar !== 'string' || (avatars && avatars.indexOf(p.avatar) < 0)) { fix('profile.avatar'); out.avatar = DEFAULT_AVATAR; }
    if (ageIds().indexOf(p.age) < 0) { fix('profile.age'); out.age = DEFAULT_AGE; }
    return out;
  }

  function sanitizeBadges(b, fix) {
    if (!Array.isArray(b)) { if (b !== undefined) fix('badges'); return []; }
    var seen = Object.create(null); // no prototype, so "__proto__" is an ordinary key here
    var out = b.filter(function (x) {
      if (typeof x !== 'string' || !x || has(seen, x)) return false;
      seen[x] = true;
      return true;
    });
    if (out.length !== b.length) fix('badges');
    return out;
  }

  function sanitizeProgress(p, fix) {
    if (!isPlainObject(p)) { if (p !== undefined) fix('progress'); return {}; }
    var out = {};
    Object.keys(p).forEach(function (id) {
      if (isUnsafeKey(id)) { fix('progress.' + id); return; }
      var e = p[id];
      if (!isPlainObject(e)) { fix('progress.' + id); return; }
      var r = copyOwn(e, {}, fix, 'progress.' + id + '.');
      if (!isNonNegInt(e.plays)) { fix('progress.' + id + '.plays'); r.plays = 0; }
      var lv = Array.isArray(e.levels) ? e.levels.filter(function (x, i, a) { return isNonNegInt(x) && a.indexOf(x) === i; }) : [];
      if (!Array.isArray(e.levels) || lv.length !== e.levels.length) fix('progress.' + id + '.levels');
      r.levels = lv;
      if (has(e, 'last') && typeof e.last !== 'string') { fix('progress.' + id + '.last'); delete r.last; }
      out[id] = r;
    });
    return out;
  }

  /**
   * Returns { state, repairs } for any parsed value. Never throws.
   * Valid fields are kept as they are; invalid ones get the default and are listed in repairs.
   */
  function sanitize(raw) {
    var found = [];
    function fix(field) { found.push(field); }
    var src = raw;
    if (!isPlainObject(src)) { if (src !== null && src !== undefined) fix('root'); src = {}; }
    var s = clone(DEFAULT);

    // Unknown keys are kept untouched (forward compatibility); prototype-changing keys are dropped.
    Object.keys(src).forEach(function (k) {
      if (isUnsafeKey(k)) { fix(k); return; }
      if (!has(DEFAULT, k) && k !== 'difficulty') s[k] = src[k];
    });

    // Version: v0 (missing) migrates to v1 silently. A newer version is kept as is.
    var v = src.schemaVersion;
    if (v !== undefined && !isNonNegInt(v)) fix('schemaVersion');
    s.schemaVersion = isNonNegInt(v) && v > SCHEMA_VERSION ? v : SCHEMA_VERSION;

    function pickFrom(k, allowed) {
      if (!has(src, k)) return;
      if (allowed.indexOf(src[k]) >= 0) s[k] = src[k]; else fix(k);
    }
    function bool(k) {
      if (!has(src, k)) return;
      if (typeof src[k] === 'boolean') s[k] = src[k]; else fix(k);
    }
    pickFrom('lang', LANGS);
    pickFrom('volume', VOLUMES);
    bool('bilingual');
    bool('narration');
    bool('sfx');

    s.profile = sanitizeProfile(src.profile, fix);
    s.badges = sanitizeBadges(src.badges, fix);
    s.progress = sanitizeProgress(src.progress, fix);

    // One star is given per badge, so the badge count is the safe fallback.
    if (has(src, 'stars')) {
      if (isNonNegInt(src.stars)) s.stars = src.stars;
      else { fix('stars'); s.stars = s.badges.length; }
    } else s.stars = s.badges.length;

    if (has(src, 'lastWorld')) {
      if (src.lastWorld === null || typeof src.lastWorld === 'string') s.lastWorld = src.lastWorld;
      else fix('lastWorld');
    }

    if (has(src, 'difficulty')) {
      if (src.difficulty === 'auto' || DIFFICULTIES.indexOf(src.difficulty) >= 0) s.difficulty = src.difficulty;
      else fix('difficulty');
    }
    return { state: s, repairs: found };
  }

  function backupRaw(raw, reason) {
    try {
      localStorage.setItem(RECOVERY_KEY, JSON.stringify({ at: new Date().toISOString(), reason: reason, raw: raw }));
    } catch (e) { /* storage may be blocked or full */ }
  }

  function load() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return clone(DEFAULT); }
    if (raw === null) return clone(DEFAULT);
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      repairs = ['unreadable'];
      backupRaw(raw, 'unreadable');
      if (window.console) console.warn('[ORULOO] Saved data could not be read; started fresh. A copy was kept in "' + RECOVERY_KEY + '".');
      return clone(DEFAULT);
    }
    var res = sanitize(parsed);
    repairs = res.repairs;
    if (repairs.length) {
      backupRaw(raw, 'repaired: ' + repairs.join(', '));
      if (window.console) console.warn('[ORULOO] Saved data repaired (' + repairs.join(', ') + '). Original kept in "' + RECOVERY_KEY + '".');
    }
    return res.state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage may be blocked */ }
  }

  window.ORULOO = window.ORULOO || {};
  window.ORULOO.store = {
    get: function () { return state; },
    save: save,
    /** Awards one star per badge id. Returns true only the first time. */
    awardBadge: function (badge) {
      if (state.badges.indexOf(badge) >= 0) return false;
      state.badges.push(badge);
      state.stars += 1;
      save();
      return true;
    },
    /** Erases profile and progress but keeps the chosen language. */
    reset: function () {
      var lang = state.lang;
      state = clone(DEFAULT);
      state.lang = lang;
      save();
    },
    /** Validation entry point (also used by tests). Never throws. */
    sanitize: sanitize,
    /** Fields repaired while loading this session (empty when the data was valid). */
    repairs: function () { return repairs.slice(); },
    SCHEMA_VERSION: SCHEMA_VERSION,
    KEY: KEY,
    RECOVERY_KEY: RECOVERY_KEY
  };
})();
