const $=i=>document.getElementById(i),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- the wet slab ---------- */
(async function(){
 const hero=$('top'),pad=$('pad'),say=$('say'),set=$('set'),tools=[...document.querySelectorAll('.tools button')];
 const s=Slab($('slab'));
 if(!s){$('slab').remove();document.querySelector('.bench').style.display='none';pad.remove();return}
 document.documentElement.classList.add('gl');
 try{await document.fonts.load('40px Bowl')}catch(e){}
 const M={};for(const k in Shapes)M[k]=s.mask(Shapes[k]());
 let words,mark,tool='finger',state='wet',busy=0,vis=true,t0=performance.now(),jobs=[],dirty=true;
 const later=(n,f)=>{if(still)f(1);else jobs.push({i:0,n,f})};
 // The headline and the contractor's stamp are pressed as one mask the size of the slab.
 const letter=()=>{const c=document.createElement('canvas');c.width=s.W;c.height=s.H;const x=c.getContext('2d');x.scale(s.S,s.S);
  const H=hero.getBoundingClientRect(),p=pad.getBoundingClientRect(),small=s.w<=900,g=small?18:Math.min(56,s.w*.04);
  const top=small?p.top-H.top:document.querySelector('.intro').getBoundingClientRect().bottom-H.top+20,bot=small?p.bottom-H.top:document.querySelector('.bench').getBoundingClientRect().top-H.top-24;
  const L=small?['Go on.','Write','in it.']:['Go on.','Write in it.'];
  x.font='100px Bowl';const widest=Math.max(...L.map(t=>x.measureText(t).width));
  const f=Math.min((s.w-2*g)*(small?.94:.84)/widest*100,(bot-top)/(L.length*.98+.1));
  x.font=f+'px Bowl';x.textBaseline='alphabetic';let y=top+f*.84;for(const t of L){x.fillText(t,g-f*.03,y);y+=f*.98}
  mark=null;const k=small?.62:1.25,sw=214*k,sh=78*k,sx=s.w-g-sw,sy=small?top+f*.12:bot-sh-6;
  if(!small||s.w-2*g-(x.measureText(L[0]).width)>sw+8)mark=[sx,sy,sw,sh];
  words=s.mask(c);s.bev=Math.max(2.2,f*.018);
  // The company stamp is its own finer mask so the small letters stay sharp.
  if(mark){const K=6;mark.unshift(0);const c2=document.createElement('canvas');c2.width=214*K;c2.height=78*K;const m=c2.getContext('2d');m.scale(K,K);m.lineWidth=3;m.strokeRect(3,3,208,72);m.textAlign='center';m.font='32px Bowl';m.fillText('SCHLAMP',107,38,186);m.font='17px Bowl';m.fillText('CONSTRUCTION LTD',107,62,186);mark[0]=s.mask(c2)}};
 const press=()=>later(34,q=>{s.stamp(words,s.w/2,s.h/2,s.w,s.h,0,.25+.6*q*q*(3-2*q),s.bev);if(mark)s.stamp(mark[0],mark[1]+mark[3]/2,mark[2]+mark[4]/2,mark[3],mark[4],0,.42*q,s.w<900?.55:.9)});
 letter();press();
 const SAY={finger:'It’s still wet. Drag to write.',hand:'Tap to press your hand in.',boot:'Tap to step in it.',trowel:'Drag to smooth it over.',broom:'Drag to brush in some grip.'};
 const pick=t=>{tool=t;say.textContent=SAY[t];tools.forEach(b=>b.dataset.t!='dog'&&b.setAttribute('aria-pressed',b.dataset.t==t))};
 const dog=()=>{const p=pad.getBoundingClientRect(),H=hero.getBoundingClientRect(),y0=p.top-H.top+p.height*(s.w<900?.8:.66),sz=s.w<900?34:50,n=Math.ceil((s.w+80)/(sz*.95));
  say.textContent='Hey! Get off there!';
  for(let i=0;i<n;i++)setTimeout(()=>{if(state!='wet')return;const x=-20+i*sz*.95,y=y0-Math.sin(x/s.w*3)*p.height*.35,a=Math.atan2(-Math.cos(x/s.w*3)*3*p.height*.35,s.w);
   s.stamp(M.paw,x+(i%2)*6,y+(i%2?-1:1)*sz*.48,sz,sz*1.08,a+Math.PI/2,.55,2.2);dirty=true;if(i==n-1)say.textContent='Good dog. Now trowel it.'},still?0:i*95)};
 tools.forEach(b=>b.onclick=()=>b.dataset.t=='dog'?dog():pick(b.dataset.t));
 set.onclick=()=>{if(busy)return;busy=1;
  if(state=='wet'){state='set';tools.forEach(b=>b.disabled=true);say.textContent='Setting…';s.front=-1e5;
   later(130,q=>{s.dry=q;if(q==1){busy=0;say.textContent='Set hard. That’s staying.';set.textContent='Pour a new one'}})}
  else{say.textContent='Here it comes.';const end=s.w+440;
   later(100,q=>{if(still)s.clear();else s.wipe(q*end);s.front=q*end;if(q==1){s.dry=0;state='wet';busy=0;press();tools.forEach(b=>b.disabled=false);set.textContent='Let it set';pick('finger')}})}};
 let last=null;const at=e=>{const r=$('slab').getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 const R={finger:[s.w<900?9:11,0],trowel:[s.w<900?38:58,1],broom:[s.w<900?34:50,2]};
 const line=(a,b)=>{const q=R[tool];s.stroke(a[0],a[1],b[0],b[1],q[0],q[1]);dirty=true};
 pad.addEventListener('pointerdown',e=>{if(state!='wet'){say.textContent=busy?say.textContent:'Too late, it’s hard now.';return}const p=at(e);try{pad.setPointerCapture(e.pointerId)}catch(_){}
  if(tool=='hand'||tool=='boot'){const w=s.w<900?1:1.35,a=(Math.random()-.5)*.5,b=tool=='boot';later(9,q=>s.stamp(b?M.boot:M.hand,p[0],p[1],...(b?[62*w,146*w]:[120*w,144*w]),a,.72*q,2.6));return}
  last=p;if(tool!='broom')line(p,p)});
 pad.addEventListener('pointermove',e=>{if(!last||state!='wet')return;for(const v of(e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])){const p=at(v);if(Math.hypot(p[0]-last[0],p[1]-last[1])<2)continue;line(last,p);last=p}});
 for(const k of['pointerup','pointercancel'])pad.addEventListener(k,()=>last=null);
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);
 let f=0;const loop=n=>{requestAnimationFrame(loop);if(!vis)return;const run=jobs;jobs=[];for(const j of run){j.i++;j.f(j.i/j.n);if(j.i<j.n)jobs.push(j);dirty=true}
  // Leaf shadows only need a slow refresh; drawing gets every frame.
  if(dirty||(!still&&++f%2==0)){dirty=false;s.show(still?3:(n-t0)/1000)}};requestAnimationFrame(loop);
 let w0=innerWidth;addEventListener('resize',()=>{if(innerWidth==w0)return;w0=innerWidth;jobs=[];busy=0;s.size();s.dry=0;state='wet';tools.forEach(b=>b.disabled=false);set.textContent='Let it set';pick('finger');letter();press();dirty=true});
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
 const BW=34;
 const nums=()=>{const j=J[cur],f=vol(),y=f/27,n=Math.max(1,Math.round(f/6)),lb=Math.round(f*150/100)*100;
  $('yards').textContent=y<10?y.toFixed(1):Math.round(y);$('also').textContent=`About ${n} full wheelbarrow${n==1?'':'s'}, weighing ${lb.toLocaleString('en-CA')} lb.`;
  ['a','b','c'].forEach((k,i)=>{const d=j[k],t=d[5](j.v[i]);$('o'+k).textContent=t;$('r'+k).value=j.v[i];$('r'+k).setAttribute('aria-valuetext',t)});
  const det=['a','b','c'].map((k,i)=>`${j[k][0]}: ${j[k][5](j.v[i])}`).join('\n');
  $('mail').href='mailto:kjs@mymts.net?subject='+encodeURIComponent('Concrete quote: '+j.n.toLowerCase())+'&body='+encodeURIComponent(`Hello,\n\nI would like a quote for this job.\n\n${j.n}\n${det}\n(about ${$('yards').textContent} cubic yards)\n\nAddress:\nMy phone number:\n`);
  const w=$('barrows').clientWidth||800,per=Math.floor(w/BW),rows=Math.ceil(n/per);let o='';for(let i=0;i<n;i++)o+=`<use href="#wb" x="${i%per*BW}" y="${(i/per|0)*26}"/>`;
  $('barrows').setAttribute('viewBox',`0 0 ${w} ${rows*26}`);$('barrows').style.height=rows*26+'px';
  $('barrows').innerHTML='<defs><g id="wb"><path d="M3 5h19l-4 9H8z" fill="#18233f"/><path d="M5 5q8-7 15 0z" fill="#8d8981"/><path d="M18 12 30 7M9 14l3 7" stroke="#18233f" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="6" cy="18" r="3.500" fill="none" stroke="#18233f" stroke-width="2"/></g></defs>'+o};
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
 addEventListener('resize',nums);go('driveway');
})();

