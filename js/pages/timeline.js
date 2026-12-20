/* =========================================================
   PAGE 1 (Flow 2): TIMELINE — อยุธยา 417 ปี
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets;
  var START = 1893, END = 2310;

  function track(active) {
    var m = AY.store.get().marks;
    return '<div class="tl" data-tl>' +
      '<button class="tl__arrow tl__arrow--l iconbtn" data-dir="-1" aria-label="เหตุการณ์ก่อนหน้า">' + icon('left') + '</button>' +
      '<div class="tl__viewport" tabindex="0" aria-label="เส้นเวลา ลากซ้ายขวาเพื่อเลื่อน">' +
        '<div class="tl__rail">' +
          '<div class="tl__eras"><span class="era era--1">อยุธยาตอนต้น</span><span class="era era--2">อยุธยาตอนกลาง</span><span class="era era--3">อยุธยาตอนปลาย</span></div>' +
          '<div class="tl__line"></div>' +
          C.timeline.map(function (ev, i) {
            return '<button class="tl__node ' + (i === active ? 'is-active' : '') + (m['tl:' + ev.id] ? ' is-seen' : '') + '" data-ev="' + i + '" aria-label="' + esc(ev.year + ' ' + ev.title) + '">' +
              '<span class="tl__year">' + esc(ev.year) + '</span><span class="tl__dot"></span><span class="tl__title">' + esc(ev.title) + '</span></button>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<button class="tl__arrow tl__arrow--r iconbtn" data-dir="1" aria-label="เหตุการณ์ถัดไป">' + icon('right') + '</button>' +
    '</div>';
  }

  function detail(i) {
    var ev = C.timeline[i];
    var pct = Math.round((ev.yearNum - START) / (END - START) * 100);
    return '<article class="tl-detail" data-detail="' + i + '">' +
      '<div class="tl-detail__art">' + AY.media.or(AY.MEDIA.timeline[ev.id], AY.art.scene(ev.art, 'ภาพประกอบเชิงสันนิษฐาน: ' + ev.title), { eager: true }) + '<span class="tl-detail__era">สมัย' + esc(ev.era) + '</span></div>' +
      '<div class="tl-detail__body">' +
        '<p class="tl-detail__year">' + esc(ev.year) + '</p>' +
        '<h2>' + esc(ev.title) + '</h2>' +
        Wd.voice('tl-' + ev.id) +
        '<p class="tl-detail__sum">' + esc(ev.summary) + '</p>' +
        '<ul class="dots">' + ev.detail.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('') + '</ul>' +
        '<div class="people"><span class="people__h">' + icon('users') + ' บุคคลที่เกี่ยวข้อง</span>' + ev.people.map(function (p) { return '<span class="chip">' + esc(p) + '</span>'; }).join('') + '</div>' +
        Wd.verify(ev.verify) +
        Wd.think(ev.think) +
        '<div class="tl-detail__progress"><span>พ.ศ. ' + START + '</span><div class="bar bar--thin"><span style="width:' + pct + '%"></span></div><span>พ.ศ. ' + END + '</span></div>' +
        '<div class="btnrow">' +
          '<button class="btn btn--ghost" data-dir="-1" ' + (i === 0 ? 'disabled' : '') + '>' + icon('left') + 'ก่อนหน้า</button>' +
          '<span class="tl-detail__count">' + (i + 1) + ' / ' + C.timeline.length + '</span>' +
          '<button class="btn btn--gold" data-dir="1" ' + (i === C.timeline.length - 1 ? 'disabled' : '') + '>ถัดไป' + icon('right') + '</button>' +
        '</div>' +
      '</div></article>';
  }

  AY.pages.timeline = {
    title: 'เส้นเวลา อยุธยา 417 ปี',
    render: function (q) {
      var i = Math.max(0, Math.min(C.timeline.length - 1, +(q.event || 0)));
      return '<div class="page">' +
        Wd.lessonHead('timeline', 'ลากเส้นเวลาไปซ้ายหรือขวา แล้วกดแต่ละเหตุการณ์เพื่อดูรายละเอียด สังเกตว่าแต่ละเหตุการณ์ส่งผลต่อเหตุการณ์ต่อไปอย่างไร') +
        '<div class="tl-wrap card card--lacquer">' + track(i) + '</div>' +
        '<div class="tl-grid">' +
          '<div class="tl-stage" aria-live="polite">' + detail(i) + '</div>' +
          '<div class="tl-side">' + Wd.missions('timeline') + '</div>' +
        '</div>' +
        '<section class="checkpoint card">' + Wd.section('จุดตรวจความเข้าใจ', 'ตอบให้ถูกครบ 3 ข้อเพื่อผ่านภารกิจ ตอบผิดได้ ระบบจะให้คำใบ้และให้ลองใหม่') +
          '<div class="quiz-list">' + C.quizzes.timeline.map(function (q, n) { return Wd.quiz(q, n + 1); }).join('') + '</div></section>' +
        Wd.lessonFoot('timeline') +
      '</div>';
    },
    mount: function (root, q) {
      var cur = Math.max(0, Math.min(C.timeline.length - 1, +(q.event || 0)));
      var vp = root.querySelector('.tl__viewport'), stage = root.querySelector('.tl-stage');

      function select(i, fromUser) {
        if (i < 0 || i >= C.timeline.length) return;
        var dir = i > cur ? 1 : -1;
        cur = i;
        AY.game.mark('tl:' + C.timeline[i].id, 5);
        ui.$$('.tl__node', root).forEach(function (n, j) {
          n.classList.toggle('is-active', j === i);
          if (AY.store.get().marks['tl:' + C.timeline[j].id]) n.classList.add('is-seen');
        });
        var node = root.querySelector('.tl__node[data-ev="' + i + '"]');
        if (node) vp.scrollTo({ left: node.offsetLeft - vp.clientWidth / 2 + node.offsetWidth / 2, behavior: ui.reducedMotion() ? 'auto' : 'smooth' });
        if (fromUser) {
          stage.innerHTML = detail(i);
          var art = stage.firstChild;
          art.classList.add(dir > 0 ? 'enter-r' : 'enter-l');
          AY.audio.play('page');
        }
        Wd.refreshMissions(root);
      }

      // ลากเพื่อเลื่อน (pointer drag)
      var dragging = false, sx = 0, sl = 0, moved = 0;
      vp.addEventListener('pointerdown', function (e) { dragging = true; moved = 0; sx = e.clientX; sl = vp.scrollLeft; vp.classList.add('is-drag'); });
      function onMove(e) { if (!dragging) return; moved = Math.abs(e.clientX - sx); vp.scrollLeft = sl - (e.clientX - sx); }
      function onUp() { dragging = false; vp.classList.remove('is-drag'); }
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);

      root.addEventListener('click', function (e) {
        var n = e.target.closest('.tl__node');
        if (n) { if (moved > 6) return; select(+n.dataset.ev, true); return; }
        var d = e.target.closest('[data-dir]');
        if (d && !d.disabled) select(cur + (+d.dataset.dir), true);
      });
      vp.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); select(cur + 1, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(cur - 1, true); }
      });
      Wd.bindQuizzes(root, Wd.bank(C.quizzes.timeline), function () { Wd.refreshMissions(root); });
      select(cur, false);
      return function () { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); };
    }
  };
})(window.AY);
