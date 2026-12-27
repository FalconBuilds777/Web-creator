import {WORDS,EMAIL} from './words.js?v=2';
const $=s=>document.querySelector(s),KEYS=['light','heat','cool'];
const EN={};document.querySelectorAll('[data-t]').forEach(e=>EN[e.dataset.t]=e.textContent);
let lang=/[?&]lang=fr/.test(location.search)?'fr':'en',on='light',stage=null;
const W=()=>WORDS[lang];
const pick=(parent,type,name,value)=>{const l=document.createElement('label');l.innerHTML=`<input type="${type}" name="${name}" value="${value}"><span></span>`;parent.append(l);return l.firstChild};

// choosing a service: by socket, by dragging the plug, or in the form
const box=$('#sockets');
const socks=KEYS.map(k=>{const b=document.createElement('button');b.type='button';b.append(document.createElement('span'));b.onclick=()=>choose(k);box.append(b);return b});
const about=KEYS.map(k=>{const r=pick($('#about'),'radio','about',k);r.onchange=()=>choose(k);return r});
const probs=[0,1,2,3].map(i=>pick($('#probs'),'checkbox','probs',i)),soon=[0,1,2].map(i=>pick($('#soon'),'radio','soon',i));
function choose(k){setOn(k);stage?.plug(k)}
function setOn(k){
  if(k!==on)probs.forEach(p=>p.checked=false);
  on=k;document.documentElement.dataset.on=k;
  $('#sd').textContent=W().say[k];$('#go').textContent=W().go[k];
  socks.forEach((b,i)=>b.setAttribute('aria-pressed',KEYS[i]===k));
  about[KEYS.indexOf(k)].checked=true;
  probs.forEach((p,i)=>p.nextSibling.textContent=W().probs[k][i]);
}

// what was on when the breaker tripped
const WATT=[1500,1500,1000,1200,900,100],MAX=1800,live=WATT.map(()=>false);let load=false;
const things=WATT.map((w,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i class="rock"></i><span></span>';b.onclick=()=>{live[i]=!live[i];circuit()};$('#things').append(b);return b});
const num=n=>lang==='fr'?String(n).replace(/(\d)(\d{3})$/,'$1\u00a0$2'):n.toLocaleString('en-CA');
function circuit(){
  const t=live.reduce((a,v,i)=>a+(v?WATT[i]:0),0),over=t>MAX;
  $('#watts').textContent=num(t);$('#fill').style.transform=`scaleX(${Math.min(1,t/MAX)})`;
  things.forEach((b,i)=>b.setAttribute('aria-pressed',live[i]));
  $('#breaker').classList.toggle('off',over);$('#tell').hidden=!t;
  $('#verdict').textContent=W().v[over?3:t===0?0:t>1440?2:1];
}
$('#tell').onclick=()=>{choose('light');probs[2].checked=true;load=true};

// message
function message(){
  const m=W().mail,v=i=>$(i).value.trim(),p=probs.filter(x=>x.checked).map(x=>x.nextSibling.textContent),s=soon.find(x=>x.checked);
  const on2=live.map((x,i)=>x&&W().things[i].toLowerCase()).filter(Boolean);
  const first=m.about(W().names[on])+(p.length?(lang==='fr'?' : ':': ')+p.join(', '):'')+'.';
  const foot=[s&&`${m.soon}: ${s.nextSibling.textContent}`,v('#where')&&`${m.where}: ${v('#where')}`,v('#tel')&&`${m.tel}: ${v('#tel')}`].filter(Boolean).join('\n');
  return{subj:m.subj(W().names[on]),body:[m.hi,first,load&&on==='light'&&on2.length&&m.load(on2.join(', ')),v('#what'),m.price,foot,v('#who')].filter(Boolean).join('\n\n')};
}
$('#form').onsubmit=e=>{e.preventDefault();const m=message();location.href=`mailto:${EMAIL}?subject=${encodeURIComponent(m.subj)}&body=${encodeURIComponent(m.body)}`;$('#note').textContent=W().noted};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(message().body);$('#note').textContent=W().copied}catch{$('#note').textContent=W().nocopy(EMAIL)}};

function speak(){
  const w=W();document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=lang==='fr'?w.t[e.dataset.t]:EN[e.dataset.t]);
  $('#lang').textContent=w.lang;$('#lang').lang=lang==='fr'?'en':'fr';
  box.setAttribute('aria-label',w.group);$('#things').setAttribute('aria-label',w.apps);
  KEYS.forEach((k,i)=>{socks[i].firstChild.textContent=about[i].nextSibling.textContent=w.names[k]});
  soon.forEach((r,i)=>r.nextSibling.textContent=w.soon[i]);
  things.forEach((b,i)=>{b.lastChild.innerHTML=`${w.things[i]}<small>${num(WATT[i])} W</small>`});
  $('#of').textContent=w.of;$('#what').placeholder=w.ph;$('#tell').textContent=w.tell;$('#note').textContent='';
  setOn(on);circuit();stage?.layout();
}
$('#lang').onclick=()=>{lang=lang==='fr'?'en':'fr';speak()};
speak();
try{
  const {makeStage}=await import('./stage.js?v=2');
  await document.fonts.load('700 40px Familjen');
  stage=makeStage({canvas:$('#stage'),grab:$('#grab'),socks,onChange:setOn});
}catch(e){console.warn(e);document.body.classList.add('flat')}
window.plb={get stage(){return stage},message};
