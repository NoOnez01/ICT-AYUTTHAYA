/* =========================================================
   MODEL 3D — โมเดล 3 มิติที่สร้างด้วยโค้ด วาดบน canvas 2D
   ไม่ใช้ไลบรารีและไม่โหลดไฟล์ จึงเปิดแบบ file:// และออฟไลน์ได้
   แบบจำลองเชิงสันนิษฐาน สัดส่วนโดยประมาณ

   โครงสร้างฉาก: group = { c: จุดกลาง, faces: [...] } หรือ { c, layers: [[group], ...] }
   layer วาดตามลำดับ (ล่างขึ้นบน) ภายใน layer เรียงจากไกลมาใกล้
   ========================================================= */
(function (AY) {
  'use strict';

  /* ---------------- รูปทรงพื้นฐาน ---------------- */
  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function face(p, col, two) { return { p: p, col: rgb(col), two: !!two, decals: [] }; }
  function group(c, faces) { return { c: c, faces: faces }; }
  function stack(c, layers) { return { c: c, layers: layers }; }
  function cat() { return [].concat.apply([], arguments); }

  /** กล่อง (ปลายบนสอบได้ด้วย top) เรียงหน้า: +z, +x, -z, -x, บน */
  function box(x, y, z, hx, h, hz, col, top) {
    var t = top == null ? 1 : top, a = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    var lo = a.map(function (q) { return [x + q[0] * hx, y, z + q[1] * hz]; });
    var hi = a.map(function (q) { return [x + q[0] * hx * t, y + h, z + q[1] * hz * t]; });
    var f = [0, 1, 2, 3].map(function (i) { var j = (i + 1) % 4; return face([lo[i], lo[j], hi[j], hi[i]], col); });
    if (t > 0.01) f.push(face(hi, col));
    return f;
  }
  /** ผิวจากการหมุนเส้นขอบรอบแกนตั้ง profile = [[รัศมี, สูง, สี?], ...] */
  function lathe(x, z, profile, n, col, shape) {
    var f = [];
    function pt(r, y, j) { var a = j / n * Math.PI * 2, k = r * (shape ? shape(a) : 1); return [x + Math.cos(a) * k, y, z + Math.sin(a) * k]; }
    for (var i = 0; i < profile.length - 1; i++) for (var j = 0; j < n; j++) {
      var A = profile[i], B = profile[i + 1];
      f.push(face([pt(A[0], A[1], j), pt(B[0], B[1], j), pt(B[0], B[1], j + 1), pt(A[0], A[1], j + 1)], A[2] || col));
    }
    return f;
  }
  /** ลวดลายบนผิว: จุด [u,v] 0–1 บนหน้าสี่เหลี่ยม */
  function decal(f, uv, col) {
    var p = f.p;
    f.decals.push({ col: rgb(col), p: uv.map(function (q) {
      var u = q[0], v = q[1];
      return [0, 1, 2].map(function (k) { return (1 - v) * ((1 - u) * p[0][k] + u * p[1][k]) + v * ((1 - u) * p[3][k] + u * p[2][k]); });
    }) });
  }
  function rect(f, u, v, w, h, col) { decal(f, [[u, v], [u + w, v], [u + w, v + h], [u, v + h]], col); }
  /** ผังย่อมุม: กึ่งกลางระหว่างวงกลมกับสี่เหลี่ยม */
  function redent(a) { var m = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return 1 + (Math.min(m, 1.3) - 1) * 0.6; }

  /* ---------------- โมเดล ---------------- */
  var BRICK = '#B9825A', BRICK2 = '#A36E49', STUCCO = '#D8C7A6', GOLD = '#D0A545', RED = '#8E2F22', DARK = '#2A1710';

  function prangBody(x, y, z, s) {
    var p = [[0.62, 0], [0.62, 0.16], [0.54, 0.18], [0.54, 0.34], [0.47, 0.36], [0.47, 0.95], [0.53, 0.98], [0.53, 1.05]];
    for (var k = 0; k < 7; k++) {                // ชั้นรัดประคดลดหลั่น ทรงฝักข้าวโพด
      var r = 0.47 * Math.sqrt(1 - Math.pow(k / 7.6, 2)), yy = 1.07 + k * 0.23;
      p.push([r, yy, k % 2 ? BRICK2 : BRICK], [r * 0.985, yy + 0.17, STUCCO], [r * 0.9, yy + 0.2]);
    }
    p.push([0.12, 2.75], [0.03, 2.86, GOLD], [0.03, 3.1, GOLD], [0, 3.22, GOLD]);
    var f = lathe(x, z, p.map(function (q) { return [q[0] * s, y + q[1] * s, q[2]]; }), 24, BRICK, redent);
    return group([x, y + s, z], f);
  }
  function porch(x, z, y, s, rot) {              // มุขยื่นพร้อมหลังคาจั่ว
    var c = Math.cos(rot), n = Math.sin(rot);
    function R(p) { return [x + p[0] * c - p[2] * n, y + p[1], z + p[0] * n + p[2] * c]; }
    var w = 0.2 * s, d = 0.24 * s, h = 0.42 * s, r = 0.3 * s;
    function q(a, col) { return face(a.map(R), col); }
    var front = q([[d, 0, w], [d, 0, -w], [d, h, -w], [d, h, w]], STUCCO);
    rect(front, 0.3, 0, 0.4, 0.75, DARK);
    return group([x + c * d, y + h / 2, z + n * d], [front,
      q([[-d, 0, w], [d, 0, w], [d, h, w], [-d, h, w]], STUCCO), q([[d, 0, -w], [-d, 0, -w], [-d, h, -w], [d, h, -w]], STUCCO),
      q([[-d, h, w], [d, h, w], [d, h + r, 0], [-d, h + r, 0]], BRICK2), q([[d, h, -w], [-d, h, -w], [-d, h + r, 0], [d, h + r, 0]], BRICK2),
      q([[d, h, w], [d, h, -w], [d, h + r, 0]], STUCCO)]);
  }

  var MODELS = {
    prang: { scale: 0.68, mid: 1.25, build: function () {
      var meru = [];
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4, r = i % 2 ? 2.75 : 2.15, x = Math.cos(a) * r, z = Math.sin(a) * r;
        meru.push(stack([x, 0.5, z], [[group([x, 0.4, z], box(x, 0.14, z, 0.24, 0.5, 0.24, STUCCO))],
          [group([x, 0.9, z], cat(box(x, 0.64, z, 0.28, 0.16, 0.28, BRICK2, 0.75), box(x, 0.8, z, 0.19, 0.16, 0.19, BRICK2, 0.7), box(x, 0.96, z, 0.12, 0.5, 0.12, STUCCO, 0)))]]));
      }
      var center = stack([0, 1, 0], [
        [group([0, 0, 0], box(0, 0.14, 0, 1.4, 0.2, 1.4, BRICK2))], [group([0, 0, 0], box(0, 0.34, 0, 1.22, 0.22, 1.22, BRICK))],
        [group([0, 0, 0], box(0, 0.56, 0, 1.05, 0.14, 1.05, STUCCO))],
        [prangBody(0, 0.7, 0, 0.95), prangBody(0.8, 0.7, 0.8, 0.4), prangBody(-0.8, 0.7, 0.8, 0.4), prangBody(0.8, 0.7, -0.8, 0.4), prangBody(-0.8, 0.7, -0.8, 0.4)]
      ]);
      return stack([0, 0, 0], [[group([0, 0, 0], box(0, 0, 0, 2.35, 0.14, 2.35, '#A98B66'))], meru.concat(center)]);
    } },
    chedi: { scale: 0.92, mid: 1.25, build: function () {
      var p = [[1.0, 0.3], [1.0, 0.42], [0.92, 0.44], [0.92, 0.6], [0.82, 0.62], [0.84, 0.7], [0.82, 0.78], [0.76, 0.8], [0.78, 0.87], [0.76, 0.94], [0.7, 0.96],
        [0.68, 1.02], [0.6, 1.14], [0.55, 1.3], [0.52, 1.46], [0.47, 1.58], [0.36, 1.68], [0.22, 1.72]];
      var spire = [[0.13, 1.92]];
      for (var k = 0; k < 11; k++) { var r = 0.2 * (1 - k / 13); spire.push([r, 1.94 + k * 0.075], [r * 0.86, 1.99 + k * 0.075, BRICK2]); }
      spire.push([0.035, 2.76], [0.05, 2.85], [0, 3.1]);
      var body = stack([0, 1, 0], [[group([0, 1, 0], lathe(0, 0, p, 32, STUCCO))], [group([0, 1.8, 0], box(0, 1.72, 0, 0.21, 0.2, 0.21, BRICK))], [group([0, 2.3, 0], lathe(0, 0, spire, 20, STUCCO))]]);
      var porches = [0, 1, 2, 3].map(function (i) { var a = i * Math.PI / 2; return porch(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.3, 1.15, a); });
      return stack([0, 0, 0], [[group([0, 0, 0], box(0, 0, 0, 1.5, 0.16, 1.5, BRICK2))], [group([0, 0, 0], box(0, 0.16, 0, 1.32, 0.14, 1.32, BRICK))], porches.concat(body)]);
    } },
    cabinet: { scale: 1.25, mid: 1.1, build: function () {
      var legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (q) { var x = q[0] * 0.72, z = q[1] * 0.5; return group([x, 0.2, z], box(x, 0, z, 0.08, 0.42, 0.08, DARK, 1.25)); });
      var body = box(0, 0.42, 0, 0.86, 1.5, 0.62, '#1C0F0A', 0.92);
      body.slice(0, 4).forEach(function (f, i) {
        rect(f, 0.04, 0.03, 0.92, 0.02, GOLD); rect(f, 0.04, 0.95, 0.92, 0.02, GOLD); rect(f, 0.04, 0.03, 0.025, 0.94, GOLD); rect(f, 0.935, 0.03, 0.025, 0.94, GOLD);
        if (i % 2 === 0) rect(f, 0.494, 0.05, 0.012, 0.9, GOLD);
        for (var r = 0; r < 9; r++) for (var c = 0; c < 6; c++) {   // ลายพุ่มข้าวบิณฑ์แบบย่อ
          var u = 0.14 + c * 0.144, v = 0.12 + r * 0.095;
          if (r % 2) u += 0.02;
          decal(f, [[u, v - 0.036], [u + 0.042, v], [u, v + 0.044], [u - 0.042, v]], GOLD);
          decal(f, [[u, v - 0.016], [u + 0.018, v], [u, v + 0.02], [u - 0.018, v]], RED);
        }
      });
      return stack([0, 0, 0], [legs, [group([0, 1, 0], body)], [group([0, 2, 0], cat(box(0, 1.92, 0, 0.86, 0.09, 0.64, GOLD)))], [group([0, 2, 0], box(0, 2.01, 0, 0.8, 0.07, 0.58, RED))]]);
    } },
    book: { scale: 1.05, mid: 0.2, build: function (ink) { return samutKhoi('#E9DDBF', ink || '#3A2417', '#5A3A24'); } },
    bookblack: { scale: 1.05, mid: 0.2, build: function () { return samutKhoi('#2B2320', '#E2BE6A', '#7A2B20'); } },
    barge: { scale: 0.6, mid: 0.5, build: function () {
      var N = 26, hull = [], deck = [];
      function st(i) {
        var x = -3 + i * 6 / N, t = Math.abs(x) / 3, w = 0.4 * (1 - Math.pow(t, 3)) + 0.03, top = 0.36 + 0.5 * Math.pow(t, 4), dep = 0.36 * (1 - 0.55 * t * t);
        return [[x, top, -w], [x, top - dep * 0.6, -w * 0.85], [x, top - dep, 0], [x, top - dep * 0.6, w * 0.85], [x, top, w]];
      }
      for (var i = 0; i < N; i++) {
        var a = st(i), b = st(i + 1);
        for (var j = 0; j < 4; j++) {
          var f = face([a[j], b[j], b[j + 1], a[j + 1]], '#7A2B20', true);
          if (j === 0) rect(f, 0, 0, 1, 0.3, GOLD); if (j === 3) rect(f, 0, 0.7, 1, 0.3, GOLD);
          hull.push(f);
        }
        deck.push(face([[a[0][0], a[0][1] - 0.06, a[0][2]], [a[4][0], a[4][1] - 0.06, a[4][2]], [b[4][0], b[4][1] - 0.06, b[4][2]], [b[0][0], b[0][1] - 0.06, b[0][2]]], '#A9855A', true));
      }
      function neck(dir, tall) {                // โขนเรือและท้ายเรือ
        var fs = [], pts = [[3, 0.78], [3.3, 1.0], [3.42, 1.35], [3.35, 1.35 + 0.35 * tall], [3.5, 1.4 + 0.5 * tall], [3.75, 1.3 + 0.5 * tall]], wd = [0.07, 0.08, 0.08, 0.09, 0.1, 0.01];
        for (var k = 0; k < 5; k++) {
          var p = pts[k], q = pts[k + 1], h1 = 0.1, h2 = k === 4 ? 0.02 : 0.1;
          [1, -1].forEach(function (s) { fs.push(face([[p[0] * dir - h1, p[1], s * wd[k]], [p[0] * dir + h1, p[1], s * wd[k]], [q[0] * dir + h2, q[1], s * wd[k + 1]], [q[0] * dir - h2, q[1], s * wd[k + 1]]], GOLD, true)); });
          [1, -1].forEach(function (s) { fs.push(face([[p[0] * dir + s * h1, p[1], -wd[k]], [p[0] * dir + s * h1, p[1], wd[k]], [q[0] * dir + s * h2, q[1], wd[k + 1]], [q[0] * dir + s * h2, q[1], -wd[k + 1]]], '#B5862F', true)); });
        }
        return group([3.3 * dir, 1.2, 0], fs);
      }
      var top = [neck(1, 1), neck(-1, 0.6)];
      for (var r = 0; r < 14; r++) {
        var x = -2.2 + r * 0.34; if (Math.abs(x) < 0.5) continue;
        [1, -1].forEach(function (s) {
          top.push(group([x, 0.5, s * 0.2], cat(box(x, 0.34, s * 0.2, 0.07, 0.24, 0.07, '#B33A2A', 0.8), box(x, 0.58, s * 0.2, 0.05, 0.1, 0.05, '#C99B72'), box(x, 0.68, s * 0.2, 0.055, 0.08, 0.055, RED, 0.3))));
          top.push(group([x, 0.2, s * 0.62], [face([[x, 0.5, s * 0.28], [x + 0.03, 0.5, s * 0.28], [x + 0.09, -0.02, s * 0.95], [x - 0.03, -0.02, s * 0.95]], GOLD, true)]));
        });
      }
      var posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(function (q) { var px = q[0] * 0.32, pz = q[1] * 0.22; return group([px, 0.6, pz], box(px, 0.34, pz, 0.025, 0.6, 0.025, GOLD)); });
      top.push(stack([0, 0.8, 0], [posts, [group([0, 1, 0], box(0, 0.94, 0, 0.42, 0.18, 0.32, RED, 0.7))], [group([0, 1.2, 0], box(0, 1.12, 0, 0.3, 0.16, 0.23, GOLD, 0.65))], [group([0, 1.4, 0], box(0, 1.28, 0, 0.18, 0.14, 0.14, RED, 0.6))], [group([0, 1.6, 0], box(0, 1.42, 0, 0.08, 0.45, 0.08, GOLD, 0))]]));
      return stack([0, 0, 0], [[group([0, 0, 0], hull)], [group([0, 0, 0], deck)], top]);
    } }
  };
  function samutKhoi(paper, ink, cover) {        // สมุดพับแบบหีบเพลง
    var g = [], n = 10, w = 0.4, L = 1.15;
    for (var i = 0; i < n; i++) {
      var x0 = -n * w / 2 + i * w, up = i % 2 === 0, y0 = up ? 0.04 : 0.36, y1 = up ? 0.36 : 0.04;
      var f = face([[x0, y0, L], [x0 + w, y1, L], [x0 + w, y1, -L], [x0, y0, -L]], paper, true);
      for (var k = 0; k < 4; k++) {
        var v = 0.07;
        for (var s = 0; s < 9; s++) { var len = 0.05 + ((i * 7 + k * 5 + s * 3) % 5) * 0.012; rect(f, 0.16 + k * 0.2, v, 0.07, len, ink); v += len + 0.022; }
      }
      g.push(group([x0 + w / 2, 0.2, 0], [f]));
    }
    [-1, 1].forEach(function (d) { var x = d * (n * w / 2 + 0.22); g.push(group([x, 0.05, 0], box(x, 0, 0, 0.22, 0.07, L + 0.03, cover))); });
    return stack([0, 0, 0], [g]);
  }

  /* ---------------- ตัวแสดงผล ---------------- */
  var CAM = 9, LIGHT = [-0.42, 0.74, 0.53];
  function mount(canvas, id, onChange) {
    var m = MODELS[id], scene = m.build(), g = canvas.getContext('2d');
    var yaw = 0.6, pitch = 0.32, zoom = 1, auto = !AY.ui.reducedMotion(), raf = null, W = 0, H = 0, cy, sy, cp, sp, F;

    function T(p) {
      var y = p[1] - m.mid, x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy;
      return [x, y * cp - z * sp, y * sp + z * cp];
    }
    function P(q) { var k = F / (CAM - q[2]); return [W / 2 + q[0] * k, H / 2 - q[1] * k]; }
    function fill(pts, col, li) {
      g.fillStyle = g.strokeStyle = 'rgb(' + Math.round(col[0] * li) + ',' + Math.round(col[1] * li) + ',' + Math.round(col[2] * li) + ')';
      g.beginPath();
      pts.forEach(function (q, i) { var s = P(q); if (i) g.lineTo(s[0], s[1]); else g.moveTo(s[0], s[1]); });
      g.closePath(); g.fill(); g.stroke();
    }
    function paint(f) {
      var v = f.v, a = v[0], b = v[1], c = v[2];
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
      var nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1;
      var facing = -nx * a[0] - ny * a[1] + nz * (CAM - a[2]);
      if (facing < 0) { if (!f.two) return; l = -l; }
      var li = 0.5 + 0.56 * Math.max(0, (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / l);
      fill(v, f.col, Math.min(1.08, li));
      f.decals.forEach(function (d) { fill(d.p.map(T), d.col, Math.min(1.08, li + 0.1)); });
    }
    function draw(gr) {
      if (gr.faces) {
        gr.faces.forEach(function (f) { f.v = f.p.map(T); f.d = 0; f.v.forEach(function (q) { f.d += q[2] / f.v.length; }); });
        gr.faces.slice().sort(function (a, b) { return a.d - b.d; }).forEach(paint);
      } else gr.layers.forEach(function (layer) {
        layer.map(function (x) { return { x: x, d: T(x.c)[2] }; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (o) { draw(o.x); });
      });
    }
    function render() {
      if (!W) return;
      cy = Math.cos(yaw); sy = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
      F = Math.min(W / 5.6, H / 3.9) * CAM * 0.92 * m.scale * zoom;
      g.clearRect(0, 0, W, H); g.lineWidth = 0.7; g.lineJoin = 'round';
      draw(scene);
      if (onChange) onChange(api);
    }
    function resize() {
      var r = canvas.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height; canvas.width = W * d; canvas.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); render();
    }
    function loop() { if (!auto || !canvas.isConnected) { raf = null; return; } yaw += 0.007; render(); raf = requestAnimationFrame(loop); }
    var api = {
      auto: function (on) { auto = on; if (on && !raf) raf = requestAnimationFrame(loop); if (onChange) onChange(api); },
      isAuto: function () { return auto; },
      angle: function () { return ((Math.round(yaw * 180 / Math.PI) % 360) + 360) % 360; },
      turn: function (dx, dy) { auto = false; yaw += dx; pitch = AY.ui.clamp(pitch + dy, 0.04, 1.35); render(); },
      setAngle: function (deg) { auto = false; yaw = deg * Math.PI / 180; render(); },
      zoom: function (k) { zoom = AY.ui.clamp(zoom * k, 0.6, 4); render(); },
      reset: function () { yaw = 0.6; pitch = 0.32; zoom = 1; render(); },
      destroy: function () { auto = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); }
    };
    var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas); else resize();
    if (auto) raf = requestAnimationFrame(loop);
    return api;
  }

  AY.model3d = { has: function (id) { return !!MODELS[id]; }, mount: mount };
})(window.AY);
