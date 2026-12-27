const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const trail = e => { const c = e.getCoalescedEvents?.(); return c?.length ? c : [e]; };
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- the truck ---------- */
const W = 800, H = 700, GX = 40, GY = 35;
const rig = $('rig'), dirt = $('dirt'), dc = dirt.getContext('2d');
const fx = $('fx'), fc = fx.getContext('2d'), bay = $('bay');
dirt.width = W; dirt.height = H;
let cells = null, total = 0, done = false, auto = 0, fxBox;
const lit = { lampL: false, lampR: false, glass: false };

// WASH ME, one stroke per line, as a finger would write it
const LETTERS = [
  [[0,0],[9,44],[19,14],[29,44],[39,0]], [[46,45],[60,0],[74,45]], [[51,29],[69,28]],
  [[104,6],[92,-1],[83,9],[90,20],[102,26],[103,39],[91,46],[80,39]], [[115,0],[114,45]], [[140,0],[141,45]], [[115,23],[140,22]],
  [[176,45],[179,0],[194,30],[209,0],[214,45]], [[250,0],[226,1],[227,45],[252,44]], [[227,22],[246,21]]
];

const silhouette = new Promise(ok => {
  const s = $('car').cloneNode(true);
  s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', W); s.setAttribute('height', H);
  const im = new Image();
  im.onload = () => ok(im);
  im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
});

async function muddy() {
  const shape = await silhouette;
  done = false; auto = 0;
  for (const k in lit) lit[k] = false;
  $('lampL').className = 'lamp l'; $('lampR').className = 'lamp r';
  $('car').querySelector('.wipe').classList.remove('go');
  document.querySelector('.shine').classList.remove('go');
  dc.globalCompositeOperation = 'source-over';
  dc.clearRect(0, 0, W, H);
  // road film: pale salt on top, brown slush below
  const g = dc.createLinearGradient(0, 60, 0, 690);
  g.addColorStop(0, 'rgba(200,192,178,.6)'); g.addColorStop(.42, 'rgba(178,163,142,.74)');
  g.addColorStop(.7, 'rgba(134,113,90,.9)'); g.addColorStop(1, 'rgba(92,73,55,.97)');
  dc.fillStyle = g; dc.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) {           // cloudy patches
    const x = rnd(40, 760), y = rnd(50, 690), r = rnd(20, 80), p = dc.createRadialGradient(x, y, 0, x, y, r);
    const c = Math.random() < .5 ? '232,226,214' : '92,74,56';
    p.addColorStop(0, `rgba(${c},.13)`); p.addColorStop(1, `rgba(${c},0)`);
    dc.fillStyle = p; dc.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 90; i++) {            // dried runs
    const x = rnd(60, 740), y = rnd(80, 560), h = rnd(30, 130);
    const p = dc.createLinearGradient(0, y, 0, y + h);
    p.addColorStop(0, 'rgba(240,235,225,0)'); p.addColorStop(1, 'rgba(240,235,225,.3)');
    dc.fillStyle = p; dc.fillRect(x, y, rnd(1.5, 5), h);
  }
  for (let i = 0; i < 2600; i++) {          // slush spatter, thicker near the wheels
    const y = 690 - Math.pow(Math.random(), 1.7) * 560, r = rnd(.5, 2.4) + (Math.random() < .025 ? rnd(2, 6) : 0);
    dc.fillStyle = `rgba(${Math.random() < .75 ? '70,54,40' : '236,232,224'},${rnd(.35, .85)})`;
    dc.beginPath(); dc.ellipse(rnd(50, 750), y, r, r * rnd(.8, 1.6), 0, 0, 7); dc.fill();
  }
  dc.globalCompositeOperation = 'destination-out';
  dc.lineCap = dc.lineJoin = 'round'; dc.lineWidth = 11; dc.strokeStyle = 'rgba(0,0,0,.93)';
  for (const l of LETTERS) {
    dc.beginPath();
    l.forEach(([x, y], i) => dc[i ? 'lineTo' : 'moveTo'](270 + x * 1.03, 166 + y * 1.35 - x * .04));
    dc.stroke();
  }
  dc.globalCompositeOperation = 'destination-in';
  dc.drawImage(shape, 0, 0, W, H);
  // coarse grid used to know how clean the truck is
  const t = document.createElement('canvas'); t.width = GX; t.height = GY;
  const tc = t.getContext('2d'); tc.drawImage(shape, 0, 0, GX, GY);
  const a = tc.getImageData(0, 0, GX, GY).data;
  cells = new Uint8Array(GX * GY); total = 0;
  for (let i = 0; i < cells.length; i++) if (a[i * 4 + 3] > 200) { cells[i] = 1; total++; }
  say(false);
}