/* ---------- four hands ---------- */
(function(){
 const box=$('family'),cv=$('hands');let s,M,t;
 const lay=()=>{s.size();s.leaf=1;const small=s.w<=900,top=document.querySelector('.ftext').getBoundingClientRect().bottom-box.getBoundingClientRect().top;
  const room=s.h-top-30,sz=small?Math.min(s.w*.4,room*.4):Math.min(s.w*.19,room*.8,250),H=sz*1.2;
  const at=small?[[.27,top+30+H*.5],[.73,top+38+H*.5],[.28,top+44+H*1.55],[.72,top+40+H*1.55]]:[[.15,top+room*.54],[.38,top+room*.5],[.62,top+room*.55],[.85,top+room*.5]];
  const k=[1,.9,.95,.84],a=[-.12,.1,-.06,.14];at.forEach((p,i)=>s.stamp(i%2?M.r:M.l,p[0]*s.w,p[1],sz*k[i],H*k[i],a[i],.78,3));s.dry=.85;s.front=-1e5;s.show(3);box.dataset.sz=sz};
 const init=()=>{s=Slab(cv);if(!s){cv.remove();return}const h=Shapes.hand(),f=document.createElement('canvas');f.width=h.width;f.height=h.height;const x=f.getContext('2d');x.translate(h.width,0);x.scale(-1,1);x.drawImage(h,0,0);M={l:s.mask(h),r:s.mask(f)};lay();
  $('press').onclick=e=>{const r=cv.getBoundingClientRect(),z=box.dataset.sz*.72,a=(Math.random()-.5)*.7;let i=0;const go=()=>{i++;s.stamp(M.r,e.clientX-r.left,e.clientY-r.top,z,z*1.2,a,.78*i/9,2.6);s.show(3);if(i<9)requestAnimationFrame(go)};go()};
  let w=innerWidth;addEventListener('resize',()=>{if(innerWidth==w)return;w=innerWidth;clearTimeout(t);t=setTimeout(lay,120)})};
 const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();document.fonts.ready.then(init)}},{rootMargin:'500px'});io.observe(box);
})();
