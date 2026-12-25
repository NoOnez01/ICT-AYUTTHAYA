/* =========================================================
   LOGIN — หน้าเข้าสู่ระบบหน้าเดียว เลือกนักเรียนหรือครู
   นักเรียน: รหัสห้อง + เลขที่ + PIN (AY.cloud.join) หรือใช้แบบไม่เข้าระบบ
   ครู: บัญชีออนไลน์ ชื่อผู้ใช้ + รหัสผ่าน (AY.cloud.teacher) ใช้ได้ทุกเครื่อง
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon;
  var GUEST = 'ayutthaya-guest';
  var role = 'student', smode = 'new', tmode = 'login';

  function field(name, label, attrs) { return '<label class="field"><span>' + label + '</span><input name="' + name + '" ' + attrs + '></label>'; }
  var ERR = '<p class="t-err" role="alert"></p>';

  function studentPanel() {
    var L = AY.cloud.link();
    if (L) {
      return '<div class="login-who">' + icon('users') + '<p>เข้าสู่ระบบเป็น <b>' + esc(L.name) + '</b><br><small>' + esc(L.room) + ' · เลขที่ ' + esc(L.no) + '</small></p></div>' +
        '<div class="btnrow btnrow--center"><a class="btn btn--gold" href="#/home">' + icon('compass') + 'ไปเรียนต่อ</a><a class="btn btn--ghost" href="#/dashboard">' + icon('book') + 'สมุดนักสำรวจ / ออกจากระบบ</a></div>';
    }
    var isNew = smode === 'new';
    return '<div class="cloud-mode" role="radiogroup" aria-label="ประเภทการเข้าสู่ระบบ">' +
        '<button type="button" role="radio" aria-checked="' + isNew + '" class="btn btn--sm ' + (isNew ? 'btn--gold' : 'btn--ghost') + '" data-smode="new">เข้าครั้งแรก</button>' +
        '<button type="button" role="radio" aria-checked="' + !isNew + '" class="btn btn--sm ' + (isNew ? 'btn--ghost' : 'btn--gold') + '" data-smode="back">เคยเข้าแล้ว / เปลี่ยนเครื่อง</button></div>' +
      '<form class="login-form" data-login="student">' +
        field('code', 'รหัสห้องจากครู', 'required maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="เช่น K7M2QX" class="cloud-code"') +
        field('no', 'เลขที่', 'required inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" autocomplete="off"') +
        (isNew ? field('name', 'ชื่อเล่นหรือรหัสนักเรียน', 'required maxlength="40" autocomplete="off" value="' + esc(AY.store.get().player.name) + '"') : '') +
        field('pin', isNew ? 'ตั้ง PIN ตัวเลข 4–6 หลัก' : 'PIN ของฉัน', 'type="password" required inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="' + (isNew ? 'new-password' : 'current-password') + '"') +
        ERR + '<button class="btn btn--gold btn--block">' + icon('send') + 'เข้าสู่ระบบ</button></form>' +
      '<p class="muted small">ไม่ต้องใช้ชื่อจริงหรืออีเมล จำ PIN ไว้ใช้ตอนเปลี่ยนเครื่อง ถ้าลืม PIN ให้ครูรีเซ็ตให้ งานจะไม่หาย</p>' +
      '<div class="login-guest"><button class="btn btn--ghost btn--block" data-guest>' + icon('book') + 'ใช้แบบไม่เข้าระบบ</button>' +
        '<small>เรียนได้ครบทุกบท แต่งานเก็บในเครื่องนี้เท่านั้น และไม่ส่งถึงครู เข้าสู่ระบบภายหลังได้ที่สมุดนักสำรวจ</small></div>';
  }

  function teacherPanel() {
    var t = AY.cloud.teacher.get();
    if (t) {
      return '<div class="login-who">' + icon('users') + '<p>เข้าสู่ระบบเป็น <b>' + esc(t.name || t.user) + '</b><br><small>' + esc(t.user) + '</small></p></div>' +
        '<div class="btnrow btnrow--center"><a class="btn btn--gold" href="#/teacher">' + icon('users') + 'ไปหน้าสำหรับครู</a><button class="btn btn--ghost" data-tlogout>' + icon('lock') + 'ออกจากระบบ</button></div>';
    }
    var pass2 = field('pass', 'รหัสผ่าน (อย่างน้อย 8 ตัว)', 'type="password" required minlength="8" autocomplete="new-password"') + field('pass2', 'รหัสผ่านอีกครั้ง', 'type="password" required minlength="8" autocomplete="new-password"');
    var user = field('user', 'ชื่อผู้ใช้', 'required maxlength="60" autocomplete="username" autocapitalize="none" spellcheck="false"');
    var V = {
      login: [user + field('pass', 'รหัสผ่าน', 'type="password" required autocomplete="current-password"'), 'เข้าสู่ระบบ',
        '<button type="button" class="btn btn--sm btn--ghost" data-tmode="register">สร้างบัญชีครู</button><button type="button" class="btn btn--sm btn--ghost" data-tmode="recover">ลืมรหัสผ่าน</button>'],
      register: [field('name', 'ชื่อครู (นักเรียนไม่เห็น)', 'required maxlength="60" autocomplete="name"') + user + pass2, 'สร้างบัญชีและเข้าสู่ระบบ',
        '<button type="button" class="btn btn--sm btn--ghost" data-tmode="login">มีบัญชีแล้ว เข้าสู่ระบบ</button>'],
      recover: [user + field('code', 'รหัสกู้คืน', 'required autocomplete="off" placeholder="XXXX-XXXX-XXXX"') + pass2, 'ตั้งรหัสผ่านใหม่และเข้าสู่ระบบ',
        '<button type="button" class="btn btn--sm btn--ghost" data-tmode="login">กลับไปเข้าสู่ระบบ</button>']
    }[tmode];
    return '<form class="login-form" data-login="' + tmode + '">' + V[0] + ERR + '<button class="btn btn--gold btn--block">' + icon('lock') + V[1] + '</button></form>' +
      '<div class="btnrow btnrow--center">' + V[2] + '</div>' +
      '<p class="muted small">บัญชีเดียวใช้ได้ทุกเครื่อง ไม่ต้องใช้อีเมล ' + (tmode === 'register' ? 'หลังสร้างบัญชีจะได้รหัสกู้คืน ให้เก็บไว้ใช้ตอนลืมรหัสผ่าน' : 'ปิดเบราว์เซอร์แล้วต้องเข้าสู่ระบบใหม่') + '</p>';
  }

  function panel() { return role === 'teacher' ? teacherPanel() : studentPanel(); }
  function view() {
    return '<section class="login card">' +
      '<div class="login__head"><p class="lesson-head__tag">AYUTTHAYA · เปิดประตูสู่อาณาจักรอยุธยา</p><h1>เข้าสู่ระบบ</h1></div>' +
      AY.widgets.tabs('login-role', [{ id: 'student', name: 'นักเรียน', icon: 'book' }, { id: 'teacher', name: 'ครู', icon: 'users' }], role) +
      '<div class="login__panel" data-login-panel>' + panel() + '</div></section>';
  }

  function recoveryCode(user, code) {
    code = code.match(/.{4}/g).join('-');
    return new Promise(function (resolve) {
      ui.modal({
        title: 'เก็บรหัสกู้คืนไว้', size: 'sm',
        html: '<p>ใช้ตั้งรหัสผ่านใหม่เมื่อลืม รหัสนี้แสดงครั้งเดียว รหัสเก่า (ถ้ามี) ใช้ไม่ได้แล้ว</p><p class="t-code">' + code + '</p>' +
          '<div class="btnrow btnrow--end"><button class="btn btn--ghost" data-codefile>' + icon('download') + 'บันทึกเป็นไฟล์</button><button class="btn btn--gold" data-close>จดไว้แล้ว</button></div>',
        onMount: function (api) {
          api.el.querySelector('[data-codefile]').addEventListener('click', function () {
            ui.download('ayutthaya-recovery-code.txt', new Blob(['\uFEFFรหัสกู้คืนบัญชีครู หนังสือ AYUTTHAYA\r\nชื่อผู้ใช้: ' + user + '\r\nรหัสกู้คืน: ' + code + '\r\n'], { type: 'text/plain;charset=utf-8' }));
          });
          return resolve;
        }
      });
    });
  }

  AY.pages.login = {
    title: 'เข้าสู่ระบบ',
    render: function (q) {
      if (q.as === 'teacher' || q.as === 'student') role = q.as;
      return '<div class="page page-narrow login-page">' + view() + '</div>';
    },
    mount: function (root, q) {
      var next = q.next && AY.pages[q.next] ? q.next : null;
      function repaint() { var p = root.querySelector('[data-login-panel]'); if (p) p.innerHTML = panel(); }
      function done(to) { try { localStorage.removeItem(GUEST); } catch (e) { /* ignore */ } AY.game.snapshotLocks(); AY.router.go(to); }
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tabs="login-role"] [data-tab]');
        if (t) { role = t.dataset.tab; root.innerHTML = '<div class="page page-narrow login-page">' + view() + '</div>'; return; }
        var sm = e.target.closest('[data-smode]'); if (sm) { smode = sm.dataset.smode; repaint(); return; }
        var tm = e.target.closest('[data-tmode]'); if (tm) { tmode = tm.dataset.tmode; repaint(); return; }
        if (e.target.closest('[data-tlogout]')) { AY.cloud.teacher.logout(); repaint(); return; }
        if (e.target.closest('[data-guest]')) { try { localStorage.setItem(GUEST, '1'); } catch (x) { /* ignore */ } AY.router.go(next || 'home'); }
      });
      root.addEventListener('submit', function (e) {
        var f = e.target.closest('[data-login]'); if (!f) return;
        e.preventDefault();
        var d = {}, btn = f.querySelector('button[class*="btn--block"]'), err = f.querySelector('.t-err');
        ui.$$('input[name]', f).forEach(function (i) { d[i.name] = i.value.trim(); });
        if (d.pass2 !== undefined && d.pass !== d.pass2) { err.textContent = 'รหัสผ่านสองช่องไม่ตรงกัน'; return; }
        btn.disabled = true; err.textContent = 'กำลังเชื่อมต่อ…';
        var T = AY.cloud.teacher, job;
        if (f.dataset.login === 'student') job = AY.cloud.join(d.code, d.no, d.name || '', d.pin, smode === 'new').then(function () { done(next || 'home'); });
        else if (f.dataset.login === 'login') job = T.login(d.user, d.pass).then(function () { done(next || 'teacher'); });
        else if (f.dataset.login === 'register') job = T.register(d.name, d.user, d.pass).then(function (r) { return recoveryCode(r.user, r.code); }).then(function () { tmode = 'login'; done('teacher'); });
        else job = T.recover(d.user, d.code, d.pass).then(function (r) { return recoveryCode(r.user, r.code); }).then(function () { tmode = 'login'; done('teacher'); });
        job.catch(function (x) { btn.disabled = false; err.textContent = x.message; });
      });
    }
  };
})(window.AY);
