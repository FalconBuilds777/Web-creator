{
const $=id=>document.getElementById(id),MAIL='pinoycuisineexpress@gmail.com';
// name, price, detail, name used in the order when the short one is unclear
const MENU=[
 ['Lechon and bagnet',[
  ['Lechon pork belly, 1 lb',24.68],
  ['Crispy bagnet, 1 lb',24.68,'Lechon kawali'],
  ['Crispy bagnet kare-kare',28.99],
  ['Lechon meal',21.99],
  ['Lechon sinigang',21.99,'Sour soup']]],
 ['All-day silog',[
  ['Bangsilog',17.99,'Milkfish, garlic fried rice and a fried egg'],
  ['BangEmsilog',16.99,'Milkfish embutido, garlic fried rice and a fried egg'],
  ['Torsilog',16.99,'Tortang talong, rice and egg'],
  ['Cornsilog',16.99,'Corned beef and garlic fried rice'],
  ['Longsilog',16.99,'Two sweet longganisa and fried rice'],
  ['Hotsilog',16.99,'Three Filipino hotdogs and rice'],
  ['Shangsilog',16.99,'Ten spring rolls and fried rice'],
  ['Dinuguan silog',17.99,'Dinuguan, 8 oz, and fried rice']]],
 ['Dumplings',[
  ['Pork siomai with Hainanese rice',16.99],
  ['Sharksfin dumplings with Hainanese rice',16.99],
  ['Seafood dumplings with Hainanese rice',16.99],
  ['Pork siomai, 4 pieces',7.99],
  ['Sharksfin dumplings, 4 pieces',7.99]]],
 ['Bread',[
  ['Pandesal, 12',7.50],
  ['Pork siopao, 6',20.00,'Steamed buns with pork filling'],
  ['Spanish bread, 6',11.99,'Soft bread with a sweet filling'],
  ['Pan de coco, 6',11.99,'Sweet coconut filling'],
  ['Ensaymada, 6',11.99]]],
 ['Snacks and sweets',[
  ['Pork spring rolls, 10',9.08],
  ['Lumpiang gulay',1.89,'Vegetable spring roll'],
  ['Turon',1.89,'Fried banana roll'],
  ['Carioca, 4 on a stick',3.75,'Sticky rice balls in caramel'],
  ['Golden saba',9.25],
  ['Taho',12.99,'Silky tofu in sweet syrup'],
  ['Salted peanuts',7.99]]]];
const el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const cash=n=>'$'+n.toFixed(2),cart=new Map(),price=new Map(),spots=[];

function stepper(name){
  const box=el('div','step');spots.push([box,name]);return box;
}
function change(name,by,from){
  const n=Math.min(99,(cart.get(name)||0)+by);
  n>0?cart.set(name,n):cart.delete(name);
  const inList=from.closest('#list');
  draw();
  const next=inList?[...$('list').querySelectorAll('.step')].find(s=>s.dataset.name===name):from;
  const btn=next&&(by<0&&next.querySelector('.less')||next.querySelector('button:last-of-type'));
  if(btn)btn.focus({preventScroll:true});else if(inList){$('none').tabIndex=-1;$('none').focus({preventScroll:true})}
}
function fill(box,name){
  const n=cart.get(name)||0;box.dataset.name=name;box.classList.toggle('on',n>0);
  const btn=(c,x,label,by)=>{const b=el('button',c,x);b.type='button';b.setAttribute('aria-label',label);b.onclick=()=>change(name,by,box);return b};
  box.replaceChildren(...n?[btn('less','−','One less '+name,-1),el('b','',n),btn('more','+','One more '+name,1)]:[btn('add','Add','Add '+name,1)]);
}
MENU.forEach(([group,items],i)=>{
  const sec=el('section','group'),ul=el('ul'),link=el('a','',group);
  sec.id='m'+i;link.href='#m'+i;$('jump').append(link);
  for(const [name,cost,about] of items){
    price.set(name,cost);
    const li=el('li'),what=el('div');what.append(el('strong','',name));if(about)what.append(el('span','',about));
    li.append(what,el('i','',cash(cost)),stepper(name));ul.append(li);
  }
  sec.append(el('h3','',group),ul);
  if(i===1)sec.append(el('p','more-silog','Tapsilog, tocilog and tuyo silog are made here too. Ask for the price when you call.'));
  $('dishes').append(sec);
});
const total=()=>[...cart].reduce((s,[k,n])=>s+n*price.get(k),0);
function draw(){
  for(const [box,name] of spots)fill(box,name);
  $('list').replaceChildren(...[...cart].map(([name,n])=>{
    const li=el('li'),box=el('div','step');fill(box,name);li.append(el('span','',name),el('i','',cash(n*price.get(name))),box);return li}));
  const n=[...cart.values()].reduce((a,b)=>a+b,0);
  $('none').hidden=n>0;$('sum').hidden=!n;$('total').textContent=cash(total());
  $('count').textContent=`${n} ${n===1?'item':'items'}, about ${cash(total())}`;
  showCart();write();
}

const HOURS=d=>d===0?[660,1080]:[630,1140];
const clock=m=>{const h=Math.floor(m/60),x=m%60;return `${h%12||12}${x?':'+String(x).padStart(2,'0'):''} ${h<12?'am':'pm'}`};
function now(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Winnipeg',hour:'numeric',minute:'numeric',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
  return {iso:`${p.year}-${p.month}-${p.day}`,min:+p.hour*60+ +p.minute};
}
const weekday=iso=>new Date(iso+'T12:00').getDay();
function times(){
  const keep=$('time').value,t=now(),iso=$('day').value||t.iso;
  const [a,b]=HOURS(weekday(iso)),list=[];
  for(let m=a+30;m<b;m+=30)if(iso!==t.iso||m>t.min+30)list.push(clock(m));
  $('time').replaceChildren(el('option','',list.length?'Any time':'Closed by then, pick another day'),...list.map(x=>el('option','',x)));
  $('time').options[0].value='';
  if(list.includes(keep))$('time').value=keep;
}
function write(){
  const v=k=>$(k).value.trim(),out=['Hi, I’d like to order for pickup.',''];
  for(const [name,n] of cart)out.push(`${n} x ${name}`);
  if(cart.size)out.push(`About ${cash(total())} before tax, from the website`,'');
  if(v('extra'))out.push('Also: '+v('extra'));
  const day=v('day')&&new Date(v('day')+'T12:00').toLocaleDateString('en-CA',{weekday:'long',month:'long',day:'numeric'});
  if(day||v('time'))out.push('Pickup: '+[day,v('time')].filter(Boolean).join(', '));
  if(v('who'))out.push('Name: '+v('who'));
  if(v('phone'))out.push('Phone: '+v('phone'));
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Pickup order')}&body=${encodeURIComponent(out.join('\r\n'))}`;
}
let seen=false;
function showCart(){$('cart').hidden=!cart.size||seen;document.body.classList.toggle('has-cart',cart.size>0)}
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;showCart()},{rootMargin:'0px 0px -90px'}).observe($('order'));
function hours(){
  const t=now(),d=weekday(t.iso),[a,b]=HOURS(d);$('day').min=t.iso;
  $('status').textContent=t.min<a?`Opens today at ${clock(a)}, behind Smitty’s`:t.min<b?`Open today until ${clock(b)}, behind Smitty’s`:`Closed now. Opens tomorrow at ${clock(HOURS((d+1)%7)[0])}`;
}
$('day').addEventListener('change',()=>{times();write()});
$('form').addEventListener('input',write);
$('form').addEventListener('change',write);
$('form').addEventListener('submit',e=>e.preventDefault());
times();draw();hours();setInterval(hours,60000);
}
