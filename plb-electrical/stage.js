import * as T from './lib/three.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const KEYS=['light','heat','cool'],XS=[-1.72,0,1.72],SY=-.98,FACE=.95,FLOOR=-2.08;
const WALL={off:'#5e1027',light:'#ffb62a',heat:'#ff5a2e',cool:'#74c4de'},INK={off:'#ffdcc0',light:'#3a0d1a',heat:'#3a0d1a',cool:'#3a0d1a'};

export function makeStage({canvas,grab,socks,onChange}){
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,1,80);
  const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new T.RoomEnvironment(),.04).texture;S.environmentIntensity=.2;
  const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.55,metalness:0,...o});
  const mesh=(g,m,p,parent=S,shadow=true)=>{const o=new T.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o};

  // the room: one colour for wall, cabinet and floor
  const wallM=std(WALL.off,{roughness:.95}),cabM=std(WALL.off,{roughness:.6}),floorM=std(WALL.off,{roughness:.9});
  mesh(new T.PlaneGeometry(60,40),wallM,[0,6,-1.15],S,false);
  const fl=mesh(new T.PlaneGeometry(60,30),floorM,[0,FLOOR,10],S,false);fl.rotation.x=-PI/2;
  const cab=mesh(new T.RoundedBoxGeometry(5.9,1.8,1.9,5,.12),cabM,[0,-.9,0]);
  [-2.5,2.5].forEach(x=>mesh(new T.CylinderGeometry(.09,.06,.3,20),std('#fff1dc'),[x,-1.94,.6]));

  // lettering on the wall
  const tc=document.createElement('canvas'),tt=new T.CanvasTexture(tc);tt.colorSpace=T.SRGBColorSpace;tt.anisotropy=8;
  const inkM=new T.MeshStandardMaterial({color:INK.off,alphaMap:null,map:tt,transparent:true,roughness:1,emissive:'#ffffff',emissiveMap:tt,emissiveIntensity:.05,depthWrite:false});
  const sign=new T.Mesh(new T.PlaneGeometry(1,1),inkM);sign.position.z=-1.13;sign.receiveShadow=true;S.add(sign);
  let lines=['','',''],signW=1,signH=1;
  function words(l){lines=l;const c=tc.getContext('2d'),f=300,lh=276;c.font=`700 ${f}px Familjen`;c.letterSpacing='-14px';
    const w=Math.max(...l.map(s=>c.measureText(s).width))+30;tc.width=w;tc.height=lh*3+70;c.font=`700 ${f}px Familjen`;c.letterSpacing='-14px';c.fillStyle='#fff';c.textBaseline='alphabetic';
    l.forEach((s,i)=>c.fillText(s,6,230+i*lh));tt.dispose();tt.needsUpdate=true;signW=w/f;signH=tc.height/f;layout()}

  // sockets
  const cream=std('#fff3e0',{roughness:.35}),hole=std('#1c050c',{roughness:1});
  XS.forEach(x=>{const g=new T.Group();g.position.set(x,SY,FACE);S.add(g);
    mesh(new T.RoundedBoxGeometry(.86,.86,.09,5,.04),cream,[0,0,.03],g);
    const ring=mesh(new T.CylinderGeometry(.33,.33,.03,48),cream,[0,0,.08],g);ring.rotation.x=PI/2;
    mesh(new T.BoxGeometry(.055,.2,.02),hole,[-.12,.07,.09],g,false);mesh(new T.BoxGeometry(.055,.16,.02),hole,[.12,.07,.09],g,false);
    const e=mesh(new T.CylinderGeometry(.052,.052,.02,24),hole,[0,-.15,.09],g,false);e.rotation.x=PI/2});

  // lamp
  const lamp=new T.Group();lamp.position.set(XS[0],0,.05);S.add(lamp);
  const lampM=std('#ff8f1f',{roughness:.28}),shadeM=std('#ffe2a8',{roughness:.5,emissive:'#ff9d1c',emissiveIntensity:0,side:T.DoubleSide});
  const lathe=(pts,m,parent)=>mesh(new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],0))).getPoints(60).map(p=>new T.Vector2(Math.max(0,p.x),p.y)),64),m,null,parent);
  lathe([[0,.0],[.5,.0],[.54,.07],[.4,.17],[.2,.36],[.15,.8],[.17,1.2],[.24,1.45]],lampM,lamp);
  const shade=lathe([[.86,1.28],[.88,1.36],[.82,1.62],[.62,1.95],[.32,2.14],[0,2.2]],shadeM,lamp);shade.castShadow=false;
  const bulb=mesh(new T.SphereGeometry(.2,32,20),new T.MeshBasicMaterial({color:'#5b3a20'}),[0,1.5,0],lamp,false);

  // heater
  const heat=new T.Group();heat.position.set(XS[1],0,.05);S.add(heat);
  const hM=std('#d8321f',{roughness:.3}),steel=std('#ffe8cf',{metalness:.75,roughness:.28});
  const hs=new T.Shape(),hw=.66,hh=1.62,r=.42;hs.moveTo(-hw,.0);hs.lineTo(-hw,hh-r);hs.quadraticCurveTo(-hw,hh,-hw+r,hh);hs.lineTo(hw-r,hh);hs.quadraticCurveTo(hw,hh,hw,hh-r);hs.lineTo(hw,0);hs.lineTo(-hw,0);
  const hb=mesh(new T.ExtrudeGeometry(hs,{depth:.5,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:6,curveSegments:24}),hM,[0,.2,-.28],heat);
  let innM;const inner=mesh(new T.RoundedBoxGeometry(1.06,1.12,.06,4,.03),(innM=std('#5c0f12',{roughness:.5,metalness:.2,emissive:'#ff2a06',emissiveIntensity:0})),[0,.92,.29],heat,false);
  const rodM=std('#8a5648',{emissive:'#ff5a14',emissiveIntensity:0,roughness:.6});
  [.52,.79,1.06,1.33].forEach(y=>{const c=[];for(let i=0;i<=240;i++){const a=i/240;c.push(V(-.47+a*.94,y+Math.cos(a*PI*44)*.045,.38+Math.sin(a*PI*44)*.045))}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),420,.017,6),rodM,null,heat,false)});
  for(let i=0;i<8;i++)mesh(new T.CylinderGeometry(.014,.014,1.16,8),steel,[-.455+i*.13,.92,.49],heat,false);
  [.36,1.48].forEach(y=>{const b=mesh(new T.CylinderGeometry(.02,.02,1.02,10),steel,[0,y,.48],heat,false);b.rotation.z=PI/2});
  [-.45,.45].forEach(x=>{const f=mesh(new T.RoundedBoxGeometry(.2,.16,.8,4,.05),std('#3a0d1a'),[x,.08,0],heat)});
  const hc=new T.CatmullRomCurve3([V(-.32,1.84,-.03),V(-.28,2.06,-.03),V(0,2.13,-.03),V(.28,2.06,-.03),V(.32,1.84,-.03)]);mesh(new T.TubeGeometry(hc,40,.05,12),std('#3a0d1a'),null,heat);

  // fan
  const fan=new T.Group();fan.position.set(XS[2],0,.05);S.add(fan);
  const fM=std('#2aa7c9',{roughness:.3}),wire=std('#e9fbff',{metalness:.55,roughness:.3});
  lathe([[0,0],[.48,0],[.52,.08],[.36,.17],[.12,.24],[.09,.5],[.09,.8]],fM,fan);
  const head=new T.Group();head.position.set(0,1.42,.05);fan.add(head);
  const motor=mesh(new T.CylinderGeometry(.26,.2,.42,40),fM,[0,0,-.22],head);motor.rotation.x=-PI/2;
  const blades=new T.Group();blades.position.z=.14;head.add(blades);
  const bs=new T.Shape();bs.moveTo(.05,.0);bs.bezierCurveTo(.1,.25,-.12,.6,.12,.66);bs.bezierCurveTo(.46,.7,.52,.34,.3,.16);bs.bezierCurveTo(.22,.08,.12,.02,.05,0);
  const bg=new T.ExtrudeGeometry(bs,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,curveSegments:16}),bM=std('#1b7f9e',{roughness:.35,side:T.DoubleSide});
  for(let i=0;i<3;i++){const h=new T.Group();h.rotation.z=i*PI*2/3;blades.add(h);const b=mesh(bg,bM,null,h);b.rotation.y=.28}
  const cap=mesh(new T.SphereGeometry(.15,32,20),fM,[0,0,.2],head);cap.scale.z=.6;
  const badge=mesh(new T.CylinderGeometry(.17,.17,.04,40),cream,[0,0,.4],head);badge.rotation.x=PI/2;
  [[.78,.12],[.77,-.02],[.6,.33],[.4,.39]].forEach(([q,z])=>mesh(new T.TorusGeometry(q,q>.7?.026:.012,8,72),wire,[0,0,z],head));
  for(let i=0;i<30;i++){const a=i/30*PI*2,c=[V(.16,0,.4),V(.42,0,.39),V(.62,0,.32),V(.76,0,.16),V(.78,0,0)].map(p=>V(Math.cos(a)*p.x,Math.sin(a)*p.x,p.z));mesh(new T.TubeGeometry(new T.CatmullRomCurve3(c),14,.0095,5),wire,null,head,false)}
  // ribbons tied to the cage
  const RN=22,ribs=[[-.42,'#ff5a36'],[-.02,'#fff3e0'],[.4,'#ffc53a']].map(([x,c],k)=>{const g=new T.BufferGeometry(),p=new Float32Array(RN*6),ix=[];for(let i=0;i<RN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(ix);const m=mesh(g,std(c,{side:T.DoubleSide,roughness:.6}),null,head);m.frustumCulled=false;return{g,p,x,k,y:-Math.sqrt(.6*.6-x*x),len:.95+.1*k}});
  function ribbons(t,f){for(const b of ribs){let y=b.y,z=.36,sx=b.x;const st=b.len/(RN-1);for(let i=0;i<RN;i++){const s=i/(RN-1),w=f*(.16+.5*s),a=-PI/2+f*(1.1+Math.sin(t*7+b.k*2-s*5)*.42*s+Math.sin(t*11.3+b.k)*.1);
      const tw=f*Math.sin(t*6-s*6+b.k*1.7)*.8*s,cx=-Math.sin(a)*.0+Math.cos(tw)*(.06-.03*f),cy=Math.sin(tw)*.05+.075*f*(b.k-1.05)*-1,x=sx+Math.sin(t*5-s*4+b.k*2.1)*.12*s*f;
      b.p.set([x-cx,y-cy,z-cy*.3,x+cx,y+cy,z+cy*.3],i*6);y+=Math.sin(a)*st*(1-.35*f);sx+=f*st*(b.k-1.05)*.6;z+=Math.max(.0,Math.cos(a))*st+.0}
    b.g.attributes.position.needsUpdate=true;b.g.computeVertexNormals()}}

  // lights
  const hemi=new T.HemisphereLight('#fff4e6','#c98a70',.5);S.add(hemi);
  const key=new T.DirectionalLight('#fff',1);key.position.set(-5,9,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-6,right:6,top:7,bottom:-5,near:1,far:26});key.shadow.radius=6;key.shadow.normalBias=.03;S.add(key);
  const lp=new T.PointLight('#ff9440',0,14,1.6);lp.position.set(XS[0],1.35,.1);S.add(lp);
  const lw=new T.PointLight('#ff9a4a',0,12,1.5);lw.position.set(XS[0]+.2,2.9,.2);S.add(lw);
  const hp=new T.PointLight('#ff4a12',0,10,1.5);hp.position.set(XS[1],.9,1.2);S.add(hp);
  const cp=new T.PointLight('#d8f6ff',0,12,1.5);cp.position.set(XS[2]+1,3,2.4);S.add(cp);

  // the cord
  const N=46,P=[],Q=[],plug=new T.Group();S.add(plug);
  const cordC='#ff3f6e',cordM=std(cordC,{roughness:.45}),pb=std(cordC,{roughness:.35}),brass=std('#ffd98a',{metalness:.9,roughness:.25});
  const body=mesh(new T.CylinderGeometry(.27,.22,.34,40),pb,[0,0,.23],plug);body.rotation.x=-PI/2;
  const neck=mesh(new T.CylinderGeometry(.2,.09,.3,32),pb,[0,0,.53],plug);neck.rotation.x=-PI/2;neck.scale.set(1,1,1);
  [.5,.57,.64].forEach((z,i)=>mesh(new T.TorusGeometry(.16-i*.025,.022,8,32),pb,[0,0,z],plug));
  mesh(new T.BoxGeometry(.05,.18,.24),brass,[-.12,.07,-.04],plug);mesh(new T.BoxGeometry(.05,.14,.24),brass,[.12,.07,-.04],plug);
  const gp=mesh(new T.CylinderGeometry(.045,.045,.28,16),brass,[0,-.15,-.05],plug);gp.rotation.x=PI/2;
  const pos=V(1.6,FLOOR+.27,3),rot=V(0,0,0);let anchor=V(4,FLOOR+.1,3.2),rest=.2,cordMesh=null;
  function lay(){for(let i=0;i<N;i++){const a=i/(N-1);P[i]=V(pos.x+(anchor.x-pos.x)*a+Math.sin(a*PI*3)*.5*(1-a),FLOOR+.08,pos.z+.6+(anchor.z-pos.z-.6)*a+Math.sin(a*PI*2)*.4);Q[i]=P[i].clone()}}
  const d=V(0,0,0),tail=V(0,0,0);
  function sim(dt){
    tail.set(0,0,.66).applyEuler(plug.rotation).add(pos);
    for(let i=1;i<N-1;i++){const p=P[i],q=Q[i],vx=(p.x-q.x)*.965,vy=(p.y-q.y)*.965,vz=(p.z-q.z)*.965;q.copy(p);p.x+=vx;p.y+=vy-.0075;p.z+=vz}
    for(let k=0;k<26;k++){P[0].copy(tail);P[N-1].copy(anchor);d.set(0,0,.93).applyEuler(plug.rotation).add(pos);P[1].lerp(d,.5);
      for(let i=0;i<N-1;i++){d.subVectors(P[i+1],P[i]);const l=d.length()||1e-5,c=(l-rest)/l*.5;d.multiplyScalar(c);if(i===0)P[1].addScaledVector(d,-2);else if(i===N-2)P[i].addScaledVector(d,2);else{P[i].add(d);P[i+1].sub(d)}}
      for(let i=1;i<N-1;i++){const p=P[i];if(p.y<FLOOR+.075){p.y=FLOOR+.075;Q[i].x+=(p.x-Q[i].x)*.03;Q[i].z+=(p.z-Q[i].z)*.03}if(p.z<FACE+.1&&p.y>FLOOR+.2)p.z=FACE+.1}}
  }
  function cord(){const g=new T.TubeGeometry(new T.CatmullRomCurve3(P),110,.07,10);if(cordMesh){cordMesh.geometry.dispose();cordMesh.geometry=g}else cordMesh=mesh(g,cordM)}

  // framing: a straight-on camera with a shifted lens, so nothing leans
  let rect={cx:0,cy:0,w:1,h:1},cw=1,ch=1,wide=false;
  function layout(){
    const b=canvas.getBoundingClientRect();cw=b.width;ch=b.height;if(!cw)return;const asp=cw/ch;wide=matchMedia('(min-width:820px) and (min-aspect-ratio:11/10)').matches;
    let h,cx,cy;
    if(wide){h=Math.max(6.3,10.5/asp);cx=-2.05;cy=.42+(h-6.3)*.12}
    else{const say=document.querySelector('.say').offsetHeight+34,u=Math.min(cw/5.6,(ch-84-say)/7.1);h=ch/u;cx=0;cy=-2.42-say/u+h/2}
    rect={cx,cy,w:h*asp,h};
    const D=h/(2*Math.tan(cam.fov*PI/360)),ey=1.5;cam.aspect=asp;cam.position.set(cx,ey,FACE+D);cam.rotation.set(0,0,0);cam.updateProjectionMatrix();
    const e=cam.projectionMatrix.elements;e[9]=e[5]*(cy-ey)/D;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld();
    R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(cw,ch,false);
    // lettering is placed by its screen position, then pushed back to the wall
    const k=(D+FACE+1.13)/D,left=cx-rect.w/2+(wide?40:20)/ch*h,top=cy+h/2-(wide?120:82)/ch*h;
    const head=wide?0:2.35,maxH=wide?h*.5:top-head,maxW=wide?Math.min(rect.w*.46,-3.0+2.55-(left-0)+.2):rect.w-40/ch*h;
    const s=Math.min(maxH/signH,maxW/signW);sign.scale.set(signW*s*k,signH*s*k,1);
    sign.position.x=cx+(left+signW*s/2-cx)*k;sign.position.y=ey+(top-signH*s/2-ey)*k;
    anchor.set(cx+rect.w/2+.9,FLOOR+.09,wide?1.9:1.75);
    const reach=Math.hypot(anchor.x-XS[0],2.2)+1.5;rest=reach/(N-1);
    if(!P.length){pos.set(wide?.9:.75,FLOOR+.27,wide?1.75:1.9);lay();for(let i=0;i<60;i++)sim()}
    socks.forEach((bt,i)=>{const a=px(V(XS[i]-.72,SY+.88,FACE+.1)),c=px(V(XS[i]+.72,SY-.5,FACE+.1));bt.style.cssText=`transform:translate(${a.x}px,${a.y}px);width:${c.x-a.x}px;height:${c.y-a.y}px;font-size:${Math.max(13,Math.min(20,(c.x-a.x)*.15))}px`});
    dirty=true;
  }
  const px=v=>{const p=v.clone().project(cam);return{x:(p.x+1)/2*cw,y:(1-p.y)/2*ch}};
  const world=(x,y,z)=>{const b=canvas.getBoundingClientRect(),v=V((x-b.left)/cw*2-1,1-(y-b.top)/ch*2,.5).unproject(cam).sub(cam.position);return cam.position.clone().addScaledVector(v,(z-cam.position.z)/v.z)};

  // plug: free, held, moving to a socket, or in
  let mode='free',at=-1,target=V(0,0,0),dirty=true,touched=false,vy=0,out=0;
  const seat=i=>V(XS[i],SY,FACE+.2);
  function plugIn(k){touched=true;dirty=true;if(!k){release();return}at=KEYS.indexOf(k);if(mode==='in')onChange(null);mode='fly';out=0}
  function release(){if(mode==='in')onChange(null);mode='free';at=-1;vy=0;dirty=true}
  grab.addEventListener('pointerdown',e=>{e.preventDefault();grab.setPointerCapture(e.pointerId);touched=true;tap={x:e.clientX,y:e.clientY,from:mode,at};if(mode==='in')onChange(null);mode='held';at=-1;move(e)});
  const move=e=>{target.copy(world(e.clientX,e.clientY,FACE+.75));target.y=Math.max(FLOOR+.3,target.y);dirty=true};
  let tap=null;grab.addEventListener('pointermove',e=>{if(mode!=='held')return;if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8)tap=null;move(e)});
  const drop=()=>{if(mode!=='held')return;if(tap){const f=tap.from;tap=null;return f==='in'?release():plugIn('light')}let b=-1,m=.85;XS.forEach((x,i)=>{const q=Math.hypot(target.x-x,target.y-SY);if(q<m){m=q;b=i}});if(b>=0)plugIn(KEYS[b]);else release()};
  grab.addEventListener('pointerup',drop);grab.addEventListener('pointercancel',drop);

  const lv={light:0,heat:0,cool:0},wc=new T.Color(WALL.off),ic=new T.Color(INK.off),C={};for(const k in WALL)C[k]=[new T.Color(WALL[k]),new T.Color(INK[k])];
  const cold=new T.Color('#5b3a20'),hot=new T.Color('#fff2c4');let spin=0,flick=0;
  function step(dt,t){
    if(mode==='held')pos.lerp(target,1-Math.exp(-dt*22));
    else if(mode==='fly'){const s=seat(at),near=Math.hypot(pos.x-s.x,pos.y-s.y);const goal=near>.06?V(s.x,s.y,FACE+.85):s;pos.lerp(goal,1-Math.exp(-dt*(near>.06?9:16)));if(near<.06&&pos.z-s.z<.015){pos.copy(s);mode='in';flick=.5;navigator.vibrate?.(12);onChange(KEYS[at])}}
    else if(mode==='free'){const g=FLOOR+.27;if(pos.y>g){vy+=dt*16;pos.y=Math.max(g,pos.y-vy*dt);if(pos.y===g&&vy>2)vy=-vy*.25}pos.z+=((wide?1.75:1.9)-pos.z)*Math.min(1,dt*4)}
    const lift=mode==='free'?0:0;plug.rotation.set(lift,mode==='free'?-.75:0,0,'YXZ');rot.copy(plug.rotation);plug.position.copy(pos);
    const on=mode==='in'?KEYS[at]:'off',e=1-Math.exp(-dt*(on==='off'?9:5));
    KEYS.forEach(k=>lv[k]+=((on===k?1:0)-lv[k])*(k==='light'?1-Math.exp(-dt*14):e));
    wc.lerp(C[on][0],1-Math.exp(-dt*7));ic.lerp(C[on][1],1-Math.exp(-dt*9));wallM.color.copy(wc);cabM.color.copy(wc);floorM.color.copy(wc);inkM.color.copy(ic);inkM.emissive.copy(ic);
    let L=lv.light;if(flick>0&&!still){flick-=dt;if(on==='light')L*=Math.sin(flick*46)>-.1?1:.25}
    const any=Math.max(L,lv.heat,lv.cool);
    hemi.intensity=.5+any*1.0-L*.55;key.intensity=.55+any*1.55-L*.75-lv.cool*.35;S.environmentIntensity=.12+any*.2-L*.08;inkM.emissiveIntensity=.12*(1-any);
    key.color.setRGB(1,1-.05*lv.heat,1-.12*lv.heat-.1*L);
    lp.intensity=L*11;lw.intensity=L*4.5;hp.intensity=lv.heat*(5+(still?0:Math.sin(t*3)*.4));cp.intensity=lv.cool*1.5;
    shadeM.emissiveIntensity=L*1.5;bulb.material.color.copy(cold).lerp(hot,L);rodM.emissiveIntensity=lv.heat*2.6;innM.emissiveIntensity=lv.heat*.45;steel.color.setRGB(1,.85-.35*lv.heat,.7-.5*lv.heat);
    spin+=dt*lv.cool*(still?0:15);blades.rotation.z=-spin;head.rotation.y=still?0:Math.sin(t*.7)*.22*lv.cool;
    ribbons(still?1:t,lv.cool);
  }
  let last=0,t=0,vis=true,acc=0;
  function frame(dt){t+=dt;step(dt,t);acc=Math.min(acc+dt,.05);while(acc>=1/60){sim();acc-=1/60}cord();
    const g=px(V(pos.x,pos.y,pos.z+.3));grab.style.transform=`translate(${g.x}px,${g.y}px)`;R.render(S,cam)}
  function loop(now){const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(vis)frame(dt)}
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;R.setAnimationLoop(vis?loop:null);last=performance.now()}).observe(canvas);
  new ResizeObserver(layout).observe(canvas);layout();
  return{words,layout,plug:plugIn,touched:()=>touched,run(s){R.setAnimationLoop(null);for(let i=0;i<s*60;i++){t+=1/60;step(1/60,t);sim()}frame(1/60)},T,S,get mode(){return mode}};
}
