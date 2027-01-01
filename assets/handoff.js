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

// After a click on a download: one line under the buttons with the other free apps. No popup, and only on a computer.
(() => {
  const meta = document.querySelector('.detail-meta'), ua = navigator.userAgent;
  if (!meta || /Android|iPhone|iPod|iPad|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return;
  const words = {"en": {"t": "Your download has started. Also free from me:", "e": "shows which app makes your computer hot", "s": "turns the edges of a MacBook trackpad into sliders", "c": " "}, "es": {"t": "La descarga ha empezado. También mías y gratis:", "e": "muestra qué app calienta el ordenador", "s": "convierte los bordes del trackpad del MacBook en controles", "c": " "}, "pt": {"t": "O download começou. Também meus e grátis:", "e": "mostra qual app esquenta o computador", "s": "transforma as bordas do trackpad do MacBook em controles", "c": " "}, "de": {"t": "Der Download läuft. Auch kostenlos von mir:", "e": "zeigt, welche App den Computer heiß macht", "s": "macht aus den Rändern des MacBook-Trackpads Regler", "c": " "}, "fr": {"t": "Le téléchargement a commencé. Aussi gratuit, de ma part :", "e": "montre quelle app fait chauffer l’ordinateur", "s": "transforme les bords du trackpad du MacBook en curseurs", "c": " "}, "it": {"t": "Il download è iniziato. Gratis, sempre fatte da me:", "e": "mostra quale app scalda il computer", "s": "trasforma i bordi del trackpad del MacBook in cursori", "c": " "}, "nl": {"t": "Je download is begonnen. Ook gratis van mij:", "e": "toont welke app je computer heet maakt", "s": "maakt schuifregelaars van de randen van je MacBook-trackpad", "c": " "}, "pl": {"t": "Pobieranie się zaczęło. Też moje i za darmo:", "e": "pokazuje, która aplikacja grzeje komputer", "s": "zamienia krawędzie gładzika MacBooka w suwaki", "c": " "}, "tr": {"t": "İndirme başladı. Yine benden, yine ücretsiz:", "e": "bilgisayarı hangi uygulamanın ısıttığını gösterir", "s": "MacBook trackpad’inin kenarlarını kaydırıcıya çevirir", "c": " "}, "id": {"t": "Unduhan sudah mulai. Juga gratis dariku:", "e": "menunjukkan app yang bikin komputer panas", "s": "mengubah tepi trackpad MacBook jadi penggeser", "c": " "}, "th": {"t": "เริ่มดาวน์โหลดแล้ว แอปฟรีอื่นจากผู้พัฒนาเดียวกัน:", "e": "บอกว่าแอปไหนทำให้คอมร้อน", "s": "เปลี่ยนขอบแทร็กแพดของ MacBook เป็นแถบเลื่อน", "c": " "}, "ja": {"t": "ダウンロードを開始しました。ほかの無料アプリ：", "e": "どのアプリがパソコンを熱くしているかを示します", "s": "MacBookのトラックパッドの端をスライダーにします", "c": "："}, "ko": {"t": "다운로드를 시작했어요. 제가 만든 다른 무료 앱:", "e": "어떤 앱이 컴퓨터를 뜨겁게 하는지 보여 줘요", "s": "맥북 트랙패드 가장자리를 슬라이더로 바꿔요", "c": ": "}, "zh": {"t": "下载已开始。我做的其他免费工具：", "e": "告诉你是哪个 App 让电脑发烫", "s": "把 MacBook 触控板边缘变成滑杆", "c": " "}};
  const lang = document.documentElement.lang.slice(0, 2), w = words[lang], here = location.pathname;
  if (!w) return;
  const to = s => `/${s}/` + (lang === 'en' || (s === 'selkie' && lang === 'th') ? '' : lang + '/');
  const apps = [['ember', 'Ember', w.e], ['selkie', 'Selkie', w.s]].filter(([s]) => !here.startsWith(`/${s}/`) && (s !== 'selkie' || /Macintosh/.test(ua)));
  if (!apps.length) return;
  document.addEventListener('click', e => {
    if (!e.target.closest('a[href*="/releases/download/"], a[href*="/frostline/store/"]') || document.getElementById('also-free')) return;
    const p = document.createElement('p');
    p.id = 'also-free'; p.setAttribute('role', 'status');
    p.style.cssText = 'margin: 14px 0 20px; font-size: 15px; line-height: 1.6; color: var(--muted, #6e6e76);';
    p.append(w.t + ' ');
    apps.forEach(([s, name, what], i) => {
      const a = document.createElement('a');
      a.href = to(s); a.textContent = name; a.style.cssText = 'color: var(--ink, #111); font-weight: 500; text-decoration: underline; text-underline-offset: 3px;';
      p.append(i ? ' · ' : '', a, w.c + what);
    });
    meta.after(p);
  });
})();
