// Floor materials, drawn once on small canvases. Used by the room, the layer stack and the room plan.
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const make = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };

export const plank = seed => make(768, 128, (g, w, h) => {
  const r = rnd(seed * 7919 + 11), l = 63 + r() * 11, hue = 31 + r() * 5;
  g.fillStyle = `hsl(${hue} 56% ${l}%)`; g.fillRect(0, 0, w, h);
  const knot = r() > .45 ? { x: 120 + r() * 520, y: 30 + r() * 68, s: 10 + r() * 14 } : null, sway = r() * 6;
  for (let i = 0; i < 58; i++) {
    const y0 = r() * h, a = .05 + r() * .17;
    g.strokeStyle = `hsla(${hue - 7} 55% ${l - 27}% / ${a})`; g.lineWidth = .6 + r() * 2.2; g.beginPath();
    for (let x = 0; x <= w; x += 12) {
      let y = y0 + Math.sin(x * .007 + sway + y0 * .02) * 7;
      if (knot) { const d = (x - knot.x) / (knot.s * 3), k = Math.exp(-d * d); y += Math.sign(y - knot.y || 1) * k * knot.s * Math.exp(-Math.abs(y - knot.y) / 26); }
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
  }
  if (knot) for (let i = 4; i > 0; i--) { g.fillStyle = `hsla(${hue - 9} 52% ${l - 34}% / ${.16 + (4 - i) * .13})`; g.beginPath(); g.ellipse(knot.x, knot.y, knot.s * i * .3, knot.s * i * .19, .1, 0, 7); g.fill(); }
  g.strokeStyle = `hsla(${hue - 8} 50% 24% / .55)`; g.lineWidth = 4; g.strokeRect(0, 0, w, h);
});

export const tile = seed => make(320, 320, (g, w, h) => {
  const r = rnd(seed * 5077 + 3), l = 80 + r() * 7;
  g.fillStyle = `hsl(212 16% ${l}%)`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s = 40 + r() * 110, q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `hsla(${r() > .5 ? 218 : 30} 18% ${r() > .5 ? 94 : 66}% / .22)`); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  for (let i = 0; i < 4; i++) { let x = r() * w, y = 0, t = r() - .5; g.strokeStyle = `hsla(220 20% 48% / ${.16 + r() * .2})`; g.lineWidth = .8 + r() * 2; g.beginPath(); g.moveTo(x, y); while (y < h) { x += t * 26 + (r() - .5) * 26; y += 14; g.lineTo(x, y); } g.stroke(); }
  g.strokeStyle = '#8d95a5'; g.lineWidth = 7; g.strokeRect(0, 0, w, h);
});

export const rubber = () => make(512, 512, (g, w, h) => {
  const r = rnd(77); g.fillStyle = '#34353f'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5200; i++) { g.fillStyle = `hsla(235 8% ${14 + r() * 24}% / .7)`; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3); }
  for (let i = 0; i < 620; i++) { g.fillStyle = ['#6fd8bb', '#e9e4da', '#6fd8bb', '#8f93b8'][i % 4]; const x = r() * w, y = r() * h, s = 1.5 + r() * 3; g.beginPath(); g.moveTo(x - s, y); g.lineTo(x, y - s * r() - 1); g.lineTo(x + s, y + s * .4); g.lineTo(x + s * .2, y + s); g.fill(); }
});

export const plywood = () => make(1024, 512, (g, w, h) => {
  const r = rnd(41); g.fillStyle = '#d9b483'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { const y = r() * h; g.strokeStyle = `hsla(26 45% 38% / ${.05 + r() * .13})`; g.lineWidth = 1 + r() * 4; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .006 + i) * 16 + Math.sin(x * .019 + i * 2) * 5); g.stroke(); }
  g.strokeStyle = '#8b6238'; g.lineWidth = 5; g.strokeRect(0, 0, w, h);
  g.fillStyle = '#7d5a37'; for (let x = 16; x < w; x += 124) for (const y of [16, h - 16]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
});

export const plyEdge = () => make(256, 64, (g, w, h) => { ['#e2bd8b', '#b98a55', '#deb682', '#ad7f4c', '#dcb37e'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * h / 5, w, h / 5 + 1); }); });

export const mat = () => make(256, 256, (g, w, h) => {
  const r = rnd(9); g.fillStyle = '#2fb893'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1300; i++) { g.fillStyle = r() > .5 ? '#1f9676' : '#62d8b7'; g.beginPath(); g.arc(r() * w, r() * h, .8 + r() * 2.600, 0, 7); g.fill(); }
});

export const slab = () => make(512, 512, (g, w, h) => {
  const r = rnd(23); g.fillStyle = '#a9a7b4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `hsla(245 8% ${50 + r() * 34}% / .5)`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3); }
});
