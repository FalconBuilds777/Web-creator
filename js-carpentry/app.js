{
const $=id=>document.getElementById(id),PHONE='+13062816530',MAIL='jasonhermanson@hotmail.com';
// one question per job, the one that changes its price most
const JOBS={
 framing:['Framing','What are you building?',['An addition','A second floor','A roof','A garage or shop']],
 ceiling:['Wood ceiling','Which room?',['Kitchen','Living room','Bedroom','More than one']],
 wall:['Take out a wall','Does the wall hold up the floor or roof above?',['Yes','No','Not sure']],
 counter:['Live edge countertop','Where does it go?',['Along the wall','Island','Both','Bathroom']],
 deck:['Deck','New, or fixing an old one?',['New deck','Replace the old one','Repair']],
 siding:['Vinyl siding','How much of the house?',['One wall','The whole house','A garage or shed']],
 drywall:['Drywall','How far along is it?',['Needs boards and mud','Boards up, needs mud and tape','Patching holes']],
 garage:['Garage or shop walls','How big is it?',['Single garage','Double garage','Bigger shop']]};
const boxes=[...document.querySelectorAll('.grid input')],made={};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
function build(k){
  const [name,q,opts]=JOBS[k],f=el('fieldset'),d=el('div','o');f.append(el('legend','',`${name}: ${q[0].toLowerCase()+q.slice(1)}`),d);
  for(const o of opts){const l=el('label'),n=el('input');n.type='radio';n.name=k;n.value=o;l.append(n,el('em','',o));d.append(l)}
  return f;
}
const chosen=()=>boxes.filter(b=>b.checked).map(b=>b.value);
function message(){
  const a=chosen(),out=[],v=id=>$(id).value.trim(),when=document.querySelector('[name=when]:checked');
  out.push(a.length?'Hi Jason, can I get a price for:':'Hi Jason, can I get a price for some work at my place?');
  for(const k of a){let x=made[k]?.querySelector(':checked')?.value;
    if(k==='wall'&&x)x={Yes:'it holds up the floor or roof',No:'it doesn’t hold anything up','Not sure':'not sure if it holds up the floor or roof'}[x];
    out.push('- '+JOBS[k][0]+(x?': '+x[0].toLowerCase()+x.slice(1):''))}
  if(when)out.push('Timing: '+when.value[0].toLowerCase()+when.value.slice(1)+'.');
  if(v('more'))out.push(v('more'));
  if(v('area'))out.push('The job is in '+v('area')+'.');
  if(v('who'))out.push(v('who'));
  return out.join('\n');
}
let near=false;
function bar(){const n=chosen().length;$('bar').textContent=`Get a price for ${n} ${n===1?'job':'jobs'}`;$('bar').hidden=!n||near}
function render(){
  let at=null;
  for(const b of boxes){const k=b.value;
    if(!b.checked){made[k]?.remove();continue}
    const f=made[k]??=build(k),want=at?at.nextSibling:$('qs').firstChild;if(want!==f)$('qs').insertBefore(f,want);at=f}
  const t=message();
  $('none').hidden=!!at;$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
  bar();
}
$('form').addEventListener('input',render);
$('form').addEventListener('submit',e=>e.preventDefault());
new IntersectionObserver(e=>{near=e[0].isIntersecting||e[0].boundingClientRect.top<0;bar()},{rootMargin:'0px 0px -120px'}).observe($('price'));
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
render();
}
