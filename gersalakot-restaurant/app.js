{
const $=id=>document.getElementById(id),MAIL='gersalakot07@yahoo.com';
const MENU=[
 ['Beef',[
  ['Beef Kare Kare',19.55,'Beef in a thick peanut sauce'],
  ['Beef Caldereta',14.95,'Rich tomato stew'],
  ['Beef Pares',14.95,'Tender beef in a sweet and savoury sauce'],
  ['Papaitan',14.95,'Ilocano soup with a gentle bitter edge']]],
 ['Pork',[
  ['Pork Sinigang',12.65,'Tangy, sour soup'],
  ['Pork Adobo',12.65,'Simmered with soy and vinegar'],
  ['Bicol Express',12.65,'Spicy, in coconut milk'],
  ['Pork Sisig',14.95,'Chopped pork with a tangy flavour'],
  ['Pork Steak',12.65,'Tender and savoury'],
  ['Pork Menudo',12.65,'Pork in a rich stew'],
  ['Pork Igado',12.65,'Pork in a tangy Ilocano sauce'],
  ['Pork Dinuguan',12.65,'Dark, savoury pork blood stew'],
  ['Bopis',12.65,'Finely chopped pork lungs and heart','“Best bopis I’ve ever had.” Chayote A. on Uber Eats'],
  ['Dinakdakan',17.25,'Grilled pork ears and face, vinegar dressing']]],
 ['Fish',[['Fish Fillet',12.65,'Fresh, tender fish']]]];
const order=new Map(),price={};
const money=n=>'$'+n.toFixed(2);
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const steps=[];
function stepper(name){
  const s=el('div','step'),less=el('button','','−'),n=el('output','','0'),more=el('button','','+');
  less.type=more.type='button';less.ariaLabel='Remove one '+name;more.ariaLabel='Add one '+name;
  less.onclick=()=>change(name,-1);more.onclick=()=>change(name,1);
  s.append(less,n,more);steps.push(()=>{const q=order.get(name)||0;n.textContent=q;s.classList.toggle('on',q>0);less.disabled=!q});
  return s;
}
for(const [group,list] of MENU){
  const ul=el('ul');
  for(const [name,p,about,quote] of list){
    price[name]=p;
    const li=el('li'),d=el('div','dish');
    d.append(el('strong','',name),el('span','',about));if(quote)d.append(el('q','',quote));
    li.append(d,el('b','price',money(p)),stepper(name));ul.append(li);
  }
  $('dishes').append(el('h3','',group),ul);
}
function change(name,by){
  const q=(order.get(name)||0)+by;q>0?order.set(name,q):order.delete(name);render();
}
function render(){
  steps.forEach(f=>f());
  const rows=[...order],n=rows.reduce((a,[,q])=>a+q,0),sum=rows.reduce((a,[k,q])=>a+q*price[k],0);
  $('empty').hidden=n>0;$('full').hidden=$('bar').hidden=!n;
  $('lines').replaceChildren(...rows.map(([k,q])=>{const li=el('li');li.append(el('span','',`${q} × ${k}`),el('span','',money(q*price[k])));return li}));
  $('sum').textContent=money(sum);$('count').textContent=`${n} ${n===1?'dish':'dishes'}, about ${money(sum)}`;
}
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText('Pickup order for GerSalakot:\n'+[...order].map(([k,q])=>`${q} × ${k}`).join('\n'))}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the list',1800)};

function request(){
  const v=k=>$(k).value.trim(),out=['Hi, I’d like a price for party trays.'];
  if(v('people'))out.push('People: '+v('people'));
  if(v('date'))out.push('Date: '+new Date(v('date')+'T12:00').toLocaleDateString('en-CA',{weekday:'long',month:'long',day:'numeric',year:'numeric'}));
  if(v('food'))out.push('Dishes: '+v('food'));
  const sign=[v('who'),v('phone')].filter(Boolean).join(', ');if(sign)out.push(sign);
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Party tray request')}&body=${encodeURIComponent(out.join('\r\n'))}`;
}
$('form').addEventListener('input',request);$('form').addEventListener('submit',e=>e.preventDefault());

// minutes after midnight, Sunday first
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],HOURS=[[510,1080],[540,1110],[510,1140],[510,1140],[510,1140],[510,1140],[510,1050]];
const clock=m=>`${(Math.floor(m/60)+11)%12+1}:${String(m%60).padStart(2,'0')} ${m<720?'am':'pm'}`;
function hours(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Winnipeg',weekday:'long',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  const d=DAYS.indexOf(p.weekday),now=p.hour*60+ +p.minute,[a,b]=HOURS[d],next=HOURS[(d+1)%7][0];
  $('status').textContent=now<a?`Opens today at ${clock(a)}`:now<b?`Open today until ${clock(b)}`:`Opens tomorrow at ${clock(next)}`;
  $('hours').replaceChildren(...[1,2,3,4,5,6,0].map(i=>{const tr=el('tr',i===d?'now':''),th=el('th','',DAYS[i]);th.scope='row';tr.append(th,el('td','',HOURS[i].map(clock).join(' to ')));return tr}));
}
// no need for the shortcut once the order itself is on screen or above
new IntersectionObserver(([e])=>$('bar').classList.toggle('there',e.isIntersecting||e.boundingClientRect.top<0)).observe($('slip'));
render();request();hours();setInterval(hours,60000);
}
