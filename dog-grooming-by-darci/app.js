const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* What each worry looks like, and how to practise for it */
const WORRIES = {
  nails: { pick: 'Nail trims', title: 'Practise nail trims at home', steps: [
    'Touch one paw for a second, then give a treat. Do a little every day.',
    'Hold each toe for a moment, and let go before they pull away.',
    'Let them sniff a pair of clippers. Treat, and put it away without cutting.'] },
  dryer: { pick: 'The dryer', title: 'Practise the dryer at home', steps: [
    'Run a hair dryer in another room while they eat.',
    'Over several days, bring it closer. Keep it on low and cool.',
    'Let the air touch their back for a second, then treat. Never aim it at the face.'] },
  buzz: { pick: 'Buzzing clippers', title: 'Practise the buzzing at home', steps: [
    'Switch on an electric toothbrush nearby and hand out treats.',
    'Switch it off and rest the handle on their shoulder.',
    'Now do the same with it running, for one second at a time.'] },
  bath: { pick: 'The bath', title: 'Practise bath time at home', steps: [
    'Put a towel in the empty tub so paws don’t slip, and give treats in there.',
    'Add a little lukewarm water, just enough to wet the paws.',
    'Pour a cup of water over their back. Keep it away from ears and eyes.'] }
};
let worry = 'nails', calm = .22, shown = .22;

function setWorry(k, scare) {
  worry = k;
  const w = WORRIES[k];
  document.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  $('tooluse').setAttribute('href', '#t-' + k);
  $('bigtool').setAttribute('href', '#t-' + k);
  $('hh').textContent = w.title;
  $('steps').replaceChildren(...w.steps.map(s => { const li = document.createElement('li'); const t = document.createElement('span'); t.textContent = s; li.append(t); return li; }));
  $('fear').value = k;
  fit($('fear'));
  if (scare) { auto = 0; leave(); calm = .08; kick(9); toolIn = 0; }
}
for (const [box, scare] of [['picks', true], ['tabs', false]])
  for (const k in WORRIES) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.textContent = WORRIES[k].pick;
    b.onclick = () => setWorry(k, scare);
    $(box).append(b);
  }

/* Ears: wavy locks on springs */
const NS = 'http://www.w3.org/2000/svg';
const TONES = ['#a53f12', '#c4541d', '#db6a2a', '#ec7f3b', '#f8954f'];
const add = (parent, attrs) => { const p = document.createElementNS(NS, 'path'); for (const a in attrs) p.setAttribute(a, attrs[a]); parent.append(p); return p; };
const locks = [];
for (const side of [-1, 1]) {
  const g = $(side < 0 ? 'earL' : 'earR');
  const order = [0, 6, 1, 5, 2, 4, 3];
  order.forEach((i, n) => {
    const u = i / 6;
    locks.push({
      side, u, x: 500 + side * (194 + u * 46), y: 236 + Math.abs(u - .4) * 34,
      len: 330 + Math.sin(u * Math.PI) * 118 - u * 26, w: 38 + Math.sin(u * Math.PI) * 14,
      out: 26 + u * 66, ph: i * 1.7, k: 62 + n * 9, a: 0, v: 0,
      el: add(g, { fill: TONES[Math.min(4, Math.max(0, n - (side > 0 ? 1 : 0)) * .8 | 0)] }),
      hi: add(g, { fill: 'none', stroke: '#ffc68f', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: side < 0 ? .55 : .3 })
    });
  });
  // rounded top where the ear meets the head
  add(g, { fill: '#f8954f', d: side < 0
    ? 'M330 226c-38-32-92-14-104 34-8 34-4 66 8 86 30-8 74-46 96-120z'
    : 'M670 226c38-32 92-14 104 34 8 34 4 66-8 86-30-8-74-46-96-120z' });
}
const tufts = [-3, -2, -1, 0, 1, 2, 3].sort((a, b) => Math.abs(b) - Math.abs(a)).map(i => ({ i, el: add($('tuft'), { fill: TONES[4 - Math.abs(i) % 3] }) }));
const kick = n => locks.forEach(l => l.v += l.side * n * (.7 + Math.random() * .6));

