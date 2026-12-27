const $ = id => document.getElementById(id);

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
addEventListener('resize', fitAll);
document.fonts.ready.then(fitAll);
document.fonts.load('40px Capra').then(fitAll);


/* "Book" under a service fills it into the script */
document.querySelectorAll('[data-svc]').forEach(a => a.addEventListener('click', () => { $('svc').value = a.dataset.svc; fit($('svc')); }));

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
