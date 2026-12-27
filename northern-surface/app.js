import { room } from './room.js';
import { layers } from './layers.js';
import * as S from './surfaces.js';
import * as snd from './sound.js';

const $ = id => document.getElementById(id);
const press = (box, on) => [...box.children].forEach(b => b.setAttribute('aria-pressed', on(b)));
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;

// The showroom
const KINDS = {
  plank: ['Vinyl plank', 'The look of wood. Suits living rooms, kitchens, basements and shops.'],
  tile: ['Vinyl tile', 'The look of stone, softer underfoot. Suits kitchens, bathrooms and entries.'],
  rubber: ['Rubber', 'Takes heavy use. Suits gyms and workshops, and there is rubber for outside too.'],
};
const buttons = (id, o, on) => { $(id).innerHTML = Object.entries(o).map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${k === on}">${n}</button>`).join(''); };
buttons('kinds', Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [k, v[0]])), 'plank');
let hero, kind = 'plank';
const about = () => { $('about').textContent = KINDS[kind][1]; };
try { hero = room($('show'), {}, { showroom: true }); } catch (e) { console.error(e); }
$('kinds').onclick = e => { const b = e.target.closest('button'); if (!b) return; kind = b.dataset.k; press($('kinds'), x => x === b); about(); hero?.floor(kind); };
about();
$('this').onclick = () => { O.floor = kind; order(); };

// Noise through the floor
const FLOORS = { bare: 'No floor', plank: 'Vinyl plank', tile: 'Vinyl tile', rubber: 'Rubber' };
const ITEMS = {
  ball: ['Bowling ball', '<circle cx="12" cy="12" r="8.5"/><path d="M10 7.5v.01M13.500 7.500v.01M12 11v.01" stroke-width="2.400"/>'],
  dumbbell: ['Dumbbell', '<path d="M8 12h8M3.500 8.500h4v7h-4zM16.500 8.500h4v7h-4z"/>'],
  blocks: ['Toy blocks', '<path d="M3.500 12.500h8v8h-8zM12.500 12.500h8v8h-8zM8 3.500h8v8H8z"/>'],
};
const END = { up: 'Loud enough to wake them.', peek: 'Quieter, but they may hear it.', sleep: 'They sleep through it.' };
buttons('floors', FLOORS, 'plank');
$('items').innerHTML = Object.entries(ITEMS).map(([k, [n, d]]) => `<button type="button" data-k="${k}">${ico(d)}${n}</button>`).join('');
$('say').textContent = 'Pick something to drop.';
let R;
function say(m) {
  const { item, floor, mat } = R.st, on = floor === 'bare' ? 'bare subfloor' : FLOORS[floor].toLowerCase();
  $('say').textContent = `${ITEMS[item][0]} on ${on}${mat ? ' with soundproofing' : ''}. ${END[m]}`;
}
const go = f => { snd.wake(); $('say').textContent = ''; if (R) { f(); press($('items'), x => x.dataset.k === R.st.item); } };
const house = () => { try { R = room($('room'), { hit: snd.hit, click: snd.click, mood: say }, { wall: '#93c9ff' }); } catch (e) { console.error(e); $('say').textContent = 'This comparison needs a browser with 3D graphics turned on.'; } return R; };
$('floors').onclick = e => { const b = e.target.closest('button'); if (b) { press($('floors'), x => x === b); go(() => R.floor(b.dataset.k)); } };
$('items').onclick = e => { const b = e.target.closest('button'); if (b) go(() => R.drop(b.dataset.k)); };
$('mat').onclick = () => { const v = $('mat').getAttribute('aria-pressed') !== 'true'; $('mat').setAttribute('aria-pressed', v); go(() => R.mat(v)); };
$('quiet').onclick = () => { if (!R) return; O.where = 'Condo'; O.floor = R.st.floor === 'bare' ? 'help' : R.st.floor; R.st.mat ? O.also.add('sound') : O.also.delete('sound'); order(); };
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); house(); } }, { rootMargin: '700px' }).observe($('noise'));
$('mute').onclick = () => { const v = $('mute').getAttribute('aria-pressed') !== 'true'; $('mute').setAttribute('aria-pressed', v); snd.mute(v); };

