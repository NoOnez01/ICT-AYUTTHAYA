/* =========================================================
   CLOUD — เชื่อมงานนักเรียนกับครูผ่าน Supabase
   นักเรียน: รหัสห้อง + เลขที่ + PIN  ครู: ชื่อผู้ใช้ + รหัสผ่าน
   ตารางทั้งหมดปิดจากภายนอก เรียกได้เฉพาะฟังก์ชันใน supabase/schema.sql
   คีย์ด้านล่างเป็นคีย์สาธารณะ (publishable) ใส่ในหน้าเว็บได้ ห้ามใส่ secret key
   ถ้าเปิดแบบไม่มีอินเทอร์เน็ต หนังสือยังใช้ได้ตามปกติ งานเก็บในเครื่องและส่งเมื่อออนไลน์
   ========================================================= */
(function (AY) {
  'use strict';
  var URL = 'https://rhvncwaqgxiwceemtgvs.supabase.co';
  var KEY = 'sb_publishable_mlLoVenPMcCWadnoksISog_vfB7onT5';
  var LINK = 'ayutthaya-cloud-v1';

  var MSG = {
    credentials: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
    taken: 'ชื่อนี้หรือเลขที่นี้มีคนใช้แล้ว',
    room: 'ไม่พบรหัสห้องนี้ ตรวจตัวอักษรอีกครั้ง',
    closed: 'ห้องนี้ปิดรับนักเรียนใหม่แล้ว ให้ครูเปิดรับก่อน',
    full: 'จำนวนถึงขีดจำกัดแล้ว',
    nostudent: 'ห้องนี้ยังไม่มีเลขที่นี้ ถ้าเข้าครั้งแรกให้เลือก "เข้าครั้งแรก"',
    reset: 'ครูรีเซ็ต PIN ไว้แล้ว ให้เลือก "เข้าครั้งแรก" แล้วตั้ง PIN ใหม่ งานเดิมยังอยู่',
    pin: 'PIN ไม่ถูกต้อง',
    invalid: 'ข้อมูลไม่ครบหรือไม่ถูกต้อง',
    busy: 'มีการสมัครจำนวนมากในชั่วโมงนี้ ลองใหม่ภายหลัง',
    session: 'หมดเวลาเข้าสู่ระบบ ให้เข้าสู่ระบบใหม่',
    missing: 'ไม่พบข้อมูลนี้แล้ว',
    big: 'งานมีขนาดใหญ่เกินกว่าที่ระบบรับได้',
    offline: 'เชื่อมต่อฐานข้อมูลไม่ได้ ตรวจอินเทอร์เน็ต ถ้าไม่ได้ใช้นานเกิน 1 สัปดาห์ ฐานข้อมูลอาจถูกพักไว้ ผู้ดูแลต้องเปิดใช้ใหม่ใน Supabase'
  };
  function message(r) {
    if (r && r.error === 'locked') return 'ใส่รหัสผิดหลายครั้ง รออีก ' + Math.max(1, Math.ceil((r.wait || 60) / 60)) + ' นาทีแล้วลองใหม่';
    return MSG[r && r.error] || 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง';
  }
  /** เรียกฟังก์ชันในฐานข้อมูล คืน JSON ของฟังก์ชัน (มี ok:true/false) หรือ {ok:false,error:'offline'} */
  function rpc(name, args) {
    if (!window.fetch) return Promise.resolve({ ok: false, error: 'offline' });
    return fetch(URL + '/rest/v1/rpc/' + name, {
      method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args || {})
    }).then(function (res) {
      return res.json().then(function (j) { return res.ok && j && typeof j === 'object' ? j : { ok: false, error: 'offline' }; });
    }).catch(function () { return { ok: false, error: 'offline' }; });
  }

  /* ---------------- นักเรียน ---------------- */
  var ui = AY.ui, S = AY.store;
  function readLink() { try { var l = JSON.parse(localStorage.getItem(LINK)); return l && l.token ? l : null; } catch (e) { return null; } }
  var link = readLink();
  var status = link ? 'idle' : 'off'; // off | idle | saving | saved | offline | conflict
  function writeLink() { try { if (link) localStorage.setItem(LINK, JSON.stringify(link)); else localStorage.removeItem(LINK); } catch (e) { /* ignore */ } }
  function setStatus(s) { status = s; AY.bus.emit('cloud', s); }
  /** ข้อมูลที่ส่งขึ้นระบบ ไม่ส่งการตั้งค่าเสียง/โหมดครูของเครื่องนี้ */
  function payload() { var s = JSON.parse(JSON.stringify(S.get())); delete s.settings; return s; }
  function hasWork(s) { return !!(s && (Number(s.xp) > 0 || Object.keys(s.marks || {}).length || Object.keys(s.quiz || {}).length)); }
  function info(r) { link.grade = r.grade || {}; link.comment = r.comment || ''; link.gradedAt = r.gradedAt || null; link.room = r.room; link.no = r.no; link.name = r.name; }
  function stamp() {
    S.replace(S.get(), function (s) { s.player.name = link.name; s.player.no = String(link.no); s.player.room = link.room; });
  }
  function adopt(r) {
    var st = r.state ? S.normalize(r.state) : null;
    link.rev = r.rev; link.dirty = false; info(r);
    S.replace(st || S.get(), function (s) { s.player.name = link.name; s.player.no = String(link.no); s.player.room = link.room; });
    writeLink();
  }

  var timer = null, busy = false;
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(push, ms); }
  function push() {
    if (!link || !link.dirty) return Promise.resolve(true);
    if (busy) { schedule(1500); return Promise.resolve(false); }
    busy = true; setStatus('saving');
    var sent = S.get().updatedAt;
    return rpc('student_push', { p_token: link.token, p_rev: link.rev, p_state: payload() }).then(function (r) {
      busy = false;
      if (!link) return false;
      if (r.ok) { link.rev = r.rev; link.dirty = S.get().updatedAt !== sent; writeLink(); setStatus(link.dirty ? 'saving' : 'saved'); if (link.dirty) schedule(2000); return true; }
      return fail(r);
    });
  }
  function fail(r) {
    if (r.error === 'conflict') { conflict(r); return false; }
    if (r.error === 'session') { link = null; writeLink(); setStatus('off'); ui.toast('ออกจากห้องเรียนออนไลน์แล้ว (ครูรีเซ็ต PIN หรือลบชื่อ) งานยังอยู่ในเครื่องนี้', 'info', 6000); return false; }
    setStatus('offline'); schedule(30000); return false;
  }
  var asking = false;
  /** อีกเครื่องบันทึกงานไปก่อน ให้นักเรียนเลือกว่าจะใช้งานชุดไหน */
  function conflict(r) {
    setStatus('conflict');
    if (asking) return; asking = true;
    var other = r.state ? S.normalize(r.state) : null;
    choose('งานถูกบันทึกจากอีกเครื่อง', 'มีการบันทึกงานของเลขที่นี้จากอีกเครื่องหลังจากที่เครื่องนี้ส่งครั้งล่าสุด เลือกงานที่จะใช้ต่อ อีกชุดจะถูกแทนที่', other, function (useOnline) {
      asking = false;
      if (!link) return;
      if (useOnline) { adopt(r); setStatus('saved'); }
      else { link.rev = r.rev; link.dirty = true; writeLink(); push(); }
    });
  }
  function brief(s) {
    if (!s) return 'ยังไม่มีงาน';
    return ui.num(s.xp) + ' XP · ผ่าน ' + Object.keys(s.lessonsDone || {}).length + ' บท · บันทึก ' + new Date(Number(s.updatedAt) || Date.now()).toLocaleString('th-TH');
  }
  function choose(title, text, online, done) {
    ui.modal({
      title: title, size: 'sm',
      html: '<p>' + text + '</p><div class="cloud-pick">' +
        '<button class="btn btn--gold btn--block" data-pick="online">' + ui.icon('globe') + '<span><b>ใช้งานที่บันทึกออนไลน์</b><small>' + ui.esc(brief(online)) + '</small></span></button>' +
        '<button class="btn btn--ghost btn--block" data-pick="local">' + ui.icon('book') + '<span><b>ใช้งานในเครื่องนี้</b><small>' + ui.esc(brief(S.get())) + '</small></span></button></div>',
      onMount: function (api) {
        var picked = false;
        api.el.addEventListener('click', function (e) {
          var b = e.target.closest('[data-pick]'); if (!b) return;
          picked = true; api.close(); done(b.dataset.pick === 'online');
        });
        return function () { if (!picked) done(true); };
      }
    });
  }
  function pull() {
    if (!link || busy) return Promise.resolve();
    return rpc('student_pull', { p_token: link.token }).then(function (r) {
      if (!link) return;
      if (!r.ok) { fail(r); return; }
      var changed = r.comment !== link.comment || JSON.stringify(r.grade) !== JSON.stringify(link.grade);
      info(r);
      if (r.rev > link.rev) { if (link.dirty) conflict(r); else adopt(r); }
      writeLink();
      if (status === 'offline' || status === 'idle') setStatus(link.dirty ? 'saving' : 'saved');
      if (link.dirty) schedule(500);
      if (changed) AY.bus.emit('cloud', status);
    });
  }

  S.subscribe(function (s, reason) {
    if (!link || reason === 'cloud') return;
    link.dirty = true; writeLink();
    schedule(reason === 'settings' ? 8000 : 3000);
  });
  if (link) {
    setTimeout(pull, 800);
    setInterval(function () { if (document.visibilityState === 'visible') pull(); }, 60000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') pull(); else push(); });
    window.addEventListener('online', function () { pull(); });
  }
  window.addEventListener('pagehide', function () { if (link && link.dirty) push(); });

  /* ---------------- ครู: บัญชีออนไลน์บัญชีเดียว ใช้ได้ทุกเครื่อง ----------------
     เก็บโทเคนใน sessionStorage: ปิดเบราว์เซอร์แล้วต้องเข้าสู่ระบบใหม่ ปลอดภัยกับเครื่องที่ใช้ร่วมกัน */
  var TS = 'ay-teacher-session';
  function readT() { try { var t = JSON.parse(sessionStorage.getItem(TS)); return t && t.token ? t : null; } catch (e) { return null; } }
  var tsess = readT();
  function setT(t) {
    tsess = t;
    try { if (t) sessionStorage.setItem(TS, JSON.stringify(t)); else sessionStorage.removeItem(TS); } catch (e) { /* ignore */ }
    AY.bus.emit('account', t);
  }
  function need(r, msgs) { if (!r.ok) throw new Error((msgs && msgs[r.error]) || message(r)); return r; }
  var teacher = {
    get: function () { return tsess; },
    token: function () { return tsess && tsess.token; },
    login: function (user, pass) {
      return rpc('teacher_login', { p_user: user, p_pass: pass }).then(function (r) { need(r); setT({ token: r.token, user: r.user, name: r.name }); return r; });
    },
    register: function (name, user, pass) {
      user = String(user || '').trim().toLowerCase();
      if (!/^[^\s<>"'&]{3,60}$/.test(user)) return Promise.reject(new Error('ชื่อผู้ใช้ต้องยาว 3–60 ตัว และไม่มีช่องว่าง'));
      return rpc('teacher_register', { p_user: user, p_name: name, p_pass: pass }).then(function (r) {
        need(r, { taken: 'ชื่อผู้ใช้นี้มีคนใช้แล้ว ลองชื่ออื่น' }); setT({ token: r.token, user: r.user, name: String(name || '').trim() || r.user }); return r;
      });
    },
    recover: function (user, code, pass) {
      return rpc('teacher_recover', { p_user: user, p_code: code, p_pass: pass }).then(function (r) {
        need(r, { credentials: 'ชื่อผู้ใช้หรือรหัสกู้คืนไม่ถูกต้อง' }); setT({ token: r.token, user: r.user, name: r.name }); return r;
      });
    },
    logout: function () { if (tsess) rpc('session_end', { p_token: tsess.token }); setT(null); },
    /** โทเคนหมดอายุหรือถูกยกเลิก */
    expire: function () { setT(null); }
  };

  AY.cloud = {
    teacher: teacher,
    rpc: rpc,
    message: message,
    status: function () { return status; },
    link: function () { return link; },
    /** เข้าห้องเรียนออนไลน์ isNew = เข้าครั้งแรก (ตั้ง PIN) */
    join: function (code, no, name, pin, isNew) {
      return rpc('student_join', { p_code: code, p_no: Number(no), p_name: name, p_pin: pin, p_new: !!isNew }).then(function (r) {
        if (!r.ok) throw new Error(message(r));
        link = { token: r.token, rev: r.rev, dirty: false };
        info(r); writeLink();
        var local = S.get();
        return new Promise(function (resolve) {
          function useServer() { adopt(r); setStatus('saved'); resolve(); }
          function useLocal() { link.dirty = true; stamp(); writeLink(); push().then(function () { resolve(); }); }
          if (!hasWork(local)) { if (r.state) useServer(); else useLocal(); return; }
          if (!r.state) {
            ui.modal({
              title: 'นำงานในเครื่องนี้ไปด้วยไหม', size: 'sm',
              html: '<p>เครื่องนี้มีความคืบหน้าอยู่แล้ว (' + ui.esc(brief(local)) + ') ถ้าเป็นงานของคุณ ให้นำไปด้วย ถ้าเป็นงานของคนอื่นที่ใช้เครื่องนี้ ให้เริ่มใหม่</p>' +
                '<div class="cloud-pick"><button class="btn btn--gold btn--block" data-pick="local">' + ui.icon('book') + '<span><b>เป็นงานของฉัน นำไปด้วย</b></span></button>' +
                '<button class="btn btn--ghost btn--block" data-pick="new">' + ui.icon('reset') + '<span><b>เริ่มใหม่</b><small>ความคืบหน้าในเครื่องนี้จะถูกล้าง</small></span></button></div>',
              onMount: function (api) {
                var picked = false;
                api.el.addEventListener('click', function (e) {
                  var b = e.target.closest('[data-pick]'); if (!b) return;
                  picked = true; api.close();
                  if (b.dataset.pick === 'new') S.reset();
                  useLocal();
                });
                return function () { if (!picked) { S.reset(); useLocal(); } };
              }
            });
            return;
          }
          choose('เลือกงานที่จะใช้', 'เลขที่นี้มีงานบันทึกออนไลน์อยู่แล้ว และเครื่องนี้ก็มีความคืบหน้าอยู่ เลือกงานที่จะใช้ต่อ อีกชุดจะถูกแทนที่', S.normalize(r.state), function (online) {
            if (online) useServer(); else { link.rev = r.rev; useLocal(); }
          });
        });
      });
    },
    /** ออกจากห้องเรียน clear = ล้างงานในเครื่องนี้ด้วย (ใช้กับเครื่องที่ใช้ร่วมกัน) */
    leave: function (clear) {
      if (!link) return Promise.resolve(true);
      return push().then(function (ok) {
        var saved = ok && !link.dirty, t = link.token;
        rpc('session_end', { p_token: t });
        link = null; writeLink(); clearTimeout(timer); setStatus('off');
        if (clear) S.reset();
        return saved;
      });
    },
    sync: function () { return pull().then(push); },
    push: push
  };
})(window.AY);
