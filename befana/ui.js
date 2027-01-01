/* The buttons, the link and the countdown around the fireworks. */
(function () {
  'use strict';
  var T = window.WISH, F = window.Fireworks, doc = document, root = doc.documentElement, C = F.colors, party = T.theme === 'birthday', lunar = T.theme === 'lunar';
  var $ = function (id) { return doc.getElementById(id); };
  var now = new Date(), Y = now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear(), year = String(Y);
  // Lunar New Year has its own date, and in Korea it can be a day later than in China or Vietnam.
  var feast = lunar ? T.dates.map(function (d) { d = d.split('-'); return new Date(+d[0], d[1] - 1, +d[2]); }).filter(function (d) { return d.getTime() > Date.now() - 864e5 * 15; })[0] : null;
  if (feast) { Y = feast.getFullYear(); year = String(Y); }
  var zero = feast ? feast.getTime() : new Date(Y, 0, 1, 0, 0, 0).getTime();
  var form = $('form'), panel = $('panel'), out = $('out'), say = $('say');
  var hello = T.hello, touch = matchMedia('(hover: none)').matches, canShare = !!navigator.share && touch;

  function hash() {
    var h = new URLSearchParams(location.hash.replace(/^#/, ''));
    return { to: F.clean(h.get('to'), 24), from: F.clean(h.get('from'), 24), m: F.clean(h.get('m'), 60) };
  }
  function values() {
    var f = form.elements;
    return { to: F.clean(f.to.value, 24), from: F.clean(f.from.value, 24), m: F.clean(f.m.value, 60) };
  }
  var luck = '';
  function show(v, end) {
    var list = [], last = function () { if (end) { var f = end; end = null; f(); } };
    if (v.to) list.push({ words: v.to, c: C.GOLD, hold: 1.8 });
    list.push({ words: v.m || hello, c: lunar ? [v.m && v.m !== hello ? C.AMBER : C.RED, C.GOLD] : [C.WHITE, C.GOLD], hold: 2.6 });
    // The answer buttons come as soon as the wish has been read; the year and the finale go on behind them.
    list.push({ call: last });
    if (luck) list.push({ words: luck, c: [C.GOLD, C.AMBER], hold: 3 });
    if (!party && !T.noyear && (!v.m || v.m === hello)) list.push({ words: year, c: C.RED, hold: 1.7 });
    if (v.from) { list.push({ words: v.from, c: lunar ? C.AMBER : C.PINK, hold: 2 }); }
    list.push({ salvo: 7, wait: 2.6 });
    F.play(list.filter(function (s) { return s.words !== ''; }), last);
    say.textContent = [v.to, v.m || hello, v.from].filter(Boolean).join(', ');
  }

  // ---------- the link ----------
  function link(v) {
    var h = new URLSearchParams();
    if (v.to) h.set('to', v.to); if (v.from) h.set('from', v.from); if (v.m && v.m !== hello) h.set('m', v.m);
    var q = h.toString().replace(/\+/g, '%20');
    // A thank-you goes to a page without a cake.
    var page = party && T.thanks && v.m === T.thanks ? 'thanks/' : 'open/';
    return (T.base || location.origin + T.home + page) + (q ? '#' + q : '');
  }
  // Puts a name in a sentence; in Japanese a name that already has an honorific does not get a second one.
  function name(line, key, n) {
    if (T.lang === 'ja' && /(さん|さま|様|ちゃん|くん|君)$/.test(n)) line = line.replace(key + 'さん', key);
    return line.replace(key, function () { return n; });
  }
  function words(v) { if (party && v.m === T.thanks) return (v.from ? name(T.litFrom, '{from}', v.from) : T.litSomeone) + ' 🎆'; return (v.from ? name(T.shareFrom, '{from}', v.from) : T.shareSomeone) + (party ? ' 🎂' : lunar ? ' 🧧' : ' ' + (T.emoji || '🎆')); }
  function chat(v) {
    var u = encodeURIComponent(link(v)), t = encodeURIComponent(words(v));
    if (T.chat === 'line') return 'https://line.me/R/share?text=' + t + '%20' + u;
    if (T.chat === 'telegram') return 'https://t.me/share/url?url=' + u + '&text=' + t;
    return 'https://wa.me/?text=' + t + '%20' + u;
  }
  function tell(t) { out.textContent = t; }
  function copy(v) {
    var u = link(v);
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { tell(T.copied); }, function () { tell(u); });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var v = values();
    if (canShare) navigator.share({ text: words(v), url: link(v) }).then(function () { tell(T.sent); }, function (err) { if (!err || err.name !== 'AbortError') copy(v); });
    else copy(v);
  });
  var chatBtn = $('chat');
  if (chatBtn) chatBtn.addEventListener('click', function () { chatBtn.href = chat(values()); });
  $('peek').addEventListener('click', function () { this.href = link(values()); });
  if (canShare) $('send').textContent = T.send;
  // Large fonts come in pieces: fetch the piece with these letters before the rocket goes up.
  function letters(t) { return T.font && doc.fonts && doc.fonts.load ? doc.fonts.load('600 80px "' + T.font + '"', t).catch(function () {}) : null; }
  var typing;
  form.addEventListener('input', function (e) {
    tell(''); clearTimeout(typing); letters(e.target.value);
    typing = setTimeout(function () {
      var v = values(), name = e.target.name; F.clear();
      var order = name === 'from' ? [v.from] : name === 'm' ? [v.m || hello] : [v.to];
      if (!order[0]) return show(v);
      F.play([{ words: order[0], c: lunar ? [name === 'm' ? C.AMBER : C.GOLD, C.GOLD] : name === 'from' ? C.PINK : name === 'm' ? [C.WHITE, C.GOLD] : C.GOLD, hold: 2.6 }], function () { show(v); });
    }, 650);
  });

  // A short wish from the list below the sky goes into the form with one tap.
  doc.querySelectorAll('[data-use]').forEach(function (b) { b.addEventListener('click', function () { form.elements.m.value = b.textContent; scrollTo({ top: 0, behavior: 'smooth' }); F.clear(); show(values()); }); });

  // ---------- sound ----------
  var snd = $('sound');
  function setSound(v) { F.sound.set(v); if (v && party && T.kind !== 'thanks') F.sound.tune(); snd.setAttribute('aria-pressed', String(v)); snd.querySelector('span').textContent = v ? T.soundOff : T.soundOn; }
  snd.addEventListener('click', function () { setSound(!F.sound.on); });

  // ---------- countdown ----------
  var midnight = zero, clock = $('clock'), big = $('big'), lastSec = null, lock = null, done = false;
  if (lunar) { if (zero < Date.now()) midnight = 0; }
  else if (party || Date.now() - new Date(now.getFullYear(), 0, 1).getTime() < 864e5 * 40 && now.getMonth() < 2) { midnight = 0; }
  function two(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    if (!midnight) { if (clock) clock.hidden = true; return; }
    var left = Math.ceil((midnight - Date.now()) / 1000);
    if (left === lastSec) return; lastSec = left;
    if (left <= 0) { if (!done) { done = true; if (left > -20) midnightNow(); } clock.hidden = true; return; }
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), s = left % 60, t = two(h) + ':' + two(m) + ':' + two(s);
    clock.textContent = (d ? T.countDays.replace('{d}', d).replace('{t}', t) : T.count.replace('{t}', t));
    big.innerHTML = ''; var b = doc.createElement('b'); b.textContent = d ? d + 'd ' + t : t; var i = doc.createElement('i'); i.textContent = T.until.replace('{y}', year); big.appendChild(b); big.appendChild(i);
    if (left <= 10) {
      if (!root.classList.contains('last')) { root.classList.add('last', 'tv'); F.play([]); F.lively(0); F.clear(); }
      F.clear(); F.write(String(left), left <= 3 ? C.RED : left % 2 ? C.GOLD : C.WHITE, 0.42, 0, true);
    }
  }
  function midnightNow() {
    root.classList.remove('last'); big.innerHTML = ''; F.clear(); F.lively(3.2); F.salvo(9);
    var v = T.open ? hash() : values(), list = [{ salvo: 9, wait: 0.7 }, { words: year, c: [C.GOLD], hold: 4.2 }, { salvo: 9, wait: 1.6 }, { words: v.m || hello, c: lunar ? [C.RED, C.GOLD] : [C.WHITE, C.GOLD], hold: 4 }, { salvo: 9, wait: 1.4 }];
    if (v.to) list.push({ words: v.to, c: lunar ? C.GOLD : C.PINK, hold: 3 }); list.push({ salvo: 9, wait: 2 }); F.play(list);
    setTimeout(function () { F.lively(1.3); }, 90000);
  }
  function tv(v) {
    root.classList.toggle('tv', v);
    if (v) {
      scrollTo(0, 0); var el = root, fs = el.requestFullscreen || el.webkitRequestFullscreen; if (fs) try { var pr = fs.call(el); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
      if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {});
      F.play([]); F.lively(0.5); setTimeout(F.resize, 300);
    } else {
      root.classList.remove('last'); if (doc.fullscreenElement) doc.exitFullscreen(); if (lock) { lock.release(); lock = null; } F.lively(1); setTimeout(function () { F.resize(); show(values()); }, 300);
    }
  }
  var tvBtn = $('tv'); if (tvBtn) tvBtn.addEventListener('click', function () { tv(true); });
  if ($('leave')) $('leave').addEventListener('click', function () { tv(false); });
  doc.addEventListener('fullscreenchange', function () { if (!doc.fullscreenElement && root.classList.contains('tv') && !root.classList.contains('last')) tv(false); });
  function rehearse() { scrollTo(0, 0); done = false; lastSec = null; midnight = Date.now() + 12000; clock.hidden = false; tv(true); setTimeout(function () { midnight = zero; done = false; lastSec = null; clock.hidden = false; }, 60000); }
  doc.querySelectorAll('[data-rehearse]').forEach(function (b) { b.addEventListener('click', function () { setSound(true); rehearse(); }); });
  doc.querySelectorAll('[data-tv]').forEach(function (b) { b.addEventListener('click', function () { tv(true); }); });
  if (!party) { setInterval(tick, 200); tick(); }

  // ---------- opening a wish ----------
  function fill(to, from) { var f = form.elements; f.to.value = to; f.from.value = from; f.m.value = ''; }
  if (T.open) {
    var got = hash(), env = $('envelope'), lit = false;
    $('who').textContent = got.from ? name(T.openFrom, '{from}', got.from) : T.openSomeone;
    $('whom').textContent = got.to ? name(T.openFor, '{to}', got.to) : '';
    F.lively(0.35); letters(got.to + got.from + got.m + hello + (T.luck || []).join(''));
    var candles = [].slice.call(env.querySelectorAll('.candle')), ear = null;
    var light = function (withSound) {
      if (lit) return; lit = true; if (ear) ear(); if (withSound) setSound(true); env.classList.add('gone'); F.lively(1); F.loop(true);
      show(got, function () { root.classList.add('answer'); });
    };
    // The candles go out one after the other, and then the sky takes over.
    var blowing = false;
    var blow = function () { var c = candles.filter(function (q) { return !q.classList.contains('out'); })[0]; if (c) c.classList.add('out'); return candles.filter(function (q) { return !q.classList.contains('out'); }).length; };
    var blowAll = function (withSound) {
      if (blowing || lit) return; if (!candles.length) return light(withSound); blowing = true; if (ear) ear();
      if (withSound) { F.sound.set(true); F.sound.puff(); }
      (function next() { if (blow()) setTimeout(next, 110); else setTimeout(function () { light(withSound); }, 850); })();
    };
    // Lunar New Year: three red envelopes, and in the one you pick is your luck for the year.
    var picks = [].slice.call(env.querySelectorAll('.pick')), take = function (b, withSound) {
      if (blowing || lit) return; blowing = true; luck = T.luck[Math.floor(Math.random() * T.luck.length)]; $('luck').textContent = T.luckLine.replace('{y}', year).replace('{w}', luck);
      if (withSound) { setSound(true); F.sound.gift(); } picks.forEach(function (q) { q.classList.add(q === b ? 'opened' : 'left'); q.disabled = true; }); setTimeout(function () { light(false); }, 1150);
    };
    picks.forEach(function (b) { b.addEventListener('click', function () { take(b, true); }); });
    if (picks.length) setTimeout(function () { take(picks[1], false); }, 20000);
    else {
      $('light').addEventListener('click', function () { blowAll(true); });
      setTimeout(function () { if (!ear) blowAll(false); }, party ? 16000 : 9000);
    }
    // Really blowing: the microphone only gives a loudness, and nothing is kept or sent.
    var mic = $('mic');
    if (mic && !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext))) mic.hidden = true;
    if (mic) mic.addEventListener('click', function () {
      if (ear || blowing || lit) return;
      var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); ear = function () {};
      navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (stream) {
        if (lit || blowing) { stream.getTracks().forEach(function (q) { q.stop(); }); ac.close(); return; }
        var an = ac.createAnalyser(), low = ac.createBiquadFilter(), buf, base = 0, n = 0, loud = 0, timer; an.fftSize = 1024; low.type = 'lowpass'; low.frequency.value = 500; buf = new Float32Array(an.fftSize);
        ac.createMediaStreamSource(stream).connect(low); low.connect(an); if (ac.state === 'suspended') ac.resume();
        mic.textContent = T.micOn; mic.classList.add('hot');
        ear = function () { clearInterval(timer); stream.getTracks().forEach(function (q) { q.stop(); }); ac.close(); ear = null; };
        timer = setInterval(function () {
          an.getFloatTimeDomainData(buf); var sum = 0; for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i]; var v = Math.sqrt(sum / buf.length);
          if (n < 6) { base += v / 6; n++; return; }
          loud = v > Math.max(0.035, Math.min(base, 0.03) * 3.2) ? loud + 1 : Math.max(0, loud - 1);
          candles.forEach(function (q) { q.style.setProperty('--lean', Math.min(38, v * 420).toFixed(0) + 'deg'); });
          if (loud >= 3) { loud = 0; if (!blow()) { ear(); blowing = true; setTimeout(function () { light(true); }, 850); } }
        }, 50);
      }, function () { ear = null; ac.close(); mic.hidden = true; });
    });
    var back = $('back'), other = $('other');
    if (got.from && T.kind !== 'thanks') back.textContent = name(T.back, '{from}', got.from); else back.hidden = true;
    var openForm = function (to) { luck = ''; fill(to, got.to); root.classList.add('answer', 'writing'); F.clear(); F.resize(); show(values()); setTimeout(function () { (to ? form.elements.m : form.elements.to).focus({ preventScroll: true }); }, 60); };
    back.addEventListener('click', function () { openForm(got.from); if (party) { form.elements.m.value = T.thanks; show(values()); } });
    other.addEventListener('click', function () { openForm(''); });
    $('again').addEventListener('click', function () { if (lunar) return location.reload(); root.classList.remove('writing'); F.clear(); F.resize(); show(got); if (party && T.kind !== 'thanks') F.sound.tune(); });
  } else {
    var pre = hash(); if (pre.to || pre.from || pre.m) { form.elements.to.value = pre.to; form.elements.from.value = pre.from; form.elements.m.value = pre.m; }
    F.loop(true);
    var first = function () { show(values()); };
    if (doc.fonts && doc.fonts.load) Promise.race([Promise.all([doc.fonts.load('600 80px Geist', hello), letters(hello + form.elements.to.value + form.elements.from.value + form.elements.m.value)]), new Promise(function (ok) { setTimeout(ok, 1200); })]).then(first, first); else first();
  }
  // Someone whose browser speaks another language gets a way there, next to the clock.
  if (!T.open) {
    var mine = (navigator.languages || [navigator.language || '']).map(function (l) { return lunar && /^zh-(TW|HK|MO|Hant)/i.test(l) ? 'zh-Hant' : l.slice(0, 2); })[0];
    var way = mine && mine !== T.lang && doc.querySelector('.langs a[hreflang="' + mine + '"]');
    if (way) { var chip = doc.createElement('a'); chip.className = 'chip lang'; chip.href = way.getAttribute('href') + location.hash; chip.lang = mine; chip.textContent = way.textContent; snd.parentNode.insertBefore(chip, snd); }
  }
  addEventListener('hashchange', function () { location.reload(); });
})();
