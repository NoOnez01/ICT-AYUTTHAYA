/* =========================================================
   Flow 5: เศรษฐกิจ + PAGE 4: TRADE SIMULATION
   พ่อค้าต่างชาติในอยุธยา
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets, E = C.economy, G = C.tradeGoods;

  var NOTES = {
    deerskin: 'หนังกวางเป็นสินค้าที่ญี่ปุ่นและฮอลันดาต้องการมาก ญี่ปุ่นนำไปทำเครื่องหนังและชุดเกราะ',
    sappan: 'ไม้ฝางให้สีแดงสำหรับย้อมผ้า เป็นที่ต้องการในจีนและญี่ปุ่น',
    rice: 'ข้าวเป็นสินค้าส่งออกสำคัญ โดยเฉพาะไปจีนในสมัยอยุธยาตอนปลาย',
    tin: 'ดีบุกจากหัวเมืองทางใต้เป็นที่ต้องการของพ่อค้าอินเดียและยุโรป',
    ivory: 'งาช้างใช้ทำเครื่องประดับและงานศิลปะ เป็นที่ต้องการในจีนและอินเดีย',
    elephant: 'ช้างจากอยุธยาส่งไปขายราชสำนักในอินเดียผ่านเมืองมะริด',
    eagleWood: 'ไม้กฤษณาให้กลิ่นหอม ใช้ทำเครื่องหอมและยา เป็นที่ต้องการในจีนและอินเดีย'
  };
  var CAPITAL = 300, TAX = 15;

  /* ---------------- Tax matching ---------------- */
  function taxGame() {
    var done = AY.store.get().marks['tax:done'];
    var defs = E.taxes.slice().sort(function (a, b) { return (a.def.length * 7 % 11) - (b.def.length * 7 % 11); });
    return '<div class="match ' + (done ? 'is-done' : '') + '" data-match>' +
      '<div class="match__col">' + E.taxes.map(function (t) {
        return '<button class="match__term ' + (done ? 'is-ok' : '') + '" data-term="' + t.id + '">' + esc(t.name) + '</button>';
      }).join('') + '</div>' +
      '<div class="match__col">' + defs.map(function (t) {
        return '<button class="match__def ' + (done ? 'is-ok' : '') + '" data-def="' + t.id + '">' + esc(t.def) + '</button>';
      }).join('') + '</div>' +
      '<p class="match__msg" aria-live="polite">' + (done ? icon('check') + ' จับคู่ครบแล้ว' : 'กดชื่อภาษีทางซ้าย แล้วกดคำอธิบายที่ตรงกันทางขวา') + '</p></div>';
  }

  /* ---------------- Trade simulation ---------------- */
  var sim = null;
  function resetSim() { sim = { step: 1, country: null, sell: [], buy: [], route: null, monsoon: 'right', result: null }; }
  resetSim();

  var STEPS = ['เลือกเส้นทางการค้า', 'สินค้าที่นำมาขาย', 'สินค้าที่ซื้อกลับ', 'เส้นทางเดินเรือ', 'ผลการค้า'];

  function country() { return C.countries.find(function (c) { return c.id === sim.country; }); }
  function spent() {
    var s = 0;
    sim.sell.forEach(function (id) { s += G.sell[id].cost; });
    sim.buy.forEach(function (id) { s += G.buy[id].cost; });
    return s;
  }

  function stepper() {
    return '<ol class="stepper">' + STEPS.map(function (s, i) {
      var n = i + 1;
      return '<li class="' + (n === sim.step ? 'is-current' : n < sim.step ? 'is-done' : '') + '"><span>' + (n < sim.step ? icon('check') : n) + '</span><b>' + s + '</b></li>';
    }).join('') + '</ol>';
  }

  function purse() {
    var left = CAPITAL - spent();
    return '<div class="purse">' + icon('coins') + '<span>ทุนคงเหลือ <b>' + left + '</b> / ' + CAPITAL + ' ตำลึง</span></div>';
  }

  function stepBody() {
    var c = country();
    switch (sim.step) {
      case 1:
        return '<p class="sim-q">ท่านเป็นพ่อค้าจากชาติใด? (แต่ละชาติมีสินค้าและความต้องการต่างกัน)</p>' +
          '<div class="pick-grid pick-grid--6">' + C.countries.map(function (x) {
            return '<button class="pick ' + (sim.country === x.id ? 'is-on' : '') + '" data-country="' + x.id + '">' + AY.art.flag(x.id) + '<b>' + esc(x.name) + '</b><small>' + esc(x.type) + '</small></button>';
          }).join('') + '</div><p class="muted small">ธงที่แสดงเป็นธงชาติในปัจจุบันเพื่อช่วยจดจำ สมัยอยุธยายังไม่มีธงชาติแบบนี้</p>';
      case 2:
        var mine = Object.keys(G.sell).filter(function (k) { return G.sell[k].from.indexOf(sim.country) >= 0; });
        return '<p class="sim-q">ในฐานะพ่อค้า' + esc(c.name) + ' ท่านจะบรรทุกสินค้าอะไรมาขายที่อยุธยา? (เลือกได้สูงสุด 2 อย่าง)</p>' +
          '<div class="pick-grid">' + mine.map(function (k) {
            var gd = G.sell[k];
            return '<button class="pick pick--good ' + (sim.sell.indexOf(k) >= 0 ? 'is-on' : '') + '" data-sell="' + k + '"><b>' + esc(gd.name) + '</b>' +
              '<small>ต้นทุน ' + gd.cost + ' ตำลึง · ขายได้ราว ' + gd.price + ' ตำลึง</small>' +
              (gd.restricted ? '<em class="tag tag--warn">' + icon('lock') + 'สินค้าต้องห้าม ต้องขายให้พระคลังสินค้า</em>' : '') + '</button>';
          }).join('') + '</div>';
      case 3:
        return '<p class="sim-q">ท่านจะซื้อสินค้าอะไรจากอยุธยากลับไปขายที่บ้านเมืองของท่าน? (เลือกได้สูงสุด 3 อย่าง)</p>' +
          '<div class="hint-box">' + icon('brain') + '<span>คิดก่อนเลือก: บ้านเมืองของ' + esc(c.name) + 'ต้องการสินค้าอะไร? ทบทวนได้จากบท "ความสัมพันธ์กับต่างประเทศ" สินค้าที่ไม่มีคนต้องการอาจทำให้ขาดทุน</span></div>' +
          '<div class="pick-grid">' + Object.keys(G.buy).map(function (k) {
            var gd = G.buy[k];
            return '<button class="pick pick--good ' + (sim.buy.indexOf(k) >= 0 ? 'is-on' : '') + '" data-buy="' + k + '"><b>' + esc(gd.name) + '</b><small>ราคาที่อยุธยา ' + gd.cost + ' ตำลึง</small></button>';
          }).join('') + '</div>';
      case 4:
        var routes = C.tradeRoutes[sim.country];
        return '<div class="sim-route"><div class="sim-route__map">' + AY.worldmap.mini(c) + '</div><div>' +
          '<p class="sim-q">เลือกเส้นทางเดินเรือ</p>' +
          routes.map(function (r) {
            return '<button class="pick pick--row ' + (sim.route === r.id ? 'is-on' : '') + '" data-route="' + r.id + '"><b>' + esc(r.name) + '</b><small>ระยะเวลา ' + esc(r.days) + ' · ความเสี่ยง ' + '●'.repeat(r.risk) + '○'.repeat(3 - r.risk) + (r.bonus < 0 ? ' · ราคาขายลดลง ' + (-r.bonus) + '%' : r.bonus > 0 ? ' · ราคาขายเพิ่ม ' + r.bonus + '%' : '') + '</small></button>';
          }).join('') +
          '<p class="sim-q">เลือกช่วงเวลาออกเรือ</p>' +
          C.monsoons.map(function (m) {
            return '<button class="pick pick--row ' + (sim.monsoon === m.id ? 'is-on' : '') + '" data-monsoon="' + m.id + '"><b>' + esc(m.name) + '</b><small>' + esc(m.text) + '</small></button>';
          }).join('') + '</div></div>';
      case 5:
        return resultView();
    }
  }

  function canNext() {
    if (sim.step === 1) return !!sim.country;
    if (sim.step === 2) return sim.sell.length > 0;
    if (sim.step === 3) return sim.buy.length > 0;
    if (sim.step === 4) return !!sim.route;
    return false;
  }

  function simulate() {
    var c = country(), route = C.tradeRoutes[sim.country].find(function (r) { return r.id === sim.route; });
    var monsoon = C.monsoons.find(function (m) { return m.id === sim.monsoon; });
    var lines = [], relation = 5, sellNet = 0, homeNet = 0;
    sim.sell.forEach(function (id) {
      var gd = G.sell[id], price = gd.restricted ? Math.round(gd.price * 0.85) : gd.price;
      if (gd.restricted) relation += 10;
      sellNet += price - gd.cost;
      lines.push({ name: 'ขาย' + gd.name + ' ที่อยุธยา' + (gd.restricted ? ' (ขายให้พระคลังสินค้าตามกฎ)' : ''), v: price - gd.cost });
    });
    var demandNotes = [];
    sim.buy.forEach(function (id) {
      var gd = G.buy[id], d = gd.demand[sim.country] || 0;
      var value = Math.round(gd.cost * (0.8 + 0.6 * d) * (1 + route.bonus / 100));
      if (d >= 2) relation += 3;
      homeNet += value - gd.cost;
      lines.push({ name: 'ขาย' + gd.name + 'ที่' + c.name + ' (ความต้องการ ' + ['ไม่มี', 'น้อย', 'ปานกลาง', 'สูง'][d] + ')', v: value - gd.cost });
      demandNotes.push({ name: gd.name, d: d, note: NOTES[id] });
    });
    var risk = route.risk + monsoon.risk, chance = risk * 0.1;
    var mishap = Math.random() < chance;
    var loss = 0;
    if (mishap) {
      loss = Math.round(Math.max(0, homeNet + sim.buy.reduce(function (s, id) { return s + G.buy[id].cost; }, 0)) * 0.4);
      lines.push({ name: monsoon.risk ? 'เรือเจอพายุเพราะแล่นทวนลมมรสุม สินค้าเสียหาย' : 'เรือเจอพายุและโจรสลัดระหว่างทาง สินค้าเสียหายบางส่วน', v: -loss });
    }
    lines.push({ name: 'ค่าปากเรือและจังกอบที่ด่านอยุธยา', v: -TAX });
    var profit = sellNet + homeNet - loss - TAX;
    var stars = profit >= 90 ? 3 : profit >= 30 ? 2 : profit > 0 ? 1 : 0;
    return { profit: profit, lines: lines, relation: relation, risk: risk, chance: Math.round(chance * 100), mishap: mishap, stars: stars, demandNotes: demandNotes };
  }

  function resultView() {
    var r = sim.result, c = country();
    if (!r) return '';
    return '<div class="sim-result">' +
      '<div class="sim-voyage">' + AY.worldmap.mini(c) + '<p class="sim-voyage__cap" data-voyage-cap>' + icon('ship') + ' กำลังเดินเรือไป' + esc(c.name) + '...</p></div>' +
      '<div class="sim-out is-hidden" data-out>' +
        '<div class="kpis">' +
          '<div class="kpi kpi--' + (r.profit >= 0 ? 'up' : 'down') + '"><small>กำไรที่ได้รับ</small><b data-count-to="' + r.profit + '">0</b><span>ตำลึง</span></div>' +
          '<div class="kpi"><small>ความสัมพันธ์กับอยุธยา</small><b>+' + r.relation + '</b><span>คะแนน</span></div>' +
          '<div class="kpi"><small>ความเสี่ยงในการเดินทาง</small><b>' + r.chance + '%</b><span>' + (r.mishap ? 'เกิดเหตุร้าย' : 'เดินทางปลอดภัย') + '</span></div>' +
          '<div class="kpi"><small>ความสำเร็จของการค้า</small><b class="stars">' + [0, 1, 2].map(function (i) { return '<i class="' + (i < r.stars ? 'on' : '') + '">' + icon('star') + '</i>'; }).join('') + '</b><span>' + ['ขาดทุน', 'พอใช้', 'ดี', 'ยอดเยี่ยม'][r.stars] + '</span></div>' +
        '</div>' +
        '<table class="ledger"><caption>บัญชีการค้าเที่ยวนี้</caption><tbody>' + r.lines.map(function (l) {
          return '<tr><td>' + esc(l.name) + '</td><td class="' + (l.v >= 0 ? 'pos' : 'neg') + '">' + (l.v >= 0 ? '+' : '') + l.v + '</td></tr>';
        }).join('') + '<tr class="total"><td>กำไรสุทธิ</td><td class="' + (r.profit >= 0 ? 'pos' : 'neg') + '">' + (r.profit >= 0 ? '+' : '') + r.profit + '</td></tr></tbody></table>' +
        '<div class="learn"><h3>' + icon('brain') + ' เรียนรู้จากการตัดสินใจ</h3><ul class="dots">' +
          r.demandNotes.map(function (d) { return '<li><b>' + esc(d.name) + '</b>: ' + esc(d.note) + (d.d <= 1 ? ' <em class="tag tag--warn">ชาตินี้ต้องการน้อย</em>' : '') + '</li>'; }).join('') +
          (sim.sell.some(function (id) { return G.sell[id].restricted; }) ? '<li><b>สินค้าต้องห้าม</b>: อาวุธและดินปืนต้องขายให้พระคลังสินค้าเท่านั้น ได้ราคาต่ำกว่าแต่ราชสำนักพอใจ ความสัมพันธ์จึงดีขึ้น</li>' : '') +
          '<li><b>ลมมรสุม</b>: เรือสมัยอยุธยาอาศัยแรงลม การเดินทางตามฤดูมรสุมจึงลดความเสี่ยงได้มาก</li>' +
          '<li><b>ค่าปากเรือ</b>: ภาษีที่เก็บตามขนาดเรือเป็นรายได้สำคัญของอยุธยา ยิ่งมีเรือมาก ราชสำนักยิ่งมีรายได้</li>' +
        '</ul></div>' +
        '<p class="muted small">ราคาสินค้าในเกมเป็นค่าสมมติเพื่อการเรียนรู้ ไม่ใช่ราคาจริงในประวัติศาสตร์</p>' +
        '<div class="btnrow"><button class="btn btn--gold" data-sim="again">' + icon('replay') + 'ออกเรือเที่ยวใหม่</button></div>' +
      '</div></div>';
  }

  function simView() {
    return '<div class="trade card card--lacquer" data-trade>' +
      '<div class="trade__head"><div><h3>' + icon('ship') + ' พ่อค้าต่างชาติในอยุธยา</h3><p>รับบทพ่อค้าต่างชาติ เลือกสินค้า เส้นทาง และช่วงเวลาเดินเรือ แล้วดูว่าการตัดสินใจของท่านได้ผลอย่างไร</p></div>' +
      '<div class="trade__stats"><span>เที่ยวเรือ <b>' + AY.store.get().trade.voyages + '</b></span><span>กำไรสะสม <b>' + ui.num(AY.store.get().trade.profit) + '</b> ตำลึง</span></div></div>' +
      stepper() +
      (sim.step < 5 ? purse() : '') +
      '<div class="trade__body enter-up">' + stepBody() + '</div>' +
      (sim.step < 5 ? '<div class="btnrow btnrow--between"><button class="btn btn--glass" data-sim="back" ' + (sim.step === 1 ? 'disabled' : '') + '>' + icon('left') + 'ย้อนกลับ</button>' +
        '<button class="btn btn--gold" data-sim="next" ' + (canNext() ? '' : 'disabled') + '>' + (sim.step === 4 ? icon('ship') + 'ออกเรือ!' : 'ถัดไป' + icon('right')) + '</button></div>' : '') +
    '</div>';
  }

  function playVoyage(root) {
    var svg = root.querySelector('.sim-voyage svg');
    var path = svg && svg.querySelector('#tradeRoutePath'), ship = svg && svg.querySelector('#tradeShip');
    var out = root.querySelector('[data-out]'), cap = root.querySelector('[data-voyage-cap]');
    function finish() {
      out.classList.remove('is-hidden');
      cap.innerHTML = icon('check') + ' เดินทางถึง' + esc(country().name) + ' และกลับมาแล้ว';
      var el = out.querySelector('[data-count-to]'), to = +el.dataset.countTo, t0 = performance.now();
      (function count(now) {
        var p = Math.min(1, (now - t0) / 900);
        el.textContent = Math.round(to * p);
        if (p < 1) requestAnimationFrame(count);
      })(t0);
      AY.audio.play(sim.result.profit > 0 ? 'coin' : 'wrong');
      if (sim.result.stars === 3) ui.confetti(2200);
    }
    if (!path || !ship || ui.reducedMotion()) { finish(); return; }
    AY.audio.play('ship');
    var len = path.getTotalLength(), t0 = performance.now(), DUR = 3200;
    (function frame(now) {
      if (!root.isConnected) return;
      var p = Math.min(1, (now - t0) / DUR);
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var pt = path.getPointAtLength(len * e);
      ship.setAttribute('transform', 'translate(' + pt.x + ' ' + pt.y + ')');
      if (p < 1) requestAnimationFrame(frame); else finish();
    })(t0);
  }

  function renderSim(root) {
    var box = root.querySelector('[data-trade]');
    var tmp = document.createElement('div');
    tmp.innerHTML = simView();
    box.replaceWith(tmp.firstChild);
    if (sim.step === 5) playVoyage(root);
  }

  /* ให้โหมดสอนในห้องคำนวณผลการค้าด้วยสูตรเดียวกับเกม */
  AY.trade = { CAPITAL: CAPITAL, simulate: function (s) { var keep = sim; sim = s; try { return simulate(); } finally { sim = keep; } } };

  AY.pages.economy = {
    title: 'เศรษฐกิจและการค้า',
    render: function () {
      resetSim();
      return '<div class="page">' +
        Wd.lessonHead('economy', 'อยุธยามั่งคั่งจากสองทาง คือเกษตรกรรมบนที่ราบลุ่มที่อุดมสมบูรณ์ และการค้ากับนานาชาติ มาดูกันว่าทั้งสองอย่างเชื่อมโยงกันอย่างไร') +
        '<div class="two-col">' +
          '<div class="stack">' +
            '<section class="card">' + Wd.section('ปัจจัยที่ทำให้เศรษฐกิจอยุธยาเติบโต', '', 1) +
              '<div class="factor-grid">' + E.factors.map(function (f) { return '<div class="factor">' + icon(f.icon) + '<b>' + esc(f.title) + '</b><p>' + esc(f.text) + '</p></div>'; }).join('') + '</div></section>' +
            '<section class="card">' + Wd.section('ระบบเศรษฐกิจ', '', 2) +
              '<div class="photo-strip">' + AY.MEDIA.economy.map(function (k) { return AY.media.photo([k]); }).join('') + '</div>' +
              '<div class="eco-sections">' + E.sections.map(function (s, i) {
                return '<details class="acc" ' + (i === 0 ? 'open' : '') + '><summary>' + esc(s.title) + icon('right') + '</summary><p>' + esc(s.text) + '</p></details>';
              }).join('') + '</div></section>' +
            '<section class="card">' + Wd.section('ภาษีอากร 4 ประเภท: เกมจับคู่', 'รายได้ของราชสำนักมาจากไหนบ้าง?', 3) + taxGame() + '</section>' +
          '</div>' +
          '<div class="side-sticky">' + Wd.missions('economy') + Wd.think('ถ้าไม่มีเรือต่างชาติเข้ามาเลย รายได้ประเภทใดของอยุธยาจะหายไป?') + '</div>' +
        '</div>' +
        '<section class="trade-sec">' + Wd.section('TRADE SIMULATION · เกมจำลองการค้า', '', 4) + simView() + '</section>' +
        '<section class="checkpoint card">' + Wd.section('จุดตรวจความเข้าใจ') +
          '<div class="quiz-list">' + C.quizzes.economy.map(function (q, n) { return Wd.quiz(q, n + 1); }).join('') + '</div></section>' +
        Wd.lessonFoot('economy') +
      '</div>';
    },
    mount: function (root) {
      var selTerm = null;
      root.addEventListener('click', function (e) {
        // --- matching ---
        var term = e.target.closest('.match__term'), def = e.target.closest('.match__def');
        if (term && !term.classList.contains('is-ok')) {
          ui.$$('.match__term', root).forEach(function (t) { t.classList.remove('is-sel'); });
          term.classList.add('is-sel'); selTerm = term.dataset.term; return;
        }
        if (def && !def.classList.contains('is-ok')) {
          var msg = root.querySelector('.match__msg');
          if (!selTerm) { msg.textContent = 'เลือกชื่อภาษีทางซ้ายก่อน'; return; }
          var t = root.querySelector('[data-term="' + selTerm + '"]');
          if (def.dataset.def === selTerm) {
            t.classList.remove('is-sel'); t.classList.add('is-ok'); def.classList.add('is-ok');
            AY.audio.play('correct'); msg.textContent = 'ถูกต้อง: ' + t.textContent;
            selTerm = null;
            if (ui.$$('.match__term.is-ok', root).length === E.taxes.length) {
              AY.game.mark('tax:done', 20);
              msg.innerHTML = icon('check') + ' จับคู่ครบทั้ง 4 ประเภทแล้ว เยี่ยมมาก';
              Wd.refreshMissions(root);
            }
          } else {
            AY.audio.play('wrong');
            def.classList.add('is-shake'); setTimeout(function () { def.classList.remove('is-shake'); }, 500);
            msg.textContent = 'ยังไม่ตรงกัน ลองอ่านคำอธิบายอีกครั้ง';
          }
          return;
        }
        // --- trade sim ---
        var c = e.target.closest('[data-country]');
        if (c && root.querySelector('[data-trade]').contains(c)) { sim.country = c.dataset.country; sim.sell = []; sim.buy = []; sim.route = null; renderSim(root); return; }
        var s = e.target.closest('[data-sell]');
        if (s) {
          var id = s.dataset.sell, i = sim.sell.indexOf(id);
          if (i >= 0) sim.sell.splice(i, 1);
          else if (sim.sell.length < 2 && spent() + G.sell[id].cost <= CAPITAL) sim.sell.push(id);
          else ui.toast('เลือกได้สูงสุด 2 อย่าง และต้องไม่เกินทุน', 'info');
          renderSim(root); return;
        }
        var b = e.target.closest('[data-buy]');
        if (b) {
          var bid = b.dataset.buy, j = sim.buy.indexOf(bid);
          if (j >= 0) sim.buy.splice(j, 1);
          else if (sim.buy.length < 3 && spent() + G.buy[bid].cost <= CAPITAL) sim.buy.push(bid);
          else ui.toast('เลือกได้สูงสุด 3 อย่าง และต้องไม่เกินทุน', 'info');
          renderSim(root); return;
        }
        var r = e.target.closest('[data-route]');
        if (r) { sim.route = r.dataset.route; renderSim(root); return; }
        var m = e.target.closest('[data-monsoon]');
        if (m) { sim.monsoon = m.dataset.monsoon; renderSim(root); return; }
        var a = e.target.closest('[data-sim]');
        if (a) {
          var act = a.dataset.sim;
          if (act === 'back' && sim.step > 1) sim.step--;
          if (act === 'next' && canNext()) {
            if (sim.step === 4) {
              sim.result = simulate();
              var first = AY.store.get().trade.voyages === 0, res = sim.result;
              AY.store.update(function (st) {
                st.trade.voyages++;
                st.trade.profit += Math.max(0, res.profit);
                st.trade.best = Math.max(st.trade.best, res.profit);
                st.trade.log.unshift({ c: sim.country, p: res.profit, at: Date.now() });
                st.trade.log = st.trade.log.slice(0, 10);
              }, 'trade');
              AY.game.award(first ? 30 : 10, Math.max(0, Math.round(res.profit / 10)));
              AY.game.check();
              Wd.refreshMissions(root);
            }
            sim.step++;
          }
          if (act === 'again') resetSim();
          renderSim(root);
          root.querySelector('[data-trade]').scrollIntoView({ block: 'start', behavior: ui.reducedMotion() ? 'auto' : 'smooth' });
        }
      });
      Wd.bindQuizzes(root, Wd.bank(C.quizzes.economy), function () { Wd.refreshMissions(root); });
    }
  };
})(window.AY);
