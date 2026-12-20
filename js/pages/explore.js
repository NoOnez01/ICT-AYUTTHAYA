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
    var stopPlayer = null;
    var imgs = AY.MEDIA.places[id] || [];
    var svg = AY.art.scene(p.art, 'ภาพวาดสันนิษฐาน: ' + p.name);
    var arts = p.clip.map(function (s, i) { return AY.media.or([imgs[i]].concat(imgs), svg, { caption: false }); });
    ui.modal({
      title: '', size: 'lg', cls: 'place-modal',
      html:
        '<div class="place-pop">' +
          '<div class="place-pop__hero">' + AY.media.or(imgs, svg, { caption: false, eager: true }) +
            '<div class="place-pop__title"><small>' + esc(p.tag) + '</small><h2>' + esc(p.name) + '</h2></div></div>' +
          '<div class="place-pop__grid">' +
            '<div>' +
              Wd.voice('place-' + id) +
              '<h3>' + icon('scroll') + ' ประวัติ</h3>' + p.history.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') +
              '<h3>' + icon('star') + ' ความสำคัญ</h3><p>' + esc(p.importance) + '</p>' +
              Wd.verify(p.verify) + Wd.credit(imgs) +
            '</div>' +
            '<div>' +
              '<h3>' + icon('play') + ' คลิปสั้น</h3>' +
              Wd.storyPlayer({ id: p.id, art: svg, arts: arts, scenes: p.clip, video: p.video }) +
              '<h3>' + icon('help') + ' คำถามท้ายสถานที่</h3>' + Wd.quiz(q) +
            '</div>' +
          '</div>' +
        '</div>',
      onMount: function (api) {
        stopPlayer = Wd.bindPlayer(api.el, p.clip, function () { AY.game.mark('clip:' + id, 10); }, 'place-' + id);
        Wd.bindQuizzes(api.el, Wd.bank([q]));
        return function () { if (stopPlayer) stopPlayer(); };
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
        Wd.lessonHead('explore', 'นี่คือแผนที่จำลองกรุงศรีอยุธยา เกาะเมืองที่มีแม่น้ำสามสายล้อมรอบ กดป้ายสถานที่เพื่อเข้าไปสำรวจ ดูคลิป และตอบคำถาม') +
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
