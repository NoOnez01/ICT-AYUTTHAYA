/* =========================================================
   MEDIA MAP — กำหนดว่าตำแหน่งใดใช้ภาพจริงภาพใด
   ใส่หลาย key ได้ ระบบจะใช้ภาพแรกที่มีอยู่ใน assets/img
   เปลี่ยนภาพได้ที่ไฟล์นี้ไฟล์เดียว (key ต้องตรงกับ AY.IMG ใน assets/img/credits.js)
   ========================================================= */
(function (AY) {
  'use strict';
  AY.MEDIA = {
    hero: ['hero'],
    homeMap: ['map_courtaulin', 'map_bellin'],
    exploreMap: ['map_bellin', 'map_courtaulin'],
    homeSpots: {
      politics: ['narai_audience', 'kosapan_embassy'], society: ['farmers'], economy: ['hero', 'market'],
      foreign: ['kosapan_embassy'], arts: ['chaiwat']
    },
    timeline: {
      t1: ['map_courtaulin'], t2: ['ratchaburana'], t3: ['sanphet2', 'sanphet'], t4: ['carrack', 'stjoseph'],
      t5: ['elephant_duel'], t6: ['redseal', 'japanese_village'], t7: ['kosapan_embassy'], t8: ['narai_palace', 'narai_audience'],
      t9: ['traiphum', 'monks'], t10: ['headless', 'headless2']
    },
    places: {
      palace: ['palace', 'sanphet', 'palace2', 'sanphet2'],
      chaiwat: ['chaiwat', 'chaiwat_prang', 'chaiwat_drone', 'chaiwat'],
      mahathat: ['mahathat2', 'mahathat', 'headless2', 'mahathat'],
      market: ['market', 'phukhaothong', 'samutkhoi', 'market'],
      port: ['pomphet', 'junk', 'japanese_village', 'pomphet']
    },
    kings: {
      k1: ['uthong', 'map_courtaulin'], k2: ['ratchaburana_prang', 'ratchaburana'], k3: ['sanphet2'], k4: ['sanphet', 'carrack'],
      k5: ['naresuan'], k6: ['voc'], k7: ['chaiwat_drone', 'chaiwat'], k8: ['narai_audience'], k9: ['barge'], k10: ['headless2', 'headless']
    },
    society: { king: ['narai_chaumont', 'narai_audience'], noble: ['kosapan'], phrai: ['farmers'], that: ['harvest'] },
    countries: {
      china: ['junk'], japan: ['redseal', 'japanese_village'], india: ['chintz'],
      portugal: ['carrack', 'stjoseph'], netherlands: ['voc', 'hero'], france: ['kosapan_embassy', 'narai_audience']
    },
    exhibits: {
      'e-prang': ['chaiwat_prang', 'chaiwat'], 'e-chedi': ['sanphet'], 'e-mongkhon': ['mongkhon', 'mongkhon_wihan'],
      'e-elephant': ['ratchaburana_prang2', 'ratchaburana_prang'], 'e-mural': ['mural'], 'e-lacquer': ['lacquer'],
      'e-oath': ['samutkhoi'], 'e-jinda': ['samutkhoi2'], 'e-barge': ['barge2', 'barge'], 'e-twelve': ['plough'],
      'e-buddhism': ['monks', 'sanphet2'], 'e-diversity': ['stjoseph']
    },
    evidence: {
      ev1: ['samutkhoi'], ev2: ['samutkhoi'], ev3: ['map_bellin'], ev4: ['river_map'], ev5: ['japanese_village'],
      ev6: ['pomphet'], ev7: ['narai_audience'], ev8: ['voc'], ev9: ['samutkhoi'], ev10: ['traiphum']
    },
    sim: { intro: ['palace'], war: ['elephant_battle'], revenue: ['hero'], foreigners: ['voc', 'carrack'], society: ['farmers'] },
    economy: ['farmers', 'market', 'junk']
  };
})(window.AY);
