/* =========================================================
   PAGE 10: FINAL MISSION — Digital Mind Map
   "ถ้าคุณเป็นนักประวัติศาสตร์ คุณจะอธิบายความรุ่งเรืองของอยุธยาอย่างไร?"
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets, T = C.mindTopics;
  var CW = 1600, CH = 1000;
  var QUESTION = 'ถ้าคุณเป็นนักประวัติศาสตร์ คุณจะอธิบายความรุ่งเรืองของอยุธยาอย่างไร?';

  var map, sel = null, connectFrom = null, connectMode = false, zoom = 1, dirty = false;

  function blank() {
    var nodes = [{ id: 'root', text: 'ความรุ่งเรืองของอยุธยา', x: CW / 2, y: CH / 2, root: true }];
    var links = [];
    T.forEach(function (t, i) {
      var a = -Math.PI / 2 + i * (Math.PI * 2 / T.length);
      nodes.push({ id: t.id, text: t.name, x: Math.round(CW / 2 + Math.cos(a) * 330), y: Math.round(CH / 2 + Math.sin(a) * 270), topic: t.id, parent: 'root' });
    });
    return { nodes: nodes, links: links, seq: 1 };
  }
  function load() {
    var saved = AY.store.get().final.map;
    map = saved ? JSON.parse(JSON.stringify(saved)) : blank();
  }
  function node(id) { return map.nodes.find(function (n) { return n.id === id; }); }
  function topicOf(n) { var guard = 0; while (n && !n.topic && n.parent && guard++ < 50) n = node(n.parent); return n && n.topic ? n.topic : null; }
  function topicColor(n) { var t = T.find(function (x) { return x.id === topicOf(n); }); return n.root ? '#22140D' : t ? t.color : '#8A6A4A'; }
  function children(id) { return map.nodes.filter(function (n) { return n.parent === id; }); }
  function descendants(id) { var out = []; children(id).forEach(function (c) { out.push(c); out = out.concat(descendants(c.id)); }); return out; }

  /* ---------------- สายโซ่เหตุผล 5 ขั้น ---------------- */
  var CHAIN = [['ทำเลที่ตั้ง', ['loc']], ['การเมืองมั่นคง', ['pol']], ['เศรษฐกิจและการค้า', ['eco']], ['ความสัมพันธ์ระหว่างประเทศ', ['for']], ['สังคมและวัฒนธรรม', ['soc', 'art']]];
  function chainOn(i) {                            // มีเส้นเชื่อมระหว่างขั้น i กับ i+1 แล้วหรือยัง
    var A = CHAIN[i][1], B = CHAIN[i + 1][1];
    return map.links.some(function (l) {
      var a = topicOf(node(l.a)), b = topicOf(node(l.b));
      return (A.indexOf(a) >= 0 && B.indexOf(b) >= 0) || (A.indexOf(b) >= 0 && B.indexOf(a) >= 0);
    });
  }
  function chainHtml() {
    var n = [0, 1, 2, 3].filter(chainOn).length;
    return '<ol class="mchain">' + CHAIN.map(function (c, i) {
      return '<li><span>' + c[0] + '</span>' + (i < 4 ? '<i class="' + (chainOn(i) ? 'is-on' : '') + '">' + icon(chainOn(i) ? 'check' : 'right') + '</i>' : '') + '</li>';
    }).join('') + '</ol><p class="mchain__n">' + (n === 4 ? 'เชื่อมสายโซ่เหตุผลครบแล้ว' : 'เชื่อมแล้ว ' + n + ' จาก 4 ช่วง กด "เชื่อมโยง" แล้วเลือกสองหัวข้อที่ส่งผลต่อกัน') + '</p>';
  }

  /* ---------------- render canvas ---------------- */
  function edgesSvg() {
    var s = '';
    map.nodes.forEach(function (n) {
      if (!n.parent) return;
      var p = node(n.parent); if (!p) return;
      var mx = (n.x + p.x) / 2;
      s += '<path d="M' + p.x + ' ' + p.y + ' C' + mx + ' ' + p.y + ' ' + mx + ' ' + n.y + ' ' + n.x + ' ' + n.y + '" class="mm-edge" style="stroke:' + topicColor(n) + '"/>';
    });
    map.links.forEach(function (l, i) {
      var a = node(l.a), b = node(l.b); if (!a || !b) return;
      s += '<path d="M' + a.x + ' ' + a.y + ' Q' + ((a.x + b.x) / 2) + ' ' + (Math.min(a.y, b.y) - 80) + ' ' + b.x + ' ' + b.y + '" class="mm-link" data-link="' + i + '"/>';
    });
    return s;
  }
  function nodesHtml() {
    return map.nodes.map(function (n) {
      var cls = 'mm-node' + (n.root ? ' mm-node--root' : n.topic ? ' mm-node--topic' : '') + (sel === n.id ? ' is-sel' : '') + (connectFrom === n.id ? ' is-from' : '');
      return '<div class="' + cls + '" data-node="' + n.id + '" tabindex="0" role="button" aria-label="' + esc(n.text) + '" style="left:' + n.x + 'px;top:' + n.y + 'px;--c:' + topicColor(n) + '">' + esc(n.text) + '</div>';
    }).join('');
  }
  function drawCanvas(root) {
    var cv = root.querySelector('.mm-canvas');
    cv.querySelector('svg').innerHTML = edgesSvg();
    cv.querySelector('.mm-nodes').innerHTML = nodesHtml();
    root.querySelector('[data-chain]').innerHTML = chainHtml();
    updateToolbar(root);
  }
  function applyZoom(root) {
    var cv = root.querySelector('.mm-canvas'), sz = root.querySelector('.mm-sizer');
    cv.style.transform = 'scale(' + zoom + ')';
    sz.style.width = CW * zoom + 'px'; sz.style.height = CH * zoom + 'px';
    root.querySelector('[data-zoomval]').textContent = Math.round(zoom * 100) + '%';
  }
  function fit(root) {
    var vp = root.querySelector('.mm-viewport');
    zoom = ui.clamp(Math.min((vp.clientWidth - 8) / CW, (vp.clientHeight - 8) / CH * 1.15), 0.35, 1);
    applyZoom(root);
    vp.scrollLeft = Math.max(0, (CW * zoom - vp.clientWidth) / 2);
    vp.scrollTop = Math.max(0, (CH * zoom - vp.clientHeight) / 2);
  }
  function updateToolbar(root) {
    var n = sel && node(sel);
    root.querySelector('[data-mm="add"]').disabled = !n;
    root.querySelector('[data-mm="edit"]').disabled = !n;
    root.querySelector('[data-mm="del"]').disabled = !n || n.root;
    root.querySelector('[data-mm="connect"]').classList.toggle('is-on', connectMode);
    var hint = root.querySelector('.mm-hint');
    hint.innerHTML = connectMode ? icon('link') + (connectFrom ? 'เลือกหัวข้อปลายทางเพื่อเชื่อมโยง (กดคู่เดิมซ้ำเพื่อลบเส้น)' : 'โหมดเชื่อมโยง: เลือกหัวข้อต้นทาง')
      : n ? icon('edit') + 'เลือก "' + esc(n.text) + '" แล้ว · เพิ่มหัวข้อย่อย แก้ไข ลบ หรือลากเพื่อย้ายตำแหน่ง'
      : icon('help') + 'กดเลือกหัวข้อ แล้วใช้แถบเครื่องมือ · ดับเบิลคลิกเพื่อแก้ไขข้อความ';
    root.querySelector('[data-dirty]').textContent = dirty ? 'มีการแก้ไขที่ยังไม่บันทึก' : (AY.store.get().final.savedAt ? 'บันทึกล่าสุด ' + new Date(AY.store.get().final.savedAt).toLocaleTimeString('th-TH') : '');
  }

  /* ---------------- actions ---------------- */
  function editText(id, root, isNew) {
    var n = node(id);
    var m = ui.modal({
      title: isNew ? 'เพิ่มหัวข้อย่อย' : 'แก้ไขข้อความ', size: 'sm',
      html: '<label class="field"><span>ข้อความในหัวข้อ (ไม่เกิน 60 ตัวอักษร)</span><input type="text" maxlength="60" value="' + esc(isNew ? '' : n.text) + '" data-mm-text placeholder="เช่น พระคลังสินค้า"></label>' +
        '<p class="muted small">เคล็ดลับ: เขียนเป็นคำสำคัญสั้น ๆ เช่น ชื่อระบบ เหตุการณ์ หรือบุคคล</p>' +
        '<div class="btnrow btnrow--end"><button class="btn btn--ghost" data-close>ยกเลิก</button><button class="btn btn--gold" data-ok>' + icon('check') + 'ตกลง</button></div>',
      onMount: function (api) {
        var input = api.el.querySelector('[data-mm-text]');
        setTimeout(function () { input.focus(); input.select(); }, 100);
        function ok() {
          var v = input.value.trim();
          if (!v) { input.focus(); return; }
          if (isNew) {
            var p = node(id), kids = children(id).length;
            var spread = [0, -0.65, 0.65, -1.3, 1.3, -1.95, 1.95][kids % 7];
            var gp = p.parent ? node(p.parent) : null;
            var base = gp ? Math.atan2(p.y - gp.y, p.x - gp.x) : 0;
            var ang = p.root ? kids * 0.9 : base + spread;
            var nid = 'n' + (map.seq++);
            map.nodes.push({ id: nid, text: v, parent: id,
              x: Math.round(ui.clamp(p.x + Math.cos(ang) * 210, 90, CW - 90)), y: Math.round(ui.clamp(p.y + Math.sin(ang) * 130, 40, CH - 40)) });
            sel = nid;
          } else n.text = v;
          dirty = true; api.close(); drawCanvas(root); AY.audio.play('tap');
        }
        api.el.querySelector('[data-ok]').addEventListener('click', ok);
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') ok(); });
      }
    });
    return m;
  }
  function removeNode(id, root) {
    var n = node(id); if (!n || n.root) return;
    var kill = [id].concat(descendants(id).map(function (d) { return d.id; }));
    function go() {
      map.nodes = map.nodes.filter(function (x) { return kill.indexOf(x.id) < 0; });
      map.links = map.links.filter(function (l) { return kill.indexOf(l.a) < 0 && kill.indexOf(l.b) < 0; });
      sel = null; dirty = true; drawCanvas(root); AY.audio.play('tap');
    }
    if (kill.length > 1) ui.confirm('ลบหัวข้อ', 'หัวข้อ "' + esc(n.text) + '" มีหัวข้อย่อยอีก ' + (kill.length - 1) + ' หัวข้อ จะถูกลบทั้งหมด', 'ลบทั้งหมด').then(function (y) { if (y) go(); });
    else go();
  }
  function toggleLink(a, b) {
    if (a === b) return;
    var i = map.links.findIndex(function (l) { return (l.a === a && l.b === b) || (l.a === b && l.b === a); });
    if (i >= 0) map.links.splice(i, 1); else map.links.push({ a: a, b: b });
    dirty = true;
  }
  function save(silent) {
    var conc = document.querySelector('[data-conc]');
    AY.store.update(function (s) { s.final.map = JSON.parse(JSON.stringify(map)); s.final.conclusion = conc ? conc.value : s.final.conclusion; s.final.savedAt = Date.now(); }, 'final');
    dirty = false;
    if (!silent) { ui.toast(icon('save') + ' บันทึกผลงานแล้ว', 'info'); AY.audio.play('tap'); }
  }

  /* ---------------- evaluation ---------------- */
  function evaluate(conclusion) {
    var per = T.map(function (t) {
      var tn = node(t.id), desc = tn ? descendants(t.id) : [];
      var text = desc.map(function (d) { return d.text; }).join(' ') + ' ' + (tn ? tn.text : '');
      var hits = t.keys.filter(function (k) { return text.indexOf(k) >= 0; });
      var pts = desc.length ? 6 + ((hits.length >= 2 || desc.length >= 2) ? 4 : 0) : 0;
      var missing = t.keys.filter(function (k) { return hits.indexOf(k) < 0; }).slice(0, 4);
      return { topic: t, count: desc.length, hits: hits, pts: pts, missing: missing, exists: !!tn };
    });
    var cross = map.links.filter(function (l) { var a = topicOf(node(l.a)), b = topicOf(node(l.b)); return a && b && a !== b; }).length;
    var crossPts = cross >= 2 ? 20 : cross === 1 ? 10 : 0;
    var len = conclusion.replace(/\s/g, '').length;
    var topicsMentioned = T.filter(function (t) { return t.keys.some(function (k) { return conclusion.indexOf(k) >= 0; }); }).length;
    var concPts = (len >= 160 ? 15 : len >= 80 ? 10 : len >= 40 ? 5 : 0) + (topicsMentioned >= 3 ? 5 : 0);
    var mapPts = per.reduce(function (s, p) { return s + p.pts; }, 0);
    return { score: Math.min(100, mapPts + crossPts + concPts), per: per, cross: cross, crossPts: crossPts, concPts: concPts, mapPts: mapPts, len: len, topicsMentioned: topicsMentioned, at: Date.now() };
  }
  function feedbackHtml(f) {
    var grade = f.score >= 85 ? 'ยอดเยี่ยม' : f.score >= 70 ? 'ดีมาก' : f.score >= 50 ? 'ดี' : 'ควรพัฒนาเพิ่มเติม';
    return '<div class="final-fb">' +
      '<div class="det-score"><div class="ring-score" style="--p:' + f.score + '"><b>' + f.score + '</b><small>/100</small></div>' +
      '<div><h3>ระดับ: ' + grade + '</h3><ul class="score-parts"><li><span>ความครอบคลุมและความลึกของ 6 หัวข้อ</span><b>' + f.mapPts + '/60</b></li>' +
      '<li><span>การเชื่อมโยงข้ามหัวข้อ (' + f.cross + ' เส้น)</span><b>' + f.crossPts + '/20</b></li><li><span>ข้อสรุปของนักประวัติศาสตร์</span><b>' + f.concPts + '/20</b></li></ul></div></div>' +
      '<ul class="fb-list">' + f.per.map(function (p) {
        var cls = p.pts >= 10 ? 'ok' : p.pts > 0 ? 'info' : 'no';
        return '<li class="' + cls + '">' + icon(p.pts >= 10 ? 'check' : p.pts > 0 ? 'help' : 'close') + '<div><b style="color:' + p.topic.color + '">' + esc(p.topic.name) + '</b> · ' + p.pts + '/10' +
          '<p>' + (p.count ? 'มีหัวข้อย่อย ' + p.count + ' หัวข้อ' + (p.hits.length ? ' กล่าวถึง: ' + esc(p.hits.join(', ')) : '') : 'ยังไม่มีหัวข้อย่อย') +
          (p.pts < 10 ? '. ลองเพิ่มคำสำคัญ เช่น ' + esc(p.missing.join(', ')) : '') + '</p></div></li>';
      }).join('') +
      '<li class="' + (f.cross >= 2 ? 'ok' : 'info') + '">' + icon(f.cross >= 2 ? 'check' : 'link') + '<div><b>การเชื่อมโยงข้ามหัวข้อ</b><p>' + (f.cross >= 2 ? 'เยี่ยม! เห็นความสัมพันธ์ระหว่างหัวข้อ เช่น ทำเลที่ตั้งส่งผลต่อเศรษฐกิจ' : 'ใช้ปุ่ม "เชื่อมโยง" ลากเส้นระหว่างหัวข้อที่สัมพันธ์กัน เช่น "แม่น้ำ" กับ "การค้า" หรือ "พระคลังสินค้า" กับ "ฮอลันดา"') + '</p></div></li>' +
      '<li class="' + (f.concPts >= 15 ? 'ok' : 'info') + '">' + icon(f.concPts >= 15 ? 'check' : 'edit') + '<div><b>ข้อสรุป</b><p>' + (f.topicsMentioned >= 3 ? 'ข้อสรุปเชื่อมโยงหลายด้านดีมาก' : 'ข้อสรุปที่ดีควรอธิบายว่าปัจจัยหลายด้านส่งผลต่อกันอย่างไร อย่างน้อย 3 ด้าน') + '</p></div></li>' +
      '</ul><p class="muted small">คะแนนนี้ประเมินอัตโนมัติจากโครงสร้างและคำสำคัญ ครูอาจให้คะแนนและความเห็นเพิ่มเติมจากผลงานจริง</p></div>';
  }

  /* ---------------- PNG export ---------------- */
  function exportPng() {
    var pad = 60, b = AY.report.mapBounds(map), minX = b.x0, minY = b.y0, maxX = b.x1, maxY = b.y1;
    var w = maxX - minX + pad * 2, h = maxY - minY + pad * 2 + 120, dpr = 2;
    var c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr;
    var g = c.getContext('2d'); g.scale(dpr, dpr);
    g.fillStyle = '#FBF7EE'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#C9A24E'; g.lineWidth = 4; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#22140D'; g.font = '700 26px Sarabun, sans-serif'; g.textAlign = 'left';
    g.fillText('Digital Mind Map: ' + QUESTION, 36, 56);
    var nm = AY.store.get().player.name;
    g.font = '400 16px Sarabun, sans-serif'; g.fillStyle = '#5A3A24';
    g.fillText((nm ? 'นักสำรวจ: ' + nm + ' · ' : '') + new Date().toLocaleDateString('th-TH', { dateStyle: 'long' }) + ' · AYUTTHAYA – เปิดประตูสู่อาณาจักรอยุธยา', 36, 84);
    AY.report.drawMap(g, map, pad - minX, pad - minY + 100);
    var conc = (document.querySelector('[data-conc]') || {}).value || '';
    if (conc) {
      g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#5A3A24'; g.font = '400 15px Sarabun, sans-serif';
      g.fillText('ข้อสรุป: ' + conc.slice(0, 140) + (conc.length > 140 ? '…' : ''), 36, h - 30);
    }
    c.toBlob(function (b) { ui.download('ayutthaya-mindmap.png', b); ui.toast(icon('download') + ' ดาวน์โหลด Mind Map แล้ว', 'info'); });
  }

  /* ---------------- Congratulations ---------------- */
  function congrats(f) {
    var s = AY.store.get(), lv = AY.game.level();
    var ach = Object.keys(s.achievements).length;
    AY.audio.play('achievement'); ui.confetti(5200);
    ui.modal({
      title: '', size: 'lg', cls: 'congrats-modal',
      html: '<div class="congrats">' +
        '<div class="congrats__gate">' + AY.art.medal('trophy', 'gold', 140) + '</div>' +
        '<p class="congrats__k">ภารกิจสำเร็จ</p>' +
        '<h2>ขอแสดงความยินดี' + (s.player.name ? '<br><span>' + esc(s.player.name) + '</span>' : '') + '</h2>' +
        '<p>คุณเดินทางย้อนเวลาผ่านอาณาจักรอยุธยา 417 ปี สำรวจ ตัดสินใจ วิเคราะห์หลักฐาน และสร้างองค์ความรู้ได้ด้วยตนเอง</p>' +
        '<div class="kpis kpis--light"><div class="kpi"><small>คะแนน Mind Map</small><b>' + f.score + '</b><span>/100</span></div>' +
          '<div class="kpi"><small>XP สะสม</small><b>' + ui.num(s.xp) + '</b><span>' + esc(lv.name) + '</span></div>' +
          '<div class="kpi"><small>Achievement</small><b>' + ach + '</b><span>/' + AY.game.ACH.length + '</span></div>' +
          '<div class="kpi"><small>ความคืบหน้า</small><b>' + AY.game.overallPct() + '%</b><span>ทั้งเล่ม</span></div></div>' +
        '<p class="congrats__title">' + icon('trophy') + ' ได้รับตำแหน่ง “ผู้เชี่ยวชาญประวัติศาสตร์อยุธยา”</p>' +
        '<div class="btnrow btnrow--center"><a class="btn btn--gold" href="#/dashboard" data-close>' + icon('book') + 'ดูสมุดนักสำรวจ</a><button class="btn btn--ghost" data-pdf>' + icon('scroll') + 'Digital Portfolio (PDF)</button><button class="btn btn--ghost" data-close>กลับไปแก้ไข Mind Map</button></div></div>',
      onMount: function (api) { api.el.querySelector('[data-pdf]').addEventListener('click', function () { AY.report.save(); }); }
    });
  }

  /* ---------------- page ---------------- */
  AY.pages.final = {
    title: 'ภารกิจสุดท้าย',
    render: function () {
      load(); sel = null; connectFrom = null; connectMode = false; dirty = false;
      var f = AY.store.get().final;
      return '<div class="page">' +
        Wd.lessonHead('final', 'ภารกิจสุดท้ายของนักสำรวจ: สร้างแผนผังความคิดที่อธิบายความรุ่งเรืองของอยุธยา โดยเชื่อมโยงความรู้จากทุกบทเข้าด้วยกัน') +
        '<section class="final-q card card--lacquer"><small>โจทย์</small><h2>“' + esc(QUESTION) + '”</h2>' +
          '<p>เพิ่มหัวข้อย่อยใต้ทั้ง 6 หัวข้อ แล้วใช้ปุ่ม "เชื่อมโยง" ลากเส้นระหว่างหัวข้อที่ส่งผลต่อกัน เช่น ทำเลที่ตั้ง → การค้า</p></section>' +
        '<section class="card mchain-card">' + Wd.section('สายโซ่เหตุผล', 'แต่ละปัจจัยส่งผลต่อปัจจัยถัดไปอย่างไร ลองเชื่อมใน Mind Map ให้ครบ') + '<div data-chain aria-live="polite"></div></section>' +
        '<section class="mm card">' +
          '<div class="mm-toolbar" role="toolbar" aria-label="เครื่องมือ Mind Map">' +
            '<button class="btn btn--sm btn--ghost" data-mm="add">' + icon('plus') + 'เพิ่มหัวข้อย่อย</button>' +
            '<button class="btn btn--sm btn--ghost" data-mm="edit">' + icon('edit') + 'แก้ไข</button>' +
            '<button class="btn btn--sm btn--ghost" data-mm="connect">' + icon('link') + 'เชื่อมโยง</button>' +
            '<button class="btn btn--sm btn--ghost" data-mm="del">' + icon('trash') + 'ลบ</button>' +
            '<span class="mm-toolbar__sep"></span>' +
            '<button class="iconbtn" data-mm="zout" aria-label="ซูมออก">' + icon('zoomout') + '</button><span class="mm-zoom" data-zoomval>100%</span>' +
            '<button class="iconbtn" data-mm="zin" aria-label="ซูมเข้า">' + icon('zoomin') + '</button>' +
            '<button class="iconbtn" data-mm="fit" aria-label="พอดีหน้าจอ">' + icon('reset') + '</button>' +
            '<span class="mm-toolbar__sep"></span>' +
            '<button class="btn btn--sm btn--ghost" data-mm="reset">' + icon('replay') + 'เริ่มใหม่</button>' +
          '</div>' +
          '<p class="mm-hint" aria-live="polite"></p>' +
          '<div class="mm-viewport"><div class="mm-sizer"><div class="mm-canvas" style="width:' + CW + 'px;height:' + CH + 'px">' +
            '<svg class="mm-svg" viewBox="0 0 ' + CW + ' ' + CH + '" width="' + CW + '" height="' + CH + '"></svg><div class="mm-nodes"></div></div></div></div>' +
          '<div class="mm-legend"><span><i class="lg-line"></i>หัวข้อย่อย</span><span><i class="lg-line lg-line--dash"></i>การเชื่อมโยงข้ามหัวข้อ</span>' + T.map(function (t) { return '<span><i class="lg-dot" style="background:' + t.color + '"></i>' + esc(t.name) + '</span>'; }).join('') + '</div>' +
        '</section>' +
        '<div class="two-col">' +
          '<section class="card">' + Wd.section('ข้อสรุปของนักประวัติศาสตร์', 'สรุปด้วยคำพูดของตนเองว่า ปัจจัยต่าง ๆ ส่งผลต่อกันจนอยุธยารุ่งเรืองได้อย่างไร') +
            '<label class="field"><span class="sr-only">ข้อสรุป</span><textarea rows="5" maxlength="1500" data-conc placeholder="อยุธยารุ่งเรืองเพราะ... ซึ่งส่งผลให้...">' + esc(f.conclusion || '') + '</textarea></label>' +
            '<p class="small muted">' + icon('sound') + ' นำเสนอแบบนักประวัติศาสตร์: อัดเสียงอธิบาย Mind Map ของตัวเองได้ (ไม่บังคับ)</p>' + Wd.voice('answer-final', { student: true }) +
            '<div class="btnrow">' +
              '<button class="btn btn--ghost" data-mm="save">' + icon('save') + 'บันทึกผลงาน</button>' +
              '<button class="btn btn--gold" data-mm="submit">' + icon('send') + 'ส่งผลงาน</button>' +
              '<button class="btn btn--ghost" data-mm="png">' + icon('download') + 'ดาวน์โหลด Mind Map</button>' +
              '<button class="btn btn--ghost" data-mm="pdf">' + icon('scroll') + 'ส่งเป็น Digital Portfolio (PDF)</button>' +
              '<button class="btn btn--ghost" data-mm="fb" ' + (f.feedback ? '' : 'disabled') + '>' + icon('trophy') + 'ดูคะแนนและ Feedback</button>' +
            '</div><p class="muted small" data-dirty></p>' +
            (f.submitted ? '<p class="saved">' + icon('check') + ' ส่งผลงานแล้ว คะแนนล่าสุด ' + f.score + '/100</p>' : '') +
          '</section>' +
          '<div class="side-sticky">' + Wd.missions('final') + '</div>' +
        '</div>' +
        Wd.lessonFoot('final') +
      '</div>';
    },
    mount: function (root) {
      drawCanvas(root);
      setTimeout(function () { fit(root); }, 30);
      var onResize = function () { fit(root); };
      window.addEventListener('resize', onResize);

      var nodesEl = root.querySelector('.mm-nodes'), drag = null;
      nodesEl.addEventListener('pointerdown', function (e) {
        var el = e.target.closest('[data-node]'); if (!el) return;
        var n = node(el.dataset.node);
        drag = { id: n.id, sx: e.clientX, sy: e.clientY, nx: n.x, ny: n.y, moved: false, el: el };
        el.setPointerCapture(e.pointerId);
      });
      nodesEl.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var dx = (e.clientX - drag.sx) / zoom, dy = (e.clientY - drag.sy) / zoom;
        if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
        if (!drag.moved) return;
        var n = node(drag.id);
        n.x = Math.round(ui.clamp(drag.nx + dx, 60, CW - 60)); n.y = Math.round(ui.clamp(drag.ny + dy, 30, CH - 30));
        drag.el.style.left = n.x + 'px'; drag.el.style.top = n.y + 'px';
        root.querySelector('.mm-svg').innerHTML = edgesSvg();
      });
      nodesEl.addEventListener('pointerup', function () {
        if (!drag) return;
        var id = drag.id, moved = drag.moved; drag = null;
        if (moved) { dirty = true; updateToolbar(root); return; }
        if (connectMode) {
          if (!connectFrom) connectFrom = id;
          else { toggleLink(connectFrom, id); connectFrom = null; AY.audio.play('tap'); }
        } else sel = id;
        drawCanvas(root);
      });
      nodesEl.addEventListener('dblclick', function (e) { var el = e.target.closest('[data-node]'); if (el) editText(el.dataset.node, root, false); });
      nodesEl.addEventListener('keydown', function (e) {
        var el = e.target.closest('[data-node]'); if (!el) return;
        if (e.key === 'Enter') { sel = el.dataset.node; editText(sel, root, false); }
        if (e.key === 'Delete' || e.key === 'Backspace') { removeNode(el.dataset.node, root); }
      });
      root.querySelector('.mm-viewport').addEventListener('click', function (e) {
        if (!e.target.closest('[data-node]') && !connectMode) { sel = null; drawCanvas(root); }
      });
      root.querySelector('[data-conc]').addEventListener('input', function () { dirty = true; updateToolbar(root); });

      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mm]'); if (!b || b.disabled) return;
        var a = b.dataset.mm;
        if (a === 'add' && sel) editText(sel, root, true);
        if (a === 'edit' && sel) editText(sel, root, false);
        if (a === 'del' && sel) removeNode(sel, root);
        if (a === 'connect') { connectMode = !connectMode; connectFrom = null; drawCanvas(root); }
        if (a === 'zin') { zoom = ui.clamp(zoom * 1.2, 0.35, 1.6); applyZoom(root); }
        if (a === 'zout') { zoom = ui.clamp(zoom / 1.2, 0.35, 1.6); applyZoom(root); }
        if (a === 'fit') fit(root);
        if (a === 'reset') ui.confirm('เริ่มใหม่', 'ล้าง Mind Map ทั้งหมดและเริ่มจากโครงเริ่มต้น?', 'เริ่มใหม่').then(function (y) { if (y) { map = blank(); sel = null; dirty = true; drawCanvas(root); } });
        if (a === 'save') { save(); updateToolbar(root); }
        if (a === 'png') exportPng();
        if (a === 'pdf') { save(true); updateToolbar(root); AY.report.save(); }
        if (a === 'fb') { var fb = AY.store.get().final.feedback; if (fb) ui.modal({ title: 'คะแนนและ Feedback', size: 'lg', html: feedbackHtml(fb) }); }
        if (a === 'submit') {
          var conc = root.querySelector('[data-conc]').value.trim();
          var empty = T.filter(function (t) { return !node(t.id) || descendants(t.id).length === 0; });
          if (empty.length || conc.replace(/\s/g, '').length < 40) {
            AY.audio.play('wrong');
            ui.modal({ title: 'ยังส่งผลงานไม่ได้', size: 'sm', html: '<ul class="fb-list">' +
              empty.map(function (t) { return '<li class="no">' + icon('close') + '<div><b>' + esc(t.name) + '</b><p>เพิ่มหัวข้อย่อยอย่างน้อย 1 หัวข้อ' + (node(t.id) ? '' : ' (หัวข้อนี้ถูกลบไป กด "เริ่มใหม่" เพื่อคืนโครง)') + '</p></div></li>'; }).join('') +
              (conc.replace(/\s/g, '').length < 40 ? '<li class="no">' + icon('close') + '<div><b>ข้อสรุป</b><p>เขียนข้อสรุปอย่างน้อย 40 ตัวอักษร</p></div></li>' : '') +
              '</ul><div class="btnrow btnrow--end"><button class="btn btn--gold" data-close>รับทราบ</button></div>' });
            return;
          }
          save(true);
          var f = evaluate(conc), firstSubmit = !AY.store.get().final.submitted;
          AY.store.update(function (s) { s.final.submitted = true; s.final.score = Math.max(s.final.score || 0, f.score); s.final.feedback = f; }, 'final');
          if (firstSubmit) AY.game.award(80, 30);
          AY.game.check();
          AY.router.refresh();
          setTimeout(function () { congrats(f); }, 450);
        }
      });
      return function () {
        window.removeEventListener('resize', onResize);
        if (dirty) save(true);
      };
    }
  };
})(window.AY);
