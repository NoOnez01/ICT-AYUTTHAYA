/* =========================================================
   ART — ภาพประกอบประวัติศาสตร์แบบ SVG (วาดด้วยโค้ด)
   ทุกภาพเป็นภาพวาดเชิงสันนิษฐานเพื่อการเรียนรู้ ไม่ใช่ภาพถ่ายจริง
   ========================================================= */
(function (AY) {
  'use strict';

  var uidN = 0;
  function uid() { return 'a' + (++uidN) + Math.random().toString(36).slice(2, 5); }
  function F(k, n) { return 'url(#' + n + k.u + ')'; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function rect(x, y, w, h, fill, extra) {
    return '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '" fill="' + fill + '" ' + (extra || '') + '/>';
  }
  function g(x, y, s, body, flip, extra) {
    return '<g transform="translate(' + r2(x) + ' ' + r2(y) + ') scale(' + r2(flip ? -s : s) + ' ' + r2(s) + ')" ' + (extra || '') + '>' + body + '</g>';
  }
  function split(id, a, b, at) {
    return '<linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="' + (at || 0.58) + '" stop-color="' + a + '"/><stop offset="' + (at || 0.58) + '" stop-color="' + b + '"/></linearGradient>';
  }
  function vgrad(id, stops) {
    return '<linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1">' + stops.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('') + '</linearGradient>';
  }

  /* ชุดสีมาตรฐานของภาพ (แสงจากซ้าย ด้านขวาเป็นเงา) */
  function defs(k) {
    var u = k.u;
    return '<defs>' +
      split('st' + u, '#EFE4CC', '#CDBA97') +       // ปูนฉาบ
      split('br' + u, '#B87650', '#8E5236') +       // อิฐ
      split('rn' + u, '#A27C5C', '#7C5B42') +       // ซากอิฐ (สภาพปัจจุบัน)
      split('gd' + u, '#E3C171', '#B08A3C') +       // ทอง
      split('rf' + u, '#BD6440', '#8F462C') +       // หลังคา
      split('gr' + u, '#7F8C63', '#5C6847') +       // เขียว
      split('wh' + u, '#F7F1E3', '#DCCFB4') +       // ขาว
      split('dk' + u, '#5A3A24', '#3B2416') +       // ไม้เข้ม
      split('bz' + u, '#7A5636', '#4E3420', 0.5) +  // สำริด
      '<radialGradient id="sun' + u + '"><stop offset="0" stop-color="#FFF4D6"/><stop offset=".35" stop-color="#F6D98F" stop-opacity=".9"/><stop offset="1" stop-color="#F0B868" stop-opacity="0"/></radialGradient>' +
      vgrad('dusk' + u, [[0, '#E9DFC8'], [0.45, '#EED39A'], [0.8, '#E3A56E'], [1, '#C97A50']]) +
      vgrad('day' + u, [[0, '#EFE6D2'], [0.7, '#F3E7C9'], [1, '#E7D2A6']]) +
      vgrad('night' + u, [[0, '#2A1610'], [0.6, '#5C2A1C'], [1, '#A2462A']]) +
      vgrad('water' + u, [[0, '#8FA79B'], [1, '#5E7B73']]) +
      vgrad('land' + u, [[0, '#8C9870'], [1, '#6B7752']]) +
      vgrad('fade' + u, [[0, '#000', 0], [1, '#000', 0.35]]) +
      '</defs>';
  }

  function svg(vb, body, opts) {
    opts = opts || {};
    return '<svg class="art ' + (opts.cls || '') + '" viewBox="' + vb + '" role="img" aria-label="' + AY.ui.esc(opts.label || 'ภาพประกอบ') +
      '" preserveAspectRatio="' + (opts.par || 'xMidYMid slice') + '" xmlns="http://www.w3.org/2000/svg">' + body + '</svg>';
  }

  /* ======================== PRIMITIVES ======================== */

  /** พระปรางค์ (มุมมองด้านหน้า) x = กึ่งกลาง, y = พื้น, h = ความสูง */
  function prang(k, x, y, h, o) {
    o = o || {};
    var ruin = o.ruin, w = h * 0.34, out = '', cy = y;
    var f = ruin ? F(k, 'rn') : F(k, o.brick ? 'br' : 'st');
    [[1.55, 0.06], [1.32, 0.055], [1.12, 0.05]].forEach(function (s) {
      var ww = w * s[0], hh = h * s[1]; cy -= hh; out += rect(x - ww / 2, cy, ww, hh, f);
    });
    var bw = w * 0.86, bh = h * 0.2; cy -= bh;
    out += rect(x - bw / 2, cy, bw, bh, f);
    out += '<path d="M' + r2(x - bw * 0.3) + ' ' + r2(cy) + 'v' + r2(bh) + 'M' + r2(x + bw * 0.3) + ' ' + r2(cy) + 'v' + r2(bh) + '" stroke="rgba(59,36,22,.28)" stroke-width="' + r2(h * 0.006) + '"/>';
    var nw = bw * 0.3, nh = bh * 0.72, ny = cy + bh;
    out += '<path d="M' + r2(x - nw / 2) + ' ' + r2(ny) + 'v' + r2(-nh * 0.62) + 'Q' + r2(x - nw / 2) + ' ' + r2(ny - nh) + ' ' + r2(x) + ' ' + r2(ny - nh) + 'Q' + r2(x + nw / 2) + ' ' + r2(ny - nh) + ' ' + r2(x + nw / 2) + ' ' + r2(ny - nh * 0.62) + 'V' + r2(ny) + 'Z" fill="#3B2416" opacity=".82"/>';
    out += rect(x - bw * 0.58, cy - h * 0.022, bw * 1.16, h * 0.022, f);
    cy -= h * 0.022;
    var total = 7, tiers = ruin ? 4 : total, th = h * 0.47 / total;
    for (var i = 0; i < tiers; i++) {
      var t = i / total, tw = w * 0.84 * (1 - t) + w * 0.16 * t;
      out += '<path d="M' + r2(x - tw / 2) + ' ' + r2(cy) + 'v' + r2(-th * 0.5) + 'Q' + r2(x - tw / 2) + ' ' + r2(cy - th) + ' ' + r2(x) + ' ' + r2(cy - th) + 'Q' + r2(x + tw / 2) + ' ' + r2(cy - th) + ' ' + r2(x + tw / 2) + ' ' + r2(cy - th * 0.5) + 'V' + r2(cy) + 'Z" fill="' + f + '"/>';
      // กลีบขนุน
      out += '<path d="M' + r2(x - tw / 2) + ' ' + r2(cy) + 'l' + r2(-tw * 0.13) + ' ' + r2(-th * 0.62) + 'l' + r2(tw * 0.17) + ' ' + r2(th * 0.12) + 'z" fill="' + f + '"/>';
      out += '<path d="M' + r2(x + tw / 2) + ' ' + r2(cy) + 'l' + r2(tw * 0.13) + ' ' + r2(-th * 0.62) + 'l' + r2(-tw * 0.17) + ' ' + r2(th * 0.12) + 'z" fill="' + f + '"/>';
      cy -= th * 0.86;
    }
    if (ruin) {
      var tw2 = w * 0.84 * (1 - tiers / total) + w * 0.16 * (tiers / total);
      out += '<path d="M' + r2(x - tw2 / 2) + ' ' + r2(cy + th * 0.3) + 'l' + r2(tw2 * 0.18) + ' ' + r2(-th * 0.8) + 'l' + r2(tw2 * 0.14) + ' ' + r2(th * 0.5) + 'l' + r2(tw2 * 0.2) + ' ' + r2(-th * 0.9) + 'l' + r2(tw2 * 0.16) + ' ' + r2(th * 0.7) + 'l' + r2(tw2 * 0.32) + ' ' + r2(th * 0.5) + 'z" fill="' + f + '"/>';
      out += tufts(x, cy + th * 0.2, w * 0.5, h * 0.03) + tufts(x - w * 0.5, y - h * 0.17, w * 0.4, h * 0.025) + tufts(x + w * 0.45, y - h * 0.3, w * 0.3, h * 0.02);
    } else {
      // นภศูล (ยอดแหลมรูปตรีศูลอย่างย่อ)
      var sc = o.spireColor || '#9C7A32', sw = r2(h * 0.008), t0 = cy - h * 0.06, tw3 = h * 0.014;
      out += '<path d="M' + r2(x) + ' ' + r2(cy) + 'V' + r2(cy - h * 0.12) + 'M' + r2(x - tw3) + ' ' + r2(t0 - h * 0.035) + 'Q' + r2(x - tw3) + ' ' + r2(t0) + ' ' + r2(x) + ' ' + r2(t0) + 'Q' + r2(x + tw3) + ' ' + r2(t0) + ' ' + r2(x + tw3) + ' ' + r2(t0 - h * 0.035) + '" stroke="' + sc + '" stroke-width="' + sw + '" fill="none" stroke-linecap="round"/>';
    }
    return out;
  }

  function tufts(x, y, w, h) {
    var s = '';
    for (var i = 0; i < 5; i++) {
      var px = x - w / 2 + (w / 4) * i;
      s += '<path d="M' + r2(px) + ' ' + r2(y) + 'q' + r2(h * 0.3) + ' ' + r2(-h) + ' ' + r2(h * 0.6) + ' ' + r2(-h * 1.3) + 'M' + r2(px) + ' ' + r2(y) + 'q' + r2(-h * 0.2) + ' ' + r2(-h * 0.8) + ' ' + r2(-h * 0.6) + ' ' + r2(-h) + '" stroke="#5C6847" stroke-width="' + r2(Math.max(1, h * 0.25)) + '" fill="none" stroke-linecap="round"/>';
    }
    return s;
  }

  /** เจดีย์ทรงระฆัง (ทรงลังกา) */
  function chedi(k, x, y, h, o) {
    o = o || {};
    var ruin = o.ruin, f = ruin ? F(k, 'rn') : F(k, o.fill || 'wh'), out = '', cy = y;
    [[0.62, 0.05], [0.54, 0.045], [0.47, 0.04]].forEach(function (s) {
      var ww = h * s[0], hh = h * s[1]; cy -= hh; out += rect(x - ww / 2, cy, ww, hh, f);
    });
    [[0.42, 0.03], [0.38, 0.028], [0.34, 0.026]].forEach(function (s) {
      var ww = h * s[0], hh = h * s[1]; cy -= hh; out += rect(x - ww / 2, cy, ww, hh, f, 'rx="' + r2(hh / 2) + '"');
    });
    var bw = h * 0.33, bh = h * 0.21;
    out += '<path d="M' + r2(x - bw / 2) + ' ' + r2(cy) + 'C' + r2(x - bw / 2) + ' ' + r2(cy - bh * 0.75) + ' ' + r2(x - bw * 0.24) + ' ' + r2(cy - bh) + ' ' + r2(x) + ' ' + r2(cy - bh) + 'C' + r2(x + bw * 0.24) + ' ' + r2(cy - bh) + ' ' + r2(x + bw / 2) + ' ' + r2(cy - bh * 0.75) + ' ' + r2(x + bw / 2) + ' ' + r2(cy) + 'Z" fill="' + f + '"/>';
    cy -= bh;
    var hw = h * 0.12, hh2 = h * 0.05; cy -= hh2;
    out += rect(x - hw / 2, cy, hw, hh2, f) + rect(x - hw * 0.62, cy - h * 0.012, hw * 1.24, h * 0.012, f);
    cy -= h * 0.012;
    var n = ruin ? 3 : 10, rh = h * 0.27 / 10;
    for (var i = 0; i < n; i++) {
      var rw = h * 0.07 * (1 - i / 10) + h * 0.016;
      out += rect(x - rw / 2, cy - rh, rw, rh * 0.9, f, 'rx="' + r2(rh * 0.4) + '"');
      cy -= rh;
    }
    if (ruin) {
      out += '<path d="M' + r2(x - h * 0.03) + ' ' + r2(cy + rh) + 'l' + r2(h * 0.02) + ' ' + r2(-h * 0.03) + 'l' + r2(h * 0.015) + ' ' + r2(h * 0.02) + 'l' + r2(h * 0.025) + ' ' + r2(h * 0.01) + 'z" fill="' + f + '"/>';
      out += tufts(x, y - h * 0.24, h * 0.2, h * 0.025) + tufts(x + h * 0.08, cy + rh * 3, h * 0.06, h * 0.02);
      out += '<path d="M' + r2(x - bw * 0.2) + ' ' + r2(y - h * 0.3) + 'l' + r2(h * 0.02) + ' ' + r2(h * 0.04) + 'l' + r2(-h * 0.01) + ' ' + r2(h * 0.05) + '" stroke="#5A3A24" stroke-width="' + r2(h * 0.004) + '" fill="none"/>';
    } else {
      out += '<path d="M' + r2(x - h * 0.01) + ' ' + r2(cy) + 'L' + r2(x) + ' ' + r2(cy - h * 0.13) + 'L' + r2(x + h * 0.01) + ' ' + r2(cy) + 'Z" fill="' + F(k, 'gd') + '"/>';
      out += '<circle cx="' + r2(x) + '" cy="' + r2(cy - h * 0.135) + '" r="' + r2(h * 0.008) + '" fill="#E6C77E"/>';
    }
    return out;
  }

  /** อาคารทรงไทย มุมมองหน้าบัน หลังคาซ้อนชั้น ช่อฟ้า ใบระกา */
  function hall(k, x, y, w, h, o) {
    o = o || {};
    var out = '', baseH = h * 0.08, wallH = h * 0.3, wy = y - baseH - wallH;
    out += '<path d="M' + r2(x - w * 0.52) + ' ' + r2(y) + 'L' + r2(x - w * 0.5) + ' ' + r2(y - baseH) + 'Q' + r2(x) + ' ' + r2(y - baseH * 0.55) + ' ' + r2(x + w * 0.5) + ' ' + r2(y - baseH) + 'L' + r2(x + w * 0.52) + ' ' + r2(y) + 'Z" fill="' + F(k, 'st') + '"/>';
    out += rect(x - w * 0.4, wy, w * 0.8, wallH + baseH * 0.4, F(k, 'wh'));
    for (var i = 0; i <= 6; i++) {
      var cx = x - w * 0.37 + i * (w * 0.74 / 6);
      out += rect(cx - w * 0.011, wy, w * 0.022, wallH, 'rgba(120,90,60,.25)');
    }
    if (o.windows !== false) {
      [-0.24, 0.24].forEach(function (d) {
        out += '<path d="M' + r2(x + d * w - w * 0.03) + ' ' + r2(wy + wallH * 0.75) + 'v' + r2(-wallH * 0.38) + 'l' + r2(w * 0.03) + ' ' + r2(-wallH * 0.12) + 'l' + r2(w * 0.03) + ' ' + r2(wallH * 0.12) + 'v' + r2(wallH * 0.38) + 'z" fill="#4A3020"/>';
      });
    }
    out += '<path d="M' + r2(x - w * 0.065) + ' ' + r2(wy + wallH + baseH * 0.2) + 'v' + r2(-wallH * 0.66) + 'l' + r2(w * 0.065) + ' ' + r2(-wallH * 0.18) + 'l' + r2(w * 0.065) + ' ' + r2(wallH * 0.18) + 'v' + r2(wallH * 0.66) + 'z" fill="#4A3020" stroke="#C9A24E" stroke-width="' + r2(w * 0.006) + '"/>';
    var roofF = o.roof || F(k, 'rf');
    var trim = o.trim || '#6E7B57';
    var tiers = o.tiers || 2;
    for (var t = tiers; t >= 1; t--) {
      var bw = w * (0.62 + 0.24 * t), tw = w * (0.3 + 0.12 * t), yb = wy + h * (0.04 - 0.06 * (t - 1)), yt = wy - h * (0.12 + 0.09 * (t - 1));
      out += '<path d="M' + r2(x - bw / 2) + ' ' + r2(yb) + 'L' + r2(x - tw / 2) + ' ' + r2(yt) + 'H' + r2(x + tw / 2) + 'L' + r2(x + bw / 2) + ' ' + r2(yb) + 'Z" fill="' + roofF + '" stroke="' + trim + '" stroke-width="' + r2(w * 0.012) + '" stroke-linejoin="round"/>';
    }
    var gb = wy - h * 0.08, gw = w * 0.31, ap = wy - h * (0.62 + (tiers - 2) * 0.05);
    out += '<path d="M' + r2(x - gw) + ' ' + r2(gb) + 'L' + r2(x) + ' ' + r2(ap) + 'L' + r2(x + gw) + ' ' + r2(gb) + 'Z" fill="' + F(k, 'gd') + '"/>';
    out += '<path d="M' + r2(x - gw * 0.55) + ' ' + r2(gb - h * 0.03) + 'Q' + r2(x) + ' ' + r2(gb - h * 0.25) + ' ' + r2(x + gw * 0.55) + ' ' + r2(gb - h * 0.03) + 'M' + r2(x - gw * 0.3) + ' ' + r2(gb - h * 0.06) + 'Q' + r2(x) + ' ' + r2(gb - h * 0.17) + ' ' + r2(x + gw * 0.3) + ' ' + r2(gb - h * 0.06) + '" stroke="#9C7A32" stroke-width="' + r2(w * 0.006) + '" fill="none"/>';
    out += '<circle cx="' + r2(x) + '" cy="' + r2(gb - h * 0.1) + '" r="' + r2(w * 0.03) + '" fill="none" stroke="#9C7A32" stroke-width="' + r2(w * 0.006) + '"/>';
    var bandW = w * 0.035;
    out += '<path d="M' + r2(x - gw - bandW) + ' ' + r2(gb + bandW * 0.4) + 'L' + r2(x) + ' ' + r2(ap - bandW) + 'L' + r2(x + gw + bandW) + ' ' + r2(gb + bandW * 0.4) + '" stroke="' + trim + '" stroke-width="' + r2(bandW) + '" fill="none" stroke-linejoin="round"/>';
    // ใบระกา
    for (var j = 1; j < 7; j++) {
      var tt = j / 7;
      [-1, 1].forEach(function (sd) {
        var px = x + sd * gw * (1 - tt) + sd * bandW * 0.3, py = gb + (ap - gb) * tt;
        out += '<path d="M' + r2(px) + ' ' + r2(py) + 'l' + r2(sd * w * 0.018) + ' ' + r2(-w * 0.022) + '" stroke="#C9A24E" stroke-width="' + r2(w * 0.007) + '" stroke-linecap="round"/>';
      });
    }
    // ช่อฟ้า
    out += '<path d="M' + r2(x) + ' ' + r2(ap - bandW) + 'c' + r2(w * 0.012) + ' ' + r2(-h * 0.05) + ' ' + r2(w * 0.05) + ' ' + r2(-h * 0.05) + ' ' + r2(w * 0.04) + ' ' + r2(-h * 0.1) + '" stroke="#C9A24E" stroke-width="' + r2(w * 0.012) + '" fill="none" stroke-linecap="round"/>';
    // หางหงส์
    [-1, 1].forEach(function (sd) {
      var hx = x + sd * (gw + bandW), hy = gb + bandW * 0.4;
      out += '<path d="M' + r2(hx) + ' ' + r2(hy) + 'c' + r2(sd * w * 0.02) + ' ' + r2(-h * 0.01) + ' ' + r2(sd * w * 0.03) + ' ' + r2(-h * 0.04) + ' ' + r2(sd * w * 0.02) + ' ' + r2(-h * 0.06) + '" stroke="#C9A24E" stroke-width="' + r2(w * 0.01) + '" fill="none" stroke-linecap="round"/>';
    });
    if (o.spire) {
      var sy = ap + h * 0.06, sh = h * 0.7, n = 6;
      for (var s = 0; s < n; s++) {
        var sw = w * 0.2 * (1 - s / n) + w * 0.03, syb = sy - sh * 0.6 * (s / n), syt = syb - sh * 0.12;
        out += '<path d="M' + r2(x - sw / 2) + ' ' + r2(syb) + 'L' + r2(x - sw * 0.3) + ' ' + r2(syt) + 'H' + r2(x + sw * 0.3) + 'L' + r2(x + sw / 2) + ' ' + r2(syb) + 'Z" fill="' + roofF + '" stroke="' + trim + '" stroke-width="' + r2(w * 0.008) + '"/>';
      }
      var topY = sy - sh * 0.6 - sh * 0.12;
      out += '<path d="M' + r2(x - w * 0.02) + ' ' + r2(topY + sh * 0.02) + 'L' + r2(x) + ' ' + r2(topY - sh * 0.3) + 'L' + r2(x + w * 0.02) + ' ' + r2(topY + sh * 0.02) + 'Z" fill="' + F(k, 'gd') + '"/>';
    }
    return out;
  }

  /* ----- unit-size sprites (ใช้กับ g(x,y,scale)) ----- */
  function junkU(sail) {
    sail = sail || '#D9C49A';
    var s = '';
    s += '<path d="M-.5,-.1 Q-.46,.06 -.3,.08 L.32,.08 Q.48,.05 .53,-.13 L.4,-.1 L-.38,-.07 Q-.46,-.12 -.5,-.2 Z" fill="#5A3A24"/>';
    s += '<path d="M-.47,-.04 L.46,-.06" stroke="#B05A3A" stroke-width=".022"/>';
    s += '<rect x="-.52" y="-.27" width=".18" height=".09" fill="#6B4630"/>';
    s += '<path d="M-.1,-.07V-.66M.17,-.08V-.52M.41,-.1V-.32" stroke="#3B2416" stroke-width=".013"/>';
    [[-.25, .03, -.1, -.64, -.13], [.04, .29, .17, -.5, -.1], [.33, .47, .41, -.3, -.11]].forEach(function (m) {
      s += '<path d="M' + m[0] + ',' + m[4] + ' L' + m[1] + ',' + m[4] + ' L' + (m[1] + 0.01) + ',' + (m[3] + 0.05) + ' Q' + m[2] + ',' + (m[3] - 0.04) + ' ' + (m[0] - 0.01) + ',' + (m[3] + 0.02) + ' Z" fill="' + sail + '"/>';
      for (var i = 1; i < 5; i++) {
        var yy = m[4] + (m[3] - m[4]) * i / 5;
        s += '<path d="M' + m[0] + ',' + r2(yy) + ' L' + m[1] + ',' + r2(yy) + '" stroke="#8A6A4A" stroke-width=".007"/>';
      }
    });
    s += '<circle cx=".44" cy="-.085" r=".02" fill="#FBF7EE"/><circle cx=".445" cy="-.085" r=".009" fill="#22140D"/>';
    s += '<path d="M-.1,-.66 l.09,.025 -.09,.025z" fill="#B05A3A"/>';
    return s;
  }
  function galleonU(flag) {
    var s = '';
    s += '<path d="M-.52,-.16 L-.45,.06 L.34,.06 Q.5,0 .55,-.11 L.38,-.09 L-.3,-.1 L-.33,-.21 Z" fill="#4A3020"/>';
    s += '<rect x="-.52" y="-.31" width=".22" height=".13" fill="#5A3A24"/><path d="M-.5,-.08 L.42,-.08" stroke="#C9A24E" stroke-width=".015"/>';
    for (var i = 0; i < 6; i++) s += '<rect x="' + (-0.3 + i * 0.12) + '" y="-.06" width=".035" height=".03" fill="#22140D"/>';
    s += '<path d="M.5,-.1 L.72,-.22" stroke="#3B2416" stroke-width=".012"/>';
    [[-.2, -.78], [.07, -.86], [.32, -.62]].forEach(function (m) {
      s += '<path d="M' + m[0] + ',-.1 V' + m[1] + '" stroke="#3B2416" stroke-width=".014"/>';
      var tops = [m[1] + 0.06, m[1] + 0.3];
      tops.forEach(function (ty, j) {
        var ww = j ? 0.14 : 0.11, hh = j ? 0.2 : 0.17;
        s += '<path d="M' + r2(m[0] - ww) + ',' + r2(ty) + ' Q' + m[0] + ',' + r2(ty + 0.02) + ' ' + r2(m[0] + ww) + ',' + r2(ty) + ' L' + r2(m[0] + ww + 0.01) + ',' + r2(ty + hh) + ' Q' + m[0] + ',' + r2(ty + hh + 0.05) + ' ' + r2(m[0] - ww - 0.01) + ',' + r2(ty + hh) + ' Z" fill="#F4ECDA" stroke="#CDBA97" stroke-width=".006"/>';
      });
    });
    s += '<path d="M-.5,-.31 V-.5" stroke="#3B2416" stroke-width=".01"/><rect x="-.5" y="-.5" width=".13" height=".08" fill="' + (flag || '#B05A3A') + '"/>';
    return s;
  }
  function boatU() {
    return '<path d="M-.5,-.04 Q0,.12 .5,-.06 Q0,.02 -.5,-.04Z" fill="#4A3020"/>' +
      '<path d="M.12,-.03 L.1,-.24" stroke="#C8956A" stroke-width=".05" stroke-linecap="round"/>' +
      '<path d="M.0,-.24 L.11,-.34 L.22,-.24Z" fill="#C9A24E"/>' +
      '<path d="M.12,-.15 L.42,.08" stroke="#3B2416" stroke-width=".018"/>' +
      '<rect x="-.36" y="-.12" width=".24" height=".08" rx=".02" fill="#B05A3A"/><rect x="-.3" y="-.18" width=".12" height=".06" rx=".02" fill="#6E7B57"/>';
  }
  function palmU() {
    var s = '<path d="M0,0 Q.03,-.4 .02,-.8" stroke="#4A3020" stroke-width=".028" fill="none"/>';
    for (var i = 0; i < 16; i++) {
      var a = (i / 16) * Math.PI * 2, l = 0.17 + (i % 3) * 0.02, cx = 0.02, cy = -0.82;
      var ex = cx + Math.cos(a) * l, ey = cy + Math.sin(a) * l * 0.8;
      var px = Math.cos(a + Math.PI / 2) * 0.016, py = Math.sin(a + Math.PI / 2) * 0.016;
      s += '<path d="M' + r2(cx + px) + ',' + r2(cy + py) + ' L' + r2(ex) + ',' + r2(ey) + ' L' + r2(cx - px) + ',' + r2(cy - py) + 'Z" fill="' + (i % 2 ? '#4E5A3D' : '#5C6847') + '"/>';
    }
    return s + '<circle cx=".02" cy="-.79" r=".035" fill="#3B2416"/>';
  }
  function treeU(c) {
    c = c || '#6E7B57';
    return '<rect x="-.03" y="-.4" width=".06" height=".4" fill="#4A3020"/>' +
      '<circle cx="-.18" cy="-.52" r=".24" fill="' + c + '"/><circle cx=".17" cy="-.56" r=".26" fill="' + c + '"/>' +
      '<circle cx="0" cy="-.78" r=".26" fill="' + c + '"/><circle cx="-.06" cy="-.82" r=".12" fill="rgba(255,255,255,.12)"/>' +
      '<circle cx=".2" cy="-.5" r=".16" fill="rgba(0,0,0,.12)"/>';
  }
  function houseU() {
    return '<path d="M-.32,0 V-.32 M-.1,0 V-.32 M.1,0 V-.32 M.32,0 V-.32" stroke="#4A3020" stroke-width=".035"/>' +
      '<rect x="-.38" y="-.36" width=".76" height=".05" fill="#5A3A24"/>' +
      '<rect x="-.34" y="-.62" width=".68" height=".27" fill="#9C7552"/>' +
      '<path d="M-.34,-.62 V-.36 M-.17,-.62 V-.36 M0,-.62 V-.36 M.17,-.62 V-.36" stroke="#7A583C" stroke-width=".012"/>' +
      '<rect x="-.07" y="-.56" width=".14" height=".2" fill="#3B2416"/>' +
      '<path d="M-.5,-.58 L-.28,-1 H.28 L.5,-.58Z" fill="#A88A5C"/>' +
      '<path d="M-.28,-1 q-.04,-.05 -.01,-.09 M.28,-1 q.04,-.05 .01,-.09" stroke="#5A3A24" stroke-width=".03" fill="none"/>';
  }
  function elephantU(c, howdah) {
    c = c || '#6B5B4E';
    var s = '<ellipse cx="0" cy="-.47" rx=".33" ry=".23" fill="' + c + '"/>' +
      '<rect x="-.27" y="-.38" width=".1" height=".38" rx=".04" fill="' + c + '"/><rect x="-.08" y="-.38" width=".1" height=".38" rx=".04" fill="' + c + '"/>' +
      '<rect x=".1" y="-.38" width=".1" height=".38" rx=".04" fill="' + c + '"/><rect x="-.34" y="-.4" width=".09" height=".36" rx=".04" fill="' + c + '"/>' +
      '<circle cx=".32" cy="-.58" r=".16" fill="' + c + '"/>' +
      '<path d="M.43,-.52 Q.53,-.32 .47,-.08 L.41,-.09 Q.45,-.3 .37,-.46Z" fill="' + c + '"/>' +
      '<ellipse cx=".24" cy="-.56" rx=".09" ry=".13" fill="rgba(0,0,0,.18)"/>' +
      '<path d="M.38,-.46 q.08,.04 .12,-.02" stroke="#FBF7EE" stroke-width=".025" fill="none" stroke-linecap="round"/>' +
      '<path d="M-.33,-.5 q-.08,.08 -.06,.2" stroke="' + c + '" stroke-width=".025" fill="none"/>';
    if (howdah) {
      s += '<path d="M-.18,-.68 h.34 l-.02,-.12 h-.3z" fill="#C9A24E"/><path d="M-.12,-.8 L-.01,-.98 L.1,-.8z" fill="#B05A3A"/>' +
        '<rect x="-.2" y="-.7" width=".38" height=".06" fill="#B05A3A"/>';
    }
    return s;
  }
  function figureU(kind) {
    var skin = '#C8956A', s = '';
    switch (kind) {
      case 'phrai':
        s += '<path d="M-.05,-.3 L-.07,0 M.05,-.3 L.07,0" stroke="' + skin + '" stroke-width=".05" stroke-linecap="round"/>';
        s += '<path d="M-.13,-.52 H.13 L.12,-.3 H-.12Z" fill="#6E7B57"/>';
        s += '<path d="M-.12,-.78 H.12 L.1,-.5 H-.1Z" fill="' + skin + '"/>';
        s += '<circle cx="0" cy="-.86" r=".075" fill="' + skin + '"/>';
        s += '<path d="M-.19,-.88 L0,-1.02 L.19,-.88Z" fill="#C9A24E"/>';
        s += '<path d="M-.12,-.74 L-.26,-.95" stroke="#4A3020" stroke-width=".025"/><path d="M-.3,-.98 h.1" stroke="#7A583C" stroke-width=".04"/>';
        break;
      case 'noble':
        s += '<path d="M-.16,-.74 Q-.2,-.3 -.18,0 H.18 Q.2,-.3 .16,-.74Z" fill="#F1E7D2"/>';
        s += '<path d="M-.16,-.74 L0,-.6 L.16,-.74" stroke="#C9A24E" stroke-width=".03" fill="none"/>';
        s += '<path d="M-.17,-.2 H.17" stroke="#B05A3A" stroke-width=".04"/>';
        s += '<circle cx="0" cy="-.82" r=".075" fill="' + skin + '"/>';
        s += '<path d="M-.075,-.86 L0,-1.2 L.075,-.86Z" fill="#FBF7EE" stroke="#CDBA97" stroke-width=".008"/><path d="M-.07,-.88 H.07" stroke="#C9A24E" stroke-width=".02"/>';
        break;
      case 'monk':
        s += '<path d="M-.15,-.74 Q-.2,-.3 -.16,0 H.16 Q.19,-.3 .15,-.74Z" fill="#C77A2E"/>';
        s += '<path d="M-.15,-.74 Q.05,-.5 .16,-.2" stroke="#A35E20" stroke-width=".03" fill="none"/>';
        s += '<ellipse cx=".02" cy="-.46" rx=".08" ry=".05" fill="#2B1A12"/>';
        s += '<circle cx="0" cy="-.82" r=".075" fill="' + skin + '"/>';
        break;
      case 'that':
        s += '<path d="M-.05,-.3 L-.07,0 M.05,-.3 L.07,0" stroke="' + skin + '" stroke-width=".05" stroke-linecap="round"/>';
        s += '<path d="M-.12,-.5 H.12 L.11,-.3 H-.11Z" fill="#8A6A4A"/>';
        s += '<path d="M-.11,-.76 H.11 L.1,-.5 H-.1Z" fill="' + skin + '"/>';
        s += '<circle cx="0" cy="-.84" r=".075" fill="' + skin + '"/>';
        s += '<path d="M-.36,-.76 H.36" stroke="#5A3A24" stroke-width=".03"/>';
        s += '<path d="M-.33,-.76 V-.6 M.33,-.76 V-.6" stroke="#5A3A24" stroke-width=".01"/>';
        s += '<ellipse cx="-.33" cy="-.52" rx=".08" ry=".09" fill="#9B5A3C"/><ellipse cx=".33" cy="-.52" rx=".08" ry=".09" fill="#9B5A3C"/>';
        break;
      case 'soldier':
        s += '<path d="M-.05,-.3 L-.07,0 M.05,-.3 L.07,0" stroke="' + skin + '" stroke-width=".05" stroke-linecap="round"/>';
        s += '<path d="M-.13,-.52 H.13 L.12,-.3 H-.12Z" fill="#B05A3A"/>';
        s += '<path d="M-.12,-.78 H.12 L.1,-.5 H-.1Z" fill="#8A4129"/>';
        s += '<circle cx="0" cy="-.86" r=".075" fill="' + skin + '"/>';
        s += '<path d="M-.07,-.9 Q0,-1 .07,-.9Z" fill="#C9A24E"/>';
        s += '<path d="M.2,-1.1 V0" stroke="#4A3020" stroke-width=".025"/><path d="M.2,-1.1 l-.03,.08 h.06z" fill="#B0A090"/>';
        break;
    }
    return s;
  }

  /* ======================== SCENES ======================== */
  function sky(k, preset, W, H) {
    var p = preset || 'dusk';
    var s = rect(0, 0, W, H, F(k, p));
    if (p === 'dusk' || p === 'day') {
      s += '<circle cx="' + W * 0.66 + '" cy="' + H * 0.52 + '" r="' + H * 0.38 + '" fill="' + F(k, 'sun') + '"/>';
      s += '<circle cx="' + W * 0.66 + '" cy="' + H * 0.52 + '" r="' + H * 0.07 + '" fill="#FFF3D3" opacity=".9"/>';
      s += '<g fill="#FBF7EE" opacity=".5"><ellipse cx="' + W * 0.2 + '" cy="' + H * 0.18 + '" rx="' + W * 0.12 + '" ry="' + H * 0.025 + '"/><ellipse cx="' + W * 0.28 + '" cy="' + H * 0.22 + '" rx="' + W * 0.08 + '" ry="' + H * 0.018 + '"/><ellipse cx="' + W * 0.82 + '" cy="' + H * 0.14 + '" rx="' + W * 0.1 + '" ry="' + H * 0.02 + '"/></g>';
    }
    return s;
  }
  function treeline(y, W, color, amp) {
    var d = 'M0 ' + y, x = 0, a = amp || 14;
    while (x < W) { var w = 18 + ((x * 7) % 23); d += ' q' + w / 2 + ' ' + (-a - ((x * 13) % 9)) + ' ' + w + ' 0'; x += w; }
    d += ' V' + (y + 400) + ' H0Z';
    return '<path d="' + d + '" fill="' + color + '"/>';
  }
  function water(k, y, W, H) {
    var s = rect(0, y, W, H - y, F(k, 'water'));
    for (var i = 0; i < 9; i++) {
      var yy = y + 10 + i * ((H - y) / 9), xx = (i * 137) % W;
      s += '<path class="shimmer" style="animation-delay:' + (i * 0.4) + 's" d="M' + xx + ' ' + yy + ' h' + (40 + (i % 3) * 30) + '" stroke="#E6C77E" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>';
    }
    return s;
  }
  function birds(W, H) {
    return '<g class="birds" fill="none" stroke="#3B2416" stroke-width="2" stroke-linecap="round">' +
      '<path d="M' + W * 0.3 + ' ' + H * 0.25 + ' q6 -6 12 0 q6 -6 12 0"/>' +
      '<path d="M' + W * 0.35 + ' ' + H * 0.2 + ' q5 -5 10 0 q5 -5 10 0"/>' +
      '<path d="M' + W * 0.4 + ' ' + H * 0.27 + ' q4 -4 8 0 q4 -4 8 0"/></g>';
  }

  var SCENES = {};
  var W = 800, H = 450;

  SCENES.founding = function (k) {
    return sky(k, 'dusk', W, H) + treeline(300, W, '#9AA67F', 10) +
      rect(0, 300, W, 50, F(k, 'land')) + water(k, 340, W, H) +
      hall(k, 400, 318, 220, 230, { tiers: 2 }) +
      g(180, 320, 70, houseU()) + g(610, 322, 64, houseU()) + g(690, 318, 56, houseU()) +
      g(90, 330, 120, palmU()) + g(740, 335, 130, palmU()) +
      g(280, 330, 46, figureU('phrai')) + g(520, 330, 46, figureU('phrai'), true) +
      g(300, 400, 90, boatU()) + g(560, 420, 80, boatU(), true) + birds(W, H);
  };
  SCENES.expansion = function (k) {
    return sky(k, 'day', W, H) + treeline(280, W, '#A9A985', 8) +
      prang(k, 640, 290, 200, { brick: true }) + prang(k, 560, 290, 120, { brick: true }) + prang(k, 720, 290, 120, { brick: true }) +
      rect(0, 285, W, H - 285, F(k, 'land')) +
      g(170, 390, 120, elephantU('#6B5B4E', true)) + g(320, 380, 100, elephantU('#5E5044', true)) + g(450, 370, 80, elephantU('#544739', true)) +
      g(90, 400, 60, figureU('soldier')) + g(250, 395, 56, figureU('soldier')) + birds(W, H);
  };
  SCENES.reform = function (k) {
    return sky(k, 'day', W, H) + rect(0, 330, W, H - 330, '#CDBA97') +
      hall(k, 400, 340, 300, 300, { tiers: 3, spire: true }) +
      [120, 170, 220].map(function (x) { return g(x, 420, 70, figureU('soldier')); }).join('') +
      [580, 630, 680].map(function (x) { return g(x, 420, 70, figureU('noble')); }).join('') +
      '<text x="170" y="445" text-anchor="middle" class="art-label">ฝ่ายทหาร</text><text x="630" y="445" text-anchor="middle" class="art-label">ฝ่ายพลเรือน</text>';
  };
  SCENES.portugal = function (k) {
    return sky(k, 'dusk', W, H) + treeline(270, W, '#9AA67F', 10) +
      chedi(k, 150, 280, 150) + hall(k, 280, 282, 120, 130) +
      rect(0, 280, W, 30, F(k, 'land')) + water(k, 300, W, H) +
      g(530, 390, 230, galleonU('#FBF7EE')) + g(250, 400, 150, junkU()) + g(720, 420, 70, boatU(), true) + birds(W, H);
  };
  SCENES.war = function (k) {
    return sky(k, 'dusk', W, H) +
      '<rect width="' + W + '" height="' + H + '" fill="#B05A3A" opacity=".18"/>' +
      treeline(300, W, '#8E8A68', 12) + rect(0, 300, W, H - 300, '#A88A5C') +
      '<ellipse cx="400" cy="400" rx="300" ry="40" fill="#E9DCC3" opacity=".35"/>' +
      g(290, 400, 200, elephantU('#5E5044', true)) + g(510, 400, 200, elephantU('#544739', true), true) +
      g(110, 410, 60, figureU('soldier')) + g(690, 410, 60, figureU('soldier'), true);
  };
  SCENES.trade = function (k) {
    return sky(k, 'day', W, H) + treeline(250, W, '#A9A985', 8) +
      g(120, 270, 70, houseU()) + g(200, 270, 70, houseU()) + g(660, 268, 66, houseU()) +
      rect(260, 225, 120, 45, '#8A6A4A') + '<path d="M250 228 L320 200 L390 228Z" fill="#A88A5C"/>' +
      rect(0, 268, W, 20, F(k, 'land')) + water(k, 285, W, H) +
      g(170, 380, 180, junkU()) + g(420, 395, 210, galleonU('#C9A24E')) + g(660, 370, 160, junkU('#E6D3A8'), true) +
      g(320, 425, 70, boatU()) + birds(W, H);
  };
  SCENES.narai = function (k) {
    var gate = '<path d="M520 330 V200 Q520 150 580 130 Q640 150 640 200 V330 Z" fill="' + F(k, 'wh') + '"/>' +
      '<path d="M545 330 V215 Q545 180 580 165 Q615 180 615 215 V330Z" fill="#4A3020"/>' + rect(500, 320, 160, 14, F(k, 'st'));
    return sky(k, 'dusk', W, H) + treeline(300, W, '#9AA67F', 10) + gate +
      rect(0, 330, W, 30, '#CDBA97') + water(k, 360, W, H) +
      g(140, 340, 80, figureU('noble')) + g(205, 340, 80, figureU('noble')) + g(270, 340, 80, figureU('noble')) +
      '<path d="M190 268 h30 l-4 -10 h-22z" fill="#C9A24E"/><rect x="197" y="248" width="16" height="10" fill="#FBF7EE"/>' +
      g(420, 430, 160, galleonU('#FBF7EE')) + birds(W, H);
  };
  SCENES.revolution = function (k) {
    var fort = '<path d="M430 300 L470 250 H650 L690 300Z" fill="' + F(k, 'br') + '"/>' +
      rect(470, 230, 180, 22, F(k, 'br')) + [480, 510, 540, 570, 600, 630].map(function (x) { return rect(x, 220, 14, 12, F(k, 'br')); }).join('');
    return sky(k, 'dusk', W, H) + treeline(290, W, '#9AA67F', 10) + fort +
      rect(0, 298, W, 20, F(k, 'land')) + water(k, 312, W, H) +
      g(200, 410, 220, galleonU('#FBF7EE'), true) + g(560, 420, 60, figureU('soldier')) + g(600, 420, 60, figureU('soldier')) + birds(W, H);
  };
  SCENES.religion = function (k) {
    return sky(k, 'day', W, H) + treeline(300, W, '#9AA67F', 10) +
      chedi(k, 560, 320, 230) + chedi(k, 690, 320, 150) +
      rect(0, 318, W, H - 318, '#CDBA97') +
      [140, 200, 260, 320].map(function (x) { return g(x, 420, 90, figureU('monk')); }).join('') +
      g(80, 360, 130, palmU()) + birds(W, H);
  };
  SCENES.fall = function (k) {
    var smoke = '<g fill="#3B2416" opacity=".35">' +
      '<ellipse class="smoke" cx="260" cy="180" rx="60" ry="80"/><ellipse class="smoke" style="animation-delay:1.5s" cx="560" cy="160" rx="70" ry="90"/></g>';
    return sky(k, 'night', W, H) + smoke +
      prang(k, 230, 330, 210, { ruin: true }) + chedi(k, 420, 330, 200, { ruin: true }) + chedi(k, 560, 330, 160, { ruin: true }) + prang(k, 680, 330, 140, { ruin: true }) +
      rect(0, 328, W, H - 328, '#4A3020') + tufts(120, 340, 80, 14) + tufts(500, 345, 100, 12);
  };
  SCENES.palace = function (k) {
    return sky(k, 'dusk', W, H) + treeline(290, W, '#9AA67F', 10) +
      chedi(k, 150, 300, 170) + chedi(k, 215, 300, 170) + chedi(k, 280, 300, 170) +
      hall(k, 500, 330, 280, 300, { tiers: 3, spire: true }) + hall(k, 710, 330, 150, 160, { tiers: 2 }) +
      rect(0, 325, W, H - 325, '#CDBA97') + rect(0, 325, W, 6, '#EFE4CC') +
      g(60, 420, 150, palmU()) + g(370, 420, 50, figureU('noble')) + g(410, 420, 50, figureU('noble')) + birds(W, H);
  };
  SCENES.chaiwat = function (k) {
    var gallery = rect(170, 300, 460, 26, F(k, 'br')) + [190, 610].map(function (x) { return prang(k, x, 300, 70, { brick: true }); }).join('');
    return sky(k, 'dusk', W, H) + treeline(290, W, '#9AA67F', 10) +
      prang(k, 255, 300, 140, { brick: true }) + prang(k, 545, 300, 140, { brick: true }) +
      prang(k, 400, 305, 260, { brick: true }) + gallery +
      rect(0, 322, W, 22, F(k, 'land')) + water(k, 340, W, H) +
      g(80, 340, 120, palmU()) + g(740, 340, 140, palmU()) + g(560, 410, 80, boatU(), true) + birds(W, H);
  };
  SCENES.mahathat = function (k) {
    var tree = '<path d="M640 330 Q630 270 650 230 Q620 220 600 180 Q650 200 665 160 Q690 210 720 190 Q700 240 670 250 Q680 290 690 330Z" fill="#4A3020"/>' +
      '<circle cx="620" cy="150" r="55" fill="#6E7B57"/><circle cx="690" cy="135" r="60" fill="#5C6847"/><circle cx="660" cy="100" r="50" fill="#7F8C63"/>' +
      '<ellipse cx="664" cy="300" rx="16" ry="20" fill="#9C8466"/><path d="M652 292 q12 -10 24 0" stroke="#4A3020" stroke-width="3" fill="none"/>' +
      '<path d="M646 300 q-10 10 -4 30 M682 300 q10 10 4 30" stroke="#4A3020" stroke-width="6" fill="none"/>';
    return sky(k, 'day', W, H) + treeline(300, W, '#9AA67F', 10) +
      prang(k, 360, 330, 270, { brick: false }) + chedi(k, 200, 330, 120) + chedi(k, 500, 330, 110) +
      rect(0, 328, W, H - 328, '#CDBA97') + tree;
  };
  SCENES.market = function (k) {
    var stall = function (x, c) {
      return rect(x - 40, 300, 80, 40, '#8A6A4A') + '<path d="M' + (x - 50) + ' 302 L' + x + ' 270 L' + (x + 50) + ' 302Z" fill="' + c + '"/>' +
        '<circle cx="' + (x - 20) + '" cy="296" r="6" fill="#E6C77E"/><circle cx="' + (x + 2) + '" cy="296" r="6" fill="#B05A3A"/><circle cx="' + (x + 22) + '" cy="296" r="6" fill="#6E7B57"/>';
    };
    return sky(k, 'day', W, H) + treeline(260, W, '#A9A985', 8) +
      g(90, 280, 70, houseU()) + g(720, 280, 70, houseU()) +
      rect(0, 280, W, 70, '#CDBA97') + stall(220, '#B05A3A') + stall(360, '#6E7B57') + stall(500, '#C9A24E') + stall(640, '#8A4129') +
      g(290, 350, 56, figureU('phrai')) + g(430, 350, 56, figureU('that')) + g(570, 350, 56, figureU('phrai'), true) +
      water(k, 360, W, H) + g(200, 420, 110, boatU()) + g(480, 435, 110, boatU(), true) + g(700, 425, 90, boatU());
  };
  SCENES.port = function (k) {
    var fort = '<path d="M60 300 L80 250 H200 L220 300Z" fill="' + F(k, 'br') + '"/>' + [85, 110, 135, 160, 185].map(function (x) { return rect(x, 240, 14, 12, F(k, 'br')); }).join('');
    return sky(k, 'dusk', W, H) + treeline(270, W, '#9AA67F', 10) + fort +
      rect(520, 240, 110, 50, '#8A6A4A') + '<path d="M510 244 L575 214 L640 244Z" fill="#A88A5C"/>' + g(680, 290, 70, houseU()) +
      rect(0, 290, W, 18, F(k, 'land')) + water(k, 305, W, H) +
      g(300, 390, 190, junkU()) + g(560, 410, 200, galleonU('#21468B')) + g(140, 420, 140, junkU('#E6D3A8'), true) + g(720, 430, 70, boatU()) + birds(W, H);
  };
  SCENES.ships = function (k) {
    return sky(k, 'day', W, H) + water(k, 280, W, H) +
      '<path d="M0 280 Q200 262 400 274 T800 270 V282 H0Z" fill="#9AA67F"/>' +
      g(200, 380, 200, galleonU('#AE1C28')) + g(450, 360, 170, galleonU('#002395')) + g(670, 400, 190, galleonU('#FBF7EE'), true) + birds(W, H);
  };
  SCENES.society = function (k) {
    return sky(k, 'day', W, H) + treeline(280, W, '#9AA67F', 10) +
      g(120, 300, 80, houseU()) + g(680, 300, 80, houseU()) + hall(k, 400, 300, 180, 180, { tiers: 2 }) +
      rect(0, 298, W, H - 298, '#CDBA97') +
      g(220, 420, 110, figureU('noble')) + g(340, 420, 110, figureU('monk')) + g(460, 420, 110, figureU('phrai')) + g(580, 420, 110, figureU('that'));
  };

  /* ---------------- Museum portraits (600 x 450) ---------------- */
  var MW = 600, MH = 450;
  function museumBg(k, dark) {
    return dark ? rect(0, 0, MW, MH, '#2B1A12') + '<ellipse cx="300" cy="420" rx="240" ry="30" fill="#000" opacity=".3"/>'
      : sky(k, 'day', MW, MH) + rect(0, 380, MW, 70, '#CDBA97');
  }
  var PORTRAITS = {};
  PORTRAITS.prangPortrait = function (k, o) {
    var ruin = o.ruin;
    return (o.transparent ? '' : (ruin ? sky(k, 'day', MW, MH) + rect(0, 380, MW, 70, '#9AA67F') : museumBg(k)) + treeline(380, MW, ruin ? '#7F8C63' : '#9AA67F', 10)) +
      prang(k, 300, 400, 360, { brick: true, ruin: ruin });
  };
  PORTRAITS.chediPortrait = function (k, o) {
    var ruin = o.ruin;
    return (o.transparent ? '' : (ruin ? sky(k, 'day', MW, MH) + rect(0, 380, MW, 70, '#9AA67F') : museumBg(k)) + treeline(380, MW, ruin ? '#7F8C63' : '#9AA67F', 10)) +
      (o.transparent ? chedi(k, 300, 410, 380, { ruin: ruin }) :
        chedi(k, 140, 400, 280, { ruin: ruin }) + chedi(k, 300, 400, 300, { ruin: ruin }) + chedi(k, 460, 400, 280, { ruin: ruin }));
  };
  PORTRAITS.buddha = function (k) {
    var b = F(k, 'bz');
    return museumBg(k, true) +
      '<path d="M170 400 Q300 380 430 400 L410 360 H190Z" fill="#5A3A24"/>' +
      [200, 240, 280, 320, 360, 400].map(function (x) { return '<path d="M' + (x - 18) + ' 362 q18 -26 36 0" fill="#7A5636"/>'; }).join('') +
      '<ellipse cx="300" cy="335" rx="125" ry="35" fill="' + b + '"/>' +
      '<path d="M235 205 Q300 185 365 205 L350 330 H250Z" fill="' + b + '"/>' +
      '<path d="M235 210 Q215 270 245 320 L262 318 Q245 270 258 225Z" fill="' + b + '"/>' +
      '<path d="M365 210 Q395 260 380 330 L362 330 Q372 270 345 228Z" fill="' + b + '"/>' +
      '<path d="M240 205 L345 300" stroke="#9C7A32" stroke-width="3" opacity=".6"/>' +
      '<rect x="285" y="168" width="30" height="30" fill="' + b + '"/>' +
      '<ellipse cx="300" cy="150" rx="34" ry="40" fill="' + b + '"/>' +
      '<path d="M266 150 q-6 20 2 38 M334 150 q6 20 -2 38" stroke="#4E3420" stroke-width="6" fill="none"/>' +
      '<path d="M272 118 Q300 95 328 118" fill="#4E3420"/><ellipse cx="300" cy="104" rx="14" ry="12" fill="' + b + '"/>' +
      '<path d="M292 96 Q300 60 308 96Z" fill="#C9A24E"/>' +
      '<ellipse cx="300" cy="200" rx="160" ry="200" fill="#E6C77E" opacity=".06"/>';
  };
  PORTRAITS.goldElephant = function (k) {
    return museumBg(k, true) + '<ellipse cx="300" cy="250" rx="200" ry="170" fill="#E6C77E" opacity=".07"/>' +
      g(300, 380, 320, elephantU('#C9A24E', true)) +
      '<path d="M210 260 h160" stroke="#9C7A32" stroke-width="6"/><circle cx="300" cy="262" r="8" fill="#B05A3A"/>' +
      rect(150, 380, 300, 18, '#5A3A24');
  };
  PORTRAITS.mural = function () {
    var s = rect(0, 0, MW, MH, '#E9DCC3') + rect(30, 30, 540, 390, '#8A3B22');
    for (var row = 0; row < 3; row++) {
      for (var col = 0; col < 6; col++) {
        var x = 85 + col * 86, y = 140 + row * 110;
        s += '<path d="M' + (x - 26) + ' ' + y + ' Q' + x + ' ' + (y - 10) + ' ' + (x + 26) + ' ' + y + ' L' + (x + 16) + ' ' + (y - 14) + ' H' + (x - 16) + 'Z" fill="#1A0F0A"/>' +
          '<path d="M' + (x - 14) + ' ' + (y - 14) + ' Q' + x + ' ' + (y - 50) + ' ' + (x + 14) + ' ' + (y - 14) + 'Z" fill="#F1E7D2"/>' +
          '<circle cx="' + x + '" cy="' + (y - 58) + '" r="10" fill="#F1E7D2"/><path d="M' + (x - 4) + ' ' + (y - 66) + ' L' + x + ' ' + (y - 82) + ' L' + (x + 4) + ' ' + (y - 66) + 'Z" fill="#E3C171"/>' +
          '<path d="M' + (x - 30) + ' ' + (y - 20) + ' Q' + x + ' ' + (y - 100) + ' ' + (x + 30) + ' ' + (y - 20) + '" stroke="#1A0F0A" stroke-width="3" fill="none"/>';
      }
    }
    for (var i = 0; i < 24; i++) s += '<circle cx="' + (40 + i * 22.5) + '" cy="40" r="4" fill="#E3C171"/><circle cx="' + (40 + i * 22.5) + '" cy="410" r="4" fill="#E3C171"/>';
    return s;
  };
  PORTRAITS.lacquer = function () {
    var s = rect(0, 0, MW, MH, '#E9DCC3') + rect(120, 20, 360, 410, '#1A0F0A') + rect(132, 32, 336, 386, 'none', 'stroke="#C9A24E" stroke-width="3"');
    var gold = 'stroke="#D9B661" stroke-width="2.5" fill="none" stroke-linecap="round"';
    s += '<path d="M300 110 L292 140 H308Z" fill="#D9B661"/><circle cx="300" cy="155" r="16" ' + gold + '/>' +
      '<path d="M280 175 Q300 168 320 175 L330 260 H270Z" ' + gold + '/><path d="M300 190 L290 225 H310Z" ' + gold + '/>' +
      '<path d="M270 260 Q250 300 260 340 M330 260 Q350 300 340 340 M260 340 H340" ' + gold + '/>';
    for (var i = 0; i < 4; i++) {
      var y = 90 + i * 90;
      s += '<path d="M160 ' + y + ' q20 -30 40 0 t40 0 M440 ' + y + ' q-20 -30 -40 0 t-40 0" ' + gold + '/>' +
        '<path d="M175 ' + (y + 30) + ' c10 -18 30 -18 30 0 c0 12 -16 14 -18 4" ' + gold + '/><path d="M425 ' + (y + 30) + ' c-10 -18 -30 -18 -30 0 c0 12 16 14 18 4" ' + gold + '/>';
    }
    s += rect(110, 430, 380, 14, '#5A3A24') + rect(130, 444, 20, 6, '#5A3A24') + rect(450, 444, 20, 6, '#5A3A24');
    return s;
  };
  PORTRAITS.manuscript = function () {
    var s = rect(0, 0, MW, MH, '#2B1A12');
    var xs = [90, 190, 290, 390, 490];
    xs.forEach(function (x, i) {
      var up = i % 2 === 0;
      s += '<path d="M' + x + ' ' + (up ? 110 : 130) + ' L' + (x + 100) + ' ' + (up ? 130 : 110) + ' L' + (x + 100) + ' ' + (up ? 360 : 340) + ' L' + x + ' ' + (up ? 340 : 360) + 'Z" fill="' + (up ? '#1A0F0A' : '#14100C') + '" stroke="#5A3A24"/>';
      for (var l = 0; l < 7; l++) {
        var yy = 160 + l * 26 + (up ? 0 : -6);
        s += '<path d="M' + (x + 14) + ' ' + yy + ' q8 -6 16 0 t16 0 t16 0 t16 0 t16 0" stroke="#E3C171" stroke-width="2" fill="none" opacity=".85"/>';
      }
    });
    return s;
  };
  PORTRAITS.manuscript2 = function () {
    return rect(0, 0, MW, MH, '#2B1A12') +
      '<path d="M60 110 L300 130 L540 110 L540 350 L300 370 L60 350Z" fill="#F1E7D2"/>' +
      '<path d="M300 130 V370" stroke="#CDBA97" stroke-width="3"/>' +
      '<text x="180" y="270" text-anchor="middle" font-size="110" fill="#3B2416" font-family="Chonburi, serif">ก ข</text>' +
      '<text x="420" y="230" text-anchor="middle" font-size="40" fill="#5A3A24" font-family="Sarabun, sans-serif">จินดามณี</text>' +
      [260, 290, 320].map(function (y) { return '<path d="M340 ' + y + ' h160" stroke="#8A6A4A" stroke-width="3" stroke-dasharray="14 8"/>'; }).join('');
  };
  PORTRAITS.barge = function (k) {
    return sky(k, 'dusk', MW, MH) + water(k, 280, MW, MH) +
      '<path d="M40 330 Q300 370 540 320 L560 300 Q300 345 60 315Z" fill="' + F(k, 'gd') + '"/>' +
      '<path d="M540 320 Q590 260 560 190 Q550 160 520 170 Q545 185 540 210 Q555 260 520 310Z" fill="' + F(k, 'gd') + '"/>' +
      '<circle cx="530" cy="180" r="6" fill="#B05A3A"/>' +
      '<path d="M60 315 Q40 280 70 250 L80 300Z" fill="' + F(k, 'gd') + '"/>' +
      hall(k, 300, 330, 100, 170, { tiers: 1, spire: true, windows: false }) +
      [120, 160, 200, 400, 440, 480].map(function (x) { return '<path d="M' + x + ' 335 l-14 30" stroke="#5A3A24" stroke-width="3"/><circle cx="' + x + '" cy="322" r="6" fill="#B05A3A"/>'; }).join('');
  };
  PORTRAITS.ceremony = function (k) {
    var chat = function (x) {
      var s = '<path d="M' + x + ' 380 V160" stroke="#5A3A24" stroke-width="4"/>';
      for (var i = 0; i < 5; i++) { var w = 50 - i * 8, y = 300 - i * 30; s += '<path d="M' + (x - w) + ' ' + y + ' Q' + x + ' ' + (y - 12) + ' ' + (x + w) + ' ' + y + ' L' + (x + w - 4) + ' ' + (y + 8) + ' H' + (x - w + 4) + 'Z" fill="#FBF7EE" stroke="#C9A24E" stroke-width="2"/>'; }
      return s;
    };
    return sky(k, 'day', MW, MH) + rect(0, 360, MW, 90, '#9AA67F') +
      [370, 390, 410, 430].map(function (y) { return '<path d="M0 ' + y + ' Q300 ' + (y - 8) + ' 600 ' + y + '" stroke="#7F8C63" stroke-width="3" fill="none"/>'; }).join('') +
      chat(110) + chat(490) + hall(k, 300, 360, 170, 220, { tiers: 2, spire: true });
  };
  PORTRAITS.monk = function (k) {
    return sky(k, 'day', MW, MH) + treeline(330, MW, '#9AA67F', 10) + chedi(k, 420, 350, 300) +
      rect(0, 345, MW, 105, '#CDBA97') + [110, 170, 230].map(function (x) { return g(x, 430, 120, figureU('monk')); }).join('') + g(320, 430, 90, figureU('phrai'), true);
  };
  PORTRAITS.diversity = function (k) {
    var church = '<path d="M60 360 V250 L120 190 L180 250 V360Z" fill="' + F(k, 'wh') + '"/><path d="M120 150 V190 M106 164 H134" stroke="#5A3A24" stroke-width="5"/>' +
      '<path d="M104 360 V300 Q120 280 136 300 V360Z" fill="#4A3020"/>';
    var mosque = rect(430, 260, 120, 100, F(k, 'wh')) + '<path d="M440 262 Q490 180 540 262Z" fill="' + F(k, 'gr') + '"/>' +
      rect(550, 200, 18, 160, F(k, 'wh')) + '<path d="M548 200 L559 175 L570 200Z" fill="' + F(k, 'gr') + '"/>' +
      '<path d="M490 200 a8 8 0 1 0 6 -12 a6 6 0 1 1 -6 12" fill="#C9A24E"/><path d="M475 360 V320 Q490 304 505 320 V360Z" fill="#4A3020"/>';
    return sky(k, 'day', MW, MH) + church + mosque + hall(k, 300, 370, 170, 230, { tiers: 2 }) + rect(0, 360, MW, 90, '#CDBA97');
  };

  /* ---------------- Crown emblem (Royal Gallery) ---------------- */
  function crown(hue) {
    var k = { u: uid() };
    var s = defs(k);
    s += '<radialGradient id="halo' + k.u + '"><stop offset="0" stop-color="' + hue + '" stop-opacity=".45"/><stop offset="1" stop-color="' + hue + '" stop-opacity="0"/></radialGradient>';
    s += '<circle cx="200" cy="210" r="170" fill="url(#halo' + k.u + ')"/>';
    s += '<path d="M110 360 Q200 380 290 360 L270 340 H130Z" fill="' + F(k, 'gd') + '"/>' + rect(185, 300, 30, 42, F(k, 'gd')) +
      '<path d="M120 300 Q200 330 280 300 L270 285 H130Z" fill="' + F(k, 'gd') + '"/>';
    s += '<ellipse cx="200" cy="278" rx="72" ry="16" fill="#B05A3A"/>';
    s += rect(150, 238, 100, 34, F(k, 'gd'), 'rx="6"') + '<path d="M150 255 H250" stroke="' + hue + '" stroke-width="5"/>';
    [170, 200, 230].forEach(function (x) { s += '<circle cx="' + x + '" cy="255" r="5" fill="#FBF7EE"/>'; });
    var cy = 238;
    for (var i = 0; i < 7; i++) {
      var w = 92 - i * 11, hh = 18;
      s += '<path d="M' + (200 - w / 2) + ' ' + cy + ' L' + (200 - w / 2 + 4) + ' ' + (cy - hh) + ' H' + (200 + w / 2 - 4) + ' L' + (200 + w / 2) + ' ' + cy + 'Z" fill="' + F(k, 'gd') + '" stroke="#9C7A32" stroke-width="1.5"/>';
      if (i % 2 === 0) s += '<circle cx="200" cy="' + (cy - hh / 2) + '" r="3.5" fill="' + hue + '"/>';
      cy -= hh - 2;
    }
    s += '<path d="M194 ' + cy + ' L200 ' + (cy - 46) + ' L206 ' + cy + 'Z" fill="' + F(k, 'gd') + '"/>';
    s += '<path d="M150 262 C134 258 128 244 134 232 C138 242 146 246 152 246Z M250 262 C266 258 272 244 266 232 C262 242 254 246 248 246Z" fill="' + F(k, 'gd') + '"/>';
    return '<svg class="art crown" viewBox="0 0 400 400" role="img" aria-label="ภาพเชิงสัญลักษณ์: พระมหามงกุฎ" xmlns="http://www.w3.org/2000/svg">' + s + '</svg>';
  }

  /* ---------------- Medal ---------------- */
  var TIER = { gold: ['#F2D27E', '#B8892E'], silver: ['#EDEDE6', '#A3A39A'], bronze: ['#E2A270', '#9A5A32'], locked: ['#8A7A6A', '#5A4A3A'] };
  function medal(icon, tier, size) {
    var c = TIER[tier] || TIER.gold, u = uid();
    return '<svg class="medal medal--' + tier + '" width="' + size + '" height="' + size + '" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs><radialGradient id="m' + u + '" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></radialGradient></defs>' +
      '<path d="M18 2 L28 24 L22 28 L12 6Z" fill="#B05A3A"/><path d="M46 2 L36 24 L42 28 L52 6Z" fill="#6E7B57"/>' +
      '<circle cx="32" cy="38" r="22" fill="url(#m' + u + ')"/>' +
      '<circle cx="32" cy="38" r="17" fill="none" stroke="rgba(59,36,22,.35)" stroke-width="1.2" stroke-dasharray="2 2"/>' +
      '<g transform="translate(20 26)" fill="none" stroke="#3B2416" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + AY.ui.iconPath(icon) + '</g></svg>';
  }

  /* ---------------- Flags (ธงชาติปัจจุบันแบบย่อ) ---------------- */
  var FLAGS = {
    china: function () {
      var s = '<rect width="60" height="40" fill="#DE2910"/>';
      s += star(10, 10, 6, '#FFDE00');
      [[20, 4], [24, 8], [24, 14], [20, 18]].forEach(function (p) { s += star(p[0], p[1], 2, '#FFDE00'); });
      return s;
    },
    japan: function () { return '<rect width="60" height="40" fill="#FFF"/><circle cx="30" cy="20" r="12" fill="#BC002D"/>'; },
    india: function () {
      var s = '<rect width="60" height="13.4" fill="#FF9933"/><rect y="13.3" width="60" height="13.4" fill="#FFF"/><rect y="26.6" width="60" height="13.4" fill="#138808"/>';
      s += '<circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1"/>';
      for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; s += '<path d="M30 20 L' + r2(30 + Math.cos(a) * 5) + ' ' + r2(20 + Math.sin(a) * 5) + '" stroke="#000080" stroke-width=".5"/>'; }
      return s;
    },
    portugal: function () {
      return '<rect width="60" height="40" fill="#FF0000"/><rect width="24" height="40" fill="#006600"/>' +
        '<circle cx="24" cy="20" r="8" fill="none" stroke="#FFE600" stroke-width="2"/><path d="M20 15 h8 v7 q-4 4 -8 0z" fill="#FFF" stroke="#FF0000" stroke-width="1"/>';
    },
    netherlands: function () { return '<rect width="60" height="13.4" fill="#AE1C28"/><rect y="13.3" width="60" height="13.4" fill="#FFF"/><rect y="26.6" width="60" height="13.4" fill="#21468B"/>'; },
    france: function () { return '<rect width="20" height="40" fill="#002395"/><rect x="20" width="20" height="40" fill="#FFF"/><rect x="40" width="20" height="40" fill="#ED2939"/>'; }
  };
  function star(cx, cy, r, c) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r;
      pts.push(r2(cx + Math.cos(a) * rr) + ',' + r2(cy + Math.sin(a) * rr));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + c + '"/>';
  }

  /* ---------------- Hero Panorama (1600 x 720) ---------------- */
  function panorama() {
    var k = { u: uid() }, PW = 1600, PH = 720;
    var far = '<g class="pano-far" opacity=".5">' +
      [[120, 150], [300, 110], [980, 130], [1420, 120], [1520, 90]].map(function (p) { return prang(k, p[0], 470, p[1], { brick: true }); }).join('') +
      [[560, 120], [1300, 100], [860, 90]].map(function (p) { return chedi(k, p[0], 470, p[1]); }).join('') +
      treeline(462, PW, '#B7AE86', 14) + '</g>';
    var mid = '<g class="pano-mid">' +
      prang(k, 250, 545, 160, { brick: true }) + prang(k, 470, 545, 160, { brick: true }) +
      prang(k, 360, 552, 300, { brick: true }) +
      rect(200, 528, 320, 24, F(k, 'br')) +
      chedi(k, 700, 548, 230) + chedi(k, 780, 548, 240) + chedi(k, 860, 548, 230) +
      hall(k, 1130, 552, 300, 320, { tiers: 3, spire: true }) + hall(k, 1360, 552, 190, 200, { tiers: 2 }) +
      hall(k, 960, 552, 140, 140, { tiers: 2 }) +
      rect(0, 545, PW, 40, F(k, 'land')) +
      [60, 600, 1010, 1260, 1560].map(function (x, i) { return g(x, 560, 150 + (i % 2) * 40, palmU()); }).join('') +
      g(140, 560, 60, treeU('#5C6847')) + g(560, 560, 70, treeU('#6E7B57')) + g(1490, 560, 66, treeU('#5C6847')) +
      '</g>';
    var river = water(k, 580, PW, PH) +
      '<g class="pano-reflect" opacity=".18">' + rect(320, 590, 90, 120, '#8E5236') + rect(690, 590, 200, 90, '#F7F1E3') + rect(1050, 590, 160, 110, '#C9A24E') + '</g>';
    var boats = '<g class="pano-boats">' +
      '<g class="drift drift--slow">' + g(300, 660, 200, junkU()) + '</g>' +
      '<g class="drift drift--mid">' + g(1000, 690, 120, boatU()) + '</g>' +
      '<g class="drift drift--fast">' + g(700, 705, 90, boatU(), true) + '</g>' +
      '<g class="drift drift--slow2">' + g(1380, 650, 230, galleonU('#C9A24E'), true) + '</g></g>';
    var front = '<g class="pano-front">' + g(-20, 740, 420, palmU()) + g(1630, 740, 460, palmU(), true) + '</g>';
    return '<svg class="art pano" viewBox="0 0 ' + PW + ' ' + PH + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="ภาพวาดกรุงศรีอยุธยาในอดีตยามเย็น มีพระปรางค์ เจดีย์ พระราชวัง และเรือสำเภาในแม่น้ำ" xmlns="http://www.w3.org/2000/svg">' +
      defs(k) + sky(k, 'dusk', PW, PH) + birds(PW, PH) + far + mid + river + boats + front + '</svg>';
  }

  /* ======================== PUBLIC API ======================== */
  AY.art = {
    panorama: panorama,
    crown: crown,
    medal: medal,
    /** ฉากภาพประกอบ 800x450 */
    scene: function (name, label) {
      var k = { u: uid() };
      var fn = SCENES[name] || SCENES.founding;
      return svg('0 0 800 450', defs(k) + fn(k), { label: label || 'ภาพประกอบเชิงสันนิษฐาน' });
    },
    /** ภาพวัตถุจัดแสดง 600x450, o = {ruin, transparent} */
    portrait: function (name, o, label) {
      o = o || {};
      var k = { u: uid() };
      var fn = PORTRAITS[name] || PORTRAITS.prangPortrait;
      return svg('0 0 600 450', defs(k) + fn(k, o), { label: label || 'ภาพประกอบวัตถุจัดแสดง', par: o.transparent ? 'xMidYMid meet' : 'xMidYMid slice' });
    },
    flag: function (id) {
      return '<svg class="flag" viewBox="0 0 60 40" aria-hidden="true">' + (FLAGS[id] ? FLAGS[id]() : '') + '</svg>';
    },
    figure: function (kind, label) {
      var k = { u: uid() };
      return svg('-0.5 -1.25 1 1.3', defs(k) + figureU(kind), { label: label, par: 'xMidYMid meet', cls: 'figure' });
    },
    // primitives สำหรับ iso.js และ worldmap.js
    _p: { defs: defs, uid: uid, prang: prang, chedi: chedi, hall: hall, g: g, junkU: junkU, galleonU: galleonU, boatU: boatU, palmU: palmU, treeU: treeU, houseU: houseU, F: F, rect: rect, r2: r2 },
    SCENES: SCENES, PORTRAITS: PORTRAITS
  };
})(window.AY);
