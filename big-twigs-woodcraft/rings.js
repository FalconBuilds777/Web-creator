import { WOODS, WOOD } from './wood.js';
// One big slice. A year and a radius are the same thing here, so a finger on the wood reads as a date.
const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = `#extension GL_OES_standard_derivatives:enable
precision highp float;uniform vec2 uC,uV;uniform float uR,uN,uSel,uDpr;uniform vec3 uBark0,uBark1,uHit;${WOOD}
float wob(float a){return 1.+.022*sin(a*2.+.6)+.014*sin(a*3.+2.)+.006*sin(a*7.+1.);}
float yr(float q){return uN*(q+.03*sin(q*9.)+.012*sin(q*23.));}
void main(){
 vec2 p=vec2(gl_FragCoord.x,uV.y-gl_FragCoord.y)-uC;float a=atan(p.y,p.x),q=length(p)/(uR*wob(a));
 vec2 s=p/uR;float px=1./uR;
 if(q>1.075){discard;}
 float n=vn(vec3(s*5.,2.)),t=yr(q),f=fract(t),w=fwidth(t);
 vec3 c=mix(uPale,uHeart,smoothstep(.55,.3,q+.1*(n-.5)));
 float late=smoothstep(.3,.9,f)*(1.-smoothstep(1.-w,1.,f));c=mix(c,uDark,late*(.6+.35*n));
 c*=.93+.13*vn(vec3(a*160.,q*6.,1.));
 c=mix(c,vec3(.72,.16,.1),.55*uStreak*smoothstep(.55,.75,vn(vec3(s*7.,5.)))*smoothstep(.45,.1,q));
 for(int i=0;i<3;i++){float ca=1.1+float(i)*2.2,d=abs(sin(a-ca))*q;if(cos(a-ca)>0.)c=mix(c,uDark*.25,smoothstep(.008*(1.-q*1.5)+px*1.5,.0,d)*step(q,.66)*.8);}
 float on=smoothstep(uSel-w,uSel,t)*(1.-smoothstep(uSel+1.,uSel+1.+w,t));
 c=mix(c,uHit,on);
 float b=smoothstep(1.,1.004,q);vec3 bk=mix(uBark1,uBark0,vn(vec3(a*40.,q*26.,3.)));c=mix(c,bk,b);c=mix(c,uDark*.3,smoothstep(.994,1.,q)*(1.-smoothstep(1.004,1.012,q)));
 float e=1.-smoothstep(1.06+.012*vn(vec3(a*30.,1.,1.)),1.066+.012*vn(vec3(a*30.,1.,1.)),q);
 gl_FragColor=vec4(pow(c,vec3(1./2.2))*e,e);}`;
const wob = a => 1 + .022 * Math.sin(a * 2 + .6) + .014 * Math.sin(a * 3 + 2) + .006 * Math.sin(a * 7 + 1);
const yr = (q, n) => n * (q + .03 * Math.sin(q * 9) + .012 * Math.sin(q * 23));

export function makeRings(canvas, pin, N, onRing) {
  const g = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true }); if (!g) throw Error('no webgl');
  g.getExtension('OES_standard_derivatives');
  const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(o)); g.attachShader(p, o); }
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
  const U = n => g.getUniformLocation(p, n), rgb = (n, h) => { const v = parseInt(h.slice(1), 16); g.uniform3f(U(n), ...[v >> 16, v >> 8 & 255, v & 255].map(x => (x / 255) ** 2.2)); };
  let C = [0, 0], Rr = 1, sel = 0, dir = -.9, raf = 0;
  const last = Math.floor(yr(1, N) - 1e-6);
  function draw() {
    raf = 0; const d = canvas.width / canvas.clientWidth; g.viewport(0, 0, canvas.width, canvas.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    g.uniform2f(U('uC'), C[0] * d, C[1] * d); g.uniform2f(U('uV'), canvas.width, canvas.height); g.uniform1f(U('uR'), Rr * d); g.uniform1f(U('uN'), N); g.uniform1f(U('uSel'), sel); rgb('uHit', '#e2402b'); g.drawArrays(g.TRIANGLES, 0, 3);
    let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; yr(m, N) < sel + .5 ? a = m : b = m; }
    const r = a * Rr * wob(dir); pin.style.transform = `translate(${C[0] + Math.cos(dir) * r}px,${C[1] + Math.sin(dir) * r}px)`;
  }
  const ask = () => { raf ||= requestAnimationFrame(draw); };
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio, 2); canvas.width = w * d; canvas.height = h * d;
    if (w < 700) { C = [w * .1, h * .93]; Rr = Math.min(w * .94, h * .86); } else { C = [w * .5, h * .84]; Rr = Math.min(h * .76, w * .45); } ask(); }
  const hit = e => { const b = canvas.getBoundingClientRect(), x = e.clientX - b.left - C[0], y = e.clientY - b.top - C[1], a = Math.atan2(y, x), q = Math.hypot(x, y) / (Rr * wob(a)); if (q > 1.2 && e.type === 'pointerdown') return false; dir = a; sel = Math.max(0, Math.min(last, Math.floor(yr(Math.min(q, 1), N)))); onRing(last - sel); ask(); return true; };
  let on = false; canvas.addEventListener('pointerdown', e => { if (hit(e)) { on = true; canvas.setPointerCapture(e.pointerId); } }); canvas.addEventListener('pointermove', e => on && hit(e)); for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { on = false; });
  new ResizeObserver(size).observe(canvas);
  return { last, set(ago) { sel = last - ago; ask(); }, wood(k) { const w = WOODS[k]; rgb('uPale', w.pale); rgb('uDark', w.dark); rgb('uHeart', w.heart); rgb('uBark0', w.bark[0]); rgb('uBark1', w.bark[1]); g.uniform1f(U('uStreak'), w.streak); ask(); } };
}