// The layers
const ROWS = [
  ['The floor', 'Vinyl plank, vinyl tile or rubber. The part you see and walk on.'],
  ['Adhesive', 'Holds a glued-down floor in place. Floors that click together don’t need it.'],
  ['Soundproofing', 'Takes the edge off footsteps and dropped things for whoever is below.'],
  ['Prep', 'Smooths and seals what’s there now, so the new floor sits flat.'],
  ['Your subfloor', 'Plywood or concrete. You already have this one.'],
];
$('rows').innerHTML = ROWS.map(([n, t], i) => `<button type="button" data-i="${i}" aria-pressed="${!i}"><b>${n}</b><span>${t}</span></button>`).join('');
let pull = () => {};
const layer = i => { press($('rows'), b => +b.dataset.i === i); pull(i); };
$('rows').onclick = e => { const b = e.target.closest('button'); if (b) layer(+b.dataset.i); };
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); try { pull = layers($('cake'), layer); } catch (x) { console.error(x); } }, { rootMargin: '500px' }).observe($('cake'));

// The room plan and the message
const WHERE = {
  Basement: ['plank', ['prep'], 'Basement slabs are often uneven or damp. Tell BJ what the concrete is like before you choose.'],
  'Kitchen or bath': ['tile', ['prep'], 'Mention what is on the floor now.'],
  Condo: ['plank', ['sound'], 'Many condo boards set a sound rating for new floors. Ask yours for the number and add it to the message.'],
  Gym: ['rubber', ['sound'], 'Rubber takes dropped weights well. Say how heavy they are, so BJ can suggest a thickness.'],
  'Shop or office': ['plank', ['glue', 'prep'], 'Mention how many people walk through, and any hours when the work can’t happen.'],
  Outdoors: ['rubber', [], 'Northern Surface has rubber flooring for outside too. Say whether it’s a deck, a patio or a play area.'],
};
const PICK = { plank: 'Vinyl plank', tile: 'Vinyl tile', rubber: 'Rubber', help: 'Not sure yet' }, ALSO = { sound: 'Soundproofing', glue: 'Adhesive', prep: 'Subfloor prep' };
const O = { where: 'Condo', floor: 'plank', also: new Set(['sound']), len: 18, wid: 12 };
$('where').innerHTML = Object.keys(WHERE).map(k => `<button type="button" data-k="${k}">${k}</button>`).join('');
$('pick').innerHTML = Object.entries(PICK).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
$('also').innerHTML = Object.entries(ALSO).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join('');
const num = n => n.toLocaleString('en-CA', { maximumFractionDigits: 1 }), art = {};
const skin = k => art[k] ||= k === 'plank' ? [1, 2, 3, 4, 5, 6, 7, 8].map(S.plank) : k === 'tile' ? [1, 2, 3, 4, 5].map(S.tile) : [S.rubber()];

