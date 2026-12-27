import { LOADS, truck, C } from './truck.js';
import { Scene, ROADS } from './scene.js';

const $ = id => document.getElementById(id), hero = $('top'), panel = $('panel'), h = $('h'), sub = $('sub');
const TEL = '+12047715888', MAIL = 'erikolsentowing@outlook.com';
let floor = 0, roof = 0, town = null, spot = '';

function measure() { const r = hero.getBoundingClientRect(); floor = r.bottom - panel.getBoundingClientRect().top; roof = sub.getBoundingClientRect().bottom - r.top; }
const scene = new Scene($('road'), {
  floor: H => { if (!floor) measure(); return H - floor - Math.min(46, innerWidth * .1); },
  roof: () => roof, tone: d => hero.classList.toggle('dark', d),
  loaded: () => step(2),
  moved: km => { if ($('drive').hidden) return; const R = ROADS[scene.route], n = Math.round(km); if (document.activeElement !== $('km') || !scene.sliding) $('km').value = n; $('km').style.setProperty('--p', n / R.towns.at(-1)[1] * 100 + '%');
    const near = R.towns.find(t => Math.abs(t[1] - scene.goal) < R.towns.at(-1)[1] * .03) || null; $('km').setAttribute('aria-valuetext', near ? `${near[0]}, about ${near[1]} km` : `${n} km from Winnipeg`);
    if (near !== town || !scene.drove && scene.goal) { town = near; if (scene.goal) scene.drove = true; [...$('towns').children].forEach((b, i) => b.setAttribute('aria-current', R.towns[i] === town)); headline(); if (town) { $('to').value = town[0]; compose(); } } }
});
new ResizeObserver(() => { measure(); if (!$('drive').hidden) spread(); scene.wake(); }).observe(panel); addEventListener('resize', measure); document.fonts.ready.then(() => { measure(); scene.wake(); });

function headline() {
  if (town) { h.textContent = town[0] === 'Portage la Prairie' ? 'Portage it is.' : `${town[0]} it is.`; sub.textContent = `About ${town[1]} km on ${ROADS[scene.route].road}.`; }
  else { h.textContent = 'Where’s it going?'; sub.textContent = scene.drove ? `Taking ${ROADS[scene.route].road} out of Winnipeg.` : 'Pick a town, or drag the road.'; }
}
function step(n) {
  const held = panel.contains(document.activeElement); $('pick').hidden = n === 2; $('drive').hidden = n === 1; town = null; scene.drove = false;
  if (n === 1) { scene.load = null; scene.goal = scene.km = 0; h.textContent = 'What needs moving?'; sub.textContent = 'Tap it and watch it load.'; $('pick').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', false)); }
  else { scene.goal = scene.km = 0; ways(); headline(); }
  if (held) (n === 1 ? $('pick') : $('roads')).querySelector('button').focus({ preventScroll: true });
  scene.wake();
}

for (const l of LOADS) {
  const b = document.createElement('button'), cv = document.createElement('canvas'); b.type = 'button'; b.setAttribute('aria-pressed', false); b.append(cv, l.label); $('pick').append(b);
  b.onclick = () => { $('pick').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); h.textContent = 'Loading up.'; sub.textContent = l.wb ? 'Deck down, winch on.' : 'Lowered on, then strapped down.'; $('what').value = l.id; compose(); scene.put(l.id); };
  const draw = () => { const w = cv.clientWidth, H = cv.clientHeight; if (!w) return; cv.width = w * 2; cv.height = H * 2; const [x, wd, ht] = l.box, z = Math.min((w - 10) / wd, (H - 8) / ht), c = cv.getContext('2d'); c.scale(2, 2); c.translate(w / 2 - (x + wd / 2) * z, H - 4); c.scale(z, z); l.draw(c, 0); };
  new ResizeObserver(draw).observe(cv);
  $('what').add(new Option(l.say, l.id));
}
$('what').add(new Option('something else', 'other'));

