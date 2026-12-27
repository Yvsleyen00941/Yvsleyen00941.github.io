// yorben.me/windows-to-mac/: press a Windows shortcut, see it on a Mac keyboard.
(function () {
  var D = JSON.parse(document.getElementById('data').textContent), $ = function (id) { return document.getElementById(id); };
  var isMac = /Mac/.test(navigator.platform || ''), still = document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  var kb = $('kb'), win = $('win'), mac = $('mac'), what = $('what'), run = null, demo = 0, queue = [];
  var by = {}; D.s.forEach(function (s) { by[s[0]] = s; });

  // The keyboard: one row per line, a key is [token, label, width].
  var Q = { de: ['^1234567890ß´', 'qwertzuiopü+#', 'asdfghjklöä', 'yxcvbnm,.-'], fr: ['@&é"\'(§è!çà)-', 'azertyuiop^$`', 'qsdfghjklmù', 'wxcvbn,;:='] }[D.l] || ['`1234567890-=', 'qwertyuiop[]\\', "asdfghjkl;'", 'zxcvbnm,./'];
  function keys(line) { return line.split('').map(function (c) { return [c, c === 'ß' ? c : c.toUpperCase(), 1]; }); }
  var F = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].map(function (f) { return [f.toLowerCase(), f, 1]; });
  if (D.l === 'fr') Q[0] = '@1234567890)-';   // the digits sit on the same keys, with shift
  var rows = [[['esc', 'esc', 1.5]].concat(F, [['touch', '', 1]]), keys(Q[0]).concat([['bksp', '⌫', 1.5]]), [['tab', '⇥', 1.5]].concat(keys(Q[1])), [['caps', '⇪', 1.75]].concat(keys(Q[2]), [['ret', '↩', 1.75]]),
    [['shift', '⇧', 2.25]].concat(keys(Q[3]), [['shift2', '⇧', 2.25]]), [['fn', 'fn', 1], ['ctrl', '⌃', 1], ['opt', '⌥', 1], ['cmd', '⌘', 1.25], ['space', '', 5], ['cmd2', '⌘', 1.25], ['opt2', '⌥', 1], ['left', '←', 1], ['updown', '', 1], ['right', '→', 1]]];
  kb.innerHTML = rows.map(function (r, n) {
    return '<div class="row' + (n ? '' : ' f') + '">' + r.map(function (k) {
      if (k[0] === 'updown') return '<span class="ud" style="flex:1"><span class="k" data-k="up">↑</span><span class="k" data-k="down">↓</span></span>';
      return '<span class="k' + (k[1].length > 1 || /[⌫⇥⇪↩⇧⌃⌥⌘]/.test(k[1]) ? ' s' : '') + '" data-k="' + k[0].replace(/"/g, '&quot;') + '" style="flex:' + k[2] + '">' + k[1].replace(/&/g, '&amp;') + '</span>';
    }).join('') + '</div>';
  }).join('');
  var cap = {}; kb.querySelectorAll('.k').forEach(function (k) { cap[k.dataset.k] = k; });

  function chip(names, t) { return t.split('+').map(function (k) { return '<kbd>' + (names[k] || k.toUpperCase()) + '</kbd>'; }).join(''); }
  var light = [];
  function lit(combo) {
    kb.querySelectorAll('.on').forEach(function (k) { k.classList.remove('on'); });
    combo.split('+').forEach(function (k) { if (cap[k]) cap[k].classList.add('on'); });
  }
  function press(seq) { // one combination, or two after each other
    light.forEach(clearTimeout); light = []; var parts = seq.split(' '); lit(parts[0]);
    if (parts[1]) (function loop(i) { light.push(setTimeout(function () { lit(parts[i % 2]); loop(i + 1); }, 1100)); })(1);
  }
  function show(ids, note) {
    $('stage').classList.remove('done');
    var s = ids.map(function (i) { return by[i]; });
    what.textContent = note || s.map(function (x) { return x[3]; }).join(' · ');
    win.innerHTML = chip(D.w, s[0][1]); win.classList.toggle('dim', !!note);
    mac.innerHTML = s.map(function (x) { return x[2].split(' ').map(function (c) { return '<span>' + chip(D.m, c) + '</span>'; }).join('<i>+</i>'); }).join('<i>/</i>');
    press(s[0][2]);
    document.querySelectorAll('tr.on').forEach(function (r) { r.classList.remove('on'); });
    ids.forEach(function (i) { var r = document.querySelector('tr[data-id="' + i + '"]'); if (r) r.classList.add('on'); });
  }

  // What was pressed, written the way data.py writes it.
  var code = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Backspace: 'back', Delete: 'del', Home: 'home', End: 'end', PageDown: 'pgdn', PrintScreen: 'prtsc', Enter: 'enter', Tab: 'tab', Escape: 'esc', F2: 'f2', F4: 'f4', F5: 'f5', Space: 'space', Period: '.', Comma: ',' };
  function letter(e) { return /^[a-z]$/i.test(e.key) ? e.key.toLowerCase() : code[e.code] || (/^Key/.test(e.code) ? e.code.slice(3).toLowerCase() : /^Digit/.test(e.code) ? e.code.slice(5) : ''); }
  function asWin(e, k) { return (e.ctrlKey ? 'ctrl+' : '') + (e.altKey ? 'alt+' : '') + (e.metaKey ? 'win+' : '') + (e.shiftKey ? 'shift+' : '') + k; }
  function asMac(e, k) { return (e.ctrlKey ? 'ctrl+' : '') + (e.altKey ? 'opt+' : '') + (e.shiftKey ? 'shift+' : '') + (e.metaKey ? 'cmd+' : '') + ({ back: 'bksp', enter: 'ret' }[k] || k); }
  function hit(side, combo) { return D.s.filter(function (s) { return s[side] === combo; }).map(function (s) { return s[0]; }); }

  addEventListener('keydown', function (e) {
    if (/^(Control|Shift|Alt|Meta|CapsLock|Fn)$/.test(e.key) || e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    var k = letter(e), w = asWin(e, k), m = asMac(e, k), bare = !e.ctrlKey && !e.altKey && !e.metaKey;
    if (!k) return;
    if (run) { if (bare && /^(tab|esc)$/.test(k)) { if (k === 'esc') finish(); return; } e.preventDefault(); return answer(m); }
    if (bare && /^(tab|space|up|down|left|right|enter)$/.test(k) || (bare && k === 'enter' && e.target !== document.body)) return;   // the page still works with the keyboard
    var a = isMac && e.metaKey ? hit(2, m) : [], b = hit(1, w);
    if (a.length) { stop(); if (!/^cmd\+(w|q|t|r|l|,)$/.test(m)) e.preventDefault(); return show(a, by[a[0]][3] + ' · ' + D.t.already); }
    if (b.length) { stop(); e.preventDefault(); show(b); }
  });
  document.querySelectorAll('tr[data-id]').forEach(function (r) {
    r.addEventListener('click', function () { if (run) finish(true); stop(); show([r.dataset.id]); var y = $('stage').getBoundingClientRect(); if (y.top < 0 || y.bottom > innerHeight) $('stage').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); });
  });

  // Until somebody presses something, it shows a few by itself.
  var tour = ['copy', 'shotpart', 'wdel', 'right', 'switch', 'task', 'lend', 'desktop'];
  function stop() { clearInterval(demo); demo = 0; }
  show(['copy']);
  if (!still) demo = setInterval(function () { if (!document.hidden) { tour.push(tour.shift()); show([tour[0]]); } }, 2600);

  // The test: the name is given, press the Mac shortcut. Only ones a browser lets a page hear.
  var can = ['copy', 'paste', 'cut', 'undo', 'redo', 'all', 'save', 'find', 'print', 'wleft', 'wdel', 'lstart', 'lend', 'dtop', 'dend', 'plain', 'reload', 'address', 'trash', 'info'], T = $('test');
  function ask() { var id = run.list[run.n]; what.textContent = by[id][3]; win.innerHTML = '<small>' + (run.n + 1) + ' / 10</small>'; win.classList.remove('dim'); mac.innerHTML = '<small>' + D.t.ask + '</small>'; light.forEach(clearTimeout); lit(''); }
  function answer(m) {
    if (run.wait) return; var id = run.list[run.n], ok = by[id][2] === m || (id === 'trash' && m === 'cmd+bksp'); run.wait = 1; if (ok) run.good++;
    var w = by[id]; mac.innerHTML = '<span>' + chip(D.m, w[2]) + '</span><small class="' + (ok ? 'ok' : 'no') + '">' + (ok ? D.t.yes : D.t.no) + '</small>'; press(w[2]);
    setTimeout(function () { if (!run) return; run.wait = 0; if (++run.n === 10) finish(); else ask(); }, ok ? 650 : 1900);
  }
  function finish(quiet) {
    var r = run; run = null; $('stage').classList.remove('testing'); T.textContent = r && !quiet ? D.t.again : D.t.test; if (quiet || !r) return;
    if (r.n < 10) return show(['copy']);
    what.textContent = D.t.end.replace('{n}', r.good); win.innerHTML = '<small>' + D.t.brag.replace('{n}', r.good) + '</small>'; $('stage').classList.add('done'); mac.innerHTML = '<button type="button" id="brag" class="btn btn-ink btn-sm">' + D.t.copy + '</button>'; lit('');
    $('brag').onclick = function () { var b = this; navigator.clipboard.writeText(D.t.brag.replace('{n}', r.good) + ' ' + location.href.split(/[?#]/)[0]).then(function () { b.textContent = D.t.ok; }); };
  }
  T.addEventListener('click', function () {
    stop(); var l = can.slice(), i, j, x; for (i = l.length - 1; i > 0; i--) { j = Math.random() * (i + 1) | 0; x = l[i]; l[i] = l[j]; l[j] = x; }
    run = { list: l.slice(0, 10), n: 0, good: 0 }; $('stage').classList.remove('done'); $('stage').classList.add('testing'); document.querySelectorAll('tr.on').forEach(function (r) { r.classList.remove('on'); }); T.blur(); ask(); $('stage').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
  });
  var c = $('copy'); if (c) c.addEventListener('click', function () { var t = c.textContent; navigator.clipboard.writeText(location.href.split(/[?#]/)[0]).then(function () { c.textContent = c.dataset.ok; setTimeout(function () { c.textContent = t; }, 1600); }); });
})();
