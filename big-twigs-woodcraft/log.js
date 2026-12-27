import * as T from './lib/three.min.js';
import { WOODS, WOOD, NOISE } from './wood.js';

const L = 1.42;               // half the length of the log
const BASE = .8;              // its radius
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

const lin = h => new T.Color(h);
const sn = (a, b) => Math.sin(a) * .5 + Math.sin(a * 1.7 + b) * .5;
// Outline of the log at length x, angle a. The bark and the cut face share it.
const outline = (x, a) => BASE + .03 * Math.sin(a * 2 + x * .5) + .022 * Math.sin(a * 3 - x * .9 + 1) + .012 * sn(a * 5 + x * 2, x);

function woodMaterial(u, opt = {}) {
  const m = new T.MeshStandardMaterial({ roughness: opt.rough ?? .58, metalness: 0, side: opt.side ?? T.FrontSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    if (opt.text) s.uniforms.uText = opt.text;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute float tone;varying float vT;varying vec3 vW;varying vec3 vN0;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vT=tone;vN0=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vT;varying vec3 vW;varying vec3 vN0;${WOOD}
${opt.text ? 'uniform sampler2D uText;float carve(){vec2 q=vec2(vW.x/2.5+.5,vW.y/.86+.5);return (vN0.z>.8)?texture2D(uText,q).r:0.;}' : ''}
vec3 bumpN(vec3 n,float h,float k){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);
 vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(d)*n-g);}`)
      .replace('#include <color_fragment>', `vec3 wc=wood(vW,vT);
${opt.text ? 'float cv=carve();wc*=mix(1.,.3,cv);' : ''}
${opt.face ? 'float edge=length(vW.yz)/max(vT2,.01);wc=mix(wc,uDark*.35,smoothstep(.93,.945,edge));wc=mix(wc,uBark1*(.55+.5*vn(vec3(vW.yz*40.,1.))),smoothstep(.95,.957,edge));' : ''}
diffuseColor.rgb=wc;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${opt.text ? 'normal=bumpN(normal,-cv,.02);' : ''}`);
    if (opt.face) {
      s.vertexShader = s.vertexShader.replace('attribute float tone;', 'attribute float tone;attribute float rim;varying float vT2;')
        .replace('vT=tone;', 'vT=0.;vT2=rim;');
      s.fragmentShader = s.fragmentShader.replace('varying float vT;', 'varying float vT;varying float vT2;uniform vec3 uBark1;');
    }
  };
  m.customProgramCacheKey = () => JSON.stringify([!!opt.text, !!opt.face]);
  return m;
}

function barkMaterial(u) {
  const m = new T.MeshStandardMaterial({ roughness: .92 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;uniform vec3 uBark0,uBark1;uniform float uStyle;${NOISE}
float ridge(vec3 q){return abs(vn(q)*2.-1.);}
float height(vec3 p){
 float r=max(length(p.yz),.05);vec3 q=vec3(p.x,p.yz/r);
 if(uStyle==1.){ // birch: short dark dashes running round the trunk, and a few curls
  float d=smoothstep(.70,.76,vn(vec3(p.x*30.,q.yz*3.4)))+smoothstep(.74,.80,vn(vec3(p.x*13.+5.,q.yz*2.2)));
  return 1.-min(d,1.);}
 if(uStyle==3.){ // ash: a net of crossing ridges
  float a=atan(q.y,q.z),w=.35*(vn(vec3(p.x*4.,q.yz*5.))-.5);
  float n1=abs(sin(p.x*7.+a*10.+w*6.)),n2=abs(sin(p.x*7.-a*10.+w*6.));
  return smoothstep(.05,.75,min(n1,n2))*.8+.2*vn(vec3(p.x*18.,q.yz*24.));}
 float k=uStyle==2.?1.:.72;
 float g=ridge(vec3(p.x*3.*k,q.yz*10.*k)+.9*vn(p*5.))*.62+ridge(vec3(p.x*9.,q.yz*26.*k))*.38;
 return smoothstep(.08,.46,g)*(.8+.2*vn(vec3(p.x*20.,q.yz*30.)));}
vec3 bumpN(vec3 n,float h,float k){vec3 a=dFdx(-vViewPosition),b=dFdy(-vViewPosition);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);
 vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2)*k;return normalize(abs(d)*n-g);}`)
      .replace('#include <color_fragment>', `float bh=height(vW);
diffuseColor.rgb=mix(uBark1,uBark0,bh)*(.86+.28*vn(vW*vec3(3.,5.,5.)));
if(uStyle==1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.62,.45),.4*smoothstep(.6,.8,vn(vW*vec3(4.,1.6,1.6)+8.)));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bumpN(normal,bh,uStyle==1.?.006:.05);');
  };
  return m;
}

const withTone = (g, t = 0) => {
  if (g.index) g = g.toNonIndexed();
  g.deleteAttribute('uv');
  g.setAttribute('tone', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(t), 1));
  return g;
};
const join = a => T.mergeGeometries(a);
const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)).setPosition(x, y, z));
const box = (w, h, d, r, x, y, z, t) => withTone(at(new T.RoundedBoxGeometry(w, h, d, 4, r), x, y, z), t);
const slab = (shape, d, b, t) => { const g = new T.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 4, curveSegments: 28 }); g.translate(0, 0, -(d - 2 * b) / 2); return withTone(g, t); };

function truck() {
  const s = new T.Shape();              // cab and frame, seen from the side
  s.moveTo(-1.16, -.2); s.lineTo(1.1, -.2); s.quadraticCurveTo(1.18, -.2, 1.18, -.1); s.lineTo(1.18, .06); s.quadraticCurveTo(1.18, .13, 1.08, .14);
  s.lineTo(.86, .17); s.lineTo(.72, .46); s.quadraticCurveTo(.69, .52, .6, .52); s.lineTo(.3, .52); s.quadraticCurveTo(.23, .52, .23, .44); s.lineTo(.23, -.06); s.lineTo(-1.16, -.06); s.closePath();
  const w = new T.Path(); w.moveTo(.38, .16); w.lineTo(.68, .16); w.lineTo(.59, .39); w.lineTo(.38, .39); w.closePath(); s.holes.push(w);
  const p = [slab(s, .56, .03, 0)];
  for (const x of [-.78, .72]) for (const z of [-.33, .33]) {
    p.push(withTone(at(new T.CylinderGeometry(.215, .215, .11, 40, 1), x, -.27, z, Math.PI / 2), .5));
    p.push(withTone(at(new T.CylinderGeometry(.07, .08, .15, 24, 1), x, -.27, z, Math.PI / 2), 0));
  }
  for (const [y, z] of [[.055, -.17], [.055, .02], [.055, .2], [.215, -.075], [.215, .11]]) p.push(withTone(at(new T.CylinderGeometry(.09, .1, 1.2, 20, 1), -.47, y, z, 0, 0, Math.PI / 2), .78));
  for (const x of [-1.02, .06]) for (const z of [-.27, .27]) p.push(withTone(at(new T.CylinderGeometry(.03, .03, .46, 12, 1), x, .14, z), .3));
  return join(p);
}
function plank(w, h, wob, d, seed) {   // a board that keeps the log's wavy edge
  const s = new T.Shape(), N = 40;
  for (let i = 0; i <= N; i++) { const x = -w + 2 * w * i / N, y = h + wob * (Math.sin(x * 2.3 + seed) + .5 * Math.sin(x * 5.1 + seed * 2)); i ? s.lineTo(x, y) : s.moveTo(x, y); }
  for (let i = N; i >= 0; i--) { const x = -w + 2 * w * i / N; s.lineTo(x, -h + wob * (Math.sin(x * 2.9 + seed + 2) + .4 * Math.sin(x * 6.2))); }
  s.closePath(); return slab(s, d, .022, 0);
}
function board() {
  const s = new T.Shape(), r = .16, a = -1.2, b = .72, h = .5;
  s.moveTo(a + r, -h); s.lineTo(b - r, -h); s.quadraticCurveTo(b, -h, b + .03, -.27); s.quadraticCurveTo(b + .06, -.13, b + .22, -.13); s.lineTo(1.12, -.14);
  s.absarc(1.12, 0, .14, -Math.PI / 2, Math.PI / 2); s.lineTo(b + .22, .13); s.quadraticCurveTo(b + .06, .13, b + .03, .27); s.quadraticCurveTo(b, h, b - r, h); s.lineTo(a + r, h); s.quadraticCurveTo(a, h, a, h - r); s.lineTo(a, -h + r); s.quadraticCurveTo(a, -h, a + r, -h);
  const o = new T.Path(); o.absarc(1.1, 0, .055, 0, 7); s.holes.push(o);
  return slab(s, .13, .03, 0);
}
function bench() {
  const top = plank(1.24, .33, .025, .13, 1); top.rotateX(-Math.PI / 2); top.translate(0, .33, 0);
  const p = [top];
  for (const x of [-.82, .82]) p.push(box(.13, .74, .5, .03, x, -.09, 0, 0));
  p.push(box(1.72, .13, .08, .025, 0, -.08, 0, .12));
  for (const x of [-.95, .95]) p.push(box(.1, .17, .035, .012, x, -.08, 0, .5));
  return join(p);
}
function bowl() {
  const P = [[0, -.36], [.36, -.36], [.4, -.33], [.62, -.12], [.72, .16], [.735, .2], [.7, .225], [.655, .2], [.56, -.04], [.36, -.2], [.18, -.255], [0, -.265]].map(a => new T.Vector2(...a));
  const s = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 4; k++) { // smooth curve through the profile
    const [a, b, c, d] = [P[Math.max(i - 1, 0)], P[i], P[i + 1], P[Math.min(i + 2, P.length - 1)]], t = k / 4, f = (q, w, e, r) => .5 * (2 * w + (e - q) * t + (2 * q - 5 * w + 4 * e - r) * t * t + (3 * w - q - 3 * e + r) * t * t * t);
    s.push(new T.Vector2(Math.max(0, f(a.x, b.x, c.x, d.x)), f(a.y, b.y, c.y, d.y))); }
  s.push(P[P.length - 1]);
  const g = new T.LatheGeometry(s, 96); g.scale(1.72, 1, .9);
  return withTone(g, 0);
}
const MAKE = { truck, sign: () => plank(1.24, .4, .022, .14, 4), board, bench, bowl };
const TILT = { board: -.12, sign: -.06 };

export function makeLog(canvas, knob, cb) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.localClippingEnabled = true;
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .92;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 40);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; S.environmentIntensity = .42;
  S.add(new T.HemisphereLight('#ffffff', '#c98f5b', .55));
  const sun = new T.DirectionalLight('#fff3dd', 2.5); sun.position.set(2.6, 5, 3.4); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.2, bottom: -2.2, near: 1, far: 12 }); S.add(sun);

  const u = { uPale: { value: lin('#fff') }, uDark: { value: lin('#fff') }, uHeart: { value: lin('#fff') }, uStreak: { value: 0 }, uRings: { value: 12 }, uBark0: { value: lin('#fff') }, uBark1: { value: lin('#fff') }, uStyle: { value: 0 } };
  const keepLog = new T.Plane(new T.Vector3(-1, 0, 0), 0), keepPiece = new T.Plane(new T.Vector3(1, 0, 0), 0);

  // The log
  const NX = 60, NA = 128, pos = [], idx = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NA; j++) { const x = -L + 2 * L * i / NX, a = j / NA * Math.PI * 2, r = outline(x, a); pos.push(x, Math.sin(a) * r, Math.cos(a) * r); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  let lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(pos), 3)); lg.setIndex(idx); lg.computeVertexNormals();
  const barkM = barkMaterial(u); barkM.side = T.DoubleSide; barkM.clippingPlanes = [keepLog]; barkM.clipShadows = true;
  const log = new T.Mesh(lg, barkM); log.castShadow = log.receiveShadow = true;
  const logG = new T.Group(); logG.add(log);
  // The stub of a big twig
  const stub = new T.CylinderGeometry(.15, .25, .62, 40, 8); { const p = stub.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + .16 * (p.getY(i) + .3) ** 2); }
  at(stub, -.86, .93, .16, .28, 0, .42); stub.computeVertexNormals();
  const stubM = new T.Mesh(stub, [barkM, null, null].map(() => barkM)); stubM.castShadow = stubM.receiveShadow = true; logG.add(stubM);
  const capG = withTone(at(new T.CylinderGeometry(.132, .132, .012, 40, 1), 0, 0, 0));
  { const n = new T.Vector3(Math.sin(-.42) + .19, 1, .29).normalize(); capG.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(.28, 0, .23))); capG.translate(-.925, 1.226, .247); void n; }
  const woodClip = woodMaterial(u); woodClip.clippingPlanes = [keepLog];
  const cap = new T.Mesh(capG, woodClip); logG.add(cap);
  // The cut face
  const FN = 128, fp = new Float32Array((FN + 2) * 3), fi = [], rim = new Float32Array(FN + 2);
  for (let j = 0; j < FN; j++) fi.push(0, j + 2, j + 1);
  const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.BufferAttribute(fp, 3)); fg.setAttribute('rim', new T.BufferAttribute(rim, 1)); fg.setAttribute('tone', new T.BufferAttribute(new Float32Array(FN + 2), 1));
  const nn = new Float32Array((FN + 2) * 3); for (let i = 0; i < FN + 2; i++) nn[i * 3] = 1; fg.setAttribute('normal', new T.BufferAttribute(nn, 3)); fg.setIndex(fi);
  const face = new T.Mesh(fg, woodMaterial(u, { face: true, side: T.DoubleSide, rough: .7 })); face.receiveShadow = true; face.frustumCulled = false; logG.add(face);
  S.add(logG);

  // The piece
  const tc = document.createElement('canvas'); tc.width = 1250; tc.height = 430; const text = new T.CanvasTexture(tc); text.anisotropy = 8; const uText = { value: text };
  const plain = woodMaterial(u), signM = woodMaterial(u, { text: uText });
  for (const m of [plain, signM]) { m.clippingPlanes = [keepPiece]; m.clipShadows = true; }
  const hold = new T.Group(), piece = new T.Mesh(new T.BufferGeometry(), plain); piece.castShadow = piece.receiveShadow = true; hold.add(piece); S.add(hold);
  const cache = {};
  let floorY = 0;

  // The saw
  const saw = new T.Group();
  { const s = new T.Shape(), n = 34, l = 1.95; s.moveTo(0, .34); s.lineTo(0, 0); for (let i = 0; i < n; i++) { const x = l * i / n; s.lineTo(x + l / n * .5, -.045); s.lineTo(x + l / n, 0); } s.lineTo(l, .2); s.quadraticCurveTo(l, .3, l - .1, .3); s.closePath();
    const bl = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .012, bevelEnabled: false }), new T.MeshStandardMaterial({ color: '#f4f8f9', metalness: .25, roughness: .35 })); bl.castShadow = true; saw.add(bl);
    const h = new T.Shape(); h.moveTo(.06, .37); h.lineTo(-.16, .44); h.quadraticCurveTo(-.5, .5, -.56, .3); h.lineTo(-.62, -.06); h.quadraticCurveTo(-.62, -.2, -.46, -.17); h.lineTo(-.1, -.02); h.quadraticCurveTo(.02, .02, .06, .1); h.closePath();
    const o = new T.Path(); o.moveTo(-.2, .27); o.quadraticCurveTo(-.42, .33, -.44, .2); o.lineTo(-.47, .05); o.quadraticCurveTo(-.46, -.02, -.38, .01); o.lineTo(-.2, .09); o.closePath(); h.holes.push(o);
    const hg = new T.ExtrudeGeometry(h, { depth: .07, bevelSize: .03, bevelThickness: .03, bevelSegments: 4, curveSegments: 20 }); hg.translate(0, 0, -.03);
    const hm = new T.Mesh(hg, new T.MeshStandardMaterial({ color: '#e2402b', roughness: .38 })); hm.castShadow = true; saw.add(hm);
    saw.rotation.y = Math.PI / 2; }
  const sawG = new T.Group(); sawG.add(saw); S.add(sawG);

  const ground = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ color: '#0c3f45', opacity: .34 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -BASE - .03; ground.receiveShadow = true; S.add(ground);

  // Sawdust
  const DN = 150, dp = new Float32Array(DN * 3).fill(-9), dv = new Float32Array(DN * 3); let di = 0, dust = 0;
  const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3));
  const dm = new T.PointsMaterial({ size: .045, color: '#f6d9a6' }), dots = new T.Points(dg, dm); dots.frustumCulled = false; S.add(dots);

  let cut = L + .02, want = cut, free = 0, spin = 0, spinV = 0, name = '', next = '', stage = 'cut', last = 0, raf = 0, phase = 0, seen = true;
  const wake = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const proj = new T.Vector3();

  function setFace(x) {
    const xx = Math.min(x, L); fp[0] = xx; rim[0] = BASE;
    let r0 = 0; for (let j = 0; j <= FN; j++) { const a = j / FN * Math.PI * 2, r = outline(xx, a); r0 = r; fp.set([xx, Math.sin(a) * r, Math.cos(a) * r], (j + 1) * 3); rim[j + 1] = r0; }
    rim[0] = BASE; fg.attributes.position.needsUpdate = fg.attributes.rim.needsUpdate = true;
  }
  function show(n) {
    name = n; const g = cache[n] ??= MAKE[n](); piece.geometry = g; piece.material = n === 'sign' ? signM : plain;
    g.computeBoundingBox(); floorY = -BASE - .03 - g.boundingBox.min.y;
  }
  function draw() {
    keepLog.constant = cut; keepPiece.constant = free > 0 ? 9 : -cut;
    logG.visible = cut > -L + .01; if (logG.visible) setFace(cut);
    const e = free * free * (3 - 2 * free);
    hold.position.y = -BASE - .03 + (floorY + BASE + .03) * (1 + .12 * e) * e + (BASE + .03) * (1 - e); hold.scale.setScalar(1 + .12 * e); hold.rotation.y = spin; piece.rotation.x = (TILT[name] || 0) * e;
    sawG.position.set(cut + .012, .5 + e * 2.2, 1.02 + .16 * Math.sin(phase)); sawG.rotation.x = .3; sawG.visible = e < .98;
    R.render(S, cam);
    proj.set(cut, -.42, 1.0).project(cam);
    const w = canvas.clientWidth, h = canvas.clientHeight; // the round handle rides under the saw
    knob.style.transform = `translate(${Math.max(30, Math.min(w - 30, (proj.x * .5 + .5) * w))}px,${Math.min(h - 32, (.5 - proj.y * .5) * h)}px)`;
    knob.style.opacity = 1 - Math.min(1, free * 3); knob.style.pointerEvents = free ? 'none' : '';
  }
  function tick(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000); last = t; let busy = false;
    if (Math.abs(want - cut) > .0008) {
      const old = cut, k = reduce.matches ? 1 : 1 - Math.exp(-dt * (stage === 'cut' ? 14 : 5.5)); cut += (want - cut) * k; if (Math.abs(want - cut) < .002) cut = want;
      phase += (cut - old) * 34; dust += Math.abs(cut - old) * 90; busy = true;
      if (stage === 'back' && cut > L - .02) { show(next); stage = 'auto'; want = -.12; }
      cb.move((L - cut) / (2 * L));
    } else if (stage === 'auto') stage = 'cut';
    if (stage === 'cut' && cut <= -L + .03 && !free) { stage = 'free'; cb.free(true); }
    if (stage === 'free') { if (free < 1) { free = reduce.matches ? 1 : Math.min(1, free + dt * 1.7); busy = true; if (free === 1 && !reduce.matches && !held) spinV = 1.3; }
      if (Math.abs(spinV) > .002) { spin += spinV * dt; spinV *= Math.exp(-dt * 1.3); busy = true; } }
    if (!reduce.matches) while (dust > 1) { dust--; const i = di++ % DN; dp.set([cut + .03, .2 + Math.random() * .5, .5 + Math.random() * .45], i * 3); dv.set([.2 + Math.random() * .7, .3 + Math.random() * .8, .2 + Math.random() * .7], i * 3); }
    let moving = false; for (let i = 0; i < DN; i++) { const y = dp[i * 3 + 1]; if (y < -5 || (y <= -BASE && dv[i * 3 + 1] === 0)) continue; moving = true; dv[i * 3 + 1] -= 5 * dt; for (let k = 0; k < 3; k++) dp[i * 3 + k] += dv[i * 3 + k] * dt; if (dp[i * 3 + 1] < -BASE) { dp[i * 3 + 1] = -BASE; dv.fill(0, i * 3, i * 3 + 3); } }
    if (moving) dg.attributes.position.needsUpdate = true;
    draw(); if (busy || moving) raf = requestAnimationFrame(tick);
  }

  // Pull anywhere on the log to saw; once the piece is out, the same pull turns it.
  let held = null;
  const perPx = () => { const a = new T.Vector3(-1, 0, .8).project(cam).x, b = new T.Vector3(1, 0, .8).project(cam).x; return 2 / ((b - a) * .5 * canvas.clientWidth); };
  const down = e => { if (e.button) return; held = { x: e.clientX, want: cut, id: e.pointerId }; e.currentTarget.setPointerCapture(e.pointerId); spinV = 0; if (stage === 'auto' || stage === 'back') { if (stage === 'back') show(next); stage = 'cut'; } want = cut; };
  const move = e => { if (!held || held.id !== e.pointerId) return; const d = e.clientX - held.x;
    if (stage === 'free') { spin += d * .011; spinV = d * .3; held.x = e.clientX; } else want = Math.max(-L, Math.min(L + .02, held.want + d * perPx())); wake(); };
  const up = () => { if (held && stage === 'cut' && want < -L + .4) want = -L; held = null; wake(); };
  for (const el of [canvas, knob]) { el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); }
  knob.addEventListener('keydown', e => { const d = { ArrowLeft: -.2, ArrowDown: -.2, ArrowRight: .2, ArrowUp: .2, Home: 9, End: -9 }[e.key]; if (!d) return; e.preventDefault(); want = Math.max(-L, Math.min(L + .02, want + d)); wake(); });

  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h;
    const az = .56, el = .36, half = Math.tan(cam.fov * Math.PI / 360), d = Math.max(1.5 / (half * cam.aspect), 1.36 / half) + .7;
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d); cam.lookAt(.02, .12, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    dm.size = .045; draw();
  }
  function wood(k) { const w = WOODS[k]; u.uPale.value.set(w.pale); u.uDark.value.set(w.dark); u.uHeart.value.set(w.heart); u.uStreak.value = w.streak; u.uRings.value = w.rings; u.uBark0.value.set(w.bark[0]); u.uBark1.value.set(w.bark[1]); u.uStyle.value = w.style; dm.color.set(w.pale); wake(); }
  function words(s) {
    const c = tc.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 1250, 430); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    let f = 230; do { c.font = `700 ${f}px Rowdies, sans-serif`; f -= 6; } while (c.measureText(s).width > 1060 && f > 40); c.fillText(s, 625, 222); text.needsUpdate = true; wake();
  }
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(canvas);
  return {
    wood, words,
    piece(n, first) { next = n; free = 0; spin = spinV = 0; cb.free(false); if (first) { show(n); cut = L + .02; stage = 'auto'; want = -.12; } else { stage = 'back'; want = L + .02; } wake(); },
    all() { if (stage === 'back') show(next); stage = 'cut'; want = -L; wake(); },
    set(v) { cut = want = v; stage = 'cut'; draw(); },
  };
}
