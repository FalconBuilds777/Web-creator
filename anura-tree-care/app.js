const $ = id => document.getElementById(id);
const SERVICES = ['prune', 'remove', 'urgent', 'storm', 'hedge', 'plant', 'advice'];
/* Each marker in the yard stands for one of the services. */
const SPOTS = { dead: 'prune', roof: 'prune', crack: 'storm', hedge: 'hedge', lean: 'remove', plant: 'plant' };

const T = {
  en: {
    tag: 'Concept by Falcon Builds, not the official site', navS: 'Services', navC: 'Contact',
    h1: 'Tree care in Winnipeg', sub: 'Pruning, removals, hedges, planting and storm work. Certified in Manitoba and insured.',
    callN: 'Call 204-795-5700', quote: 'Get a quote', undo: 'Undo', call: 'Call now',
    open: 'Open now until 9 pm', shut: 'Opens at 7:30 am, every day',
    start: ['See your problem here?', 'Tap it and we’ll add it to your quote request.'],
    spots: {
      dead: ['Dead branches', 'They can drop without warning. Pruning takes them out. It’s on your quote request.'],
      roof: ['Branch on the roof', 'It wears down the shingles. Pruning clears the house. It’s on your quote request.'],
      crack: ['Cracked limb', 'Keep people away from under it until it’s checked. It’s on your quote request.'],
      hedge: ['Overgrown hedge', 'A trim brings back its shape. It’s on your quote request.'],
      lean: ['Dead or leaning tree', 'We can take it down safely. It’s on your quote request.'],
      plant: ['Room for a new tree', 'We’ll help you pick one that fits. It’s on your quote request.']
    },
    sh: 'What we do',
    services: {
      prune: ['Pruning', 'Dead wood, low limbs and branches rubbing the house.'],
      remove: ['Tree removal', 'For trees that are dead, leaning or in the wrong place.'],
      urgent: ['Emergency removal', 'A tree has come down or is about to. Phone instead of writing.'],
      storm: ['Storm damage assessment', 'Find out what can be saved and what has to go.'],
      hedge: ['Hedging', 'Trimming to keep hedges dense and even.'],
      plant: ['Planting', 'The right tree for the space, planted properly.'],
      advice: ['Project consultation', 'Advice before you build, dig or landscape near trees.']
    },
    line: { prune: 'prune a tree', remove: 'remove a tree', urgent: 'remove a tree urgently', storm: 'check storm damage', hedge: 'trim a hedge', plant: 'plant a tree', advice: 'get advice on a project' },
    extra: { dead: 'dead branches', roof: 'branches on the roof' }, and: ' and ',
    qh: 'Get a quote', qp: 'Answer what you can. We write the message, and you send it from your phone.',
    jobs: 'What do you need?', tall: 'How tall is the tree?', near: 'What is it close to?', where: 'Your street or neighbourhood',
    talls: ['Shorter than me', 'Up to the roof', 'Above the roof'], tallsM: ['The tree is shorter than me.', 'The tree is about as tall as the roof.', 'The tree is taller than the roof.'],
    nears: ['House', 'Fence', 'Power line', 'Nothing'], nearsM: ['It’s close to the house.', 'It’s close to a fence.', 'It’s close to a power line.', 'Nothing is close to it.'],
    hydro: 'Stay well away from branches near a power line, and call Manitoba Hydro first.',
    yours: 'Your message', hi: 'Hi Anura Tree Care,', need: 'I’d like a quote to', empty: 'I’d like a quote for some tree work.', at: w => `I’m at ${w}.`, bye: 'When could you come and look?', subj: 'Quote for tree work',
    sms: 'Text it', mail: 'Email it', nothing: 'Nothing goes out until you press send. Add a photo if you have one.',
    elmY: 'Have an elm? You can prune it until March 31.', elmN: 'Have an elm? Wait until August 1 to prune it.',
    ew: 'Elms shouldn’t be pruned in Winnipeg from April 1 to July 31, to help slow Dutch elm disease.', es: 'City of Winnipeg guidance',
    ch: 'Call or write', hours: 'Hours', hoursv: 'Every day, 7:30 am to 9 pm. Holidays can differ.', email: 'Email', post: 'Mail', office: 'Office 3, PO Box 110',
    foot: 'Website concept by Falcon Builds. Business details come from public directory listings. The yard is a drawing, not a photo of the company’s work.'
  },
  fr: {
    tag: 'Concept de Falcon Builds, pas le site officiel', navS: 'Services', navC: 'Contact',
    h1: 'Soin des arbres à Winnipeg', sub: 'Élagage, abattage, haies, plantation et dégâts d’orage. Entreprise certifiée au Manitoba et assurée.',
    callN: 'Appeler 204-795-5700', quote: 'Obtenir un devis', undo: 'Annuler', call: 'Appeler',
    open: 'Ouvert jusqu’à 21 h', shut: 'Ouvre à 7 h 30, tous les jours',
    start: ['Vous voyez votre problème ?', 'Touchez-le et nous l’ajoutons à votre demande de devis.'],
    spots: {
      dead: ['Branches mortes', 'Elles peuvent tomber sans prévenir. L’élagage les enlève. C’est dans votre demande.'],
      roof: ['Branche sur le toit', 'Elle use les bardeaux. L’élagage dégage la maison. C’est dans votre demande.'],
      crack: ['Branche fendue', 'Ne laissez personne passer dessous avant une vérification. C’est dans votre demande.'],
      hedge: ['Haie trop fournie', 'Une taille lui redonne sa forme. C’est dans votre demande.'],
      lean: ['Arbre mort ou penché', 'Nous pouvons l’abattre en sécurité. C’est dans votre demande.'],
      plant: ['Place pour un nouvel arbre', 'Nous vous aidons à choisir. C’est dans votre demande.']
    },
    sh: 'Nos services',
    services: {
      prune: ['Élagage', 'Bois mort, branches basses et branches qui frottent la maison.'],
      remove: ['Abattage', 'Pour un arbre mort, penché ou mal placé.'],
      urgent: ['Abattage d’urgence', 'Un arbre est tombé ou va tomber. Téléphonez plutôt que d’écrire.'],
      storm: ['Évaluation après un orage', 'Sachez ce qui peut être sauvé et ce qui doit partir.'],
      hedge: ['Taille de haies', 'Pour garder des haies denses et égales.'],
      plant: ['Plantation', 'Le bon arbre pour l’espace, bien planté.'],
      advice: ['Consultation de projet', 'Des conseils avant de construire, de creuser ou d’aménager près des arbres.']
    },
    line: { prune: 'élaguer un arbre', remove: 'abattre un arbre', urgent: 'abattre un arbre d’urgence', storm: 'évaluer des dégâts d’orage', hedge: 'tailler une haie', plant: 'planter un arbre', advice: 'avoir des conseils sur un projet' },
    extra: { dead: 'branches mortes', roof: 'branches sur le toit' }, and: ' et ',
    qh: 'Obtenir un devis', qp: 'Répondez à ce que vous pouvez. Nous rédigeons le message et vous l’envoyez de votre téléphone.',
    jobs: 'De quoi avez-vous besoin ?', tall: 'Quelle est la hauteur de l’arbre ?', near: 'Qu’y a-t-il à côté ?', where: 'Votre rue ou quartier',
    talls: ['Plus petit que moi', 'Jusqu’au toit', 'Plus haut que le toit'], tallsM: ['L’arbre est plus petit que moi.', 'L’arbre arrive à peu près au toit.', 'L’arbre dépasse le toit.'],
    nears: ['Maison', 'Clôture', 'Ligne électrique', 'Rien'], nearsM: ['Il est près de la maison.', 'Il est près d’une clôture.', 'Il est près d’une ligne électrique.', 'Il n’y a rien à proximité.'],
    hydro: 'Restez loin des branches près d’une ligne électrique et appelez d’abord Manitoba Hydro.',
    yours: 'Votre message', hi: 'Bonjour Anura Tree Care,', need: 'J’aimerais un devis pour', empty: 'J’aimerais un devis pour des travaux sur un arbre.', at: w => `Mon adresse ou quartier : ${w}.`, bye: 'Quand pourriez-vous passer ?', subj: 'Devis pour travaux d’arboriculture',
    sms: 'Par texto', mail: 'Par courriel', nothing: 'Rien ne part avant que vous appuyiez sur envoyer. Ajoutez une photo si vous en avez une.',
    elmY: 'Vous avez un orme ? Vous pouvez l’élaguer jusqu’au 31 mars.', elmN: 'Vous avez un orme ? Attendez le 1er août pour l’élaguer.',
    ew: 'À Winnipeg, il ne faut pas élaguer les ormes du 1er avril au 31 juillet, pour freiner la maladie hollandaise de l’orme.', es: 'Conseils de la Ville de Winnipeg (en anglais)',
    ch: 'Appelez ou écrivez', hours: 'Heures', hoursv: 'Tous les jours, de 7 h 30 à 21 h. Peut varier les jours fériés.', email: 'Courriel', post: 'Adresse postale', office: 'bureau 3, case postale 110',
    foot: 'Concept de site par Falcon Builds. Les renseignements viennent d’annuaires publics. La cour est un dessin, pas une photo du travail de l’entreprise.'
  }
};

