const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let fr = false, pickBust = null;

// Clipper guard number and the length it leaves, in millimetres.
const GUARDS = [[1, 3], [2, 6], [3, 10], [4, 13], [6, 19], [8, 25]];
// English, French, length on the drawing.
const TOPS = { short: ['Short', 'Court', 20], medium: ['Medium', 'Moyen', 46], long: ['Long', 'Long', 92] };
const BEARDS = { none: ['None', 'Aucune', 0], stubble: ['Stubble', '3 jours', 4], short: ['Short', 'Courte', 13], full: ['Full', 'Longue', 44] };
const SERVICES = { cut: ['Haircut', 'Coupe'], beard: ['Beard trim', 'Barbe'], shave: ['Razor shave', 'Rasage'], other: ['Something else', 'Autre chose'] };
const MODES = { show: ['Show my cut', 'Montrer ma coupe'], later: ['Decide there', 'Décider sur place'] };
const PEOPLE = [['Cyndi', '204-297-9682'], ['Debbie', '204-918-7629'], ['Angela', '204-996-6828'], ['Arlene', '204-250-4247']];
const state = { service: 'cut', mode: 'show', side: '2', top: 'medium', beard: 'short', who: '0' };

function request() {
  const { service, mode, side, top, beard } = state;
  if (service === 'shave') return fr ? 'j’aimerais un rasage à l’ancienne' : 'I’d like a straight razor shave';
  if (service === 'other') return fr ? 'j’aimerais prendre rendez-vous' : 'I’d like to book a time with you';
  if (service === 'beard') return fr
    ? `j’aimerais faire tailler ma barbe ${{ stubble: 'façon trois jours', short: 'court', full: 'en la gardant longue' }[beard]}`
    : `I’d like a beard trim, ${{ stubble: 'down to stubble', short: 'kept short', full: 'keeping it full' }[beard]}`;
  if (mode === 'later') return fr ? 'j’aimerais une coupe' : 'I’d like a haircut';
  if (fr) return `j’aimerais une coupe : numéro ${side} sur les côtés, ${{ short: 'court', medium: 'mi-long', long: 'long' }[top]} sur le dessus${{ none: '', stubble: ' et une barbe de trois jours', short: ' et la barbe courte', full: ' et la barbe longue, bien taillée' }[beard]}`;
  const chin = { none: '', stubble: ', and my beard down to stubble', short: ', and a short beard', full: ', and a tidy-up on a full beard' }[beard];
  return `I’d like a haircut: number ${side} on the sides${chin ? ',' : ' and'} ${top} on top${chin}`;
}

function segment(box, key, items) {
  box.innerHTML = '';
  for (const [k, label] of items) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.k = k; b.innerHTML = label;
    b.onclick = () => { state[key] = k; update(); };
    box.append(b);
  }
  box.dataset.key = key;
}
const words = o => Object.entries(o).map(([k, v]) => [k, v[+fr]]);
function build() {
  segment($('#service'), 'service', words(SERVICES));
  segment($('#mode'), 'mode', words(MODES));
  segment($('#fs-side .seg'), 'side', GUARDS.map(g => [String(g[0]), g[0]]));
  segment($('#fs-top .seg'), 'top', words(TOPS));
  segment($('#fs-beard .seg'), 'beard', words(BEARDS));
  segment($('#people'), 'who', PEOPLE.map(([n, t], i) => [String(i), `<b>${n}</b><span>${t}</span>`]));
}

function update() {
  const { service, mode } = state;
  if (service === 'beard' && state.beard === 'none') state.beard = 'short';
  document.querySelectorAll('[data-key]').forEach(box => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === state[box.dataset.key])));
  const picking = service === 'beard' || (service === 'cut' && mode === 'show');
  $('#detail').hidden = service === 'shave' || service === 'other';
  $('#detail').classList.toggle('plain', !picking);
  $('#pickBust').hidden = $('#options').hidden = !picking;
  $('#decide').hidden = $('#fs-side').hidden = $('#fs-top').hidden = service !== 'cut';
  $('#fs-beard [data-k=none]').hidden = service === 'beard';
  const mm = GUARDS.find(g => String(g[0]) === state.side)[1];
  $('#mm').textContent = fr ? `environ ${mm} mm` : `about ${mm} mm`;

  const [name, num] = PEOPLE[state.who], digits = `+1${num.replace(/\D/g, '')}`;
  const text = fr ? `Bonjour ${name}, ${request()}. Quand êtes-vous libre ?` : `Hi ${name}, ${request()}. When can you fit me in?`;
  $('#msg').textContent = text;
  $('#sms').textContent = fr ? `Texter ${name}` : `Text ${name}`;
  $('#tel').textContent = fr ? `Appeler ${name}` : `Call ${name}`;
  $('#sms').href = `sms:${digits}?&body=${encodeURIComponent(text)}`;
  $('#tel').href = `tel:${digits}`;
  if (picking) pickBust?.style(state);
}

