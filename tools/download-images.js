// ดาวน์โหลดภาพจาก Wikimedia Commons + สร้างไฟล์เครดิต (assets/img/credits.js)
const fs = require('fs'), path = require('path');
const UA = 'AyutthayaTextbook/1.0 (educational project)';
const OUT = 'D:/ICT/assets/img';
fs.mkdirSync(OUT, { recursive: true });

// [key, Commons file title, คำอธิบายภาพภาษาไทย, ความกว้าง]
const LIST = [
  ['hero', 'File:View of Iudea (Ayutthaya), Capital of Siam ca. 1662 (SK-A-4477).jpg', 'ภาพวาดกรุงศรีอยุธยาโดยจิตรกรชาวฮอลันดา ราว พ.ศ. 2205 (Rijksmuseum อัมสเตอร์ดัม)', 2000],
  ['map_bellin', 'File:Plan de la Ville de Ayutthaya (City Map) by Bellin 1751.png', 'แผนที่กรุงศรีอยุธยาของชาวฝรั่งเศส (เบลแลง พ.ศ. 2294 จากการสำรวจ พ.ศ. 2230)', 1800],
  ['map_courtaulin', 'File:Siam ou Iudia, capitalle (sic) du royaume de Siam - dessigné sur le lieu par Mr. Courtaulin... - btv1b5962997b.jpg', 'แผนผังกรุงศรีอยุธยาที่บาทหลวงคูร์โตแลงวาด สมัยสมเด็จพระนารายณ์ (หอสมุดแห่งชาติฝรั่งเศส)', 1600],
  ['river_map', 'File:AMH-7231-KB Map of the river of Siam.jpg', 'แผนที่แม่น้ำเจ้าพระยาของชาวฮอลันดา (หอสมุดแห่งชาติเนเธอร์แลนด์)', 1600],
  ['ratchaburana', 'File:Ayutthaya - Wat Ratchaburana - 0014.jpg', 'วัดราชบูรณะ อยุธยา (ภาพปัจจุบัน)', 1280],
  ['ratchaburana_prang', 'File:Wat Ratchaburana, Ayutthaya 20231230.jpg', 'พระปรางค์ประธานวัดราชบูรณะ (ภาพปัจจุบัน)', 1280],
  ['ratchaburana_prang2', 'File:Ayutthaya - Wat Ratchaburana - 0044.jpg', 'พระปรางค์วัดราชบูรณะ ที่ตั้งของกรุที่พบเครื่องทอง (ภาพปัจจุบัน)', 1280],
  ['mural', 'File:Wat Ratchaburana mural paintings - 2017-02-13 (013).jpg', 'จิตรกรรมฝาผนังในกรุพระปรางค์วัดราชบูรณะ สีซีดจางตามกาลเวลา (ภาพปัจจุบัน)', 1280],
  ['sanphet', 'File:Three Chedi(s) of Wat Phra Si Sanphet.jpg', 'เจดีย์ทรงระฆังสามองค์ วัดพระศรีสรรเพชญ์ (ภาพปัจจุบัน)', 1600],
  ['sanphet2', 'File:Templo Phra Si Sanphet, Ayutthaya, Tailandia, 2013-08-23, DD 16.jpg', 'วัดพระศรีสรรเพชญ์ วัดในเขตพระราชวังหลวง (ภาพปัจจุบัน)', 1280],
  ['palace', 'File:Phra Thinang Sanphet Maha Prasat Royal Palace 20231230.jpg', 'ฐานพระที่นั่งสรรเพชญ์มหาปราสาท ในพระราชวังหลวง (ภาพปัจจุบัน)', 1600],
  ['palace2', 'File:พระราชวังโบราณ อ.พระนครศรีอยุธยา จ.พระนครศรีอยุธยา (3).jpg', 'ซากพระราชวังหลวง กรุงศรีอยุธยา (ภาพปัจจุบัน)', 1280],
  ['carrack', 'File:Portuguese Carracks off a Rocky Coast (cropped).jpg', 'ภาพวาดเรือคาร์แรกของโปรตุเกส ราว พ.ศ. 2083 (Royal Museums Greenwich)', 4000],
  ['elephant_duel', 'File:King Naresuan vs Mingyi Swa Elephant Duel 1592 Painting.png', 'ภาพจิตรกรรมยุทธหัตถีของสมเด็จพระนเรศวร (วาดในสมัยหลัง)', 1600],
  ['elephant_battle', 'File:Battle Scene with Elephants Siam vs Burma Painting.png', 'ภาพจิตรกรรมการรบบนหลังช้างระหว่างสยามกับพม่า (วาดในสมัยหลัง)', 1600],
  ['redseal', 'File:Japanese Red Seal Ship Shuinsen 1634.png', 'ภาพวาดเรือตราแดงของญี่ปุ่น พ.ศ. 2177 (พิพิธภัณฑ์วิทยาศาสตร์ทางทะเล โตเกียว)', 4000],
  ['japanese_village', 'File:Ayutthaya Japanese Village Museum 18.jpg', 'ที่ตั้งหมู่บ้านญี่ปุ่น อยุธยา (ภาพปัจจุบัน)', 1280],
  ['kosapan_embassy', 'File:SiameseEmbassyToLouisXIV1686NicolasLarmessin.jpg', 'ภาพพิมพ์คณะทูตโกษาปานเข้าเฝ้าพระเจ้าหลุยส์ที่ 14 พ.ศ. 2229 (ภาพร่วมสมัย)', 1600],
  ['kosapan', 'File:Kosa Pan of Siam Portrait by Antoine Benoist 1686.png', 'ภาพเหมือนโกษาปาน ขุนนางอยุธยา สวมลอมพอก วาดที่ฝรั่งเศส พ.ศ. 2229 (ภาพร่วมสมัย)', 1200],
  ['narai_audience', 'File:Audience with Narai, 1685-10-18 (a).jpg', 'ภาพวาดเชอวาลิเยร์ เดอ โชมองต์ เข้าเฝ้าสมเด็จพระนารายณ์ พ.ศ. 2228 (ภาพร่วมสมัยของฝรั่งเศส)', 1400],
  ['narai_chaumont', 'File:King Narai and Chaumont Oil Painting 1685.png', 'ภาพวาดโชมองต์ถวายพระราชสาส์นแด่สมเด็จพระนารายณ์ (ภาพของฝรั่งเศส)', 4000],
  ['narai_palace', 'File:Lopburi Narai Ratchaniwet 1.jpg', 'พระนารายณ์ราชนิเวศน์ ลพบุรี (ภาพปัจจุบัน)', 4000],
  ['traiphum', 'File:Bangkok National Museum 2024-06-01 (054).jpg', 'สมุดภาพไตรภูมิ พิพิธภัณฑสถานแห่งชาติ พระนคร (ภาพปัจจุบัน)', 1400],
  ['headless', 'File:พระพุทธรูปหินทรายไร้เศียร.jpg', 'พระพุทธรูปหินทรายที่เศียรหักหายไป ร่องรอยการเสียกรุง (ภาพปัจจุบัน)', 1400],
  ['headless2', 'File:Headless Buddha, Wat Phra Mahathat, Ayutthaya, Thailand - วัดมหาธาตุ, พระนครศรีอยุธยา, ประเทศไทย (10226388274).jpg', 'พระพุทธรูปไร้เศียร วัดมหาธาตุ (ภาพปัจจุบัน)', 1200],
  ['chaiwat', 'File:Wat Chai Watthanaram - Ayutthaya.jpg', 'วัดไชยวัฒนาราม ยามเย็น (ภาพปัจจุบัน)', 1600],
  ['chaiwat_drone', 'File:Wat Chaiwatthanaram by drone.jpg', 'วัดไชยวัฒนารามมองจากมุมสูง (ภาพปัจจุบัน)', 1600],
  ['chaiwat_prang', 'File:2015 Wat Chaiwatthanaram 04.jpg', 'พระปรางค์ประธานวัดไชยวัฒนาราม (ภาพปัจจุบัน)', 1200],
  ['mahathat', 'File:Buddha head in bodhi tree, Wat Mahathat.jpg', 'เศียรพระพุทธรูปในรากต้นโพธิ์ วัดมหาธาตุ (ภาพปัจจุบัน)', 1200],
  ['mahathat2', 'File:02d Wat Mahathat (NgnL)-08467.jpg', 'เศียรพระพุทธรูปในรากไม้ วัดมหาธาตุ (ภาพปัจจุบัน)', 1400],
  ['mongkhon', 'File:Wihan Phra Mongkhon Bophit, Ayutthaya, Tailandia, 2013-08-23, DD 05.jpg', 'พระมงคลบพิตร (ภาพปัจจุบัน)', 1200],
  ['mongkhon_wihan', 'File:Wihan Phra Mongkhon Bophit, Ayutthaya, Tailandia, 2013-08-23, DD 06.jpg', 'วิหารพระมงคลบพิตร (ภาพปัจจุบัน)', 1400],
  ['market', 'File:(02g) Damnoen Saduak Floating Market (NgnL)-07549.jpg', 'ตลาดน้ำดำเนินสะดวกในปัจจุบัน ใช้เทียบวิถีตลาดน้ำ (ไม่ใช่ภาพสมัยอยุธยา)', 1400],
  ['pomphet', 'File:Pom Phet fortress, Ayutthaya 02.JPG', 'ป้อมเพชร มองจากแม่น้ำ (ภาพปัจจุบัน)', 1400],
  ['uthong', 'File:พระบรมราชานุสาวรีย์ สมเด็จพระรามาธิบดีที่ ๑ (พระเจ้าอู่ทอง) Statue of King Ramathibodee I.jpg', 'พระบรมราชานุสาวรีย์สมเด็จพระรามาธิบดีที่ 1 (พระเจ้าอู่ทอง) อยุธยา', 4000],
  ['naresuan', 'File:Ayutthaya King Naresuan 1.jpg', 'พระบรมราชานุสาวรีย์สมเด็จพระนเรศวรมหาราช อยุธยา', 1400],
  ['voc', 'File:Een opperkoopman van de VOC Een opperkoopman van de VOC, vermoedelijk Jacob Mathieusen en zijn vrouw op de achtergrond de retourvloot op de rede van Batavia, SK-A-2350.jpg', 'ภาพวาดพ่อค้าบริษัท VOC กับกองเรือที่ปัตตาเวีย ราว พ.ศ. 2193 (Rijksmuseum)', 1600],
  ['barge', 'File:Bangkok Royal Barge National Museum 1.jpg', 'เรือพระราชพิธี พิพิธภัณฑสถานแห่งชาติ เรือพระราชพิธี (ภาพปัจจุบัน)', 1400],
  ['barge2', 'File:Bangkok Royal Barge National Museum 4.jpg', 'หัวเรือพระที่นั่ง พิพิธภัณฑสถานแห่งชาติ เรือพระราชพิธี (ภาพปัจจุบัน)', 1400],
  ['plough', 'File:Royal Ploughing Ceremony, Bangkok, 1971 (7).jpg', 'พระราชพิธีจรดพระนังคัลแรกนาขวัญ พ.ศ. 2514', 1400],
  ['lacquer', 'File:Military Procession Soldiers Ayutthaya Cabinet Detail.png', 'รายละเอียดตู้พระธรรมลายรดน้ำสมัยอยุธยา ภาพกระบวนทหาร', 1600],
  ['samutkhoi', 'File:Samut Khoi 2.jpg', 'สมุดข่อย เอกสารโบราณของไทย (พิพิธภัณฑ์วัดคุ้งตะเภา)', 1400],
  ['samutkhoi2', 'File:Samut Khoi 5.jpg', 'นักเรียนศึกษาสมุดข่อย เอกสารที่ใช้บันทึกความรู้และวรรณกรรมไทย (พิพิธภัณฑ์วัดคุ้งตะเภา)', 1400],
  ['monks', 'File:Peace is every step in Temple 02.jpg', 'พระสงฆ์ไทยในปัจจุบัน', 4000],
  ['stjoseph', 'File:St Joseph\'s Church, Ayutthaya.jpg', 'โบสถ์นักบุญยอแซฟ อยุธยา (ภาพปัจจุบัน)', 1400],
  ['junk', 'File:17世紀唐船圖.jpg', 'ภาพวาดเรือสำเภาจีนสมัยพุทธศตวรรษที่ 22 โดยจิตรกรญี่ปุ่น', 1000],
  ['chintz', 'File:MET DP267935.jpg', 'ผ้าพิมพ์ลายจากชายฝั่งโคโรมันเดล อินเดีย ผลิตเพื่อตลาดสยาม (The Met)', 1400],
  ['farmers', 'File:Rice farmers Mae Wang Chiang Mai Province.jpg', 'ชาวนาไทยในปัจจุบัน (ภาพเปรียบเทียบวิถีเกษตร)', 1600],
  ['harvest', 'File:Wang Nuea district rice harvest.jpg', 'ทุ่งนาหลังฤดูเก็บเกี่ยว แหล่งงานหลักของไพร่และทาสในอดีต (ภาพปัจจุบัน)', 1600],
  ['phukhaothong', 'File:View of Ayutthaya from Wat Phu Khao Thong (45519133325).jpg', 'ทิวทัศน์ที่ราบลุ่มอยุธยา มองจากวัดภูเขาทอง (ภาพปัจจุบัน)', 1600]
];

