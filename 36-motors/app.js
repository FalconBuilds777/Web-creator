import {car} from './cars.js';
import {painter, route, blend, shapeOf, HOME, TOP} from './globe.js';
import {read} from './vin.js';

const $ = id => document.getElementById(id), PHONE = '+12045053636';
const PLACES = {
  jp: {name:'Japan', map:'Japan', at:[139.7,35.7], h:'Bringing something from Japan?', p:'Cars sold new in Japan carry a short frame number instead of a 17-character VIN. Have it ready when you call. The headlights are also aimed for driving on the left, so ask about those.'},
  de: {name:'Germany', map:'Germany', at:[9.2,48.8], h:'German car? Bring the whole VIN.', p:'Parts can change partway through a model year. The full VIN shows which version your car needs, which helps the right one get ordered.'},
  se: {name:'Sweden', map:'Sweden', at:[12,57.7], h:'Volvo or Saab?', p:'It matters. Saab stopped building cars years ago, so some parts take a hunt. Have the VIN and a photo of the worn part ready, and allow a little time.'},
  gb: {name:'Britain', map:'United Kingdom', at:[-1.9,52.5], h:'Is the wheel on the right?', p:'Say so when you call. Steering parts, wipers and headlights on a car sold new in Britain differ from the ones sold here, even when the model name is the same.'},
  it: {name:'Italy', map:'Italy', at:[7.7,45.1], h:'Italian? Ask about the timing belt.', p:'On many older Italian cars it’s due by age as well as distance. If you don’t know when it was last changed, say so when you call.'},
  fr: {name:'France', map:'France', at:[2.4,48.8], h:'French cars are rare here.', p:'Renault, Peugeot and Citroën stopped selling cars in Canada decades ago, so parts often come from overseas. A VIN and clear photos save a wrong order.'},
  kr: {name:'Korea', map:'South Korea', at:[129.3,35.5], h:'Korean, and sold new in Canada?', p:'Then it has a regular 17-character VIN. Have it ready when you call. It makes the right parts easier to find.'},
  us: {name:'USA', map:'United States of America', at:[-83,42.3], h:'Bought it in the States?', p:'Most newer US cars have to go through Canada’s Registrar of Imported Vehicles before you can plate them. Sort out that paperwork early, and keep every page.'}
};
const OTHER = {China:[116,34],India:[77,20],Indonesia:[107,-6.5],Thailand:[101,13.7],Turkey:[30,40],Poland:[19,50],Switzerland:[8,47],Czechia:[15,50],Hungary:[19,47],Portugal:[-8.6,39],Austria:[15.4,47],Spain:[-3,41],Netherlands:[5.5,51.5],Belgium:[4.5,51],Finland:[22,61],Canada:[-79.5,43.7],Mexico:[-98,19],Australia:[145,-37.8],Argentina:[-58.5,-34.5],Brazil:[-46.6,-23.5],'South Africa':[28,-26]};
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the planet ---------- */
const stage = $('stage'), cv = $('globe'), carEl = $('car'), km = $('km'), paint = painter(cv);
let W, H, cx, cy, R, carW, dpr, trip, place, origin, t = 0, view, from = null, turn = 1, hop = 0, roll = 0, last = 0, drag = null, wheels = [], onScreen = true, queued = false;