function say(clean) {
  $('h1').textContent = clean ? 'There it is.' : 'Go on, wash it.';
  $('sub').textContent = clean ? 'Now picture your own car like this.' : 'Rub the truck clean. Then let Vince Auto Care do yours.';
  $('auto').textContent = clean ? 'Get it dirty again' : 'Wash it for me';
}

function share(x0, y0, x1, y1) {           // how much of an area is still dirty
  let n = 0, d = 0;
  for (let y = Math.floor(y0 / 20); y < y1 / 20; y++) for (let x = Math.floor(x0 / 20); x < x1 / 20; x++) { n++; d += cells[y * GX + x]; }
  return d / n;
}

function wash(x, y, r) {
  dc.globalCompositeOperation = 'destination-out';
  const p = dc.createRadialGradient(x, y, r * .35, x, y, r);
  p.addColorStop(0, 'rgba(0,0,0,.95)'); p.addColorStop(.6, 'rgba(0,0,0,.6)'); p.addColorStop(1, 'rgba(0,0,0,0)');
  dc.fillStyle = p; dc.fillRect(x - r, y - r, r * 2, r * 2);
  const k = r * .72;
  for (let cy = Math.max(0, Math.floor((y - k) / 20)); cy < Math.min(GY, (y + k) / 20); cy++)
    for (let cx = Math.max(0, Math.floor((x - k) / 20)); cx < Math.min(GX, (x + k) / 20); cx++)
      if (Math.hypot(cx * 20 + 10 - x, cy * 20 + 10 - y) < k) cells[cy * GX + cx] = 0;
}

function check() {
  if (!cells || done) return;
  if (!lit.lampL && share(160, 390, 270, 490) < .12) { lit.lampL = true; $('lampL').classList.add('on'); }
  if (!lit.lampR && share(530, 390, 640, 490) < .12) { lit.lampR = true; $('lampR').classList.add('on'); }
  if (!lit.glass && share(230, 120, 570, 260) < .12) { lit.glass = true; $('car').querySelector('.wipe').classList.add('go'); }
  let left = 0; for (const c of cells) left += c;
  if (left / total < .13) finish();
}

function finish() {
  done = true; auto = 0;
  let n = 0;
  (function fade() {
    dc.globalCompositeOperation = 'destination-out'; dc.fillStyle = 'rgba(0,0,0,.2)'; dc.fillRect(0, 0, W, H);
    if (++n < 24) requestAnimationFrame(fade); else dc.clearRect(0, 0, W, H);
  })();
  for (const l of ['lampL', 'lampR']) $(l).classList.add('on', 'flash');
  document.querySelector('.shine').classList.add('go');
  if (!calm) for (let i = 0; i < 34; i++) bubble(rnd(80, 720), rnd(120, 600));
  say(true);
}