function drawLock(l, t, wind) {
  const L = [], R = [], N = 9;
  let hi = '';
  for (let i = 0; i <= N; i++) {
    const s = i / N, wave = Math.sin(s * 8.5 + l.ph) * 13 * s;
    const flut = wind ? Math.sin(t * 13 + l.ph + s * 5) * 16 * s * wind : 0;
    const x = l.x + l.side * l.out * Math.sin(s * 1.9) + wave + l.a * 250 * s * s + flut;
    const y = l.y + l.len * s - Math.abs(l.a) * 130 * s * s + flut * .5;
    const w = l.w * Math.pow(Math.sin(Math.PI * (0.16 + s * .84)), .62) * (1 - s * .18);
    L.push([x - w, y]); R.unshift([x + w, y]);
    if (i > 1 && i < N - 1) hi += (hi ? 'L' : 'M') + (x - w * .3).toFixed(1) + ' ' + y.toFixed(1);
  }
  const p = L.concat(R);
  let d = '';
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    d += (i ? 'Q' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + ' ' : 'M') + m[0].toFixed(1) + ' ' + m[1].toFixed(1);
  }
  l.el.setAttribute('d', d + 'Z');
  l.hi.setAttribute('d', hi);
}

/* Petting: slow strokes settle the dog, quick ones startle it */
const stage = $('stage'), hand = $('hand'), svg = $('dog');
const ptr = { on: false, x: 500, y: 300, sp: 0, touched: 0 };
let last = null, auto = 0, flinch = 0, toolIn = 1, visible = true;
const toDog = e => { const m = svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d, m.a]; };
function place(px, py) {
  const r = stage.getBoundingClientRect(), m = svg.getScreenCTM();
  hand.style.transform = `translate(${px * m.a + m.e - r.left - hand.clientWidth / 2}px,${py * m.d + m.f - r.top - hand.clientHeight * .35}px)`;
}
function move(e) {
  const [x, y] = toDog(e), now = performance.now();
  const near = ((x - 500) / 330) ** 2 + ((y - 400) / 330) ** 2 < 1;
  if (near && last && now > last.t) {
    const dx = x - last.x, sp = Math.hypot(dx, y - last.y) / Math.max(8, now - last.t);
    ptr.sp = mix(ptr.sp, sp, .3);
    locks.forEach(l => { if (Math.abs(l.x - x) < 170) l.v += clamp(dx * .012, -.5, .5); });
  }
  if (near && !ptr.on) ptr.sp = 0;
  last = { x, y, t: now };
  ptr.on = near; ptr.x = x; ptr.y = y; auto = 0;
  stage.classList.toggle('on', near);
  hand.style.opacity = near ? 1 : 0;
  if (near) place(x, y);
}
const leave = () => { ptr.on = false; last = null; stage.classList.remove('on'); hand.style.opacity = 0; };
stage.addEventListener('pointerdown', move);
stage.addEventListener('pointermove', move);
stage.addEventListener('pointerleave', leave);
stage.addEventListener('pointercancel', leave);
stage.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); });
$('auto').onclick = () => { auto = 5.5; };

const MOODS = [[.2, 'Not so sure'], [.45, 'Unsure about you'], [.7, 'Starting to settle'], [.92, 'Leaning in'], [2, 'Happy. That’s the pace.']];
let moodText = '';
const lids = document.querySelectorAll('.lid'), irises = document.querySelectorAll('.iris');
let lookX = 0, lookY = 0, tilt = 0, blink = 3;

