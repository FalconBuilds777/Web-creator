// The lawn: about 60,000 blades whose height and lean are read from a small map that the mower writes to.
import * as T from './lib/three.min.js';
import * as kit from './kit.js';

let seed = 1957; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = 18, TILT = .93, SUN = new T.Vector3(-.62, .74, -.42).normalize();
const clamp = T.MathUtils.clamp, lerp = T.MathUtils.lerp;

export function makeYard(canvas, { still }) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.toneMapping = T.NeutralToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 80);
  const hemi = new T.HemisphereLight('#dff0ff', '#557a2c', 1.55), sun = new T.DirectionalLight('#ffedc4', 3.1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  scene.add(hemi, sun, sun.target);

  // ---- the map of the lawn
  let W, D, nx, nz, H, dir, growing, anyGrow = false, tex, dirty = true;
  const U = { uCut: { value: null }, uMin: { value: new T.Vector2() }, uSize: { value: new T.Vector2() }, uTime: { value: 0 }, uSun: { value: new T.Vector2(SUN.x, SUN.z).multiplyScalar(.34) } };
  function makeMap(w, d) {
    W = w; D = d; nx = Math.ceil(w * R); nz = Math.ceil(d * R);
    H = new Float32Array(nx * nz).fill(1); growing = new Uint8Array(nx * nz); dir = new Uint8Array(nx * nz * 4);
    for (let i = 0; i < nx * nz; i++) { dir[i * 4] = dir[i * 4 + 1] = 128; dir[i * 4 + 2] = dir[i * 4 + 3] = 255; }
    tex?.dispose(); tex = new T.DataTexture(dir, nx, nz, T.RGBAFormat, T.UnsignedByteType); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
    U.uCut.value = tex; U.uMin.value.set(-W / 2, -D / 2); U.uSize.value.set(W, D);
  }
  function brush(x, z, r, fn) {
    const cx = (x + W / 2) * R, cz = (z + D / 2) * R, cr = r * R;
    for (let j = Math.max(0, Math.floor(cz - cr)); j <= Math.min(nz - 1, cz + cr); j++) for (let i = Math.max(0, Math.floor(cx - cr)); i <= Math.min(nx - 1, cx + cr); i++)
      if ((i + .5 - cx) ** 2 + (j + .5 - cz) ** 2 <= cr * cr) fn(j * nx + i);
  }
  function mow(x, z, r, dx, dz) {
    let n = 0; const a = Math.round(128 + dx * 126), b = Math.round(128 + dz * 126);
    brush(x, z, r, k => { if (H[k] > .3) n++; H[k] = 0; growing[k] = 0; dir[k * 4] = a; dir[k * 4 + 1] = b; dir[k * 4 + 2] = 0; });
    dirty = true; return n;
  }
  function sow(x, z, r) { brush(x, z, r, k => { if (H[k] < .98 && rand() < .16) growing[k] = 1; }); anyGrow = true; }
  function growAll() { for (let k = 0; k < H.length; k++) if (H[k] < .99) growing[k] = 1; anyGrow = true; }
  function growStep(dt) {
    if (!anyGrow) return; anyGrow = false; dirty = true;
    for (let k = 0; k < H.length; k++) if (growing[k]) { H[k] = Math.min(1, H[k] + dt * (.55 + (k * 7919 % 97) / 97)); if (H[k] < 1) anyGrow = true; else growing[k] = 0; dir[k * 4 + 2] = H[k] * 255; }
  }

  // ---- blades and soil share the same colour rules
  const common = `uniform sampler2D uCut;uniform vec2 uMin,uSize,uSun;uniform float uTime;
    vec4 cutAt(vec2 g){return texture2D(uCut,(g-uMin)/uSize);}
    vec3 mown(vec2 d){float s=dot(d,normalize(vec2(.35,-1.)));return mix(vec3(.21,.50,.05),vec3(.42,.72,.10),smoothstep(-.75,.75,s));}`;
  const bladeMat = new T.MeshLambertMaterial({ side: T.DoubleSide });
  bladeMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 iPos;varying vec3 vG;${common}`)
      .replace('#include <beginnormal_vertex>', `
      vec2 g=iPos.xy;vec4 c=cutAt(g);vec2 d=(c.rg-.502)*2.02;float rnd=fract(iPos.w*17.3),y=position.y;
      float h=mix(.1,.56,c.b)*(.72+.56*iPos.w);
      float gust=sin(g.x*.8+g.y*.5+uTime*1.3)*.5+sin(g.x*2.1-g.y*1.3+uTime*2.3)*.22;
      vec2 lean=mix(d*.85,vec2(cos(iPos.z*3.),sin(iPos.z*3.))*.34+vec2(.32,.12)*gust+vec2(.12,.05),c.b);
      vec3 objectNormal=normalize(vec3(cos(iPos.z*5.)*.35,1.,sin(iPos.z*5.)*.35+.12));`)
      .replace('#include <begin_vertex>', `
      float w=mix(.03,.036,c.b)*(.8+.5*rnd);
      vec3 transformed=vec3(g.x+cos(iPos.z)*position.x*w+lean.x*y*y*h,y*h*(1.-.18*dot(lean,lean)),g.y+sin(iPos.z)*position.x*w+lean.y*y*y*h);
      float over=max(cutAt(g+uSun*.55).b,cutAt(g+uSun).b*.8)*.56;
      float shade=1.-.5*smoothstep(.03,.3,over-transformed.y);
      vec3 tall=mix(vec3(.006,.06,.018),mix(vec3(.045,.27,.035),vec3(.13,.42,.05),rnd),smoothstep(.0,1.,y));
      tall*=.86+.2*gust;
      vec3 low=mown(d)*(.62+.5*y)*(.86+.28*rnd);
      vG=mix(low*shade,tall,smoothstep(.05,.7,c.b));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vG;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb=vG;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  const blade = new T.InstancedBufferGeometry();
  blade.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -.8, .5, 0, .8, .5, 0, 0, 1, 0], 3));
  blade.setAttribute('normal', new T.Float32BufferAttribute(new Array(5).fill([0, 1, 0]).flat(), 3));
  blade.setIndex([0, 1, 3, 0, 3, 2, 2, 3, 4]);
  const grass = new T.Mesh(blade, bladeMat); grass.frustumCulled = false; grass.receiveShadow = true; scene.add(grass);

  const soilMat = new T.MeshLambertMaterial();
  soilMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vP;${common}`).replace('#include <color_fragment>', `
      vec4 c=cutAt(vP);vec2 d=(c.rg-.502)*2.02;float n=fract(sin(dot(floor(vP*vec2(46.,30.)),vec2(12.99,78.23)))*43758.5);
      float sh=1.-.55*smoothstep(.1,.9,max(cutAt(vP+uSun*.5).b,cutAt(vP+uSun).b*.8));
      diffuseColor.rgb=mix(mown(d)*(.5+.4*n)*sh,vec3(.012,.06,.01),smoothstep(.1,.6,c.b));`);
  };
  const soil = new T.Mesh(new T.PlaneGeometry(1, 1), soilMat); soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; scene.add(soil);

  // ---- things
  const tr = kit.tractor(), mo = kit.mower(), sa = kit.saw(), bg = kit.bag(); scene.add(tr, mo, sa, bg); sa.visible = bg.visible = false;
  const rides = { tractor: tr, mower: mo }; for (const v of [tr, mo]) { v.scale.setScalar(1.3); v.deck *= 1.3; v.radius *= 1.3; Object.assign(v, { x: 0, z: 0, a: 0, v: 0 }); }

  const MAXF = 170, MAXS = 14, dummy = new T.Object3D(), col = new T.Color();
  const PETALS = ['#ff5f9e', '#ffffff', '#ff7a3d', '#8d63ff', '#ffd23f', '#ff3f5e'];
  const [stemG, petalG, midG] = kit.flowerParts();
  const fl = [[stemG, new T.MeshStandardMaterial({ color: '#3b9427', roughness: .8 })], [petalG, new T.MeshStandardMaterial({ roughness: .6 })], [midG, new T.MeshStandardMaterial({ color: '#ffb81f', roughness: .8 })]]
    .map(([g, m]) => { const i = new T.InstancedMesh(g, m, MAXF); i.castShadow = true; i.frustumCulled = false; scene.add(i); return i; });
  for (let i = 0; i < MAXF; i++) fl[1].setColorAt(i, col.set('#fff'));
  const shrubMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const shrubG = kit.shrubGeometry(rand), sh = new T.InstancedMesh(shrubG, shrubMat, MAXS); sh.castShadow = true; sh.frustumCulled = false; scene.add(sh);
  const flowers = Array.from({ length: MAXF }, () => ({ on: 0, s: 0, v: 0 })), shrubs = Array.from({ length: MAXS }, () => ({ on: 0, s: 0, v: 0 })); let fi = 0, si = 0;
  const plant = (list, i, x, z, big, c) => Object.assign(list[i], { on: 1, x, z, s: 0, v: 0, big, a: rand() * 6.28, tx: (rand() - .5) * .3, c });
  function flower(x, z) { fl[1].setColorAt(fi, col.set(PETALS[Math.floor(rand() * 6)])); fl[1].instanceColor.needsUpdate = true; plant(flowers, fi, x, z, .8 + rand() * .45); fi = (fi + 1) % MAXF; }
  function shrub(x, z) { plant(shrubs, si, x, z, .9 + rand() * .35); shrubs[si].tx = 0; si = (si + 1) % MAXS; }
  function spring(list, meshes, dt) {
    let live = false;
    list.forEach((f, i) => {
      if (!f.on && f.s <= 0) { if (f.gone) return; f.gone = 1; } else f.gone = 0;
      if (f.on) { f.v += ((1 - f.s) * 130 - f.v * 11) * dt; f.s += f.v * dt; } else f.s = Math.max(0, f.s - dt * 7);
      dummy.position.set(f.x || 0, 0, f.z || 0); const sway = still ? 0 : Math.sin(U.uTime.value * 1.7 + (f.x || 0) * 2) * .06;
      dummy.rotation.set((f.tx || 0) + .16, f.a || 0, sway); dummy.scale.setScalar(Math.max(.0001, f.s * (f.big || 1))); dummy.updateMatrix();
      meshes.forEach(m => m.setMatrixAt(i, dummy.matrix)); live = true;
    });
    if (live) meshes.forEach(m => m.instanceMatrix.needsUpdate = true);
  }

  // the log splits wherever the saw crosses it
  const LR = .34; let log = { x: 0, z: 0, a: .3, len: 2.7, parts: [] };
  const logGroup = new T.Group(); scene.add(logGroup);
  function setLog(parts) { log.parts.forEach(p => { logGroup.remove(p.g); p.g.children[0].geometry.dispose(); }); log.parts = parts.map(([a, b]) => addPart(a, b)); }
  function addPart(a, b, off = 0) { const g = kit.logPiece(b - a - .015, LR); logGroup.add(g); g.position.set((a + b) / 2 + off, LR * .92, 0); return { a, b, g, off, to: off, hop: 0, vy: 0, roll: 0 }; }
  function chop(t) {
    const p = log.parts.find(p => t > p.a + p.off && t < p.b + p.off); if (!p) return false; t -= p.off;
    if (t - p.a < .2 || p.b - t < .2) return false;
    logGroup.remove(p.g); p.g.children[0].geometry.dispose();
    const l = addPart(p.a, t, p.off), r = addPart(t, p.b, p.off); l.vy = r.vy = 1.5;
    log.parts.splice(log.parts.indexOf(p), 1, l, r);
    const mid = log.parts.length / 2 - .5; log.parts.forEach((q, i) => q.to = (i - mid) * .1);
    return true;
  }
  const toLog = (x, z) => { const c = Math.cos(log.a), s = Math.sin(log.a), dx = x - log.x, dz = z - log.z; return [dx * c - dz * s, dx * s + dz * c]; };

  // bits that fly: clippings, petals, sawdust, seed
  const MAXB = 420, bits = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ side: T.DoubleSide }), MAXB); bits.frustumCulled = false; bits.castShadow = true; scene.add(bits);
  const bit = Array.from({ length: MAXB }, () => ({ life: 0 })); let bi = 0;
  for (let i = 0; i < MAXB; i++) bits.setColorAt(i, col.set('#fff'));
  function fling(x, y, z, vx, vy, vz, color, w, l) { if (still) return; bits.setColorAt(bi, col.set(color)); bits.instanceColor.needsUpdate = true; Object.assign(bit[bi], { life: 1.1, x, y, z, vx, vy, vz, w, l, r: rand() * 6, q: rand() * 14 - 7 }); bi = (bi + 1) % MAXB; }
  const burst = (n, x, y, z, colors, w, l, p = 1.6) => { for (let i = 0; i < n; i++) { const a = rand() * 6.28, s = rand() * p; fling(x, y, z, Math.cos(a) * s, 1 + rand() * 2.4, Math.sin(a) * s, colors[i % colors.length], w, l); } };

  // leaves of a tree outside the frame: they only cast shade
  const shadeG = new T.Group(); scene.add(shadeG);
  { const n = 230, m = new T.InstancedMesh(new T.CircleGeometry(.2, 7), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), n); m.castShadow = true; m.frustumCulled = false;
    for (let i = 0; i < n; i++) { const a = rand() * 6.28, r = Math.sqrt(rand()) * 2.5; dummy.position.set(Math.cos(a) * r, rand() * .6, Math.sin(a) * r); dummy.rotation.set(-Math.PI / 2 + rand() - .5, 0, rand() * 6); dummy.scale.set(.7 + rand() * .7, 1 + rand() * .8, 1); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); } shadeG.add(m); }

  // ---- view
  let vw = 0, vh = 0, S = 1, wide = false;
  const ray = new T.Raycaster(), floor = new T.Plane(new T.Vector3(0, 1, 0), 0), ndc = new T.Vector2();
  const ground = (nx, ny) => { ray.setFromCamera(ndc.set(nx, ny), cam); const p = new T.Vector3(); return ray.ray.intersectPlane(floor, p) || p; };
  function size(force) {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    if (!force && w === vw && Math.abs(h - vh) < 2) return;
    const fresh = force || w !== vw || Math.abs(h - vh) > 120; vw = w; vh = h; wide = w / h > 1.05;
    gl.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.6)); gl.setSize(w, h, false); cam.aspect = w / h;
    const span = wide ? 8.4 : Math.max(8.4, 6.7 / cam.aspect), dist = span / 2 / Math.tan(cam.fov * Math.PI / 360);
    cam.position.set(0, Math.sin(TILT) * dist, Math.cos(TILT) * dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (fresh) layout();
  }
  function layout() {
    const a = ground(-1, 1), b = ground(1, 1), c = ground(-1, -1), x0 = a.x - .5, x1 = b.x + .5, zt = a.z - .5, zb = c.z + .8;
    const gx = Math.max(-x0, x1) * 2, gz = Math.max(-zt, zb) * 2; makeMap(gx, gz); soil.scale.set(gx * 1.3, gz * 1.3, 1);
    const area = (x1 - x0 + c.x * -2 + 1) / 2 * (zb - zt), N = Math.min(vw < 700 ? 62000 : 105000, Math.round(area * 620)), arr = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { const k = Math.sqrt(rand()), z = lerp(zt, zb, rand()), half = lerp(x1, -c.x + .5, (z - zt) / (zb - zt)); arr.set([(rand() * 2 - 1) * half, z, rand() * 6.283, rand()], i * 4); }
    blade.setAttribute('iPos', new T.InstancedBufferAttribute(arr, 4)); blade.instanceCount = N;
    const e = Math.max(gx, gz) / 2 + 1, sc = sun.shadow.camera; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix(); sun.position.copy(SUN).multiplyScalar(18);
    const p = ground(wide ? 1 : 1, wide ? .85 : .62); shadeG.position.set(p.x, 0, p.z).addScaledVector(SUN, 6);
    // the initials are placed on screen, then mown on the ground
    const L = ground(wide ? -.12 : -.86, 0), Q = ground(wide ? .8 : .86, 0); S = (Q.x - L.x) / 7.3;
    const mid = ground(0, wide ? .24 : .1); origin = { x: L.x + S / 2, z: mid.z - 1.7 * S };
    const lg = ground(wide ? -.5 : -.42, wide ? -.24 : -.44); log.x = lg.x; log.z = lg.z; log.a = .32; logGroup.position.set(log.x, 0, log.z); logGroup.rotation.y = log.a; setLog([[-1.35, 1.35]]);
    park = ground(wide ? .72 : .5, wide ? -.42 : -.42);
    startIntro();
  }

  // ---- opening: tractor mows J and D, the push mower mows the two dots
  let origin, park, intro = null;
  const J = [[0, 2.45], [.08, 2.95], [.6, 3.35], [1.16, 2.98], [1.25, 2.4], [1.25, 1.2], [1.25, 0]];
  const DD = [[3.5, 0], [4.4, .1], [5.2, .72], [5.45, 1.7], [5.2, 2.68], [4.4, 3.27], [3.55, 3.35], [3.5, 2.6], [3.5, 1.3], [3.5, .1]];
  const at = p => new T.Vector3(origin.x + p[0] * S, 0, origin.z + p[1] * S);
  const curve = l => new T.CatmullRomCurve3(l, false, 'centripetal');
  function startIntro() {
    flowers.concat(shrubs).forEach(f => { f.on = 0; f.s = 0; });
    const j = J.map(at), d = DD.map(at), P = new T.Vector3(park.x, 0, park.z);
    const legs = [[curve(j), 1], [curve([j.at(-1), at([1.8, -.75]), at([2.9, -.7]), d[0]]), 0], [curve(d), 1], [curve([d.at(-1), at([3.8, -.8]), at([5.1, -.7]), at([6.5, .3]), at([6.7, 1.8]), at([6.2, 3.4]).lerp(P, .35), P]), 0]].map(([c, cut]) => ({ c, cut, len: c.getLength() }));
    const d1 = at([2.38, 3.4]), d2 = at([6.4, 3.4]);
    intro = { legs, s: 0, total: legs.reduce((a, l) => a + l.len, 0), d1, d2, dots: 0, last: null };
    Object.assign(mo, { x: d1.x, z: d1.z, a: 1.5, v: 0 }); Object.assign(tr, { x: j[0].x, z: j[0].z, a: 0 });
    if (still) finishIntro();
  }
  function introTo(s) {
    let rest = s; const r = S * .5;
    for (const l of intro.legs) { if (rest <= l.len) { const u = clamp(rest / l.len, 0, 1), p = l.c.getPointAt(u), t = l.c.getTangentAt(u); return { p, t, cut: l.cut, r }; } rest -= l.len; }
    const l = intro.legs.at(-1); return { p: l.c.getPointAt(1), t: l.c.getTangentAt(1), cut: 0, r };
  }
  function introStep(ds) {
    const end = Math.min(intro.total, intro.s + ds); let k;
    while (intro.s < end) { intro.s = Math.min(end, intro.s + .07); k = introTo(intro.s); if (k.cut) { const n = mow(k.p.x, k.p.z, k.r, k.t.x, k.t.z); clip(tr, n, k.t.x, k.t.z); } }
    if (k) { tr.v = 4; tr.x = k.p.x; tr.z = k.p.z; const a = Math.atan2(k.t.x, k.t.z); tr.st = clamp(turnTo(tr.a, a) * 6, -.5, .5); tr.a = a; }
    const u = intro.s / intro.total;
    if (intro.dots === 0 && u > .06) { mow(intro.d1.x, intro.d1.z, S * .4, 1, 0); intro.dots = 1; }
    if (u > .2) { const m = clamp((u - .2) / .4, 0, 1), e = m * m * (3 - 2 * m); mo.x = lerp(intro.d1.x, intro.d2.x, e); mo.z = intro.d1.z + Math.sin(e * Math.PI) * .75 * S; mo.a = Math.atan2(1, Math.cos(e * Math.PI) * .9); mo.v = m < 1 ? 2 : 0; if (m === 1 && intro.dots === 1) { mow(intro.d2.x, intro.d2.z, S * .4, 1, 0); intro.dots = 2; }
      const q = clamp((u - .64) / .26, 0, 1), f = q * q * (3 - 2 * q); if (q) { const c = curve([intro.d2, at([6.75, 2.4]), at([6.6, .6]), at([5.9, -.8])]), g = c.getPointAt(f), t = c.getTangentAt(f); mo.x = g.x; mo.z = g.z; mo.a += turnTo(mo.a, Math.atan2(t.x, t.z)) * .25; mo.v = q < 1 ? 2 : 0; } }
    if (intro.s >= intro.total) { intro = null; tr.v = mo.v = 0; }
  }
  function finishIntro() { while (intro) introStep(1); }

  // ---- driving and planting
  let tool = 'tractor', target = null, keys = {}, lastPlant = null, acc = 0; const ptr = { x: 0, z: 0, on: false }, hand = { x: 0, z: 0, y: 2, a: 0, busy: 0 };
  const turnTo = (a, b) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return d; };
  function clip(v, n, dx, dz) {
    if (!n) return; acc += n * .16;
    while (acc > 1) { acc--; const s = v === tr ? -1 : (rand() < .5 ? 1 : -1), sp = 1 + rand() * 2.2; fling(v.x + -dz * s * v.deck, .14, v.z + dx * s * v.deck, -dz * s * sp - dx * rand(), 1 + rand() * 1.9, dx * s * sp - dz * rand(), ['#8fd334', '#5fae1f', '#b6e55a', '#3f8a1a'][Math.floor(rand() * 4)], .025, .13); }
  }
  function drive(v, dt) {
    const k = keys, turn = (k.ArrowLeft ? 1 : 0) - (k.ArrowRight ? 1 : 0), go = (k.ArrowUp ? 1 : 0) - (k.ArrowDown ? .6 : 0); let want = 0; v.st = lerp(v.st || 0, 0, dt * 6);
    if (turn || go) { v.a += turn * dt * 2.6; want = go * v.speed * .7; v.st = turn * .5; target = null; }
    else if (target) {
      const dx = target.x - v.x, dz = target.z - v.z, dist = Math.hypot(dx, dz);
      if (dist < .14) { if (!ptr.on) target = null; }
      else { const d = turnTo(v.a, Math.atan2(dx, dz)), m = v.turn * dt * (dist < .5 ? 1.6 : 1); v.a += clamp(d, -m, m); v.st = clamp(d, -.5, .5); want = Math.min(v.speed, dist * 5) * Math.max(.12, Math.cos(clamp(d, -1.5, 1.5))); }
    }
    v.v = lerp(v.v, want, 1 - Math.exp(-dt * 9)); if (Math.abs(v.v) < .02) return;
    const dx = Math.sin(v.a), dz = Math.cos(v.a), steps = Math.ceil(Math.abs(v.v * dt) / .06);
    for (let i = 0; i < steps; i++) {
      v.x += dx * v.v * dt / steps; v.z += dz * v.v * dt / steps;
      const [lx, lz] = toLog(v.x, v.z), nxl = clamp(lx, -log.len / 2 - .1, log.len / 2 + .1), dd = Math.hypot(lx - nxl, lz), min = LR + v.radius * .8;
      if (dd < min) { const f = (min - dd) / (dd || 1), c = Math.cos(log.a), s = Math.sin(log.a), px = (lx - nxl) * f, pz = (dd ? lz : 1) * f; v.x += px * c + pz * s; v.z += -px * s + pz * c; }
      for (const b of shrubs) if (b.on) { const ex = v.x - b.x, ez = v.z - b.z, e = Math.hypot(ex, ez) || 1, r = v.radius * .8 + .42; if (e < r) { v.x += ex / e * (r - e); v.z += ez / e * (r - e); } }
      const n = mow(v.x, v.z, v.deck, dx, dz); clip(v, n, dx, dz); 
      for (const f of flowers) if (f.on && Math.hypot(f.x - v.x, f.z - v.z) < v.deck) { f.on = 0; burst(6, f.x, .4, f.z, ['#ff5f9e', '#fff', '#ffd23f'], .07, .1); }
    }
    const lim = ground(0, -.62); v.x = clamp(v.x, -W / 2 + .3, W / 2 - .3); v.z = clamp(v.z, -D / 2 + .3, lim.z + .3);
  }
  let ob = null, lastChop = 0;
  function handTool(dt) {
    const k = keys, kx = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), kz = (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0);
    if (kx || kz) { ptr.x = hand.x + kx * dt * 9; ptr.z = hand.z + kz * dt * 9; ptr.key = 1; } const act = ptr.on || ptr.key && (kx || kz || k[' ']);
    const e = 1 - Math.exp(-dt * 16); hand.x = lerp(hand.x, ptr.x, e); hand.z = lerp(hand.z, ptr.z, e); hand.busy = lerp(hand.busy, act ? 1 : 0, 1 - Math.exp(-dt * 10));
    if (tool === 'saw') {
      sa.visible = true; const [lx, lz] = toLog(hand.x, hand.z), near = Math.abs(lx) < log.len / 2 + .3 && Math.abs(lz) < .75;
      // the bar crosses the log, so it points along the log's short side
      sa.rotation.set(.22, log.a + Math.PI, 0); const bx = Math.sin(log.a + Math.PI) * .55, bz = Math.cos(log.a + Math.PI) * .55;
      sa.position.set(hand.x - bx, .95 - hand.busy * (near ? .38 : .15) + (still ? 0 : Math.sin(U.uTime.value * 60) * .008 * hand.busy), hand.z - bz);
      sa.run(U.uTime.value * (act ? 3 : 0));
      if (act) {
        if (ob !== null && near && U.uTime.value - lastChop > .16 && chop(lx)) { lastChop = U.uTime.value; burst(26, hand.x, .5, hand.z, ['#ffdc9c', '#f0bd74', '#fff0cf'], .05, .06, 2); }
        for (const b of shrubs) if (b.on && Math.hypot(b.x - hand.x, b.z - hand.z) < .5) { b.on = 0; burst(24, b.x, .5, b.z, ['#2f7d22', '#4fa32e', '#1c5a18'], .09, .13); }
        ob = lx;
      } else ob = null;
    } else if (tool === 'seed') {
      bg.visible = true; bg.position.set(hand.x + .35, 1.15 + hand.busy * .1, hand.z - .1); bg.rotation.set(0, 0, 1.0 + hand.busy * .95 + (act && !still ? Math.sin(U.uTime.value * 22) * .1 : 0));
      if (act) { sow(hand.x, hand.z, .62); for (let i = 0; i < 3; i++) fling(hand.x + .05, .95, hand.z - .1, (rand() - .5) * 1.7, .1, (rand() - .5) * 1.7, '#ffe6a6', .04, .05); }
    } else if (act) {
      const row = tool === 'flowers', gap = row ? .27 : 1.0, from = lastPlant || ptr, d = Math.hypot(ptr.x - from.x, ptr.z - from.z), n = lastPlant ? Math.floor(d / gap) : 1;
      for (let k = 1; k <= Math.min(n, 30); k++) {
        const u = lastPlant ? k * gap / d : 0, x = lerp(from.x, ptr.x, u), z = lerp(from.z, ptr.z, u), [lx, lz] = toLog(x, z);
        if (row) for (let i = 0; i < 2; i++) flower(x + (rand() - .5) * .5, z + (rand() - .5) * .5);
        else if (Math.abs(lx) > log.len / 2 + .3 || Math.abs(lz) > .75) shrub(x, z);
        if (k === Math.min(n, 30)) lastPlant = { x, z };
      }
    }
    if (!act) lastPlant = null;
  }

  // ---- input
  const point = e => { const b = canvas.getBoundingClientRect(), p = ground((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ptr.x = p.x; ptr.z = p.z - (e.pointerType === 'touch' ? .35 : 0); if (ptr.on && rides[tool]) target = { x: ptr.x, z: ptr.z }; };
  canvas.addEventListener('pointerdown', e => { if (e.button) return; finishIntro(); canvas.setPointerCapture(e.pointerId); ptr.on = true; ptr.key = 0; point(e); if (!rides[tool]) { hand.x = ptr.x; hand.z = ptr.z; } });
  canvas.addEventListener('pointermove', e => { if (ptr.on || e.pointerType === 'mouse') { if (e.pointerType === 'mouse' && !rides[tool]) ptr.key = 0; point(e); } });
  const up = () => { ptr.on = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('keydown', e => { if (e.key.startsWith('Arrow') || e.key === ' ') { finishIntro(); keys[e.key] = 1; if (e.key === ' ' && !rides[tool]) { ptr.key = 1; lastPlant = null; } e.preventDefault(); } });
  canvas.addEventListener('keyup', e => { delete keys[e.key]; }); canvas.addEventListener('blur', () => { keys = {}; });

  // ---- frame
  function step(dt) {
    U.uTime.value += still ? 0 : dt; for (const v of [tr, mo]) v.v0 = v.v;
    if (intro) introStep(dt * 5.4 * S); else { sa.visible = bg.visible = false; if (rides[tool]) { drive(rides[tool], dt); } else handTool(dt); for (const n in rides) if (n !== tool) rides[n].v = 0; }
    for (const v of [tr, mo]) {
      v.position.set(v.x, 0, v.z); v.rotation.y = v.a; v.wheels.forEach(w => w.spin.rotation.x += v.v * dt / w.r / 1.3); v.steer.forEach(w => w.rotation.y = v.st || 0);
      if (!still) { const on = Math.min(1, Math.abs(v.v)); v.body.position.y = Math.sin(U.uTime.value * 46) * .004 * (v === rides[tool] || intro ? 1 : 0) + on * Math.sin(U.uTime.value * 17 + v.x) * .008; v.body.rotation.z = on * Math.sin(U.uTime.value * 11) * .012 - (v.st || 0) * .06 * on; }
    }
    log.parts.forEach(p => { p.off = lerp(p.off, p.to, 1 - Math.exp(-dt * 9)); p.vy -= 13 * dt; p.hop = Math.max(0, p.hop + p.vy * dt); if (!p.hop) p.vy = Math.max(0, p.vy); p.g.position.set((p.a + p.b) / 2 + p.off, LR * .92 + p.hop, 0); });
    growStep(dt); spring(flowers, fl, Math.min(dt, .03)); spring(shrubs, [sh], Math.min(dt, .03));
    let moved = false;
    bit.forEach((b, i) => { if (b.life <= 0 && b.off) return; moved = true; b.off = b.life <= 0; b.life -= dt; b.vy -= 7.5 * dt; b.x += b.vx * dt; b.y = Math.max(.12, b.y + b.vy * dt); b.z += b.vz * dt; if (b.y <= .12) b.vx = b.vz = 0; else b.r += b.q * dt; dummy.position.set(b.x || 0, b.y || 0, b.z || 0); dummy.rotation.set(-1.2 + Math.sin(b.r || 0) * .8, b.r || 0, b.r || 0); const s = clamp(b.life * 4, 0, 1); dummy.scale.set((b.w || 0) * s + 1e-5, (b.l || 0) * s + 1e-5, 1); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); });
    if (moved) bits.instanceMatrix.needsUpdate = true;
    if (!still) shadeG.rotation.set(Math.sin(U.uTime.value * .7) * .025, Math.sin(U.uTime.value * .45) * .06, 0);
    if (dirty) { tex.needsUpdate = true; dirty = false; }
  }
  const draw = () => gl.render(scene, cam);

  // pictures for the tool buttons, taken from the same models
  function icons() {
    const s = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 20), out = {}, k = new T.DirectionalLight('#fff3da', 3.2); k.position.set(-2, 4, 3); s.add(new T.HemisphereLight('#fff', '#9fb7a0', 2.1), k);
    const [a, b, m] = fl.map(i => i.material), fg = new T.Group();
    [[0, 0, 0, 0], [-.2, 1, .12, .3], [.2, 3, .1, -.3]].forEach(([x, p, z, t]) => { const pm = new T.MeshStandardMaterial({ color: PETALS[p], roughness: .6 }), g = new T.Group(); g.add(new T.Mesh(stemG, a), new T.Mesh(petalG, pm), new T.Mesh(midG, m)); g.position.set(x, x ? -.12 : 0, z); g.rotation.set(.55, 0, t); fg.add(g); });
    const list = { mower: [kit.mower(), .72, -.7, [0, .34, -.18], 4.1], tractor: [kit.tractor(), .55, -.75, [0, .4, .05], 4.6], saw: [kit.saw(), .5, -1.15, [0, .03, .3], 3.1], seed: [kit.bag(), .3, -.45, [0, .02, 0], 2.3], flowers: [fg, .5, 0, [0, .34, .12], 3.1], shrubs: [new T.Mesh(shrubG, shrubMat), .4, .4, [0, .42, 0], 3.2] };
    gl.setPixelRatio(1); gl.setSize(168, 168, false); gl.setClearColor(0, 0);
    for (const n in list) { const [o, pitch, yaw, t, d] = list[n]; const g = new T.Group(); o.position.sub(new T.Vector3(...t)); g.add(o); g.rotation.y = yaw; s.add(g); c.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d); c.lookAt(0, 0, 0); gl.render(s, c); out[n] = canvas.toDataURL('image/png'); s.remove(g); }
    return out;
  }
  const pics = icons(); size(true); addEventListener('resize', () => size());
  let raf = 0, prev = 0; let slow = 0, frames = 0;
  const loop = t => {
    raf = requestAnimationFrame(loop); const ms = t - prev; step(clamp(ms / 1000, .001, .05)); prev = t; draw();
    // on a slow phone, draw fewer blades at a lower resolution
    if (frames++ > 10 && ms > 30 && ms < 400) slow++; if (frames === 70) { if (slow > 30 && blade.instanceCount > 20000) { blade.instanceCount *= .6; gl.setPixelRatio(gl.getPixelRatio() * .75); gl.setSize(vw, vh, false); } frames = slow = 0; }
  };
  return {
    pics, step, draw, size,
    run(on) { if (on && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); } else if (!on) { cancelAnimationFrame(raf); raf = 0; } },
    pick(t) { finishIntro(); tool = t; target = null; ptr.key = 0; const c = ground(0, .02); hand.x = ptr.x = c.x; hand.z = ptr.z = c.z; hand.busy = 0; },
    regrow() { finishIntro(); growAll(); flowers.concat(shrubs).forEach(f => f.on = 0); setLog([[-1.35, 1.35]]); }
  };
}
