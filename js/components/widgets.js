/* =========================================================
   WIDGETS — Component ที่ใช้ร่วมกันหลายหน้า
   Quiz, Mission panel, Lesson header/footer, Story player,
   Zoom viewer, 3D viewer, Before/After slider
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon;
  var W = AY.widgets = {};

  /* ---------------- Lesson header ---------------- */
  var LEARN = !!AY.LEARN;
  /** เว็บเรียนรู้มีเฉพาะ 5 หัวข้อบนแผนที่ เรียงตามลำดับนี้ */
  W.TOPICS = ['politics', 'society', 'economy', 'foreign', 'arts'];

  W.lessonHead = function (id, lead) {
    var l = AY.content.lessons.find(function (x) { return x.id === id; });
    var no = LEARN ? W.TOPICS.indexOf(id) + 1 : l.no;
    return '<header class="lesson-head">' +
      '<div class="lesson-head__no" aria-hidden="true">' + (no < 10 ? '0' : '') + no + '</div>' +
      '<div class="lesson-head__text">' +
        '<p class="lesson-head__tag">' + (LEARN ? 'หัวข้อที่ ' : 'บทที่ ') + no + ' · ' + esc(l.tag || '') + '</p>' +
        '<h1 class="lesson-head__title">' + esc(l.title) + '</h1>' +
        (lead ? '<p class="lesson-head__lead">' + lead + '</p>' : '') +
        W.voice('lesson-' + id, { compact: true }) +
      '</div></header>';
  };

  /* ---------------- Mission panel ---------------- */
  W.missions = function (id) {
    if (LEARN) return '';
    var tasks = AY.game.taskProgress(id), pct = AY.game.lessonPct(id), done = AY.game.isDone(id);
    return '<aside class="missions ' + (done ? 'is-done' : '') + '" data-missions="' + id + '" aria-label="ภารกิจประจำบทเรียน">' +
      '<div class="missions__head">' + icon('flag') + '<h2>ภารกิจประจำบท</h2><span class="missions__pct">' + pct + '%</span></div>' +
      '<div class="bar"><span style="width:' + pct + '%"></span></div>' +
      '<ul>' + tasks.map(function (t) {
        return '<li class="' + (t.done ? 'is-done' : '') + '"><span class="tick">' + (t.done ? icon('check') : '') + '</span>' +
          '<span>' + esc(t.label) + '</span><em>' + t.cur + '/' + t.target + '</em></li>';
      }).join('') + '</ul>' +
      (done ? '<p class="missions__done">' + icon('trophy') + ' ผ่านบทเรียนนี้แล้ว</p>' : '<p class="missions__hint">ทำภารกิจครบเพื่อรับ +50 XP และปลดล็อกบทถัดไป</p>') +
      '</aside>';
  };
  /** อัปเดตแผงภารกิจทุกจุดบนหน้าแบบไม่ต้อง render หน้าใหม่ */
  W.refreshMissions = function (root) {
    ui.$$('[data-missions]', root).forEach(function (el) {
      var tmp = document.createElement('div');
      tmp.innerHTML = W.missions(el.getAttribute('data-missions'));
      el.replaceWith(tmp.firstChild);
    });
  };

  /* ---------------- Lesson footer (ก่อนหน้า/ถัดไป) ---------------- */
  W.lessonFoot = function (id) {
    if (LEARN) {
      var k = W.TOPICS.indexOf(id), nx = AY.content.lessons.find(function (x) { return x.id === W.TOPICS[(k + 1) % W.TOPICS.length]; });
      return '<nav class="lesson-foot" aria-label="เปลี่ยนหัวข้อ">' +
        '<a class="foot-link foot-link--prev" href="#/home">' + icon('map') + '<span><small>กลับไปที่</small>แผนที่กรุงศรีอยุธยา</span></a>' +
        '<a class="foot-link foot-link--next" href="#/' + nx.id + '"><span><small>หัวข้อถัดไป</small>' + esc(nx.title) + '</span>' + icon('right') + '</a></nav>';
    }
    var L = AY.content.lessons, i = L.findIndex(function (x) { return x.id === id; });
    var prev = L[i - 1], next = L[i + 1];
    function link(l, dir) {
      if (!l) return '<span></span>';
      var locked = AY.game.isLocked(l.id);
      return '<a class="foot-link foot-link--' + dir + (locked ? ' is-locked' : '') + '" href="#/' + l.id + '">' +
        (dir === 'prev' ? icon('left') : '') +
        '<span><small>' + (dir === 'prev' ? 'บทก่อนหน้า' : 'บทถัดไป') + (locked ? ' · ล็อกอยู่' : '') + '</small>' + esc(l.title) + '</span>' +
        (dir === 'next' ? (locked ? icon('lock') : icon('right')) : '') + '</a>';
    }
    return '<nav class="lesson-foot" aria-label="เปลี่ยนบทเรียน">' + link(prev, 'prev') + link(next, 'next') + '</nav>';
  };

  /* ---------------- Think prompt ---------------- */
  W.think = function (text) {
    return '<div class="think">' + icon('brain') + '<p><b>คิดต่อ</b> ' + esc(text) + '</p></div>';
  };
  W.verify = function (text) {
    if (!text) return '';
    return '<p class="verify" title="' + esc(text) + '">' + icon('help') + '<span><b>ควรตรวจสอบเพิ่มเติม:</b> ' + esc(text) + '</span></p>';
  };

  /* ---------------- Quiz ---------------- */
  /** q = {id, q, options, answer, explain} */
  W.quiz = function (q, n) {
    var rec = AY.store.get().quiz[q.id];
    var solved = rec && rec.correct;
    return '<div class="quiz ' + (solved ? 'is-solved' : '') + '" data-quiz="' + q.id + '">' +
      '<p class="quiz__q">' + (n ? '<span class="quiz__n">' + n + '</span>' : '') + esc(q.q) + '</p>' +
      '<div class="quiz__opts" role="group">' + q.options.map(function (o, i) {
        var cls = solved && i === q.answer ? ' is-correct' : '';
        return '<button class="quiz__opt' + cls + '" data-opt="' + i + '" ' + (solved ? 'disabled' : '') + '><span class="quiz__key">' + 'กขคง'[i] + '</span><span>' + esc(o) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="quiz__fb" aria-live="polite">' + (solved ? W.quizFb(true, q) : '') + '</div></div>';
  };
  W.quizFb = function (ok, q, retry) {
    return '<div class="fb fb--' + (ok ? 'ok' : 'no') + '">' + icon(ok ? 'check' : 'help') +
      '<div><b>' + (ok ? 'ถูกต้อง' : 'ยังไม่ถูก ลองพิจารณาอีกครั้ง') + '</b>' +
      (ok ? '<p>' + esc(q.explain) + '</p>' : '<p>คำใบ้: อ่านโจทย์อีกครั้ง แล้วตัดตัวเลือกที่ขัดกับข้อมูลในบทเรียนออก</p>') +
      (retry ? '<button class="btn btn--sm btn--ghost" data-retry>ลองใหม่</button>' : '') + '</div></div>';
  };
  /** ผูกการทำงานของ quiz ทุกตัวใน root; bank = {id: q} */
  W.bindQuizzes = function (root, bank, onAnswer) {
    root.addEventListener('click', function (e) {
      var opt = e.target.closest('.quiz__opt');
      var retry = e.target.closest('[data-retry]');
      var box = e.target.closest('.quiz');
      if (!box) return;
      var q = bank[box.getAttribute('data-quiz')];
      if (!q) return;
      if (retry) {
        ui.$$('.quiz__opt', box).forEach(function (b) { b.disabled = false; b.classList.remove('is-wrong'); });
        ui.$('.quiz__fb', box).innerHTML = '';
        return;
      }
      if (!opt || opt.disabled) return;
      var i = +opt.getAttribute('data-opt'), ok = i === q.answer;
      AY.game.answer(q.id, ok);
      AY.audio.play(ok ? 'correct' : 'wrong');
      if (ok) {
        ui.$$('.quiz__opt', box).forEach(function (b) { b.disabled = true; });
        opt.classList.add('is-correct');
        box.classList.add('is-solved');
      } else {
        opt.classList.add('is-wrong');
        ui.$$('.quiz__opt', box).forEach(function (b) { b.disabled = true; });
      }
      ui.$('.quiz__fb', box).innerHTML = W.quizFb(ok, q, !ok);
      if (onAnswer) onAnswer(q, ok);
    });
  };
  W.bank = function (list) { var b = {}; list.forEach(function (q) { b[q.id] = q; }); return b; };

  /* ---------------- Story player (คลิปแอนิเมชันสั้น) ---------------- */
  /** opts: {id, art(fn->svg), scenes:[{cap,fx}], video} */
  W.storyPlayer = function (opts) {
    if (opts.video) {
      return '<figure class="player"><video src="' + esc(opts.video) + '" controls preload="metadata" playsinline></video></figure>';
    }
    return '<figure class="player" data-player="' + esc(opts.id) + '">' +
      '<div class="player__stage">' + opts.scenes.map(function (s, i) {
        var art = (opts.arts && opts.arts[i]) || opts.art;
        return '<div class="player__scene fx-' + (s.fx || 'zoom-in') + (i === 0 ? ' is-on' : '') + '">' + art + '</div>';
      }).join('') +
      '<p class="player__cap" aria-live="polite">' + esc(opts.scenes[0].cap) + '</p>' +
      '<button class="player__big" data-pl="play" aria-label="เล่นคลิป">' + icon('play') + '</button></div>' +
      '<figcaption class="player__bar">' +
        '<button class="iconbtn" data-pl="toggle" aria-label="เล่น/หยุด">' + icon('play') + '</button>' +
        '<div class="player__track">' + opts.scenes.map(function () { return '<span><i></i></span>'; }).join('') + '</div>' +
        '<button class="iconbtn" data-pl="replay" aria-label="เล่นใหม่">' + icon('replay') + '</button>' +
        '<label class="player__tts"><input type="checkbox" data-pl="tts" ' + (AY.store.get().settings.narration ? 'checked' : '') + '> เสียงบรรยาย</label>' +
      '</figcaption></figure>';
  };
  W.bindPlayer = function (root, scenes, onWatched, voiceKey) {
    var el = root.querySelector('[data-player]');
    if (!el) return function () {};
    var idx = 0, playing = false, timer = null, start = 0, DUR = 5200, raf = null, hasVoice = false;
    // ถ้ามีเสียงบรรยายที่บันทึกไว้ ใช้แทนเสียงสังเคราะห์ และยืดเวลาแต่ละฉากให้พอดีกับความยาวเสียง
    if (voiceKey) AY.voice.resolve(voiceKey).then(function (r) {
      hasVoice = !!r;
      if (!r) return;
      var tts = el.querySelector('.player__tts');
      if (tts) tts.innerHTML = icon('check') + ' ใช้เสียงบรรยายที่บันทึกไว้';
      var probe = new Audio(r.url);
      probe.onloadedmetadata = function () { if (isFinite(probe.duration) && probe.duration > 4) DUR = Math.max(3500, probe.duration * 1000 / scenes.length); };
    });
    var speak = function (text) { if (!hasVoice) AY.audio.speak(text); };
    var sceneEls = ui.$$('.player__scene', el), bars = ui.$$('.player__track i', el), cap = ui.$('.player__cap', el);
    var toggleBtn = el.querySelector('[data-pl="toggle"]');

    function show(i) {
      idx = i;
      sceneEls.forEach(function (s, j) { s.classList.toggle('is-on', j === i); if (j === i) { s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; } });
      bars.forEach(function (b, j) { b.style.width = j < i ? '100%' : '0%'; });
      cap.textContent = scenes[i].cap;
      cap.classList.remove('is-in'); void cap.offsetWidth; cap.classList.add('is-in');
      if (playing) speak(scenes[i].cap);
    }
    function tick() {
      if (!playing) return;
      var p = Math.min(1, (performance.now() - start) / DUR);
      if (bars[idx]) bars[idx].style.width = (p * 100) + '%';
      if (p >= 1) {
        if (idx < scenes.length - 1) { show(idx + 1); start = performance.now(); }
        else { stop(true); el.classList.add('is-ended'); if (onWatched) onWatched(); return; }
      }
      raf = requestAnimationFrame(tick);
    }
    function play() {
      if (el.classList.contains('is-ended')) { el.classList.remove('is-ended'); show(0); }
      playing = true; el.classList.add('is-playing');
      toggleBtn.innerHTML = icon('pause');
      start = performance.now() - (parseFloat(bars[idx].style.width || 0) / 100) * DUR;
      if (hasVoice) {
        var cur = AY.voice.playing();
        if (cur && el.dataset.voiceOn === '1') cur.play();
        else { el.dataset.voiceOn = '1'; AY.voice.play(voiceKey); }
      } else speak(scenes[idx].cap);
      raf = requestAnimationFrame(tick);
    }
    function stop(reset) {
      playing = false; el.classList.remove('is-playing');
      toggleBtn.innerHTML = icon('play');
      cancelAnimationFrame(raf); AY.audio.stopSpeak();
      var cur = AY.voice.playing();
      if (cur && el.dataset.voiceOn === '1') { if (reset === true) { AY.voice.stop(); el.dataset.voiceOn = '0'; } else cur.pause(); }
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pl]'); if (!b) return;
      var a = b.getAttribute('data-pl');
      if (a === 'play') play();
      else if (a === 'toggle') { playing ? stop() : play(); }
      else if (a === 'replay') { stop(true); el.classList.remove('is-ended'); show(0); play(); }
    });
    el.addEventListener('change', function (e) {
      if (e.target.matches('[data-pl="tts"]')) {
        AY.store.update(function (s) { s.settings.narration = e.target.checked; }, 'settings');
        if (!e.target.checked) AY.audio.stopSpeak();
        else if (!AY.audio.canSpeak()) ui.toast('เครื่องนี้ไม่มีเสียงอ่านภาษาไทย คำบรรยายจะแสดงเป็นข้อความแทน', 'info', 3600);
      }
    });
    return function () { stop(true); };
  };

  /* ---------------- Zoom viewer ---------------- */
  W.zoomer = function (inner) {
    return '<div class="zoomer" data-zoomer><div class="zoomer__canvas">' + inner + '</div>' +
      '<div class="zoomer__tools">' +
        '<button class="iconbtn" data-z="in" aria-label="ซูมเข้า">' + icon('zoomin') + '</button>' +
        '<button class="iconbtn" data-z="out" aria-label="ซูมออก">' + icon('zoomout') + '</button>' +
        '<button class="iconbtn" data-z="reset" aria-label="รีเซ็ตมุมมอง">' + icon('reset') + '</button>' +
      '</div><p class="zoomer__hint">เลื่อนล้อเมาส์หรือใช้สองนิ้วเพื่อซูม · ลากเพื่อเลื่อนภาพ</p></div>';
  };
  W.bindZoomer = function (root) {
    var el = root.querySelector('[data-zoomer]'); if (!el) return;
    var cv = el.querySelector('.zoomer__canvas');
    var s = 1, tx = 0, ty = 0, pointers = {}, lastDist = 0, last = null;
    function apply() {
      s = ui.clamp(s, 1, 5);
      var maxX = (s - 1) * el.clientWidth / 2, maxY = (s - 1) * el.clientHeight / 2;
      tx = ui.clamp(tx, -maxX, maxX); ty = ui.clamp(ty, -maxY, maxY);
      cv.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + s + ')';
      el.classList.toggle('is-zoomed', s > 1.01);
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-z]'); if (!b) return;
      var a = b.getAttribute('data-z');
      if (a === 'in') s *= 1.4; else if (a === 'out') s /= 1.4; else { s = 1; tx = ty = 0; }
      apply();
    });
    el.addEventListener('wheel', function (e) { e.preventDefault(); s *= e.deltaY < 0 ? 1.12 : 1 / 1.12; apply(); }, { passive: false });
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('[data-z]')) return;
      el.setPointerCapture(e.pointerId);
      pointers[e.pointerId] = [e.clientX, e.clientY];
      last = [e.clientX, e.clientY];
    });
    el.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (lastDist) { s *= d / lastDist; apply(); }
        lastDist = d;
      } else if (last) {
        tx += e.clientX - last[0]; ty += e.clientY - last[1];
        last = [e.clientX, e.clientY]; apply();
      }
    });
    function up(e) { delete pointers[e.pointerId]; lastDist = 0; last = null; }
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };

  /** เปิดแผนที่/ภาพจริงแบบซูมได้ในหน้าต่าง */
  W.realMap = function (keys, title) {
    var k = AY.media.pick(keys); if (!k) return;
    ui.modal({
      title: title, size: 'xl',
      html: W.zoomer(AY.media.photo([k], { fit: 'contain', caption: false, eager: true })) +
        '<p class="photo-credit">' + esc(AY.IMG[k].caption) + '<br><small>' + esc(AY.media.credit(k)) + '</small></p>',
      onMount: function (api) { W.bindZoomer(api.el); }
    });
  };
  /** บรรทัดเครดิตภาพใต้เนื้อหา */
  W.credit = function (keys) {
    var k = AY.media.pick(keys);
    return k ? '<p class="photo-credit">' + icon('eye') + '<span>' + esc(AY.IMG[k].caption) + ' · <small>' + esc(AY.media.credit(k)) + '</small></span></p>' : '';
  };

  /* ---------------- โมเดล 3 มิติ (วาดโดย AY.model3d) ---------------- */
  function spinTools(zoom) {
    return '<div class="tt__tools"><button class="btn btn--sm btn--ghost" data-tt="auto">' + icon('rotate') + '<span>หมุนอัตโนมัติ</span></button>' +
      '<input type="range" min="0" max="360" value="20" data-tt="angle" aria-label="มุมหมุน">' +
      (zoom ? '<button class="iconbtn" data-tt="in" aria-label="ซูมเข้า">' + icon('zoomin') + '</button><button class="iconbtn" data-tt="out" aria-label="ซูมออก">' + icon('zoomout') + '</button><button class="iconbtn" data-tt="reset" aria-label="รีเซ็ตมุมมอง">' + icon('reset') + '</button>' : '') + '</div>';
  }
  W.model3d = function (name) {
    return '<div class="tt" data-tt-box><canvas class="tt__canvas" tabindex="0" role="img" aria-label="โมเดล 3 มิติ ' + esc(name) + ' ใช้ปุ่มลูกศรเพื่อหมุน"></canvas>' + spinTools(true) +
      '<p class="zoomer__hint">ลากเพื่อหมุนได้ทุกทิศ · เลื่อนล้อเมาส์หรือใช้สองนิ้วเพื่อซูม · แบบจำลองเชิงสันนิษฐาน</p></div>';
  };
  W.bindModel3d = function (root, shape) {
    var el = root.querySelector('[data-tt-box]'), cv = el.querySelector('canvas'), range = el.querySelector('[data-tt="angle"]'), auto = el.querySelector('[data-tt="auto"]');
    var m = AY.model3d.mount(cv, shape, function (api) { range.value = api.angle(); auto.lastChild.textContent = api.isAuto() ? 'หยุดหมุน' : 'หมุนอัตโนมัติ'; });
    var ps = {}, dist = 0;
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-tt]'); if (!b) return;
      var a = b.dataset.tt;
      if (a === 'auto') m.auto(!m.isAuto()); else if (a === 'in') m.zoom(1.25); else if (a === 'out') m.zoom(0.8); else m.reset();
    });
    range.addEventListener('input', function () { m.setAngle(+range.value); });
    cv.addEventListener('wheel', function (e) { e.preventDefault(); m.zoom(e.deltaY < 0 ? 1.1 : 1 / 1.1); }, { passive: false });
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); ps[e.pointerId] = [e.clientX, e.clientY]; dist = 0; });
    cv.addEventListener('pointermove', function (e) {
      var o = ps[e.pointerId]; if (!o) return;
      var n = ps[e.pointerId] = [e.clientX, e.clientY], k = Object.keys(ps);
      if (k.length === 2) {
        var d = Math.hypot(ps[k[0]][0] - ps[k[1]][0], ps[k[0]][1] - ps[k[1]][1]);
        if (dist) m.zoom(d / dist); dist = d;
      } else m.turn((n[0] - o[0]) * 0.01, (n[1] - o[1]) * 0.008);
    });
    function up(e) { delete ps[e.pointerId]; dist = 0; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
      if (d) { e.preventDefault(); m.turn(d[0], d[1]); } else if (e.key === '+' || e.key === '=') m.zoom(1.2); else if (e.key === '-') m.zoom(1 / 1.2);
    });
    return m.destroy;
  };

  /* ---------------- แผ่นจัดแสดงหมุนได้: หน้าเป็นภาพ หลังเป็นป้ายข้อมูล ---------------- */
  W.panel3d = function (front, e) {
    return '<div class="tt" data-tt-box><div class="tt__stage"><div class="p3d"><div class="p3d__f">' + front + '</div>' +
      '<div class="p3d__b"><b>' + esc(e.name) + '</b><small>' + esc(e.period) + '</small><p>' + esc(e.meaning) + '</p></div><i class="p3d__l"></i><i class="p3d__r"></i></div></div>' + spinTools(false) +
      '<p class="zoomer__hint">ลากซ้าย–ขวาเพื่อหมุนดูด้านหน้าและป้ายข้อมูลด้านหลัง</p></div>';
  };
  W.bindPanel3d = function (root) {
    var el = root.querySelector('[data-tt-box]'), obj = el.querySelector('.p3d'), range = el.querySelector('[data-tt="angle"]'), stage = el.querySelector('.tt__stage'), btn = el.querySelector('[data-tt="auto"]');
    var ang = 20, auto = false, raf = null, dragX = null;
    function apply() { obj.style.transform = 'rotateX(-6deg) rotateY(' + ang + 'deg)'; range.value = ((ang % 360) + 360) % 360; }
    function loop() { if (!auto) return; ang += 0.6; apply(); raf = requestAnimationFrame(loop); }
    function setAuto(on) { auto = on; cancelAnimationFrame(raf); btn.lastChild.textContent = on ? 'หยุดหมุน' : 'หมุนอัตโนมัติ'; if (on) loop(); }
    btn.addEventListener('click', function () { setAuto(!auto); });
    range.addEventListener('input', function () { setAuto(false); ang = +range.value; apply(); });
    stage.addEventListener('pointerdown', function (e) { dragX = e.clientX; stage.setPointerCapture(e.pointerId); setAuto(false); });
    stage.addEventListener('pointermove', function (e) { if (dragX == null) return; ang += (e.clientX - dragX) * 0.6; dragX = e.clientX; apply(); });
    stage.addEventListener('pointerup', function () { dragX = null; });
    stage.addEventListener('pointercancel', function () { dragX = null; });
    apply();
    return function () { setAuto(false); };
  };

  /* ---------------- Before / After slider ---------------- */
  W.beforeAfter = function (beforeSvg, afterHtml, afterIsPhoto) {
    return '<div class="ba" data-ba style="--pos:50%">' +
      '<div class="ba__layer ba__after">' + afterHtml + '<span class="ba__tag ba__tag--r">' + (afterIsPhoto ? 'ภาพถ่ายสภาพปัจจุบัน' : 'สภาพปัจจุบัน') + '</span></div>' +
      '<div class="ba__layer ba__before">' + beforeSvg + '<span class="ba__tag">อดีต (ภาพวาดสันนิษฐาน)</span></div>' +
      '<div class="ba__handle" aria-hidden="true"><span>' + icon('left') + icon('right') + '</span></div>' +
      '<input type="range" min="0" max="100" value="50" aria-label="เลื่อนเปรียบเทียบภาพอดีตกับปัจจุบัน">' +
      '</div><p class="zoomer__hint">เลื่อนแถบเพื่อเปรียบเทียบ · ' + (afterIsPhoto ? 'ซ้าย: ภาพวาดสันนิษฐานสภาพเมื่อสร้างเสร็จ ขวา: ภาพถ่ายจริงในปัจจุบัน' : 'ภาพวาดประกอบ ไม่ใช่ภาพถ่ายจริง') + '</p>';
  };
  W.bindBeforeAfter = function (root) {
    var el = root.querySelector('[data-ba]'); if (!el) return;
    var r = el.querySelector('input');
    r.addEventListener('input', function () { el.style.setProperty('--pos', r.value + '%'); });
  };

  /* ---------------- Voice bar: ฟัง / อัดเสียง / อัปโหลด ---------------- */
  /** opts: { label, student (นักเรียนอัดได้เสมอ), compact } */
  W.voice = function (key, opts) {
    opts = opts || {};
    return '<div class="voice ' + (opts.compact ? 'voice--compact' : '') + '" data-voice="' + esc(key) + '" data-student="' + (opts.student ? 1 : 0) + '" data-label="' + esc(opts.label || '') + '"></div>';
  };
  function canEdit(el) { return el.dataset.student === '1' || AY.store.get().settings.voiceEdit; }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + ('0' + (sec % 60)).slice(-2); }
  var recTimer = null, recKey = null;

  W.hydrateVoice = function (el) {
    var key = el.dataset.voice, edit = canEdit(el), student = el.dataset.student === '1';
    el.dataset.ready = '1';
    if (recKey === key && AY.voice.recorder) {
      el.hidden = false;
      el.innerHTML = '<span class="voice__rec"><i></i>กำลังอัดเสียง <b data-vtime>' + fmt((Date.now() - AY.voice.recorder.started) / 1000) + '</b></span>' +
        '<button class="btn btn--sm btn--danger" data-vact="stop">' + icon('save') + 'หยุดและบันทึก</button>' +
        '<button class="btn btn--sm btn--ghost" data-vact="cancel">ยกเลิก</button>';
      return;
    }
    AY.voice.resolve(key).then(function (r) {
      if (!el.isConnected) return;
      var playing = AY.voice.playing() && el.dataset.playing === '1';
      var html = '';
      if (r) {
        html += '<button class="btn btn--sm btn--gold" data-vact="play">' + icon(playing ? 'pause' : 'sound') + (playing ? 'หยุดเสียง' : (student ? 'ฟังคำตอบของฉัน' : 'ฟังเสียงบรรยาย')) + '</button>' +
          '<span class="voice__src">' + (r.source === 'recorded' ? icon('check') + 'เสียงที่บันทึกไว้' : icon('music') + 'ไฟล์เสียงประกอบ') + '</span>';
      }
      if (edit) {
        html += '<span class="voice__tools">' +
          (AY.voice.supported.record ? '<button class="btn btn--sm btn--ghost" data-vact="rec">' + icon('sparkle') + (r ? 'อัดใหม่' : (student ? 'อัดเสียงตอบ' : 'อัดเสียงบรรยาย')) + '</button>' : '') +
          '<label class="btn btn--sm btn--ghost">' + icon('download') + 'อัปโหลดไฟล์เสียง<input type="file" accept="audio/*" data-vfile hidden></label>' +
          (r && r.source === 'recorded' ? '<button class="iconbtn" data-vact="dl" title="ดาวน์โหลดไฟล์เสียง" aria-label="ดาวน์โหลดไฟล์เสียง">' + icon('save') + '</button>' +
            '<button class="iconbtn" data-vact="del" title="ลบเสียง" aria-label="ลบเสียง">' + icon('trash') + '</button>' : '') +
          '</span>';
      }
      el.hidden = !html;
      el.innerHTML = html ? '<span class="voice__ic">' + icon('sound') + '</span>' + html : '';
    });
  };
  function refreshVoice(key) {
    ui.$$('[data-voice]').forEach(function (el) { if (!key || el.dataset.voice === key) W.hydrateVoice(el); });
  }
  AY.bus.on('voice', refreshVoice);
  AY.store.subscribe(function (s, why) { if (why === 'settings') refreshVoice(); });

  // ตั้งค่า voice bar อัตโนมัติเมื่อมีการเพิ่มลงในหน้า (รวมถึงใน modal)
  new MutationObserver(function () {
    ui.$$('[data-voice]:not([data-ready])').forEach(W.hydrateVoice);
  }).observe(document.body, { childList: true, subtree: true });

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vact]'); if (!b) return;
    var el = b.closest('[data-voice]'), key = el.dataset.voice, act = b.dataset.vact;
    if (act === 'play') {
      if (el.dataset.playing === '1' && AY.voice.playing()) { AY.voice.stop(); el.dataset.playing = '0'; W.hydrateVoice(el); return; }
      ui.$$('[data-voice][data-playing="1"]').forEach(function (o) { o.dataset.playing = '0'; W.hydrateVoice(o); });
      el.dataset.playing = '1';
      AY.voice.play(key, function () { el.dataset.playing = '0'; if (el.isConnected) W.hydrateVoice(el); }).then(function () { W.hydrateVoice(el); });
    }
    if (act === 'rec') {
      if (AY.voice.recorder) { ui.toast('กำลังอัดเสียงอีกรายการอยู่ กดหยุดก่อน', 'info'); return; }
      AY.voice.stop();
      AY.voice.startRecording().then(function () {
        recKey = key; W.hydrateVoice(el);
        AY.audio.setMusicPaused && AY.audio.setMusicPaused(true);
        recTimer = setInterval(function () {
          var t = ui.$('[data-voice="' + key + '"] [data-vtime]');
          var sec = (Date.now() - AY.voice.recorder.started) / 1000;
          if (t) t.textContent = fmt(sec);
          if (sec > 300) { var s = ui.$('[data-voice="' + key + '"] [data-vact="stop"]'); if (s) s.click(); }
        }, 500);
      }).catch(function (err) {
        ui.toast('เปิดไมโครโฟนไม่ได้: ' + (err && err.name === 'NotAllowedError' ? 'ยังไม่ได้อนุญาตให้ใช้ไมโครโฟน' : 'เบราว์เซอร์ไม่รองรับ') + ' ลองใช้ "อัปโหลดไฟล์เสียง" แทน', 'info', 4200);
      });
    }
    if (act === 'stop' || act === 'cancel') {
      clearInterval(recTimer); recTimer = null;
      AY.audio.setMusicPaused && AY.audio.setMusicPaused(false);
      if (act === 'cancel') { AY.voice.cancelRecording(); recKey = null; W.hydrateVoice(el); return; }
      AY.voice.stopRecording().then(function (blob) {
        recKey = null;
        if (!blob || blob.size < 1200) { ui.toast('เสียงสั้นเกินไป ลองอัดใหม่อีกครั้ง', 'info'); W.hydrateVoice(el); return; }
        return AY.voice.put(key, blob, 'recorded').then(function () {
          ui.toast(icon('check') + ' บันทึกเสียงแล้ว', 'info');
          AY.audio.play('correct');
          if (/^answer-/.test(key)) AY.game.mark('voice:' + key, 15);
        });
      });
    }
    if (act === 'del') {
      ui.confirm('ลบเสียง', 'ลบเสียงที่บันทึกไว้ของ "' + esc(AY.voice.label(key)) + '"?', 'ลบเสียง').then(function (y) { if (y) AY.voice.del(key); });
    }
    if (act === 'dl') {
      AY.voice.get(key).then(function (rec) { if (rec) ui.download(key + '.' + AY.voice.extFor(rec.type), rec.blob); });
    }
  });
  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-vfile]')) return;
    var f = e.target.files[0], el = e.target.closest('[data-voice]');
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) { ui.toast('ไฟล์ใหญ่เกิน 25 MB', 'info'); return; }
    AY.voice.put(el.dataset.voice, f, f.name).then(function () { ui.toast(icon('check') + ' เพิ่มไฟล์เสียง "' + esc(f.name) + '" แล้ว', 'info'); });
  });

  /* ---------------- Tabs helper ---------------- */
  W.tabs = function (name, items, active) {
    return '<div class="tabs" role="tablist" data-tabs="' + name + '">' + items.map(function (t) {
      return '<button role="tab" class="tab ' + (t.id === active ? 'is-active' : '') + '" aria-selected="' + (t.id === active) + '" data-tab="' + t.id + '">' + (t.icon ? icon(t.icon) : '') + esc(t.name) + (t.badge ? '<em>' + t.badge + '</em>' : '') + '</button>';
    }).join('') + '</div>';
  };

  /* ---------------- Section heading ---------------- */
  W.section = function (title, lead, n) {
    return '<div class="sec-head">' + (n ? '<span class="sec-head__n">' + n + '</span>' : '') +
      '<div><h2>' + esc(title) + '</h2>' + (lead ? '<p>' + lead + '</p>' : '') + '</div></div>';
  };

  /* ---------------- Locked page ---------------- */
  AY.pages._locked = {
    render: function (id) {
      var l = AY.content.lessons.find(function (x) { return x.id === id; });
      var r = AY.game.lockReason(id);
      var need = (r.need || []).map(function (n) { return AY.content.lessons.find(function (x) { return x.id === n; }); });
      return '<section class="locked page-narrow">' +
        '<div class="locked__gate" aria-hidden="true">' + icon('lock') + '</div>' +
        '<p class="lesson-head__tag">บทที่ ' + l.no + '</p><h1>' + esc(l.title) + '</h1>' +
        '<p class="locked__why">บทนี้ยังล็อกอยู่ ต้อง' + esc(r.text) + '</p>' +
        '<div class="btnrow btnrow--center">' + need.map(function (n) {
          return '<a class="btn btn--gold" href="#/' + n.id + '">ไปที่บท "' + esc(n.title) + '" (' + AY.game.lessonPct(n.id) + '%)</a>';
        }).join('') + '<a class="btn btn--ghost" href="#/home">กลับหน้าแรก</a></div>' +
        '<p class="locked__teacher">สำหรับครู: เปิด "โหมดครู" ได้ที่ <a href="#/teacher">หน้าสำหรับครู</a> เพื่อปลดล็อกทุกบททันที</p></section>';
    },
    mount: function () {}
  };
})(window.AY);
