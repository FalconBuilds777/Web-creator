// A small lawn that shows each ticked job done. Blade height and lean come from a map the mower writes to.
import * as T from './lib/three.min.js';
import * as kit from './kit.js?v=2';

let seed = 1957; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = 18, TILT = .86, SUN = new T.Vector3(-.62, .74, -.42).normalize();
const PATCH = { x: 1.25, z: 2.0, r: .85 };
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
  function growAll(area) { for (let k = 0; k < H.length; k++) if (H[k] < .99 && area(-W / 2 + (k % nx + .5) / R, -D / 2 + (Math.floor(k / nx) + .5) / R)) growing[k] = 1; anyGrow = true; }
  function bare(on) { const p = PATCH; brush(p.x, p.z, p.r + .2, k => { const x = -W / 2 + (k % nx + .5) / R - p.x, z = -D / 2 + (Math.floor(k / nx) + .5) / R - p.z, a = Math.atan2(z, x); if (Math.hypot(x, z) > p.r * (.86 + .12 * Math.sin(a * 3) + .07 * Math.sin(a * 7))) return; growing[k] = on ? 0 : 1; if (on) { H[k] = 0; dir[k * 4 + 2] = 0; dir[k * 4 + 3] = 0; } else dir[k * 4 + 3] = 255; }); anyGrow = dirty = true; }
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
      float h=mix(.1,.56,c.b)*(.72+.56*iPos.w)*smoothstep(.3,.8,c.a);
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
      diffuseColor.rgb=mix(mown(d)*(.5+.4*n)*sh,vec3(.012,.06,.01),smoothstep(.1,.6,c.b));diffuseColor.rgb=mix(vec3(.20,.085,.035)*(.75+.4*n),diffuseColor.rgb,smoothstep(.35,.75,c.a));`);
  };
  const soil = new T.Mesh(new T.PlaneGeometry(1, 1), soilMat); soil.rotation.x = -Math.PI / 2; soil.receiveShadow = true; scene.add(soil);

  // ---- things
  const tr = kit.tractor(), mo = kit.mower(), sa = kit.saw(); scene.add(tr, mo, sa); sa.visible = false;
  for (const v of [tr, mo]) { v.scale.setScalar(1.3); v.deck *= 1.3; v.radius *= 1.3; Object.assign(v, { x: 0, z: 0, a: 0, v: 0 }); }

  const MAXF = 60, MAXS = 4, dummy = new T.Object3D(), col = new T.Color();
  const PETALS = ['#ff5f9e', '#ffffff', '#ff7a3d', '#8d63ff', '#ffd23f', '#ff3f5e'];
  const [stemG, petalG, midG] = kit.flowerParts();
  const fl = [[stemG, new T.MeshStandardMaterial({ color: '#3b9427', roughness: .8 })], [petalG, new T.MeshStandardMaterial({ roughness: .6 })], [midG, new T.MeshStandardMaterial({ color: '#ffb81f', roughness: .8 })]]
    .map(([g, m]) => { const i = new T.InstancedMesh(g, m, MAXF); i.castShadow = true; i.frustumCulled = false; scene.add(i); return i; });
  for (let i = 0; i < MAXF; i++) fl[1].setColorAt(i, col.set('#fff'));
  const shrubMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide, emissive: '#143a0c' });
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
  // bits that fly: clippings and sawdust
  const MAXB = 420, bits = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshLambertMaterial({ side: T.DoubleSide }), MAXB); bits.frustumCulled = false; bits.castShadow = true; scene.add(bits);
  const bit = Array.from({ length: MAXB }, () => ({ life: 0 })); let bi = 0;
  for (let i = 0; i < MAXB; i++) bits.setColorAt(i, col.set('#fff'));
  function fling(x, y, z, vx, vy, vz, color, w, l) { if (still) return; bits.setColorAt(bi, col.set(color)); bits.instanceColor.needsUpdate = true; Object.assign(bit[bi], { life: 1.1, x, y, z, vx, vy, vz, w, l, r: rand() * 6, q: rand() * 14 - 7 }); bi = (bi + 1) % MAXB; }
  const burst = (n, x, y, z, colors, w, l, p = 1.6) => { for (let i = 0; i < n; i++) { const a = rand() * 6.28, s = rand() * p; fling(x, y, z, Math.cos(a) * s, 1 + rand() * 2.4, Math.sin(a) * s, colors[i % colors.length], w, l); } };

  // ---- view
  let vw = 0, vh = 0;
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h || w === vw && h === vh) return; vw = w; vh = h;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); cam.aspect = w / h;
    const dist = 8.5 / cam.aspect / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, Math.sin(TILT) * dist, Math.cos(TILT) * dist); cam.lookAt(0, 0, .05); cam.updateProjectionMatrix();
  }
  const GX = 11.5, GZ = 9.5; makeMap(GX, GZ); soil.scale.set(GX * 1.3, GZ * 1.3, 1);
  { const N = 56000, a = new Float32Array(N * 4); for (let i = 0; i < N; i++) a.set([(rand() - .5) * GX, (rand() - .5) * GZ, rand() * 6.283, rand()], i * 4); blade.setAttribute('iPos', new T.InstancedBufferAttribute(a, 4)); blade.instanceCount = N; }
  { const c = sun.shadow.camera; c.left = c.bottom = -7; c.right = c.top = 7; c.near = 1; c.far = 40; c.updateProjectionMatrix(); sun.position.copy(SUN).multiplyScalar(18); }

  // ---- one demonstration per job
  const inLanes = (x, z) => z > -1.9 && z < 1.25, v3 = (x, z) => new T.Vector3(x, 0, z), ease = u => u * u * (3 - 2 * u);
  const route = new T.CatmullRomCurve3([v3(-6.6, -1.15), v3(-4, -1.15), v3(2.6, -1.15), v3(3.45, -.72), v3(2.6, -.3), v3(-2.6, -.3), v3(-3.45, .12), v3(-2.6, .55), v3(3, .55), v3(6.8, .55)], false, 'centripetal'), LEN = route.getLength();
  const st = {}, turnTo = (a, b) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return d; };
  log.x = -1.9; log.z = 2.05; log.a = .12; logGroup.position.set(log.x, 0, log.z); logGroup.rotation.y = log.a; setLog([[-1.35, 1.35]]);
  bare(true); tr.visible = mo.visible = false; let acc = 0, mown = 0, sawAt = 0, chopped = 0, mowerAt = 0;
  const show = {
    grass(on) { mown = 0; if (!on) { tr.visible = false; growAll(inLanes); } },
    wood(on) { sawAt = chopped = 0; sa.visible = false; if (!on) setLog([[-1.35, 1.35]]); },
    seed(on) { bare(!on); if (on) for (let i = 0; i < 70; i++) { const a = rand() * 6.28, d = Math.sqrt(rand()) * PATCH.r; fling(PATCH.x + Math.cos(a) * d, 1 + rand() * 1.2, PATCH.z + Math.sin(a) * d, 0, 0, 0, '#ffe6a6', .045, .06); } },
    flowers(on) { if (on) for (let i = 0; i < 40; i++) flower(-3.7 + (i / 39) * 5 + (rand() - .5) * .2, -2.3 + (rand() - .5) * .5); else flowers.forEach(f => f.on = 0); },
    shrubs(on) { if (on) [2.1, 3.05, 3.95].forEach(x => shrub(x, -2.25)); else shrubs.forEach(f => f.on = 0); },
    machine() {}
  };
  function step(dt) {
    U.uTime.value += still ? 0 : dt; const T0 = U.uTime.value;
    if (st.grass && mown < LEN) {
      const end = Math.min(LEN, mown + dt * 5.2); tr.visible = true;
      while (mown < end) { mown = Math.min(end, mown + .07); const p = route.getPointAt(mown / LEN), t = route.getTangentAt(mown / LEN), a = Math.atan2(t.x, t.z), n = mow(p.x, p.z, .56, t.x, t.z); acc += n * .16; while (acc > 1) { acc--; const s = 1 + rand() * 2; fling(p.x + t.z * .5, .14, p.z - t.x * .5, t.z * s, 1 + rand() * 1.7, -t.x * s, ['#8fd334', '#5fae1f', '#b6e55a'][Math.floor(rand() * 3)], .025, .13); } tr.st = clamp(turnTo(tr.a, a) * 6, -.5, .5); tr.a = a; tr.x = p.x; tr.z = p.z; }
      tr.v = 4; if (mown >= LEN) tr.visible = false;
    }
    if (st.wood && chopped < 4) {
      sawAt += dt; const i = Math.floor(sawAt / .8), u = sawAt / .8 - i; sa.visible = true;
      const x = -.81 + Math.min(i + ease(clamp(u * 2.4 - 1.4, 0, 1)), 3) * .54, down = ease(clamp(u * 4, 0, 1)) * (1 - ease(clamp(u * 4 - 2, 0, 1)));
      const c = Math.cos(log.a), s = Math.sin(log.a), bx = Math.sin(log.a + Math.PI) * .55, bz = Math.cos(log.a + Math.PI) * .55; sa.rotation.set(.22, log.a + Math.PI, 0); sa.position.set(log.x + x * c - bx, 1.1 - down * .62, log.z - x * s - bz); sa.run(T0 * 3);
      if (i >= chopped && u > .4) { chop(-.81 + chopped * .54); burst(20, log.x + x * c, .5, log.z - x * s, ['#ffdc9c', '#f0bd74', '#fff0cf'], .05, .06, 1.7); chopped++; if (chopped === 4) sa.visible = false; }
    }
    const go = st.machine ? 1 : 0; const m0 = mowerAt; mowerAt = clamp(mowerAt + (go ? dt : -dt) * 1.1, 0, 1); mo.visible = mowerAt > 0; mo.x = lerp(5.6, 2.75, ease(mowerAt)); mo.z = 1.75; mo.a = -Math.PI / 2 - .25; mo.v = (mowerAt - m0) / (dt || 1) * 1.8;
    if (mowerAt > 0 && mowerAt !== m0) mow(mo.x, mo.z, .42, -1, 0); if (!go && m0 > 0 && !mowerAt) growAll((x, z) => x > 2.1 && z > 1 && (!st.grass || z > 1.12));
    for (const v of [tr, mo]) { v.position.set(v.x, 0, v.z); v.rotation.y = v.a; v.wheels.forEach(w => w.spin.rotation.x += v.v * dt / w.r / 1.3); v.steer.forEach(w => w.rotation.y = v.st || 0); }
    log.parts.forEach(p => { p.off = lerp(p.off, p.to, 1 - Math.exp(-dt * 9)); p.vy -= 13 * dt; p.hop = Math.max(0, p.hop + p.vy * dt); if (!p.hop) p.vy = Math.max(0, p.vy); p.g.position.set((p.a + p.b) / 2 + p.off, LR * .92 + p.hop, 0); });
    growStep(dt); spring(flowers, fl, Math.min(dt, .03)); spring(shrubs, [sh], Math.min(dt, .03));
    let moved = false;
    bit.forEach((b, i) => { if (b.life <= 0 && b.off) return; moved = true; b.off = b.life <= 0; b.life -= dt; b.vy -= 7.5 * dt; b.x += b.vx * dt; b.y = Math.max(.12, b.y + b.vy * dt); b.z += b.vz * dt; if (b.y <= .12) b.vx = b.vz = 0; else b.r += b.q * dt; dummy.position.set(b.x || 0, b.y || 0, b.z || 0); dummy.rotation.set(-1.2 + Math.sin(b.r || 0) * .8, b.r || 0, b.r || 0); const s = clamp(b.life * 4, 0, 1); dummy.scale.set((b.w || 0) * s + 1e-5, (b.l || 0) * s + 1e-5, 1); dummy.updateMatrix(); bits.setMatrixAt(i, dummy.matrix); });
    if (moved) bits.instanceMatrix.needsUpdate = true;
    if (dirty) { tex.needsUpdate = true; dirty = false; }
  }
  const draw = () => gl.render(scene, cam);
  size(); new ResizeObserver(() => { size(); draw(); }).observe(canvas); step(.016); draw();

  let raf = 0, prev = 0, slow = 0, frames = 0;
  const loop = t => {
    raf = requestAnimationFrame(loop); const ms = t - prev; step(clamp(ms / 1000, .001, .05)); prev = t; draw();
    // on a slow phone, draw fewer blades at a lower resolution
    if (frames++ > 10 && ms > 30 && ms < 400) slow++; if (frames === 70) { if (slow > 30 && blade.instanceCount > 20000) { blade.instanceCount = Math.round(blade.instanceCount * .6); gl.setPixelRatio(gl.getPixelRatio() * .75); gl.setSize(vw, vh, false); } frames = slow = 0; }
  };
  return {
    step, draw,
    run(on) { if (still) return; if (on && !raf) { prev = performance.now(); raf = requestAnimationFrame(loop); } else if (!on) { cancelAnimationFrame(raf); raf = 0; } },
    // with reduced motion the finished job appears at once
    set(id, on) { st[id] = on; show[id](on); if (still) { for (let i = 0; i < 400; i++) step(.03); draw(); } }
  };
}
