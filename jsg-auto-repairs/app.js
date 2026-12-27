import { play, stop, level, LENGTH } from './sounds.js';

const $ = q => document.querySelector(q), TEL = '+12044210019';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const URGE = { week: ['', 'Book it in this week'], soon: ['soon', 'Don’t leave it long'], stop: ['stop', 'Stop driving and call first'] };

// Common causes, written as "often" on purpose: the shop still has to look.
const NOISES = {
  squeal: { tile: 'Squeal', word: 'Squeeeal', h: 'Squeals when you brake', part: 'Often the brake pads.', p: 'Many pads carry a small metal tab that squeals when they are nearly worn out. Caught now, it’s usually just pads.', u: 'soon', say: 'squeals when I brake' },
  grind: { tile: 'Grind', word: 'Grrrind', h: 'Grinds when you brake', part: 'Often brake pads worn down to the metal.', p: 'Metal on metal damages the discs and the car takes longer to stop. Please don’t wait on this one.', u: 'stop', say: 'grinds when I brake' },
  chirp: { tile: 'Chirp', word: 'Chirrrp', h: 'Chirps from under the hood', part: 'Often the drive belt or one of its pulleys.', p: 'It tends to be louder on a cold start. That belt runs the alternator, so if it snaps the battery stops charging.', u: 'week', say: 'chirps from under the hood' },
  hum: { tile: 'Hum', word: 'Hummmm', h: 'Hums louder as you speed up', part: 'Often a wheel bearing, sometimes a tire.', p: 'If the hum changes as you steer gently left and right, that is a useful clue. Mention it when you call.', u: 'soon', say: 'hums louder as I speed up' },
  click: { tile: 'Click', word: 'Click', h: 'Clicks when you turn', part: 'Often a CV joint on the front axle.', p: 'The rubber boot around it can split, the grease leaks out, and the joint wears. It’s easiest to hear in a tight, slow turn.', u: 'soon', say: 'clicks when I turn' },
  clunk: { tile: 'Clunk', word: 'Clunk', h: 'Clunks over bumps', part: 'Often a worn link or joint in the suspension.', p: 'Potholes are hard on these small parts. Remember which corner it comes from, because that saves looking time.', u: 'week', say: 'clunks when I go over bumps' },
  roar: { tile: 'Roar', word: 'Rroarrr', h: 'Roars when you accelerate', part: 'Often a leak in the exhaust.', p: 'Leaking fumes can get into the car. Keep a window open, and don’t let it idle in a garage.', u: 'soon', say: 'roars when I accelerate' },
  tick: { tile: 'Tick tick', word: 'Tiktiktik', h: 'Ticks fast and won’t start', part: 'Often a weak battery or a bad connection to it.', p: 'Cold mornings bring this one out. If a boost gets it going, have the battery and charging tested so it doesn’t happen again.', u: 'week', say: 'ticks fast and won’t start' }
};

/* tiles, each with the shape of its own sound */
function wave(k) {
  const r = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(k.length * 977 + k.charCodeAt(0)), pts = [];
  for (let x = 0; x <= 96; x += k === 'hum' ? 2 : 1) {
    const f = x / 96, alt = x % 2 ? 1 : -1; let y = 0;
    if (k === 'squeal') y = Math.sin(x * 1.05) * 9 * Math.sin(Math.PI * Math.min(1, f * 1.1));
    if (k === 'grind') y = (r() * 2 - 1) * 13 * (.35 + .65 * Math.abs(Math.sin(f * 13)));
    if (k === 'chirp') y = alt * 12 * Math.max(0, Math.sin(f * Math.PI * 10)) ** 2;
    if (k === 'hum') y = Math.sin(f * Math.PI * 5) * (4 + 8 * f);
    if (k === 'click') y = x % 19 === 9 ? 13 : x % 19 === 10 ? -11 : 0;
    if (k === 'clunk') y = alt * 14 * (x < 8 ? 0 : x < 52 ? Math.exp(-(x - 8) / 9) : Math.exp(-(x - 52) / 9));
    if (k === 'roar') y = alt * (5 + 8 * Math.sin(f * Math.PI)) * (.6 + .4 * r());
    if (k === 'tick') y = x % 6 === 3 ? 10 : x % 6 === 4 ? -10 : 0;
    pts.push(`${x} ${(15 - y).toFixed(1)}`);
  }
  return `<svg viewBox="0 0 96 30" preserveAspectRatio="none" aria-hidden="true"><path d="M${pts.join('L')}"/></svg>`;
}
$('#tiles').innerHTML = Object.entries(NOISES).map(([k, n]) => `<button data-n="${k}" aria-pressed="false">${wave(k)}${n.tile}</button>`).join('');

