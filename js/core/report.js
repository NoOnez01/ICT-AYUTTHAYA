/* =========================================================
   REPORT — ส่งออกผลงานนักเรียนเป็นไฟล์ PDF (ไม่ใช้ไลบรารีภายนอก)
   วาดแต่ละหน้าบน canvas เพื่อให้สระและวรรณยุกต์ไทยถูกตำแหน่ง แล้วประกอบเป็น PDF
   ไฟล์แนบข้อมูลความคืบหน้าไว้ข้างใน ครูจึงนำเข้า PDF ในหน้าครูได้โดยตรง
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, C = AY.content;
  var A4 = [595, 842], SCALE = 2.2, M = 42;
  var BODY = 'Sarabun, "Leelawadee UI", Thonburi, Tahoma, sans-serif', DISPLAY = 'Chonburi, ' + BODY;
  var INK = '#2A1B12', SOFT = '#6A5442', GOLD = '#C9A24E', LINE = '#DCCDAE', LACQ = '#22140D', TERRA = '#8A4129';

  /* ---------------- ข้อความ ---------------- */
  function graphemes(w) {
    if (window.Intl && Intl.Segmenter) return Array.from(new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(w), function (s) { return s.segment; });
    return w.match(/[\s\S][\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]*/g) || [];
  }
  function wrap(g, text, width) {
    var out = [];
    String(text).split(/\r?\n/).forEach(function (para) {
      var line = '';
      function add(tok) {
        if (g.measureText(line + tok).width <= width) { line += tok; return true; }
        return false;
      }
      ui.segmentWords(para).forEach(function (w) {
        if (add(w)) return;
        if (line) { out.push(line); line = ''; w = w.replace(/^\s+/, ''); }
        if (!add(w)) graphemes(w).forEach(function (c) { if (!add(c)) { out.push(line); line = c; } });
      });
      out.push(line);
    });
    return out;
  }
  function box(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

  /* ---------------- Mind Map (ใช้ร่วมกับปุ่มดาวน์โหลด PNG) ---------------- */
  function mapBounds(map) {
    var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
    map.nodes.forEach(function (n) { b.x0 = Math.min(b.x0, n.x - 110); b.x1 = Math.max(b.x1, n.x + 110); b.y0 = Math.min(b.y0, n.y - 50); b.y1 = Math.max(b.y1, n.y + 50); });
    return b;
  }
  function drawMap(g, map, ox, oy) {
    function node(id) { return map.nodes.find(function (n) { return n.id === id; }); }
    function color(n) {
      if (n.root) return LACQ;
      var x = n, guard = 0;
      while (x && !x.topic && x.parent && guard++ < 50) x = node(x.parent);
      var t = x && C.mindTopics.find(function (y) { return y.id === x.topic; });
      return t ? t.color : '#8A6A4A';
    }
    map.nodes.forEach(function (n) {
      var p = n.parent && node(n.parent); if (!p) return;
      var mx = (n.x + p.x) / 2;
      g.strokeStyle = color(n); g.lineWidth = 3; g.beginPath();
      g.moveTo(p.x + ox, p.y + oy); g.bezierCurveTo(mx + ox, p.y + oy, mx + ox, n.y + oy, n.x + ox, n.y + oy); g.stroke();
    });
    g.setLineDash([8, 6]);
    map.links.forEach(function (l) {
      var a = node(l.a), b = node(l.b); if (!a || !b) return;
      g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath();
      g.moveTo(a.x + ox, a.y + oy); g.quadraticCurveTo((a.x + b.x) / 2 + ox, Math.min(a.y, b.y) - 80 + oy, b.x + ox, b.y + oy); g.stroke();
    });
    g.setLineDash([]);
    map.nodes.forEach(function (n) {
      var size = n.root ? 20 : n.topic ? 17 : 15;
      g.font = (n.root || n.topic ? '700 ' : '500 ') + size + 'px ' + BODY;
      var lines = wrap(g, n.text, 170);
      var tw = Math.max.apply(null, lines.map(function (l) { return g.measureText(l).width; }));
      var bw = tw + 32, bh = lines.length * (size + 6) + 20, x = n.x + ox - bw / 2, y = n.y + oy - bh / 2;
      g.fillStyle = n.root ? LACQ : n.topic ? color(n) : '#FFFFFF'; g.strokeStyle = color(n); g.lineWidth = 2.5;
      box(g, x, y, bw, bh, 14); g.fill(); g.stroke();
      g.fillStyle = n.root ? '#E6C77E' : n.topic ? '#FFFFFF' : LACQ; g.textAlign = 'center'; g.textBaseline = 'middle';
      lines.forEach(function (l, i) { g.fillText(l, n.x + ox, y + 10 + (size + 6) * i + (size + 6) / 2); });
    });
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  }

  /* ---------------- ตัวจัดหน้า ---------------- */
  function Doc(who) {
    var d = { pages: [], y: 0 }, cv = null, g, W, H;
    function close() {
      if (!cv) return;
      g.fillStyle = SOFT; g.font = '400 8.5px ' + BODY; g.textAlign = 'left'; g.fillText(who, M, H - 20);
      g.textAlign = 'right'; g.fillText('หน้า ' + (d.pages.length + 1), W - M, H - 20);
      d.pages.push({ w: W, h: H, pw: cv.width, ph: cv.height, jpg: atob(cv.toDataURL('image/jpeg', 0.92).split(',')[1]) });
      cv.width = cv.height = 0; cv = null;
    }
    d.page = function (landscape) {
      close();
      W = A4[landscape ? 1 : 0]; H = A4[landscape ? 0 : 1];
      cv = document.createElement('canvas'); cv.width = Math.round(W * SCALE); cv.height = Math.round(H * SCALE);
      g = d.g = cv.getContext('2d'); g.scale(SCALE, SCALE);
      g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
      d.W = W; d.H = H; d.y = M;
    };
    d.need = function (h) { if (d.y + h > H - 40) d.page(); };
    d.text = function (t, o) {
      o = o || {};
      var size = o.size || 11, lh = size * 1.6, x = o.x || M, w = o.w || W - M - x;
      var font = (o.weight || 400) + ' ' + size + 'px ' + (o.display ? DISPLAY : BODY);
      g.font = font;
      wrap(g, t, w).forEach(function (l) {
        d.need(lh);
        g.font = font; g.fillStyle = o.color || INK;
        g.fillText(l, x, d.y + size * 1.15); d.y += lh;
      });
    };
    d.head = function (t) {
      d.need(64); d.y += 12;
      d.text(t, { size: 14, weight: 700, color: TERRA });
      g.fillStyle = GOLD; g.fillRect(M, d.y + 1, W - M * 2, 1.2); d.y += 9;
    };
    d.quote = function (t) {
      if (t) d.text(t, { x: M + 12, w: W - M * 2 - 12 });
      else d.text('ยังไม่ได้ทำ', { color: SOFT });
    };
    d.end = function () { close(); return d.pages; };
    d.page();
    return d;
  }

  /* ---------------- เนื้อหารายงาน ---------------- */
  function build(s) {
    var p = s.player, who = [p.name, p.room && 'ชั้น ' + p.room, p.no && 'เลขที่ ' + p.no].filter(Boolean).join('  ·  ');
    var d = Doc(who + '  ·  AYUTTHAYA – เปิดประตูสู่อาณาจักรอยุธยา'), g = d.g, W = d.W, G = AY.game;

    // หัวรายงาน
    g.fillStyle = LACQ; g.fillRect(0, 0, W, 118); g.fillStyle = GOLD; g.fillRect(0, 118, W, 3);
    d.y = 22;
    d.text('DIGITAL PORTFOLIO  ·  รายงานผลการเรียนรู้', { size: 11, color: '#E6C77E', weight: 600 });
    d.text('AYUTTHAYA – เปิดประตูสู่อาณาจักรอยุธยา', { size: 19, color: '#FBF7EE', display: true });
    d.y += 2;
    d.text(who, { size: 12.5, color: '#FFFFFF', weight: 600 });
    d.y = 130;
    d.text('ประวัติศาสตร์ ม.2  ·  ออกรายงานวันที่ ' + new Date().toLocaleDateString('th-TH', { dateStyle: 'long' }), { size: 10, color: SOFT });
    d.y += 8;

    // ตัวเลขสรุป
    var q = Object.keys(s.quiz), first = q.filter(function (k) { return s.quiz[k].firstTry; }).length;
    var lessons = C.lessons.filter(function (l) { return l.id !== 'home'; });
    var bw = (W - M * 2 - 30) / 4, y0 = d.y;
    [['ความคืบหน้าทั้งเล่ม', G.overallPct() + '%'], ['บทเรียนที่ผ่าน', G.doneCount() + '/' + lessons.length], ['ตอบถูกครั้งแรก', first + '/' + q.length + ' ข้อ'], ['XP สะสม', ui.num(s.xp)]].forEach(function (k, i) {
      var x = M + i * (bw + 10);
      g.fillStyle = '#F5EEDF'; box(g, x, y0, bw, 54, 8); g.fill();
      g.fillStyle = SOFT; g.font = '400 9.5px ' + BODY; g.fillText(k[0], x + 10, y0 + 18);
      g.fillStyle = LACQ; g.font = '700 18px ' + BODY; g.fillText(k[1], x + 10, y0 + 42);
    });
    d.y = y0 + 58;

    // รายบท
    d.head('ความคืบหน้ารายบท');
    var medals = { gold: 'ทอง', silver: 'เงิน', bronze: 'ทองแดง' }, cols = [M, 300, 418, 500];
    function row(cells, head) {
      d.need(21);
      d.g.font = (head ? '600 9.5px ' : '400 11px ') + BODY; d.g.fillStyle = head ? SOFT : INK;
      cells.forEach(function (c, i) { if (c !== null) d.g.fillText(c, cols[i], d.y + 14); });
      d.g.fillStyle = LINE; d.g.fillRect(M, d.y + 20, W - M * 2, 0.7); d.y += 21;
    }
    row(['บทเรียน', 'ทำภารกิจแล้ว', 'ตอบถูกครั้งแรก', 'เหรียญ'], true);
    lessons.forEach(function (l) {
      var pct = G.lessonPct(l.id), ids = G.QUIZ_OF[l.id] || [], ok = ids.filter(function (i) { return s.quiz[i] && s.quiz[i].firstTry; }).length;
      row([l.no + '. ' + l.title, null, ids.length ? ok + '/' + ids.length : '–', medals[G.medal(l.id)] || '–']);
      var y = d.y - 13;
      d.g.fillStyle = '#EDE3CF'; d.g.fillRect(300, y, 66, 5); d.g.fillStyle = '#6E7B57'; d.g.fillRect(300, y, 66 * pct / 100, 5);
      d.g.fillStyle = INK; d.g.font = '400 10px ' + BODY; d.g.fillText(pct + '%', 373, y + 6);
    });

    d.head('คะแนนกิจกรรม (ระบบตรวจอัตโนมัติ)');
    function score(v) { return v === null || v === undefined ? 'ยังไม่ได้ทำ' : v + '/100'; }
    d.text('ห้องนักสืบหลักฐาน: ' + score(s.detective.score));
    d.text('ภารกิจรักษาอยุธยา: ' + score(s.sim.best));
    d.text('Mind Map และข้อสรุป: ' + score(s.final.score));
    d.text('เกมจำลองการค้า: ' + (s.trade.voyages ? 'กำไรสะสม ' + ui.num(s.trade.profit) + ' ตำลึง จาก ' + s.trade.voyages + ' เที่ยวเรือ' : 'ยังไม่ได้ทำ'));

    d.head('ถ้าฉันเกิดในสมัยอยุธยา');
    d.quote(s.reflections.society && s.reflections.society.text);

    d.head('รายงานจากห้องนักสืบหลักฐาน');
    var det = s.detective.last;
    if (det) {
      var ev = C.detective.evidence.filter(function (e) { return (det.picked || []).indexOf(e.id) >= 0; }).map(function (e) { return e.title; });
      var fa = C.detective.factors.filter(function (f) { return (det.factors || []).indexOf(f.id) >= 0; }).map(function (f) { return f.name; });
      if (ev.length) d.text('หลักฐานที่เลือก: ' + ev.join(', '));
      if (fa.length) d.text('ปัจจัยที่สรุปได้: ' + fa.join(', '));
      d.text('ข้อสรุป:', { weight: 600 });
    }
    d.quote(det && det.conclusion);

    d.head('ข้อสรุปของนักประวัติศาสตร์ (ภารกิจสุดท้าย)');
    d.quote(s.final.conclusion);

    var ach = G.ACH.filter(function (a) { return s.achievements[a.id]; });
    d.head('Achievement ที่ได้รับ (' + ach.length + '/' + G.ACH.length + ')');
    d.text(ach.length ? ach.map(function (a) { return a.name; }).join('  ·  ') : 'ยังไม่มี', ach.length ? {} : { color: SOFT });

    // ช่องสำหรับครู
    var R = C.teacherGuide.rubric, keys = Object.keys(R), h = 118 + keys.length * 24;
    d.need(h + 16); d.y += 16;
    g = d.g; g.strokeStyle = GOLD; g.lineWidth = 1.2; box(g, M, d.y, W - M * 2, h, 10); g.stroke();
    var by = d.y; d.y += 10;
    d.text('สำหรับครู', { x: M + 14, size: 12.5, weight: 700, color: TERRA });
    keys.forEach(function (k) {
      d.y += 2; var yy = d.y;
      d.text(R[k].name, { x: M + 14, w: 330 });
      g.fillText('........................ / ' + R[k].max, 420, yy + 12.6); d.y = yy + 22;
    });
    d.y += 4; d.text('ความเห็น', { x: M + 14, w: 60 });
    g.fillStyle = LINE; [0, 22].forEach(function (o) { g.fillRect(M + 74, d.y - 4 + o, W - M * 2 - 90, 0.8); });
    g.fillStyle = INK; g.font = '400 11px ' + BODY;
    g.textAlign = 'right'; g.fillText('ลงชื่อ ................................................  วันที่ ..........................', W - M - 16, by + h - 12); g.textAlign = 'left';

    // Mind Map หน้าแนวนอน
    var map = s.final.map;
    if (map && map.nodes && map.nodes.length) {
      d.page(true); g = d.g;
      d.text('Mind Map: ความรุ่งเรืองของอยุธยา', { size: 14, weight: 700, color: TERRA });
      var b = mapBounds(map), aw = d.W - M * 2, ah = d.H - d.y - 44;
      var z = Math.min(aw / (b.x1 - b.x0), ah / (b.y1 - b.y0), 1);
      g.save();
      g.translate(M + (aw - (b.x1 - b.x0) * z) / 2, d.y + 4 + (ah - (b.y1 - b.y0) * z) / 2); g.scale(z, z);
      drawMap(g, map, -b.x0, -b.y0);
      g.restore();
    }
    return d.end();
  }

  /* ---------------- เขียนไฟล์ PDF ---------------- */
  var ATTACH = '/Type /EmbeddedFile /AyProgress 1 /Subtype /application#2Fjson';
  function u4(c) { return ('000' + c.charCodeAt(0).toString(16)).slice(-4); }
  function pdf(pages, title, json) {
    var objs = [], kids = [], i;
    function stream(dict, data) { return '<< ' + dict + ' /Length ' + data.length + ' >>\nstream\n' + data + '\nendstream'; }
    pages.forEach(function (p, k) {
      var n = 6 + k * 3; kids.push(n + ' 0 R');
      objs[n] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + p.w + ' ' + p.h + '] /Resources << /XObject << /I ' + (n + 2) + ' 0 R >> >> /Contents ' + (n + 1) + ' 0 R >>';
      objs[n + 1] = stream('', 'q ' + p.w + ' 0 0 ' + p.h + ' 0 0 cm /I Do Q');
      objs[n + 2] = stream('/Type /XObject /Subtype /Image /Width ' + p.pw + ' /Height ' + p.ph + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode', p.jpg);
    });
    var ascii = json.replace(/[\u0080-\uffff]/g, function (c) { return '\\u' + u4(c); });
    objs[1] = '<< /Type /Catalog /Pages 2 0 R /Lang (th) /ViewerPreferences << /DisplayDocTitle true >> /Names << /EmbeddedFiles << /Names [(progress.json) 5 0 R] >> >> >>';
    objs[2] = '<< /Type /Pages /Count ' + pages.length + ' /Kids [' + kids.join(' ') + '] >>';
    objs[3] = '<< /Title <FEFF' + title.split('').map(u4).join('') + '> /Creator (AYUTTHAYA digital textbook) >>';
    objs[4] = stream(ATTACH, ascii);
    objs[5] = '<< /Type /Filespec /F (progress.json) /UF (progress.json) /EF << /F 4 0 R >> >>';
    var out = '%PDF-1.7\n%\xE2\xE3\xCF\xD3\n', at = [];
    for (i = 1; i < objs.length; i++) { at[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
    var xref = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
    for (i = 1; i < objs.length; i++) out += ('000000000' + at[i]).slice(-10) + ' 00000 n \n';
    out += 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R /Info 3 0 R >>\nstartxref\n' + xref + '\n%%EOF';
    var bytes = new Uint8Array(out.length);
    for (i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i);
    return new Blob([bytes], { type: 'application/pdf' });
  }

  function fonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var all = Promise.all(['400 12px Sarabun', '500 12px Sarabun', '600 12px Sarabun', '700 12px Sarabun', '400 12px Chonburi'].map(function (f) { return document.fonts.load(f, 'กA'); }))
      .catch(function () { /* ออฟไลน์: ใช้ฟอนต์ไทยในเครื่อง */ });
    return Promise.race([all, new Promise(function (r) { setTimeout(r, 4000); })]);
  }

  var busy = false;
  AY.report = {
    mapBounds: mapBounds, drawMap: drawMap,
    fileName: function (pl) { return [pl.room, pl.no, pl.name].filter(Boolean).join('-').replace(/[^\wก-๙-]+/g, '_'); },
    blob: function () {
      return fonts().then(function () {
        var s = AY.store.get();
        return pdf(build(s), 'Digital Portfolio ' + s.player.name, AY.store.exportJSON());
      });
    },
    /** ดึงข้อมูลความคืบหน้าจาก PDF (รับข้อความแบบ 1 ไบต์ต่อ 1 ตัวอักษร) */
    extract: function (bin) {
      var i = bin.indexOf(ATTACH), m = i < 0 ? null : /^ \/Length (\d+) >>\nstream\n/.exec(bin.substr(i + ATTACH.length, 60));
      if (!m) throw new Error('ไม่มีข้อมูลความคืบหน้าใน PDF');
      return bin.substr(i + ATTACH.length + m[0].length, Number(m[1]));
    },
    /** ปุ่มส่งออก PDF: ถามชื่อก่อนถ้ายังไม่ได้ใส่ */
    save: function () {
      if (busy) return;
      var pl = AY.store.get().player;
      if (!pl.name) { askName(); return; }
      busy = true; ui.toast(ui.icon('clock') + ' กำลังสร้าง PDF…', 'info', 1600);
      setTimeout(function () {
        AY.report.blob().then(function (b) {
          ui.download('ayutthaya-report-' + AY.report.fileName(pl) + '.pdf', b);
          ui.toast(ui.icon('check') + ' ดาวน์โหลด PDF แล้ว', 'info');
        }).catch(function (e) { console.error(e); ui.toast('สร้าง PDF ไม่สำเร็จ ลองใหม่อีกครั้ง', 'info', 4000); })
          .then(function () { busy = false; });
      }, 50);
    }
  };

  function askName() {
    var pl = AY.store.get().player;
    ui.modal({
      title: 'ใส่ชื่อในรายงาน', size: 'sm',
      html: '<form><label class="field"><span>ชื่อ–นามสกุล</span><input type="text" maxlength="40" required data-w="name"></label>' +
        '<div class="field-pair"><label class="field"><span>ชั้น/ห้อง</span><input type="text" maxlength="12" placeholder="ม.2/1" value="' + ui.esc(pl.room) + '" data-w="room"></label>' +
        '<label class="field"><span>เลขที่</span><input type="text" inputmode="numeric" maxlength="4" value="' + ui.esc(pl.no) + '" data-w="no"></label></div>' +
        '<div class="btnrow btnrow--end"><button class="btn btn--gold">' + ui.icon('download') + 'ส่งออก PDF</button></div></form>',
      onMount: function (api) {
        api.el.querySelector('form').addEventListener('submit', function (e) {
          e.preventDefault();
          var v = {}; ui.$$('[data-w]', api.el).forEach(function (i) { v[i.dataset.w] = i.value.trim(); });
          if (!v.name) return;
          AY.store.update(function (s) { Object.assign(s.player, v); }, 'player');
          api.close(); AY.router.refresh(); AY.report.save();
        });
      }
    });
  }
})(window.AY);
