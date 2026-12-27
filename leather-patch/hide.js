// A sheet of leather drawn with WebGL: grain, stamped foil lettering and a tear that opens and closes.
(function(){
const VS=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
// Pass 1: one repeating tile. rg = surface slope, b = height, a = slow colour change.
const TILE=`#version 300 es
precision highp float;out vec4 o;const float S=1024.;
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vor(vec2 p,float n){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 r=g+.12+.76*h2(mod(i+g,n)+n)-f;float d=length(r);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 return b-a;}
float ns(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h2(mod(i,n)+n).x,h2(mod(i+vec2(1,0),n)+n).x,f.x),mix(h2(mod(i+vec2(0,1),n)+n).x,h2(mod(i+1.,n)+n).x,f.x),f.y);}
float H(vec2 u){vec2 w=u+.006*vec2(ns(u*24.,24.),ns(u*24.+7.,24.));
 float big=smoothstep(0.,.3,vor(w*62.,62.)),small=smoothstep(0.,.45,vor(w*128.,128.));
 float amt=.55+.45*ns(u*6.,6.);
 return big*.62*amt+small*.26+ns(u*240.,240.)*.1+ns(u*10.,10.)*.9;}
void main(){vec2 u=gl_FragCoord.xy/S;float e=1./S,h=H(u);
 vec2 s=vec2(H(u+vec2(e,0))-h,H(u+vec2(0,e))-h);
 float v=ns(u*4.,4.)*.55+ns(u*9.,9.)*.3+ns(u*22.,22.)*.15;
 o=vec4(clamp(s*1.6+.5,0.,1.),clamp((h-.3)/1.5,0.,1.),v);}`;
const FS=`#version 300 es
precision highp float;out vec4 o;
uniform vec2 R;uniform float D,plain,glint;uniform vec2 L;uniform vec3 C,F;
uniform sampler2D T,W,G;
float n1(vec2 p){return fract(sin(dot(floor(p),vec2(12.99,78.23)))*43758.5);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;
 float c=0.,w=0.,d=100.,k=0.,sg=1.;vec2 q=p;
 if(plain<.5){float x=clamp(p.x,0.,R.x-1.);vec4 a=texelFetch(G,ivec2(int(x),0),0),b=texelFetch(G,ivec2(min(int(x)+1,int(R.x)-1),0),0),m=mix(a,b,fract(x));
  c=m.x;w=m.y;d=p.y-c;sg=d<0.?-1.:1.;k=abs(d)-w;q.y=p.y-sg*w*exp(-max(k,0.)/90.);}
 vec3 col;
 if(plain<.5&&w>.6&&k<0.){ // inside the tear
  float up=(d+w)/(2.*w),depth=min(1.,w/14.);
  float weave=.5+.5*sin(p.x*2.1)*sin(p.y*2.1);
  col=mix(vec3(.05,.016,.01),C*.26,.35+.25*weave);
  col*=mix(1.,smoothstep(.0,.85,up)*.9+.06,depth);
 }else{
  vec4 t=texture(T,q/430.);vec2 s=(t.xy-.5)*2.3;
  float txt=0.;vec2 ts=vec2(0.);
  if(plain<.5){vec2 u=q/R;vec2 e=1.3/R;txt=texture(W,u).r;
   ts=vec2(texture(W,u+vec2(e.x,0)).r-texture(W,u-vec2(e.x,0)).r,texture(W,u+vec2(0,e.y)).r-texture(W,u-vec2(0,e.y)).r);}
  s-=ts*.75;s*=mix(1.,.6,txt);
  float open=smoothstep(.5,14.,w),lip=plain<.5?exp(-k/13.)*open:0.;
  s.y+=sg*lip*.95;
  if(plain<.5)s.y-=sg*(1.-open)*exp(-k*k/20.)*.55*step(.02,w);
  vec3 N=normalize(vec3(-s,1.));
  vec3 P=vec3(p,0.),Lp=vec3(L*R,max(R.x,R.y)*.42);
  vec3 l=normalize(Lp-P),v=vec3(0.,0.,1.),h=normalize(l+v);
  float fall=1./(1.+dot(p-L*R,p-L*R)/(max(R.x,R.y)*max(R.x,R.y)*.42));
  if(plain>.5){l=normalize(vec3(-.35,-.45,.85));h=normalize(l+v);fall=1.;}
  float df=max(dot(N,l),0.),sp=pow(max(dot(N,h),0.),34.),sh=pow(max(dot(N,h),0.),7.);
  vec3 base=C*mix(.7,1.22,t.a)*mix(.58,1.12,t.b);
  float wear=smoothstep(.62,.9,t.a*.6+t.b*.45);
  vec3 foil=F*(.86+.16*t.b);foil=mix(foil,base*1.25,wear*.35);
  base=mix(base,foil,txt*.96);
  col=base*(.26+1.02*df*fall)+mix(vec3(1.,.86,.7),F,txt)*(sp*.2+sh*.055)*fall;
  col*=1.-clamp(-(ts.x+ts.y)*.32,-.2,.4)*(1.-txt*.5);
  if(glint>0.){float g=exp(-pow((p.x+p.y*.35)/R.x-glint*1.6+.15,2.)*90.);col+=g*(txt*.34+.09)*vec3(1.,.95,.85);}
  if(w>.6&&plain<.5){ // raw cut edge
   float r=2.2+1.8*n1(vec2(p.x*.9,sg*3.));float e=1.-smoothstep(r-.8,r+.6,k);
   col=mix(col,mix(C*1.5+.16,vec3(.93,.72,.5),.45)*(sg>0.?1.05:.6),e*open);}
 }
 if(plain<.5){vec2 z=p/R-.5;col*=1.-dot(z,z)*.55;}
 o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);}`;
const lin=h=>[1,3,5].map(i=>Math.pow(parseInt(h.substr(i,2),16)/255,2.2));
window.makeHide=function(cv){
  const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true});if(!gl)return null;
  const prog=fs=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);return p};
  let main;
  const tex=(u,wrap,f)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f==gl.NEAREST?f:gl.LINEAR);return t};
  try{
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const tile=prog(TILE);main=prog(FS);
    const t=tex(0,gl.REPEAT,gl.LINEAR_MIPMAP_LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
    gl.viewport(0,0,1024,1024);gl.useProgram(tile);gl.drawArrays(gl.TRIANGLES,0,3);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.generateMipmap(gl.TEXTURE_2D);
  }catch(e){console.warn(e);return null}
  const wt=tex(1,gl.CLAMP_TO_EDGE,gl.LINEAR);const gt=tex(2,gl.CLAMP_TO_EDGE,gl.NEAREST);
  gl.useProgram(main);const U=n=>gl.getUniformLocation(main,n);
  gl.uniform1i(U('T'),0);gl.uniform1i(U('W'),1);gl.uniform1i(U('G'),2);
  const u={};for(const n of['R','D','plain','glint','L','C','F'])u[n]=U(n);
  const draw=(w,h,d,o,plain)=>{gl.viewport(0,0,Math.round(w*d),Math.round(h*d));gl.uniform2f(u.R,w,h);gl.uniform1f(u.D,d);gl.uniform1f(u.plain,plain);gl.uniform1f(u.glint,o.glint||0);gl.uniform2f(u.L,...o.light);gl.uniform3f(u.C,...lin(o.hide));gl.uniform3f(u.F,...lin(o.foil));gl.drawArrays(gl.TRIANGLES,0,3)};
  return{
    words(c){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,wt);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)},
    seam(a){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,gt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA32F,a.length/4,1,0,gl.RGBA,gl.FLOAT,a)},
    draw(w,h,d,o){draw(w,h,d,o,0)},
    // A flat piece of the same leather, for the boot, the bag and the page background.
    async swatch(o){const W=cv.width,H=cv.height;cv.width=cv.height=860;draw(430,430,2,{...o,light:[.4,.3]},1);
      const c=document.createElement('canvas');c.width=c.height=860;c.getContext('2d').drawImage(cv,0,0);cv.width=W;cv.height=H;
      return new Promise(r=>c.toBlob(b=>r(URL.createObjectURL(b)),'image/jpeg',.86))}
  };
};
})();