/* water, drips and bubbles */
let bits = [], running = false, box = rig.getBoundingClientRect();
function sizeFx() {
  const d = Math.min(devicePixelRatio || 1, 2);
  fx.width = bay.clientWidth * d; fx.height = bay.clientHeight * d; fc.setTransform(d, 0, 0, d, 0, 0);
  measure();
}
function measure() { box = rig.getBoundingClientRect(); fxBox = bay.getBoundingClientRect(); }
const scale = () => box.width / W;
const onBay = (x, y) => [box.left - fxBox.left + x * scale(), box.top - fxBox.top + y * scale()];
function bubble(x, y) {
  const [a, b] = onBay(x, y);
  bits.push({ t: 'b', x: a, y: b, vx: rnd(-.5, .5), vy: rnd(-1.9, -.5), r: rnd(4, 17), life: rnd(60, 150), s: rnd(0, 6) }); start();
}
function splash(x, y, dirty) {
  if (calm) return;
  const [a, b] = onBay(x, y), s = Math.max(.55, scale());
  for (let i = 0; i < 7 && bits.length < 420; i++) {
    const q = rnd(0, 6.283), v = rnd(1.5, 6.5) * s;
    bits.push({ t: 'w', x: a, y: b, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 1.5, r: rnd(1, 3.4) * s + .4, life: rnd(16, 34) });
  }
  if (dirty) bits.push({ t: 'd', x: a + rnd(-26, 26) * s, y: b + 20 * s, vx: 0, vy: rnd(1, 3.4), r: rnd(1.5, 4) * s + .5, life: rnd(26, 60) });
  if (Math.random() < .22) bubble(x + rnd(-30, 30), y);
  start();
}
function start() { if (!running) { running = true; requestAnimationFrame(draw); } }
function draw() {
  fc.clearRect(0, 0, fx.width, fx.height);
  bits = bits.filter(p => p.life-- > 0);
  for (const p of bits) {
    p.x += p.vx; p.y += p.vy;
    if (p.t === 'w') {
      p.vy += .32; fc.fillStyle = `rgba(255,255,255,${Math.min(.95, p.life / 16)})`;
      fc.beginPath(); fc.arc(p.x, p.y, p.r, 0, 7); fc.fill();
    } else if (p.t === 'd') {
      p.vy += .06; const g = Math.min(.6, p.life / 40); fc.strokeStyle = `rgba(112,92,70,${g})`; fc.lineCap = 'round'; fc.lineWidth = p.r;
      fc.beginPath(); fc.moveTo(p.x, p.y - p.vy * 6); fc.lineTo(p.x, p.y); fc.stroke();
    } else {
      p.x += Math.sin(p.life / 14 + p.s) * .5; const al = Math.min(1, p.life / 20);
      fc.fillStyle = `rgba(255,255,255,${.28 * al})`; fc.strokeStyle = `rgba(255,255,255,${.95 * al})`; fc.lineWidth = 1.4;
      fc.beginPath(); fc.arc(p.x, p.y, p.r, 0, 7); fc.fill(); fc.stroke();
      fc.fillStyle = `rgba(255,255,255,${al})`; fc.beginPath(); fc.arc(p.x - p.r * .35, p.y - p.r * .4, p.r * .18, 0, 7); fc.fill();
    }
  }
  if (bits.length) requestAnimationFrame(draw); else { running = false; fc.clearRect(0, 0, fx.width, fx.height); }
}

let last = null;
function stroke(x, y) {
  if (!cells) return;
  const r = 74 + Math.max(0, 560 - box.width) * .09;
  const from = last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 22));
  for (let i = 1; i <= n; i++) {
    const a = from[0] + (x - from[0]) * i / n, b = from[1] + (y - from[1]) * i / n;
    const c = cells[Math.floor(b / 20) * GX + Math.floor(a / 20)];
    if (!done) wash(a, b, r);
    if (i % 2 || n < 3) splash(a, b, !done && c);
  }
  last = [x, y]; check();
}
const at = e => [(e.clientX - box.left) / scale(), (e.clientY - box.top) / scale()];
rig.addEventListener('pointerdown', e => { measure(); auto = 0; last = null; stroke(...at(e)); });
rig.addEventListener('pointermove', e => { measure(); auto = 0; for (const p of trail(e)) stroke(...at(p)); });
for (const t of ['pointerleave', 'pointerup', 'pointercancel']) rig.addEventListener(t, () => { last = null; });