document.querySelectorAll('[data-fr]').forEach(e => { e.dataset.en = e.textContent; });
$('#lang').onclick = () => {
  fr = !fr;
  document.documentElement.lang = fr ? 'fr' : 'en';
  document.querySelectorAll('[data-fr]').forEach(e => { e.textContent = fr ? e.dataset.fr : e.dataset.en; });
  const l = $('#lang');
  l.textContent = fr ? 'EN' : 'FR'; l.lang = fr ? 'en' : 'fr';
  l.setAttribute('aria-label', fr ? 'View this page in English' : 'Voir la page en français');
  $('#people').setAttribute('aria-label', fr ? 'L’équipe' : 'Hairstylists');
  build(); update();
};

/* The head. Hair is planted once; a new style only changes how long each hair is. */
class Bust {
  static plant() {
    const g = document.createElement('canvas').getContext('2d');
    const head = new Path2D($('#headpath').getAttribute('d'));
    const zones = {
      top: new Path2D('M296 122C262 128 244 118 226 122C160 128 100 132 40 160L40 0H330V122Z'),
      side: new Path2D('M262 116C254 130 256 146 246 152C230 156 222 168 219 190L216 246L200 246C206 220 204 184 180 184C156 186 152 214 158 246C160 262 150 276 138 292C128 312 124 336 122 350L40 360V150C110 126 190 118 262 116Z'),
      beard: new Path2D('M218 236C222 266 236 288 262 292C284 292 296 268 324 265L334 279C322 282 306 278 298 284C290 290 300 300 316 300C318 306 322 312 316 318L324 332L334 376L232 382C206 350 196 300 201 246Z')
    };
    const rows = [];
    const add = (zone, gap) => {
      for (let y = 20; y < 390; y += gap) for (let x = 40; x < 345; x += gap) {
        const X = x + rnd(0, gap), Y = y + rnd(0, gap);
        if (!g.isPointInPath(head, X, Y) || !g.isPointInPath(zones[zone], X, Y)) continue;
        let a, drop = .1, full = 60;
        if (zone === 'top') { const u = clamp((X - 80) / 215, 0, 1); a = -2.75 + u * 1.05 + rnd(-.16, .16); drop = .34 + (1 - u) * .35; full = 95; }
        else if (zone === 'side') a = 1.95 + (220 - X) * .0022 + rnd(-.2, .2);
        else a = clamp(1.75 - (X - 200) * .008, .75, 1.75) + rnd(-.22, .22);
        rows.push({ zone, k: zone === 'side' ? .3 + .7 * (1 - ease(Y, 235, 345)) : zone === 'beard' ? .45 + .55 * ease(Y, 240, 330) : 1, v: rnd(.86, 1.1),
          r: [X, Y, a, full, rnd(1.5, 2.8), Math.random(), Math.random(), rnd(.01, .06), drop] });
      }
    };
    add('beard', 3); add('side', 2.9); add('top', 2.9);
    const rank = { beard: 0, side: 1, top: 2 };
    return rows.sort((p, q) => rank[p.zone] - rank[q.zone] || (p.zone === 'top' ? p.r[0] - q.r[0] : q.r[1] - p.r[1]));
  }
  constructor(box, roots, look) {
    this.roots = roots; this.h = new Hair(box.querySelector('canvas'));
    this.l = this.h.layer(roots.map(m => m.r)); this.tip = new Float32Array(roots.length);
    this.style(look); this.l.len.set(this.tip);
    new ResizeObserver(() => {
      this.h.resize();
      if (!this.h.w) return;
      this.h.view = [this.h.w * .15 / 1.3, this.h.h * .15 / 1.3, this.h.w / 1.3 / 420];
      this.h.draw(this.l);
    }).observe(box);
  }
  style({ side, top, beard }) {
    const mm = GUARDS.find(g => String(g[0]) === side)[1], L = { side: mm * 1.45 + 1.5, top: TOPS[top][2], beard: BEARDS[beard][2] };
    this.roots.forEach((m, i) => { this.tip[i] = L[m.zone] * m.k * m.v; });
    if (this.h.w && !this.id) this.id = requestAnimationFrame(t => { this.t = t; this.step(t); });
  }
  step(t) {
    const n = this.l.len, k = still ? 1 : 1 - Math.exp(-Math.min(.05, (t - this.t) / 1000 || .016) * 11);
    let far = 0;
    for (let i = 0; i < n.length; i++) { n[i] += (this.tip[i] - n[i]) * k; far = Math.max(far, Math.abs(this.tip[i] - n[i])); }
    this.t = t; this.h.draw(this.l);
    this.id = far > .15 ? requestAnimationFrame(t => this.step(t)) : 0;
  }
}

build(); update();
try {
  const roots = Bust.plant();
  new Bust($('#heroBust'), roots, { side: '2', top: 'long', beard: 'full' });
  pickBust = new Bust($('#pickBust'), roots, state);
} catch (e) { document.documentElement.classList.add('nogl'); } // no WebGL2: the page works without the pictures
