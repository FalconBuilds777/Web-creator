const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let fr = false, colour = 'ginger';

/* ---------- words ---------- */
const LEAD = {
  long: ['Drag the clippers through it.', 'Passez la tondeuse dedans.'],
  some: ['Keep going.', 'Continuez.'],
  plain: ['Haircuts, beards and beauty.', 'Coupes, barbes et beauté.'],
  done: ['Voilà. Much better.', 'Voilà. C’est mieux.']
};
let stage = 'long';
const setStage = s => {
  stage = s;
  $('#lead').textContent = LEAD[s][+fr];
  $('#before').hidden = s === 'done' || s === 'plain';
  $('#after').hidden = s !== 'done';
  $('#clipper')?.classList.toggle('away', s === 'done');
};

const GUARDS = [[1, 3], [2, 6], [3, 10], [4, 13], [6, 19], [8, 25]];
const TOPS = { short: ['Short', 'Court', 20], medium: ['Medium', 'Moyen', 46], long: ['Long', 'Long', 92] };
const BEARDS = { none: ['None', 'Aucune', 0], stubble: ['Stubble', '3 jours', 4], short: ['Short', 'Courte', 13], full: ['Full', 'Longue', 44] };
const cut = { side: '2', top: 'medium', beard: 'short' };

const PEOPLE = [['Cyndi', '204-297-9682'], ['Debbie', '204-918-7629'], ['Angela', '204-996-6828'], ['Arlene', '204-250-4247']];
let who = 0, want = 'cut';

function message() {
  const name = PEOPLE[who][0];
  if (want === 'other') return fr ? `Bonjour ${name}, j’aimerais prendre rendez-vous. Quand êtes-vous libre ?` : `Hi ${name}, I’d like to book a time with you. When are you free?`;
  if (fr) {
    const top = { short: 'court', medium: 'mi-long', long: 'long' }[cut.top];
    const beard = { none: '', stubble: ' et une barbe de trois jours', short: ' et la barbe courte', full: ' et la barbe longue, bien taillée' }[cut.beard];
    return `Bonjour ${name}, j’aimerais une coupe : numéro ${cut.side} sur les côtés, ${top} sur le dessus${beard}. Quand êtes-vous libre ?`;
  }
  const beard = { none: '', stubble: ', and my beard down to stubble', short: ', and a short beard', full: ', and a tidy-up on a full beard' }[cut.beard];
  return `Hi ${name}, I’d like a haircut: number ${cut.side} on the sides${beard ? '' : ' and'}${beard ? ',' : ''} ${cut.top} on top${beard}. When can you fit me in?`;
}

const press = (box, key) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key));
function segments() {
  const w = $('#want');
  w.innerHTML = '';
  for (const [k, en, f] of [['cut', 'This haircut', 'Cette coupe'], ['other', 'Something else', 'Autre chose']]) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.textContent = fr ? f : en;
    b.onclick = () => { want = k; press(w, k); update(); };
    w.append(b);
  }
  press(w, want);
  const make = (id, part, items) => {
    const box = $(`#fs-${id} .seg`);
    box.innerHTML = '';
    for (const [k, label] of items) {
      const b = document.createElement('button');
      b.type = 'button'; b.dataset.k = k; b.textContent = label;
      b.onclick = () => { cut[part] = k; press(box, k); update(); };
      box.append(b);
    }
    press(box, cut[part]);
  };
  make('side', 'side', GUARDS.map(g => [String(g[0]), g[0]]));
  make('top', 'top', Object.entries(TOPS).map(([k, v]) => [k, v[+fr]]));
  make('beard', 'beard', Object.entries(BEARDS).map(([k, v]) => [k, v[+fr]]));
}

