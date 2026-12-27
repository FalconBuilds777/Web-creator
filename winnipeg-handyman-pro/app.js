{
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const PHONE='+14312910025';
// k: key, l: list line, t: card title, d: what to tell the handyman, x/y: marker, tool
const JOBS=[
 {k:'tap',l:'Dripping tap',t:'No more drip.',d:'Often it’s only a worn washer or cartridge. Note the brand on the tap before you text.',x:556,y:452,tool:'wrench'},
 {k:'tv',l:'TV to mount on the wall',t:'TV’s off the floor.',d:'Say how big the screen is, and whether the wall is drywall, brick or concrete.',x:158,y:718,tool:'driver'},
 {k:'wall',l:'Hole in the drywall',t:'What hole?',d:'Put a coin beside it in your photo so the size is clear. Mention if you have leftover paint.',x:156,y:372,tool:'trowel'},
 {k:'shelf',l:'Crooked shelf',t:'The mugs are safe.',d:'Say what the shelf will hold. Books need stronger anchors than mugs do.',x:446,y:620,tool:'driver'},
 {k:'chair',l:'Furniture to assemble',t:'It’s a chair again.',d:'Send the product name or a link, and check that every bag of screws is in the box.',x:416,y:730,tool:'driver'},
 {k:'bulb',l:'Light bulb I can’t reach',t:'Let there be attic.',d:'Say how high the ceiling is, so the right ladder comes along.',x:360,y:220,tool:'driver'},
 {k:'pipe',l:'Loose downspout',t:'Downspout’s back on.',d:'A loose one can dump meltwater beside your basement. Say how many storeys it runs.',x:34,y:480,tool:'hammer'},
 {k:'fence',l:'Broken fence board',t:'Good fence again.',d:'Measure one board that’s still standing, and count how many are missing.',x:712,y:722,tool:'hammer'}];
const EXTRA=['Door that sticks','Old caulking','Pictures to hang','Blinds to put up','Loose handrail','Squeaky hinge'];
const list=new Set(),done=new Set();let cur=null;
const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};

for(const [x,y,s] of [[-1180,752,1.1],[-560,752,.8],[-400,758,1.35],[-250,752,.9],[-110,760,1.25],[820,756,1.3],[930,752,1],[1050,762,1.6],[1200,752,1.1]])
  el('use',{href:'#tree',transform:`translate(${x} ${y}) scale(${s})`},$('trees'));

for(const j of JOBS){
  j.g=document.querySelector(`[data-j=${j.k}]`);
  j.dot=el('g',{},$('dots'));el('circle',{class:'r',cx:j.x,cy:j.y,r:15},j.dot);el('circle',{class:'c',cx:j.x,cy:j.y,r:9},j.dot);
  j.g.setAttribute('role','button');j.g.setAttribute('tabindex','0');j.g.setAttribute('aria-label','Fix: '+j.l);
  press(j.g,()=>done.has(j.k)?card(j):fix(j));
}
function press(g,f){g.addEventListener('click',f);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})}

