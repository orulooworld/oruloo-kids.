/*
 * Learning content registry. Content lives in js/data/*.js; this module only normalizes it.
 *
 * ORULOO.learning.define(worldId, {
 *   prefix: 'animal',                     // audio file prefix (animal_cow_name_id.mp3)
 *   soundFolder: 'animals',               // folder for real sound effects, if any
 *   subs: [{ id, name: {id, en}, art }],  // subcategories (optional)
 *   lines: { id: [{ tag, text }], en: [...] },   // narration templates (see fill())
 *   sfxAfter: 'name',                     // play the sound effect after this line tag
 *   narrate(item, lang) -> [{ tag, text }] // optional custom narration (numbers, letters...)
 *   items: [{ id, sub, name: {id, en}, art, anim, sound?, desc?, ages?, audioKey?, ...extra }]
 * })
 *
 * Every item gets: world, key, category, audio { name_id, name_en, sound, ... }.
 */
(function () {
  'use strict';
  var O = window.ORULOO;
  var worlds = {};
  var ALL_AGES = ['1-2', '3-4', '4-5'];

  // Own keys only, so names like "constructor" or "__proto__" never resolve to a world or an item.
  function own(o, k) { return typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k); }

  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function article(word) { return /^[aeiou]/i.test(word) ? 'an' : 'a'; }

  /** Fill a narration template. Placeholders: {name} {Name} {a} {sound} {desc} and any item.vars key. */
  function fill(tpl, item, lang, def) {
    var name = item.name[lang] || item.name.id;
    var say = item.proper ? name : name.toLowerCase();
    var vars = {
      name: say,
      Name: cap(say),
      a: lang === 'en' ? (item.a || article(name)) : '',
      sound: item.sound ? (item.sound[lang] || item.sound.id).toLowerCase() : '',
      desc: item.desc ? (item.desc[lang] || item.desc.id) : ''
    };
    if (def.vars) {
      var extra = def.vars(item, lang) || {};
      Object.keys(extra).forEach(function (k) { vars[k] = extra[k]; });
    }
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; })
      .replace(/\s+([.,!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();
  }

  O.learning = {
    define: function (worldId, def) {
      def.id = worldId;
      def.subs = def.subs || [];
      def.byId = {};
      def.items.forEach(function (it) {
        it.world = worldId;
        it.category = worldId;
        it.key = it.audioKey || def.prefix + '_' + it.id;
        it.ages = it.ages || ALL_AGES;
        it.anim = it.anim || 'bounce';
        it.audio = {
          name_id: it.key + '_name_id',
          name_en: it.key + '_name_en',
          desc_id: it.key + '_desc_id',
          desc_en: it.key + '_desc_en',
          sound: it.hasSound === false ? null : it.key + '_sound'
        };
        def.byId[it.id] = it;
      });
      worlds[worldId] = def;
      return def;
    },
    world: function (id) { return own(worlds, id) ? worlds[id] : null; },
    worlds: function () { return Object.keys(worlds).map(function (k) { return worlds[k]; }); },
    item: function (worldId, id) { var w = O.learning.world(worldId); return w && own(w.byId, id) ? w.byId[id] : null; },

    /** Items of a world for an age group, optionally limited to one subcategory. */
    items: function (worldId, opts) {
      var w = O.learning.world(worldId);
      if (!w) return [];
      opts = opts || {};
      return w.items.filter(function (it) {
        if (opts.sub && it.sub !== opts.sub) return false;
        if (opts.age && it.ages.indexOf(opts.age) < 0) return false;
        if (opts.where && !opts.where(it)) return false;
        return true;
      });
    },

    /** Subcategories that have at least one item for this age. */
    subs: function (worldId, age) {
      var w = O.learning.world(worldId);
      if (!w) return [];
      return w.subs.filter(function (s) { return O.learning.items(worldId, { sub: s.id, age: age }).length > 0; });
    },

    /** Narration lines for an item in one language: [{ tag, text, key }]. */
    lines: function (item, lang) {
      var def = worlds[item.world];
      var raw = def.narrate ? def.narrate(item, lang) : (def.lines[lang] || def.lines.id);
      return raw.filter(function (l) {
        if (l.tag === 'sound' && !item.sound) return false;
        if (l.tag === 'desc' && !item.desc) return false;
        return true;
      }).map(function (l) {
        return { tag: l.tag, text: def.narrate ? l.text : fill(l.text, item, lang, def), key: item.key + '_' + l.tag + '_' + lang, hl: l.hl };
      });
    },

    fill: fill,
    cap: cap
  };
})();
