// The request form. The preview loads only when someone scrolls near it.
const $ = id => document.getElementById(id), press = (b, v) => b.setAttribute('aria-pressed', v);
const KINDS = {
  shirt: ['Clothing', 'a piece of clothing', 'pieces of clothing'], glass: ['Glassware', 'a glass', 'glasses'], slate: ['Photo slate', 'a photo slate', 'photo slates'],
  pin: ['Button pin', 'a button pin', 'button pins'], pendant: ['Jewelry', 'a piece of jewelry', 'pieces of jewelry'], memorial: ['Memorial piece', 'a memorial piece', 'memorial pieces'], other: ['Something else', 'something custom', 'custom pieces'],
};
let kind = 'shirt', view = null, design = null, pen = false, line = null;

for (const id in KINDS) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = id; b.textContent = KINDS[id][0]; b.onclick = () => pick(id); $('chips').append(b); }
document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => pick(a.dataset.pick)));

function pick(id) {
  kind = id; [...$('chips').children].forEach(b => press(b, b.dataset.id === id)); setPen(false);
  $('preview').hidden = id === 'other' || view === false; $('wl').textContent = id === 'memorial' ? 'Their name' : 'Words to put on it';
  if (view) { if (id !== 'other') view.show(id === 'memorial' ? 'slate' : id); tints(); } refresh();
}
function refresh() {
  if (design) { // An empty design shows sample words, which never go into the email.
    const { art, redraw } = design, typed = $('words').value; art.heading = kind === 'memorial' ? 'In loving memory' : '';
    art.words = typed || (art.photo || art.strokes.length || pen ? '' : kind === 'memorial' ? 'Their name' : 'Your words'); redraw(); view?.ask();
    $('clear').hidden = !art.photo && !art.strokes.length; $('save').hidden = $('attach').hidden = !view || kind === 'other' || !(typed.trim() || art.photo || art.strokes.length);
  }
  message();
}
function message() {
  const n = Math.max(1, Math.min(999, parseInt($('n').value) || 1)), w = $('words').value.trim(), has = [];
  if (w && kind !== 'memorial') has.push(`the words “${w}”`); if (design?.art.photo) has.push('my photo'); if (design?.art.strokes.length) has.push('my drawing');
  const and = has.length > 1 ? has.slice(0, -1).join(', ') + ' and ' + has[has.length - 1] : has[0];
  const out = ['Hi Stephanie,', '', `I’d like a price for ${n > 1 ? n + ' ' + KINDS[kind][2] : KINDS[kind][1]}${w && kind === 'memorial' ? ' for ' + w : ''}${and ? ' with ' + and : ''}.`];
  if ($('by').value) out.push('I need it by ' + new Date($('by').value + 'T12:00').toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' }) + '.');
  if ($('note').value.trim()) out.push('', $('note').value.trim()); out.push('', 'Thank you' + ($('who').value.trim() ? ',\n' + $('who').value.trim() : '!'));
  const text = out.join('\n'); $('msg').textContent = text;
  $('mail').href = `mailto:carvalhocreations@hotmail.com?subject=${encodeURIComponent('Price for ' + (n > 1 ? KINDS[kind][2] : KINDS[kind][1]))}&body=${encodeURIComponent(text)}`; return text;
}
$('words').addEventListener('input', refresh); for (const id of ['n', 'by', 'note', 'who']) $(id).addEventListener('input', message);
$('by').min = new Date().toLocaleDateString('en-CA');
$('copy').onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(message()); } catch { ok = false; } $('copy').textContent = ok ? 'Copied' : 'Select the text above'; setTimeout(() => { $('copy').textContent = 'Copy the text'; }, 2000); };

// Design tools
$('letters').onclick = e => { const b = e.target.closest('button'); if (!b || !design) return; design.art.font = b.dataset.f; [...$('letters').children].forEach(c => press(c, c === b)); refresh(); };
const NAMES = { '#ffffff': 'White', '#ffd23f': 'Yellow', '#520b2d': 'Wine', '#1f56d8': 'Blue', '#e5203f': 'Red', '#8fd3ff': 'Light blue', '#137a55': 'Green', '#f6c667': 'Gold', '#e4e7ee': 'Silver', '#f2ab93': 'Rose gold' };
const swatch = (c, on, go) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.style.setProperty('--c', c); b.innerHTML = '<i></i>'; b.setAttribute('aria-label', NAMES[c]); press(b, on); b.onclick = () => { [...b.parentNode.children].forEach(q => press(q, q === b)); go(); }; return b; };
function tints() { const c = kind === 'other' ? [] : view.colours(); $('tints').hidden = c.length < 2; $('tints').setAttribute('aria-label', kind === 'pendant' ? 'Metal' : 'Colour'); $('tints').replaceChildren(...(c.length < 2 ? [] : c.map((x, i) => swatch(x, i === view.colour, () => { view.colour = i; })))); }
['#520b2d', '#e5203f', '#1f56d8', '#137a55', '#ffd23f', '#ffffff'].forEach((c, i) => $('pens').append(swatch(c, !i, () => { design.art.ink = c; refresh(); })));
function setPen(v) { pen = v; press($('draw'), v); $('draw').textContent = v ? 'Done drawing' : 'Add a drawing'; $('pens').hidden = !v; $('stage').classList.toggle('pen', v); if (view) view.pen = v; $('hint').textContent = v ? 'Draw on the preview with your finger or mouse.' : ''; }
$('draw').onclick = () => { if (!view) return; setPen(!pen); refresh(); if (pen) { const r = $('stage').getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) $('stage').scrollIntoView({ block: 'center' }); } };
$('photo').onclick = () => $('file').click();
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f || !design) return; try { design.setPhoto(await createImageBitmap(f)); $('hint').textContent = 'The photo stays on your device until you send it.'; refresh(); } catch { $('hint').textContent = 'That photo wouldn’t open. Try a JPG or PNG.'; } };
$('clear').onclick = () => { design.art.strokes = []; design.setPhoto(null); $('hint').textContent = ''; refresh(); };
$('save').onclick = () => view.picture().toBlob(async b => {
  const f = new File([b], 'my-idea.png', { type: 'image/png' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch {} return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
});

const watch = new IntersectionObserver(async l => {
  if (!l.some(x => x.isIntersecting)) return; watch.disconnect();
  try {
    const [a, s] = await Promise.all([import('./art.js'), import('./stage.js'), ...['Oleo', 'Corben', 'Brush'].map(f => document.fonts.load(`40px ${f}`))]); design = a;
    view = s.preview($('stage'), $('gl'), {
      down(p) { line = { c: a.art.ink, w: 24, p: [p] }; a.art.strokes.push(line); refresh(); },
      move(p) { if (!line) { line = { c: a.art.ink, w: 24, p: [] }; a.art.strokes.push(line); } const q = line.p[line.p.length - 1]; if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < 7) return; line.p.push(p); refresh(); },
      up() { line = null; },
    });
  } catch (e) { console.warn(e); view = false; for (const id of ['letters', 'tints', 'photo', 'draw']) $(id).hidden = true; }
  pick(kind);
}, { rootMargin: '900px' });
watch.observe($('ask')); pick(kind);
