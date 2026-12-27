import { WOODS } from './wood.js';
const $ = id => document.getElementById(id);
const PIECES = {
  truck: { tab: 'Toy', opt: 'A toy', ask: 'a wooden toy' },
  sign: { tab: 'Sign', opt: 'A sign', ask: 'a wooden sign' },
  bench: { tab: 'Bench', opt: 'Furniture', ask: 'a piece of furniture' },
  board: { tab: 'Board', opt: 'A cutting board', ask: 'a cutting board' },
  bowl: { tab: 'Bowl', opt: 'A household item', ask: 'a household item' },
  other: { opt: 'Something else', ask: 'a custom piece' },
};
const SHOWN = Object.keys(PIECES).filter(k => k !== 'other');
let view = 'bench', wood = 'maple', log = null;

function slice(k) { // a small log end for each wood
  const w = WOODS[k], c = document.createElement('canvas'), n = 102; c.width = c.height = n; const x = c.getContext('2d'); x.translate(51, 51);
  const ring = (r, f, s) => { x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832, q = r * (1 + .035 * Math.sin(a * 2 + 1) + .02 * Math.sin(a * 3)); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.stroke(); } };
  ring(47, w.bark[k === 'birch' ? 0 : 1]); if (k === 'birch') { x.lineWidth = 2; ring(47, 0, w.bark[1]); } ring(40, w.pale); ring(20, w.heart); x.lineWidth = 2.6; const g = { ash: 9, maple: 7, oak: 6, birch: 5.4 }[k]; for (let r = 4; r < 39; r += g) ring(r, 0, w.dark);
  if (w.streak) { x.globalAlpha = .7; ring(6, '#c2452f'); }
  return c;
}
const make = (tag, text, props) => Object.assign(document.createElement(tag), { textContent: text }, props);
const inText = k => WOODS[k].name.replace(/^(Paper|Bur|Green)/, w => w.toLowerCase());

$('what').append(...Object.entries(PIECES).map(([k, p]) => new Option(p.opt, k)));
$('woodsel').append(new Option('Mark can choose', ''), ...Object.entries(WOODS).map(([k, w]) => new Option(w.name, k)));
for (const k of SHOWN) { const b = make('button', PIECES[k].tab, { type: 'button', onclick: () => { view = k; log?.piece(k); draw(); } }); b.dataset.k = k; $('pieces').append(b); }
for (const k in WOODS) {
  const b = make('button', '', { type: 'button', onclick: () => setWood(k) }), t = make('span', WOODS[k].note); t.prepend(make('b', WOODS[k].name)); b.append(slice(k), t); b.dataset.k = k; $('woods').append(b);
}
function setWood(k) { wood = k; $('woodsel').value = k; log?.wood(k); draw(); }

const val = id => $(id).value.trim().replace(/[.\s]+$/, '');
function draw() {
  for (const b of $('pieces').children) b.setAttribute('aria-pressed', b.dataset.k === view);
  for (const b of $('woods').children) b.setAttribute('aria-pressed', b.dataset.k === wood);
  $('usewood').textContent = `Ask for a price in ${WOODS[wood].name.split(' ').pop().toLowerCase()}`;
  const what = $('what').value, w = $('woodsel').value, p = PIECES[what];
  $('signbox').hidden = what !== 'sign'; $('ideabox').hidden = !['other', 'bench', 'bowl', 'truck'].includes(what);
  $('idea').placeholder = { truck: 'A train for a three-year-old', bench: 'A bench for my hallway', bowl: 'A bowl for the kitchen table' }[what] || 'A frame for an old photo';
  const row = (label, v) => v && `${label}: ${v}`;
  const d = [what === 'sign' ? row('It should say', val('signtext')) : what !== 'board' && row('What I have in mind', val('idea')), row('Size', val('big')), row('Wood', w ? inText(w) : 'your choice'), row('For', val('who')), row('Needed by', val('when'))].filter(Boolean);
  const m = ['Hi Mark,', `Could you give me a price for ${p.ask}?`, d.join('\n'), 'Thank you!'].join('\n\n');
  $('msg').textContent = m;
  $('mail').href = `mailto:bigtwigswc@gmail.com?subject=${encodeURIComponent('Price for ' + p.ask)}&body=${encodeURIComponent(m.replace(/\n/g, '\r\n'))}`;
}
for (const id of ['signtext', 'idea', 'big', 'who', 'when']) $(id).oninput = draw;
$('what').onchange = draw;
$('woodsel').onchange = () => { if ($('woodsel').value) setWood($('woodsel').value); else draw(); };
for (const a of document.querySelectorAll('[data-ask]')) a.addEventListener('click', () => { $('what').value = a.dataset.ask; if (SHOWN.includes(a.dataset.ask)) { view = a.dataset.ask; log?.piece(view); } draw(); });
$('usewood').onclick = () => { $('what').value = view; $('woodsel').value = wood; draw(); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('msg')); $('copy').textContent = 'Selected, now copy'; } setTimeout(() => { $('copy').textContent = 'Copy the text'; }, 2200); };
draw();

// The phone bar steps aside once the form itself is on screen.
new IntersectionObserver(e => document.querySelector('.bar').classList.toggle('off', e[0].isIntersecting), { rootMargin: '0px 0px -25% 0px' }).observe($('ask'));

// The 3D view loads only when someone scrolls near it.
new IntersectionObserver(async (e, io) => {
  if (!e.some(x => x.isIntersecting)) return; io.disconnect();
  try {
    const { makeLog } = await import('./log.js');
    await document.fonts.load('700 40px Rowdies').catch(() => {});
    const hint = $('hint'), cut = 'Pull the saw left to see the whole piece.'; hint.textContent = cut;
    const l = makeLog($('gl'), $('knob'), {
      move(v) { $('knob').setAttribute('aria-valuenow', Math.round(Math.max(0, Math.min(1, v)) * 100)); },
      free(on) { if (on) hint.replaceChildren('Drag to turn it. ', make('button', 'Show the log again', { type: 'button', onclick: () => l.back() })); else hint.textContent = cut; },
    });
    log = l; l.wood(wood); l.words('The Lake'); l.piece(view);
  } catch (err) { console.warn('3D view unavailable', err); document.body.classList.add('nogl'); }
}, { rootMargin: '500px' }).observe($('wood'));
