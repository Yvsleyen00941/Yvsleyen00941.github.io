// yorben.me/trackpad/ : draws every Mac trackpad gesture, and lets you practise the ones a browser can feel.
(function () {
  var NS = 'http://www.w3.org/2000/svg', still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 180, H = 106, PW = 240, PH = 148, uid = 0;
  var ease = function (t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var F = { 1: [[120, 78]], 2: [[102, 82], [140, 72]], 3: [[80, 88], [118, 70], [156, 78]], 4: [[62, 96], [99, 74], [137, 70], [174, 86]], 5: [[72, 112], [92, 58], [128, 44], [164, 56]] };
  var BLUE = '#2f6fed', INK = '#1b1b1f';
  function win(x, y, w, h, c) { return '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="' + (c || '#fff') + '" stroke="#000" stroke-opacity=".1"/><g fill="#000" fill-opacity=".2"><circle cx="' + (x + 6) + '" cy="' + (y + 6) + '" r="1.6"/><circle cx="' + (x + 11) + '" cy="' + (y + 6) + '" r="1.6"/><circle cx="' + (x + 16) + '" cy="' + (y + 6) + '" r="1.6"/></g></g>'; }
  function lines(x, y, w, n, gap) { var s = ''; for (var i = 0; i < n; i++) s += '<rect x="' + x + '" y="' + (y + i * gap) + '" width="' + (w * [1, .86, .94, .62, .9, .78][i % 6]) + '" height="3" rx="1.5" fill="#1b1b1f" fill-opacity=".16"/>'; return s; }
  function photo(x, y, w, h) { var c = 'ph' + (++uid); return '<clipPath id="' + c + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4"/></clipPath><g clip-path="url(#' + c + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="#cfe2ff"/><circle cx="' + (x + w * .7) + '" cy="' + (y + h * .32) + '" r="' + h * .13 + '" fill="#ffb84d"/><path d="M' + x + ' ' + (y + h) + 'V' + (y + h * .8) + 'L' + (x + w * .32) + ' ' + (y + h * .36) + 'L' + (x + w * .55) + ' ' + (y + h * .7) + 'L' + (x + w * .7) + ' ' + (y + h * .54) + 'L' + (x + w) + ' ' + (y + h * .86) + 'V' + (y + h) + 'Z" fill="#4f78c4"/></g>'; }
  var arrow = '<path d="M0 0l0 11.5 3-2.6 2 4.4 2.1-.9-2-4.4 4-.2z" fill="#111" stroke="#fff" stroke-width="1"/>';
  var tr = function (n, s) { n.setAttribute('transform', s); }, op = function (n, v) { n.setAttribute('opacity', v); };
  // Every scene gives [picture, function(progress, press)]
  var S = {
    tap: function () { return [win(30, 18, 120, 70) + '<g data-a><rect x="66" y="46" width="48" height="18" rx="9" fill="' + BLUE + '"/></g><g data-c>' + arrow + '</g>', function (q, p, k) { tr(q('c'), 'translate(94 57)'); tr(q('a'), 'translate(90 55) scale(' + (1 - k * .1) + ') translate(-90 -55)'); }]; },
    right: function () { return [win(20, 12, 140, 82) + lines(32, 28, 100, 6, 9) + '<g data-m><rect x="84" y="40" width="58" height="46" rx="5" fill="#fff" stroke="#000" stroke-opacity=".12"/><rect x="87" y="44" width="52" height="10" rx="3" fill="' + BLUE + '"/><g fill="#1b1b1f" fill-opacity=".3"><rect x="91" y="60" width="30" height="3" rx="1.5"/><rect x="91" y="69" width="36" height="3" rx="1.5"/><rect x="91" y="78" width="24" height="3" rx="1.5"/></g></g><g data-c>' + arrow + '</g>', function (q, p) { tr(q('c'), 'translate(80 36)'); op(q('m'), ease(p * 3)); }]; },
    scroll: function () { return [win(34, 10, 112, 86) + '<clipPath id="sc' + (++uid) + '"><rect x="36" y="22" width="108" height="73"/></clipPath><g clip-path="url(#sc' + uid + ')"><g data-a>' + photo(44, 28, 92, 40) + lines(44, 78, 88, 12, 9) + '</g></g>', function (q, p) { tr(q('a'), 'translate(0 ' + -52 * p + ')'); }]; },
    zoom: function () { return [win(24, 8, 132, 90) + '<clipPath id="zo' + (++uid) + '"><rect x="26" y="20" width="128" height="76" rx="3"/></clipPath><g clip-path="url(#zo' + uid + ')"><g data-a>' + photo(62, 36, 56, 42) + '</g></g>', function (q, p) { tr(q('a'), 'translate(90 57) scale(' + mix(1, 2.2, p) + ') translate(-90 -57)'); }]; },
    smart: function () { return [win(24, 8, 132, 90) + '<clipPath id="sm' + (++uid) + '"><rect x="26" y="20" width="128" height="76" rx="3"/></clipPath><g clip-path="url(#sm' + uid + ')"><g data-a>' + lines(34, 28, 30, 7, 9) + lines(75, 28, 32, 7, 9) + lines(117, 28, 30, 7, 9) + '</g></g>', function (q, p) { tr(q('a'), 'translate(90 57) scale(' + mix(1, 2.7, ease(p * 1.6)) + ') translate(-90 -57)'); }]; },
    rotate: function () { return ['<g data-a>' + photo(56, 27, 68, 50) + '</g>', function (q, p) { tr(q('a'), 'rotate(' + 90 * p + ' 90 52)'); }]; },
    pages: function () { return [win(24, 8, 132, 90) + '<clipPath id="pa' + (++uid) + '"><rect x="26" y="20" width="128" height="76" rx="3"/></clipPath><g clip-path="url(#pa' + uid + ')"><g data-a><g>' + photo(36, 28, 108, 34) + lines(36, 70, 104, 3, 9) + '</g><g transform="translate(130 0)"><rect x="26" y="20" width="128" height="76" fill="#fff"/>' + lines(36, 30, 60, 6, 10) + photo(104, 30, 40, 54) + '</g></g></g>', function (q, p) { tr(q('a'), 'translate(' + -130 * p + ' 0)'); }]; },
    nc: function () { return [win(22, 20, 104, 66) + lines(32, 36, 84, 5, 9) + '<g data-a><rect x="122" y="10" width="52" height="22" rx="6" fill="#fff" fill-opacity=".95"/><rect x="122" y="36" width="52" height="22" rx="6" fill="#fff" fill-opacity=".95"/><rect x="122" y="62" width="24" height="24" rx="6" fill="#fff" fill-opacity=".95"/><rect x="150" y="62" width="24" height="24" rx="6" fill="#ffb84d"/>' + lines(128, 17, 38, 2, 7) + lines(128, 43, 38, 2, 7) + '</g>', function (q, p) { tr(q('a'), 'translate(' + 66 * (1 - p) + ' 0)'); }]; },
    drag: function () { return ['<g data-a>' + win(26, 34, 78, 54) + lines(36, 50, 58, 4, 9) + '<g transform="translate(66 37)">' + arrow + '</g></g>', function (q, p) { tr(q('a'), 'translate(' + 46 * p + ' ' + -22 * p + ')'); }]; },
    look: function () { return [win(20, 12, 140, 82) + lines(32, 28, 110, 6, 10) + '<rect data-w x="60" y="55" width="34" height="8" rx="2" fill="#ffd166"/><rect x="62" y="58" width="30" height="3" rx="1.5" fill="#1b1b1f" fill-opacity=".55"/><g data-m><path d="M77 54l-5-6h10z" fill="#fff"/><rect x="42" y="16" width="76" height="33" rx="6" fill="#fff" stroke="#000" stroke-opacity=".12"/><rect x="50" y="23" width="26" height="4" rx="2" fill="#1b1b1f" fill-opacity=".6"/>' + lines(50, 33, 58, 2, 7) + '</g>', function (q, p) { op(q('w'), ease(p * 3)); op(q('m'), ease(p * 3 - .4)); }]; },
    mission: function () { return ['<g data-s><rect width="180" height="18" fill="#000" fill-opacity=".22"/><rect x="62" y="4" width="17" height="10" rx="2" fill="#fff" fill-opacity=".9"/><rect x="82" y="4" width="17" height="10" rx="2" fill="#fff" fill-opacity=".5"/><rect x="102" y="4" width="17" height="10" rx="2" fill="#fff" fill-opacity=".5"/></g><g data-a>' + win(0, 0, 92, 60) + lines(8, 16, 70, 4, 9) + '</g><g data-b>' + win(0, 0, 84, 58, '#ffe3b8') + '</g><g data-d>' + win(0, 0, 78, 54, '#cfe2ff') + '</g>', function (q, p) { op(q('s'), p); tr(q('a'), 'translate(' + mix(24, 10, p) + ' ' + mix(16, 34, p) + ') scale(' + mix(1, .56, p) + ')'); tr(q('b'), 'translate(' + mix(50, 68, p) + ' ' + mix(28, 32, p) + ') scale(' + mix(1, .56, p) + ')'); tr(q('d'), 'translate(' + mix(74, 124, p) + ' ' + mix(40, 36, p) + ') scale(' + mix(1, .56, p) + ')'); }]; },
    expose: function () { return ['<g data-x>' + win(96, 14, 74, 50, '#ffe3b8') + '</g><g data-a>' + win(0, 0, 92, 60) + lines(8, 16, 70, 4, 9) + '</g><g data-b>' + win(0, 0, 92, 60) + photo(8, 14, 76, 38) + '</g>', function (q, p) { op(q('x'), 1 - p); tr(q('a'), 'translate(' + mix(20, 14, p) + ' ' + mix(16, 28, p) + ') scale(' + mix(1, .8, p) + ')'); tr(q('b'), 'translate(' + mix(38, 94, p) + ' ' + mix(32, 28, p) + ') scale(' + mix(1, .8, p) + ')'); }]; },
    spaces: function () { return ['<g data-a><rect width="180" height="106" fill="#fff"/>' + lines(16, 18, 140, 8, 10) + '<g transform="translate(192 0)"><rect width="180" height="106" fill="#ffe3b8"/>' + photo(16, 14, 148, 78) + '</g></g>', function (q, p) { tr(q('a'), 'translate(' + -192 * p + ' 0)'); }]; },
    apps: function () { var s = '', c = ['#2f6fed', '#ffb84d', '#4bbf8a', '#ef6f6c', '#8a6fe8', '#4f78c4', '#f2a3b3', '#59b6d8']; for (var i = 0; i < 15; i++) s += '<rect x="' + (43 + i % 5 * 20) + '" y="' + (32 + Math.floor(i / 5) * 19) + '" width="13" height="13" rx="3.6" fill="' + c[(i * 3) % 8] + '"/>'; return [win(20, 20, 80, 54) + win(78, 36, 82, 54, '#cfe2ff') + '<g data-m><rect x="33" y="12" width="114" height="80" rx="9" fill="#fff" fill-opacity=".96"/><rect x="43" y="19" width="94" height="6" rx="3" fill="#000" fill-opacity=".08"/>' + s + '</g>', function (q, p) { op(q('m'), ease(p * 1.5)); tr(q('m'), 'translate(90 52) scale(' + mix(1.18, 1, p) + ') translate(-90 -52)'); }]; },
    desk: function () { return ['<rect x="152" y="12" width="14" height="11" rx="2" fill="#fff" fill-opacity=".9"/><rect x="152" y="32" width="14" height="11" rx="2" fill="#fff" fill-opacity=".9"/><rect x="152" y="52" width="14" height="11" rx="2" fill="#fff" fill-opacity=".9"/><g data-a>' + win(16, 16, 86, 58) + lines(24, 32, 66, 4, 9) + '</g><g data-b>' + win(74, 34, 88, 58, '#ffe3b8') + '</g>', function (q, p) { tr(q('a'), 'translate(' + -98 * p + ' ' + -20 * p + ')'); tr(q('b'), 'translate(' + 100 * p + ' ' + 26 * p + ')'); }]; },
    vol: function () { return [win(30, 10, 120, 62) + lines(42, 28, 92, 4, 9) + '<rect x="50" y="82" width="80" height="14" rx="7" fill="#fff"/><clipPath id="vo' + (++uid) + '"><rect x="50" y="82" width="80" height="14" rx="7"/></clipPath><rect data-v clip-path="url(#vo' + uid + ')" x="50" y="82" width="80" height="14" fill="#5b95f5"/>', function (q, p) { q('v').setAttribute('width', mix(14, 66, p)); }]; },
    sun: function () { return [win(30, 10, 120, 62) + lines(42, 28, 92, 4, 9) + '<rect x="50" y="82" width="80" height="14" rx="7" fill="#fff"/><circle data-v cy="89" r="5" fill="#ffb84d"/><rect data-n width="180" height="106" fill="#0b1030"/>', function (q, p) { q('v').setAttribute('cx', mix(121, 72, p)); op(q('n'), .5 * p); }]; }
  };
  S.ctrl = S.corner = S.right;
  var G = {
    ctrl: { f: 1, tap: 1, key: '⌃' }, corner: { f: 1, tap: 1, at: [[208, 124]] },
    tap: { f: 1, tap: 1 }, right: { f: 2, tap: 1 }, scroll: { f: 2, d: [0, -50] }, zoom: { f: 2, z: [.55, 2.1] }, smart: { f: 2, tap: 2 }, rotate: { f: 2, r: 80 }, pages: { f: 2, d: [-62, 0], at: [[136, 82], [172, 74]] },
    nc: { f: 2, d: [-72, 0], at: [[226, 62], [226, 96]] }, drag: { f: 3, d: [44, -26] }, look: { f: 3, tap: 1 }, mission: { f: 4, d: [0, -50], at: [[62, 122], [99, 100], [137, 96], [174, 112]] }, expose: { f: 4, d: [0, 48], at: [[62, 74], [99, 50], [137, 46], [174, 62]] },
    spaces: { f: 4, d: [-54, 0], at: [[86, 96], [123, 74], [161, 70], [198, 86]] }, apps: { f: 5, z: [1.15, .42] }, desk: { f: 5, z: [.42, 1.15] },
    vol: { f: 1, d: [0, -88], at: [[229, 122]], key: 1, edge: 1 }, sun: { f: 1, d: [0, 70], at: [[11, 40]], key: 1, edge: -1 }
  };
  function place(g, p) {
    var b = g.at || F[g.f], cx = 0, cy = 0; b.forEach(function (q) { cx += q[0] / b.length; cy += q[1] / b.length; });
    return b.map(function (q) {
      if (g.d) return [q[0] + g.d[0] * p, q[1] + g.d[1] * p];
      if (g.z) { var k = mix(g.z[0], g.z[1], p); return [cx + (q[0] - cx) * k, cy + (q[1] - cy) * k]; }
      if (g.r) { var a = g.r * (p - .5) * Math.PI / 180, x = (q[0] - cx) * 1.5, y = (q[1] - cy) * 1.5; return [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]; }
      return q;
    });
  }
  function draw(box) {
    var id = box.getAttribute('data-g'), g = G[id], sc = S[id](), u = 'tp' + (++uid), a = place(g, 0), b = place(g, 1), trail = '', dots = '', i;
    for (i = 0; i < a.length; i++) {
      if (!g.tap) { var m = place(g, .5)[i]; trail += '<path d="M' + a[i] + 'Q' + (2 * m[0] - (a[i][0] + b[i][0]) / 2) + ' ' + (2 * m[1] - (a[i][1] + b[i][1]) / 2) + ' ' + b[i] + '" marker-end="url(#' + u + 'm)"/>'; }
      dots += '<g data-f><circle data-r r="13" fill="none" stroke="' + BLUE + '" stroke-width="2" opacity="0"/><ellipse data-o rx="11.5" ry="13" fill="#dbe7fd" stroke="' + BLUE + '" stroke-width="2"/></g>';
    }
    box.innerHTML = '<svg viewBox="' + (g.edge ? '0 0 320 304' : g.key ? '2 0 288 304' : '30 0 260 304') + '" aria-hidden="true"><defs><linearGradient id="' + u + 'w" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#86b2f4"/><stop offset=".62" stop-color="#c8d3f2"/><stop offset="1" stop-color="#ffd9b0"/></linearGradient><linearGradient id="' + u + 't" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fdfdfd"/><stop offset="1" stop-color="#f1f1f3"/></linearGradient><clipPath id="' + u + 's"><rect width="' + W + '" height="' + H + '" rx="5"/></clipPath><clipPath id="' + u + 'p"><rect width="' + PW + '" height="' + PH + '" rx="14"/></clipPath><marker id="' + u + 'm" viewBox="0 0 8 8" refX="5" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1l5 3-5 3" fill="none" stroke="' + BLUE + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>' +
      '<rect x="64" y="8" width="192" height="118" rx="10" fill="#17181d"/><g transform="translate(70 14)" clip-path="url(#' + u + 's)"><rect width="' + W + '" height="' + H + '" fill="url(#' + u + 'w)"/>' + sc[0] + '</g>' +
      '<g transform="translate(40 142)"><rect width="' + PW + '" height="' + PH + '" rx="14" fill="url(#' + u + 't)" stroke="#000" stroke-opacity=".13"/>' +
      (g.edge ? '<g clip-path="url(#' + u + 'p)"><rect x="' + (g.edge > 0 ? PW - 22 : 0) + '" width="22" height="' + PH + '" fill="' + (g.edge > 0 ? '#5b95f5' : '#ffb84d') + '" fill-opacity=".16"/><rect data-e x="' + (g.edge > 0 ? PW - 22 : 0) + '" width="22" y="0" height="' + PH + '" fill="' + (g.edge > 0 ? '#5b95f5' : '#ffb84d') + '" fill-opacity=".75"/></g>' : '') +
      '<g fill="none" stroke="' + BLUE + '" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round">' + trail + '</g>' + dots + '</g>' +
      (g.key ? '<g data-k transform="translate(' + (g.edge < 0 ? 288 : 4) + ' 150)"><rect width="28" height="26" rx="6" fill="#fff" stroke="#000" stroke-opacity=".16"/><text x="14" y="18" font-size="14" text-anchor="middle" fill="' + INK + '" font-family="-apple-system,system-ui,sans-serif">' + (g.key === 1 ? '⌘' : g.key) + '</text></g>' : '') + '</svg>';
    var get = {}, q = function (n) { return get[n] || (get[n] = box.querySelector('[data-' + n + ']')); }, fs = box.querySelectorAll('[data-f]'), rs = box.querySelectorAll('[data-r]'), os = box.querySelectorAll('[data-o]');
    return function (t, pose) { // t runs from 0 to 1 and round again; pose: a still picture, fingers at the start and the screen at the end
      var p, k = 0, on = ease(t / .1) * (1 - ease((t - .84) / .1)), ring = 0;
      if (g.tap) { [.24, .38].slice(0, g.tap).forEach(function (at) { k = Math.max(k, 1 - Math.min(1, Math.abs(t - at) / .055)); if (t > at) ring = Math.min(1, (t - at) / .2); }); p = ease((t - (g.tap > 1 ? .4 : .26)) / .24) * (1 - ease((t - .86) / .1)); }
      else p = ease((t - .16) / .42) * (t < .88 ? 1 : 1 - ease((t - .94) / .06));
      var at = place(g, g.tap || (pose && !g.edge) ? 0 : t < .88 ? p : 1);
      for (var i = 0; i < fs.length; i++) { tr(fs[i], 'translate(' + at[i] + ') scale(' + (1 - k * .16) + ')'); op(fs[i], on); if (g.tap) { rs[i].setAttribute('r', 13 + ring * 14); op(rs[i], ring && ring < 1 ? 1 - ring : 0); os[i].setAttribute('fill', k > .3 ? BLUE : '#dbe7fd'); } }
      if (g.edge) { var top = g.edge > 0 ? mix(122, 34, p) : mix(40, 110, p); q('e').setAttribute('y', top); q('e').setAttribute('height', PH - top); q('k').lastChild.setAttribute('fill', on > .5 ? BLUE : INK); }
      sc[1](q, p, k);
    };
  }
  var boxes = [].slice.call(document.querySelectorAll('[data-g]')).map(function (b, i) { var o = { el: b, go: draw(b), on: true, at: i * 420 }; o.go(.7, true); return o; });
  if (!still && !document.documentElement.hasAttribute('data-still') && window.IntersectionObserver) {
    var see = new IntersectionObserver(function (es) { es.forEach(function (e) { boxes.forEach(function (o) { if (o.el === e.target) o.on = e.isIntersecting; }); }); }, { rootMargin: '60px' });
    boxes.forEach(function (o) { o.on = false; see.observe(o.el); });
    (function loop(now) { boxes.forEach(function (o) { if (o.on) o.go(((now + o.at) % 3600) / 3600); }); requestAnimationFrame(loop); })(performance.now());
  }

  // ---- practice: one picture that listens to the trackpad ----
  var pad = document.getElementById('pad');
  if (pad) (function () {
    var q = function (s) { return pad.querySelector(s); }, steps = [].slice.call(document.querySelectorAll('[data-step]')), say = document.getElementById('say'), menu = document.getElementById('sky'), awake = false, done = {}, now = 0;
    var v = { x: 0, y: 0, z: 1, r: 0, tide: 0 }, w = { x: 0, y: 0, z: 1, r: 0, tide: 0 }, sum = { scroll: 0, swipe: 0, tide: 0 }, run = false, spread = 1, turn = 0;
    function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
    function paint() {
      var more = false; for (var k in v) { v[k] += (w[k] - v[k]) * .2; if (Math.abs(w[k] - v[k]) > .002) more = true; }
      q('.scene').style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.z + ') rotate(' + v.r + 'deg)'; q('.sea').style.transform = 'translateY(' + -v.tide + 'px)';
      run = more; if (more) requestAnimationFrame(paint);
    }
    function move() { w.z = clamp(w.z, 1, 3); var mx = 90 * w.z, my = 60 * w.z; w.x = clamp(w.x, -mx, mx); w.y = clamp(w.y, -my, my); w.tide = clamp(w.tide, 0, 150); if (!run) { run = true; requestAnimationFrame(paint); } }
    function tick(id) {
      if (done[id]) return; done[id] = true; awake = true; pad.classList.add('awake');
      steps.forEach(function (s) { if (s.getAttribute('data-step') === id) s.classList.add('ok'); });
      var left = steps.filter(function (s) { return !done[s.getAttribute('data-step')]; });
      steps.forEach(function (s) { s.classList.toggle('now', s === left[0]); });
      say.textContent = left[0] ? left[0].getAttribute('data-say') : say.getAttribute('data-done'); pad.classList.toggle('all', !left[0]);
    }
    pad.addEventListener('click', function (e) {
      if (e.target.closest('#sky')) return; menu.hidden = true;
      var b = pad.getBoundingClientRect(), f = document.createElement('i'); f.className = 'fish'; f.textContent = '🐟'; f.style.left = e.clientX - b.left + 'px'; f.style.top = e.clientY - b.top + 'px'; pad.appendChild(f); setTimeout(function () { f.remove(); }, 950); tick('tap');
    });
    pad.addEventListener('contextmenu', function (e) { e.preventDefault(); var b = pad.getBoundingClientRect(); menu.hidden = false; menu.style.left = clamp(e.clientX - b.left, 6, b.width - menu.offsetWidth - 6) + 'px'; menu.style.top = clamp(e.clientY - b.top, 6, b.height - menu.offsetHeight - 6) + 'px'; tick('right'); });
    menu.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { pad.setAttribute('data-sky', b.value); menu.hidden = true; } });
    pad.addEventListener('wheel', function (e) {
      if (e.ctrlKey) { e.preventDefault(); w.z *= Math.exp(-e.deltaY * .012); if (Math.abs(w.z - 1) > .25) tick('zoom'); return move(); }
      if (e.metaKey) { e.preventDefault(); w.tide += e.deltaY * .4; sum.tide += Math.abs(e.deltaY); if (sum.tide > 60) tick('vol'); return move(); }
      if (!awake || pad.classList.contains('all')) return;
      e.preventDefault(); w.x -= e.deltaX; w.y -= e.deltaY; if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) sum.swipe += Math.abs(e.deltaX); else sum.scroll += Math.abs(e.deltaY);
      if (sum.scroll > 90) tick('scroll'); if (sum.swipe > 90) tick('pages'); move();
    }, { passive: false });
    pad.addEventListener('gesturestart', function (e) { e.preventDefault(); spread = w.z; turn = w.r; });
    pad.addEventListener('gesturechange', function (e) { e.preventDefault(); w.z = spread * e.scale; w.r = turn + e.rotation; if (Math.abs(e.scale - 1) > .15) tick('zoom'); move(); });
    pad.addEventListener('gestureend', function (e) { e.preventDefault(); w.r = 0; move(); });
    pad.addEventListener('mouseleave', function () { menu.hidden = true; });
  })();

  // ---- share ----
  var copy = document.getElementById('copy');
  if (copy) copy.addEventListener('click', function () {
    var url = document.querySelector('link[rel=canonical]').href, was = copy.textContent;
    if (navigator.share && matchMedia('(hover: none)').matches) { navigator.share({ title: document.title, url: url }).catch(function () {}); return; }
    navigator.clipboard.writeText(url).then(function () { copy.textContent = copy.getAttribute('data-ok'); setTimeout(function () { copy.textContent = was; }, 1600); });
  });
})();