function frame(t, dt) {
  const quiet = still.matches;
  if (auto > 0) {
    auto -= dt;
    ptr.on = true; ptr.sp = .4;
    const s = quiet ? 0 : Math.sin(auto * 2.3);
    ptr.x = 500 + s * 150; ptr.y = 190 + Math.abs(s) * 40;
    place(ptr.x, ptr.y); hand.style.opacity = 1;
    if (auto <= 0) leave();
  }
  if (ptr.on) {
    ptr.sp *= Math.pow(.02, dt);
    if (last && performance.now() - last.t > 120) ptr.sp *= .9;
    if (ptr.sp > 2.2) { calm -= dt * 1.5; if (flinch < .1) { flinch = 1; kick(3); } }
    else if (ptr.sp < 1.4) calm += dt * (ptr.sp > .04 ? .26 : .1);
  }
  calm = clamp(calm, 0, 1);
  shown = mix(shown, calm, 1 - Math.pow(.004, dt));
  flinch = Math.max(0, flinch - dt * 2);
  toolIn = Math.min(1, toolIn + dt * 2.6);
  const c = shown;

  // mood
  const m = flinch > .3 ? 'Too fast!' : MOODS.find(x => c < x[0])[1];
  if (m !== moodText) $('mood').textContent = moodText = m;
  $('fill').style.transform = `scaleX(${mix(.06, 1, c)})`;

  // wind from the dryer
  const wind = worry === 'dryer' && !quiet ? mix(1, .55, c) : 0;

  // head and body
  const shiver = quiet ? 0 : Math.sin(t * 58) * 3.2 * Math.pow(1 - c, 2);
  const tx = ptr.on ? clamp((ptr.x - 500) / 300, -1, 1) * 7 * c : 0;
  tilt = mix(tilt, tx - flinch * 5, 1 - Math.pow(.02, dt));
  const breathe = quiet ? 0 : Math.sin(t * mix(5, 1.8, c)) * mix(3, 5, c);
  $('shake').setAttribute('transform', `translate(${shiver} 0)`);
  $('head').setAttribute('transform', `translate(0 ${mix(34, 0, c) + breathe + flinch * 18}) rotate(${tilt} 500 640)`);
  $('tail').setAttribute('transform', `rotate(${mix(38, 0, c) + (quiet ? 0 : Math.sin(t * 14) * 15 * smooth(.6, 1, c))} 720 830)`);

  // eyes: look at the tool while worried, at the hand once settled
  blink -= dt; if (blink < -.16) blink = 2 + Math.random() * 3;
  const gx = ptr.on && c > .3 ? clamp((ptr.x - 500) / 250, -1, 1) * 15 : -17 * (1 - c * .6);
  const gy = ptr.on && c > .3 ? clamp((ptr.y - 354) / 250, -1, 1) * 12 : 11 * (1 - c * .8);
  lookX = mix(lookX, gx, 1 - Math.pow(.01, dt)); lookY = mix(lookY, gy, 1 - Math.pow(.01, dt));
  irises.forEach((g, i) => g.setAttribute('transform', `translate(${lookX} ${lookY}) translate(${i ? 602 : 398} 354) scale(${mix(.8, 1.06, c)}) translate(${i ? -602 : -398} -354)`));
  const lid = blink < 0 && !quiet ? 108 : mix(-14, 22, smooth(.2, .7, c)) + 86 * smooth(.88, .99, c);
  const shut = smooth(.93, .99, c);
  $('open').setAttribute('opacity', 1 - shut);
  $('joy').setAttribute('opacity', shut);
  lids.forEach(l => l.setAttribute('transform', `translate(0 ${lid})`));
  const b = mix(-24, 5, c), by = mix(-20, 2, c) - flinch * 10;
  $('browL').setAttribute('transform', `translate(0 ${by}) rotate(${b} 390 276)`);
  $('browR').setAttribute('transform', `translate(0 ${by}) rotate(${-b} 610 276)`);

  // mouth
  const o = smooth(.55, .95, c), up = mix(-10, 16, c), pant = quiet ? 0 : Math.sin(t * 9) * 5 * o;
  $('lips').setAttribute('d', `M${mix(420, 392, c)} ${568 - up}Q448 ${mix(562, 592, c)} 500 548Q552 ${mix(562, 592, c)} ${mix(580, 608, c)} ${568 - up}M500 516V548`);
  const h = o * 62 + pant;
  $('gape').setAttribute('d', o > .02 ? `M424 560Q500 540 576 560Q566 ${572 + h} 500 ${576 + h}Q434 ${572 + h} 424 560Z` : '');
  $('tongue').setAttribute('d', o > .02 ? `M460 560H540V${574 + h * .8}Q540 ${604 + h * 1.12} 500 ${606 + h * 1.12}Q460 ${604 + h * 1.12} 460 ${574 + h * .8}Z` : '');
  $('tline').setAttribute('d', o > .3 ? `M500 566V${584 + h * .8}` : '');

  // paws: offers one once calm
  const lift = smooth(.9, 1, c);
  $('pawL').setAttribute('transform', `translate(${-34 * lift + shiver} ${-74 * lift}) rotate(${-14 * lift} 390 860)`);
  $('pawR').setAttribute('transform', `translate(${shiver} 0)`);

  // ears and tuft
  for (const l of locks) {
    const rest = -tilt * .012 - l.side * .1 * (1 - c) + wind * (l.side < 0 ? .3 : .75) * (.8 + l.u * .3);
    l.v += ((rest - l.a) * l.k - l.v * 5.4) * dt;
    l.a = clamp(l.a + l.v * dt, -1.1, 1.1);
    drawLock(l, t, wind);
  }
  for (const f of tufts) {
    const lean = f.i * 17 + wind * (46 + Math.sin(t * 15 + f.i) * 12) + tilt * -1.5, x = 500 + f.i * 21, h2 = 74 - Math.abs(f.i) * 9;
    f.el.setAttribute('d', `M${x - 20} 158Q${x - 16 + lean * .4} ${150 - h2 * .6} ${x + lean} ${146 - h2}Q${x + 26 + lean * .5} ${150 - h2 * .4} ${x + 22} 168Q${x} 190 ${x - 20} 158Z`);
  }

  // tool and what comes out of it
  const e = 1 - Math.pow(1 - toolIn, 3), z = worry === 'buzz' && !quiet ? Math.sin(t * 90) * 2 : 0;
  $('tool').setAttribute('transform', `translate(${-320 * (1 - e) + z} 0)`);
  let air = '';
  if (toolIn > .9) {
    if (worry === 'dryer') for (let i = 0; i < 4; i++) {
      const q = quiet ? .4 : (t * 1.5 + i * .29) % 1, x = 226 + q * 90, y = 612 + i * 26;
      air += `<path d="M${x} ${y}q18 -12 36 0t36 0" opacity="${Math.sin(q * Math.PI)}"/>`;
    }
    if (worry === 'bath') for (let i = 0; i < 12; i++) {
      const q = quiet ? (i % 4) / 4 : (t * 1.2 + i * .37) % 1, x = 116 + i % 6 * 18, y = 684 + q * 128;
      air += `<path d="M${x} ${y}v18"/>`;
    }
    if (worry === 'buzz') for (let i = 0; i < 2; i++) {
      const q = quiet ? .5 : .5 + .5 * Math.sin(t * 20 + i * 2);
      air += `<path d="M${28 - i * 22} ${590 - i * 6}q-14 34 0 ${66 + i * 12}M${200 + i * 22} ${590 - i * 6}q14 34 0 ${66 + i * 12}" opacity="${q}"/>`;
    }
  }
  $('air').innerHTML = air;
}

