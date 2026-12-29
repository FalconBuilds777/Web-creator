{
const $=id=>document.getElementById(id),MAIL='jesse@jc-excavating.com',NS='http://www.w3.org/2000/svg';
// sizes are [label, min, max, step, start] in feet
const JOBS={
 basement:{name:'Basement or addition',lead:'Set the rough size of the hole. Allow a few extra feet all round for working space.',s:[['Length',10,80,2,44],['Width',10,60,2,32],['Depth',2,12,1,8]]},
 trench:{name:'Trench for pipe or cable',lead:'Set the rough size of the trench.',s:[['Length',10,300,10,100],['Width',1,6,.5,2],['Depth',1,10,.5,5]]},
 driveway:{name:'Driveway or pad',lead:'Set the size of the area and how deep the soil comes out before gravel goes in.',s:[['Length',10,300,10,80],['Width',8,60,2,14],['Depth',.5,3,.5,1]]},
 pond:{name:'Pond',lead:'Set the size at the top. The sum allows for sloped sides.',s:[['Length',20,200,5,70],['Width',15,120,5,45],['Depth',3,14,1,8]]}};
const SOIL=['Keep it on my land','Haul it away','Not sure'],ACCESS=['Open ground','Narrow gate or side yard','Not sure'];
let job='basement';const val={};for(const k in JOBS)val[k]=JOBS[k].s.map(s=>s[4]);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const ft=n=>n===.5?'6 inches':n+(n===1?' foot':' feet');

const keys=[...Object.keys(JOBS),'other'];
keys.forEach((k,i)=>{const b=el('button'),im=el('img'),s=el('span');b.type='button';b.setAttribute('role','radio');if(k!=='other'){im.src=k+'.webp';im.alt='';im.width=1200;im.height=900;im.loading='lazy';b.append(im)}
  s.append(el('i'),k==='other'?'Something else':JOBS[k].name);b.append(s);b.onclick=()=>pick(k);
  b.onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const n=(i+d+keys.length)%keys.length;pick(keys[n]);$('tiles').children[n].focus()}};
  $('tiles').append(b)});
for(const [id,list] of [['soil',SOIL],['access',ACCESS]])for(const t of list){const l=el('label','o'),c=el('input');c.type='radio';c.name=id;c.value=t;l.append(c,el('span','',t));$(id).append(l)}

function pick(k){job=k;
  [...$('tiles').children].forEach((b,i)=>{const on=keys[i]===k;b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1});
  $('dirt').hidden=k==='other';$('more').placeholder=k==='other'?'What do you need done?':'Wet ground, trees, old concrete, buried lines';
  if(k==='other')return write();
  $('lead').textContent=JOBS[k].lead;$('sizes').replaceChildren(...JOBS[k].s.map((s,i)=>{
    const l=el('label','size'),b=el('b'),o=el('output','',ft(val[k][i])),r=el('input');b.append(s[0],o);
    r.type='range';[r.min,r.max,r.step]=[s[1],s[2],s[3]];r.value=val[k][i];r.setAttribute('aria-valuetext',ft(val[k][i]));
    r.oninput=()=>{val[k][i]=+r.value;o.textContent=ft(+r.value);r.setAttribute('aria-valuetext',ft(+r.value));draw()};l.append(b,r);return l}));
  draw()}

// Loose dirt takes about 25% more room than in the ground and rests at about 1.5 across for 1 up.
function sums(){const [l,w,d]=val[job],cut=l*w*d*(job==='pond'?.5:1),loose=cut*1.25;
  if(job==='trench'){const h=Math.sqrt(w*d*1.25/1.5);return{l,w,d,yd:loose/27,h,ridge:3*h}}
  const vol=R=>{const h=Math.min(8,R/1.5),r=R-1.5*h;return Math.PI*h/3*(R*R+R*r+r*r)};
  let a=0,b=400;for(let i=0;i<50;i++){const m=(a+b)/2;vol(m)<loose?a=m:b=m}
  return{l,w,d,yd:loose/27,R:a,h:Math.min(8,a/1.5)}}
const near=n=>n<20?Math.max(1,Math.round(n)):n<200?Math.round(n/5)*5:Math.round(n/10)*10;

