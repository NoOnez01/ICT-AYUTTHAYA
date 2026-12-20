/* =========================================================
   PAGE 9: SIMULATION GAME — ภารกิจรักษาอยุธยา
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets, SIM = C.simulation;

  var g;
  function fresh() { g = { phase: 'intro', i: 0, v: Object.assign({}, SIM.start), log: [], last: null }; }
  fresh();

  function meters(delta) {
    return '<div class="meters">' + SIM.meters.map(function (m) {
      var v = g.v[m.key], d = delta ? delta[m.key] : 0;
      var lvl = v >= 70 ? 'high' : v >= 40 ? 'mid' : 'low';
      return '<div class="meter meter--' + lvl + '"><div class="meter__top">' + icon(m.icon) + '<span>' + esc(m.name) + '</span><b>' + v + '</b>' +
        (d ? '<em class="delta ' + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '+' : '') + d + '</em>' : '') + '</div>' +
        '<div class="meter__bar"><span style="width:' + v + '%"></span></div></div>';
    }).join('') + '</div>';
  }

  function view() {
    if (g.phase === 'intro') {
      return '<div class="simg simg--intro card card--lacquer">' +
        '<div class="simg__art">' + AY.media.or(AY.MEDIA.sim.intro, AY.art.scene('palace', 'พระราชวังหลวง')) + '</div>' +
        '<div class="simg__body"><h2>ท่านได้รับแต่งตั้งเป็นผู้มีอำนาจตัดสินใจของราชสำนัก</h2>' +
          '<p>อาณาจักรกำลังเผชิญ 4 สถานการณ์ที่จำลองจากเหตุการณ์จริงในประวัติศาสตร์ ทุกการตัดสินใจจะส่งผลต่อ 4 ด้านของอาณาจักร</p>' +
          meters() +
          '<ul class="dots"><li>ไม่มีทางเลือกที่ได้ประโยชน์ทุกด้าน ต้องชั่งน้ำหนักให้สมดุล</li><li>หลังตัดสินใจแต่ละครั้ง ระบบจะเปรียบเทียบกับสิ่งที่เกิดขึ้นจริงในประวัติศาสตร์</li><li>ถ้าด้านใดลดลงต่ำกว่า 20 อาณาจักรจะตกอยู่ในภาวะวิกฤต</li></ul>' +
          '<button class="btn btn--gold btn--lg" data-sim="start">' + icon('shield') + 'รับภารกิจ</button></div></div>';
    }
    if (g.phase === 'end') return endView();
    var sc = SIM.scenarios[g.i];
    var decided = g.phase === 'result';
    return '<div class="simg">' +
      '<div class="simg__hud">' + meters(decided ? g.last.fx : null) + '<p class="simg__count">สถานการณ์ ' + (g.i + 1) + ' / ' + SIM.scenarios.length + '</p></div>' +
      '<article class="simg__card card enter-r">' +
        '<div class="simg__art">' + AY.media.or(AY.MEDIA.sim[sc.id], AY.art.scene(sc.art, sc.title)) + '<span class="simg__badge">' + icon('flag') + 'สถานการณ์ที่ ' + (g.i + 1) + '</span></div>' +
        '<div class="simg__body"><h2>' + esc(sc.title) + '</h2>' + Wd.voice('sim-' + sc.id, { compact: true }) + '<p class="simg__story">' + esc(sc.story) + '</p>' +
        (decided ? resultBlock(sc) :
          '<p class="sim-q">ท่านจะตัดสินใจอย่างไร?</p><div class="choices">' + sc.choices.map(function (c, i) {
            return '<button class="choice" data-choice="' + i + '"><span class="choice__k">' + 'กขค'[i] + '</span><span>' + esc(c.text) + '</span></button>';
          }).join('') + '</div>') +
        '</div></article></div>';
  }

  function fxList(fx) {
    return '<div class="fx-list">' + SIM.meters.map(function (m) {
      var d = fx[m.key]; if (!d) return '';
      return '<span class="fx ' + (d > 0 ? 'up' : 'down') + '">' + icon(m.icon) + esc(m.name) + ' ' + (d > 0 ? '+' : '') + d + '</span>';
    }).join('') + '</div>';
  }

  function resultBlock(sc) {
    var c = sc.choices[g.last.choice];
    return '<div class="sim-outcome enter-up">' +
      '<p class="sim-outcome__you"><small>ท่านเลือก</small>' + esc(c.text) + '</p>' +
      fxList(c.fx) +
      '<div class="fb fb--info">' + icon('eye') + '<div><b>ผลที่เกิดขึ้น</b><p>' + esc(c.result) + '</p></div></div>' +
      '<div class="fb fb--hist">' + icon('scroll') + '<div><b>ในประวัติศาสตร์จริง</b><p>' + esc(c.history) + '</p></div></div>' +
      '<div class="btnrow"><button class="btn btn--gold" data-sim="next">' + (g.i < SIM.scenarios.length - 1 ? 'สถานการณ์ถัดไป' + icon('right') : 'ดูผลการปกครอง' + icon('flag')) + '</button></div></div>';
  }

  function endView() {
    var vals = SIM.meters.map(function (m) { return g.v[m.key]; });
    var avg = Math.round(vals.reduce(function (a, b) { return a + b; }, 0) / vals.length);
    var min = Math.min.apply(null, vals);
    var balanced = min >= 50, crisis = min < 20;
    var title = crisis ? 'อาณาจักรเข้าสู่ภาวะวิกฤต' : balanced ? 'อาณาจักรมั่นคงและสมดุล' : 'อาณาจักรอยู่รอด แต่ยังมีจุดอ่อน';
    var weak = SIM.meters.filter(function (m) { return g.v[m.key] < 50; }).map(function (m) { return m.name; });
    return '<div class="simg simg--end card enter-up">' +
      '<div class="simg__endhead">' + AY.art.medal(balanced ? 'shield' : 'flag', balanced ? 'gold' : crisis ? 'bronze' : 'silver', 96) +
        '<div><small>ผลการปกครองของท่าน</small><h2>' + title + '</h2><p>คะแนนเฉลี่ย <b>' + avg + '</b> / 100</p></div></div>' +
      meters() +
      (weak.length ? '<p class="fb fb--info">' + icon('help') + '<span>ด้านที่ควรระวัง: <b>' + esc(weak.join(', ')) + '</b> ลองเล่นใหม่และหาทางเลือกที่สมดุลกว่านี้</span></p>' : '') +
      '<h3>' + icon('scroll') + ' บันทึกการตัดสินใจ</h3><ol class="sim-log">' + g.log.map(function (l) {
        var sc = SIM.scenarios[l.i], c = sc.choices[l.choice];
        return '<li><b>' + esc(sc.title) + '</b><p>' + esc(c.text) + '</p>' + fxList(c.fx) + '</li>';
      }).join('') + '</ol>' +
      '<div class="think">' + icon('brain') + '<p><b>สะท้อนคิด</b> ผู้ปกครองอยุธยาต้องรักษาสมดุลระหว่างความมั่นคง เศรษฐกิจ การเมืองภายใน และความสัมพันธ์กับต่างประเทศเสมอ ทางเลือกที่ดีในด้านหนึ่งมักมีต้นทุนในอีกด้าน นักเรียนคิดว่าการตัดสินใจใดของตนเองสำคัญที่สุด เพราะอะไร?</p></div>' +
      '<div class="btnrow"><button class="btn btn--gold" data-sim="restart">' + icon('replay') + 'เล่นอีกครั้ง</button>' +
        (AY.game.isDone('simulation') ? '<a class="btn btn--ghost" href="#/final">ไปภารกิจสุดท้าย' + icon('right') + '</a>' : '') + '</div></div>';
  }

  function rerender(root, scroll) {
    root.querySelector('[data-simg]').innerHTML = view();
    if (scroll) root.querySelector('[data-simg]').scrollIntoView({ block: 'start', behavior: ui.reducedMotion() ? 'auto' : 'smooth' });
  }

  AY.pages.simulation = {
    title: 'ภารกิจรักษาอยุธยา',
    render: function () {
      fresh();
      return '<div class="page">' +
        Wd.lessonHead('simulation', 'จำลองสถานการณ์ทางประวัติศาสตร์ รับบทผู้มีอำนาจตัดสินใจ แล้วดูว่าการตัดสินใจของท่านส่งผลต่ออาณาจักรอย่างไร') +
        '<div class="two-col"><div data-simg>' + view() + '</div><div class="side-sticky">' + Wd.missions('simulation') + '</div></div>' +
        Wd.lessonFoot('simulation') +
      '</div>';
    },
    mount: function (root) {
      root.addEventListener('click', function (e) {
        var ch = e.target.closest('[data-choice]');
        if (ch && g.phase === 'play') {
          var c = SIM.scenarios[g.i].choices[+ch.dataset.choice];
          SIM.meters.forEach(function (m) { g.v[m.key] = ui.clamp(g.v[m.key] + (c.fx[m.key] || 0), 0, 100); });
          g.last = { choice: +ch.dataset.choice, fx: c.fx };
          g.log.push({ i: g.i, choice: +ch.dataset.choice });
          g.phase = 'result';
          AY.audio.play('page');
          rerender(root);
          return;
        }
        var a = e.target.closest('[data-sim]');
        if (!a) return;
        var act = a.dataset.sim;
        if (act === 'start') { g.phase = 'play'; g.i = 0; rerender(root, true); }
        if (act === 'next') {
          if (g.i < SIM.scenarios.length - 1) { g.i++; g.phase = 'play'; rerender(root, true); }
          else {
            g.phase = 'end';
            var vals = SIM.meters.map(function (m) { return g.v[m.key]; });
            var avg = Math.round(vals.reduce(function (x, y) { return x + y; }, 0) / vals.length);
            var first = AY.store.get().sim.plays === 0;
            AY.store.update(function (s) { s.sim.plays++; s.sim.best = Math.max(s.sim.best || 0, avg); s.sim.last = { v: Object.assign({}, g.v), log: g.log.slice(), at: Date.now() }; }, 'sim');
            if (Math.min.apply(null, vals) >= 50) AY.game.mark('sim:balanced', 20);
            AY.game.award(first ? 60 : 10, first ? 20 : 0);
            AY.audio.play('achievement');
            AY.game.check();
            rerender(root, true);
            Wd.refreshMissions(root);
          }
        }
        if (act === 'restart') { fresh(); g.phase = 'play'; rerender(root, true); }
      });
    }
  };
})(window.AY);