function plan() {
  const c = $('plan'), W = c.clientWidth, H = c.clientHeight, d = Math.min(devicePixelRatio, 2), g = c.getContext('2d'); if (!W) return;
  c.width = W * d; c.height = H * d; g.scale(d, d);
  const L = Math.max(O.len, O.wid), D = Math.min(O.len, O.wid), k = Math.min((W - 110) / Math.max(L, 12), (H - 100) / Math.max(D, 8)), w = L * k, h = D * k, x = (W - w) / 2 - 12, y = (H - h) / 2 - 6;
  g.fillStyle = '#8f2219'; g.fillRect(x - 2, y + 4, w + 16, h + 14); g.fillStyle = '#fff3e2'; g.fillRect(x - 8, y - 8, w + 16, h + 16);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const set = skin(O.floor === 'help' ? 'plank' : O.floor), pw = k * (O.floor === 'tile' ? 1.5 : O.floor === 'rubber' ? 4 : 4), ph = k * (O.floor === 'tile' ? 1.5 : O.floor === 'rubber' ? 4 : .62);
  if (O.floor === 'help') { g.fillStyle = '#d9b483'; g.fillRect(x, y, w, h); }
  else if (w * h / (pw * ph) < 9000) { g.imageSmoothingQuality = 'high'; let n = 3; for (let r = 0; r * ph < h; r++) for (let q = -1; q * pw < w; q++) { n = (n * 5 + r + 7) % 89; g.drawImage(set[n % set.length], x + q * pw + (O.floor === 'plank' ? (r * .37 % 1) * pw : 0), y + r * ph, pw + .3, ph + .3); } }
  else { g.fillStyle = { plank: '#cf9a62', tile: '#cfd4dd', rubber: '#34353f' }[O.floor]; g.fillRect(x, y, w, h); }
  const s = g.createLinearGradient(x, y, x + 26, y + 26); s.addColorStop(0, '#1b1a4055'); s.addColorStop(1, '#1b1a4000'); g.fillStyle = s; g.fillRect(x, y, w, h); g.restore();
  if (O.floor === 'help') { g.fillStyle = '#1b1a40'; g.font = `700 ${Math.min(h * .6, 90)}px RCB,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', x + w / 2, y + h / 2); }
  g.fillStyle = '#fff3e2'; g.font = '650 17px RCB,sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(`${num(L)} ft`, x + w / 2, y + h + 34); g.textAlign = 'left'; g.fillText(`${num(D)} ft`, x + w + 18, y + h / 2);
}
function order() {
  press($('where'), b => b.dataset.k === O.where); press($('pick'), b => b.dataset.k === O.floor); press($('also'), b => O.also.has(b.dataset.k)); $('tip').textContent = WHERE[O.where][2];
  const a = O.len * O.wid, more = Math.ceil(a * 1.1); $('sqft').textContent = `${num(a)} sq ft`; $('extra').textContent = `Order about ${num(more)} to allow 10% for cuts.`;
  const also = [...O.also].map(k => ALSO[k].toLowerCase()), who = $('who').value.trim();
  const text = `Hi BJ,\n\nI’d like a price for a floor.\n\nWhere: ${O.where.toLowerCase()}\nRoom: ${num(O.len)} by ${num(O.wid)} feet, ${num(a)} sq ft (about ${num(more)} with 10% for cuts)\nFloor: ${O.floor === 'help' ? 'not sure yet, what do you suggest?' : PICK[O.floor].toLowerCase()}${also.length ? `\nAlso: ${also.join(', ')}` : ''}\n\n${who ? `Thanks,\n${who}` : 'Thanks!'}`;
  $('msg').textContent = text; $('mail').href = `mailto:northernsurfaceca@gmail.com?subject=${encodeURIComponent(`Floor for a ${num(a)} sq ft room`)}&body=${encodeURIComponent(text)}`; plan();
}
$('where').onclick = e => { const k = e.target.dataset.k; if (!k) return; O.where = k; O.floor = WHERE[k][0]; O.also = new Set(WHERE[k][1]); order(); };
$('pick').onclick = e => { const k = e.target.dataset.k; if (k) { O.floor = k; order(); } };
$('also').onclick = e => { const k = e.target.dataset.k; if (k) { O.also.has(k) ? O.also.delete(k) : O.also.add(k); order(); } };
for (const k of ['len', 'wid']) { const n = $(k), r = $(k + 'r'); n.value = r.value = O[k]; r.oninput = () => { O[k] = +r.value; n.value = r.value; order(); }; n.oninput = () => { const v = parseFloat(n.value); if (v > 0) { O[k] = Math.min(v, 999); r.value = O[k]; order(); } }; n.onblur = () => { n.value = O[k]; }; }
$('who').oninput = order; $('form').onsubmit = e => e.preventDefault();
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('msg')); $('copy').textContent = 'Selected, now copy it'; } setTimeout(() => { $('copy').textContent = 'Copy the message'; }, 2200); };
new ResizeObserver(plan).observe($('plan')); document.fonts.ready.then(order); order();
export const views = () => ({ hero, R });
