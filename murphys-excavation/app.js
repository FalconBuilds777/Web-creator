{
const $=id=>document.getElementById(id),PHONE='+15068660355',MAIL='josh.murphy83@hotmail.com';
// the questions that change the price of each job
const JOBS={
 septic:{line:'Septic tank',name:'Septic tank',q:[['What do you need?',['Replace an old tank','A new build','Not sure']]]},
 drive:{line:'Driveway or parking',name:'Driveway or parking',q:[['What’s there now?',['Nothing yet','An old driveway','Trees or bush']]]},
 lot:{line:'Lot or lawn',name:'Lot or lawn',q:[['What does it need?',['Clearing','Fill and levelling','Topsoil','All of it']]]}};
const jobs=[...document.querySelectorAll('.jobs input')],made={};
let load=null,linked=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const pick=n=>document.querySelector(`[name=${n}]:checked`).value;
const num=id=>{const s=$(id).value.trim().replace(',','.'),v=Number(s);return s&&Number.isFinite(v)&&v>0?v:0};

function amount(){
  const mat=pick('mat'),dep=+pick('dep'),l=num('len'),w=num('wid');
  if(!l||!w)return null;
  const yd=l*w*dep/12/27;
  return {mat,dep,l,w,yd:yd<10?Math.ceil(yd*2)/2:Math.ceil(yd)};
}
function calc(){
  const a=amount(),r=$('res');r.textContent='';
  if(a){const one=a.yd===1;r.append('You need about',el('b','',a.yd.toLocaleString('en-CA')+(one?' cubic yard':' cubic yards')),`of ${a.mat} for ${a.l} × ${a.w} feet, ${a.dep} inches deep.`)}
  else r.append('Type a length and a width in feet to see the amount.');
  $('add').hidden=!a;
}
function build(k){
  const f=el('fieldset','seg');f.append(el('legend','',`${JOBS[k].name}: ${JOBS[k].q[0][0][0].toLowerCase()}${JOBS[k].q[0][0].slice(1)}`));
  for(const o of JOBS[k].q[0][1]){const l=el('label'),n=el('input');n.type='radio';n.name='q-'+k;n.value=o;l.append(n,el('span','',o));f.append(l)}
  return f;
}
const chosen=()=>jobs.filter(b=>b.checked).map(b=>b.value);
function message(){
  const a=chosen(),out=[],area=$('area').value.trim(),more=$('more').value.trim();
  out.push(a.length?'Hi, can I get a price for:':'Hi, can I get a price for some work?');
  for(const k of a){
    if(k==='load')out.push('- '+(load?`About ${load.yd.toLocaleString('en-CA')} cubic yard${load.yd===1?'':'s'} of ${load.mat} (${load.l} × ${load.w} feet, ${load.dep} inches deep)`:'Gravel, topsoil or fill'));
    else if(k==='other')out.push('- Another job');
    else{const v=made[k]?.querySelector(':checked')?.value;out.push('- '+JOBS[k].line+(v?': '+v[0].toLowerCase()+v.slice(1):''))}
  }
  if(area)out.push('Where: '+area);
  if(more)out.push(more);
  return out.join('\n');
}
function render(){
  let at=null;
  for(const b of jobs){const k=b.value;if(!JOBS[k])continue;
    if(b.checked){made[k]??=build(k);const want=at?at.nextSibling:$('qs').firstChild;if(want!==made[k])$('qs').insertBefore(made[k],want);at=made[k]}else made[k]?.remove()}
  const t=message();$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
}
const tick=k=>{jobs.find(b=>b.value===k).checked=true};
$('calc').addEventListener('input',()=>{calc();if(linked){load=amount();render()}});
$('ask').addEventListener('input',render);
for(const f of['calc','ask'])$(f).addEventListener('submit',e=>e.preventDefault());
$('add').onclick=()=>{linked=true;load=amount();tick('load');render();$('price').scrollIntoView()};
document.querySelectorAll('[data-job]').forEach(a=>a.addEventListener('click',()=>{tick(a.dataset.job);render()}));
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
calc();render();
}
