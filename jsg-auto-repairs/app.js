const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], TEL = '+12044210019';

/* services: name, what it covers, and how it reads inside the message */
const JOBS = [
  ['Brakes', 'Pads, discs and brake repairs', 'brakes'],
  ['Oil change', 'Oil and filter', 'an oil change'],
  ['Exhaust', 'Leaks, loud or broken parts', 'exhaust repair'],
  ['Tire rotation', 'So your tires wear evenly', 'a tire rotation'],
  ['Wheel hubs', 'Hub replacement', 'a wheel hub'],
  ['Air conditioning', 'When it stops blowing cold', 'air conditioning repair'],
  ['Tune-up', 'Tune-ups and fuel injection work', 'a tune-up'],
  ['Bodywork', 'Collision repair, dents and paint', 'bodywork']
];
const SIGNS = ['Warning light', 'Brakes squeal or grind', 'Knocks over bumps', 'Loud exhaust', 'Won’t start', 'Shakes at speed', 'Leaking fluid'];
const WHEN = ['As soon as possible', 'This week', 'Next week', 'Saturday'];

const chip = (type, name, v) => `<label class="chip"><input type="${type}" name="${name}" value="${v}"><span>${v}</span></label>`;
$('#jobs').innerHTML = `<label class="wide"><input type="checkbox" id="unsure"><span><b>Not sure what’s wrong</b>Tell the shop what you notice and ask them to find the fault</span></label>` +
  JOBS.map(([n, d, say]) => `<label><input type="checkbox" name="job" value="${say}"><span><b>${n}</b>${d}</span></label>`).join('');
$('#sign').innerHTML = SIGNS.map(s => chip('checkbox', 'sign', s)).join('');
$('#when').innerHTML = WHEN.map(s => chip('radio', 'when', s)).join('');

const picked = n => $$(`input[name=${n}]:checked`).map(i => i.value);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
function write() {
  const unsure = $('#unsure').checked, jobs = picked('job'), signs = unsure ? picked('sign') : [], when = picked('when')[0], ride = $('#ride').value.trim();
  $('#signs').hidden = !unsure;
  $('#warn').hidden = !signs.includes('Brakes squeal or grind');
  const car = ride || 'car', out = ['Hi JSG,'];
  if (jobs.length) out.push(`could I get a price for ${list(jobs)} on my ${car}?`);
  if (unsure) out.push(`${jobs.length ? 'I also need' : 'I need'} help finding a fault${jobs.length ? '' : ` on my ${car}`}.${signs.length ? ` What I notice: ${signs.join(", ").toLowerCase()}.` : ''}`);
  if (!jobs.length && !unsure) out.push(`could I get a price for work on my ${car}?`);
  if (when) out.push(`I’d like to come in ${when === 'Saturday' ? 'on Saturday' : when.toLowerCase()}.`);
  const m = out.join(' ');
  $('#msg').textContent = m;
  $('#text').href = `sms:${TEL}?&body=${encodeURIComponent(m)}`;
  $('#copy').textContent = 'Copy the message';
}
$('#form').addEventListener('input', write);
$('#form').addEventListener('submit', e => e.preventDefault());
$('#copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('#msg').textContent); $('#copy').textContent = 'Copied'; }
  catch { getSelection().selectAllChildren($('#msg')); $('#copy').textContent = 'Selected, now copy it'; }
};
write();

/* phone bar: hidden while the first screen or the request form shows its own buttons */
const seen = new Set();
const io = new IntersectionObserver(es => {
  es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
  $('.bar').classList.toggle('on', !seen.size);
});
io.observe($('.intro .row')); io.observe($('.ask'));

/* opening hours, always in Winnipeg time */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const OPEN = d => d === 0 ? null : d === 6 ? [10, 17] : [9, 18];
const hr = h => `${h % 12 || 12}:00\u00a0${h < 12 ? 'am' : 'pm'}`;
function hours() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', weekday: 'long', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const d = DAYS.indexOf(p.weekday), h = +p.hour, o = OPEN(d);
  $('#hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(i => `<tr${i === d ? ' class="today"' : ''}><th scope="row">${DAYS[i]}</th><td>${OPEN(i) ? OPEN(i).map(hr).join(' to ') : 'Closed'}</td></tr>`).join('');
  let a, b;
  if (o && h >= o[0] && h < o[1]) [a, b] = ['Open now', `Until ${hr(o[1])} today`];
  else if (o && h < o[0]) [a, b] = ['Closed now', `Opens today at ${hr(o[0])}`];
  else { let n = (d + 1) % 7; if (!OPEN(n)) n = 1; [a, b] = ['Closed now', `Opens ${n === (d + 1) % 7 ? 'tomorrow' : DAYS[n]} at ${hr(OPEN(n)[0])}`]; }
  $('#now').textContent = a; $('#now2').textContent = b;
}
hours(); setInterval(hours, 60000);
