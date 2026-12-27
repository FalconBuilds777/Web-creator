// Everything here is drawn side-on, facing right. y = 0 is the ground, up is negative.
export const C = { ink: '#251e5c', dark: '#19143f', orange: '#ff6a2b', deep: '#d9481a', cream: '#fff7e0', glass: '#c4f1ea', steel: '#c9c5ee', mint: '#8fe0d0' };

const shape = (c, d, fill) => { c.fillStyle = fill; c.fill(new Path2D(d)); };
const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const line = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };

export function wheel(c, x, y, r, a, hub = C.cream) {
  c.save(); c.translate(x, y);
  c.fillStyle = C.dark; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.fillStyle = hub; c.beginPath(); c.arc(0, 0, r * .55, 0, 7); c.fill();
  c.rotate(a); c.fillStyle = C.dark;
  for (let i = 0; i < 5; i++) { c.rotate(Math.PI * .4); c.beginPath(); c.arc(r * .33, 0, r * .1, 0, 7); c.fill(); }
  c.restore();
}

// wb is the distance between the axles. Cargo without wheels has wb 0 and is lowered from above.
export const LOADS = [
  { id: 'car', label: 'Car', say: 'a car', wb: 94, box: [-30, 158, 62], rest: 62, draw(c, a) {
    shape(c, 'M-27-14Q-30-34-20-37L2-40L22-58Q26-61 33-61L64-61Q71-61 76-56L93-40L116-35Q126-32 126-20L125-13Q124-9 118-9L-20-9Q-26-9-27-14Z', '#23a9a1');
    shape(c, 'M-27-20L126-20L125-13Q124-9 118-9L-20-9Q-26-9-27-14Z', '#17867f');
    shape(c, 'M12-41L27-54Q29-56 33-56L44-56L44-41ZM50-41L50-56L63-56Q68-56 72-52L84-41Z', C.glass);
    box(c, 118, -32, 7, 8, 3, '#ffe27a'); box(c, -27, -33, 6, 9, 3, C.orange); box(c, 53, -35, 11, 3, 1.5, '#0f6660');
    wheel(c, 0, -13, 13, a); wheel(c, 94, -13, 13, a); } },
  { id: 'pickup', label: 'Pickup', say: 'a pickup truck', wb: 106, box: [-38, 180, 74], rest: 50, draw(c, a) {
    shape(c, 'M-36-18L-36-44L34-44L34-68Q34-73 40-73L68-73Q75-73 79-67L92-46L128-41Q137-39 137-29L137-18Q137-14 132-14L-31-14Q-36-14-36-18Z', '#ffc83d');
    shape(c, 'M-36-26L137-26L137-18Q137-14 132-14L-31-14Q-36-14-36-18Z', '#e39d16');
    shape(c, 'M42-46L42-65Q42-67 45-67L55-67L55-46ZM60-46L60-67L67-67Q71-67 74-62L83-46Z', C.glass);
    box(c, -36, -47, 71, 5, 2, '#b87706'); box(c, 129, -38, 8, 9, 3, C.cream); box(c, -36, -40, 5, 11, 2, C.deep); box(c, 63, -40, 11, 3, 1.5, '#8f5c05');
    wheel(c, 0, -16, 16, a); wheel(c, 106, -16, 16, a); } },
  { id: 'tractor', label: 'Tractor', say: 'a tractor', wb: 82, box: [-36, 146, 98], rest: 72, draw(c, a) {
    line(c, [[70, -52], [70, -82]], 5, C.ink);
    shape(c, 'M-10-94L46-94Q50-94 50-89L-14-89Q-14-94-10-94Z', '#a62f5a');
    shape(c, 'M-6-90L-10-44L40-44L44-90Z', C.glass); line(c, [[-6, -90], [-10, -44]], 4, '#a62f5a'); line(c, [[44, -90], [40, -44]], 4, '#a62f5a');
    shape(c, 'M34-22L34-56L94-52Q104-50 104-40L104-24Q104-20 98-20L34-20Z', '#e04f7c'); box(c, 56, -46, 32, 4, 2, '#a62f5a'); box(c, 56, -38, 32, 4, 2, '#a62f5a');
    shape(c, 'M-32-40Q-22-66 8-62Q32-58 36-36L36-20L0-20Z', '#e04f7c');
    wheel(c, 0, -29, 29, a * .5, '#ffd45e'); wheel(c, 82, -15, 15, a, '#ffd45e'); } },
  { id: 'sled', label: 'Snowmobile', say: 'a snowmobile', wb: 90, box: [-36, 158, 60], rest: 66, draw(c, a) {
    c.fillStyle = C.dark; c.beginPath(); c.roundRect(-32, -21, 84, 21, 10.5); c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = C.steel; c.beginPath(); c.arc(-20 + i * 20, -10.5, 5.5, 0, 7); c.fill(); }
    line(c, [[62, -3], [108, -3], [119, -13]], 6, C.ink); line(c, [[84, -26], [88, -4]], 5, C.steel);
    shape(c, 'M-32-22L-28-34L34-36L46-22Z', C.ink);
    shape(c, 'M24-20L38-40L62-48L102-34Q114-28 112-18Z', '#7c63f2'); shape(c, 'M52-20L68-38L104-32Q113-27 112-18Z', '#5a41cf');
    shape(c, 'M58-46L66-62L74-61L76-42Z', C.glass); line(c, [[54, -44], [46, -57], [38, -56]], 4, C.ink); box(c, 98, -31, 10, 6, 3, '#ffe27a'); } },
  { id: 'lumber', label: 'Lumber', say: 'some lumber', wb: 0, long: true, box: [-88, 176, 58], rest: 108, draw(c) {
    for (const x of [-62, 0, 54]) box(c, x, -6, 9, 6, 1, '#8a5320');
    for (let j = 0; j < 4; j++) { box(c, -86 + (j % 2) * 5, -17 - j * 11, 170 - (j % 3) * 7, 10, 1.5, ['#eeb765', '#f8cd86', '#e5a74e', '#f4c274'][j]); line(c, [[-70 + j * 22, -12 - j * 11], [-28 + j * 26, -12 - j * 11]], 1.4, '#b97a2b'); } } },
  { id: 'pipe', label: 'Pipe', say: 'some pipe', wb: 0, long: true, box: [-92, 184, 60], rest: 108, draw(c) {
    const p = (y, x, w) => { box(c, x, y - 16, w, 16, 3, '#5bb7e8'); box(c, x, y - 13, w, 3.5, 1.7, '#b6e4fa'); box(c, x + w - 5, y - 17, 8, 18, 3, '#2c86ba'); };
    p(0, -88, 172); p(-16, -82, 166); p(-32, -86, 162); } }
];

