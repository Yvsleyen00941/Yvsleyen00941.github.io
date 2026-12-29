// yorben.me/4000/: every flake is one download. Counts come from GitHub, the Store number is added by hand.
(function () {
  var T = window.RACE, GOAL = 4000, END = Date.UTC(2026, 11, 31, 23, 0, 0);
  var APPS = ['Frostline', 'Cockpit', 'Rime', 'Needle', 'Tape', 'Hup', 'Veil', 'Selkie'];
  var COLOR = { Frostline: '#FFFFFF', Cockpit: '#F4B95F', Rime: '#9ADCF7', Needle: '#C9A7F5', Tape: '#2FCF96', Hup: '#FF5E52', Veil: '#AEBBE8', Selkie: '#4F9DFF' };
  var RAW = 'https://raw.githubusercontent.com/Yvsleyen00941/Yvsleyen00941.github.io/count/count.json';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, shot = /[?&]shot/.test(location.search);
  var fmt = function (n) { return n.toLocaleString(T.lang === 'nl' ? 'nl-BE' : 'en-US'); };
  var $ = function (s) { return document.querySelector(s); };
  var final = 0, state = { apps: T.start.apps, store: T.start.store };
  var total = function () { return APPS.reduce(function (t, a) { return t + (state.apps[a] || 0); }, 0) + state.store; };

  // Numbers only go up: an older answer never replaces a newer one.
  function merge(apps, store) {
    var before = total();
    APPS.forEach(function (a) { if (apps && apps[a] > (state.apps[a] || 0)) state.apps[a] = apps[a]; });
    if (store > state.store) state.store = store;
    if (total() !== before) { paint(); snow.grow(total()); }
  }
  function load() {
    fetch(RAW, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (!d) return; if (d.final) { final = d.final; paint(); } merge(d.apps, d.store); }).catch(function () {});
    // GitHub allows 60 questions an hour per address, so ask at most once every ten minutes.
    var last = 0; try { last = +localStorage.getItem('race-asked') || 0; } catch (e) {}
    if (Date.now() - last < 6e5) return;
    try { localStorage.setItem('race-asked', Date.now()); } catch (e) {}
    APPS.forEach(function (a) {
      fetch('https://api.github.com/repos/Yvsleyen00941/' + a + '/releases?per_page=100').then(function (r) { return r.ok ? r.json() : null; }).then(function (list) {
        if (!list) return;
        var one = {}; one[a] = list.reduce(function (t, r) { return t + r.assets.reduce(function (s, f) { return s + f.download_count; }, 0); }, 0);
        merge(one, 0);
      }).catch(function () {});
    });
  }

  function paint() {
    var ms = END - Date.now(), over = ms <= 0, n = over && final ? final : total(), left = Math.max(0, GOAL - n);
    $('#n').textContent = fmt(n);
    APPS.forEach(function (a) { var el = document.querySelector('[data-count="' + a + '"]'); if (el) el.textContent = fmt((state.apps[a] || 0) + (a === 'Frostline' ? state.store : 0)); });
    if (n >= GOAL) { $('#left').textContent = T.made; $('#clock').textContent = over ? '' : T.early; }
    else if (over) { $('#left').textContent = T.over; $('#clock').textContent = ''; }
    else {
      var m = Math.floor(ms / 6e4), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
      $('#left').textContent = T.left.replace('{n}', fmt(left));
      $('#clock').textContent = T.clock.replace('{t}', (d ? d + (d === 1 ? T.day : T.days) + ' ' : '') + h + T.hour + ' ' + m % 60 + T.min);
    }
  }

  var snow = (function () {
    var box = $('#pile'), cv = $('#snow'), g = cv.getContext('2d'), base = document.createElement('canvas'), b = base.getContext('2d');
    var W, H, S, slots, shown = 0, falling = [], drift = [], began = 0, IN = still || shot ? 0 : 2600, dpr;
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
    function label() {
      var el = $('#yours'), s = slots[Math.min(shown, GOAL - 1)];
      if (shown >= GOAL) { el.hidden = true; return; }
      // The next free spot, but not right against the edge.
      for (var i = shown; i < GOAL; i++) if (slots[i].x > W * .2 && slots[i].x < W * .8) { s = slots[i]; break; }
      el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; el.style.setProperty('--d', Math.max(9, s.r * 2 + 5) + 'px'); el.hidden = false;
    }
    var lastT = 0, counted = true;
    function frame(t) {
      if (!began) { began = t; lastT = t; }
      var dt = Math.min(.05, (t - lastT) / 1000), age = t - began, n = Math.min(GOAL, total()); lastT = t;
      g.clearRect(0, 0, W, H);
      if (age < IN) {
        for (var i = 0; i < n; i++) {
          var k = (age - i / n * (IN - 900)) / 900; if (k <= 0) break;
          k = Math.min(1, k); dot(g, slots[i], -8 + (slots[i].y + 8) * k * k);
        }
        $('#n').textContent = fmt(Math.max(0, Math.round(n * Math.min(1, (age - 700) / (IN - 900))))); counted = false;
      } else {
        if (!counted) { counted = true; paint(); }
        if (shown !== n && !falling.length) { settle(n); label(); }
        g.drawImage(base, 0, 0, W, H);
        falling = falling.filter(function (f) {
          f.v += 260 * dt; f.y += f.v * dt; var s = slots[f.i];
          if (f.y >= s.y) { dot(b, s); shown = Math.max(shown, f.i + 1); label(); return false; }
          g.shadowColor = '#fff'; g.shadowBlur = 14; dot(g, s, f.y); g.shadowBlur = 0; return true;
        });
      }
      g.fillStyle = 'rgba(255,255,255,.55)';
      drift.forEach(function (f) { f.y += f.v * dt; f.w += dt; if (f.y > H * .5) { f.y = -4; f.x = Math.random() * W; } g.globalAlpha = Math.min(1, (H * .5 - f.y) / 60); g.beginPath(); g.arc(f.x + Math.sin(f.w) * 6, f.y, f.r, 0, 6.2832); g.fill(); }); g.globalAlpha = 1;
      if (!still) requestAnimationFrame(frame);
    }
    function start() { layout(); if (still || shot) { settle(Math.min(GOAL, total())); label(); g.drawImage(base, 0, 0, W, H); if (shot) return; } requestAnimationFrame(frame); }
    var wait; addEventListener('resize', function () { clearTimeout(wait); wait = setTimeout(function () { if (box.clientWidth === W && box.clientHeight === H) return; layout(); shown = -1; falling = []; if (still || shot) { settle(Math.min(GOAL, total())); label(); g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0, W, H); } }, 150); });
    return { start: start, grow: function (n) {
      if (!slots) return;
      if (still || shown <= 0 || n - shown > 40) { if (still) { settle(Math.min(GOAL, n)); label(); g.clearRect(0, 0, W, H); g.drawImage(base, 0, 0, W, H); } return; }
      for (var i = shown + falling.length; i < Math.min(n, GOAL); i++) falling.push({ i: i, y: -10 - 26 * (i - shown), v: 40 });
    } };
  })();

  // Windows people first see what runs on Windows. On a phone the button sends the page to a computer.
  var ua = navigator.userAgent, phone = /iPhone|iPad|Android/.test(ua) || /Mac/.test(ua) && navigator.maxTouchPoints > 1;
  document.documentElement.classList.add(phone ? 'phone' : /Windows/.test(ua) ? 'win' : 'mac');
  // One click is one download. The page of the app stays behind its name; what to do the first time shows after the click.
  var os = phone ? '' : /Windows/.test(ua) ? 'win' : /Macintosh/.test(ua) ? 'mac' : '';
  if (os) document.querySelectorAll('.apps [data-app]').forEach(function (li) {
    var a = li.dataset.app, f = window.RACE.files[a], b = li.querySelector('a.btn'), box = li.querySelector('div'), shop = os === 'win' && a === 'Frostline';
    if (!f[os]) return;
    b.href = f[os]; b.textContent = shop ? T.store : T.dl; b.setAttribute('aria-label', b.textContent + ': ' + a);
    if (os === 'mac' && f.intel) { var x = document.createElement('a'); x.className = 'intel'; x.href = f.intel; x.textContent = T.intel; box.appendChild(x); x.addEventListener('click', help); }
    if (!shop) b.addEventListener('click', help);
    function help() {
      if (li.querySelector('.first')) return;
      var p = document.createElement('p'); p.className = 'first'; p.setAttribute('role', 'status'); p.textContent = (os === 'win' ? T.openwin : T.openmac) + ' ';
      var m = document.createElement('a'); m.href = '/' + a.toLowerCase() + '/'; m.target = '_blank'; m.textContent = T.more.replace('{a}', a); p.appendChild(m); box.appendChild(p);
    }
  });
  document.querySelectorAll('[data-share]').forEach(function (el) {
    el.addEventListener('click', function () {
      var url = 'https://yorben.me' + T.path;
      if (navigator.share && phone) { navigator.share({ title: document.title, text: T.share, url: url }).catch(function () {}); return; }
      navigator.clipboard.writeText(T.share + ' ' + url).then(function () { var old = el.textContent; el.textContent = T.copied; setTimeout(function () { el.textContent = old; }, 2500); });
    });
  });
  paint(); snow.start();
  if (!shot) { load(); setInterval(paint, 20000); setInterval(function () { if (!document.hidden) load(); }, 3e5); }
})();
