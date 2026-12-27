// The room: each lane runs to the vanishing point (vx, vy), so one scale value places the machine.
const ROOMS = {
  desk: {w:2400,h:820,cy:278,mx:1350,my:24,vx:1200,vy:-128.45,fy:378.26,fl:1307.04,fw:176.31,front:.937},
  phone: {w:1080,h:780,cy:188,mx:460,my:36,vx:540,vy:-160.6,fy:288.84,fl:488.8,fw:143.36,front:.935}
};
const canvas = document.querySelector('.room canvas'), ctx = canvas.getContext('2d');
const small = matchMedia('(max-width:760px), (max-aspect-ratio:1/1)'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const START = 2.7;
let room, clean, machine, scale = still ? 1 : START, turn = 0;

const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

function draw() {
  if (!clean) return;
  const r = room, k = canvas.width / r.w;
  ctx.setTransform(k, 0, 0, k, 0, 0);
  ctx.clearRect(0, 0, r.w, r.h);
  const edge = (n, s) => [r.vx + (r.fl + n * r.fw - r.vx) * s, r.vy + (r.fy - r.vy) * s];
  // where the machine's front edge sits, as a scale of the far wall line
  const wheels = r === ROOMS.desk ? 1.512 : 1.588;
  const front = Math.max(1, wheels * r.front * scale), near = 6;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-10, 0); ctx.lineTo(edge(0, 1)[0], 0);
  for (const p of [edge(0, 1), edge(0, front), edge(1, front), edge(1, near), edge(0, near)]) ctx.lineTo(...p);
  ctx.lineTo(-10, r.h * 9); ctx.closePath(); ctx.clip();
  ctx.drawImage(clean, 0, r.cy);
  ctx.restore();
  ctx.drawImage(machine, r.vx + (r.mx - r.vx) * scale, r.vy + (r.my - r.vy) * scale, machine.width * scale, machine.height * scale);
}

function size() {
  const b = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.min(room.w, Math.round(b.width * d));
  canvas.height = Math.round(canvas.width * room.h / room.w);
  draw();
}

async function setRoom() {
  const mine = ++turn, name = small.matches ? 'phone' : 'desk';
  const pics = await Promise.all([load(`img/${name}-clean.webp`), load(`img/${name}-machine.webp`)]);
  if (mine !== turn) return;
  room = ROOMS[name]; [clean, machine] = pics; size();
  if (scale > 1) requestAnimationFrame(t0 => requestAnimationFrame(function go(t) {
    if (mine !== turn) return;
    const p = Math.min(1, Math.max(0, (t - t0) / 2600));
    scale = 1 + (START - 1) * Math.pow(1 - p, 2.4);
    draw();
    if (p < 1) requestAnimationFrame(go);
  }));
}
small.addEventListener('change', setRoom);
addEventListener('resize', () => room && size());
setRoom().catch(() => {});

// The request: the message follows the choices until the visitor edits it.
const form = document.getElementById('ask'), msg = document.getElementById('msg'), rooms = document.getElementById('rooms');
const sms = document.getElementById('sms'), mail = document.getElementById('mail'), copy = document.getElementById('copy');
let edited = false;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

function links() {
  const body = encodeURIComponent(msg.value);
  sms.href = `sms:+12049528357?&body=${body}`;
  mail.href = `mailto:tavol.canada@gmail.com?subject=${encodeURIComponent('Carpet cleaning')}&body=${body}`;
}
function write() {
  if (!edited) {
    const n = +rooms.value, what = [...form.querySelectorAll('[name=what]:checked')].map(i => i.value);
    const area = form.elements.area.value.trim(), when = form.elements.when.value.trim();
    msg.value = `Hi, I'd like my carpets cleaned: ${n} ${n === 1 ? 'room' : 'rooms'}${area ? ` in ${area}` : ''}.`
      + (what.length ? ` They have ${list(what)}.` : '')
      + (when ? ` A good time for me: ${when}.` : '')
      + ' How many hours would it take, and when could you come?';
  }
  links();
}
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('input', e => { if (e.target === msg) edited = msg.value.trim() !== ''; write(); });
form.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => {
  rooms.value = Math.min(20, Math.max(1, +rooms.value + +b.dataset.d)); write();
}));
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(msg.value); copy.textContent = 'Copied'; }
  catch { msg.focus(); msg.select(); copy.textContent = 'Selected'; }
  setTimeout(() => copy.textContent = 'Copy', 1800);
});
write();
