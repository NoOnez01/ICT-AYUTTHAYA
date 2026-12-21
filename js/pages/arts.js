/* =========================================================
   PAGE 7 (Flow 7): VIRTUAL MUSEUM — ศิลปะและวัฒนธรรมอยุธยา
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets;

  function roomIndex(id) { return C.museumCats.findIndex(function (c) { return c.id === id; }); }

  function floorplan(active) {
    var m = AY.store.get().marks;
    return '<nav class="floor" aria-label="ผังห้องจัดแสดง">' + C.museumCats.map(function (c, i) {
      var items = C.exhibits.filter(function (e) { return e.cat === c.id; });
      var seen = items.filter(function (e) { return m['exhibit:' + e.id]; }).length;
      return '<button class="floor__room ' + (c.id === active ? 'is-here' : '') + (seen === items.length ? ' is-done' : '') + '" data-room="' + c.id + '">' +
        '<span class="floor__n">ห้อง ' + (i + 1) + '</span><b>' + esc(c.name) + '</b><small>' + seen + '/' + items.length + '</small></button>';
    }).join('') + '</nav>';
  }

  function room(id) {
    var cat = C.museumCats[roomIndex(id)], items = C.exhibits.filter(function (e) { return e.cat === id; });
    var m = AY.store.get().marks, i = roomIndex(id);
    return '<div class="room enter-r" data-room-view="' + id + '">' +
      '<div class="room__sign"><span>ห้องที่ ' + (i + 1) + '</span><h3>' + esc(cat.name) + '</h3></div>' +
      '<div class="room__wall">' + items.map(function (e) {
        return '<figure class="exhibit ' + (m['exhibit:' + e.id] ? 'is-seen' : '') + '">' +
          '<span class="exhibit__light" aria-hidden="true"></span>' +
          '<button class="exhibit__frame" data-exhibit="' + e.id + '" aria-label="ดูรายละเอียด ' + esc(e.name) + '">' +
            AY.media.or(AY.MEDIA.exhibits[e.id], AY.art.portrait(e.art, {}, e.name), { caption: false }) +
            '<span class="exhibit__zoom">' + icon('search') + ' ดูรายละเอียด</span></button>' +
          '<figcaption class="exhibit__plaque"><b>' + esc(e.name) + '</b><small>' + esc(e.period) + '</small>' + (m['exhibit:' + e.id] ? '<em>' + icon('check') + ' ชมแล้ว</em>' : '') + '</figcaption></figure>';
      }).join('') + '</div>' +
      '<div class="room__floor" aria-hidden="true"></div>' +
      '<div class="room__walk">' +
        '<button class="btn btn--glass" data-walk="-1" ' + (i === 0 ? 'disabled' : '') + '>' + icon('left') + (i > 0 ? 'ห้อง' + esc(C.museumCats[i - 1].name) : 'ทางเข้า') + '</button>' +
        '<button class="btn btn--glass" data-walk="1" ' + (i === C.museumCats.length - 1 ? 'disabled' : '') + '>' + (i < C.museumCats.length - 1 ? 'ห้อง' + esc(C.museumCats[i + 1].name) : 'ทางออก') + icon('right') + '</button>' +
      '</div></div>';
  }

  function openExhibit(id, root) {
    var e = C.exhibits.find(function (x) { return x.id === id; });
    AY.game.mark('exhibit:' + id, 10);
    var views = [{ id: 'img', name: 'ภาพ / ซูม', icon: 'zoomin' }];
    views.push({ id: '3d', name: e.shape || e.model ? 'หมุนโมเดล 3D' : 'หมุนแผ่นจัดแสดง', icon: 'cube' });
    if (e.ruin) views.push({ id: 'ba', name: 'ก่อน–หลัง', icon: 'compare' });
    var cleanupTT = null;

    var imgs = AY.MEDIA.exhibits[e.id], hasPhoto = !!AY.media.pick(imgs);
    function viewHtml(v) {
      if (v === 'img') return Wd.zoomer(AY.media.or(imgs, AY.art.portrait(e.art, {}, e.name), { caption: false, fit: 'contain', eager: true }));
      if (v === '3d') {
        if (e.model) return '<model-viewer src="' + esc(e.model) + '" camera-controls auto-rotate style="width:100%;height:360px" alt="' + esc(e.name) + '"></model-viewer>';
        return e.shape ? Wd.model3d(e.name) : Wd.panel3d(AY.media.or(imgs, AY.art.portrait(e.art, {}, e.name), { caption: false, eager: true }), e);
      }
      if (v === 'ba') return Wd.beforeAfter(AY.art.portrait(e.art, {}, 'อดีต'), AY.media.or(imgs, AY.art.portrait(e.art, { ruin: true }, 'ปัจจุบัน'), { caption: false }), hasPhoto);
      return '';
    }

    ui.modal({
      title: e.name, size: 'xl', cls: 'exhibit-modal',
      html: '<div class="ex-pop">' +
        '<div class="ex-pop__view">' + Wd.tabs('exview', views, 'img') + '<div class="ex-pop__stage">' + viewHtml('img') + '</div></div>' +
        '<div class="ex-pop__info">' +
          '<p class="ex-pop__meta">' + icon('temple') + esc(C.museumCats[roomIndex(e.cat)].name) + ' · ' + esc(e.period) + '</p>' +
          Wd.voice('exhibit-' + e.id) +
          '<h3>' + icon('scroll') + 'ประวัติ</h3><p>' + esc(e.history) + '</p>' +
          '<h3>' + icon('star') + 'ความสำคัญ</h3><p>' + esc(e.meaning) + '</p>' +
          (e.restore ? '<h3>' + icon('reset') + 'การอนุรักษ์และบูรณะ</h3><p>' + esc(e.restore) + '</p>' : '') +
          Wd.verify(e.verify) +
          Wd.credit(imgs) +
          '<p class="muted small">' + (e.shape ? 'โมเดล 3 มิติเป็นแบบจำลองเชิงสันนิษฐาน สัดส่วนโดยประมาณ' : hasPhoto ? 'ภาพถ่ายและภาพร่วมสมัยจาก Wikimedia Commons' : 'ภาพเป็นภาพวาดประกอบเพื่อการเรียนรู้') + ' · ชมของจริงได้ที่อุทยานประวัติศาสตร์พระนครศรีอยุธยาและพิพิธภัณฑสถานแห่งชาติ</p>' +
        '</div></div>',
      onMount: function (api) {
        Wd.bindZoomer(api.el);
        api.el.addEventListener('click', function (ev) {
          var t = ev.target.closest('[data-tabs="exview"] [data-tab]');
          if (!t) return;
          if (cleanupTT) { cleanupTT(); cleanupTT = null; }
          ui.$$('[data-tabs="exview"] .tab', api.el).forEach(function (b) { b.classList.toggle('is-active', b === t); b.setAttribute('aria-selected', b === t); });
          var st = api.el.querySelector('.ex-pop__stage');
          st.innerHTML = viewHtml(t.dataset.tab);
          if (t.dataset.tab === 'img') Wd.bindZoomer(api.el);
          if (t.dataset.tab === '3d') {
            if (e.model && !window.customElements.get('model-viewer')) {
              var sc = document.createElement('script'); sc.type = 'module';
              sc.src = 'https://unpkg.com/@google/model-viewer@3.5.0/dist/model-viewer.min.js';
              document.head.appendChild(sc);
            }
            if (!e.model) cleanupTT = e.shape ? Wd.bindModel3d(api.el, e.shape) : Wd.bindPanel3d(api.el);
          }
          if (t.dataset.tab === 'ba') Wd.bindBeforeAfter(api.el);
        });
        return function () { if (cleanupTT) cleanupTT(); };
      },
      onClose: function () { refresh(root); }
    });
  }

  var currentRoom = 'arch';
  function refresh(root) {
    if (!root.isConnected) return;
    root.querySelector('.floor').outerHTML = floorplan(currentRoom);
    var rv = root.querySelector('[data-room-view]');
    rv.outerHTML = room(currentRoom);
    root.querySelector('[data-room-view]').classList.remove('enter-r');
    Wd.refreshMissions(root);
  }

  AY.pages.arts = {
    title: 'ศิลปะและวัฒนธรรม',
    render: function () {
      currentRoom = 'arch';
      return '<div class="page">' +
        Wd.lessonHead('arts', 'ยินดีต้อนรับสู่พิพิธภัณฑ์เสมือนจริง เดินชมทีละห้อง กดกรอบภาพเพื่อซูม หมุนโมเดล และเปรียบเทียบสภาพในอดีตกับปัจจุบัน') +
        '<section class="museum">' +
          '<div class="museum__entrance"><span>' + icon('temple') + ' พิพิธภัณฑ์ศิลปะและวัฒนธรรมอยุธยา</span><span class="muted">6 ห้องจัดแสดง · ' + C.exhibits.length + ' ชิ้น</span></div>' +
          floorplan(currentRoom) +
          '<div class="museum__hall">' + room(currentRoom) + '</div>' +
        '</section>' +
        '<div class="two-col">' +
          '<section class="checkpoint card">' + Wd.section('จุดตรวจความเข้าใจ', 'ศิลปะเป็นหลักฐานที่บอกเรื่องความเชื่อและการติดต่อกับวัฒนธรรมอื่น') +
            '<div class="quiz-list">' + C.quizzes.arts.map(function (q, n) { return Wd.quiz(q, n + 1); }).join('') + '</div></section>' +
          '<div class="side-sticky">' + Wd.missions('arts') + Wd.think('ถ้าศิลปะอยุธยาไม่ได้รับอิทธิพลจากเขมรและลังกาเลย นักเรียนคิดว่าวัดในอยุธยาจะมีหน้าตาอย่างไร?') + '</div>' +
        '</div>' +
        Wd.lessonFoot('arts') +
      '</div>';
    },
    mount: function (root) {
      function go(id) {
        currentRoom = id;
        root.querySelector('.floor').outerHTML = floorplan(id);
        root.querySelector('.museum__hall').innerHTML = room(id);
        AY.audio.play('page');
      }
      root.addEventListener('click', function (e) {
        var r = e.target.closest('[data-room]');
        if (r) { go(r.dataset.room); return; }
        var w = e.target.closest('[data-walk]');
        if (w && !w.disabled) { var i = roomIndex(currentRoom) + (+w.dataset.walk); if (C.museumCats[i]) go(C.museumCats[i].id); return; }
        var ex = e.target.closest('[data-exhibit]');
        if (ex) openExhibit(ex.dataset.exhibit, root);
      });
      Wd.bindQuizzes(root, Wd.bank(C.quizzes.arts), function () { Wd.refreshMissions(root); });
    }
  };
})(window.AY);
