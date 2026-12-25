/* =========================================================
   TEACHER — หน้าสำหรับครู
   ห้องเรียน/ตรวจงาน, วิเคราะห์รายข้อ, เฉลย, แผนการสอน,
   ข้อมูลที่ควรตรวจสอบ, เครื่องมือครู
   ข้อมูลเก็บแยกจากความคืบหน้าของนักเรียน (key: ayutthaya-teacher-v1:<รหัสบัญชี>)
   เข้าสู่ระบบด้วยบัญชีครูออนไลน์ (AY.cloud.teacher) ที่หน้า #/login ใช้ได้ทุกเครื่อง
   งานนักเรียนในห้องเรียนออนไลน์มาจากฐานข้อมูล ส่วนรายการตรวจเนื้อหา เครื่องมือ และงานที่นำเข้าจากไฟล์เก็บในเครื่อง
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets, G = C.teacherGuide, TA = AY.cloud.teacher;
  var KEY = 'ayutthaya-teacher-v1'; // คีย์เดี่ยวคือข้อมูลรุ่นเดิมที่ใช้ PIN
  var LESSONS = C.lessons.filter(function (l) { return l.id !== 'home'; });
  var tab = 'teach', sort = 'no';

  /* ---------------- ที่เก็บข้อมูลครู ---------------- */
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function blank() { return { version: 1, kind: 'teacher', students: {}, checked: {}, tools: { names: [], teams: [] }, cloud: { user: '' } }; }
  function clean(d) {
    var out = blank();
    if (isObj(d.checked)) Object.keys(d.checked).forEach(function (k) { if (d.checked[k]) out.checked[k] = 1; });
    if (isObj(d.tools)) { // รายชื่อและคะแนนทีมของโหมดสอนในห้อง
      if (Array.isArray(d.tools.names)) out.tools.names = d.tools.names.map(String).slice(0, 200);
      if (Array.isArray(d.tools.teams)) out.tools.teams = d.tools.teams.filter(isObj).slice(0, 8).map(function (t) { return { name: String(t.name || ''), score: Number(t.score) || 0 }; });
    }
    if (isObj(d.cloud) && typeof d.cloud.user === 'string') out.cloud.user = d.cloud.user.slice(0, 60);
    if (isObj(d.students)) Object.keys(d.students).forEach(function (k) {
      var r = d.students[k];
      try {
        out.students[String(k)] = { state: AY.store.normalize(r.state), grade: cleanGrade(r.grade), comment: String(r.comment || ''), at: Number(r.at) || Date.now() };
      } catch (e) { /* ข้ามรายการที่เสีย */ }
    });
    return out;
  }
  function cleanGrade(g) {
    var o = {};
    Object.keys(G.rubric).forEach(function (k) {
      var v = isObj(g) ? g[k] : null;
      o[k] = v === null || v === undefined || v === '' || isNaN(v) ? null : ui.clamp(Number(v), 0, G.rubric[k].max);
    });
    return o;
  }
  function dataKey(id) { return KEY + ':' + id; }
  function load(id) {
    try { var raw = localStorage.getItem(dataKey(id)); if (raw) return clean(JSON.parse(raw)); } catch (e) { /* เริ่มใหม่ */ }
    return blank();
  }
  var me = null, T = blank();
  /** ให้ข้อมูลในหน่วยความจำตรงกับบัญชีที่ล็อกอินอยู่เสมอ */
  function sync() {
    var u = TA.get();
    if ((u && u.user) !== (me && me.user)) { T = u ? load('cloud:' + u.user) : blank(); tab = 'teach'; CL = { rooms: [], since: null, at: null, err: '' }; }
    me = u ? { user: u.user, name: u.name || u.user } : null; return me;
  }
  function save() {
    if (!me) return false;
    // งานจากห้องเรียนออนไลน์ไม่เก็บในเครื่อง โหลดใหม่จากระบบทุกครั้ง
    var keep = Object.assign({}, T, { students: {} });
    Object.keys(T.students).forEach(function (k) { if (!T.students[k].cloud) keep.students[k] = T.students[k]; });
    try { localStorage.setItem(dataKey('cloud:' + me.user), JSON.stringify(keep)); return true; }
    catch (e) { ui.toast('บันทึกไม่สำเร็จ พื้นที่ในเบราว์เซอร์เต็ม ให้สำรองข้อมูลแล้วลบนักเรียนบางคนออก', 'info', 5000); return false; }
  }
  /* ---------------- ห้องเรียนออนไลน์ (js/core/cloud.js) ---------------- */
  var CL = { rooms: [], since: null, at: null, err: '' }, pulling = false;
  function ctok() { return TA.token(); }
  function call(name, args) {
    return AY.cloud.rpc(name, Object.assign({ p_token: ctok() }, args)).then(function (r) {
      if (!r.ok && r.error === 'session') { dropCloud(); TA.expire(); }
      if (!r.ok) throw new Error(AY.cloud.message(r));
      return r;
    });
  }
  function dropCloud() { Object.keys(T.students).forEach(function (k) { if (T.students[k].cloud) delete T.students[k]; }); CL = { rooms: [], since: null, at: null, err: '' }; }
  function roomName(id) { var r = CL.rooms.find(function (x) { return x.id === id; }); return r ? r.name : ''; }
  /** ดึงงานนักเรียนที่เปลี่ยนแปลง (ครั้งแรกดึงทั้งหมด) */
  function pull() {
    if (!ctok() || pulling) return Promise.resolve(false);
    pulling = true;
    return call('teacher_sync', { p_since: CL.since }).then(function (r) {
      pulling = false; CL.rooms = r.rooms; CL.since = r.now; CL.at = Date.now(); CL.err = '';
      var live = {}; r.ids.forEach(function (id) { live['c' + id] = 1; });
      Object.keys(T.students).forEach(function (k) { if (T.students[k].cloud && !live[k]) delete T.students[k]; });
      r.students.forEach(function (x) {
        try {
          var st = AY.store.normalize(x.state && typeof x.state === 'object' ? x.state : { version: 1, player: {} });
          st.player = { name: x.name, no: String(x.no), room: roomName(x.room) };
          T.students['c' + x.id] = { state: st, grade: cleanGrade(x.grade), comment: String(x.comment || ''), at: x.at ? Date.parse(x.at) : 0, cloud: { id: x.id, room: x.room, pin: x.pin } };
          summary('c' + x.id); // งานที่อ่านไม่ได้ไม่ให้ทำให้ทั้งตารางเสีย
        } catch (e) { delete T.students['c' + x.id]; }
      });
      return true;
    }).catch(function (e) { pulling = false; CL.err = e.message; return false; });
  }
  function cloudCard() {
    var count = {};
    Object.keys(T.students).forEach(function (k) { var c = T.students[k].cloud; if (c) count[c.room] = (count[c.room] || 0) + 1; });
    return '<section class="card cloud-card">' + Wd.section('ห้องเรียนออนไลน์', 'นักเรียนเข้าห้องด้วยรหัสห้อง เลขที่ และ PIN งานขึ้นในตารางด้านล่างเอง' + (CL.at ? ' · อัปเดต ' + new Date(CL.at).toLocaleTimeString('th-TH') + ' (ทุก 20 วินาที)' : '')) +
      (CL.err ? '<p class="t-err" role="alert">' + esc(CL.err) + '</p>' : '') +
      (CL.rooms.length ? '<ul class="cloud-rooms">' + CL.rooms.map(function (r) {
        return '<li><div><b>' + esc(r.name) + '</b><small>' + (count[r.id] || 0) + ' คน · ' + (r.open ? 'เปิดรับนักเรียนใหม่' : 'ปิดรับนักเรียนใหม่') + '</small></div>' +
          '<p class="cloud-code-big" aria-label="รหัสห้อง">' + esc(r.code) + '</p>' +
          '<div class="btnrow"><button class="btn btn--sm btn--ghost" data-t="c-show" data-room="' + esc(r.id) + '">' + icon('eye') + 'แสดงรหัสบนจอ</button>' +
          '<button class="btn btn--sm btn--ghost" data-t="c-open" data-room="' + esc(r.id) + '" data-open="' + (r.open ? '0' : '1') + '">' + icon('lock') + (r.open ? 'ปิดรับ' : 'เปิดรับ') + '</button>' +
          '<button class="btn btn--sm btn--danger" data-t="c-delroom" data-room="' + esc(r.id) + '">' + icon('trash') + 'ลบห้อง</button></div></li>';
      }).join('') + '</ul>' : '<p class="muted">ยังไม่มีห้อง สร้างห้องแรกด้านล่าง แล้วให้นักเรียนใส่รหัสห้องที่หน้าเข้าสู่ระบบ</p>') +
      '<form class="cloud-newroom" data-t-newroom><label class="field field--inline"><span>ชื่อห้องใหม่</span><input name="room" maxlength="40" placeholder="ม.2/1" required></label><button class="btn btn--gold">' + icon('plus') + 'สร้างห้อง</button></form>' +
      '<div class="btnrow"><button class="btn btn--sm btn--ghost" data-t="c-refresh">' + icon('reset') + 'อัปเดตตอนนี้</button></div></section>';
  }

  function hash(s) { var h = 5381; s = 'ay:' + s; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

  /* ---------------- สรุปข้อมูลนักเรียน ---------------- */
  function num(v) { return v === null || v === undefined || isNaN(v) ? null : Number(v); }
  function summary(id) {
    var r = T.students[id], s = r.state;
    return AY.game.withState(s, function () {
      var q = Object.keys(s.quiz), first = q.filter(function (k) { return s.quiz[k].firstTry; }).length;
      var pct = {};
      LESSONS.forEach(function (l) { pct[l.id] = AY.game.lessonPct(l.id); });
      return {
        id: id, name: String(s.player.name || 'ไม่ระบุชื่อ'), room: String(s.player.room || ''), no: String(s.player.no || ''),
        pct: pct, overall: AY.game.overallPct(), xp: s.xp, acc: q.length ? Math.round(first / q.length * 100) : null,
        detective: num(s.detective.score), sim: num(s.sim.best), final: num(s.final.score), grade: r.grade, comment: r.comment, at: r.at
      };
    });
  }
  function all() {
    var list = Object.keys(T.students).map(summary);
    var by = {
      no: function (a, b) { return a.room.localeCompare(b.room, 'th', { numeric: true }) || a.no.localeCompare(b.no, 'th', { numeric: true }) || a.name.localeCompare(b.name, 'th'); },
      name: function (a, b) { return a.name.localeCompare(b.name, 'th'); },
      low: function (a, b) { return a.overall - b.overall; },
      high: function (a, b) { return b.overall - a.overall; }
    };
    return list.sort(by[sort]);
  }
  function ungraded(s) {
    var st = T.students[s.id].state;
    return (st.reflections.society && s.grade.reflection === null) || (st.final.submitted && s.grade.mindmap === null);
  }

  /* ---------------- คำถามทั้งหมด ---------------- */
  function questions() {
    var out = [];
    LESSONS.forEach(function (l) {
      var list = l.id === 'explore' ? C.places.map(function (p) { return Object.assign({ id: 'place-' + p.id, where: p.name }, p.quiz); })
        : l.id === 'foreign' ? C.foreignAnalysis : C.quizzes[l.id] || [];
      list.forEach(function (q) { out.push({ q: q, lesson: l }); });
    });
    return out;
  }

  /* ======================== TABS ======================== */
  var VIEWS = {};

  VIEWS.teach = function () {
    return '<section class="card">' + Wd.section('สอนในห้อง', 'เลือกสถานีตามเส้นทางของหนังสือ แล้วฉายขึ้นจอได้ทันที แต่ละสถานีมีกิจกรรมให้ทั้งห้องกดเล่นบนจอ') +
      '<ol class="t-decks">' + C.classStations.map(function (st) {
        var n = C.classSlides(st.id).length;
        return '<li><button class="t-deck" data-t-deck="' + st.id + '">' + AY.media.photo(st.img, { caption: false }) +
          '<span class="t-deck__no">' + (st.no || icon('home')) + '</span><span class="t-deck__b"><small>' + icon(st.icon) + (st.no ? 'สถานีที่ ' + st.no : 'หน้าแรก') + ' · ' + n + ' สไลด์' + (st.period ? ' · คาบที่ ' + st.period : '') + '</small>' +
          '<b>' + esc(st.title) + '</b><span>' + esc(st.goal) + '</span></span></button></li>';
      }).join('') + '</ol></section>' +
      '<section class="card">' + Wd.section('ก่อนเริ่มสอน') + '<ol class="t-how"><li>ต่อจอหรือโปรเจกเตอร์แบบ <b>ขยายหน้าจอ (Extend)</b> แล้วลากหน้าต่างหนังสือไปไว้ที่จอใหญ่</li>' +
        '<li>เปิดสถานีที่จะสอน กด <b>จอครู</b> บันทึกครูและเฉลยจะแยกเป็นหน้าต่างใหม่ ให้เก็บไว้ที่จอของครู</li>' +
        '<li>กด <b>เต็มจอ</b> แล้วเดินสไลด์ด้วยลูกศร หรือรีโมตพรีเซนต์</li></ol>' +
        '<p class="muted small">ถ้าต่อจอแบบสะท้อนภาพ (Duplicate) นักเรียนจะเห็นจอครูด้วย ให้พิมพ์แผนการสอนหรือเฉลยไว้ดูแทน</p></section>';
  };

  VIEWS['class'] = function () { return cloudCard() + classList(); };
  function classList() {
    var list = all();
    var head = '<div class="btnrow t-actions">' +
      '<label class="btn btn--gold">' + icon('plus') + 'นำเข้าไฟล์งานนักเรียน<input type="file" accept=".pdf,.json,application/pdf,application/json" multiple data-t-import hidden></label>' +
      '<button class="btn btn--ghost" data-t="self">' + icon('book') + 'เพิ่มความคืบหน้าของเครื่องนี้</button>' +
      (list.length ? '<button class="btn btn--ghost" data-t="csv">' + icon('download') + 'ดาวน์โหลดคะแนน (Excel/CSV)</button>' : '') + '</div>';
    if (!list.length) {
      return '<section class="card">' + Wd.section('ห้องเรียนของฉัน', 'ยังไม่มีงานนักเรียนในเครื่องนี้') +
        '<ol class="t-how"><li><b>นักเรียน</b> เปิดสมุดนักสำรวจ ใส่ชื่อ ห้อง เลขที่ แล้วกด "ส่งออก Digital Portfolio (PDF)"</li>' +
        '<li><b>นักเรียน</b> ส่งไฟล์ PDF ให้ครูทาง Google Classroom, LINE หรือแฟลชไดรฟ์</li>' +
        '<li><b>ครู</b> กด "นำเข้าไฟล์งานนักเรียน" เลือกได้หลายไฟล์พร้อมกัน ถ้านักเรียนส่งใหม่ ระบบจะอัปเดตคนเดิมและเก็บคะแนนที่ครูให้ไว้</li></ol>' + head + '</section>';
    }
    var avg = Math.round(list.reduce(function (a, s) { return a + s.overall; }, 0) / list.length);
    var finished = list.filter(function (s) { return T.students[s.id].state.final.submitted; }).length;
    var wait = list.filter(ungraded).length;
    return '<div class="kpis t-kpis">' +
        kpi('นักเรียนที่ส่งงาน', list.length, 'คน') + kpi('ความคืบหน้าเฉลี่ย', avg + '%', 'ทั้งเล่ม') +
        kpi('ส่งภารกิจสุดท้าย', finished, 'จาก ' + list.length + ' คน') + kpi('รอครูให้คะแนน', wait, 'คน') + '</div>' +
      '<section class="card">' + Wd.section('ห้องเรียนของฉัน', 'กดชื่อนักเรียนเพื่ออ่านคำตอบ ให้คะแนน และเขียนความเห็น') + head +
      '<label class="field field--inline t-sort"><span>เรียงตาม</span><select data-t-sort>' +
        [['no', 'ห้องและเลขที่'], ['name', 'ชื่อ'], ['low', 'ความคืบหน้าน้อยไปมาก'], ['high', 'ความคืบหน้ามากไปน้อย']].map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === sort ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="t-scroll" tabindex="0" aria-label="ตารางความคืบหน้านักเรียน"><table class="t-table"><thead><tr><th scope="col">นักเรียน</th><th scope="col">รวม</th>' +
        LESSONS.map(function (l) { return '<th scope="col">' + esc(l.short) + '</th>'; }).join('') + '<th scope="col">ตอบถูกครั้งแรก</th><th scope="col">คะแนนครู</th></tr></thead><tbody>' +
      list.map(function (s) {
        return '<tr><th scope="row"><button class="t-name" data-t-student="' + esc(s.id) + '"><b>' + esc(s.name) + '</b><small>' + esc([s.room, s.no && 'เลขที่ ' + s.no].filter(Boolean).join(' ') || 'ไม่ระบุห้อง') + '</small></button></th>' +
          '<td><b>' + s.overall + '%</b>' + (T.students[s.id].cloud ? '<span class="t-live" title="ห้องเรียนออนไลน์">ออนไลน์</span>' : '') + '</td>' +
          LESSONS.map(function (l) { var p = s.pct[l.id]; return '<td class="t-cell t-cell--' + (p >= 100 ? 'done' : p > 0 ? 'part' : 'none') + '">' + (p >= 100 ? 'ผ่าน' : p ? p + '%' : '–') + '</td>'; }).join('') +
          '<td>' + (s.acc === null ? '–' : s.acc + '%') + '</td>' +
          '<td>' + gradeText(s.grade) + (ungraded(s) ? '<span class="t-wait">รอให้คะแนน</span>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="muted small">นักเรียนในห้องเรียนออนไลน์อัปเดตเองทุก 20 วินาที ส่วนนักเรียนที่นำเข้าจากไฟล์เป็นข้อมูล ณ ตอนที่บันทึกไฟล์</p></section>';
  }
  function kpi(a, b, c) { return '<div class="kpi"><small>' + a + '</small><b>' + b + '</b><span>' + c + '</span></div>'; }
  function gradeText(g) {
    var keys = Object.keys(G.rubric).filter(function (k) { return g[k] !== null; });
    if (!keys.length) return '–';
    return '<b>' + keys.reduce(function (a, k) { return a + g[k]; }, 0) + '</b>/' + keys.reduce(function (a, k) { return a + G.rubric[k].max; }, 0);
  }

  VIEWS.items = function () {
    var ids = Object.keys(T.students);
    var rows = questions().map(function (x) {
      var tried = ids.filter(function (i) { return T.students[i].state.quiz[x.q.id]; });
      var ok = tried.filter(function (i) { return T.students[i].state.quiz[x.q.id].firstTry; });
      return { x: x, n: tried.length, ok: ok.length, p: tried.length ? Math.round(ok.length / tried.length * 100) : null };
    }).filter(function (r) { return r.n; }).sort(function (a, b) { return a.p - b.p; });
    return '<section class="card">' + Wd.section('ข้อที่นักเรียนพลาดบ่อย', 'เรียงจากข้อที่ตอบถูกตั้งแต่ครั้งแรกน้อยที่สุด ใช้เลือกว่าควรสอนซ้ำเรื่องใด') +
      (rows.length ? '<ol class="t-items">' + rows.map(function (r) {
        return '<li><div class="t-items__h"><span class="chip">' + esc(r.x.lesson.short) + '</span><b>' + esc(r.x.q.q) + '</b></div>' +
          '<div class="t-items__bar"><div class="bar"><span style="width:' + r.p + '%"></span></div><em>' + r.p + '%</em></div>' +
          '<p class="small muted">ตอบถูกครั้งแรก ' + r.ok + ' จาก ' + r.n + ' คน · คำตอบ: ' + esc(r.x.q.options[r.x.q.answer]) + '</p></li>';
      }).join('') + '</ol>' : '<p class="muted">นำเข้างานนักเรียนในแท็บ "ห้องเรียน" ก่อน แล้วผลรายข้อจะแสดงที่นี่</p>') + '</section>';
  };

  VIEWS.keys = function () {
    var last = null, n = 0;
    return '<section class="card">' + Wd.section('เฉลยแบบทดสอบ', 'ทุกข้อพร้อมเหตุผล ใช้อธิบายหน้าชั้นหรือพิมพ์เก็บไว้ได้') +
      '<div class="btnrow"><button class="btn btn--ghost" data-t="print">' + icon('scroll') + 'พิมพ์เฉลย</button></div>' +
      questions().map(function (x) {
        var h = '';
        if (x.lesson.id !== last) { last = x.lesson.id; n = 0; h = '<h3 class="t-keyhead">บทที่ ' + x.lesson.no + ' ' + esc(x.lesson.title) + '</h3>'; }
        n++;
        return h + '<div class="t-key"><p><b>' + n + '. ' + esc(x.q.q) + '</b></p><p class="t-key__a">' + icon('check') + '<span>' + 'กขคง'[x.q.answer] + '. ' + esc(x.q.options[x.q.answer]) + '</span></p><p class="small">' + esc(x.q.explain) + '</p></div>';
      }).join('') +
      '<h3 class="t-keyhead">บทที่ 5 เกมจับคู่ภาษี</h3><ul class="dots">' + C.economy.taxes.map(function (t) { return '<li><b>' + esc(t.name) + '</b>: ' + esc(t.def) + '</li>'; }).join('') + '</ul>' +
      '<h3 class="t-keyhead">บทที่ 8 ห้องนักสืบหลักฐาน</h3><ul class="dots">' + C.detective.evidence.map(function (e) {
        var f = C.detective.factors.find(function (y) { return y.id === e.factor; });
        return '<li><b>' + esc(e.title) + '</b> (' + (e.relevant ? 'ใช้ได้ สนับสนุน: ' + esc(f ? f.name : '') : 'ไม่ตรงประเด็น') + ')<br>ตีความ: ' + esc(e.interp[e.interpAnswer]) + '</li>';
      }).join('') + '</ul></section>';
  };

  VIEWS.plan = function () {
    return '<section class="card">' + Wd.section('แผนการสอนแนะนำ 8 คาบ', 'คาบละ 50 นาที เป็นข้อเสนอ ปรับได้ตามเวลาและอุปกรณ์ของห้องเรียน') +
      '<h3>ตัวชี้วัดที่เกี่ยวข้อง</h3><ul class="dots">' + G.standards.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' +
      '<p class="muted small">อ้างอิงหลักสูตรแกนกลาง พ.ศ. 2551 โปรดเทียบข้อความกับหลักสูตรสถานศึกษาฉบับที่โรงเรียนใช้</p>' +
      '<div class="btnrow"><button class="btn btn--ghost" data-t="print">' + icon('scroll') + 'พิมพ์แผนการสอน</button></div></section>' +
      '<div class="t-plan">' + G.periods.map(function (p) {
        return '<article class="card"><p class="lesson-head__tag">คาบที่ ' + p.n + '</p><h3>' + p.lessons.map(function (id) { return esc(LESSONS.find(function (l) { return l.id === id; }).title); }).join(' และ ') + '</h3>' +
          '<p><b>จุดประสงค์</b> ' + esc(p.goal) + '</p><dl class="t-dl"><dt>เริ่ม</dt><dd>' + esc(p.open) + '</dd><dt>กิจกรรม</dt><dd>' + esc(p.main) + '</dd><dt>สรุป</dt><dd>' + esc(p.close) + '</dd></dl>' +
          '<div class="btnrow">' + p.lessons.map(function (id) { return '<a class="btn btn--sm btn--ghost" href="#/' + id + '">' + icon('book') + 'เปิดบทเรียน</a>'; }).join('') + '</div></article>';
      }).join('') + '</div>';
  };

  function verifyItems() {
    var out = [];
    function add(group, list, name) { list.forEach(function (x) { if (x.verify) out.push({ key: x.id, group: group, name: name(x), text: x.verify }); }); }
    add('Timeline', C.timeline, function (x) { return x.year + ' ' + x.title; });
    add('สถานที่', C.places, function (x) { return x.name; });
    add('พระมหากษัตริย์', C.kings, function (x) { return x.name; });
    add('ต่างประเทศ', C.countries, function (x) { return x.name; });
    add('พิพิธภัณฑ์', C.exhibits, function (x) { return x.name; });
    return out;
  }
  VIEWS.verify = function () {
    var items = verifyItems(), done = items.filter(function (i) { return T.checked[i.key]; }).length;
    return '<section class="card">' + Wd.section('ข้อมูลที่ควรตรวจสอบก่อนสอน', 'ติ๊กเมื่อตรวจกับหนังสือเรียนหรือเอกสารกรมศิลปากรแล้ว (ตรวจแล้ว ' + done + ' จาก ' + items.length + ')') +
      '<p>เนื้อหาทั้งเล่มควรได้รับการตรวจทานก่อนใช้จริง รายการนี้คือจุดที่แหล่งข้อมูลระบุต่างกันหรือยังไม่มีข้อยุติ แก้เนื้อหาได้ที่ <code>js/data/content.js</code> และ <code>content-more.js</code></p>' +
      items.map(function (i) {
        return '<label class="check ' + (T.checked[i.key] ? 'is-on' : '') + '"><input type="checkbox" data-t-check="' + esc(i.key) + '" ' + (T.checked[i.key] ? 'checked' : '') + '><span><b>' + esc(i.group) + ': ' + esc(i.name) + '</b><small>' + esc(i.text) + '</small></span></label>';
      }).join('') +
      '<h3>แหล่งอ้างอิงที่ใช้ตรวจได้</h3><ul class="dots">' + C.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>';
  };

  VIEWS.tools = function () {
    var s = AY.store.get().settings;
    function sw(k, label, desc) {
      return '<label class="switch"><input type="checkbox" data-t-setting="' + k + '" ' + (s[k] ? 'checked' : '') + '><span class="switch__ui" aria-hidden="true"></span><span><b>' + label + '</b><small>' + desc + '</small></span></label>';
    }
    return '<section class="card">' + Wd.section('เครื่องมือระหว่างสอน', 'มีผลเฉพาะเครื่องนี้') + '<div class="settings">' +
        sw('teacher', 'โหมดครู', 'ปลดล็อกทุกบทเรียนทันที') + sw('voiceEdit', 'โหมดเพิ่มเสียงบรรยาย', 'แสดงปุ่มอัดและอัปโหลดเสียงในทุกบทเรียน') + '</div>' +
        '<div class="btnrow"><a class="btn btn--ghost" href="#/dashboard">' + icon('sound') + 'เปิดคลังเสียง</a></div></section>' +
      '<section class="card">' + Wd.section('สำรองข้อมูลห้องเรียน', 'งานนักเรียน คะแนน และความเห็นเก็บอยู่ในเบราว์เซอร์นี้เท่านั้น ควรสำรองเป็นไฟล์ไว้เสมอ') +
        '<div class="btnrow"><button class="btn btn--gold" data-t="backup">' + icon('download') + 'สำรองเป็นไฟล์</button>' +
        '<label class="btn btn--ghost">' + icon('save') + 'กู้คืนจากไฟล์<input type="file" accept=".json,application/json" data-t-restore hidden></label>' +
        '<button class="btn btn--danger" data-t="clear">' + icon('trash') + 'ลบนักเรียนทั้งหมด</button></div></section>' +
      '<section class="card">' + Wd.section('บัญชีครู', 'เข้าสู่ระบบเป็น ' + esc(me.name) + ' (' + esc(me.user) + ')') +
        '<p>บัญชีนี้เป็นบัญชีออนไลน์ เข้าสู่ระบบด้วยชื่อผู้ใช้และรหัสผ่านเดียวกันได้ทุกเครื่อง ห้องและงานนักเรียนจะตามไปด้วย ปิดเบราว์เซอร์แล้วต้องเข้าสู่ระบบใหม่</p>' +
        '<div class="btnrow"><button class="btn btn--ghost" data-t="passwd">' + icon('lock') + 'เปลี่ยนรหัสผ่าน</button>' +
        '<button class="btn btn--danger" data-t="c-delacc">' + icon('trash') + 'ลบบัญชีและข้อมูลออนไลน์ทั้งหมด</button></div>' +
        '<p class="muted small">ข้อมูลในแท็บ "ตรวจสอบเนื้อหา" รายชื่อและคะแนนทีมของโหมดสอนในห้อง และงานที่นำเข้าจากไฟล์ เก็บในเครื่องนี้เท่านั้น ใช้ "สำรองเป็นไฟล์" เพื่อย้ายไปเครื่องอื่น</p></section>';
  };

  /* ---------------- รายละเอียดนักเรียน + ให้คะแนน ---------------- */
  function mindmapHtml(map) {
    if (!isObj(map) || !Array.isArray(map.nodes)) return '<p class="muted">ยังไม่มี Mind Map</p>';
    var nodes = map.nodes.filter(isObj), seen = {};
    function kids(id) {
      var k = nodes.filter(function (n) { return n.parent === id && !seen[n.id]; });
      if (!k.length) return '';
      k.forEach(function (n) { seen[n.id] = 1; });
      return '<ul class="dots">' + k.map(function (n) { return '<li>' + esc(n.text) + kids(n.id) + '</li>'; }).join('') + '</ul>';
    }
    function name(id) { var n = nodes.find(function (x) { return x.id === id; }); return n ? esc(n.text) : ''; }
    var links = (Array.isArray(map.links) ? map.links : []).filter(isObj).map(function (l) { return [name(l.a), name(l.b)]; }).filter(function (l) { return l[0] && l[1]; });
    return kids('root') + (links.length ? '<p><b>เส้นเชื่อมโยง:</b> ' + links.map(function (l) { return l[0] + ' กับ ' + l[1]; }).join(', ') + '</p>' : '<p class="muted small">ไม่มีเส้นเชื่อมโยงข้ามหัวข้อ</p>');
  }
  function quote(t) { return t ? '<blockquote>' + esc(t) + '</blockquote>' : '<p class="muted">ยังไม่ได้ส่ง</p>'; }

  function openStudent(id, root) {
    var r = T.students[id]; if (!r) return;
    var s = r.state, x = summary(id), det = isObj(s.detective.last) ? s.detective.last : null;
    var refl = isObj(s.reflections.society) ? s.reflections.society.text : '';
    function gradeField(k) {
      var b = G.rubric[k];
      return '<label class="field"><span>' + esc(b.name) + ' (เต็ม ' + b.max + ')</span><input type="number" min="0" max="' + b.max + '" step="0.5" data-grade="' + k + '" value="' + (r.grade[k] === null ? '' : r.grade[k]) + '"><small class="muted">' + esc(b.hint) + '</small></label>';
    }
    ui.modal({
      title: esc(x.name), size: 'lg',
      html: '<p class="muted">' + esc([x.room, x.no && 'เลขที่ ' + x.no].filter(Boolean).join(' ') || 'ไม่ระบุห้อง') + (r.cloud ? ' · ห้องเรียนออนไลน์' + (r.at ? ' · ส่งงานล่าสุด ' + new Date(r.at).toLocaleString('th-TH') : ' · ยังไม่ได้ส่งงาน') + (r.cloud.pin ? '' : ' · รอนักเรียนตั้ง PIN ใหม่') : ' · นำเข้าเมื่อ ' + new Date(r.at).toLocaleString('th-TH')) + '</p>' +
        '<div class="kpis">' + kpi('ความคืบหน้า', x.overall + '%', ui.num(x.xp) + ' XP') + kpi('นักสืบ', x.detective === null ? '–' : x.detective, 'คะแนนจากระบบ /100') +
          kpi('Simulation', x.sim === null ? '–' : x.sim, 'คะแนนจากระบบ /100') + kpi('Mind Map', x.final === null ? '–' : x.final, 'คะแนนจากระบบ /100') + '</div>' +
        '<h3>ถ้าฉันเกิดในสมัยอยุธยา</h3>' + quote(refl) +
        '<h3>ข้อสรุปจากห้องนักสืบ</h3>' + quote(det ? det.conclusion : '') +
        '<h3>Mind Map</h3>' + mindmapHtml(s.final.map) + '<h3>ข้อสรุปภารกิจสุดท้าย</h3>' + quote(s.final.conclusion) +
        '<div class="t-grade"><h3>' + icon('edit') + ' คะแนนจากครู</h3><div class="field-pair">' + Object.keys(G.rubric).map(gradeField).join('') + '</div>' +
          '<label class="field"><span>ความเห็นถึงนักเรียน</span><textarea rows="3" maxlength="1000" data-comment>' + esc(r.comment) + '</textarea></label>' +
          '<div class="btnrow btnrow--between"><span class="btnrow"><button class="btn btn--danger" data-del>' + icon('trash') + 'ลบนักเรียนคนนี้</button>' +
            (r.cloud ? '<button class="btn btn--ghost" data-reset>' + icon('reset') + 'รีเซ็ต PIN</button>' : '') + '</span><button class="btn btn--gold" data-save>' + icon('save') + 'บันทึกคะแนน</button></div></div>',
      onMount: function (api) {
        api.el.querySelector('[data-save]').addEventListener('click', function () {
          var g = {}, wrong = ui.$$('[data-grade]', api.el).find(function (i) { return !i.checkValidity(); });
          if (wrong) { wrong.reportValidity(); return; }
          ui.$$('[data-grade]', api.el).forEach(function (i) { g[i.dataset.grade] = i.value; });
          var grade = cleanGrade(g), comment = api.el.querySelector('[data-comment]').value.trim();
          if (r.cloud) {
            call('student_grade', { p_student: r.cloud.id, p_grade: grade, p_comment: comment }).then(function () {
              r.grade = grade; r.comment = comment; ui.toast(icon('check') + ' บันทึกคะแนนแล้ว นักเรียนเห็นในสมุดนักสำรวจ', 'info', 3500); api.close(); paint(root);
            }).catch(function (x) { ui.toast(esc(x.message), 'info', 5000); });
            return;
          }
          r.grade = grade; r.comment = comment;
          if (save()) { ui.toast(icon('check') + ' บันทึกคะแนนแล้ว', 'info'); api.close(); paint(root); }
        });
        api.el.querySelector('[data-del]').addEventListener('click', function () {
          ui.confirm('ลบนักเรียน', 'ลบงาน คะแนน และความเห็นของ ' + esc(x.name) + ' ออกจากเครื่องนี้?', 'ลบ').then(function (y) {
            if (!y) return;
            (r.cloud ? call('student_delete', { p_student: r.cloud.id }) : Promise.resolve()).then(function () { delete T.students[id]; save(); api.close(); paint(root); })
              .catch(function (x) { ui.toast(esc(x.message), 'info', 5000); });
          });
        });
        var rs = api.el.querySelector('[data-reset]');
        if (rs) rs.addEventListener('click', function () {
          ui.confirm('รีเซ็ต PIN', esc(x.name) + ' จะออกจากระบบทุกเครื่อง แล้วเข้าใหม่ได้โดยเลือก "เข้าครั้งแรก" ใส่เลขที่เดิมและตั้ง PIN ใหม่ งานเดิมยังอยู่ ควรทำตอนนักเรียนอยู่ด้วย เพราะใครใส่เลขที่นี้ก่อนจะได้ตั้ง PIN', 'รีเซ็ต').then(function (y) {
            if (!y) return;
            call('student_reset', { p_student: r.cloud.id }).then(function () { r.cloud.pin = false; ui.toast(icon('check') + ' รีเซ็ต PIN แล้ว', 'info'); api.close(); })
              .catch(function (e2) { ui.toast(esc(e2.message), 'info', 5000); });
          });
        });
      }
    });
  }

  /* ---------------- นำเข้า / ส่งออก ---------------- */
  function addState(data) {
    var s = AY.store.normalize(data);
    var id = 's' + (Number(s.startedAt) || hash(String(s.player.name)));
    var old = T.students[id];
    if (Object.keys(T.students).some(function (k) { var o = T.students[k]; return o.cloud && Number(o.state.startedAt) === Number(s.startedAt); })) return 'older'; // มีในห้องเรียนออนไลน์แล้ว
    // ไฟล์เก่ากว่าที่มีอยู่ ไม่เขียนทับ
    if (old && old.state.updatedAt > s.updatedAt) return 'older';
    T.students[id] = { state: s, grade: old ? old.grade : cleanGrade(null), comment: old ? old.comment : '', at: Date.now() };
    return old ? 'updated' : 'added';
  }
  function readFile(f) {
    return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsText(f); });
  }
  /** ไฟล์งานนักเรียน: PDF ที่มีข้อมูลแนบ หรือ .json */
  function readWork(f) {
    return new Promise(function (res, rej) {
      var r = new FileReader(); r.onerror = rej;
      r.onload = function () { try { res(/^%PDF/.test(r.result) ? AY.report.extract(r.result) : null); } catch (e) { rej(e); } };
      r.readAsBinaryString(f);
    }).then(function (t) { return t === null ? readFile(f) : t; });
  }
  function importFiles(files, root) {
    var c = { added: 0, updated: 0, older: 0 }, bad = [];
    return Promise.all(files.map(function (f) {
      return readWork(f).then(function (t) { c[addState(JSON.parse(t))]++; }).catch(function () { bad.push(f.name); });
    })).then(function () {
      save(); paint(root);
      ui.toast(icon(bad.length ? 'help' : 'check') + '<span>เพิ่มใหม่ ' + c.added + ' คน · อัปเดต ' + c.updated + ' คน' + (c.older ? ' · ข้ามไฟล์ที่เก่ากว่า ' + c.older : '') +
        (bad.length ? '<br>อ่านไม่ได้: ' + esc(bad.slice(0, 4).join(', ')) : '') + '</span>', 'info', 5000);
    });
  }
  function csv() {
    function cell(v) {
      v = v === null || v === undefined ? '' : v;
      if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) v = "'" + v; // กันสูตรใน Excel
      return '"' + String(v).replace(/"/g, '""') + '"';
    }
    var keys = Object.keys(G.rubric);
    var rows = [['ห้อง', 'เลขที่', 'ชื่อ', 'ความคืบหน้า (%)'].concat(LESSONS.map(function (l) { return l.title + ' (%)'; }),
      ['ตอบถูกครั้งแรก (%)', 'นักสืบ (ระบบ/100)', 'Simulation (ระบบ/100)', 'Mind Map (ระบบ/100)'], keys.map(function (k) { return G.rubric[k].name + ' (ครู/' + G.rubric[k].max + ')'; }), ['ความเห็นครู'])];
    all().forEach(function (s) {
      rows.push([s.room, s.no, s.name, s.overall].concat(LESSONS.map(function (l) { return s.pct[l.id]; }), [s.acc, s.detective, s.sim, s.final], keys.map(function (k) { return s.grade[k]; }), [s.comment]));
    });
    ui.download('ayutthaya-scores.csv', new Blob(['\uFEFF' + rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  }

  /* ---------------- เข้าสู่ระบบ ---------------- */
  function input(name, label, type, ac, extra) {
    return '<label class="field"><span>' + label + '</span><input type="' + type + '" name="' + name + '" autocomplete="' + ac + '" autocapitalize="none" spellcheck="false" ' + (extra === undefined ? 'required' : extra) + '></label>';
  }
  function newPass() { return input('pass', 'รหัสผ่านใหม่ (อย่างน้อย 8 ตัว)', 'password', 'new-password') + input('pass2', 'รหัสผ่านใหม่อีกครั้ง', 'password', 'new-password'); }
  var ERR = '<p class="t-err" role="alert"></p>';
  function gate() {
    return '<section class="page-narrow locked"><div class="locked__gate" aria-hidden="true">' + icon('lock') + '</div><h1>เข้าสู่ระบบครู</h1>' +
      '<p>ใช้บัญชีครูออนไลน์เพื่อเปิดห้องเรียน งานนักเรียน เฉลย และแผนการสอน</p>' +
      '<div class="btnrow btnrow--center"><a class="btn btn--gold" href="#/login?as=teacher">' + icon('lock') + 'ไปหน้าเข้าสู่ระบบ</a></div></section>';
  }
  function values(form) { var d = {}; ui.$$('input[name]', form).forEach(function (i) { d[i.name] = i.value; }); return d; }
  function formModal(title, html, ok, run) {
    ui.modal({
      title: title, size: 'sm',
      html: '<form>' + html + ERR + '<div class="btnrow btnrow--end"><button type="button" class="btn btn--ghost" data-close>ยกเลิก</button><button class="btn btn--gold">' + ok + '</button></div></form>',
      onMount: function (api) {
        var f = api.el.querySelector('form');
        f.addEventListener('submit', function (e) {
          e.preventDefault();
          var err = f.querySelector('.t-err');
          try {
            var p = run(values(f));
            if (p && p.then) { err.textContent = 'กำลังเชื่อมต่อ…'; p.then(function () { api.close(); }, function (x) { err.textContent = x.message; }); }
            else api.close();
          } catch (x) { err.textContent = x.message; }
        });
      }
    });
  }
  function body() {
    return '<header class="lesson-head"><div class="lesson-head__no" aria-hidden="true">' + icon('users') + '</div><div class="lesson-head__text"><h1 class="lesson-head__title">หน้าสำหรับครู</h1>' +
      '<p class="lesson-head__lead">' + esc(me.name) + ' · ติดตามและตรวจงานนักเรียน ดูเฉลย และเตรียมการสอน</p></div><button class="btn btn--ghost t-lock" data-t="lock">' + icon('lock') + 'ออกจากระบบ</button></header>' +
      Wd.tabs('teacher', [{ id: 'teach', name: 'สอนในห้อง', icon: 'play' }, { id: 'class', name: 'ห้องเรียน', icon: 'users' }, { id: 'items', name: 'ข้อที่พลาดบ่อย', icon: 'search' }, { id: 'keys', name: 'เฉลย', icon: 'check' },
        { id: 'plan', name: 'แผนการสอน', icon: 'scroll' }, { id: 'verify', name: 'ตรวจสอบเนื้อหา', icon: 'shield' }, { id: 'tools', name: 'เครื่องมือ', icon: 'edit' }], tab) +
      '<div class="stack t-view">' + VIEWS[tab]() + '</div>';
  }
  function paint(root) { if (root.isConnected) root.innerHTML = '<div class="page teacher">' + (sync() ? body() : gate()) + '</div>'; }

  AY.pages.teacher = {
    title: 'หน้าสำหรับครู',
    render: function () { return ''; },
    mount: function (root) {
      paint(root);
      if (!sync()) { setTimeout(function () { if (!TA.get() && root.isConnected) location.replace('#/login?as=teacher'); }, 0); }
      var onAccount = function () { if (root.isConnected) { paint(root); if (sync()) pull().then(function (ok) { if (ok) paint(root); }); } };
      AY.bus.on('account', onAccount);
      if (sync() && ctok()) pull().then(function (ok) { if (ok) paint(root); });
      var poll = setInterval(function () {
        if (!root.isConnected) { clearInterval(poll); return; }
        if (document.visibilityState !== 'visible' || !sync() || !ctok() || (tab !== 'class' && tab !== 'items')) return;
        pull().then(function (ok) {
          var busyUi = document.body.classList.contains('has-modal') || (root.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName));
          if (ok && !busyUi) { var y = window.scrollY; paint(root); window.scrollTo(0, y); }
        });
      }, 20000);
      root.addEventListener('submit', function (e) {
        if (e.target.matches('[data-t-newroom]')) {
          e.preventDefault();
          var nm = e.target.querySelector('[name="room"]').value;
          call('room_create', { p_name: nm }).then(function (r) { ui.toast(icon('check') + ' สร้างห้องแล้ว รหัสห้อง ' + esc(r.code), 'info', 5000); return pull(); })
            .then(function () { paint(root); }).catch(function (x) { ui.toast(esc(x.message), 'info', 5000); });
          return;
        }
      });
      root.addEventListener('change', function (e) {
        var d = e.target.dataset;
        if ('tImport' in d) importFiles(Array.prototype.slice.call(e.target.files), root);
        if ('tSort' in d) { sort = e.target.value; paint(root); }
        if (d.tCheck) { if (e.target.checked) T.checked[d.tCheck] = 1; else delete T.checked[d.tCheck]; save(); paint(root); var b = root.querySelector('[data-t-check="' + d.tCheck + '"]'); if (b) b.focus({ preventScroll: true }); }
        if (d.tSetting) {
          AY.store.update(function (s) { s.settings[d.tSetting] = e.target.checked; }, 'settings');
          if (d.tSetting === 'teacher') AY.game.snapshotLocks();
          ui.toast(icon('check') + (e.target.checked ? ' เปิดแล้ว' : ' ปิดแล้ว'), 'info');
        }
        if ('tRestore' in d && e.target.files[0]) {
          readFile(e.target.files[0]).then(function (t) {
            var j = JSON.parse(t);
            if (j.kind !== 'teacher') throw new Error('kind');
            return ui.confirm('กู้คืนข้อมูล', 'ข้อมูลห้องเรียนในเครื่องนี้จะถูกแทนที่ด้วยข้อมูลจากไฟล์', 'กู้คืน').then(function (y) {
              if (!y) return;
              T = clean(j); save(); paint(root); ui.toast(icon('check') + ' กู้คืนข้อมูลแล้ว', 'info');
            });
          }).catch(function () { ui.toast('ไฟล์นี้ไม่ใช่ไฟล์สำรองของหน้าครู', 'info', 3600); });
          e.target.value = '';
        }
      });
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tabs="teacher"] [data-tab]');
        if (t) { tab = t.dataset.tab; paint(root); return; }
        var dk = e.target.closest('[data-t-deck]');
        if (dk) {
          AY.classroom.open(dk.dataset.tDeck, { names: Object.keys(T.students).map(function (k) { return String(T.students[k].state.player.name || ''); }).filter(Boolean), tools: T.tools, save: save });
          return;
        }
        var st = e.target.closest('[data-t-student]');
        if (st) { openStudent(st.dataset.tStudent, root); return; }
        var b = e.target.closest('[data-t]'); if (!b) return;
        switch (b.dataset.t) {
          case 'lock': TA.logout(); dropCloud(); location.hash = '#/login?as=teacher'; break;
          case 'c-refresh': pull().then(function () { paint(root); }); break;
          case 'c-show':
            var rm = CL.rooms.find(function (x) { return x.id === b.dataset.room; });
            if (rm) ui.modal({ title: 'รหัสห้อง ' + esc(rm.name), size: 'lg', html: '<p class="cloud-code-screen">' + esc(rm.code) + '</p><p class="cloud-steps">เปิดหนังสือ › สมุดนักสำรวจ › ห้องเรียนออนไลน์ › "เข้าครั้งแรก"<br>ใส่รหัสห้อง เลขที่ ชื่อเล่นหรือรหัสนักเรียน แล้วตั้ง PIN 4–6 หลัก</p>' }); break;
          case 'c-open':
            call('room_open', { p_room: b.dataset.room, p_open: b.dataset.open === '1' }).then(pull).then(function () { paint(root); }).catch(function (x) { ui.toast(esc(x.message), 'info', 5000); }); break;
          case 'c-delroom':
            var rr = CL.rooms.find(function (x) { return x.id === b.dataset.room; });
            ui.confirm('ลบห้อง', 'ห้อง ' + esc(rr ? rr.name : '') + ' พร้อมงาน คะแนน และความเห็นของนักเรียนทุกคนในห้องจะถูกลบจากระบบออนไลน์ และกู้คืนไม่ได้ ควรดาวน์โหลดคะแนน (CSV) หรือสำรองไฟล์ก่อน', 'ลบห้อง').then(function (y) {
              if (y) call('room_delete', { p_room: b.dataset.room }).then(pull).then(function () { paint(root); }).catch(function (x) { ui.toast(esc(x.message), 'info', 5000); });
            }); break;
          case 'c-delacc':
            formModal('ลบบัญชีครู', '<p>บัญชีนี้ พร้อมห้องทั้งหมด งาน คะแนน และความเห็นของนักเรียนทุกคนในระบบออนไลน์จะถูกลบถาวร ควรดาวน์โหลดคะแนน (CSV) ก่อน</p>' + input('pass', 'รหัสผ่านเพื่อยืนยัน', 'password', 'current-password'), 'ลบถาวร', function (d) {
              return call('teacher_delete', { p_pass: d.pass }).then(function () { dropCloud(); TA.expire(); ui.toast(icon('check') + ' ลบบัญชีแล้ว', 'info'); });
            }); break;
          case 'csv': csv(); break;
          case 'print': window.print(); break;
          case 'self':
            addState(JSON.parse(AY.store.exportJSON())); save(); paint(root); break;
          case 'backup':
            ui.download('ayutthaya-class-backup.json', new Blob([JSON.stringify(T)], { type: 'application/json' })); break;
          case 'clear':
            ui.confirm('ลบนักเรียนทั้งหมด', 'งาน คะแนน และความเห็นของนักเรียนทุกคนจะถูกลบจากเครื่องนี้ ควรสำรองไฟล์ไว้ก่อน', 'ลบทั้งหมด').then(function (y) { if (y) { T.students = {}; save(); paint(root); } }); break;
          case 'passwd':
            formModal('เปลี่ยนรหัสผ่าน', input('old', 'รหัสผ่านเดิม', 'password', 'current-password') + newPass(), 'เปลี่ยนรหัสผ่าน', function (d) {
              if (d.pass.length < 8) throw new Error('รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร');
              if (d.pass !== d.pass2) throw new Error('รหัสผ่านสองช่องไม่ตรงกัน');
              return call('teacher_password', { p_old: d.old, p_pass: d.pass }).then(function () { ui.toast(icon('check') + ' เปลี่ยนรหัสผ่านแล้ว เครื่องอื่นที่เข้าสู่ระบบอยู่จะต้องเข้าใหม่', 'info', 4500); });
            }); break;
        }
      });
      return function () { AY.bus.off('account', onAccount); clearInterval(poll); };
    }
  };
})(window.AY);
