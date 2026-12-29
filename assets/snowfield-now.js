// Until New Year's Eve, midnight in Brussels, the pill on the homepage is the race to 4,000 downloads.
(function () {
  var pill = document.querySelector('.new-pill[data-santa-link]'), end = Date.UTC(2026, 11, 31, 23);
  if (!pill || Date.now() > end) return;
  var title = pill.querySelector('[data-santa-title]'), badge = pill.querySelector('b:not([data-santa-title])');
  function show(n) { title.textContent = n >= 4000 ? '4,000 downloads before 2027. Made it!' : n ? n.toLocaleString('en-US') + ' of 4,000 downloads before 2027' : 'Racing to 4,000 downloads before 2027'; }
  pill.href = '/4000/'; if (badge) badge.textContent = 'Live';
  pill.removeAttribute('data-santa-link'); show(0);
  fetch('https://raw.githubusercontent.com/Yvsleyen00941/Yvsleyen00941.github.io/count/count.json').then(function (r) { return r.json(); }).then(function (d) {
    show(Object.keys(d.apps).reduce(function (t, a) { return t + d.apps[a]; }, d.store));
  }).catch(function () {});
})();
// The card with the name in fireworks: New Year until 3 January, birthdays the rest of the year until December.
(function () {
  var now = new Date(), card = document.querySelector('.wish');
  if (!card || now.getMonth() === 11 || now.getMonth() === 0 && now.getDate() < 4) return;
  var form = card.querySelector('form'), other = card.querySelector('[data-other-wish]');
  if (now.getMonth() === 0 && now.getFullYear() === 2027 || now.getMonth() === 1 && now.getDate() < 8 && now.getFullYear() === 2027) {
    card.querySelector('picture source').srcset = 'assets/og/lunar-new-year/en.jpg'; card.querySelector('picture img').src = 'assets/work/lunar-new-year.jpg';
    card.querySelector('a').href = '/lunar-new-year/'; form.setAttribute('action', '/lunar-new-year/');
    card.querySelector('h2').textContent = 'Send a red envelope for Lunar New Year.';
    if (other) other.parentNode.textContent = 'Type a name and send the link. They pick one of three envelopes, their name lights up over the old town, and they draw their luck for the year. Free, in six languages.';
    return;
  }
  card.querySelector('picture source').srcset = 'assets/og/birthday/en.jpg'; card.querySelector('picture img').src = 'assets/work/birthday.jpg';
  card.querySelector('a').href = '/birthday/'; form.setAttribute('action', '/birthday/');
  card.querySelector('h2').textContent = 'Write a birthday wish in fireworks.';
  if (other) { other.parentNode.textContent = 'Type a name and send the link. They blow out the candles first, then their name explodes in the sky. Free, in 15 languages.'; form.insertAdjacentHTML('beforebegin', '<p>Or <a href="/birthday/video/">make it a video</a>, with the song on a music box.</p>'); }
})();
// Fills [data-snowfield] with how the day goes on yorben.me/snowfield/. Without an answer the page keeps its own words.
(function () {
  var spots = document.querySelectorAll('[data-snowfield]');
  if (!spots.length || !window.fetch) return;
  var wall = document.documentElement.classList.contains('wall');
  if (wall) return;
  // Around Christmas the link goes to Santa. He leaves on 24 December at 9:30 UTC and is home 26.5 hours later.
  var leaves = Date.UTC(new Date().getUTCFullYear(), 11, 24, 9, 30), wait = leaves - Date.now(), hour = 3600000;
  if (wait < 18 * hour && wait > -30 * hour) {
    var left = Math.max(1, Math.round(wait / hour));
    var line = wait > 0 ? 'He leaves in ' + left + (left === 1 ? ' hour' : ' hours') : wait > -26.5 * hour ? 'He is flying over the snow' : 'He is home again';
    document.querySelectorAll('[data-santa-link]').forEach(function (a) {
      a.href = '/santa/';
      var below = a.querySelector('[data-santa-line]');
      a.querySelector('[data-santa-title]').textContent = 'Where is Santa right now?' + (below ? '' : ' ' + line);
      if (below) { below.textContent = line; below.removeAttribute('data-snowfield'); }
    });
    spots = document.querySelectorAll('[data-snowfield]');
    if (!spots.length) return;
  }
  // Between Christmas and New Year it goes to the fireworks.
  var today = new Date(), next = new Date(today.getMonth() ? today.getFullYear() + 1 : today.getFullYear(), 0, 1), days = Math.ceil((next - today) / (24 * hour));
  if (wait <= -30 * hour && days > -2 && days < 8) {
    document.querySelectorAll('[data-santa-link]').forEach(function (a) {
      var close = days <= 2; // the last two evenings are for the countdown
      a.href = close ? '/new-year/countdown/' : '/new-year/';
      var below = a.querySelector('[data-santa-line]'), badge = a.querySelector('b:not([data-santa-title])');
      if (badge) badge.textContent = 'New';
      a.querySelector('[data-santa-title]').textContent = close ? 'New Year countdown with fireworks, for your TV' : 'Write a New Year wish in fireworks';
      if (below) { below.textContent = close ? 'Full screen, with your own words at midnight' : 'Type a name and send the link'; below.removeAttribute('data-snowfield'); }
    });
    spots = document.querySelectorAll('[data-snowfield]');
    if (!spots.length) return;
  }
  fetch('https://snowfield.yorben.workers.dev/now').then(function (r) { return r.json(); }).then(function (day) {
    var name = function (code) {
      try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(code) || code; } catch (e) { return code; }
    };
    var first = day.score[0], second = day.score[1], text = '';
    if (day.people > 1) text = day.people + ' people are in it right now';
    else if (first && second) {
      var gap = first[1] - second[1];
      text = gap > 0 ? name(second[0]) + ' is ' + gap.toLocaleString('en') + (gap === 1 ? ' point' : ' points') + ' behind ' + name(first[0]) : name(first[0]) + ' and ' + name(second[0]) + ' are tied';
    } else if (first) text = name(first[0]) + ' leads today';
    var lead = first ? '. ' + name(first[0]) + ' leads today' : '';
    spots.forEach(function (el) {
      var words = el.getAttribute('data-snowfield') === 'lead' ? lead : text;
      if (words) el.textContent = words;
    });
  }).catch(function () {});
})();
