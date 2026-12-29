{
const $=id=>document.getElementById(id),MAIL='jjmillerexcavating@gmail.com';
const JOBS={
  tile:['Tile installation','Field size in acres','50'],
  manure:['Manure handling','Liquid or solid, and how much','Liquid, one full pit'],
  drive:['Gravel driveway','Length in feet','200'],
  pond:['Pond','Length and width in feet','80 x 50'],
  grade:['Grading','Area to level, in feet','60 x 40'],
  demo:['Demolition','What’s coming down','Old barn, 30 x 50 feet'],
  brush:['Brush clearing','Area to clear','Half an acre']};
const on=new Set(),val={};
const v=id=>$(id).value.trim();
for(const k in JOBS){
  const b=document.createElement('button');b.type='button';b.dataset.job=k;b.textContent=JOBS[k][0];$('chips').append(b);
  const l=document.createElement('label'),i=document.createElement('input');l.id='l-'+k;l.hidden=true;l.append(JOBS[k][0]+': '+JOBS[k][1].charAt(0).toLowerCase()+JOBS[k][1].slice(1));i.maxLength=80;i.autocomplete='off';i.placeholder='For example, '+JOBS[k][2];i.oninput=()=>{val[k]=i.value.trim();sync()};l.append(i);$('fields').append(l);
}
const names=()=>Object.keys(JOBS).filter(k=>on.has(k));
function message(){
  const n=names(),o=['Hi, I’d like a free estimate'+(v('where')?' for work at '+v('where'):'')+'.'];
  if(n.length)o.push(n.map(k=>'- '+JOBS[k][0]+(val[k]?` (${JOBS[k][1].toLowerCase()}: ${val[k]})`:'')).join('\n'));
  if(v('when'))o.push('When: '+v('when'));
  const s=[v('who'),v('tel')].filter(Boolean).join('\n');if(s)o.push(s);
  return o.join('\n\n');
}
function sync(){
  const n=names();
  document.querySelectorAll('[data-job]').forEach(b=>{const a=on.has(b.dataset.job);b.setAttribute('aria-pressed',a);if(b.closest('article'))b.textContent=a?'Added':'Add to estimate'});
  for(const k in JOBS)$('l-'+k).hidden=!on.has(k);
  $('sizes').hidden=!n.length;
  $('bar').hidden=!n.length;$('bar').textContent=`${n.length} job${n.length>1?'s':''} added. Get my estimate`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Estimate request'+(n.length?': '+n.map(k=>JOBS[k][0]).join(', '):''))}&body=${encodeURIComponent(message().replace(/\n/g,'\r\n'))}`;
}
document.querySelectorAll('[data-job]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.job;on.has(k)?on.delete(k):on.add(k);sync()}));
$('f').addEventListener('input',sync);$('f').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
// the shortcut bar is only useful between the first job and the form
const io=new IntersectionObserver(()=>{const r=$('estimate').getBoundingClientRect();$('bar').classList.toggle('off',r.top<innerHeight*.75)},{threshold:[0,.1,.2,.4]});io.observe($('estimate'));io.observe($('know'));
sync();
}
