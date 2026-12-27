const $ = id => document.getElementById(id);

/* Shop hours, always in Winnipeg time */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
function shop() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Winnipeg', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = DAYS.indexOf(p.weekday), h = +p.hour + p.minute / 60, work = d > 0 && d < 6;
  if (work && h >= 8 && h < 17) return 'Usually open now, until 5\u00a0pm.';
  if (work && h < 8) return 'Closed now. Opens today at 8\u00a0am.';
  const next = d === 5 || d === 6 ? 'Monday' : 'tomorrow';
  return `Closed now. Opens ${next} at 8\u00a0am.`;
}

/* Warning lights */
const LIGHTS = [
  { id: 'engine', name: 'Check engine', lvl: 'This week', h: 'Steady light? Breathe.', p: 'If the car drives normally, it can usually wait a few days. The stored code tells a mechanic where to start looking.',
    svg: '<path d="M12 13h13M18.500 13V8M10 18v-5M10 18H5M5 13v11M10 24H5M10 24l5 7h17v-4h5v4h4V16h-4v4h-5l-7-7"/>' },
  { id: 'flash', name: 'Engine, flashing', lvl: 'Ease off', stop: 1, h: 'It’s misfiring.', p: 'A flashing light usually means a misfire, and that can ruin the catalytic converter. Slow down and stop when it’s safe.',
    svg: '<path d="M12 13h13M18.500 13V8M10 18v-5M10 18H5M5 13v11M10 24H5M10 24l5 7h17v-4h5v4h4V16h-4v4h-5l-7-7"/><path d="M24 15l-5 7h6l-4 6" stroke-width="2.500"/>' },
  { id: 'oil', name: 'Oil', r: 1, lvl: 'Stop now', stop: 1, h: 'Oil pressure is low.', p: 'Pull over and switch the engine off. Without oil pressure it can wreck itself within minutes.',
    svg: '<path d="M4 15l7 3v11h18L42 16l-13 5-5-4H11M15 17v-5M11 12h9"/><path d="M42 23c2 3 3 4 3 6a2.500 2.500 0 0 1-5 0c0-2 1-3 2-6z" fill="currentColor" stroke="none"/>' },
  { id: 'temp', name: 'Temperature', r: 1, lvl: 'Stop now', stop: 1, h: 'The engine’s too hot.', p: 'Pull over, switch it off and let it cool. Don’t open the rad cap while it’s hot.',
    svg: '<path d="M24 5v17M24 7h8M24 13h8"/><circle cx="24" cy="25" r="3.500" fill="currentColor"/><path d="M5 27c3-3 5-3 8 0M35 27c3-3 5-3 8 0M5 34c4-3 7-3 10 0s6 3 9 0 6-3 9 0 6 3 10 0"/>' },
  { id: 'battery', name: 'Battery', r: 1, lvl: 'Today', today: 1, h: 'It isn’t charging.', p: 'The car is running on what’s left in the battery. Turn off the heated seats and radio, and drive straight to a shop.',
    svg: '<rect x="6" y="12" width="36" height="22" rx="2"/><path d="M12 12V7h6v5M30 12V7h6v5M12 23h7M29 23h7M32.500 19.500v7"/>' },
  { id: 'brake', name: 'Brake', r: 1, lvl: 'Stop now', stop: 1, h: 'Check the brakes.', p: 'Is the parking brake still on? If it’s off and the light stays, pull over. The brake fluid may be low.',
    svg: '<circle cx="24" cy="20" r="12.500"/><path d="M8 8.500a20 20 0 0 0 0 23M40 8.500a20 20 0 0 1 0 23M24 13v9"/><circle cx="24" cy="27" r="1" fill="currentColor"/>' },
  { id: 'abs', name: 'ABS', lvl: 'This week', h: 'Leave more room.', p: 'Your normal brakes usually still work, but the wheels can lock up on ice. If the red brake light is on too, stop.',
    svg: '<circle cx="24" cy="20" r="13.500"/><path d="M7 8.500a21 21 0 0 0 0 23M41 8.500a21 21 0 0 1 0 23"/><text x="24" y="24.500" text-anchor="middle" font-size="12" font-weight="900" fill="currentColor" stroke="none">ABS</text>' },
  { id: 'tire', name: 'Tire', lvl: 'Today', today: 1, h: 'A tire is low.', p: 'Cold mornings drop the pressure. Fill it to the number on the driver’s door sticker. If the light comes back, call.',
    svg: '<path d="M15 6C6 15 6 24 13 31h22c7-7 7-16-2-25M13 31l1 4M20 31v4M28 31v4M35 31l-1 4M24 11v10"/><circle cx="24" cy="26" r="1" fill="currentColor"/>' },
];

function show(id) {
  const L = LIGHTS.find(l => l.id === id);
  $('answer').innerHTML = `<strong class="lvl ${L.stop ? 'stop' : L.today ? 'today' : ''}">${L.lvl}</strong><h3>${L.h}</h3><p>${L.p}</p><a class="btn sun" href="tel:+12049751482">Call JJJ about it</a>`;
  for (const b of $('lamps').children) b.setAttribute('aria-pressed', b.dataset.id === id);
}
$('lamps').innerHTML = LIGHTS.map(l => `<button type="button" data-id="${l.id}" class="${l.r ? 'r' : ''}"><svg viewBox="0 0 48 40" aria-hidden="true">${l.svg}</svg><span>${l.name}</span></button>`).join('');
$('lamps').onclick = e => { const b = e.target.closest('button'); if (b) show(b.dataset.id); };
show('engine');

$('now').textContent = shop();
