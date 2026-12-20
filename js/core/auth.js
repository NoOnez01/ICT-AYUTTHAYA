/* =========================================================
   AUTH — บัญชีครู (ชื่อผู้ใช้ + รหัสผ่าน) ทำงานในเครื่อง ไม่มีเซิร์ฟเวอร์
   เก็บเฉพาะค่าแฮชของรหัสผ่าน ไม่เก็บรหัสผ่านจริง
   ใช้ SHA-256 ที่เขียนเอง เพราะ crypto.subtle ใช้ไม่ได้เมื่อเปิดผ่าน http ในวงแลนโรงเรียน
   หมายเหตุ: กันการเปิดหน้าครูตามปกติ แต่ผู้ที่แก้ไฟล์/ข้อมูลเบราว์เซอร์เป็นยังข้ามได้
   ========================================================= */
(function (AY) {
  'use strict';
  var KEY = 'ayutthaya-teacher-accounts-v1', SESSION = 'ay-teacher-user', ROUNDS = 20000;
  var MAX_FAILS = 5, WAIT = 30000;

  /* ---------------- SHA-256 ---------------- */
  var K = [], H0 = [];
  (function () {
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    for (var n = 2; K.length < 64; n++) {
      var prime = true;
      for (var f = 2; f * f <= n; f++) if (n % f === 0) { prime = false; break; }
      if (!prime) continue;
      if (H0.length < 8) H0.push(frac(Math.pow(n, 1 / 2)));
      K.push(frac(Math.pow(n, 1 / 3)));
    }
  })();
  var W = new Int32Array(64);
  function sha256(str) {
    var s = unescape(encodeURIComponent(str)), len = s.length, total = ((len + 8) >> 6) + 1;
    var m = new Int32Array(total * 16), h = H0.slice(), i, j;
    for (i = 0; i < len; i++) m[i >> 2] |= s.charCodeAt(i) << (24 - (i % 4) * 8);
    m[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
    m[total * 16 - 1] = len * 8;
    for (i = 0; i < m.length; i += 16) {
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], q = h[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = m[i + j];
        else {
          var x = W[j - 15], y = W[j - 2];
          W[j] = (W[j - 16] + W[j - 7] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ (x >>> 3)) + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ (y >>> 10))) | 0;
        }
        var t1 = (q + ((e >>> 6 | e << 26) ^ (e >>> 11 | e << 21) ^ (e >>> 25 | e << 7)) + ((e & f) ^ (~e & g)) + K[j] + W[j]) | 0;
        var t2 = (((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        q = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      h[0] = (h[0] + a) | 0; h[1] = (h[1] + b) | 0; h[2] = (h[2] + c) | 0; h[3] = (h[3] + d) | 0;
      h[4] = (h[4] + e) | 0; h[5] = (h[5] + f) | 0; h[6] = (h[6] + g) | 0; h[7] = (h[7] + q) | 0;
    }
    return h.map(function (v) { return ('0000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }
  function slow(secret, salt) {
    secret = String(secret).normalize('NFC');
    var h = sha256(salt + ':' + secret);
    for (var i = 0; i < ROUNDS; i++) h = sha256(h + salt);
    return h;
  }
  var ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ตัดตัวที่อ่านสับสนออก (31 ตัว)
  function random(n) {
    var out = '', buf = new Uint8Array(1);
    while (out.length < n) { crypto.getRandomValues(buf); if (buf[0] < 248) out += ALPHA[buf[0] % 31]; }
    return out;
  }

  /* ---------------- บัญชี ---------------- */
  function isAcc(a) { return a && typeof a === 'object' && ['id', 'user', 'salt', 'hash', 'code'].every(function (k) { return typeof a[k] === 'string' && a[k]; }); }
  function fromFile() { return (Array.isArray(AY.teacherAccounts) ? AY.teacherAccounts : []).filter(isAcc); }
  function readLocal() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]').filter(isAcc); } catch (e) { return []; }
  }
  function writeLocal(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
  /** บัญชีที่ใช้ได้ในเครื่องนี้ ถ้ามีไฟล์บัญชีแจกมา จะรับเฉพาะบัญชีในไฟล์และบัญชีที่ครูในไฟล์สร้างเพิ่ม */
  function accounts() {
    var file = fromFile(), local = readLocal();
    if (!file.length) return local;
    var ok = {};
    var out = file.map(function (f) {
      ok[f.id] = 1;
      var l = local.find(function (x) { return x.id === f.id; });
      return l && l.at > f.at ? l : f; // เปลี่ยนรหัสผ่านในเครื่องนี้หลังออกไฟล์
    });
    local.forEach(function (l) { if (!ok[l.id] && ok[l.by]) out.push(l); });
    return out;
  }
  function norm(u) { return String(u || '').normalize('NFC').trim().toLowerCase(); }
  function find(user) { user = norm(user); return accounts().find(function (a) { return a.user === user; }); }
  function put(acc) {
    var l = readLocal().filter(function (x) { return x.id !== acc.id; });
    l.push(acc); writeLocal(l);
  }
  function fail(msg) { throw new Error(msg); }
  function checkPw(p, p2) {
    if (String(p).length < 8) fail('รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร');
    if (p !== p2) fail('รหัสผ่านสองช่องไม่ตรงกัน');
  }
  /** ตั้งรหัสผ่าน + ออกรหัสกู้คืนใหม่ คืนค่ารหัสกู้คืน (แสดงได้ครั้งเดียว) */
  function setSecret(acc, pw) {
    var code = random(12);
    acc.salt = random(16); acc.hash = slow(pw, acc.salt); acc.code = slow(code, acc.salt); acc.at = Date.now();
    put(acc);
    return code.match(/.{4}/g).join('-');
  }

  /* จำกัดการเดารหัส */
  function guard() {
    var f = {}; try { f = JSON.parse(localStorage.getItem(KEY + ':fails') || '{}'); } catch (e) { /* ignore */ }
    var left = Math.min(WAIT, (f.until || 0) - Date.now());
    if (left > 0) fail('ใส่รหัสผิดหลายครั้ง รออีก ' + Math.ceil(left / 1000) + ' วินาทีแล้วลองใหม่');
    return f;
  }
  function attempt(ok, msg) {
    var f = guard();
    if (ok()) { localStorage.removeItem(KEY + ':fails'); return; }
    f = { n: (f.until ? 0 : f.n || 0) + 1 };
    if (f.n >= MAX_FAILS) f.until = Date.now() + WAIT;
    localStorage.setItem(KEY + ':fails', JSON.stringify(f));
    fail(msg);
  }
  var memory = null;
  function session(id) { memory = id; try { if (id) sessionStorage.setItem(SESSION, id); else sessionStorage.removeItem(SESSION); } catch (e) { /* ใช้ memory แทน */ } }

  AY.auth = {
    sha256: sha256,
    list: accounts,
    find: find,
    inFile: function (user) { var a = find(user); return !!a && fromFile().some(function (f) { return f.id === a.id; }); },
    current: function () {
      var id = memory; try { id = sessionStorage.getItem(SESSION); } catch (e) { /* ignore */ }
      return accounts().find(function (a) { return a.id === id; }) || null;
    },
    /** สมัครบัญชี: บัญชีแรกสมัครเองได้ บัญชีถัดไปต้องมีครูที่ล็อกอินอยู่เป็นผู้เพิ่ม */
    register: function (d) {
      var cur = AY.auth.current(), user = norm(d.user), name = String(d.name || '').trim();
      if (accounts().length && !cur) fail('ให้ครูที่มีบัญชีอยู่แล้วเป็นผู้เพิ่มบัญชีใหม่');
      if (!name) fail('ใส่ชื่อครู');
      if (!/^[^\s<>"'&]{3,60}$/.test(user)) fail('ชื่อผู้ใช้ต้องยาว 3–60 ตัว และไม่มีช่องว่าง');
      if (find(user)) fail('มีชื่อผู้ใช้นี้แล้ว');
      checkPw(d.pass, d.pass2);
      var acc = { id: random(16), user: user, name: name.slice(0, 60), by: cur ? cur.id : '' };
      var code = setSecret(acc, d.pass);
      if (!cur) session(acc.id);
      return { acc: acc, code: code };
    },
    login: function (user, pass) {
      var a = find(user);
      attempt(function () { return a && slow(pass, a.salt) === a.hash; }, 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
      session(a.id);
    },
    logout: function () { session(null); },
    change: function (old, p, p2) {
      var a = AY.auth.current(); checkPw(p, p2);
      attempt(function () { return a && slow(old, a.salt) === a.hash; }, 'รหัสผ่านเดิมไม่ถูกต้อง');
      return setSecret(Object.assign({}, a), p);
    },
    recover: function (user, code, p, p2) {
      var a = find(user); checkPw(p, p2);
      var raw = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
      attempt(function () { return a && slow(raw, a.salt) === a.code; }, 'ชื่อผู้ใช้หรือรหัสกู้คืนไม่ถูกต้อง');
      var c = setSecret(Object.assign({}, a), p);
      session(a.id);
      return c;
    },
    remove: function (id) { writeLocal(readLocal().filter(function (a) { return a.id !== id; })); },
    /** เนื้อหาไฟล์ assets/teacher-accounts.js สำหรับแจกพร้อมหนังสือ */
    exportFile: function () {
      return '/* บัญชีครูที่แจกไปพร้อมหนังสือ: วางทับไฟล์ assets/teacher-accounts.js (มีเฉพาะค่าแฮช ไม่มีรหัสผ่านจริง) */\n' +
        'window.AY = window.AY || {};\nwindow.AY.teacherAccounts = ' + JSON.stringify(accounts(), null, 2) + ';\n';
    }
  };
})(window.AY);
