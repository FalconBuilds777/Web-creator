(() => {
const $ = id => document.getElementById(id);
const tick = '<svg aria-hidden="true"><use href="#tick"/></svg>';

// jobs are things a customer can point out, not a list of what Everfresh sells
const ROOMS = {
  bedroom:  {name: 'Bedroom', many: 'bedrooms', jobs: ['Change the sheets', 'Under the bed', 'Dusting', 'Mirrors']},
  bathroom: {name: 'Bathroom', many: 'bathrooms', jobs: ['Tub and shower', 'Toilet', 'Tile and grout', 'Mirror and taps']},
  living:   {name: 'Living room', jobs: ['Under the sofa', 'Dusting', 'Vacuuming', 'Inside of windows']},
  kitchen:  {name: 'Kitchen', jobs: ['Inside the oven', 'Inside the fridge', 'Cupboard fronts', 'Floor']},
  basement: {name: 'Basement', jobs: ['Vacuuming', 'Dusting', 'Cobwebs', 'Stairs']},
  laundry:  {name: 'Laundry', jobs: ['Behind the machines', 'Floor', 'Sink', 'Shelves']},
  hall:     {name: 'Entry and hallway', jobs: ['Salt and boot marks', 'Stairs', 'Front door', 'Closet floor']}
};
const ONE = {
  often: ['Just once', 'Every week', 'Every two weeks', 'Every month'],
  pets: ['No pets', 'Dog', 'Cat', 'Other pets'],
  time: ['Morning', 'Afternoon', 'Any time']
};
const s = {rooms: {}, often: '', pets: '', time: ''};
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const low = t => t[0].toLowerCase() + t.slice(1);
const chosen = () => Object.keys(ROOMS).filter(k => s.rooms[k]);
const label = k => s.rooms[k].n > 1 ? `${s.rooms[k].n} ${ROOMS[k].many}` : low(ROOMS[k].name);

const chip = (text, on, act) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip'; b.innerHTML = tick; b.append(text);
  b.setAttribute('aria-pressed', on);
  b.onclick = () => act(b);
  return b;
};

function toggle(k) {
  if (s.rooms[k]) delete s.rooms[k]; else s.rooms[k] = {n: 1, jobs: []};
  drawRooms(); drawText();
}

const roomChips = Object.fromEntries(Object.keys(ROOMS).map(k => {
  const b = chip(ROOMS[k].name, false, () => toggle(k));
  $('rooms').append(b);
  return [k, b];
}));
const homeButtons = [...document.querySelectorAll('.rm')];
homeButtons.forEach(b => b.onclick = () => toggle(b.dataset.room));

const cards = {};
function card(k) {
  const r = ROOMS[k], st = s.rooms[k], d = document.createElement('div');
  d.className = 'det';
  d.innerHTML = `<div class="hd"><h3>${r.name}</h3></div><p class="hint">Anything that needs extra attention?</p><div class="chips"></div>`;
  if (r.many) {
    const w = document.createElement('div');
    w.className = 'step';
    w.innerHTML = `<button type="button" aria-label="Fewer ${r.many}">−</button><output aria-label="Number of ${r.many}">1</output><button type="button" aria-label="More ${r.many}">+</button>`;
    const [less, out, more] = w.children;
    const set = v => { st.n = v; out.value = v; less.disabled = v < 2; more.disabled = v > 7; roomLine(); drawText(); };
    less.onclick = () => set(st.n - 1); more.onclick = () => set(st.n + 1);
    less.disabled = true;
    d.firstChild.append(w);
  }
  r.jobs.forEach(j => d.lastChild.append(chip(j, false, b => {
    const on = !st.jobs.includes(j);
    st.jobs = r.jobs.filter(x => x === j ? on : st.jobs.includes(x));
    b.setAttribute('aria-pressed', on); drawText();
  })));
  return d;
}
function roomLine() {
  const on = chosen(), t = list(on.map(label));
  $('picked').textContent = on.length ? t[0].toUpperCase() + t.slice(1) : 'Tap the rooms you want cleaned.';
  $('go').hidden = !on.length;
}
function drawRooms() {
  const on = chosen();
  $('home').classList.toggle('some', on.some(k => k !== 'hall'));
  document.querySelectorAll('[data-lit]').forEach(e => e.classList.toggle('on', !!s.rooms[e.dataset.lit]));
  homeButtons.forEach(b => b.setAttribute('aria-pressed', !!s.rooms[b.dataset.room]));
  for (const k in ROOMS) {
    roomChips[k].setAttribute('aria-pressed', !!s.rooms[k]);
    if (!s.rooms[k] && cards[k]) { cards[k].remove(); delete cards[k]; }
    if (s.rooms[k] && !cards[k]) cards[k] = card(k);
  }
  on.forEach((k, i) => { if ($('details').children[i] !== cards[k]) $('details').insertBefore(cards[k], $('details').children[i] || null); });
  roomLine();
}

document.querySelectorAll('[data-one]').forEach(g => {
  const k = g.dataset.one;
  ONE[k].forEach(v => g.append(chip(v, false, b => {
    s[k] = s[k] === v ? '' : v;
    [...g.children].forEach(c => c.setAttribute('aria-pressed', c === b && !!s[k]));
    drawText();
  })));
});

const now = new Date(), iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
$('day').min = iso(now);

function drawText() {
  const on = chosen(), name = $('name').value.trim(), area = $('area').value.trim(), note = $('note').value.trim();
  const out = [`Hi Everfresh${name ? `, this is ${name}` : ''}. I'd like a price for cleaning ${on.length ? `my home: ${list(on.map(label))}` : 'my home'}.`];
  on.filter(k => s.rooms[k].jobs.length).forEach(k => out.push(`${ROOMS[k].name}: please look at ${list(s.rooms[k].jobs.map(low))}.`));
  if (s.often) out.push(`How often: ${low(s.often)}.`);
  if (s.pets) out.push(`Pets: ${s.pets === 'No pets' ? 'none' : low(s.pets)}.`);
  const day = $('day').value && new Date($('day').value + 'T12:00').toLocaleDateString('en-CA', {weekday: 'long', month: 'long', day: 'numeric'});
  if (day || s.time) out.push(`Best time: ${[day, s.time && (day ? low(s.time) : s.time.toLowerCase())].filter(Boolean).join(', ')}.`);
  if (area) out.push(`Neighbourhood: ${area}.`);
  if (note) out.push(note);
  const t = out.join('\n'), e = encodeURIComponent(t);
  $('text').textContent = t;
  $('wa').href = 'https://wa.me/?text=' + e;
  $('sms').href = 'sms:?&body=' + e;
  $('mail').href = 'mailto:?subject=' + encodeURIComponent('House cleaning price') + '&body=' + e;
}
['day', 'name', 'area', 'note'].forEach(i => $(i).addEventListener('input', drawText));

$('copy').onclick = async () => {
  let ok = true;
  try { await navigator.clipboard.writeText($('text').textContent); }
  catch { getSelection().selectAllChildren($('text')); ok = false; }
  $('status').textContent = ok ? 'Copied. Paste it into any chat or email.' : 'The message is selected, so you can copy it now.';
};

// The New Year offer hides itself in mid January
$('ny').hidden = now.getMonth() < 11 && !(now.getMonth() === 0 && now.getDate() < 16);
$('nybtn').onclick = () => {
  const t = 'It\'s a clean after Christmas, ready for the New Year.';
  if (!$('note').value.includes(t)) $('note').value = ($('note').value + ' ' + t).trim();
  drawText();
};

new IntersectionObserver(([e]) => $('bar').classList.toggle('up', !e.isIntersecting && e.boundingClientRect.top < 0)).observe(document.querySelector('.hero'));
drawText();
})();
