{
const $=id=>document.getElementById(id),MAIL='info.rosevalleytrucking@gmail.com';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
// [id, name, what it is, picture description, label position on the lot picture in %]
const JOBS=[
 ['excavating','Excavating','Digging, trenching, filling and levelling, from one trench to a whole lot.','A yellow excavator digging a gravel bed',[57,56]],
 ['foundations','Foundations','The hole for a new house, garage or addition, dug and ready for footings and walls.','A house with its concrete basement cut open',[23,74]],
 ['drainage','Drainage','Pipe and stone in the ground that carry water away from the basement and the yard.','A black drain pipe in stone beside a basement wall',[34,84]],
 ['wells','Wells','Water for the house, and the trench that brings the line inside.','A dug well cut open, with water in it and a blue line to the house',[13,51]],
 ['septic','Septic systems','The tank, the pipes and the field, for a new build or to replace an old system.','A septic tank cut open in the ground, with its field behind',[53,82]],
 ['trucking','Trucking','Gravel, fill and soil moved by the truckload, to your place or away from it.','A dump truck tipping gravel on a driveway',[83,25]]];
const PROBS=[
 ['Water gets into the basement',['drainage']],
 ['The septic is backing up',['septic']],
 ['The well runs low or dry',['wells']],
 ['The driveway is washed out',['trucking','excavating']],
 ['I’m building on an empty lot',['excavating','foundations','drainage','wells','septic','trucking']]];
const name=k=>JOBS.find(j=>j[0]===k)[1],picked=new Set();let problem='';

for(const [k,n,d,alt,p] of JOBS){
  const a=el('a','pin');a.href='#'+k;a.style.left=p[0]+'%';a.style.top=p[1]+'%';a.append(el('span','',k==='septic'?'Septic':n));$('lot').append(a);
  const li=el('li');li.id=k;const i=el('img');i.src=k+'.webp';i.alt=alt;i.width=1200;i.height=900;i.loading='lazy';
  const b=el('button','btn line add');b.type='button';b.dataset.k=k;b.onclick=()=>{toggle(k)};
  li.append(i,el('h3','',n),el('p','',d),b);$('list').append(li);
  const l=el('label'),c=el('input');c.type='checkbox';c.value=k;c.onchange=()=>toggle(k);l.append(c,el('span','',n));$('jobs').append(l);
}
for(const [t,ks] of PROBS){
  const li=el('li'),b=el('button','',t);b.type='button';b.append(el('span','',ks.length>2?'All six services':ks.map((k,i)=>i?name(k).toLowerCase():name(k)).join(' and ')));
  b.onclick=()=>{problem=t;picked.clear();ks.forEach(k=>picked.add(k));render();$('estimate').scrollIntoView()};
  li.append(b);$('probs').append(li);
}
function toggle(k){picked.has(k)?picked.delete(k):picked.add(k);if(!picked.size)problem='';render()}
function message(){
  const ks=JOBS.map(j=>j[0]).filter(k=>picked.has(k)),v=id=>$(id).value.trim(),w=document.querySelector('[name=when]:checked');
  const o=['Hi, can I get a written estimate?'];
  if(problem)o.push('What’s happening: '+problem);
  if(ks.length)o.push('Work: '+ks.map(name).join(', '));
  if(v('area'))o.push('Where: '+v('area'));
  if(w)o.push('When: '+w.value);
  if(v('more'))o.push('Details: '+v('more'));
  if(v('who'))o.push('Contact: '+v('who'));
  return o.join('\n');
}
function render(){
  document.querySelectorAll('.add').forEach(b=>{const on=picked.has(b.dataset.k);b.setAttribute('aria-pressed',on);b.textContent=on?'Added to your estimate':'Add to my estimate'});
  document.querySelectorAll('#jobs input').forEach(c=>c.checked=picked.has(c.value));
  const t=message();$('out').textContent=t;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Estimate request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
$('ask').addEventListener('input',render);$('ask').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
render();
}
