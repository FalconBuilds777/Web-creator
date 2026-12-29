{
const $=id=>document.getElementById(id),PHONE='+12047208136',MAIL='hammerhead16.jm@gmail.com';
const DECK={
 pt:['Pressure-treated wood','Real wood at the lower price. It needs staining again as the years go by.','Plain wood deck'],
 one:['Composite, one colour','No staining. Costs more than wood at the start. Grey is one of the colours used on 2026 decks.','Grey composite deck'],
 two:['Composite, two colours','No staining. The border is a second colour, like a picture frame. One pool deck customer switched to this in 2026 because they were tired of staining.','Brown composite deck with a black border']};
const jobs=[...document.querySelectorAll('[name=job]')],on=v=>jobs.find(j=>j.value===v).checked;
const num=id=>{const n=parseInt($(id).value.replace(/[^\d]/g,''),10);return n>0?n:0};
function message(){
  const out=[],v=id=>$(id).value.trim();
  if(!jobs.some(j=>j.checked))out.push('Hi, can I get a price for some work in my yard?');else out.push('Hi, can I get a price for:');
  if(on('fence'))out.push('- Fence'+(num('len')?`, about ${num('len')} feet long`:''));
  if(on('gate'))out.push('- '+({'':'Gate','One of each':'Walk-through gate and double swinging gate'}[v('gt')]??v('gt')));
  if(on('deck')||on('pool')){
    const n=on('deck')&&on('pool')?'Deck and pool deck':on('pool')?'Pool deck':'Deck';
    out.push(`- ${n}`+(num('dw')&&num('dl')?`, about ${num('dw')} by ${num('dl')} feet`:'')+(v('dk')?', '+DECK[v('dk')][0].toLowerCase():''))}
  if(on('pergola'))out.push('- Pergola');
  if(on('fence')&&v('old'))out.push(v('old'));
  if(v('more'))out.push(v('more'));
  if(v('town'))out.push(`The yard is in ${v('town')}.`);
  if(v('who'))out.push(v('who'));
  return out.join('\n');
}
function render(){
  for(const m of document.querySelectorAll('[data-for]'))m.hidden=!m.dataset.for.split(' ').some(on);
  const t=message();$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
const pick=()=>document.querySelector('[name=d]:checked').value;
for(const r of document.querySelectorAll('[name=d]'))r.onchange=()=>{const k=pick();$('dimg').src=`deck-${k}.webp`;$('dimg').alt=DECK[k][2];$('dtext').textContent=DECK[k][1]};
$('duse').onclick=()=>{jobs.forEach(j=>{if(j.value==='fence'&&!num('len'))j.checked=false});if(!on('pool'))jobs.find(j=>j.value==='deck').checked=true;$('dk').value=pick();render()};
for(const a of document.querySelectorAll('[data-job]'))a.onclick=()=>{jobs.forEach(j=>j.checked=j.value===a.dataset.job);render()};
$('form').addEventListener('input',render);$('form').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
addEventListener('load',()=>setTimeout(()=>['pt','one'].forEach(k=>new Image().src=`deck-${k}.webp`),1500));
render();
}
