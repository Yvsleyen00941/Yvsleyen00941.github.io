// App pages: help the visitor get to the right download.
// On a phone or tablet the desktop download can't be used, so offer to send the page to their computer
// (share sheet, or copy the link). On Windows, put the Windows download first.
// <script defer src="/assets/handoff.js" data-app="Frostline" data-os="Mac and Windows" data-try="/let-it-snow/" data-try-label="Try the snow right here"></script>
// Another language: data-text, data-send, data-sent.
// Optional: data-target (selector the note goes before, default .detail-meta) and data-url (page to send, default this page).
(() => {
  const me = document.currentScript;
  const cfg = me ? me.dataset : {};
  const meta = document.querySelector(cfg.target || '.detail-meta');
  if (!meta) return;
  const ua = navigator.userAgent;
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const phone = ipad || /Android|iPhone|iPod|Mobile/i.test(ua);
  const windows = !phone && ((navigator.userAgentData && navigator.userAgentData.platform === 'Windows') || /Windows/.test(ua));

  if (windows) {
    const win = meta.querySelector('a[href*="/frostline/store/"], a[href*="apps.microsoft.com"], a[href*="Windows-x64-Setup"]');
    const mac = meta.querySelector('a[href$=".dmg"], a[href*="macOS"]');
    if (win && mac && mac.compareDocumentPosition(win) & Node.DOCUMENT_POSITION_FOLLOWING) mac.before(win);
    return;
  }
  if (!phone) return;

  const app = cfg.app || document.title.split(/[—:|]/)[0].trim();
  const url = cfg.url ? new URL(cfg.url, location.origin).href : location.origin + location.pathname;
  const box = document.createElement('div');
  box.setAttribute('role', 'note');
  box.style.cssText = 'margin: 4px 0 22px; padding: 16px 18px; border: 1px solid var(--hairline, rgba(0,0,0,.1)); border-radius: 16px; background: var(--glass, rgba(255,255,255,.6));';
  const p = document.createElement('p');
  p.style.cssText = 'margin: 0 0 12px; font-size: 15px; line-height: 1.5; color: var(--ink, #111);';
  p.textContent = cfg.text || `You're on your ${ipad ? 'tablet' : 'phone'}. ${app} is an app for your ${cfg.os || 'computer'}, so send ${cfg.url ? 'its download page' : 'this page'} to your computer and download it there.`;
  const row = document.createElement('div');
  row.style.cssText = 'display: flex; flex-wrap: wrap; gap: 8px;';
  const send = document.createElement('button');
  send.type = 'button';
  send.className = 'btn btn-ink btn-sm';
  send.style.marginLeft = '0';
  send.textContent = cfg.send || 'Send to my computer';
  send.addEventListener('click', async () => {
    if (navigator.share) {
      try { await navigator.share(cfg.text ? { title: app, url } : { title: `${app}, free for ${cfg.os || 'your computer'}`, text: `Install ${app} on my computer:`, url }); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); send.textContent = cfg.sent || 'Link copied. Paste it to yourself'; }
    catch (e) { send.textContent = url; }
  });
  row.append(send);
  if (cfg.try) {
    const t = document.createElement('a');
    t.className = 'btn btn-glass btn-sm';
    t.style.marginLeft = '0';
    t.href = cfg.try;
    t.textContent = cfg.tryLabel || 'Try it now';
    row.append(t);
  }
  box.append(p, row);
  meta.before(box);
})();
