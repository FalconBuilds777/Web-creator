// A slice of lawn beside a ruler. No cut takes more than a third.
const GOAL = 3, TOP = 13;
export const cutsFor = h => { const c = []; while (h > GOAL + .01) { h = Math.max(GOAL, h * 2 / 3); c.push(h); } return c; };

export function makeHeight(cv, input, { still, show }) {
  const x = cv.getContext('2d'); let w, h, blades = [], bits = [], shown = +input.value, limit = 99, raf = 0, timer = 0, vis = false, t0 = 0;
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const base = () => h - 34, px = i => base() - i * (base() - 8) / TOP;
  function size() {
    const d = Math.min(2, devicePixelRatio); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); s = 7;
    blades = Array.from({ length: Math.round(w / 2.1) }, () => ({ x: 46 + rnd() * (w - 46), k: .86 + rnd() * .16, l: rnd() * 2 - 1, w: 2.4 + rnd() * 3.4, c: Math.floor(rnd() * 5), p: rnd() * 6 })).sort((a, b) => a.c - b.c); wake();
  }
  const COL = ['#0f5a26', '#1c7a2c', '#3d9c2b', '#68ba2e', '#97d63f'];
  function draw(t) {
    x.clearRect(0, 0, w, h); const want = +input.value, sway = still ? 0 : t / 1000;
    for (const b of blades) {
      const full = shown * b.k, cut = Math.min(full, limit), y0 = base() + 4, y1 = px(cut), len = y0 - y1, bend = b.l * len * .16 + Math.sin(sway * 1.4 + b.p + b.x * .012) * len * .045, blunt = cut < full - .01;
      x.fillStyle = COL[b.c]; x.beginPath(); x.moveTo(b.x - b.w / 2, y0); x.quadraticCurveTo(b.x - b.w / 2, y0 - len * .5, b.x + bend - (blunt ? b.w * .32 : 0), y1); if (blunt) x.lineTo(b.x + bend + b.w * .32, y1); x.quadraticCurveTo(b.x + b.w / 2, y0 - len * .5, b.x + b.w / 2, y0); x.fill();
    }
    x.fillStyle = '#5b3423'; x.beginPath(); x.moveTo(0, h); x.lineTo(0, base() + 4); for (let i = 0; i <= w; i += 14) x.lineTo(i, base() + 3 + Math.sin(i * .7) * 2); x.lineTo(w, base() + 3); x.lineTo(w, h); x.fill();
    // ruler
    x.fillStyle = '#0d3a1c'; x.font = '650 15px Atkinson,system-ui,sans-serif'; x.textBaseline = 'middle';
    for (let i = 0; i <= 12; i++) { x.fillRect(0, px(i) - 1, i % 3 ? 9 : 17, 2); if (i % 3 === 0 && i) x.fillText(i, 22, px(i)); }
    const cuts = cutsFor(want); x.font = '750 14px Atkinson,system-ui,sans-serif';
    cuts.forEach((c, i) => { if (c > limit - .01) return; const y = px(c); x.strokeStyle = '#ff5b3e'; x.lineWidth = 3; x.setLineDash([12, 7]); x.beginPath(); x.moveTo(46, y); x.lineTo(w, y); x.stroke(); x.setLineDash([]); const l = `Cut ${i + 1}`, tw = x.measureText(l).width + 18; x.fillStyle = '#ff5b3e'; x.beginPath(); x.roundRect(w - tw, y - 10, tw, 20, 6); x.fill(); x.fillStyle = '#2a0903'; x.fillText(l, w - tw + 9, y + 1); });
    for (const b of bits) { x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.fillStyle = b.c; x.fillRect(-1.6, -b.l / 2, 3.2, b.l); x.restore(); }
  }
  function frame(t) {
    raf = 0; const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; const want = +input.value; shown = still || limit < 90 ? want : shown + (want - shown) * (1 - Math.exp(-dt * 12));
    bits = bits.filter(b => { b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.q * dt; return b.y < base(); }); draw(t); if (vis && !still || bits.length || Math.abs(want - shown) > .01) wake();
  }
  const wake = () => { raf ||= requestAnimationFrame(frame); };
  function to(c) {
    const from = Math.min(shown, limit); limit = c; if (!still) for (const b of blades) if (b.x % 3 < 1.6) { const top = Math.min(shown * b.k, from); if (top > c) bits.push({ x: b.x, y: (px(top) + px(c)) / 2, l: Math.min(46, px(c) - px(top)), r: b.l * .4, q: b.l * 9, vx: 70 + b.l * 90, vy: -150 - rnd() * 130, c: COL[b.c] }); } wake();
  }
  const change = () => { clearInterval(timer); if (limit < 90) { shown = Math.min(shown, limit); limit = 99; } show(+input.value, cutsFor(+input.value)); wake(); };
  input.addEventListener('input', change);
  const drag = e => { const b = cv.getBoundingClientRect(), v = (base() - (e.clientY - b.top)) / ((base() - 8) / TOP); input.value = v; change(); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); cv.on = 1; drag(e); }); cv.addEventListener('pointermove', e => cv.on && drag(e)); cv.addEventListener('pointerup', () => cv.on = 0); cv.addEventListener('pointercancel', () => cv.on = 0);
  new ResizeObserver(size).observe(cv); new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) wake(); }).observe(cv); change();
  return { cut() { clearInterval(timer); limit = 99; const c = cutsFor(+input.value); let i = 0; const go = () => { if (i < c.length) to(c[i++]); else clearInterval(timer); }; go(); timer = setInterval(go, 950); } };
}
