// yorben.me/right-click/: a folder that tells you whether your right-click works.
(function () {
  var box = document.getElementById('try'), D = JSON.parse(document.getElementById('data').textContent), $ = function (i) { return document.getElementById(i); };
  var say = $('say'), menu = $('menu'), f = $('folder'), goals = [].slice.call(document.querySelectorAll('#goals li')), done = {}, misses = 0, hue = 0, state = 'closed', timer;
  var HUES = ['#4aa3f0', '#f2a53c', '#5bbf83', '#e8708a', '#9a7be6'];
  function tick(i) {
    if (!done[i]) { done[i] = 1; goals[i].classList.add('ok'); }
    if (done[0] && done[1] && done[2]) { clearTimeout(timer); timer = setTimeout(function () { say.textContent = D.all; say.className = 'yes'; }, 900); }
  }
  function tell(t, c) { clearTimeout(timer); say.textContent = t; say.className = c; void say.offsetWidth; say.classList.add('pop'); }
  function hide() { menu.hidden = true; }
  function items() { return state === 'trash' ? [3] : state === 'open' ? [4, 1, 2] : [0, 1, 2]; }
  function set(s) {
    state = s; f.style.transform = '';
    if (s === 'trash') { var b = box.getBoundingClientRect(), t = $('bin').getBoundingClientRect(); f.style.transform = 'translate(' + (t.left + t.width / 2 - b.left - b.width / 2) + 'px, calc(-50% + ' + (t.top + t.height / 2 - b.top - b.height * .55) + 'px)) scale(.14)'; }
    f.setAttribute('data-state', s);
  }
  function act(n) {
    hide(); if (n === 0) set('open'); if (n === 4 || n === 3) set('closed'); if (n === 2) set('trash');
    if (n === 1) { hue = (hue + 1) % HUES.length; f.style.setProperty('--f', HUES[hue]); }
    tick(2);
  }
  box.addEventListener('contextmenu', function (e) {
    e.preventDefault(); var b = box.getBoundingClientRect(), ctrl = e.ctrlKey;
    menu.innerHTML = ''; items().forEach(function (n) { var x = document.createElement('button'); x.type = 'button'; x.setAttribute('role', 'menuitem'); x.textContent = D.menu[n]; x.onclick = function (v) { v.stopPropagation(); act(n); }; menu.appendChild(x); });
    menu.hidden = false; var kx = e.clientX || b.left + b.width / 2, ky = e.clientY || b.top + b.height / 2;
    menu.style.left = Math.max(8, Math.min(kx - b.left, b.width - menu.offsetWidth - 8)) + 'px'; menu.style.top = Math.max(8, Math.min(ky - b.top, b.height - menu.offsetHeight - 8)) + 'px';
    misses = 0; $('help').hidden = true; tell('✓ ' + (ctrl ? D.ctrl : D.yes), 'yes'); tick(ctrl ? 1 : 0);
  });
  box.addEventListener('click', function (e) {
    if (e.ctrlKey || menu.contains(e.target) || e.target.closest('a')) return;
    if (!menu.hidden) return hide();
    tell(D.no, 'no'); if (++misses > 1) $('help').hidden = false;
  });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  var c = $('copy'); if (c) c.addEventListener('click', function () { var t = c.textContent; navigator.clipboard.writeText(location.href.split(/[?#]/)[0]).then(function () { c.textContent = c.dataset.ok; setTimeout(function () { c.textContent = t; }, 1600); }); });
})();