function size() {
  W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  const wide = getComputedStyle(stage).position === 'absolute';
  R = wide ? Math.min(H * .74, W * .42) : Math.min(W * .82, H * .95);
  cx = wide ? W * .71 : W * .5;
  const road = wide ? H * .53 : H * .66;
  cy = road + R * TOP;
  carW = wide ? Math.min(W * .27, 400) : Math.min(W * .6, H * .62);
  carEl.style.width = carW + 'px';
  km.dataset.y = road - carW * (wide ? .8 : .76);
  wake();
}
function go(name, at, body) {
  place = name; origin = shapeOf((PLACES[body] && PLACES[body].name === name ? PLACES[body].map : name));
  from = view; trip = route(at); t = 0; turn = from && !still ? 0 : 1;
  carEl.innerHTML = car(body); wheels = [...carEl.querySelectorAll('.spin')];
  if (!from) view = trip.view(0);
  wake();
}
const ease = k => k < .5 ? 2*k*k : 1 - (2 - 2*k)**2 / 2;
function tick(now) {
  queued = false;
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  let speed = 0;
  if (turn < 1) { turn = Math.min(1, turn + dt / 1.1); view = blend(from, trip.view(0), ease(turn)); }
  else {
    if (!drag && !still && t < 1) { speed = Math.min(1, .12 + t * 7, .1 + (1 - t) * 7); const d = speed * dt / 5.5; t = Math.min(1, t + d); roll += d * trip.w * R / (carW * .07) * 57.3; }
    view = trip.view(t);
  }
  hop = Math.max(0, hop - dt * 2.2);
  draw(now / 1000, speed);
  if (onScreen && !still) wake();
}
function wake() { if (!queued) { queued = true; requestAnimationFrame(tick); } }
function draw(time, speed) {
  if (!trip) return;
  const pts = []; for (let i = 0, n = Math.max(2, Math.ceil(t * 40)); i <= n; i++) { const s = t * i / n, a = Math.sin((1-s)*trip.w), b = Math.sin(s*trip.w); const v = trip.a.map((q, j) => q*a + trip.b[j]*b); pts.push([Math.atan2(v[1], v[0])*57.29578, Math.atan2(v[2], Math.hypot(v[0], v[1]))*57.29578]); }
  paint(view, {W, H, cx, cy, R, origin, shadow: turn < 1 ? carW * .3 : carW * .44, time: still ? 0 : time, trail: turn === 1 && t > .005 && {line: {type:'LineString', coordinates: pts}}});
  const drop = turn < 1 ? Math.sin(turn * Math.PI) * carW * .3 : 0, bounce = Math.sin(hop * Math.PI) * carW * .14, jig = still ? 0 : Math.sin(time * 34) * (speed ? 1 : .35) + speed * Math.sin(time * 9) * 1.6;
  const y = cy - TOP * R, tilt = speed * Math.sin(time * 5) * 1.2;
  carEl.style.transform = `translate(${cx - carW/2}px,${y - carW*.4375 - drop - bounce}px) scaleX(${trip.dir}) rotate(${tilt}deg)`;
  carEl.firstChild.querySelector('.body').style.transform = `translateY(${jig}px)`;
  for (const w of wheels) w.setAttribute('transform', `rotate(${roll})`);
  const left = Math.round(trip.km * (1 - (still ? 0 : t)));
  km.textContent = left < 15 && !still ? 'Home, at 36 St Mary’s Rd' : `${left.toLocaleString('en-CA')} km to go`;
  km.style.transform = `translate(${cx}px,${km.dataset.y}px) translate(-50%,-50%)`;
}
cv.addEventListener('pointerdown', e => { if (turn < 1) return; drag = {x: e.clientX, t}; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag) return; const d = -(e.clientX - drag.x) * trip.dir / (R * trip.w), n = Math.max(0, Math.min(1, drag.t + d)); roll += (n - t) * trip.w * R / (carW*.07) * 57.3; t = n; wake(); });
for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { drag = null; wake(); });
carEl.onclick = () => { hop = 1; honk(); carEl.classList.add('flash'); setTimeout(() => carEl.classList.remove('flash'), 350); if (t >= 1) t = 0; wake(); };
let ac;
function honk() {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    const g = ac.createGain(), n = ac.currentTime; g.connect(ac.destination);
    g.gain.setValueAtTime(0, n); for (const s of [0, .17]) { g.gain.linearRampToValueAtTime(.09, n+s+.01); g.gain.setValueAtTime(.09, n+s+.1); g.gain.linearRampToValueAtTime(0, n+s+.14); }
    for (const f of [392, 494]) { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); o.start(n); o.stop(n+.35); }
  } catch {}
}
new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) wake(); }).observe(stage);
new ResizeObserver(size).observe(stage);

