import { makeCab } from './cab.js';
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Shop hours, always in Winnipeg time */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function shop() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Winnipeg', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = DAYS.indexOf(p.weekday), h = +p.hour + p.minute / 60, work = d > 0 && d < 6;
  if (work && h >= 8 && h < 17) return { h, text: 'Usually open now, until 5\u00a0pm.' };
  if (work && h < 8) return { h, text: 'Closed now. Usually opens today at 8\u00a0am.' };
  const next = d === 5 || d === 6 ? 'Monday' : 'tomorrow';
  return { h, text: `Closed now. Usually opens ${next} at 8\u00a0am.` };
}

/* Warning lights */
const LIGHTS = [
  { id: 'engine', name: 'Engine', lvl: 'This week', h: 'Steady light? Breathe.', p: 'If the car drives normally, it can usually wait a few days. The stored code tells a mechanic where to start looking.', say: 'my check engine light is on and it’s steady.',
    svg: '<path d="M12 13h13M18.500 13V8M10 18v-5M10 18H5M5 13v11M10 24H5M10 24l5 7h17v-4h5v4h4V16h-4v4h-5l-7-7"/>' },
  { id: 'flash', name: 'Engine, flashing', lvl: 'Ease off', stop: 1, h: 'It’s misfiring.', p: 'A flashing light usually means a misfire, and that can ruin the catalytic converter. Slow down and stop when it’s safe.', say: 'my check engine light is flashing.', blink: 1,
    svg: '<path d="M12 13h13M18.500 13V8M10 18v-5M10 18H5M5 13v11M10 24H5M10 24l5 7h17v-4h5v4h4V16h-4v4h-5l-7-7"/><path d="M24 15l-5 7h6l-4 6" stroke-width="2.500"/>' },
  { id: 'oil', name: 'Oil', r: 1, lvl: 'Stop now', stop: 1, h: 'Oil pressure is low.', p: 'Pull over and switch the engine off. Without oil pressure it can wreck itself within minutes.', say: 'my red oil light came on, so I’ve stopped.',
    svg: '<path d="M4 15l7 3v11h18L42 16l-13 5-5-4H11M15 17v-5M11 12h9"/><path d="M42 23c2 3 3 4 3 6a2.500 2.500 0 0 1-5 0c0-2 1-3 2-6z" fill="currentColor" stroke="none"/>' },
  { id: 'temp', name: 'Too hot', r: 1, lvl: 'Stop now', stop: 1, h: 'The engine’s too hot.', p: 'Pull over, switch it off and let it cool. Don’t open the rad cap while it’s hot.', say: 'my temperature light came on, so I’ve pulled over.',
    svg: '<path d="M24 5v17M24 7h8M24 13h8"/><circle cx="24" cy="25" r="3.500" fill="currentColor"/><path d="M5 27c3-3 5-3 8 0M35 27c3-3 5-3 8 0M5 34c4-3 7-3 10 0s6 3 9 0 6-3 9 0 6 3 10 0"/>' },
  { id: 'battery', name: 'Battery', r: 1, lvl: 'Today', today: 1, h: 'It isn’t charging.', p: 'The car is running on what’s left in the battery. Turn off the heated seats and radio, and drive straight to a shop.', say: 'my battery light is on while I’m driving.',
    svg: '<rect x="6" y="12" width="36" height="22" rx="2"/><path d="M12 12V7h6v5M30 12V7h6v5M12 23h7M29 23h7M32.500 19.500v7"/>' },
  { id: 'brake', name: 'Brake', r: 1, lvl: 'Stop now', stop: 1, h: 'Check the brakes.', p: 'Is the parking brake still on? If it’s off and the light stays, pull over. The brake fluid may be low.', say: 'my red brake light stays on with the parking brake off.',
    svg: '<circle cx="24" cy="20" r="12.500"/><path d="M8 8.500a20 20 0 0 0 0 23M40 8.500a20 20 0 0 1 0 23M24 13v9"/><circle cx="24" cy="27" r="1" fill="currentColor"/>' },
  { id: 'abs', name: 'ABS', lvl: 'This week', h: 'Leave more room.', p: 'Your normal brakes usually still work, but the wheels can lock up on ice. If the red brake light is on too, stop.', say: 'my ABS light is on.',
    svg: '<circle cx="24" cy="20" r="13.500"/><path d="M7 8.500a21 21 0 0 0 0 23M41 8.500a21 21 0 0 1 0 23"/><text x="24" y="24.500" text-anchor="middle" font-size="12" font-weight="900" fill="currentColor" stroke="none">ABS</text>' },
  { id: 'tire', name: 'Tire', lvl: 'Today', today: 1, h: 'A tire is low.', p: 'Cold mornings drop the pressure. Fill it to the number on the driver’s door sticker. If the light comes back, call.', say: 'my tire light keeps coming back.',
    svg: '<path d="M15 6C6 15 6 24 13 31h22c7-7 7-16-2-25M13 31l1 4M20 31v4M28 31v4M35 31l-1 4M24 11v10"/><circle cx="24" cy="26" r="1" fill="currentColor"/>' },
];

