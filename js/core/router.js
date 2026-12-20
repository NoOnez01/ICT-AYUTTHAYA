/* =========================================================
   ROUTER — Hash-based routing (ทำงานได้แม้เปิดไฟล์ตรงจากเครื่อง)
   รูปแบบ: #/explore , #/timeline?event=3
   ========================================================= */
(function (AY) {
  'use strict';

  AY.pages = AY.pages || {};
  var currentCleanup = null;
  var currentRoute = null;

  function parse() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('?');
    var name = parts[0] || 'home';
    var query = {};
    (parts[1] || '').split('&').forEach(function (kv) {
      if (!kv) return;
      var p = kv.split('=');
      query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
    });
    return { name: name, query: query };
  }

  function render() {
    var r = parse();
    var page = AY.pages[r.name];
    var view = document.getElementById('view');
    if (!page) { location.replace('#/home'); return; }

    if (currentCleanup) { try { currentCleanup(); } catch (e) { console.error(e); } currentCleanup = null; }
    AY.audio.stopSpeak();

    // ตรวจสอบการปลดล็อกบทเรียน
    var locked = AY.game && AY.game.isLocked(r.name);
    var sameRoute = currentRoute === r.name;
    currentRoute = r.name;

    view.classList.remove('is-entering');
    void view.offsetWidth;
    view.classList.add('is-entering');
    view.dataset.page = r.name;

    // สร้าง root ใหม่ทุกครั้ง เพื่อให้ event listener ของหน้าเดิมถูกทิ้งไปพร้อม element เดิม
    var root = document.createElement('div');
    root.className = 'page-root';
    view.innerHTML = '';
    view.appendChild(root);
    if (locked) {
      root.innerHTML = AY.pages._locked.render(r.name);
      currentCleanup = AY.pages._locked.mount(root, r.name) || null;
    } else {
      root.innerHTML = page.render(r.query);
      currentCleanup = (page.mount && page.mount(root, r.query)) || null;
    }
    if (!sameRoute) {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
      AY.audio.play('page');
    }
    document.title = (page.title ? page.title + ' · ' : '') + 'AYUTTHAYA – เปิดประตูสู่อาณาจักรอยุธยา';
    AY.bus.emit('route', r);
  }

  AY.router = {
    start: function () {
      window.addEventListener('hashchange', render);
      if (!location.hash) location.replace('#/home');
      render();
    },
    go: function (name, query) {
      var q = query ? '?' + Object.keys(query).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(query[k]); }).join('&') : '';
      var target = '#/' + name + q;
      if (location.hash === target) render(); else location.hash = target;
    },
    refresh: render,
    current: function () { return parse(); }
  };
})(window.AY);
