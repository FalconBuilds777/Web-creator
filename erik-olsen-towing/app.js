import { LOADS } from './truck.js';
import { drawScene, DAY, DUSK } from './scene.js';

const $ = id => document.getElementById(id), TEL = '+12047715888', load = id => LOADS.find(l => l.id === id);

new ResizeObserver(() => { const W = $('day').clientWidth, wide = W >= 820; drawScene($('day'), DAY, { load: load('car'), at: wide ? .7 : .55, scale: wide ? Math.min(W / 800, 1.9) : W / 400, base: wide ? 74 : 44, sun: wide ? .22 : -1 }); }).observe($('day'));
new ResizeObserver(() => { const W = $('dusk').clientWidth, wide = W >= 820; drawScene($('dusk'), DUSK, { load: load('pipe'), at: wide ? .5 : .55, scale: wide ? 1.35 : W / 400, base: wide ? 56 : 40, sun: .55 }); }).observe($('dusk'));

// what needs moving
for (const l of [...LOADS, { id: 'other', label: 'Something else' }]) {
  const b = document.createElement('label'); b.innerHTML = `<input type="radio" name="what" value="${l.id}"><canvas aria-hidden="true"></canvas><span></span>`; b.lastChild.textContent = l.label;
  $('loads').append(b); if (!l.draw) { b.children[1].remove(); b.classList.add('other'); continue; }
  const cv = b.children[1];
  new ResizeObserver(() => { const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * 2; cv.height = h * 2; const [x, wd, ht] = l.box, z = Math.min((w - 8) / wd, (h - 6) / ht), c = cv.getContext('2d'); c.scale(2, 2); c.translate(w / 2 - (x + wd / 2) * z, h - 3); c.scale(z, z); l.draw(c, 0); }).observe(cv);
}

let spot = '';
function compose() {
  const f = new FormData($('f')), v = k => (f.get(k) || '').trim(), id = v('what'), l = load(id), cargo = !!l?.long;
  $('rollBox').hidden = !l || cargo; $('sizeBox').hidden = !id || !!l && !cargo;
  let m = `Hi Erik. How much to move ${l ? l.say : 'something'}${v('from') ? ' from ' + v('from') : ''}${v('to') ? ' to ' + v('to') : ''}?`;
  if (l && !cargo && v('roll')) m += ' ' + v('roll'); if ((cargo || id === 'other') && v('size')) m += ` Details: ${v('size')}.`;
  if (v('when')) m += ` I need it ${v('when')}.`; if (v('name')) m += ` My name is ${v('name')}.`; if (spot) m += ` Map: ${spot}`;
  $('msg').textContent = m; $('sms').href = `sms:${TEL}?&body=${encodeURIComponent(m)}`;
}
$('f').oninput = compose; $('f').onsubmit = e => e.preventDefault(); compose();

$('here').onclick = () => {
  const say = t => $('note').textContent = t; if (!navigator.geolocation) return say('This browser can’t share a location. Type the nearest crossroads instead.');
  say('Finding you…'); navigator.geolocation.getCurrentPosition(p => { spot = `https://maps.google.com/?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`; if (!$('from').value) $('from').value = 'my location'; compose(); say('Added a map link to your message.'); }, () => say('Couldn’t get your location. Type the nearest crossroads instead.'), { enableHighAccuracy: true, timeout: 12000 });
};
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('msg').textContent); $('copied').textContent = 'Copied. Send it to 204-771-5888.'; } catch { $('copied').textContent = 'Couldn’t copy. Select the message above instead.'; } };