$('auto').onclick = () => {
  if (done) return muddy();
  if (calm) return cells && finish();
  auto = 1; last = null; measure();
  const me = {}; auto = me; let t = 0;
  (function go() {
    if (auto !== me || done) return;
    t += .0042; measure();
    const row = t * 7.2;
    stroke(400 + Math.cos(row * Math.PI) * 350, 60 + t * 640);
    if (t < 1) requestAnimationFrame(go); else if (!done) finish();
  })();
};

/* ---------- the carpet ---------- */
const carpet = $('carpet'), rug = $('rug'), rc = rug.getContext('2d'), nozzle = $('nozzle');
let grains = [], finds = [], pats, rw = 0, rh = 0, rlast = null, begun = false, count0 = 0;

function pile(base, spread) {              // a tile of short carpet fibres
  const t = document.createElement('canvas'); t.width = t.height = 220; const c = t.getContext('2d');
  c.fillStyle = `rgb(${base})`; c.fillRect(0, 0, 220, 220);
  for (let i = 0; i < 9000; i++) {
    const v = rnd(-spread, spread), x = rnd(0, 220), y = rnd(0, 220);
    c.strokeStyle = `rgba(${base.map(b => Math.round(b + v)).join()},.8)`; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + rnd(-2, 2), y + rnd(2, 5)); c.stroke();
  }
  return rc.createPattern(t, 'repeat');
}

function layRug() {
  const d = Math.min(devicePixelRatio || 1, 1.5);
  rw = carpet.clientWidth; rh = carpet.clientHeight; rug.width = rw * d; rug.height = rh * d; rc.setTransform(d, 0, 0, d, 0, 0);
  pats = { flat: pile([31, 55, 88], 17), up: pile([50, 83, 125], 20), down: pile([21, 41, 70], 13) };
  rc.fillStyle = pats.flat; rc.fillRect(0, 0, rw, rh);
  const top = rw < 821 ? rh * .36 : rh * .4, small = rw < 821;
  // chalky tide marks left by melted slush
  for (let i = 0; i < (small ? 6 : 11); i++) {
    const x = rnd(0, rw), y = rnd(top + 40, rh - 40), r = rnd(50, small ? 100 : 170);
    for (let k = 0; k < 3; k++) {
      rc.beginPath();
      for (let a = 0; a <= 6.4; a += .3) { const q = r * (1 - k * .13) * (1 + .13 * Math.sin(a * 3 + i) + .07 * Math.sin(a * 5 + k)); rc[a ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q * .8); }
      rc.closePath(); rc.fillStyle = 'rgba(226,235,243,.07)'; rc.fill();
      rc.strokeStyle = `rgba(232,240,247,${.3 - k * .08})`; rc.lineWidth = rnd(2, 6); rc.stroke();
    }
  }
  const boots = small ? [[.3, .55], [.68, .72]] : [[.3, .66], [.42, .74], [.72, .64]];
  grains = [];
  const put = (x, y) => { if (x > 4 && x < rw - 4 && y > top && y < rh - 6) grains.push({ x, y, r: rnd(1.2, 3.6), a: rnd(0, 3), c: Math.random() < .8 ? '#edf3f8' : Math.random() < .5 ? '#b69a78' : '#c4d2de' }); };
  for (const [bx, by] of boots) for (let i = 0; i < 230; i++) { const q = rnd(0, 6.283), s = Math.sqrt(-2 * Math.log(Math.random() + 1e-6)); put(bx * rw + Math.cos(q) * s * rw * .07, by * rh + Math.sin(q) * s * rh * .075); }
  for (let i = 0; i < (small ? 260 : 620); i++) put(rnd(0, rw), rnd(top, rh));
  finds = [
    { k: 'coin', x: rw * boots[0][0], y: rh * boots[0][1], say: 'You found a dollar. Finders keepers.' },
    { k: 'fry', x: rw * (small ? .74 : .58), y: rh * (small ? .53 : .84), say: 'One french fry. We won’t ask how old.' },
    { k: 'tie', x: rw * boots.at(-1)[0], y: rh * boots.at(-1)[1], say: 'So that’s where the hair ties go.' }
  ];
  for (const f of finds) for (let i = 0; i < 95; i++) { const q = rnd(0, 6.283), s = Math.sqrt(Math.random()) * 34; put(f.x + Math.cos(q) * s, f.y + Math.sin(q) * s); }
  count0 = grains.length;
  sprites();
  rlast = null; begun = false; park();
}

