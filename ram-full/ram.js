// yorben.me/ram-full/ : the slider (Windows) or the colour of the graph (Mac) decides which answer shows; nothing leaves the page
(() => {
  const g = document.querySelector('.gauge'), r = document.getElementById('pct'), out = g.querySelector('output b'), free = g.querySelector('.free'), all = s => [...g.querySelectorAll(s)];
  const mac = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2, dm = navigator.deviceMemory, h = location.hash.slice(1).split('-');
  const st = { os: h[0] === 'mac' || h[0] === 'win' ? h[0] : mac ? 'mac' : 'win', gb: matchMedia('(hover: hover)').matches && [4, 16, 32].includes(dm) ? dm : 8, col: 2 };
  if (h[0] === 'win' && +h[1]) r.value = h[1]; if (h[0] === 'mac' && +h[1]) st.col = Math.min(3, Math.max(1, +h[1]));
  const show = () => {
    const p = +r.value, win = st.os === 'win', k = win ? 'w' + (p < 80 ? 1 : p < 90 ? 2 : 3) : 'm' + st.col, left = st.gb * (100 - p) / 100;
    g.dataset.os = st.os; out.textContent = p; r.style.setProperty('--t', (p - r.min) / (r.max - r.min) * 100 + '%');
    g.style.setProperty('--p', win ? p + '%' : [0, 42, 74, 97][st.col] + '%');
    free.textContent = free.dataset.t.replace('{n}', (left < 10 ? Math.round(left * 10) / 10 : Math.round(left)).toLocaleString(document.documentElement.lang));
    for (const b of all('button')) { const d = b.dataset; b.setAttribute('aria-pressed', d.os ? d.os === st.os : d.gb ? +d.gb === st.gb : +d.col === st.col); }
    for (const a of all('.say > *')) a.classList.toggle('on', a.id === k); for (const s of all('.size span')) s.classList.toggle('on', +s.dataset.g === st.gb);
  };
  g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.os) st.os = b.dataset.os; if (b.dataset.gb) st.gb = +b.dataset.gb; if (b.dataset.col) st.col = +b.dataset.col; show(); });
  r.addEventListener('input', show); g.classList.add('js'); show(); g.style.setProperty('--p', '0%'); setTimeout(show, 80);
})();
