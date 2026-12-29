const S = [
  ['clearing', 'Land clearing', 'Trees, brush, overgrowth and debris come out, so you’re left with a clean lot you can work on.', 'A lot half covered in bush and half cleared, with stumps, stacked logs and an excavator'],
  ['foundation', 'Foundation prep', 'The site is dug, levelled and graded, so your build starts on solid ground.', 'A square pit dug and levelled with gravel and wooden forms, ready for a foundation'],
  ['trench', 'Trenching', 'Trenches dug for drainage, water, power and other lines, to the depth the job calls for.', 'A trench dug beside a house with a blue pipe laid at the bottom'],
  ['grading', 'Grading', 'The ground is shaped so rain and meltwater run away from your house and garage. The blue arrows show where the water goes.', 'Bare ground sloped away from a house, with blue arrows showing water draining to a ditch'],
  ['driveway', 'Driveways', 'The ground is prepared and the driveway goes in, from the road to your door.', 'A new gravel driveway running up to a house garage'],
  ['landscape', 'Landscaping', 'Design and installation of the finished yard, so the property is left clean and complete.', 'A finished yard with lawn, walkway, planted beds, a small stone wall and a driveway']
];
const $ = id => document.getElementById(id), picked = new Set();
let cur = 0;
const tick = '<i aria-hidden="true"><svg viewBox="0 0 22 22"><path d="M3 12l5 5L19 5" fill="none" stroke="currentColor" stroke-width="3.500"/></svg></i>';

S.forEach(([k, name, , alt], i) => {
  const im = new Image(1530, 1190);
  im.alt = alt; im.dataset.src = `lot-${k}.webp`;
  $('stage').append(im);
  const b = document.createElement('button');
  Object.assign(b, {type: 'button', id: 'tab-' + k, innerHTML: `<span>${name}</span>${tick}`});
  b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel');
  b.onclick = () => show(i);
  $('tabs').append(b);
  const l = document.createElement('label');
  l.innerHTML = `<input type="checkbox" value="${k}"><span>${name}</span>`;
  l.firstChild.onchange = e => { e.target.checked ? picked.add(k) : picked.delete(k); sync(); };
  $('need').append(l);
});
const tabs = [...$('tabs').children], pics = [...$('stage').children];
const load = im => { if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } };

function show(i) {
  cur = i;
  load(pics[i]);
  pics.forEach((p, j) => { p.classList.toggle('on', j === i); p.setAttribute('aria-hidden', j !== i); });
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
  $('panel').setAttribute('aria-labelledby', tabs[i].id);
  $('desc').textContent = S[i][2];
  sync();
}
$('tabs').onkeydown = e => {
  const d = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[e.key];
  if (!d) return;
  e.preventDefault(); show((cur + d + S.length) % S.length); tabs[cur].focus();
};
$('add').onclick = () => { const k = S[cur][0]; picked.has(k) ? picked.delete(k) : picked.add(k); sync(); };

function sync() {
  const on = picked.has(S[cur][0]);
  $('add').setAttribute('aria-pressed', on);
  $('add').textContent = on ? 'Added to your estimate' : 'Add to my estimate';
  S.forEach(([k], i) => tabs[i].classList.toggle('in', picked.has(k)));
  $('need').querySelectorAll('input').forEach(c => c.checked = picked.has(c.value));
  message();
}
function message() {
  const need = S.filter(s => picked.has(s[0])).map(s => s[1].toLowerCase());
  const size = document.querySelector('[name=size]:checked')?.value;
  const v = id => $(id).value.trim();
  const m = ['Hi, I’d like a free estimate.'];
  if (need.length) m.push('Work: ' + need.join(', '));
  if (size) m.push('Size: ' + size);
  if (v('where')) m.push('Where: ' + v('where'));
  if (v('when')) m.push('When: ' + v('when'));
  if (v('more')) m.push(v('more'));
  const t = m.join('\n'), q = encodeURIComponent(t);
  $('msg').textContent = t;
  $('sms').href = 'sms:+16134019321?&body=' + q;
  $('wa').href = 'https://wa.me/16134019321?text=' + q;
  $('mail').href = 'mailto:brownes.excavation@gmail.com?subject=' + encodeURIComponent('Estimate request') + '&body=' + encodeURIComponent(t.replace(/\n/g, '\r\n'));
}
$('estimate').addEventListener('input', message);
$('estimate').addEventListener('submit', e => e.preventDefault());
show(0);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { pics.forEach(load); o.disconnect(); } }, {rootMargin: '300px'}).observe($('stage'));
