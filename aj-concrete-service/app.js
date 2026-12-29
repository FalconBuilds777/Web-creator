// name, then x and y in percent on the wide picture and on the phone picture
const W = [
  ['Driveway', [27, 54, 23, 48]], ['Curb', [13, 68, 12, 70]], ['Sidewalk', [29.5, 84, 33, 79]], ['Walkway', [44, 57, 48, 60]],
  ['Patio', [73, 32, 79, 36]], ['Garage pad', [61.8, 9, 65, 16]], ['Retaining wall', [86, 47, 82, 53]], ['Basement floor', [52, 34, 46, 35]],
  ['Footings'], ['Concrete repair'], ['Commercial work']
];
const F = [
  ['broom', 'Broom finish', 'Fine brushed lines that give tires and boots some grip. Simple and clean.', 'The driveway in plain grey concrete with fine brushed lines'],
  ['stone', 'Stamped stone', 'Coloured concrete pressed with the pattern of cut stone.', 'The same driveway stamped and coloured like cut stone'],
  ['brick', 'Stamped brick', 'Rows of brick pressed into one solid slab, so there are no loose bricks to shift.', 'The same driveway stamped and coloured like red brick']
];
const $ = id => document.getElementById(id), picked = new Set(), btns = [];
let cur = 1, finish = null;

function toggle(name, box, pos) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = name; b.dataset.w = name;
  if (pos) { b.className = 'spot'; ['--x', '--y', '--px', '--py'].forEach((k, i) => b.style.setProperty(k, pos[i] + '%')); }
  b.onclick = () => { picked.has(name) ? picked.delete(name) : picked.add(name); sync(); };
  btns.push(b); box.append(b);
}
W.forEach(([n], i) => { toggle(n, i < 8 ? $('yard') : $('extra'), W[i][1]); });
W.forEach(([n]) => toggle(n, $('need')));

F.forEach(([k, name, text, alt], i) => {
  const im = new Image(1400, 1000); im.loading = 'lazy'; im.alt = alt; im.src = `finish-${k}.webp`; $('view').append(im);
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<b>${name}</b><span>${text}</span>`;
  b.onclick = () => { cur = i; if (finish !== null) finish = i; sync(); };
  $('opts').append(b);
});
$('use').onclick = () => { finish = finish === cur ? null : cur; sync(); };

function sync() {
  btns.forEach(b => b.setAttribute('aria-pressed', picked.has(b.dataset.w)));
  const n = picked.size;
  $('count').textContent = n ? `${n} ${n > 1 ? 'things' : 'thing'} in your estimate` : 'Nothing picked yet';
  [...$('view').children].forEach((m, i) => { m.classList.toggle('on', i === cur); m.setAttribute('aria-hidden', i !== cur); });
  [...$('opts').children].forEach((b, i) => b.setAttribute('aria-pressed', i === cur));
  $('use').setAttribute('aria-pressed', finish !== null);
  $('use').textContent = finish !== null ? 'Added to your estimate' : 'Add this finish to my estimate';
  message();
}
function message() {
  const v = id => $(id).value.trim(), l = +v('len'), w = +v('wid'), t = +v('thk');
  const m = ['Hi, I’d like a free estimate.'];
  if (picked.size) m.push('Work: ' + W.filter(x => picked.has(x[0])).map(x => x[0].toLowerCase()).join(', '));
  if (finish !== null) m.push('Finish: ' + F[finish][1].toLowerCase());
  if (l > 0 && w > 0) {
    const a = Math.round(l * w), y = (l * w * t / 324).toFixed(1);
    $('sum').textContent = `${a.toLocaleString('en-CA')} square feet, about ${y} cubic yards of concrete`;
    m.push(`Size: ${l} × ${w} ft, ${t} in thick (${a.toLocaleString('en-CA')} sq ft)`);
  } else $('sum').textContent = 'Add the length and width to see how much concrete it takes.';
  if (v('where')) m.push('Where: ' + v('where'));
  if (v('when')) m.push('When: ' + v('when'));
  if (v('more')) m.push(v('more'));
  const s = m.join('\n');
  $('msg').textContent = s;
  $('sms').href = 'sms:+13062413736?&body=' + encodeURIComponent(s);
  $('mail').href = 'mailto:ajconcreteservice.yxe@gmail.com?subject=' + encodeURIComponent('Estimate request') + '&body=' + encodeURIComponent(s.replace(/\n/g, '\r\n'));
}
$('estimate').addEventListener('input', message);
$('estimate').addEventListener('submit', e => e.preventDefault());
sync();
