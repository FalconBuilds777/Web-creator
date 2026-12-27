import {WORDS,EMAIL} from './words.js';
const $=s=>document.querySelector(s),KEYS=['light','heat','cool'],COL={light:'#ffc53a',heat:'#ff7a4d',cool:'#a5dcec'};
const EN={};document.querySelectorAll('[data-t]').forEach(e=>EN[e.dataset.t]=e.textContent);
let lang=/[?&]lang=fr/.test(location.search)?'fr':'en',on='off',stage=null;
const W=()=>WORDS[lang];

// sockets
const box=$('#sockets');
const socks=KEYS.map(k=>{const b=document.createElement('button');b.type='button';b.append(document.createElement('span'));b.onclick=()=>stage?stage.plug(on===k?null:k):setOn(on===k?'off':k);box.append(b);return b});
function setOn(k){
  on=k;document.documentElement.dataset.on=k;
  document.querySelector('[name=theme-color]').content=COL[k]||'#3a0f1c';
  const s=W().say[k];$('#st').textContent=s[0];$('#sd').textContent=s[1];
  socks.forEach((b,i)=>b.setAttribute('aria-pressed',KEYS[i]===k));
  if(k!=='off'){const r=document.querySelector(`#about [value=${k}]`);if(r)r.checked=true}
}

// one circuit
const WATT=[1500,1500,1000,1200,900,100],MAX=1800;let live=WATT.map(()=>false),tripped=false,timer;
const things=WATT.map((w,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML='<i class="rock"></i><span></span>';b.onclick=()=>{if(tripped)reset();live[i]=!live[i];circuit()};$('#things').append(b);return b});
const num=n=>lang==='fr'?String(n).replace(/(\d)(\d{3})$/,'$1\u00a0$2'):n.toLocaleString('en-CA');
function circuit(){
  const t=live.reduce((a,v,i)=>a+(v?WATT[i]:0),0);
  $('#watts').textContent=num(t);$('#fill').style.transform=`scaleX(${Math.min(1,t/MAX)})`;
  things.forEach((b,i)=>b.setAttribute('aria-pressed',live[i]));
  clearTimeout(timer);
  if(t>MAX&&!tripped)timer=setTimeout(()=>{tripped=true;navigator.vibrate?.(40);circuit()},380);
  $('#breaker').classList.toggle('off',tripped);$('#breaker').setAttribute('aria-label',tripped?W().reset:W().brk);
  $('#verdict').textContent=W().v[tripped?3:t===0?0:t>1440?2:1];
}
function reset(){tripped=false;live=live.map(()=>false);circuit()}
$('#breaker').onclick=reset;

// message
KEYS.forEach(k=>{const l=document.createElement('label');l.style.setProperty('--c',COL[k]);l.innerHTML=`<input type="radio" name="about" value="${k}"><span></span>`;$('#about').append(l)});
function message(){
  const m=W().mail,a=W().names[document.querySelector('#about :checked')?.value||'light'],v=i=>$(i).value.trim();
  const foot=[v('#where')&&`${m.where}: ${v('#where')}`,v('#tel')&&`${m.tel}: ${v('#tel')}`].filter(Boolean).join('\n');
  return{subj:m.subj(a),body:[m.hi,[m.about(a),v('#what')].filter(Boolean).join(' '),foot,v('#who')].filter(Boolean).join('\n\n')};
}
$('#form').onsubmit=e=>{e.preventDefault();const m=message();location.href=`mailto:${EMAIL}?subject=${encodeURIComponent(m.subj)}&body=${encodeURIComponent(m.body)}`;$('#note').textContent=W().noted};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(message().body);$('#note').textContent=W().copied}catch{$('#note').textContent=W().nocopy(EMAIL)}};

function speak(){
  const w=W();document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=lang==='fr'?w.t[e.dataset.t]:EN[e.dataset.t]);
  $('#h1').textContent=w.lines.join(' ');$('#lang').textContent=w.lang;$('#lang').lang=lang==='fr'?'en':'fr';
  box.setAttribute('aria-label',w.group);$('#things').setAttribute('aria-label',lang==='fr'?'Appareils':'Appliances');
  socks.forEach((b,i)=>b.firstChild.textContent=w.names[KEYS[i]]);
  document.querySelectorAll('#about span').forEach((s,i)=>s.textContent=w.names[KEYS[i]]);
  things.forEach((b,i)=>{b.lastChild.innerHTML=`${w.things[i]}<small>${num(WATT[i])} W</small>`});
  $('#of').textContent=w.of;$('#what').placeholder=w.ph;$('#note').textContent='';
  setOn(on);circuit();stage?.words(w.lines);
}
$('#lang').onclick=()=>{lang=lang==='fr'?'en':'fr';speak()};
document.querySelector('#about input').checked=true;
speak();
try{
  const {makeStage}=await import('./stage.js');
  await document.fonts.load('700 100px Familjen');
  stage=makeStage({canvas:$('#stage'),grab:$('#grab'),socks,onChange:k=>setOn(k||'off')});
  stage.words(W().lines);
  const first=/[?&]on=(\w+)/.exec(location.search)?.[1];
  setTimeout(()=>{if(on==='off'&&!stage.touched())stage.plug(KEYS.includes(first)?first:'light')},900);
}catch(e){console.warn(e);document.body.classList.add('flat');socks.forEach((b,i)=>b.style.cssText=`left:${20+i*110}px;top:300px;height:48px`)}
window.plb={get stage(){return stage}};
