/* =========================================================
   PAGE 8: HISTORICAL DETECTIVE — ห้องนักสืบหลักฐาน
   กระบวนการ: หลักฐาน → การตีความ → ข้อสรุป
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets, D = C.detective;
  var TYPES = [{ id: 'all', name: 'ทั้งหมด' }, { id: 'doc', name: 'เอกสาร', icon: 'scroll' }, { id: 'map', name: 'แผนที่', icon: 'map' }, { id: 'site', name: 'โบราณสถาน', icon: 'temple' }, { id: 'foreign', name: 'บันทึกชาวต่างชาติ', icon: 'globe' }];
  var TYPE_ICON = { doc: 'scroll', map: 'map', site: 'temple', foreign: 'globe' };

  var cs; // case state
  function fresh() { cs = { stage: 1, filter: 'all', examined: {}, picked: [], interp: {}, why: {}, factors: [], conclusion: '', result: null }; }
  fresh();
  function ev(id) { return D.evidence.find(function (e) { return e.id === id; }); }
  function typesExamined() { var t = {}; Object.keys(cs.examined).forEach(function (id) { t[ev(id).type] = 1; }); return Object.keys(t).length; }

  function process() {
    var steps = [['search', 'หลักฐาน', 'ตรวจสอบและเลือกหลักฐาน'], ['brain', 'การตีความ', 'หลักฐานบอกอะไร'], ['flag', 'ข้อสรุป', 'ตอบคำถามพร้อมเหตุผล']];
    return '<ol class="process">' + steps.map(function (s, i) {
      var n = i + 1, st = cs.result ? 'is-done' : n === cs.stage ? 'is-current' : n < cs.stage ? 'is-done' : '';
      return '<li class="' + st + '">' + icon(s[0]) + '<b>' + s[1] + '</b><small>' + s[2] + '</small></li>' + (i < 2 ? '<li class="process__arrow" aria-hidden="true">' + icon('right') + '</li>' : '');
    }).join('') + '</ol>';
  }

  function board() {
    var list = D.evidence.filter(function (e) { return cs.filter === 'all' || e.type === cs.filter; });
    return '<div class="ev-tools">' + Wd.tabs('evtype', TYPES, cs.filter) +
      '<p class="ev-status">ตรวจแล้ว ' + Object.keys(cs.examined).length + '/' + D.evidence.length + ' ชิ้น · ครบ ' + typesExamined() + '/4 ประเภท · เลือกใช้ ' + cs.picked.length + ' ชิ้น</p></div>' +
      '<div class="ev-grid">' + list.map(function (e) {
        var picked = cs.picked.indexOf(e.id) >= 0, seen = cs.examined[e.id];
        return '<article class="ev ' + (picked ? 'is-picked' : '') + (seen ? ' is-seen' : '') + '">' +
          (AY.media.pick(AY.MEDIA.evidence[e.id]) ? '<div class="ev__thumb">' + AY.media.photo(AY.MEDIA.evidence[e.id], { caption: false }) + '</div>' : '') +
          '<span class="ev__type ev__type--' + e.type + '">' + icon(TYPE_ICON[e.type]) + esc(e.typeName) + '</span>' +
          '<h3>' + esc(e.title) + '</h3>' +
          (seen ? '<p class="ev__content">' + esc(e.content) + '</p>' : '<p class="ev__sealed">' + icon('lock') + ' กด "ตรวจสอบ" เพื่ออ่านหลักฐาน</p>') +
          '<div class="ev__actions">' +
            '<button class="btn btn--sm btn--ghost" data-examine="' + e.id + '">' + icon('search') + 'ตรวจสอบ</button>' +
            (seen ? '<button class="btn btn--sm ' + (picked ? 'btn--gold' : 'btn--ghost') + '" data-pick="' + e.id + '" aria-pressed="' + picked + '">' + icon(picked ? 'check' : 'plus') + (picked ? 'ใช้เป็นหลักฐานแล้ว' : 'ใช้เป็นหลักฐาน') + '</button>' : '') +
          '</div></article>';
      }).join('') + '</div>';
  }

  function stage2() {
    var picked = cs.picked.map(ev);
    return '<div class="interp-list">' + picked.map(function (e) {
      return '<div class="interp">' +
        '<div class="interp__ev"><span class="ev__type ev__type--' + e.type + '">' + icon(TYPE_ICON[e.type]) + esc(e.typeName) + '</span><b>' + esc(e.title) + '</b><p>' + esc(e.content) + '</p></div>' +
        '<div class="interp__q"><p><b>หลักฐานนี้บอกอะไรเรา?</b></p>' + e.interp.map(function (t, i) {
          return '<label class="radio"><input type="radio" name="int-' + e.id + '" value="' + i + '" ' + (cs.interp[e.id] === i ? 'checked' : '') + ' data-interp="' + e.id + '"><span>' + esc(t) + '</span></label>';
        }).join('') +
        '<label class="field"><span>เหตุผลของฉัน (ไม่บังคับ)</span><input type="text" maxlength="200" data-why="' + e.id + '" value="' + esc(cs.why[e.id] || '') + '" placeholder="เพราะหลักฐานแสดงว่า..."></label></div></div>';
    }).join('') + '</div>';
  }

  function stage3() {
    return '<div class="concl">' +
      '<p class="sim-q">จากหลักฐานที่ตีความแล้ว ปัจจัยใดอธิบายได้ว่าทำไมอยุธยาจึงเป็นศูนย์กลางการค้า? (เลือกได้หลายข้อ แต่ต้องมีหลักฐานรองรับ)</p>' +
      '<div class="factor-pick">' + D.factors.map(function (f) {
        var on = cs.factors.indexOf(f.id) >= 0;
        return '<label class="check ' + (on ? 'is-on' : '') + '"><input type="checkbox" data-factor="' + f.id + '" ' + (on ? 'checked' : '') + '><span><b>' + esc(f.name) + '</b><small>' + esc(f.desc) + '</small></span></label>';
      }).join('') + '</div>' +
      '<div class="chain"><p class="chain__h">โครงข้อสรุปของฉัน</p><div class="chain__row">' +
        '<div class="chain__col"><small>หลักฐาน</small>' + cs.picked.map(function (id) { return '<span class="chip">' + esc(ev(id).title) + '</span>'; }).join('') + '</div>' +
        '<div class="chain__arrow">' + icon('right') + '</div>' +
        '<div class="chain__col"><small>การตีความ</small>' + cs.picked.map(function (id) { var i = cs.interp[id]; return '<span class="chip chip--soft">' + (i != null ? esc(ev(id).interp[i].slice(0, 46)) + '…' : 'ยังไม่ได้ตีความ') + '</span>'; }).join('') + '</div>' +
        '<div class="chain__arrow">' + icon('right') + '</div>' +
        '<div class="chain__col"><small>ข้อสรุป</small>' + (cs.factors.length ? cs.factors.map(function (f) { return '<span class="chip chip--gold">' + esc(D.factors.find(function (x) { return x.id === f; }).name) + '</span>'; }).join('') : '<span class="chip chip--soft">เลือกปัจจัยด้านบน</span>') + '</div>' +
      '</div></div>' +
      '<label class="field"><span>เขียนข้อสรุปด้วยคำพูดของตนเอง (อย่างน้อย 40 ตัวอักษร)</span><textarea rows="4" maxlength="1200" data-conclusion placeholder="อยุธยาเป็นศูนย์กลางการค้าเพราะ... โดยมีหลักฐานคือ...">' + esc(cs.conclusion) + '</textarea></label>' +
    '</div>';
  }

  function evaluate() {
    var relevant = D.evidence.filter(function (e) { return e.relevant; });
    var pickedRel = cs.picked.filter(function (id) { return ev(id).relevant; });
    var pickedIrr = cs.picked.filter(function (id) { return !ev(id).relevant; });
    var evScore = Math.max(0, Math.round(Math.min(1, pickedRel.length / 4) * 30) - pickedIrr.length * 5);
    var intOk = cs.picked.filter(function (id) { return cs.interp[id] === ev(id).interpAnswer; });
    var intScore = cs.picked.length ? Math.round(intOk.length / cs.picked.length * 30) : 0;
    var supported = {};
    pickedRel.forEach(function (id) { if (cs.interp[id] === ev(id).interpAnswer) supported[ev(id).factor] = 1; });
    var chosenOk = cs.factors.filter(function (f) { return supported[f]; });
    var chosenNo = cs.factors.filter(function (f) { return !supported[f]; });
    var missed = Object.keys(supported).filter(function (f) { return cs.factors.indexOf(f) < 0; });
    var possible = Object.keys(supported).length || 1;
    var conScore = Math.max(0, Math.round(chosenOk.length / Math.max(possible, 2) * 25) - chosenNo.length * 5);
    var txt = cs.conclusion, len = txt.replace(/\s/g, '').length;
    var mentions = ['เพราะ', 'หลักฐาน', 'แม่น้ำ', 'ทำเล', 'พระคลังสินค้า', 'ต่างชาติ', 'สินค้า', 'ภาษี', 'เส้นทาง', 'ชุมชน'].filter(function (k) { return txt.indexOf(k) >= 0; });
    var wScore = Math.min(15, (len >= 120 ? 8 : len >= 60 ? 5 : 2) + Math.min(7, mentions.length * 2));
    return {
      score: Math.min(100, evScore + intScore + conScore + wScore), parts: { ev: evScore, int: intScore, con: conScore, w: wScore },
      pickedRel: pickedRel, pickedIrr: pickedIrr, missedRel: relevant.filter(function (e) { return cs.picked.indexOf(e.id) < 0; }).map(function (e) { return e.id; }),
      intOk: intOk, chosenOk: chosenOk, chosenNo: chosenNo, missed: missed, mentions: mentions, len: len
    };
  }

  function resultView() {
    var r = cs.result;
    function fname(id) { return D.factors.find(function (f) { return f.id === id; }).name; }
    var grade = r.score >= 85 ? 'นักสืบชั้นยอด' : r.score >= 70 ? 'นักสืบฝีมือดี' : r.score >= 50 ? 'นักสืบฝึกหัด' : 'ต้องสืบเพิ่ม';
    return '<div class="det-result enter-up">' +
      '<div class="det-score"><div class="ring-score" style="--p:' + r.score + '"><b>' + r.score + '</b><small>/100</small></div>' +
        '<div><h3>' + grade + '</h3><ul class="score-parts">' +
          '<li><span>การเลือกหลักฐาน</span><b>' + r.parts.ev + '/30</b></li><li><span>การตีความ</span><b>' + r.parts.int + '/30</b></li>' +
          '<li><span>ข้อสรุปที่มีหลักฐานรองรับ</span><b>' + r.parts.con + '/25</b></li><li><span>การอธิบายเหตุผล</span><b>' + r.parts.w + '/15</b></li></ul></div></div>' +
      '<h3>' + icon('search') + ' ขั้นที่ 1: หลักฐานที่เลือก</h3><ul class="fb-list">' +
        cs.picked.map(function (id) {
          var e = ev(id);
          return '<li class="' + (e.relevant ? 'ok' : 'no') + '">' + icon(e.relevant ? 'check' : 'close') + '<div><b>' + esc(e.title) + '</b> ' + (e.relevant ? 'ตรงประเด็น' : 'ไม่ตรงประเด็น') + '<p>' + esc(e.note) + '</p></div></li>';
        }).join('') +
        r.missedRel.map(function (id) { var e = ev(id); return '<li class="info">' + icon('help') + '<div><b>' + esc(e.title) + '</b> หลักฐานนี้ช่วยได้ แต่ยังไม่ได้เลือก<p>' + esc(e.note) + '</p></div></li>'; }).join('') +
      '</ul>' +
      '<h3>' + icon('brain') + ' ขั้นที่ 2: การตีความ</h3><ul class="fb-list">' +
        cs.picked.map(function (id) {
          var e = ev(id), ok = cs.interp[id] === e.interpAnswer;
          return '<li class="' + (ok ? 'ok' : 'no') + '">' + icon(ok ? 'check' : 'close') + '<div><b>' + esc(e.title) + '</b>' +
            (ok ? '<p>ตีความถูกต้อง: ' + esc(e.interp[e.interpAnswer]) + '</p>' : '<p>คำตอบที่สมเหตุสมผลกว่าคือ "' + esc(e.interp[e.interpAnswer]) + '" เพราะตัวเลือกอื่นสรุปเกินหรือขัดกับสิ่งที่หลักฐานแสดง</p>') +
            (cs.why[id] ? '<p class="muted small">เหตุผลของคุณ: ' + esc(cs.why[id]) + '</p>' : '') + '</div></li>';
        }).join('') + '</ul>' +
      '<h3>' + icon('flag') + ' ขั้นที่ 3: ข้อสรุป</h3><ul class="fb-list">' +
        r.chosenOk.map(function (f) { return '<li class="ok">' + icon('check') + '<div><b>' + esc(fname(f)) + '</b><p>มีหลักฐานที่คุณตีความแล้วรองรับ</p></div></li>'; }).join('') +
        r.chosenNo.map(function (f) { return '<li class="no">' + icon('close') + '<div><b>' + esc(fname(f)) + '</b><p>ข้อสรุปนี้อาจเป็นจริง แต่หลักฐานที่คุณเลือกและตีความยังไม่รองรับ นักประวัติศาสตร์จะไม่สรุปเกินกว่าหลักฐาน</p></div></li>'; }).join('') +
        r.missed.map(function (f) { return '<li class="info">' + icon('help') + '<div><b>' + esc(fname(f)) + '</b><p>หลักฐานของคุณรองรับปัจจัยนี้ แต่ยังไม่ได้ใส่ในข้อสรุป</p></div></li>'; }).join('') +
        '<li class="' + (r.len >= 60 ? 'ok' : 'info') + '">' + icon(r.len >= 60 ? 'check' : 'help') + '<div><b>การเขียนอธิบาย</b><p>' +
          (r.mentions.length ? 'กล่าวถึง: ' + esc(r.mentions.join(', ')) + '. ' : '') +
          (r.len >= 120 ? 'อธิบายได้ละเอียดดี' : 'ลองเชื่อมโยงหลักฐานกับข้อสรุปให้ชัดขึ้น เช่น "จากหลักฐาน... แสดงว่า..."') + '</p></div></li>' +
      '</ul>' +
      '<div class="think">' + icon('brain') + '<p><b>บทเรียนของนักสืบ</b> คำตอบที่ดีที่สุดมักมาจากหลายปัจจัยร่วมกัน คือทำเลที่ตั้ง การจัดระบบการค้าของราชสำนัก สินค้าที่ต่างชาติต้องการ และความเปิดกว้างต่อชาวต่างชาติ และควรใช้หลักฐานหลายประเภทยืนยันกัน</p></div>' +
      '<div class="btnrow"><button class="btn btn--gold" data-det="retry">' + icon('replay') + 'สืบสวนใหม่</button>' +
        (AY.game.isDone('detective') ? '<a class="btn btn--ghost" href="#/simulation">ไปภารกิจถัดไป' + icon('right') + '</a>' : '') + '</div>' +
    '</div>';
  }

  function caseView() {
    var body = cs.result ? resultView() : cs.stage === 1 ? board() : cs.stage === 2 ? stage2() : stage3();
    var canNext = cs.stage === 1 ? (typesExamined() >= 4 && cs.picked.length >= 3)
      : cs.stage === 2 ? cs.picked.every(function (id) { return cs.interp[id] != null; })
      : (cs.factors.length > 0 && cs.conclusion.replace(/\s/g, '').length >= 40);
    var need = cs.stage === 1 ? 'ตรวจสอบหลักฐานให้ครบ 4 ประเภท และเลือกใช้อย่างน้อย 3 ชิ้น' : cs.stage === 2 ? 'เลือกการตีความให้ครบทุกหลักฐาน' : 'เลือกปัจจัยอย่างน้อย 1 ข้อ และเขียนข้อสรุปอย่างน้อย 40 ตัวอักษร';
    return '<div class="case" data-case>' + process() +
      '<div class="case__body">' + body + '</div>' +
      (cs.result ? '' : '<div class="btnrow btnrow--between case__nav">' +
        '<button class="btn btn--ghost" data-det="back" ' + (cs.stage === 1 ? 'disabled' : '') + '>' + icon('left') + 'ย้อนกลับ</button>' +
        '<span class="muted small">' + (canNext ? '' : need) + '</span>' +
        '<button class="btn btn--gold" data-det="next" ' + (canNext ? '' : 'disabled') + '>' + (cs.stage === 3 ? icon('send') + 'ส่งรายงานการสืบสวน' : 'ขั้นต่อไป' + icon('right')) + '</button></div>') +
    '</div>';
  }

  function rerender(root, scroll) {
    var box = root.querySelector('[data-case]');
    var tmp = document.createElement('div'); tmp.innerHTML = caseView();
    box.replaceWith(tmp.firstChild);
    if (scroll) root.querySelector('[data-case]').scrollIntoView({ block: 'start', behavior: ui.reducedMotion() ? 'auto' : 'smooth' });
  }

  function examine(id, root) {
    var e = ev(id);
    var first = !cs.examined[id];
    cs.examined[id] = true;
    if (first) AY.game.mark('evidence:' + id, 5);
    ui.modal({
      title: e.title, size: 'md',
      html: '<div class="ev-pop">' +
        (AY.media.pick(AY.MEDIA.evidence[e.id]) ? '<div class="ev-pop__img">' + Wd.zoomer(AY.media.photo(AY.MEDIA.evidence[e.id], { caption: false, fit: 'contain', eager: true })) + '</div>' + Wd.credit(AY.MEDIA.evidence[e.id]) : '') +
        '<span class="ev__type ev__type--' + e.type + '">' + icon(TYPE_ICON[e.type]) + esc(e.typeName) + '</span>' +
        '<dl class="cty__dl"><dt>' + icon('book') + 'ที่มา</dt><dd>' + esc(e.source) + '</dd>' +
        '<dt>' + icon('shield') + 'ประเภทของหลักฐาน</dt><dd>' + esc(e.level) + '</dd>' +
        '<dt>' + icon('eye') + 'สิ่งที่หลักฐานแสดง</dt><dd>' + esc(e.content) + '</dd></dl>' +
        '<div class="think">' + icon('brain') + '<p><b>ตั้งคำถามกับหลักฐาน</b> ใครสร้างหลักฐานนี้ สร้างเมื่อไร เพื่ออะไร และเกี่ยวข้องกับคำถาม "' + esc(D.question) + '" หรือไม่?</p></div>' +
        '<div class="btnrow btnrow--end"><button class="btn btn--ghost" data-close>ปิด</button><button class="btn btn--gold" data-pick-modal>' + icon('plus') + 'ใช้เป็นหลักฐาน</button></div></div>',
      onMount: function (api) {
        Wd.bindZoomer(api.el);
        api.el.querySelector('[data-pick-modal]').addEventListener('click', function () {
          if (cs.picked.indexOf(id) < 0) cs.picked.push(id);
          api.close();
        });
      },
      onClose: function () { rerender(root); }
    });
  }

  AY.pages.detective = {
    title: 'ห้องนักสืบหลักฐาน',
    render: function () {
      fresh();
      var s = AY.store.get().detective;
      return '<div class="page">' +
        Wd.lessonHead('detective', 'นักประวัติศาสตร์ไม่ได้เดา แต่ใช้หลักฐาน ตรวจสอบหลักฐาน 4 ประเภท เลือกชิ้นที่ช่วยตอบคำถาม ตีความ แล้วสรุปพร้อมเหตุผล') +
        '<section class="case-file">' +
          '<div class="case-file__q"><small>แฟ้มคดีหมายเลข 1</small><h2>“' + esc(D.question) + '”</h2>' + Wd.voice('detective-intro', { compact: true }) +
            (s.score != null ? '<p class="muted">คะแนนสูงสุดของคุณ: <b>' + s.score + '</b> · ส่งรายงานแล้ว ' + s.attempts + ' ครั้ง</p>' : '') + '</div>' +
          '<div class="case-file__side">' + Wd.missions('detective') + '</div>' +
        '</section>' +
        caseView() +
        Wd.lessonFoot('detective') +
      '</div>';
    },
    mount: function (root) {
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tabs="evtype"] [data-tab]');
        if (t) { cs.filter = t.dataset.tab; rerender(root); return; }
        var x = e.target.closest('[data-examine]');
        if (x) { examine(x.dataset.examine, root); return; }
        var p = e.target.closest('[data-pick]');
        if (p) {
          var id = p.dataset.pick, i = cs.picked.indexOf(id);
          if (i >= 0) cs.picked.splice(i, 1); else cs.picked.push(id);
          AY.audio.play('tap'); rerender(root); return;
        }
        var a = e.target.closest('[data-det]');
        if (!a || a.disabled) return;
        var act = a.dataset.det;
        if (act === 'back') { cs.stage--; rerender(root, true); }
        if (act === 'next') {
          if (cs.stage < 3) { cs.stage++; rerender(root, true); return; }
          cs.result = evaluate();
          var sc = cs.result.score, first = AY.store.get().detective.score == null;
          AY.store.update(function (st) {
            st.detective.attempts++;
            st.detective.score = Math.max(st.detective.score || 0, sc);
            st.detective.last = { score: sc, at: Date.now(), picked: cs.picked.slice(), factors: cs.factors.slice(), conclusion: cs.conclusion };
          }, 'detective');
          AY.game.award(first ? 60 : 10, first ? 20 : 0);
          AY.audio.play(sc >= 70 ? 'correct' : 'page');
          AY.game.check();
          rerender(root, true);
          Wd.refreshMissions(root);
        }
        if (act === 'retry') { fresh(); rerender(root, true); }
      });
      root.addEventListener('change', function (e) {
        if (e.target.matches('[data-interp]')) { cs.interp[e.target.dataset.interp] = +e.target.value; rerender(root); }
        if (e.target.matches('[data-factor]')) {
          var f = e.target.dataset.factor, i = cs.factors.indexOf(f);
          if (e.target.checked && i < 0) cs.factors.push(f); else if (!e.target.checked && i >= 0) cs.factors.splice(i, 1);
          rerender(root);
          var ta = root.querySelector('[data-conclusion]'); if (ta) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
        }
      });
      root.addEventListener('input', function (e) {
        if (e.target.matches('[data-why]')) cs.why[e.target.dataset.why] = e.target.value;
        if (e.target.matches('[data-conclusion]')) {
          var was = cs.conclusion.replace(/\s/g, '').length >= 40;
          cs.conclusion = e.target.value;
          var now = cs.conclusion.replace(/\s/g, '').length >= 40;
          if (was !== now) {
            var btn = root.querySelector('[data-det="next"]');
            if (btn) btn.disabled = !(now && cs.factors.length);
            var hint = root.querySelector('.case__nav .muted');
            if (hint) hint.textContent = now && cs.factors.length ? '' : 'เลือกปัจจัยอย่างน้อย 1 ข้อ และเขียนข้อสรุปอย่างน้อย 40 ตัวอักษร';
          }
        }
      });
    }
  };
})(window.AY);
