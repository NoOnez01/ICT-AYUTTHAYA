/* =========================================================
   LEARN — เว็บเรียนรู้แบบเปิดเข้าได้ทันที (learn.html)
   หน้าแรกเป็นแผนที่กรุงศรีอยุธยา เลือกเรียน 5 หัวข้อได้อิสระ
   ไม่มีการเข้าสู่ระบบ ไม่ล็อกบท ไม่เก็บคะแนน
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, W = AY.widgets;
  var TOPICS = W.TOPICS;
  var SCENE = { politics: 'reform', society: 'society', economy: 'trade', foreign: 'ships', arts: 'chaiwat' };

  /* แผนที่หน้าแรกใช้ภาพวาดจริง: กรุงศรีอยุธยามุมสูง โดย Johannes Vingboons ราว พ.ศ. 2205 (CC0)
     ครอปเฉพาะตัวเมือง (ภาพเต็ม 2000x1380 ใช้ช่วงล่าง y 600–1380 = 2000x780)
     ตำแหน่งจุด [ซ้าย%, บน%] เทียบกับภาพที่ครอปแล้ว วางโดยประมาณ ไม่ใช่พิกัดทางประวัติศาสตร์ */
  var REAL = AY.media.has('hero');
  var SPOTS = {
    politics: [16.5, 19],   // หมู่พระราชวังและวัดหลวงด้านซ้ายของภาพ
    society: [45, 40],      // ย่านบ้านเรือนกลางเกาะเมือง
    economy: [64, 63],      // โกดังและท่าเรือริมแม่น้ำ
    foreign: [24, 84],      // ฝั่งใต้ของแม่น้ำ ที่ตั้งชุมชนชาวต่างชาติ
    arts: [76, 29]          // หมู่วัดและเจดีย์ด้านขวาของภาพ
  };
  var HERO = ['chaiwat_drone', 'chaiwat', 'hero'];
  function mapArt() {
    if (!REAL) return AY.art.ancientMap();
    return '<div class="lx-map__crop"><img class="lx-map__img" src="' + esc(AY.IMG.hero.src) + '" alt="' + esc(AY.IMG.hero.caption) + '" width="2000" height="1380" decoding="async"></div>';
  }

  function lesson(id) { return C.lessons.find(function (l) { return l.id === id; }); }
  function spot(id) { return C.homeHotspots.find(function (h) { return h.id === id; }); }
  function current() { return AY.router.current().name; }

  /* ---------------- แถบด้านบน ---------------- */
  function topbar() {
    var s = AY.store.get(), cur = current(), k = TOPICS.indexOf(cur);
    var where = k >= 0 ? 'หัวข้อที่ ' + (k + 1) + ' · ' + lesson(cur).title : 'แผนที่กรุงศรีอยุธยา';
    return '<div class="topbar__in">' +
      '<a class="brand" href="#/home" aria-label="AYUTTHAYA หน้าแรก">' +
        '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l2.4 6h-4.8z" fill="#E6C77E"/><path d="M14.5 11h11l1.6 6h-14.2z" fill="#C9A24E"/><path d="M11 19h18l2 18H9z" fill="#C9A24E"/><path d="M17 37v-8a3 3 0 016 0v8" fill="#22140D"/></svg>' +
        '<span class="brand__t"><b>AYUTTHAYA</b><small>สื่อการเรียนรู้ประวัติศาสตร์ ม.2</small></span></a>' +
      '<p class="topbar__where">' + esc(where) + '</p>' +
      '<div class="topbar__tools">' +
        (k >= 0 ? '<a class="chip-stat chip-acc" href="#/home">' + icon('map') + '<b>แผนที่</b></a>' : '') +
        '<button class="iconbtn" data-shell="sound" aria-pressed="' + s.settings.sound + '" aria-label="' + (s.settings.sound ? 'ปิดเสียง' : 'เปิดเสียง') + '" title="' + (s.settings.sound ? 'ปิดเสียง' : 'เปิดเสียง') + '">' + icon(s.settings.sound ? 'sound' : 'mute') + '</button>' +
        '<button class="iconbtn ' + (s.settings.music ? 'is-on' : '') + '" data-shell="music" aria-pressed="' + s.settings.music + '" aria-label="ดนตรีบรรยากาศ" title="ดนตรีบรรยากาศ">' + icon('music') + '</button>' +
        '<button class="iconbtn iconbtn--menu" data-shell="menu" aria-label="เมนูหัวข้อ" aria-expanded="false">' + icon('menu') + '<span class="hide-sm">หัวข้อ</span></button>' +
      '</div></div>';
  }

  function drawer() {
    var cur = current();
    return '<div class="drawer__head"><h2>เลือกหัวข้อ</h2><button class="iconbtn" data-shell="close" aria-label="ปิดเมนู">' + icon('close') + '</button></div>' +
      '<ol class="drawer__list"><li><a href="#/home" class="' + (cur === 'home' ? 'is-current' : '') + '"><span class="drawer__ic">' + icon('map') + '</span><span class="drawer__t"><b>แผนที่กรุงศรีอยุธยา</b><small>หน้าแรก</small></span></a></li>' +
      TOPICS.map(function (id, i) {
        var l = lesson(id);
        return '<li><a href="#/' + id + '" class="' + (id === cur ? 'is-current' : '') + '"><span class="drawer__ic">' + icon(l.icon) + '</span>' +
          '<span class="drawer__t"><b>' + (i + 1) + '. ' + esc(l.title) + '</b><small>' + esc(l.tag) + '</small></span></a></li>';
      }).join('') + '</ol>';
  }

  function paintShell() {
    document.getElementById('topbar').innerHTML = topbar();
    var d = document.getElementById('drawer');
    if (d.classList.contains('is-open')) d.innerHTML = drawer();
  }

  function openDrawer(open) {
    var d = document.getElementById('drawer'), sc = document.getElementById('drawerScrim');
    if (open) d.innerHTML = drawer();
    d.classList.toggle('is-open', open);
    d.setAttribute('aria-hidden', String(!open));
    sc.hidden = !open;
    var mb = document.querySelector('[data-shell="menu"]'); if (mb) mb.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(function () { var f = d.querySelector('.is-current') || d.querySelector('a'); if (f) f.focus(); }, 50);
  }

  /* ---------------- หน้าแรก: แผนที่ ---------------- */
  AY.pages.home = {
    title: 'แผนที่กรุงศรีอยุธยา',
    render: function () {
      return '' +
        '<section class="hero lx-hero">' +
          '<div class="hero__art">' + AY.media.or(HERO, AY.art.panorama(), { cls: 'hero__photo lx-hero__photo', caption: false, eager: true }) + '</div>' +
          '<div class="hero__veil"></div>' +
          '<div class="hero__content">' +
            '<h1 class="hero__title"><span class="hero__en">AYUTTHAYA</span>' +
              '<span class="hero__kicker lx-hero__kicker">สื่อการเรียนรู้วิชาประวัติศาสตร์ มัธยมศึกษาปีที่ 2</span>' +
              '<span class="hero__th">เรื่อง อยุธยา</span></h1>' +
            '<p class="lx-hero__by">โดย อ.กนกวรรณ มังฆะรัตน์<br>โรงเรียนปรินส์รอยแยลส์วิทยาลัย</p>' +
            '<button class="btn btn--gold btn--lg" data-act="map">' + icon('map') + 'เริ่มสำรวจแผนที่</button>' +
          '</div>' +
          (AY.media.pick(HERO) ? '<p class="hero__credit">' + esc(AY.IMG[AY.media.pick(HERO)].caption) + '<br>' + esc(AY.media.credit(AY.media.pick(HERO))) + '</p>' : '') +
        '</section>' +

        '<section class="page lx-map" id="map">' +
          W.section('แผนที่กรุงศรีอยุธยา: เลือกจุดที่อยากเรียน', 'กดจุดสีทองบนแผนที่ แต่ละจุดมีเนื้อหา ภาพ คลิปสั้น และกิจกรรมให้ลองทำ เรียนหัวข้อไหนก่อนก็ได้') +
          '<div class="home-map__frame lx-map__frame">' + mapArt() +
            C.homeHotspots.map(function (h) {
              var p = REAL ? SPOTS[h.id] : [h.x, h.y];
              return '<button class="map-spot" style="left:' + p[0] + '%;top:' + p[1] + '%" data-spot="' + h.id + '" aria-label="จุดสำรวจ: ' + esc(h.label) + '">' +
                '<span class="map-spot__dot">' + icon(lesson(h.id).icon) + '</span><span class="map-spot__label">' + esc(h.label) + '</span></button>';
            }).join('') +
          '</div>' +
          (REAL ? '<p class="lx-map__note">' + esc(AY.IMG.hero.caption) + ' · ' + esc(AY.media.credit('hero')) +
            '<br>ภาพวาดมองจากทิศใต้ (ทิศเหนืออยู่ด้านบนของภาพ) ตำแหน่งของจุดบนภาพเป็นตำแหน่งโดยประมาณเพื่อช่วยในการเรียน</p>' : '') +
          (AY.media.pick(AY.MEDIA.homeMap) ? '<div class="btnrow btnrow--center"><button class="btn btn--ghost" data-act="realmap">' + icon('scroll') + 'เทียบกับแผนที่จริงที่ชาวฝรั่งเศสวาดในสมัยอยุธยา</button></div>' : '') +
        '</section>' +

        '<section class="page">' + W.section('5 หัวข้อที่เรียนได้', 'กดการ์ดเพื่อเข้าบทเรียนได้ทันที') +
          '<ol class="lx-cards">' + TOPICS.map(function (id, i) {
            var l = lesson(id), h = spot(id);
            return '<li><a class="lx-card" href="#/' + id + '">' +
              '<span class="lx-card__art">' + AY.media.or(AY.MEDIA.homeSpots[id], AY.art.scene(SCENE[id], h.label), { caption: false }) + '</span>' +
              '<span class="lx-card__b"><small>' + icon(l.icon) + 'หัวข้อที่ ' + (i + 1) + ' · ' + esc(l.tag) + '</small><b>' + esc(l.title) + '</b><span>' + esc(h.ask) + '</span></span></a></li>';
          }).join('') + '</ol></section>' +

        '<footer class="lx-foot"><p><b>สื่อการเรียนรู้วิชาประวัติศาสตร์ มัธยมศึกษาปีที่ 2 เรื่อง อยุธยา</b></p>' +
          '<p>โดย อ.กนกวรรณ มังฆะรัตน์ · โรงเรียนปรินส์รอยแยลส์วิทยาลัย</p>' +
          '<p class="muted small">ภาพจริงจาก Wikimedia Commons และแหล่งอ้างอิงตามที่ระบุใต้ภาพ ภาพวาดประกอบเป็นภาพเชิงสันนิษฐาน</p></footer>';
    },
    mount: function (root) {
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act],[data-spot]');
        if (!b) return;
        if (b.dataset.act === 'map') { root.querySelector('#map').scrollIntoView({ behavior: ui.reducedMotion() ? 'auto' : 'smooth' }); }
        if (b.dataset.act === 'realmap') W.realMap(AY.MEDIA.homeMap, 'แผนที่กรุงศรีอยุธยาสมัยอยุธยา');
        if (b.dataset.spot) openSpot(b.dataset.spot);
      });
    }
  };

  /* หน้าต่างตัวอย่างของแต่ละจุด: เนื้อหาย่อ คลิปสั้น Timeline แล้วเข้าบทเรียนได้ทันที */
  function openSpot(id) {
    var h = spot(id), l = lesson(id), t = C.homeTopics[id], k = TOPICS.indexOf(id);
    var svg = AY.art.scene(SCENE[id], h.label);
    var arts = t.clip.map(function (c) { return AY.media.or([c.img, c.alt], svg, { caption: false }); });
    ui.modal({
      title: h.label, size: 'lg',
      html: '<div class="spot-pop">' +
        '<div class="spot-pop__grid">' +
          '<div><div class="spot-pop__art">' + AY.media.or(AY.MEDIA.homeSpots[id], svg, { eager: true }) + '</div>' +
            '<h3 class="pop-h">' + icon('book') + 'เนื้อหา</h3><p>' + esc(h.teaser) + '</p>' +
            '<ul class="dots">' + t.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h3 class="pop-h">' + icon('play') + 'คลิปสั้น</h3>' +
            W.storyPlayer({ id: 'home-' + id, art: svg, arts: arts, scenes: t.clip, video: t.video }) +
            '<h3 class="pop-h">' + icon('clock') + 'Timeline</h3><ol class="mini-tl">' + t.line.map(function (r) {
              return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ol></div>' +
        '</div>' +
        W.think(h.ask) +
        '<div class="spot-pop__meta"><span>' + icon(l.icon) + ' หัวข้อที่ ' + (k + 1) + ' · ' + esc(l.tag) + '</span></div>' +
        '<div class="btnrow btnrow--end"><a class="btn btn--gold" href="#/' + id + '" data-close>' + icon('book') + 'เข้าสู่บทเรียนและกิจกรรม</a></div>' +
        '</div>',
      onMount: function (api) { return W.bindPlayer(api.el, t.clip); }
    });
  }

  /* ---------------- ประตูเปิดเข้าอาณาจักร ---------------- */
  function introGate() {
    var seen = false;
    try { seen = sessionStorage.getItem('ay-gate') === '1'; } catch (e) { /* ignore */ }
    if (seen || ui.reducedMotion() || current() !== 'home') return;
    var root = document.getElementById('introRoot');
    var door = function (side) {
      return '<div class="gate__door gate__door--' + side + '"><svg viewBox="0 0 300 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
        '<rect width="300" height="700" fill="#22140D"/><rect x="18" y="18" width="264" height="664" fill="none" stroke="#C9A24E" stroke-width="4"/>' +
        '<rect x="34" y="34" width="232" height="632" fill="none" stroke="#9C7A32" stroke-width="1.5"/>' +
        '<path d="M150 80 L180 140 L150 125 L120 140Z M150 160 C200 200 220 260 150 300 C80 260 100 200 150 160Z" fill="none" stroke="#D9B661" stroke-width="3"/>' +
        '<path d="M150 330 L150 610 M90 380 q60 -40 120 0 M90 450 q60 -40 120 0 M90 520 q60 -40 120 0" stroke="#D9B661" stroke-width="3" fill="none"/>' +
        '<circle cx="150" cy="300" r="10" fill="#C9A24E"/>' +
        '<circle cx="' + (side === 'l' ? 278 : 22) + '" cy="360" r="12" fill="#C9A24E"/></svg></div>';
    };
    root.innerHTML = '<div class="gate" role="dialog" aria-label="ประตูสู่อาณาจักรอยุธยา">' + door('l') + door('r') +
      '<div class="gate__center"><h1>AYUTTHAYA</h1><p class="gate__k">สื่อการเรียนรู้วิชาประวัติศาสตร์ ม.2</p><p class="gate__th">เรื่อง อยุธยา</p><p class="gate__by">โดย อ.กนกวรรณ มังฆะรัตน์ · โรงเรียนปรินส์รอยแยลส์วิทยาลัย</p>' +
      '<button class="btn btn--gold btn--lg" data-gate>' + icon('compass') + 'เปิดประตู</button><button class="gate__skip" data-gate-skip>ข้าม</button></div></div>';
    var g = root.querySelector('.gate');
    function open(skip) {
      try { sessionStorage.setItem('ay-gate', '1'); } catch (e) { /* ignore */ }
      if (skip) { root.innerHTML = ''; return; }
      AY.audio.play('gate');
      AY.audio.resumeMusicIfWanted();
      g.classList.add('is-open');
      setTimeout(function () { root.innerHTML = ''; }, 1900);
    }
    root.querySelector('[data-gate]').addEventListener('click', function () { open(false); });
    root.querySelector('[data-gate-skip]').addEventListener('click', function () { open(true); });
    setTimeout(function () { var b = root.querySelector('[data-gate]'); if (b) b.focus(); }, 60);
  }

  /* ---------------- init ---------------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-shell]');
    if (b) {
      var a = b.dataset.shell;
      if (a === 'menu') openDrawer(!document.getElementById('drawer').classList.contains('is-open'));
      if (a === 'close') openDrawer(false);
      if (a === 'sound') { var on = !AY.store.get().settings.sound; AY.audio.setSound(on); if (on) AY.audio.play('tap'); ui.toast(icon(on ? 'sound' : 'mute') + (on ? ' เปิดเสียงแล้ว' : ' ปิดเสียงแล้ว'), 'info', 1400); }
      if (a === 'music') { var m = !AY.store.get().settings.music; AY.audio.setMusic(m); if (m && !AY.store.get().settings.sound) ui.toast('เปิดเสียงประกอบก่อน จึงจะได้ยินดนตรี', 'info'); }
      return;
    }
    if (e.target.closest('#drawer a')) openDrawer(false);
    var btn = e.target.closest('button, a.btn, .chip-stat');
    if (btn && !btn.closest('.quiz') && !btn.closest('[data-pl]')) AY.audio.play('tap');
  });
  document.getElementById('drawerScrim').addEventListener('click', function () { openDrawer(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.getElementById('drawer').classList.contains('is-open')) openDrawer(false);
  });

  var paintTimer = null;
  AY.store.subscribe(function (s, reason) { if (reason === 'settings') { clearTimeout(paintTimer); paintTimer = setTimeout(paintShell, 40); } });
  AY.bus.on('route', paintShell);
  document.addEventListener('pointerdown', function once() { AY.audio.resumeMusicIfWanted(); document.removeEventListener('pointerdown', once); });

  // เว็บนี้มีเฉพาะหน้าแผนที่และ 5 หัวข้อ เส้นทางอื่นจะกลับไปหน้าแรก
  Object.keys(AY.pages).forEach(function (k) { if (k !== 'home' && TOPICS.indexOf(k) < 0 && k.charAt(0) !== '_') delete AY.pages[k]; });

  AY.router.start();
  paintShell();
  introGate();
})(window.AY);
