import { C, D, LOADS, truck, onDeck } from './truck.js';

const S = (km, sky, low, far, mid, field, more = {}) => ({ km, sky, low, far, mid, field, elev: 0, tree: 0, lake: 0, night: 0, flower: 0, ...more });
const HOME = S(0, '#86dcd0', '#fbf3c4', '#8d8ce4', '#777ae6', '#5a5bd0', { flower: 1 });
// Distances are rounded road distances from central Winnipeg.
export const ROADS = {
  north: { label: 'North', road: 'Highway 6', k: 8, towns: [['Ashern', 175], ['Grand Rapids', 425], ['Thompson', 750]], stops: [HOME,
    S(175, '#ffcf73', '#fff0c0', '#e09a5c', '#eab03c', '#c9822b', { elev: .7, tree: .3 }),
    S(425, '#ff8a78', '#ffd592', '#7d50a8', '#6a55c4', '#3f2f80', { tree: .8, lake: 1 }),
    S(750, '#0f1546', '#1d6c80', '#19386c', '#142a58', '#0e1d42', { tree: 1, night: 1 })] },
  west: { label: 'West', road: 'Highway 1', k: 16, towns: [['Portage la Prairie', 85], ['Brandon', 210], ['Virden', 285]], stops: [HOME,
    S(85, '#8ed5ef', '#effad8', '#82b98f', '#f5cd2c', '#d8a313', { elev: 1, flower: 1 }),
    S(210, '#ffc265', '#fff1c4', '#d58d52', '#eba943', '#c67d2a', { elev: 1 }),
    S(285, '#ef6a8c', '#ffcd74', '#93477f', '#bd4f52', '#7a3058', { elev: .6, tree: .2 })] },
  south: { label: 'South', road: 'Highway 75', k: 34, towns: [['Morris', 60], ['Emerson', 100]], stops: [HOME,
    S(60, '#a3dbf6', '#fff4cd', '#7dbb8f', '#94cc5f', '#5fa24d', { elev: 1 }),
    S(100, '#ffb06c', '#ffe9ae', '#dd8850', '#f2ab3f', '#cd7a2c', { elev: .8, flower: .6 })] }
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lum = h => { const [r, g, b] = rgb(h).map(v => (v / 255) ** 2.2); return .21 * r + .72 * g + .07 * b; };
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

function look(route, km) {
  const st = ROADS[route].stops; let i = 0; while (i < st.length - 2 && km > st[i + 1].km) i++;
  const a = st[i], b = st[i + 1], t = clamp((km - a.km) / (b.km - a.km)), o = {};
  for (const key in a) o[key] = typeof a[key] === 'string' ? mix(a[key], b[key], t) : a[key] + (b[key] - a[key]) * t;
  return o;
}

function spruce(c, x, y, h, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 3; i++) { const w = h * (.17 + i * .065), t = y - h + i * h * .24; c.moveTo(x, t); c.lineTo(x + w, t + h * .42); c.lineTo(x - w, t + h * .42); } c.fill(); c.fillRect(x - h * .03, y - h * .15, h * .06, h * .15); }
function elevator(c, x, y, s, col, roof) { c.fillStyle = col; c.fillRect(x, y - 62 * s, 34 * s, 62 * s); c.beginPath(); c.moveTo(x - 3 * s, y - 61 * s); c.lineTo(x + 7 * s, y - 80 * s); c.lineTo(x + 7 * s, y - 92 * s); c.lineTo(x + 27 * s, y - 92 * s); c.lineTo(x + 27 * s, y - 80 * s); c.lineTo(x + 37 * s, y - 61 * s); c.fill(); c.fillRect(x + 34 * s, y - 30 * s, 26 * s, 30 * s); c.fillStyle = roof; c.fillRect(x + 12 * s, y - 50 * s, 10 * s, 14 * s); }
function skyline(c, x, y, s, col, lit) {
  c.fillStyle = col;
  [[-190, 40, 26], [-160, 66, 24], [-132, 50, 30], [-60, 92, 26], [-30, 74, 22], [-4, 112, 28], [28, 82, 26], [58, 58, 34]].forEach(([a, h, w]) => c.fillRect(x + a * s, y - h * s, w * s, h * s));
  // legislature dome with the figure on top
  c.beginPath(); c.arc(x - 84 * s, y - 42 * s, 15 * s, Math.PI, 0); c.fill(); c.fillRect(x - 104 * s, y - 42 * s, 40 * s, 42 * s); c.fillRect(x - 86 * s, y - 72 * s, 4 * s, 18 * s);
  // museum: glass cloud and tower
  c.beginPath(); c.moveTo(x + 104 * s, y); c.quadraticCurveTo(x + 106 * s, y - 52 * s, x + 150 * s, y - 50 * s); c.quadraticCurveTo(x + 186 * s, y - 44 * s, x + 192 * s, y); c.fill();
  c.beginPath(); c.moveTo(x + 136 * s, y - 40 * s); c.lineTo(x + 142 * s, y - 104 * s); c.lineTo(x + 148 * s, y - 40 * s); c.fill();
  c.fillStyle = lit; [[-52, 80], [-52, 60], [4, 98], [4, 78], [4, 58], [36, 68], [36, 46], [-152, 52], [68, 42]].forEach(([a, h]) => { c.fillRect(x + a * s, y - h * s, 4 * s, 7 * s); c.fillRect(x + (a + 9) * s, y - h * s, 4 * s, 7 * s); });
}