function svg(t,a,x){const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(x)e.textContent=x;return e}
function draw(){
  const m=sums(),W=800,H=560,out=[],small=matchMedia('(max-width:820px)').matches;
  const pw=m.ridge?m.l:2*m.R,ph=m.ridge||2*m.R,gap=m.ridge?2:6;
  // put the pile beside the hole, or below it when the job is long
  const below=!!m.ridge||m.l>2.2*m.w,truck=20;
  const tw=below?Math.max(m.l,pw):m.l+gap+pw,th=(below?m.w+gap+ph:Math.max(m.w,ph))+truck*.62;
  const k=Math.min((W-90)/tw,(H-130)/th,14),ox=(W-tw*k)/2,oy=58+(H-130-th*k)/2;
  const grid=10*k;for(let x=ox%grid;x<W;x+=grid)out.push(svg('path',{d:`M${x} 0V${H}`,stroke:'#fff','stroke-opacity':.14}));
  for(let y=oy%grid;y<H;y+=grid)out.push(svg('path',{d:`M0 ${y}H${W}`,stroke:'#fff','stroke-opacity':.14}));
  const hy=below?oy:oy+(Math.max(m.w,ph)-m.w)*k/2,hw=m.l*k,hh=m.w*k,cx=ox+(below?m.l:m.l)*k/2;
  if(job==='pond')out.push(svg('ellipse',{cx,cy:hy+hh/2,rx:hw/2,ry:hh/2,fill:'#3a2518'}),svg('ellipse',{cx,cy:hy+hh/2,rx:hw*.34,ry:hh*.34,fill:'#14505e'}));
  else out.push(svg('rect',{x:ox,y:hy,width:hw,height:Math.max(hh,3),fill:'#2b1a10'}),hh>30?svg('rect',{x:ox+6,y:hy+6,width:hw-12,height:hh-12,fill:'#4a3020'}):svg('g',{}));
  let py,pbot;
  if(m.ridge){py=hy+hh+gap*k;pbot=py+ph*k;out.push(svg('rect',{x:ox,y:py,width:hw,height:ph*k,rx:ph*k/2,fill:'#a9764c'}),svg('path',{d:`M${ox+ph*k/2} ${py+ph*k/2}H${ox+hw-ph*k/2}`,stroke:'#d3a176','stroke-width':Math.max(2,ph*k*.18),'stroke-linecap':'round'}))}
  else{const px=below?ox+tw*k/2:ox+(m.l+gap+m.R)*k;py=below?hy+hh+gap*k+m.R*k:oy+Math.max(m.w,ph)*k/2;pbot=py+m.R*k;
    out.push(svg('circle',{cx:px,cy:py,r:m.R*k,fill:'#a9764c'}),svg('circle',{cx:px,cy:py,r:Math.max(3,(m.R-1.5*m.h)*k),fill:'#d3a176'}));
    out.push(svg('text',{x:Math.min(px,W-60),y:py+7,'text-anchor':'middle',style:'fill:#24140a'},m.R*k>44?'Dirt':''))}
  const fs=small?32:21;
  out.push(svg('text',{x:Math.max(cx,small?60:40),y:hy-12,'text-anchor':'middle'},{basement:'Hole',trench:'Trench',driveway:'Driveway',pond:'Pond'}[job]));
  if(m.ridge)out.push(svg('text',{x:ox+hw/2,y:pbot+fs+6,'text-anchor':'middle'},'Dirt'));
  // pickup for scale, 19 by 6.5 ft
  const g=svg('g',{transform:`translate(24 ${H-24-6.5*k})`});g.append(svg('rect',{width:19*k,height:6.5*k,rx:1.2*k,fill:'#fff'}),svg('rect',{x:5.5*k,y:.7*k,width:4.6*k,height:5.1*k,rx:.6*k,fill:'#1c4fd6'}),svg('rect',{x:11*k,y:.7*k,width:7.3*k,height:5.1*k,fill:'#9fb0a3'}));
  out.push(g,svg('text',{x:24+19*k+12,y:H-24-3.25*k+7},'A pickup'),svg('text',{x:W-20,y:H-20,'text-anchor':'end'},'Squares are 10 ft'));
  $('plan').replaceChildren(...out);
  const y=near(m.yd);
  $('sum').textContent=`About ${y} cubic yard${y===1?'':'s'} of loose dirt. `+(m.ridge?`Piled beside the trench, it makes a ridge about ${near(m.ridge)} feet wide.`:`Piled ${near(m.h)} ${near(m.h)===1?'foot':'feet'} high, it covers a circle about ${near(2*m.R)} feet across.`);
  $('note').textContent=(m.ridge?'Most of it goes back in the trench. ':'')+'This is a rough guide. Dug dirt takes up about a quarter more room than it did in the ground.';
  write(y)}
function write(y){
  const v=id=>$(id).value.trim(),r=n=>document.querySelector(`[name=${n}]:checked`)?.value,title=JOBS[job]?.name||'Something else',o=['Hi Jesse, can I get a price?','Job: '+title];
  if(JOBS[job]){const [l,w,d]=val[job];y??=near(sums().yd);o.push(`Size: ${l} ft long, ${w} ft wide, ${d===.5?'6 in':d+' ft'} deep`,`Loose dirt: about ${y} cubic yard${y===1?'':'s'}`)}
  for(const [t,x] of [['The dirt',r('soil')],['Access',r('access')],['Where',v('where')],['When',v('when')],['Details',v('more')],['From',v('who')]])if(x)o.push(`${t}: ${x}`);
  const t=o.join('\n');$('msg').textContent=t;$('mail').href=`mailto:${MAIL}?subject=${encodeURIComponent('Price request: '+title)}&body=${encodeURIComponent(t.replace(/\n/g,'\r\n'))}`}
$('price').addEventListener('input',()=>write());$('price').addEventListener('submit',e=>e.preventDefault());
$('copy').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText($('msg').textContent)}catch{ok=false}$('copy').textContent=ok?'Copied':'Couldn’t copy';setTimeout(()=>$('copy').textContent='Copy the message',1800)};
addEventListener('resize',()=>JOBS[job]&&draw());pick(job);
}
