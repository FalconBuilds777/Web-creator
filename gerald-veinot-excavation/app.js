{
const $=id=>document.getElementById(id),MAIL='tcv-74@hotmail.com';
const NAMES={stone:'Quarry stone',septic:'Septic system',well:'Dug well',wall:'Rock retaining wall',drive:'Driveway',prep:'Site preparation',grade:'Grading',other:'Something else'};
const boxes=[...document.querySelectorAll('.jobs input')],qs=[...document.querySelectorAll('.q')];
const pick=n=>document.querySelector(`[name=${n}]:checked`)?.value;
const num=id=>{const v=Number($(id).value.trim().replace(',','.'));return Number.isFinite(v)&&v>0?v:0};
// loose crushed stone weighs roughly 1.3 tonnes per cubic yard
function tonnes(){
  const l=num('len'),w=num('wid'),d=num('dep');if(!l||!w||!d)return null;
  const t=l*w*d/12/27*1.3;return {l,w,d,t:t<10?Math.max(.5,Math.ceil(t*2)/2):Math.ceil(t)};
}
const amount=a=>`${a.t.toLocaleString('en-CA')} tonne${a.t>1?'s':''}`;
function message(){
  const on=boxes.filter(b=>b.checked).map(b=>b.value),out=[on.length?'Hi Tim, can I get a free estimate for:':'Hi Tim, can I get a free estimate?'];
  for(const k of on){
    let s='- '+NAMES[k];const v=pick(k==='stone'?'how':k);
    if(v)s+=', '+v;
    if(k==='stone'){const a=tonnes();if(a)s+=`, about ${amount(a)} (${a.l} × ${a.w} feet, ${a.d} inches deep)`}
    out.push(s);
  }
  const area=$('area').value.trim(),who=$('phone').value.trim(),more=$('more').value.trim();
  if(area)out.push('Where: '+area);if(more)out.push(more);if(who)out.push('From: '+who);
  return out.join('\n');
}
function render(){
  for(const q of qs)q.hidden=!boxes.find(b=>b.value===q.dataset.for).checked;
  const a=tonnes();$('tons').textContent=a?`About ${amount(a)} of crushed stone. It packs down, so you may need a little more.`:'Fill in all three to see roughly how many tonnes you need.';
  const t=message();$('out').textContent=t;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Estimate request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
$('ask').addEventListener('input',render);
$('ask').addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('[data-job]').forEach(a=>a.addEventListener('click',()=>{boxes.find(b=>b.value===a.dataset.job).checked=true;render()}));
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
render();
}