const CHAIR = `<svg viewBox="0 0 100 146" aria-hidden="true"><ellipse cx="50" cy="138" rx="30" ry="7" fill="#8f1b0d"/><path d="M26 136c0-7 10-9 24-9s24 2 24 9z" fill="#dfe5f7"/><rect class="ram" x="44" y="96" width="12" height="32" fill="#b4c0e4"/><g class="seat" ><path d="M34 24q0-8 8-8h16q8 0 8 8v10H34z" fill="#fff"/><path d="M26 42q0-9 9-9h30q9 0 9 9l3 40H23z" fill="#2f50d8"/><path d="M40 33h7l2 49h-9zM58 33h6l3 49h-7z" fill="#2039ab"/><path d="M20 80h60q5 0 5 6v8q0 6-6 6H21q-6 0-6-6v-8q0-6 5-6z" fill="#3b5ce6"/><path d="M9 62h15q5 0 5 5t-5 5h-3v16h-7V72H9q-5 0-5-5t5-5zM91 62H76q-5 0-5 5t5 5h3v16h7V72h5q5 0 5-5t-5-5z" fill="#fff"/><path d="M36 100h28l5 17H31z" fill="#dfe5f7"/><path d="M28 116h44v6H28z" fill="#fff"/></g></svg>`;
PEOPLE.forEach(([n], i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.dataset.k = i; b.innerHTML = `${CHAIR}<span class="cap">${n}</span>`;
  b.onclick = () => { who = i; update(); };
  $('#chairs').append(b);
});

function update() {
  const [name, num] = PEOPLE[who], text = message();
  press($('#chairs'), String(who));
  $('#msg').textContent = text;
  $('#sms').textContent = fr ? `Texter ${name}` : `Text ${name}`;
  $('#tel').textContent = fr ? `Appeler ${name}` : `Call ${name}`;
  $('#sms').href = `sms:+1${num.replace(/\D/g, '')}?&body=${encodeURIComponent(text)}`;
  $('#tel').href = `tel:+1${num.replace(/\D/g, '')}`;
  const mm = GUARDS.find(g => String(g[0]) === cut.side)[1];
  $('#mm').textContent = fr ? `environ ${mm} mm` : `about ${mm} mm`;
  bust?.style();
}

document.querySelectorAll('[data-fr]').forEach(e => { e.dataset.en = e.textContent; });
$('#lang').onclick = () => {
  fr = !fr;
  document.documentElement.lang = fr ? 'fr' : 'en';
  document.querySelectorAll('[data-fr]').forEach(e => { e.textContent = fr ? e.dataset.fr : e.dataset.en; });
  const l = $('#lang');
  l.textContent = fr ? 'EN' : 'FR'; l.lang = fr ? 'en' : 'fr';
  l.setAttribute('aria-label', fr ? 'View this page in English' : 'Voir la page en français');
  $('#chairs').setAttribute('aria-label', fr ? 'L’équipe' : 'Hairstylists');
  setStage(stage); segments(); dots(); update();
};
function dots() {
  $('#dots').innerHTML = '';
  for (const [k, c] of Object.entries(COLOURS)) {
    const b = document.createElement('button');
    b.type = 'button'; b.title = c[fr ? 'fr' : 'en']; b.setAttribute('aria-label', b.title);
    b.innerHTML = `<i style="background:${c.chip}"></i>`;
    b.onclick = () => { colour = k; hero?.grow(); bust?.tint(); };
    $('#dots').append(b);
  }
}

/* Runs `step` each frame, only while the element is on screen. */
function loop(el, step) {
  let on = false, id = 0, last = 0;
  const f = t => { const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; step(t / 1000, dt); id = on ? requestAnimationFrame(f) : 0; };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !id) id = requestAnimationFrame(f); }).observe(el);
}

