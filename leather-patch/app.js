(function(){
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HIDES=[
 {n:'Tan',hide:'#b85a22',foil:'#d5eef8',thread:'#d5eef8',css:'#a34d1c'},
 {n:'Oxblood',hide:'#8d2230',foil:'#ffd9b0',thread:'#ffd9b0',css:'#7c1c29'},
 {n:'Forest',hide:'#2f6b4c',foil:'#ffe08a',thread:'#ffe08a',css:'#275a40'},
 {n:'Black',hide:'#3a3638',foil:'#ffb7a1',thread:'#ffb7a1',css:'#2c292b'}];
let look=HIDES[0];
/* ---------- the torn hide ---------- */
const hc=$('hide'),tc=$('thread'),cx=tc.getContext('2d'),hero=$('top');
let hide=null;try{hide=makeHide(hc)}catch(e){console.warn(e)}
let W=0,H=0,D=1,TD=1,N=10,cY=[],jag=[],x0=0,x1=0,done=0,shown=0,light=[.3,.16],aim=[.3,.16],glint=0,ptr=null,needle={x:0,y:0,a:0},raf=0,last=0,fin=false,t0=performance.now();
const holeX=i=>x0+(x1-x0)*(i+.5)/N,TUG=17,SL=9;
const rnd=i=>{const s=Math.sin(i*127.1)*43758.5453;return s-Math.floor(s)};
const wob=(x,s)=>{const i=Math.floor(x/s),f=x/s-i,u=f*f*(3-2*f);return rnd(i+s*9)*(1-u)+rnd(i+1+s*9)*u-.5};
function half(x){ // half the width of the tear at x
  const t=(x-x0)/(x1-x0);if(t<=0||t>=1)return 0;
  const full=Math.pow(Math.sin(Math.PI*t),.62)*gapMax*(1+jag[Math.round(x)]*.5);
  if(shown>=N-.01)return .04;
  const edge=shown<=0?x0-1e3:holeX(shown-1),sp=(x1-x0)/N;
  let c=(x-edge)/(sp*2.1);c=c<=0?0:c>=1?1:c*c*(3-2*c);
  return Math.max(.04,full*c);
}
let gapMax=28;
function seam(){const a=new Float32Array(W*4);for(let x=0;x<W;x++){a[x*4]=cY[x];a[x*4+1]=half(x)}hide&&hide.seam(a)}
function size(){
  W=hero.clientWidth;H=hero.clientHeight;D=Math.min(devicePixelRatio||1,W>900?1.5:2);TD=Math.min(devicePixelRatio||1,2);
  hc.width=Math.round(W*D);hc.height=Math.round(H*D);tc.width=W*TD;tc.height=H*TD;
  const lines=W<800?['Worth','fixing.']:['Worth fixing.'];
  const c=document.createElement('canvas');c.width=hc.width;c.height=hc.height;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);g.scale(D,D);
  g.font='100px Shrik';const wide=Math.max(...lines.map(l=>g.measureText(l).width));
  const fs=Math.min((W-Math.max(44,W*.1))/wide*100,H*(lines.length>1?.27:.42)),lh=fs*.94;
  g.font=fs+'px Shrik';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='alphabetic';
  const top=74,bot=W<800?250:120,mid=top+(H-top-bot)/2,b0=mid-(lines.length*lh)/2+fs*.76;
  lines.forEach((l,i)=>g.fillText(l,W/2,b0+i*lh));
  hide&&hide.words(c);
  const sy=b0+(lines.length-1)*lh-fs*.27;
  N=W<800?9:14;x0=Math.max(8,W*.02);x1=W-x0;gapMax=Math.min(34,fs*.2);
  cY=[];jag=[];for(let x=0;x<=W;x++){const t=x/W;cY[x]=sy+Math.sin(t*5.2+.5)*fs*.055-(t-.5)*fs*.12+wob(x,46)*9+wob(x,13)*4+wob(x,4)*1.8;jag[x]=wob(x,30)*.7+wob(x,9)*.5}
  if(fin)done=shown=N;else{done=Math.min(done,N);shown=Math.min(shown,N)}
  rest(true);seam();kick();
}
// Where a needle hole sits once the leather around it has moved.
const hole=(i,s)=>{const x=Math.min(W-1,Math.max(0,holeX(i)+s*SL/2)),w=half(x);return[x,cY[Math.round(x)]+s*(w+TUG/(1+w/90))]};
function rest(jump){const[x,y]=done<N?hole(done,-1):[W+140,cY[W]-90];needle.tx=x;needle.ty=y;needle.ta=-.95;if(jump){needle.x=x;needle.y=y;needle.a=-.95}}
function cord(path,w){
  cx.lineCap='round';cx.lineJoin='round';
  cx.save();cx.translate(1.5,3.5);cx.strokeStyle='rgba(20,5,2,.5)';cx.lineWidth=w+1;cx.stroke(path);cx.restore();
  cx.strokeStyle=shade(look.thread,-.34);cx.lineWidth=w;cx.stroke(path);
  cx.save();cx.translate(-.7,-.9);cx.strokeStyle=look.thread;cx.lineWidth=w*.66;cx.stroke(path);cx.restore();
}
const shade=(h,k)=>'rgb('+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1+k))).join()+')';
function over(t){
  cx.setTransform(TD,0,0,TD,0,0);cx.clearRect(0,0,W,H);
  const sw=W<800?6:7.5,k=Math.floor(shown+.001);
  for(let i=0;i<N;i++)for(const s of[-1,1]){const[x,y]=hole(i,s);cx.fillStyle='rgba(255,220,180,.28)';cx.beginPath();cx.arc(x+.6,y+1.2,3.9,0,7);cx.fill();cx.fillStyle='#1a0602';cx.beginPath();cx.arc(x,y,3.4,0,7);cx.fill()}
  for(let i=0;i<Math.min(N,Math.ceil(shown-.001));i++){
    const a=hole(i,-1),b=hole(i,1),f=i<k?1:shown-k,p=new Path2D();p.moveTo(...a);p.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);cord(p,sw);
    cx.strokeStyle='rgba(40,20,20,.28)';cx.lineWidth=1.1;const n=5;for(let j=1;j<n;j++){const q=j/n*f,x=a[0]+(b[0]-a[0])*q,y=a[1]+(b[1]-a[1])*q;cx.beginPath();cx.moveTo(x-sw*.42,y+1.6);cx.lineTo(x+sw*.38,y-1.8);cx.stroke()}
  }
  if(needle.x<W+120){
    const bob=ptr||calm||fin?0:Math.sin(t/420)*4,nx=needle.x+bob*.8,ny=needle.y-6+bob,len=W<800?96:128;
    // needle points down-left at the seam; the thread hangs from its eye
    const ca=Math.cos(needle.a),sa=Math.sin(needle.a),ex=nx+ca*len*.9,ey=ny+sa*len*.9,from=k>0?hole(k-1,1):[x0-30,cY[0]+44];
    const p=new Path2D();p.moveTo(...from);const slack=Math.max(26,110-Math.hypot(ex-from[0],ey-from[1])*.25);
    p.bezierCurveTo(from[0]+20,from[1]+slack,ex+30,ey+slack+40,ex,ey);cord(p,sw*.62);
    cx.save();cx.translate(nx,ny);cx.rotate(needle.a);
    const body=new Path2D();body.moveTo(0,0);body.quadraticCurveTo(len*.4,-5.4,len*.92,-5);body.quadraticCurveTo(len+3,-4,len+3,0);body.quadraticCurveTo(len+3,4,len*.92,5);body.quadraticCurveTo(len*.4,5.4,0,0);
    cx.save();cx.shadowColor='rgba(20,5,2,.6)';cx.shadowBlur=9*TD;cx.shadowOffsetX=5*TD;cx.shadowOffsetY=11*TD;cx.fillStyle='#8c98a0';cx.fill(body);cx.restore();
    const g=cx.createLinearGradient(0,-5,0,5);g.addColorStop(0,'#77858e');g.addColorStop(.3,'#ffffff');g.addColorStop(.55,'#c4ced4');g.addColorStop(1,'#55626b');cx.fillStyle=g;cx.fill(body);
    cx.strokeStyle='#2b1a16';cx.lineWidth=3;cx.lineCap='round';cx.beginPath();cx.moveTo(len*.84,0);cx.lineTo(len*.95,0);cx.stroke();
    cx.restore();
    const q=new Path2D();q.moveTo(ex,ey);q.lineTo(ex+sa*5,ey-ca*5);cord(q,sw*.55);
  }
}
let seen=true;
function frame(t){
  raf=0;const dt=Math.min(50,t-last||16);last=t;let move=false;
  if(shown<done){shown=calm?done:Math.min(done,shown+dt/(done-shown>3?60:120));seam();move=true}
  if(shown>=N&&!fin&&!tearing)finish();
  if(!ptr)rest();
  const e=ptr?.55:1-Math.pow(.0015,dt/600);
  for(const[a,b]of[['x','tx'],['y','ty'],['a','ta']]){const d=needle[b]-needle[a];if(Math.abs(d)>.05){needle[a]+=calm?d:d*Math.min(1,e);move=true}}
  for(const i of[0,1]){const d=aim[i]-light[i];if(Math.abs(d)>.002){light[i]+=d*.12;move=true}}
  if(glint>0){glint+=dt/1300;move=true;if(glint>1)glint=0}
  if(hide&&(move||!frame.once)){hide.draw(W,H,D,{light,glint,hide:look.hide,foil:look.foil});frame.once=1}
  over(t);
  if(seen&&(move||ptr||(!fin&&!calm)))raf=requestAnimationFrame(frame);
}
function kick(){if(!hide)return;frame.once=0;if(!raf)raf=requestAnimationFrame(frame)}
new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)kick()}).observe(hero);
function sew(n){if(tearing)return;n=Math.min(N,n);if(n<=done)return;done=n;if(navigator.vibrate&&ptr)navigator.vibrate(8);kick()}
function finish(){fin=true;if(!calm)glint=.001;const f=$('sewing').contains(document.activeElement);$('sewing').hidden=true;$('sewn').hidden=false;if(f)$('again').focus({preventScroll:true});$('lead').textContent='Good as ever. Now bring in yours.'}
let tearing=false;
function tear(){fin=false;tearing=!calm;done=0;$('sewing').hidden=false;$('sewn').hidden=true;$('lead').textContent='Drag the needle across to sew it up.';
  if(calm)shown=0;else{const s=shown,b=performance.now();(function go(){const k=Math.min(1,(performance.now()-b)/420);done=shown=s*(1-k*k);if(k==1){done=shown=0;tearing=false}seam();kick();if(k<1)requestAnimationFrame(go)})()}
  seam();rest();kick()}
