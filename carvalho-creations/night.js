// The memorial slate, lit only by a candle the visitor can move.
import { stone } from './pieces.js';
export function night(canvas, input) {
  const g = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion:reduce)').matches; let W, H, R, fx = null, sides, dim, seen = false, drag = false, want = null;
  const rock = stone(900, 680, 21, 122, .6), W0 = 900, H0 = 680;
  const edge = q => { q.beginPath(); for (let i = 0; i < 120; i++) { const t = i / 30, k = t | 0, f = t - k, n = (Math.sin(i * 12.9898) * 43758.5453 % 1) * (i % 5 ? 2 : 6), p = [[14 + f * 872, 14 + n], [886 + n, 14 + f * 652], [886 - f * 872, 666 + n], [14 + n, 666 - f * 652]][k]; q.lineTo(...p); } q.closePath(); };
  function carve() {
    // Two versions of the same slate, lit from the left and from the right. The candle blends them.
    const name = input.value.trim();
    sides = [-1, 1].map(s => {
      const c = Object.assign(document.createElement('canvas'), { width: W0, height: H0 }), q = c.getContext('2d'); q.save(); edge(q); q.clip(); q.drawImage(rock, 0, 0);
      q.globalCompositeOperation = 'soft-light'; q.globalAlpha = .7; q.drawImage(rock, s * 3, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
      q.textAlign = 'center'; q.textBaseline = 'middle';
      const cut = (f, text, y) => { q.font = f; let w = q.measureText(text).width; q.save(); q.translate(W0 / 2, y); if (w > 760) q.scale(760 / w, 760 / w); for (const [d, c] of [[s * 3, 'rgba(255,255,255,.55)'], [-s * 3, 'rgba(0,0,0,.6)'], [0, '#f1e6de']]) { q.fillStyle = c; q.fillText(text, d, d ? 2 : 0); } q.restore(); };
      cut('58px Oleo', 'In loving memory', name ? 200 : 300); if (name) cut('124px Oleo', name, 335);
      q.strokeStyle = '#f1e6de'; q.lineWidth = 5; q.lineCap = 'round'; const y = name ? 480 : 420; q.beginPath(); q.moveTo(250, y); q.quadraticCurveTo(380, y - 26, 450, y); q.quadraticCurveTo(520, y + 26, 650, y); q.stroke();
      for (const [x, a] of [[320, -1], [380, 1], [520, -1], [580, 1]]) { q.beginPath(); q.ellipse(x, y + a * 24 + (x < 450 ? -10 : 10), 25, 9, a * .5, 0, 7); q.stroke(); }
      q.restore(); q.save(); edge(q); q.strokeStyle = s < 0 ? 'rgba(255,240,225,.5)' : 'rgba(255,240,225,.32)'; q.lineWidth = 4; q.stroke(); q.restore(); return c;
    });
  }
  function size() { R = Math.min(devicePixelRatio, 2); W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * R; canvas.height = H * R; const wide = W > 860; dim = wide ? { cx: W * .69, w: Math.min(W * .48, H * .92) } : { cx: W / 2, w: Math.min(W - 40, 470) }; dim.h = dim.w * H0 / W0; dim.floor = H - (wide ? 90 : 46); fx = dim.cx - dim.w * .30; want = null; draw(0); }
  function draw(t) {
    g.setTransform(R, 0, 0, R, 0, 0); const { cx, w, h, floor } = dim, flick = still ? 0 : Math.sin(t / 90) * .5 + Math.sin(t / 47 + 1) * .3 + Math.sin(t / 310) * .8, tall = Math.min(104, w * .22), fy = floor + 14 - tall - 26;
    if (want != null) { fx += (want - fx) * .16; }
    g.fillStyle = '#33071c'; g.fillRect(0, 0, W, H); const reach = w * (1.02 + flick * .022);
    const gl = g.createRadialGradient(fx, fy, 0, fx, fy, reach * 1.15); gl.addColorStop(0, 'rgba(255,128,64,.5)'); gl.addColorStop(.45, 'rgba(214,58,70,.2)'); gl.addColorStop(1, 'rgba(120,20,60,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    const top = g.createLinearGradient(0, floor - 12, 0, H); top.addColorStop(0, '#5f1a33'); top.addColorStop(1, '#33071c'); g.fillStyle = top; g.fillRect(0, floor - 12, W, H); g.fillStyle = gl; g.fillRect(0, floor - 12, W, H);
    const x = cx - w / 2, y = floor - h, mix = Math.min(1, Math.max(0, (fx - x) / w));
    // Slate, multiplied by warm light that falls off from the flame.
    const l = draw.l ||= document.createElement('canvas'); l.width = W0; l.height = H0; const q = l.getContext('2d'); q.drawImage(sides[0], 0, 0); q.globalAlpha = mix; q.drawImage(sides[1], 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-atop';
    const k = W0 / w, ix = (fx - x) * k, iy = (fy - y) * k; q.globalCompositeOperation = 'multiply'; const m = q.createRadialGradient(ix, iy, 0, ix, iy, reach * k); m.addColorStop(0, '#fff6ea'); m.addColorStop(.28, '#f0cdb6'); m.addColorStop(.62, '#8d6a80'); m.addColorStop(1, '#40283f'); q.fillStyle = m; q.fillRect(0, 0, W0, H0);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(sides[0], 0, 0); q.globalCompositeOperation = 'source-over';
    const sh = (cx - fx) * .12; g.fillStyle = 'rgba(20,0,10,.45)'; g.beginPath(); g.moveTo(x + 4, floor - 2); g.lineTo(x + w - 4, floor - 2); g.lineTo(x + w + sh + 20, floor + 26); g.lineTo(x + sh - 20, floor + 26); g.fill(); g.drawImage(l, x, y, w, h);
    // Candle.
    const cw = tall * .36, cy = floor + 14, wax = g.createLinearGradient(0, cy - tall, 0, cy); wax.addColorStop(0, '#ffd9a0'); wax.addColorStop(.35, '#ffd3cf'); wax.addColorStop(1, '#c9758f');
    g.fillStyle = 'rgba(20,0,10,.5)'; g.beginPath(); g.ellipse(fx, cy, cw * .9, cw * .2, 0, 0, 7); g.fill();
    g.fillStyle = wax; g.beginPath(); g.moveTo(fx - cw / 2, cy - tall); g.lineTo(fx - cw / 2, cy); g.ellipse(fx, cy, cw / 2, cw * .13, 0, Math.PI, 0, true); g.lineTo(fx + cw / 2, cy - tall); g.fill(); g.fillStyle = '#ffeec9'; g.beginPath(); g.ellipse(fx, cy - tall, cw / 2, cw * .13, 0, 0, 7); g.fill();
    g.strokeStyle = '#4a1a20'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(fx, cy - tall); g.lineTo(fx, cy - tall - 11); g.stroke();
    const lean = flick * 1.6 - (want != null ? (want - fx) * .25 : 0), by = cy - tall - 6; const flame = (s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(fx, by); g.bezierCurveTo(fx - 13 * s, by - 8 * s, fx - 8 * s + lean, by - 26 * s, fx + lean * 1.8, by - (46 + flick * 2) * s); g.bezierCurveTo(fx + 8 * s + lean, by - 26 * s, fx + 13 * s, by - 8 * s, fx, by); g.fill(); };
    const halo = g.createRadialGradient(fx, by - 20, 0, fx, by - 20, 70); halo.addColorStop(0, 'rgba(255,214,130,.75)'); halo.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = halo; g.fillRect(fx - 80, by - 100, 160, 160); flame(1, '#ffa62b'); flame(.68, '#fff3c4');
  }
  const to = e => { const x = e.clientX - canvas.getBoundingClientRect().left; want = Math.min(dim.cx + dim.w * .56, Math.max(dim.cx - dim.w * .56, x)); if (still) { fx = want; draw(0); } };
  canvas.addEventListener('pointerdown', e => { drag = true; to(e); canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => drag && to(e)); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drag = false; });
  input.addEventListener('input', () => { carve(); if (still) draw(0); });
  const loop = t => { if (seen && !document.hidden) draw(t); requestAnimationFrame(loop); };
  document.fonts.load('40px Oleo').then(() => { carve(); size(); new ResizeObserver(size).observe(canvas); new IntersectionObserver(l => { seen = l[0].isIntersecting; }).observe(canvas); if (!still) requestAnimationFrame(loop); });
}
