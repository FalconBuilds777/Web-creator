{
const $=id=>document.getElementById(id),PHONE='+17807099999',MAIL='jaideep3@yahoo.co.in';
const sel=n=>document.querySelector(`[name=${n}]:checked`).value,val=id=>$(id).value.trim();
function message(){
  const p=sel('plan'),n=val('name'),w=val('where');
  return `Hi, I would like a free consultation for a legal basement suite${w?` in ${w}`:''}. ${sel('who')}\n\nThe basement: ${sel('now')} ${sel('door')}\nLayout: ${p||'I need help choosing.'}${n?`\n\n${n}`:''}`;
}
function draw(){
  const t=message();$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Basement suite consultation')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
$('form').addEventListener('input',draw);
$('form').addEventListener('submit',e=>e.preventDefault());
for(const a of document.querySelectorAll('[data-plan]'))a.addEventListener('click',()=>{for(const r of document.querySelectorAll('[name=plan]'))r.checked=r.value===a.dataset.plan;draw()});
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
draw();
}
