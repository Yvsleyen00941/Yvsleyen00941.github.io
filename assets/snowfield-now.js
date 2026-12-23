// Fills [data-snowfield] with how the day goes on yorben.me/snowfield/. Without an answer the page keeps its own words.
(function () {
  var spots = document.querySelectorAll('[data-snowfield]');
  if (!spots.length || !window.fetch) return;
  var wall = document.documentElement.classList.contains('wall');
  if (wall) return;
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
