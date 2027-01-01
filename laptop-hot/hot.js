// yorben.me/laptop-hot/ : one answer at a time; without script all seven are readable
(() => {
  const box = document.querySelector('.ans'), glow = document.querySelector('.lap i'), bs = [...document.querySelectorAll('.when button')];
  const at = { idle: [50, 79, 52, .6], charge: [17, 82, 40, .85], game: [50, 60, 98, .95], fan: [50, 73, 74, .8], slow: [42, 79, 66, .85], off: [50, 60, 92, .5], bag: [50, 72, 100, .7] };
  const show = k => { if (!at[k]) return; for (const b of bs) b.setAttribute('aria-pressed', b.dataset.k === k); for (const a of box.children) a.classList.toggle('on', a.id === k); const [x, y, s, o] = at[k]; glow.style.cssText = `--x:${x}%;--y:${y}%;--s:${s}%;--o:${o}`; };
  box.classList.add('js'); for (const b of bs) b.onclick = () => { show(b.dataset.k); history.replaceState(null, '', '#' + b.dataset.k); if (innerWidth < 761) { const r = box.getBoundingClientRect(); if (r.top > innerHeight * .7) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); } };
  show(at[location.hash.slice(1)] ? location.hash.slice(1) : 'idle'); addEventListener('hashchange', () => show(location.hash.slice(1)));
})();
