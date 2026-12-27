/* yorben.me/new-year/countdown: the clock, the last ten seconds and midnight all over the world. */
(function () {
  'use strict';
  var T = window.WISH, F = window.Fireworks, doc = document, root = doc.documentElement, C = F.colors;
  var $ = function (id) { return doc.getElementById(id); };
  var asked = new URLSearchParams(location.search), overlay = asked.has('overlay'), shift = 0;
  if (asked.has('now')) shift = Date.parse(asked.get('now')) - Date.now() || 0; // for trying out a moment, like ?now=2026-12-31T22:59:40Z
  function now() { return Date.now() + shift; }
  function two(n) { return n < 10 ? '0' + n : '' + n; }

  // ---------- midnight, everywhere ----------
  function offset(tz, at) {
    var p = {}; new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(at).forEach(function (q) { p[q.type] = +q.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - at;
  }
  function midnight(tz, y) { var at = Date.UTC(y, 0, 1), first = at - offset(tz, at); return at - offset(tz, first); }
  var Y, own, zones, start = new Date(now());
  function plan(y) {
    Y = y; own = new Date(y, 0, 1).getTime();
    zones = T.zones.map(function (z) { return { at: midnight(z.tz, y), sky: z.sky, tz: z.tz }; }).sort(function (a, b) { return a.at - b.at; });
  }
  plan(start.getFullYear()); if (now() > zones[zones.length - 1].at + 36e5) plan(Y + 1);

  // ---------- words ----------
  var form = $('form'), out = $('out'), say = $('say'), big = $('big'), days = $('days'), digits = $('digits'), until = $('until'), world = $('world'), already = $('already');
  var hello = T.hello, canShare = !!navigator.share && matchMedia('(hover: none)').matches;
  function word() { return F.clean(form.elements.m.value, 60); }
  form.elements.m.value = F.clean(new URLSearchParams(location.hash.slice(1)).get('m'), 60);
  function unit(n) { try { return new Intl.NumberFormat(T.lang, { style: 'unit', unit: 'day', unitDisplay: 'long' }).format(n); } catch (e) { return n + ' d'; } }
  function span(left) { var d = Math.floor(left / 86400), t = two(Math.floor(left % 86400 / 3600)) + ':' + two(Math.floor(left % 3600 / 60)) + ':' + two(left % 60); return { d: d, t: t, all: (d ? unit(d) + ' ' : '') + t }; }
  function put(el, t) { if (el.textContent !== t) el.textContent = t; }

  // ---------- the sky ----------
  var showing = 0;
  // The clock makes room while the sky writes.
  function sky(script, end) {
    var me = ++showing; root.classList.add('words'); F.loop(false);
    F.play(script, function () { if (me !== showing) return; root.classList.remove('words'); if (end) end(); });
  }
  function party(z) {
    F.lively(1.6); say.textContent = Y + ': ' + z.sky.join(', ');
    var s = [{ salvo: 7, wait: 1 }]; z.sky.forEach(function (n, i) { s.push({ words: n, c: [C.GOLD, C.PINK, C.BLUE][i % 3], hold: 2.6 }); }); s.push({ words: String(Y), c: C.WHITE, hold: 2 }, { salvo: 7, wait: 2.4 });
    sky(s, calmDown);
  }
  function calmDown() { F.lively(overlay ? 0 : 0.45); }
  function midnightNow() {
    root.classList.remove('last'); F.clear(); F.lively(3.2); F.salvo(9); say.textContent = word() || hello;
    var w = word(), has = w && w.toLowerCase().indexOf(hello.toLowerCase()) >= 0; // "Happy New Year Mum": then not first without the name
    sky([{ salvo: 9, wait: 0.7 }, { words: String(Y), c: [C.GOLD], hold: 4.2 }, { salvo: 9, wait: 1.6 }]
      .concat(has ? [] : [{ words: hello, c: [C.WHITE, C.GOLD], hold: 3.4 }, { salvo: 9, wait: 1.4 }])
      .concat(w && w !== hello ? [{ words: w, c: [C.PINK, C.GOLD], hold: 4.6 }, { salvo: 9, wait: 1.4 }] : []).concat([{ salvo: 9, wait: 1.2 }, { salvo: 9, wait: 1.2 }, { salvo: 9, wait: 3 }]), calmDown);
  }

  // ---------- the clock ----------
  var last = null, before = now(), done = {}, trying = false;
  function target() {
    if (now() < own) return { at: own };
    for (var i = 0; i < zones.length; i++) if (zones[i].at > now()) return zones[i];
    plan(Y + 1); rows(); return { at: own };
  }
  function tick() {
    var t = now(), i, z, goal = target(), left = Math.ceil((goal.at - t) / 1000);
    if (left === last) return; last = left;
    // Which midnights went by since the last look? A computer that slept through one does not get the party afterwards.
    if (before < own && t >= own) { if (t - own < 20000) midnightNow(); }
    else for (i = 0; i < zones.length; i++) { z = zones[i]; if (before < z.at && t >= z.at && t - z.at < 20000 && z.at !== own && !trying) { root.classList.remove('last'); party(z); break; } }
    before = t;
    var v = span(left); put(digits, v.t); put(days, v.d ? unit(v.d) : ''); days.hidden = !v.d;
    put(until, T.until.replace('{y}', Y) + (goal.sky ? ' · ' + goal.sky.slice(0, 2).join(', ') : ''));
    var next = zones.filter(function (q) { return q.at > t; })[0], past = zones.filter(function (q) { return q.at <= t; });
    put(world, next && !goal.sky && next.at !== own ? T.next + ': ' + next.sky.slice(0, 2).join(', ') + ' · ' + span(Math.ceil((next.at - t) / 1000)).all : '');
    put(already, past.length ? T.already.replace('{y}', Y) + ': ' + past.slice(-3).reverse().map(function (q) { return q.sky[0]; }).join(', ') : '');
    if (left % 30 === 0) rows();
    if (left <= 10 && left > 0 && (root.classList.contains('tv') || scrollY < innerHeight / 2)) {
      if (!root.classList.contains('last')) { root.classList.add('last'); showing++; root.classList.remove('words'); F.play([]); F.lively(0); }
      F.clear(); F.write(String(left), left <= 3 ? C.RED : left % 2 ? C.GOLD : C.WHITE, 0.42, 0, true);
    }
  }
  // The clock hangs between the buttons and the roofs of the village.
  function place() { var g = F.size[2], top = root.classList.contains('tv') ? 40 : 70, roofs = Math.min(74, F.size[0] * 0.062); big.style.top = top + 'px'; big.style.height = Math.max(190, g - top - roofs) + 'px'; }

  // ---------- the table: when does who get there, on your own clock ----------
  function rows() {
    doc.querySelectorAll('[data-tz]').forEach(function (r) {
      var at = midnight(r.getAttribute('data-tz'), Y), cell = r.querySelector('td');
      try { cell.textContent = new Intl.DateTimeFormat((navigator.language || '').slice(0, 2) === T.lang ? navigator.language : T.lang, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(at); } catch (e) { return; }
      r.classList.toggle('past', at <= now()); r.classList.toggle('mine', at === own);
    });
    var u = doc.querySelector('[data-yours]'); if (u) u.textContent = T.yours;
  }

  // ---------- sound, full screen, trying it out ----------
  var snd = $('sound'), lock = null;
  function setSound(v) { F.sound.set(v); snd.setAttribute('aria-pressed', String(v)); snd.querySelector('span').textContent = v ? T.soundOff : T.soundOn; }
  snd.addEventListener('click', function () { setSound(!F.sound.on); });
  function awake() { if (navigator.wakeLock && root.classList.contains('tv')) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); }
  function tv(v) {
    root.classList.toggle('tv', v); scrollTo(0, 0);
    if (v) { var fs = root.requestFullscreen || root.webkitRequestFullscreen; if (fs) try { var p = fs.call(root); if (p && p.catch) p.catch(function () {}); } catch (e) {} awake(); }
    else { if (doc.fullscreenElement) doc.exitFullscreen(); if (lock) { lock.release(); lock = null; } }
    setTimeout(function () { F.resize(); place(); }, 300);
  }
  doc.addEventListener('visibilitychange', function () { if (!doc.hidden) awake(); });
  doc.addEventListener('fullscreenchange', function () { if (!doc.fullscreenElement && root.classList.contains('tv')) tv(false); });
  doc.querySelectorAll('[data-full]').forEach(function (b) { b.addEventListener('click', function () { setSound(true); tv(true); }); });
  $('leave').addEventListener('click', function () { tv(false); });
  var back;
  doc.querySelectorAll('[data-try]').forEach(function (b) { b.addEventListener('click', function () {
    var real = shift; if (trying) return; trying = true; setSound(true); scrollTo(0, 0); showing++; root.classList.remove('words'); F.play([]); F.clear(); F.lively(0.3);
    shift = own - 12000 - Date.now(); before = now(); last = null; clearTimeout(back);
    back = setTimeout(function () { shift = real; before = now(); last = null; trying = false; }, 46000);
  }); });

  // ---------- the link ----------
  function link() { var w = word(); return (T.base || 'https://yorben.me' + T.page) + (w && w !== hello ? '#m=' + encodeURIComponent(w) : ''); }
  function copy() { var u = link(); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { out.textContent = T.copied; }, function () { out.textContent = u; }); }
  var text = function () { return T.share.replace('{y}', Y) + ' 🎆'; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (canShare) navigator.share({ text: text(), url: link() }).catch(function (err) { if (!err || err.name !== 'AbortError') copy(); }); else copy();
  });
  if (canShare) $('send').textContent = T.send;
  var chat = $('chat');
  if (chat) chat.addEventListener('click', function () {
    var u = encodeURIComponent(link()), t = encodeURIComponent(text());
    chat.href = T.chat === 'line' ? 'https://line.me/R/share?text=' + t + '%20' + u : T.chat === 'telegram' ? 'https://t.me/share/url?url=' + u + '&text=' + t : 'https://wa.me/?text=' + t + '%20' + u;
  });
  var typing;
  function preview() { var w = word(); F.clear(); if (w) sky([{ words: w, c: [C.WHITE, C.GOLD], hold: 2.8 }]); else { showing++; root.classList.remove('words'); F.play([]); } }
  form.addEventListener('input', function () { out.textContent = ''; clearTimeout(typing); typing = setTimeout(preview, 650); });

  // ---------- go ----------
  if (overlay) root.classList.add('overlay', 'tv');
  var way = (navigator.languages || [navigator.language || '']).map(function (l) { return l.slice(0, 2); })[0], there = way && way !== T.lang && doc.querySelector('.langs a[hreflang="' + way + '"]');
  if (there) { var chip = doc.createElement('a'); chip.className = 'chip lang'; chip.href = there.getAttribute('href') + location.hash; chip.lang = way; chip.textContent = there.textContent; snd.parentNode.insertBefore(chip, snd); }
  F.resize(); F.loop(false); calmDown(); place(); rows(); tick(); setInterval(tick, 200);
  if (window.ResizeObserver) { var tmo; new ResizeObserver(function () { clearTimeout(tmo); tmo = setTimeout(place, 220); }).observe(doc.querySelector('.stage')); }
  // Someone who opens a link with words in it sees them right away. Not on a stream: there they are for midnight.
  if (word() && !overlay) { var first = function () { sky([{ words: word(), c: [C.WHITE, C.GOLD], hold: 3.2 }]); }; if (doc.fonts && doc.fonts.load) Promise.race([doc.fonts.load('600 80px Geist', word()), new Promise(function (ok) { setTimeout(ok, 1200); })]).then(first, first); else first(); }
  addEventListener('hashchange', function () { location.reload(); });
  window.Countdown = { get state() { return { year: Y, own: own, now: now(), zones: zones, words: root.className, last: last }; } };
})();
