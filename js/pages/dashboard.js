/* =========================================================
   DASHBOARD — สมุดนักสำรวจ (Interactive Dashboard)
   ความคืบหน้า, XP, เหรียญ, Achievement, ผลงาน, การตั้งค่า
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content;

  function toggle(key, label, desc, on) {
    return '<label class="switch"><input type="checkbox" data-setting="' + key + '" ' + (on ? 'checked' : '') + '><span class="switch__ui" aria-hidden="true"></span><span><b>' + label + '</b><small>' + desc + '</small></span></label>';
  }

  /* ---------------- ห้องเรียนออนไลน์ ---------------- */
  var joinNew = true;
  var STATUS = { idle: ['clock', 'กำลังตรวจข้อมูล'], saving: ['clock', 'กำลังบันทึก…'], saved: ['check', 'บันทึกออนไลน์แล้ว'], offline: ['help', 'ยังไม่ได้ส่ง (ออฟไลน์) จะส่งให้เองเมื่อต่ออินเทอร์เน็ต'], conflict: ['help', 'รอเลือกงานที่จะใช้'] };
  function cloudCard() {
    var L = AY.cloud.link();
    if (!L) {
      return AY.widgets.section('ห้องเรียนออนไลน์', 'ส่งงานให้ครูอัตโนมัติ และทำต่อได้ทุกเครื่อง') +
        '<div class="cloud-mode" role="radiogroup" aria-label="ประเภทการเข้าห้อง">' +
          '<button type="button" role="radio" aria-checked="' + joinNew + '" class="btn btn--sm ' + (joinNew ? 'btn--gold' : 'btn--ghost') + '" data-join-mode="new">เข้าครั้งแรก</button>' +
          '<button type="button" role="radio" aria-checked="' + !joinNew + '" class="btn btn--sm ' + (joinNew ? 'btn--ghost' : 'btn--gold') + '" data-join-mode="back">เคยเข้าแล้ว / เปลี่ยนเครื่อง</button></div>' +
        '<form class="cloud-join" data-cloud-join>' +
          '<label class="field"><span>รหัสห้องจากครู</span><input name="code" required maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="เช่น K7M2QX" class="cloud-code"></label>' +
          '<label class="field"><span>เลขที่</span><input name="no" required inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" autocomplete="off"></label>' +
          (joinNew ? '<label class="field"><span>ชื่อเล่นหรือรหัสนักเรียน</span><input name="name" required maxlength="40" autocomplete="off" value="' + esc(AY.store.get().player.name) + '"></label>' : '') +
          '<label class="field"><span>' + (joinNew ? 'ตั้ง PIN ตัวเลข 4–6 หลัก' : 'PIN ของฉัน') + '</span><input name="pin" type="password" required inputmode="numeric" pattern="[0-9]{4,6}" maxlength="6" autocomplete="' + (joinNew ? 'new-password' : 'current-password') + '"></label>' +
          '<p class="t-err" role="alert"></p><button class="btn btn--gold">' + icon('send') + (joinNew ? 'เข้าห้องเรียน' : 'เข้าสู่ห้องเรียน') + '</button></form>' +
        '<p class="muted small">ไม่ต้องใช้ชื่อจริงหรืออีเมล จำ PIN ไว้ใช้ตอนเปลี่ยนเครื่อง ถ้าลืม PIN ให้ครูรีเซ็ตให้ งานจะไม่หาย</p>';
    }
    var st = STATUS[AY.cloud.status()] || STATUS.idle, G = C.teacherGuide.rubric, g = L.grade || {};
    var marks = Object.keys(G).filter(function (k) { return g[k] !== null && g[k] !== undefined && g[k] !== ''; });
    return AY.widgets.section('ห้องเรียนออนไลน์', 'งานในหนังสือส่งถึงครูให้เองทุกครั้งที่ทำกิจกรรม') +
      '<p class="cloud-who"><b>' + esc(L.room) + '</b> · เลขที่ ' + esc(L.no) + ' · ' + esc(L.name) + '</p>' +
      '<p class="cloud-status cloud-status--' + esc(AY.cloud.status()) + '" role="status">' + icon(st[0]) + ' ' + st[1] + '</p>' +
      (marks.length || L.comment ? '<div class="cloud-feedback"><h3>' + icon('edit') + ' จากครู</h3>' +
        (marks.length ? '<ul class="dots">' + marks.map(function (k) { return '<li>' + esc(G[k].name) + ': <b>' + esc(Number(g[k])) + '</b> / ' + G[k].max + '</li>'; }).join('') + '</ul>' : '') +
        (L.comment ? '<blockquote>' + esc(L.comment) + '</blockquote>' : '') + '</div>' : '') +
      '<div class="btnrow"><button class="btn btn--ghost" data-cloud="sync">' + icon('reset') + 'บันทึกและอัปเดตตอนนี้</button>' +
        '<button class="btn btn--ghost" data-cloud="leave">' + icon('lock') + 'ออกจากห้อง</button>' +
        '<button class="btn btn--danger" data-cloud="wipe">' + icon('trash') + 'ออกและล้างงานในเครื่องนี้</button></div>' +
      '<p class="muted small">ใช้เครื่องของโรงเรียนร่วมกับเพื่อน ให้กด "ออกและล้างงานในเครื่องนี้" เมื่อเลิกใช้ งานยังอยู่ในระบบออนไลน์ เข้าห้องอีกครั้งด้วยเลขที่และ PIN เดิม</p>';
  }

  AY.pages.dashboard = {
    title: 'สมุดนักสำรวจ',
    render: function () {
      var s = AY.store.get(), lv = AY.game.level(), pct = AY.game.overallPct();
      var quizIds = Object.keys(s.quiz), first = quizIds.filter(function (k) { return s.quiz[k].firstTry; }).length;
      var acc = quizIds.length ? Math.round(first / quizIds.length * 100) : 0;
      var L = C.lessons.filter(function (l) { return l.id !== 'home'; });
      var achN = Object.keys(s.achievements).length;
      return '<div class="page">' +
        '<header class="lesson-head"><div class="lesson-head__no" aria-hidden="true">' + icon('book') + '</div><div class="lesson-head__text"><p class="lesson-head__tag">Interactive Dashboard</p><h1 class="lesson-head__title">สมุดนักสำรวจ</h1><p class="lesson-head__lead">บันทึกการเดินทาง ความคืบหน้า และรางวัลทั้งหมดของคุณ ข้อมูลบันทึกไว้ในเบราว์เซอร์ของเครื่องนี้ และส่งถึงครูเมื่อเข้าห้องเรียนออนไลน์</p></div></header>' +

        '<section class="card cloud-card" data-cloud-card>' + cloudCard() + '</section>' +
        '<section class="dash-top">' +
          '<div class="card card--lacquer profile">' +
            '<div class="ring-score ring-score--lg" style="--p:' + pct + '"><b>' + pct + '%</b><small>ทั้งเล่ม</small></div>' +
            '<div class="profile__info">' +
              '<label class="field field--name"><span>ชื่อนักสำรวจ</span><input type="text" maxlength="40" value="' + esc(s.player.name) + '" placeholder="ใส่ชื่อของคุณ" data-name' + (AY.cloud.link() ? ' readonly title="ใช้ชื่อที่ลงทะเบียนในห้องเรียนออนไลน์"' : '') + '></label>' +
              '<div class="field-pair"><label class="field"><span>ชั้น/ห้อง</span><input type="text" maxlength="12" value="' + esc(s.player.room) + '" placeholder="ม.2/1" data-player="room"' + (AY.cloud.link() ? ' readonly' : '') + '></label>' +
              '<label class="field"><span>เลขที่</span><input type="text" inputmode="numeric" maxlength="4" value="' + esc(s.player.no) + '" placeholder="12" data-player="no"' + (AY.cloud.link() ? ' readonly' : '') + '></label></div>' +
              '<p class="profile__lv">' + icon('star') + ' ระดับ ' + (lv.idx + 1) + ': <b>' + esc(lv.name) + '</b></p>' +
              '<div class="bar bar--gold"><span style="width:' + lv.pct + '%"></span></div>' +
              '<p class="small">' + ui.num(lv.xp) + ' XP' + (lv.next ? ' · อีก ' + ui.num(lv.next - lv.xp) + ' XP ถึงระดับถัดไป' : ' · ระดับสูงสุดแล้ว') + '</p>' +
            '</div></div>' +
          '<div class="kpis">' +
            '<div class="kpi"><small>บทเรียนที่ผ่าน</small><b>' + AY.game.doneCount() + '</b><span>/ ' + L.length + ' บท</span></div>' +
            '<div class="kpi"><small>เหรียญพดด้วง</small><b>' + ui.num(s.coins) + '</b><span>เหรียญ</span></div>' +
            '<div class="kpi"><small>Achievement</small><b>' + achN + '</b><span>/ ' + AY.game.ACH.length + '</span></div>' +
            '<div class="kpi"><small>ตอบถูกตั้งแต่ครั้งแรก</small><b>' + acc + '%</b><span>' + first + ' / ' + quizIds.length + ' ข้อ</span></div>' +
          '</div>' +
        '</section>' +

        '<div class="two-col two-col--even">' +
          '<section class="card">' + AY.widgets.section('ความคืบหน้ารายบท', 'เหรียญรางวัลประจำบทวัดจากการตอบถูกตั้งแต่ครั้งแรก หรือคะแนนของกิจกรรม') +
            '<ul class="lesson-prog">' + L.map(function (l) {
              var p = AY.game.lessonPct(l.id), md = AY.game.medal(l.id), locked = AY.game.isLocked(l.id);
              return '<li><a href="#/' + l.id + '" class="' + (locked ? 'is-locked' : '') + '">' +
                '<span class="lesson-prog__medal">' + (md ? AY.art.medal(l.icon, md, 44) : AY.art.medal(locked ? 'lock' : l.icon, 'locked', 44)) + '</span>' +
                '<span class="lesson-prog__t"><b>' + l.no + '. ' + esc(l.title) + '</b><span class="bar bar--thin"><span style="width:' + p + '%"></span></span></span>' +
                '<span class="lesson-prog__p">' + (locked ? icon('lock') : p + '%') + '</span></a></li>';
            }).join('') + '</ul></section>' +
          '<section class="card">' + AY.widgets.section('Achievement', 'รางวัลพิเศษจากการเรียนรู้') +
            '<ul class="ach-grid">' + AY.game.ACH.map(function (a) {
              var got = s.achievements[a.id];
              return '<li class="ach ' + (got ? 'is-got' : '') + '">' + AY.art.medal(a.icon, got ? 'gold' : 'locked', 56) +
                '<b>' + esc(a.name) + '</b><small>' + esc(a.desc) + '</small>' + (got ? '<em>' + new Date(got).toLocaleDateString('th-TH') + '</em>' : '') + '</li>';
            }).join('') + '</ul></section>' +
        '</div>' +

        '<section class="card">' + AY.widgets.section('ผลงานและคะแนนกิจกรรม') +
          '<div class="results">' +
            '<div class="res"><small>' + icon('ship') + ' เกมจำลองการค้า</small><b>' + ui.num(s.trade.profit) + ' ตำลึง</b><span>กำไรสะสม · ' + s.trade.voyages + ' เที่ยวเรือ · ดีที่สุด ' + s.trade.best + '</span></div>' +
            '<div class="res"><small>' + icon('search') + ' ห้องนักสืบหลักฐาน</small><b>' + (s.detective.score != null ? s.detective.score + '/100' : '–') + '</b><span>ส่งรายงาน ' + s.detective.attempts + ' ครั้ง</span></div>' +
            '<div class="res"><small>' + icon('shield') + ' ภารกิจรักษาอยุธยา</small><b>' + (s.sim.best != null ? s.sim.best + '/100' : '–') + '</b><span>เล่น ' + s.sim.plays + ' ครั้ง</span></div>' +
            '<div class="res"><small>' + icon('flag') + ' Mind Map</small><b>' + (s.final.score != null ? s.final.score + '/100' : '–') + '</b><span>' + (s.final.submitted ? 'ส่งแล้ว' : 'ยังไม่ส่ง') + '</span></div>' +
          '</div>' +
          (s.reflections.society ? '<div class="reflect-saved"><h3>' + icon('edit') + ' คำตอบ "ถ้าฉันเกิดในสมัยอยุธยา"</h3><blockquote>' + esc(s.reflections.society.text) + '</blockquote></div>' : '') +
        '</section>' +

        '<section class="card">' + AY.widgets.section('Digital Portfolio · ส่งงานครู', 'รวมความคืบหน้า คะแนน คำตอบ รายงานนักสืบ และ Mind Map ไว้ในไฟล์เดียว') +
          '<div class="btnrow">' +
            '<button class="btn btn--gold" data-dash="pdf">' + icon('scroll') + 'ส่งออก Digital Portfolio (PDF)</button>' +
            '<button class="btn btn--ghost" data-dash="export">' + icon('save') + 'บันทึกไฟล์สำรอง (.json)</button>' +
          '</div>' +
          '<p class="muted small">ส่งไฟล์ PDF ให้ครูได้เลย ครูเปิดอ่าน พิมพ์ หรือนำเข้าหน้าครูได้จากไฟล์เดียวกัน ไฟล์ไม่มีเสียงที่อัดไว้ ถ้ามีเสียงคำตอบให้ดาวน์โหลดจากคลังเสียงแล้วส่งแยก</p>' +
        '</section>' +

        '<section class="card">' + AY.widgets.section('คลังเสียง', 'เสียงบรรยาย เสียงคำตอบของนักเรียน และดนตรีประกอบที่บันทึกไว้ในเครื่องนี้') +
          '<div class="voice-lib__bgm"><p><b>' + icon('music') + ' ดนตรีประกอบของคุณ</b> <span class="muted small">อัปโหลดหรืออัดเพลงไว้ใช้แทนเสียงระนาดสังเคราะห์ (เปิดด้วยปุ่มดนตรีบนแถบด้านบน)</span></p>' +
            AY.widgets.voice('bgm', { student: true }) + '</div>' +
          '<div data-voice-lib><p class="muted">กำลังโหลดรายการเสียง…</p></div>' +
          '<div class="btnrow">' +
            '<label class="btn btn--ghost">' + icon('download') + 'นำเข้าไฟล์เสียงหลายไฟล์<input type="file" accept="audio/*" multiple data-voice-import hidden></label>' +
            '<button class="btn btn--ghost" data-dash="voice-guide">' + icon('help') + 'วิธีเพิ่มเสียงให้นักเรียนทุกเครื่อง</button>' +
          '</div>' +
        '</section>' +

        '<section class="card">' + AY.widgets.section('การตั้งค่าและข้อมูล') +
          '<div class="settings">' +
            toggle('sound', 'เสียงประกอบ', 'เสียงเอฟเฟกต์เมื่อกดปุ่ม ตอบคำถาม และรับรางวัล', s.settings.sound) +
            toggle('music', 'ดนตรีบรรยากาศ', 'ทำนองระนาดแบบเพนทาโทนิกเบา ๆ', s.settings.music) +
            toggle('narration', 'เสียงบรรยายคลิป', 'อ่านคำบรรยายภาษาไทย (ถ้าเครื่องรองรับ)', s.settings.narration) +
          '</div>' +
          '<div class="btnrow">' +
            '<label class="btn btn--ghost">' + icon('save') + 'นำเข้าความคืบหน้า<input type="file" accept="application/json" data-dash="import" hidden></label>' +
            '<button class="btn btn--danger" data-dash="reset">' + icon('trash') + 'ล้างความคืบหน้าทั้งหมด</button>' +
          '</div>' +
          '<p class="muted small">ความคืบหน้าเก็บอยู่ในเบราว์เซอร์ของเครื่องนี้ ถ้าจะย้ายไปเครื่องอื่น ให้บันทึกไฟล์สำรอง (.json) แล้วนำเข้าที่เครื่องใหม่</p>' +
        '</section>' +
      '</div>';
    },
    mount: function (root) {
      function paintCloud() { var c = root.querySelector('[data-cloud-card]'); if (c && !c.contains(document.activeElement)) c.innerHTML = cloudCard(); }
      var onCloud = function () { if (root.isConnected) paintCloud(); };
      AY.bus.on('cloud', onCloud);
      root.addEventListener('submit', function (e) {
        if (!e.target.matches('[data-cloud-join]')) return;
        e.preventDefault();
        var f = e.target, d = {}, btn = f.querySelector('button');
        ui.$$('input[name]', f).forEach(function (i) { d[i.name] = i.value.trim(); });
        btn.disabled = true; f.querySelector('.t-err').textContent = '';
        AY.cloud.join(d.code, d.no, d.name || '', d.pin, joinNew).then(function () {
          ui.toast(icon('check') + ' เข้าห้องเรียนแล้ว งานจะส่งถึงครูให้เอง', 'info', 4000);
          AY.game.snapshotLocks(); AY.router.refresh();
        }).catch(function (x) { btn.disabled = false; f.querySelector('.t-err').textContent = x.message; });
      });
      root.addEventListener('click', function (e) {
        var m = e.target.closest('[data-join-mode]');
        if (m) { joinNew = m.dataset.joinMode === 'new'; root.querySelector('[data-cloud-card]').innerHTML = cloudCard(); return; }
        var b = e.target.closest('[data-cloud]'); if (!b) return;
        if (b.dataset.cloud === 'sync') { AY.cloud.sync().then(function () { ui.toast(icon('check') + ' ' + (AY.cloud.status() === 'saved' ? 'อัปเดตแล้ว' : 'ยังเชื่อมต่อไม่ได้ ลองใหม่ภายหลัง'), 'info'); paintCloud(); }); }
        if (b.dataset.cloud === 'leave' || b.dataset.cloud === 'wipe') {
          var wipe = b.dataset.cloud === 'wipe';
          ui.confirm(wipe ? 'ออกและล้างงานในเครื่องนี้' : 'ออกจากห้องเรียน', wipe ? 'ระบบจะส่งงานล่าสุดก่อน แล้วล้างความคืบหน้าในเครื่องนี้ งานยังอยู่ในระบบออนไลน์' : 'เครื่องนี้จะหยุดส่งงานให้ครู ความคืบหน้ายังอยู่ในเครื่องนี้', 'ออก').then(function (y) {
            if (!y) return;
            AY.cloud.leave(wipe).then(function (saved) {
              ui.toast(saved ? icon('check') + ' ออกจากห้องแล้ว' : 'ออกจากห้องแล้ว แต่งานล่าสุดยังส่งไม่ได้ (ออฟไลน์)', 'info', 5000);
              AY.game.snapshotLocks(); AY.router.refresh();
            });
          });
        }
      });
      function renderLib() {
        AY.voice.list().then(function (items) {
          var box = root.querySelector('[data-voice-lib]'); if (!box) return;
          items = items.filter(function (i) { return i.key !== 'bgm'; }).sort(function (a, b) { return b.at - a.at; });
          if (!items.length) {
            box.innerHTML = '<p class="muted">' + icon('sound') + ' ยังไม่มีเสียงที่บันทึกไว้ ครูเปิด "โหมดเพิ่มเสียงบรรยาย" ได้ที่ <a href="#/teacher">หน้าสำหรับครู</a></p>';
            return;
          }
          box.innerHTML = '<table class="ledger voice-lib"><tbody>' + items.map(function (i) {
            return '<tr><td><b>' + esc(AY.voice.label(i.key)) + '</b><br><small class="muted">' + esc(i.key) + ' · ' + new Date(i.at).toLocaleString('th-TH') + (i.name && i.name !== 'recorded' ? ' · ' + esc(i.name) : ' · อัดในเบราว์เซอร์') + '</small></td>' +
              '<td>' + AY.widgets.voice(i.key, { student: true, compact: true }) + '</td></tr>';
          }).join('') + '</tbody></table>';
        });
      }
      renderLib();
      var onVoice = function () { if (root.isConnected) renderLib(); };
      AY.bus.on('voice', onVoice);
      root.addEventListener('change', function (e) {
        if (!e.target.matches('[data-voice-import]')) return;
        var files = Array.prototype.slice.call(e.target.files), ok = 0, skipped = [];
        Promise.all(files.map(function (f) {
          var key = f.name.replace(/\.[^.]+$/, '');
          if (!/^[a-z0-9-]+$/i.test(key)) { skipped.push(f.name); return null; }
          ok++;
          return AY.voice.put(key, f, f.name);
        })).then(function () {
          ui.toast(icon('check') + ' นำเข้า ' + ok + ' ไฟล์' + (skipped.length ? ' · ข้าม ' + skipped.length + ' ไฟล์ที่ชื่อไม่ตรงรูปแบบ' : ''), 'info', 4000);
          if (files.some(function (f) { return /^bgm\./.test(f.name); })) AY.audio.reloadMusic();
        });
      });
      root.addEventListener('click', function (e) {
        if (!e.target.closest('[data-dash="voice-guide"]')) return;
        ui.modal({
          title: 'วิธีเพิ่มเสียงให้นักเรียนทุกเครื่อง', size: 'md',
          html: '<ol class="dots">' +
            '<li>เปิด "โหมดเพิ่มเสียงบรรยาย" ในหน้าสำหรับครู แล้วอัดเสียงหรืออัปโหลดไฟล์ในบทเรียนที่ต้องการ</li>' +
            '<li>เสียงที่อัดจะเก็บไว้ในเบราว์เซอร์ของเครื่องนี้เท่านั้น</li>' +
            '<li>ถ้าจะใช้กับเครื่องอื่น ให้กดปุ่มดาวน์โหลด (ไอคอนบันทึก) ข้างเสียงแต่ละรายการ ไฟล์จะได้ชื่อตามรหัส เช่น <code>place-palace.webm</code></li>' +
            '<li>คัดลอกไฟล์ทั้งหมดไปไว้ในโฟลเดอร์ <code>assets/audio/</code> ของหนังสือเล่มนี้ แล้วแจกจ่ายทั้งโฟลเดอร์ ทุกเครื่องจะได้ยินเสียงเดียวกันโดยไม่ต้องตั้งค่าอะไรเพิ่ม</li>' +
            '<li>หรือใช้ปุ่ม "นำเข้าไฟล์เสียงหลายไฟล์" ในเครื่องปลายทาง (ชื่อไฟล์ต้องเป็นรหัสเดิม)</li>' +
            '<li>รองรับไฟล์ .mp3 .m4a .ogg .wav .webm · ดนตรีประกอบใช้ชื่อ <code>bgm.mp3</code></li></ol>'
        });
      });
      root.querySelector('[data-name]').addEventListener('change', function (e) {
        AY.store.update(function (s) { s.player.name = e.target.value.trim(); }, 'player');
        ui.toast(icon('check') + ' บันทึกชื่อแล้ว', 'info');
      });
      root.addEventListener('change', function (e) {
        var pk = e.target.dataset.player;
        if (pk) { AY.store.update(function (s) { s.player[pk] = e.target.value.trim(); }, 'player'); return; }
        var k = e.target.dataset.setting;
        if (k === 'sound') AY.audio.setSound(e.target.checked);
        else if (k === 'music') AY.audio.setMusic(e.target.checked);
        else if (k) {
          AY.store.update(function (s) { s.settings[k] = e.target.checked; }, 'settings');
        }
        if (e.target.dataset.dash === 'import' && e.target.files[0]) {
          var rd = new FileReader();
          rd.onload = function () {
            try { AY.store.importJSON(rd.result); ui.toast(icon('check') + ' นำเข้าความคืบหน้าแล้ว', 'info'); AY.game.snapshotLocks(); AY.router.refresh(); }
            catch (err) { ui.toast('นำเข้าไม่สำเร็จ: ไฟล์ไม่ใช่ความคืบหน้าของหนังสือเล่มนี้', 'info', 3600); }
          };
          rd.readAsText(e.target.files[0]);
        }
      });
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dash]'); if (!b) return;
        if (b.dataset.dash === 'pdf') AY.report.save();
        if (b.dataset.dash === 'export') {
          var pl = AY.store.get().player;
          if (!pl.name) { ui.toast('ใส่ชื่อก่อนส่งงาน ครูจะได้รู้ว่าเป็นงานของใคร', 'info', 3200); root.querySelector('[data-name]').focus(); return; }
          ui.download('ayutthaya-progress-' + AY.report.fileName(pl) + '.json', new Blob([AY.store.exportJSON()], { type: 'application/json' }));
        }
        if (b.dataset.dash === 'reset') {
          ui.confirm('ล้างความคืบหน้า', 'XP เหรียญ Achievement และผลงานทั้งหมดจะถูกลบ และกู้คืนไม่ได้ (ยกเว้นส่งออกไฟล์ไว้ก่อน)', 'ล้างทั้งหมด').then(function (y) {
            if (!y) return;
            AY.store.reset(); AY.game.snapshotLocks(); ui.toast('ล้างความคืบหน้าแล้ว', 'info'); AY.router.go('home');
          });
        }
      });
      return function () { AY.bus.off('voice', onVoice); AY.bus.off('cloud', onCloud); };
    }
  };
})(window.AY);
