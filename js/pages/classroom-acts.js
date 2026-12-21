/* =========================================================
   CLASSROOM ACTIVITIES — กิจกรรมแบบกดบนจอใหญ่ของโหมดสอนในห้อง
   แต่ละชนิด: draw(s, x) → HTML · click(b, x, s) → true เมื่อจัดการแล้ว
             mount(el, x, s) → ฟังก์ชันเก็บกวาด · answer(s, x) → ข้อความในจอครู
   x = สถานะของสไลด์นั้น (x.pop = สิ่งที่เปิดดูอยู่, x.tab = แท็บในหน้าต่าง)
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, K = AY.classroom.kit, ACT = AY.classroom.acts;

  function by(list, id) { return list.find(function (x) { return x.id === id; }); }
  function on(v) { return v !== null && v !== undefined; }
  function photo(keys, fallback, o) { return AY.media.or(keys || [], fallback || '', Object.assign({ eager: true }, o)); }
  function head(t, sub) { return '<header class="sl__head">' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '<h2>' + esc(t) + '</h2></header>'; }
  function list(a) { return '<ul class="sl-dots">' + a.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>'; }
  function pop(title, sub, body, cls) {
    return '<div class="sl-pop ' + (cls || '') + '"><div class="sl-pop__panel" role="dialog" aria-label="' + esc(title) + '">' +
      '<button class="sl-pop__x" data-x="close" aria-label="ปิด">' + icon('close') + '</button>' +
      (sub ? '<small class="sl-pop__sub">' + esc(sub) + '</small>' : '') + '<h3>' + esc(title) + '</h3>' + body + '</div></div>';
  }
  function tabs(names, cur) {
    return '<div class="sl-tabs" role="tablist">' + names.map(function (t, i) {
      return '<button role="tab" aria-selected="' + (i === cur) + '" data-x="tab" data-i="' + i + '" class="' + (i === cur ? 'is-on' : '') + '">' + icon(t[0]) + t[1] + '</button>';
    }).join('') + '</div>';
  }
  function btn(x, label, ic, attrs, gold) { return '<button class="dk-btn' + (gold ? ' dk-btn--gold' : '') + '" data-x="' + x + '" ' + (attrs || '') + '>' + (ic ? icon(ic) : '') + label + '</button>'; }
  /** คำถามยกมือในหน้าต่าง: q = {q, options, answer, explain} , v = {votes, shown} */
  function ask(q, v) {
    return '<p class="sl-q sl-q--sm">' + esc(q.q) + '</p>' + K.options(q.options, v, function (i) { return v.shown ? (i === q.answer ? 'is-ok' : 'is-dim') : ''; }) +
      (v.shown ? '<p class="sl-explain">' + icon('check') + '<span>' + esc(q.explain) + '</span></p>' : '<div class="sl__act">' + btn('show', 'เฉลย', 'eye', '', true) + '</div>');
  }
  /** กดปุ่มทั่วไปของหน้าต่าง: ปิด / เปลี่ยนแท็บ / นับมือ / เฉลย */
  function common(b, x, v) {
    var d = b.dataset;
    if (d.x === 'close') { x.pop = null; x.tab = 0; return true; }
    if (d.x === 'tab') { x.tab = +d.i; return true; }
    if (v && d.v !== undefined) { v.votes[+d.v] = Math.max(0, (v.votes[+d.v] || 0) + (+d.d)); return true; }
    if (v && d.x === 'show') { v.shown = true; AY.audio.play('correct'); return true; }
    return false;
  }
  function vote(x, key) { x.vq = x.vq || {}; return x.vq[key] || (x.vq[key] = { votes: [], shown: false }); }
  function player(el, scenes) { return el.querySelector('[data-player]') ? AY.widgets.bindPlayer(el, scenes) : null; }

  /* ---------- 0. หน้าแรก: แผนที่ 5 จุด ---------- */
  var SCENE = { politics: 'reform', society: 'society', economy: 'trade', foreign: 'ships', arts: 'chaiwat' };
  ACT.map = {
    draw: function (s, x) {
      var h = on(x.pop) && by(C.homeHotspots, x.pop), body = '';
      if (h) {
        var t = C.homeTopics[h.id], svg = AY.art.scene(SCENE[h.id], h.label), tab = x.tab || 0;
        body = tabs([['book', 'เนื้อหา'], ['play', 'คลิปสั้น'], ['clock', 'Timeline']], tab) + '<div class="sl-pop__body">' +
          (tab === 0 ? '<div class="sl-two"><div class="sl-pop__pic">' + photo(AY.MEDIA.homeSpots[h.id], svg) + '</div><div><p>' + esc(h.teaser) + '</p>' + list(t.points) + '</div></div>'
            : tab === 1 ? '<div class="sl-clip">' + AY.widgets.storyPlayer({ id: 'cls-' + h.id, art: svg, arts: t.clip.map(function (c) { return photo([c.img, c.alt], svg, { caption: false }); }), scenes: t.clip, video: t.video }) + '</div>'
            : '<ol class="sl-mini-tl">' + t.line.map(function (r) { return '<li><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></li>'; }).join('') + '</ol>') +
          '</div><p class="sl-ask">' + icon('help') + '<span>' + esc(h.ask) + '</span></p>';
      }
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<div class="sl-fit"><div class="sl-map">' + AY.art.ancientMap() +
        C.homeHotspots.map(function (p) {
          return '<button class="map-spot ' + ((x.seen || {})[p.id] ? 'is-done' : '') + '" style="left:' + p.x + '%;top:' + p.y + '%" data-x="spot" data-id="' + p.id + '"><span class="map-spot__dot">' +
            icon(by(C.lessons, p.id).icon) + '</span><span class="map-spot__label">' + esc(p.label) + '</span></button>';
        }).join('') + '</div></div></div>' + (h ? pop(h.label, 'จุดสำรวจ', body, 'sl-pop--wide') : '');
    },
    click: function (b, x) {
      if (b.dataset.x === 'spot') { x.pop = b.dataset.id; x.tab = 0; (x.seen = x.seen || {})[x.pop] = 1; AY.audio.play('open'); return true; }
      return common(b, x);
    },
    mount: function (el, x) { return on(x.pop) && x.tab === 1 ? player(el, C.homeTopics[x.pop].clip) : null; },
    answer: function (s, x) { return on(x.pop) ? C.homeTopics[x.pop].points.join('\n') : 'กดจุดบนแผนที่ แต่ละจุดมีแท็บ เนื้อหา / คลิปสั้น / Timeline'; }
  };

  /* ---------- 1. Timeline ลากซ้าย–ขวา ---------- */
  var PHASES = [['t1', 'พ.ศ. 1893', 'สถาปนาอาณาจักร'], ['t2', 'ช่วงขยายอำนาจ', 'สัมพันธ์กับรัฐต่าง ๆ'], ['t6', 'รุ่งเรืองทางการค้า', 'ค้าขายกับต่างประเทศ'],
    ['t7', 'สมัยสมเด็จพระนารายณ์', 'ชาติตะวันตกเข้ามามากขึ้น'], ['t10', 'พ.ศ. 2310', 'เสียกรุงแก่พม่า']];
  ACT.tl = {
    draw: function (s, x) {
      var T = C.timeline, e = on(x.pop) && T[x.pop];
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) +
        '<ol class="sl-phases">' + PHASES.map(function (p) {
          var i = T.findIndex(function (q) { return q.id === p[0]; });
          return '<li><button data-x="ev" data-i="' + i + '"><b>' + esc(p[1]) + '</b><span>' + esc(p[2]) + '</span></button></li>';
        }).join('') + '</ol>' +
        '<div class="sl-tl" data-drag tabindex="0" aria-label="เส้นเวลา ลากซ้ายขวาเพื่อเลื่อน"><ol class="sl-tl__in" style="grid-template-columns:repeat(' + (T.length + 1) + ', 7.3em)">' + T.map(function (q, i) {
          return '<li style="--i:' + (i + 1) + '" class="sl-tl__ev ' + (i % 2 ? 'is-low' : '') + ' ' + ((x.seen || {})[i] ? 'is-seen' : '') + '"><button data-x="ev" data-i="' + i + '">' +
            '<span class="sl-tl__pic">' + photo(AY.MEDIA.timeline[q.id], AY.art.scene(q.art, q.title), { caption: false }) + '</span>' +
            '<small>' + esc(q.year) + '</small><b>' + esc(q.title) + '</b></button></li>';
        }).join('') + '</ol></div><p class="sl-hint">' + icon('left') + ' ลากเส้นเวลาไปซ้าย–ขวา แล้วกดเหตุการณ์ ' + icon('right') + '</p></div>' +
        (e ? pop(e.title, e.year + ' · สมัย' + e.era, '<div class="sl-two"><div class="sl-pop__pic">' + photo(AY.MEDIA.timeline[e.id], AY.art.scene(e.art, e.title)) + '</div><div><p class="sl-lead">' + esc(e.summary) + '</p>' + list(e.detail.slice(0, 2)) + '</div></div>' +
          '<div class="sl__act sl__act--between">' + btn('ev', 'ก่อนหน้า', 'left', 'data-i="' + (x.pop - 1) + '" ' + (x.pop ? '' : 'disabled')) + '<span class="sl-ask">' + icon('brain') + esc(e.think) + '</span>' +
          btn('ev', 'ถัดไป', 'right', 'data-i="' + (x.pop + 1) + '" ' + (x.pop < T.length - 1 ? '' : 'disabled')) + '</div>', 'sl-pop--wide') : '');
    },
    click: function (b, x) {
      if (b.dataset.x === 'ev') { if (x.dragged) return true; x.pop = +b.dataset.i; (x.seen = x.seen || {})[x.pop] = 1; AY.audio.play('open'); return true; }
      return common(b, x);
    },
    mount: function (el, x) {
      var t = el.querySelector('[data-drag]'), down = null;
      t.scrollLeft = x.sx || 0;
      if (on(x.pop)) { var ev = t.querySelectorAll('.sl-tl__ev')[x.pop]; if (ev && !x.sx) t.scrollLeft = ev.offsetLeft - t.clientWidth / 2; }
      t.addEventListener('scroll', function () { x.sx = t.scrollLeft; });
      t.addEventListener('wheel', function (e) { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { t.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
      t.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') return; down = { x: e.clientX, s: t.scrollLeft }; x.dragged = false; });
      t.addEventListener('pointermove', function (e) {
        if (!down) return; var dx = e.clientX - down.x;
        if (Math.abs(dx) > 6) { x.dragged = true; t.classList.add('is-drag'); }
        t.scrollLeft = down.s - dx;
      });
      function up() { down = null; t.classList.remove('is-drag'); setTimeout(function () { x.dragged = false; }, 0); }
      t.addEventListener('pointerup', up); t.addEventListener('pointerleave', up);
      return null;
    },
    answer: function (s, x) { var e = on(x.pop) && C.timeline[x.pop]; return e ? e.year + ' ' + e.title + '\n' + e.summary + '\nถามต่อ: ' + e.think : C.timeline.map(function (q) { return q.year + ' ' + q.title; }).join('\n'); }
  };

  /* ---------- 2. Royal Gallery ---------- */
  var KCARDS = [['crown', 'พระมหากษัตริย์'], ['clock', 'ช่วงเวลา'], ['shield', 'เหตุการณ์สำคัญ'], ['globe', 'ความสัมพันธ์กับต่างประเทศ'], ['temple', 'ผลงานสำคัญ']];
  function kingCard(k, i) {
    return [k.name + (k.alt ? ' (' + k.alt + ')' : ''), k.reign + ' · ' + k.dynasty, k.events, k.foreign, k.works][i];
  }
  ACT.gallery = {
    draw: function (s, x) {
      var K2 = C.kings, k = on(x.pop) && K2[x.pop], open = x.cards || {};
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<div class="sl-kings">' + K2.map(function (q, i) {
        return '<button class="sl-king ' + ((x.seen || {})[i] ? 'is-seen' : '') + '" data-x="king" data-i="' + i + '"><span class="sl-king__pic">' + photo(AY.MEDIA.kings[q.id], '', { caption: false }) + '</span>' +
          '<b>' + esc(q.name) + '</b><small>' + esc(q.reign) + '</small></button>';
      }).join('') + '</div></div>' +
        (k ? pop(k.name, k.dynasty, '<div class="sl-two sl-two--king"><div class="sl-pop__pic">' + photo(AY.MEDIA.kings[k.id], '') + '</div><div class="sl-kcards">' + KCARDS.map(function (c, i) {
          var v = kingCard(k, i), isOn = open[i];
          return '<button class="sl-kcard ' + (isOn ? 'is-on' : '') + '" data-x="kcard" data-i="' + i + '" aria-expanded="' + !!isOn + '"><b>' + icon(c[0]) + c[1] + '</b>' +
            (isOn ? (Array.isArray(v) ? list(v) : '<span>' + esc(v) + '</span>') : '<span class="sl-kcard__q">กดเพื่อเปิด</span>') + '</button>';
        }).join('') + '</div></div><div class="sl__act sl__act--between">' + btn('king', 'พระองค์ก่อนหน้า', 'left', 'data-i="' + (x.pop - 1) + '" ' + (x.pop ? '' : 'disabled')) +
          btn('kall', 'เปิดทุกการ์ด', 'eye') + btn('king', 'พระองค์ถัดไป', 'right', 'data-i="' + (x.pop + 1) + '" ' + (x.pop < K2.length - 1 ? '' : 'disabled')) + '</div>', 'sl-pop--wide') : '');
    },
    click: function (b, x) {
      var d = b.dataset;
      if (d.x === 'king') { x.pop = +d.i; x.cards = {}; (x.seen = x.seen || {})[x.pop] = 1; AY.audio.play('open'); return true; }
      if (d.x === 'kcard') { x.cards[+d.i] = !x.cards[+d.i]; AY.audio.play('tap'); return true; }
      if (d.x === 'kall') { KCARDS.forEach(function (c, i) { x.cards[i] = true; }); return true; }
      return common(b, x);
    },
    answer: function (s, x) {
      var k = on(x.pop) && C.kings[x.pop];
      return k ? KCARDS.map(function (c, i) { var v = kingCard(k, i); return c[1] + ': ' + (Array.isArray(v) ? v.join(' / ') : v); }).join('\n') + (k.verify ? '\nควรตรวจสอบ: ' + k.verify : '') : 'ให้นักเรียนเลือกพระองค์ที่อยากรู้จัก แล้วเปิดการ์ดทีละใบ';
    }
  };

  /* ---------- 3. เดินสำรวจกรุงศรีอยุธยา ---------- */
  var PSTEPS = [['eye', 'ภาพ'], ['scroll', 'ข้อมูล'], ['play', 'คลิปสั้น'], ['help', 'คำถาม']];
  ACT.explore = {
    draw: function (s, x) {
      var p = on(x.pop) && by(C.places, x.pop), body = '';
      if (p) {
        var tab = x.tab || 0, imgs = AY.MEDIA.places[p.id], svg = AY.art.scene(p.art, p.name);
        body = tabs(PSTEPS, tab) + '<div class="sl-pop__body">' +
          [function () { return '<div class="sl-pop__pic sl-pop__pic--big">' + photo(imgs, svg) + '</div>'; },
            function () { return '<div class="sl-two"><div>' + p.history.slice(0, 2).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div><div class="sl-note"><b>' + icon('star') + 'ความสำคัญ</b><p>' + esc(p.importance) + '</p></div></div>'; },
            function () { return '<div class="sl-clip">' + AY.widgets.storyPlayer({ id: 'cls-' + p.id, art: svg, arts: p.clip.map(function (c, i) { return photo([imgs[i]].concat(imgs), svg, { caption: false }); }), scenes: p.clip, video: p.video }) + '</div>'; },
            function () { return ask(p.quiz, vote(x, p.id)); }][tab]() +
          '</div><div class="sl__act sl__act--between">' + btn('tab', 'ย้อนกลับ', 'left', 'data-i="' + (tab - 1) + '" ' + (tab ? '' : 'disabled')) +
          (tab < 3 ? btn('tab', 'ถัดไป: ' + PSTEPS[tab + 1][1], 'right', 'data-i="' + (tab + 1) + '"', true) : btn('close', 'กลับไปที่แผนที่', 'map', '', true)) + '</div>';
      }
      return '<div class="sl-full sl-full--wide sl-explore">' + head(s.t, s.sub) + '<div class="sl-explore__grid"><div class="sl-iso">' + AY.iso.render(C.places) + '</div>' +
        '<ol class="sl-places">' + C.places.map(function (q, i) {
          return '<li><button data-place="' + q.id + '" class="' + ((x.seen || {})[q.id] ? 'is-seen' : '') + '"><b>' + (i + 1) + '</b><span>' + esc(q.name) + '<small>' + esc(q.tag) + '</small></span>' + ((x.seen || {})[q.id] ? icon('check') : '') + '</button></li>';
        }).join('') + '</ol></div></div>' + (p ? pop(p.name, p.tag, body, 'sl-pop--wide') : '');
    },
    click: function (b, x) {
      if (b.dataset.place && !on(x.pop)) { x.pop = b.dataset.place; x.tab = 0; (x.seen = x.seen || {})[x.pop] = 1; AY.audio.play('open'); return true; }
      return common(b, x, on(x.pop) && x.tab === 3 ? vote(x, x.pop) : null);
    },
    mount: function (el, x) {
      ui.$$('.hotspot', el).forEach(function (h) { h.classList.toggle('is-visited', !!(x.seen || {})[h.dataset.place]); });
      return on(x.pop) && x.tab === 2 ? player(el, by(C.places, x.pop).clip) : null;
    },
    answer: function (s, x) {
      var p = on(x.pop) && by(C.places, x.pop);
      return p ? 'คำถาม: ' + p.quiz.q + '\nเฉลย: ' + p.quiz.options[p.quiz.answer] + '\n' + p.quiz.explain + '\n\nความสำคัญ: ' + p.importance : 'ขั้นของแต่ละสถานที่: ภาพ → ข้อมูล → คลิปสั้น → คำถาม';
    }
  };

  /* ---------- 4. เกมพ่อค้าต่างชาติ (ทั้งห้องเล่นด้วยกัน) ---------- */
  var G = C.tradeGoods, TSTEPS = ['เลือกชาติ', 'นำอะไรมาขาย?', 'ซื้ออะไรกลับ?', 'เดินทางทางไหน?', 'ผลการค้า'];
  function trip(x) { return x.trip || (x.trip = { step: 1, country: null, sell: [], buy: [], route: null, monsoon: 'right', result: null }); }
  function spent(t) { return t.sell.reduce(function (a, id) { return a + G.sell[id].cost; }, 0) + t.buy.reduce(function (a, id) { return a + G.buy[id].cost; }, 0); }
  function pickBtn(x, id, isOn, title, sub, extra) { return '<button class="sl-pick ' + (isOn ? 'is-on' : '') + '" data-x="' + x + '" data-id="' + id + '" aria-pressed="' + !!isOn + '">' + (extra || '') + '<b>' + esc(title) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</button>'; }
  ACT.trade = {
    draw: function (s, x) {
      var t = trip(x), c = t.country && by(C.countries, t.country), body;
      if (t.step === 1) body = '<p class="sl-q sl-q--sm">ห้องเราจะเป็นพ่อค้าจากชาติใด?</p><div class="sl-picks sl-picks--6">' + C.countries.map(function (q) {
        return pickBtn('tc', q.id, t.country === q.id, q.name, esc(q.type), '<span class="sl-pick__flag">' + AY.art.flag(q.id) + '</span>'); }).join('') + '</div><p class="sl-hint">ธงเป็นธงชาติปัจจุบัน ใช้ช่วยจำเท่านั้น</p>';
      else if (t.step === 2) body = '<p class="sl-q sl-q--sm">พ่อค้า' + esc(c.name) + 'จะนำอะไรมาขายที่อยุธยา? (สูงสุด 2 อย่าง)</p><div class="sl-picks">' + Object.keys(G.sell).filter(function (k) { return G.sell[k].from.indexOf(t.country) >= 0; }).map(function (k) {
        var g = G.sell[k]; return pickBtn('ts', k, t.sell.indexOf(k) >= 0, g.name, 'ทุน ' + g.cost + ' · ขายได้ราว ' + g.price + ' ตำลึง' + (g.restricted ? '<em>สินค้าต้องห้าม ต้องขายให้พระคลังสินค้า</em>' : '')); }).join('') + '</div>';
      else if (t.step === 3) body = '<p class="sl-q sl-q--sm">จะซื้ออะไรจากอยุธยากลับไปขายที่' + esc(c.name) + '? (สูงสุด 3 อย่าง)</p><div class="sl-picks sl-picks--4">' + Object.keys(G.buy).map(function (k) {
        return pickBtn('tb', k, t.buy.indexOf(k) >= 0, G.buy[k].name, 'ราคาที่อยุธยา ' + G.buy[k].cost + ' ตำลึง'); }).join('') + '</div><p class="sl-hint">' + icon('brain') + ' ถามห้อง: บ้านเมืองของ' + esc(c.name) + 'ต้องการสินค้าอะไร?</p>';
      else if (t.step === 4) body = '<div class="sl-two"><div><p class="sl-q sl-q--sm">เส้นทางเดินเรือ</p><div class="sl-picks sl-picks--col">' + C.tradeRoutes[t.country].map(function (r) {
        return pickBtn('tr', r.id, t.route === r.id, r.name, esc(r.days) + ' · ความเสี่ยง ' + '●'.repeat(r.risk) + '○'.repeat(3 - r.risk) + (r.bonus ? ' · ราคาขาย ' + (r.bonus > 0 ? '+' : '') + r.bonus + '%' : '')); }).join('') + '</div></div>' +
        '<div><p class="sl-q sl-q--sm">ช่วงเวลาออกเรือ</p><div class="sl-picks sl-picks--col">' + C.monsoons.map(function (m) { return pickBtn('tm', m.id, t.monsoon === m.id, m.name, esc(m.text)); }).join('') + '</div></div></div>';
      else {
        var r = t.result;
        body = '<div class="sl-kpis"><div><span>' + icon('coins') + 'กำไร</span><b class="' + (r.profit < 0 ? 'down' : 'up') + '">' + (r.profit > 0 ? '+' : '') + r.profit + '</b><small>ตำลึง</small></div>' +
          '<div><span>' + icon('globe') + 'ความสัมพันธ์</span><b class="up">+' + r.relation + '</b><small>กับราชสำนักอยุธยา</small></div>' +
          '<div><span>' + icon('ship') + 'ความเสี่ยงในการเดินทาง</span><b class="' + (r.mishap ? 'down' : '') + '">' + r.chance + '%</b><small>' + (r.mishap ? 'เรือเจอพายุ!' : 'เดินทางปลอดภัย') + '</small></div></div>' +
          '<table class="sl-ledger"><tbody>' + r.lines.map(function (l) { return '<tr><td>' + esc(l.name) + '</td><td class="' + (l.v < 0 ? 'down' : 'up') + '">' + (l.v > 0 ? '+' : '') + l.v + '</td></tr>'; }).join('') + '</tbody></table>';
      }
      var ok = t.step === 1 ? !!t.country : t.step === 2 ? t.sell.length > 0 : t.step === 3 ? t.buy.length > 0 : !!t.route;
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) +
        '<div class="sl-trade__top"><ol class="sl-steps">' + TSTEPS.map(function (n, i) { return '<li class="' + (i + 1 === t.step ? 'is-on' : i + 1 < t.step ? 'is-done' : '') + '"><b>' + (i + 1 < t.step ? icon('check') : i + 1) + '</b>' + n + '</li>'; }).join('') + '</ol>' +
        '<span class="sl-purse">' + icon('coins') + 'ทุนคงเหลือ <b>' + (AY.trade.CAPITAL - spent(t)) + '</b> / ' + AY.trade.CAPITAL + '</span></div>' + body +
        '<div class="sl__act sl__act--between">' + (t.step > 1 && t.step < 5 ? btn('tprev', 'ย้อนกลับ', 'left') : '<span></span>') +
        (t.step < 4 ? btn('tnext', 'ถัดไป', 'right', ok ? '' : 'disabled', true) : t.step === 4 ? btn('tgo', 'ออกเรือ!', 'ship', ok ? '' : 'disabled', true) : btn('treset', 'เล่นอีกรอบ', 'replay', '', true)) + '</div></div>';
    },
    click: function (b, x) {
      var t = trip(x), d = b.dataset, id = d.id;
      function toggle(arr, max, cost) {
        var i = arr.indexOf(id);
        if (i >= 0) { arr.splice(i, 1); return; }
        if (arr.length >= max) { ui.toast('เลือกได้สูงสุด ' + max + ' อย่าง', 'info', 1600); return; }
        if (spent(t) + cost > AY.trade.CAPITAL) { ui.toast('ทุนไม่พอ', 'info', 1600); return; }
        arr.push(id); AY.audio.play('coin');
      }
      switch (d.x) {
        case 'tc': if (t.country !== id) { t.country = id; t.sell = []; t.buy = []; t.route = null; } break;
        case 'ts': toggle(t.sell, 2, G.sell[id].cost); break;
        case 'tb': toggle(t.buy, 3, G.buy[id].cost); break;
        case 'tr': t.route = id; break;
        case 'tm': t.monsoon = id; break;
        case 'tnext': t.step++; break;
        case 'tprev': t.step--; break;
        case 'tgo': t.result = AY.trade.simulate(t); t.step = 5; AY.audio.play(t.result.profit > 0 ? 'coin' : 'wrong'); break;
        case 'treset': x.trip = null; break;
        default: return false;
      }
      return true;
    },
    answer: function (s, x) {
      var t = trip(x);
      return t.step === 5 ? 'ชวนคิด: ทำไมจึงได้กำไร/ขาดทุน? ความต้องการสินค้าของแต่ละชาติต่างกันอย่างไร?' + (t.result.demandNotes || []).map(function (n) { return '\n• ' + n.name + ': ' + n.note; }).join('')
        : 'ให้ห้องลงมติแต่ละขั้น (ยกมือ) แล้วกดตามเสียงส่วนใหญ่ ราคาในเกมเป็นค่าสมมติ\nบ้านเมืองแต่ละชาติต้องการสินค้าต่างกัน เช่น ญี่ปุ่นต้องการหนังกวางและไม้ฝาง';
    }
  };

  /* ---------- 5. อยุธยากับนานาชาติ ---------- */
  ACT.world = {
    draw: function (s, x) {
      var c = on(x.pop) && by(C.countries, x.pop);
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<div class="sl-world"><div class="sl-world__map">' + AY.worldmap.render(C.countries) + '</div>' +
        '<div class="sl-world__info">' + (c ? '<p class="sl-world__pair">อยุธยา ↔ ' + esc(c.name) + '</p><p class="sl-world__type">' + esc(c.type) + '</p>' +
          '<dl class="sl-dl"><dt>' + icon('coins') + 'การค้า</dt><dd>' + esc(c.trade) + '</dd><dt>' + icon('scroll') + 'การทูต</dt><dd>' + esc(c.diplomacy) + '</dd><dt>' + icon('star') + 'ผลต่ออยุธยา</dt><dd>' + esc(c.impact) + '</dd></dl>'
          : '<p class="sl-q sl-q--sm">' + icon('globe') + ' กดประเทศบนแผนที่ เส้นความสัมพันธ์จะปรากฏขึ้น</p><p class="sl-hint">กดหลายประเทศเพื่อดูเส้นทางพร้อมกัน</p>') + '</div></div></div>';
    },
    click: function (b, x) {
      if (b.dataset.country) { x.pop = b.dataset.country; (x.seen = x.seen || {})[x.pop] = 1; AY.audio.play('ship'); return true; }
      return false;
    },
    mount: function (el, x) {
      var seen = x.seen || {};
      ui.$$('.wm-route', el).forEach(function (r) { r.classList.remove('is-seen'); r.classList.toggle('is-active', !!seen[r.dataset.route]); r.classList.toggle('is-dim', !!seen[r.dataset.route] && r.dataset.route !== x.pop); });
      ui.$$('.wm-pin', el).forEach(function (p) { p.classList.remove('is-seen'); p.classList.toggle('is-on', p.dataset.country === x.pop); });
      return null;
    },
    answer: function (s, x) { var c = on(x.pop) && by(C.countries, x.pop); return c ? 'เป้าหมายของอีกฝ่าย: ' + c.goal + '\nวัฒนธรรม: ' + c.culture + '\n' + c.events.join('\n') : 'กดประเทศให้ครบ 6 ชาติ แล้วถามว่าชาติใดมาเพื่อการค้า ชาติใดมาเพื่อการทูตหรือศาสนา'; }
  };

  /* ---------- 5b. เปรียบเทียบความสัมพันธ์ 2 ชาติ ---------- */
  ACT.compare = {
    draw: function (s, x) {
      x.a = x.a || s.a; x.b = x.b || s.b;
      var A = by(C.countries, x.a), B = by(C.countries, x.b);
      function row(side, cur) { return '<div class="sl-flags">' + C.countries.map(function (c) { return '<button class="' + (c.id === cur ? 'is-on' : '') + '" data-x="side" data-side="' + side + '" data-id="' + c.id + '" aria-pressed="' + (c.id === cur) + '">' + esc(c.name) + '</button>'; }).join('') + '</div>'; }
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<div class="sl-cmp__pick">' + row('a', x.a) + '<b>เทียบกับ</b>' + row('b', x.b) + '</div>' +
        '<table class="sl-cmp"><thead><tr><th></th><th>' + esc(A.name) + '</th><th>' + esc(B.name) + '</th></tr></thead><tbody>' + C.compareDims.filter(function (d) { return d.key !== 'culture'; }).map(function (d) {
          return '<tr><th>' + esc(d.label) + '</th><td>' + esc(A[d.key]) + '</td><td>' + esc(B[d.key]) + '</td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="sl-ask">' + icon('brain') + '<span>' + esc(s.q) + '</span></p></div>';
    },
    click: function (b, x) { if (b.dataset.x === 'side') { x[b.dataset.side] = b.dataset.id; return true; } return false; },
    answer: function (s) { return s.q; }
  };

  /* ---------- 6. Social Pyramid ---------- */
  var TIER_IC = { king: 'crown', noble: 'temple', phrai: 'users', that: 'lock' };
  ACT.pyramid = {
    draw: function (s, x) {
      var S = C.society, t = on(x.pop) && by(S, x.pop);
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<div class="sl-pyr"><ol class="sl-pyr__steps">' + S.map(function (q, i) {
        return '<li style="--w:' + (58 + i * 14) + '%"><button class="' + (q.id === x.pop ? 'is-on' : '') + '" data-x="tier" data-id="' + q.id + '">' + icon(TIER_IC[q.id] || 'users') + '<b>' + esc(q.title) + '</b></button></li>';
      }).join('') + '</ol><div class="sl-pyr__info">' + (t ? '<div class="sl-pyr__pic">' + photo(AY.MEDIA.society[t.id], '') + '</div><div class="sl-pyr__cols">' +
          [['briefcase', 'หน้าที่', t.role], ['shield', 'สิทธิ', t.rights], ['link', 'ความสัมพันธ์กับคนกลุ่มอื่น', t.relation]].map(function (c) { return '<div><b>' + icon(c[0] === 'briefcase' ? 'check' : c[0]) + c[1] + '</b><p>' + esc(c[2]) + '</p></div>'; }).join('') + '</div>'
        : '<p class="sl-q sl-q--sm">กดแต่ละชั้นของพีระมิด เพื่อดูหน้าที่ สิทธิ และความสัมพันธ์</p>') + '</div></div></div>';
    },
    click: function (b, x) { if (b.dataset.x === 'tier') { x.pop = b.dataset.id; AY.audio.play('open'); return true; } return false; },
    answer: function (s, x) { var t = on(x.pop) && by(C.society, x.pop); return t ? 'วิถีชีวิต: ' + t.life : 'คนกลุ่มใหญ่ที่สุดคือไพร่'; }
  };

  /* ---------- 7. Virtual Museum ---------- */
  ACT.museum = {
    draw: function (s, x) {
      var cat = x.cat || 'all', E = C.exhibits.filter(function (e) { return cat === 'all' || e.cat === cat; }), e = on(x.pop) && by(C.exhibits, x.pop), body = '';
      if (e) {
        var has3d = e.shape && AY.model3d.has(e.shape);
        body = '<div class="sl-two sl-two--museum"><div class="sl-viewer">' + (has3d ? '<canvas class="sl-viewer__3d" aria-label="โมเดล 3 มิติ ลากเพื่อหมุน"></canvas>' : '<div class="sl-viewer__img">' + photo(AY.MEDIA.exhibits[e.id], AY.art.portrait ? AY.art.portrait(e.art, {}, e.name) : '') + '</div>') +
          '<div class="sl-viewer__bar">' + (has3d ? '<button data-m="l" aria-label="หมุนซ้าย">' + icon('left') + '</button><button data-m="auto">' + icon('rotate') + 'หมุนเอง</button><button data-m="r" aria-label="หมุนขวา">' + icon('right') + '</button>' : '') +
          '<button data-m="in" aria-label="ขยาย">' + icon('zoomin') + '</button><button data-m="out" aria-label="ย่อ">' + icon('zoomout') + '</button><button data-m="reset" aria-label="รีเซ็ต">' + icon('reset') + '</button></div>' +
          '<p class="sl-hint">' + (has3d ? 'ลากที่โมเดลเพื่อหมุน · โมเดลจำลองอย่างง่าย ไม่ได้ย่อสัดส่วนจริง' : 'กดขยายแล้วลากเพื่อดูรายละเอียด') + '</p></div>' +
          '<div><dl class="sl-dl"><dt>' + icon('clock') + 'ช่วงเวลา</dt><dd>' + esc(e.period) + '</dd><dt>' + icon('scroll') + 'ประวัติ</dt><dd>' + esc(e.history) + '</dd><dt>' + icon('sparkle') + 'ความหมาย</dt><dd>' + esc(e.meaning) + '</dd></dl></div></div>';
      }
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<div class="sl-flags sl-flags--cats">' + [{ id: 'all', name: 'ทั้งหมด' }].concat(C.museumCats).map(function (c) {
        return '<button class="' + (c.id === cat ? 'is-on' : '') + '" data-x="cat" data-id="' + c.id + '" aria-pressed="' + (c.id === cat) + '">' + esc(c.name) + '</button>'; }).join('') + '</div>' +
        '<div class="sl-exhibits">' + E.map(function (q) {
          return '<button class="sl-exhibit" data-x="item" data-id="' + q.id + '"><span class="sl-exhibit__pic">' + photo(AY.MEDIA.exhibits[q.id], '', { caption: false }) + (q.shape ? '<i>' + icon('cube') + '3D</i>' : '') + '</span><b>' + esc(q.name) + '</b></button>';
        }).join('') + '</div></div>' + (e ? pop(e.name, (by(C.museumCats, e.cat) || {}).name, body, 'sl-pop--wide') : '');
    },
    click: function (b, x) {
      var d = b.dataset;
      if (d.m) return true; // ปุ่มหมุน/ซูม จัดการใน mount
      if (d.x === 'cat') { x.cat = d.id; return true; }
      if (d.x === 'item') { x.pop = d.id; AY.audio.play('open'); return true; }
      return common(b, x);
    },
    mount: function (el, x) {
      var e = on(x.pop) && by(C.exhibits, x.pop); if (!e) return null;
      var cv = el.querySelector('.sl-viewer__3d'), bar = el.querySelector('.sl-viewer__bar');
      if (cv) {
        var api = AY.model3d.mount(cv, e.shape), last = null;
        cv.addEventListener('pointerdown', function (ev) { last = [ev.clientX, ev.clientY]; cv.setPointerCapture(ev.pointerId); });
        cv.addEventListener('pointermove', function (ev) { if (!last) return; api.turn((ev.clientX - last[0]) * 0.01, (ev.clientY - last[1]) * 0.006); last = [ev.clientX, ev.clientY]; });
        cv.addEventListener('pointerup', function () { last = null; });
        bar.addEventListener('click', function (ev) {
          var m = (ev.target.closest('[data-m]') || {}).dataset; if (!m) return;
          ({ l: function () { api.turn(-0.4, 0); }, r: function () { api.turn(0.4, 0); }, auto: function () { api.auto(!api.isAuto()); }, in: function () { api.zoom(1.25); }, out: function () { api.zoom(0.8); }, reset: function () { api.reset(); } })[m.m]();
        });
        return api.destroy;
      }
      var box = el.querySelector('.sl-viewer__img'), img = box && box.querySelector('img'), z = 1, pan = [0, 0], dn = null;
      if (!img) return null;
      function set() { img.style.transform = 'translate(' + pan[0] + 'px,' + pan[1] + 'px) scale(' + z + ')'; box.classList.toggle('is-zoom', z > 1); }
      bar.addEventListener('click', function (ev) {
        var m = (ev.target.closest('[data-m]') || {}).dataset; if (!m) return;
        if (m.m === 'in') z = Math.min(4, z * 1.4); else if (m.m === 'out') z = Math.max(1, z / 1.4); else { z = 1; pan = [0, 0]; }
        if (z === 1) pan = [0, 0]; set();
      });
      box.addEventListener('pointerdown', function (ev) { if (z > 1) { dn = [ev.clientX - pan[0], ev.clientY - pan[1]]; box.setPointerCapture(ev.pointerId); } });
      box.addEventListener('pointermove', function (ev) { if (dn) { pan = [ev.clientX - dn[0], ev.clientY - dn[1]]; set(); } });
      box.addEventListener('pointerup', function () { dn = null; });
      return null;
    },
    answer: function (s, x) { var e = on(x.pop) && by(C.exhibits, x.pop); return e ? (e.restore ? 'การบูรณะ: ' + e.restore + '\n' : '') + (e.verify ? 'ควรตรวจสอบ: ' + e.verify : '') : 'ให้นักเรียนเลือกหมวดและวัตถุ แล้วถามว่าวัตถุนี้บอกอะไรเกี่ยวกับความเชื่อหรือวิถีชีวิต'; }
  };

  /* ---------- 8. ห้องนักสืบประวัติศาสตร์ ---------- */
  var TYPE_IC = { doc: 'scroll', map: 'map', site: 'temple', foreign: 'globe' };
  ACT.detective = {
    draw: function (s, x) {
      var D = C.detective, ev = s.ids.map(function (id) { return by(D.evidence, id); }), pick = x.pick || (x.pick = {}), body;
      if (x.stage === 1) {
        var use = ev.filter(function (e) { return e.relevant; }), fs = {};
        use.forEach(function (e) { fs[e.factor] = 1; });
        body = '<div class="sl-chain3"><div class="sl-chain3__h"><b>' + icon('search') + 'หลักฐาน</b><b>' + icon('brain') + 'การตีความ</b><b>' + icon('flag') + 'ข้อสรุป</b></div>' + use.map(function (e) {
          return '<div class="sl-chain3__row"><span><small>' + esc(e.typeName) + '</small>' + esc(e.title) + '</span>' + icon('right') + '<span>' + esc(e.interp[e.interpAnswer]) + '</span>' + icon('right') + '<span class="sl-chain3__f">' + esc(by(D.factors, e.factor).name) + '</span></div>';
        }).join('') + '</div><p class="sl-explain">' + icon('check') + '<span>อยุธยาเป็นศูนย์กลางการค้าเพราะ ' + D.factors.filter(function (f) { return fs[f.id]; }).map(function (f) { return f.name; }).join(' · ') + '</span></p>' +
          '<div class="sl__act">' + btn('stage', 'กลับไปดูหลักฐาน', 'left', 'data-i="0"') + '</div>';
      } else {
        body = '<div class="sl-evs">' + ev.map(function (e) {
          var p = pick[e.id], res = x.checked && on(p) ? (p === e.relevant ? 'is-ok' : 'is-bad') : '';
          return '<div class="sl-ev ' + res + '"><span class="sl-ev__type">' + icon(TYPE_IC[e.type]) + esc(e.typeName) + '</span><b>' + esc(e.title) + '</b><p>' + esc(e.content) + '</p>' +
            (x.checked && on(p) ? '<p class="sl-ev__note">' + (p === e.relevant ? icon('check') + 'ถูกต้อง' : icon('close') + 'ลองคิดใหม่') + ' · ' + esc(e.relevant ? 'สนับสนุน: ' + by(D.factors, e.factor).name : 'ไม่ได้บอกเรื่องการค้า') + '</p>' :
            '<div class="sl-ev__btns"><button data-x="pick" data-id="' + e.id + '" data-v="1" class="' + (p === true ? 'is-on' : '') + '" aria-pressed="' + (p === true) + '">' + icon('check') + 'สนับสนุน</button><button data-x="pick" data-id="' + e.id + '" data-v="0" class="' + (p === false ? 'is-on' : '') + '" aria-pressed="' + (p === false) + '">' + icon('close') + 'ไม่เกี่ยว</button></div>') + '</div>';
        }).join('') + '</div><div class="sl__act">' + (x.checked ? btn('recheck', 'เลือกใหม่', 'replay') + btn('stage', 'ดู หลักฐาน → การตีความ → ข้อสรุป', 'right', 'data-i="1"', true)
          : btn('check', 'ตรวจคำตอบ', 'check', Object.keys(pick).length ? '' : 'disabled', true)) + '</div>';
      }
      return '<div class="sl-full sl-full--wide">' + head(D.question, s.sub) + body + '</div>';
    },
    click: function (b, x) {
      var d = b.dataset;
      if (d.x === 'pick') { x.pick[d.id] = d.v === '1'; AY.audio.play('tap'); return true; }
      if (d.x === 'check') { x.checked = true; AY.audio.play('correct'); return true; }
      if (d.x === 'recheck') { x.checked = false; x.pick = {}; return true; }
      if (d.x === 'stage') { x.stage = +d.i; return true; }
      return false;
    },
    answer: function (s) {
      return s.ids.map(function (id) { var e = by(C.detective.evidence, id); return (e.relevant ? '✔ ' : '✘ ') + e.title + (e.note ? ' — ' + e.note : ''); }).join('\n');
    }
  };

  /* ---------- 9. Mind Map สายโซ่ความรุ่งเรือง ---------- */
  ACT.chain = {
    draw: function (s, x) {
      var open = x.open || (x.open = {});
      return '<div class="sl-full sl-full--wide">' + head(s.t, s.sub) + '<ol class="sl-chain">' + s.nodes.map(function (n, i) {
        return '<li><button class="' + (open[i] ? 'is-on' : '') + '" data-x="node" data-i="' + i + '" aria-expanded="' + !!open[i] + '" style="--c:' + n[2] + '"><b>' + esc(n[0]) + '</b>' + (open[i] ? '<span>' + esc(n[1]) + '</span>' : '<span class="sl-kcard__q">?</span>') + '</button></li>';
      }).join('') + '</ol>' + (Object.keys(open).length === s.nodes.length ? '<p class="sl-explain">' + icon('trophy') + '<span>' + esc(s.end) + '</span></p>' : '') + '</div>';
    },
    click: function (b, x) { if (b.dataset.x === 'node') { x.open[+b.dataset.i] = !x.open[+b.dataset.i]; AY.audio.play('unlock'); return true; } return false; },
    answer: function (s) { return s.nodes.map(function (n) { return n[0] + ': ' + n[1]; }).join('\n'); }
  };
})(window.AY);
