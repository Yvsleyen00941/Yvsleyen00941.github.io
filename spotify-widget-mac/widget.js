// The corner of yorben.me/spotify-widget-mac/: three made-up songs, drawn covers, and a few soft notes after a click. Nothing is loaded or sent.
(() => {
  const $ = i => document.getElementById(i), desk = $('desk'); if (!desk) return;
  const S = [
    { t: 'Undertow', a: 'Marina Vale', c: '#7fc4b0', n: [57, 64, 69, 72, 71, 69, 64, 60], b: 330, w: 'triangle', v: '<rect width="46" height="46" fill="#5f8f86"/><circle cx="23" cy="21" r="7" fill="#fbe6b8"/><path d="M0 25h46v21H0z" fill="#23413f"/><path d="M17 27h12M14 32h18M19 37h8" stroke="#fbe6b8" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' },
    { t: 'Paper Lantern', a: 'Otto Finch', c: '#ff9a6b', n: [60, 67, 64, 72, 67, 76, 72, 67], b: 260, w: 'sine', v: '<rect width="46" height="46" fill="#3a2340"/><circle cx="17" cy="17" r="8" fill="#ff9a6b"/><circle cx="32" cy="28" r="6" fill="#ffc48a"/><circle cx="14" cy="35" r="3.6" fill="#ffdcae"/><path d="M17 0v9M32 0v22M14 0v31" stroke="#fff" stroke-opacity=".3"/>' },
    { t: 'Warm Static', a: 'The Longhand', c: '#9fb2ff', n: [55, 62, 67, 70, 74, 70, 67, 62], b: 400, w: 'triangle', v: '<rect width="46" height="46" fill="#e9e6ff"/><g fill="none" stroke="#4d5bd6" stroke-width="3"><path d="M4 32q6-22 13 0t13 0 13 0"/><path d="M4 24q6-18 13 0t13 0 13 0" opacity=".5"/><path d="M4 16q6-12 13 0t13 0 13 0" opacity=".25"/></g>' }];
  let i = 0, on = false, at = 0, step = 0, timer = 0, ac, last = 0;
  const show = () => { const s = S[i]; $('cover').querySelector('svg').innerHTML = s.v; $('words').innerHTML = `<b>${s.t}</b><span>${s.a}</span>`; desk.style.setProperty('--c', s.c); };
  const note = (m, len, vol) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = S[i].w; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); };
  const beat = () => { const s = S[i]; if (ac && ac.state === 'running') { note(s.n[step % 8], 1.1, .07); if (step % 4 === 0) note(s.n[0] - 12, 2, .06); } step++; at = (at + 100 / 96) % 100; $('clock').style.setProperty('--t', at.toFixed(1)); if (step % 96 === 0) return go(1); timer = setTimeout(beat, s.b); };
  const play = v => { on = v; desk.classList.toggle('on', on); $('cover').setAttribute('aria-pressed', on); clearTimeout(timer); if (on) { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} beat(); } };
  const go = d => { $('words').classList.add('away'); setTimeout(() => { i = (i + d + S.length) % S.length; at = 0; step = 0; $('clock').style.setProperty('--t', 0); show(); $('words').classList.remove('away'); if (on) { clearTimeout(timer); beat(); } }, 280); };
  $('cover').onclick = () => play(!on); $('next').onclick = () => { go(1); if (!on) play(true); };
  $('needle').addEventListener('wheel', e => { if (Math.abs(e.deltaX) < 12 || Math.abs(e.deltaX) < Math.abs(e.deltaY)) return; e.preventDefault(); if (e.timeStamp - last > 700) { last = e.timeStamp; go(e.deltaX > 0 ? 1 : -1); } }, { passive: false });
  const fit = () => { desk.style.setProperty('--size', $('size').value); desk.classList.remove('tight'); const d = $('dock'), wide = 14 + $('needle').scrollWidth + 16; let left; const w = d.offsetWidth; setTimeout(() => { left = d.getBoundingClientRect().right; desk.classList.toggle('tight', desk.getBoundingClientRect().right - left < wide); }, w ? 320 : 0); };
  $('size').addEventListener('input', fit); addEventListener('resize', fit); show(); fit();
  document.addEventListener('visibilitychange', () => { if (document.hidden && on) play(false); });
  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); const t = b.textContent; b.textContent = '✓ ' + t; setTimeout(() => b.textContent = t, 1800); } catch (e) {} });
})();