const at=e=>{const r=tc.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
tc.addEventListener('pointerdown',e=>{if(fin)return;const[x,y]=at(e);ptr={x,y,sx:x,moved:false};try{tc.setPointerCapture(e.pointerId)}catch(_){}follow(x,y)});
function follow(x,y){needle.tx=x;needle.ty=y;needle.ta=-.95+Math.max(-.25,Math.min(.25,(x-W/2)/W*.5))}
tc.addEventListener('pointermove',e=>{const[x,y]=at(e);aim=[Math.min(.9,Math.max(.1,x/W)),Math.min(.6,Math.max(.05,y/H*.8))];
  if(ptr&&!fin){if(Math.abs(x-ptr.sx)>10)ptr.moved=true;follow(x,y);
    if(ptr.moved&&Math.abs(y-cY[Math.round(Math.min(W,Math.max(0,x)))])<170){let n=Math.floor(done);while(n<N&&holeX(n)<x+4)n++;sew(n)}}
  kick()});
const up=e=>{if(!ptr)return;if(e.type=='pointerup'&&!ptr.moved)sew(done+1);ptr=null;kick()};
tc.addEventListener('pointerup',up);tc.addEventListener('pointercancel',up);
$('one').onclick=()=>sew(done+1);$('all').onclick=()=>sew(N);$('again').onclick=tear;

/* ---------- leather colours ---------- */
let url='';
async function dress(h){look=h;const r=document.documentElement.style;r.setProperty('--thread',h.thread);r.setProperty('--hide',h.css);
  [...$('swatches').children].forEach((b,i)=>b.setAttribute('aria-pressed',HIDES[i]==h));
  if(hide){const u=await hide.swatch({hide:h.hide,foil:h.foil});document.querySelector('.visit').style.backgroundImage=`linear-gradient(#2b110a66,#2b110a66),url(${u})`;const im=$('leaImg');if(im)im.setAttribute('href',u);if(url)setTimeout(URL.revokeObjectURL,2000,url);url=u;seam()}
  kick()}
HIDES.forEach(h=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',h.n);b.innerHTML=`<i style="background:${h.css}"></i>`;b.onclick=()=>dress(h);$('swatches').append(b)});

/* ---------- boot and bag ---------- */
const svg=$('piece');let kind='boot',cur='',apart=false;
function build(){
  const p=PIECES[kind].parts;
  svg.innerHTML=`<defs><pattern id="lea" width="330" height="330" patternUnits="userSpaceOnUse"><rect width="330" height="330" style="fill:var(--hide)"/><image id="leaImg" width="330" height="330" ${url?`href="${url}"`:''}/></pattern><filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#2b110a" flood-opacity=".42"/></filter></defs>`+
  p.map(o=>`<g class="pt" data-id="${o.id}" tabindex="0" role="button" aria-label="${o.n}"><g filter="url(#lift)">${o.g}</g><path class="lit" d="${o.hit}" fill="none" stroke="#c2410f" stroke-width="5" stroke-linejoin="round"/><path d="${o.hit}" fill="transparent"/></g>`).join('');
  choose(PIECES[kind].first)}
function choose(id){cur=id;const o=PIECES[kind].parts.find(a=>a.id==id);$('pn').textContent=o.n;$('pd').textContent=o.d;$('ps').textContent='Tell them: '+o.s;place()}
function place(){for(const o of PIECES[kind].parts){const g=svg.querySelector(`[data-id="${o.id}"]`),k=apart?1:o.id==cur?.38:0;g.style.transform=(apart?'translate(64px,62px) scale(.8) ':'')+`translate(${o.to[0]*k}px,${o.to[1]*k}px)`;g.classList.toggle('on',o.id==cur);g.setAttribute('aria-pressed',o.id==cur)}
  $('apart').textContent=apart?'Put it back together':'Pull it apart';$('apart').setAttribute('aria-pressed',apart)}
const hit=e=>{const g=e.target.closest('.pt');if(g)choose(g.dataset.id);return g};
svg.addEventListener('click',hit);svg.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&hit(e))e.preventDefault()});
$('apart').onclick=()=>{apart=!apart;place()};
document.querySelectorAll('.pick button').forEach(b=>b.onclick=()=>{kind=b.dataset.k;apart=false;document.querySelectorAll('.pick button').forEach(o=>o.setAttribute('aria-pressed',o==b));build()});

