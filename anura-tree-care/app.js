const $ = id => document.getElementById(id);
const JOBS = ['dead', 'roof', 'crack', 'hedge', 'lean', 'plant'];
const SEASONS = ['spring', 'summer', 'fall', 'winter'];

const T = {
  en: {
    h1: 'What does your tree need?', tag: 'Concept by Falcon Builds, not the official site', call: 'Call',
    start: ['Tap a spot in the yard', 'Watch the fix, and it goes on your quote. Drag to look around.'],
    first: 'Show me one', next: 'Next spot', undo: 'Undo', go: n => `Quote (${n})`,
    done: ['That’s a tidy yard', 'All six jobs are on your quote. Send it whenever you like.'],
    seasons: ['Spring', 'Summer', 'Fall', 'Winter'], seasonLabel: 'Season',
    spots: {
      dead: ['Dead top', 'Bare wood in a leafy tree can drop without warning. Pruning takes it out.'],
      roof: ['Branch on the roof', 'It rubs shingles every time the wind blows. Pruning gives the house some room.'],
      crack: ['Cracked in a storm', 'A hanging limb needs a look before anyone walks under it.'],
      hedge: ['Shaggy hedge', 'A trim brings back straight sides and a flat top.'],
      lean: ['Dead and leaning', 'When a tree can’t be saved, it comes down safely.'],
      plant: ['Empty spot', 'Pick a young tree that fits the space it will grow into.']
    },
    jobsN: { dead: 'Prune dead wood', roof: 'Clear the roof', crack: 'Storm damage', hedge: 'Trim a hedge', lean: 'Remove a tree', plant: 'Plant a tree' },
    line: { dead: 'prune out dead wood', roof: 'clear branches off the roof', crack: 'check storm damage', hedge: 'trim a hedge', lean: 'remove a tree', plant: 'plant a tree' },
    talls: ['Shorter than me', 'Up to the roof', 'Above the roof'], tallsM: ['The tree is shorter than me.', 'The tree is about as tall as the roof.', 'The tree is taller than the roof.'],
    nears: ['House', 'Fence', 'Power line', 'Nothing'], nearsM: ['It’s close to the house.', 'It’s close to a fence.', 'It’s close to a power line.', 'Nothing is close to it.'],
    hi: 'Hi Anura Tree Care,', need: 'I’d like a quote to', and: ' and ', empty: 'I’d like a quote for some tree work.', at: w => `I’m at ${w}.`, bye: 'When could you come and look?', subj: 'Quote for tree work',
    qh: 'Your quote request, already written.', qp: 'Tick what you need. The message writes itself, and you send it from your own phone.',
    jobs: 'Jobs', tall: 'How tall is the tree?', near: 'What is it close to?', where: 'Your street or neighbourhood',
    hydro: 'Stay well away from branches near a power line, and call Manitoba Hydro first.',
    sms: 'Text it', mail: 'Email it', nothing: 'Nothing goes out until you press send in your own app. Add a photo there if you have one.',
    eToday: 'Can I prune my elm today?', eMonth: m => `Can I prune my elm in ${m}?`, yes: 'Yes.', no: 'Not yet.', yesT: 'Yes, until March 31.', noT: 'Wait for August 1.',
    ew: 'Elms shouldn’t be pruned in Winnipeg from April 1 to July 31. Waiting helps slow Dutch elm disease.', es: 'City of Winnipeg guidance',
    open: 'Open now, until 9 pm', shut: 'Closed now, opens at 7:30 am',
    hours: 'Hours', hoursv: 'Every day, 7:30 am to 9 pm. Holidays can differ.', email: 'Email', post: 'Mail', office: 'Office 3, PO Box 110', work: 'Work',
    workv: 'Pruning, hedging, planting, tree removals, emergency removals, storm damage assessment and project advice. Manitoba certified and insured.',
    foot: 'Website concept by Falcon Builds. Business details come from public directory listings. The yard and the frog are drawn in code, not photos of the company’s work.'
  },
  fr: {
    h1: 'Que faut-il à votre arbre ?', tag: 'Concept de Falcon Builds, pas le site officiel', call: 'Appeler',
    start: ['Touchez un point dans la cour', 'Regardez le résultat, et il s’ajoute à votre demande. Glissez pour tourner.'],
    first: 'Montrez-moi', next: 'Suivant', undo: 'Annuler', go: n => `Devis (${n})`,
    done: ['Une cour impeccable', 'Les six travaux sont dans votre demande. Envoyez-la quand vous voulez.'],
    seasons: ['Printemps', 'Été', 'Automne', 'Hiver'], seasonLabel: 'Saison',
    spots: {
      dead: ['Cime morte', 'Du bois mort peut tomber sans prévenir. L’élagage l’enlève.'],
      roof: ['Branche sur le toit', 'Elle frotte les bardeaux à chaque coup de vent. L’élagage dégage la maison.'],
      crack: ['Cassée par l’orage', 'Une branche suspendue doit être vérifiée avant que quelqu’un passe dessous.'],
      hedge: ['Haie en broussaille', 'Une taille lui redonne des côtés droits et un dessus plat.'],
      lean: ['Mort et penché', 'Quand un arbre ne peut pas être sauvé, on l’abat en sécurité.'],
      plant: ['Place libre', 'Choisissez un jeune arbre adapté à l’espace où il va grandir.']
    },
    jobsN: { dead: 'Enlever le bois mort', roof: 'Dégager le toit', crack: 'Dégâts d’orage', hedge: 'Tailler une haie', lean: 'Abattre un arbre', plant: 'Planter un arbre' },
    line: { dead: 'enlever du bois mort', roof: 'dégager le toit', crack: 'vérifier des dégâts d’orage', hedge: 'tailler une haie', lean: 'abattre un arbre', plant: 'planter un arbre' },
    talls: ['Plus petit que moi', 'Jusqu’au toit', 'Plus haut que le toit'], tallsM: ['L’arbre est plus petit que moi.', 'L’arbre arrive à peu près au toit.', 'L’arbre dépasse le toit.'],
    nears: ['Maison', 'Clôture', 'Ligne électrique', 'Rien'], nearsM: ['Il est près de la maison.', 'Il est près d’une clôture.', 'Il est près d’une ligne électrique.', 'Il n’y a rien à proximité.'],
    hi: 'Bonjour Anura Tree Care,', need: 'J’aimerais un devis pour', and: ' et ', empty: 'J’aimerais un devis pour des travaux sur un arbre.', at: w => `Mon adresse ou quartier : ${w}.`, bye: 'Quand pourriez-vous passer ?', subj: 'Devis pour travaux d’arboriculture',
    qh: 'Votre demande de devis, déjà rédigée.', qp: 'Cochez vos besoins. Le message s’écrit tout seul et vous l’envoyez de votre téléphone.',
    jobs: 'Travaux', tall: 'Quelle est la hauteur de l’arbre ?', near: 'Qu’y a-t-il à côté ?', where: 'Votre rue ou quartier',
    hydro: 'Restez loin des branches près d’une ligne électrique et appelez d’abord Manitoba Hydro.',
    sms: 'Par texto', mail: 'Par courriel', nothing: 'Rien ne part avant que vous appuyiez sur envoyer dans votre application. Ajoutez-y une photo si vous en avez une.',
    eToday: 'Puis-je élaguer mon orme aujourd’hui ?', eMonth: m => `Puis-je élaguer mon orme en ${m} ?`, yes: 'Oui.', no: 'Pas encore.', yesT: 'Oui, jusqu’au 31 mars.', noT: 'Attendez le 1er août.',
    ew: 'À Winnipeg, il ne faut pas élaguer les ormes du 1er avril au 31 juillet. Attendre aide à freiner la maladie hollandaise de l’orme.', es: 'Conseils de la Ville de Winnipeg (en anglais)',
    open: 'Ouvert jusqu’à 21 h', shut: 'Fermé, ouvre à 7 h 30',
    hours: 'Heures', hoursv: 'Tous les jours, de 7 h 30 à 21 h. Peut varier les jours fériés.', email: 'Courriel', post: 'Adresse postale', office: 'bureau 3, case postale 110', work: 'Services',
    workv: 'Élagage, taille de haies, plantation, abattage, abattage d’urgence, évaluation des dégâts d’orage et conseils. Entreprise certifiée au Manitoba et assurée.',
    foot: 'Concept de site par Falcon Builds. Les renseignements viennent d’annuaires publics. La cour et la grenouille sont dessinées en code, ce ne sont pas des photos du travail de l’entreprise.'
  }
};

