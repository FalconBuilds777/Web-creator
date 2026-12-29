{
const $=id=>document.getElementById(id),MAIL='dansexcavating@live.ca';
let fr=false,sized=false;
const t=(e,f)=>fr?f:e;
const MAT=[['Gravel','Gravier',3],['Sand','Sable',0],['Topsoil','Terre végétale',3]],DEP=[2,3,4,6,8,12];
const TIP=[['For a new driveway, 4 inches or more over a firm base is common. For a top-up, 2 inches is often enough.','Pour une nouvelle entrée, on met souvent 4 pouces ou plus sur une base ferme. Pour rafraîchir, 2 pouces suffisent souvent.'],['Pavers usually sit on about 1 inch of sand, over packed gravel. Under a slab it depends on the soil.','Les pavés reposent d’habitude sur environ 1 pouce de sable, sur du gravier compacté. Sous une dalle, cela dépend du sol.'],['A new lawn usually needs 4 to 6 inches of topsoil.','Une nouvelle pelouse demande d’habitude de 4 à 6 pouces de terre végétale.']];
DEP.unshift(1);
const JOB=[['Lot clearing','Défrichage'],['Demolition','Démolition'],['Driveway','Entrée'],['Gravel, sand or topsoil','Gravier, sable ou terre'],['Landscaping','Aménagement'],['Septic system','Installation septique'],['Other digging','Autre excavation'],['Snow removal','Déneigement']];
const opt=(box,type,name,val,on)=>{const l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');l.className='o';i.type=type;i.name=name;i.value=val;i.checked=on;l.append(i,s);$(box).append(l)};
MAT.forEach((m,i)=>opt('mat','radio','mat',i,!i));DEP.forEach((d,i)=>opt('dep','radio','dep',i,d===4));JOB.forEach((j,i)=>opt('job','checkbox','job',i,false));
const all=n=>[...document.querySelectorAll(`[name=${n}]`)],val=n=>+all(n).find(i=>i.checked).value;
const nf=n=>n.toLocaleString(fr?'fr-CA':'en-CA',{maximumFractionDigits:n<10?1:0});
const dim=id=>Math.min(5000,Math.max(0,parseFloat($(id).value)||0));
const yards=()=>dim('len')*dim('wid')*DEP[val('dep')]/12/27;
const inch=d=>t(`${d} inch${d>1?'es':''}`,`${d} pouce${d>1?'s':''}`);
function draw(){
  all('mat').forEach((i,k)=>i.nextSibling.textContent=MAT[k][+fr]);all('dep').forEach((i,k)=>i.nextSibling.textContent=inch(DEP[k]));all('job').forEach((i,k)=>i.nextSibling.textContent=JOB[k][+fr]);
  $('yd').textContent=nf(yards());$('tip').textContent=TIP[val('mat')][+fr];write()}
function write(){
  const v=id=>$(id).value.trim(),o=[t('Hi Dan, can I get a price?','Bonjour Dan, est-ce que je peux avoir un prix?')],j=all('job').filter(i=>i.checked).map(i=>JOB[i.value][+fr].toLowerCase());
  if(j.length)o.push(t('Work: ','Travaux : ')+j.join(', '));
  if(sized&&all('job')[3].checked&&yards())o.push(`${MAT[val('mat')][+fr]}${t(':',' :')} ${nf(dim('len'))} × ${nf(dim('wid'))} ${t('ft','pi')}, ${inch(DEP[val('dep')])}, ${t('about','environ')} ${nf(yards())} ${t('cubic yards','verges cubes')}`);
  for(const [k,x] of [[t('Where: ','Où : '),v('where')],[t('When: ','Quand : '),v('when')],[t('Details: ','Détails : '),v('more')],[t('From: ','De : '),v('who')]])if(x)o.push(k+x);
  const m=o.join('\n');$('msg').textContent=m;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent(t('Price request','Demande de prix'))}&body=${encodeURIComponent(m.replace(/\n/g,'\r\n'))}`}
const add=()=>{sized=true;all('job')[3].checked=true;write()};
const depth=()=>all('dep')[MAT[val('mat')][2]].checked=true;
$('mat').addEventListener('change',()=>{depth();draw()});$('order').addEventListener('input',draw);$('use').onclick=add;
document.querySelectorAll('[data-mat]').forEach(a=>a.onclick=()=>{all('mat')[a.dataset.mat].checked=true;depth();draw()});
document.querySelectorAll('[data-job]').forEach(a=>a.onclick=()=>{all('job')[a.dataset.job].checked=true;write()});
$('quote').addEventListener('input',write);$('quote').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($('msg').textContent)}catch{ok=false}$('copy').textContent=ok?t('Copied','Copié'):t('Couldn’t copy','Copie impossible');setTimeout(()=>$('copy').textContent=t('Copy the message','Copier le message'),1800)};
const tr=[...document.querySelectorAll('[data-fr]')];tr.forEach(e=>e.dataset.en=e.textContent);
function lang(f){fr=f;document.documentElement.lang=f?'fr':'en';tr.forEach(e=>e.textContent=f?e.dataset.fr:e.dataset.en);const b=$('lang');b.textContent=f?'English':'Français';b.lang=f?'en':'fr';b.setAttribute('aria-label',f?'View the site in English':'Voir le site en français');draw()}
$('lang').onclick=()=>lang(!fr);
draw();
}
