/* =========================================================
   ISO — แผนที่จำลองกรุงศรีอยุธยาแบบ Isometric 3D
   ตำแหน่งสถานที่จัดวางตามภูมิศาสตร์จริงโดยประมาณ:
   เกาะเมืองล้อมด้วยแม่น้ำลพบุรี (เหนือ) เจ้าพระยา (ตะวันตก/ใต้) ป่าสัก (ตะวันออก)
   ========================================================= */
(function (AY) {
  'use strict';
  var A = AY.art._p, r2 = A.r2;
  var SCALE = 8, C = Math.cos(Math.PI / 6) * SCALE, S = Math.sin(Math.PI / 6) * SCALE, ZS = SCALE;

  function P(x, y, z) { return [(x - y) * C, (x + y) * S - (z || 0) * ZS]; }
  function pts(list) { return list.map(function (p) { var q = P(p[0], p[1], p[2]); return r2(q[0]) + ',' + r2(q[1]); }).join(' '); }
  function poly(list, fill, extra) { return '<polygon points="' + pts(list) + '" fill="' + fill + '" ' + (extra || '') + '/>'; }

  function box(x, y, z, w, d, h, c) {
    c = c || ['#EFE4CC', '#D6C6A6', '#B9A684'];
    return poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], c[1]) +
      poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], c[2]) +
      poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], c[0]);
  }
  function roof(x, y, z, w, d, h, c) {
    c = c || ['#BD6440', '#8F462C', '#C9A24E'];
    var o = 0.4;
    var s = poly([[x - o, y - o, z], [x + w + o, y - o, z], [x + w + o, y + d / 2, z + h], [x - o, y + d / 2, z + h]], c[1]) +
      poly([[x - o, y + d + o, z], [x + w + o, y + d + o, z], [x + w + o, y + d / 2, z + h], [x - o, y + d / 2, z + h]], c[0], 'stroke="#6E7B57" stroke-width="1"') +
      poly([[x + w + o, y - o, z], [x + w + o, y + d + o, z], [x + w + o, y + d / 2, z + h]], c[2]);
    var a = P(x + w + o, y + d / 2, z + h);
    s += '<path d="M' + r2(a[0]) + ' ' + r2(a[1]) + ' c2 -4 6 -4 5 -9" stroke="#C9A24E" stroke-width="2" fill="none" stroke-linecap="round"/>';
    return s;
  }
  function thaiBuilding(x, y, w, d, wallH, roofH, tiers) {
    var s = box(x, y, 0.3, w, d, wallH, ['#F7F1E3', '#E6DAC0', '#CDBF9F']);
    s += roof(x, y, 0.3 + wallH, w, d, roofH);
    if (tiers > 1) s += roof(x + w * 0.2, y + d * 0.18, 0.3 + wallH + roofH * 0.55, w * 0.6, d * 0.64, roofH * 0.9);
    return s;
  }

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // แม่น้ำ (พิกัดกริด)
  var RIVERS = [
    [14, 0, 6, 56],   // เจ้าพระยา ช่วงตะวันตก
    [14, 50, 76, 6],  // เจ้าพระยา ช่วงใต้
    [84, 50, 6, 20],  // เจ้าพระยาไหลลงใต้
    [80, 0, 6, 50],   // ป่าสัก
    [14, 9, 72, 6]    // ลพบุรี
  ];
  var ISLAND = [20, 15, 60, 35];
  function inWater(x, y) { return RIVERS.some(function (r) { return x > r[0] - 0.6 && x < r[0] + r[2] + 0.6 && y > r[1] - 0.6 && y < r[1] + r[3] + 0.6; }); }
  function inIsland(x, y) { return x > ISLAND[0] && x < ISLAND[0] + ISLAND[2] && y > ISLAND[1] && y < ISLAND[1] + ISLAND[3]; }

  var HOTSPOTS = {
    palace: { x: 33, y: 20, lift: 150 },
    chaiwat: { x: 8, y: 45, lift: 150 },
    mahathat: { x: 53, y: 27, lift: 140 },
    market: { x: 58, y: 40, lift: 70 },
    port: { x: 86, y: 57, lift: 90 }
  };

  function render(places) {
    var k = { u: A.uid() }, out = A.defs(k), items = [];
    function add(key, s) { items.push([key, s]); }
    function sprite(x, y, fn) { var p = P(x, y, 0.3); return fn(p[0], p[1]); }

    // ฐานแผ่นดิน
    out += poly([[0, 70, -5], [100, 70, -5], [100, 70, 0], [0, 70, 0]], '#6B4630') +
      poly([[100, 0, -5], [100, 70, -5], [100, 70, 0], [100, 0, 0]], '#4A3020') +
      poly([[0, 0, 0], [100, 0, 0], [100, 70, 0], [0, 70, 0]], '#8C9870');
    // ลายทุ่งนา
    var rnd = rng(7);
    for (var f = 0; f < 70; f++) {
      var fx = rnd() * 96, fy = rnd() * 66;
      if (inWater(fx + 2, fy + 2) || inIsland(fx + 2, fy + 2) || inWater(fx, fy)) continue;
      out += poly([[fx, fy, 0.05], [fx + 4, fy, 0.05], [fx + 4, fy + 3, 0.05], [fx, fy + 3, 0.05]], f % 3 ? '#97A27A' : '#A3AC84', 'stroke="#7F8C63" stroke-width=".6"');
    }
    // แม่น้ำ
    RIVERS.forEach(function (r) {
      out += poly([[r[0], r[1], 0.1], [r[0] + r[2], r[1], 0.1], [r[0] + r[2], r[1] + r[3], 0.1], [r[0], r[1] + r[3], 0.1]], '#7E9C95');
    });
    RIVERS.forEach(function (r, i) {
      for (var j = 0; j < 4; j++) {
        var hx = r[0] + r[2] * (0.2 + 0.2 * j), hy = r[1] + r[3] * (0.25 + 0.17 * ((j + i) % 4));
        var a = P(hx, hy, 0.12), b = P(hx + (r[2] > r[3] ? 2.5 : 0.4), hy + (r[2] > r[3] ? 0.3 : 2.5), 0.12);
        out += '<path class="shimmer" style="animation-delay:' + (j * 0.5 + i * 0.3) + 's" d="M' + r2(a[0]) + ' ' + r2(a[1]) + 'L' + r2(b[0]) + ' ' + r2(b[1]) + '" stroke="#E6C77E" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>';
      }
    });
    // เกาะเมือง
    out += poly([[20, 15, 0.15], [80, 15, 0.15], [80, 50, 0.15], [20, 50, 0.15]], '#BDB58C');
    // คลองและบึงพระราม
    out += poly([[47.6, 15, 0.18], [48.4, 15, 0.18], [48.4, 50, 0.18], [47.6, 50, 0.18]], '#7E9C95') +
      poly([[20, 32.6, 0.18], [80, 32.6, 0.18], [80, 33.4, 0.18], [20, 33.4, 0.18]], '#7E9C95') +
      poly([[41, 23.5, 0.18], [46.5, 24, 0.18], [46.8, 31, 0.18], [41.5, 31.2, 0.18]], '#86A39B');
    // กำแพงเมือง
    var wallC = ['#E9DCC3', '#CDBA97', '#B09C78'];
    add(15 + 20, box(20, 14.4, 0.15, 60, 0.6, 1.3, wallC));
    add(20 + 14.4, box(19.4, 14.4, 0.15, 0.6, 36.2, 1.3, wallC));
    add(80 + 50, box(20, 50, 0.15, 60.6, 0.6, 1.3, wallC));
    add(80 + 50 - 1, box(80, 14.4, 0.15, 0.6, 36.2, 1.3, wallC));
    [[19, 14], [79.5, 14], [19, 49.5], [79.5, 49.5]].forEach(function (b) { add(b[0] + b[1] + 1, box(b[0], b[1], 0.15, 1.5, 1.5, 2.2, ['#B87650', '#9B5A3C', '#7C4530'])); });

    // พระราชวังหลวง
    add(26 + 16, box(26, 16, 0.3, 14, 0.4, 1.2, wallC) + box(26, 16, 0.3, 0.4, 9, 1.2, wallC));
    add(26 + 25, box(26, 25, 0.3, 14, 0.4, 1.2, wallC));
    add(40 + 16, box(40, 16, 0.3, 0.4, 9.4, 1.2, wallC));
    add(29 + 18, thaiBuilding(28, 17.5, 6, 3, 2.2, 3.4, 2));
    add(35 + 20, thaiBuilding(35, 19, 3.6, 4, 2.4, 3.2, 2));
    add(36 + 21, sprite(36.8, 21, function (x, y) { return A.hall(k, x, y - 10, 30, 60, { tiers: 2, spire: true, windows: false }).replace(/<path d="M[^"]*"[^>]*fill="url\(#st[^"]*\)"\/>/, ''); }));
    add(29 + 22.5, thaiBuilding(28.5, 21.5, 4.5, 2.4, 1.8, 2.6, 1));
    // วัดพระศรีสรรเพชญ์
    add(30 + 26.5, box(30, 26.5, 0.3, 8, 3, 0.6, ['#EFE4CC', '#D6C6A6', '#B9A684']));
    [31.5, 34, 36.5].forEach(function (cx) { add(cx + 28, sprite(cx, 28, function (x, y) { return A.chedi(k, x, y - 4, 62); })); });
    // วัดมหาธาตุ
    add(50 + 24, box(50, 24, 0.3, 6, 6, 0.8, ['#C9926A', '#A8714D', '#8A5A3C']));
    [[50.8, 24.8], [55.2, 24.8], [50.8, 29.2]].forEach(function (p) { add(p[0] + p[1], sprite(p[0], p[1], function (x, y) { return A.chedi(k, x, y - 6, 34, { fill: 'br' }); })); });
    add(53 + 27, sprite(53, 27, function (x, y) { return A.prang(k, x, y - 6, 112); }));
    add(55.2 + 29.2, sprite(55.2, 29.2, function (x, y) { return A.chedi(k, x, y - 6, 34, { fill: 'br' }); }));
    // ตลาด
    var stallC = [['#B05A3A', '#8F462C', '#7A3A24'], ['#6E7B57', '#5C6847', '#4E5A3D'], ['#C9A24E', '#A88A3E', '#8A6A2E']];
    for (var mx = 0; mx < 4; mx++) for (var my = 0; my < 3; my++) {
      var sx = 52.5 + mx * 2.8, sy = 36.5 + my * 2.6;
      add(sx + sy, box(sx, sy, 0.3, 1.8, 1.6, 0.9, ['#9C7552', '#7A583C', '#5A3A24']) + box(sx - 0.2, sy - 0.2, 1.2, 2.2, 2, 0.25, stallC[(mx + my) % 3]));
    }
    // ป้อมเพชร
    add(77 + 47, box(76.5, 46.5, 0.3, 3, 3, 2.2, ['#B87650', '#9B5A3C', '#7C4530']));
    // คลังสินค้าริมน้ำ
    add(88 + 44, box(88, 44, 0, 4, 2.6, 1.8, ['#A88A5C', '#8A6A4A', '#6B4E36']) + roof(88, 44, 1.8, 4, 2.6, 1.4, ['#A88A5C', '#7A583C', '#8A6A4A']));
    add(93 + 45, box(93, 45, 0, 3.5, 3, 1.6, ['#A88A5C', '#8A6A4A', '#6B4E36']) + roof(93, 45, 1.6, 3.5, 3, 1.3, ['#A88A5C', '#7A583C', '#8A6A4A']));
    // วัดไชยวัฒนาราม
    add(3.5 + 40, box(3.5, 40, 0, 9, 0.5, 1, ['#B87650', '#9B5A3C', '#7C4530']) + box(3.5, 40, 0, 0.5, 9.5, 1, ['#B87650', '#9B5A3C', '#7C4530']));
    add(4 + 39.6, box(4, 39.6, 0, 8.5, 0.01, 0.01));
    [[5.5, 42.5], [10.5, 42.5]].forEach(function (p) { add(p[0] + p[1], sprite(p[0], p[1], function (x, y) { return A.prang(k, x, y, 54, { brick: true }); })); });
    add(8 + 45, box(6, 43, 0, 4, 4, 1.4, ['#C9926A', '#A8714D', '#8A5A3C']) + sprite(8, 45, function (x, y) { return A.prang(k, x, y - 10, 124, { brick: true }); }));
    [[5.5, 47.5], [10.5, 47.5]].forEach(function (p) { add(p[0] + p[1] + 0.5, sprite(p[0], p[1], function (x, y) { return A.prang(k, x, y, 54, { brick: true }); })); });
    add(3.5 + 49.5 + 1, box(3.5, 49.5, 0, 9.5, 0.5, 1, ['#B87650', '#9B5A3C', '#7C4530']) + box(12.5, 40, 0, 0.5, 10, 1, ['#B87650', '#9B5A3C', '#7C4530']));

    // ชุมชนต่างชาติ (ตกแต่ง)
    var villages = [{ x: 24, y: 59, name: 'หมู่บ้านโปรตุเกส', flag: '#FBF7EE' }, { x: 62, y: 59, name: 'สถานีการค้าฮอลันดา', flag: '#21468B' }, { x: 71, y: 62, name: 'หมู่บ้านญี่ปุ่น', flag: '#BC002D' }];
    villages.forEach(function (v) {
      for (var i = 0; i < 3; i++) {
        var hx = v.x + (i % 2) * 3, hy = v.y + Math.floor(i / 2) * 3 + (i % 2);
        add(hx + hy, box(hx, hy, 0, 2, 1.6, 1, ['#C9B08A', '#A88A5C', '#8A6A4A']) + roof(hx, hy, 1, 2, 1.6, 1, ['#8A6A4A', '#6B4E36', '#7A583C']));
      }
      var p = P(v.x + 1, v.y + 1, 4);
      add(v.x + v.y + 8, '<path d="M' + r2(p[0]) + ' ' + r2(p[1] + 18) + 'V' + r2(p[1] - 4) + '" stroke="#3B2416" stroke-width="1.5"/><rect x="' + r2(p[0]) + '" y="' + r2(p[1] - 4) + '" width="11" height="7" fill="' + v.flag + '" stroke="#3B2416" stroke-width=".5"/>' +
        '<text x="' + r2(p[0]) + '" y="' + r2(p[1] + 34) + '" class="iso-small" text-anchor="middle">' + v.name + '</text>');
    });

    // บ้านเรือนและต้นไม้
    var rr = rng(42);
    for (var t = 0; t < 120; t++) {
      var tx = rr() * 98 + 1, ty = rr() * 68 + 1;
      if (inWater(tx, ty)) continue;
      var nearBuild = (tx > 25 && tx < 41 && ty > 15 && ty < 31) || (tx > 49 && tx < 66 && ty > 23 && ty < 46) || (tx > 2 && tx < 14 && ty > 38 && ty < 52) || (tx > 75 && tx < 98 && ty > 42 && ty < 52) || (ty > 57 && ty < 67 && ((tx > 22 && tx < 30) || (tx > 60 && tx < 76)));
      if (nearBuild) continue;
      if (inIsland(tx, ty) && rr() < 0.55) {
        (function (x, y) { add(x + y, sprite(x, y, function (sx, sy) { return A.g(sx, sy, 16, A.houseU()); })); })(tx, ty);
      } else {
        (function (x, y, palm) { add(x + y, sprite(x, y, function (sx, sy) { return palm ? A.g(sx, sy, 34, A.palmU()) : A.g(sx, sy, 22, A.treeU(rr() < 0.5 ? '#5C6847' : '#6E7B57')); })); })(tx, ty, rr() < 0.3);
      }
    }
    // เรือ
    [[86, 56.5, 52, 'junk'], [78, 53, 44, 'junk', true], [87, 64, 58, 'galleon'], [17, 30, 22, 'boat'], [40, 52.5, 22, 'boat', true], [60, 12, 22, 'boat'], [83, 30, 20, 'boat']].forEach(function (b) {
      add(b[0] + b[1], sprite(b[0], b[1], function (x, y) {
        var u = b[3] === 'junk' ? A.junkU() : b[3] === 'galleon' ? A.galleonU('#21468B') : A.boatU();
        return '<g class="bob">' + A.g(x, y + 2, b[2], u, b[4]) + '</g>';
      }));
    });

    items.sort(function (a, b) { return a[0] - b[0]; });
    out += items.map(function (i) { return i[1]; }).join('');

    // ชื่อแม่น้ำ
    [['แม่น้ำลพบุรี', 50, 12], ['แม่น้ำเจ้าพระยา', 17, 30], ['แม่น้ำป่าสัก', 83, 26], ['แม่น้ำเจ้าพระยา', 52, 53]].forEach(function (l) {
      var p = P(l[1], l[2], 0.2);
      out += '<text x="' + r2(p[0]) + '" y="' + r2(p[1] + 4) + '" class="iso-river" text-anchor="middle">' + l[0] + '</text>';
    });

    // Hotspots
    places.forEach(function (pl) {
      var h = HOTSPOTS[pl.id]; if (!h) return;
      var p = P(h.x, h.y, 0.3);
      var visited = AY.store.get().marks['place:' + pl.id];
      out += '<g class="hotspot ' + (visited ? 'is-visited' : '') + '" data-place="' + pl.id + '" tabindex="0" role="button" aria-label="สำรวจ ' + pl.name + '">' +
        '<ellipse class="hotspot__ring" cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" rx="34" ry="17"/>' +
        '<ellipse class="hotspot__ring hotspot__ring--2" cx="' + r2(p[0]) + '" cy="' + r2(p[1]) + '" rx="34" ry="17"/>' +
        '<path d="M' + r2(p[0]) + ' ' + r2(p[1]) + 'V' + r2(p[1] - h.lift) + '" stroke="#3B2416" stroke-width="1.5" stroke-dasharray="3 3"/>' +
        '<g class="hotspot__pin" transform="translate(' + r2(p[0]) + ' ' + r2(p[1] - h.lift) + ')">' +
        '<rect x="-' + (pl.name.length * 6.4 + 22) + '" y="-34" width="' + (pl.name.length * 12.8 + 44) + '" height="34" rx="17" class="hotspot__pill"/>' +
        '<circle cx="-' + (pl.name.length * 6.4 + 4) + '" cy="-17" r="7" class="hotspot__dot"/>' +
        '<text x="10" y="-11" text-anchor="middle" class="hotspot__text">' + pl.name + '</text></g></g>';
    });

    return '<svg class="art iso" viewBox="-520 -170 1250 900" preserveAspectRatio="xMidYMid meet" role="img" aria-label="แผนที่จำลองกรุงศรีอยุธยาแบบสามมิติ" xmlns="http://www.w3.org/2000/svg">' + out + '</svg>';
  }

  AY.iso = { render: render };
})(window.AY);
