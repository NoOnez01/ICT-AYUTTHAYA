/* =========================================================
   MEDIA — ภาพจริงจาก assets/img (ข้อมูลใน assets/img/credits.js)
   ถ้าไม่มีภาพหรือโหลดไม่ได้ จะใช้ภาพวาด SVG แทนโดยอัตโนมัติ
   ========================================================= */
(function (AY) {
  'use strict';
  var esc = function (s) { return AY.ui.esc(s); };
  var M = AY.media = {};

  M.has = function (k) { return !!(k && AY.IMG && AY.IMG[k]); };
  /** เลือกภาพแรกที่มีอยู่จากรายการ key */
  M.pick = function (keys) {
    keys = [].concat(keys || []);
    for (var i = 0; i < keys.length; i++) if (M.has(keys[i])) return keys[i];
    return null;
  };
  M.info = function (k) { return AY.IMG[k]; };
  M.short = function (s, n) { s = String(s || ''); n = n || 60; return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  M.credit = function (k) {
    var i = AY.IMG[k];
    return i ? 'ภาพ: ' + M.short(i.author) + (i.license ? ' · ' + i.license : '') + ' · Wikimedia Commons' : '';
  };

  /**
   * สร้าง <figure> ภาพจริง
   * opts: { cls, caption (true|false), fit ('cover'|'contain'), fallback (html เมื่อโหลดภาพไม่ได้), eager }
   * คืนค่า '' ถ้าไม่มีภาพในรายการ
   */
  M.photo = function (keys, opts) {
    opts = opts || {};
    var k = M.pick(keys);
    if (!k) return '';
    var i = AY.IMG[k];
    return '<figure class="photo ' + (opts.fit === 'contain' ? 'photo--contain ' : '') + (opts.cls || '') + '" data-img="' + k + '">' +
      '<img src="' + esc(i.src) + '" alt="' + esc(i.caption) + '" ' + (opts.eager ? '' : 'loading="lazy" ') + 'decoding="async" onerror="this.parentNode.classList.add(\'is-broken\')">' +
      (opts.fallback ? '<div class="photo__fallback">' + opts.fallback + '</div>' : '') +
      (opts.caption === false ? '' : '<figcaption class="photo__cap"><span>' + esc(i.caption) + '</span><small>' + esc(M.credit(k)) + '</small></figcaption>') +
      '</figure>';
  };
  /** ภาพจริงถ้ามี ไม่เช่นนั้นใช้ภาพวาด */
  M.or = function (keys, fallbackHtml, opts) {
    opts = opts || {};
    opts.fallback = fallbackHtml;
    return M.photo(keys, opts) || fallbackHtml;
  };
  /** สำหรับตำแหน่งในแผนที่ภาพ (MEDIA map) */
  M.slot = function (group, id) {
    var g = (AY.MEDIA || {})[group];
    return g ? g[id] : null;
  };
  /** รายการเครดิตทั้งหมด */
  M.all = function () {
    return Object.keys(AY.IMG || {}).map(function (k) { return Object.assign({ key: k }, AY.IMG[k]); });
  };
})(window.AY);
