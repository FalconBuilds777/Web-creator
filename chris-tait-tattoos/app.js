(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '#2a1258', cache = {};
  const kind = { dog: 'dog', cat: 'cat', bird: 'bird', mine: 'pet' };
  let cur = null, key = 'dog', petName = '', where = 'skin', tone = 1, size = { skin: 3, paper: 2 };
  const PAPER = [[5, 7], [8, 10], [11, 14], [16, 20]];

  /* ---- loading a pet ---- */
  async function load(k) {
    if (cache[k]) return cache[k];
    const im = new Image(); im.src = `pets/${k}.webp`; await im.decode();
    const c = Ink.mk(im.width, im.height); c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0);
    return cache[k] = prep(c);
  }
  function prep(photo) {
    const set = Ink.make(photo), h = set.h, w = set.w;
    // On paper and skin the drawing trails off at the bottom instead of stopping at the photo's edge.
    let r = 11; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
    set.trail = { w, h, list: set.list.filter(s => { const e = Math.max((s.y / h - .74) / .24, (Math.abs(s.x / w - .5) - (s.y > h * .68 ? .28 : .42)) / .08); return e <= 0 || rnd() > e * 1.15; }) };
    set.art = Ink.full(set.trail, INK, null);
    set.cells = new Map(); set.cs = Math.max(w, h) / 24;
    for (const s of set.list) { const id = (s.x / set.cs | 0) + (s.y / set.cs | 0) * 100; (set.cells.get(id) || set.cells.set(id, []).get(id)).push(s); }
    return set;
  }

  /* ---- hero ---- */
  const sil = $('#sil'), ink = $('#ink'), pic = $('#pic'), hero = $('.hero'), h1 = $('#h1');
  let done = null, left = 0, finished = false, run = 0;
  function layout() {
    if (!cur) return;
    const W = hero.clientWidth, H = hero.clientHeight, phone = matchMedia('(max-width:820px)').matches;
    const panel = phone ? $('.panel').offsetHeight : 0;
    h1.style.fontSize = '100px';
    const wide = phone && h1.firstElementChild || h1, range = document.createRange(); range.selectNodeContents(wide);
    const pad = parseFloat(getComputedStyle(h1).paddingLeft) * 2, fs = 100 * (W - pad) / range.getBoundingClientRect().width;
    const size = Math.min(fs, phone ? (H - panel) * .26 : H * .62); h1.style.fontSize = size + 'px';
    const top = h1.offsetTop + size * (phone ? 1.12 : key === 'bird' ? .16 : .46);
    const roomW = phone ? W * (key === 'bird' ? .92 : 1.1) : W * .62, roomH = H - panel - top;
    const s = Math.min(roomW / cur.w, roomH / cur.h), w = cur.w * s, h = cur.h * s;
    const x = key === 'bird' ? W - w : phone ? (W - w) / 2 : Math.min(W - w, W * .66 - w / 2);
    for (const c of [sil, ink, pic]) Object.assign(c.style, { width: w + 'px', height: h + 'px', left: x + 'px', top: H - panel - h + 'px' });
  }
  function fresh() {
    run++; finished = false; done = new Set(); left = cur.list.length;
    for (const c of [sil, ink, pic]) { c.width = cur.w; c.height = cur.h; }
    sil.getContext('2d').drawImage(Ink.silhouette(cur.photo, 'rgba(255,255,255,.42)'), 0, 0);
    // an opaque base first, so the big lettering behind never shows through the fur
    const x = sil.getContext('2d'); x.globalCompositeOperation = 'destination-over'; x.drawImage(Ink.silhouette(cur.photo, GROUND[key]), 0, 0);
    pic.getContext('2d').drawImage(cur.photo, 0, 0);
    say();
  }
  const GROUND = { dog: '#c9e27a', cat: '#ffb38f', bird: '#8fdcd2', mine: '#ffd166' };
  function say() {
    const it = petName && key === 'mine' ? petName : `the ${kind[key]}`;
    $('#lead').textContent = finished ? 'Now see it on paper or skin.' : 'Rub the photo to turn it into ink.';
    $('#auto').textContent = finished ? 'Show me' : 'Ink it for me';
    pic.setAttribute('aria-label', finished ? `An ink drawing of ${it}` : `A photo of ${it} that turns into ink as you rub it`);
  }
  function rub(x, y, r) {
    const hit = [], cs = cur.cs;
    for (let gy = Math.max(0, (y - r) / cs | 0); gy <= (y + r) / cs; gy++) for (let gx = Math.max(0, (x - r) / cs | 0); gx <= (x + r) / cs; gx++)
      for (const s of cur.cells.get(gx + gy * 100) || []) if (!done.has(s) && (s.x - x) ** 2 + (s.y - y) ** 2 < r * r) { done.add(s); hit.push(s); }
    if (hit.length) { Ink.paint(ink.getContext('2d'), hit, INK, '#fff'); left -= hit.length; }
    const c = pic.getContext('2d'), g = c.createRadialGradient(x, y, r * .45, x, y, r); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.globalCompositeOperation = 'source-over';
  }
  function finish() { if (finished) return; finished = true; run++; Ink.paint(ink.getContext('2d'), cur.list.filter(s => !done.has(s)), INK, '#fff'); pic.getContext('2d').clearRect(0, 0, cur.w, cur.h); say(); }
  // Sweeps a pen back and forth from the right edge to `to` (share of the width).
  function sweep(to, ms) {
    const id = ++run, w = cur.w, h = cur.h, r = Math.max(w, h) * .1, rows = 9, N = 420; let i = 0, t0 = 0;
    const step = n => { for (; i < n; i++) { const p = i / N, col = w - p * (w * (1 - to)), y = h * (.5 - .56 * Math.cos(p * Math.PI * rows)); rub(col + Math.sin(i) * 6, y, r); } };
    if (calm) { step(N); if (to <= 0) finish(); return; }
    const tick = t => { if (id !== run) return; t0 = t0 || t; const p = Math.min(1, (t - t0) / ms); step(Math.round(N * p)); if (p < 1) requestAnimationFrame(tick); else if (to <= 0) finish(); };
    requestAnimationFrame(tick);
  }
  let last = null;
  const pt = e => { const b = pic.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * cur.w, (e.clientY - b.top) / b.height * cur.h]; };
  const brush = () => Math.max(cur.w / pic.clientWidth * 46, cur.w * .075);
  pic.addEventListener('pointerdown', e => { if (!cur || finished) return; run++; last = pt(e); try { pic.setPointerCapture(e.pointerId); } catch {} rub(...last, brush()); });
  pic.addEventListener('pointermove', e => {
    if (!last || finished) return; const p = pt(e), r = brush(), d = Math.hypot(p[0] - last[0], p[1] - last[1]), n = Math.max(1, Math.ceil(d / (r * .35)));
    for (let i = 1; i <= n; i++) rub(last[0] + (p[0] - last[0]) * i / n, last[1] + (p[1] - last[1]) * i / n, r);
    last = p; if (left < cur.list.length * .12) finish();
  });
  for (const t of ['pointerup', 'pointercancel']) pic.addEventListener(t, () => last = null);
  $('#auto').onclick = () => { if (finished) $('#size').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); else sweep(-.12, 1900); };

  async function show(k) {
    const s = await load(k); key = k; cur = s; document.body.dataset.pet = k;
    h1.replaceChildren(); // two lines on a phone, one on a wide screen
    (k === 'mine' && petName ? [petName + '.'] : ['Good', kind[k] + '.']).forEach((t, i) => { const e = document.createElement('span'); e.textContent = t; h1.append(i ? ' ' : '', e); });
    $$('.pets button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
    fresh(); layout(); sweep(.5, 1500); scene(); quality(); write();
  }
  $$('.pets button').forEach(b => b.onclick = () => show(b.dataset.k));

  /* ---- paper or skin ---- */
  const sc = $('#scene'), range = $('#range'); 
  function scene() {
    if (!cur) return;
    const w = sc.clientWidth, k = Math.min(2, devicePixelRatio || 1) * w / Scene.W;
    sc.width = Scene.W * k; sc.height = Scene.H * k; const c = sc.getContext('2d'); c.scale(k, k); c.imageSmoothingQuality = 'high';
    if (where === 'skin') Scene.skin(c, cur.art, size.skin, tone); else Scene.wall(c, cur.art, PAPER[size.paper]);
  }
  function sizes() {
    const skin = where === 'skin';
    range.min = skin ? 1.5 : 0; range.max = skin ? 3.5 : 3; range.step = skin ? .5 : 1; range.value = size[where];
    $('#sz').textContent = skin ? `About ${String(size.skin).replace('.5', '½')} inches wide` : PAPER[size.paper].join(' × ') + ' inches';
    range.setAttribute('aria-valuetext', $('#sz').textContent);
    $('#szn').textContent = skin ? 'Shown on a forearm, next to a watch. Smaller means less room for fur and whiskers.' : 'Shown in a frame, next to a coffee mug. A rough size to start the talk.';
    $('#tones').hidden = !skin; $('#placeL').hidden = !skin;
    $$('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === where));
    scene(); write();
  }
  $$('[data-w]').forEach(b => b.onclick = () => { where = b.dataset.w; sizes(); });
  range.oninput = () => { size[where] = +range.value; sizes(); };
  Scene.TONES.forEach((t, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Skin tone ${i + 1} of 5`); b.setAttribute('aria-pressed', i === tone); b.innerHTML = `<i style="background:${t[0]}"></i>`; b.onclick = () => { tone = i; $$('#tones button').forEach((x, j) => x.setAttribute('aria-pressed', j === i)); scene(); }; $('#tones').append(b); });
  $('#save').onclick = () => {
    const c = Ink.mk(1080, 1350), x = c.getContext('2d'); x.fillStyle = GROUND[key]; x.fillRect(0, 0, 1080, 1350);
    const s = Math.min(960 / cur.w, 1080 / cur.h); x.imageSmoothingQuality = 'high'; const art = Ink.full(cur.trail, INK, '#fff');
    x.drawImage(art, 540 - cur.w * s / 2, 640 - cur.h * s / 2, cur.w * s, cur.h * s);
    x.fillStyle = INK; x.textAlign = 'center'; x.font = '500 30px Familjen, sans-serif'; x.fillText('Quick sketch made by a website, not by Chris Tait', 540, 1300);
    c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'pet-sketch.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  };

  /* ---- which photo ---- */
  const TXT = {
    good: ['This one works.', 'Soft light, eyes in focus, and the face fills the picture. You can count the whiskers.'],
    dark: ['The fur disappears.', 'A dark photo turns into dark patches. Move them near a window and turn the flash off.'],
    soft: ['The eyes go first.', 'If the eyes are blurry, the likeness goes with them. Take ten and keep the sharpest.'],
    far: ['Not enough to go on.', 'Zooming in later can’t bring the detail back. Get down to their level and close to the face.']
  };
  let q = 'good';
  function quality() {
    if (!cur) return;
    const W = 480, H = 640, a = $('#qa'), b = $('#qb'); a.width = b.width = W; a.height = b.height = H;
    const f = Math.max(W / cur.w, H * .86 / cur.h), src = Ink.mk(W, H), s = src.getContext('2d', { willReadFrequently: true });
    const fx = key === 'cat' ? .52 : key === 'dog' ? .56 : key === 'bird' ? .38 : .5, x = Math.min(0, Math.max(W - cur.w * f, W / 2 - cur.w * f * fx)), y = H - cur.h * f;
    s.imageSmoothingQuality = 'high'; s.drawImage(cur.photo, x, y, cur.w * f, cur.h * f);
    if (q === 'dark') {
      const d = s.getImageData(0, 0, W, H); let r = 5;
      for (let i = 0; i < d.data.length; i += 4) { r = r * 16807 % 2147483647; const n = (r / 2147483647 - .5) * 26; for (let j = 0; j < 3; j++) d.data[i + j] = (d.data[i + j] / 255) ** 2.4 * 74 + 6 + n; }
      s.putImageData(d, 0, 0);
    } else if (q !== 'good') {
      const n = q === 'soft' ? 34 : 46, t = Ink.mk(n, n * H / W | 0), c = t.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, t.width, t.height);
      s.clearRect(0, 0, W, H); s.imageSmoothingEnabled = q === 'soft'; s.drawImage(t, 0, 0, W, H); s.imageSmoothingEnabled = true;
    }
    a.getContext('2d').drawImage(src, 0, 0);
    b.getContext('2d').drawImage(Ink.full(Ink.make(src), INK, '#fff'), 0, 0);
    const own = q === 'good' && key === 'mine';
    $('#qh').textContent = own ? 'Your photo, as it is.' : TXT[q][0]; $('#qt').textContent = own ? 'Can you see both eyes and the fur around them in the ink? Then it’s a good one to send.' : TXT[q][1];
    $('[data-q=good]').textContent = key === 'mine' ? 'My photo' : 'Good light';
  }
  $$('[data-q]').forEach(b => b.onclick = () => { q = b.dataset.q; $$('[data-q]').forEach(x => x.setAttribute('aria-pressed', x === b)); quality(); });

  /* ---- the letter ---- */
  const val = id => $(id).value.trim();
  function write() {
    const n = val('#pn'), a = val('#pk'), skin = where === 'skin', place = val('#pp'), more = val('#pt'), mem = $('#mem').checked;
    $('#who').textContent = n || 'your pet';
    const subj = n || (a ? `my ${a.toLowerCase()}` : 'my pet'), of = n && a ? `${n}, my ${a.toLowerCase()}` : subj;
    const sz = skin ? $('#sz').textContent.toLowerCase() : `about ${$('#sz').textContent}`;
    const lines = ['Hi Chris,', '', `I’d like a ${skin ? 'tattoo' : 'portrait'} of ${of}.${mem ? ' It’s in memory of them.' : ''}`,
      `I’m thinking ${sz}${skin && place ? `, on my ${place.toLowerCase()}` : ''}.`];
    if (more) lines.push('', more);
    lines.push('', 'My photo is attached. Is it good enough to work from, and when could you fit me in?');
    const t = lines.join('\n'); $('#msg').textContent = t;
    $('#mail').href = `mailto:ctait.art@outlook.com?subject=${encodeURIComponent(`${skin ? 'Tattoo' : 'Portrait'} of ${subj}`)}&body=${encodeURIComponent(t.replace(/\n/g, '\r\n'))}`;
  }
  $('#form').addEventListener('input', write); $('#form').addEventListener('submit', e => e.preventDefault());
  $('#copy').onclick = async () => {
    const t = $('#msg').textContent; let ok = true;
    try { await navigator.clipboard.writeText(t); } catch { const r = document.createRange(); r.selectNodeContents($('#msg')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); }
    $('#copy').textContent = ok ? 'Copied' : 'Press and hold to copy'; setTimeout(() => $('#copy').textContent = 'Copy', 2000);
  };

  /* ---- your own photo ---- */
  const dlg = $('#dlg'), crop = $('#crop'), zoom = $('#zoom'); let img = null, ox = 0, oy = 0, vt = 0;
  $$('[data-open]').forEach(b => b.onclick = () => dlg.showModal());
  const C = 860, mask = Ink.mk(C, C);
  { // a soft arch: round at the top, open at the bottom
    const c = mask.getContext('2d'); c.filter = 'blur(26px)'; c.fillStyle = '#000'; c.beginPath(); c.moveTo(70, C + 80); c.lineTo(70, 420); c.bezierCurveTo(70, -80, C - 70, -80, C - 70, 420); c.lineTo(C - 70, C + 80); c.fill();
    if (c.filter !== 'blur(26px)') { c.clearRect(0, 0, C, C); for (let i = 0; i < 26; i++) { c.globalAlpha = .12; const m = 40 + i * 2.4; c.beginPath(); c.moveTo(m, C + 80); c.lineTo(m, 420); c.bezierCurveTo(m, -110 + i * 2.4, C - m, -110 + i * 2.4, C - m, 420); c.lineTo(C - m, C + 80); c.fill(); } }
  }
  const fitScale = () => C / Math.min(img.width, img.height) * zoom.value;
  function clampView() { const s = fitScale(), mx = (img.width * s - C) / 2, my = (img.height * s - C) / 2; ox = Math.max(-mx, Math.min(mx, ox)); oy = Math.max(-my, Math.min(my, oy)); }
  function put(c) { const s = fitScale(); c.imageSmoothingQuality = 'high'; c.drawImage(img, C / 2 - img.width * s / 2 + ox, C / 2 - img.height * s / 2 + oy, img.width * s, img.height * s); }
  function cropDraw() {
    if (!img) return; clampView(); const c = crop.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, C, C); put(c);
    c.fillStyle = '#ffd166'; const veil = Ink.mk(C, C), v = veil.getContext('2d'); v.fillStyle = '#ffd166'; v.globalAlpha = .86; v.fillRect(0, 0, C, C); v.globalAlpha = 1; v.globalCompositeOperation = 'destination-out'; v.drawImage(mask, 0, 0); c.drawImage(veil, 0, 0);
    clearTimeout(vt); vt = setTimeout(check, 180);
  }
  // Rough checks on the framed part of the photo: real pixels, light, and sharpness.
  function check() {
    if (!img) return;
    const n = 320, t = Ink.mk(C, C); put(t.getContext('2d')); const s = Ink.mk(n, n), c = s.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(t, 0, 0, n, n);
    const d = c.getImageData(0, 0, n, n).data, g = new Float32Array(n * n); let m = 0, m2 = 0;
    for (let i = 0; i < n * n; i++) { g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; m += g[i]; m2 += g[i] ** 2; }
    m /= n * n; const sd = Math.sqrt(Math.max(1, m2 / (n * n) - m * m));
    const e = []; for (let y = 60; y < 270; y++) for (let x = 60; x < 260; x++) { const i = y * n + x; e.push(Math.abs(4 * g[i] - g[i - 1] - g[i + 1] - g[i - n] - g[i + n])); }
    e.sort((a, b) => a - b); const sharp = e[e.length * .97 | 0] / sd, real = C / fitScale();
    $('#verdict').dataset.v = [real | 0, m | 0, sharp.toFixed(2)];
    $('#verdict').textContent = real < 450 ? 'There isn’t much detail here. Use the original photo, or one taken closer.' : m < 52 ? 'It’s dark. Try one taken near a window.' : m > 215 ? 'It’s very bright, so light fur may wash out.' : sharp < .32 ? 'It looks a little soft. Do you have a sharper one?' : 'Good photo. There’s plenty of detail here.';
  }
  $('#file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const im = new Image(); im.src = URL.createObjectURL(f); await im.decode(); URL.revokeObjectURL(im.src);
      const s = Math.min(1, 2600 / Math.max(im.naturalWidth, im.naturalHeight)); img = Ink.mk(Math.round(im.naturalWidth * s), Math.round(im.naturalHeight * s)); img.getContext('2d').drawImage(im, 0, 0, img.width, img.height);
    } catch { $('#priv').textContent = 'That file didn’t open as a photo. Try a JPG or PNG.'; return; }
    $('#priv').textContent = 'Your photo stays on your device. Nothing is uploaded.';
    ox = oy = 0; zoom.value = 1; $('#fit').hidden = $('#use').hidden = false; $('#drop').classList.add('has'); $('#drop span').textContent = 'Choose another photo'; $('#dh').textContent = 'Fit their face'; cropDraw();
  };
  zoom.oninput = cropDraw; let drag = null;
  crop.onpointerdown = e => { drag = [e.clientX, e.clientY]; crop.setPointerCapture(e.pointerId); };
  crop.onpointermove = e => { if (!drag) return; const k = C / crop.clientWidth; ox += (e.clientX - drag[0]) * k; oy += (e.clientY - drag[1]) * k; drag = [e.clientX, e.clientY]; cropDraw(); };
  crop.onpointerup = crop.onpointercancel = () => drag = null;
  crop.onkeydown = e => { const d = { ArrowLeft: [20, 0], ArrowRight: [-20, 0], ArrowUp: [0, 20], ArrowDown: [0, -20] }[e.key]; if (d) { e.preventDefault(); ox += d[0]; oy += d[1]; cropDraw(); } };
  function useIt() {
    const c = Ink.mk(C, C), x = c.getContext('2d', { willReadFrequently: true }); put(x); x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0);
    cache.mine = prep(c); petName = val('#dn'); $('#mine').hidden = false; $('#mine').textContent = petName || 'Mine'; if (petName) $('#pn').value = petName;
    dlg.close(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); show('mine');
  }
  $('#use').onclick = useIt; $('#dform').addEventListener('submit', e => { if (e.submitter && e.submitter.value === 'x') return; e.preventDefault(); if (img) useIt(); });

  addEventListener('resize', () => { layout(); scene(); });
  sizes(); write();
  Promise.all([document.fonts.load('800 100px Grenze'), document.fonts.load('500 18px Familjen')]).catch(() => {}).then(() => show('dog'));
})();
