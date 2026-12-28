/* =========================================================
   STORE — State Management + Local Storage persistence
   ใช้ localStorage จำลองฐานข้อมูล (ยังไม่มี Backend)
   ========================================================= */
window.AY = window.AY || {};

(function (AY) {
  'use strict';

  // เว็บเรียนรู้ (learn.html) ไม่เก็บคะแนนหรือความคืบหน้า จำเฉพาะการตั้งค่าเสียงของเครื่องนี้
  var LEARN = !!AY.LEARN;
  var KEY = LEARN ? 'ayutthaya-learn-v1' : 'ayutthaya-textbook-v1';

  function defaults() {
    return {
      version: 1,
      player: { name: '', room: '', no: '' },
      xp: 0,
      coins: 0,
      marks: {},          // บันทึกกิจกรรมที่ทำแล้ว เช่น 'place:palace'
      quiz: {},           // { qid: { correct:bool, firstTry:bool, attempts:n } }
      lessonsDone: {},    // { lessonId: timestamp }
      achievements: {},   // { achId: timestamp }
      trade: { profit: 0, voyages: 0, best: 0, log: [] },
      sim: { plays: 0, best: null, last: null },
      detective: { score: null, attempts: 0, last: null },
      final: { map: null, conclusion: '', submitted: false, score: null, feedback: null, savedAt: null },
      reflections: {},    // { key: { text, at } }
      settings: { sound: true, music: false, narration: true, teacher: false, voiceEdit: false },
      introSeen: false,
      startedAt: Date.now(),
      updatedAt: Date.now()
    };
  }

  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

  function merge(base, extra) {
    if (!isObj(extra)) return base;
    Object.keys(extra).forEach(function (k) {
      if (k === '__proto__' || k === 'constructor') return;
      if (isObj(base[k]) && isObj(extra[k])) merge(base[k], extra[k]);
      else base[k] = extra[k];
    });
    return base;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw && LEARN) { var d = defaults(); merge(d.settings, JSON.parse(raw).settings); d.settings.teacher = false; return d; }
      if (raw) return merge(defaults(), JSON.parse(raw));
    } catch (e) { /* storage blocked or corrupted — start fresh */ }
    return defaults();
  }

  var state = load();
  var listeners = [];
  var saveTimer = null;

  function persist() {
    try { window.localStorage.setItem(KEY, JSON.stringify(LEARN ? { settings: state.settings } : state)); } catch (e) { /* ignore */ }
  }

  function emit(reason) {
    listeners.slice().forEach(function (fn) {
      try { fn(state, reason); } catch (e) { console.error(e); }
    });
  }

  /* Event bus สำหรับเหตุการณ์ของระบบเกม */
  var handlers = {};
  AY.bus = {
    on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); },
    off: function (name, fn) { handlers[name] = (handlers[name] || []).filter(function (f) { return f !== fn; }); },
    emit: function (name, data) { (handlers[name] || []).slice().forEach(function (fn) { fn(data); }); }
  };

  AY.store = {
    KEY: KEY,
    get: function () { return state; },
    /** อัปเดต state ผ่านฟังก์ชัน mutator แล้วบันทึกและแจ้งผู้ติดตาม */
    update: function (mutator, reason) {
      mutator(state);
      state.updatedAt = Date.now();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(persist, 60);
      emit(reason || 'update');
    },
    subscribe: function (fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (f) { return f !== fn; }); };
    },
    flush: persist,
    reset: function () {
      var keepSettings = state.settings;
      state = defaults();
      state.settings = keepSettings;
      state.introSeen = true;
      persist();
      emit('reset');
    },
    /** ตรวจและเติม state จากไฟล์ของนักเรียน โดยไม่แตะ state ของเครื่องนี้ (ใช้ในหน้าครู) */
    normalize: function (data) {
      if (!isObj(data) || data.version !== 1 || !isObj(data.player)) throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
      var base = defaults(), out = merge(defaults(), data);
      Object.keys(base).forEach(function (k) {
        if (isObj(base[k]) && !isObj(out[k])) out[k] = base[k];
        if (typeof base[k] === 'number') out[k] = Number(out[k]) || 0;
      });
      Object.keys(out.quiz).forEach(function (k) { if (!isObj(out.quiz[k])) delete out.quiz[k]; });
      return out;
    },
    /** แทนที่ความคืบหน้าทั้งหมดด้วยข้อมูลจากระบบออนไลน์ เก็บการตั้งค่าของเครื่องนี้ไว้ */
    replace: function (data, after) {
      var keep = state.settings, next = data === state ? state : merge(defaults(), JSON.parse(JSON.stringify(data)));
      next.settings = keep;
      if (after) after(next);
      state = next;
      persist();
      emit('cloud');
    },
    exportJSON: function () { return JSON.stringify(state, null, 2); },
    importJSON: function (text) {
      var data = JSON.parse(text);
      if (!isObj(data) || data.version !== 1) throw new Error('รูปแบบไฟล์ไม่ถูกต้อง');
      state = merge(defaults(), data);
      persist();
      emit('import');
    }
  };

  window.addEventListener('beforeunload', persist);
})(window.AY);