/* ---------- the shaggy word ---------- */
class Hero {
  constructor() {
    this.box = $('#word'); this.sec = $('.hero'); this.clip = $('#clipper');
    this.h = new Hair($('#hair'));
    this.fall = Array.from({ length: 700 }, () => null); this.next = 0;
    this.loose = this.h.layer(this.fall.map(() => [0, 0, 0, 1, 1.5, .5, 0, 0, 0, 0]));
    this.pos = { x: 0, y: 0 }; this.goal = null; this.route = null;
    this.build();
    let w = innerWidth;
    addEventListener('resize', () => {
      const r = $('#hair').getBoundingClientRect();
      if (innerWidth !== w || Math.abs(r.height - this.h.h) > 2) { const same = innerWidth === w; w = innerWidth; this.build(same || stage === 'done'); }
    });
    const move = e => {
      const r = this.sec.getBoundingClientRect();
      this.goal = { x: e.clientX - r.left, y: e.clientY - r.top }; this.route = null;
    };
    this.box.addEventListener('pointerdown', e => { this.box.setPointerCapture(e.pointerId); this.down = true; move(e); });
    this.box.addEventListener('pointermove', e => { if (this.down || e.pointerType === 'mouse') move(e); });
    ['pointerup', 'pointercancel'].forEach(n => this.box.addEventListener(n, () => { this.down = false; }));
    $('#auto').onclick = () => this.auto();
    loop(this.sec, (t, dt) => this.step(t, dt));
  }
  build(trimmed) {
    const h = this.h; h.resize();
    const s = this.sec.getBoundingClientRect(), b = this.box.getBoundingClientRect();
    const W = b.width, H = b.height, wide = W > 700, lines = wide ? ['Bonjour'] : ['Bon', 'jour'];
    const c = document.createElement('canvas'); c.width = Math.round(W); c.height = Math.round(H);
    const g = c.getContext('2d', { willReadFrequently: true });
    g.font = '100px Chango'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const widest = Math.max(...lines.map(l => g.measureText(l).width));
    const fs = Math.min((Math.min(W, 1240) - (wide ? 120 : 44)) / widest * 100, H / (lines.length * .84 + .22));
    const lh = fs * .84, top = Math.min(H * .1, 40), y0 = Math.min(top + fs * .8, H / 2 + fs * .33 - lh * (lines.length - 1) / 2);
    g.font = `${fs}px Chango`;
    lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh));
    const px = g.getImageData(0, 0, c.width, c.height).data;
    let area = 0; for (let i = 3; i < px.length; i += 16) if (px[i] > 128) area += 4;
    const gap = Math.max(2.5, Math.sqrt(area / 17000)), ox = b.left - s.left, oy = b.top - s.top, rows = [];
    this.full = clamp(fs * .42, 46, 105); this.short = clamp(fs * .05, 6, 13);
    for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
      const X = x + rnd(0, gap), Y = y + rnd(0, gap);
      if (!(px[(Math.floor(Y) * c.width + Math.floor(X)) * 4 + 3] > 128)) continue;
      const flow = Math.sin(X * .021 + Y * .012) * .55 + Math.sin(X * .05 - Y * .03) * .25;
      rows.push([X + ox, Y + oy, Math.PI / 2 + flow + rnd(-.3, .3), this.full * rnd(.7, 1.15), rnd(1.3, 2.5) * (wide ? 1.2 : 1), Math.random(), Math.random(), rnd(.02, .1), .25, .07]);
    }
    rows.sort((p, q) => q[1] - p[1] + rnd(-9, 9));
    h.drop(this.word); this.word = h.layer(rows);
    this.cut = new Uint8Array(rows.length); this.tip = new Float32Array(rows.length); this.n = 0;
    this.cell = 24; this.grid = new Map();
    rows.forEach((r, i) => {
      if (trimmed && stage === 'done') { this.cut[i] = 1; this.n++; }
      this.tip[i] = this.cut[i] ? this.short * rnd(.8, 1.2) : r[3];
      this.word.len[i] = this.tip[i];
      const k = this.key(r[0], r[1]); this.grid.get(k)?.push(i) ?? this.grid.set(k, [i]);
    });
    h.push(this.word);
    this.area = { l: ox + W / 2 - widest * fs / 200, r: ox + W / 2 + widest * fs / 200, t: oy + y0 - fs * .8, b: oy + y0 + lh * (lines.length - 1) + fs * .25 };
    this.radius = clamp(fs * .2, 26, 50); this.floor = s.height;
    this.rest(); this.pos = { ...this.goal };
    if (!trimmed || stage !== 'done') setStage('long');
  }
  // Park the clippers under the word, clear of the text and buttons below it.
  rest() {
    const s = this.sec.getBoundingClientRect(), b = this.box.getBoundingClientRect(), w = this.clip.clientWidth;
    this.goal = { x: this.area.r - w * .6, y: Math.min(this.area.b + this.full * .8, b.bottom - s.top - w * 2.25) }; this.idle = true;
  }
  key(x, y) { return Math.floor(x / this.cell) * 4096 + Math.floor(y / this.cell); }
  shear(i, vx = 0) {
    const d = this.word.data, o = i * FLOATS, keep = this.short * rnd(.8, 1.2), was = this.word.len[i];
    this.cut[i] = 1; this.n++; this.tip[i] = keep; this.word.len[i] = Math.min(was, keep);
    if (was - keep > 12 && Math.random() < .3) {
      const j = this.next++ % this.fall.length;
      this.fall[j] = { x: d[o], y: d[o + 1] + keep, vx: vx * .12 + rnd(-40, 40), vy: rnd(-60, 30), a: d[o + 2], va: rnd(-5, 5), rest: this.floor - rnd(1, 20), on: true };
      this.loose.data.set([d[o], d[o + 1], d[o + 2], (was - keep) * rnd(.5, .85), d[o + 4], d[o + 5], d[o + 6], .12, .2, 0], j * FLOATS);
      this.loose.len[j] = this.loose.data[j * FLOATS + 3];
    }
  }
  sweep(x0, y0, x1, y1, vx) {
    const R = this.radius, n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (R * .5))), d = this.word.data;
    for (let k = 1; k <= n; k++) {
      const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
      for (let gx = x - R; gx <= x + R + this.cell; gx += this.cell) for (let gy = y - R; gy <= y + R + this.cell; gy += this.cell)
        for (const i of this.grid.get(this.key(gx, gy)) || [])
          if (!this.cut[i] && Math.hypot(d[i * FLOATS] - x, d[i * FLOATS + 1] - y) < R) this.shear(i, vx);
    }
  }
  auto() {
    if (still) { for (let i = 0; i < this.word.n; i++) if (!this.cut[i]) { this.cut[i] = 1; this.n++; this.tip[i] = this.word.len[i] = this.short; } return; }
    const a = this.area, pts = [], step = this.radius * 1.45;
    let flip = false;
    for (let x = a.l + this.radius * .6; x < a.r + step * .6; x += step) { pts.push([x, flip ? a.t : a.b], [x, flip ? a.b : a.t]); flip = !flip; }
    this.route = pts;
  }
  grow() {
    this.h.colour(colour); this.cut.fill(0); this.n = 0; this.route = null;
    for (let i = 0; i < this.word.n; i++) this.tip[i] = this.word.data[i * FLOATS + 3];
    this.fall.forEach((f, j) => { this.fall[j] = null; this.loose.len[j] = 0; });
    if (still) this.word.len.set(this.tip);
    this.rest(); setStage('long');
  }
  step(t, dt) {
    const h = this.h, p = this.pos, w = this.word, old = { ...p };
    if (this.route) {
      let go = 1900 * dt * (this.box.clientWidth > 700 ? 1.7 : 1);
      while (this.route?.length && go > 0) {
        const [x, y] = this.route[0], q = Math.hypot(x - p.x, y - p.y), a = { ...p };
        if (q <= go) { p.x = x; p.y = y; go -= q; this.route.shift(); } else { p.x += (x - p.x) / q * go; p.y += (y - p.y) / q * go; go = 0; }
        this.sweep(a.x, a.y, p.x, p.y, 0);
      }
      if (!this.route?.length) { this.route = null; this.rest(); }
    } else {
      const k = 1 - Math.exp(-dt * (this.idle && !this.down ? 7 : 26));
      p.x += (this.goal.x - p.x) * k; p.y += (this.goal.y - p.y) * k;
      if (this.down) { this.idle = false; this.sweep(old.x, old.y, p.x, p.y, (p.x - old.x) / dt); }
    }
    const share = this.n / w.n;
    if (stage === 'long' && share > .12) setStage('some');
    if (stage !== 'done' && share > .9) {
      for (let i = 0; i < w.n; i++) if (!this.cut[i]) this.shear(i);
      setStage('done'); this.route = null; this.down = false; this.rest();
    }
    for (let i = 0; i < w.n; i++) if (w.len[i] < this.tip[i]) w.len[i] = Math.min(this.tip[i], w.len[i] + (this.tip[i] * .9 + 8) * dt * 1.6);
    h.push(w);
    const L = this.loose;
    this.fall.forEach((f, j) => {
      if (!f || !f.on) return;
      f.vy += 1500 * dt; f.vx *= 1 - 1.5 * dt; f.vy *= 1 - 1.2 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
      if (f.y > f.rest) { f.y = f.rest; f.on = false; f.a = (Math.random() < .5 ? 0 : Math.PI) + rnd(-.35, .1); L.data[j * FLOATS + 8] = 0; }
      L.data[j * FLOATS] = f.x; L.data[j * FLOATS + 1] = f.y; L.data[j * FLOATS + 2] = f.a;
    });
    h.push(L, true);
    const busy = this.down || this.route;
    h.ptr = [p.x, p.y, busy ? 1 : .5];
    h.draw(still ? 0 : t, [L, w]);
    const cw = this.clip.clientWidth, buzz = busy && !still ? rnd(-1, 1) : 0, tilt = this.route ? 0 : clamp((p.x - old.x) * .8, -14, 14) - 8;
    this.clip.style.transform = `translate(${p.x - cw / 2 + buzz}px,${p.y - cw * .12}px) rotate(${tilt}deg)`;
  }
}