let lang = location.hash === '#fr' ? 'fr' : 'en', cur = null, tall = -1, near = -1, yard = null;
const need = new Set(), fixed = new Set(), pins = {};

function buttons(box, names, pressed, tap) {
  names.forEach((n, i) => {
    let b = box.children[i];
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.onclick = () => tap(i); box.append(b); }
    b.textContent = n; b.setAttribute('aria-pressed', pressed(i));
  });
}

SERVICES.forEach(s => {
  const li = document.createElement('li');
  li.innerHTML = `<h3></h3><p></p><a class="btn${s === 'urgent' ? '' : ' line'}" href="${s === 'urgent' ? 'tel:+12047955700' : '#quote'}"></a>`;
  if (s !== 'urgent') li.querySelector('a').addEventListener('click', () => { need.add(s); draw(); });
  $('list').append(li);
});

function message(t) {
  const L = SERVICES.filter(s => need.has(s)).map(s => {
    const x = s === 'prune' ? ['dead', 'roof'].filter(p => fixed.has(p)).map(p => t.extra[p]) : [];
    return t.line[s] + (x.length ? ` (${x.join(', ')})` : '');
  });
  const list = L.length > 1 ? L.slice(0, -1).join(', ') + t.and + L[L.length - 1] : L[0];
  const w = $('where').value.trim();
  return [t.hi, L.length ? `${t.need} ${list}.` : t.empty, [tall >= 0 && t.tallsM[tall], near >= 0 && t.nearsM[near]].filter(Boolean).join(' '), w && t.at(w), t.bye].filter(Boolean).join('\n');
}