/* The phone script: fields sized to their words */
const ruler = document.createElement('canvas').getContext('2d');
function fit(el) {
  const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
  ruler.font = `${fs}px Capra, Georgia, serif`;
  const words = el.tagName === 'SELECT' ? el.selectedOptions[0].text : el.value || el.placeholder;
  el.style.width = Math.ceil(ruler.measureText(words).width + fs * (el.tagName === 'SELECT' ? 1.1 : .46)) + 'px';
}
const fields = [...document.querySelectorAll('.script select,.script input')];
const fitAll = () => fields.forEach(fit);
fields.forEach(f => f.addEventListener('input', () => fit(f)));
$('fear').addEventListener('change', () => { if (WORRIES[$('fear').value]) setWorry($('fear').value, false); });
$('last').addEventListener('change', fitAll);
addEventListener('resize', fitAll);
document.fonts.ready.then(fitAll);
document.fonts.load('40px Capra').then(fitAll);

$('copy').onclick = async () => {
  const v = id => $(id).value.trim(), txt = id => $(id).selectedOptions[0].text;
  const notes = `Dog Grooming by Darci, (204) 255-3611\nBooking: ${txt('svc')}\nDog: ${v('nm') || '(name)'}, ${txt('size')} ${v('breed') || '(breed or mix)'}\nLast groom: ${txt('last')}\nHard part: ${txt('fear')}`;
  let ok = true;
  try { await navigator.clipboard.writeText(notes); } catch { ok = false; }
  $('copy').textContent = ok ? 'Copied' : 'Copying is blocked here';
  setTimeout(() => $('copy').textContent = 'Copy my notes', 2200);
};

/* Opening hours, in Winnipeg time */
const HOURS = { Tuesday: [8, 15.5], Wednesday: [8, 15.5], Thursday: [8, 15.5], Friday: [8, 15.5], Saturday: [8.5, 14.5] };
const clock = h => `${h % 12 < 1 ? 12 : Math.floor(h > 12.99 ? h - 12 : h)}:${h % 1 ? '30' : '00'}`;
const part = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(p => [p.type, p.value]));
const day = part.weekday, hr = +part.hour + part.minute / 60;
$('hours').innerHTML = Object.entries(HOURS).map(([d, [a, b]]) => `<div class="${d === day ? 'today' : ''}"><dt>${d}</dt><dd><span style="left:${(a - 7.5) / 8.5 * 100}%;right:${(16 - b) / 8.5 * 100}%">${clock(a)} to ${clock(b)}</span></dd></div>`).join('');
{
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], h = HOURS[day];
  let line;
  if (h && hr >= h[0] && hr < h[1]) line = `Usually open now, until ${clock(h[1])}`;
  else if (h && hr < h[0]) line = `Usually opens today at\u00a0${clock(h[0])}`;
  else { let i = days.indexOf(day); do i = (i + 1) % 7; while (!HOURS[days[i]]); line = `Usually opens ${days[i]} at\u00a0${clock(HOURS[days[i]][0])}`; }
  $('now').textContent = line;
}

setWorry('nails', false);
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
let prev = performance.now();
function loop(now) {
  const dt = Math.min(.034, (now - prev) / 1000); prev = now;
  if (visible) frame(now / 1000, dt);
  requestAnimationFrame(loop);
}
frame(0, .016);
requestAnimationFrame(loop);
