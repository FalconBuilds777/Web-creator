import { C, truck } from './truck.js';

// Two still scenes: leaving Winnipeg by day, and a northern highway at dusk.
export const DAY = { sky: '#86dcd0', low: '#fbf3c4', far: '#8d8ce4', mid: '#777ae6', field: '#5a5bd0', city: true };
export const DUSK = { sky: '#ff8a78', low: '#ffd592', far: '#7d50a8', mid: '#6a55c4', field: '#3f2f80', city: false };

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

function spruce(c, x, y, h, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 3; i++) { const w = h * (.17 + i * .065), t = y - h + i * h * .24; c.moveTo(x, t); c.lineTo(x + w, t + h * .42); c.lineTo(x - w, t + h * .42); } c.fill(); c.fillRect(x - h * .03, y - h * .15, h * .06, h * .15); }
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

// at: where the truck stands, 0 to 1 across. sun: height of the sun, 0 top to 1 horizon.
export function drawScene(cv, o, { load, at, scale, base, sun }) {
  const W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'); if (!W) return;
  cv.width = W * dpr; cv.height = H * dpr; c.scale(dpr, dpr);
  const s = scale, g = H - base, hor = g - 62 * s, tx = W * at;
  const each = (gap, fn) => { for (let i = -2; i * gap * s < W + 160 * s; i++) fn(i, i * gap * s); };
  const gr = c.createLinearGradient(0, 0, 0, hor); gr.addColorStop(0, o.sky); gr.addColorStop(1, o.low); c.fillStyle = gr; c.fillRect(0, 0, W, hor + 2);
  c.fillStyle = '#fff9d8'; c.beginPath(); c.arc(W * .86, hor * sun, 34 * s, 0, 7); c.fill(); c.globalAlpha = .25; c.beginPath(); c.arc(W * .86, hor * sun, 50 * s, 0, 7); c.fill(); c.globalAlpha = 1;
  if (o.city) { c.save(); c.beginPath(); c.rect(0, 0, W, hor + 2); c.clip(); skyline(c, tx - 60 * s, hor + 2, s * 1.05, o.far, o.low); c.restore(); }
  c.fillStyle = o.mid; c.fillRect(0, hor, W, H - hor);
  if (!o.city) {
    each(17, (i, x) => spruce(c, x, hor + 2, (20 + rnd(i) * 26) * s, o.far));
    c.fillStyle = o.low; c.fillRect(0, hor + 5 * s, W, 26 * s); c.fillStyle = o.sky; each(74, (i, x) => { c.beginPath(); c.roundRect(x, hor + (9 + rnd(i) * 16) * s, (24 + rnd(i + 1) * 40) * s, 2.4 * s, 2); c.fill(); });
  } else [[9, 10], [22, 14], [37, 19]].forEach(([y, gap], n) => { const sz = (1.8 + n * 1.1) * s; each(gap, (i, x) => { c.fillStyle = n % 2 ? mix(o.mid, o.field, .55) : mix(o.mid, o.low, .28); c.beginPath(); c.ellipse(x, hor + (y + rnd(i + n * 31) * 5) * s, sz * 1.9, sz, 0, 0, 7); c.fill(); if (rnd(i + n * 90) > .62) { c.fillStyle = '#fdf9da'; c.beginPath(); c.arc(x + 3 * s, hor + (y - 2) * s, sz * .7, 0, 7); c.fill(); } }); });
  if (!o.city) each(96, (i, x) => rnd(i + 40) > .35 && spruce(c, x, g - 22 * s, (56 + rnd(i) * 60) * s, mix(o.field, '#10244a', .35)));
  c.fillStyle = mix(o.field, '#ffffff', .12); c.fillRect(0, g - 21 * s, W, H); c.fillStyle = '#4a4488'; c.fillRect(0, g - 13 * s, W, H); c.fillStyle = '#ffdf7a'; each(74, (i, x) => c.fillRect(x, g + 10 * s, 38 * s, 3.4 * s));
  c.translate(tx, g); c.scale(s, s); c.fillStyle = 'rgba(20,14,60,.28)'; c.beginPath(); c.ellipse(-20, 1, 178, 6, 0, 0, 7); c.fill();
  truck(c, { load, lights: !o.city });
}