function ways() {
  $('roads').replaceChildren(...Object.entries(ROADS).map(([id, r]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r.label; b.setAttribute('aria-label', `${r.label} on ${r.road}`); b.setAttribute('aria-pressed', id === scene.route); b.onclick = () => { scene.route = id; scene.km = scene.goal = 0; town = null; scene.drove = false; ways(); headline(); scene.wake(); $('roads').children[Object.keys(ROADS).indexOf(id)].focus({ preventScroll: true }); }; return b; }));
  const T = ROADS[scene.route].towns, max = T.at(-1)[1]; $('km').max = max; $('km').value = 0; $('km').style.setProperty('--p', '0%');
  $('towns').replaceChildren(...T.map(([n, k]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { scene.goal = k; scene.wake(); }; return b; }));
  spread();
}
// keep the town names from touching on narrow screens
function spread() { let edge = Infinity; const box = $('towns'), T = ROADS[scene.route].towns, max = T.at(-1)[1]; [...box.children].reverse().forEach((b, i) => { const at = T[T.length - 1 - i][1] / max * box.clientWidth, w = b.offsetWidth, x = i ? Math.max(w / 2, Math.min(at, edge - 6 - w / 2)) : at; b.style.left = x + 'px'; edge = i ? x - w / 2 : x - w; }); }
$('km').oninput = e => { scene.sliding = true; scene.goal = +e.target.value; scene.wake(); }; $('km').onchange = () => scene.sliding = false;
$('back').onclick = () => step(1);

// drag the road itself
let grab = null; const cv = $('road');
cv.onpointerdown = e => { if (!$('drive').hidden) { grab = [e.clientX, scene.goal]; cv.setPointerCapture(e.pointerId); } };
cv.onpointermove = e => { if (!grab) return; const max = ROADS[scene.route].towns.at(-1)[1]; scene.goal = Math.max(0, Math.min(max, grab[1] - (e.clientX - grab[0]) / innerWidth * max * .9)); scene.wake(); };
cv.onpointerup = cv.onpointercancel = () => grab = null;

// the message
$('places').append(...[...new Set(['Winnipeg', ...Object.values(ROADS).flatMap(r => r.towns.map(t => t[0]))])].map(n => new Option('', n)));
function compose() {
  const v = id => $(id).value.trim(), l = LOADS.find(x => x.id === $('what').value), cargo = !!l?.long;
  $('rollWrap').hidden = cargo || !l; $('longWrap').hidden = !cargo;
  let m = `Hi Erik. I need ${l ? l.say : 'something'} moved${v('from') ? ' from ' + v('from') : ''}${v('to') ? ' to ' + v('to') : ''}.`;
  if (l && !cargo) m += ' ' + $('roll').value; if (cargo && v('long')) m += ` The longest piece is ${v('long')}.`;
  m += ` I need it ${$('when').value}.`; if (v('who')) m += ` My name is ${v('who')}.`; if (spot) m += ` I am here: ${spot}`;
  $('sms').href = `sms:${TEL}?&body=${encodeURIComponent(m)}`; $('mail').href = `mailto:${MAIL}?subject=${encodeURIComponent('Can you move ' + (l ? l.say : 'something') + '?')}&body=${encodeURIComponent(m)}`;
}
$('f').oninput = compose; $('f').onsubmit = e => e.preventDefault(); compose();
$('here').onclick = () => {
  const say = t => $('hereNote').textContent = t; if (!navigator.geolocation) return say('This browser can’t share a location. Type the nearest crossroads instead.');
  say('Finding you…'); navigator.geolocation.getCurrentPosition(p => { spot = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; if (!$('from').value) $('from').value = 'right here'; compose(); say('Added. Your message now has a map link.'); }, () => say('Couldn’t get your location. Type the nearest crossroads instead.'), { enableHighAccuracy: true, timeout: 12000 });
};

// parked for the night at the bottom of the page
const end = $('end'); new ResizeObserver(() => { const w = end.clientWidth, H = end.clientHeight, c = end.getContext('2d'); end.width = w * 2; end.height = H * 2; c.scale(2, 2); const z = Math.min(H / 160, w / 385); c.fillStyle = '#2c3473'; c.fillRect(0, H - 6, w, 6); c.translate(w < 760 ? w / 2 + 30 * z : 215 * z, H - 6); c.scale(z, z); truck(c, { k: 0, a: 0, u: 0, straps: 0, drop: 0, load: null, lights: true }); }).observe(end);