export class Scene {
  constructor(cv, hooks) {
    this.cv = cv; this.c = cv.getContext('2d'); this.hooks = hooks; this.calm = matchMedia('(prefers-reduced-motion:reduce)');
    this.route = 'north'; this.km = 0; this.goal = 0; this.load = null; this.T = 0; this.time = 0; this.roll = 0; this.beacon = 0; this.done = false; this.vis = true;
    this.size(); addEventListener('resize', () => this.size()); new ResizeObserver(() => this.size()).observe(cv);
    new IntersectionObserver(e => { this.vis = e[0].isIntersecting; if (this.vis) this.wake(); }).observe(cv);
    this.wake();
  }
  size() { const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); this.W = r.width; this.H = r.height; this.cv.width = r.width * d; this.cv.height = r.height * d; this.dpr = d; this.wake(); }
  wake() { if (!this.raf && this.vis) { this.last = 0; this.raf = requestAnimationFrame(t => this.frame(t)); } }
  put(id) { this.load = LOADS.find(l => l.id === id); this.T = this.calm.matches ? 99 : 0; this.done = false; this.goal = this.km = 0; this.wake(); }
  frame(t) {
    const dt = Math.min(.05, this.last ? (t - this.last) / 1000 : 0); this.last = t; this.raf = 0;
    this.step(dt); this.paint(); if (this.vis && !(this.calm.matches && this.still)) this.raf = requestAnimationFrame(n => this.frame(n));
  }
  step(dt) {
    this.time += dt; if (this.load) this.T += dt;
    const was = this.km, gap = this.goal - this.km, top = ROADS[this.route].towns.at(-1)[1];
    if (this.calm.matches) this.km = this.goal; else { const move = gap * (1 - Math.exp(-dt * 2.6)), cap = top * .3 * dt; this.km += clamp(move, -cap, cap); if (Math.abs(gap) < .05) this.km = this.goal; }
    this.speed = dt ? (this.km - was) / dt : 0; this.roll += (this.km - was) * ROADS[this.route].k / 20;
    this.still = this.km === this.goal;
    const L = this.pose(); this.beacon = L.busy ? (Math.sin(this.time * 9) + 1) / 2 : 0;
    if (this.load && !L.busy && !this.done) { this.done = true; this.hooks.loaded(); }
    if (this.km !== was || !dt) this.hooks.moved(this.km);
  }
  // where the deck, load and straps are at this moment
  pose() {
    const l = this.load, T = this.T; if (!l) return { k: 0, u: 0, straps: 0, drop: 0, busy: false };
    if (l.wb) { const k = ease(T / .9) * (1 - ease((T - 2.9) / .9)), u = -175 + (175 + l.rest) * ease((T - .8) / 2.1); return { k, u, winch: T < 3, straps: clamp((T - 3.8) / .4), drop: 0, busy: T < 4.3, wide: k }; }
    const d = clamp(T / 1.7), drop = 130 * (1 - ease(d)); return { k: 0, u: 0, drop, straps: clamp((T - 1.9) / .4), busy: T < 2.4, sag: T > 1.7 ? Math.exp(-(T - 1.7) * 5) * Math.sin((T - 1.7) * 18) * 3 : 0 };
  }
  paint() {
    const { c, W, H, km, dpr } = this, R = ROADS[this.route], o = look(this.route, km), P = this.pose();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const base = this.hooks.floor(H), room = base - this.hooks.roof(), wide = P.wide || 0;
    const s = Math.min(W / 385, Math.max(room, 118) / 220, 2) * (1 - .19 * wide * clamp((900 - W) / 400));
    const g = base, hor = g - 62 * s, cam = km * R.k, tx = W < 760 ? W * .5 + 32 * s + 70 * s * wide * clamp((900 - W) / 400) : W * .62;
    this.hooks.tone(lum(o.sky) < .4);
    let gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, o.sky); gr.addColorStop(1, o.low); c.fillStyle = gr; c.fillRect(0, 0, W, hor + 2);
    // stars and northern lights
    if (o.night > .02) {
      c.fillStyle = '#fff7e0'; for (let i = 0; i < 70; i++) { c.globalAlpha = o.night * (.35 + .5 * rnd(i + 9)) * (.75 + .25 * Math.sin(this.time * 1.6 + i)); c.beginPath(); c.arc(rnd(i) * W, rnd(i + 200) * hor * .85, .7 + rnd(i + 50) * 1.3, 0, 7); c.fill(); }
      c.globalCompositeOperation = 'lighter';
      const N = this.sky ||= document.createElement('canvas'), z = 6; N.width = Math.ceil(W / z); N.height = Math.ceil(hor / z); const n = N.getContext('2d'); n.globalCompositeOperation = 'lighter';
      for (let b = 0; b < 3; b++) for (let i = 0; i < N.width; i++) { const x = i * z;
        const f = x / W * 5 + b * 1.9, y = hor * (.5 + b * .13) + Math.sin(f + this.time * .35) * 34 + Math.sin(f * 2.3 - this.time * .22) * 16, h = hor * (.3 + .13 * Math.sin(f * 1.7 + this.time * .5));
        const a = o.night * (.2 + .13 * Math.sin(f * 3 + this.time * .7)); const q = n.createLinearGradient(0, (y - h) / z, 0, y / z); q.addColorStop(0, 'rgba(120,80,255,0)'); q.addColorStop(.55, `rgba(70,190,220,${a * .7})`); q.addColorStop(1, `rgba(90,255,170,${a * 1.5})`); n.fillStyle = q; n.fillRect(i, (y - h) / z, 1, h / z);
      }
      c.globalAlpha = 1; c.drawImage(N, 0, 0, N.width * z, N.height * z); c.globalCompositeOperation = 'source-over';
    }
    // sun
    const pr = km / R.towns.at(-1)[1], sy = hor * (.42 + .55 * pr); c.globalAlpha = 1 - o.night; c.fillStyle = '#fff9d8'; c.beginPath(); c.arc(W * .82, sy, 34 * s, 0, 7); c.fill(); c.globalAlpha = (1 - o.night) * .25; c.beginPath(); c.arc(W * .82, sy, 50 * s, 0, 7); c.fill(); c.globalAlpha = 1;
    // clouds
    c.fillStyle = '#fffdf0'; for (let i = 0; i < 5; i++) { const span = W + 320, x = ((i * span / 5 + rnd(i) * 120 - cam * .05 * s - this.time * 5) % span + span) % span - 160, y = hor * (.36 + .4 * rnd(i + 5)), z = s * (.55 + rnd(i + 3) * .5); c.globalAlpha = .75 * (1 - o.night); c.beginPath(); c.roundRect(x, y, 110 * z, 20 * z, 10 * z); c.roundRect(x + 22 * z, y - 14 * z, 58 * z, 26 * z, 13 * z); c.fill(); } c.globalAlpha = 1;
    // city sinks behind the horizon as you leave it
    const out = clamp(km / (R.towns[0][1] * .5)); if (out < 1) { c.save(); c.beginPath(); c.rect(0, 0, W, hor + 2); c.clip(); skyline(c, tx - 60 * s - 90 * s * out, hor + 118 * s * ease(out), s * 1.05, o.far, o.low); c.restore(); }
    // land
    c.fillStyle = o.mid; c.fillRect(0, hor, W, H - hor);
    const each = (p, gap, fn) => { const off = cam * p * s, a = Math.floor((off - 160 * s) / (gap * s)), b = Math.ceil((off + W + 160 * s) / (gap * s)); for (let i = a; i <= b; i++) fn(i, i * gap * s - off); };
    if (o.tree > .15) each(.14, 17, (i, x) => spruce(c, x, hor + 2, (20 + rnd(i) * 26) * s * clamp(o.tree * 1.5 - .3 - rnd(i + 7) * .3), o.far));
    if (o.lake > .05) { c.globalAlpha = o.lake; c.fillStyle = o.low; c.fillRect(0, hor + 5 * s, W, 26 * s); c.fillStyle = o.sky; each(.2, 74, (i, x) => { c.beginPath(); c.roundRect(x, hor + (9 + rnd(i) * 16) * s, (24 + rnd(i + 1) * 40) * s, 2.4 * s, 2); c.fill(); }); c.globalAlpha = 1; }
    if (o.elev > .1) each(.3, 330, (i, x) => { const z = s * clamp(o.elev * 1.6 - rnd(i + 2) * .4) * clamp(out * 2 - .8); if (z > .1) elevator(c, x + 60 * s, hor + 3, z, i % 2 ? '#c94f3d' : o.far, o.low); });
    // crops
    [[9, .4, 10], [22, .58, 14], [37, .8, 19]].forEach(([y, p, gap], n) => { c.fillStyle = n % 2 ? mix(o.mid, o.field, .55) : mix(o.mid, o.low, .28); c.globalAlpha = 1 - o.lake * .9; const sz = (1.8 + n * 1.1) * s; each(p, gap, (i, x) => { c.beginPath(); c.ellipse(x, hor + (y + rnd(i + n * 31) * 5) * s, sz * 1.9, sz, 0, 0, 7); c.fill(); if (o.flower > .4 && rnd(i + n * 90) > .62) { const f = c.fillStyle; c.fillStyle = mix(o.low, '#fffdf0', .5); c.beginPath(); c.arc(x + 3 * s, hor + (y - 2) * s, sz * .7, 0, 7); c.fill(); c.fillStyle = f; } }); }); c.globalAlpha = 1;
    if (o.tree > .35) each(.72, 96, (i, x) => rnd(i + 40) > .35 && spruce(c, x, g - 22 * s, (66 + rnd(i) * 70) * s * clamp(o.tree * 1.6 - .5), mix(o.field, '#10244a', .35)));
    // poles
    c.strokeStyle = mix(o.field, C.ink, .55); c.lineWidth = 3 * s; each(1, 300, (i, x) => { c.beginPath(); c.moveTo(x, g - 18 * s); c.lineTo(x, g - 150 * s); c.moveTo(x - 13 * s, g - 140 * s); c.lineTo(x + 13 * s, g - 140 * s); c.stroke(); });
    c.lineWidth = 1 * s; each(1, 300, (i, x) => { c.beginPath(); c.moveTo(x, g - 142 * s); c.quadraticCurveTo(x + 150 * s, g - 122 * s, x + 300 * s, g - 142 * s); c.stroke(); });
    // town signs, placed so the truck stops beside them
    for (const [name, at] of [['Winnipeg', 0], ...R.towns]) {
      if (!this.load || P.busy) break;
      c.font = `${22 * s}px Dela, sans-serif`; const w = Math.max(c.measureText(name).width + 26 * s, 90 * s), x = Math.max(w / 2 + 8, tx - 98 * s) + (at - km) * R.k * s; if (x < -w || x > W + w) continue;
      const y = g - 212 * s, h = 62 * s; if (y < this.hooks.roof() + 6) break;
      c.fillStyle = C.ink; c.fillRect(x - w * .33, y + h - 4, 5 * s, 116 * s); c.fillRect(x + w * .33 - 5 * s, y + h - 4, 5 * s, 116 * s);
      c.fillStyle = C.cream; c.beginPath(); c.roundRect(x - w / 2, y, w, h, 7 * s); c.fill(); c.textAlign = 'center'; c.fillStyle = C.ink; c.fillText(name, x, y + 27 * s); c.font = `700 ${16 * s}px Schib, sans-serif`; c.fillText(at ? `about ${at} km` : R.road, x, y + 49 * s);
    }
    // road
    const road = o.night > .5 ? '#1c2350' : '#4a4488'; c.fillStyle = mix(o.field, '#ffffff', .12); c.fillRect(0, g - 21 * s, W, H); c.fillStyle = road; c.fillRect(0, g - 13 * s, W, 45 * s); c.fillStyle = '#ffdf7a'; each(1, 74, (i, x) => c.fillRect(x, g + 10 * s, 38 * s, 3.4 * s));
    c.fillStyle = o.field; c.fillRect(0, g + 32 * s, W, H); c.fillStyle = mix(o.field, C.ink, .22); each(1.25, 26, (i, x) => { const h = (7 + rnd(i) * 9) * s; c.beginPath(); c.moveTo(x - 5 * s, g + 36 * s); c.lineTo(x - 3 * s, g + 36 * s - h); c.lineTo(x, g + 34 * s); c.lineTo(x + 4 * s, g + 36 * s - h * .8); c.lineTo(x + 6 * s, g + 36 * s); c.fill(); });
    // truck
    const jig = this.calm.matches ? 0 : Math.min(1, Math.abs(this.speed) / 20) * Math.sin(this.time * 31) * .8;
    c.save(); c.translate(tx, g + (jig + (P.sag || 0)) * s); c.scale(s, s); c.fillStyle = 'rgba(20,14,60,.28)'; c.beginPath(); c.ellipse(-20, 1, 178, 6, 0, 0, 7); c.fill();
    if (wide > .05 && this.load.wb && P.u < 0) { c.beginPath(); c.ellipse(onDeck(0, P.k)[0] + P.u + this.load.wb / 2, 1, 70, 5, 0, 0, 7); c.fill(); }
    truck(c, { ...P, a: this.roll, load: this.load, lights: o.night > .35, beacon: this.beacon }); c.restore();
  }
}