export const D = { rear: -205, front: 8, top: -50, slide: 112, pivot: -182 };
const ANG = Math.asin(44 / (D.slide + D.pivot - D.rear)); // steep enough for the tail to reach the road

// Point on the deck, u = distance from its tail, h = height above it. k = 0 level, 1 on the ground.
export function onDeck(u, k, h = 0) {
  const a = ANG * k, x = D.rear - D.slide * k + u - D.pivot, y = -h;
  return [D.pivot + x * Math.cos(a) + y * Math.sin(a), D.top - x * Math.sin(a) + y * Math.cos(a), -a];
}
const path = (u, k) => u >= 0 ? onDeck(u, k) : [onDeck(0, k)[0] + u, 0];

export function truck(c, o) {
  const { k, a, lights, load, u, straps, drop, winch, beacon = 0 } = o;
  if (lights) { const g = c.createLinearGradient(136, 0, 330, 0); g.addColorStop(0, 'rgba(255,236,150,.75)'); g.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(136, -58); c.lineTo(330, -88); c.lineTo(330, 4); c.lineTo(136, -46); c.fill(); }
  // frame
  box(c, -186, -40, 300, 11, 3, C.dark); box(c, -52, -36, 56, 20, 4, C.steel); box(c, -52, -28, 56, 4, 0, '#9f99d4');
  // deck
  c.save(); const [px, py, ang] = onDeck(0, k); c.translate(px, py); c.rotate(ang);
  const L = D.front - D.rear;
  shape(c, `M0 0L${L} 0L${L} 9L16 9Z`, C.ink); box(c, 2, 1.5, L - 4, 2.6, 1, C.orange);
  box(c, L - 6, -44, 6, 46, 2, C.ink); box(c, L - 18, -9, 13, 9, 3, C.steel);
  for (let i = 0; i < 6; i++) box(c, 34 + i * 28, 6, 5, 4, 1, '#ffd45e');
  c.restore();
  // load
  if (load) {
    if (load.wb) {
      const [x1, y1] = path(u, k), [x2, y2] = path(u + load.wb, k);
      if (winch) { const w = onDeck(L - 14, k, 5), f = Math.atan2(y2 - y1, x2 - x1); line(c, [w, [x2 + 26 * Math.cos(f) + 14 * Math.sin(f), y2 + 26 * Math.sin(f) - 14 * Math.cos(f)]], 2, C.dark); }
      c.save(); c.translate(x1, y1); c.rotate(Math.atan2(y2 - y1, x2 - x1)); load.draw(c, u / 13);
      c.restore();
    } else {
      const [x, y] = onDeck(load.rest, 0); c.save(); c.translate(x, y - drop); c.globalAlpha = Math.min(1, (130 - drop) / 12 + .02); load.draw(c);
      if (drop > .5) { line(c, [[-56, -48], [0, -92], [56, -48]], 2.5, C.dark); const f = c.createLinearGradient(0, -92, 0, -190); f.addColorStop(0, C.dark); f.addColorStop(1, 'rgba(25,20,63,0)'); line(c, [[0, -92], [0, -190]], 2.5, f); c.strokeStyle = C.orange; c.lineWidth = 5; c.beginPath(); c.arc(0, -90, 7, 0, 7); c.stroke(); }
      c.restore();
    }
    if (straps > 0) {
      const at = load.wb ? [load.rest - 1, load.rest + load.wb] : [load.rest - 50, load.rest + 46], hgt = load.wb ? 25 : 49, half = load.wb ? 17 : 13;
      at.forEach((s, i) => { const n = Math.min(1, straps * 2 - i * .6); if (n <= 0) return;
        const h = (i === 0 && load.id === 'tractor' ? 58 : i === 0 && load.id === 'sled' ? 34 : hgt) * n, w = half + (h > 50 ? 12 : 0);
        line(c, [onDeck(s - w, k), onDeck(s - w * .5, k, h), onDeck(s + w * .5, k, h), onDeck(s + w, k)], 4, C.orange); });
    }
  }
  // cab
  box(c, 12, -138, 6, 100, 3, C.steel); box(c, 10, -90, 10, 34, 3, '#9f99d4');
  shape(c, 'M22-32L22-116Q22-126 32-126L70-126Q80-126 85-116L97-83L130-77Q141-75 142-62L143-32Z', C.orange);
  shape(c, 'M22-50L142.5-50L143-32L22-32Z', C.deep);
  shape(c, 'M34-83L34-109Q34-116 41-116L66-116Q74-116 77-109L87-83Z', C.glass);
  // driver
  c.fillStyle = '#b9764c'; c.beginPath(); c.arc(56, -95, 8.5, 0, 7); c.fill(); shape(c, 'M43-83Q44-88 56-88Q67-88 69-83Z', C.ink); shape(c, 'M47-98Q48-107 56-107Q64-107 65-100L74-99L74-97L47-97Z', C.ink);
  line(c, [[30, -80], [30, -40]], 1.8, C.deep); line(c, [[88, -80], [84, -40]], 1.8, C.deep); box(c, 34, -72, 12, 3.6, 1.8, C.dark);
  box(c, 34, -133, 34, 7, 3.5, beacon ? '#fff3a8' : '#ffc83d');
  if (beacon) { const g = c.createRadialGradient(51, -130, 2, 51, -130, 60); g.addColorStop(0, `rgba(255,214,80,${.6 * beacon})`); g.addColorStop(1, 'rgba(255,214,80,0)'); c.fillStyle = g; c.fillRect(-10, -190, 122, 120); }
  box(c, 133, -60, 9, 13, 3, '#ffe27a'); box(c, 122, -36, 27, 12, 4, C.steel); line(c, [[104, -68], [124, -64]], 3, C.deep);
  c.fillStyle = C.dark; c.beginPath(); c.arc(100, -20, 25, Math.PI, 0); c.fill();
  // wheels
  for (const x of [-156, -110, 100]) wheel(c, x, -20, 20, a);
}