// loose bits live on their own layer, so vacuuming only repaints what moves
const loose = document.createElement('canvas'), lc = loose.getContext('2d');
loose.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; loose.setAttribute('aria-hidden', 'true'); rug.after(loose);
function sprites() {
  const d = Math.min(devicePixelRatio || 1, 1.5);
  if (loose.width !== rug.width || loose.height !== rug.height) { loose.width = rug.width; loose.height = rug.height; }
  lc.setTransform(d, 0, 0, d, 0, 0); lc.clearRect(0, 0, rw, rh);
  for (const f of finds) thing(f);
  for (const g of grains) { lc.fillStyle = '#0a182b88'; lc.fillRect(g.x - g.r + 1, g.y - g.r + 2, g.r * 2, g.r * 2); lc.fillStyle = g.c; lc.save(); lc.translate(g.x, g.y); lc.rotate(g.a); lc.fillRect(-g.r, -g.r * .8, g.r * 2, g.r * 1.6); lc.restore(); }
}
function thing(f) {
  if (f.gone) return;
  lc.save(); lc.translate(f.x, f.y); lc.shadowColor = '#061222'; lc.shadowBlur = 8; lc.shadowOffsetY = 4;
  if (f.k === 'coin') {
    const g = lc.createLinearGradient(-18, -18, 18, 18); g.addColorStop(0, '#ffe9a0'); g.addColorStop(.5, '#e0a92f'); g.addColorStop(1, '#a8741a');
    lc.fillStyle = g; lc.beginPath(); for (let i = 0; i < 11; i++) lc.lineTo(Math.cos(i * .5712) * 21, Math.sin(i * .5712) * 21); lc.closePath(); lc.fill();
    lc.shadowColor = '#0000'; lc.strokeStyle = '#8c5f12'; lc.lineWidth = 1.5; lc.beginPath(); lc.arc(0, 0, 16, 0, 7); lc.stroke();
    lc.fillStyle = '#7a5210'; lc.font = '800 18px Unbounded,sans-serif'; lc.textAlign = 'center'; lc.fillText('$1', 0, 7);
  } else if (f.k === 'fry') {
    lc.rotate(.5); lc.fillStyle = '#e9b64c'; lc.beginPath(); lc.roundRect(-34, -5, 68, 11, 3); lc.fill(); lc.shadowColor = '#0000'; lc.fillStyle = '#f8d98a'; lc.fillRect(-31, -4, 62, 4);
  } else {
    lc.strokeStyle = '#ff8059'; lc.lineWidth = 6; lc.beginPath(); lc.ellipse(0, 0, 23, 15, .4, 0, 7); lc.stroke();
  }
  lc.restore();
}

