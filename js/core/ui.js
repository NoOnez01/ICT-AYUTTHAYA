/* =========================================================
   UI helpers — toast, modal, utilities
   ========================================================= */
(function (AY) {
  'use strict';

  var ui = {};

  ui.esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  ui.$ = function (sel, root) { return (root || document).querySelector(sel); };
  ui.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  ui.reducedMotion = function () {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  };
  ui.num = function (n) { return Number(n || 0).toLocaleString('th-TH'); };
  ui.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /** ไอคอนเส้นแบบ inline SVG */
  var ICONS = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
    mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    left: '<path d="M15 5l-7 7 7 7"/>',
    right: '<path d="M9 5l7 7-7 7"/>',
    play: '<path d="M7 5l12 7-12 7z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    replay: '<path d="M4 12a8 8 0 108-8H8"/><path d="M8 1v6h6" transform="translate(-2 0)"/>',
    zoomin: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5M8 11h6M11 8v6"/>',
    zoomout: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5M8 11h6"/>',
    reset: '<path d="M4 4v6h6"/><path d="M20 12A8 8 0 006 6.3L4 10"/><path d="M20 20v-6h-6"/><path d="M4 12a8 8 0 0014 5.7l2-3.7"/>',
    rotate: '<path d="M21 12a9 9 0 11-3-6.7"/><path d="M21 3v6h-6"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    book: '<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z"/><path d="M4 19V5"/><path d="M8 7h7"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4"/><circle cx="12" cy="17" r=".6" fill="currentColor"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H4a3 3 0 003 4M16 6h4a3 3 0 01-3 4"/><path d="M12 13v4M8 21h8M9 17h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    send: '<path d="M3 11l18-8-8 18-2-8z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    ship: '<path d="M3 16l2 4h14l2-4z"/><path d="M12 3v13M12 4l6 9h-6M12 6L7 13h5"/>',
    scroll: '<path d="M7 4h11a2 2 0 012 2v1H9"/><path d="M7 4a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7"/><path d="M9 11h7M9 15h5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14a5 5 0 016 5"/>',
    crown: '<path d="M3 18l2-10 4.5 4L12 5l2.5 7L19 8l2 10z"/><path d="M3 21h18"/>',
    coins: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
    temple: '<path d="M12 2l1.5 4h-3z"/><path d="M8 9h8l1 4H7z"/><path d="M5 13h14v8H5z"/><path d="M10 21v-4h4v4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    brain: '<path d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 006 1V4.5A2.5 2.5 0 009 4z"/><path d="M15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-6 1"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
    compare: '<path d="M7 4v16M17 4v16"/><path d="M3 8h8M13 16h8"/>'
  };
  ui.iconPath = function (name) { return ICONS[name] || ''; };
  ui.icon = function (name, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>';
  };

  /* ------------------------- Toast ------------------------- */
  ui.toast = function (html, kind, ms) {
    var box = document.getElementById('toasts');
    var el = document.createElement('div');
    el.className = 'toast toast--' + (kind || 'info');
    el.innerHTML = html;
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('is-in'); });
    setTimeout(function () {
      el.classList.remove('is-in');
      setTimeout(function () { el.remove(); }, 400);
    }, ms || 2600);
  };

  /* ------------------------- Modal ------------------------- */
  var modalStack = [];
  ui.modal = function (opts) {
    var root = document.getElementById('modalRoot');
    var wrap = document.createElement('div');
    wrap.className = 'modal ' + (opts.size ? 'modal--' + opts.size : '') + ' ' + (opts.cls || '');
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', opts.title || 'หน้าต่างข้อมูล');
    wrap.innerHTML =
      '<div class="modal__scrim" data-close></div>' +
      '<div class="modal__panel">' +
        '<button class="modal__close iconbtn" data-close aria-label="ปิดหน้าต่าง">' + ui.icon('close') + '</button>' +
        (opts.title ? '<h2 class="modal__title">' + opts.title + '</h2>' : '') +
        '<div class="modal__body">' + (opts.html || '') + '</div>' +
      '</div>';
    root.appendChild(wrap);
    var lastFocus = document.activeElement;
    var cleanup = null;
    var api = {
      el: wrap,
      body: wrap.querySelector('.modal__body'),
      close: function () {
        if (!wrap.isConnected) return;
        wrap.classList.remove('is-open');
        if (cleanup) try { cleanup(); } catch (e) { /* ignore */ }
        if (opts.onClose) opts.onClose();
        modalStack = modalStack.filter(function (m) { return m !== api; });
        setTimeout(function () { wrap.remove(); }, 260);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
        document.body.classList.toggle('has-modal', modalStack.length > 0);
      }
    };
    wrap.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { AY.audio.play('tap'); api.close(); }
    });
    modalStack.push(api);
    document.body.classList.add('has-modal');
    requestAnimationFrame(function () {
      wrap.classList.add('is-open');
      var f = wrap.querySelector('.modal__panel');
      f.setAttribute('tabindex', '-1');
      f.focus({ preventScroll: true });
    });
    if (opts.onMount) cleanup = opts.onMount(api) || null;
    AY.audio.play('open');
    return api;
  };
  ui.closeTopModal = function () { var m = modalStack[modalStack.length - 1]; if (m) m.close(); return !!m; };
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalStack.length) { ui.closeTopModal(); }
  });

  ui.confirm = function (title, message, okLabel) {
    return new Promise(function (resolve) {
      var done = false;
      var m = ui.modal({
        title: title, size: 'sm',
        html: '<p>' + message + '</p><div class="btnrow btnrow--end">' +
          '<button class="btn btn--ghost" data-close>ยกเลิก</button>' +
          '<button class="btn btn--danger" data-ok>' + (okLabel || 'ยืนยัน') + '</button></div>',
        onClose: function () { if (!done) resolve(false); }
      });
      m.el.querySelector('[data-ok]').addEventListener('click', function () { done = true; resolve(true); m.close(); });
    });
  };

  /* -------------------- Confetti (กลีบดอกไม้ทอง) -------------------- */
  ui.confetti = function (durationMs) {
    if (ui.reducedMotion()) return;
    var c = document.createElement('canvas');
    c.className = 'confetti';
    document.body.appendChild(c);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
    size();
    var g = c.getContext('2d');
    var colors = ['#C9A24E', '#E6C77E', '#B05A3A', '#6E7B57', '#FBF7EE'];
    var parts = [];
    for (var i = 0; i < 140; i++) {
      parts.push({
        x: Math.random() * c.width, y: -Math.random() * c.height * 0.6,
        r: (6 + Math.random() * 8) * dpr, vy: (1.2 + Math.random() * 2.4) * dpr,
        vx: (Math.random() - 0.5) * 1.6 * dpr, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.12,
        col: colors[i % colors.length]
      });
    }
    var start = performance.now();
    function frame(now) {
      g.clearRect(0, 0, c.width, c.height);
      parts.forEach(function (p) {
        p.x += p.vx + Math.sin((now / 600) + p.r) * 0.6; p.y += p.vy; p.a += p.va;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a);
        g.fillStyle = p.col;
        g.beginPath(); // กลีบดอกรูปหยดน้ำ
        g.moveTo(0, -p.r); g.quadraticCurveTo(p.r * 0.7, 0, 0, p.r); g.quadraticCurveTo(-p.r * 0.7, 0, 0, -p.r);
        g.fill(); g.restore();
      });
      if (now - start < (durationMs || 4200)) requestAnimationFrame(frame);
      else c.remove();
    }
    requestAnimationFrame(frame);
  };

  /* ดาวน์โหลดไฟล์จาก Blob หรือ dataURL */
  ui.download = function (filename, blobOrUrl) {
    var url = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    if (typeof blobOrUrl !== 'string') setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  };

  /* ตัดคำภาษาไทยด้วย Intl.Segmenter (ถ้ามี) */
  ui.segmentWords = function (text) {
    if (window.Intl && Intl.Segmenter) {
      var seg = new Intl.Segmenter('th', { granularity: 'word' });
      return Array.from(seg.segment(text)).map(function (s) { return s.segment; });
    }
    return text.split(/(\s+)/);
  };

  AY.ui = ui;
})(window.AY);
