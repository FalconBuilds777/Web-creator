import * as THREE from './lib/three.min.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = 46, gy = (x, z) => Math.sqrt(R * R - x * x - z * z) - R;
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rr = (a, b) => a + (b - a) * rnd();
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

const LEAF = ['#2f8a45', '#4aa546', '#78bf45', '#226f45'], HEDGE = ['#2a7540', '#2f7d46', '#35884d', '#3b9254'];

export function makeYard(canvas, pins) {
  const phone = Math.min(innerWidth, innerHeight) < 700;
  const gl = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 160);
  const stage = document.getElementById('stage'), time = { value: 0 };

  scene.add(new THREE.HemisphereLight('#ffffff', '#dccdb4', 2.25));
  const sun = new THREE.DirectionalLight('#fff1d8', 2.3);
  sun.position.set(-9, 17, 13); sun.castShadow = true;
  sun.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 12, bottom: -8, near: 1, far: 50 });
  sun.shadow.radius = 5; sun.shadow.normalBias = .06;
  scene.add(sun);

  const solid = color => new THREE.MeshLambertMaterial({ color });
  const M = { bark: solid('#6d4630'), dead: solid('#a79a90'), wood: solid('#f0c483'), roof: solid('#c9502f'), wall: solid('#fff3d6'), dark: solid('#24443c'), glass: solid('#ffe08a'), hedge: solid('#2f7d46'), soil: solid('#74482f') };

  const mesh = (g, m, p, parent = scene) => { const o = new THREE.Mesh(g, m); if (p) o.position.copy(p); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };

  /* Lawn: flat colour so it meets the page below, plus a shadow layer. */
  const lawnGeo = new THREE.SphereGeometry(R, 72, 48, 0, Math.PI * 2, 0, .9);
  const lawnMat = new THREE.MeshBasicMaterial({ color: '#86c65a' });
  const lawn = new THREE.Mesh(lawnGeo, lawnMat); lawn.position.y = -R; scene.add(lawn);
  const shade = new THREE.Mesh(lawnGeo, new THREE.ShadowMaterial({ color: '#0d3b3a', opacity: .26 }));
  shade.position.y = -R + .015; shade.receiveShadow = true; scene.add(shade);

  /* Branches: tapered tubes merged into one geometry per limb group. */
  function Tubes() {
    const pos = [], idx = [];
    return {
      add(pts, r0, r1, flare = 0) {
        const c = new THREE.CatmullRomCurve3(pts), n = 4 + pts.length * 2, k = r0 > .12 ? 10 : 6, base = pos.length / 3;
        const f = c.computeFrenetFrames(n, false);
        for (let i = 0; i <= n; i++) {
          const t = i / n, p = c.getPointAt(t), r = r0 + (r1 - r0) * t + flare * Math.pow(1 - t, 7);
          for (let j = 0; j < k; j++) {
            const a = j / k * 6.2832, w = r * (flare ? 1 + .14 * Math.sin(a * 5) * (1 - t) : 1);
            pos.push(p.x + w * (Math.cos(a) * f.normals[i].x + Math.sin(a) * f.binormals[i].x), p.y + w * (Math.cos(a) * f.normals[i].y + Math.sin(a) * f.binormals[i].y), p.z + w * (Math.cos(a) * f.normals[i].z + Math.sin(a) * f.binormals[i].z));
            if (i < n) { const q = base + i * k + j, s = base + i * k + (j + 1) % k; idx.push(q, s, q + k, s, s + k, q + k); }
          }
        }
        const tip = pos.length / 3, e = c.getPointAt(1); pos.push(e.x, e.y, e.z);
        for (let j = 0; j < k; j++) idx.push(tip - k + j, tip - k + (j + 1) % k, tip);
      },
      mesh(mat, parent) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        return mesh(g, mat, null, parent);
      }
    };
  }
  function branch(T, p, d, len, r, depth, tips) {
    const pts = [p.clone()], q = p.clone(), v = d.clone().normalize();
    for (let i = 0; i < 3; i++) {
      v.add(V(rr(-.22, .22), rr(-.05, .24), rr(-.22, .22))).normalize();
      q.addScaledVector(v, len / 3); pts.push(q.clone());
    }
    T.add(pts, r, r * .55);
    if (depth === 0) { tips.push(q.clone()); return; }
    if (depth === 1) tips.push(pts[2].clone());
    const n = depth > 1 ? 3 : 2, side = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)).cross(v).normalize();
    for (let i = 0; i < n; i++) {
      const w = side.clone().applyAxisAngle(v, i * 6.283 / n + rr(-.4, .4));
      branch(T, q, v.clone().addScaledVector(w, rr(.55, .85)), len * rr(.62, .8), r * .55, depth - 1, tips);
    }
  }

  /* Leaves: one draw call per group, with a light wind in the shader. */
  const leafGeo = new THREE.BufferGeometry();
  leafGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, -.5, 0, .24, -.28, .05, .31, .04, .07, .17, .36, .04, 0, .6, 0, -.17, .36, .04, -.31, .04, .07, -.24, -.28, .05, 0, 0, -.05], 3));
  leafGeo.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(27).fill(0).map((_, i) => i % 3 === 2 ? 1 : 0), 3));
  leafGeo.setIndex([0, 1, 8, 1, 2, 8, 2, 3, 8, 3, 4, 8, 4, 5, 8, 5, 6, 8, 6, 7, 8, 7, 0, 8]);
  const leafMat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  leafMat.onBeforeCompile = s => {
    s.uniforms.uTime = time;
    s.vertexShader = 'attribute vec4 aN;uniform float uTime;\n' + s.vertexShader
      .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal=normalize(normalMatrix*aN.xyz);')
      .replace('#include <project_vertex>', `vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
        float w=uTime*1.3+mvPosition.x*.7+mvPosition.z*.5;
        mvPosition.xyz+=vec3(sin(w),sin(w*1.7+aN.w*6.)*.5,cos(w*.8))*.045*(1.+aN.w);
        mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
  };
  const tmp = new THREE.Object3D(), col = new THREE.Color();
  function leaves(spots, parent = scene, pal = LEAF) {
    const g = leafGeo.clone(), n = spots.length, an = new Float32Array(n * 4);
    const m = new THREE.InstancedMesh(g, leafMat, n);
    spots.forEach((s, i) => {
      place(m, i, s); s.n.toArray(an, i * 4); an[i * 4 + 3] = rnd();
      m.setColorAt(i, col.set(pal[Math.floor(rnd() * 4)]).offsetHSL(0, 0, rr(-.045, .045)));
    });
    g.setAttribute('aN', new THREE.InstancedBufferAttribute(an, 4));
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; parent.add(m); return m;
  }
  function place(m, i, s) {
    tmp.position.copy(s.p); tmp.lookAt(s.p.x + s.n.x + s.j.x, s.p.y + s.n.y + s.j.y, s.p.z + s.n.z + s.j.z);
    tmp.rotateZ(s.z); tmp.scale.setScalar(s.s); tmp.updateMatrix(); m.setMatrixAt(i, tmp.matrix);
  }
  function puff(tips, per, rad, size, centre) {
    const out = [];
    for (const t of tips) for (let i = 0; i < per; i++) {
      const o = V(rr(-1, 1), rr(-1, 1), rr(-1, 1)); if (o.length() > 1) o.normalize(); o.multiplyScalar(rad);
      const p = t.clone().add(o), n = p.clone().sub(centre).normalize().addScaledVector(o, .55 / rad).add(V(0, .25, 0)).normalize();
      out.push({ p, n, j: V(rr(-.7, .7), rr(-.7, .7), rr(-.7, .7)), z: rr(0, 6.3), s: size * rr(.75, 1.25) });
    }
    return out;
  }

  /* The big tree */
  const centre = V(0, 5.6, 0), trunk = Tubes(), tips = [];
  trunk.add([V(0, -.2, 0), V(.08, 1.1, .05), V(-.08, 2.2, 0), V(.05, 3.3, 0), V(.1, 4.6, 0)], .46, .26, .42);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .35; branch(trunk, V(0, 2.8 + (i % 3) * .5, 0), V(Math.cos(a), rr(.55, .95), Math.sin(a)), rr(1.5, 1.8), .2, 2, tips); }
  branch(trunk, V(.1, 4.5, 0), V(.1, 1, .1), 1.5, .22, 2, tips); branch(trunk, V(0, 4.2, 0), V(-.4, 1, -.3), 1.4, .18, 2, tips);
  trunk.mesh(M.bark);
  leaves(puff(tips, phone ? 48 : 66, .82, .36, centre));

  const act = {}, state = {};
  const limb = (mat, build) => { const g = new THREE.Group(), T = Tubes(), t = []; build(T, t, g); T.mesh(mat, g); scene.add(g); return { g, t }; };

  // dead top
  const dead = limb(M.dead, (T, t) => { branch(T, V(.4, 6.6, .4), V(.5, 1, .25), 1.55, .16, 2, t); });
  act.dead = k => { dead.g.position.set(k * 2.2, -k * k * 9, k * 2); dead.g.rotation.z = -k * 1.4; dead.g.scale.setScalar(1 - ease(clamp(k * 3 - 2))); };

  // limb on the roof
  const roofLimb = limb(M.bark, (T, t) => {
    T.add([V(0, 3, 0), V(-1.4, 3.9, -.7), V(-2.6, 4.5, -1.5), V(-3.7, 4.35, -2.2)], .2, .07);
    [[-2.6, 4.6, -1.4], [-3, 4.7, -1.8], [-3.4, 4.5, -1.7], [-3.8, 4.35, -2.2], [-4.2, 4.1, -2.1]].forEach(a => t.push(V(...a)));
  });
  leaves(puff(roofLimb.t, phone ? 48 : 64, .62, .36, V(-3.2, 3.8, -2)), roofLimb.g);
  act.roof = k => { roofLimb.g.position.set(-k * .4, -k * k * 5, k * 3); roofLimb.g.rotation.x = k * .8; roofLimb.g.scale.setScalar(1 - ease(clamp(k * 3 - 2))); };

  // storm-cracked limb
  const crack = limb(M.bark, (T, t, g) => {
    T.add([V(2, 4.7, 1.5), V(2.7, 4.2, 1.8), V(3, 3.2, 1.9), V(3, 2, 1.9)], .17, .05);
    T.add([V(2.95, 3.3, 1.9), V(3.5, 2.7, 2), V(3.7, 2.1, 2)], .08, .04);
    [[3, 2.4, 1.9], [3.05, 1.8, 1.95], [3.65, 2.2, 2], [2.8, 3, 2]].forEach(a => t.push(V(...a)));
    const s = mesh(new THREE.ConeGeometry(.2, .6, 6), M.wood, V(1.95, 4.85, 1.5), g); s.rotation.z = .5;
  });
  leaves(puff(crack.t, phone ? 34 : 46, .52, .34, V(3, 2.6, 1.6)), crack.g);
  act.crack = k => { crack.g.position.set(k * .4, -k * k * 3.6, k); crack.g.scale.setScalar(1 - ease(clamp(k * 3 - 2))); };

  // hedge: leaves move from a scruffy cloud to a clean box
  const HP = V(3.5, gy(3.5, .1), .1), hs = V(1.35, .78, .55), hedge = new THREE.Group();
  hedge.position.copy(HP); hedge.rotation.y = -.18; scene.add(hedge);
  mesh(new THREE.BoxGeometry(hs.x * 1.9, hs.y * 1.9, hs.z * 1.8), M.hedge, V(0, hs.y * .95, 0), hedge);
  const bush = [];
  for (let i = 0, n = phone ? 1000 : 1400; i < n; i++) {
    const f = rnd(), s = rnd() < .5 ? -1 : 1, a = rr(-1, 1), b = rr(-1, 1);
    const n3 = f < .3 ? V(0, 1, 0) : f < .8 ? V(0, 0, s) : V(s, 0, 0);
    const B = f < .3 ? V(a * hs.x, hs.y * 2, b * hs.z) : f < .8 ? V(a * hs.x, hs.y * (1 + b), s * hs.z) : V(s * hs.x, hs.y * (1 + a), b * hs.z);
    const wild = (.12 + .5 * Math.pow(Math.abs(Math.sin(B.x * 2.7 + 1) * Math.sin(B.y * 2 + B.z * 3 + 2)), 1.2)) * rr(.6, 1.6);
    bush.push({ A: B.clone().addScaledVector(n3, wild).add(V(0, wild * .5, 0)), B, p: V(0, 0, 0), n: n3, j: V(rr(-.5, .5), rr(-.5, .5), rr(-.5, .5)), z: rr(0, 6), s: .27 * rr(.8, 1.2) });
  }
  bush.forEach(s => s.p.copy(s.A));
  const hedgeLeaves = leaves(bush, hedge, HEDGE);
  act.hedge = k => { const e = ease(k); bush.forEach((s, i) => { s.p.lerpVectors(s.A, s.B, e); place(hedgeLeaves, i, s); }); hedgeLeaves.instanceMatrix.needsUpdate = true; };

  // dead leaning tree
  const lean = new THREE.Group(); lean.position.set(3.1, gy(3.1, -4.2), -4.2); lean.rotation.z = -.32; scene.add(lean);
  { const T = Tubes(), t = []; T.add([V(0, -.2, 0), V(.05, 1.5, 0), V(-.05, 3, 0)], .26, .17, .2); [0, 2.1, 4.2].forEach(a => branch(T, V(-.05, 2.7, 0), V(Math.cos(a), 1.5, Math.sin(a)), 1.5, .13, 1, t)); T.mesh(M.dead, lean); }
  act.lean = k => { lean.rotation.z = -.32 - 1.2 * Math.min(1, Math.pow(k * 1.4, 3)); lean.scale.setScalar(1 - ease(clamp(k * 4 - 3))); };

  // empty spot and its sapling
  const PP = V(-2.1, gy(-2.1, 3.1), 3.1);
  const soil = mesh(new THREE.SphereGeometry(.75, 24, 10, 0, 6.3, 0, 1.57), M.soil, PP); soil.scale.y = .2;
  const sap = new THREE.Group(); sap.position.copy(PP); scene.add(sap);
  { const T = Tubes(); T.add([V(0, 0, 0), V(.04, .7, 0), V(0, 1.5, 0)], .06, .035); T.mesh(M.bark, sap); mesh(new THREE.CylinderGeometry(.035, .035, 1.2, 6), M.wood, V(.24, .55, 0), sap); }
  leaves(puff([V(0, 1.5, 0), V(.2, 1.75, .1), V(-.2, 1.8, 0), V(0, 2.1, 0)], phone ? 40 : 55, .42, .24, V(0, 1.5, 0)), sap);
  act.plant = k => { const e = k <= 0 ? .0001 : 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); sap.scale.setScalar(Math.max(.0001, e)); };

  /* House */
  const house = new THREE.Group(); house.position.set(-3.7, gy(-3.7, -3.6), -3.6); house.rotation.y = .42; scene.add(house);
  {
    const s = new THREE.Shape([[-1.7, -.3], [1.7, -.3], [1.7, 2.1], [0, 3.5], [-1.7, 2.1]].map(a => new THREE.Vector2(...a)));
    mesh(new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: false }), M.wall, V(0, 0, -1.7), house);
    for (const x of [-1, 1]) { const r = mesh(new THREE.BoxGeometry(2.55, .17, 3.9), M.roof, V(x * .98, 2.85, 0), house); r.rotation.z = -x * .69; }
    mesh(new THREE.BoxGeometry(.5, 1.1, .5), M.roof, V(.95, 3.35, -.8), house);
    mesh(new THREE.BoxGeometry(.72, 1.35, .1), M.dark, V(-.75, .62, 1.7), house);
    mesh(new THREE.BoxGeometry(.98, .9, .08), M.dark, V(.65, 1.15, 1.7), house); mesh(new THREE.BoxGeometry(.78, .7, .1), M.glass, V(.65, 1.15, 1.71), house);
    mesh(new THREE.CircleGeometry(.3, 24), M.glass, V(0, 2.5, 1.72), house);
    mesh(new THREE.BoxGeometry(.1, .8, .95), M.glass, V(1.7, 1.15, .1), house);
  }

  /* Where each marker sits */
  const AT = { dead: V(1.65, 8.6, 1), roof: V(-3.4, 4.75, -1.4), crack: V(3.1, 3, 2.1), hedge: V(3.9, .75, 1), lean: V(4.9, 4.5, -4.2), plant: V(-2.1, .55, 3.3) };

  /* Tweens */
  const tw = new Map();
  function tween(key, ms, fn) { tw.set(key, { t0: performance.now(), ms: calm ? 1 : ms, fn }); wake(); }
  let shadowDirty = true;

  Object.keys(AT).forEach(j => { state[j] = 0; act[j](0); });

  function fix(j, yes) {
    const from = state[j], to = yes ? 1 : 0;
    tween(j, yes ? 950 : 500, k => { state[j] = from + (to - from) * k; act[j](state[j]); shadowDirty = true; });
  }

  let W = 0, H = 0;
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, H, false); cam.aspect = W / H; wake();
  }
  const ro = new ResizeObserver(size); ro.observe(canvas); ro.observe(stage);

  const v3 = V(0, 0, 0);
  let seen = true, raf = 0, last = 0;
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(canvas);
  function wake() { if (!raf && seen) raf = requestAnimationFrame(frame); }
  function frame(t) {
    raf = 0;
    const dt = Math.min(50, t - last); last = t;
    const nowT = performance.now();
    for (const [k, o] of [...tw]) {
      const q = clamp((nowT - o.t0) / o.ms); if (q === 1) tw.delete(k); o.fn(q);
    }
    if (!calm) time.value += dt / 1000;
    /* Fit the yard into the space the page leaves for it. */
    const x0 = stage.offsetLeft, y0 = stage.offsetTop, w = stage.offsetWidth, h = stage.offsetHeight;
    const pxu = Math.min(w / (w > 500 ? 11.6 : 9.6), h / 10.4);
    const dist = H / pxu / (2 * Math.tan(cam.fov * Math.PI / 360)), el = .13;
    v3.set(0, 4.5, 0);
    cam.position.set(0, v3.y + Math.sin(el) * dist, Math.cos(el) * dist);
    cam.lookAt(v3); cam.far = dist + 70; cam.near = Math.max(1, dist - 26);
    const cx = x0 + w / 2, cy = y0 + h / 2;
    cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H); cam.updateMatrixWorld();
    if (shadowDirty) { gl.shadowMap.needsUpdate = true; shadowDirty = false; }
    gl.render(scene, cam);
    for (const j in AT) {
      v3.copy(AT[j]).project(cam);
      const x = clamp((v3.x + 1) / 2 * W, 26, W - 26), y = (1 - v3.y) / 2 * H;
      pins[j].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    }
    if (!calm || tw.size) wake();
  }
  size();
  return { fix };
}
