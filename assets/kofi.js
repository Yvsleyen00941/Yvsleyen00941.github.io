// A floating "Buy me a coffee" button, bottom right. A click opens Ko-fi's own donation panel above it.
// Nothing is loaded from Ko-fi until someone clicks, so pages stay fast and nobody is tracked by it.
// <script defer src="/assets/kofi.js"></script>
(() => {
  const PAGE = 'https://ko-fi.com/yorbenvandersleyen';
  const PANEL = PAGE + '/?hidefeed=true&widget=true&embed=true';

  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/kofi.css?v=1';
  css.onload = build;
  document.head.appendChild(css);

  function build() {
    const cup = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="kofi-steam" d="M8.5 3.5c-.7.9-.7 2 0 3M12 3.5c-.7.9-.7 2 0 3"/><path d="M4 9.5h12v4a5.5 5.5 0 0 1-5.5 5.5h-1A5.5 5.5 0 0 1 4 13.5Z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H15.5"/></svg>';
    const root = document.createElement('div');
    root.className = 'kofi';
    root.innerHTML = `
      <section class="kofi-panel" id="kofi-panel" role="dialog" aria-label="Buy me a coffee" hidden>
        <header class="kofi-head">
          <span class="kofi-cup">${cup}</span>
          <span class="kofi-title"><b>Buy me a coffee</b><small>Every app here is free and made by one person.</small></span>
          <button class="kofi-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </header>
        <div class="kofi-frame"><span class="kofi-wait">Loading Ko-fi…</span></div>
        <a class="kofi-out" href="${PAGE}" target="_blank" rel="noopener">Open on ko-fi.com ↗</a>
      </section>
      <button class="kofi-btn" type="button" aria-expanded="false" aria-controls="kofi-panel">
        <span class="kofi-cup">${cup}</span><span class="kofi-label">Buy me a coffee</span>
      </button>`;
    // Room under the last section, so the button never sits on top of it at the end of the page.
    const spacer = document.createElement('div');
    spacer.className = 'kofi-spacer';
    spacer.setAttribute('aria-hidden', 'true');
    document.body.append(spacer, root);

    const btn = root.querySelector('.kofi-btn');
    const panel = root.querySelector('.kofi-panel');
    const frame = root.querySelector('.kofi-frame');

    const open = () => {
      if (!frame.querySelector('iframe')) {
        const f = document.createElement('iframe');
        f.src = PANEL;
        f.title = 'Ko-fi: buy Yorben a coffee';
        f.allow = 'payment';
        f.addEventListener('load', () => frame.classList.add('is-ready'), { once: true });
        frame.appendChild(f);
      }
      panel.hidden = false;
      requestAnimationFrame(() => root.classList.add('is-open'));
      btn.setAttribute('aria-expanded', 'true');
    };
    const close = () => {
      root.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      setTimeout(() => { if (!root.classList.contains('is-open')) panel.hidden = true; }, 260);
    };

    btn.addEventListener('click', () => (root.classList.contains('is-open') ? close() : open()));
    root.querySelector('.kofi-close').addEventListener('click', () => { close(); btn.focus(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('is-open')) { close(); btn.focus(); } });
    document.addEventListener('pointerdown', e => { if (root.classList.contains('is-open') && !root.contains(e.target)) close(); });

    // Slide in a moment after the page has settled.
    setTimeout(() => root.classList.add('is-in'), 900);
  }
})();