function hold(x, y) { const w = nozzle.offsetWidth; nozzle.style.transform = `translate(${x - w / 2}px,${y - w * .68}px)`; }
function park() { const s = rw < 821; hold(rw * (s ? .5 : .55), rh * (s ? .86 : .56)); }
function suck(x, y) {
  const w = nozzle.offsetWidth * .92, h = w * .3;
  if (!rlast) { rlast = [x, y]; return hold(x, y); }
  const dx = x - rlast[0], dy = y - rlast[1], len = Math.hypot(dx, dy);
  if (len < 3) return;
  begun = true;
  // fibres lean the way the vacuum last went, which is what makes the stripes
  rc.fillStyle = (Math.abs(dx) > Math.abs(dy) ? dx > 0 : dy < 0) ? pats.up : pats.down;
  const n = Math.ceil(len / 6);
  for (let i = 0; i <= n; i++) rc.fillRect(rlast[0] + dx * i / n - w / 2, rlast[1] + dy * i / n - h / 2, w, h);
  const x0 = Math.min(x, rlast[0]) - w / 2, x1 = Math.max(x, rlast[0]) + w / 2, y0 = Math.min(y, rlast[1]) - h, y1 = Math.max(y, rlast[1]) + h;
  const inside = p => { if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return false; const t = Math.max(0, Math.min(1, ((p.x - rlast[0]) * dx + (p.y - rlast[1]) * dy) / (len * len))); return Math.abs(p.x - rlast[0] - dx * t) < w / 2 && Math.abs(p.y - rlast[1] - dy * t) < h; };
  const before = grains.length; grains = grains.filter(g => !inside(g));
  let found = null; for (const f of finds) if (!f.gone && inside(f)) { f.gone = true; found = f; }
  if (found) $('rugmsg').textContent = found.say;
  else if (before > count0 * .06 && grains.length <= count0 * .06) $('rugmsg').textContent = 'Fresh lines. Nobody step on it.';
  if (found || before !== grains.length) sprites();
  hold(x, y); rlast = [x, y];
}
const onRug = e => { const b = carpet.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
carpet.addEventListener('pointerdown', e => { rlast = null; suck(...onRug(e)); });
carpet.addEventListener('pointermove', e => { for (const p of trail(e)) suck(...onRug(p)); });
for (const t of ['pointerleave', 'pointerup', 'pointercancel']) carpet.addEventListener(t, () => { rlast = null; });

/* ---------- the message ---------- */
const opts = {
  car: { one: true, list: [['Car', 'car'], ['SUV', 'SUV'], ['Truck', 'truck'], ['Van', 'van']] },
  mess: { list: [['Salt stains', 'salt stains'], ['Pet hair', 'pet hair'], ['A spill', 'a spill'], ['A smell', 'a smell'], ['Dull paint', 'dull paint'], ['Kid crumbs', 'kid crumbs']] },
  when: { one: true, list: [['This week', 'this week'], ['This month', 'this month'], ['Before I sell it', 'before I sell it']] }
};
const pick = { car: [], mess: [], when: [] };
function write() {
  const m = pick.mess, list = m.length > 1 ? m.slice(0, -1).join(', ') + ' and ' + m.at(-1) : m[0];
  const text = `Hi! Can I get a price to clean my ${pick.car[0] || 'vehicle'}?` + (list ? ` It has ${list}.` : '') + (pick.when[0] ? ` I’d like it done ${pick.when[0]}.` : '') + ' Thanks!';
  $('msg').textContent = text;
  $('sms').href = 'sms:+14315888997?&body=' + encodeURIComponent(text);
  $('copy').textContent = 'Copy it';
}
for (const box of document.querySelectorAll('.chips')) {
  const k = box.dataset.k;
  for (const [label, val] of opts[k].list) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => {
      const on = !pick[k].includes(val);
      if (opts[k].one) { pick[k] = []; for (const o of box.children) o.setAttribute('aria-pressed', 'false'); }
      pick[k] = on ? [...pick[k], val] : pick[k].filter(v => v !== val);
      b.setAttribute('aria-pressed', on); write();
    };
    box.append(b);
  }
}
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('msg')); $('copy').textContent = 'Selected'; }
};

let seen = innerWidth;
addEventListener('resize', () => { sizeFx(); if (innerWidth !== seen) { seen = innerWidth; layRug(); } });
write(); sizeFx(); muddy(); layRug();
document.fonts?.ready.then(() => { measure(); if (!begun) sprites(); });
