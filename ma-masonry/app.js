{
const $=id=>document.getElementById(id),PHONE='+12895013773',MAIL='m.a.masonry2023@gmail.com';
const NAME={brick:'brick work',block:'block work',stone:'stone work',chimney:'chimney work',match:'work that matches brick I already have',repair:'a masonry repair',other:'some masonry work'};
const v=id=>$(id).value.trim(),jobs=[...document.querySelectorAll('[name=job]')],job=()=>jobs.find(j=>j.checked).value;
const num=id=>{const n=parseFloat(v(id).replace(',','.').replace(/[^\d.]/g,''));return n>0?n:0};
const fmt=n=>n.toLocaleString('en-CA',{maximumFractionDigits:n<10?1:0});
const sel=n=>document.querySelector(`[name=${n}]:checked`).value,look=()=>`${sel('b')} brick, ${sel('m')} mortar`;
let chosen='';
function message(){
  const out=[`Hi, can I get a price for ${NAME[job()]}?`],l=num('len'),h=num('hgt');
  if(l&&h)out.push(`Size: about ${fmt(l)} by ${fmt(h)} feet (${fmt(l*h)} sq ft)`);
  else if(l)out.push(`Length: about ${fmt(l)} feet`);
  else if(h)out.push(`Height: about ${fmt(h)} feet`);
  if(chosen)out.push(`Look I like: ${chosen}`);
  const d=[['d1','length'],['d2','height'],['d3','joint']].filter(([i])=>v(i)).map(([i,n])=>`${n} ${v(i)}`);
  if(d.length)out.push(`My brick now: ${d.join(', ')}`);
  if(v('where'))out.push(`Where: ${v('where')}`);
  if(v('more'))out.push(v('more'));
  if(v('who'))out.push(v('who'));
  return out.join('\n');
}
function render(){
  const a=num('len')*num('hgt');$('area').hidden=!a;$('area').textContent=a?`About ${fmt(a)} square feet, before taking out doors and windows.`:'';
  $('drop').hidden=!chosen;
  const t=message();$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
const file=(b,m)=>`wall/${b}-${m}.webp`;
let want='';
$('pick').addEventListener('change',()=>{
  const src=file(sel('b'),sel('m')),alt=`${sel('b')[0].toUpperCase()+sel('b').slice(1)} brick with ${sel('m')} mortar around a white window`,i=new Image;
  want=src;i.onload=()=>{if(want===src){$('wall').src=src;$('wall').alt=alt}};i.src=src;
  $('use').textContent=`Ask about ${look()}`;if(chosen){chosen=look();render()}
});
// fetch the other walls once the chooser is close, so a tap changes it at once
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();for(const b of['red','brown','buff','grey'])for(const m of['light','grey','dark'])new Image().src=file(b,m)}},{rootMargin:'300px'}).observe($('look'));
const setJob=x=>jobs.forEach(j=>j.checked=j.value===x);
$('use').onclick=()=>{chosen=look();setJob('brick');render()};
$('drop').onclick=()=>{chosen='';render();$('sms').focus()};
for(const a of document.querySelectorAll('[data-job]'))a.addEventListener('click',()=>{setJob(a.dataset.job);render()});
for(const f of['form','meas']){$(f).addEventListener('input',render);$(f).addEventListener('submit',e=>e.preventDefault())}
$('pick').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
// browsers can restore the radios after going back, so match the picture to them
if(sel('b')+sel('m')!=='redlight')$('pick').dispatchEvent(new Event('change'));
render();
}