/* ---------- the head ---------- */
class Bust {
  constructor() {
    const g = document.createElement('canvas').getContext('2d');
    const head = new Path2D($('#headpath').getAttribute('d'));
    const zones = {
      top: new Path2D('M296 122C262 128 244 118 226 122C160 128 100 132 40 160L40 0H330V122Z'),
      side: new Path2D('M262 116C254 130 256 146 246 152C230 156 222 168 219 190L216 246L200 246C206 220 204 184 180 184C156 186 152 214 158 246C160 262 150 276 138 292C128 312 124 336 122 350L40 360V150C110 126 190 118 262 116Z'),
      beard: new Path2D('M218 236C222 266 236 288 262 292C284 292 296 268 324 265L334 279C322 282 306 278 298 284C290 290 300 300 316 300C318 306 322 312 316 318L324 332L334 376L232 382C206 350 196 300 201 246Z')
    };
    const rows = this.meta = [];
    const add = (zone, gap) => {
      for (let y = 20; y < 390; y += gap) for (let x = 40; x < 345; x += gap) {
        const X = x + rnd(0, gap), Y = y + rnd(0, gap);
        if (!g.isPointInPath(head, X, Y) || !g.isPointInPath(zones[zone], X, Y)) continue;
        let a, drop = .1, full = 60;
        if (zone === 'top') { const u = clamp((X - 80) / 215, 0, 1); a = -2.75 + u * 1.05 + rnd(-.16, .16); drop = .34 + (1 - u) * .35; full = 95; }
        else if (zone === 'side') a = 1.95 + (220 - X) * .0022 + rnd(-.2, .2);
        else a = clamp(1.75 - (X - 200) * .008, .75, 1.75) + rnd(-.22, .22);
        rows.push({ zone, k: zone === 'side' ? .3 + .7 * (1 - ease(Y, 235, 345)) : zone === 'beard' ? .45 + .55 * ease(Y, 240, 330) : 1, v: rnd(.86, 1.1),
          r: [X, Y, a, full, rnd(1.5, 2.8), Math.random(), Math.random(), rnd(.01, .06), drop, .02] });
      }
    };
    add('beard', 3); add('side', 2.9); add('top', 2.9);
    const rank = { beard: 0, side: 1, top: 2 };
    rows.sort((p, q) => rank[p.zone] - rank[q.zone] || (p.zone === 'top' ? p.r[0] - q.r[0] : q.r[1] - p.r[1]));
    this.h = new Hair($('#bustHair'));
    this.l = this.h.layer(rows.map(m => m.r)); this.tip = new Float32Array(rows.length);
    const fit = () => { this.h.resize(); const z = this.h.w / 1.3 / 420; this.h.view = [this.h.w * .15 / 1.3, this.h.h * .15 / 1.3, z]; };
    fit(); addEventListener('resize', fit);
    this.style(); this.l.len.set(this.tip);
    loop($('#bust'), (t, dt) => {
      const k = still ? 1 : 1 - Math.exp(-dt * 9), n = this.l.len;
      for (let i = 0; i < n.length; i++) n[i] += (this.tip[i] - n[i]) * k;
      this.h.push(this.l); this.h.draw(still ? 0 : t, [this.l]);
    });
  }
  style() {
    const mm = GUARDS.find(g => String(g[0]) === cut.side)[1], L = { side: mm * 1.45 + 1.5, top: TOPS[cut.top][2], beard: BEARDS[cut.beard][2] };
    this.meta.forEach((m, i) => { this.tip[i] = L[m.zone] * m.k * m.v; });
  }
  tint() { this.h.colour(colour); }
}

let hero, bust;
segments(); dots(); setStage('long'); update();
document.fonts.load('100px Chango').then(() => {
  try { document.documentElement.classList.add('gl'); hero = new Hero(); bust = new Bust(); }
  catch (e) { // no WebGL2: the page still works with a plain headline
    document.documentElement.classList.remove('gl');
    $('#clipper').remove(); hero = null; setStage('plain');
  }
});