let lang = 'en', season = 'summer', cur = null, tall = -1, near = -1, month = -1, scene = null;
const on = new Set();
const winnipeg = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
  return { month: p.month - 1, min: p.hour * 60 + p.minute };
};

function buttons(box, names, pressed, tap) {
  while (box.children.length < names.length) {
    const b = document.createElement('button'), i = box.children.length;
    b.type = 'button'; b.onclick = () => tap(i); box.append(b);
  }
  names.forEach((n, i) => { box.children[i].textContent = n; box.children[i].setAttribute('aria-pressed', pressed(i)); });
}

function draw() {
  const t = T[lang], n = on.size;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; });
  document.documentElement.lang = lang;
  const lb = $('lang');
  lb.textContent = lang === 'en' ? 'FR' : 'EN'; lb.lang = lang === 'en' ? 'fr' : 'en';
  lb.setAttribute('aria-label', lang === 'en' ? 'Voir en français' : 'View in English');

  const [a, b] = cur ? t.spots[cur] : n === 6 ? t.done : t.start;
  $('ct').textContent = a; $('cd').textContent = b;
  $('next').hidden = n === 6; $('next').textContent = n ? t.next : t.first;
  $('undo').hidden = !(cur && on.has(cur)); $('undo').textContent = t.undo;
  $('go').hidden = !n; $('go').textContent = t.go(n); $('go').className = n === 6 ? 'btn' : 'btn line';

  $('seasons').setAttribute('aria-label', t.seasonLabel);
  buttons($('seasons'), t.seasons, i => SEASONS[i] === season, i => setSeason(SEASONS[i]));
  buttons($('jobs'), JOBS.map(j => t.jobsN[j]), i => on.has(JOBS[i]), i => toggle(JOBS[i]));
  buttons($('tall'), t.talls, i => i === tall, i => { tall = tall === i ? -1 : i; draw(); });
  buttons($('near'), t.nears, i => i === near, i => { near = near === i ? -1 : i; draw(); });
  $('hydro').hidden = near !== 2;
  JOBS.forEach(j => {
    const p = pins[j]; p.setAttribute('aria-label', t.spots[j][0]); p.setAttribute('aria-pressed', on.has(j));
    p.classList.toggle('on', on.has(j)); p.classList.toggle('gone', on.has(j) && cur !== j);
  });
  $('pins').firstChild.classList.toggle('hint', !n);

  const L = JOBS.filter(j => on.has(j)).map(j => t.line[j]);
  const list = L.length > 1 ? L.slice(0, -1).join(', ') + t.and + L[L.length - 1] : L[0];
  const w = $('where').value.trim();
  const m = [t.hi, L.length ? `${t.need} ${list}.` : t.empty, [tall >= 0 && t.tallsM[tall], near >= 0 && t.nearsM[near]].filter(Boolean).join(' '), w && t.at(w), t.bye].filter(Boolean).join('\n');
  $('msg').textContent = m;
  $('sms').href = 'sms:+12047955700?&body=' + encodeURIComponent(m);
  $('mail').href = `mailto:anuratreecare@gmail.com?subject=${encodeURIComponent(t.subj)}&body=${encodeURIComponent(m)}`;

  const now = winnipeg(), sel = month < 0 ? now.month : month, bad = i => i >= 3 && i <= 6;
  const loc = lang === 'en' ? 'en-CA' : 'fr-CA';
  const name = (i, s) => new Intl.DateTimeFormat(loc, { month: s, timeZone: 'UTC' }).format(Date.UTC(2026, i, 15));
  $('eq').textContent = month < 0 ? t.eToday : t.eMonth(name(sel, 'long'));
  $('ea').textContent = month < 0 ? (bad(sel) ? t.noT : t.yesT) : (bad(sel) ? t.no : t.yes);
  const months = [...Array(12).keys()];
  buttons($('year'), months.map(i => name(i, 'short').replace('.', '')), i => i === sel, i => { month = i; draw(); });
  months.forEach(i => { const e = $('year').children[i]; e.classList.toggle('no', bad(i)); e.setAttribute('aria-label', `${name(i, 'long')}: ${bad(i) ? t.no : t.yes}`); });
  $('open').textContent = now.min >= 450 && now.min < 1260 ? t.open : t.shut;
}

function toggle(j) { on.has(j) ? drop(j) : pick(j); }
function pick(j) { on.add(j); cur = j; scene?.fix(j, true); draw(); }
function drop(j) { on.delete(j); if (cur === j) cur = null; scene?.fix(j, false); draw(); }
function setSeason(s) {
  season = s; document.documentElement.dataset.season = s;
  document.querySelector('[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--sky');
  scene?.season(s); draw();
}

const pins = {};
JOBS.forEach(j => {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i>'; b.hidden = true;
  b.onclick = () => { toggle(j); };
  $('pins').append(b); pins[j] = b;
});
$('next').onclick = () => pick(JOBS.find(j => !on.has(j)));
$('undo').onclick = () => drop(cur);
$('where').oninput = draw;
$('lang').onclick = () => { lang = lang === 'en' ? 'fr' : 'en'; draw(); };
if (location.hash === '#fr') lang = 'fr';
draw();

try {
  const { makeYard } = await import('./yard.js');
  scene = makeYard($('yard'), pins);
  scene.season(season, true);
  on.forEach(j => scene.fix(j, true));
  JOBS.forEach(j => { pins[j].hidden = false; });
} catch (e) { console.warn('3D yard unavailable', e); }
