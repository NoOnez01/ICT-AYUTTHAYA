/* =========================================================
   APP SHELL — Navigation bar, Progress rail, Drawer, Intro gate
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content;

  function current() { return AY.router.current().name; }

  function topbar() {
    var s = AY.store.get(), lv = AY.game.level(), cur = current();
    var l = C.lessons.find(function (x) { return x.id === cur; });
    var title = l ? (l.no ? 'บทที่ ' + l.no + ' · ' + l.title : l.title) : (AY.pages[cur] && AY.pages[cur].title) || '';
    return '<div class="topbar__in">' +
      '<a class="brand" href="#/home" aria-label="AYUTTHAYA หน้าแรก">' +
        '<svg class="brand__mark" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l2.4 6h-4.8z" fill="#E6C77E"/><path d="M14.5 11h11l1.6 6h-14.2z" fill="#C9A24E"/><path d="M11 19h18l2 18H9z" fill="#C9A24E"/><path d="M17 37v-8a3 3 0 016 0v8" fill="#22140D"/></svg>' +
        '<span class="brand__t"><b>AYUTTHAYA</b><small>เปิดประตูสู่อาณาจักรอยุธยา</small></span></a>' +
      '<p class="topbar__where">' + esc(title) + '</p>' +
      '<div class="topbar__tools">' +
        '<a class="chip-stat" href="#/dashboard" title="ระดับ ' + esc(lv.name) + '">' + icon('star') + '<b>' + ui.num(s.xp) + '</b><span>XP</span><i class="chip-stat__bar"><i style="width:' + lv.pct + '%"></i></i></a>' +
        '<a class="chip-stat chip-stat--coin" href="#/dashboard" title="เหรียญพดด้วง">' + icon('coins') + '<b>' + ui.num(s.coins) + '</b></a>' +
        account() +
        '<button class="iconbtn" data-shell="sound" aria-pressed="' + s.settings.sound + '" aria-label="' + (s.settings.sound ? 'ปิดเสียง' : 'เปิดเสียง') + '" title="' + (s.settings.sound ? 'ปิดเสียง' : 'เปิดเสียง') + '">' + icon(s.settings.sound ? 'sound' : 'mute') + '</button>' +
        '<button class="iconbtn ' + (s.settings.music ? 'is-on' : '') + '" data-shell="music" aria-pressed="' + s.settings.music + '" aria-label="ดนตรีบรรยากาศ" title="ดนตรีบรรยากาศ">' + icon('music') + '</button>' +
        '<a class="iconbtn hide-sm" href="#/dashboard" aria-label="สมุดนักสำรวจ" title="สมุดนักสำรวจ">' + icon('book') + '</a>' +
        '<button class="iconbtn iconbtn--menu" data-shell="menu" aria-label="เมนูบทเรียน" aria-expanded="false">' + icon('menu') + '<span class="hide-sm">บทเรียน</span></button>' +
      '</div></div>';
  }

  /** ปุ่มบัญชีบนแถบด้านบน: ใครเข้าสู่ระบบอยู่ หรือปุ่มเข้าสู่ระบบ */
  function account() {
    var L = AY.cloud.link(), t = AY.cloud.teacher.get();
    if (t) return '<a class="chip-stat chip-acc" href="#/teacher" title="ครู: ' + esc(t.name || t.user) + '">' + icon('users') + '<b>' + esc(t.name || t.user) + '</b></a>';
    if (L) return '<a class="chip-stat chip-acc" href="#/dashboard" title="' + esc(L.room + ' เลขที่ ' + L.no) + '">' + icon('users') + '<b>' + esc(L.name) + '</b></a>';
    return '<a class="chip-stat chip-acc" href="#/login">' + icon('lock') + '<b>เข้าสู่ระบบ</b></a>';
  }

  function rail() {
    var cur = current(), pct = AY.game.overallPct();
    return '<div class="rail__in"><div class="rail__track"><span style="width:' + pct + '%"></span></div><ol>' + C.lessons.map(function (l) {
      var done = AY.game.isDone(l.id) || (l.id === 'home'), locked = AY.game.isLocked(l.id);
      return '<li class="' + (l.id === cur ? 'is-current ' : '') + (done && l.id !== 'home' ? 'is-done ' : '') + (locked ? 'is-locked' : '') + '">' +
        '<a href="#/' + l.id + '" aria-label="' + esc(l.title) + (locked ? ' (ล็อก)' : '') + '" title="' + esc(l.title) + '">' +
        '<span class="rail__dot">' + (locked ? icon('lock') : done && l.id !== 'home' ? icon('check') : l.id === 'home' ? icon('home') : l.no) + '</span>' +
        '<span class="rail__label">' + esc(l.short) + '</span></a></li>';
    }).join('') + '</ol><span class="rail__pct">' + pct + '%</span></div>';
  }

  function drawer() {
    var cur = current();
    return '<div class="drawer__head"><h2>เส้นทางบทเรียน</h2><button class="iconbtn" data-shell="close" aria-label="ปิดเมนู">' + icon('close') + '</button></div>' +
      '<p class="drawer__pct">ความคืบหน้าทั้งเล่ม <b>' + AY.game.overallPct() + '%</b></p><div class="bar bar--gold"><span style="width:' + AY.game.overallPct() + '%"></span></div>' +
      '<ol class="drawer__list">' + C.lessons.map(function (l) {
        var locked = AY.game.isLocked(l.id), done = AY.game.isDone(l.id), p = AY.game.lessonPct(l.id);
        return '<li><a href="#/' + l.id + '" class="' + (l.id === cur ? 'is-current ' : '') + (locked ? 'is-locked' : '') + '">' +
          '<span class="drawer__ic">' + icon(locked ? 'lock' : done ? 'check' : l.icon) + '</span>' +
          '<span class="drawer__t"><b>' + (l.no ? l.no + '. ' : '') + esc(l.title) + '</b>' + (l.id !== 'home' ? '<small>' + (locked ? 'ล็อกอยู่' : done ? 'ผ่านแล้ว' : p + '%') + '</small>' : '') + '</span></a></li>';
      }).join('') + '</ol>' +
      '<div class="drawer__foot"><a class="btn btn--ghost btn--block" href="#/dashboard">' + icon('book') + 'สมุดนักสำรวจ</a><a class="btn btn--ghost btn--block" href="#/guide">' + icon('help') + 'วิธีใช้งาน</a><a class="btn btn--ghost btn--block" href="#/teacher">' + icon('users') + 'สำหรับครู</a></div>';
  }

  /** อัปเดตส่วนที่ขึ้นกับการปลดล็อกบนหน้าปัจจุบัน (แผงภารกิจ ปุ่มบทถัดไป หน้าล็อก) โดยไม่ render หน้าใหม่ */
  function refreshView() {
    var view = document.getElementById('view'), id = view.dataset.page;
    if (view.querySelector('.locked__why')) { if (!AY.game.isLocked(id)) AY.router.refresh(); return; }
    AY.widgets.refreshMissions(view);
    var foot = view.querySelector('.lesson-foot');
    if (foot) { var tmp = document.createElement('div'); tmp.innerHTML = AY.widgets.lessonFoot(id); foot.replaceWith(tmp.firstChild); }
  }

  function paintShell() {
    refreshView();
    document.getElementById('topbar').innerHTML = topbar();
    document.getElementById('rail').innerHTML = rail();
    var d = document.getElementById('drawer');
    if (d.classList.contains('is-open')) d.innerHTML = drawer();
  }

  function openDrawer(open) {
    var d = document.getElementById('drawer'), sc = document.getElementById('drawerScrim');
    if (open) { d.innerHTML = drawer(); }
    d.classList.toggle('is-open', open);
    d.setAttribute('aria-hidden', String(!open));
    sc.hidden = !open;
    var mb = document.querySelector('[data-shell="menu"]'); if (mb) mb.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(function () { var f = d.querySelector('.is-current') || d.querySelector('a'); if (f) f.focus(); }, 50);
  }

  /* ---------------- Intro gate: เปิดประตูสู่อาณาจักร ---------------- */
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
        '<path d="M60 640 c20 -30 50 -30 60 0 M240 640 c-20 -30 -50 -30 -60 0 M60 70 c20 30 50 30 60 0 M240 70 c-20 30 -50 30 -60 0" stroke="#D9B661" stroke-width="2.5" fill="none"/>' +
        '<circle cx="' + (side === 'l' ? 278 : 22) + '" cy="360" r="12" fill="#C9A24E"/></svg></div>';
    };
    root.innerHTML = '<div class="gate" role="dialog" aria-label="ประตูสู่อาณาจักรอยุธยา">' + door('l') + door('r') +
      '<div class="gate__center"><p class="gate__k">หนังสือเรียนดิจิทัล ประวัติศาสตร์ ม.2</p><h1>AYUTTHAYA</h1><p class="gate__th">เปิดประตูสู่อาณาจักรอยุธยา</p>' +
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
  AY.store.subscribe(function () { clearTimeout(paintTimer); paintTimer = setTimeout(paintShell, 40); });
  AY.bus.on('route', paintShell);
  AY.bus.on('account', paintShell);
  AY.bus.on('cloud', function () { clearTimeout(paintTimer); paintTimer = setTimeout(paintShell, 40); });

  // เปิดหนังสือครั้งแรก: ให้เลือกเข้าสู่ระบบเป็นนักเรียนหรือครูก่อน (หรือใช้แบบไม่เข้าระบบ)
  (function () {
    var guest = false; try { guest = localStorage.getItem('ayutthaya-guest') === '1'; } catch (e) { /* ignore */ }
    var name = AY.router.current().name;
    if (!guest && !AY.cloud.link() && !AY.cloud.teacher.get() && (name === 'home' || !location.hash)) location.replace('#/login');
  })();

  // เริ่มดนตรีหลังผู้ใช้โต้ตอบครั้งแรก (นโยบายเบราว์เซอร์)
  document.addEventListener('pointerdown', function once() { AY.audio.resumeMusicIfWanted(); document.removeEventListener('pointerdown', once); });

  AY.router.start();
  paintShell();
  introGate();
  AY.game.check();
})(window.AY);
