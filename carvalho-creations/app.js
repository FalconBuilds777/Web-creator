import { art, DOG, redraw, setPhoto } from './art.js';
import { PIECES } from './pieces.js';
import { stage } from './stage.js';
import { night } from './night.js';

const $ = id => document.getElementById(id), press = (b, v) => b.setAttribute('aria-pressed', v);
const words = $('words'), hint = $('hint');
let now = 0, pen = false, penColour = '#520b2d', line = null, view = null, n = 1, picked = new Set(['pin']), auto = true;

// Pieces
PIECES.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">${p.icon}</svg>${p.tab}`; b.onclick = () => go(i); $('tabs').append(b); });
function go(i) {
  now = i; [...$('tabs').children].forEach((b, k) => press(b, k === i)); view?.go(i); tintable();
  if (auto) { picked = new Set([PIECES[i].id]); chips(); } later();
}

const tintable = () => { $('tint').hidden = pen || !view || view.colours() < 2; };

// The design
const change = () => { redraw(); view?.dirty(); later(); };
function start() { if (!art.example) return; art.example = false; art.strokes = []; art.words = ''; hint.textContent = ''; }
words.addEventListener('input', () => { start(); art.words = words.value; change(); });
words.addEventListener('keydown', e => { if (e.key === 'Enter') words.blur(); });
$('letters').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; art.font = b.dataset.f; [...$('letters').children].forEach(c => press(c, c === b)); change(); });
['#520b2d', '#e5203f', '#1f56d8', '#137a55', '#ffd23f', '#ffffff'].forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', c); b.innerHTML = '<i></i>'; b.setAttribute('aria-label', ['Wine', 'Red', 'Blue', 'Green', 'Yellow', 'White'][i]); press(b, !i); b.onclick = () => { penColour = art.ink = c; [...$('pens').children].forEach(q => press(q, q === b)); change(); }; $('pens').append(b); });
function setPen(v) { pen = v; press($('draw'), v); $('draw').lastChild.textContent = v ? 'Done' : 'Draw'; $('stage').classList.toggle('pen', v); $('letters').hidden = v; $('pens').hidden = $('undo').hidden = !v; if (view) view.pen = v; tintable(); hint.textContent = v ? `Draw right on the ${PIECES[now].tab === 'Jewelry' ? 'pendant' : PIECES[now].tab.toLowerCase()}` : ''; }
$('draw').onclick = () => setPen(!pen);
$('undo').onclick = () => { if (!art.example) { art.strokes.pop(); change(); } };
$('clear').onclick = () => { art.example = false; art.strokes = []; art.words = words.value = ''; setPhoto(null); change(); if (!pen) hint.textContent = 'Blank again. Type, draw or add a photo.'; };
$('tint').onclick = () => { view?.tint(); later(); };
$('photo').onclick = () => $('file').click();
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const img = await createImageBitmap(f); start(); art.words = words.value; setPhoto(img); hint.textContent = 'Your photo stays on this device.'; change(); }
  catch { hint.textContent = 'That photo wouldn’t open. Try a JPG or PNG.'; }
};
const on = {
  penDown(p) { start(); hint.textContent = ''; line = { c: penColour, w: 24, p: [p] }; art.strokes.push(line); change(); },
  penMove(p) { if (!line) { line = { c: penColour, w: 24, p: [] }; art.strokes.push(line); } const q = line.p[line.p.length - 1]; if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < 7) return; line.p.push(p); change(); },
  penUp() { line = null; }, tap() { if (view.colours() > 1) { view.tint(); later(); } }, pick: go,
  shown() { if (art.example && !pen) hint.textContent = 'Now try yours. Tap a piece to change its colour.'; },
};