/* ---------- picking a country ---------- */
$('lot').innerHTML = Object.entries(PLACES).map(([id, p]) => `<button data-id="${id}" aria-pressed="false">${car(id)}${p.name}</button>`).join('');
$('lot').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.id); };
function pick(id) {
  const p = PLACES[id];
  mark(id); $('tiph').textContent = p.h; $('tipp').textContent = p.p; $('tipcar').innerHTML = car(id);
  go(p.name, p.at, id);
}
function mark(id) { for (const b of $('lot').children) b.setAttribute('aria-pressed', b.dataset.id === id); }

/* ---------- the VIN reader ---------- */
$('form').onsubmit = e => {
  e.preventDefault();
  const r = read($('vin').value), out = $('out'); out.textContent = '';
  const add = (tag, text) => { const n = document.createElement(tag); n.textContent = text; out.append(n); return n; };
  if (r.error) return void add('p', r.error).style.setProperty('margin', '0');
  const id = Object.keys(PLACES).find(k => PLACES[k].map === r.country), shown = id ? PLACES[id].name : r.country;
  const the = shown === 'USA' ? 'the USA' : shown;
  let what;
  if (r.kind === 'frame') {
    what = r.model || `car with frame code ${r.code}`;
    add('h3', r.model ? `${r.model}, from Japan` : `A car first sold in Japan`);
    add('p', `This is a Japanese frame number. ${r.code} is the model code, and the digits after it are your car’s own number.`);
  } else {
    what = [r.year, r.maker || 'car'].filter(Boolean).join(' ');
    add('h3', [what[0].toUpperCase() + what.slice(1), shown ? `from ${the}` : ''].filter(Boolean).join(', '));
    if (!shown) add('p', 'The first two characters don’t match a country on this list.');
    add('p', r.ok ? 'The built-in check digit matches, so the VIN looks typed correctly.' + (r.year ? ' The year is the model year.' : '')
                  : 'The check digit doesn’t match. That’s common on cars first sold outside North America. If yours was sold new here, look for a typo.');
  }
  const a = add('a', 'Text this to 36 Motors'); a.className = 'btn';
  a.href = `sms:${PHONE}?&body=${encodeURIComponent(`Hi 36 Motors, I have a ${what}${the ? ` from ${the}` : ''}. ${r.kind === 'frame' ? 'Frame number' : 'VIN'}: ${r.id}. I need help with: `)}`;
  if (id) pick(id); else if (OTHER[r.country]) { mark(); go(r.country, OTHER[r.country], 'de'); $('tiph').textContent = `That one started in ${r.country}.`; $('tipp').textContent = 'Have the whole VIN ready when you call, so parts can be matched to your exact car.'; }
};
document.querySelector('.try').onclick = e => { const v = e.target.dataset.v; if (v) { $('vin').value = v; $('form').requestSubmit(); } };

/* ---------- the 15-year rule ---------- */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'], now = new Date(), mo = $('mo'), yr = $('yr');
mo.innerHTML = MONTHS.map((m, i) => `<option value="${i}">${m}</option>`).join('');
for (let y = now.getFullYear(); y >= 1965; y--) yr.add(new Option(y, y));
mo.value = 5; yr.value = now.getFullYear() - 13;
$('years').innerHTML = '<i></i>'.repeat(15);
function age() {
  const m = +mo.value, y = +yr.value, gone = (now.getFullYear() - y) * 12 + now.getMonth() - m, left = 180 - gone;
  [...$('years').children].forEach((n, i) => n.style.setProperty('--f', Math.max(0, Math.min(1, gone / 12 - i)) * 100 + '%'));
  const span = n => [[Math.floor(n / 12), 'year'], [n % 12, 'month']].filter(p => p[0]).map(([a, b]) => `${a} ${b}${a > 1 ? 's' : ''}`).join(' and ');
  $('ans').textContent = gone < 0 ? 'That month hasn’t happened yet.' : left < 0 ? `Yes, it’s past 15. It got there in ${MONTHS[m]} ${y + 15}.` : left === 0 ? 'It turns 15 this month. Confirm the exact date first.' : `Not yet. It turns 15 in ${MONTHS[m]} ${y + 15}, ${span(left)} from now.`;
}
mo.onchange = yr.onchange = age; age();

size(); pick('jp');
document.fonts.load('20px Lilita').then(wake);
