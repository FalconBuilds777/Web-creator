{
const $=id=>document.getElementById(id),MAIL='casailocandia29@gmail.com';
const MENU=[
 ['Ilocano dishes',[
  ['Dinakdakan',12.66,'Ilocano-style pork head pieces in a vinegar dressing'],
  ['Pakbet Ilocano',11.50,'Mixed vegetables in fermented fish sauce']]],
 ['Breakfast',[
  ['EmbuSiLog',12.65,'Embutido, two eggs and garlic fried rice'],
  ['SpamSiLog',12.65,'Three pieces of Spam, two eggs and garlic fried rice']]],
 ['Vegetables',[['Laing',11.50,'Taro leaves in coconut milk']]],
 ['Pork',[
  ['Pork Sisig',12.65,'Crispy pork with a tangy flavour'],
  ['Pork Sinigang',11.50,'Tangy pork and vegetable soup'],
  ['Bicol Express',11.50,'Spicy pork in coconut milk'],
  ['Pork Giniling',11.50,'Minced pork in a savoury sauce']]],
 ['Beef',[
  ['Beef Kare-kare',13.79,'Beef and tripe in peanut sauce'],
  ['Beef Steak',13.79],
  ['Bopis',13.79,'Minced beef lungs']]]];
const SWEETS=[
  ['Sapin-sapin','Sticky rice cake in coloured layers, like the one at the top of this page'],
  ['Cassava cake','Dense, sweet cake made from grated cassava'],
  ['Puto','Soft steamed rice cakes'],
  ['Kutsinta','Small, chewy brown rice cakes']];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
for(const [group,list] of MENU){
  const box=el('div','group'),ul=el('ul');
  for(const [name,price,about] of list){const li=el('li');li.append(el('strong','',name),el('b','','$'+price.toFixed(2)));if(about)li.append(el('span','',about));ul.append(li)}
  box.append(el('h3','',group),ul);$('dishes').append(box);
}
for(const [name,about] of SWEETS){const d=el('div');d.append(el('dt','',name),el('dd','',about));$('cakes').append(d)}

const picked=new Set(),kind=()=>document.querySelector('[name=kind]:checked').value;
const FOOD=MENU.filter(([g])=>g!=='Breakfast').flatMap(([,l])=>l.map(d=>d[0])),CAKES=SWEETS.map(s=>s[0]);
function chips(){
  const list=kind()==='a table'?[]:kind()==='party food'?[...FOOD,...CAKES]:CAKES;
  $('picks').hidden=!list.length;
  $('chips').replaceChildren(...list.map(name=>{
    const l=el('label'),i=el('input');i.type='checkbox';i.value=name;i.checked=picked.has(name);
    i.onchange=()=>{i.checked?picked.add(name):picked.delete(name)};
    l.append(i,el('span','',name));return l}));
}
function text(){
  const v=k=>$(k).value.trim(),k=kind(),out=[k==='a table'?'Hi, I’d like to reserve a table.':`Hi, I’d like a price for ${k}.`];
  if(v('people'))out.push('People: '+v('people'));
  if(v('date'))out.push('Day: '+new Date(v('date')+'T12:00').toLocaleDateString('en-CA',{weekday:'long',month:'long',day:'numeric',year:'numeric'}));
  const want=[...$('chips').querySelectorAll(':checked')].map(i=>i.value);
  if(want.length)out.push('I’d like: '+want.join(', '));
  const sign=[v('who'),v('phone')].filter(Boolean).join(', ');if(sign)out.push(sign);
  return out;
}
function request(){
  const subject=kind()==='a table'?'Table request':'Party order request';
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text().join('\r\n'))}`;
}
$('form').addEventListener('change',e=>{if(e.target.name==='kind')chips();request()});
$('form').addEventListener('input',request);
$('form').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(text().join('\n'))}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};

function hours(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Winnipeg',hour:'numeric',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const h=+p.hour;$('date').min=`${p.year}-${p.month}-${p.day}`;
  $('status').textContent=h<7?'Opens today at 7 am':h<19?'Open today until 7 pm':'Closed now. Opens tomorrow at 7 am';
}
chips();request();hours();setInterval(hours,60000);
}
