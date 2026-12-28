// Hup, the same drawing and the same moves as in the app, on top of a browser made of divs. Nothing is loaded or sent.
import { Show } from './show.js';
import { drawGuy } from './guy.js';
import { setMuted } from './sfx.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount(root) {
  const T = JSON.parse(root.dataset.pet), el = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  root.append(el(`<div class="pw"><div class="ps" role="tablist"><button type="button" role="tab" class="td" aria-selected="true">${esc(T.doc)}</button><button type="button" role="tab" class="tf" aria-selected="false" hidden>${esc(T.feed)}</button><button type="button" class="tn">${esc(T.new)}</button></div><div class="pb"><i></i></div><div class="pp"><div class="pd"><b>${esc(T.doc)}</b>${'<i></i>'.repeat(9)}</div><div class="pf" hidden aria-hidden="true"><div><ul>${[['🐈', '#ff5e87,#2a2440'], ['🕺', '#50c8dc,#2a2440'], ['🍜', '#ffbe5a,#2a2440'], ['🦆', '#7fd18b,#2a2440'], ['🐈', '#ff5e87,#2a2440']].map(([e, g]) => `<li style="background:linear-gradient(160deg,${g})"><span>${e}</span></li>`).join('')}</ul></div></div></div></div>`));
  const cv = document.createElement('canvas'), bar = el(`<div class="pc"><p aria-live="polite">${esc(T.say0)}</p><div><span></span><button type="button" aria-pressed="false">${esc(T.snd)}</button></div></div>`); root.append(cv, bar);
  const $ = (s) => root.querySelector(s), doc = $('.td'), feed = $('.tf'), open = $('.tn'), page = $('.pf'), say = bar.querySelector('p'), count = bar.querySelector('span'), snd = bar.querySelector('button'), ctx = cv.getContext('2d');
  let show = null, last = 0, wait = 0, smashed = 0, loud = false, touched = false, W = 0, H = 0, dpr = 1;
  const box = (e) => { const a = root.getBoundingClientRect(), b = e.getBoundingClientRect(); return { x: b.left - a.left, y: b.top - a.top, w: b.width, h: b.height }; };
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = root.clientWidth; H = root.clientHeight; cv.width = W * dpr; cv.height = H * dpr; if (show) { const g = geo(); show.setGeometry(g.ledge, g.target, g.tab); show.o.view = { w: W, h: H }; } };
  const geo = () => { const w = box($('.pw')), t = box(feed); return { ledge: { x0: w.x + 14, x1: w.x + w.w - 14, y: w.y }, target: { x: t.x + t.w / 2, y: t.y + t.h / 2 }, tab: { x0: t.x, x1: t.x + t.w, top: t.y, h: t.h } }; };
  const loop = (ts) => { const dt = last ? Math.min(.05, (ts - last) / 1000) : 1 / 60; last = ts; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); if (show) { const s = show; s.update(dt); if (show === s) s.draw(ctx); } if (show) requestAnimationFrame(loop); else last = 0; };
  const front = (f) => { doc.setAttribute('aria-selected', !f); feed.setAttribute('aria-selected', f); page.hidden = !f; };
  function go() {
    if (show || wait) return; feed.classList.remove('gone'); feed.hidden = false; open.hidden = true; front(true); say.textContent = T.say1;
    wait = setTimeout(() => { wait = 0; say.textContent = T.say2; setMuted(!loud);
      show = new Show({ ...geo(), scale: W < 520 ? 1.15 : 1.45, countdown: 5.2, text: { scold: T.scold, countdown: T.cd, cheer: T.cheer, brag: T.brag, failed: '' }, view: { w: W, h: H }, sound: true }, {
        onStomp() { feed.classList.add('gone'); front(false); smashed++; say.textContent = T.say3; count.textContent = T.n.replace('{n}', smashed); setTimeout(() => { feed.hidden = true; if (show) show.stompResult(true); }, 170); },
        onDone() { show = null; open.hidden = false; feed.hidden = true; say.textContent = away ? T.say4 : T.say3; away = false; } });
      requestAnimationFrame(loop); }, 1700);
  }
  let away = false;
  const leave = () => { if (page.hidden) return; front(false); if (wait) { clearTimeout(wait); wait = 0; feed.hidden = true; open.hidden = false; say.textContent = T.say0; return; } if (show) { away = true; say.textContent = T.say4; show.userLeft(); } };
  open.onclick = () => { touched = true; go(); }; feed.onclick = () => { touched = true; }; doc.onclick = () => { touched = true; leave(); };
  snd.onclick = () => { loud = !loud; touched = true; snd.setAttribute('aria-pressed', loud); setMuted(!loud); };
  root.addEventListener('pointermove', (e) => { if (show) { const a = root.getBoundingClientRect(); show.setCursor({ x: e.clientX - a.left, y: e.clientY - a.top }); } });
  size(); new ResizeObserver(size).observe(root);
  if (!calm) new IntersectionObserver((en, o) => { if (en[0].intersectionRatio > .6) { o.disconnect(); setTimeout(() => { if (!touched) go(); }, 2600); } }, { threshold: [.61] }).observe(root);
}
document.querySelectorAll('[data-pet]').forEach(mount);

// three stills on the cards: asleep behind the edge, pointing, with the mallet
document.querySelectorAll('canvas[data-guy]').forEach((c) => {
  const k = +c.dataset.guy, d = Math.min(2, devicePixelRatio || 1), draw = () => { const w = c.clientWidth, h = c.clientHeight; c.width = w * d; c.height = h * d; const x = c.getContext('2d'); x.scale(d, d); const g = { x: w / 2, y: h - 14, scale: 1.55, face: 1, look: { x: .4, y: .2 }, tassel: .1, shadow: 1, squash: 1 };
    if (k === 0) { x.save(); x.beginPath(); x.rect(0, 0, w, h - 30); x.clip(); drawGuy(x, { ...g, y: h + 26, shadow: 0, look: { x: -.8, y: .4 }, mouth: 'flat' }); x.restore(); x.fillStyle = '#e4e7ee'; x.fillRect(0, h - 30, w, 30); }
    if (k === 1) drawGuy(x, { ...g, brows: 'stern', mouth: 'open', armF: -2.5, armB: .2, point: true });
    if (k === 2) drawGuy(x, { ...g, x: w / 2 - 14, brows: 'stern', mouth: 'grin', armF: Math.PI + .6, armB: -.4, hammer: 1, lean: -.1 }); };
  draw(); addEventListener('resize', draw);
});
if (/Mac/.test(navigator.platform) && navigator.maxTouchPoints < 2) document.querySelectorAll('.acts[data-dl]').forEach((a) => { const w = a.querySelector('.w'), m = a.querySelector('.m'); w.before(m); m.classList.replace('btn-glass', 'btn-ink'); w.classList.replace('btn-ink', 'btn-glass'); });
document.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => { const t = b.dataset.copy; if (navigator.share && matchMedia('(hover: none)').matches) { navigator.share({ text: t }).catch(() => {}); return; } try { await navigator.clipboard.writeText(t); const o = b.textContent; b.textContent = '✓'; setTimeout(() => { b.textContent = o; }, 1500); } catch { /* no clipboard */ } });
