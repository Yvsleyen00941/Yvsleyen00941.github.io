// Hide a message under the tide. https://yorben.me/tide/
// The right edge of the screen is the tide (and how loud the sea is), the left edge is the sun.
// It is how Selkie works on a Mac's trackpad: https://yorben.me/selkie/
// The message only lives in the part of the link after the #, which browsers don't send to a server.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches;
  const mac = /Mac/.test(navigator.platform) && !touch;

  // ---- words ----
  const T = {
    en: { h: 'Hide a message under the tide', p: 'You write it in the sand. They slide the sea away with one finger to read it.', sand: 'In the sand', sandX: 'I like you', stars: 'In the stars, for when the sun is down (optional)', starsX: 'a lot', see: 'See it first', send: 'Send the link', edit: 'Edit', copied: 'Link copied', gift: 'Someone hid a message for you', giftP: 'It’s written in the sand, under the sea.', go: 'Go to the beach', tide: 'Slide down along the right edge. The tide goes out.', sun: 'Now the left edge. Let the sun go down.', reply: 'Hide one back', share: 'I hid something under the tide for you:', mac: 'On a Mac: hold right ⌘ and scroll', app: 'Works like Selkie' },
    nl: { h: 'Verstop een bericht onder het tij', p: 'Jij schrijft het in het zand. De ander schuift met één vinger de zee weg om het te lezen.', sand: 'In het zand', sandX: 'Ik vind je leuk', stars: 'In de sterren, voor als de zon onder is (mag leeg)', starsX: 'heel erg', see: 'Eerst bekijken', send: 'Stuur de link', edit: 'Aanpassen', copied: 'Link gekopieerd', gift: 'Iemand heeft een bericht voor je verstopt', giftP: 'Het staat in het zand, onder de zee.', go: 'Naar het strand', tide: 'Schuif omlaag langs de rechterrand. Het wordt eb.', sun: 'Nu de linkerrand. Laat de zon ondergaan.', reply: 'Verstop er een terug', share: 'Ik heb iets voor je verstopt onder het tij:', mac: 'Op een Mac: houd de rechter ⌘ vast en scroll', app: 'Werkt zoals Selkie' },
    de: { h: 'Versteck eine Nachricht unter der Flut', p: 'Du schreibst sie in den Sand. Zum Lesen schiebt man das Meer mit einem Finger weg.', sand: 'Im Sand', sandX: 'Ich mag dich', stars: 'In den Sternen, wenn die Sonne weg ist (optional)', starsX: 'sehr', see: 'Erst ansehen', send: 'Link senden', edit: 'Ändern', copied: 'Link kopiert', gift: 'Jemand hat eine Nachricht für dich versteckt', giftP: 'Sie steht im Sand, unter dem Meer.', go: 'An den Strand', tide: 'Wisch am rechten Rand nach unten. Dann kommt die Ebbe.', sun: 'Jetzt der linke Rand. Lass die Sonne untergehen.', reply: 'Auch eine verstecken', share: 'Ich habe unter der Flut etwas für dich versteckt:', mac: 'Am Mac: rechte ⌘-Taste halten und scrollen', app: 'Funktioniert wie Selkie' },
    fr: { h: 'Cache un message sous la marée', p: 'Tu l’écris dans le sable. Pour le lire, il faut repousser la mer du bout du doigt.', sand: 'Dans le sable', sandX: 'Je t’aime bien', stars: 'Dans les étoiles, quand le soleil est couché (facultatif)', starsX: 'beaucoup', see: 'Voir d’abord', send: 'Envoyer le lien', edit: 'Modifier', copied: 'Lien copié', gift: 'Quelqu’un a caché un message pour toi', giftP: 'Il est écrit dans le sable, sous la mer.', go: 'Aller à la plage', tide: 'Glisse vers le bas le long du bord droit. La mer se retire.', sun: 'Maintenant le bord gauche. Laisse le soleil se coucher.', reply: 'En cacher un aussi', share: 'J’ai caché quelque chose pour toi sous la marée :', mac: 'Sur un Mac : maintiens ⌘ droite et fais défiler', app: 'Fonctionne comme Selkie' },
    es: { h: 'Esconde un mensaje bajo la marea', p: 'Lo escribes en la arena. Para leerlo hay que apartar el mar con un dedo.', sand: 'En la arena', sandX: 'Me gustas', stars: 'En las estrellas, cuando se ponga el sol (opcional)', starsX: 'mucho', see: 'Verlo antes', send: 'Enviar el enlace', edit: 'Editar', copied: 'Enlace copiado', gift: 'Alguien escondió un mensaje para ti', giftP: 'Está escrito en la arena, bajo el mar.', go: 'Ir a la playa', tide: 'Desliza hacia abajo por el borde derecho. Baja la marea.', sun: 'Ahora el borde izquierdo. Deja que se ponga el sol.', reply: 'Esconder otro', share: 'Escondí algo para ti bajo la marea:', mac: 'En un Mac: mantén ⌘ derecha y desplázate', app: 'Funciona como Selkie' },
    pt: { h: 'Esconda uma mensagem debaixo da maré', p: 'Você escreve na areia. Para ler, é preciso afastar o mar com um dedo.', sand: 'Na areia', sandX: 'Gosto de você', stars: 'Nas estrelas, quando o sol se puser (opcional)', starsX: 'muito', see: 'Ver antes', send: 'Enviar o link', edit: 'Editar', copied: 'Link copiado', gift: 'Alguém escondeu uma mensagem para você', giftP: 'Está escrita na areia, debaixo do mar.', go: 'Ir à praia', tide: 'Deslize para baixo pela borda direita. A maré baixa.', sun: 'Agora a borda esquerda. Deixe o sol se pôr.', reply: 'Esconder outra', share: 'Escondi uma coisa para você debaixo da maré:', mac: 'No Mac: segure ⌘ direita e role', app: 'Funciona como o Selkie' },
    it: { h: 'Nascondi un messaggio sotto la marea', p: 'Lo scrivi nella sabbia. Per leggerlo bisogna spostare il mare con un dito.', sand: 'Nella sabbia', sandX: 'Mi piaci', stars: 'Nelle stelle, quando il sole è tramontato (facoltativo)', starsX: 'tanto', see: 'Guarda prima', send: 'Invia il link', edit: 'Modifica', copied: 'Link copiato', gift: 'Qualcuno ha nascosto un messaggio per te', giftP: 'È scritto nella sabbia, sotto il mare.', go: 'Vai in spiaggia', tide: 'Scorri verso il basso lungo il bordo destro. La marea si ritira.', sun: 'Ora il bordo sinistro. Fai tramontare il sole.', reply: 'Nascondine uno anche tu', share: 'Ho nascosto qualcosa per te sotto la marea:', mac: 'Su Mac: tieni premuto ⌘ destro e scorri', app: 'Funziona come Selkie' },
    id: { h: 'Sembunyikan pesan di bawah ombak', p: 'Kamu menulisnya di pasir. Dia menggeser laut dengan satu jari untuk membacanya.', sand: 'Di pasir', sandX: 'Aku suka kamu', stars: 'Di bintang, saat matahari terbenam (opsional)', starsX: 'banget', see: 'Lihat dulu', send: 'Kirim link', edit: 'Ubah', copied: 'Link disalin', gift: 'Ada pesan tersembunyi untukmu', giftP: 'Tertulis di pasir, di bawah laut.', go: 'Ke pantai', tide: 'Geser ke bawah di tepi kanan. Air laut surut.', sun: 'Sekarang tepi kiri. Biarkan matahari terbenam.', reply: 'Balas dengan pesanmu', share: 'Aku menyembunyikan sesuatu untukmu di bawah ombak:', mac: 'Di Mac: tahan ⌘ kanan lalu gulir', app: 'Cara kerjanya seperti Selkie' },
    ja: { h: '潮の下にメッセージを隠そう', p: '砂に書いた言葉を、相手が指一本で海を引かせて読みます。', sand: '砂に書く言葉', sandX: '好きだよ', stars: '日が沈んだら星に出る言葉（なくてもOK）', starsX: 'とっても', see: '先に見る', send: 'リンクを送る', edit: '編集', copied: 'リンクをコピーしました', gift: 'あなたへのメッセージが隠されています', giftP: '海の下、砂の上に書いてあります。', go: '海辺へ', tide: '右端を下になぞると、潮が引きます。', sun: '次は左端。太陽を沈めてみて。', reply: '返事を隠す', share: '潮の下にメッセージを隠したよ：', mac: 'Macでは右⌘を押しながらスクロール', app: 'Selkieと同じ動き' },
    ko: { h: '바닷물 아래에 메시지를 숨겨요', p: '모래에 적은 글을, 상대가 손가락으로 바다를 밀어내고 읽어요.', sand: '모래에 쓸 말', sandX: '좋아해', stars: '해가 지면 별에 나타날 말 (선택)', starsX: '아주 많이', see: '먼저 보기', send: '링크 보내기', edit: '수정', copied: '링크를 복사했어요', gift: '누군가 당신에게 메시지를 숨겨 두었어요', giftP: '바다 아래, 모래 위에 적혀 있어요.', go: '바닷가로', tide: '오른쪽 가장자리를 아래로 밀면 물이 빠져요.', sun: '이제 왼쪽 가장자리. 해를 지게 해 보세요.', reply: '나도 숨기기', share: '바닷물 아래에 메시지를 숨겨 뒀어:', mac: 'Mac에서는 오른쪽 ⌘를 누른 채 스크롤', app: 'Selkie처럼 움직여요' },
    zh: { h: '把悄悄话藏在潮水下', p: '你写在沙滩上，对方用一根手指让海水退去，就能读到。', sand: '写在沙滩上', sandX: '我喜欢你', stars: '日落后出现在星空里（可不填）', starsX: '非常', see: '先看看', send: '发送链接', edit: '修改', copied: '链接已复制', gift: '有人给你藏了一句话', giftP: '它写在沙滩上，在海水下面。', go: '去海边', tide: '沿屏幕右边缘向下滑，潮水就会退去。', sun: '再滑左边缘，让太阳落下。', reply: '也藏一句', share: '我在潮水下给你藏了一句话：', mac: '在 Mac 上：按住右 ⌘ 并滚动', app: '操作方式和 Selkie 一样' },
    pl: { h: 'Ukryj wiadomość pod falami', p: 'Piszesz ją na piasku. Żeby ją przeczytać, trzeba jednym palcem odsunąć morze.', sand: 'Na piasku', sandX: 'Lubię cię', stars: 'Wśród gwiazd, gdy zajdzie słońce (opcjonalnie)', starsX: 'bardzo', see: 'Najpierw zobacz', send: 'Wyślij link', edit: 'Zmień', copied: 'Link skopiowany', gift: 'Ktoś ukrył dla ciebie wiadomość', giftP: 'Jest napisana na piasku, pod wodą.', go: 'Na plażę', tide: 'Przesuń palcem w dół wzdłuż prawej krawędzi. Morze się cofnie.', sun: 'Teraz lewa krawędź. Niech słońce zajdzie.', reply: 'Ukryj coś w odpowiedzi', share: 'Pod falami czeka wiadomość dla ciebie:', mac: 'Na Macu: przytrzymaj prawy ⌘ i przewijaj', app: 'Działa jak Selkie' },
    tr: { h: 'Dalgaların altına bir mesaj sakla', p: 'Sen kuma yazarsın. Okumak için denizi tek parmakla çekmek gerekir.', sand: 'Kumda', sandX: 'Senden hoşlanıyorum', stars: 'Yıldızlarda, güneş batınca (isteğe bağlı)', starsX: 'hem de çok', see: 'Önce gör', send: 'Linki gönder', edit: 'Düzenle', copied: 'Link kopyalandı', gift: 'Biri senin için bir mesaj sakladı', giftP: 'Kumda, denizin altında yazıyor.', go: 'Sahile git', tide: 'Sağ kenarda aşağı kaydır. Deniz çekilir.', sun: 'Şimdi sol kenar. Güneşi batır.', reply: 'Sen de bir tane sakla', share: 'Dalgaların altına senin için bir şey sakladım:', mac: 'Mac’te: sağ ⌘ tuşunu basılı tutup kaydır', app: 'Selkie gibi çalışır' },
    hi: { h: 'लहरों के नीचे संदेश छिपाओ', p: 'तुम रेत पर लिखते हो। पढ़ने के लिए सामने वाला एक उँगली से समुद्र को हटाता है।', sand: 'रेत पर', sandX: 'तुम मुझे पसंद हो', stars: 'तारों में, जब सूरज ढल जाए (वैकल्पिक)', starsX: 'बहुत ज़्यादा', see: 'पहले देखो', send: 'लिंक भेजो', edit: 'बदलो', copied: 'लिंक कॉपी हो गया', gift: 'किसी ने तुम्हारे लिए एक संदेश छिपाया है', giftP: 'वह रेत पर लिखा है, समुद्र के नीचे।', go: 'समुद्र तट पर चलो', tide: 'दाएँ किनारे पर नीचे की ओर सरकाओ। समुद्र पीछे हटेगा।', sun: 'अब बायाँ किनारा। सूरज को ढलने दो।', reply: 'तुम भी एक छिपाओ', share: 'लहरों के नीचे तुम्हारे लिए कुछ छिपा है:', mac: 'Mac पर: दायाँ ⌘ दबाकर स्क्रॉल करो', app: 'Selkie की तरह चलता है' },
    ru: { h: 'Спрячь послание под волнами', p: 'Ты пишешь его на песке. Чтобы прочитать, нужно одним пальцем отодвинуть море.', sand: 'На песке', sandX: 'Ты мне нравишься', stars: 'Среди звёзд, когда сядет солнце (необязательно)', starsX: 'очень', see: 'Посмотреть', send: 'Отправить', edit: 'Изменить', copied: 'Ссылка скопирована', gift: 'Для тебя спрятали послание', giftP: 'Оно написано на песке, под водой.', go: 'На пляж', tide: 'Проведи пальцем вниз по правому краю. Море отступит.', sun: 'Теперь левый край. Пусть солнце сядет.', reply: 'Спрятать в ответ', share: 'Под волнами спрятано послание для тебя:', mac: 'На Mac: держи правый ⌘ и прокручивай', app: 'Работает как Selkie' },
  };
  // Something to start from, per language: New Year, love, missing someone, thanks, sorry, Valentine, birthday, exams.
  const IDEAS = {
    en: ['Happy New Year|{y}', 'I love you|so much', 'I miss you|come over soon', 'Thank you|for everything', 'I’m sorry|really', 'Will you be my Valentine?|say yes', 'Happy birthday|make a wish', 'Good luck with your exam|you can do this'],
    nl: ['Gelukkig nieuwjaar|{y}', 'Ik hou van je|heel veel', 'Ik mis je|kom je snel?', 'Dankjewel|voor alles', 'Sorry|echt waar', 'Wil je mijn Valentijn zijn?|zeg ja', 'Gelukkige verjaardag|doe een wens', 'Succes met je examen|je kan dit'],
    de: ['Frohes neues Jahr|{y}', 'Ich liebe dich|so sehr', 'Du fehlst mir|komm bald vorbei', 'Danke|für alles', 'Tut mir leid|wirklich', 'Willst du mein Valentinsdate sein?|sag ja', 'Alles Gute zum Geburtstag|wünsch dir was', 'Viel Glück bei der Prüfung|du schaffst das'],
    fr: ['Bonne année|{y}', 'Je t’aime|très fort', 'Tu me manques|viens vite', 'Merci|pour tout', 'Pardon|vraiment', 'On passe la Saint-Valentin ensemble ?|dis oui', 'Joyeux anniversaire|fais un vœu', 'Bonne chance pour ton examen|tu vas y arriver'],
    es: ['Feliz Año Nuevo|{y}', 'Te quiero|muchísimo', 'Te echo de menos|ven pronto', 'Gracias|por todo', 'Lo siento|de verdad', '¿Quieres ser mi San Valentín?|di que sí', 'Feliz cumpleaños|pide un deseo', 'Suerte en el examen|tú puedes'],
    pt: ['Feliz Ano Novo|{y}', 'Eu te amo|muito', 'Saudades de você|vem logo', 'Valeu|por tudo', 'Me desculpa|de verdade', 'Quer namorar comigo?|diz que sim', 'Feliz aniversário|faça um pedido', 'Boa sorte na prova|você consegue'],
    it: ['Buon anno|{y}', 'Ti amo|tantissimo', 'Mi manchi|vieni presto', 'Grazie|di tutto', 'Scusa|davvero', 'Vuoi essere il mio San Valentino?|dimmi di sì', 'Buon compleanno|esprimi un desiderio', 'In bocca al lupo per l’esame|ce la fai'],
    pl: ['Szczęśliwego Nowego Roku|{y}', 'Kocham cię|bardzo', 'Tęsknię za tobą|wpadnij szybko', 'Dziękuję|za wszystko', 'Przepraszam|naprawdę', 'Będziesz moją walentynką?|powiedz tak', 'Wszystkiego najlepszego|pomyśl życzenie', 'Powodzenia na egzaminie|dasz radę'],
    tr: ['Mutlu yıllar|{y}', 'Seni seviyorum|hem de çok', 'Seni özledim|çabuk gel', 'Teşekkür ederim|her şey için', 'Özür dilerim|gerçekten', 'Sevgilim olur musun?|evet de', 'İyi ki doğdun|bir dilek tut', 'Sınavında başarılar|yapabilirsin'],
    id: ['Selamat Tahun Baru|{y}', 'Aku sayang kamu|banget', 'Aku kangen kamu|cepat ke sini', 'Terima kasih|untuk semuanya', 'Maafkan aku|sungguh', 'Mau jadi Valentine-ku?|bilang iya', 'Selamat ulang tahun|buat permohonan', 'Semangat ujiannya|kamu pasti bisa'],
    hi: ['नया साल मुबारक हो|{y}', 'मुझे तुमसे प्यार है|बहुत ज़्यादा', 'तुम्हारी याद आती है|जल्दी आओ', 'शुक्रिया|हर चीज़ के लिए', 'मुझे माफ़ कर दो|सच में', 'क्या तुम मेरे वैलेंटाइन बनोगे?|हाँ कहो', 'जन्मदिन मुबारक|एक इच्छा माँगो', 'परीक्षा के लिए शुभकामनाएँ|तुम कर लोगे'],
    ru: ['С Новым годом|{y}', 'Я тебя люблю|очень', 'Скучаю по тебе|приезжай скорее', 'Спасибо|за всё', 'Прости меня|правда', 'Будешь моей валентинкой?|скажи да', 'С днём рождения|загадай желание', 'Удачи на экзамене|всё получится'],
    zh: ['新年快乐|{y}', '我爱你|非常非常', '我想你了|快来找我', '谢谢你|为了一切', '对不起|真的', '情人节和我一起过吧|说好', '生日快乐|许个愿吧', '考试加油|你可以的'],
    ja: ['あけましておめでとう|{y}', '大好き|すごく', '会いたい|はやく来てね', 'ありがとう|いつも', 'ごめんね|ほんとうに', 'バレンタイン、一緒にどう？|はい、と言って', 'お誕生日おめでとう|願いごとをどうぞ', '試験がんばって|きっとできる'],
    ko: ['새해 복 많이 받아|{y}', '사랑해|정말 많이', '보고 싶어|빨리 와', '고마워|전부 다', '미안해|진심이야', '내 발렌타인이 되어 줄래?|좋다고 해 줘', '생일 축하해|소원을 빌어 봐', '시험 잘 봐|넌 할 수 있어'],
  };
  // yorben.me/tide/ has a page per language. Elsewhere it is one page that follows the browser, and ?lang=nl forces one.
  const root = document.documentElement, pages = root.dataset.pages || '';
  const asked = new URLSearchParams(location.search).get('lang') || (root.lang !== 'en' ? root.lang : '');
  const lang = [asked, ...(navigator.languages || [navigator.language])].filter(Boolean).map(l => l.toLowerCase().split('-')[0]).find(l => T[l]) || 'en';
  const t = T[lang];
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t[el.dataset.t]; el.lang = lang; });
  $('sand').placeholder = t.sandX;
  $('stars').placeholder = t.starsX;
  if (mac) $('mac').hidden = false;
  {
    const d = new Date(), day = (d.getMonth() + 1) * 100 + d.getDate(), year = d.getFullYear() + (day > 600 ? 1 : 0);
    const order = day >= 1220 || day <= 107 ? [0, 1, 2, 3, 7, 4, 6] : day <= 214 ? [5, 1, 2, 7, 3, 4, 6] : [1, 2, 3, 6, 4, 7];
    for (const n of order) {
      const [a, b] = IDEAS[lang][n].replace('{y}', year).split('|'), chip = document.createElement('button');
      chip.type = 'button'; chip.textContent = a; chip.lang = lang;
      chip.addEventListener('click', () => { $('sand').value = a; $('stars').value = b; });
      $('ideas').append(chip);
    }
  }

  // ---- the message in the link ----
  const pack = m => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(m)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unpack = s => {
    try {
      const m = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      const tidy = (v, n) => typeof v === 'string' ? [...v.replace(/\s+/g, ' ').trim()].slice(0, n).join('') : '';
      const out = { a: tidy(m.a, 60), b: tidy(m.b, 24) };
      return out.a || out.b ? out : null;
    } catch (e) { return null; }
  };
  const inLink = () => { const m = /[#&]m=([\w-]+)/.exec(location.hash); return m ? unpack(m[1]) : null; };

  // ---- the scene ----
  const cv = $('sea'), ctx = cv.getContext('2d');
  let W = 0, H = 0, D = 1;
  const want = { tide: 0.5, sun: 0.82 }, now = { tide: 0.5, sun: 0.82 };
  let stir = 0, wet = 0.5, msg = { a: '', b: '' }, sandArt = null, words = [], sky = [], look = 0, seal = { dive: 0, hop: 0 };
  const hex = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
  const mix = (a, b, k) => { a = hex(a); b = hex(b); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`; };
  const skyHi = l => l < .45 ? mix(0x1c2347, 0x8793d6, l / .45) : mix(0x8793d6, 0x8db6f6, (l - .45) / .55);
  const skyLo = l => l < .45 ? mix(0x4b4579, 0xf3ae8b, l / .45) : mix(0xf3ae8b, 0xfbe3cf, (l - .45) / .55);
  const HAND = '"Caveat", "Segoe Print", "Bradley Hand", "Hiragino Maru Gothic ProN", "Klee", "Apple SD Gothic Neo", "Kaiti SC", cursive';

  // Fits a line of text in a box and gives back the lines and the size.
  function fit(c, text, w, h, font, most, rows) {
    const chars = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(text) && !/ /.test(text) ? [...text] : null;
    const parts = chars || text.split(' ');
    for (let size = most; size > 11; size -= 2) {
      c.font = font(size);
      const lines = ['']; let ok = true;
      for (const p of parts) {
        const line = lines[lines.length - 1], next = line && !chars ? line + ' ' + p : line + p;
        if (c.measureText(next).width <= w) lines[lines.length - 1] = next;
        else if (line) { lines.push(p); if (c.measureText(p).width > w) ok = false; }
        else ok = false;
      }
      if (ok && lines.length <= rows && lines.length * size * 1.05 <= h) {
        if (!chars || lines.length < 2) return { lines, size };
        const per = Math.ceil(chars.length / lines.length);          // no single character left on the last line
        return { lines: lines.map((_, i) => chars.slice(i * per, (i + 1) * per).join('')).filter(Boolean), size };
      }
    }
    c.font = font(12);
    return { lines: [text], size: 12 };
  }

  function writeSand() {
    sandArt = null;
    if (!msg.a || !W) return;
    const w = Math.min(W - 116, 760), h = H * .22, o = document.createElement('canvas');
    o.width = Math.ceil(W * D); o.height = Math.ceil((h + 40) * D);
    const c = o.getContext('2d'); c.scale(D, D); c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fit(c, msg.a, w, h, s => `700 ${s}px ${HAND}`, Math.min(92, H * .13), 3);
    const step = f.size * 1.02, top = (h + 40) / 2 - step * (f.lines.length - 1) / 2;
    const pass = (dx, dy, fill) => { c.fillStyle = fill; f.lines.forEach((l, i) => c.fillText(l, W / 2 + dx, top + i * step + dy)); };
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,244,222,.5)'; c.lineWidth = f.size * .07;
    f.lines.forEach((l, i) => c.strokeText(l, W / 2 + 1, top + i * step + 2));          // the ridge of sand a finger pushes up
    pass(0, 0, '#a9774a'); pass(0, 1.6, 'rgba(196,146,98,.75)');
    sandArt = { o, h: h + 40 };
  }

  // The font comes in parts (Latin, Cyrillic, ...): ask for the letters in this message and write it again.
  function letters() { document.fonts?.load('700 40px Caveat', msg.a || 'a').then(f => { if (f.length) writeSand(); }).catch(() => {}); }

  function writeStars() {
    words = [];
    if (!msg.b || !W) return;
    const w = Math.min(W * .84, 760), h = H * .15, o = document.createElement('canvas');
    o.width = Math.ceil(w); o.height = Math.ceil(h);
    const c = o.getContext('2d', { willReadFrequently: true }); c.textAlign = 'center'; c.textBaseline = 'middle';
    const f = fit(c, msg.b, w, h, s => `600 ${s}px Geist, ui-sans-serif, system-ui, sans-serif`, Math.min(96, H * .13), 2);
    f.lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (f.lines.length - 1) / 2) * f.size * 1.05));
    const px = c.getImageData(0, 0, o.width, o.height).data, on = (x, y) => px[(y * o.width + x) * 4 + 3] > 120;
    for (let gap = 9; gap >= 2; gap--) {
      words = [];
      for (let y = 0; y < o.height; y += gap) for (let x = 0; x < o.width; x += gap) if (on(x, y)) words.push({ x, y });
      if (words.length > 90 * [...msg.b].length ** .55) break;
    }
    words = words.map(p => ({ x: W / 2 - w / 2 + p.x + (Math.random() - .5) * 1.6, y: H * .095 + p.y + (Math.random() - .5) * 1.6, r: .7 + Math.random() * .75, s: Math.random() * 6.3, from: Math.random() * .5 }));
  }

  function size() {
    const r = cv.getBoundingClientRect();
    if (!r.width || (r.width === W && r.height === H)) return;
    W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * D); cv.height = Math.round(H * D);
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    sky = Array.from({ length: Math.round(clamp(W * H / 5200, 60, 220)) }, () => ({ x: rnd() * W, y: rnd() * H * .5, r: .4 + rnd() * .8, s: rnd() * 6.3, from: rnd() * .6 }));
    writeSand(); writeStars();
  }

  const waterLine = l => H * (1.02 - l * .76);
  const ground = x => H * (.565 + .012 * Math.sin(x / W * 5 + 1));

  function surface(y, amp, phase, rate) {
    ctx.beginPath(); ctx.moveTo(-4, H + 4);
    const across = Math.max(420, W * .8);
    for (let x = -4; x <= W + 8; x += 10) {
      const a = x / across * Math.PI * 2 * rate;
      ctx.lineTo(x, y + (Math.sin(a + phase) * .7 + Math.sin(a * 1.9 - phase * .6) * .3) * amp);
    }
    ctx.lineTo(W + 8, H + 4); ctx.closePath();
  }

  // A selkie: a seal in the sea that is a person on land.
  function drawSeal(x, y, s, time, l) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const g = ctx.createLinearGradient(0, -1.1, 0, .1); g.addColorStop(0, mix(0x6f7db0, 0xb3c0df, l)); g.addColorStop(1, mix(0x434f82, 0x7685b3, l));
    ctx.fillStyle = 'rgba(80,60,60,.16)'; ctx.beginPath(); ctx.ellipse(.45, .05, 1.35, .1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-.72, .02);
    ctx.bezierCurveTo(-1.02, -.2, -.98, -1.05, -.46, -1.07); ctx.bezierCurveTo(-.06, -1.07, .02, -.7, .32, -.6);
    ctx.bezierCurveTo(.85, -.46, 1.25, -.28, 1.62, -.12); ctx.bezierCurveTo(1.75, -.3, 1.95, -.36, 2.02, -.3);
    ctx.bezierCurveTo(1.98, -.16, 1.94, -.08, 1.86, -.03); ctx.bezierCurveTo(1.96, .02, 2, .1, 1.96, .13);
    ctx.bezierCurveTo(1.8, .14, 1.66, .08, 1.56, .02); ctx.closePath(); ctx.fill();
    ctx.fillStyle = mix(0x3b4776, 0x6a79a8, l); ctx.beginPath(); ctx.ellipse(.02, -.06, .34, .1, -.18, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.2)'; for (const [a, b, r] of [[.5, -.36, .06], [.75, -.25, .05], [.3, -.42, .04], [1, -.2, .04]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fill(); }
    const blink = !calm && (time % 4.3) < .13 ? .12 : 1, lx = look * .05;
    for (const e of [-.67, -.31]) {
      ctx.fillStyle = '#1b2036'; ctx.beginPath(); ctx.ellipse(e + lx, -.74, .085, .1 * blink, 0, 0, 7); ctx.fill();
      if (blink === 1) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e + lx - .025, -.78, .03, 0, 7); ctx.fill(); }
    }
    ctx.fillStyle = mix(0x97a2c8, 0xd5dcee, l); for (const e of [-.57, -.41]) { ctx.beginPath(); ctx.ellipse(e + lx * 1.5, -.53, .115, .09, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#2b3150'; ctx.beginPath(); ctx.ellipse(-.49 + lx * 1.6, -.6, .06, .042, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = .016; ctx.beginPath();
    for (const k of [-1, 0, 1]) { ctx.moveTo(-.66, -.52 + k * .03); ctx.lineTo(-.95, -.55 + k * .08); ctx.moveTo(-.32, -.52 + k * .03); ctx.lineTo(-.04, -.55 + k * .08); }
    ctx.stroke();
    ctx.restore();
  }

  let last = 0, asleep = true;
  function frame(ms) {
    if (document.hidden) { asleep = true; return; }
    requestAnimationFrame(frame);
    const time = ms / 1000, dt = Math.min(.05, time - last || .016); last = time;
    if (!W) return size();
    const k = 1 - Math.exp(-dt * 13), before = now.tide;
    now.tide += (want.tide - now.tide) * k; now.sun += (want.sun - now.sun) * k;
    stir += (Math.min(1, Math.abs(now.tide - before) / dt * .9) - stir) * (1 - Math.exp(-dt * 4));
    wet = Math.max(now.tide, wet - dt * .05);
    seal.dive = Math.max(0, seal.dive - dt / 1.5); seal.hop = Math.max(0, seal.hop - dt / .5);
    draw(calm ? 0 : time);
    story(dt);
  }

  function draw(time) {
    const l = now.sun, night = clamp(1 - l * 2.2), line = waterLine(now.tide), dark = Math.pow(1 - l, 2) * .62;
    ctx.setTransform(D, 0, 0, D, 0, 0);
    const horizon = H * .5;
    let g = ctx.createLinearGradient(0, 0, 0, horizon); g.addColorStop(0, skyHi(l)); g.addColorStop(1, skyLo(l));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    if (night > 0) {
      const star = (p, glow) => {
        const a = clamp((night - p.from) * 2.4) * glow * (.72 + .28 * Math.sin(time * 1.7 + p.s));
        if (a > .02) { ctx.globalAlpha = a; ctx.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); }
      };
      ctx.fillStyle = '#fff';
      const quiet = words.length ? .5 : .9;
      for (const p of sky) star(p, quiet);
      ctx.fillStyle = '#fff6dc';
      if (words.length) { for (const p of words) { const a = clamp((night - p.from) * 2.6); if (a > 0) { ctx.globalAlpha = a * (.8 + .2 * Math.sin(time * 2 + p.s)); ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 1.25, 0, 7); ctx.fill(); } } }
      ctx.globalAlpha = 1;
      // A thin moon takes over from the sun.
      const mx = W * .72, my = H * (.4 - .06 * night), mr = clamp(W * .035, 13, 24);
      ctx.save(); ctx.globalAlpha = night; ctx.fillStyle = '#fff3d6'; ctx.beginPath(); ctx.arc(mx, my, mr, -1.9, 1.55); ctx.arc(mx - mr * .55, my - mr * .05, mr * .86, 1.35, -1.6, true); ctx.closePath(); ctx.fill(); ctx.restore();
    }

    const sx = Math.max(W * .27, 78), sr = clamp(Math.min(W, H) * .062, 22, 46), sy = horizon + sr * 1.3 - (horizon + sr * 1.3 - H * .15) * l;
    g = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * (3.2 + l * 3.4)); g.addColorStop(0, `rgba(255,233,196,${.35 + l * .5})`); g.addColorStop(1, 'rgba(255,233,196,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createLinearGradient(0, sy - sr, 0, sy + sr); g.addColorStop(0, '#fff7e6'); g.addColorStop(1, mix(0xffc79a, 0xffe3ae, l));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();

    // The sea far away, then the sand.
    g = ctx.createLinearGradient(0, horizon, 0, H * .58); g.addColorStop(0, mix(0x3c5cae, 0x9dbcf5, l)); g.addColorStop(1, mix(0x2f4a94, 0x6d97ec, l));
    ctx.fillStyle = g; ctx.fillRect(0, horizon, W, H * .1);
    ctx.fillStyle = `rgba(255,233,196,${.25 + .3 * l})`;
    for (let i = 0; i < 6; i++) { const w = sr * (1.7 - i * .18) * (1 + .15 * Math.sin(time * 1.3 + i)); ctx.fillRect(sx - w / 2, horizon + 4 + i * H * .009, w, 1.6); }
    g = ctx.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, '#f8e6cb'); g.addColorStop(1, '#e6c39a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, ground(x)); ctx.lineTo(W + 12, H); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(178,130,84,.16)'; ctx.lineWidth = 1.5;
    for (let y = H * .6, i = 0; y < H; y += 17 + i * 1.6, i++) { ctx.beginPath(); for (let x = 0; x <= W + 20; x += 20) ctx.lineTo(x, y + Math.sin(x / 62 + i * 1.7) * 3); ctx.stroke(); }
    if (sandArt) ctx.drawImage(sandArt.o, 0, H * .735 - sandArt.h / 2, W, sandArt.h);
    const wetLine = waterLine(wet);
    if (wetLine < line) { ctx.fillStyle = 'rgba(120,82,60,.2)'; ctx.fillRect(0, wetLine, W, line - wetLine + 10); }
    ctx.restore();

    // The selkie rides the tide, and stays behind on the sand.
    const s = clamp(Math.min(W, H) * .1, 30, 58), restY = H * .615, bob = Math.sin(time * 1.5) * 3;
    const afloat = line + s * .3 + bob, swims = afloat < restY;
    const dive = seal.dive > 0 ? Math.sin(Math.PI * clamp(1 - seal.dive)) : 0, hop = Math.sin(Math.PI * seal.hop) * s * .35;
    const px = W * .7, py = swims ? afloat + dive * s * 1.7 : restY - hop;
    if (dark > .01) { ctx.fillStyle = `rgba(21,26,48,${dark})`; ctx.fillRect(0, horizon, W, H - horizon); }

    const amp = (3.2 + stir * 11) * clamp(now.tide * 14);
    if (now.tide > .004) { surface(line - amp * .9, amp, time * 1.1 + 2.1, 1.25); ctx.fillStyle = mix(0x3a55a0, 0x6d97ec, l).replace('rgb', 'rgba').replace(')', ',.42)'); ctx.fill(); }
    drawSeal(px, py, s, time, l);
    if (now.tide > .004) {
      surface(line, amp, -time * 1.5, 1);
      g = ctx.createLinearGradient(0, line, 0, Math.max(H, line + 1));
      g.addColorStop(0, mix(0x5673bd, 0x8fb2f6, l)); g.addColorStop(clamp(60 / Math.max(60, H - line), .02, 1), mix(0x3e5cab, 0x6d97ec, l)); g.addColorStop(1, mix(0x253a7c, 0x4470cf, l));
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = `rgba(230,239,255,${(.45 + l * .45) * clamp(now.tide * 14)})`; ctx.lineWidth = 2.5; ctx.stroke();
    }

    zones.tide.style.setProperty('--v', now.tide.toFixed(3)); zones.sun.style.setProperty('--v', l.toFixed(3));
    zones.sun.style.setProperty('--hi', skyHi(l)); zones.sun.style.setProperty('--lo', skyLo(l));
  }

  // ---- the sea you hear: noise, low and slow ----
  let audio = null, quiet = false;
  function listen() {
    if (audio) { if (audio.c.state === 'suspended' && !quiet) audio.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A || quiet) return;
    const c = new A(), len = c.sampleRate * 5, b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let v = 0; for (let i = 0; i < len; i++) { v = v * .97 + (Math.random() * 2 - 1) * .13; d[i] = v; } for (let i = 0; i < 4000; i++) d[i] = d[i] * i / 4000 + d[len - 4000 + i] * (1 - i / 4000); }
    const n = c.createBufferSource(); n.buffer = b; n.loop = true; n.loopEnd = (len - 4000) / c.sampleRate;
    const out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
    const band = (type, f, g, rate, depth) => {
      const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; const v = c.createGain(); v.gain.value = g;
      const o = c.createOscillator(), d = c.createGain(); o.frequency.value = rate; d.gain.value = depth; o.connect(d).connect(v.gain); o.start();
      n.connect(q).connect(v).connect(out);
    };
    band('lowpass', 420, 1.1, .09, .5); band('bandpass', 1500, .8, .13, .55);
    n.start(); audio = { c, out };
  }
  setInterval(() => { if (audio) audio.out.gain.setTargetAtTime(quiet || document.hidden ? 0 : Math.pow(now.tide, 1.5) * .75, audio.c.currentTime, .12); }, 90);
  $('sound').addEventListener('click', () => { quiet = !quiet; $('sound').setAttribute('aria-pressed', String(!quiet)); $('sound').querySelector('.off').hidden = !quiet; $('sound').querySelector('.on').hidden = quiet; if (!quiet) listen(); });

  // ---- fingers, wheel and keys ----
  const zones = { tide: $('tide'), sun: $('sunny') };
  let ticks = { tide: 0, sun: 0 };
  function set(which, v) {
    want[which] = clamp(v); const n = Math.round(want[which] * 16);
    if (n !== ticks[which]) { ticks[which] = n; if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(4); }
    zones[which].setAttribute('aria-valuenow', Math.round(want[which] * 100));
  }
  for (const [name, el] of Object.entries(zones)) {
    let y0 = 0, x0 = 0, v0 = 0, moved = 0;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); y0 = e.clientY; x0 = e.clientX; v0 = want[name]; moved = 0; el.classList.add('on'); el.classList.remove('show'); listen(); });
    el.addEventListener('pointermove', e => {
      look = clamp((e.clientX - W * .7) / (W * .4), -1, 1);
      if (!el.hasPointerCapture(e.pointerId)) return;
      moved = Math.max(moved, Math.abs(e.clientY - y0)); set(name, v0 + (y0 - e.clientY) / (H * .5));
    });
    const up = e => { el.classList.remove('on'); listen(); if (moved < 6 && e.type === 'pointerup') tap(e.clientX, e.clientY); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', e => {
      const by = { ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[e.key];
      if (by) { e.preventDefault(); listen(); set(name, want[name] + by); }
    });
  }
  function tap(x, y) {
    const r = cv.getBoundingClientRect(), s = clamp(Math.min(W, H) * .1, 30, 58), dx = x - r.left - W * .7, dy = y - r.top - Math.min(waterLine(now.tide) + s * .3, H * .615);
    if (dx > -s * 1.3 && dx < s * 2.1 && dy > -s * 1.4 && dy < s * .5) { if (waterLine(now.tide) + s * .3 < H * .615) { seal.dive = seal.dive || 1; stir = 1; } else seal.hop = 1; }
  }
  $('beach').addEventListener('click', e => { if (e.target === cv) tap(e.clientX, e.clientY); });
  $('beach').addEventListener('pointermove', e => { look = clamp((e.clientX - W * .7) / (W * .4), -1, 1); });

  // On a Mac: hold right ⌘ and slide two fingers, wherever the pointer is.
  let command = false;
  const hold = on => { command = on; $('beach').classList.toggle('command', on); };
  addEventListener('keydown', e => { if (e.code === 'MetaRight') { hold(true); listen(); } });
  addEventListener('keyup', e => { if (e.key === 'Meta') hold(false); });
  addEventListener('blur', () => hold(false));
  $('beach').addEventListener('wheel', e => {
    const edge = e.target.closest('.zone');
    if (!command && !edge) return;
    e.preventDefault();
    const which = edge ? (edge.id === 'tide' ? 'tide' : 'sun') : e.clientX > innerWidth / 2 ? 'tide' : 'sun';
    zones[which].classList.remove('show');
    set(which, want[which] + (e.deltaMode ? e.deltaY * 16 : e.deltaY) / 900);
  }, { passive: false });

  // ---- the story ----
  let mode = 'write', held = 0, step = '';
  const say = s => { const el = $('say'); if (s) el.textContent = s; el.classList.toggle('on', !!s); };
  function hint(which) { for (const z in zones) zones[z].classList.toggle('show', z === which); say(which ? t[which] : ''); step = which || ''; held = 0; }
  function story(dt) {
    if (step === 'tide' && now.tide < .1) { held += dt; if (held > .9) { if (msg.b) hint('sun'); else done(); } }
    else if (step === 'sun' && now.sun < .1) { held += dt; if (held > 1.4) done(); }
    else held = 0;
  }
  function done() { hint(null); if (mode === 'read') $('end').hidden = false; }

  function begin() {
    now.tide = want.tide = msg.a ? .86 : .3; now.sun = want.sun = .82; wet = now.tide;
    set('tide', want.tide); set('sun', want.sun); writeSand(); writeStars(); letters(); hint(msg.a ? 'tide' : 'sun');
  }
  const fields = () => ({ a: $('sand').value.trim() || (!$('stars').value.trim() ? t.sandX : ''), b: $('stars').value.trim() });
  const home = pages ? pages + (lang === 'en' ? '' : lang + '/') : location.pathname + (lang === 'en' ? '' : '?lang=' + lang);
  const link = () => `${location.origin}${home}#m=${pack(fields())}`;
  function write() {
    mode = 'write'; document.body.classList.remove('locked'); $('beach').classList.add('writing'); $('beach').classList.remove('ready'); hint(null);
    for (const id of ['gift', 'end', 'preview']) $(id).hidden = true;
    $('write').hidden = false; set('tide', .84); set('sun', .82);
    msg = { a: '', b: '' }; writeSand(); writeStars();
  }
  function preview() { mode = 'preview'; $('beach').classList.remove('writing'); $('beach').classList.add('ready'); msg = fields(); $('write').hidden = true; $('preview').hidden = false; document.activeElement?.blur(); begin(); listen(); }
  function read(m) {
    mode = 'read'; $('beach').classList.remove('writing', 'ready'); msg = m; document.body.classList.add('locked'); scrollTo(0, 0);
    for (const id of ['write', 'end', 'preview']) $(id).hidden = true;
    $('gift').hidden = false; now.tide = want.tide = .86; hint(null); writeSand(); writeStars();
  }
  async function send(btn) {
    const url = link(), was = btn.textContent;
    if (navigator.share && touch) { try { await navigator.share({ text: t.share, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); btn.textContent = t.copied; setTimeout(() => { btn.textContent = was; }, 2200); }
    catch (e) { prompt(t.send, url); }
  }
  $('write').addEventListener('submit', e => { e.preventDefault(); preview(); });
  $('send').addEventListener('click', e => send(e.currentTarget));
  $('send2').addEventListener('click', e => send(e.currentTarget));
  $('edit').addEventListener('click', write);
  $('open').addEventListener('click', () => { listen(); $('gift').hidden = true; begin(); });
  $('reply').addEventListener('click', () => { history.replaceState(null, '', location.pathname + location.search); $('sand').value = $('stars').value = ''; write(); });
  addEventListener('hashchange', () => { const m = inLink(); if (m) read(m); });

  new ResizeObserver(size).observe(cv);
  // On a phone the two edges stay in the free space above the card.
  new ResizeObserver(() => { const top = $('write').offsetTop; if (top) $('beach').style.setProperty('--free', top + 'px'); }).observe($('write'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { asleep = true; audio?.c.suspend(); } else { if (!quiet) audio?.c.resume(); if (asleep) { asleep = false; requestAnimationFrame(frame); } } });
  const m = inLink(); if (m) read(m); else write();
  now.tide = want.tide; size(); if (W) draw(0); if (!document.hidden) { asleep = false; requestAnimationFrame(frame); }
  letters();
})();
