/* =========================================================
   VOICE — เสียงที่บันทึกเอง (Recorded sound)
   ลำดับการหาเสียงของแต่ละ key:
     1) เสียงที่อัดหรืออัปโหลดในเบราว์เซอร์นี้ (IndexedDB)
     2) ไฟล์ที่วางไว้ใน assets/audio/<key>.mp3 | .m4a | .ogg | .wav | .webm
   key ตัวอย่าง: lesson-explore, tl-t1, place-palace, king-k1, exhibit-e-prang,
   tier-king, country-china, sim-war, answer-society, answer-final, bgm
   ========================================================= */
(function (AY) {
  'use strict';
  var DB = 'ayutthaya-audio', STORE = 'clips', dbp = null;
  var EXTS = ['mp3', 'm4a', 'ogg', 'wav', 'webm'];
  var packaged = {};   // cache: key -> url | null
  var urls = {};       // cache object URL ของ blob
  var current = null;  // Audio ที่กำลังเล่น

  function db() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no-idb')); return; }
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE, { keyPath: 'key' }); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var t = d.transaction(STORE, mode), s = t.objectStore(STORE), out = fn(s);
        t.oncomplete = function () { res(out && out.result !== undefined ? out.result : out); };
        t.onerror = function () { rej(t.error); };
      });
    });
  }

  /** ตรวจว่ามีไฟล์เสียงในโฟลเดอร์ assets/audio หรือไม่ (ใช้ได้กับ file://) */
  function probe(key) {
    if (key in packaged) return Promise.resolve(packaged[key]);
    var i = 0;
    return new Promise(function (res) {
      (function next() {
        if (i >= EXTS.length) { packaged[key] = null; res(null); return; }
        var url = 'assets/audio/' + key + '.' + EXTS[i++];
        var a = new Audio(), done = false;
        var t = setTimeout(function () { if (!done) { done = true; next(); } }, 2500);
        a.preload = 'metadata';
        a.onloadedmetadata = function () { if (done) return; done = true; clearTimeout(t); packaged[key] = url; res(url); };
        a.onerror = function () { if (done) return; done = true; clearTimeout(t); next(); };
        a.src = url;
      })();
    });
  }

  var V = {
    supported: { record: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder), idb: !!window.indexedDB },

    get: function (key) { return tx('readonly', function (s) { return s.get(key); }).catch(function () { return null; }); },
    put: function (key, blob, name) {
      if (urls[key]) { URL.revokeObjectURL(urls[key]); delete urls[key]; }
      return tx('readwrite', function (s) { s.put({ key: key, blob: blob, type: blob.type, name: name || '', at: Date.now() }); })
        .then(function () { AY.bus.emit('voice', key); });
    },
    del: function (key) {
      if (urls[key]) { URL.revokeObjectURL(urls[key]); delete urls[key]; }
      return tx('readwrite', function (s) { s.delete(key); }).then(function () { AY.bus.emit('voice', key); });
    },
    list: function () { return tx('readonly', function (s) { return s.getAll(); }).catch(function () { return []; }); },

    /** URL ที่เล่นได้ หรือ null; source = 'recorded' | 'file' */
    resolve: function (key) {
      return V.get(key).then(function (rec) {
        if (rec && rec.blob) {
          if (!urls[key]) urls[key] = URL.createObjectURL(rec.blob);
          return { url: urls[key], source: 'recorded', at: rec.at };
        }
        return probe(key).then(function (u) { return u ? { url: u, source: 'file' } : null; });
      });
    },

    play: function (key, onEnd) {
      V.stop();
      return V.resolve(key).then(function (r) {
        if (!r) { if (onEnd) onEnd(false); return false; }
        var a = new Audio(r.url);
        current = a;
        a.onended = function () { if (current === a) current = null; if (onEnd) onEnd(true); };
        a.onerror = function () { if (onEnd) onEnd(false); };
        AY.audio.stopSpeak();
        return a.play().then(function () { return a; }).catch(function () { if (onEnd) onEnd(false); return false; });
      });
    },
    stop: function () { if (current) { current.pause(); current = null; } },
    playing: function () { return current; },

    /* ---------------- Recorder ---------------- */
    recorder: null,
    startRecording: function () {
      if (!V.supported.record) return Promise.reject(new Error('unsupported'));
      return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
        var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
        var type = types.find(function (t) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t); }) || '';
        var mr = new MediaRecorder(stream, type ? { mimeType: type } : undefined), chunks = [];
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        V.recorder = { mr: mr, stream: stream, chunks: chunks, started: Date.now(), type: mr.mimeType || type || 'audio/webm' };
        mr.start(250);
        return V.recorder;
      });
    },
    stopRecording: function () {
      var r = V.recorder;
      if (!r) return Promise.resolve(null);
      return new Promise(function (res) {
        r.mr.onstop = function () {
          r.stream.getTracks().forEach(function (t) { t.stop(); });
          V.recorder = null;
          res(new Blob(r.chunks, { type: r.type }));
        };
        r.mr.stop();
      });
    },
    cancelRecording: function () {
      var r = V.recorder; if (!r) return;
      try { r.mr.stop(); } catch (e) { /* ignore */ }
      r.stream.getTracks().forEach(function (t) { t.stop(); });
      V.recorder = null;
    },

    extFor: function (type) {
      type = type || '';
      return /mpeg|mp3/.test(type) ? 'mp3' : /mp4|m4a|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : /wav/.test(type) ? 'wav' : 'webm';
    },

    /** ชื่อเรียกภาษาไทยของ key สำหรับแสดงในคลังเสียง */
    label: function (key) {
      var C = AY.content, m;
      if (key === 'bgm') return 'ดนตรีประกอบ (เล่นวนเมื่อเปิดดนตรี)';
      if ((m = key.match(/^lesson-(.+)$/))) { var l = C.lessons.find(function (x) { return x.id === m[1]; }); return 'แนะนำบทเรียน: ' + (l ? l.title : m[1]); }
      if ((m = key.match(/^tl-(.+)$/))) { var t = C.timeline.find(function (x) { return x.id === m[1]; }); return 'Timeline: ' + (t ? t.year + ' ' + t.title : m[1]); }
      if ((m = key.match(/^place-(.+)$/))) { var p = C.places.find(function (x) { return x.id === m[1]; }); return 'สถานที่: ' + (p ? p.name : m[1]); }
      if ((m = key.match(/^king-(.+)$/))) { var k = C.kings.find(function (x) { return x.id === m[1]; }); return 'Royal Gallery: ' + (k ? k.name : m[1]); }
      if ((m = key.match(/^exhibit-(.+)$/))) { var e = C.exhibits.find(function (x) { return x.id === m[1]; }); return 'พิพิธภัณฑ์: ' + (e ? e.name : m[1]); }
      if ((m = key.match(/^tier-(.+)$/))) { var s = C.society.find(function (x) { return x.id === m[1]; }); return 'สังคม: ' + (s ? s.title : m[1]); }
      if ((m = key.match(/^country-(.+)$/))) { var c = C.countries.find(function (x) { return x.id === m[1]; }); return 'ต่างประเทศ: ' + (c ? c.name : m[1]); }
      if ((m = key.match(/^sim-(.+)$/))) { var sc = C.simulation.scenarios.find(function (x) { return x.id === m[1]; }); return 'สถานการณ์: ' + (sc ? sc.title : m[1]); }
      if (key === 'answer-society') return 'คำตอบเสียงของนักเรียน: ถ้าฉันเกิดในสมัยอยุธยา';
      if (key === 'answer-final') return 'คำตอบเสียงของนักเรียน: ข้อสรุปภารกิจสุดท้าย';
      if (key === 'detective-intro') return 'ห้องนักสืบ: โจทย์';
      return key;
    }
  };

  AY.voice = V;
})(window.AY);
