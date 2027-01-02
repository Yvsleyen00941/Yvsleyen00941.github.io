// yorben.me: the menu on a phone, reveal on scroll, hero parallax, what's live now, copy-to-clipboard.

document.documentElement.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Links to a section (/#contact, /#work, /#about) land there. A reload without one starts at the top,
//    and a click on such a link on the page itself doesn't stay in the address.
if (!location.hash && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  history.scrollRestoration = 'manual';
  window.addEventListener('load', () => { history.scrollRestoration = 'auto'; }, { once: true });
}
document.querySelectorAll('a[href*="#"]').forEach(link => {
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.pathname !== location.pathname) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    closeMenu();
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
});

// 2. The menu on a phone.
const nav = document.querySelector('.nav');
const toggle = nav.querySelector('.nav-toggle');
function closeMenu() {
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  toggle.setAttribute('aria-expanded', String(nav.classList.toggle('is-open')));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); toggle.focus(); }
});
document.addEventListener('pointerdown', e => { if (!nav.contains(e.target)) closeMenu(); });

// 3. Live now: cards with data-from / data-until come and go by themselves.
const today = Date.now();
document.querySelectorAll('[data-from], [data-until]').forEach(el => {
  const { from, until } = el.dataset;
  el.hidden = (from && today < Date.parse(from)) || (until && today >= Date.parse(until)) || false;
});
// The water in the volume card stands as high as the volume of the world is right now.
const sea = document.querySelector('.live-sea');
if (sea && 'IntersectionObserver' in window) {
  new IntersectionObserver((seen, io) => {
    if (!seen[0].isIntersecting) return;
    io.disconnect();
    fetch('https://world-volume.yorben.workers.dev/now').then(r => r.json()).then(now => {
      sea.style.setProperty('--v', now.volume);
      sea.querySelector('[data-volume="n"]').textContent = now.volume;
      if (!now.since) return;
      let where = '';
      try {
        if (now.country && !/^(XX|T1)$/.test(now.country)) where = ' in ' + new Intl.DisplayNames(['en'], { type: 'region' }).of(now.country).replace(/^(United|Netherlands|Philippines|Czech Rep|Dominican)/, 'the $1');
      } catch {}
      const min = Math.floor((now.time - now.since) / 60000);
      const ago = min < 1 ? 'just now' : min < 60 ? `${min} min ago` : min < 2880 ? `${Math.floor(min / 60)} h ago` : `${Math.floor(min / 1440)} days ago`;
      document.querySelector('[data-volume="by"]').textContent = `Someone${where} set it ${ago}. Go on, change it.`;
    }).catch(() => {});
  }).observe(sea);
}

// 4. Reveal sections as they scroll in. A wall-clock fallback shows everything
//    even when animation frames are paused (background tab, slow device).
const revealables = document.querySelectorAll('[data-reveal]');
const revealAll = () => revealables.forEach(el => el.classList.add('is-in'));
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 4) * 70}ms`;
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  revealables.forEach(el => io.observe(el));
  setTimeout(revealAll, 2500);
} else {
  revealAll();
}

// 5. Hero parallax: the screens drift with the pointer, each at its own depth.
const floats = document.querySelectorAll('.float');
if (floats.length && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
  let frame = null;
  window.addEventListener('pointermove', e => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      floats.forEach(f => {
        const d = Number(f.dataset.depth || 10);
        f.style.setProperty('--px', (-x * d).toFixed(1));
        f.style.setProperty('--py', (-y * d).toFixed(1));
      });
    });
  }, { passive: true });
}

// 6. Copy the email address.
const toast = document.getElementById('toast');
let toastTimer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
document.querySelectorAll('[data-copy]').forEach(btn => {
  btn.addEventListener('click', () => {
    navigator.clipboard?.writeText(btn.dataset.copy)
      .then(() => showToast('Address copied'))
      .catch(() => showToast(btn.dataset.copy));
  });
});
