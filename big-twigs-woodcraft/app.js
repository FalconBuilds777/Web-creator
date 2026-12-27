import { WOODS } from './wood.js';
const $ = id => document.getElementById(id);
const PIECES = {
  truck: { tab: 'Toy', h: 'a truck', go: 'Ask Mark for a toy', ask: 'a wooden toy' },
  sign: { tab: 'Sign', h: 'a sign', go: 'Ask Mark for a sign', ask: 'a sign' },
  board: { tab: 'Board', h: 'a board', go: 'Ask Mark for a cutting board', ask: 'a cutting board' },
  bench: { tab: 'Bench', h: 'a bench', go: 'Ask Mark for a bench', ask: 'a bench' },
  bowl: { tab: 'Bowl', h: 'a bowl', go: 'Ask Mark for a bowl', ask: 'a bowl' },
};
const NOW = new Date().getFullYear();
let piece = 'truck', wood = 'maple', other = false, picked = false, ago = NOW - 2000, useYear = false, log = null, rings = null;

function slice(k) { // a little log end for each wood button
  const w = WOODS[k], c = document.createElement('canvas'), n = 102; c.width = c.height = n; const x = c.getContext('2d'); x.translate(51, 51);
  const ring = (r, f, s) => { x.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.2832, q = r * (1 + .035 * Math.sin(a * 2 + 1) + .02 * Math.sin(a * 3)); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.stroke(); } };
  ring(47, w.bark[k === 'birch' ? 0 : 1]); if (k === 'birch') { x.lineWidth = 2; ring(47, 0, w.bark[1]); } ring(40, w.pale); ring(20, w.heart); x.lineWidth = 2.6; const g = { ash: 9, maple: 7, oak: 6, birch: 5.4 }[k]; for (let r = 4; r < 39; r += g) ring(r, 0, w.dark);
  if (w.streak) { x.globalAlpha = .7; ring(6, '#c2452f'); }
  return c;
}
function group(el, keys, label, is, on) {
  el.replaceChildren(...keys.map(k => { const b = document.createElement('button'); b.type = 'button'; b.append(...[].concat(label(k))); b.onclick = () => on(k); b.dataset.k = k; return b; }));
  return () => { for (const b of el.children) b.setAttribute('aria-pressed', is(b.dataset.k)); };
}
const setPiece = k => { other = false; picked = true; if (k !== piece || !log) { piece = k; log?.piece(k); } draw(); };
const paint = [
  group($('pieces'), Object.keys(PIECES), k => PIECES[k].tab, k => k === piece, setPiece),
  group($('pieces2'), [...Object.keys(PIECES), 'other'], k => k === 'other' ? 'Other' : PIECES[k].tab, k => other ? k === 'other' : k === piece, k => { if (k === 'other') { other = true; draw(); } else setPiece(k); }),
  group($('woods'), Object.keys(WOODS), k => [slice(k), WOODS[k].name.split(' ').pop().replace(/^./, c => c.toUpperCase())], k => k === wood, k => { wood = k; log?.wood(k); rings?.wood(k); draw(); }),
];
for (const b of $('woods').children) b.setAttribute('aria-label', WOODS[b.dataset.k].name);

const val = id => $(id).value.trim().replace(/[.\s]+$/, '');
function draw() {
  paint.forEach(f => f());
  const p = PIECES[piece], y = NOW - ago;
  $('what').textContent = p.h; $('go').textContent = p.go; $('signbox').hidden = piece !== 'sign';
  const says = val('signtext');
  const lines = ['Hi Mark,', other ? 'I have something in mind and wanted to ask if you could make it.' : `I’d like to ask about ${p.ask}${piece === 'sign' && says ? ` that says “${says}”` : ''}, in ${WOODS[wood].name.replace(/^(Paper|Bur|Green)/, w => w.toLowerCase())} if you have it.`];
  const d = [val('big') && `Size: ${val('big')}`, val('who') && `For: ${val('who')}`, val('when') && `When: ${val('when')}`, useYear && `A year that matters: ${y}`].filter(Boolean);
  if (d.length) lines.push(d.join('\n'));
  lines.push('Is that something you could make?');
  const m = lines.join('\n\n'); $('msg').textContent = m;
  $('mail').href = `mailto:bigtwigswc@gmail.com?subject=${encodeURIComponent(other ? 'A custom piece' : p.ask.replace(/^a /, '').replace(/^./, c => c.toUpperCase()))}&body=${encodeURIComponent(m.replace(/\n/g, '\r\n'))}`;
  $('year').textContent = y; $('ago').textContent = ago === 0 ? 'The newest ring, right under the bark.' : `${ago} ring${ago > 1 ? 's' : ''} in from the bark.`;
  $('use').textContent = useYear ? `${y} is in your note` : `Add ${y} to my note`; $('use').setAttribute('aria-pressed', useYear);
  $('newer').disabled = ago === 0;
}
const step = d => { ago = Math.max(0, Math.min(rings?.last ?? 80, ago + d)); rings?.set(ago); draw(); };
$('older').onclick = () => step(1); $('newer').onclick = () => step(-1);
$('use').onclick = () => { useYear = !useYear; draw(); };
for (const id of ['big', 'who', 'when']) $(id).oninput = draw;
$('signtext').oninput = () => { log?.words($('signtext').value); draw(); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('msg').textContent); $('copy').textContent = 'Copied'; } catch { getSelection().selectAllChildren($('msg')); $('copy').textContent = 'Selected, now copy'; } setTimeout(() => { $('copy').textContent = 'Copy it'; }, 2200); };
draw();

try {
  const { makeLog } = await import('./log.js');
  await document.fonts.load('700 40px Rowdies').catch(() => {});
  const hint = $('hint');
  log = makeLog($('gl'), $('knob'), {
    move(v) { $('knob').setAttribute('aria-valuenow', Math.round(Math.max(0, Math.min(1, v)) * 100)); },
    free(on) {
      hint.replaceChildren();
      if (!on) { hint.textContent = 'Pull the saw to the left.'; return; }
      const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Put it back in the log'; b.onclick = () => log.piece(piece); hint.append('Turn it around. ', b);
    },
  });
  log.wood(wood); log.words($('signtext').value); log.piece(piece, true);
  if (new URLSearchParams(location.search).has('t')) window.btLog = log;
} catch (e) { console.warn('3D log unavailable', e); document.body.classList.add('nogl'); }
try {
  const { makeRings } = await import('./rings.js');
  rings = makeRings($('rings'), $('pin'), 84, a => { ago = a; draw(); });
  rings.wood(wood); rings.set(ago);
} catch (e) { console.warn('Rings unavailable', e); document.querySelector('.slice').hidden = true; }