const wait = ms => new Promise(r => setTimeout(r, ms));
async function api(title, width) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|Credit' +
    '&iiurlwidth=' + width + '&titles=' + encodeURIComponent(title);
  const r = await fetch(u, { headers: { 'User-Agent': UA } });
  const j = await r.json();
  const p = Object.values(j.query.pages)[0];
  if (!p.imageinfo) throw new Error('missing ' + title);
  return p.imageinfo[0];
}
const strip = s => (s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

(async () => {
  let credits = {};
  const credFile = path.join(OUT, 'credits.js');
  if (fs.existsSync(credFile)) {
    const txt = fs.readFileSync(credFile, 'utf8');
    credits = JSON.parse(txt.slice(txt.indexOf('AY.IMG = ') + 9).replace(/;\s*$/, ''));
  }
  for (const [key, title, caption, width] of LIST) {
    if (credits[key]) { credits[key].caption = caption; continue; }
    await wait(4000);
    for (let a = 0; a < 4; a++) {
      try {
        const ii = await api(title, width);
        const src = ii.thumburl || ii.url;
        const ext = (src.match(/\.(jpe?g|png)(?:$|\?)/i) || [, 'jpg'])[1].toLowerCase().replace('jpeg', 'jpg');
        const file = key + '.' + ext;
        const res = await fetch(src, { headers: { 'User-Agent': UA } });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const buf = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(path.join(OUT, file), buf);
        const m = ii.extmetadata || {};
        credits[key] = {
          src: 'assets/img/' + file, caption,
          title: title.replace(/^File:/, ''),
          author: strip((m.Artist || {}).value) || 'ไม่ระบุ',
          license: strip((m.LicenseShortName || {}).value),
          page: ii.descriptionurl
        };
        console.log('ok', key, Math.round(buf.length / 1024) + 'KB', credits[key].license);
        break;
      } catch (e) {
        console.log('retry', key, e.message);
        await wait(5000 * (a + 1));
      }
    }
    await wait(1500);
  }
  fs.writeFileSync(path.join(OUT, 'credits.js'),
    '/* สร้างอัตโนมัติ: ภาพจาก Wikimedia Commons พร้อมผู้สร้างและสัญญาอนุญาต */\nwindow.AY = window.AY || {};\nAY.IMG = ' + JSON.stringify(credits, null, 1) + ';\n');
  console.log('done', Object.keys(credits).length, '/', LIST.length);
})();