/* ---------- hours, in Winnipeg time ---------- */
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],HRS=[0,0,[9,18],[9,18],[9,18],[9,17],[10,16]];
const f=h=>(h%12||12)+(h<12?' am':' pm');
const pt=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Winnipeg',weekday:'long',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
const day=DAYS.indexOf(pt.weekday),hr=+pt.hour+pt.minute/60,today=HRS[day];
if(today&&hr>=today[0]&&hr<today[1])$('open').textContent=`Open until ${f(today[1])}`;
else{let n=day;if(!(today&&hr<today[0]))do n=(n+1)%7;while(!HRS[n]);$('open').textContent=`Opens ${n==day?'today':n==(day+1)%7?'tomorrow':DAYS[n]} at ${f(HRS[n][0])}`}
$('hours').tBodies[0].innerHTML=[1,2,3,4,5,6,0].map(d=>`<tr${d==day?' class="now"':''}><th scope="row">${DAYS[d]}</th><td>${HRS[d]?f(HRS[d][0])+' to '+f(HRS[d][1]):'Closed'}</td></tr>`).join('');

build();
document.fonts.load('100px Shrik','Worth fixing.').catch(()=>{}).then(()=>{if(hide)document.documentElement.classList.add('gl');else{hc.hidden=tc.hidden=$('sewing').hidden=true;$('lead').textContent='Bring in what broke.';dress(look);return}size();dress(look);let w=W,h=H;new ResizeObserver(()=>{if(hero.clientWidth!=w||Math.abs(hero.clientHeight-h)>2){w=hero.clientWidth;h=hero.clientHeight;size()}}).observe(hero)});
})();
