/*! Snow for websites, from Frostline · https://yorben.me/snow/ · MIT License · Yorben Vander Sleyen */
(function () {
  'use strict';
  if (window.FrostlineSnow) return;

  var script = document.currentScript;
  var ds = (script && script.dataset) || {};
  function opt(k, d) { var v = ds[k]; return v == null || v === '' ? d : v; }
  function isOff(v) { v = String(v).toLowerCase(); return v === 'off' || v === 'false' || v === '0' || v === 'no'; }
  function isOn(v) { v = String(v).toLowerCase(); return v === 'on' || v === 'true' || v === '1' || v === 'yes'; }

  var cfg = {
    amount: Math.max(0, Math.min(400, parseFloat(opt('amount', 70)) || 0)),
    color: opt('color', '#ffffff'),
    pile: !isOff(opt('pile', 'on')),
    selector: opt('selector', ''),
    plow: opt('plow', '40'),
    credit: !isOff(opt('credit', 'on')),
    season: isOn(opt('season', 'off')),
    zIndex: parseInt(opt('zIndex', 2147483000), 10) || 2147483000
  };

  var api = { running: false, start: start, stop: stop, plow: function () { sendPlow(true); } };
  window.FrostlineSnow = api;

  if (cfg.season) {
    var now = new Date(), m = now.getMonth(), d = now.getDate();
    if (!(m === 11 || (m === 0 && d <= 6))) return;
  }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches && opt('motion', '') !== 'always') return;

  var AUTO = 'h1, h2, img, video, button, .btn, .button, [data-snow]';
  var canvas, ctx, credit, W = 0, H = 0, DPR = 1, raf = 0, last = 0;
  var flakes = [], surfaces = [], bits = [], sprites = [], plow = null;
  var refreshAt = 0, nextPlowAt = 0, mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 };
  var plowEvery = isOff(cfg.plow) ? 0 : Math.max(10, parseFloat(cfg.plow) || 40) * 1000;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  function makeSprites() {
    sprites = [];
    for (var i = 0; i < 6; i++) {
      var r = 0.8 + i * 0.55, pad = 3, s = Math.ceil((r + pad) * 2 * DPR);
      var c = document.createElement('canvas'); c.width = c.height = s;
      var g = c.getContext('2d'); g.scale(DPR, DPR);
      var cx = s / DPR / 2;
      g.fillStyle = 'rgba(70, 90, 120, 0.3)';
      g.beginPath(); g.arc(cx, cx + 0.4, r + 0.9, 0, 6.2832); g.fill();
      var grad = g.createRadialGradient(cx - r * 0.3, cx - r * 0.3, 0, cx, cx, r);
      grad.addColorStop(0, '#ffffff'); grad.addColorStop(1, cfg.color);
      g.fillStyle = grad;
      g.beginPath(); g.arc(cx, cx, r, 0, 6.2832); g.fill();
      sprites.push({ c: c, r: r, s: s / DPR });
    }
  }

  function newFlake(top) {
    var k = Math.floor(Math.pow(Math.random(), 1.6) * sprites.length);
    var r = sprites[k].r;
    return {
      x: rnd(-20, W + 20), y: top ? rnd(-H * 0.2, -10) : rnd(-20, H), k: k, r: r,
      vy: 18 + r * 16 + rnd(-4, 4), sway: rnd(8, 22), ph: rnd(0, 6.28), phs: rnd(0.6, 1.4),
      lands: r > 1.7
    };
  }

  function wantCount() {
    var area = Math.max(0.35, Math.min(1.7, (W * H) / (1440 * 900)));
    return cfg.amount ? Math.max(Math.min(cfg.amount, 36), Math.round(cfg.amount * area)) : 0;
  }

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    makeSprites();
    var n = wantCount();
    while (flakes.length < n) flakes.push(newFlake(false));
    if (flakes.length > n) flakes.length = n;
    refreshAt = 0;
  }

  // A surface is the top edge of an element: snow piles up on it in 2 px columns.
  function textLine(el) {
    try {
      var range = document.createRange(); range.selectNodeContents(el);
      var rs = range.getClientRects(); if (!rs.length) return null;
      var top = Infinity, l = Infinity, r = -Infinity, i;
      for (i = 0; i < rs.length; i++) if (rs[i].width > 2 && rs[i].top < top) top = rs[i].top;
      for (i = 0; i < rs.length; i++) {
        if (rs[i].width > 2 && Math.abs(rs[i].top - top) < 6) { l = Math.min(l, rs[i].left); r = Math.max(r, rs[i].right); }
      }
      return r > l ? { top: top, left: l, right: r } : null;
    } catch (e) { return null; }
  }

  // Distance from the top of a text line's box to the top of its capital letters.
  var mctx = null;
  function capGap(st) {
    var fs = parseFloat(st.fontSize) || 16;
    try {
      mctx = mctx || document.createElement('canvas').getContext('2d');
      mctx.font = st.fontStyle + ' ' + st.fontWeight + ' ' + st.fontSize + ' ' + st.fontFamily;
      var m = mctx.measureText('H');
      if (m.fontBoundingBoxAscent && m.actualBoundingBoxAscent) return Math.max(0, m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) + 0.5;
    } catch (e) {}
    return 0.3 * fs;
  }

  function refresh(t) {
    refreshAt = t + 1500;
    if (!cfg.pile) { surfaces = []; return; }
    var list, keep = [];
    try { list = document.querySelectorAll(cfg.selector || AUTO); } catch (e) { list = []; }
    for (var i = 0; i < list.length && keep.length < 60; i++) {
      var el = list[i];
      if (el === canvas || el === credit || (credit && credit.contains(el))) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 40 || r.height < 12 || r.bottom < -200 || r.top > H + 200) continue;
      var st = getComputedStyle(el);
      if (st.visibility === 'hidden' || parseFloat(st.opacity) < 0.3) continue;
      var line = null, isText = /^H[1-6]$/.test(el.tagName);
      if (isText) { line = textLine(el); if (!line || line.right - line.left < 40) continue; }
      var offL = line ? line.left - r.left : 0, offT = line ? line.top - r.top + capGap(st) : 0;
      var w = line ? line.right - line.left : r.width;
      var old = null;
      for (var j = 0; j < surfaces.length; j++) if (surfaces[j].el === el) { old = surfaces[j]; break; }
      var cols = Math.max(4, Math.round(w / 2));
      var fresh = !(old && old.cols === cols);
      var s = fresh ? { el: el, cols: cols, h: new Float32Array(cols), drop: new Float32Array(cols) } : old;
      var rad = isText ? 0 : Math.min(r.height / 2, Math.max(parseFloat(st.borderTopLeftRadius) || 0, parseFloat(st.borderTopRightRadius) || 0));
      if (fresh || s.rad !== rad) {
        s.rad = rad;
        for (var c = 0; c < cols; c++) {
          var x = Math.min(c * 2 + 1, w - c * 2 - 1);
          s.drop[c] = x < rad ? rad - Math.sqrt(Math.max(0, rad * rad - (rad - x) * (rad - x))) : 0;
        }
      }
      s.tap = isText ? 3 : 2 + rad * 0.5;
      s.offL = offL; s.offT = offT; s.w = w;
      s.max = Math.min(18, 6 + w / 40);
      if (fresh) dust(s);
      keep.push(s);
    }
    surfaces = keep;
  }

  function place(s) {
    var r = s.el.getBoundingClientRect();
    s.x = r.left + s.offL; s.y = r.top + s.offT;
    s.vis = r.width > 0 && s.y > -30 && s.y < H + 30 && s.x < W && s.x + s.w > 0;
  }

  function cap(s, c) {
    var edge = Math.min(c, s.cols - 1 - c) * 2;
    var taper = Math.min(1, (edge + 1) / (2 + s.tap));
    return s.max * Math.sqrt(taper) * (s.drop[c] > 1 ? Math.max(0.25, 1 - s.drop[c] / (s.rad + 0.01)) : 1);
  }

  // Snow that was already lying when the page opened: a thin, uneven layer.
  function dust(s) {
    var a = rnd(0, 6), b = rnd(0, 6);
    for (var c = 0; c < s.cols; c++) s.h[c] = cap(s, c) * (0.42 + 0.13 * Math.sin(c * 0.09 + a) + 0.08 * Math.sin(c * 0.23 + b));
  }

  function land(s, c, amt) {
    for (var d = -2; d <= 2; d++) {
      var k = c + d;
      if (k >= 0 && k < s.cols) addSnow(s, k, amt * (d === 0 ? 0.36 : d === 1 || d === -1 ? 0.22 : 0.1));
    }
  }

  function addSnow(s, c, amt) {
    var h = s.h;
    h[c] += amt;
    for (var pass = 0; pass < 2; pass++) {
      for (var i = Math.max(0, c - 8); i <= Math.min(s.cols - 1, c + 8); i++) {
        var m = cap(s, i);
        if (h[i] > m) {
          var extra = h[i] - m; h[i] = m;
          var dir = i < s.cols / 2 ? -1 : 1, n = i + dir;
          if (n >= 0 && n < s.cols) h[n] += extra;
          else if (extra > 0.4) spill(s, i, extra);
        }
        if (i > 0 && h[i] - h[i - 1] > 1.6) { var a = (h[i] - h[i - 1] - 1.6) / 2; h[i] -= a; h[i - 1] += a; }
        if (i < s.cols - 1 && h[i] - h[i + 1] > 1.6) { var b = (h[i] - h[i + 1] - 1.6) / 2; h[i] -= b; h[i + 1] += b; }
      }
    }
  }

  function spill(s, c, amt) {
    var x = s.x + c * 2 + 1, y = s.y + s.drop[c] - 1;
    var n = Math.min(4, 1 + Math.floor(amt));
    for (var i = 0; i < n; i++) bits.push({ x: x, y: y, vx: (c < s.cols / 2 ? -1 : 1) * rnd(5, 25), vy: rnd(-10, 10), r: rnd(0.8, 1.6), life: 2.5 });
  }

  function puff(x, y, vx, vy) {
    bits.push({ x: x, y: y, vx: vx * 0.4 + rnd(-30, 30), vy: vy * 0.3 - rnd(30, 90), r: rnd(0.8, 1.8), life: 2.5 });
  }

  function sweep() {
    var speed = Math.abs(mouse.vx) + Math.abs(mouse.vy);
    if (speed < 60) return;
    for (var k = 0; k < surfaces.length; k++) {
      var s = surfaces[k];
      if (!s.vis || mouse.x < s.x - 8 || mouse.x > s.x + s.w + 8) continue;
      var top = s.y - s.max - 10;
      if (mouse.y < top || mouse.y > s.y + 8) continue;
      var c0 = Math.max(0, Math.floor((mouse.x - s.x - 12) / 2)), c1 = Math.min(s.cols - 1, Math.ceil((mouse.x - s.x + 12) / 2));
      for (var c = c0; c <= c1; c++) {
        if (s.h[c] > 0.6 && Math.random() < 0.5) puff(s.x + c * 2, s.y + s.drop[c] - s.h[c], mouse.vx, mouse.vy);
        s.h[c] *= 0.15;
      }
    }
  }

  // The little red plow from Frostline: now and then it drives along the snowiest edge and pushes it off.
  function sendPlow(force) {
    if (plow || !surfaces.length) return;
    var best = null, bestSum = 0;
    for (var k = 0; k < surfaces.length; k++) {
      var s = surfaces[k];
      if (!s.vis || s.w < 110 || s.y < 40 || s.y > H - 10 || s.x < 0 || s.x + s.w > W) continue;
      var sum = 0; for (var c = 0; c < s.cols; c++) sum += s.h[c];
      sum = sum / s.cols;
      if (sum > bestSum && (force || sum > s.max * 0.25)) { best = s; bestSum = sum; }
    }
    if (best) plow = { s: best, p: -30, dir: Math.random() < 0.5 ? 1 : -1, ridge: 0, t: 0 };
  }

  function drawPlow(px, py, dir, t) {
    var sc = W < 600 ? 0.85 : 1;
    ctx.save();
    ctx.translate(px, py); ctx.scale(dir * sc, sc);
    ctx.fillStyle = 'rgba(20, 25, 35, 0.18)';
    ctx.beginPath(); ctx.ellipse(-2, 0, 15, 1.6, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#5b6470';
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(15, 0); ctx.quadraticCurveTo(11, -5, 13, -11); ctx.lineTo(9, -10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c92a22';
    ctx.beginPath(); ctx.moveTo(-14, -3); ctx.lineTo(9, -3); ctx.lineTo(9, -9); ctx.lineTo(-14, -9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0453a';
    ctx.beginPath(); ctx.moveTo(-12, -9); ctx.lineTo(1, -9); ctx.lineTo(-1, -17); ctx.lineTo(-11, -17); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#bfe3f7';
    ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(-0.5, -10); ctx.lineTo(-2, -15.5); ctx.lineTo(-9, -15.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = Math.sin(t * 9) > 0 ? '#ffb020' : '#8a5a10';
    ctx.fillRect(-8, -19.5, 3.5, 2.5);
    ctx.fillStyle = '#1d2128';
    ctx.beginPath(); ctx.arc(-9, -2.5, 3.2, 0, 6.2832); ctx.arc(4, -2.5, 3.2, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath(); ctx.arc(-9, -2.5, 1.1, 0, 6.2832); ctx.arc(4, -2.5, 1.1, 0, 6.2832); ctx.fill();
    ctx.restore();
  }

  function stepPlow(dt, t) {
    var P = plow, s = P.s;
    if (!s.vis || surfaces.indexOf(s) < 0) { plow = null; return; }
    P.t += dt; P.p += dt * 70;
    var front = P.p + 16;
    if (front >= 0 && front <= s.w) {
      var c = P.dir > 0 ? Math.floor(front / 2) : s.cols - 1 - Math.floor(front / 2);
      for (var k = c - 1; k <= c + 1; k++) if (k >= 0 && k < s.cols) { P.ridge += s.h[k]; s.h[k] = 0; }
      if (P.ridge > 6 && Math.random() < dt * 25) {
        var bx = s.x + (P.dir > 0 ? front + 2 : s.w - front - 2);
        bits.push({ x: bx, y: s.y - 6, vx: P.dir * rnd(20, 50), vy: rnd(-70, -30), r: rnd(0.8, 1.5), life: 0.32 });
        P.ridge *= 0.97;
      }
    }
    for (var j = 0; j < s.cols; j++) {
      var xx = P.dir > 0 ? j * 2 : s.w - j * 2;
      if (Math.abs(xx - (P.dir > 0 ? P.p : s.w - P.p)) < 14) s.h[j] = 0;
    }
    if (P.p > s.w + 30) {
      var ex = s.x + (P.dir > 0 ? s.w : 0);
      for (var n = 0; n < Math.min(30, P.ridge * 1.5); n++) bits.push({ x: ex, y: s.y - rnd(0, 8), vx: P.dir * rnd(10, 60), vy: rnd(-40, 20), r: rnd(0.8, 1.8), life: 3 });
      plow = null; return;
    }
    var px = P.dir > 0 ? s.x + P.p : s.x + s.w - P.p;
    if (P.p > -16 && P.p < s.w + 16) {
      if (P.ridge > 0.5) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.ellipse(px + P.dir * 17, s.y - 2, 3 + Math.min(6, P.ridge * 0.08), Math.min(7, 1.5 + P.ridge * 0.07), 0, 3.1416, 6.2832); ctx.fill();
      }
      ctx.save();
      ctx.beginPath(); ctx.rect(s.x - 1, s.y - 40, s.w + 2, 41); ctx.clip();
      drawPlow(px, s.y, P.dir, t);
      ctx.restore();
    }
  }

  function drawPile(s) {
    var h = s.h, any = 0;
    for (var c = 0; c < s.cols; c++) if (h[c] > 0.3) { any = 1; break; }
    if (!any) return;
    var dr = s.drop, n = s.cols;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y + dr[0]);
    var px = s.x, py = s.y + dr[0] - h[0];
    ctx.lineTo(px, py);
    for (var i = 2; i < n; i += 2) {
      var x = s.x + i * 2, y = s.y + dr[i] - h[i];
      ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x; py = y;
    }
    ctx.lineTo(s.x + s.w, s.y + dr[n - 1] - h[n - 1]);
    for (var j = n - 1; j >= 0; j -= 2) ctx.lineTo(s.x + j * 2 + 1, s.y + dr[j]);
    ctx.lineTo(s.x, s.y + dr[0]);
    ctx.closePath();
    ctx.fill();
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    var t = now / 1000, dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    if (now > refreshAt) refresh(now);
    for (var k = 0; k < surfaces.length; k++) place(surfaces[k]);
    if (plowEvery && now > nextPlowAt) { nextPlowAt = now + plowEvery; sendPlow(false); }
    if (now - mouse.t > 120) { mouse.vx *= 0.5; mouse.vy *= 0.5; }

    ctx.clearRect(0, 0, W, H);

    ctx.save();
    ctx.shadowColor = 'rgba(60, 80, 110, 0.28)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 0.5;
    ctx.fillStyle = cfg.color;
    for (k = 0; k < surfaces.length; k++) {
      var s = surfaces[k];
      if (!s.vis) continue;
      for (var c = 0; c < s.cols; c++) if (s.h[c] > 0) s.h[c] = Math.max(0, s.h[c] - dt * 0.012);
      drawPile(s);
    }
    ctx.restore();

    if (plow) stepPlow(dt, t);

    var wind = Math.sin(t * 0.13) * 12 + Math.sin(t * 0.051) * 8;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i], y0 = f.y;
      f.ph += dt * f.phs;
      f.y += f.vy * dt;
      f.x += (wind * (0.5 + f.r * 0.25) + Math.cos(f.ph) * f.sway * 0.6) * dt;
      if (f.lands && cfg.pile) {
        for (k = 0; k < surfaces.length; k++) {
          var S = surfaces[k];
          if (!S.vis || f.x < S.x || f.x >= S.x + S.w) continue;
          var col = Math.floor((f.x - S.x) / 2), top = S.y + S.drop[col] - S.h[col];
          if (y0 <= top && f.y >= top) {
            land(S, col, f.r * 2.4);
            flakes[i] = newFlake(true);
            f = null; break;
          }
        }
        if (!f) continue;
      }
      if (f.y > H + 10 || f.x < -40 || f.x > W + 40) { flakes[i] = newFlake(true); continue; }
      var sp = sprites[f.k];
      ctx.drawImage(sp.c, f.x - sp.s / 2, f.y - sp.s / 2, sp.s, sp.s);
    }

    if (bits.length) {
      ctx.fillStyle = cfg.color;
      ctx.save(); ctx.shadowColor = 'rgba(60, 80, 110, 0.3)'; ctx.shadowBlur = 2;
      for (var b = bits.length - 1; b >= 0; b--) {
        var p = bits[b];
        p.vy += 220 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        if (p.life <= 0 || p.y > H + 10) { bits.splice(b, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
      }
      ctx.restore();
      if (bits.length > 400) bits.splice(0, bits.length - 400);
    }
  }

  function onMove(e) {
    var now = performance.now(), dt = Math.max(8, now - mouse.t) / 1000;
    mouse.vx = (e.clientX - mouse.x) / dt; mouse.vy = (e.clientY - mouse.y) / dt;
    if (Math.abs(mouse.vx) > 5000) mouse.vx = 0;
    if (Math.abs(mouse.vy) > 5000) mouse.vy = 0;
    mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = now;
    sweep();
  }

  function onResize() { if (canvas) resize(); }

  function start() {
    if (api.running || !document.body) return;
    api.running = true;
    canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:' + cfg.zIndex + ';';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    if (cfg.credit) {
      credit = document.createElement('a');
      credit.href = 'https://yorben.me/frostline/';
      credit.target = '_blank'; credit.rel = 'noopener';
      credit.textContent = '❄ Snow by Frostline';
      credit.title = 'Free snow for your website and your desktop';
      credit.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:' + (cfg.zIndex + 1) + ';font:500 11px/1 system-ui,-apple-system,sans-serif;color:#2b3442;background:rgba(255,255,255,.78);border:1px solid rgba(40,60,90,.15);padding:5px 9px;border-radius:999px;text-decoration:none;opacity:.7;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:opacity .2s;';
      credit.onmouseenter = function () { credit.style.opacity = '1'; };
      credit.onmouseleave = function () { credit.style.opacity = '.7'; };
      document.body.appendChild(credit);
    }
    resize();
    nextPlowAt = performance.now() + Math.min(plowEvery || 0, 15000);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    last = 0; raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (!api.running) return;
    api.running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('mousemove', onMove);
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    if (credit && credit.parentNode) credit.parentNode.removeChild(credit);
    canvas = ctx = credit = null; flakes = []; surfaces = []; bits = []; plow = null;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
