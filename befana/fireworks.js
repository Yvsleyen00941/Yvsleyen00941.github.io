/* Fireworks that write your words: a snowy village for New Year, a summer night for birthdays, an old town with lanterns for Lunar New Year.
   By Yorben Vander Sleyen, yorben.me/new-year, yorben.me/birthday and yorben.me/lunar-new-year */
(function () {
  'use strict';
  var T = window.WISH || {}, doc = document, root = doc.documentElement;
  var sceneC = doc.getElementById('scene'), fxC = doc.getElementById('fx');
  var sctx = sceneC.getContext('2d'), ctx = fxC.getContext('2d');
  var party = T.theme === 'birthday', lunar = T.theme === 'lunar', magi = T.theme === 'kings', witch = T.theme === 'befana';
  var params = new URLSearchParams(location.search), manual = params.has('manual'), bare = params.has('overlay'); // bare: only the fireworks, for a stream
  var calm = !manual && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- helpers ----------
  var seed = 20270101;
  function srand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  var rnd = manual ? srand : Math.random;
  function r(a, b) { return a + (b - a) * rnd(); }
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clean(v, n) { return Array.from((v || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim()).slice(0, n).join(''); }

  var COLORS = [[255, 205, 120], [226, 238, 255], [255, 104, 92], [120, 200, 255], [255, 158, 196], [124, 232, 196], [190, 160, 255], [255, 170, 84]];
  var GOLD = 0, WHITE = 1, RED = 2, BLUE = 3, PINK = 4, MINT = 5, VIOLET = 6, AMBER = 7, FESTIVE = [0, 0, 2, 2, 7, 4];

  // ---------- size ----------
  var thrift = 1, slow = 0, W = 0, H = 0, D = 1, ground = 0, lakeTop = 0, lakeBottom = 0;
  var light = doc.createElement('canvas'), mask = doc.createElement('canvas'), lx = light.getContext('2d'), mx = mask.getContext('2d'), LQ = 4;
  // The glow: the sky made smaller step by step, and added up again on the way back.
  var chain = [2, 4, 8, 16, 32].map(function (q) { var k = doc.createElement('canvas'); return { q: q, c: k, x: k.getContext('2d') }; });
  var bloomA = chain[1].c, BA = 4;

  function resize() {
    var box = sceneC.parentNode.getBoundingClientRect(), w = T.size ? T.size[0] : Math.round(box.width), h = T.size ? T.size[1] : Math.round(box.height); // T.size: a fixed picture, for the video maker
    if (!w || !h) return;
    W = w; H = h; D = T.size ? T.size[2] : manual ? (window.devicePixelRatio || 1) : Math.min(window.devicePixelRatio || 1, 2) * thrift;
    [sceneC, fxC].forEach(function (c) { c.width = W * D; c.height = H * D; });
    chain.forEach(function (k) { k.c.width = Math.ceil(W / k.q); k.c.height = Math.ceil(H / k.q); k.x.imageSmoothingQuality = 'high'; });
    light.width = mask.width = Math.ceil(W / LQ); light.height = mask.height = Math.ceil(H / LQ);
    var u = clamp(W / 1000, 0.52, 1.25), pb = doc.getElementById('panel'), pt = pb && pb.offsetParent && !root.classList.contains('tv') ? pb.getBoundingClientRect().top - box.top : 0;
    ground = Math.round(pt > 200 ? pt - (W < 700 ? 34 : 44) * u : H * 0.74);
    paintScene();
  }

  // ---------- the village ----------
  var plowY = 0, windows = [];
  function ridge(c, y, amp, seedN, step, fill, H2) {
    c.beginPath(); c.moveTo(-10, H2);
    for (var x = -10; x <= W + 10; x += step) {
      var n = Math.sin(x * 0.0031 + seedN) * 0.55 + Math.sin(x * 0.0079 + seedN * 2.3) * 0.3 + Math.sin(x * 0.019 + seedN * 4.1) * 0.15;
      c.lineTo(x, y - n * amp);
    }
    c.lineTo(W + 10, H2); c.closePath(); c.fillStyle = fill; c.fill();
  }
  function ridgeY(x, y, amp, seedN) { return y - (Math.sin(x * 0.0031 + seedN) * 0.55 + Math.sin(x * 0.0079 + seedN * 2.3) * 0.3 + Math.sin(x * 0.019 + seedN * 4.1) * 0.15) * amp; }

  function pine(c, m, x, y, s, dark) {
    for (var i = 0; i < 4; i++) {
      var w = s * (0.17 + i * 0.085), t = y - s + i * s * 0.2, b = t + s * 0.36;
      c.fillStyle = dark; c.beginPath(); c.moveTo(x, t); c.lineTo(x + w, b); c.lineTo(x - w, b); c.closePath(); c.fill();
      if (party) { m.fillStyle = 'rgba(255,255,255,.16)'; m.beginPath(); m.moveTo(x, t); m.lineTo(x + w, b); m.lineTo(x - w, b); m.closePath(); m.fill(); continue; }
      [c, m].forEach(function (k, j) {
        k.fillStyle = j ? 'rgba(255,255,255,.8)' : 'rgba(150,172,216,.42)';
        k.beginPath(); k.moveTo(x, t); k.lineTo(x + w * 0.62, t + (b - t) * 0.62); k.quadraticCurveTo(x + w * 0.2, t + (b - t) * 0.5, x, t + (b - t) * 0.7); k.quadraticCurveTo(x - w * 0.24, t + (b - t) * 0.46, x - w * 0.62, t + (b - t) * 0.62); k.closePath(); k.fill();
      });
    }
  }
  function house(c, m, x, y, w, h, lit) {
    var roof = h * 0.62;
    c.fillStyle = '#141b30'; c.fillRect(x, y - h, w, h);
    c.fillStyle = 'rgba(120,145,200,.10)'; c.fillRect(x, y - h, w * 0.5, h);
    [c, m].forEach(function (k, j) {
      k.fillStyle = j ? (party ? 'rgba(255,255,255,.5)' : '#fff') : party ? '#6b3a4c' : '#5a6c98';
      k.beginPath(); k.moveTo(x - w * 0.12, y - h); k.lineTo(x + w * 0.5, y - h - roof); k.lineTo(x + w * 1.12, y - h); k.quadraticCurveTo(x + w * 1.1, y - h + 3, x + w, y - h + 2.5); k.lineTo(x, y - h + 2.5); k.quadraticCurveTo(x - w * 0.1, y - h + 3, x - w * 0.12, y - h); k.closePath(); k.fill();
    });
    var n = w > 24 ? 2 : 1, ww = Math.max(2.4, w * 0.16), wh = ww * 1.25;
    for (var i = 0; i < n; i++) {
      if (!lit[i % lit.length]) continue;
      var cx = x + w * (n === 2 ? 0.27 + i * 0.46 : 0.5), cy = y - h * 0.5;
      var g = c.createRadialGradient(cx, cy, 0, cx, cy, ww * 5); g.addColorStop(0, 'rgba(255,190,96,.42)'); g.addColorStop(1, 'rgba(255,190,96,0)');
      c.fillStyle = g; c.fillRect(cx - ww * 5, cy - ww * 5, ww * 10, ww * 10);
      c.fillStyle = '#ffd793'; c.fillRect(cx - ww / 2, cy - wh / 2, ww, wh); if (i === 0) windows.push(cx);
      c.fillStyle = 'rgba(60,34,10,.7)'; c.fillRect(cx - 0.4, cy - wh / 2, 0.8, wh); c.fillRect(cx - ww / 2, cy - 0.4, ww, 0.8);
    }
  }
  function paintScene() {
    if (lunar) return paintTown();
    var c = sctx, m = mx, keep = seed; seed = 77; windows = [];
    c.setTransform(D, 0, 0, D, 0, 0); m.setTransform(1 / LQ, 0, 0, 1 / LQ, 0, 0); m.clearRect(0, 0, W, H);
    var g = c.createLinearGradient(0, 0, 0, ground);
    (party ? ['#070716', '#120f2c', '#2b1f49', '#5a3a5e'] : ['#04060f', '#0a1124', '#16203d', '#26304f']).forEach(function (q, k) { g.addColorStop([0, 0.45, 0.82, 1][k], q); });
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < W * ground / 3600; i++) {
      var sx = srand() * W, sy = Math.pow(srand(), 1.35) * ground * 0.95, a = 0.12 + srand() * 0.6;
      c.fillStyle = 'rgba(214,226,255,' + (a * (1 - sy / ground * 0.75)).toFixed(3) + ')'; var ss = srand() < 0.08 ? 1.7 : 0.95; c.fillRect(sx, sy, ss, ss);
    }
    var u = clamp(W / 1000, 0.52, 1.25);
    ridge(c, ground - 34 * u, 40 * u, 1.2, 8, party ? '#2a2145' : '#1b2644', H); ridge(m, ground - 34 * u, 40 * u, 1.2, 8, party ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.26)', H);
    ridge(c, ground - 12 * u, 26 * u, 4.4, 8, party ? '#1a1a35' : '#141d37', H); m.globalCompositeOperation = 'destination-out'; ridge(m, ground - 12 * u, 26 * u, 4.4, 8, '#fff', H); m.globalCompositeOperation = 'source-over'; ridge(m, ground - 12 * u, 26 * u, 4.4, 8, party ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.4)', H);
    var x;
    for (x = -10; x < W + 20; x += r2(9, 20) * u) pine(c, m, x, ridgeY(x, ground - 9 * u, 26 * u, 4.4) + 4, r2(15, 31) * u, '#0a1022');
    function r2(a, b) { return a + (b - a) * srand(); }
    // the shore the village stands on
    var shore = ground + 12 * u;
    [c, m].forEach(function (k, j) {
      k.beginPath(); k.moveTo(-10, H); k.lineTo(-10, shore - 6 * u);
      for (var q = -10; q <= W + 10; q += 12) k.lineTo(q, shore - 7 * u - Math.sin(q * 0.011 + 0.6) * 5 * u - Math.sin(q * 0.027) * 2 * u);
      k.lineTo(W + 10, H); k.closePath();
      if (j) { k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#fff'; k.fill(); k.globalCompositeOperation = 'source-over'; k.fillStyle = party ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.85)'; }
      else { var gg = c.createLinearGradient(0, shore - 14 * u, 0, shore + 20 * u); gg.addColorStop(0, party ? '#38543f' : '#5a6b98'); gg.addColorStop(1, party ? '#1f3530' : '#33416a'); k.fillStyle = gg; }
      k.fill();
    });
    // houses, and the church in the middle of them
    var mid = W * (W < 700 ? 0.5 : 0.5), span = Math.min(W * 0.92, 620 * u + 120), hx = mid - span / 2;
    while (hx < mid + span / 2) {
      var hw = r2(17, 30) * u, hh = r2(11, 17) * u;
      if (Math.abs(hx + hw / 2 - (mid + 70 * u)) > 30 * u) house(c, m, hx, shore - 4 * u - Math.sin(hx * 0.011 + 0.6) * 4 * u, hw, hh, [srand() < 0.85, srand() < 0.6]);
      hx += hw + r2(5, 26) * u;
      if (srand() < 0.34) { pine(c, m, hx + 4 * u, shore - 1 * u, r2(24, 42) * u, '#0a1124'); hx += 16 * u; }
    }
    var tx = mid + 70 * u, ty = shore - 5 * u;
    house(c, m, tx - 2 * u, ty, 34 * u, 19 * u, [true, true]);
    c.fillStyle = '#10172b'; c.fillRect(tx - 12 * u, ty - 44 * u, 13 * u, 44 * u);
    c.fillStyle = '#ffd793'; c.fillRect(tx - 7.4 * u, ty - 36 * u, 3.6 * u, 6.4 * u);
    [c, m].forEach(function (k, j) { k.fillStyle = j ? (party ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.9)') : party ? '#5d3547' : '#52638f'; k.beginPath(); k.moveTo(tx - 14 * u, ty - 43 * u); k.lineTo(tx - 5.5 * u, ty - 82 * u); k.lineTo(tx + 3 * u, ty - 43 * u); k.closePath(); k.fill(); });
    // the lake, frozen in winter
    lakeTop = shore + 9 * u; lakeBottom = Math.min(H, lakeTop + Math.max(70, (H - lakeTop) * 0.62));
    var lg = c.createLinearGradient(0, lakeTop, 0, lakeBottom); lg.addColorStop(0, '#1d2847'); lg.addColorStop(0.5, '#121a33'); lg.addColorStop(1, '#0c1226');
    c.fillStyle = lg; c.fillRect(0, lakeTop, W, H - lakeTop);
    m.clearRect(0, lakeTop, W, H - lakeTop);
    for (i = 0; i < 46; i++) { var ly = lakeTop + Math.pow(srand(), 1.6) * (lakeBottom - lakeTop), lw = r2(18, 150) * u * (0.4 + (ly - lakeTop) / 90); c.fillStyle = 'rgba(170,192,236,' + (0.02 + srand() * 0.055).toFixed(3) + ')'; c.fillRect(srand() * W - lw / 2, ly, lw, 1); }
    // window light on the ice
    windows.forEach(function (wx) {
      for (var k = 0; k < 9; k++) { var ww = (5 + srand() * 13) * u * (1 - k * 0.05); c.fillStyle = 'rgba(255,196,110,' + (0.2 * Math.pow(1 - k / 9, 1.4)).toFixed(3) + ')'; c.fillRect(wx - ww / 2 + (srand() - 0.5) * 5 * u, lakeTop + 2 + k * 4.4 * u + srand() * 2, ww, 1.2 * u); }
    });
    // the near bank, where the plow drives
    var bank = lakeBottom - 26 * u; plowY = bank + 9 * u;
    [c, m].forEach(function (k, j) {
      k.beginPath(); k.moveTo(-10, H + 10); k.lineTo(-10, bank);
      for (var q = -10; q <= W + 10; q += 14) k.lineTo(q, bankY(q, bank, u));
      k.lineTo(W + 10, H + 10); k.closePath();
      if (j) k.fillStyle = party ? 'rgba(255,255,255,.36)' : 'rgba(255,255,255,.62)';
      else { var bg = c.createLinearGradient(0, bank - 16 * u, 0, H); (party ? ['#4f7350', '#34533f', '#1c3230', '#0f1c22'] : ['#6d7fae', '#4a5a87', '#27335a', '#141c36']).forEach(function (q, z) { bg.addColorStop([0, 0.12, 0.55, 1][z], q); }); k.fillStyle = bg; }
      k.fill();
    });
    bankAt = bank; unit = u;
    if (party) garland(c, u);
    seed = keep;
  }
  // Coloured lights on poles along the water, for a birthday.
  function garland(c, u) {
    var gap = clamp(230 * u, 130, 260), x0 = (W % gap) / 2 - gap, tall = 46 * u, cols = [GOLD, RED, MINT, BLUE, PINK, AMBER];
    for (var x = x0, n = 0; x < W + gap; x += gap) {
      var ya = bankY(x, bankAt, u) + 4 * u, yb = bankY(x + gap, bankAt, u) + 4 * u;
      c.strokeStyle = '#0b1218'; c.lineWidth = 2.2 * u; c.beginPath(); c.moveTo(x, ya); c.lineTo(x, ya - tall); c.stroke();
      c.lineWidth = 1; c.strokeStyle = 'rgba(10,14,24,.9)'; c.beginPath(); c.moveTo(x, ya - tall); c.quadraticCurveTo(x + gap / 2, (ya + yb) / 2 - tall + 34 * u, x + gap, yb - tall); c.stroke();
      for (var k = 1; k < 8; k++) {
        var t = k / 8, px = x + gap * t, py = (1 - t) * (1 - t) * (ya - tall) + 2 * t * (1 - t) * ((ya + yb) / 2 - tall + 34 * u) + t * t * (yb - tall) + 3 * u, col = COLORS[cols[n++ % cols.length]], rr2 = 15 * u;
        var g = c.createRadialGradient(px, py, 0, px, py, rr2); g.addColorStop(0, 'rgba(' + col + ',.5)'); g.addColorStop(1, 'rgba(' + col + ',0)'); c.fillStyle = g; c.fillRect(px - rr2, py - rr2, rr2 * 2, rr2 * 2);
        c.fillStyle = 'rgb(' + col + ')'; c.beginPath(); c.arc(px, py, 2.5 * u + 0.4, 0, 7); c.fill();
      }
    }
  }
  // An old town on the water, with tiled roofs and red lanterns, for Lunar New Year. There is no moon: it is always a new moon that night.
  function lantern(c, x, y, s, lit) {
    var R = s * 5.4, g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(255,96,52,' + (0.5 * lit) + ')'); g.addColorStop(0.4, 'rgba(255,70,40,' + (0.16 * lit) + ')'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, R * 2, R * 2);
    g = c.createRadialGradient(x, y + s * 0.15, 0, x, y, s * 1.15); g.addColorStop(0, '#ffcf86'); g.addColorStop(0.42, '#ff6a3c'); g.addColorStop(1, '#b81f1c'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, s, s * 0.82, 0, 0, 6.2832); c.fill();
    c.fillStyle = '#f2b04c'; c.fillRect(x - s * 0.42, y - s * 0.98, s * 0.84, s * 0.22); c.fillRect(x - s * 0.42, y + s * 0.74, s * 0.84, s * 0.22);
    if (s > 2.6) { c.strokeStyle = 'rgba(120,14,16,.55)'; c.lineWidth = 0.7; [0.36, 0.74].forEach(function (q) { c.beginPath(); c.ellipse(x, y, s * q, s * 0.82, 0, 0, 6.2832); c.stroke(); }); c.strokeStyle = '#e59a3a'; c.beginPath(); c.moveTo(x, y + s * 0.95); c.lineTo(x, y + s * 1.8); c.stroke(); }
  }
  function tiles(c, m, x, y, w, h, over) { // a roof with its corners turned up
    [c, m].forEach(function (k, j) {
      k.fillStyle = j ? 'rgba(255,255,255,.34)' : '#4a2230'; k.beginPath(); k.moveTo(x - over, y - h * 0.34); k.quadraticCurveTo(x + w * 0.1, y - h * 0.3, x + w * 0.2, y - h); k.lineTo(x + w * 0.8, y - h); k.quadraticCurveTo(x + w * 0.9, y - h * 0.3, x + w + over, y - h * 0.34); k.quadraticCurveTo(x + w * 0.94, y + h * 0.08, x + w * 0.84, y); k.lineTo(x + w * 0.16, y); k.quadraticCurveTo(x + w * 0.06, y + h * 0.08, x - over, y - h * 0.34); k.closePath(); k.fill();
    });
    c.fillStyle = '#7a3a3c'; c.fillRect(x + w * 0.18, y - h - 1.1, w * 0.64, 1.8);
  }
  function hall(c, m, x, y, w, h, u, lamps) {
    c.fillStyle = '#23101c'; c.fillRect(x, y - h, w, h);
    var n = Math.max(2, Math.round(w / (9 * u))), gap = w / n;
    for (var i = 0; i < n; i++) {
      if (srand() < 0.24) continue; var wx = x + gap * i + gap * 0.18, ww = gap * 0.64, wy = y - h * 0.8, wh = h * 0.66, g = c.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, '#ffc776'); g.addColorStop(1, '#d8702e'); c.fillStyle = g; c.fillRect(wx, wy, ww, wh);
      c.fillStyle = 'rgba(60,18,14,.75)'; c.fillRect(wx + ww / 2 - 0.4, wy, 0.8, wh); c.fillRect(wx, wy + wh * 0.4, ww, 0.8);
    }
    tiles(c, m, x, y - h, w, h * 0.72, 4 * u);
    for (i = 0; i < lamps; i++) { var lx2 = x + w * (lamps === 1 ? 0.5 : 0.08 + 0.84 * i / (lamps - 1)); lantern(c, lx2, y - h + 4.4 * u, 2.5 * u + 0.5, 0.8); windows.push([lx2, RED]); }
    windows.push([x + w / 2, GOLD]);
  }
  function treeAt(c, m, x, y, s, bloom) {
    c.strokeStyle = '#1a0c14'; c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + s * 0.06, y - s * 0.3, x - s * 0.02, y - s * 0.55); c.stroke();
    for (var i = 0; i < (bloom ? 58 : 9); i++) { var a = srand() * 6.2832, d = Math.sqrt(srand()) * s * 0.42, px = x + Math.cos(a) * d * 1.15, py = y - s * 0.72 + Math.sin(a) * d * 0.72;
      if (bloom) { c.fillStyle = ['#e77a9a', '#f6a9bd', '#c65379', '#ffd0da'][Math.floor(srand() * 4)]; c.globalAlpha = 0.85; c.beginPath(); c.arc(px, py, s * 0.035 + srand() * s * 0.035, 0, 7); c.fill(); c.globalAlpha = 1; }
      else { c.fillStyle = '#1c0e18'; c.beginPath(); c.arc(px, py, s * 0.24, 0, 7); c.fill(); }
      if (i % 6 === 0) { m.fillStyle = 'rgba(255,255,255,' + (bloom ? 0.4 : 0.12) + ')'; m.beginPath(); m.arc(px, py, s * 0.2, 0, 7); m.fill(); } }
  }
  function branch(c, x, y, a, len, w, dir) { // peach blossom in the corner of the picture
    var ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len; c.strokeStyle = '#2a1118'; c.lineCap = 'round'; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + ex) / 2 + dir * len * 0.1, (y + ey) / 2 - len * 0.12, ex, ey); c.stroke();
    if (len > 26) { branch(c, x + (ex - x) * 0.55, y + (ey - y) * 0.55, a + 0.62 * dir, len * 0.56, w * 0.6, dir); branch(c, ex, ey, a - 0.34 * dir, len * 0.62, w * 0.62, dir); }
    for (var i = 0; i < 3; i++) { var t = 0.3 + srand() * 0.7, bx = x + (ex - x) * t + (srand() - 0.5) * 9, by = y + (ey - y) * t + (srand() - 0.5) * 9, q = 2.2 + srand() * 2.3; c.fillStyle = srand() < 0.5 ? '#f08fab' : '#f9bccb'; for (var k = 0; k < 5; k++) { c.beginPath(); c.arc(bx + Math.cos(k * 1.2566) * q * 0.8, by + Math.sin(k * 1.2566) * q * 0.8, q * 0.66, 0, 7); c.fill(); } c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(bx, by, q * 0.34, 0, 7); c.fill(); }
  }
  function paintTown() {
    var c = sctx, m = mx, keep = seed, i, x; seed = 88; windows = [];
    c.setTransform(D, 0, 0, D, 0, 0); m.setTransform(1 / LQ, 0, 0, 1 / LQ, 0, 0); m.clearRect(0, 0, W, H);
    function r2(a, b) { return a + (b - a) * srand(); }
    var g = c.createLinearGradient(0, 0, 0, ground); ['#07040f', '#160a20', '#34122c', '#6d2a34'].forEach(function (q, k) { g.addColorStop([0, 0.45, 0.8, 1][k], q); }); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (i = 0; i < W * ground / 3000; i++) { var sy = Math.pow(srand(), 1.35) * ground * 0.95, sx = srand() * W, a = 0.14 + srand() * 0.6; c.fillStyle = 'rgba(255,232,214,' + (a * (1 - sy / ground * 0.85)).toFixed(3) + ')'; var ss = srand() < 0.08 ? 1.7 : 0.95; c.fillRect(sx, sy, ss, ss); }
    var u = clamp(W / 1000, 0.52, 1.25);
    // steep round hills, far away
    [[0.9, 62, '#3f1a34', 0.12], [0.35, 38, '#2a1026', 0.18]].forEach(function (q, z) {
      [c, m].forEach(function (k, j) { k.fillStyle = j ? 'rgba(255,255,255,' + q[3] + ')' : q[2]; k.beginPath(); k.moveTo(-20, H); var s0 = seed; for (var hx = -60 * u; hx < W + 90 * u;) { var hw = (46 + srand() * 90) * u, hh = q[1] * u * (0.45 + srand() * 0.85); k.lineTo(hx, ground + 4); k.bezierCurveTo(hx + hw * 0.16, ground - hh * 0.9, hx + hw * 0.34, ground - hh, hx + hw * 0.52, ground - hh); k.bezierCurveTo(hx + hw * 0.76, ground - hh, hx + hw * 0.86, ground - hh * 0.5, hx + hw, ground + 4); hx += hw * (z ? 0.8 : 0.72); } k.lineTo(W + 20, H); k.closePath(); k.fill(); if (!j) seed = s0; });
    });
    var shore = ground + 12 * u;
    [c, m].forEach(function (k, j) { if (j) k.fillStyle = 'rgba(255,255,255,.3)'; else { var gg = c.createLinearGradient(0, shore - 8 * u, 0, shore + 12 * u); gg.addColorStop(0, '#5b3036'); gg.addColorStop(1, '#2a141e'); k.fillStyle = gg; } k.fillRect(0, shore - 5 * u, W, H); });
    // the houses along the quay, with a tower between them
    var mid = W / 2 + 62 * u, span = Math.min(W * 1.02, 760 * u + 120), hx = W / 2 - span / 2;
    while (hx < W / 2 + span / 2) {
      var hw = r2(30, 54) * u, hh = r2(13, 20) * u;
      if (hx + hw > mid - 24 * u && hx < mid + 24 * u) { hx = mid + 25 * u; continue; }
      if (srand() < 0.42) { treeAt(c, m, hx + 5 * u, shore - 3 * u, r2(26, 38) * u, srand() < 0.62); hx += 13 * u; }
      hall(c, m, hx, shore - 4 * u, hw, hh, u, hw > 42 * u ? 3 : 2); hx += hw + r2(7, 15) * u;
    }
    var ty = shore - 4 * u; [[40, 19], [31, 15], [22, 13]].forEach(function (q) { hall(c, m, mid - q[0] * u / 2, ty, q[0] * u, q[1] * u, u, 2); ty -= q[1] * 1.62 * u; });
    c.fillStyle = '#f2b04c'; c.fillRect(mid - 0.8 * u, ty - 7 * u, 1.6 * u, 9 * u); c.beginPath(); c.arc(mid, ty - 7 * u, 2 * u, 0, 7); c.fill();
    // the river
    lakeTop = shore + 9 * u; lakeBottom = Math.min(H, lakeTop + Math.max(70, (H - lakeTop) * 0.62));
    c.fillStyle = '#1c0c15'; c.fillRect(0, lakeTop - 5 * u, W, 5 * u);
    var lg = c.createLinearGradient(0, lakeTop, 0, lakeBottom); lg.addColorStop(0, '#3c1728'); lg.addColorStop(0.5, '#1f0d1d'); lg.addColorStop(1, '#120812'); c.fillStyle = lg; c.fillRect(0, lakeTop, W, H - lakeTop); m.clearRect(0, lakeTop, W, H - lakeTop);
    for (i = 0; i < 46; i++) { var ly = lakeTop + Math.pow(srand(), 1.6) * (lakeBottom - lakeTop), lw = r2(18, 150) * u * (0.4 + (ly - lakeTop) / 90); c.fillStyle = 'rgba(255,190,160,' + (0.015 + srand() * 0.045).toFixed(3) + ')'; c.fillRect(srand() * W - lw / 2, ly, lw, 1); }
    windows.forEach(function (q) { for (var k = 0; k < 10; k++) { var ww = (4 + srand() * 11) * u * (1 - k * 0.05); c.fillStyle = 'rgba(' + (q[1] === RED ? '255,92,56' : '255,186,104') + ',' + (0.2 * Math.pow(1 - k / 10, 1.4)).toFixed(3) + ')'; c.fillRect(q[0] - ww / 2 + (srand() - 0.5) * 6 * u, lakeTop + 2 + k * 4.6 * u + srand() * 2, ww, 1.2 * u); } });
    // the near bank
    var bank = lakeBottom - 26 * u; plowY = bank + 9 * u;
    [c, m].forEach(function (k, j) { k.beginPath(); k.moveTo(-10, H + 10); k.lineTo(-10, bank); for (var q = -10; q <= W + 10; q += 14) k.lineTo(q, bankY(q, bank, u)); k.lineTo(W + 10, H + 10); k.closePath(); if (j) k.fillStyle = 'rgba(255,255,255,.3)'; else { var bg = c.createLinearGradient(0, bank - 16 * u, 0, H); ['#6b3a3c', '#43232c', '#24121c', '#140a12'].forEach(function (q2, z) { bg.addColorStop([0, 0.12, 0.55, 1][z], q2); }); k.fillStyle = bg; } k.fill(); });
    bankAt = bank; unit = u;
    var gap = clamp(210 * u, 120, 240), tall = 50 * u;
    for (x = (W % gap) / 2 - gap; x < W + gap; x += gap) {
      var ya = bankY(x, bank, u) + 4 * u, yb = bankY(x + gap, bank, u) + 4 * u, sag = (ya + yb) / 2 - tall + 30 * u;
      c.strokeStyle = '#12080d'; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(x, ya); c.lineTo(x, ya - tall); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(x, ya - tall); c.quadraticCurveTo(x + gap / 2, sag, x + gap, yb - tall); c.stroke();
      for (var k = 1; k < 5; k++) { var t = k / 5, py = (1 - t) * (1 - t) * (ya - tall) + 2 * t * (1 - t) * sag + t * t * (yb - tall); lantern(c, x + gap * t, py + 7.5 * u, 5.4 * u + 0.6, 1); }
    }
    var bl = clamp(W * 0.085, 40, 92); branch(c, -6, ground * 0.2, 0.32, bl, 5 * u, 1); branch(c, W + 6, ground * 0.34, 2.86, bl * 0.86, 4.4 * u, -1);
    seed = keep;
  }
  var bankAt = 0, unit = 1;
  function bankY(x, b, u) { return b - Math.sin(x * 0.006 + 1.1) * 9 * u - Math.sin(x * 0.017 + 2) * 3.4 * u; }

  // ---------- sparks ----------
  var sparks = [], shells = [], flashes = [], letters = [], smoke = [], time = 0;
  function spark(x, y, vx, vy, life, c, o) {
    if (sparks.length > 2600) return;
    o = o || {};
    sparks.push({ x: x, y: y, lx: x, ly: y, vx: vx, vy: vy, age: 0, life: life, c: c, c2: o.c2, drag: o.drag === undefined ? 1.7 : o.drag, g: o.g === undefined ? 46 : o.g, w: o.w || 1.5, tw: o.tw || 0, lag: o.lag || 6, crackle: o.crackle || 0 });
  }
  function flash(x, y, c, p) { flashes.push({ x: x, y: y, c: COLORS[c], p: p, age: 0 }); if (flashes.length > 9) flashes.shift(); }
  function puff(x, y, n, s) { if (calm) return; for (var i = 0; i < n; i++) smoke.push({ x: x + r(-s, s) * 0.4, y: y + r(-s, s) * 0.4, s: s * r(0.6, 1.1), vx: r(-3, 9), age: 0, life: r(3.5, 6) }); if (smoke.length > 34) smoke.splice(0, smoke.length - 34); }

  var size = function () { return clamp(Math.min(W * 1.5, (ground - 40) * 1.7) / 720, 0.62, 1.9); };
  var KINDS = {
    blossom: function (x, y, s, c) {
      var a0 = r(0, 1.2), yellow = c === GOLD || c === AMBER; for (var k = 0; k < 5; k++) { var a = a0 + k * 1.2566, ca = Math.cos(a), sa = Math.sin(a);
        for (var j = 0; j < 22; j++) { var t = j / 22 * 6.2832, px = 150 + Math.cos(t) * 82, py = Math.sin(t) * 74; spark(x, y, (ca * px - sa * py) * s, (sa * px + ca * py) * s, r(2, 2.4), yellow ? GOLD : PINK, { g: 24, tw: 0.4 }); } }
      ball(x, y, 26, 58 * s, 1.5, yellow ? RED : GOLD, { tw: 0.4 });
    },
    peony: function (x, y, s, c) { var c2 = rnd() < 0.3 ? (c === GOLD ? RED : GOLD) : undefined; ball(x, y, 130, 225 * s, 1.9, c, { c2: c2, w: 1.9 }); ball(x, y, 36, 90 * s, 1.2, WHITE, {}); },
    twin: function (x, y, s, c) { ball(x, y, 110, 235 * s, 1.9, c, { w: 1.9 }); ball(x, y, 56, 120 * s, 1.7, c === WHITE ? RED : WHITE, { tw: 1 }); },
    willow: function (x, y, s) { ball(x, y, 120, 185 * s, 3.3, GOLD, { drag: 1.15, g: 58, lag: 2.6, w: 1.5, tw: 0.5 }); },
    crackle: function (x, y, s) { ball(x, y, 100, 205 * s, 1.6, AMBER, { crackle: 1, tw: 1, w: 1.9 }); },
    ring: function (x, y, s, c) { var t = r(0.25, 0.6), a0 = r(-0.5, 0.5); for (var i = 0; i < 54; i++) { var a = i / 54 * 6.2832, px = Math.cos(a) * 200 * s, py = Math.sin(a) * 200 * s * t; spark(x, y, px * Math.cos(a0) - py * Math.sin(a0), px * Math.sin(a0) + py * Math.cos(a0), 1.7, c, {}); } ball(x, y, 34, 70 * s, 1.3, WHITE, {}); },
    snowflake: function (x, y, s) {
      var a0 = r(0, 1); for (var k = 0; k < 6; k++) { var a = a0 + k * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a);
        for (var j = 1; j <= 11; j++) spark(x, y, ca * j * 21 * s, sa * j * 21 * s, r(1.9, 2.3), j % 3 ? WHITE : BLUE, { g: 26, tw: 0.5 });
        [5, 8].forEach(function (b) { for (var q = 1; q <= 3; q++) [-1, 1].forEach(function (d) { var e = a + d * 1.02; spark(x, y, (ca * b * 21 + Math.cos(e) * q * 20) * s, (sa * b * 21 + Math.sin(e) * q * 20) * s, r(1.9, 2.2), BLUE, { g: 26, tw: 0.5 }); }); }); }
    },
    star: function (x, y, s, c) {
      var a0 = -1.5708 + r(-0.2, 0.2), v = []; for (var k = 0; k < 11; k++) { var q = k % 2 ? 0.42 : 1; v.push([Math.cos(a0 + k * 0.6283) * q, Math.sin(a0 + k * 0.6283) * q]); }
      for (k = 0; k < 10; k++) for (var j = 0; j < 8; j++) { var t = j / 8; spark(x, y, (v[k][0] + (v[k + 1][0] - v[k][0]) * t) * 250 * s, (v[k][1] + (v[k + 1][1] - v[k][1]) * t) * 250 * s, r(1.9, 2.3), c === WHITE ? GOLD : c, { g: 24, tw: 0.4 }); }
      ball(x, y, 26, 60 * s, 1.2, WHITE, {});
    },
    heart: function (x, y, s) { for (var i = 0; i < 84; i++) { var t = i / 84 * 6.2832, hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); spark(x, y, hx * 12.4 * s, hy * 12.4 * s, r(2.1, 2.5), i % 5 ? RED : PINK, { g: 24, tw: 0.4 }); } }
  };
  function ball(x, y, n, sp, life, c, o) {
    if (calm) n = Math.round(n * 0.4);
    for (var i = 0; i < n; i++) {
      var a = r(0, 6.2832), z = r(-1, 1), q = Math.sqrt(1 - z * z), v = sp * r(0.88, 1.06);
      spark(x, y, Math.cos(a) * q * v, z * v, life * r(0.72, 1.08), c, o);
    }
  }
  function launch(x, y, kind, c, delay, then, scale) {
    var sx = clamp(x + r(-60, 60) * unit, W * 0.06, W * 0.94);
    shells.push({ sx: sx, sy: lakeTop - 2, x: sx, y: lakeTop, tx: x, ty: y, t: -(delay || 0), T: r(0.95, 1.15) * clamp((lakeTop - y) / 420, 0.72, 1.15), kind: kind, c: c, then: then, scale: scale || 1, whistled: false });
  }
  function burst(s) {
    var k = size();
    if (party && s.kind === 'snowflake') s.kind = 'star'; if (lunar && s.kind === 'snowflake') s.kind = 'blossom'; if (magi && s.kind === 'snowflake') s.kind = 'star';
    if (s.then) { s.then(s.x, s.y); flash(s.x, s.y, s.c, 0.95); puff(s.x, s.y, 3, 70 * k); sound.boom(0.85, s.x / W); return; }
    KINDS[s.kind](s.x, s.y, k * s.scale * r(0.8, 1.12), s.c);
    flash(s.x, s.y, s.kind === 'willow' || s.kind === 'crackle' ? GOLD : s.kind === 'snowflake' ? BLUE : s.kind === 'heart' ? RED : s.c, 1);
    puff(s.x, s.y, 4, 84 * k); sound.boom(1, s.x / W); if (s.kind === 'crackle' || s.kind === 'willow') sound.crackle(s.x / W);
  }

  // ---------- words ----------
  var FONT = (T.font ? "'" + T.font + "', " : '') + "'Geist', 'Helvetica Neue', 'Noto Sans', system-ui, sans-serif";
  var tc = doc.createElement('canvas'), tx2 = tc.getContext('2d', { willReadFrequently: true });
  function pieces(text) {
    if (/\s/.test(text)) return { list: text.split(' '), glue: ' ' };
    if (/[\u3040-\u30ff\u3400-\u9fff]/.test(text)) {
      try { return { list: Array.from(new Intl.Segmenter(T.lang, { granularity: 'word' }).segment(text), function (q) { return q.segment; }), glue: '' }; } catch (e) { return { list: Array.from(text), glue: '' }; }
    }
    return { list: [text], glue: ' ' };
  }
  function layout(text, zw, zh) {
    var p = pieces(text), n = p.list.length, best = null;
    tx2.font = '600 100px ' + FONT;
    for (var k = 1; k <= Math.min(4, n); k++) {
      // spread the words over k lines as evenly as possible
      var widths = p.list.map(function (w) { return tx2.measureText(w).width; }), lines = null, lo = Math.max.apply(null, widths), hi = tx2.measureText(p.list.join(p.glue)).width + 1;
      for (var it = 0; it < 14; it++) {
        var midW = (lo + hi) / 2, out = [], cur = '';
        p.list.forEach(function (w) { var next = cur ? cur + p.glue + w : w; if (cur && tx2.measureText(next).width > midW) { out.push(cur); cur = w; } else cur = next; }); out.push(cur);
        if (out.length <= k) { hi = midW; lines = out; } else lo = midW;
      }
      if (!lines) continue;
      var wide = Math.max.apply(null, lines.map(function (l) { return tx2.measureText(l).width; }));
      var f = Math.min(zw / wide * 100, zh / (lines.length * 1.04), W < 700 ? 118 : root.classList.contains('tv') ? 330 : 176);
      if (!best || f > best.f * 1.06) best = { f: f, lines: lines };
    }
    return best;
  }
  var wordBox = null;
  function points(line, f, cx, cy, budget) {
    var q = 1, w = Math.ceil(measure(line, f) + f * 0.5), h = Math.ceil(f * 1.5);
    tc.width = w; tc.height = h; tx2.font = '600 ' + f + 'px ' + FONT; tx2.textBaseline = 'middle'; tx2.textAlign = 'center'; tx2.fillStyle = '#fff';
    tx2.fillText(line, w / 2, h / 2);
    var d = tx2.getImageData(0, 0, w, h).data, area = 0, i;
    for (i = 3; i < d.length; i += 4 * 3) if (d[i] > 120) area++;
    area *= 3;
    var step = Math.max(W < 700 ? 3.3 : 3.6, Math.sqrt(area / budget)), out = [];
    for (var y = step / 2, row = 0; y < h; y += step * 0.87, row++) for (var x = (row % 2) * step / 2; x < w; x += step) {
      var X = Math.round(x + (rnd() - 0.5) * step * 0.35), Y = Math.round(y + (rnd() - 0.5) * step * 0.35);
      if (X >= 0 && Y >= 0 && X < w && Y < h && d[(Y * w + X) * 4 + 3] > 120) out.push([cx - w / 2 + X, cy - h / 2 + Y]);
    }
    return { p: out, step: step };
  }
  function measure(line, f) { tx2.font = '600 ' + f + 'px ' + FONT; return tx2.measureText(line).width; }
  var area = null;
  function zone() {
    if (area) return { top: area[0], bottom: area[1], w: W * 0.9 };
    var top = 74, bottom = ground - 54 * unit, el = doc.getElementById('panel');
    if (el && el.offsetParent && !root.classList.contains('tv')) { var b = el.getBoundingClientRect(), p = fxC.getBoundingClientRect(); if (b.height) bottom = Math.min(bottom, b.top - p.top - 30); }
    if (root.classList.contains('tv')) top = H * 0.08;
    return { top: top, bottom: Math.max(bottom, top + 90), w: Math.min(W * 0.9, 1040) };
  }
  // Writes a text in the sky: one rocket per line, and every spark flies to its own place in a letter.
  function write(text, c, hold, delay, instant) {
    if (!text) return 0;
    var z = zone(), l = layout(text, z.w, (z.bottom - z.top) * 0.86), total = l.lines.length * l.f * 1.04, y = (z.top + z.bottom) / 2 - total / 2 + l.f * 0.52;
    var budget = (W < 700 ? 620 : 980) / l.lines.length;
    wordBox = [y - l.f * 0.6, y - l.f * 0.6 + total];
    l.lines.forEach(function (line, i) {
      var cy = y + i * l.f * 1.04, set = points(line, l.f, W / 2, cy, budget), col = Array.isArray(c) ? c[i % c.length] : c;
      var go = function (bx, by) {
        var k = Math.max(0.95, set.step * 0.6);
        set.p.forEach(function (p) {
          letters.push({ x0: bx, y0: by, x: bx, y: by, lx: bx, ly: by, tx: p[0], ty: p[1], age: 0, fly: instant ? r(0.16, 0.26) : r(0.62, 0.98), hold: hold + r(-0.12, 0.5), c: rnd() < 0.2 ? WHITE : col, s: k * r(0.8, 1.2), ph: r(0, 6.28), sp: r(5, 13) });
        });
        ball(bx, by, 26, 250 * size(), 0.9, WHITE, { tw: 1 });
      };
      if (instant) { go(W / 2, cy); flash(W / 2, cy, col, 0.6); sound.boom(0.5, 0.5); }
      else launch(W / 2 + (i % 2 ? 1 : -1) * Math.min(90, W * 0.08) * (l.lines.length > 1 ? 1 : 0), cy, 'words', col, (delay || 0) + i * 0.28, go);
    });
    return hold + 1.95;
  }

  // ---------- drawing ----------
  var dots = COLORS.map(function (c) {
    var k = doc.createElement('canvas'); k.width = k.height = 48; var g2 = k.getContext('2d'), g = g2.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.13, 'rgba(255,255,255,.9)'); g.addColorStop(0.27, 'rgba(' + c + ',.95)'); g.addColorStop(0.5, 'rgba(' + c + ',.2)'); g.addColorStop(1, 'rgba(' + c + ',0)');
    g2.fillStyle = g; g2.fillRect(0, 0, 48, 48); return k;
  });
  var fog = (function () { var k = doc.createElement('canvas'); k.width = k.height = 64; var q = k.getContext('2d'), g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(180,195,230,.5)'); g.addColorStop(1, 'rgba(180,195,230,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); return k; })();
  var A = 7;
  function draw(dt) {
    var i, s, c = ctx, buckets = {};
    c.setTransform(D, 0, 0, D, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    // smoke, lit by the bursts around it
    var glowNow = 0; flashes.forEach(function (f) { glowNow += f.v || 0; });
    for (i = smoke.length - 1; i >= 0; i--) {
      s = smoke[i]; s.age += dt; if (s.age > s.life) { smoke.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y -= 3 * dt; var q = s.age / s.life, sz = s.s * (1 + q * 1.5);
      c.globalAlpha = 0.045 * (1 - q) * clamp(0.35 + glowNow, 0, 1.4); c.drawImage(fog, s.x - sz, s.y - sz, sz * 2, sz * 2);
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    function seg(x1, y1, x2, y2, col, al, w) {
      var k = col * 100 + Math.min(A - 1, Math.floor(al * A)) * 10 + (w > 1.7 ? 1 : 0);
      (buckets[k] || (buckets[k] = [])).push(x1, y1, x2, y2);
    }
    // rockets
    for (i = shells.length - 1; i >= 0; i--) {
      s = shells[i]; s.t += dt; if (s.t < 0) continue;
      if (!s.whistled) { s.whistled = true; sound.lift(s.sx / W); }
      var e = clamp(s.t / s.T, 0, 1), k = 1 - Math.pow(1 - e, 2.3), ox = s.x, oy = s.y;
      s.x = s.sx + (s.tx - s.sx) * k + Math.sin(e * 9 + s.sx) * 2 * (1 - e); s.y = s.sy + (s.ty - s.sy) * k;
      if (e >= 1) { shells.splice(i, 1); burst(s); continue; }
      seg(ox, oy + 3, s.x, s.y, GOLD, 0.9 * (1 - e * 0.55), 2);
      if (rnd() < dt * 90) spark(s.x, s.y + 3, r(-9, 9), r(14, 60), r(0.25, 0.7), GOLD, { drag: 2.4, g: 40, w: 1, tw: 1, lag: 16 });
    }
    // sparks
    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i]; s.age += dt; var p = s.age / s.life;
      if (p >= 1) {
        if (s.crackle && !calm) for (var n = 0; n < 3; n++) spark(s.x, s.y, r(-46, 46), r(-46, 46), r(0.12, 0.34), WHITE, { drag: 4, g: 20, w: 1, lag: 22 });
        sparks[i] = sparks[sparks.length - 1]; sparks.pop(); continue;
      }
      var dr = Math.exp(-s.drag * dt); s.vx *= dr; s.vy = s.vy * dr + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      var lg = 1 - Math.exp(-s.lag * dt); s.lx += (s.x - s.lx) * lg; s.ly += (s.y - s.ly) * lg;
      var al = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45; if (s.tw && p > 0.35 && rnd() < s.tw * 0.5) al *= 0.15; if (al < 0.03) continue;
      var col = s.c2 !== undefined && p > 0.5 ? s.c2 : s.c, mxx = (s.x + s.lx) / 2, my = (s.y + s.ly) / 2;
      seg(s.lx, s.ly, mxx, my, col, al * 0.36, s.w); seg(mxx, my, s.x, s.y, col, al * 0.95, s.w);
    }
    // sparks that are part of a letter; laid over each other instead of added up, so they keep their colour
    c.lineCap = 'round'; c.globalCompositeOperation = 'source-over';
    for (i = letters.length - 1; i >= 0; i--) {
      s = letters[i]; s.age += dt; var a2 = s.age;
      if (a2 < s.fly) {
        var f = a2 / s.fly, z = 1 - Math.pow(1 - f, 3.4), px = s.x, py = s.y;
        s.x = s.x0 + (s.tx - s.x0) * z; s.y = s.y0 + (s.ty - s.y0) * z + Math.sin(f * 3.1416) * 7;
        seg(px - (s.x - px) * 1.6, py - (s.y - py) * 1.6, s.x, s.y, s.c, 0.62, 1.4); c.globalAlpha = 0.9; dot(s, s.s * 2.1); continue;
      }
      if (a2 > s.fly + s.hold) {
        if (!calm || rnd() < 0.3) spark(s.x, s.y, r(-26, 26), r(-22, 18), r(0.7, 1.7), s.c, { g: 74, drag: 1.1, w: 1.2, tw: 0.9, lag: 6 });
        letters[i] = letters[letters.length - 1]; letters.pop(); continue;
      }
      var settle = Math.min(1, (a2 - s.fly) / 0.5), tw = 0.72 + 0.28 * Math.sin(time * s.sp + s.ph), late = clamp((s.fly + s.hold - a2) / 0.6, 0.5, 1);
      s.x = s.tx; s.y = s.ty + (a2 - s.fly) * 1.5; c.globalAlpha = (1 - 0.06 * settle) * (calm ? 1 : tw) * late; dot(s, s.s * (2.7 - 0.5 * settle));
    }
    function dot(o, w2) { c.drawImage(dots[o.c], o.x - w2, o.y - w2, w2 * 2, w2 * 2); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'lighter';
    for (var key in buckets) {
      var b = buckets[key], kk = +key, cc = COLORS[Math.floor(kk / 100)], alpha = (Math.floor(kk / 10) % 10 + 1) / A;
      c.strokeStyle = 'rgba(' + cc + ',' + alpha.toFixed(2) + ')'; c.lineWidth = kk % 10 ? 2.3 : 1.45; c.beginPath();
      for (i = 0; i < b.length; i += 4) { c.moveTo(b[i], b[i + 1]); c.lineTo(b[i + 2], b[i + 3]); }
      c.stroke();
    }
    // bloom: the same picture, small and blurred, laid over itself
    var from = fxC, many = clamp(1 - letters.length / 1700, 0.4, 1), n5 = chain.length;
    for (i = 0; i < n5; i++) { var ch = chain[i]; ch.x.globalCompositeOperation = 'copy'; ch.x.globalAlpha = 1; ch.x.drawImage(from, 0, 0, ch.c.width, ch.c.height); from = ch.c; }
    for (i = n5 - 2; i >= 1; i--) { ch = chain[i]; ch.x.globalCompositeOperation = 'lighter'; ch.x.globalAlpha = 0.85; ch.x.drawImage(chain[i + 1].c, 0, 0, ch.c.width, ch.c.height); }
    c.globalAlpha = 0.95 * many; c.drawImage(bloomA, 0, 0, W, H); c.globalAlpha = 1;
    if (bare) { for (i = flashes.length - 1; i >= 0; i--) { flashes[i].age += dt; if (flashes[i].age > 2.6) flashes.splice(i, 1); } c.globalCompositeOperation = 'source-over'; return; }
    // light on the snow
    lx.globalCompositeOperation = 'source-over'; lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, light.width, light.height); lx.setTransform(1 / LQ, 0, 0, 1 / LQ, 0, 0); lx.globalCompositeOperation = 'lighter';
    var any = false;
    for (i = flashes.length - 1; i >= 0; i--) {
      f = flashes[i]; f.age += dt; f.v = f.p * (f.age < 0.06 ? f.age / 0.06 : Math.exp(-(f.age - 0.06) * 1.9)); if (f.age > 2.6) { flashes.splice(i, 1); continue; }
      var R = W * 0.62 + 160, v = f.v * (calm ? 0.35 : 1); any = true;
      var gr = lx.createRadialGradient(f.x, ground, 0, f.x, ground, R); gr.addColorStop(0, 'rgba(' + f.c + ',' + (0.5 * v).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + f.c + ',0)');
      lx.fillStyle = gr; lx.fillRect(0, ground - 120, W, H);
      var hr = 260 * size(), hg = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, hr); hg.addColorStop(0, 'rgba(' + f.c + ',' + (0.17 * v).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(' + f.c + ',0)');
      c.fillStyle = hg; c.fillRect(f.x - hr, f.y - hr, hr * 2, hr * 2);
    }
    if (letters.length) {
      any = true; var ln = letters[0], la = Math.min(1, letters.length / 420) * 0.26, lc = COLORS[ln.c === WHITE ? GOLD : ln.c], g3 = lx.createRadialGradient(W / 2, ground, 0, W / 2, ground, W * 0.6 + 120);
      g3.addColorStop(0, 'rgba(' + lc + ',' + la.toFixed(3) + ')'); g3.addColorStop(1, 'rgba(' + lc + ',0)'); lx.fillStyle = g3; lx.fillRect(0, ground - 120, W, H);
    }
    if (any) { lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'destination-in'; lx.drawImage(mask, 0, 0); c.drawImage(light, 0, 0, W, H); }
    // the sky once more, upside down in the ice
    var lh = Math.min(lakeBottom, H) - lakeTop, strips = 12;
    c.save(); c.beginPath(); c.moveTo(0, lakeTop); c.lineTo(W, lakeTop); for (var bx = W; bx >= 0; bx -= 40) c.lineTo(bx, bankY(bx, bankAt, unit) - 1); c.lineTo(0, bankY(0, bankAt, unit) - 1); c.closePath(); c.clip();
    var srcH = lakeTop / BA;
    for (i = 0; i < strips; i++) {
      var y0 = i / strips, y1 = (i + 1) / strips, sy0 = srcH * (1 - y1), sh = srcH / strips, wob = Math.sin(time * 1.6 + i * 1.7) * (1.2 + i * 0.35) * (party || lunar ? 2.2 : 1);
      c.globalAlpha = 0.62 * (1 - y0 * 0.72);
      var a0 = Math.round((lakeTop + lh * y0) * D) / D, a1 = Math.round((lakeTop + lh * y1) * D) / D; c.save(); c.translate(wob, a1); c.scale(1, -1); c.drawImage(bloomA, 0, sy0, bloomA.width, sh, 0, 0, W, a1 - a0); c.restore();
    }
    c.restore(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (lunar) drawRiver(dt); else if (party) drawBalloons(dt); else if (magi) drawKings(dt); else if (witch) drawBefana(dt); else drawPlow(dt);
  }

  // ---------- balloons, for a birthday ----------
  var balloons = [];
  function drawBalloons(dt) {
    var c = ctx, cols = ['#ff5f6d', '#ffcd78', '#6fc3ff', '#ff9ec4', '#7ce8c4'];
    while (balloons.length < 5) { var b0 = balloons.length; balloons.push({ x: [0.045, 0.935, 0.105, 0.975, 0.03][b0], y: ground * [0.36, 0.5, 0.86, 1.02, 1.36][b0], c: cols[b0], ph: b0 * 1.7, v: 11 + b0 % 3, s: [1.05, 0.9, 0.8, 1, 0.88][b0] }); }
    balloons.forEach(function (b, i) {
      b.y -= b.v * dt; if (b.y < -70) { b.y = lakeBottom + 40; }
      var x = b.x * W + Math.sin(time * 0.5 + b.ph) * 9, w = 15 * b.s * Math.max(0.72, unit), h = w * 1.22, tilt = Math.sin(time * 0.5 + b.ph + 1.2) * 0.1;
      c.save(); c.translate(x, b.y); c.rotate(tilt);
      c.strokeStyle = 'rgba(230,235,250,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, h + 3); c.bezierCurveTo(5, h + 18, -6, h + 30, 2, h + 46); c.stroke();
      c.fillStyle = b.c; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 6.2832); c.fill(); c.beginPath(); c.moveTo(-3, h + 4); c.lineTo(3, h + 4); c.lineTo(0, h - 1); c.closePath(); c.fill();
      var g = c.createRadialGradient(-w * 0.35, -h * 0.4, 0, 0, 0, h * 1.15); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(0.28, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(8,6,26,.55)'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 6.2832); c.fill();
      c.restore();
    });
  }

  // ---------- a small boat and falling petals, for Lunar New Year ----------
  var boat = { x: -0.12, dir: 1 }, petals = [];
  function drawRiver(dt) {
    var c = ctx, i, s = 0.95 * Math.max(0.72, unit), y = lakeTop + (bankAt - lakeTop) * 0.5 + Math.sin(time * 0.9) * 0.9; boat.x += boat.dir * 0.0105 * dt * (900 / Math.max(W, 380)); if (boat.x > 1.12) boat.x = -0.12;
    c.save(); c.translate(boat.x * W, y); c.rotate(Math.sin(time * 0.7) * 0.018); c.scale(s, s);
    c.fillStyle = 'rgba(8,3,8,.4)'; c.beginPath(); c.ellipse(0, 6, 34, 3.4, 0, 0, 6.2832); c.fill();
    c.fillStyle = '#1b0b10'; c.beginPath(); c.moveTo(-38, -5); c.quadraticCurveTo(-26, 7, 0, 7); c.quadraticCurveTo(26, 7, 38, -6); c.quadraticCurveTo(20, 0, 0, 0); c.quadraticCurveTo(-20, 0, -38, -5); c.fill();
    c.fillStyle = '#ffbf6a'; c.fillRect(-11, -9, 21, 9); c.fillStyle = '#4a2119'; c.beginPath(); c.moveTo(-16, -1); c.quadraticCurveTo(-14, -16, 0, -16); c.quadraticCurveTo(14, -16, 15, -1); c.lineTo(10, -1); c.quadraticCurveTo(9, -10, 0, -10); c.quadraticCurveTo(-10, -10, -11, -1); c.closePath(); c.fill();
    c.strokeStyle = '#1b0b10'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(27, -2); c.quadraticCurveTo(29, -20, 34, -21); c.stroke(); lantern(c, 34, -15, 4.6, 0.95); c.restore();
    for (i = 0; i < 5; i++) { c.fillStyle = 'rgba(255,110,64,' + (0.22 - i * 0.04) + ')'; var ww = (12 - i) * s; c.fillRect(boat.x * W + 34 * s - ww / 2 + Math.sin(time * 2 + i * 1.6) * 2.4, y + (9 + i * 4) * s, ww, 1.2 * s); }
    if (calm) return; while (petals.length < (W < 700 ? 16 : 28)) petals.push({ x: rnd() * W, y: rnd() * H, v: r(13, 27), s: r(2, 4), ph: r(0, 6), c: pick(['#f08fab', '#f9bccb', '#ffd9e0']) });
    petals.forEach(function (p) { p.y += p.v * dt; p.x += (Math.sin(time * 0.8 + p.ph) * 11 + 9) * dt; if (p.y > bankAt + 30 * unit || p.x > W + 12) { p.y = -8; p.x = rnd() * W * 1.05 - 12; } c.save(); c.translate(p.x, p.y); c.rotate(time * 0.7 + p.ph); c.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(time * 1.3 + p.ph))); c.globalAlpha = 0.72; c.fillStyle = p.c; c.beginPath(); c.moveTo(0, -p.s); c.quadraticCurveTo(p.s * 1.1, -p.s * 0.4, 0, p.s); c.quadraticCurveTo(-p.s * 1.1, -p.s * 0.4, 0, -p.s); c.fill(); c.restore(); });
  }

  // ---------- Epiphany: the Befana on her broom (Italy), or the three kings on their camels (Spain, Latin America) ----------
  var befana = { x: T.size ? 0.04 : 0.33, dust: [] }, kings = { x: 0.3 };
  function star4(c, x, y, s) { c.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? s * 0.2 : s; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.closePath(); c.fill(); }
  function drawBefana(dt) {
    var c = ctx, s = 1.05 * Math.max(0.78, unit), b = befana; b.x += dt * 46 * s / W; if (b.x * W > W + 110 * s) { b.x = -110 * s / W; }
    var x = b.x * W, y = ground * 0.83 + Math.sin(time * 1.3) * 7 * s, tilt = -0.07 + Math.sin(time * 1.3 + 1) * 0.045;
    if (!calm && rnd() < dt * 26) b.dust.push({ x: x - 50 * s, y: y + 9 * s + r(-5, 5) * s, vx: r(-16, -4), vy: r(4, 16), age: 0, life: r(0.9, 2.1), s: r(1.6, 4.4) * s, c: pick(['#ffd98a', '#ffe9bd', '#ffb9cf', '#bfe3ff']) });
    for (var i = b.dust.length - 1; i >= 0; i--) { var d = b.dust[i]; d.age += dt; if (d.age > d.life) { b.dust.splice(i, 1); continue; } d.x += d.vx * dt; d.y += d.vy * dt; c.globalAlpha = (1 - d.age / d.life) * (0.65 + 0.35 * Math.sin(time * 11 + i)); c.fillStyle = d.c; star4(c, d.x, d.y, d.s); }
    c.globalAlpha = 1; c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
    var halo = c.createRadialGradient(0, -14, 4, 0, -14, 74); halo.addColorStop(0, 'rgba(150,172,232,.3)'); halo.addColorStop(1, 'rgba(150,172,232,0)'); c.fillStyle = halo; c.fillRect(-80, -90, 160, 150);
    // broom
    c.strokeStyle = '#b98550'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-34, 9); c.lineTo(46, 3); c.stroke();
    c.fillStyle = '#d9a95c'; c.beginPath(); c.moveTo(-31, 5); c.quadraticCurveTo(-46, -1, -64, 0); c.lineTo(-60, 5); c.lineTo(-67, 9); c.lineTo(-59, 13); c.lineTo(-63, 20); c.quadraticCurveTo(-44, 20, -30, 13); c.closePath(); c.fill();
    c.strokeStyle = '#8a5d2c'; c.lineWidth = 1; c.beginPath(); c.moveTo(-36, 6); c.lineTo(-58, 4); c.moveTo(-36, 9); c.lineTo(-60, 10); c.moveTo(-36, 12); c.lineTo(-57, 16); c.stroke(); c.strokeStyle = '#c8372f'; c.lineWidth = 3; c.beginPath(); c.moveTo(-32, 5); c.lineTo(-31, 13); c.stroke();
    // sack with presents
    c.fillStyle = '#9a6a3c'; c.beginPath(); c.moveTo(-13, -22); c.bezierCurveTo(-36, -34, -44, -4, -29, 3); c.bezierCurveTo(-18, 7, -9, 0, -9, -12); c.closePath(); c.fill(); c.fillStyle = '#c8372f'; rr(c, -31, -32, 9, 10, 1.5); c.fill(); c.fillStyle = '#ffd98a'; c.fillRect(-27.6, -32, 2, 10); c.fillStyle = '#4f8f6b'; rr(c, -22, -35, 8, 11, 1.5); c.fill(); c.fillStyle = '#b17c48'; c.fillRect(-22.5, -13, 7, 7);
    // skirt, leg and shoe
    c.fillStyle = '#4a4f9c'; c.beginPath(); c.moveTo(-8, -12); c.bezierCurveTo(-17, 2, -15, 12, -9, 17); c.lineTo(15, 15); c.bezierCurveTo(17, 4, 12, -8, 7, -13); c.closePath(); c.fill(); c.fillStyle = '#ffcd78'; rr(c, -6, 5, 7, 7, 1); c.fill(); c.fillStyle = '#e98aa6'; rr(c, 5, 0, 6, 6, 1); c.fill();
    c.strokeStyle = '#e9dcc8'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(9, 14); c.lineTo(17, 21); c.stroke(); c.fillStyle = '#6b3f24'; c.beginPath(); c.moveTo(14, 20); c.lineTo(19, 18); c.quadraticCurveTo(28, 21, 26, 25); c.lineTo(16, 25); c.closePath(); c.fill();
    // shawl and arm
    c.fillStyle = '#b53a3f'; c.beginPath(); c.moveTo(-10, -11); c.bezierCurveTo(-12, -26, -3, -33, 5, -31); c.bezierCurveTo(13, -28, 14, -18, 11, -9); c.closePath(); c.fill(); c.strokeStyle = '#8f2a31'; c.lineWidth = 5.4; c.beginPath(); c.moveTo(3, -21); c.quadraticCurveTo(13, -14, 24, 1); c.stroke(); c.fillStyle = '#f0c9a4'; c.beginPath(); c.arc(25, 3, 3, 0, 7); c.fill();
    // head: kerchief, hooked nose, grey hair, glasses and a smile
    c.fillStyle = '#f0c9a4'; c.beginPath(); c.arc(9, -38, 8.4, 0, 7); c.fill(); c.beginPath(); c.moveTo(15, -41); c.quadraticCurveTo(25, -38, 21, -33); c.quadraticCurveTo(18, -35, 14, -35); c.closePath(); c.fill();
    c.strokeStyle = '#8c4a3a'; c.lineWidth = 1.2; c.beginPath(); c.arc(13, -34, 3, 0.3, 1.7); c.stroke(); c.fillStyle = '#26202e'; c.beginPath(); c.arc(13.4, -40, 1.1, 0, 7); c.fill(); c.strokeStyle = '#26202e'; c.lineWidth = 0.9; c.beginPath(); c.arc(13.4, -40, 3, 0, 7); c.stroke();
    c.strokeStyle = '#d5d9e6'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(12, -46); c.quadraticCurveTo(7, -45, 5, -39); c.stroke();
    c.fillStyle = '#7a4fa3'; c.beginPath(); c.moveTo(14, -47); c.bezierCurveTo(4, -53, -6, -44, -3, -33); c.quadraticCurveTo(0, -28, 8, -29.5); c.quadraticCurveTo(3, -38, 14, -47); c.fill(); c.beginPath(); c.moveTo(-2, -36); c.quadraticCurveTo(-13, -36 + Math.sin(time * 6) * 2, -17, -30 + Math.sin(time * 6) * 3); c.quadraticCurveTo(-8, -30, -1, -31); c.fill(); c.fillStyle = '#ffd98a'; [[1, -44], [-1, -37], [5, -49]].forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 1.1, 0, 7); c.fill(); });
    c.restore();
  }
  function camel(c, step, robe, trim, gift) {
    var coat = '#c79a62', dark = '#a47a48', i;
    c.lineCap = 'round'; c.lineJoin = 'round';
    [[-15, 2.4, 1], [13, 0.9, 1], [-11, 0, 0], [17, 3.4, 0]].forEach(function (q) { var a = Math.sin(step + q[1]) * 5; c.strokeStyle = q[2] ? dark : coat; c.lineWidth = 4; c.beginPath(); c.moveTo(q[0], -24); c.quadraticCurveTo(q[0] + a * 0.2, -13, q[0] + a, -1.6); c.stroke(); });
    c.fillStyle = coat; c.beginPath(); c.ellipse(1, -30, 22, 9.4, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(-14, -34); c.quadraticCurveTo(-1, -56, 11, -34); c.fill();
    c.strokeStyle = coat; c.lineWidth = 7; c.beginPath(); c.moveTo(18, -30); c.bezierCurveTo(33, -25, 27, -46, 34, -55); c.stroke(); c.beginPath(); c.ellipse(38, -56.5, 8, 4.3, 0.18, 0, 7); c.fill(); c.beginPath(); c.moveTo(32, -58); c.lineTo(30.5, -64); c.lineTo(35, -60); c.fill();
    c.fillStyle = '#2a1c12'; c.beginPath(); c.arc(38, -58, 0.9, 0, 7); c.fill(); c.strokeStyle = trim; c.lineWidth = 1.4; c.beginPath(); c.moveTo(41, -60.5); c.lineTo(41.5, -52.8); c.moveTo(41, -56); c.quadraticCurveTo(30, -44, 12, -48); c.stroke(); c.strokeStyle = dark; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -32); c.quadraticCurveTo(-27, -28, -25, -19); c.stroke();
    // saddle cloth
    c.fillStyle = trim; c.beginPath(); c.moveTo(-12, -40); c.lineTo(10, -40); c.lineTo(12, -24); c.lineTo(-14, -24); c.closePath(); c.fill(); c.fillStyle = robe; c.fillRect(-13, -28, 24, 2.4); for (i = -12; i < 12; i += 4) { c.beginPath(); c.arc(i + 1, -23, 1.2, 0, 7); c.fill(); }
    // king
    c.fillStyle = robe; c.beginPath(); c.moveTo(-10, -42); c.bezierCurveTo(-11, -60, -5, -68, 1, -68); c.bezierCurveTo(8, -67, 9, -54, 9, -41); c.quadraticCurveTo(11, -33, 5, -30); c.lineTo(-3, -36); c.closePath(); c.fill(); c.fillStyle = trim; c.beginPath(); c.ellipse(0.5, -66.5, 6.4, 2.5, 0, 0, 7); c.fill();
    c.fillStyle = gift[1]; c.beginPath(); c.arc(1.2, -73, 5.6, 0, 7); c.fill(); if (gift[2]) { c.fillStyle = gift[2]; c.beginPath(); c.moveTo(-1.5, -72); c.quadraticCurveTo(2, -62, 6.4, -66); c.quadraticCurveTo(7.6, -70, 6.6, -72.6); c.quadraticCurveTo(2.5, -69.4, -1.5, -72); c.fill(); } c.fillStyle = '#2a1c12'; c.beginPath(); c.arc(4.2, -74, 0.8, 0, 7); c.fill();
    c.fillStyle = '#ffcf5e'; c.beginPath(); c.moveTo(-4.6, -76); c.lineTo(-6, -84.5); c.lineTo(-2.4, -80.5); c.lineTo(0.9, -86.5); c.lineTo(4, -80.5); c.lineTo(7.6, -84.5); c.lineTo(6.6, -76); c.closePath(); c.fill(); c.fillStyle = trim; c.beginPath(); c.arc(1, -78.6, 1.2, 0, 7); c.fill();
    c.strokeStyle = robe; c.lineWidth = 4.6; c.beginPath(); c.moveTo(2, -60); c.quadraticCurveTo(8, -54, 14, -56); c.stroke(); c.fillStyle = gift[0]; rr(c, 13, -62, 8, 7, 1.4); c.fill(); c.fillStyle = '#fff3cf'; c.fillRect(13, -59.4, 8, 1.4);
  }
  function drawKings(dt) {
    var c = ctx, near = !!T.size, s = (near ? 1 : 0.84) * Math.max(0.74, unit), k = kings, gap = 88 * s, i; k.x += dt * 15 * s / W; if (k.x * W - gap * 3 > W) k.x = -40 * s / W;
    // the star they follow
    var sx = W * (W < 700 ? 0.86 : 0.9), sy = ground * 0.7, pulse = 1 + 0.07 * Math.sin(time * 2.2), sz = 13 * Math.max(0.8, unit) * pulse, tail = c.createLinearGradient(sx, sy, sx - sz * 7, sy + sz * 3);
    var gl = c.createRadialGradient(sx, sy, 0, sx, sy, sz * 4.4); gl.addColorStop(0, 'rgba(255,233,170,.5)'); gl.addColorStop(0.3, 'rgba(255,214,130,.16)'); gl.addColorStop(1, 'rgba(255,214,130,0)'); c.fillStyle = gl; c.fillRect(sx - sz * 4.4, sy - sz * 4.4, sz * 8.8, sz * 8.8);
    tail.addColorStop(0, 'rgba(255,226,150,.6)'); tail.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = tail; c.beginPath(); c.moveTo(sx, sy - sz * 0.35); c.quadraticCurveTo(sx - sz * 4, sy + sz * 0.3, sx - sz * 7, sy + sz * 3.2); c.quadraticCurveTo(sx - sz * 3.4, sy + sz * 1.7, sx, sy + sz * 0.4); c.fill(); c.fillStyle = '#fff1c4'; star4(c, sx, sy, sz * 1.5); c.save(); c.translate(sx, sy); c.rotate(Math.PI / 4); star4(c, 0, 0, sz * 0.85); c.restore();
    var who = [['#a8324a', '#f2c14e', ['#ffcf5e', '#f0c9a4', '#eef0f6']], ['#2f6f8f', '#f0d9a0', ['#d8894a', '#dba878', '#9a5a2c']], ['#3f7a4f', '#f2c14e', ['#b98bd9', '#6b4128', '']]];
    for (i = 2; i >= 0; i--) {
      var x = k.x * W - i * gap + gap * 0.9, y = near ? bankY(x, bankAt, unit) + 22 * unit : lakeTop - 1, a = near ? Math.atan2(bankY(x + 10, bankAt, unit) - bankY(x - 10, bankAt, unit), 20) * 0.6 : 0, st = time * 2.6 + i * 1.3;
      c.save(); c.translate(x, y); c.fillStyle = 'rgba(8,12,30,.28)'; c.beginPath(); c.ellipse(0, 1, 30 * s, 3.4 * s, 0, 0, 7); c.fill(); c.rotate(a); c.scale(s, s); c.translate(0, Math.sin(st * 2) * 0.7); camel(c, st, who[i][0], who[i][1], who[i][2]); c.restore();
    }
  }

  // ---------- the little red plow ----------
  var plow = { x: -80, dir: 1, wait: 5 };
  function drawPlow(dt) {
    if (plow.wait > 0) { plow.wait -= dt; return; }
    plow.x += plow.dir * 34 * unit * dt;
    if (plow.x > W + 90 || plow.x < -90) { plow.dir *= -1; plow.wait = r(9, 20); plow.x = clamp(plow.x, -85, W + 85); return; }
    var c = ctx, x = plow.x, y = bankY(x, bankAt, unit) + 5 * unit, a = Math.atan2(bankY(x + 8, bankAt, unit) - bankY(x - 8, bankAt, unit), 16), s = 0.62 * Math.max(0.8, unit);
    c.save(); c.translate(x, y); c.rotate(a); c.scale(plow.dir * s, s); c.translate(0, -1);
    var hg = c.createLinearGradient(30, 0, 120, 0); hg.addColorStop(0, 'rgba(255,226,160,.34)'); hg.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = hg; c.beginPath(); c.moveTo(26, -13); c.lineTo(120, -20); c.lineTo(120, 6); c.lineTo(26, -6); c.closePath(); c.fill();
    c.fillStyle = '#d8382c'; rr(c, -24, -21, 30, 15, 3); c.fill(); c.fillStyle = '#ee4b3c'; rr(c, 2, -32, 19, 26, 4); c.fill();
    c.fillStyle = '#ffe3a3'; rr(c, 7, -28, 11, 9, 2); c.fill(); c.fillStyle = '#fff'; c.fillRect(-23, -24, 27, 4);
    c.fillStyle = '#ffb52e'; c.globalAlpha = 0.55 + 0.45 * Math.sin(time * 9); c.beginPath(); c.arc(11, -35, 2.6, 0, 7); c.fill(); c.globalAlpha = 1;
    c.fillStyle = '#0d1220'; [-15, 12].forEach(function (w) { c.beginPath(); c.arc(w, -4, 6, 0, 7); c.fill(); });
    c.strokeStyle = '#ffb52e'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(27, -18); c.quadraticCurveTo(22, -8, 30, 0); c.stroke();
    c.fillStyle = '#e9eef9'; c.beginPath(); c.arc(35, -3, 6, 0, 7); c.arc(40, -1, 4.5, 0, 7); c.fill(); c.restore();
  }
  function rr(c, x, y, w, h, q) { c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); }

  // ---------- sound, made on the spot ----------
  var sound = (function () {
    var ac = null, out, wet, noise, on = false;
    function start() {
      if (ac) return; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var ir = ac.createBuffer(2, ac.sampleRate * 2.6, ac.sampleRate); for (var ch = 0; ch < 2; ch++) { var b = ir.getChannelData(ch); for (i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 3.2) * (i < 900 ? 0 : 1); }
      wet = ac.createConvolver(); wet.buffer = ir; var g = ac.createGain(); g.gain.value = 0.55; wet.connect(g); g.connect(out);
    }
    function chain(pan, gain) { var g = ac.createGain(); g.gain.value = gain; var last = g; if (ac.createStereoPanner) { var p = ac.createStereoPanner(); p.pan.value = clamp((pan - 0.5) * 1.3, -0.8, 0.8); g.connect(p); last = p; } last.connect(out); last.connect(wet); return g; }
    function hiss(at, dur, type, f0, f1, vol, pan) {
      var s = ac.createBufferSource(); s.buffer = noise; s.loop = true; s.loopStart = Math.random(); var f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur); f.Q.value = type === 'bandpass' ? 3 : 0.4;
      var g = ac.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.03, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); s.connect(f); f.connect(g); g.connect(chain(pan, 1)); s.start(at, Math.random()); s.stop(at + dur + 0.05);
    }
    var last = 0, soft = party ? 0.5 : 1;
    function bell(m, at, long) {
      var f = 440 * Math.pow(2, (m - 69) / 12), to = chain(0.5, 1);
      [[1, 0.13, 0.9], [2, 0.2, 1.5], [4.02, 0.06, 0.6], [6.1, 0.02, 0.3]].forEach(function (q) {
        var o = ac.createOscillator(), g = ac.createGain(), d = q[2] * (long ? 1.7 : 1); o.frequency.value = f * q[0]; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(q[1], at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(g); g.connect(to); o.start(at); o.stop(at + d + 0.05);
      });
    }
    return {
      // Happy Birthday on a music box (the song has been in the public domain since 2016/2017).
      tune: function () {
        if (!on || !ac) return; var at = ac.currentTime + 0.6;
        '67.75 67.25 69 67 72 71:2 67.75 67.25 69 67 74 72:2 67.75 67.25 79 76 72 71 69:2 77.75 77.25 76 72 74 72:3'.split(' ').forEach(function (q) {
          var m = parseInt(q, 10), len = /:/.test(q) ? +q.split(':')[1] : /\./.test(q) ? +('0.' + q.split('.')[1]) : 1; bell(m, at, len > 1); if (len > 1) bell(m - 12, at, true); at += len * 0.5;
        });
      },
      // Opening a red envelope: a few rising notes and a short string of firecrackers.
      gift: function () { if (!on || !ac) return; var at = ac.currentTime + 0.05; [74, 76, 79, 81, 86].forEach(function (m, i) { bell(m, at + i * 0.11, i === 4); }); for (var i = 0; i < 16; i++) hiss(at + 0.5 + i * 0.045 + Math.random() * 0.03, 0.05, 'bandpass', 1500, 900, 0.1 + Math.random() * 0.14, 0.3 + Math.random() * 0.4); },
      puff: function () { if (on && ac) hiss(ac.currentTime, 0.4, 'lowpass', 1800, 300, 0.3, 0.5); },
      get on() { return on; },
      set: function (v) { on = v; if (v) { start(); if (ac && ac.state === 'suspended') ac.resume(); } else if (ac) ac.suspend(); },
      lift: function (pan) { if (on && ac) hiss(ac.currentTime, 0.75, 'bandpass', 700, 2600, 0.05, pan); },
      boom: function (v, pan) {
        if (!on || !ac) return; v *= soft; var t = ac.currentTime + 0.1; if (t - last < 0.05) return; last = t;
        var o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.35); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.75 * v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(g); g.connect(chain(pan, 0.8)); o.start(t); o.stop(t + 0.75);
        hiss(t, 0.5, 'lowpass', 2400, 160, 0.5 * v, pan);
      },
      crackle: function (pan) { if (!on || !ac) return; for (var i = 0; i < 26; i++) hiss(ac.currentTime + 0.9 + Math.random() * 1.2, 0.035, 'highpass', 2600, 4200, 0.05 + Math.random() * 0.12, pan); }
    };
  })();

  // ---------- the show ----------
  var queue = [], nextShell = 0, busyUntil = 0, script = [], pos = 0, onEnd = null, lively = 1;
  function play(list, end) { script = list; pos = 0; onEnd = end || null; busyUntil = time + 0.25; }
  function direct() {
    if (time >= busyUntil && script.length) {
      if (pos >= script.length) { if (onEnd) { var f = onEnd; onEnd = null; f(); } pos = 0; busyUntil = time + (looping ? 3.4 : 1e9); return; }
      var s = script[pos++];
      if (s.call) s.call();
      else if (s.words) busyUntil = time + write(s.words, s.c, s.hold || 2.7) - 0.25;
      else if (s.salvo) { salvo(s.salvo); busyUntil = time + (s.wait || 2.2); }
      else busyUntil = time + (s.wait || 1);
    }
    if (time >= nextShell && lively > 0) {
      nextShell = time + r(0.7, 1.9) / lively / (calm ? 0.4 : 1);
      // While words hang in the sky, the other fireworks stay at the sides.
      var words = letters.length > 0, x = words ? (rnd() < 0.5 ? r(0.05, 0.17) : r(0.83, 0.95)) * W : r(0.12, 0.88) * W, y = ground * r(words ? 0.3 : 0.16, words ? 0.62 : 0.5), small = 1;
      if (words && W < 700) { var z = wordBox; small = 0.5; x = r(0.12, 0.88) * W; y = z && rnd() < 0.55 && z[0] > 150 ? r(74, z[0] - 62) : Math.min(ground - 40, (z ? z[1] : ground * 0.6) + r(48, 90)); }
      launch(x, Math.max(56, y), pick(['peony', 'peony', 'twin', 'willow', 'ring', 'snowflake', 'crackle']), pick(lunar ? FESTIVE : [GOLD, WHITE, RED, BLUE, PINK, MINT, VIOLET]), 0, null, small);
    }
  }
  function salvo(n) { for (var i = 0; i < n; i++) launch((n === 1 ? 0.5 : 0.12 + 0.76 * i / (n - 1)) * W, Math.max(60, ground * (0.24 + 0.16 * ((i + 1) % 2))), pick(['peony', 'twin', 'willow', 'ring', 'snowflake']), pick(lunar ? FESTIVE : [GOLD, RED, BLUE, MINT, PINK, VIOLET]), i * 0.13); }
  var looping = true;

  var past = 0, running = false, hidden = false;
  function step(dt) { time += dt; direct(); draw(dt); }
  function frame(t) {
    if (!running) return; requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - past) / 1000 || 0.016); past = t; if (hidden) return; step(dt);
    // A device that cannot keep up gets a coarser picture instead of a slower show.
    slow = dt > 0.045 ? slow + 1 : Math.max(0, slow - 1); if (slow > 70 && thrift > 0.5 && time > 2) { thrift *= 0.72; slow = 0; resize(); }
  }
  function start() { if (running || manual || T.size) return; running = true; past = performance.now(); requestAnimationFrame(frame); }

  var api = window.Fireworks = {
    play: play, write: write, launch: launch, salvo: salvo, sound: sound, step: step, clean: clean, resize: resize,
    colors: { GOLD: GOLD, WHITE: WHITE, RED: RED, BLUE: BLUE, PINK: PINK, MINT: MINT, VIOLET: VIOLET, AMBER: AMBER },
    loop: function (v) { looping = v; }, lively: function (v) { lively = v; }, area: function (v) { area = v || null; }, wipe: function () { shells = []; sparks.length = letters.length = smoke.length = flashes.length = 0; if (T.size) { befana.x = 0.04; befana.dust.length = 0; kings.x = 0.3; } nextShell = time; }, clear: function () { letters.forEach(function (l) { l.hold = 0; }); shells = shells.filter(function (q) { return !q.then; }); }, get time() { return time; }, get size() { return [W, H, ground]; }
  };
  resize();
  if (window.ResizeObserver && !T.size) { var tmo; new ResizeObserver(function () { clearTimeout(tmo); tmo = setTimeout(function () { var b = sceneC.parentNode.getBoundingClientRect(); if (Math.round(b.width) !== W || Math.abs(Math.round(b.height) - H) > 90) resize(); }, 120); }).observe(sceneC.parentNode); }
  // The show rests when nobody can see it.
  if (window.IntersectionObserver) new IntersectionObserver(function (e) { hidden = !e[0].isIntersecting; }).observe(sceneC.parentNode);
  fxC.addEventListener('pointerdown', function (e) { var b = fxC.getBoundingClientRect(), y = e.clientY - b.top; var k = T.size ? W / b.width : 1; y *= k; if (y > ground) y = ground * r(0.2, 0.5); launch((e.clientX - b.left) * k, Math.max(50, y), pick(['peony', 'twin', 'willow', 'ring', 'snowflake', 'heart', 'crackle']), pick(lunar ? FESTIVE : [GOLD, RED, BLUE, MINT, PINK, VIOLET]), 0); });
  start();
})();
