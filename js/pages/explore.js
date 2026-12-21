/* =========================================================
   PAGE 3 (Flow 1): INTERACTIVE MAP — เดินสำรวจกรุงศรีอยุธยา
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets;

  function placeList() {
    var m = AY.store.get().marks;
    return '<ul class="place-list">' + C.places.map(function (p, i) {
      var seen = m['place:' + p.id], q = AY.store.get().quiz['place-' + p.id];
      return '<li><button class="place-item ' + (seen ? 'is-seen' : '') + '" data-place="' + p.id + '">' +
        '<span class="place-item__n">' + (i + 1) + '</span><span class="place-item__t"><b>' + esc(p.name) + '</b><small>' + esc(p.tag) + '</small></span>' +
        '<span class="place-item__s">' + (q && q.correct ? icon('check') : seen ? icon('eye') : icon('right')) + '</span></button></li>';
    }).join('') + '</ul>';
  }

  function openPlace(id, root) {
    var p = C.places.find(function (x) { return x.id === id; });
    AY.game.mark('place:' + id, 10);
    var q = Object.assign({ id: 'place-' + id }, p.quiz);
    var imgs = AY.MEDIA.places[id] || [];
    var svg = AY.art.scene(p.art, 'ภาพวาดสันนิษฐาน: ' + p.name);
    var arts = p.clip.map(function (s, i) { return AY.media.or([imgs[i]].concat(imgs), svg, { caption: false }); });
    var pics = imgs.filter(function (k, i) { return AY.media.has(k) && imgs.indexOf(k) === i; });
    var STEPS = [['eye', 'ภาพ'], ['scroll', 'ข้อมูล'], ['play', 'คลิปสั้น'], ['help', 'คำถาม']];
    function panel(i, html) { return '<section class="pstep__panel" data-panel="' + i + '" ' + (i ? 'hidden' : '') + '>' + html + '</section>'; }
    function picture(k) { return AY.media.or(k ? [k] : [], svg, { eager: true }); }
    ui.modal({
      size: 'lg', cls: 'place-modal',
      html:
        '<div class="place-pop">' +
          '<header class="place-pop__head"><small>' + esc(p.tag) + '</small><h2>' + esc(p.name) + '</h2></header>' +
          '<ol class="pstep">' + STEPS.map(function (s, i) {
            return '<li><button data-step="' + i + '" class="' + (i ? '' : 'is-active') + '">' + icon(s[0]) + s[1] + '</button></li>';
          }).join('') + '</ol>' +
          panel(0, '<div class="place-pop__pic">' + picture(pics[0]) + '</div>' +
            (pics.length > 1 ? '<div class="place-pop__thumbs">' + pics.map(function (k, i) {
              return '<button data-pic="' + k + '" class="' + (i ? '' : 'is-active') + '" aria-label="ภาพที่ ' + (i + 1) + '"><img src="' + esc(AY.media.info(k).src) + '" alt=""></button>';
            }).join('') + '</div>' : '')) +
          panel(1, Wd.voice('place-' + id) +
            '<h3 class="pop-h">' + icon('scroll') + 'ประวัติ</h3>' + p.history.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
            '<h3 class="pop-h">' + icon('star') + 'ความสำคัญ</h3><p>' + esc(p.importance) + '</p>' + Wd.verify(p.verify)) +
          panel(2, Wd.storyPlayer({ id: p.id, art: svg, arts: arts, scenes: p.clip, video: p.video })) +
          panel(3, Wd.quiz(q)) +
          '<div class="btnrow btnrow--between place-pop__nav"><button class="btn btn--ghost" data-move="-1" disabled>' + icon('left') + 'ย้อนกลับ</button>' +
            '<button class="btn btn--gold" data-move="1">ถัดไป: ข้อมูล' + icon('right') + '</button></div>' +
        '</div>',
      onMount: function (api) {
        var cur = 0;
        var stopPlayer = Wd.bindPlayer(api.el, p.clip, function () { AY.game.mark('clip:' + id, 10); }, 'place-' + id);
        function go(i) {
          if (cur === 2 && i !== 2) stopPlayer();
          var vid = api.el.querySelector('video'); if (vid && i !== 2) vid.pause();
          cur = i;
          ui.$$('[data-panel]', api.el).forEach(function (x) { x.hidden = +x.dataset.panel !== i; });
          ui.$$('[data-step]', api.el).forEach(function (b) { var n = +b.dataset.step; b.classList.toggle('is-active', n === i); b.classList.toggle('is-past', n < i); });
          api.el.querySelector('[data-move="-1"]').disabled = i === 0;
          api.el.querySelector('[data-move="1"]').innerHTML = i < 3 ? 'ถัดไป: ' + STEPS[i + 1][1] + icon('right') : icon('map') + 'กลับไปที่แผนที่';
          api.el.querySelector('.modal__panel').scrollTop = 0;
        }
        api.el.addEventListener('click', function (e) {
          var s = e.target.closest('[data-step]'), m = e.target.closest('[data-move]'), t = e.target.closest('[data-pic]');
          if (s) go(+s.dataset.step);
          if (m) { if (cur + (+m.dataset.move) > 3) api.close(); else go(cur + (+m.dataset.move)); }
          if (t) {
            api.el.querySelector('.place-pop__pic').innerHTML = picture(t.dataset.pic);
            ui.$$('[data-pic]', api.el).forEach(function (b) { b.classList.toggle('is-active', b === t); });
          }
        });
        Wd.bindQuizzes(api.el, Wd.bank([q]));
        return stopPlayer;
      },
      onClose: function () { refresh(root); }
    });
  }

  function refresh(root) {
    if (!root.isConnected) return;
    Wd.refreshMissions(root);
    var list = root.querySelector('.place-list');
    if (list) list.outerHTML = placeList();
    ui.$$('.hotspot', root).forEach(function (h) {
      if (AY.store.get().marks['place:' + h.dataset.place]) h.classList.add('is-visited');
    });
  }

  AY.pages.explore = {
    title: 'สำรวจอยุธยา',
    render: function () {
      return '<div class="page">' +
        Wd.lessonHead('explore', 'นี่คือแผนที่จำลองกรุงศรีอยุธยา เกาะเมืองที่มีแม่น้ำสามสายล้อมรอบ กดป้ายสถานที่แล้วสำรวจทีละขั้น: ภาพ ข้อมูล คลิปสั้น และคำถาม') +
        '<div class="explore">' +
          '<div class="explore__map card card--lacquer">' +
            '<div class="explore__mapwrap">' + AY.iso.render(C.places) + '</div>' +
            '<div class="explore__legend"><span><i class="lg lg--pin"></i>จุดสำรวจ</span><span><i class="lg lg--seen"></i>สำรวจแล้ว</span><span><i class="lg lg--water"></i>แม่น้ำและคลอง</span></div>' +
            '<p class="explore__note">แผนที่วาดเชิงสันนิษฐาน ตำแหน่งสถานที่วางตามภูมิศาสตร์จริงโดยประมาณ ไม่ได้ย่อตามมาตราส่วน</p>' +
            (AY.media.pick(AY.MEDIA.exploreMap) ? '<button class="btn btn--glass btn--sm" data-realmap>' + icon('scroll') + 'เปิดแผนที่จริงที่ชาวฝรั่งเศสสำรวจ พ.ศ. 2230</button>' : '') +
          '</div>' +
          '<div class="explore__side">' +
            Wd.missions('explore') +
            '<div class="card"><h2 class="card__title">' + icon('map') + ' สถานที่ให้สำรวจ</h2>' + placeList() + '</div>' +
            Wd.think('ทำไมสถานที่สำคัญหลายแห่งจึงตั้งอยู่ริมแม่น้ำ? ลองสังเกตจากแผนที่') +
          '</div>' +
        '</div>' +
        Wd.lessonFoot('explore') +
      '</div>';
    },
    mount: function (root) {
      root.addEventListener('click', function (e) {
        if (e.target.closest('[data-realmap]')) { Wd.realMap(AY.MEDIA.exploreMap, 'แผนที่กรุงศรีอยุธยาจากการสำรวจของชาวฝรั่งเศส'); return; }
        var b = e.target.closest('[data-place]');
        if (b) openPlace(b.dataset.place, root);
      });
      root.addEventListener('keydown', function (e) {
        var h = e.target.closest('.hotspot');
        if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPlace(h.dataset.place, root); }
      });
      var off = AY.store.subscribe(function (s, why) { if (why === 'lesson') refresh(root); });
      return off;
    }
  };
})(window.AY);
