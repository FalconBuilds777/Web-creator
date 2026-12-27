// Wet concrete. The surface height lives in a texture (16 bits over two channels) that strokes and stamps push down.
(function(){
const V='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const C=`precision highp float;uniform vec2 R;uniform sampler2D T;uniform float S;
float un(vec4 c){return (c.r*255.*256.+c.g*255.)/65535.*1.5-1.;}
vec4 pk(float h){float v=floor(clamp((h+1.)/1.5,0.,1.)*65535.+.5);float a=floor(v/256.);return vec4(a/255.,(v-a*256.)/255.,0.,1.);}
float at(vec2 p){return un(texture2D(T,p/R));}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
`;
const STROKE=C+`uniform vec2 A,B;uniform float r;uniform int mode;
void main(){vec2 p=gl_FragCoord.xy;float h=at(p);vec2 ab=B-A,ap=p-A;float t=clamp(dot(ap,ab)/max(dot(ab,ab),.001),0.,1.);
float d=length(ap-ab*t);
if(mode==0){d+=(ns(p/S/5.)-.5)*S*2.4;float q=d/r;
 if(q<1.)h=min(h,-.78*(1.-q*q*q));
 else{float rim=.26*smoothstep(1.,1.22,q)*(1.-smoothstep(1.3,1.95,q))*(.55+.9*ns(p/S/7.));h=mix(h,max(h,rim),smoothstep(-.12,-.02,h));}}
else if(mode==1){float k=1.-smoothstep(.72,1.,d/r);h=mix(h,0.,k*.55);}
else{float k=1.-smoothstep(.8,1.,d/r);vec2 n=normalize(vec2(-ab.y,ab.x)+vec2(.0001,0.));float x=dot(p,n)/S;
 float g=(ns(vec2(x/1.7,3.))*.6+ns(vec2(x/3.7,9.))*.4);h=mix(h,h*.6-.02-.16*g,k*.6);}
gl_FragColor=pk(h);}`;
const STAMP=C+`uniform sampler2D M;uniform vec2 c,sz;uniform float ang,dep,bev;
float m(vec2 p){vec2 q=p-c;float s=sin(ang),k=cos(ang);q=vec2(k*q.x+s*q.y,-s*q.x+k*q.y)/sz+.5;
 if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(M,q).a;}
void main(){vec2 p=gl_FragCoord.xy;float h=at(p),a=0.,b=0.;
 for(int i=0;i<12;i++){float t=float(i)*2.39996;vec2 e=vec2(cos(t),sin(t));float f=sqrt((float(i)+.5)/12.);a+=m(p+e*f*bev);b+=m(p+e*(.45+.55*f)*bev*2.8);}
 a/=12.;b/=12.;a=smoothstep(.12,.88,a);
 h=min(h,mix(h,-dep*(.97+.05*ns(p/S/6.)),a));
 float rim=.2*dep*smoothstep(0.,.5,b)*(1.-smoothstep(.0,.35,a));h=mix(h,max(h,rim),smoothstep(-.12,-.02,h));
 gl_FragColor=pk(h);}`;
const WIPE=C+`uniform float front;void main(){vec2 p=gl_FragCoord.xy;float h=at(p);float x=front+(ns(vec2(p.y/S/70.,2.))-.5)*70.*S-p.x;
 if(x>0.){float w=x/S;h=.34*exp(-w/16.)*smoothstep(0.,7.,w)+.05*exp(-w/90.)*sin(w/9.);}gl_FragColor=pk(h);}`;
const SHOW=C+`uniform float dry,front,time,leaf;uniform sampler2D F;
float fol(vec2 q){return q.x<0.||q.y<0.||q.x>1.||q.y>1.?0.:texture2D(F,q).a;}
void main(){vec2 p=gl_FragCoord.xy;vec2 u=p/S;float h=at(p);
 float d=dry*step(front+(ns(vec2(p.y/S/70.,2.))-.5)*70.*S,p.x);
 float D=13.*S;float e=max(1.,S*.9);
 float gx=at(p+vec2(e,0))-at(p-vec2(e,0)),gy=at(p+vec2(0,e))-at(p-vec2(0,e));
 float sand=h1(floor(p/max(1.,S*.8)));
 float tx=ns(u/2.3)-ns(u/2.3+vec2(.45,0.)),ty=ns(u/2.3+7.)-ns(u/2.3+vec2(7.,7.45));
 vec3 n=normalize(vec3(-gx*D/(2.*e)+tx*.09,-gy*D/(2.*e)+ty*.09,1.));
 vec3 L=normalize(vec3(-.62,.62,.62));
 float sh=0.;for(int i=1;i<9;i++){float s=float(i)*1.8*S;sh=max(sh,smoothstep(0.,.22,at(p+normalize(L.xy)*s)-h-s*.72/D));}
 float lit=max(dot(n,L),0.)/L.z;
 float cloud=ns(u/230.)*.5+ns(u/95.+4.)*.3+ns(u/34.+9.)*.2;
 vec3 wet=mix(vec3(.70,.70,.69),vec3(.80,.79,.765),cloud),set=mix(vec3(.855,.848,.825),vec3(.915,.905,.88),cloud);
 vec3 col=mix(wet,set,d);col*=1.+(sand-.5)*mix(.075,.12,d);
 col*=mix(vec3(.43,.48,.66),vec3(1.),clamp(lit*(1.-sh*.82),0.,1.25));
 col*=1.-.30*smoothstep(.05,.9,-h);
 vec3 H=normalize(L+vec3(0,0,1));col+=vec3(1.,.95,.84)*pow(max(dot(n,H),0.),46.)*.32*(1.-d)*(1.-sh);
 // Leaf shadow: a small drawing of branches hung from the top right corner, swaying more towards the tips.
 float K=(R.x/S<900.?450.:1050.)*S;vec2 q=1.-(R-p)/K;float tip=length(1.-q);
 q+=vec2(sin(time*.7+tip*4.),cos(time*.55+tip*5.))*.012*tip;vec2 q2=q*1.12-.07+vec2(sin(time*.43+2.),cos(time*.5))*.016;
 float shade=0.;for(int i=0;i<8;i++){float t=float(i)*2.39996;vec2 e=vec2(cos(t),sin(t))*sqrt(float(i)/8.);shade+=fol(q+e*.0045)*.72+fol(q2+e*.013)*.42;}
 shade=min(shade/8.,1.)*leaf;col*=mix(vec3(1.07,1.045,.985),vec3(.74,.79,.92),shade);
 gl_FragColor=vec4(col,1.);}`;

window.Slab=function(cv){
 const g=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});if(!g)return null;
 const P={};
 const mk=(k,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,V],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);
  if(!g.getShaderParameter(o,g.COMPILE_STATUS)){console.error(k,g.getShaderInfoLog(o));return false}g.attachShader(p,o)}
  g.bindAttribLocation(p,0,'a');g.linkProgram(p);const u={};for(let i=0,n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(p,i).name;u[a]=g.getUniformLocation(p,a)}P[k]={p,u};return true};
 if(!(mk('stroke',STROKE)&&mk('stamp',STAMP)&&mk('wipe',WIPE)&&mk('show',SHOW)))return null;
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 const tex=(f)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);return t};
 const A=tex(g.NEAREST),B=tex(g.NEAREST),fa=g.createFramebuffer(),fb=g.createFramebuffer();
 const s={foliage:null,dry:0,front:1e6,leaf:1,W:0,H:0,S:1,w:0,h:0};
 const use=k=>{const q=P[k];g.useProgram(q.p);g.uniform2f(q.u.R,s.W,s.H);g.uniform1f(q.u.S,s.S);g.uniform1i(q.u.T,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A);return q.u};
 // Draw into B inside a box, then copy that box back so A is always current.
 const pass=(x0,y0,x1,y1)=>{x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(s.W,Math.ceil(x1));y1=Math.min(s.H,Math.ceil(y1));if(x1<=x0||y1<=y0)return;
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,s.W,s.H);g.enable(g.SCISSOR_TEST);g.scissor(x0,y0,x1-x0,y1-y0);g.drawArrays(g.TRIANGLES,0,3);
  g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A);g.copyTexSubImage2D(g.TEXTURE_2D,0,x0,y0,x0,y0,x1-x0,y1-y0);g.disable(g.SCISSOR_TEST)};
 s.size=()=>{const r=cv.getBoundingClientRect();s.w=r.width;s.h=r.height;s.S=Math.min(devicePixelRatio||1,r.width<900?2:1.5);if(r.width*r.height*s.S*s.S>4e6)s.S=Math.sqrt(4e6/(r.width*r.height));
  s.W=cv.width=Math.round(r.width*s.S);s.H=cv.height=Math.round(r.height*s.S);
  for(const[t,f]of[[A,fa],[B,fb]]){g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,s.W,s.H,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);
   g.clearColor(170/255,170/255,0,1);g.clear(g.COLOR_BUFFER_BIT)}};
 s.stroke=(x0,y0,x1,y1,r,mode)=>{const k=s.S,u=use('stroke');y0=s.h-y0;y1=s.h-y1;g.uniform2f(u.A,x0*k,y0*k);g.uniform2f(u.B,x1*k,y1*k);g.uniform1f(u.r,r*k);g.uniform1i(u.mode,mode);
  const q=r*2.2+4;pass((Math.min(x0,x1)-q)*k,(Math.min(y0,y1)-q)*k,(Math.max(x0,x1)+q)*k,(Math.max(y0,y1)+q)*k)};
 s.mask=c=>{const t=tex(g.LINEAR);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);return t};
 s.stamp=(m,x,y,w,h,ang,dep,bev)=>{const k=s.S,u=use('stamp');g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,m);g.uniform1i(u.M,1);y=s.h-y;
  g.uniform2f(u.c,x*k,y*k);g.uniform2f(u.sz,w*k,h*k);g.uniform1f(u.ang,-ang);g.uniform1f(u.dep,dep);g.uniform1f(u.bev,(bev||3)*k);
  const q=Math.hypot(w,h)/2+14;pass((x-q)*k,(y-q)*k,(x+q)*k,(y+q)*k)};
 s.wipe=f=>{const u=use('wipe');g.uniform1f(u.front,f*s.S);pass((f-420)*s.S,0,(f+60)*s.S,s.H)};
 s.clear=()=>{for(const f of[fa,fb]){g.bindFramebuffer(g.FRAMEBUFFER,f);g.clearColor(170/255,170/255,0,1);g.clear(g.COLOR_BUFFER_BIT)}};
 s.show=t=>{const u=use('show');g.uniform1f(u.dry,s.dry);g.uniform1f(u.front,s.front*s.S);g.uniform1f(u.time,t);g.uniform1f(u.leaf,s.leaf);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,s.foliage);g.uniform1i(u.F,1);g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,s.W,s.H);g.drawArrays(g.TRIANGLES,0,3)};
 s.foliage=s.mask(Shapes.tree());s.size();return s;
};

// Shapes to press, drawn once on small canvases.
const shape=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.lineCap=x.lineJoin='round';f(x);return c};
const ln=(x,w,...p)=>{x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
window.Shapes={
 hand:()=>shape(300,360,x=>{
  // Each finger is three pads that nearly touch, tapering to a round tip.
  const F=[[106,190,74,64,33],[144,176,133,30,35],[184,178,193,40,34],[220,198,250,94,28]];
  for(const[a,b,c,d,w]of F){const p=t=>[a+(c-a)*t,b+(d-b)*t];ln(x,w-3,...p(0),...p(.16));ln(x,w,...p(.44),...p(.58));ln(x,w-2,...p(.86),...p(1));ln(x,w-13,...p(0),...p(1))}
  ln(x,40,88,272,58,240);ln(x,33,50,232,24,198);
  x.lineWidth=44;x.beginPath();x.moveTo(110,226);x.quadraticCurveTo(165,212,212,230);x.quadraticCurveTo(222,276,196,314);x.quadraticCurveTo(160,332,130,316);x.quadraticCurveTo(96,286,110,226);x.closePath();x.stroke();x.fill()}),
 tree:()=>shape(640,640,x=>{let r=7;const R=()=>(r=r*16807%2147483647)/2147483647;
  const leaf=(a,b,l,t)=>{x.save();x.translate(a,b);x.rotate(t);x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.45,-l*.42,l,0);x.quadraticCurveTo(l*.45,l*.42,0,0);x.fill();x.restore()};
  const limb=(a,b,t,l,w)=>{const n=Math.round(l/15);for(let i=0;i<n;i++){const c=a+Math.cos(t)*15,d=b+Math.sin(t)*15;ln(x,Math.max(1.2,w*(1-i/n)),a,b,c,d);a=c;b=d;t+=(R()-.5)*.24;
   if(i>1){leaf(a,b,24+R()*13,t+.7+R()*.5);leaf(a,b,24+R()*13,t-.7-R()*.5)}
   if(l>150&&i>2&&i%4==1)limb(a,b,t+(i%8==1?1:-1)*(.6+R()*.3),l*.36,w*.5)}leaf(a,b,34,t)};
  x.globalAlpha=1;limb(660,60,2.95,470,9);limb(660,230,2.62,360,8);limb(560,-20,2.2,330,7)}),
 boot:()=>shape(170,400,x=>{x.save();x.beginPath();x.moveTo(84,10);x.bezierCurveTo(150,10,160,90,148,160);x.bezierCurveTo(140,205,134,225,134,250);x.lineTo(44,250);x.bezierCurveTo(44,215,30,190,24,150);x.bezierCurveTo(12,70,30,10,84,10);x.closePath();
  x.moveTo(42,274);x.lineTo(136,274);x.lineTo(134,340);x.bezierCurveTo(130,400,48,400,44,340);x.closePath();x.clip();
  x.fillRect(0,0,170,400);x.globalCompositeOperation='destination-out';x.lineWidth=9;x.lineCap='butt';
  for(let y=34;y<400;y+=27){x.beginPath();x.moveTo(30,y+16);x.lineTo(86,y-4);x.lineTo(142,y+16);x.stroke()}
  x.restore();x.lineWidth=7;x.beginPath();x.moveTo(84,10);x.bezierCurveTo(150,10,160,90,148,160);x.bezierCurveTo(140,205,134,225,134,250);x.lineTo(44,250);x.bezierCurveTo(44,215,30,190,24,150);x.bezierCurveTo(12,70,30,10,84,10);x.closePath();x.stroke()}),
 paw:()=>shape(120,130,x=>{const e=(a,b,c,d,r)=>{x.beginPath();x.ellipse(a,b,c,d,r,0,7);x.fill()};e(24,58,11,16,-.4);e(46,30,12,18,-.1);e(76,30,12,18,.1);e(98,58,11,16,.4);
  x.beginPath();x.moveTo(61,58);x.bezierCurveTo(84,58,100,92,92,106);x.bezierCurveTo(84,118,74,108,61,108);x.bezierCurveTo(48,108,38,118,30,106);x.bezierCurveTo(22,92,38,58,61,58);x.fill()})
};
})();