function fix(j,quiet){
  if(done.has(j.k))return;
  done.add(j.k);j.dot.remove();
  const f=el('g',{transform:`translate(${j.x} ${j.y})`},$('fx')),t=el('g',{class:'t'},f);el('use',{href:'#t-'+j.tool,transform:'scale(1.25)'},t);
  for(let i=0;i<9;i++){const a=i*.698,c=el('circle',{class:'s',r:5},f);c.style.setProperty('--x',Math.cos(a)*64+'px');c.style.setProperty('--y',Math.sin(a)*64+'px')}
  setTimeout(()=>{j.g.classList.add('done');j.g.setAttribute('aria-label',j.l+', fixed')},480);
  setTimeout(()=>f.remove(),1400);
  if(!quiet){card(j);if(innerWidth<821)document.querySelector('.card').scrollIntoView({block:'nearest'})}
  count();
}
function count(){
  const n=done.size;$('count').textContent=`${n} of 8 fixed`;$('prog').style.width=n*12.5+'%';
  $('rest').hidden=n===8;$('rest').style.display=n===8?'none':'';
  if(n===8){$('h1').textContent='Much better. How’s your place?';$('sub').textContent='Everything works. Now make your own list.'}
}
function card(j){cur=j;$('ct').textContent=j.t;$('cd').textContent=j.d;btn()}
function btn(){
  if(cur==='end'){$('add').textContent='Make my list';return}
  if(cur)$('add').textContent=list.has(cur.l)?'On your list. See it':'Mine needs this too';
}
$('add').onclick=()=>{
  if(!cur)return fix(JOBS[0]);
  if(cur==='end'||list.has(cur.l))return $('list').scrollIntoView();
  toggle(cur.l);
};
$('rest').onclick=()=>{
  const left=JOBS.filter(j=>!done.has(j.k));
  $('rest').disabled=true;
  left.forEach((j,i)=>setTimeout(()=>{fix(j,true);if(done.size===8&&cur!=='end'){cur='end';$('ct').textContent='All eight, done.';$('cd').textContent='Small jobs pile up. Put yours on one list and send them together.';btn()}},i*420));
};
let pt;press($('cat'),()=>{$('cat').classList.add('p');clearTimeout(pt);pt=setTimeout(()=>$('cat').classList.remove('p'),1600)});

// list
for(const l of [...JOBS.map(j=>j.l),...EXTRA]){const b=document.createElement('button');b.type='button';b.textContent=l;b.setAttribute('aria-pressed','false');b.onclick=()=>toggle(l);$('chips').append(b)}
function toggle(l){list.has(l)?list.delete(l):list.add(l);render()}
function items(){const m=$('more').value.trim();return m?[...list,m]:[...list]}
function message(){const a=items();return a.length?`Hi, I found you online. I need help with:\n${a.map(x=>'- '+x).join('\n')}\nCan you give me a price?`:'Hi, I found you online. Can you help with a few jobs at my place?'}
function render(){
  for(const b of $('chips').children)b.setAttribute('aria-pressed',list.has(b.textContent));
  const a=items(),o=$('todo');o.replaceChildren();
  for(const x of a.length?a:['Nothing yet. Tap a job to add it.']){const li=document.createElement('li');li.textContent=x;if(!a.length)li.className='e';o.append(li)}
  $('sms').href=`sms:${PHONE}?&body=${encodeURIComponent(message())}`;btn();
}
$('more').oninput=render;
$('copy').onclick=async()=>{
  let ok=true;try{await navigator.clipboard.writeText(message())}catch{ok=false}
  $('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy it',1800);
};
render();

// level
let live=false,ang=-6;
function show(a){
  ang=a;const c=Math.max(-10,Math.min(10,a)),off=Math.abs(a);
  $('pic').style.transform=`rotate(${c}deg)`;$('bub').style.transform=`translateX(${-c*7}px)`;
  const s=off<.4?'Dead level.':`Off by ${off.toFixed(1)}°`;if($('deg').textContent!==s)$('deg').textContent=s;
}
$('tilt').oninput=e=>{live=false;show(+e.target.value)};show(-6);
let sm=0;
function motion(e){
  const g=e.accelerationIncludingGravity;if(!g||g.x==null)return;
  if(!live)return;
  if(Math.hypot(g.x,g.y)<5){$('deg').textContent='Stand it on its edge.';return}
  const d=Math.atan2(g.x,g.y)*180/Math.PI,o=d-Math.round(d/90)*90;   // any edge of the phone works
  sm+=(o-sm)*.15;show(sm);seen=true;
}
let seen=false,on=false;
$('gyro').onclick=async()=>{
  const D=window.DeviceMotionEvent;let ok=!!D;
  try{if(D&&D.requestPermission)ok=await D.requestPermission()==='granted'}catch{ok=false}
  if(!ok){$('deg').textContent='Motion is blocked. Use the slider.';return}
  if(!on){addEventListener('devicemotion',motion);on=true}
  live=true;seen=false;$('gyro').textContent='Level is on';
  setTimeout(()=>{if(live&&!seen&&$('deg').textContent!=='Stand it on its edge.'){live=false;$('gyro').textContent='Use my phone as a level';$('deg').textContent='No motion sensor here. Use the slider.'}},1500);
};
}