function draw() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; });
  const lb = $('lang'), other = lang === 'en' ? 'fr' : 'en';
  lb.textContent = other.toUpperCase(); lb.lang = other; lb.setAttribute('aria-label', other === 'fr' ? 'Voir en français' : 'View in English');

  [$('ct').textContent, $('cd').textContent] = cur ? t.spots[cur] : t.start;
  $('cacts').hidden = !cur;
  for (const j in pins) { pins[j].setAttribute('aria-label', t.spots[j][0]); pins[j].classList.toggle('on', fixed.has(j)); }

  SERVICES.forEach((s, i) => {
    const li = $('list').children[i];
    li.children[0].textContent = t.services[s][0]; li.children[1].textContent = t.services[s][1];
    li.children[2].textContent = s === 'urgent' ? t.call : t.quote; li.children[2].setAttribute('aria-label', `${li.children[2].textContent}: ${t.services[s][0]}`);
  });

  buttons($('jobs'), SERVICES.map(s => t.services[s][0]), i => need.has(SERVICES[i]), i => {
    const s = SERVICES[i];
    if (need.has(s)) { need.delete(s); Object.keys(SPOTS).filter(j => SPOTS[j] === s && fixed.has(j)).forEach(j => mark(j, false)); } else need.add(s);
    draw();
  });
  buttons($('tall'), t.talls, i => i === tall, i => { tall = tall === i ? -1 : i; draw(); });
  buttons($('near'), t.nears, i => i === near, i => { near = near === i ? -1 : i; draw(); });
  $('hydro').hidden = near !== 2;

  const m = message(t);
  $('msg').textContent = m;
  $('sms').href = 'sms:+12047955700?&body=' + encodeURIComponent(m);
  $('mail').href = `mailto:anuratreecare@gmail.com?subject=${encodeURIComponent(t.subj)}&body=${encodeURIComponent(m)}`;

  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Winnipeg', month: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, +x.value]));
  const min = p.hour * 60 + p.minute;
  $('open').textContent = min >= 450 && min < 1260 ? t.open : t.shut;
  $('eq').textContent = p.month >= 4 && p.month <= 7 ? t.elmN : t.elmY;
}

function mark(j, yes) {
  yes ? fixed.add(j) : fixed.delete(j);
  if (yes) cur = j; else if (cur === j) cur = null;
  yard.fix(j, yes);
}

for (const j in SPOTS) {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i></i>'; b.hidden = true;
  b.onclick = () => { need.add(SPOTS[j]); mark(j, true); draw(); };
  $('pins').append(b); pins[j] = b;
}
$('undo').onclick = () => {
  const j = cur, s = SPOTS[j]; mark(j, false);
  if (![...fixed].some(k => SPOTS[k] === s)) need.delete(s);
  draw();
};
$('where').oninput = draw;
$('lang').onclick = () => { lang = lang === 'en' ? 'fr' : 'en'; draw(); };
draw();

try {
  const { makeYard } = await import('./yard.js');
  yard = makeYard($('yard'), pins);
  for (const j in pins) pins[j].hidden = false;
} catch (e) { console.warn('3D yard unavailable', e); $('stage').hidden = document.querySelector('.card').hidden = true; }
