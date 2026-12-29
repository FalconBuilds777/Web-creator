{
const $=id=>document.getElementById(id),PHONE='+17809770983',MAIL='kjeconcrete@gmail.com';
// sizes are width by length, in feet
const JOB={
  garage:{ask:'a garage pad',sizes:[['1 vehicle',14,24],['2 vehicles',24,24],['3 vehicles',34,26]],start:[24,24],what:'garage'},
  driveway:{ask:'a driveway',sizes:[['Single',10,40],['Double',20,40],['Long',12,80]],start:[20,40]},
  patio:{ask:'a patio',sizes:[['Small',10,12],['Medium',14,18],['Large',20,24]],start:[14,18]},
  walk:{ask:'a sidewalk',sizes:[['Short',4,20],['Long',4,45]],start:[4,20]},
  shed:{ask:'a shed pad',sizes:[['Small',8,10],['Medium',10,12],['Large',12,16]],start:[10,12],what:'shed'}};
const FIN={broom:'broom',exposed:'exposed',stamped:'patterned'};
// drawings seen from above, with true sizes in feet (nose to the right)
const M=1/.3048,PIC={truck:[6.3*M,2.7*M],car:[4.8*M,2.4*M],table:[3*M,3*M],bbq:[2*M,1.2*M],mower:[2.2*M,1.6*M]};
const sel=n=>document.querySelector(`[name=${n}]:checked`).value,pick=(n,x)=>document.querySelectorAll(`[name=${n}]`).forEach(i=>i.checked=i.value===x);
const v=id=>$(id).value.trim(),clamp=n=>Math.min(200,Math.max(2,n));
const kept=Object.fromEntries(Object.entries(JOB).map(([k,j])=>[k,[...j.start]]));
let job='garage',W=24,L=24;
const ns='http://www.w3.org/2000/svg',svg=$('plan');
const el=(t,a,p=svg)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};

