/* A New Year or birthday video with your own words, made on your own device: the fireworks are drawn frame by frame, encoded with WebCodecs and packed as an mp4 here on the page.
   By Yorben Vander Sleyen, yorben.me/new-year/video and yorben.me/birthday/video */
(function () {
  'use strict';
  var T = window.WISH, F = window.Fireworks, doc = document, C = F.colors, $ = function (id) { return doc.getElementById(id); };
  var W = T.size[0], H = T.size[1], FPS = 30, form = $('form'), out = $('out'), make = $('make'), pic = $('pic'), box = $('phone'), bar = $('bar'), film = $('film'), done = $('done'), share = $('share'), save = $('save');
  var now = new Date(), year = String(now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear()), busy = false, file = null, url = '', party = T.theme === 'birthday', NAME = party ? 'to' : 'from', AT = 0.4;
  function values() { var f = form.elements; return { m: F.clean(f.m.value, 60) || T.hello, from: F.clean(f[NAME].value, 24) }; }
  function tell(t) { out.textContent = t || ''; }

  // ---------- the show ----------
  function show(v) {
    if (party) {
      // The wish and the name stand in the sky together at first; then the name once more, on its own and as large as it fits.
      return [{ call: function () { both(v, 2.7); } }, { wait: 3.1 }, { words: v.from || v.m, c: v.from ? C.GOLD : [C.WHITE, C.GOLD], hold: 2.5 },
        { call: function () { [[70, 150, C.PINK], [180, 105, C.RED], [290, 150, C.PINK]].forEach(function (q, i) { F.launch(q[0], q[1], 'heart', q[2], i * 0.14); }); } }, { wait: 1.2 }, { salvo: 5, wait: 1.1 }, { salvo: 4, wait: 3 }];
    }
    var list = [{ call: function () { F.write(v.m, [C.WHITE, C.GOLD], T.noyear ? 3 : 2.2, 0, true); } }, { wait: T.noyear ? 3.5 : 2.7 }]; if (!T.noyear) list.push({ words: year, c: C.RED, hold: 1.5 });
    if (v.from) list.push({ words: v.from, c: C.PINK, hold: 2 });
    list.push({ salvo: 5, wait: 0.7 }, { salvo: 4, wait: 2.3 });
    return list;
  }
  function both(v, hold) {
    if (!v.from) return F.write(v.m, [C.WHITE, C.PINK], hold, 0, true);
    F.area([66, 300]); F.write(v.m, [C.WHITE, C.PINK], hold, 0, true); F.area([312, 440]); F.write(v.from, C.GOLD, hold, 0, true); F.area();
  }
  function preview() { F.wipe(); F.loop(true); F.lively(1); F.play(show(values())); for (var i = 0; i < 18; i++) F.step(1 / FPS); }
  var past = 0;
  function live(t) { requestAnimationFrame(live); var dt = Math.min(0.05, (t - past) / 1000 || 0.016); past = t; if (busy || !film.hidden || doc.hidden) return; F.step(dt); }

  // ---------- one picture: the village, the sky and a small line with the address ----------
  var rec = doc.createElement('canvas'), rx = rec.getContext('2d', { alpha: false });
  function compose() {
    var s = $('scene'), D = s.width / W; if (rec.width !== s.width) { rec.width = s.width; rec.height = s.height; }
    rx.drawImage(s, 0, 0); rx.drawImage($('fx'), 0, 0);
    rx.font = '500 ' + 12.5 * D + 'px Geist, -apple-system, "Segoe UI", Roboto, sans-serif'; rx.textAlign = 'center'; rx.fillStyle = 'rgba(236,241,252,.72)'; rx.fillText(T.sign, rec.width / 2, rec.height - 20 * D);
  }
  // The first frame is also the thumbnail in a chat, so the words already stand in the sky.
  function begin(v) { F.wipe(); F.loop(false); F.lively(1.3); F.play([]); for (var i = 0; i < 50; i++) F.step(1 / FPS); }

  var LENGTH = party ? [12.8, 12.8] : T.noyear ? [9.3, 6.4] : [12.5, 9.2]; // about how long the show takes, for the bar

  // ---------- sound: the same bangs, worked out in advance ----------
  var bangs = [], clock = 0, real = { lift: F.sound.lift, boom: F.sound.boom, crackle: F.sound.crackle };
  function listen(yes) { ['lift', 'boom', 'crackle'].forEach(function (k) { F.sound[k] = yes ? function (a, b) { bangs.push([clock, k, a, b]); } : real[k]; }); }
  function mix(length) {
    var AC = window.OfflineAudioContext || window.webkitOfflineAudioContext, R = 48000, ac = new AC(2, Math.ceil(length * R), R), i;
    var end = ac.createDynamicsCompressor(); end.connect(ac.destination);
    var noise = ac.createBuffer(1, R * 2, R), d = noise.getChannelData(0); for (i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    var ir = ac.createBuffer(2, R * 2.6, R); for (var ch = 0; ch < 2; ch++) { var b = ir.getChannelData(ch); for (i = 900; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 3.2); }
    var wet = ac.createConvolver(), wg = ac.createGain(); wet.buffer = ir; wg.gain.value = 0.55; wet.connect(wg); wg.connect(end);
    function chain(pan, gain) { var g = ac.createGain(), p = ac.createStereoPanner(); g.gain.value = gain; p.pan.value = Math.max(-0.8, Math.min(0.8, (pan - 0.5) * 1.3)); g.connect(p); p.connect(end); p.connect(wet); return g; }
    function hiss(at, dur, type, f0, f1, vol, pan) {
      if (at + dur > length) return;
      var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.Q.value = type === 'bandpass' ? 3 : 0.4;
      f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + dur); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.03, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      s.connect(f); f.connect(g); g.connect(chain(pan, 1)); s.start(at, Math.random()); s.stop(at + dur + 0.05);
    }
    // Happy Birthday on a music box (the song has been in the public domain since 2016/2017).
    function bell(m, at, long) {
      var f = 440 * Math.pow(2, (m - 69) / 12), to = chain(0.5, 1);
      [[1, 0.13, 0.9], [2, 0.2, 1.5], [4.02, 0.06, 0.6], [6.1, 0.02, 0.3]].forEach(function (q) { var o = ac.createOscillator(), g = ac.createGain(), d = q[2] * (long ? 1.7 : 1); o.frequency.value = f * q[0]; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(q[1], at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + d); o.connect(g); g.connect(to); o.start(at); o.stop(at + d + 0.05); });
    }
    if (party) { var at = AT; '67.75 67.25 69 67 72 71:2 67.75 67.25 69 67 74 72:2 67.75 67.25 79 76 72 71 69:2 77.75 77.25 76 72 74 72:3'.split(' ').forEach(function (q) { var m = parseInt(q, 10), n = /:/.test(q) ? +q.split(':')[1] : /\./.test(q) ? +('0.' + q.split('.')[1]) : 1; bell(m, at, n > 1); if (n > 1) bell(m - 12, at, true); at += n * 0.47; }); }
    var last = -1, soft = party ? 0.5 : 1;
    bangs.forEach(function (q) {
      if (q[0] < -0.6) return; var t = Math.max(0, q[0]), pan = q[1] === 'boom' ? q[3] : q[2]; if (pan === undefined) pan = 0.5;
      if (q[1] === 'lift') hiss(t, 0.75, 'bandpass', 700, 2600, 0.05, pan);
      else if (q[1] === 'crackle') { for (var n = 0; n < 26; n++) hiss(t + 0.9 + Math.random() * 1.2, 0.035, 'highpass', 2600, 4200, 0.05 + Math.random() * 0.12, pan); }
      else {
        t += 0.1; if (t - last < 0.05 || t + 0.8 > length) return; last = t; var o = ac.createOscillator(), g = ac.createGain();
        o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.35); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.75 * q[2] * soft, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
        o.connect(g); g.connect(chain(pan, 0.8)); o.start(t); o.stop(t + 0.75); hiss(t, 0.5, 'lowpass', 2400, 160, 0.5 * q[2] * soft, pan);
      }
    });
    return ac.startRendering();
  }
  async function aac(buffer) {
    if (!window.AudioEncoder || !window.AudioData) return null;
    var R = buffer.sampleRate, conf = { codec: 'mp4a.40.2', sampleRate: R, numberOfChannels: 2, bitrate: 128000 };
    try { if (!(await AudioEncoder.isConfigSupported(conf)).supported) return null; } catch (e) { return null; }
    var parts = [], extra = null, bad = null, enc = new AudioEncoder({ output: function (c, m) { var b = new Uint8Array(c.byteLength); c.copyTo(b); parts.push(b); if (m && m.decoderConfig && m.decoderConfig.description) extra = bytes(m.decoderConfig.description); }, error: function (e) { bad = e; } });
    enc.configure(conf);
    var L = buffer.getChannelData(0), Q = buffer.getChannelData(1), n = 4096;
    for (var i = 0; i < L.length; i += n) {
      var k = Math.min(n, L.length - i), d = new Float32Array(k * 2); d.set(L.subarray(i, i + k), 0); d.set(Q.subarray(i, i + k), k);
      var a = new AudioData({ format: 'f32-planar', sampleRate: R, numberOfFrames: k, numberOfChannels: 2, timestamp: Math.round(i / R * 1e6), data: d }); enc.encode(a); a.close();
    }
    await enc.flush(); enc.close(); if (bad) return null;
    return { samples: parts, rate: R, extra: extra ? plain(extra) : new Uint8Array([0x11, 0x90]) };
  }
  // Safari wraps the two bytes that matter in a whole descriptor: take them out again.
  function plain(b) {
    var i = 0; function len() { var n = 0, q; do { q = b[i++]; n = n << 7 | q & 127; } while (q & 128); return n; }
    if (b[0] !== 3) return b; i = 1; len(); i += 3; if (b[i] !== 4) return new Uint8Array([0x11, 0x90]); i++; len(); i += 13; if (b[i] !== 5) return new Uint8Array([0x11, 0x90]); i++; var n = len(); return b.slice(i, i + n);
  }
  function bytes(d) { return d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength)); }

  // ---------- a small mp4 writer ----------
  function mp4(v, a, w, h) {
    function u8() { return new Uint8Array(arguments); }
    function u16(n) { return [n >> 8 & 255, n & 255]; }
    function u32(n) { return [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255]; }
    function txt(s) { return Array.from(s, function (q) { return q.charCodeAt(0); }); }
    function cat(list) { var n = 0, o; list = list.map(function (x) { return x instanceof Uint8Array ? x : Uint8Array.from(x); }); list.forEach(function (x) { n += x.length; }); o = new Uint8Array(n); n = 0; list.forEach(function (x) { o.set(x, n); n += x.length; }); return o; }
    function atom(name) { var body = cat(Array.prototype.slice.call(arguments, 1)); return cat([u32(body.length + 8), txt(name), body]); }
    function table(rows) { var o = new Uint8Array(rows.length * 4), dv = new DataView(o.buffer); rows.forEach(function (n, i) { dv.setUint32(i * 4, n >>> 0); }); return o; }
    var VT = 15360, vd = VT / FPS, tracks = [{ kind: 'v', samples: v.samples, scale: VT, delta: vd }]; if (a && a.samples.length) tracks.push({ kind: 'a', samples: a.samples, scale: a.rate, delta: 1024 });
    var MS = 1000, length = Math.round(v.samples.length / FPS * MS), matrix = [].concat(u32(65536), u32(0), u32(0), u32(0), u32(65536), u32(0), u32(0), u32(0), u32(0x40000000));
    // Picture and sound in turns, one second at a time.
    tracks.forEach(function (t) { t.per = Math.round(t.scale / t.delta); t.chunks = []; for (var i = 0; i < t.samples.length; i += t.per) t.chunks.push(t.samples.slice(i, i + t.per)); });
    var order = []; for (var s = 0; s < Math.max.apply(null, tracks.map(function (t) { return t.chunks.length; })); s++) tracks.forEach(function (t) { if (t.chunks[s]) order.push([t, s]); });
    var data = [], at = 0; order.forEach(function (q) { q[0].at = q[0].at || []; q[0].at[q[1]] = at; q[0].chunks[q[1]].forEach(function (b) { data.push(b); at += b.length; }); });
    function moov(base) {
      return atom.apply(null, ['moov', atom('mvhd', u32(0), u32(0), u32(0), u32(MS), u32(length), u32(65536), u16(256), new Uint8Array(10), matrix, new Uint8Array(24), u32(tracks.length + 1))].concat(tracks.map(function (t, i) {
        var video = t.kind === 'v', n = t.samples.length, entry, extra = [];
        if (video) {
          entry = atom('avc1', new Uint8Array(6), u16(1), new Uint8Array(16), u16(w), u16(h), u32(0x480000), u32(0x480000), u32(0), u16(1), new Uint8Array(32), u16(24), u16(65535), atom('avcC', v.extra), atom('colr', txt('nclx'), u16(1), u16(1), u16(1), [0]));
          extra.push(atom('stss', u32(0), u32(v.keys.length), table(v.keys)));
          if (v.shift.some(Boolean)) { var rows = []; v.shift.forEach(function (q) { rows.push(1, q * vd); }); extra.push(atom('ctts', [1, 0, 0, 0], u32(n), table(rows))); }
        } else {
          var k = a.extra.length, dsi = cat([[5, k], a.extra]), dec = cat([[4, 13 + dsi.length, 0x40, 0x15, 0, 0, 0], u32(160000), u32(128000), dsi]), es = cat([[3, 3 + dec.length + 3, 0, 2, 0], dec, [6, 1, 2]]);
          entry = atom('mp4a', new Uint8Array(6), u16(1), new Uint8Array(8), u16(2), u16(16), u32(0), u32(a.rate * 65536), atom('esds', u32(0), es));
        }
        var last = 0, runs = []; t.chunks.forEach(function (c, j) { if (c.length !== last) { runs.push(j + 1, c.length, 1); last = c.length; } });
        return atom('trak',
          atom('tkhd', [0, 0, 0, 3], u32(0), u32(0), u32(i + 1), u32(0), u32(video ? length : Math.min(length, Math.round(n * t.delta / t.scale * MS))), new Uint8Array(8), u16(0), u16(0), u16(video ? 0 : 256), u16(0), matrix, u32(video ? w * 65536 : 0), u32(video ? h * 65536 : 0)),
          atom('mdia', atom('mdhd', u32(0), u32(0), u32(0), u32(t.scale), u32(n * t.delta), u16(0x55c4), u16(0)), atom('hdlr', u32(0), u32(0), txt(video ? 'vide' : 'soun'), new Uint8Array(12), txt(video ? 'video\0' : 'sound\0')),
            atom('minf', video ? atom('vmhd', [0, 0, 0, 1], new Uint8Array(8)) : atom('smhd', new Uint8Array(8)), atom('dinf', atom('dref', u32(0), u32(1), atom('url ', [0, 0, 0, 1]))),
              atom.apply(null, ['stbl', atom('stsd', u32(0), u32(1), entry), atom('stts', u32(0), u32(1), u32(n), u32(t.delta)), atom('stsc', u32(0), u32(runs.length / 3), table(runs)), atom('stsz', u32(0), u32(0), u32(n), table(t.samples.map(function (b) { return b.length; }))), atom('stco', u32(0), u32(t.at.length), table(t.at.map(function (q) { return q + base; })))].concat(extra)))));
      })));
    }
    var top = atom('ftyp', txt('isom'), u32(512), txt('isomiso2avc1mp41')), size = moov(0).length;
    return new Blob([top, moov(top.length + size + 8), u8.apply(null, u32(at + 8).concat(txt('mdat')))].concat(data), { type: 'video/mp4' });
  }

  // ---------- making the video ----------
  function pace(p) { bar.style.transform = 'scaleX(' + Math.max(0.02, Math.min(1, p)) + ')'; make.textContent = T.making.replace('{p}', Math.round(p * 100) + '%'); }
  var rest = function () { return new Promise(function (ok) { var m = new MessageChannel(); m.port1.onmessage = function () { ok(); }; m.port2.postMessage(0); }); };
  async function config(w, h) {
    if (!window.VideoEncoder || !window.VideoFrame) return null;
    var list = ['avc1.64001f', 'avc1.4d001f', 'avc1.42e01f', 'avc1.42001f'];
    for (var i = 0; i < list.length; i++) {
      var c = { codec: list[i], width: w, height: h, bitrate: 6e6, framerate: FPS, avc: { format: 'avc' } };
      try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) { /* the next one */ }
    }
    return null;
  }
  async function encode(v, conf) {
    var samples = [], keys = [], shift = [], extra = null, bad = null, n = 0, over = false, guess = FPS * LENGTH[v.from ? 0 : 1];
    var enc = new VideoEncoder({
      output: function (c, m) { var b = new Uint8Array(c.byteLength); c.copyTo(b); shift.push(Math.round(c.timestamp * FPS / 1e6) - samples.length); samples.push(b); if (c.type === 'key') keys.push(samples.length); if (m && m.decoderConfig && m.decoderConfig.description) extra = bytes(m.decoderConfig.description); },
      error: function (e) { bad = e; }
    });
    enc.configure(conf); var was = busy; busy = true; bangs = []; clock = -1; listen(true);
    try {
      begin(v); F.play(show(v), function () { over = true; }); for (var i = 0; i < 17; i++) { clock = i / FPS - 0.57; F.step(1 / FPS); }
      while (!over && n < FPS * 20) {
        clock = n / FPS; if (n) F.step(1 / FPS); compose();
        var f = new VideoFrame(rec, { timestamp: Math.round(n * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: n % 60 === 0 }); f.close(); n++;
        if (bad) throw bad;
        if (n % 3 === 0) pace(n / guess * 0.94);
        do { await rest(); } while (enc.encodeQueueSize > 5 && !bad);
      }
    } finally { listen(false); busy = was; }
    await enc.flush(); enc.close(); if (bad) throw bad; if (!extra) throw new Error('no avcC');
    var sound = null; try { sound = await aac(await mix(n / FPS)); } catch (e) { sound = null; window.Film.mute = String(e); }
    pace(1); return mp4({ samples: samples, keys: keys, shift: shift, extra: extra }, sound, conf.width, conf.height);
  }
  // Older browsers: film the show while it plays.
  function film2(v) {
    return new Promise(function (ok, no) {
      if (!window.MediaRecorder || !rec.captureStream) return no(new Error('no recorder'));
      begin(v); F.play(show(v), function () { over = true; }); for (var i = 0; i < 17; i++) F.step(1 / FPS); compose();
      var over = false, type = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].filter(function (t) { return MediaRecorder.isTypeSupported(t); })[0], parts = [], m = new MediaRecorder(rec.captureStream(FPS), { mimeType: type, videoBitsPerSecond: 6e6 }), t0 = performance.now(), was = t0;
      m.ondataavailable = function (e) { if (e.data.size) parts.push(e.data); }; m.onstop = function () { ok(new Blob(parts, { type: type.split(';')[0] })); }; m.onerror = no; m.start(500);
      (function tick(t) { var dt = Math.min(0.08, Math.max(0, (t - was) / 1000)); was = t; F.step(dt || 1 / 60); compose(); pace((t - t0) / 1000 / LENGTH[v.from ? 0 : 1]); if (over || t - t0 > 2e4) m.stop(); else requestAnimationFrame(tick); })(t0);
    });
  }
  function name(ext) { return T.file + (party ? '' : '-' + year) + '.' + ext; }
  function lock(on) { busy = on; make.disabled = pic.disabled = on; box.classList.toggle('busy', on); Array.from(form.elements).forEach(function (x) { if (x.tagName === 'INPUT') x.readOnly = on; }); if (!on) make.textContent = T.make; }
  function ready(blob, ext) {
    file = new File([blob], name(ext), { type: blob.type }); if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(file); save.href = url; save.download = file.name;
    var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [file] })) && matchMedia('(hover: none)').matches; } catch (e) { can = false; }
    share.hidden = !can; save.className = 'btnx' + (can ? ' soft' : ''); done.hidden = false; form.hidden = true;
  }
  form.addEventListener('submit', async function (e) {
    e.preventDefault(); if (busy) return; var v = values(), blob = null; tell(''); lock(true); pace(0);
    try { if (doc.fonts) await Promise.race([doc.fonts.load('600 80px Geist', v.m + v.from), new Promise(function (ok) { setTimeout(ok, 1500); })]); } catch (e2) { /* system font */ }
    try { var conf = await config(W * T.size[2], H * T.size[2]); blob = conf ? await encode(v, conf) : await film2(v); }
    catch (err) { try { blob = await film2(v); } catch (err2) { blob = null; } }
    lock(false); bar.style.transform = 'scaleX(0)';
    if (!blob || blob.size < 2e4) { tell(T.sorry); preview(); return; }
    ready(blob, /webm/.test(blob.type) ? 'webm' : 'mp4'); film.src = url; film.hidden = false; tell(T.ready); film.play().catch(function () {}); (share.hidden ? save : share).focus({ preventScroll: true });
    if (innerWidth < 760) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // ---------- one picture, for a wallpaper or a card ----------
  function still(v, D) {
    var keep = T.size[2]; T.size[2] = D; F.resize(); begin(v); F.lively(0); F.play([]);
    var dated = T.noyear || /\d{4}/.test(v.m), low = 446, i; if (party) both(v, 4); else { if (v.from) { F.area([370, low]); F.write(v.from, C.PINK, 4, 0, true); low = 356; } if (!dated) { F.area([low - 84, low]); F.write(year, C.RED, 4, 0, true); low -= 92; } F.area([66, low]); F.write(v.m, [C.WHITE, C.GOLD], 4, 0, true); F.area(); }
    for (i = 0; i < 14; i++) F.step(1 / FPS); F.launch(62, 96, 'peony', C.GOLD, 0); F.launch(306, 82, party ? 'heart' : 'willow', party ? C.PINK : C.AMBER, 0.1); F.launch(318, 300, 'snowflake', C.BLUE, 0.15); F.launch(52, 330, 'peony', C.MINT, 0.05); for (i = 0; i < 38; i++) F.step(1 / FPS); compose();
    return new Promise(function (ok) { rec.toBlob(function (b) { T.size[2] = keep; F.resize(); ok(b); }, 'image/jpeg', 0.93); });
  }
  pic.addEventListener('click', async function () {
    if (busy) return; lock(true); make.textContent = T.make; var b = await still(values(), 3); lock(false);
    var a = doc.createElement('a'); a.href = URL.createObjectURL(b); a.download = name('jpg'); doc.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 6e4); tell(T.saved); preview();
  });
  share.addEventListener('click', function () { navigator.share({ files: [file] }).catch(function (err) { if (!err || err.name !== 'AbortError') { share.hidden = true; save.className = 'btnx'; } }); });
  save.addEventListener('click', function () { tell(T.saved); });
  $('again').addEventListener('click', function () { film.pause(); film.hidden = true; film.removeAttribute('src'); done.hidden = true; form.hidden = false; tell(''); preview(); form.elements.m.focus({ preventScroll: true }); });
  // Words that were already typed on the page before this one.
  var h = new URLSearchParams(location.hash.slice(1)); ['m', NAME].forEach(function (k) { if (h.get(k)) form.elements[k].value = F.clean(h.get(k), k === 'm' ? 60 : 24); });
  var wait; form.addEventListener('input', function () { tell(''); clearTimeout(wait); wait = setTimeout(preview, 600); });
  doc.querySelectorAll('[data-use]').forEach(function (b) { b.addEventListener('click', function () { if (busy) return; if (!film.hidden) $('again').click(); form.elements.m.value = b.textContent; scrollTo({ top: 0, behavior: 'smooth' }); preview(); }); });
  window.Film = { encode: encode, config: config, still: still, values: values }; // for the scripts that make the ready-made files
  Promise.race([doc.fonts ? doc.fonts.load('600 80px Geist', T.hello) : 0, new Promise(function (ok) { setTimeout(ok, 1200); })]).then(preview, preview); requestAnimationFrame(live);
})();
