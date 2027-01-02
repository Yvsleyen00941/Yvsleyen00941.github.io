// yorben.me/4000/: every flake is one download. The race is over: this is the count at midnight on New Year's Eve.
(function () {
  var T = window.RACE, GOAL = 4000;
  var APPS = ['Frostline', 'Cockpit', 'Rime', 'Needle', 'Tape', 'Hup', 'Veil', 'Selkie'];
  var COLOR = { Frostline: '#FFFFFF', Cockpit: '#F4B95F', Rime: '#9ADCF7', Needle: '#C9A7F5', Tape: '#2FCF96', Hup: '#FF5E52', Veil: '#AEBBE8', Selkie: '#4F9DFF' };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, shot = /[?&]shot/.test(location.search);
  var $ = function (s) { return document.querySelector(s); };
  var state = T, total = function () { return T.final; };

  var snow = (function () {
    var box = $('#pile'), cv = $('#snow'), g = cv.getContext('2d'), base = document.createElement('canvas'), b = base.getContext('2d');
    var W, H, S, slots, shown = 0, drift = [], began = 0, IN = still || shot ? 0 : 2600, dpr;
    function rnd(seed) { return function () { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; }; }
    function layout() {
      dpr = Math.min(2, window.devicePixelRatio || 1); W = box.clientWidth; H = box.clientHeight;
      [cv, base].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
      var r = rnd(4000), top = H * (W < 600 ? .6 : .56), cols = Math.round(Math.sqrt(GOAL * W / top)), rows = Math.ceil(GOAL / cols);
      S = W / cols; slots = [];
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols && slots.length < GOAL; x++) {
        var u = x / cols;
        slots.push({ x: (x + .5 + (y % 2 ? .25 : -.25)) * S + (r() - .5) * S * .3, y: H - (y + .5) * S + (r() - .5) * S * .3, r: S * (.33 + r() * .13),
          p: y + 1.7 * Math.sin(u * 9 + 1) + 1.1 * Math.sin(u * 21) + r() * 1.5 });
      }
      slots.sort(function (a, c) { return a.p - c.p; });
      // Which app each flake belongs to: mixed, but the shares are the real ones.
      var bag = []; APPS.forEach(function (a) { for (var i = 0; i < (state.apps[a] || 0) + (a === 'Frostline' ? state.store : 0); i++) bag.push(COLOR[a]); });
      var q = rnd(77); for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(q() * (i + 1)), t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
      slots.forEach(function (s, i) { s.c = bag[i] || '#FFFFFF'; });
      drift = []; for (var k = 0; k < (still ? 0 : W / 22); k++) drift.push({ x: Math.random() * W, y: Math.random() * H, v: 12 + Math.random() * 22, r: .7 + Math.random() * 1.3, w: Math.random() * 6 });
    }
    function dot(c, s, y) { c.fillStyle = s.c; c.beginPath(); c.arc(s.x, y === undefined ? s.y : y, s.r, 0, 6.2832); c.fill(); }
    function settle(n) {
      b.clearRect(0, 0, W, H);
      b.strokeStyle = 'rgba(255,255,255,.2)'; b.lineWidth = 1;
      for (var i = n; i < GOAL; i++) { b.beginPath(); b.arc(slots[i].x, slots[i].y, Math.max(1, slots[i].r - .5), 0, 6.2832); b.stroke(); }
      for (i = 0; i < Math.min(n, GOAL); i++) dot(b, slots[i]);
      shown = n;
    }
    var lastT = 0;
    function frame(t) {
      if (!began) { began = t; lastT = t; }
      var dt = Math.min(.05, (t - lastT) / 1000), age = t - began, n = Math.min(GOAL, total()); lastT = t;
      g.clearRect(0, 0, W, H);
      if (age < IN) {
        for (var i = 0; i < n; i++) {
          var k = (age - i / n * (IN - 900)) / 900; if (k <= 0) break;
          k = Math.min(1, k); dot(g, slots[i], -8 + (slots[i].y + 8) * k * k);
        }
      } else {
        if (shown !== n) { settle(n); }
        g.drawImage(base, 0, 0, W, H);
      }
      g.fillStyle = 'rgba(255,255,255,.55)';
      drift.forEach(function (f) { f.y += f.v * dt; f.w += dt; if (f.y > H * .5) { f.y = -4; f.x = Math.random() * W; } g.globalAlpha = Math.min(1, (H * .5 - f.y) / 60); g.beginPath(); g.arc(f.x + Math.sin(f.w) * 6, f.y, f.r, 0, 6.2832); g.fill(); }); g.globalAlpha = 1;
      if (!still) requestAnimationFrame(frame);
    }
    function start() { layout(); if (still || shot) { settle(Math.min(GOAL, total())); g.drawImage(base, 0, 0, W, H); if (shot) return; } requestAnimationFrame(frame); }
    var wait; addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(function () { if (box.clientWidth === W && box.clientHeight === H) return; layout(); shown = -1; if (still || shot) { settle(Math.min(GOAL, total())); g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0, W, H); } }, 150); });
    return { start: start };
  })();

  snow.start();
})();
