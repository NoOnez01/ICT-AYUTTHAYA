/* =========================================================
   PAGE 6 (Flow 4): SOCIAL PYRAMID — ฉันอยู่ตรงไหนในสังคมอยุธยา?
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content, Wd = AY.widgets;

  var REFLECT_KEYS = [
    { name: 'สถานะทางสังคม', keys: ['ไพร่', 'ทาส', 'ขุนนาง', 'พระสงฆ์', 'เจ้านาย', 'ชนชั้น', 'ศักดินา'] },
    { name: 'หน้าที่และภาระ', keys: ['เข้าเวร', 'เกณฑ์', 'รับราชการ', 'แรงงาน', 'ส่วย', 'ภาษี', 'รบ', 'สงคราม', 'มูลนาย'] },
    { name: 'วิถีชีวิตประจำวัน', keys: ['ทำนา', 'ข้าว', 'วัด', 'ตลาด', 'แม่น้ำ', 'เรือ', 'บ้าน', 'ครอบครัว', 'บวช', 'ค้าขาย'] },
    { name: 'การเปรียบเทียบกับปัจจุบัน', keys: ['ปัจจุบัน', 'ทุกวันนี้', 'ต่างจาก', 'เหมือน', 'เปรียบเทียบ', 'สิทธิ', 'เสรีภาพ', 'โรงเรียน'] }
  ];

  function pyramid(active) {
    var m = AY.store.get().marks;
    return '<div class="pyramid" role="group" aria-label="พีระมิดโครงสร้างสังคมอยุธยา">' + C.society.map(function (t, i) {
      return '<button class="pyr pyr--' + (i + 1) + (t.id === active ? ' is-active' : '') + (m['tier:' + t.id] ? ' is-seen' : '') + '" data-tier="' + t.id + '">' +
        '<span class="pyr__n">' + (i + 1) + '</span><span class="pyr__t">' + esc(t.title) + '</span>' + (m['tier:' + t.id] ? '<span class="pyr__ok">' + icon('check') + '</span>' : '') + '</button>';
    }).join('') + '<p class="pyramid__hint">' + icon('help') + ' กดแต่ละชั้นของพีระมิด</p></div>';
  }

  function tierDetail(id) {
    var t = C.society.find(function (x) { return x.id === id; });
    var fig = AY.media.or(AY.MEDIA.society[t.id], t.figure === 'king' ? AY.art.crown('#C9A24E') : AY.art.figure(t.figure, t.title), { caption: false });
    function block(ic, h, txt) {
      return '<div class="tier-block"><h3>' + icon(ic) + h + '</h3>' + txt.split('\n').map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';
    }
    return '<article class="tier-detail enter-up">' +
      '<div class="tier-detail__head"><div class="tier-detail__fig">' + fig + '</div>' +
      '<div class="tier-detail__body"><p class="tier-detail__lvl">ระดับที่ ' + t.level + ' จาก 4</p><h2>' + esc(t.title) + '</h2>' + Wd.voice('tier-' + t.id, { compact: true }) + '</div></div>' +
      '<div class="tier-grid">' + block('flag', 'บทบาทและหน้าที่', t.role) + block('shield', 'สิทธิและสถานะ', t.rights) +
        block('home', 'วิถีชีวิต', t.life) + block('users', 'ความสัมพันธ์กับคนกลุ่มอื่น', t.relation) + '</div>' +
      Wd.credit(AY.MEDIA.society[t.id]) + '</article>';
  }

  function sakdinaChart() {
    var max = Math.log10(100000);
    return '<figure class="sakdina"><figcaption>ตัวอย่างศักดินา (หน่วย: ไร่) · <span class="muted">มาตราส่วนลอการิทึม เพราะค่าต่างกันมากหลายเท่า</span></figcaption>' +
      C.sakdina.map(function (r) {
        var w = Math.max(4, Math.log10(r.rai) / max * 100);
        return '<div class="sak-row"><span class="sak-row__who">' + esc(r.who) + '</span><span class="sak-row__bar"><i style="width:' + w + '%"></i></span><span class="sak-row__v">' + ui.num(r.rai) + '</span></div>';
      }).join('') + '<p class="muted small">ศักดินาเป็นเครื่องกำหนดฐานะ สิทธิ และหน้าที่ ไม่ได้หมายถึงที่ดินที่ครอบครองจริงเสมอไป ส่วนพระมหากษัตริย์ทรงอยู่เหนือระบบศักดินา</p></figure>';
  }

  function reflectFeedback(text) {
    var hits = REFLECT_KEYS.map(function (g) {
      var found = g.keys.filter(function (k) { return text.indexOf(k) >= 0; });
      return { name: g.name, found: found };
    });
    var covered = hits.filter(function (h) { return h.found.length; }).length;
    var len = text.replace(/\s/g, '').length;
    var level = covered >= 3 && len >= 120 ? 'ยอดเยี่ยม' : covered >= 2 && len >= 60 ? 'ดี' : 'เริ่มต้น';
    return '<div class="fb fb--' + (covered >= 2 ? 'ok' : 'info') + '">' + icon('brain') + '<div><b>ข้อสังเกตจากระบบ: ระดับ "' + level + '"</b>' +
      '<ul class="check-list">' + hits.map(function (h) {
        return '<li class="' + (h.found.length ? 'is-ok' : '') + '">' + icon(h.found.length ? 'check' : 'help') + '<span><b>' + h.name + '</b> ' +
          (h.found.length ? 'กล่าวถึงแล้ว (' + h.found.slice(0, 3).join(', ') + ')' : 'ยังไม่ได้กล่าวถึง ลองเพิ่มเติม') + '</span></li>';
      }).join('') + '</ul>' +
      '<p class="small muted">ระบบตรวจจากคำสำคัญเท่านั้น เป็นคำแนะนำเบื้องต้น ครูจะอ่านและให้ความเห็นอีกครั้ง คำตอบเชิงความคิดเห็นไม่มีถูกหรือผิด แต่ควรอ้างอิงข้อมูลจากบทเรียน</p></div></div>';
  }

  function reflectBox() {
    var r = AY.store.get().reflections.society;
    return '<section class="card reflect" id="reflect">' +
      Wd.section('คำถามเชิงวิเคราะห์', 'ถ้านักเรียนเกิดในสมัยอยุธยา นักเรียนคิดว่าชีวิตประจำวันจะเป็นอย่างไร?') +
      '<p class="muted">แนวคิด: เลือกว่าตัวเองจะอยู่ในกลุ่มใด เล่าถึงหน้าที่ สิทธิ และกิจวัตรประจำวัน แล้วลองเปรียบเทียบกับชีวิตในปัจจุบัน</p>' +
      '<label class="field"><span class="sr-only">คำตอบของนักเรียน</span><textarea rows="6" maxlength="2000" data-reflect placeholder="ถ้าฉันเกิดเป็น... ในสมัยอยุธยา ทุกวันฉันจะ...">' + (r ? esc(r.text) : '') + '</textarea></label>' +
      '<div class="reflect__voice"><p class="small muted">' + icon('sound') + ' อยากพูดแทนพิมพ์? อัดเสียงคำตอบของตัวเองไว้ได้ (ไม่บังคับ บันทึกไว้ในเครื่องนี้)</p>' + Wd.voice('answer-society', { student: true }) + '</div>' +
      '<div class="reflect__bar"><span class="muted small" data-count>' + (r ? r.text.length : 0) + '/2000 ตัวอักษร</span>' +
      '<button class="btn btn--gold" data-submit-reflect>' + (AY.LEARN ? icon('check') + 'ตรวจคำตอบ' : icon('send') + (r ? 'ส่งคำตอบอีกครั้ง' : 'ส่งคำตอบ')) + '</button></div>' +
      '<div class="reflect__fb" aria-live="polite">' + (r ? '<p class="saved">' + icon('check') + ' ส่งแล้วเมื่อ ' + new Date(r.at).toLocaleString('th-TH') + '</p>' + reflectFeedback(r.text) : '') + '</div>' +
    '</section>';
  }

  AY.pages.society = {
    title: 'สังคมอยุธยา',
    render: function () {
      return '<div class="page">' +
        Wd.lessonHead('society', 'สังคมอยุธยาแบ่งคนเป็นกลุ่มตามฐานะ แต่ละกลุ่มมีสิทธิและหน้าที่ต่างกัน ทุกกลุ่มต้องพึ่งพากัน ลองสำรวจว่าแต่ละชั้นใช้ชีวิตอย่างไร') +
        '<div class="two-col">' +
          '<div class="stack">' +
            '<section class="card card--soc"><div class="soc">' + pyramid('king') + '<div class="soc__detail" aria-live="polite">' + tierDetail('king') + '</div></div></section>' +
            '<section class="card">' + Wd.section('ระบบศักดินา', 'ตัวเลขบอกฐานะของคนแต่ละกลุ่ม') + sakdinaChart() + '</section>' +
          '</div>' +
          '<div class="side-sticky">' + Wd.missions('society') + Wd.think('ทำไมไพร่ซึ่งเป็นคนส่วนใหญ่จึงสำคัญที่สุดต่อความมั่นคงของอาณาจักร?') + '</div>' +
        '</div>' +
        reflectBox() +
        '<section class="checkpoint card">' + Wd.section('จุดตรวจความเข้าใจ') +
          '<div class="quiz-list">' + C.quizzes.society.map(function (q, n) { return Wd.quiz(q, n + 1); }).join('') + '</div></section>' +
        Wd.lessonFoot('society') +
      '</div>';
    },
    mount: function (root) {
      AY.game.mark('tier:king', 10);
      root.addEventListener('click', function (e) {
        var t = e.target.closest('[data-tier]');
        if (t) {
          AY.game.mark('tier:' + t.dataset.tier, 10);
          root.querySelector('.pyramid').outerHTML = pyramid(t.dataset.tier);
          root.querySelector('.soc__detail').innerHTML = tierDetail(t.dataset.tier);
          Wd.refreshMissions(root);
          if (window.innerWidth < 900) root.querySelector('.soc__detail').scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (e.target.closest('[data-submit-reflect]')) {
          var ta = root.querySelector('[data-reflect]'), text = ta.value.trim();
          if (text.replace(/\s/g, '').length < 30) {
            AY.audio.play('wrong');
            root.querySelector('.reflect__fb').innerHTML = '<div class="fb fb--no">' + icon('help') + '<div><b>คำตอบยังสั้นเกินไป</b><p>เขียนอย่างน้อย 30 ตัวอักษร ลองเล่าว่าตัวเองอยู่กลุ่มใดและทำอะไรในแต่ละวัน</p></div></div>';
            ta.focus(); return;
          }
          var first = !AY.store.get().reflections.society;
          AY.store.update(function (s) { s.reflections.society = { text: text, at: Date.now() }; }, 'reflect');
          if (first) AY.game.award(30, 10);
          AY.audio.play('correct');
          AY.game.check();
          if (AY.LEARN) { root.querySelector('.reflect__fb').innerHTML = reflectFeedback(text); return; }
          root.querySelector('.reflect__fb').innerHTML = '<p class="saved">' + icon('check') + ' ส่งคำตอบแล้ว บันทึกไว้ในสมุดนักสำรวจ</p>' + reflectFeedback(text);
          root.querySelector('[data-submit-reflect]').innerHTML = icon('send') + 'ส่งคำตอบอีกครั้ง';
          Wd.refreshMissions(root);
        }
      });
      root.addEventListener('input', function (e) {
        if (e.target.matches('[data-reflect]')) root.querySelector('[data-count]').textContent = e.target.value.length + '/2000 ตัวอักษร';
      });
      Wd.bindQuizzes(root, Wd.bank(C.quizzes.society), function () { Wd.refreshMissions(root); });
    }
  };
})(window.AY);
