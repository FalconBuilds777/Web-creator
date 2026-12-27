const $=i=>document.getElementById(i);
/* One email that collects the size and the finish. */
const Quote={job:'',lines:[],finish:'',mark:false,write(){
 const t=['Hello,','','I would like a price for this job.','',this.job,...this.lines,...(this.finish?['Finish: '+this.finish]:[]),...(this.mark?['I would like a name or date in the concrete.']:[]),'','Address:','My phone number:',''].join('\n');
 document.querySelectorAll('[data-mail]').forEach(a=>a.href='mailto:kjs@mymts.net?subject='+encodeURIComponent('Price for: '+this.job.toLowerCase())+'&body='+encodeURIComponent(t))}};
const onWidth=f=>{let w=innerWidth,t;addEventListener('resize',()=>{if(innerWidth==w)return;w=innerWidth;clearTimeout(t);t=setTimeout(f,120)})};
const near=(el,f)=>{const o=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){o.disconnect();document.fonts.ready.then(f)}},{rootMargin:'500px'});o.observe(el)};

/* ---------- headline pressed into the concrete ---------- */
(async function(){
 const s=Slab($('slab'));if(!s){$('slab').remove();return}
 try{await document.fonts.load('40px Bowl')}catch(e){}
 const h=$('h1');let old;
 // Read where the browser broke the lines, then press the same words in the same place.
 const lay=()=>{s.size();const c=document.createElement('canvas');c.width=s.W;c.height=s.H;const x=c.getContext('2d'),o=$('slab').getBoundingClientRect(),cs=getComputedStyle(h),f=parseFloat(cs.fontSize),n=h.firstChild,rg=document.createRange();
  x.scale(s.S,s.S);x.font=f+'px Bowl';x.textBaseline='alphabetic';if('letterSpacing'in x)x.letterSpacing=cs.letterSpacing;
  const m=x.measureText('H'),lines=[];for(const w of n.data.matchAll(/\S+/g)){rg.setStart(n,w.index);rg.setEnd(n,w.index+w[0].length);const r=rg.getBoundingClientRect(),l=lines.at(-1);if(l&&Math.abs(l.y-r.top)<4)l.t+=' '+w[0];else lines.push({t:w[0],x:r.left,y:r.top,h:r.height})}
  for(const l of lines)x.fillText(l.t,l.x-o.left,l.y-o.top+(l.h+m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2);
  s.stamp(old=s.mask(c),s.w/2,s.h/2,s.w,s.h,0,.42,Math.max(1.8,f*.018));s.show(3);document.documentElement.classList.add('gl')};
 lay();onWidth(lay);
})();

/* ---------- sizing a job ---------- */
(function(){
 const FT=v=>v+' ft',IN=v=>v+' in';
 // a runs down and right, b runs down and left; boxes() returns [x,y,z,dx,dy,dz] in feet, back to front.
 const J={
  driveway:{n:'Driveway',a:['Length',10,50,1,36,FT],b:['Width',8,26,1,18,FT],c:['Thickness',4,8,1,5,IN],joint:10,boxes:(a,b,c)=>[[0,0,0,a,b,c/12]]},
  sidewalk:{n:'Sidewalk',a:['Length',5,60,1,30,FT],b:['Width',3,8,.5,4,FT],c:['Thickness',4,6,1,4,IN],joint:5,boxes:(a,b,c)=>[[0,0,0,a,b,c/12]]},
  steps:{n:'Steps',a:['Width',3,8,.5,5,FT],b:['Steps',1,6,1,4,v=>v+(v==1?' step':' steps')],c:['Height of each',6,8,.5,7,IN],k:11/12,boxes:(a,b,c)=>Array.from({length:b},(_,i)=>[0,i*11/12,0,a,11/12,(b-i)*c/12])},
  basement:{n:'Basement floor',a:['Length',15,50,1,36,FT],b:['Width',12,36,1,24,FT],c:['Thickness',3,6,.5,4,IN],joint:12,boxes:(a,b,c)=>[[0,0,0,a,b,c/12]]},
  foundation:{n:'Foundation walls',a:['Length',12,50,1,36,FT],b:['Width',12,36,1,24,FT],c:['Wall thickness',8,12,1,8,IN],boxes:(a,b,c)=>{const t=c/12;return[[0,0,0,a,t,8],[0,t,0,t,b-2*t,8],[a-t,t,0,t,b-2*t,8],[0,b-t,0,a,t,8]]}}};
 for(const k in J)J[k].v=[J[k].a[4],J[k].b[4],J[k].c[4]];
 let cur='driveway',scale=1,ox=0,oy=0;const svg=$('iso'),cx=.866,cy=.5;
 const P=(x,y,z)=>[(ox+(x-y)*cx*scale).toFixed(1),(oy+((x+y)*cy-z)*scale).toFixed(1)],poly=(q,f,m='')=>`<path d="M${q.map(v=>v.join(' ')).join('L')}z" fill="${f}" ${m}/>`;
 const frame=()=>{const j=J[cur],k=j.k||1,A=j.a[2],B=j.b[2]*k,Z=cur=='foundation'?8:cur=='steps'?5.5:1;const h=(A+B)*cy+Z+3;scale=Math.min(780/((A+B)*cx),440/h);ox=10+B*cx*scale+(780-(A+B)*cx*scale)/2;oy=(Z+2)*scale+(440-h*scale)/2};
 const vol=()=>{const j=J[cur];return j.boxes(...j.v).reduce((s,b)=>s+b[3]*b[4]*b[5],0)};
 // A person about 5 ft 8 in tall, standing at the back corner.
 const man=(x,y)=>{const[p,q]=P(x,y,0),u=scale*5.7/100;return`<g transform="translate(${p} ${q}) scale(${u})"><ellipse rx="26" ry="9" fill="#a97400" opacity=".45"/><path d="M-13-44h26L11-14h-9l-2-24-2 24h-9z" fill="#1d4ed0"/><path d="M-13-17H-1V0h-14v-6zM1-17h12l2 11v6H1z" fill="#18233f"/><path d="M-15-78q15-8 30 0l5 34h-9l-3-16-1 18H-7l-1-18-3 16h-9z" fill="#f3efe5"/><circle cy="-88" r="9" fill="#b98056"/><path d="M-11-90a11 11 0 0 1 22 0h3v3h-28v-3z" fill="#e8572a"/></g>`};
 const draw=()=>{const j=J[cur],[a,b,c]=j.v,B=b*(j.k||1);let o='';const sh=cur=='foundation'?5:cur=='steps'?1.6:.9;
  o+=poly([P(0,B,0),P(a,B,0),P(a,0,0),P(a+sh,0+sh*.2,0),P(a+sh,B+sh,0),P(sh*.2,B+sh,0)],'#d99a05','opacity=".55"');
  if(cur=='steps')o+=man(-2.4,B*.4);else if(cur!='foundation')o+=man(a*.3,-2.4);
  for(const[x,y,z,l,w,t]of j.boxes(a,b,c)){
   o+=poly([P(x,y,z+t),P(x+l,y,z+t),P(x+l,y+w,z+t),P(x,y+w,z+t)],'#e6e2d8')+poly([P(x,y+w,z+t),P(x+l,y+w,z+t),P(x+l,y+w,z),P(x,y+w,z)],'#b3aea3')+poly([P(x+l,y,z+t),P(x+l,y+w,z+t),P(x+l,y+w,z),P(x+l,y,z)],'#8d8981');
   if(j.joint){let d='';const na=Math.round(l/j.joint),nb=Math.round(w/j.joint);for(let i=1;i<na;i++)d+=`M${P(x+l*i/na,y,z+t).join(' ')}L${P(x+l*i/na,y+w,z+t).join(' ')}`;for(let i=1;i<nb;i++)d+=`M${P(x,y+w*i/nb,z+t).join(' ')}L${P(x+l,y+w*i/nb,z+t).join(' ')}`;o+=`<path d="${d}" stroke="#b3aea3" stroke-width="1.6" fill="none"/>`}}
  if(cur=='foundation')o+=man(a*.22,B+4.5);
  const[p,q]=P(a,B,cur=='foundation'?8:c/12);
  o+=`<g class="grab" id="grab" transform="translate(${p} ${q})"><circle r="34" fill="transparent"/><circle r="17" fill="#1d4ed0" stroke="#fff" stroke-width="4"/><path d="M-7-4 0-8l7 4M-7 4l7 4 7-4" stroke="#fff" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  svg.innerHTML=o};
 const nums=()=>{const j=J[cur],[a,b]=j.v,f=vol(),y=f/27,yd=(y<10?y.toFixed(1):Math.round(y))+' cubic yards';
  // Floors and slabs are priced by area, so lead with it; steps and walls lead with volume.
  const flat=cur!='steps'&&cur!='foundation';$('yards').textContent=flat?Math.round(a*b).toLocaleString('en-CA')+' sq ft':yd;$('also').textContent=flat?`About ${yd} of concrete`:'of concrete, roughly';
  ['a','b','c'].forEach((k,i)=>{const d=j[k],t=d[5](j.v[i]);$('o'+k).textContent=t;$('r'+k).value=j.v[i];$('r'+k).setAttribute('aria-valuetext',t)});
  Quote.job=j.n;Quote.lines=['a','b','c'].map((k,i)=>`${j[k][0]}: ${j[k][5](j.v[i])}`).concat(`Roughly ${yd}`);Quote.write()};
 const all=()=>{draw();nums()};
 const go=k=>{cur=k;const j=J[k];[...$('tabs').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==k));
  ['a','b','c'].forEach((q,i)=>{const d=j[q],r=$('r'+q);$('l'+q).textContent=d[0];r.min=d[1];r.max=d[2];r.step=d[3];r.value=j.v[i];r.oninput=()=>{j.v[i]=+r.value;all()}});frame();all()};
 for(const k in J){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=J[k].n;b.onclick=()=>go(k);$('tabs').append(b)}
 let g=null;const pt=e=>{const m=svg.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)};
 svg.addEventListener('pointerdown',e=>{if(!e.target.closest('.grab'))return;e.preventDefault();g={p:pt(e),v:[...J[cur].v]};});
 // Moves are read from the window because the handle is redrawn while it moves.
 addEventListener('pointermove',e=>{if(!g)return;const p=pt(e),X=(p.x-g.p.x)/scale/cx,Y=(p.y-g.p.y)/scale/cy,j=J[cur];
  [[(X+Y)/2,j.a,1],[(Y-X)/2,j.b,j.k||1]].forEach(([d,q,k],i)=>{j.v[i]=Math.min(q[2],Math.max(q[1],Math.round((g.v[i]+d/k)/q[3])*q[3]))});all()});
 for(const k of['pointerup','pointercancel'])addEventListener(k,()=>g=null);
 svg.addEventListener('touchstart',e=>{if(e.target.closest('.grab'))e.preventDefault()},{passive:false});
 go('driveway');
})();

/* ---------- finish sample ---------- */
(function(){
 const cv=$('sample'),opts=[...document.querySelectorAll('.opts button')],clear=$('clear');let s,last=null,ask=0;Quote.finish='Brushed';Quote.write();
 const show=()=>{if(!ask)ask=requestAnimationFrame(()=>{ask=0;s.show(3)})};
 const lay=()=>{if(!s)return;s.clear();if(Quote.finish=='Brushed')for(let i=0;i<3;i++)s.stroke(-50,s.h/2,s.w+50,s.h/2,s.h,2);Quote.mark=false;clear.hidden=true;Quote.write();show()};
 opts.forEach(b=>b.onclick=()=>{Quote.finish=b.dataset.f;opts.forEach(o=>o.setAttribute('aria-pressed',o==b));Quote.write();lay()});
 clear.onclick=lay;
 near(cv,()=>{s=Slab(cv);if(!s){document.querySelector('.sample').remove();$('note').remove();return}s.leaf=0;s.dry=.35;lay();onWidth(()=>{s.size();lay()});
  const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},line=(a,b)=>{s.stroke(...a,...b,s.w<500?7:9,0);show()};
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}last=at(e);line(last,last);Quote.mark=true;clear.hidden=false;Quote.write()});
  cv.addEventListener('pointermove',e=>{if(!last)return;const c=e.getCoalescedEvents?.()||[];for(const v of c.length?c:[e]){const p=at(v);if(Math.hypot(p[0]-last[0],p[1]-last[1])<2)continue;line(last,p);last=p}});
  for(const k of['pointerup','pointercancel'])cv.addEventListener(k,()=>last=null)});
})();

/* ---------- four hands ---------- */
(function(){
 const box=$('family'),cv=$('hands');
 near(box,()=>{const s=Slab(cv);if(!s){cv.remove();return}
  const h=Shapes.hand(),f=document.createElement('canvas');f.width=h.width;f.height=h.height;const x=f.getContext('2d');x.translate(h.width,0);x.scale(-1,1);x.drawImage(h,0,0);const M=[s.mask(h),s.mask(f)];s.dry=.85;
  const lay=()=>{s.size();const small=s.w<=900,top=document.querySelector('.ftext').getBoundingClientRect().bottom-box.getBoundingClientRect().top,room=s.h-top-30;
   const sz=small?Math.min(s.w*.38,room*.38):Math.min(s.w*.19,room*.72,230),H=sz*1.2;
   const at=small?[[.27,top+26+H*.5],[.73,top+34+H*.5],[.28,top+40+H*1.55],[.72,top+36+H*1.55]]:[[.15,top+room*.54],[.38,top+room*.5],[.62,top+room*.55],[.85,top+room*.5]];
   const k=[1,.9,.95,.84],a=[-.12,.1,-.06,.14];at.forEach((p,i)=>s.stamp(M[i%2],p[0]*s.w,p[1],sz*k[i],H*k[i],a[i],.78,3));s.show(3)};
  lay();onWidth(lay)});
})();