function items(){
  const out=[],put=(k,x,y)=>out.push([k,x,y]);
  if(job==='garage'||job==='driveway'){
    const rows=Math.floor((W-1)/9),long=L>=21?'truck':L>=17?'car':'';
    if(long)for(let r=0;r<Math.min(rows,4);r++){const y=W*(r+.5)/Math.min(rows,4);
      const k=r%2&&long==='truck'?'car':long;put(k,job==='garage'?L/2:Math.min(L/2,L-12),y)}
  }
  if(job==='patio'){
    const t=W>=10&&L>=10;
    if(t)put('table',L>=15?L-6:L/2,W/2);
    if(L>=15&&W>=8||!t&&L>=7&&W>=5)put('bbq',L>=15?4:L/2,W>=8?2.6:W/2);
  }
  if(job==='shed'&&L>=7.5&&W>=5.5)put('mower',L/2,W/2);
  return out;
}
const NAME={truck:['pickup','pickups'],car:['SUV','SUVs'],table:['table for four'],bbq:['barbecue'],mower:['ride-on mower']};
function caption(it){
  const c={};for(const [k] of it)c[k]=(c[k]||0)+1;
  const a=Object.entries(c).map(([k,n])=>n>1?`${n} ${NAME[k][1]}`:`a ${NAME[k][0]}`.replace('a SUV','an SUV'));
  const area=`${(W*L).toLocaleString('en-CA')} square feet`;
  if(a.length)return `${area}. Shown with ${a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0]}.`;
  if(job==='garage'||job==='driveway')return `${area}. Too small for a full parking space.`;
  return `${area}.`;
}
function draw(){
  const cw=svg.clientWidth,ch=svg.clientHeight;if(!cw)return;
  svg.setAttribute('viewBox',`0 0 ${cw} ${ch}`);svg.replaceChildren();
  const s=Math.min((cw-116)/L,(ch-96)/W,cw/34),w=L*s,h=W*s,x=(cw-w)/2+26,y=(ch-h)/2+20,T=10*s;
  const d=el('defs',{});
  const g=el('pattern',{id:'lawnp',width:T,height:T,patternUnits:'userSpaceOnUse'},d);el('image',{href:'tile-grass.webp',width:T+.5,height:T+.5},g);
  const p=el('pattern',{id:'conc',x,y,width:T,height:T,patternUnits:'userSpaceOnUse'},d);el('image',{href:`tile-${sel('fin')}.webp`,width:T+.5,height:T+.5},p);
  el('rect',{width:cw,height:ch,fill:'url(#lawnp)'});
  const o=Math.max(2,s*.35);el('rect',{x:x+o,y:y+o,width:w,height:h,fill:'#1d2115','fill-opacity':.45});
  el('rect',{x,y,width:w,height:h,fill:'url(#conc)'});
  // saw cuts, no more than about 10 feet apart
  let c='';const nx=Math.ceil(L/Math.min(10,Math.max(4,W*1.5))),ny=Math.ceil(W/12);
  for(let i=1;i<nx;i++)c+=`M${x+w*i/nx} ${y}v${h}`;for(let i=1;i<ny;i++)c+=`M${x} ${y+h*i/ny}h${w}`;
  if(c)el('path',{d:c,stroke:'#2b2a26','stroke-opacity':.6,'stroke-width':1.6});
  const it=items();
  for(const [k,a,b] of it){const [iw,ih]=PIC[k].map(n=>n*s),f={href:`top-${k}.webp`,width:iw,height:ih};
    el('image',{...f,x:x+a*s-iw/2+s*.7,y:y+b*s-ih/2+s*.7,style:'filter:brightness(0);opacity:.32'});el('image',{...f,x:x+a*s-iw/2,y:y+b*s-ih/2})}
  // dimensions
  const tag=(cx,cy,t)=>{const q=t.length*10.4+18;el('rect',{x:cx-q/2,y:cy-16,width:q,height:32,fill:'#1d2115'});el('text',{x:cx,y:cy+6.5,'text-anchor':'middle'}).textContent=t};
  el('path',{d:`M${x} ${y-22}h${w}M${x} ${y-30}v16M${x+w} ${y-30}v16M${x-22} ${y}v${h}M${x-30} ${y}h16M${x-30} ${y+h}h16`,stroke:'#fff','stroke-width':2.5,fill:'none'});
  tag(x+w/2,y-22,`${L} ft`);tag(Math.max(x-30,32),y+h/2,`${W} ft`);
  $('fits').textContent=caption(it);
  svg.setAttribute('aria-label',`Slab ${W} feet wide and ${L} feet long, ${FIN[sel('fin')]} finish, drawn to scale`);
}
function message(){
  const out=[`Hi, can I get a price for ${JOB[job].ask}?`,`Size: about ${W} by ${L} feet (${(W*L).toLocaleString('en-CA')} sq ft)`,`Finish: ${FIN[sel('fin')]}`];
  if($('old').checked)out.push('There is old concrete to take out.');
  if(v('where'))out.push(`Where: ${v('where')}`);
  if(v('more'))out.push(v('more'));
  if(v('who'))out.push(v('who'));
  return out.join('\n');
}
function text(){
  const t=message(),j=JOB[job];$('out').textContent=t;
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(t)}`;
  $('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request')}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`;
  $('permit').hidden=!j.what;
  if(j.what)$('permit').textContent=W*L>107.6?`In Fort Saskatchewan, a ${j.what} this size needs a development permit and a building permit.`:`In Fort Saskatchewan, a ${j.what} this size does not need a permit if it follows the city’s placement rules.`;
  for(const b of $('sizes').children)b.setAttribute('aria-pressed',+b.dataset.w===W&&+b.dataset.l===L);
}
function render(){kept[job]=[W,L];draw();text()}
function setJob(k){
  job=k;pick('job',k);[W,L]=kept[k];$('w').value=W;$('l').value=L;
  $('sizes').replaceChildren(...JOB[k].sizes.map(([n,w,l])=>{const b=document.createElement('button');b.type='button';b.dataset.w=w;b.dataset.l=l;b.textContent=`${n}, ${w} × ${l}`;b.onclick=()=>{W=w;L=l;$('w').value=W;$('l').value=L;render()};return b}));
  render();
}
for(const i of document.querySelectorAll('[name=job]'))i.addEventListener('change',()=>setJob(sel('job')));
for(const i of document.querySelectorAll('[name=fin]'))i.addEventListener('change',render);
for(const id of['w','l']){
  $(id).addEventListener('input',()=>{const n=parseInt(v(id),10);if(n>=2&&n<=200){if(id==='w')W=n;else L=n;render()}});
  $(id).addEventListener('focus',()=>$(id).select());
  $(id).addEventListener('blur',()=>{const n=parseInt(v(id),10);if(n>0){if(id==='w')W=clamp(n);else L=clamp(n)}$('w').value=W;$('l').value=L;render()});
}
for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>{const n=+b.dataset.by;if(b.dataset.step==='w')W=clamp(W+n);else L=clamp(L+n);$('w').value=W;$('l').value=L;render()};
for(const id of['old','who','where','more'])$(id).addEventListener('input',text);
$('form').addEventListener('submit',e=>e.preventDefault());
for(const a of document.querySelectorAll('[data-job]'))a.addEventListener('click',()=>setJob(a.dataset.job));
for(const a of document.querySelectorAll('[data-finish]'))a.addEventListener('click',()=>{pick('fin',a.dataset.finish);render()});
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800)};
const ro=new ResizeObserver(draw);ro.observe(svg);
setJob(sel('job'));
}
