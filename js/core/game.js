/* =========================================================
   GAME — Gamification System
   XP, เหรียญ (พดด้วง), เหรียญรางวัลประจำบท, Achievement,
   Progress, ระบบปลดล็อกบทเรียน, ภารกิจประจำบทเรียน
   ========================================================= */
(function (AY) {
  'use strict';
  var C = AY.content, S = AY.store;

  var viewState = null; // ใช้คำนวณความคืบหน้าของ state อื่นชั่วคราว (หน้าครู)
  function st() { return viewState || S.get(); }
  function countMarks(prefix) {
    var m = st().marks, n = 0;
    for (var k in m) if (k.indexOf(prefix) === 0) n++;
    return n;
  }
  function quizCorrect(ids) {
    var q = st().quiz;
    return ids.filter(function (id) { return q[id] && q[id].correct; }).length;
  }
  function ids(list) { return list.map(function (x) { return x.id; }); }

  /* ---------------- ภารกิจประจำบทเรียน ---------------- */
  var TASKS = {
    explore: [
      { label: 'เยี่ยมชมสถานที่สำคัญครบ 5 แห่ง', target: 5, cur: function () { return countMarks('place:'); } },
      { label: 'ดูคลิปแอนิเมชันอย่างน้อย 1 คลิป', target: 1, cur: function () { return Math.min(1, countMarks('clip:')); } },
      { label: 'ตอบคำถามท้ายสถานที่ถูกครบ 5 ข้อ', target: 5, cur: function () { return quizCorrect(C.places.map(function (p) { return 'place-' + p.id; })); } }
    ],
    timeline: [
      { label: 'เปิดดูเหตุการณ์ครบ 10 เหตุการณ์', target: C.timeline.length, cur: function () { return countMarks('tl:'); } },
      { label: 'ตอบแบบทดสอบท้ายบทถูกครบ 3 ข้อ', target: 3, cur: function () { return quizCorrect(ids(C.quizzes.timeline)); } }
    ],
    politics: [
      { label: 'ศึกษาแนวคิดเทวราชาและธรรมราชา', target: 2, cur: function () { return countMarks('kingship:'); } },
      { label: 'เปรียบเทียบการปกครองก่อนและหลังปฏิรูป', target: 1, cur: function () { return st().marks['reform:compare'] ? 1 : 0; } },
      { label: 'ชมพระมหากษัตริย์ใน Royal Gallery อย่างน้อย 5 พระองค์', target: 5, cur: function () { return Math.min(5, countMarks('king:')); } },
      { label: 'ตอบแบบทดสอบท้ายบทถูกครบ 3 ข้อ', target: 3, cur: function () { return quizCorrect(ids(C.quizzes.politics)); } }
    ],
    society: [
      { label: 'สำรวจโครงสร้างสังคมครบ 4 ระดับ', target: 4, cur: function () { return countMarks('tier:'); } },
      { label: 'ส่งคำตอบ "ถ้าฉันเกิดในสมัยอยุธยา"', target: 1, cur: function () { return st().reflections.society ? 1 : 0; } },
      { label: 'ตอบแบบทดสอบท้ายบทถูกครบ 3 ข้อ', target: 3, cur: function () { return quizCorrect(ids(C.quizzes.society)); } }
    ],
    economy: [
      { label: 'จับคู่ภาษี 4 ประเภทได้ถูกต้อง', target: 1, cur: function () { return st().marks['tax:done'] ? 1 : 0; } },
      { label: 'ออกเรือค้าขายในเกมจำลองการค้าอย่างน้อย 1 เที่ยว', target: 1, cur: function () { return Math.min(1, st().trade.voyages); } },
      { label: 'ตอบแบบทดสอบท้ายบทถูกครบ 3 ข้อ', target: 3, cur: function () { return quizCorrect(ids(C.quizzes.economy)); } }
    ],
    foreign: [
      { label: 'สำรวจความสัมพันธ์กับต่างประเทศครบ 6 ชาติ', target: 6, cur: function () { return countMarks('country:'); } },
      { label: 'ใช้เครื่องมือเปรียบเทียบความสัมพันธ์', target: 1, cur: function () { return st().marks['compare:used'] ? 1 : 0; } },
      { label: 'ตอบคำถามเชิงวิเคราะห์ถูกครบ 2 ข้อ', target: 2, cur: function () { return quizCorrect(ids(C.foreignAnalysis)); } }
    ],
    arts: [
      { label: 'ชมวัตถุจัดแสดงครบทั้ง 6 ห้อง', target: 6, cur: function () {
          var m = st().marks, cats = {};
          C.exhibits.forEach(function (e) { if (m['exhibit:' + e.id]) cats[e.cat] = 1; });
          return Object.keys(cats).length; } },
      { label: 'ตอบแบบทดสอบท้ายบทถูกครบ 3 ข้อ', target: 3, cur: function () { return quizCorrect(ids(C.quizzes.arts)); } }
    ],
    detective: [
      { label: 'ส่งรายงานการสืบสวนหลักฐาน', target: 1, cur: function () { return st().detective.score != null ? 1 : 0; } }
    ],
    simulation: [
      { label: 'ตัดสินใจครบทั้ง 4 สถานการณ์', target: 1, cur: function () { return st().sim.plays > 0 ? 1 : 0; } }
    ],
    final: [
      { label: 'สร้างและส่ง Digital Mind Map', target: 1, cur: function () { return st().final.submitted ? 1 : 0; } }
    ]
  };

  var QUIZ_OF = {
    explore: C.places.map(function (p) { return 'place-' + p.id; }),
    timeline: ids(C.quizzes.timeline), politics: ids(C.quizzes.politics), society: ids(C.quizzes.society),
    economy: ids(C.quizzes.economy), foreign: ids(C.foreignAnalysis), arts: ids(C.quizzes.arts)
  };

  var CATEGORY = ['politics', 'society', 'economy', 'foreign', 'arts'];

  /* ---------------- Achievement ---------------- */
  var ACH = [
    { id: 'start', name: 'ก้าวแรกสู่อยุธยา', desc: 'เริ่มต้นการผจญภัย', icon: 'compass', test: function (s) { return !!s.marks.start; } },
    { id: 'explorer', name: 'นักสำรวจแห่งอยุธยา', desc: 'สำรวจสถานที่สำคัญครบและผ่านบทสำรวจอยุธยา', icon: 'map', test: function (s) { return !!s.lessonsDone.explore; } },
    { id: 'novice', name: 'นักประวัติศาสตร์มือใหม่', desc: 'ผ่านบทเรียนครบ 3 บท', icon: 'book', test: function () { return doneCount() >= 3; } },
    { id: 'merchant', name: 'พ่อค้าผู้มั่งคั่ง', desc: 'ทำกำไรสะสมจากเกมการค้าได้ 400 ตำลึงขึ้นไป', icon: 'coins', test: function (s) { return s.trade.profit >= 400; } },
    { id: 'diplomat', name: 'ทูตสันถวไมตรี', desc: 'ผ่านบทความสัมพันธ์กับต่างประเทศ', icon: 'globe', test: function (s) { return !!s.lessonsDone.foreign; } },
    { id: 'curator', name: 'ภัณฑารักษ์', desc: 'ชมวัตถุจัดแสดงในพิพิธภัณฑ์ครบทุกชิ้น', icon: 'temple', test: function (s) { return C.exhibits.every(function (e) { return s.marks['exhibit:' + e.id]; }); } },
    { id: 'detective', name: 'นักสืบหลักฐาน', desc: 'ได้คะแนนการสืบสวนหลักฐาน 70 คะแนนขึ้นไป', icon: 'search', test: function (s) { return (s.detective.score || 0) >= 70; } },
    { id: 'guardian', name: 'ผู้พิทักษ์กรุงศรี', desc: 'จบเกมจำลองสถานการณ์โดยทุกด้านไม่ต่ำกว่า 50', icon: 'shield', test: function (s) { return !!s.marks['sim:balanced']; } },
    { id: 'sharp', name: 'ตอบแม่นยำ', desc: 'ตอบคำถามถูกตั้งแต่ครั้งแรก 10 ข้อ', icon: 'star', test: function (s) {
        var n = 0; for (var k in s.quiz) if (s.quiz[k].firstTry) n++; return n >= 10; } },
    { id: 'expert', name: 'ผู้เชี่ยวชาญประวัติศาสตร์อยุธยา', desc: 'ทำภารกิจสุดท้ายสำเร็จ', icon: 'trophy', test: function (s) { return !!s.lessonsDone.final; } }
  ];

  var LEVELS = [
    { xp: 0, name: 'ผู้มาเยือน' }, { xp: 150, name: 'นักสำรวจฝึกหัด' }, { xp: 400, name: 'นักสำรวจ' },
    { xp: 800, name: 'นักวิเคราะห์หลักฐาน' }, { xp: 1300, name: 'นักประวัติศาสตร์' }, { xp: 2000, name: 'ปราชญ์แห่งกรุงศรี' }
  ];

  function doneCount() {
    var d = st().lessonsDone, n = 0;
    for (var k in d) if (k !== 'home') n++;
    return n;
  }

  /* ---------------- รางวัลและการแจ้งเตือน ---------------- */
  var pending = { xp: 0, coins: 0 }, flushTimer = null;
  function notifyGain(xp, coins) {
    pending.xp += xp || 0; pending.coins += coins || 0;
    clearTimeout(flushTimer);
    flushTimer = setTimeout(function () {
      if (!pending.xp && !pending.coins) return;
      var parts = [];
      if (pending.xp) parts.push('<b>+' + pending.xp + ' XP</b>');
      if (pending.coins) parts.push('<b>+' + pending.coins + '</b> พดด้วง');
      AY.ui.toast(AY.ui.icon('sparkle') + parts.join(' · '), 'gain', 1800);
      AY.audio.play(pending.coins ? 'coin' : 'xp');
      pending = { xp: 0, coins: 0 };
    }, 250);
  }

  var LEARN = !!AY.LEARN; // เว็บเรียนรู้: ไม่มี XP เหรียญ รางวัล หรือการล็อกบท

  function award(xp, coins, silent) {
    if (LEARN || (!xp && !coins)) return;
    S.update(function (s) { s.xp += xp || 0; s.coins += coins || 0; }, 'award');
    if (!silent) notifyGain(xp, coins);
  }

  var game = {
    TASKS: TASKS, ACH: ACH, LEVELS: LEVELS, CATEGORY: CATEGORY, QUIZ_OF: QUIZ_OF,

    award: award,

    /** คำนวณด้วย state ของนักเรียนคนอื่น โดยไม่กระทบ state ของเครื่องนี้ */
    withState: function (state, fn) {
      viewState = state;
      try { return fn(); } finally { viewState = null; }
    },

    /** บันทึกกิจกรรมครั้งแรก พร้อมให้รางวัล คืนค่า true ถ้าเป็นครั้งแรก */
    mark: function (key, xp, coins) {
      if (st().marks[key]) return false;
      S.update(function (s) { s.marks[key] = Date.now(); }, 'mark');
      award(xp || 0, coins || 0);
      game.check();
      return true;
    },

    /** บันทึกผลการตอบคำถาม */
    answer: function (qid, correct) {
      var prev = st().quiz[qid];
      var first = !prev;
      var gained = 0, coins = 0;
      S.update(function (s) {
        var r = s.quiz[qid] || { correct: false, firstTry: false, attempts: 0 };
        r.attempts++;
        if (correct && !r.correct) {
          r.correct = true;
          if (first) { r.firstTry = true; gained = 20; coins = 5; } else { gained = 10; }
        }
        s.quiz[qid] = r;
      }, 'quiz');
      award(gained, coins);
      game.check();
    },

    taskProgress: function (lessonId) {
      return (TASKS[lessonId] || []).map(function (t) {
        var cur = Math.min(t.target, t.cur());
        return { label: t.label, cur: cur, target: t.target, done: cur >= t.target };
      });
    },

    lessonPct: function (lessonId) {
      if (lessonId === 'home') return 100;
      var tasks = game.taskProgress(lessonId);
      if (!tasks.length) return 0;
      var sum = 0;
      tasks.forEach(function (t) { sum += t.cur / t.target; });
      return Math.floor(sum / tasks.length * 100 + 1e-9); // ปัดลง: 100% เฉพาะเมื่อทำครบทุกภารกิจ
    },

    overallPct: function () {
      var list = C.lessons.filter(function (l) { return l.id !== 'home'; });
      var sum = 0;
      list.forEach(function (l) { sum += game.lessonPct(l.id); });
      return Math.round(sum / list.length);
    },

    isDone: function (id) { return !!st().lessonsDone[id]; },
    doneCount: doneCount,

    lockReason: function (id) {
      if (LEARN || st().settings.teacher) return null;
      switch (id) {
        case 'timeline': return game.isDone('explore') ? null : { need: ['explore'], text: 'ผ่านบท "สำรวจอยุธยา" ก่อน' };
        case 'politics': case 'society': case 'economy': case 'foreign': case 'arts':
          return game.isDone('timeline') ? null : { need: ['timeline'], text: 'ผ่านบท "เส้นเวลา อยุธยา 417 ปี" ก่อน' };
        case 'detective':
          var missing = CATEGORY.filter(function (c) { return !game.isDone(c); });
          return missing.length ? { need: missing, text: 'ผ่านบทเรียนทั้ง 5 หมวด (การเมือง สังคม เศรษฐกิจ ต่างประเทศ ศิลปะ) ก่อน' } : null;
        case 'simulation': return game.isDone('detective') ? null : { need: ['detective'], text: 'ผ่านบท "ห้องนักสืบหลักฐาน" ก่อน' };
        case 'final': return game.isDone('simulation') ? null : { need: ['simulation'], text: 'ผ่านบท "ภารกิจรักษาอยุธยา" ก่อน' };
        default: return null;
      }
    },
    isLocked: function (id) { return !!game.lockReason(id); },

    level: function () {
      var xp = st().xp, idx = 0;
      LEVELS.forEach(function (l, i) { if (xp >= l.xp) idx = i; });
      var cur = LEVELS[idx], next = LEVELS[idx + 1];
      return {
        idx: idx, name: cur.name, xp: xp,
        next: next ? next.xp : null,
        pct: next ? Math.round((xp - cur.xp) / (next.xp - cur.xp) * 100) : 100
      };
    },

    /** เหรียญรางวัลประจำบท: วัดจากการตอบถูกตั้งแต่ครั้งแรก */
    medal: function (lessonId) {
      if (!game.isDone(lessonId)) return null;
      var s = st(), pct;
      if (lessonId === 'detective') pct = s.detective.score || 0;
      else if (lessonId === 'final') pct = s.final.score || 0;
      else if (lessonId === 'simulation') pct = s.sim.best || 0;
      else {
        var list = QUIZ_OF[lessonId] || [];
        if (!list.length) return 'gold';
        var first = list.filter(function (q) { return s.quiz[q] && s.quiz[q].firstTry; }).length;
        pct = first / list.length * 100;
      }
      return pct >= 85 ? 'gold' : pct >= 60 ? 'silver' : 'bronze';
    },

    /** ตรวจสอบการผ่านบทเรียนและ Achievement */
    check: function () {
      if (LEARN) return;
      var s = st();
      C.lessons.forEach(function (l) {
        if (l.id === 'home' || s.lessonsDone[l.id]) return;
        var tasks = game.taskProgress(l.id);
        if (tasks.length && tasks.every(function (t) { return t.done; })) {
          S.update(function (x) { x.lessonsDone[l.id] = Date.now(); }, 'lesson');
          award(50, 20, true);
          setTimeout(function () {
            AY.audio.play('unlock');
            var unlocked = C.lessons.filter(function (o) {
              return o.id !== l.id && !s.lessonsDone[o.id] && !game.isLocked(o.id) && game.lockReasonWas && game.lockReasonWas[o.id];
            });
            AY.ui.toast(AY.ui.icon('check') + '<span><b>ผ่านบท "' + l.title + '" แล้ว</b><br>+50 XP · +20 พดด้วง' +
              (unlocked.length ? '<br>ปลดล็อก: ' + unlocked.map(function (u) { return u.title; }).join(', ') : '') + '</span>', 'lesson', 4200);
            game.snapshotLocks();
            AY.bus.emit('lesson-complete', l.id);
          }, 300);
        }
      });
      ACH.forEach(function (a) {
        if (s.achievements[a.id]) return;
        if (a.test(s)) {
          S.update(function (x) { x.achievements[a.id] = Date.now(); }, 'achievement');
          award(0, 30, true);
          setTimeout(function () { game.showAchievement(a); }, 700);
        }
      });
    },

    snapshotLocks: function () {
      game.lockReasonWas = {};
      C.lessons.forEach(function (l) { game.lockReasonWas[l.id] = game.isLocked(l.id); });
    },

    showAchievement: function (a) {
      AY.audio.play('achievement');
      AY.ui.toast(
        '<div class="ach-toast">' + AY.art.medal(a.icon, 'gold', 64) +
        '<div><small>ปลดล็อก Achievement</small><b>' + a.name + '</b><span>' + a.desc + ' · +30 พดด้วง</span></div></div>',
        'ach', 4800);
      AY.bus.emit('achievement', a.id);
    }
  };

  AY.game = game;
  game.snapshotLocks();
  // ตรวจการผ่านบททุกครั้งที่ความคืบหน้าเปลี่ยน ไม่ว่าจะมาจากกิจกรรม การนำเข้าไฟล์ หรือห้องเรียนออนไลน์
  var checkTimer = null;
  S.subscribe(function (s, reason) {
    if (reason === 'lesson' || reason === 'achievement' || reason === 'award' || reason === 'settings') return;
    clearTimeout(checkTimer);
    checkTimer = setTimeout(game.check, 30);
  });
})(window.AY);