// The request
const NAMES = [...PIECES.map(p => [p.id, { pin: 'Button pin', shirt: 'Shirt', glass: 'Glass', pendant: 'Jewelry', slate: 'Photo slate' }[p.id]]), ['memorial', 'Memorial piece'], ['else', 'Something else']];
NAMES.forEach(([id, t]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.textContent = t; b.onclick = () => { auto = false; picked.has(id) ? picked.delete(id) : picked.add(id); chips(); message(); }; $('chips').append(b); });
function chips() { [...$('chips').children].forEach(b => press(b, picked.has(b.dataset.id))); }
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function message() {
  const things = [...picked].map(id => { const p = PIECES.find(q => q.id === id); return id === 'memorial' ? (n > 1 ? 'memorial pieces' : 'a memorial piece') : id === 'else' ? 'something a little different' : id === 'pendant' ? (n > 1 ? 'pieces of jewelry' : 'a piece of jewelry') : n > 1 ? p.many : p.say; });
  const mine = !art.example, bits = [];
  if (mine && art.words.trim()) bits.push(`the words “${art.words.trim()}”`); if (mine && art.strokes.length) bits.push('my drawing'); if (art.photo) bits.push('my photo');
  const name = $('mname').value.trim(), out = ['Hi Stephanie,', ''];
  let s = `I’d like to ask about ${things.length ? list(things) : 'something custom'}`; if (bits.length) s += ` with ${list(bits)}`; out.push(s + '.');
  if (picked.has('memorial') && name) out.push(`The memorial piece is for ${name}.`);
  if (n > 1) out.push(picked.size > 1 ? `I need ${n} of each.` : `I need ${n}.`);
  if ($('by').value) out.push('I need it by ' + new Date($('by').value + 'T12:00').toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' }) + '.');
  if ($('note').value.trim()) out.push('', $('note').value.trim());
  out.push('', 'What would work, and what would it cost?'); if ($('who').value.trim()) out.push('', $('who').value.trim());
  const text = out.join('\n'); $('msg').textContent = text;
  $('mail').href = `mailto:carvalhocreations@hotmail.com?subject=${encodeURIComponent('A custom piece')}&body=${encodeURIComponent(text)}`; return text;
}
for (const id of ['by', 'note', 'who', 'mname']) $(id).addEventListener('input', message);
$('less').onclick = () => { n = Math.max(1, n - 1); $('n').textContent = n; message(); }; $('more').onclick = () => { n = Math.min(500, n + 1); $('n').textContent = n; message(); };
$('mask').onclick = () => { go(PIECES.length - 1); auto = false; picked = new Set(['memorial']); chips(); message(); };
$('by').min = new Date().toLocaleDateString('en-CA');

let wait, stale = true, near = false;
const shoot = () => { if (view && near && stale) { stale = false; $('shot').src = view.picture().toDataURL('image/jpeg', .88); } };
function later() { message(); stale = true; clearTimeout(wait); wait = setTimeout(shoot, 250); }
new IntersectionObserver(l => { near = l[0].isIntersecting; shoot(); }, { rootMargin: '500px' }).observe(document.querySelector('.letter'));
$('save').onclick = () => view.picture(1600, 1200).toBlob(async b => {
  const f = new File([b], 'my-idea-for-carvalho-creations.png', { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});
$('copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(message()); } catch { ok = false; } $('copy').textContent = ok ? 'Copied' : 'Select the text above'; setTimeout(() => { $('copy').textContent = 'Copy the message'; }, 2000); };

// Begin with an example that draws itself, so the idea is clear before anyone touches it.
art.strokes = DOG.slice(); art.words = 'Biscuit';
Promise.all(['Oleo', 'Corben', 'Brush'].map(f => document.fonts.load(`40px ${f}`))).finally(() => {
  redraw();
  try { view = stage($('stage'), $('gl'), on); } catch (e) { console.warn(e); $('stage').hidden = $('shot').hidden = $('save').hidden = $('draw').hidden = $('photo').hidden = $('tint').hidden = true; }
  go(1); view?.reveal(); night($('night'), $('mname'));
});
