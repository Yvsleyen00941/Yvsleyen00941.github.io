// yorben.me/what-is-this-process/ : the field filters the list, the list for your own computer comes first, #name opens one
(() => {
  const q = document.getElementById('q'), none = document.getElementById('none'), rows = [...document.querySelectorAll('.pr')], sys = [...document.querySelectorAll('.sys')];
  const flat = s => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/\.exe$/, '').replace(/[\s_.\-()·,]/g, '');
  for (const r of rows) r.key = r.dataset.k.split('|').map(flat);
  if (/Windows/.test(navigator.userAgent)) sys[0].before(sys[1]);
  const show = () => {
    const v = flat(q.value); let hits = rows;
    if (v) { const starts = rows.filter(r => r.key.some(k => k.startsWith(v))), exact = rows.filter(r => r.key.includes(v)); hits = exact.length ? exact : starts.length ? starts : rows.filter(r => r.key.some(k => k.includes(v) || (v.length > 5 && k.length > 4 && v.includes(k)))); }
    for (const r of rows) { r.hidden = !hits.includes(r); r.classList.toggle('hit', !!v && hits.length === 1 && hits[0] === r); }
    for (const s of sys) s.hidden = !s.querySelector('.pr:not([hidden])');
    none.hidden = hits.length > 0;
  };
  q.addEventListener('input', show);
  const jump = () => { const r = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (r && r.classList.contains('pr')) { rows.forEach(x => x.classList.toggle('hit', x === r)); r.scrollIntoView({ block: 'center' }); } };
  addEventListener('hashchange', jump); jump();
  if (matchMedia('(hover: hover)').matches && !location.hash) q.focus({ preventScroll: true });
})();
