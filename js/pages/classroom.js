/* =========================================================
   CLASSROOM — โหมดสอนในห้อง (ฉายขึ้นจอ)
   AY.classroom.open(สถานี, { names, tools, save }) เรียกจากหน้าครูเท่านั้น
   สไลด์อยู่ที่ js/data/classroom-slides.js · กิจกรรมแบบกดบนจออยู่ที่ classroom-acts.js
   tools = { names: [ชื่อที่ครูพิมพ์เอง], teams: [{ name, score }] } เก็บในข้อมูลบัญชีครู
   บันทึกครูและเฉลยไม่ขึ้นจอใหญ่เอง เปิดดูได้ที่ "จอครู" ซึ่งเป็นหน้าต่างแยก
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, SIM = C.simulation;
  var D = null; // สถานะของการสอนที่เปิดอยู่

  /* ---------------- สถานะ ---------------- */
  function cur() { return D.slides[D.i]; }
  function st(i) { i = i === undefined ? D.i : i; return D.state[i] || (D.state[i] = { frag: 0, votes: [], shown: false, pick: null, ink: [] }); }
  function frags(s) {
    return s.type === 'points' ? s.pts.length : s.type === 'cards' ? s.cards.length : s.type === 'order' ? s.ids.length : s.type === 'task' ? s.steps.length : 0;
  }
  function simScore() {
    var v = Object.assign({}, SIM.start);
    D.slides.forEach(function (s, i) {
      var p = D.state[i] && D.state[i].pick; if (s.type !== 'sim' || p === null || p === undefined) return;
      var fx = SIM.scenarios.find(function (x) { return x.id === s.id; }).choices[p].fx;
      SIM.meters.forEach(function (m) { v[m.key] = ui.clamp(v[m.key] + (fx[m.key] || 0), 0, 100); });
    });
    return v;
  }

  /* ---------------- วาดสไลด์ ---------------- */
  function pic(s, fit) { return s.img && AY.media.pick(s.img) ? AY.media.photo(s.img, { eager: true, fit: fit }) : ''; }
  function head(s) { return '<header class="sl__head">' + (s.sub ? '<small>' + esc(s.sub) + '</small>' : '') + '<h2>' + esc(s.t) + '</h2></header>'; }
  function liveBtn(s) { return s.live ? '<button class="dk-btn dk-btn--gold" data-dk="live">' + icon('book') + 'เปิดบทเรียนบนจอ</button>' : ''; }
  function minBtn(s) { return s.min ? '<button class="dk-btn" data-dk-min="' + s.min + '">' + icon('clock') + 'จับเวลา ' + s.min + ' นาที</button>' : ''; }
  function actions(s) { var h = minBtn(s) + liveBtn(s); return h ? '<div class="sl__act">' + h + '</div>' : ''; }
  function counter(i, n) {
    return '<span class="sl-count"><button data-v="' + i + '" data-d="-1" aria-label="ลดคะแนนตัวเลือกที่ ' + (i + 1) + '">−</button><b>' + (n || 0) + '</b><button data-v="' + i + '" data-d="1" aria-label="เพิ่มคะแนนตัวเลือกที่ ' + (i + 1) + '">+</button></span>';
  }
  function options(list, x, cls) {
    var max = Math.max.apply(null, [1].concat(x.votes.map(Number).filter(Boolean)));
    return '<ol class="sl-opts">' + list.map(function (o, i) {
      var n = x.votes[i] || 0;
      return '<li class="' + cls(i) + '"><i class="sl-opts__bar" style="width:' + (n / max * 100) + '%"></i><button class="sl-opts__t" data-o="' + i + '"><b>' + 'กขคง'[i] + '</b><span>' + esc(o) + '</span></button>' + counter(i, n) + '</li>';
    }).join('') + '</ol>';
  }
  function meters(v, fx) {
    return '<div class="sl-meters">' + SIM.meters.map(function (m) {
      var d = fx && fx[m.key];
      return '<div><span>' + icon(m.icon) + esc(m.name) + '</span><b>' + v[m.key] + (d ? '<em class="' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '+' : '') + d + '</em>' : '') + '</b><i><i style="width:' + v[m.key] + '%"></i></i></div>';
    }).join('') + '</div>';
  }

  var DRAW = {
    cover: function (s) {
      return '<div class="sl-bg">' + pic(s) + '</div><div class="sl-cover"><p>' + esc(s.sub) + '</p><h1>' + esc(s.t) + '</h1><div><small>วันนี้เราจะ</small>' + esc(s.goal) + '</div></div>';
    },
    look: function (s) {
      return '<div class="sl-look">' + pic(s, 'contain') + '</div><div class="sl-look__q">' + head(s) + '<p class="sl-q">' + esc(s.q) + '</p>' + actions(s) + '</div>';
    },
    points: function (s, x) {
      var p = pic(s);
      return (p ? '<div class="sl-side">' + p + '</div>' : '') + '<div class="sl-main">' + head(s) +
        '<ul class="sl-pts">' + s.pts.map(function (t, i) { return '<li class="' + (i < x.frag ? 'is-on' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ul>' + actions(s) + '</div>';
    },
    cards: function (s, x) {
      return '<div class="sl-full">' + head(s) + '<div class="sl-cards sl-cards--' + s.cards.length + '">' + s.cards.map(function (c, i) {
        var on = x.open && x.open[i];
        return '<button class="sl-card ' + (on ? 'is-on' : '') + '" data-card="' + i + '" aria-expanded="' + !!on + '"><b>' + esc(c[0]) + '</b><span>' + (on ? esc(c[1]) : '?') + '</span></button>';
      }).join('') + '</div>' + actions(s) + '</div>';
    },
    order: function (s, x) {
      var ev = s.ids.map(function (id) { return C.timeline.find(function (e) { return e.id === id; }); });
      var sorted = ev.slice().sort(function (a, b) { return a.yearNum - b.yearNum; });
      return '<div class="sl-full">' + head(s) + '<div class="sl-order"><ul>' + ev.map(function (e, i) {
        return '<li class="' + (sorted.indexOf(e) < x.frag ? 'is-used' : '') + '"><b>' + 'กขคงจ'[i] + '</b>' + esc(e.title) + '</li>'; }).join('') + '</ul>' +
        '<ol>' + sorted.map(function (e, i) { return '<li class="' + (i < x.frag ? 'is-on' : '') + '"><b>' + (i + 1) + '</b>' + (i < x.frag ? '<span><small>' + esc(e.year) + '</small>' + esc(e.title) + '</span>' : '<span>?</span>') + '</li>'; }).join('') + '</ol></div>' + actions(s) + '</div>';
    },
    vote: function (s, x) {
      return (s.body && pic(s) ? '<div class="sl-side">' + pic(s) + '</div>' : '') + '<div class="' + (s.body && pic(s) ? 'sl-main' : 'sl-full') + '">' + head(s) +
        (s.body ? '<p class="sl-body">' + esc(s.body) + '</p>' : '') + '<p class="sl-q">' + esc(s.q) + '</p>' +
        options(s.options, x, function (i) { return x.shown ? (i === s.answer ? 'is-ok' : 'is-dim') : ''; }) +
        (x.shown ? '<p class="sl-explain">' + icon('check') + '<span>' + esc(s.explain) + '</span></p>' : '<div class="sl__act"><button class="dk-btn dk-btn--gold" data-dk="show">' + icon('eye') + 'เฉลย</button></div>') + '</div>';
    },
    sim: function (s, x) {
      var sc = SIM.scenarios.find(function (q) { return q.id === s.id; }), c = x.pick === null ? null : sc.choices[x.pick];
      return '<div class="sl-full">' + head(s) + (c ? '' : '<p class="sl-body">' + esc(sc.story) + '</p>') +
        options(sc.choices.map(function (q) { return q.text; }), x, function (i) { return c ? (i === x.pick ? 'is-ok' : 'is-dim is-gone') : ''; }) +
        (c ? '<div class="sl-result"><p><b>ผลที่เกิดขึ้น</b>' + esc(c.result) + '</p><p><b>ในประวัติศาสตร์จริง</b>' + esc(c.history) + '</p></div>' + meters(simScore(), c.fx) +
          '<div class="sl__act"><button class="dk-btn" data-dk="revote">' + icon('replay') + 'ลงมติใหม่</button></div>'
          : '<p class="sl-hint">กด + เพื่อนับมือ แล้วกดที่ข้อความของทางเลือกที่ห้องลงมติ</p>') + '</div>';
    },
    simend: function (s) {
      var v = simScore(), vals = SIM.meters.map(function (m) { return v[m.key]; }), min = Math.min.apply(null, vals);
      var n = D.slides.filter(function (q, i) { return q.type === 'sim' && D.state[i] && D.state[i].pick !== null; }).length;
      return '<div class="sl-full">' + head(s) + (n < SIM.scenarios.length ? '<p class="sl-body">ลงมติแล้ว ' + n + ' จาก ' + SIM.scenarios.length + ' สถานการณ์</p>'
        : '<p class="sl-q">' + (min < 20 ? 'อาณาจักรเข้าสู่ภาวะวิกฤต' : min >= 50 ? 'อาณาจักรมั่นคงและสมดุล' : 'อาณาจักรอยู่รอด แต่ยังมีจุดอ่อน') + '</p>') + meters(v) + '</div>';
    },
    task: function (s, x) {
      return '<div class="sl-full sl-task"><p class="sl-kicker">กิจกรรม</p>' + head(s) + '<ol>' + s.steps.map(function (t, i) { return '<li class="' + (i < x.frag ? 'is-on' : '') + '">' + esc(t) + '</li>'; }).join('') + '</ol>' + actions(s) + '</div>';
    },
    talk: function (s) {
      return '<div class="sl-full sl-talk"><p class="sl-kicker">' + esc(s.t) + '</p><h2>' + esc(s.q) + '</h2>' + actions(s) + '</div>';
    }
  };

  function paint(anim) {
    var s = cur(), el = D.el.querySelector('.dk-stage'), A = ACTS[s.type];
    if (D.cleanup) { D.cleanup(); D.cleanup = null; }
    el.innerHTML = '<section class="sl sl--' + s.type + (anim ? ' is-in' : '') + '" aria-label="' + esc(s.t) + '">' + (A ? A.draw(s, st()) : DRAW[s.type](s, st())) + '</section>';
    if (A && A.mount) D.cleanup = A.mount(el.firstChild, st(), s) || null;
    D.el.querySelector('[data-count]').textContent = (D.i + 1) + ' / ' + D.slides.length;
    D.el.querySelector('.dk-prog i').style.width = ((D.i + 1) / D.slides.length * 100) + '%';
    D.el.querySelector('[data-dk="prev"]').disabled = D.i === 0 && !st().frag;
    if (anim) drawInk();
    paintPresenter();
  }

  /* ---------------- เดินสไลด์ ---------------- */
  function go(i, atEnd) {
    if (i < 0 || i >= D.slides.length) return;
    D.i = i; D.black = false; D.el.classList.remove('is-black');
    if (atEnd) { var f = frags(cur()); if (cur().type !== 'cards') st().frag = f; }
    AY.audio.play('page'); paint(true);
  }
  function openCard(i) { var x = st(); x.open = x.open || {}; x.open[i] = !x.open[i]; }
  function next() {
    var s = cur(), x = st();
    if (s.type === 'cards') {
      for (var i = 0; i < s.cards.length; i++) if (!(x.open && x.open[i])) { openCard(i); paint(); return; }
    } else if (x.frag < frags(s)) { x.frag++; paint(); return; }
    if (D.i < D.slides.length - 1) go(D.i + 1); else ui.toast('จบสไลด์ของคาบนี้แล้ว', 'info', 1800);
  }
  function prev() {
    var s = cur(), x = st();
    if (s.type !== 'cards' && x.frag > 0) { x.frag--; paint(); return; }
    go(D.i - 1, true);
  }

  /* ---------------- จับเวลา ---------------- */
  function left() { var t = D.timer; return !t ? 0 : t.end ? Math.max(0, t.end - Date.now()) : t.left; }
  function clock(ms) { var s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function startTimer(min) { D.timer = { end: Date.now() + min * 60000, left: 0, total: min * 60000 }; tick(); }
  function tick() {
    if (!D) return;
    var box = D.el.querySelector('.dk-timer'), t = D.timer;
    box.hidden = !t;
    if (!t) { paintPresenterClock(); return; }
    var ms = left(), over = t.end && ms <= 0;
    if (over && !t.rang) { t.rang = true; AY.audio.play('achievement'); }
    box.classList.toggle('is-low', ms <= 30000); box.classList.toggle('is-over', !!over);
    box.querySelector('b').textContent = over ? 'หมดเวลา' : clock(ms);
    box.querySelector('[data-dk="pause"]').innerHTML = icon(t.end ? 'pause' : 'play');
    paintPresenterClock();
  }

  /* ---------------- ปากกา ---------------- */
  function canvas() { return D.el.querySelector('.dk-ink'); }
  function drawInk() {
    var c = canvas(), r = c.getBoundingClientRect(), d = window.devicePixelRatio || 1, g = c.getContext('2d');
    c.width = r.width * d; c.height = r.height * d; g.scale(d, d); g.lineCap = g.lineJoin = 'round';
    st().ink.forEach(function (k) {
      g.strokeStyle = k.c; g.lineWidth = Math.max(4, r.width / 320); g.beginPath();
      k.p.forEach(function (q, i) { if (i) g.lineTo(q[0] * r.width, q[1] * r.height); else g.moveTo(q[0] * r.width, q[1] * r.height); });
      if (k.p.length === 1) g.lineTo(k.p[0][0] * r.width + 0.1, k.p[0][1] * r.height);
      g.stroke();
    });
  }
  function bindInk() {
    var c = canvas(), on = null;
    function pt(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    c.addEventListener('pointerdown', function (e) { c.setPointerCapture(e.pointerId); on = { c: D.pen, p: [pt(e)] }; st().ink.push(on); drawInk(); });
    c.addEventListener('pointermove', function (e) { if (on) { on.p.push(pt(e)); drawInk(); } });
    c.addEventListener('pointerup', function () { on = null; }); c.addEventListener('pointercancel', function () { on = null; });
  }
  function setPen(color) { D.pen = color; D.el.classList.toggle('is-pen', !!color); ui.$$('[data-pen]', D.el).forEach(function (b) { b.classList.toggle('is-on', b.dataset.pen === color); }); }

  /* ---------------- แผงเครื่องมือ ---------------- */
  function names() {
    var seen = {}; return D.ctx.names.concat(D.ctx.tools.names).filter(function (n) { if (!n || seen[n]) return false; seen[n] = 1; return true; });
  }
  var PANELS = {
    timer: function () {
      return '<h3>จับเวลา</h3><div class="dk-row">' + [1, 3, 5, 10, 15, 20].map(function (m) { return '<button class="dk-btn" data-dk-min="' + m + '">' + m + ' นาที</button>'; }).join('') + '</div>';
    },
    pick: function () {
      var n = names(), leftN = n.filter(function (x) { return !D.picked[x]; }).length;
      return '<h3>สุ่มชื่อนักเรียน</h3><p class="dk-pick" data-picked aria-live="polite">' + esc(D.lastPick || (n.length ? 'พร้อมสุ่ม' : 'ยังไม่มีรายชื่อ')) + '</p>' +
        '<div class="dk-row"><button class="dk-btn dk-btn--gold" data-dk="roll" ' + (n.length ? '' : 'disabled') + '>' + icon('replay') + 'สุ่ม</button><span>เหลือ ' + leftN + ' จาก ' + n.length + ' คนในรอบนี้</span></div>' +
        '<details ' + (n.length ? '' : 'open') + '><summary>แก้ไขรายชื่อ</summary><label>พิมพ์หรือวางรายชื่อ บรรทัดละ 1 คน หรือใช้เลขที่ก็ได้' + (D.ctx.names.length ? ' (มีชื่อจากงานที่นำเข้าแล้ว ' + D.ctx.names.length + ' คน)' : '') +
        '<textarea rows="5" data-names>' + esc(D.ctx.tools.names.join('\n')) + '</textarea></label><div class="dk-row"><button class="dk-btn" data-dk="names">' + icon('save') + 'บันทึกรายชื่อ</button></div></details>';
    },
    team: function () {
      var T = D.ctx.tools.teams;
      return '<h3>คะแนนทีม</h3><ul class="dk-teams">' + T.map(function (t, i) {
        return '<li><input value="' + esc(t.name) + '" maxlength="24" data-team="' + i + '" aria-label="ชื่อทีมที่ ' + (i + 1) + '"><button data-ts="' + i + '" data-d="-1" aria-label="ลดคะแนน">−</button><b>' + t.score + '</b><button data-ts="' + i + '" data-d="1" aria-label="เพิ่มคะแนน">+</button></li>';
      }).join('') + '</ul><div class="dk-row"><button class="dk-btn" data-dk="addteam" ' + (T.length >= 8 ? 'disabled' : '') + '>' + icon('plus') + 'เพิ่มทีม</button><button class="dk-btn" data-dk="delteam" ' + (T.length ? '' : 'disabled') + '>ลบทีมท้าย</button><button class="dk-btn" data-dk="zero" ' + (T.length ? '' : 'disabled') + '>เริ่มนับใหม่</button></div>';
    },
    list: function () {
      return '<h3>สไลด์ทั้งหมด</h3><ol class="dk-list">' + D.slides.map(function (s, i) { return '<li><button data-go="' + i + '" class="' + (i === D.i ? 'is-on' : '') + '">' + (i + 1) + '. ' + esc(s.type === 'vote' || s.type === 'talk' ? s.t + ': ' + s.q : s.t) + '</button></li>'; }).join('') + '</ol>';
    },
    help: function () {
      return '<h3>ปุ่มลัด</h3><dl class="dk-keys"><dt>→ / Space / PageDown</dt><dd>ถัดไป (ใช้รีโมตพรีเซนต์ได้)</dd><dt>← / PageUp</dt><dd>ย้อนกลับ</dd><dt>F</dt><dd>เต็มจอ</dd><dt>B</dt><dd>จอดำ เรียกความสนใจ</dd><dt>T / R / S</dt><dd>จับเวลา / สุ่มชื่อ / คะแนนทีม</dd><dt>P</dt><dd>ปากกา</dd><dt>Esc</dt><dd>ปิดแผงหรือปากกา</dd></dl>';
    }
  };
  function panel(id) {
    var p = D.el.querySelector('.dk-panel');
    D.panel = id && D.panel !== id ? id : null;
    p.hidden = !D.panel;
    if (D.panel) { p.innerHTML = '<button class="dk-x" data-dk="closepanel" aria-label="ปิดแผง">' + icon('close') + '</button>' + PANELS[D.panel](); }
    ui.$$('[data-panel-btn]', D.el).forEach(function (b) { b.setAttribute('aria-expanded', b.dataset.panelBtn === D.panel); });
  }
  function repanel() { var id = D.panel; D.panel = null; panel(id); }
  function roll() {
    var n = names(), pool = n.filter(function (x) { return !D.picked[x]; });
    if (!n.length || D.rolling) return;
    if (!pool.length) { D.picked = {}; pool = n; }
    var win = pool[Math.floor(Math.random() * pool.length)], k = 0, steps = ui.reducedMotion() ? 1 : 14, d = D;
    D.rolling = true;
    (function spin() {
      if (D !== d) return;
      var out = D.el.querySelector('[data-picked]');
      if (++k < steps) { if (out) out.textContent = n[Math.floor(Math.random() * n.length)]; AY.audio.play('tap'); setTimeout(spin, 50 + k * 9); return; }
      D.rolling = false; D.picked[win] = 1; D.lastPick = win; AY.audio.play('correct');
      if (D.panel === 'pick') repanel();
    })();
  }

  /* ---------------- จอครู (หน้าต่างแยก) ---------------- */
  var PCSS = 'body{margin:0;font:18px/1.6 Sarabun,"Leelawadee UI",Tahoma,sans-serif;background:#22140D;color:#F5EEDF;padding:18px}h1{font-size:24px;margin:0 0 4px}small,h2{color:#E6C77E;font-size:16px;font-weight:700;margin:16px 0 2px;display:block}p{margin:0;white-space:pre-line}.r{display:flex;gap:10px;align-items:center;margin-bottom:14px;flex-wrap:wrap}button{font:inherit;font-weight:700;padding:10px 18px;border-radius:12px;border:1px solid #C9A24E;background:#3B2416;color:#F5EEDF;cursor:pointer}button:last-of-type{background:#C9A24E;color:#22140D}.c{margin-left:auto;font-weight:700;font-variant-numeric:tabular-nums}.a{background:#4E5A3D;padding:10px 14px;border-radius:10px}';
  function answerOf(s) {
    if (ACTS[s.type]) return ACTS[s.type].answer(s, st());
    if (s.type === 'vote') return 'กขคง'[s.answer] + '. ' + s.options[s.answer] + '\n' + s.explain;
    if (s.type === 'cards') return s.cards.map(function (c) { return c[0] + ': ' + c[1]; }).join('\n');
    if (s.type === 'points') return s.pts.join('\n');
    if (s.type === 'order') return s.ids.map(function (id) { return C.timeline.find(function (e) { return e.id === id; }); }).sort(function (a, b) { return a.yearNum - b.yearNum; }).map(function (e, i) { return (i + 1) + '. ' + e.year + ' ' + e.title; }).join('\n');
    return '';
  }
  function openPresenter() {
    if (D.win && !D.win.closed) { D.win.focus(); return; }
    D.win = window.open('', 'ay-presenter', 'width=560,height=760');
    if (!D.win) { ui.toast('เบราว์เซอร์บล็อกหน้าต่างใหม่ ให้อนุญาตป๊อปอัปของหน้านี้ก่อน', 'info', 4500); return; }
    var d = D.win.document;
    d.title = 'จอครู'; d.head.innerHTML = '<meta charset="utf-8"><title>จอครู</title><style>' + PCSS + '</style>'; d.body.innerHTML = '';
    d.onclick = function (e) { var b = e.target.closest('button'); if (b && D) (b.dataset.n === '1' ? next : prev)(); };
    d.onkeydown = onKey;
    paintPresenter();
  }
  function paintPresenter() {
    if (!D.win || D.win.closed) return;
    var s = cur(), n = D.slides[D.i + 1], a = answerOf(s);
    D.win.document.body.innerHTML = '<div class="r"><button data-n="-1">ย้อนกลับ</button><button data-n="1">ถัดไป</button><span class="c"></span></div><small>สไลด์ ' + (D.i + 1) + ' / ' + D.slides.length + '</small><h1>' + esc(s.t) + '</h1>' + (s.q ? '<p>' + esc(s.q) + '</p>' : '') +
      (s.note ? '<h2>บันทึกครู</h2><p>' + esc(s.note) + '</p>' : '') + (a ? '<h2>' + (s.type === 'vote' || s.type === 'order' ? 'เฉลย' : 'เนื้อหาในสไลด์') + '</h2><p class="a">' + esc(a) + '</p>' : '') + (n ? '<h2>สไลด์ถัดไป</h2><p>' + esc(n.t) + '</p>' : '');
    paintPresenterClock();
  }
  function paintPresenterClock() {
    if (!D.win || D.win.closed) return;
    var c = D.win.document.querySelector('.c');
    if (c) c.textContent = (D.timer ? 'เหลือ ' + clock(left()) + ' · ' : '') + new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
  }

  /* ---------------- เปิดบทเรียนจริงแล้วกลับมา ---------------- */
  function live(id) {
    if (AY.game.isLocked(id)) { // ปลดล็อกชั่วคราวระหว่างสอน คืนค่าเดิมเมื่อจบ
      D.unlocked = true;
      AY.store.update(function (s) { s.settings.teacher = true; }, 'settings');
    }
    D.el.hidden = true; document.documentElement.classList.remove('deck-on'); panel(null); setPen(null);
    D.back = document.createElement('button');
    D.back.className = 'btn btn--gold dk-back'; D.back.innerHTML = icon('left') + 'กลับไปที่สไลด์';
    D.back.onclick = unlive;
    document.body.appendChild(D.back);
    AY.router.go(id);
  }
  function unlive() {
    D.back.remove(); D.back = null;
    while (ui.closeTopModal()) { /* ปิดหน้าต่างที่ค้างในบทเรียน */ }
    AY.router.go('teacher');
    D.el.hidden = false; document.documentElement.classList.add('deck-on'); paint(true); D.el.focus();
  }

  /* ---------------- ควบคุม ---------------- */
  function full() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () { ui.toast('เบราว์เซอร์ไม่อนุญาตให้เต็มจอ ลองกด F11', 'info'); });
    else ui.toast('เครื่องนี้ไม่รองรับปุ่มเต็มจอ', 'info');
  }
  function black() { D.black = !D.black; D.el.classList.toggle('is-black', D.black); }
  function onKey(e) {
    if (!D || D.el.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.querySelector('#modalRoot .modal')) return;
    if (e.target.closest && e.target.closest('input, textarea')) { if (e.key === 'Escape') e.target.blur(); return; }
    var k = e.key, onBtn = e.target.closest && e.target.closest('button, summary');
    if ((k === ' ' || k === 'Enter') && onBtn) return;
    var c = e.code; // ใช้ตำแหน่งปุ่ม จึงทำงานแม้แป้นพิมพ์เป็นภาษาไทย
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') next();
    else if (k === 'ArrowLeft' || k === 'PageUp') prev();
    else if (k === 'Home') go(0); else if (k === 'End') go(D.slides.length - 1);
    else if (k === 'Escape') { if (D.black) black(); else if (st().pop !== undefined && st().pop !== null) { st().pop = null; st().tab = 0; paint(); } else if (D.panel) panel(null); else setPen(null); }
    else if (c === 'KeyF') full(); else if (c === 'KeyB' || k === '.') black();
    else if (c === 'KeyT') panel('timer'); else if (c === 'KeyR') panel('pick'); else if (c === 'KeyS') panel('team');
    else if (c === 'KeyP') setPen(D.pen ? null : '#D7263D');
    else return;
    e.preventDefault();
  }
  var DO = {
    prev: prev, next: next, full: full, black: black, notes: openPresenter,
    show: function () { st().shown = true; AY.audio.play('correct'); paint(); },
    revote: function () { var x = st(); x.pick = null; x.votes = []; paint(); },
    live: function () { live(cur().live); },
    closepanel: function () { panel(null); },
    pause: function () { var t = D.timer; if (t.end) { t.left = left(); t.end = 0; } else t.end = Date.now() + t.left; tick(); },
    plus: function () { var t = D.timer; if (t.end) t.end = Math.max(t.end, Date.now()) + 60000; else t.left += 60000; t.rang = false; tick(); },
    stop: function () { D.timer = null; tick(); },
    roll: roll,
    names: function () {
      D.ctx.tools.names = D.el.querySelector('[data-names]').value.split(/\r?\n/).map(function (x) { return x.trim().slice(0, 60); }).filter(Boolean).slice(0, 200);
      D.picked = {}; D.lastPick = ''; D.ctx.save(); repanel(); ui.toast(icon('check') + ' บันทึกรายชื่อแล้ว', 'info', 1600);
    },
    addteam: function () { var T = D.ctx.tools.teams; T.push({ name: 'ทีม ' + (T.length + 1), score: 0 }); D.ctx.save(); repanel(); },
    delteam: function () { D.ctx.tools.teams.pop(); D.ctx.save(); repanel(); },
    zero: function () { D.ctx.tools.teams.forEach(function (t) { t.score = 0; }); D.ctx.save(); repanel(); },
    undo: function () { st().ink.pop(); drawInk(); },
    wipe: function () { st().ink = []; drawInk(); },
    nopen: function () { setPen(null); },
    exit: function () { ui.confirm('จบการสอน', 'ปิดสไลด์แล้วกลับหน้าครู? คะแนนทีมและรายชื่อบันทึกไว้แล้ว ส่วนผลลงมติและรอยปากกาจะหายไป', 'จบการสอน').then(function (y) { if (y) close(); }); }
  };
  function onClick(e) {
    if (D.black) { black(); return; }
    var b = e.target.closest('button, [role="button"]'); if (!b || b.disabled) return;
    var d = b.dataset, x = st(), A = ACTS[cur().type];
    if (A && b.closest('.dk-stage')) { if (A.click(b, x, cur())) { paint(); if (!b.isConnected) D.el.focus({ preventScroll: true }); } return; }
    if (d.dk) DO[d.dk]();
    else if (d.panelBtn) panel(d.panelBtn);
    else if (d.dkMin) { startTimer(+d.dkMin); panel(null); }
    else if (d.card) { openCard(+d.card); paint(); }
    else if (d.v) { x.votes[+d.v] = Math.max(0, (x.votes[+d.v] || 0) + (+d.d)); paint(); }
    else if (d.o && cur().type === 'sim') { if (x.pick === null) { x.pick = +d.o; AY.audio.play('page'); paint(); } }
    else if (d.ts) { var t = D.ctx.tools.teams[+d.ts]; t.score = ui.clamp(t.score + (+d.d), 0, 9999); D.ctx.save(); AY.audio.play('coin'); repanel(); }
    else if (d.go) { panel(null); go(+d.go); }
    else if (d.pen) setPen(D.pen === d.pen ? null : d.pen);
    if (!b.isConnected && D) D.el.focus({ preventScroll: true });
  }
  function close() {
    if (!D) return;
    clearInterval(D.iv); window.removeEventListener('pagehide', close); window.removeEventListener('resize', D.onResize); document.removeEventListener('keydown', onKey);
    if (D.cleanup) D.cleanup();
    if (D.win && !D.win.closed) D.win.close();
    if (D.back) D.back.remove();
    if (D.unlocked) { AY.store.update(function (s) { s.settings.teacher = false; }, 'settings'); AY.store.flush(); }
    if (document.fullscreenElement) document.exitFullscreen();
    D.el.remove(); document.documentElement.classList.remove('deck-on'); D = null;
  }

  function open(n, ctx) {
    var info = C.classStations.find(function (q) { return q.id === n; });
    close();
    var el = document.createElement('div');
    el.className = 'deck'; el.tabIndex = -1; el.setAttribute('role', 'application'); el.setAttribute('aria-label', 'โหมดสอนในห้อง: ' + info.title);
    function tool(act, ic, label, attr) { return '<button ' + (attr || 'data-dk="' + act + '"') + ' title="' + label + '">' + icon(ic) + '<span>' + label + '</span></button>'; }
    el.innerHTML = '<div class="dk-prog"><i></i></div><div class="dk-stage"></div><canvas class="dk-ink"></canvas>' +
      '<div class="dk-timer" hidden><b role="timer"></b><button data-dk="pause" aria-label="หยุดหรือเดินเวลา"></button><button data-dk="plus" aria-label="เพิ่ม 1 นาที">+1</button><button data-dk="stop" aria-label="ปิดนาฬิกา">' + icon('close') + '</button></div>' +
      '<aside class="dk-panel" hidden></aside>' +
      '<div class="dk-pens"><button data-pen="#D7263D" style="--p:#D7263D" aria-label="ปากกาแดง"></button><button data-pen="#1B6FD1" style="--p:#1B6FD1" aria-label="ปากกาน้ำเงิน"></button><button data-pen="#F2C230" style="--p:#F2C230" aria-label="ปากกาเหลือง"></button><button data-dk="undo">ย้อน</button><button data-dk="wipe">ล้าง</button><button data-dk="nopen">ปิดปากกา</button></div>' +
      '<nav class="dk-bar" aria-label="เครื่องมือสอน"><button class="dk-nav" data-dk="prev" aria-label="ย้อนกลับ">' + icon('left') + '</button><button class="dk-count" data-panel-btn="list" data-count title="สไลด์ทั้งหมด"></button><button class="dk-nav" data-dk="next" aria-label="ถัดไป">' + icon('right') + '</button>' +
        '<div class="dk-tools">' + tool('', 'clock', 'จับเวลา', 'data-panel-btn="timer"') + tool('', 'users', 'สุ่มชื่อ', 'data-panel-btn="pick"') + tool('', 'trophy', 'คะแนนทีม', 'data-panel-btn="team"') + tool('', 'edit', 'ปากกา', 'data-pen="#D7263D"') +
        tool('notes', 'scroll', 'จอครู') + tool('black', 'eye', 'จอดำ') + tool('full', 'zoomin', 'เต็มจอ') + tool('', 'help', 'ปุ่มลัด', 'data-panel-btn="help"') + tool('exit', 'close', 'จบ') + '</div></nav>';
    document.body.appendChild(el);
    D = { el: el, slides: C.classSlides(n), i: 0, state: {}, ctx: ctx, timer: null, pen: null, panel: null, picked: {}, lastPick: '', black: false };
    document.documentElement.classList.add('deck-on');
    el.addEventListener('click', onClick);
    el.addEventListener('change', function (e) { var i = e.target.dataset.team; if (i !== undefined) { ctx.tools.teams[+i].name = e.target.value.trim() || 'ทีม ' + (+i + 1); ctx.save(); } });
    document.addEventListener('keydown', onKey);
    D.onResize = function () { if (!el.hidden) drawInk(); };
    window.addEventListener('resize', D.onResize);
    D.iv = setInterval(tick, 250);
    window.addEventListener('pagehide', close); // ปิดแท็บกลางคัน: คืนค่าการล็อกบทเรียนและปิดจอครู
    bindInk(); paint(true); el.focus();
  }

  var ACTS = {};
  AY.classroom = { open: open, close: close, isOpen: function () { return !!D; }, acts: ACTS, kit: { options: options, counter: counter } };
})(window.AY);
