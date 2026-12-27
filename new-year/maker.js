/* A small New Year card maker inside a guide: the same fireworks, a form below them, and wishes to tap. */
(function () {
  'use strict';
  var T = window.WISH, F = window.Fireworks, doc = document, C = F.colors, form = doc.getElementById('form'), out = doc.getElementById('out');
  var canShare = !!navigator.share && matchMedia('(hover: none)').matches, f = form.elements, year = String(new Date().getMonth() >= 6 ? new Date().getFullYear() + 1 : new Date().getFullYear());
  function values() { return { to: F.clean(f.to.value, 24), from: F.clean(f.from.value, 24), m: F.clean(f.m.value, 60) }; }
  function show(first) {
    var v = values(), wish = v.m || T.hello, list = [];
    if (first === 'm') list.push({ words: wish, c: [C.WHITE, C.GOLD], hold: 2.6 });
    if (first === 'from' && v.from) list.push({ words: v.from, c: C.PINK, hold: 2 });
    if (v.to) list.push({ words: v.to, c: C.GOLD, hold: 2 });
    if (first !== 'm' || v.to) list.push({ words: wish, c: [C.WHITE, C.GOLD], hold: 2.6 });
    if (wish === T.hello) list.push({ words: year, c: C.RED, hold: 1.7 });
    if (v.from && first !== 'from') list.push({ words: v.from, c: C.PINK, hold: 2 });
    list.push({ salvo: 5, wait: 2.4 });
    F.clear(); F.play(list);
  }
  function link(v) {
    var h = new URLSearchParams();
    if (v.to) h.set('to', v.to); if (v.from) h.set('from', v.from); if (v.m && v.m !== T.hello) h.set('m', v.m);
    var q = h.toString().replace(/\+/g, '%20');
    return location.origin + T.home + 'open/' + (q ? '#' + q : '');
  }
  function words(v) {
    var line = v.from ? T.shareFrom : T.shareSomeone;
    if (T.lang === 'ja' && /(さん|さま|様|ちゃん|くん|君)$/.test(v.from)) line = line.replace('{from}さん', '{from}');
    return line.replace('{from}', function () { return v.from; }) + ' 🎆';
  }
  function copy(v) {
    var u = link(v);
    (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { out.textContent = T.copied; }, function () { out.textContent = u; });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var v = values();
    if (canShare) navigator.share({ text: words(v), url: link(v) }).catch(function (err) { if (!err || err.name !== 'AbortError') copy(v); });
    else copy(v);
  });
  if (canShare) doc.getElementById('send').textContent = T.send;
  doc.getElementById('chat').addEventListener('click', function () {
    var v = values(), u = encodeURIComponent(link(v)), t = encodeURIComponent(words(v));
    this.href = T.chat === 'line' ? 'https://line.me/R/share?text=' + t + '%20' + u : 'https://wa.me/?text=' + t + '%20' + u;
  });
  doc.getElementById('peek').addEventListener('click', function () { this.href = link(values()); });
  var wait;
  form.addEventListener('input', function (e) { out.textContent = ''; clearTimeout(wait); wait = setTimeout(show, 650, e.target.name); });
  doc.querySelectorAll('[data-wish]').forEach(function (b) {
    b.addEventListener('click', function () { f.m.value = b.textContent; doc.getElementById('maker').scrollIntoView({ behavior: 'smooth', block: 'center' }); show('m'); });
  });
  F.loop(true);
  Promise.race([doc.fonts ? doc.fonts.load('600 80px Geist', T.hello) : 0, new Promise(function (ok) { setTimeout(ok, 1200); })]).then(function () { show(); }, function () { show(); });
})();