const cab = makeCab({ canvas: $('view'), box: $('cab'), gauges: $('gauges'), lamps: $('lamps'), calm, hour: () => shop().h });
let current = null;
function show(id) {
  current = id;
  const L = LIGHTS.find(l => l.id === id);
  $('hud').innerHTML = L
    ? `<strong class="lvl ${L.stop ? 'stop' : L.today ? 'today' : ''}">${L.lvl}</strong><h1>${L.h}</h1><p>${L.p}</p><p>Tell JJJ: “Hi, ${L.say}”</p><div class="row"><a class="btn" href="tel:+12049751482">Call JJJ</a><button class="btn line" type="button" id="back">Light’s off</button></div><p class="shut">${shop().text}</p>`
    : `<h1 class="q">What’s that light?</h1><p>Tap the one on your dash. You’ll see how serious it is and what to do next.</p>`;
  for (const b of $('lamps').children) {
    const on = b.dataset.id === id;
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
  }
  cab.mode(id);
  if (L) {
    $('back').onclick = () => { show(null); $('lamps').querySelector(`[data-id=${id}]`).focus({ preventScroll: true }); };
    if ($('hud').getBoundingClientRect().top < 0) $('cab').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
  }
}
$('lamps').innerHTML = LIGHTS.map(l => `<button type="button" data-id="${l.id}" class="${l.r ? 'r ' : ''}${l.blink ? 'blink' : ''}" aria-pressed="false"><svg viewBox="0 0 48 40" aria-hidden="true">${l.svg}</svg><span>${l.name}</span></button>`).join('');
$('lamps').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.id === current ? null : b.dataset.id); };
show(null);
/* Every real dash lights all its bulbs for a second when you turn the key */
if (!calm) {
  const all = [...$('lamps').children];
  all.forEach(b => b.classList.add('on'));
  setTimeout(() => all.forEach(b => b.dataset.id !== current && b.classList.remove('on')), 1300);
}

/* Odometer: 307 reviews */
const REVIEWS = 307, reel = [];
$('odo').innerHTML = [...String(REVIEWS)].map(() => `<i><b>${Array.from({ length: 20 }, (_, n) => `<span>${n % 10}</span>`).join('')}</b></i>`).join('');
[...String(REVIEWS)].forEach((d, i) => { const b = $('odo').children[i].firstChild; reel.push([b, +d]); b.style.transition = 'none'; b.style.transform = `translateY(-${(+d) * 5}%)`; });
$('odo').onclick = () => reel.forEach(([b, d], i) => {
  b.style.transition = 'none'; b.style.transform = `translateY(-${d * 5}%)`; b.offsetWidth;
  b.style.transition = ''; b.style.transitionDelay = (2 - i) * .12 + 's'; b.style.transform = `translateY(-${(d + 10) * 5}%)`;
});

/* Fuse box */
const FUSES = [
  ['Brakes', '#f0452b', 'Squealing, grinding, or a pedal that feels soft.'],
  ['Oil change', '#ffc533', 'You’re near the date or distance on the sticker, or the oil light came on.'],
  ['Engine', '#4aa3ff', 'Rough idle, less power than usual, or a check engine light.'],
  ['Cooling system', '#46c07a', 'The needle climbs, or there’s a sweet smell or a puddle under the front.'],
  ['Heat and A/C', '#f5ead2', 'The heater blows cold in January, or the A/C blows warm in July.'],
  ['Steering and suspension', '#a977e8', 'Clunks over bumps, a car that pulls to one side, or uneven tire wear.'],
  ['Fuel system', '#d99a5b', 'Hard starts, stumbling when you speed up, or a smell of gas.'],
  ['Lights and signals', '#ffc533', 'A signal that blinks too fast, or a headlight that’s out.'],
  ['Vehicle inspection', '#46c07a', 'You’re buying a used car, or you want the whole car looked over.'],
  ['Trucks', '#f0452b', 'Your pickup needs any of the jobs in this box.'],
];
$('fuses').innerHTML = FUSES.map(([n, c], i) => `<button type="button" aria-pressed="false" data-i="${i}"><svg viewBox="0 0 116 92" aria-hidden="true">
<rect x="6" y="38" width="104" height="50" rx="9" fill="#071f17"/><rect x="6" y="38" width="104" height="50" rx="9" fill="none" stroke="#ffffff1f" stroke-width="2"/><path d="M28 60h14v20H28zM74 60h14v20H74z" fill="#020b08"/>
<g class="f"><path d="M29 48h12v30l-6 5-6-5zM75 48h12v30l-6 5-6-5z" fill="#d9dfe0"/><path d="M29 48h4v33l-4-3zM75 48h4v33l-4-3z" fill="#fff"/>
<path d="M12 12q0-6 6-6h80q6 0 6 6v32q0 6-6 6H92l-4 10H28l-4-10h-6q-6 0-6-6z" fill="${c}"/><path d="M35 46V26q0-6 6-6h6q5 0 5 6t6 6 6-6 5-6h6q6 0 6 6v20" fill="none" stroke="#0000003d" stroke-width="5"/><path d="M17 13q0-3 4-3h74q4 0 4 3v3H17z" fill="#fff" opacity=".45"/><path d="M24 50l4 10h60l4-10z" fill="#000" opacity=".16"/></g>
<path d="M6 72h104v7q0 9-9 9H15q-9 0-9-9z" fill="#0b2a20"/></svg>${n}</button>`).join('');
function pull(i) {
  [...$('fuses').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('tell').innerHTML = `<b>${FUSES[i][0]}.</b> ${FUSES[i][2]}`;
}
$('fuses').onclick = e => { const b = e.target.closest('button'); if (b) pull(+b.dataset.i); };
pull(0);

$('now').textContent = shop().text;
