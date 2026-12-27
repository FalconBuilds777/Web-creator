{
const $=id=>document.getElementById(id),MAIL='kusinaexpress204@gmail.com';
const PLATES=[
 ['BBQ on Stick',13.99,'Marinated pork skewers off the grill, with steamed or garlic fried rice'],
 ['Pancit and Spring Rolls',14.99,'Stir-fried noodles with crisp fried spring rolls'],
 ['Liempo',14.99,'Grilled marinated pork belly, with steamed or garlic fried rice'],
 ['Adobo',14.99,'Pork cooked in soy sauce, vinegar and spices, with rice']];
// name, half price (null when no half size price is published), full price, description
const TRAYS=[
 ['Pancit Bihon',11.99,22.99,'Thin rice noodles with vegetables and pork'],
 ['Pancit Canton',11.99,22.99,'Egg noodles with meat and vegetables'],
 ['Pancit Malabon',14.99,28.99,'Rice noodles with seafood, pork and vegetables'],
 ['Pancit Palabok',14.99,28.99,'Noodles in orange shrimp sauce, topped with pork rind'],
 ['Pork Adobo',11.99,22.99,'Slow-cooked pork in a sweet and savoury marinade'],
 ['Bicol Express',14.99,28.99,'Spicy pork in coconut milk'],
 ['Beef and Broccoli',14.99,28.99,'Stir-fried in soy sauce'],
 ['Beef Caldereta',null,28.99,'Beef stew with potatoes, carrots and peas in tomato sauce']];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const money=n=>'$'+n.toFixed(2);

for(const [name,price,about] of PLATES){const li=el('li');li.append(el('strong','',name),el('b','',money(price)),el('span','',about));$('plate-list').append(li)}

const items=[];
for(const [name,half,full,about] of TRAYS){
  const li=el('li'),words=el('div'),sizes=el('div','sizes');
  words.append(el('strong','',name),el('span','',about));
  for(const [size,price] of [['Half',half],['Full',full]]){
    if(price==null)continue;
    const it={name,size,price,n:0},box=el('div','size'),p=el('p','',size+' '),step=el('div','step');
    const less=el('button','','−'),more=el('button','','+'),out=el('output','','0');
    less.type=more.type='button';less.disabled=true;
    less.setAttribute('aria-label',`Remove one ${size.toLowerCase()} tray of ${name}`);
    more.setAttribute('aria-label',`Add one ${size.toLowerCase()} tray of ${name}`);
    const set=n=>{it.n=n;out.textContent=n;less.disabled=!n;more.disabled=n>=20;step.classList.toggle('on',n>0);summary()};
    less.onclick=()=>set(it.n-1);more.onclick=()=>set(it.n+1);
    p.append(el('b','',money(price)));step.append(less,out,more);box.append(p,step);sizes.append(box);items.push(it);
  }
  li.append(words,sizes);$('tray-list').append(li);
}

const chosen=()=>items.filter(i=>i.n),total=()=>chosen().reduce((s,i)=>s+i.n*i.price,0);
const line=i=>`${i.n} ${i.size.toLowerCase()} ${i.name}`;
const HINT=$('hint').innerHTML;
function summary(){
  const list=chosen(),count=list.reduce((s,i)=>s+i.n,0),full=list.reduce((s,i)=>s+(i.size==='Full'?i.n:0),0);
  $('empty').hidden=count>0;$('total').hidden=$('bar').hidden=!count;$('feeds').hidden=!full;
  $('lines').replaceChildren(...list.map(i=>{const li=el('li');li.append(el('span','',line(i)),el('b','',money(i.n*i.price)));return li}));
  $('total').replaceChildren(el('span','','Total before tax'),el('b','',money(total())));
  $('feeds').textContent=`The full tray${full>1?'s serve':' serves'} ${full*3} to ${full*4} people.`;
  $('bar').textContent=`${count} tray${count>1?'s':''}, ${money(total())}. Finish order`;
  $('hint').innerHTML=HINT;
}
function text(){
  const out=['Hi, I’d like to order trays for pickup.','',...chosen().map(i=>`${line(i)}, ${money(i.n*i.price)}`),`Total on the website: ${money(total())} before tax`,'',`Pickup: ${$('day').value}, ${$('time').value}`];
  const sign=[$('who').value.trim(),$('phone').value.trim()].filter(Boolean).join(', ');if(sign)out.push(sign);
  return out;
}
const ready=()=>{if(chosen().length)return true;$('hint').textContent='Add at least one tray first.';return false};
$('form').addEventListener('submit',e=>{e.preventDefault();
  if(ready())location.href=`mailto:${MAIL}?subject=${encodeURIComponent('Tray order for '+$('day').value)}&body=${encodeURIComponent(text().join('\r\n'))}`});
$('copy').onclick=async()=>{
  if(!ready())return;
  let ok=true;try{await navigator.clipboard.writeText(text().join('\n'))}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};

// Open Wednesday to Sunday, 9 am to 6 pm, Winnipeg time
const OPEN=[true,false,false,true,true,true,true];
function now(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Winnipeg',hour:'numeric',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));
  return {h:p.hour,at:n=>new Date(Date.UTC(p.year,p.month-1,p.day+n,12))};
}
const day=(d,o)=>d.toLocaleDateString('en-CA',{timeZone:'UTC',...o});
function status(){
  const {h,at}=now();let s;
  if(OPEN[at(0).getUTCDay()]&&h<18)s=h<9?'Opens today at 9 am':'Open today until 6 pm';
  else{let n=1;while(!OPEN[at(n).getUTCDay()])n++;s=`Closed now. Opens ${n===1?'tomorrow':day(at(n),{weekday:'long'})} at 9 am`}
  $('status').textContent=s;
}
{const {at}=now();
for(let n=1;n<=28;n++)if(OPEN[at(n).getUTCDay()])$('day').append(el('option','',day(at(n),{weekday:'long',month:'long',day:'numeric'})));
for(let h=10;h<=17;h++)$('time').append(el('option','',h<12?`${h} am`:h===12?'12 noon':`${h-12} pm`));
$('time').value='12 noon'}
summary();status();setInterval(status,60000);
}
