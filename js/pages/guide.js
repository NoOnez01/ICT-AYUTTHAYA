/* =========================================================
   GUIDE — วิธีใช้งาน + แหล่งอ้างอิง
   ========================================================= */
(function (AY) {
  'use strict';
  var ui = AY.ui, esc = ui.esc, icon = ui.icon, C = AY.content;

  AY.pages.guide = {
    title: 'วิธีใช้งาน',
    render: function () {
      var steps = [
        ['compass', 'เริ่มต้นการผจญภัย', 'กดปุ่มที่หน้าแรก ลงทะเบียนชื่อนักสำรวจ แล้วเริ่มจากบท "สำรวจอยุธยา"'],
        ['flag', 'ทำภารกิจประจำบท', 'ทุกบทมีแผงภารกิจบอกว่าต้องทำอะไร ทำครบแล้วจะได้ +50 XP และปลดล็อกบทถัดไป'],
        ['brain', 'คิด วิเคราะห์ ตัดสินใจ', 'ตอบผิดได้ ระบบจะให้คำใบ้และอธิบายเหตุผล เป้าหมายคือความเข้าใจ ไม่ใช่การท่องจำ'],
        ['trophy', 'สะสมรางวัล', 'รับ XP เหรียญพดด้วง เหรียญรางวัลประจำบท และ Achievement ดูได้ใน "สมุดนักสำรวจ"']
      ];
      var rules = [
        ['ตอบถูกตั้งแต่ครั้งแรก', '+20 XP, +5 พดด้วง'], ['ตอบถูกในครั้งถัดไป', '+10 XP'], ['สำรวจสถานที่ / วัตถุ / ประเทศ', '+5–10 XP'],
        ['ผ่านบทเรียน', '+50 XP, +20 พดด้วง'], ['ปลดล็อก Achievement', '+30 พดด้วง'], ['ค้าขายได้กำไร', 'พดด้วงตามกำไร']
      ];
      var unlock = [
        ['สำรวจอยุธยา', 'เปิดตั้งแต่เริ่มต้น'], ['เส้นเวลา', 'ผ่านบทสำรวจอยุธยา'], ['การเมือง สังคม เศรษฐกิจ ต่างประเทศ ศิลปะ', 'ผ่านบทเส้นเวลา (เรียนสลับลำดับได้)'],
        ['ห้องนักสืบหลักฐาน', 'ผ่านครบทั้ง 5 หมวด'], ['ภารกิจรักษาอยุธยา', 'ผ่านห้องนักสืบ'], ['ภารกิจสุดท้าย', 'ผ่านภารกิจรักษาอยุธยา']
      ];
      return '<div class="page page-narrow">' +
        '<header class="lesson-head"><div class="lesson-head__no" aria-hidden="true">' + icon('help') + '</div><div class="lesson-head__text"><p class="lesson-head__tag">คู่มือนักสำรวจ</p><h1 class="lesson-head__title">วิธีใช้งาน</h1><p class="lesson-head__lead">หนังสือเรียนเล่มนี้ไม่ได้มีไว้อ่านอย่างเดียว ผู้เรียนจะได้สำรวจ ทดลอง ตัดสินใจ วิเคราะห์หลักฐาน และสร้างความรู้ด้วยตนเอง</p></div></header>' +
        '<ol class="guide-steps">' + steps.map(function (s, i) { return '<li><span class="guide-steps__n">' + (i + 1) + '</span>' + icon(s[0]) + '<div><b>' + s[1] + '</b><p>' + s[2] + '</p></div></li>'; }).join('') + '</ol>' +
        '<div class="two-col two-col--even">' +
          '<section class="card"><h2 class="card__title">' + icon('star') + ' ระบบคะแนน</h2><table class="ledger"><tbody>' + rules.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="pos">' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></section>' +
          '<section class="card"><h2 class="card__title">' + icon('lock') + ' ระบบปลดล็อกบทเรียน</h2><table class="ledger"><tbody>' + unlock.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' +
            '<p class="muted small">ครูเปิด "โหมดครู" ได้ที่ <a href="#/teacher">หน้าสำหรับครู</a> เพื่อปลดล็อกทุกบทระหว่างสอน</p></section>' +
        '</div>' +
        '<section class="card"><h2 class="card__title">' + icon('sound') + ' ปุ่มบนแถบด้านบน</h2><ul class="guide-icons">' +
          '<li>' + icon('menu') + '<span>เปิดเมนูบทเรียน เปลี่ยนบทได้ตลอดเวลา</span></li>' +
          '<li>' + icon('sound') + '<span>เปิด/ปิดเสียงประกอบ</span></li><li>' + icon('music') + '<span>เปิด/ปิดดนตรีบรรยากาศ</span></li>' +
          '<li>' + icon('book') + '<span>สมุดนักสำรวจ: ความคืบหน้าและรางวัล</span></li><li>' + icon('home') + '<span>กลับหน้าแรก</span></li>' +
        '</ul></section>' +
        '<section class="card"><h2 class="card__title">' + icon('shield') + ' ความถูกต้องของข้อมูล</h2>' +
          '<p>เนื้อหาเรียบเรียงตามหนังสือเรียนประวัติศาสตร์ ม.2 และข้อมูลของกรมศิลปากร ข้อมูลที่ยังมีหลายความเห็นหรือควรตรวจสอบเพิ่ม มีป้าย <span class="verify verify--inline">' + icon('help') + ' ควรตรวจสอบเพิ่มเติม</span> กำกับไว้</p>' +
          '<p>ภาพประกอบเป็นภาพถ่ายโบราณสถานในปัจจุบัน ภาพวาดและแผนที่ร่วมสมัยที่ชาวต่างชาติสร้างขึ้นในสมัยอยุธยา และภาพจิตรกรรมสมัยหลัง ทุกภาพมีคำอธิบายบอกว่าเป็นภาพประเภทใด ภาพวาดเชิงสันนิษฐานใช้เฉพาะแผนที่แบบอินเทอร์แอกทีฟ โมเดล 3 มิติ และภาพ "อดีต" ในการเปรียบเทียบก่อน–หลัง ราคาสินค้าในเกมเป็นค่าสมมติ</p>' +
          '<h3>แหล่งอ้างอิงสำหรับครูและผู้เรียน</h3><ul class="dots">' + C.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></section>' +
        '<section class="card"><h2 class="card__title">' + icon('sound') + ' การเพิ่มเสียงที่บันทึกเอง</h2>' +
          '<ul class="dots"><li>ครูเปิด "โหมดเพิ่มเสียงบรรยาย" ใน<a href="#/teacher">หน้าสำหรับครู</a> แล้วจะมีปุ่ม <b>อัดเสียงบรรยาย</b> และ <b>อัปโหลดไฟล์เสียง</b> ในแต่ละบท สถานที่ เหตุการณ์ พระมหากษัตริย์ วัตถุจัดแสดง ประเทศ และสถานการณ์</li>' +
          '<li>เสียงบรรยายของสถานที่จะเล่นพร้อมคลิปสั้นแทนเสียงอ่านอัตโนมัติ</li>' +
          '<li>นักเรียนอัดเสียงตอบคำถาม "ถ้าฉันเกิดในสมัยอยุธยา" และอธิบาย Mind Map ในภารกิจสุดท้ายได้</li>' +
          '<li>ใช้เพลงของตัวเองเป็นดนตรีประกอบได้ที่ "คลังเสียง"</li>' +
          '<li>วางไฟล์ไว้ใน <code>assets/audio/</code> โดยตั้งชื่อตามรหัส (เช่น <code>tl-t1.mp3</code>) เพื่อให้ทุกเครื่องได้ยินเสียงเดียวกัน</li></ul></section>' +
        (AY.media.all().length ? '<section class="card"><h2 class="card__title">' + icon('eye') + ' เครดิตภาพ</h2>' +
          '<p class="small muted">ภาพจริงทั้งหมดมาจาก Wikimedia Commons ใช้ตามสัญญาอนุญาตของผู้สร้าง (สาธารณสมบัติ, CC0, CC BY, CC BY-SA) กดชื่อภาพเพื่อดูต้นฉบับ</p>' +
          '<ol class="credits">' + AY.media.all().map(function (i) {
            return '<li><img src="' + esc(i.src) + '" alt="" loading="lazy"><div><a href="' + esc(i.page) + '" target="_blank" rel="noopener">' + esc(i.caption) + '</a>' +
              '<small>' + esc(i.title) + '<br>ผู้สร้าง: ' + esc(AY.media.short(i.author, 90)) + ' · ' + esc(i.license || 'ดูที่ต้นฉบับ') + '</small></div></li>';
          }).join('') + '</ol></section>' : '') +
        '<div class="btnrow btnrow--center"><a class="btn btn--gold btn--lg" href="#/home">' + icon('compass') + 'กลับไปเริ่มการผจญภัย</a></div>' +
      '</div>';
    }
  };
})(window.AY);
