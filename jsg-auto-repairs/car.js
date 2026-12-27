import * as T from './lib/three.min.js';

const SUN = 0xffbd0a, INK = 0x0b3b40, HOT = 0xff4422;
const WX = 1.28, WY = .35, WZ = .74; // wheel centres
const V = (x, y, z) => new T.Vector3(x, y, z);

export function makeCar(canvas, { level, stretch, calm, pick, honk }) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio, 2));
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = .92;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 60);
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .75;
  const key = new T.DirectionalLight(0xfff2dd, 1.7); key.position.set(3, 6, 4); scene.add(key, new T.HemisphereLight(0xffffff, 0x8fd0c8, .7));
  const root = new T.Group(); scene.add(root);

  /* materials: "shell" fades away when a noise is picked */
  const shell = [];
  const skin = (o, ghost = .12) => { const m = new T.MeshPhysicalMaterial({ roughness: .4, transparent: true, ...o }); m.userData = { full: o.opacity ?? 1, ghost }; shell.push(m); return m; };
  const paint = skin({ color: SUN, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }, .13);
  const glass = skin({ color: 0x0d4a52, roughness: .06, metalness: .2 }, .1);
  const trim = skin({ color: 0x15282b, roughness: .65 }, .16);
  const lamp = skin({ color: 0xfff6dc, emissive: 0xffe9b0, emissiveIntensity: .55, roughness: .15 }, .25);
  const tail = skin({ color: 0xd8301c, emissive: 0xa81505, emissiveIntensity: .5, roughness: .2 }, .25);
  const tire = skin({ color: 0x1b2a2d, roughness: .85 }, .2);
  const rim = skin({ color: 0xf2f5f4, roughness: .25, metalness: .55 }, .3);

  const add = (g, m, p, parent = root) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); parent.add(o); return o; };
  const bar = (a, b, r, m, parent = root) => { const d = b.clone().sub(a), o = add(new T.CapsuleGeometry(r, d.length(), 6, 12), m, null, parent); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return o; };
  const tube = (pts, r, m, parent, closed = false, seg = 90) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, closed), seg, r, 12, closed), m, null, parent);

  /* body */
  const s = new T.Shape(); const ar = .44;
  s.moveTo(-1.92, .36); s.quadraticCurveTo(-2.02, .5, -2.0, .72); s.quadraticCurveTo(-1.98, .92, -1.84, .95);
  s.lineTo(.72, .93); s.quadraticCurveTo(1.35, .9, 1.72, .78); s.quadraticCurveTo(1.98, .69, 1.99, .5); s.quadraticCurveTo(1.99, .36, 1.9, .3);
  s.lineTo(WX + ar, .3); s.absarc(WX, WY, ar, -.1, Math.PI + .1, false);
  s.lineTo(-WX + ar, .3); s.absarc(-WX, WY, ar, -.1, Math.PI + .1, false); s.lineTo(-1.92, .36);
  const bt = .13, half = .87;
  const bodyG = new T.ExtrudeGeometry(s, { depth: 2 * (half - bt), bevelEnabled: true, bevelThickness: bt, bevelSize: .07, bevelOffset: -.02, bevelSegments: 8, curveSegments: 28 });
  bodyG.translate(0, 0, -(half - bt));
  const body = add(T.toCreasedNormals(bodyG, .6), paint);
  const well = skin({ color: 0x15282b, roughness: .8 }, .03); // floor and wheel wells
  add(new T.RoundedBoxGeometry(3.7, .12, 1.5, 3, .05), well, [0, .3, 0]);
  for (const x of [WX, -WX]) add(new T.RoundedBoxGeometry(.8, .52, 1.12, 3, .05), well, [x, .55, 0]);

  /* cabin: straight-sided glass, narrower at the roof */
  const lean = .2, base = .9, top = 1.45, hw = y => .78 - (y - base) * lean / (top - base);
  const B = [[-1.88, base], [-1.52, top], [.0, top], [.86, base]];
  const cab = new T.Shape(B.map(p => new T.Vector2(...p)));
  const taper = g => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * hw(p.getY(i)) / .78); g.computeVertexNormals(); return g; };
  const cg = new T.ExtrudeGeometry(cab, { depth: 1.56, bevelEnabled: false }); cg.translate(0, 0, -.78);
  add(taper(cg), glass);
  const rs = new T.Shape(); rs.moveTo(-1.62, 1.43); rs.quadraticCurveTo(-1.66, 1.5, -1.5, 1.52); rs.quadraticCurveTo(-.7, 1.575, -.05, 1.51); rs.quadraticCurveTo(.08, 1.49, .06, 1.42); rs.lineTo(-1.62, 1.43);
  const rg = new T.ExtrudeGeometry(rs, { depth: 1.04, bevelEnabled: true, bevelThickness: .08, bevelSize: .025, bevelSegments: 6, curveSegments: 20 }); rg.translate(0, 0, -.52);
  add(T.toCreasedNormals(rg, .7), paint);
  add(new T.RoundedBoxGeometry(.3, .045, 1.08, 3, .02), paint, [-1.7, 1.49, 0]); // spoiler
  for (const z of [1, -1]) {
    const at = (x, y, o = .006) => V(x, y, z * (hw(y) + o));
    bar(at(.88, .91), at(.03, 1.45), .034, paint); bar(at(-1.9, .91), at(-1.56, 1.45), .055, paint);
    bar(at(-.42, .92), at(-.46, 1.45), .03, trim); bar(at(-1.28, .92), at(-1.2, 1.45), .05, paint);
    // door seams, handles, mirror
    const side = z * (half + .001);
    tube([V(.62, .9, side - z * .055), V(.66, .76, side), V(.64, .5, side), V(.5, .4, side)], .007, trim, root, false, 30);
    tube([V(-.42, .9, side - z * .055), V(-.42, .7, side), V(-.42, .4, side)], .007, trim, root, false, 30);
    for (const x of [-.26, -.98]) bar(V(x, .84, side - z * .012), V(x + .15, .84, side - z * .012), .018, trim);
    add(new T.SphereGeometry(.1, 20, 14), paint, [.62, 1.0, z * .92]).scale.set(.75, .75, 1.1);
    bar(V(-.8, .34, z * .8), V(.8, .34, z * .8), .045, trim);
    // lamps
    const l = add(new T.SphereGeometry(.13, 28, 18), lamp, [1.935, .63, z * .6]); l.scale.set(.8, .68, 1.5); l.rotation.y = z * .3;
    const f = add(new T.SphereGeometry(.13, 24, 16), tail, [-1.985, .76, z * .66]); f.scale.set(.5, 1.05, .95);
    add(new T.SphereGeometry(.05, 16, 10), lamp, [2.03, .42, z * .6]).scale.set(.5, 1, 1);
  }
  add(new T.RoundedBoxGeometry(.1, .15, .82, 4, .045), trim, [2.01, .45, 0]);
  add(new T.RoundedBoxGeometry(.12, .1, 1.5, 4, .045), trim, [-1.98, .42, 0]);
  const plate = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#0b3b40'; g.font = '900 78px Anybody, sans-serif'; g.textAlign = 'center'; g.fillText('JSG', 128, 77); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const pmat = skin({ color: 0xffffff, map: plate() }, .3);
  document.fonts?.load('900 78px Anybody').then(() => { pmat.map = plate(); pmat.needsUpdate = true; wake(); });
  const pf = add(new T.PlaneGeometry(.36, .135), pmat, [2.064, .45, 0]); pf.rotation.y = Math.PI / 2;
  const pb = add(new T.PlaneGeometry(.36, .135), pmat, [-2.056, .66, 0]); pb.rotation.y = -Math.PI / 2;

  /* wheels */
  const prof = [[.2, -.1], [.3, -.115], [.335, -.09], [.35, -.05], [.35, .05], [.335, .09], [.3, .115], [.225, .1], [.215, .02]].map(p => new T.Vector2(...p));
  const tg = new T.LatheGeometry(prof, 48), wheels = [];
  for (const x of [WX, -WX]) for (const z of [1, -1]) {
    const w = new T.Group(); w.position.set(x, WY, z * WZ); w.rotation.x = z * Math.PI / 2; root.add(w); wheels.push(w);
    add(tg, tire, null, w);
    const r = add(new T.TorusGeometry(.215, .02, 12, 48), rim, [0, .085, 0], w); r.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; const sp = add(new T.RoundedBoxGeometry(.21, .03, .06, 3, .014), rim, [Math.cos(a) * .115, .075, Math.sin(a) * .115], w); sp.rotation.y = -a; }
    add(new T.CylinderGeometry(.05, .055, .04, 24), rim, [0, .085, 0], w);
  }

  /* what is inside. Each part knows which noises it belongs to. */
  const guts = new T.Group(); root.add(guts);
  const parts = [];
  function part(names, color, build) {
    const m = new T.MeshStandardMaterial({ color, roughness: .45, metalness: .35, emissive: HOT, emissiveIntensity: 0 });
    m.userData.base = new T.Color(color);
    const g = new T.Group(); guts.add(g); build(g, m); g.traverse(o => { o.userData.names = names; }); parts.push({ names, m, g });
  }
  const steel = 0x5d8488, dark = 0x3f666b;
  part([], steel, (g, m) => { // engine and gearbox
    add(new T.RoundedBoxGeometry(.42, .36, .56, 4, .05), m, [1.28, .55, -.02], g); add(new T.RoundedBoxGeometry(.3, .1, .5, 4, .04), m, [1.28, .77, -.02], g);
    for (let i = 0; i < 4; i++) add(new T.CylinderGeometry(.035, .035, .05, 16), m, [1.28, .835, -.2 + i * .12], g);
    add(new T.SphereGeometry(.17, 24, 16), m, [1.2, .42, -.34], g);
  });
  part([], dark, (g, m) => { // steering rack, sub-frames, seats
    bar(V(1.02, .3, -.5), V(1.02, .3, .5), .03, m, g); bar(V(-1.28, .33, -.55), V(-1.28, .33, .55), .045, m, g);
    for (const z of [.36, -.36]) for (const x of [.0, -.95]) { add(new T.RoundedBoxGeometry(.46, .13, .46, 4, .06), m, [x, .52, z], g); const b = add(new T.RoundedBoxGeometry(.13, .56, .44, 4, .06), m, [x - .27, .78, z], g); b.rotation.z = .2; }
    const st = add(new T.TorusGeometry(.15, .018, 10, 32), m, [.42, .84, .36], g); st.rotation.set(0, Math.PI / 2, 0); st.rotation.z = 0; st.rotation.x = 0;
  });
  part(['squeal', 'grind'], steel, (g, m) => {
    for (const x of [WX, -WX]) for (const z of [1, -1]) {
      const d = add(new T.CylinderGeometry(.185, .185, .03, 40), m, [x, WY, z * .7], g); d.rotation.x = Math.PI / 2;
      const c = add(new T.TorusGeometry(.17, .05, 10, 16, 1.1), m, [x, WY, z * .7], g); c.rotation.z = x > 0 ? 2.4 : -.4; c.scale.z = 1.4;
    }
  });
  part(['hum'], steel, (g, m) => { for (const x of [WX, -WX]) for (const z of [1, -1]) { add(new T.TorusGeometry(.075, .035, 14, 32), m, [x, WY, z * .79], g); const h = add(new T.CylinderGeometry(.05, .05, .2, 20), m, [x, WY, z * .72], g); h.rotation.x = Math.PI / 2; } });
  part(['click'], steel, (g, m) => { for (const z of [1, -1]) { bar(V(1.24, .38, z * .24), V(WX, WY, z * .58), .024, m, g); for (const [q, r] of [[.27, .07], [.55, .085]]) for (let i = 0; i < 4; i++) { const o = add(new T.TorusGeometry(r - i * .013, .017, 10, 24), m, [WX, WY + .015, z * (q + (q < .4 ? 1 : -1) * i * .026)], g); } } });
  part(['clunk'], steel, (g, m) => {
    for (const x of [WX, -WX]) for (const z of [1, -1]) {
      const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2 * 5; pts.push(V(x + Math.cos(a) * .075, .52 + i / 90 * .34, z * .58 + Math.sin(a) * .075)); }
      tube(pts, .016, m, g, false, 160); bar(V(x, .42, z * .58), V(x, .9, z * .58), .024, m, g); bar(V(x - .2, .3, z * .3), V(x, .28, z * .62), .025, m, g);
    }
    tube([V(1.08, .36, .6), V(.96, .3, .5), V(.94, .28, 0), V(.96, .3, -.5), V(1.08, .36, -.6)], .017, m, g);
  });
  part(['roar'], steel, (g, m) => {
    tube([V(1.12, .55, .05), V(.92, .34, .05), V(.6, .24, .02), V(-.4, .24, 0), V(-1.0, .24, -.1), V(-1.4, .27, -.3)], .038, m, g);
    const cat = add(new T.CapsuleGeometry(.075, .24, 8, 20), m, [.25, .24, .01], g); cat.rotation.z = Math.PI / 2;
    const muf = add(new T.CapsuleGeometry(.1, .42, 8, 24), m, [-1.68, .29, -.32], g); muf.rotation.x = Math.PI / 2; bar(V(-1.76, .27, -.5), V(-2.06, .26, -.5), .035, m, g);
  });
  part(['chirp'], steel, (g, m) => {
    const z = .33, pu = [[1.28, .43, .1], [1.44, .66, .06], [1.12, .7, .07]];
    for (const [x, y, r] of pu) { const c = add(new T.CylinderGeometry(r, r, .05, 32), m, [x, y, z], g); c.rotation.x = Math.PI / 2; }
    tube([V(1.28, .325, z), V(1.385, .42, z), V(1.505, .66, z), V(1.45, .725, z), V(1.28, .755, z), V(1.11, .775, z), V(1.045, .7, z), V(1.175, .42, z)], .018, m, g, true);
  });
  part(['tick'], steel, (g, m) => {
    add(new T.RoundedBoxGeometry(.2, .2, .28, 4, .025), m, [1.55, .62, -.42], g); for (const q of [-.5, -.34]) add(new T.CylinderGeometry(.022, .022, .05, 16), m, [1.55, .74, q], g);
    tube([V(1.55, .76, -.34), V(1.45, .84, -.3), V(1.33, .6, -.36), V(1.2, .44, -.36)], .014, m, g, false, 40);
  });

  /* soft shadow, sound rings */
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 128; const sg = sc.getContext('2d'), gr = sg.createRadialGradient(64, 64, 8, 64, 64, 62);
  gr.addColorStop(0, 'rgba(6,48,52,.72)'); gr.addColorStop(.6, 'rgba(6,48,52,.4)'); gr.addColorStop(1, 'rgba(6,48,52,0)'); sg.scale(2, 1); sg.fillStyle = gr; sg.fillRect(0, 0, 128, 128);
  const shade = new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false });
  const sh = add(new T.PlaneGeometry(4.7, 2.35), shade, [0, .004, 0]); sh.rotation.x = -Math.PI / 2;
  const rings = [0, 1, 2].map(() => { const m = new T.MeshBasicMaterial({ color: HOT, transparent: true, opacity: 0, side: T.DoubleSide, depthTest: false, depthWrite: false }); const r = add(new T.RingGeometry(.93, 1, 64), m, null, scene); r.renderOrder = 9; return r; });

  /* where to look from: turn, height, distance factor, focus point */
  const SPOT = {
    '': [.62, .2, 1, [0, .62, 0]],
    squeal: [.55, .16, .62, [1.0, .45, .4], [WX, WY, .74]], grind: [.55, .16, .62, [1.0, .45, .4], [WX, WY, .74]],
    hum: [.3, .14, .58, [1.05, .42, .5], [WX, WY, .8]], click: [1.12, .24, .6, [1.0, .42, .2], [WX, WY, .5]],
    clunk: [.62, .2, .62, [1.0, .55, .3], [WX, .68, .58]],
    chirp: [.5, .34, .56, [1.05, .6, .2], [1.28, .58, .33]], tick: [1.95, .42, .58, [1.2, .6, -.2], [1.55, .7, -.42]],
    roar: [3.8, .2, .84, [-.6, .5, 0], [-1.68, .29, -.32]]
  };
  let cur = '', ghost = 0, turn = SPOT[''][0], drag = null, moved = 0, bounce = 0, spun = 0, raf = 0, quietFor = 0, last = 0, onScreen = true;
  const view = { a: turn, e: .2, d: 1, f: V(0, .62, 0) };
  let W = 0, H = 0;
  function size() { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; gl.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); wake(); }
  new ResizeObserver(size).observe(canvas);

  function frame(t) {
    raf = 0;
    const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    const goal = SPOT[cur], k = calm ? 1 : 1 - Math.exp(-dt * 6), l = level();
    stretch(l);
    if (drag === null) spun *= Math.exp(-dt * 4);
    turn += spun * dt * 60;
    ghost += ((cur ? 1 : 0) - ghost) * k;
    view.a += (turn - view.a) * (calm ? 1 : 1 - Math.exp(-dt * 9)); view.e += (goal[1] - view.e) * k; view.d += (goal[2] - view.d) * k; view.f.lerp(V(...goal[3]), k);
    for (const m of shell) { const g = m.userData; m.opacity = g.full + (g.ghost - g.full) * ghost; m.depthWrite = ghost < .5; }
    guts.visible = ghost > .02;
    for (const p of parts) {
      const on = cur && p.names.includes(cur);
      p.hot = (p.hot || 0) + ((on ? 1 : 0) - (p.hot || 0)) * k;
      p.m.emissiveIntensity = p.hot * (.75 + l * 1.1); p.m.color.copy(p.m.userData.base).lerp(new T.Color(HOT), p.hot);
    }
    // the car reacts: a hop for the horn, a shiver for the noise
    bounce *= Math.exp(-dt * 7);
    root.position.y = calm ? 0 : Math.abs(Math.sin(t / 45)) * bounce * .07 + (cur ? l * .012 * Math.sin(t / 11) : 0);
    // camera: always far enough that the whole car fits a narrow phone
    const fitW = 2.42 / Math.tan(cam.fov * Math.PI / 360) / cam.aspect, fitH = 1.28 / Math.tan(cam.fov * Math.PI / 360), dist = Math.max(fitW, fitH) * view.d;
    const e = view.e, a = view.a;
    cam.position.set(view.f.x + Math.sin(a) * Math.cos(e) * dist, view.f.y + Math.sin(e) * dist, view.f.z + Math.cos(a) * Math.cos(e) * dist);
    cam.lookAt(view.f);
    const spot = goal[4];
    rings.forEach((r, i) => {
      if (!spot || (l < .02 && r.material.opacity < .02)) { r.material.opacity = 0; return; }
      const f = calm ? (i + 1) / 3 : (t / 900 + i / 3) % 1;
      r.position.set(...spot); r.quaternion.copy(cam.quaternion); r.scale.setScalar(.14 + f * .75); r.material.opacity = (1 - f) * Math.min(.9, l * 1.8) * ghost;
    });
    gl.render(scene, cam);
    const busy = l > .004 || Math.abs(turn - view.a) > .001 || Math.abs(goal[2] - view.d) > .001 || Math.abs((cur ? 1 : 0) - ghost) > .003 || bounce > .01 || Math.abs(spun) > .0005 || drag !== null;
    quietFor = busy ? 0 : quietFor + dt;
    if (quietFor < .6 && onScreen) raf = requestAnimationFrame(frame);
  }
  function wake() { quietFor = 0; if (!raf && onScreen) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(([x]) => { onScreen = x.isIntersecting; if (onScreen) wake(); }).observe(canvas);

  /* drag to turn, tap a part to hear it, tap the paint to honk */
  canvas.addEventListener('pointerdown', e => { drag = e.clientX; moved = 0; spun = 0; try { canvas.setPointerCapture(e.pointerId); } catch {} wake(); });
  canvas.addEventListener('pointermove', e => { if (drag === null) return; const dx = e.clientX - drag; drag = e.clientX; moved += Math.abs(dx); spun = -dx * .009; turn += spun; wake(); });
  const drop = () => { drag = null; wake(); };
  canvas.addEventListener('pointercancel', drop);
  const ray = new T.Raycaster();
  canvas.addEventListener('pointerup', e => {
    drop(); if (moved > 6) return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    if (cur) { const h = ray.intersectObject(guts, true).find(x => x.object.userData.names?.length); if (h) { const n = h.object.userData.names; pick(n.includes(cur) ? cur : n[0]); return; } }
    if (ray.intersectObject(body).length || ray.intersectObjects(wheels, true).length) { bounce = 1; honk(); wake(); }
  });

  size();
  return {
    show(k) {
      cur = k; spun = 0;
      const to = SPOT[k][0]; turn = to + Math.round((turn - to) / (2 * Math.PI)) * 2 * Math.PI; // shortest way round
      wake();
    },
    wake
  };
}
