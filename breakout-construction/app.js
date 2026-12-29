{
const $=id=>document.getElementById(id),PHONE='+12049185766',MAIL='breakoutconst@gmail.com';
const NAME={drive:'a driveway',approach:'an approach',floor:'a structural floor',comm:'a commercial pour',street:'a street, sidewalk or curb repair'};
const jobs=[...document.querySelectorAll('[name=job]')],job=()=>jobs.find(j=>j.checked).value,v=id=>$(id).value.trim();
const num=id=>{const n=parseFloat(v(id).replace(',','.').replace(/[^\d.]/g,''));return n>0?n:0};
const fmt=n=>n.toLocaleString('en-CA',{maximumFractionDigits:n<10?1:0});
// 1 cubic foot = 0.0283168 cubic metres
const cubic=()=>num('len')*num('wid')*num('thk')/12*.0283168;
function message(){
  const j=job(),l=num('len'),w=num('wid'),out=[`Hi, can I get a price for ${NAME[j]}?`];
  if(l&&w)out.push(`Size: about ${fmt(l)} by ${fmt(w)} feet`+(num('thk')?`, ${num('thk')} inches thick (about ${fmt(cubic())} m³)`:''));
  else if(l)out.push(`Length: about ${fmt(l)} feet`);
  else if(w)out.push(`Width: about ${fmt(w)} feet`);
  if(!(l&&w)&&num('thk'))out.push(`Thickness: ${num('thk')} inches`);
  for(const id of['old','plan'])if(!$(id).closest('.m').hidden&&v(id))out.push(v(id));
  if(v('where'))out.push(`Where: ${v('where')}`);
  if(v('more'))out.push(v('more'));
  if(v('who'))out.push(v('who'));
  return out.join('\n');
}
function render(){
  for(const m of document.querySelectorAll('[data-for]'))m.hidden=!m.dataset.for.split(' ').includes(job());
  const c=cubic();$('vol').hidden=!c;$('vol').textContent=c?`That is about ${fmt(c)} m³ of concrete.`:'';
  const t=message();$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
for(const a of document.querySelectorAll('[data-job]'))a.onclick=()=>{jobs.forEach(j=>j.checked=j.value===a.dataset.job);render()};
$('form').addEventListener('input',render);$('form').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
render();
}