/* result card */
const card = $('#card'), word = $('#word'), hint = $('#hint');
let now = null, ride = '', timer, car = null;
function idle() {
  card.className = 'card idle';
  card.innerHTML = '<h3>Turn your sound up.</h3><p>Each button plays a noise. When one matches, the car goes see-through and shows you the part.</p>';
}
const note = () => `Hi JSG, my ${ride.trim() || 'car'} ${NOISES[now].say}. When can I bring it in?`;
const sms = body => `sms:${TEL}${body ? '?&body=' + encodeURIComponent(body) : ''}`;
function link() { const h = sms(now && note()); $('#bartext').href = h; const s = $('#text'); if (s) s.href = h; }
function show(k) {
  const n = NOISES[k], [cls, label] = URGE[n.u];
  card.className = 'card';
  card.innerHTML = `<span class="pill ${cls}">${label}</span><h3>${n.h}</h3><p><b>${n.part}</b> ${n.p}</p>
   <button class="again" id="again">Play it again</button>
   <label>Your car, if you want to add it<input id="ride" maxlength="50" autocomplete="off" placeholder="2015 Honda Civic"></label>
   <div class="row"><a class="btn" href="tel:${TEL}">Call JSG</a><a class="btn line" id="text">Text this to JSG</a></div>`;
  $('#ride').value = ride;
  $('#ride').oninput = e => { ride = e.target.value; link(); };
  $('#again').onclick = () => sound(k);
}
function sound(k) {
  play(k); clearTimeout(timer);
  word.textContent = NOISES[k].word; word.classList.add('on');
  timer = setTimeout(() => stop(), LENGTH * 1000 + 200);
}
function pick(k, quiet) {
  if (now === k && !quiet) { sound(k); return; }
  now = k;
  document.querySelectorAll('#tiles button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === k));
  show(k); link(); car?.show(k); hint.hidden = true;
  if (quiet) { stop(); word.textContent = NOISES[k].word; word.classList.add('on'); } else sound(k);
}
$('#tiles').onclick = e => { const b = e.target.closest('button'); if (b) pick(b.dataset.n); };
$('#work').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  pick(b.dataset.n, true);
  $('.view').scrollIntoView({ block: innerWidth > 900 ? 'end' : 'start', behavior: calm ? 'auto' : 'smooth' });
};
idle();

/* the word stretches with the loudness of the sound */
let wide = 0;
function stretch(l) {
  wide += (l - wide) * .35;
  word.style.fontStretch = (calm ? 56 : 54 + wide * 46).toFixed(1) + '%';
}

/* phone bar: only once the first screen's own buttons are gone */
new IntersectionObserver(([e]) => $('.bar').classList.toggle('on', !e.isIntersecting)).observe($('.stage'));

/* opening hours, always in Winnipeg time */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const OPEN = d => d === 0 ? null : d === 6 ? [10, 17] : [9, 18];
const hr = h => `${h % 12 || 12}:00\u00a0${h < 12 ? 'am' : 'pm'}`;
function hours() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', weekday: 'long', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = DAYS.indexOf(p.weekday), h = +p.hour, o = OPEN(d);
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<tr${i === d ? ' class="today"' : ''}><th scope="row">${DAYS[i]}</th><td>${OPEN(i) ? OPEN(i).map(hr).join(' to ') : 'Closed'}</td></tr>`).join('');
  let s;
  if (o && h >= o[0] && h < o[1]) s = `Open now, until ${hr(o[1])}.`;
  else if (o && h < o[0]) s = `Opens today at ${hr(o[0])}.`;
  else { let n = (d + 1) % 7; if (!OPEN(n)) n = 1; s = `Closed now. Opens ${n === (d + 1) % 7 ? 'tomorrow' : DAYS[n]} at ${hr(OPEN(n)[0])}.`; }
  $('#now').textContent = s;
}
hours(); setInterval(hours, 60000);

/* the 3D car. Without WebGL the noises and advice still work. */
try {
  const { makeCar } = await import('./car.js');
  car = makeCar($('#car'), { level, stretch, calm, pick, honk() { play('horn'); clearTimeout(timer); timer = setTimeout(stop, 700); } });
  if (now) car.show(now);
} catch (e) {
  console.warn('3D car unavailable', e); hint.hidden = true; word.style.top = '30%';
  (function loop() { stretch(level()); requestAnimationFrame(loop); })();
}
