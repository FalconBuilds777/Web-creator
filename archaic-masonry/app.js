{
const $=id=>document.getElementById(id),PHONE='+17058222205',MAIL='archaic.masonry@gmail.com';
const LINE={chimney:'Chimney',brick:'Brick wall',stone:'Stonework',steps:'Steps',garden:'Garden wall',other:'Another job'};
const all=id=>[...$(id).querySelectorAll('input')],on=id=>all(id).filter(b=>b.checked).map(b=>b.value);
function message(){
  const jobs=on('jobs'),signs=on('signsF'),area=$('area').value.trim(),more=$('more').value.trim();
  const out=[jobs.length?'Hi, can I get a price for:':'Hi, can I get a price for some masonry work?'];
  for(const j of jobs)out.push('- '+LINE[j]);
  if(signs.length)out.push('What I see: '+signs.map((s,i)=>i?s[0].toLowerCase()+s.slice(1):s).join(', '));
  if(area)out.push('Where: '+area);
  if(more)out.push(more);
  return out.join('\n');
}
function render(){
  const t=message();$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
const tick=(id,v)=>{all(id).find(b=>b.value===v).checked=true;render()};
document.querySelectorAll('[data-job]').forEach(a=>a.addEventListener('click',()=>tick('jobs',a.dataset.job)));
document.querySelectorAll('[data-sign]').forEach(a=>a.addEventListener('click',()=>tick('signsF',a.dataset.sign)));
$('ask').addEventListener('input',render);
$('ask').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
render();
}
