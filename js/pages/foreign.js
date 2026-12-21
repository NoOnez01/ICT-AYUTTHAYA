/* =========================================================
   PAGE 5 (Flow 6): INTERNATIONAL RELATIONS — อยุธยากับนานาชาติ
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets;
  var ART = { china: 'trade', japan: 'port', india: 'market', portugal: 'portugal', netherlands: 'ships', france: 'narai' };

  /* ป้ายสรุปความสัมพันธ์ อยุธยา ↔ ชาตินั้น */
  var TIES = { china: ['การค้า', 'การทูต'], japan: ['การค้า', 'ชุมชนชาวญี่ปุ่น'], india: ['การค้า', 'วัฒนธรรม'], portugal: ['การค้า', 'การเข้ามาของชาวตะวันตก'],
    netherlands: ['การค้า', 'บริษัท VOC'], france: ['การทูต', 'สมัยสมเด็จพระนารายณ์'] };

  function detail(id) {
    var c = C.countries.find(function (x) { return x.id === id; });
    if (!c) {
      return '<div class="cty-empty">' + icon('globe') + '<h3>เลือกประเทศบนแผนที่</h3><p>กดจุดประเทศ แล้วเส้นความสัมพันธ์กับอยุธยาจะปรากฏขึ้น สำรวจให้ครบทั้ง 6 ชาติ</p></div>';
    }
    return '<article class="cty enter-up">' +
      '<div class="cty__head">' + AY.art.flag(c.id) + '<div><h3>อยุธยา ↔ ' + esc(c.name) + '</h3><p class="cty__ties">' + TIES[c.id].map(function (t) { return '<span class="chip">' + t + '</span>'; }).join('') + '</p></div></div>' +
      '<div class="cty__art">' + AY.media.or(AY.MEDIA.countries[c.id], AY.art.scene(ART[c.id], 'ภาพประกอบเชิงสันนิษฐาน')) + '</div>' +
      '<p class="cty__type">' + icon('link') + esc(c.type) + '</p>' +
      Wd.voice('country-' + c.id) +
      '<dl class="cty__dl">' +
        '<dt>' + icon('coins') + 'การค้าขาย</dt><dd>' + esc(c.trade) + '</dd>' +
        '<dt>' + icon('scroll') + 'การทูต</dt><dd>' + esc(c.diplomacy) + '</dd>' +
        '<dt>' + icon('users') + 'การแลกเปลี่ยนวัฒนธรรม</dt><dd>' + esc(c.culture) + '</dd>' +
        '<dt>' + icon('clock') + 'เหตุการณ์สำคัญ</dt><dd><ul class="dots">' + c.events.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></dd>' +
      '</dl>' + Wd.verify(c.verify) +
      '<p class="muted small">ธงที่แสดงเป็นธงชาติในปัจจุบันเพื่อช่วยจดจำ สมัยอยุธยายังไม่มีธงชาติแบบนี้</p>' +
    '</article>';
  }

  function options(sel) {
    return C.countries.map(function (c) { return '<option value="' + c.id + '" ' + (c.id === sel ? 'selected' : '') + '>' + esc(c.name) + '</option>'; }).join('');
  }
  function compareTable(a, b) {
    var A = C.countries.find(function (x) { return x.id === a; }), B = C.countries.find(function (x) { return x.id === b; });
    if (a === b) return '<p class="muted">เลือกสองชาติที่ต่างกันเพื่อเปรียบเทียบ</p>';
    return '<div class="cmp-wrap"><table class="cmp"><thead><tr><th scope="col">ประเด็น</th><th scope="col">' + AY.art.flag(A.id) + esc(A.name) + '</th><th scope="col">' + AY.art.flag(B.id) + esc(B.name) + '</th></tr></thead><tbody>' +
      C.compareDims.map(function (d) {
        return '<tr><th scope="row">' + esc(d.label) + '</th><td>' + esc(A[d.key]) + '</td><td>' + esc(B[d.key]) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="think">' + icon('brain') + '<p><b>วิเคราะห์ต่อ</b> ' + esc(A.name) + 'และ' + esc(B.name) + 'มีเป้าหมายต่ออยุธยาเหมือนหรือต่างกันอย่างไร? ความแตกต่างนี้ส่งผลให้อยุธยาต้องใช้นโยบายต่างกันอย่างไร?</p></div>';
  }

  AY.pages.foreign = {
    title: 'ความสัมพันธ์กับต่างประเทศ',
    render: function () {
      return '<div class="page">' +
        Wd.lessonHead('foreign', 'อยุธยาเป็นเมืองท่านานาชาติที่ติดต่อกับทั้งเอเชียและยุโรป แต่ละชาติเข้ามาด้วยเป้าหมายต่างกัน อยุธยาจึงต้องรู้จักใช้การทูตเพื่อรักษาผลประโยชน์') +
        '<div class="world">' +
          '<div class="world__map card card--lacquer"><div class="world__mapwrap">' + AY.worldmap.render(C.countries) + '</div>' +
            '<p class="explore__note">แผนที่แสดงโครงร่างทวีปอย่างหยาบ เส้นทางเรือแสดงโดยประมาณจากบันทึกการเดินเรือ</p></div>' +
          '<div class="world__side" aria-live="polite">' + detail(null) + '</div>' +
        '</div>' +
        '<div class="two-col">' +
          '<div class="stack">' +
            '<section class="card">' + Wd.section('เครื่องมือเปรียบเทียบความสัมพันธ์', 'เลือกสองชาติแล้ววางข้อมูลเทียบกัน เพื่อฝึกคิดวิเคราะห์', 1) +
              '<div class="cmp-pick"><label class="field field--inline"><span>ชาติที่ 1</span><select data-cmp="a">' + options('china') + '</select></label>' +
              icon('compare') + '<label class="field field--inline"><span>ชาติที่ 2</span><select data-cmp="b">' + options('france') + '</select></label>' +
              '<button class="btn btn--gold" data-cmp-go>' + icon('compare') + 'เปรียบเทียบ</button></div>' +
              '<div class="cmp-out" aria-live="polite"></div></section>' +
            '<section class="card">' + Wd.section('คำถามเชิงวิเคราะห์', 'ใช้ข้อมูลจากแผนที่และตารางเปรียบเทียบ', 2) +
              '<div class="quiz-list">' + C.foreignAnalysis.map(function (q, n) { return Wd.quiz(q, n + 1); }).join('') + '</div></section>' +
          '</div>' +
          '<div class="side-sticky">' + Wd.missions('foreign') + '</div>' +
        '</div>' +
        Wd.lessonFoot('foreign') +
      '</div>';
    },
    mount: function (root) {
      var svg = root.querySelector('.worldmap');
      function select(id) {
        AY.game.mark('country:' + id, 10);
        ui.$$('.wm-route', svg).forEach(function (r) { r.classList.toggle('is-active', r.dataset.route === id); if (AY.store.get().marks['country:' + r.dataset.route]) r.classList.add('is-seen'); });
        ui.$$('.wm-pin', svg).forEach(function (p) {
          p.classList.toggle('is-active', p.dataset.country === id);
          if (AY.store.get().marks['country:' + p.dataset.country]) p.classList.add('is-seen');
        });
        var side = root.querySelector('.world__side');
        side.innerHTML = detail(id);
        if (window.innerWidth < 1000) side.scrollIntoView({ behavior: 'smooth', block: 'start' });
        Wd.refreshMissions(root);
      }
      root.addEventListener('click', function (e) {
        var p = e.target.closest('.wm-pin');
        if (p) { select(p.dataset.country); return; }
        if (e.target.closest('[data-cmp-go]')) {
          var a = root.querySelector('[data-cmp="a"]').value, b = root.querySelector('[data-cmp="b"]').value;
          root.querySelector('.cmp-out').innerHTML = compareTable(a, b);
          if (a !== b) { AY.game.mark('compare:used', 15); Wd.refreshMissions(root); }
        }
      });
      root.addEventListener('keydown', function (e) {
        var p = e.target.closest('.wm-pin');
        if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(p.dataset.country); }
      });
      Wd.bindQuizzes(root, Wd.bank(C.foreignAnalysis), function () { Wd.refreshMissions(root); });
    }
  };
})(window.AY);
