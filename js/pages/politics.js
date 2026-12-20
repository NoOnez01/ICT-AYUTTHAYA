/* =========================================================
   PAGE 2 (Flow 3): การเมืองการปกครอง + ROYAL GALLERY
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets, P = C.politics;

  function kingship() {
    var m = AY.store.get().marks;
    return '<div class="flip-grid">' + P.kingship.map(function (k) {
      var open = m['kingship:' + k.id];
      return '<button class="flip ' + (open ? 'is-flipped' : '') + '" data-flip="' + k.id + '" aria-pressed="' + !!open + '">' +
        '<span class="flip__inner">' +
          '<span class="flip__front"><span class="flip__icon">' + icon(k.id === 'devaraja' ? 'sparkle' : 'book') + '</span><b>' + esc(k.title) + '</b><small>' + esc(k.from) + '</small><em>กดเพื่อเปิดดู</em></span>' +
          '<span class="flip__back"><b>' + esc(k.title) + '</b><span>' + esc(k.text) + '</span></span>' +
        '</span></button>';
    }).join('') + '</div>';
  }

  function orgChart(mode) {
    if (mode === 'before') {
      var b = P.before;
      return '<div class="org org--before">' +
        '<div class="org__top">' + icon('crown') + esc(b.center) + '</div><div class="org__stem"></div>' +
        '<div class="org__row">' + b.units.map(function (u) { return '<div class="org__unit"><b>' + esc(u.name) + '</b><span>' + esc(u.duty) + '</span></div>'; }).join('') + '</div>' +
        '<p class="org__note">' + icon('map') + esc(b.provinces) + '</p></div>';
    }
    var a = P.after;
    return '<div class="org org--after">' +
      '<div class="org__top">' + icon('crown') + esc(a.center) + '</div><div class="org__stem"></div>' +
      '<div class="org__split">' +
        '<div class="org__branch"><div class="org__head org__head--mil">' + icon('shield') + '<b>' + esc(a.military.name) + '</b><span>' + esc(a.military.duty) + '</span></div></div>' +
        '<div class="org__branch"><div class="org__head org__head--civ">' + icon('scroll') + '<b>' + esc(a.civil.name) + '</b><span>' + esc(a.civil.duty) + '</span></div>' +
          '<div class="org__stem org__stem--s"></div><div class="org__row org__row--4">' + a.units.map(function (u) { return '<div class="org__unit"><b>' + esc(u.name) + '</b><span>' + esc(u.duty) + '</span></div>'; }).join('') + '</div></div>' +
      '</div>' +
      '<p class="org__note">' + icon('map') + esc(a.provinces) + '</p></div>';
  }

  function rings() {
    return '<div class="rings">' +
      '<div class="rings__viz" role="group" aria-label="แผนภาพการปกครองหัวเมือง">' + P.rings.slice().reverse().map(function (r, i) {
        var idx = P.rings.length - 1 - i;
        return '<button class="ring ring--' + idx + '" data-ring="' + idx + '" aria-label="' + esc(r.name) + '"><span>' + esc(r.name) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="rings__info" aria-live="polite"><h3>' + esc(P.rings[0].name) + '</h3><p>' + esc(P.rings[0].text) + '</p><p class="muted small">กดแต่ละวงเพื่อดูรายละเอียด ยิ่งห่างจากราชธานี อำนาจส่วนกลางยิ่งน้อยลง</p></div></div>';
  }

  function kingCard(i) {
    var k = C.kings[i];
    return '<article class="royal-card" data-king="' + i + '">' +
      '<div class="royal-card__portrait"><div class="royal-card__frame' + (AY.media.pick(AY.MEDIA.kings[k.id]) ? ' royal-card__frame--photo' : '') + '">' + AY.media.or(AY.MEDIA.kings[k.id], AY.art.crown(k.hue), { caption: false }) + '</div>' +
        '<p class="royal-card__plaque"><b>' + esc(k.name) + '</b>' + (k.alt ? '<span>(' + esc(k.alt) + ')</span>' : '') + '<small>' + esc(k.reign) + ' · ' + esc(k.dynasty) + '</small></p></div>' +
      '<div class="royal-card__info">' +
        '<p class="royal-card__n">พระองค์ที่ ' + (i + 1) + ' จาก ' + C.kings.length + ' ที่คัดเลือกมาจัดแสดง</p>' +
        '<h3>' + esc(k.name) + '</h3>' +
        Wd.voice('king-' + k.id) +
        '<dl class="royal-dl">' +
          '<dt>' + icon('clock') + 'ช่วงเวลาครองราชย์</dt><dd>' + esc(k.reign) + '</dd>' +
          '<dt>' + icon('flag') + 'เหตุการณ์สำคัญ</dt><dd><ul class="dots">' + k.events.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></dd>' +
          '<dt>' + icon('globe') + 'ความสัมพันธ์กับต่างประเทศ</dt><dd>' + esc(k.foreign) + '</dd>' +
          '<dt>' + icon('star') + 'พระราชกรณียกิจและผลงานสำคัญ</dt><dd><ul class="dots">' + k.works.map(function (e) { return '<li>' + esc(e) + '</li>'; }).join('') + '</ul></dd>' +
        '</dl>' + Wd.verify(k.verify) + Wd.credit(AY.MEDIA.kings[k.id]) +
      '</div></article>';
  }

  function gallery() {
    var m = AY.store.get().marks;
    return '<div class="royal" data-royal>' +
      '<div class="royal__lights" aria-hidden="true"><span></span><span></span><span></span></div>' +
      '<div class="royal__stage" aria-live="polite">' + kingCard(0) + '</div>' +
      '<div class="royal__nav">' +
        '<button class="iconbtn iconbtn--lg" data-k="-1" aria-label="พระองค์ก่อนหน้า">' + icon('left') + '</button>' +
        '<div class="royal__dots">' + C.kings.map(function (k, i) {
          return '<button class="royal__dot ' + (i === 0 ? 'is-active' : '') + (m['king:' + k.id] ? ' is-seen' : '') + '" data-kd="' + i + '" aria-label="' + esc(k.name) + '"><span>' + esc(k.reign.replace('พ.ศ. ', '')) + '</span></button>';
        }).join('') + '</div>' +
        '<button class="iconbtn iconbtn--lg" data-k="1" aria-label="พระองค์ถัดไป">' + icon('right') + '</button>' +
      '</div>' +
      '<p class="royal__note">ภาพในแกลเลอรีเป็นภาพถ่ายพระบรมราชานุสาวรีย์ ภาพร่วมสมัย หรือโบราณสถานที่เกี่ยวข้องกับแต่ละรัชกาล ไม่ใช่พระบรมสาทิสลักษณ์จริง · คัดเลือก 10 พระองค์จากทั้งหมด 33 พระองค์ 5 ราชวงศ์</p>' +
    '</div>';
  }

  AY.pages.politics = {
    title: 'การเมืองการปกครอง',
    render: function () {
      return '<div class="page">' +
        Wd.lessonHead('politics', 'อยุธยาปกครองแบบสมบูรณาญาสิทธิราชย์ พระมหากษัตริย์มีพระราชอำนาจสูงสุด แต่ระบบการปกครองถูกปรับปรุงหลายครั้งเพื่อให้อาณาจักรมั่นคง') +
        '<div class="two-col">' +
          '<div class="stack">' +
            '<section class="card">' + Wd.section('สถานะของพระมหากษัตริย์', 'อยุธยารับแนวคิดมาจากสองแหล่ง กดการ์ดเพื่อเปิดดูทีละใบ', 1) + kingship() +
              Wd.think('ถ้ามีแต่แนวคิดเทวราชาโดยไม่มีธรรมราชา การปกครองจะต่างไปอย่างไร?') + '</section>' +
            '<section class="card">' + Wd.section('การปกครองส่วนกลาง: ก่อนและหลังปฏิรูป', 'สลับดูเพื่อเปรียบเทียบ อะไรเปลี่ยนไปบ้าง?', 2) +
              Wd.tabs('reform', [{ id: 'before', name: 'ก่อนปฏิรูป (จตุสดมภ์)' }, { id: 'after', name: 'หลังปฏิรูป (พระบรมไตรโลกนาถ)' }], 'before') +
              '<div class="reform-stage">' + orgChart('before') + '</div></section>' +
            '<section class="card">' + Wd.section('การปกครองหัวเมือง', 'อำนาจของราชธานีแผ่ออกไปเป็นชั้น ๆ', 3) + rings() + '</section>' +
          '</div>' +
          '<div class="side-sticky">' + Wd.missions('politics') + '</div>' +
        '</div>' +
        '<section class="royal-sec">' + Wd.section('ROYAL GALLERY · พระมหากษัตริย์อยุธยา', 'เดินชมแกลเลอรีเหมือนอยู่ในพิพิธภัณฑ์ เลื่อนดูพระมหากษัตริย์แต่ละพระองค์ (ใช้ปุ่มลูกศร ปัดหน้าจอ หรือกดปุ่มลูกศรบนแป้นพิมพ์)', 4) + gallery() + '</section>' +
        '<section class="checkpoint card">' + Wd.section('จุดตรวจความเข้าใจ', 'เน้นการคิดวิเคราะห์ ไม่ใช่การท่องจำ') +
          '<div class="quiz-list">' + C.quizzes.politics.map(function (q, n) { return Wd.quiz(q, n + 1); }).join('') + '</div></section>' +
        Wd.lessonFoot('politics') +
      '</div>';
    },
    mount: function (root) {
      var cur = 0, stage = root.querySelector('.royal__stage');
      function showKing(i, dir) {
        i = (i + C.kings.length) % C.kings.length;
        cur = i;
        AY.game.mark('king:' + C.kings[i].id, 5);
        stage.innerHTML = kingCard(i);
        stage.firstChild.classList.add(dir < 0 ? 'enter-l' : 'enter-r');
        ui.$$('.royal__dot', root).forEach(function (d, j) {
          d.classList.toggle('is-active', j === i);
          if (AY.store.get().marks['king:' + C.kings[j].id]) d.classList.add('is-seen');
        });
        var dot = root.querySelector('.royal__dot.is-active');
        if (dot) dot.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
        Wd.refreshMissions(root);
      }
      AY.game.mark('king:' + C.kings[0].id, 5);

      root.addEventListener('click', function (e) {
        var f = e.target.closest('[data-flip]');
        if (f) {
          f.classList.add('is-flipped'); f.setAttribute('aria-pressed', 'true');
          AY.game.mark('kingship:' + f.dataset.flip, 10); Wd.refreshMissions(root); return;
        }
        var t = e.target.closest('[data-tabs="reform"] [data-tab]');
        if (t) {
          ui.$$('[data-tabs="reform"] .tab', root).forEach(function (b) { b.classList.toggle('is-active', b === t); b.setAttribute('aria-selected', b === t); });
          var st = root.querySelector('.reform-stage');
          st.innerHTML = orgChart(t.dataset.tab); st.firstChild.classList.add('enter-up');
          if (t.dataset.tab === 'after') { AY.game.mark('reform:compare', 15); Wd.refreshMissions(root); }
          return;
        }
        var r = e.target.closest('[data-ring]');
        if (r) {
          var ring = P.rings[+r.dataset.ring];
          ui.$$('.ring', root).forEach(function (x) { x.classList.toggle('is-active', x === r); });
          root.querySelector('.rings__info').innerHTML = '<h3>' + esc(ring.name) + '</h3><p>' + esc(ring.text) + '</p>';
          return;
        }
        var k = e.target.closest('[data-k]');
        if (k) { showKing(cur + (+k.dataset.k), +k.dataset.k); return; }
        var kd = e.target.closest('[data-kd]');
        if (kd) showKing(+kd.dataset.kd, +kd.dataset.kd >= cur ? 1 : -1);
      });

      var royal = root.querySelector('[data-royal]'), sx = null;
      royal.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') sx = e.clientX; });
      royal.addEventListener('pointerup', function (e) {
        if (sx == null) return;
        var dx = e.clientX - sx; sx = null;
        if (Math.abs(dx) > 50) showKing(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      });
      function onKey(e) {
        if (!royal.matches(':hover') && !royal.contains(document.activeElement)) return;
        if (e.key === 'ArrowRight') showKing(cur + 1, 1);
        if (e.key === 'ArrowLeft') showKing(cur - 1, -1);
      }
      document.addEventListener('keydown', onKey);
      Wd.bindQuizzes(root, Wd.bank(C.quizzes.politics), function () { Wd.refreshMissions(root); });
      return function () { document.removeEventListener('keydown', onKey); };
    }
  };
})(window.AY);
