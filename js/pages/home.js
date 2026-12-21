/* =========================================================
   PAGE 0: HOME — ยินดีต้อนรับสู่อาณาจักรอยุธยา
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, A = AY.art._p;

  /* แผนที่โบราณมุมสูงของกรุงศรีอยุธยา (1000 x 620) */
  function ancientMap() {
    var k = { u: A.uid() }, s = A.defs(k);
    s += '<defs><pattern id="hatch' + k.u + '" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 5H10" stroke="#9AA67F" stroke-width="1.4"/></pattern>' +
      '<radialGradient id="vig' + k.u + '" cx=".5" cy=".5" r=".7"><stop offset=".55" stop-color="#E9DCC3" stop-opacity="0"/><stop offset="1" stop-color="#8A6A4A" stop-opacity=".55"/></radialGradient></defs>';
    s += '<rect width="1000" height="620" fill="#E9DCC3"/>';
    // ทุ่งนา
    [[60, 80, 180, 90], [700, 60, 220, 110], [80, 470, 150, 100], [860, 280, 120, 140], [420, 520, 160, 80]].forEach(function (f) {
      s += '<rect x="' + f[0] + '" y="' + f[1] + '" width="' + f[2] + '" height="' + f[3] + '" rx="12" fill="url(#hatch' + k.u + ')" opacity=".8"/>';
    });
    // แม่น้ำ
    var river = 'fill="none" stroke="#8FA79B" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"';
    var edge = 'fill="none" stroke="#5E7B73" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" opacity=".35"';
    var cp = 'M250 0 C250 80 262 140 262 210 C262 300 250 380 262 450 C300 470 420 470 560 462 C680 455 760 470 820 470 C860 480 880 540 900 620';
    var lb = 'M120 120 C200 150 240 180 262 200 C340 196 520 186 760 190';
    var ps = 'M800 0 C790 80 800 160 790 230 C786 320 800 400 820 470';
    [cp, lb, ps].forEach(function (d) { s += '<path d="' + d + '" ' + edge + '/>'; });
    [cp, lb, ps].forEach(function (d) { s += '<path d="' + d + '" ' + river + '/>'; });
    // เกาะเมือง
    s += '<path d="M290 220 C400 212 600 208 770 214 C776 300 780 380 792 440 C640 440 440 446 290 438 C284 360 284 290 290 220Z" fill="#D8CBA8" stroke="#8A6A4A" stroke-width="3" stroke-dasharray="10 6"/>';
    s += '<path d="M290 330 H790 M530 216 V442" stroke="#8FA79B" stroke-width="5" opacity=".9"/>';
    s += '<ellipse cx="490" cy="300" rx="34" ry="24" fill="#9DB3A8"/>';
    // สัญลักษณ์สถานที่
    s += A.chedi(k, 400, 318, 70) + A.chedi(k, 424, 318, 76) + A.chedi(k, 448, 318, 70);
    s += A.hall(k, 400, 270, 90, 100, { tiers: 2, spire: true, windows: false });
    s += A.prang(k, 580, 320, 100);
    s += A.prang(k, 200, 430, 110, { brick: true }) + A.prang(k, 168, 430, 56, { brick: true }) + A.prang(k, 232, 430, 56, { brick: true });
    s += A.g(500, 400, 34, A.houseU()) + A.g(540, 402, 30, A.houseU()) + A.g(470, 404, 28, A.houseU());
    [[620, 380], [650, 380], [680, 380]].forEach(function (p, i) {
      s += A.rect(p[0] - 12, p[1] - 14, 24, 14, '#8A6A4A') + '<path d="M' + (p[0] - 15) + ' ' + (p[1] - 13) + ' L' + p[0] + ' ' + (p[1] - 26) + ' L' + (p[0] + 15) + ' ' + (p[1] - 13) + 'Z" fill="' + ['#B05A3A', '#6E7B57', '#C9A24E'][i] + '"/>';
    });
    s += A.g(830, 500, 80, A.junkU()) + A.g(880, 560, 90, A.galleonU('#21468B')) + A.g(700, 470, 60, A.junkU(), true);
    s += A.g(640, 540, 30, A.houseU()) + A.g(672, 546, 30, A.houseU()) + A.g(740, 536, 30, A.houseU());
    [[120, 330], [340, 160], [880, 210], [600, 120], [90, 560], [380, 560]].forEach(function (p) { s += A.g(p[0], p[1], 46, A.palmU()); });
    [[150, 250], [700, 300], [340, 500], [930, 420]].forEach(function (p) { s += A.g(p[0], p[1], 34, A.treeU()); });
    // ป้ายชื่อแม่น้ำ
    s += '<text x="110" y="108" class="map-label" transform="rotate(16 110 108)">แม่น้ำลพบุรี</text>';
    s += '<text x="232" y="110" class="map-label" transform="rotate(88 232 110)">แม่น้ำเจ้าพระยา</text>';
    s += '<text x="830" y="70" class="map-label" transform="rotate(92 830 70)">แม่น้ำป่าสัก</text>';
    s += '<text x="480" y="486" class="map-label">แม่น้ำเจ้าพระยา</text>';
    // ป้ายชื่อแผนที่
    s += '<g transform="translate(40 28)"><rect width="270" height="64" rx="8" fill="#22140D"/><rect x="5" y="5" width="260" height="54" rx="6" fill="none" stroke="#C9A24E"/>' +
      '<text x="135" y="30" text-anchor="middle" class="map-title">แผนที่กรุงศรีอยุธยา</text><text x="135" y="50" text-anchor="middle" class="map-sub">ภาพวาดเชิงสันนิษฐาน ไม่ได้ย่อตามมาตราส่วน</text></g>';
    // เข็มทิศ
    s += '<g transform="translate(930 560)"><circle r="40" fill="#E9DCC3" stroke="#8A6A4A" stroke-width="2"/>' +
      '<path d="M0 -36 L8 0 L0 36 L-8 0Z" fill="#5A3A24"/><path d="M0 -36 L8 0 H-8Z" fill="#B05A3A"/><path d="M-36 0 L0 -6 L36 0 L0 6Z" fill="#8A6A4A" opacity=".6"/>' +
      '<text y="-46" text-anchor="middle" class="map-label">เหนือ</text></g>';
    s += '<rect width="1000" height="620" fill="url(#vig' + k.u + ')" pointer-events="none"/>';
    return '<svg class="art ancient-map" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="แผนที่โบราณแสดงเกาะเมืองกรุงศรีอยุธยา แม่น้ำสามสาย และสถานที่สำคัญ" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  }

  function journey() {
    var L = C.lessons.filter(function (l) { return l.id !== 'home'; });
    return '<ol class="journey">' + L.map(function (l) {
      var locked = AY.game.isLocked(l.id), done = AY.game.isDone(l.id), pct = AY.game.lessonPct(l.id);
      return '<li class="journey__stop ' + (done ? 'is-done' : locked ? 'is-locked' : 'is-open') + '">' +
        '<a href="#/' + l.id + '">' +
        '<span class="journey__no">' + (done ? icon('check') : locked ? icon('lock') : l.no) + '</span>' +
        '<span class="journey__body"><small>' + esc(l.tag) + '</small><b>' + esc(l.title) + '</b>' +
        '<span class="bar bar--thin"><span style="width:' + pct + '%"></span></span></span>' +
        '<span class="journey__ic">' + icon(l.icon) + '</span></a></li>';
    }).join('') + '</ol>';
  }

  function nextLesson() {
    var L = C.lessons.filter(function (l) { return l.id !== 'home'; });
    return L.find(function (l) { return !AY.game.isDone(l.id) && !AY.game.isLocked(l.id); }) || L[L.length - 1];
  }

  AY.art.ancientMap = ancientMap; // ใช้ซ้ำในโหมดสอนในห้อง

  AY.pages.home = {
    title: 'หน้าแรก',
    render: function () {
      var s = AY.store.get(), started = !!s.marks.start, next = nextLesson();
      return '' +
        '<section class="hero">' +
          '<div class="hero__art">' + AY.media.or(AY.MEDIA.hero, AY.art.panorama(), { cls: 'hero__photo', caption: false, eager: true }) + '</div>' +
          '<div class="hero__veil"></div>' +
          '<div class="hero__content">' +
            '<p class="hero__kicker">หนังสือเรียนดิจิทัล · ประวัติศาสตร์ ม.2</p>' +
            '<h1 class="hero__title"><span class="hero__en">AYUTTHAYA</span><span class="hero__th">เปิดประตูสู่อาณาจักรอยุธยา</span></h1>' +
            '<p class="hero__lead">รับบทนักสำรวจประวัติศาสตร์ เดินทางย้อนเวลา 417 ปี สำรวจ ตัดสินใจ และไขปริศนาว่าทำไมกรุงศรีอยุธยาจึงรุ่งเรือง</p>' +
            '<div class="btnrow">' +
              '<button class="btn btn--gold btn--lg" data-act="start">' + icon('compass') + (started ? 'ผจญภัยต่อ: ' + esc(next.title) : 'เริ่มต้นการผจญภัย') + '</button>' +
              '<button class="btn btn--glass btn--lg" data-act="map">' + icon('map') + 'สำรวจแผนที่</button>' +
              '<a class="btn btn--glass btn--lg" href="#/guide">' + icon('help') + 'วิธีใช้งาน</a>' +
            '</div>' +
            (started ? '<p class="hero__welcome">ยินดีต้อนรับกลับ' + (s.player.name ? ' <b>' + esc(s.player.name) + '</b>' : '') + ' · ความคืบหน้า ' + AY.game.overallPct() + '%</p>' : '') +
          '</div>' +
          '<p class="hero__credit">' + (AY.media.has('hero') ? esc(AY.IMG.hero.caption) + '<br>' + esc(AY.media.credit('hero')) : 'ภาพวาดเชิงสันนิษฐาน: กรุงศรีอยุธยายามเย็น') + '</p>' +
        '</section>' +

        '<section class="page home-map" id="homeMap">' +
          AY.widgets.section('แผนที่อาณาจักร: เลือกจุดสำรวจ', 'กดจุดสีทองบนแผนที่ แต่ละจุดมีเนื้อหา ภาพ คลิปสั้น และ Timeline ของหมวดนั้น') +
          '<div class="home-map__frame">' + ancientMap() +
            C.homeHotspots.map(function (h) {
              var done = AY.game.isDone(h.id);
              return '<button class="map-spot ' + (done ? 'is-done' : '') + '" style="left:' + h.x + '%;top:' + h.y + '%" data-spot="' + h.id + '" aria-label="จุดสำรวจ: ' + esc(h.label) + '">' +
                '<span class="map-spot__dot">' + icon(C.lessons.find(function (l) { return l.id === h.id; }).icon) + (done ? '<i class="map-spot__ok">' + icon('check') + '</i>' : '') + '</span><span class="map-spot__label">' + esc(h.label) + '</span></button>';
            }).join('') +
          '</div>' +
          (AY.media.pick(AY.MEDIA.homeMap) ? '<div class="btnrow btnrow--center"><button class="btn btn--ghost" data-act="realmap">' + icon('scroll') + 'เทียบกับแผนที่จริงที่ชาวฝรั่งเศสวาดในสมัยอยุธยา</button></div>' : '') +
        '</section>' +

        '<section class="page">' +
          AY.widgets.section('เส้นทางการผจญภัย', 'ทำภารกิจในแต่ละบทให้ครบเพื่อปลดล็อกบทถัดไป · บทหมวดเนื้อหาทั้ง 5 เรียนสลับลำดับได้') +
          journey() +
        '</section>';
    },
    mount: function (root) {
      var hero = root.querySelector('.hero');
      // Parallax อย่างนุ่มนวล
      var layers = { far: root.querySelector('.pano-far'), mid: root.querySelector('.pano-mid'), front: root.querySelector('.pano-front') };
      function onMove(e) {
        if (ui.reducedMotion()) return;
        var r = hero.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
        if (layers.far) layers.far.style.transform = 'translate(' + dx * -10 + 'px,' + dy * -4 + 'px)';
        if (layers.mid) layers.mid.style.transform = 'translate(' + dx * -22 + 'px,' + dy * -8 + 'px)';
        if (layers.front) layers.front.style.transform = 'translate(' + dx * -44 + 'px,' + dy * -12 + 'px)';
      }
      hero.addEventListener('pointermove', onMove);

      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-act],[data-spot]');
        if (!b) return;
        if (b.dataset.act === 'start') startAdventure();
        if (b.dataset.act === 'map') root.querySelector('#homeMap').scrollIntoView({ behavior: ui.reducedMotion() ? 'auto' : 'smooth' });
        if (b.dataset.spot) openSpot(b.dataset.spot);
        if (b.dataset.act === 'realmap') AY.widgets.realMap(AY.MEDIA.homeMap, 'แผนที่กรุงศรีอยุธยาสมัยอยุธยา');
      });
    }
  };

  function startAdventure() {
    var s = AY.store.get();
    if (s.player.name || s.marks.start) { AY.game.mark('start', 10); AY.router.go(nextLesson().id); return; }
    var m = ui.modal({
      title: 'ลงทะเบียนนักสำรวจ', size: 'sm',
      html: '<p>ก่อนออกเดินทาง บอกชื่อของนักสำรวจคนนี้หน่อย ชื่อจะปรากฏในสมุดนักสำรวจและหน้าจอเมื่อจบภารกิจ</p>' +
        '<label class="field"><span>ชื่อนักสำรวจ</span><input type="text" maxlength="40" placeholder="เช่น ด.ญ. มะลิ ใจดี" data-name></label>' +
        '<p class="muted small">ข้อมูลบันทึกไว้ในเครื่องนี้เท่านั้น</p>' +
        '<div class="btnrow btnrow--end"><button class="btn btn--ghost" data-skip>ข้ามไปก่อน</button><button class="btn btn--gold" data-go>' + icon('compass') + 'ออกเดินทาง</button></div>',
      onMount: function (api) {
        var input = api.el.querySelector('[data-name]');
        setTimeout(function () { input.focus(); }, 120);
        function go(save) {
          if (save && input.value.trim()) AY.store.update(function (st) { st.player.name = input.value.trim(); }, 'player');
          api.close();
          AY.game.mark('start', 10);
          AY.router.go('explore');
        }
        api.el.querySelector('[data-go]').addEventListener('click', function () { go(true); });
        api.el.querySelector('[data-skip]').addEventListener('click', function () { go(false); });
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(true); });
      }
    });
  }

  function openSpot(id) {
    var h = C.homeHotspots.find(function (x) { return x.id === id; });
    var l = C.lessons.find(function (x) { return x.id === id; });
    var lock = AY.game.lockReason(id), pct = AY.game.lessonPct(id);
    AY.game.mark('spot:' + id, 5);
    var t = C.homeTopics[id];
    var svg = AY.art.scene({ politics: 'reform', society: 'society', economy: 'trade', foreign: 'ships', arts: 'chaiwat' }[id], h.label);
    var arts = t.clip.map(function (c) { return AY.media.or([c.img, c.alt], svg, { caption: false }); });
    ui.modal({
      title: h.label, size: 'lg',
      html: '<div class="spot-pop">' +
        '<div class="spot-pop__grid">' +
          '<div><div class="spot-pop__art">' + AY.media.or(AY.MEDIA.homeSpots[id], svg, { eager: true }) + '</div>' +
            '<h3 class="pop-h">' + icon('book') + 'เนื้อหา</h3><p>' + esc(h.teaser) + '</p>' +
            '<ul class="dots">' + t.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h3 class="pop-h">' + icon('play') + 'คลิปสั้น</h3>' +
            AY.widgets.storyPlayer({ id: 'home-' + id, art: svg, arts: arts, scenes: t.clip, video: t.video }) +
            '<h3 class="pop-h">' + icon('clock') + 'Timeline</h3><ol class="mini-tl">' + t.line.map(function (r) {
              return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ol></div>' +
        '</div>' +
        AY.widgets.think(h.ask) +
        '<div class="spot-pop__meta"><span>' + icon(l.icon) + ' บทที่ ' + l.no + ' · ' + esc(l.tag) + '</span><span>ความคืบหน้า ' + pct + '%</span></div>' +
        (lock ? '<p class="spot-pop__lock">' + icon('lock') + ' บทเรียนเต็มยังล็อกอยู่: ' + esc(lock.text) + '</p>' +
          '<div class="btnrow btnrow--end"><a class="btn btn--gold" href="#/' + lock.need[0] + '" data-close>ไปทำบทที่ต้องผ่านก่อน</a></div>'
          : '<div class="btnrow btnrow--end"><a class="btn btn--gold" href="#/' + id + '" data-close>' + icon('book') + 'เข้าสู่บทเรียน</a></div>') +
        '</div>',
      onMount: function (api) { return AY.widgets.bindPlayer(api.el, t.clip); }
    });
  }
})(window.AY);
