{
const $=id=>document.getElementById(id),PHONE='+12043819025',MAIL='klpcontracting2022@gmail.com';
// the questions that change the price of each job
const JOBS={
 fence:{name:'Fence repairs',q:[['What’s wrong with it?',['Loose or broken boards','Leaning posts','Gate','Not sure']],['How much of it?',['One spot','One side','Most of it']]]},
 gutter:{name:'Gutter cleaning',q:[['How tall is the house?',['One storey','Two storeys','Taller']],['Which sides?',['All around','Front only','Back only']]]},
 paint:{name:'Exterior painting',q:[['What needs paint?',['Fence','Deck','Trim','Shed or garage','Siding']],['Is the old paint peeling?',['Yes','No','Never painted']]]},
 yard:{name:'Yard cleanup',q:[['What’s in the yard?',['Leaves','Branches','Weeds','A bit of everything']],['Take the waste away?',['Yes','No']]]},
 junk:{name:'Junk removal',q:[['How much is there?',['One or two items','A small pile','A full truckload']],['Where is it?',['Outside','Garage','Inside']]]},
 small:{name:'Small repairs',q:[['How many things need fixing?',['One','Two or three','A list']]]}};
const boxes=[...document.querySelectorAll('.fence input')],made={};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
function build(k){
  const f=el('fieldset');f.append(el('legend','',JOBS[k].name));
  JOBS[k].q.forEach(([q,opts],i)=>{
    const d=el('div','q');d.setAttribute('role','group');d.setAttribute('aria-label',q);d.append(el('span','',q));
    for(const o of opts){const l=el('label','o'),n=el('input');n.type='radio';n.name=k+i;n.value=o;l.append(n,el('em','',o));d.append(l)}
    f.append(d)});
  return f;
}
const chosen=()=>boxes.filter(b=>b.checked).map(b=>b.value);
function message(){
  const a=chosen(),out=[],more=$('more').value.trim(),area=$('area').value.trim();
  out.push(a.length?'Hi Kevin, can I get a price for:':'Hi Kevin, can I get a price for some work at my place?');
  for(const k of a){const v=[...made[k].querySelectorAll(':checked')].map(n=>{
      if(k==='yard'&&n.name==='yard1')return n.value==='Yes'?'take the waste away':'leave the waste';
      if(k==='paint'&&n.name==='paint1')return {Yes:'old paint is peeling',No:'old paint is not peeling','Never painted':'never painted'}[n.value];
      return n.value.toLowerCase()});
    out.push('- '+JOBS[k].name+(v.length?': '+v.join(', '):''))}
  if(more)out.push(more);
  if(area)out.push('I’m in '+area+'.');
  return out.join('\n');
}
let near=false;
function bar(){const n=chosen().length;$('bar').textContent=`Get a price for ${n} ${n===1?'job':'jobs'}`;$('bar').hidden=!n||near}
function render(){
  const a=chosen(),t=message();
  for(const b of boxes){const k=b.value;if(b.checked){made[k]??=build(k)}else made[k]?.remove()}
  // keep the questions in the same order as the boards without disturbing focus
  let at=null;for(const k of a){const f=made[k],want=at?at.nextSibling:$('qs').firstChild;if(want!==f)$('qs').insertBefore(f,want);at=f}
  $('none').hidden=!!a.length;$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
  bar();
}
$('form').addEventListener('input',e=>{if(boxes.includes(e.target)&&e.target.checked)made[e.target.value]??=build(e.target.value);render()});
$('form').addEventListener('submit',e=>e.preventDefault());
new IntersectionObserver(e=>{near=e[0].isIntersecting||e[0].boundingClientRect.top<0;bar()},{rootMargin:'0px 0px -120px'}).observe($('price'));
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
boxes.forEach(b=>{if(b.checked)made[b.value]=build(b.value)});
render();
}
