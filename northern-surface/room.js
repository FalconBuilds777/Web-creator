// A house cut in half. Upstairs, things land on the chosen floor. Downstairs, a neighbour reacts.
import * as T from './lib/three.min.js';
import * as S from './surfaces.js';

export const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const PITCH = .25, C = Math.cos(PITCH), N = Math.sin(PITCH), DEEP = 4, CEIL = -.95, LOW = -4.15, MAT = .2, HELD = 2.15, ZD = -1.55;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => 1 - (1 - t) ** 3;

export function tex(c, rx = 1, ry = 1) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
export const std = (color, rough = .7, more) => new T.MeshStandardMaterial({ color, roughness: rough, ...more });
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
function soft(w, h, d, r = .08) {                       // box with rounded edges
  r = Math.min(r, w / 2 - .001, h / 2 - .001, d / 2 - .001);
  const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r, k = r * .6;
  s.moveTo(-x, -y - r + k); s.lineTo(x, -y - r + k); s.quadraticCurveTo(x + r - k, -y - r + k, x + r - k, -y); s.lineTo(x + r - k, y); s.quadraticCurveTo(x + r - k, y + r - k, x, y + r - k);
  s.lineTo(-x, y + r - k); s.quadraticCurveTo(-x - r + k, y + r - k, -x - r + k, y); s.lineTo(-x - r + k, -y); s.quadraticCurveTo(-x - r + k, -y - r + k, -x, -y - r + k);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * k, bevelEnabled: true, bevelSize: k, bevelThickness: k, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -d / 2 + k); return g;
}
function put(parent, geo, mat, x = 0, y = 0, z = 0, cast = true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; }

export function room(canvas, on) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true });
  gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.autoClear = false; gl.localClippingEnabled = true; gl.setClearColor('#1b1a40');
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 80); cam.position.set(0, N * 30, C * 30); cam.lookAt(0, 0, 0);
  const up = new T.Scene(), down = new T.Scene();

  // Light. A bright room above, a night one below.
  const sky = new T.Scene(); sky.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.MeshBasicMaterial({ color: '#8d6a60', side: T.BackSide })));
  for (const [x, y, z, w, h, k] of [[-9, 8, 8, 8, 8, 6], [9, 5, 8, 3, 9, 3], [0, 14, 0, 12, 12, 2.500]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k * .96, k * .9), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sky.add(m); }
  up.environment = new T.PMREMGenerator(gl).fromScene(sky, .03).texture; up.environmentIntensity = .62;
  down.environment = up.environment; down.environmentIntensity = .16;
  const sun = (scene, c, i, p, y) => { const l = new T.DirectionalLight(c, i); l.position.set(...p); l.target.position.set(0, y, -2); l.castShadow = true; l.shadow.mapSize.set(2048, 1024); Object.assign(l.shadow.camera, { left: -24, right: 18, top: 6, bottom: -6, near: 1, far: 40 }); l.shadow.radius = 5; l.shadow.bias = -.0006; l.shadow.normalBias = .02; scene.add(l, l.target); return l; };
  sun(up, '#fff1dc', 2.300, [-6, 11, 7], 0); up.add(new T.HemisphereLight('#fff4ea', '#e0b8ae', .95));
  sun(down, '#dfe4ff', 1.15, [-5, 5, 12], -3); const dim = new T.HemisphereLight('#c9c8ff', '#9a8fc4', 1.25); down.add(dim);

  // Upstairs shell
  put(up, new T.PlaneGeometry(76, 30), std('#c94b40', .95), 0, 14.900, -DEEP, false);
  put(up, box(76, .62, .1), std('#fff3e2', .6), 0, .28, -DEEP + .05);
  const ply = tex(S.plywood(), 15, 1), plyM = std('#fff', .85, { map: ply }), edge = std('#fff', .9, { map: tex(S.plyEdge(), 50, 1) });
  const sub = new T.Mesh(box(76, .24, DEEP), [edge, edge, plyM, plyM, edge, edge]); sub.position.set(0, -.12, -DEEP / 2); sub.receiveShadow = true; up.add(sub);
  put(up, box(76, .58, .1), std('#6b3b2a', 1), 0, -.53, -1.300, false);
  const jw = std('#d79a5b', .85), je = std('#e9b679', .85); for (let x = -31; x <= 31; x += 1.55) { put(up, box(.24, .58, 1.200), jw, x, -.53, -.66); put(up, box(.24, .58, .02), je, x, -.53, -.02, false); }
  put(up, box(76, .13, DEEP), std('#fff3e2', .9), 0, -.885, -DEEP / 2, false);

  // Soundproofing and floors
  const clip = () => new T.Plane(new T.Vector3(-1, 0, 0), 0);
  const roller = (canvasTex, side, h, rep) => {
    const g = new T.Group(), p = clip(), mt = std('#fff', .95, { map: tex(canvasTex, rep, rep / 11), clippingPlanes: [p] }), e = std(side, .95, { clippingPlanes: [p] });
    const s = new T.Mesh(box(76, h, DEEP), [e, e, mt, mt, e, e]); s.position.set(0, h / 2, -DEEP / 2); s.receiveShadow = true; g.add(s);
    const roll = put(g, new T.CylinderGeometry(1, 1, DEEP, 40), std(side, .95)); roll.rotation.x = Math.PI / 2; roll.position.z = -DEEP / 2;
    const swirl = put(roll, new T.TorusGeometry(.62, .03, 6, 40), std('#ffffff', .9, { transparent: true, opacity: .35 }), 0, DEEP / 2 + .005, 0, false); swirl.rotation.x = Math.PI / 2;
    up.add(g);
    return { g, set(t) { g.visible = t > .001; const x = lerp(-11, 15, t), r = lerp(.62, .12, t); p.constant = t > .999 ? 99 : x; roll.visible = t > .001 && t < .999; roll.scale.set(r, 1, r); roll.position.x = x; roll.position.y = h + r - .02; roll.rotation.y = -x * 2; } };
  };
  const matLayer = roller(S.mat(), '#2fb893', MAT, 45); matLayer.g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const O = new T.Object3D();
  const pieces = (n, art, w, d, h, off) => {
    const g = new T.Group(), sets = Array.from({ length: n }, (_, i) => ({ at: [], m: std('#fff', art === S.plank ? .5 : .32, { map: tex(art(i + 1)) }) }));
    const rows = Math.round(DEEP / d), cols = Math.ceil(72 / w); let k = 3;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { k = (k * 5 + r + c * 3 + 1) % 97; sets[k % n].at.push({ x: (c - cols / 2 + .5) * w + (r % 3) * off, z: -(r + .5) * d }); }
    for (const s of sets) { s.i = new T.InstancedMesh(box(w - .006, h, d - .006), s.m, s.at.length); s.i.frustumCulled = false; s.i.receiveShadow = true; g.add(s.i); }
    up.add(g);
    return { g, set(t) { g.visible = t > .001; for (const s of sets) { s.at.forEach((p, j) => { const e = ease(clamp(t * 2.200 - Math.min(.85, Math.abs(p.x + 3) * .07) + p.z * .08)); O.position.set(p.x, h / 2 + (1 - e) * 1.100, p.z); O.rotation.z = (1 - e) * .35; O.scale.setScalar(Math.max(e, .0001)); O.updateMatrix(); s.i.setMatrixAt(j, O.matrix); }); s.i.instanceMatrix.needsUpdate = true; } } };
  };
  const floors = {
    bare: { h: 0, set() {}, g: new T.Group() },
    plank: { h: .1, ...pieces(8, S.plank, 3, .5, .1, 1.050) },
    tile: { h: .1, ...pieces(5, S.tile, 1, 1, .1, 0) },
    rubber: { h: .16, ...roller(S.rubber(), '#34353f', .16, 24) },
  };

  // Furniture upstairs
  const shaky = [], lift = new T.Group(); up.add(lift);
  const thing = (x, z, amp) => { const g = new T.Group(); g.position.set(x, 0, z); lift.add(g); shaky.push({ g, amp }); return g; };
  const brass = std('#e3a953', .3, { metalness: .85 }), cream = std('#fff3e2', .8), navy = std('#2a2963', .85), jade = std('#2fb893', .8), pot = std('#fff3e2', .5);
  { const g = thing(2.750, -3.200, 1); put(g, new T.CylinderGeometry(.34, .36, .06, 40), brass, 0, .03); put(g, new T.CylinderGeometry(.025, .025, 2.050, 12), brass, 0, 1.050); put(g, new T.CylinderGeometry(.27, .44, .52, 40), std('#ffe6b8', .9, { emissive: '#ffbf66', emissiveIntensity: .45 }), 0, 2.150); }
  { const g = thing(-2.750, -3.150, .8); put(g, new T.LatheGeometry([[0, 0], [.24, 0], [.36, .55], [.33, .58], [.29, .5], [0, .5]].map(p => new T.Vector2(...p)), 40), pot);
    const leaf = new T.Shape(); leaf.moveTo(0, 0); leaf.quadraticCurveTo(.24, .45, 0, 1.150); leaf.quadraticCurveTo(-.24, .45, 0, 0);
    const lg = new T.ExtrudeGeometry(leaf, { depth: .012, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 14 });
    for (let i = 0; i < 11; i++) { const l = put(g, lg, std(i % 3 ? '#1f7f63' : '#3fae83', .55), Math.sin(i * 2.4) * .1, .46, Math.cos(i * 2.4) * .1); l.rotation.set(Math.cos(i * 2.4) * .34, i * 2.4, -Math.sin(i * 2.4) * .5); l.scale.setScalar(.75 + (i * 7 % 5) * .1); } }
  { const g = thing(5.300, -2.900, .15); for (const [w, h, d, x, y, z] of [[3.300, .5, 1.450, 0, .47, 0], [3.300, 1, .42, 0, .95, -.6], [.42, .85, 1.450, -1.600, .67, 0], [.42, .85, 1.450, 1.600, .67, 0]]) put(g, soft(w, h, d, .16), navy, x, y, z); for (const x of [-.7, .7]) put(g, soft(1.350, .28, 1.100, .12), std('#33327a', .85), x, .82, .16); const c = put(g, soft(.66, .62, .22, .12), std('#f2c98c', .9), -.95, 1.180, -.05); c.rotation.set(-.2, .2, .12); for (const x of [-1.450, 1.450]) for (const z of [-.5, .5]) put(g, new T.CylinderGeometry(.04, .03, .24, 12), brass, x, .12, z); }
  { const g = thing(-6.200, -3.350, .2), wood = std('#8a4b2c', .6); put(g, soft(3.700, .86, 1, .05), wood, 0, .65); for (const x of [-1.180, 0, 1.180]) { put(g, soft(1.080, .68, .05, .02), std('#9c5733', .6), x, .65, .5); put(g, new T.SphereGeometry(.045, 16, 12), brass, x, .65, .56); } for (const x of [-1.650, 1.650]) put(g, new T.CylinderGeometry(.04, .03, .26, 12), brass, x, .12, .3);
    [['#f2c98c', .9], ['#2a2963', .8], ['#fff3e2', .7]].forEach(([c, w], i) => put(g, soft(w, .11, .56, .02), std(c, .8), 1.1, 1.140 + i * .115, 0)); }
  { const g = thing(-10.6, -2.3, .15); put(g, soft(1.35, .5, 1.1, .2), std('#f2c98c', .9), 0, .36); for (const x of [-.45, .45]) put(g, new T.CylinderGeometry(.035, .03, .14, 12), brass, x, .07, .3); }
  { const g = thing(9.200, -3.100, .8); g.scale.setScalar(1.300); put(g, new T.CylinderGeometry(.3, .24, .5, 40), pot, 0, .25); for (let i = 0; i < 7; i++) put(g, new T.SphereGeometry(.26, 20, 16), std(i % 2 ? '#1f7f63' : '#3fae83', .8), Math.sin(i * 2.4) * .26, .75 + (i * 3 % 4) * .17, Math.cos(i * 2.4) * .2); }

  // Things to drop
  
  const face = (ch, bg, ink) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.strokeStyle = ink; g.lineWidth = 7; g.strokeRect(11, 11, 106, 106); g.fillStyle = ink; g.font = '700 86px RCB,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 70); return tex(c); };
  const body = (kind, e, spring) => { const o = new T.Group(); up.add(o); return { o, kind, e, spring, x: 0, y: HELD, vx: 0, vy: 0, rz: 0, wz: 0, live: false, hit: false, wait: 0 }; };
  const cube = box(.56, .56, .56);
  const items = {
    ball: (() => { const b = body('ball', .36, 0), c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#23236b'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 26; i++) { g.strokeStyle = ['#4a55c9', '#2fb893', '#171748', '#6a74e6'][i % 4] + '88'; g.lineWidth = 3 + i % 5 * 5; g.beginPath(); for (let x = 0; x <= 512; x += 16) g.lineTo(x, i * 11 + Math.sin(x / 512 * Math.PI * 4 + i) * 22); g.stroke(); }
      const m = put(b.o, new T.SphereGeometry(.46, 48, 32), std('#fff', .12, { map: tex(c) })); m.rotation.y = -.6; const hole = std('#08081f', .9); for (const [x, y] of [[-.1, .2], [.08, .24], [.02, .04]]) { const h = put(b.o, new T.CircleGeometry(.048, 20), hole, 0, 0, 0, false), v = new T.Vector3(x, y, .4).normalize().multiplyScalar(.462); h.position.copy(v); h.lookAt(v.clone().multiplyScalar(2)); } b.r = .46; return [b]; })(),
    dumbbell: (() => { const b = body('dumbbell', .16, 90), iron = std('#2b2c3a', .55, { metalness: .35 }); for (const s of [-1, 1]) { const h = put(b.o, new T.CylinderGeometry(.36, .36, .42, 6), iron, s * .52); h.rotation.set(0, 0, Math.PI / 2); h.rotation.x = Math.PI / 6; const q = put(b.o, new T.CylinderGeometry(.2, .2, .02, 32), std('#f2c98c', .5), s * .735); q.rotation.z = Math.PI / 2; } const bar = put(b.o, new T.CylinderGeometry(.09, .09, .8, 20), std('#c9ccd8', .25, { metalness: .9 })); bar.rotation.z = Math.PI / 2; b.r = .312; return [b]; })(),
    pan: (() => { const b = body('pan', .3, 60), iron = std('#2f3038', .42, { metalness: .4, side: T.DoubleSide }); put(b.o, new T.LatheGeometry([[0, 0], [.46, 0], [.6, .2], [.63, .2], [.5, -.035], [0, -.035]].map(p => new T.Vector2(...p)), 56), iron); const h = put(b.o, soft(.85, .07, .15, .03), std('#a5522f', .6), 1, .19); h.rotation.z = .1; b.r = .036; b.o.rotation.y = -.35; return [b]; })(),
    blocks: [...'NORTH'].map((ch, i) => { const b = body('blocks', .34, 70), cs = [['#fff3e2', '#c73a2e'], ['#2fb893', '#fff3e2'], ['#f2c98c', '#1b1a40'], ['#34326f', '#fff3e2'], ['#fff3e2', '#1b1a40']][i]; put(b.o, cube, [0, 0, 1, 1, 0, 0].map(t => t ? std(cs[0], .6) : std('#fff', .6, { map: face(ch, ...cs) }))); b.r = .28; b.i = i; return b; }),
  };
  document.fonts?.load('700 80px RCB').then(() => items.blocks.forEach((b, i) => { const cs = [['#fff3e2', '#c73a2e'], ['#2fb893', '#fff3e2'], ['#f2c98c', '#1b1a40'], ['#34326f', '#fff3e2'], ['#fff3e2', '#1b1a40']][i]; for (const m of b.o.children[0].material) if (m.map) m.map = face('NORTH'[i], ...cs); dirty = true; })).catch(() => {});

  // Downstairs shell
  put(down, new T.PlaneGeometry(76, 3.400), std('#4b4985', .95), 0, -2.450, -DEEP, false);
  put(down, box(76, 6, DEEP), std('#383566', .95), 0, LOW - 3, -DEEP / 2, false);
  put(down, box(76, .2, .08), std('#5d5a9c', .8), 0, LOW + .1, -DEEP + .04, false);
  put(down, new T.CylinderGeometry(1, 1, .03, 64), std('#6c4b93', 1), .2, LOW + .015, -1.200, false).scale.set(3, 1, 1.050);
  const nightWin = x => { const c = document.createElement('canvas'); c.width = 384; c.height = 320; const g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 320); q.addColorStop(0, '#0f1440'); q.addColorStop(1, '#3a4fa8'); g.fillStyle = q; g.fillRect(0, 0, 384, 320); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(275, 105, 40, 0, 7); g.fill(); g.fillStyle = '#121848'; g.beginPath(); g.arc(256, 94, 36, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { g.globalAlpha = .4 + (i % 5) * .12; g.beginPath(); g.arc((i * 97) % 384, (i * 61) % 290, 1.500 + i % 3, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#c9d6ff'; g.beginPath(); g.ellipse(120, 330, 220, 46, 0, 0, 7); g.ellipse(330, 335, 160, 60, 0, 0, 7); g.fill();
    const m = put(down, new T.PlaneGeometry(1.500, 1.250), new T.MeshBasicMaterial({ map: tex(c), toneMapped: false }), x, -2.150, -DEEP + .03, false), f = std('#8d8bd6', .7); for (const [w, h, X, Y] of [[1.680, .1, 0, .66], [1.680, .1, 0, -.66], [.1, 1.400, -.79, 0], [.1, 1.400, .79, 0], [.05, 1.250, 0, 0]]) put(down, box(w, h, .1), f, x + X, -2.150 + Y, -DEEP + .06); return m; };
  nightWin(1.250); nightWin(-7.400);
  const dn = (x, z) => { const g = new T.Group(); g.position.set(x, LOW, z); down.add(g); return g; };
  { const g = dn(5.200, -3.200), w = std('#6a4f9e', .8); put(g, soft(2.400, 2.450, 1.200, .05), w, 0, 1.250); for (const s of [-1, 1]) { put(g, soft(1.080, 2.150, .05, .02), std('#7d61b5', .8), s * .57, 1.260, .61); put(g, new T.SphereGeometry(.05, 16, 12), brass, s * .12, 1.250, .68); } }
  { const g = dn(-5, -3.300), w = std('#6a4f9e', .8); for (const y of [.06, .72, 1.380, 2.040]) put(g, box(1.900, .07, .8), w, 0, y); for (const x of [-.95, .95]) put(g, box(.07, 2.100, .8), w, x, 1.050); 'c73a2e2fb893f2c98cfff3e2c73a2e7d8be82fb893f2c98cc73a2efff3e27d8be8'.match(/.{6}/g).forEach((c, i) => { const h = .36 + (i * 5 % 4) * .045; put(g, box(.12, h, .5), std('#' + c, .9), -.8 + (i % 6) * .14, [.76, 1.420][i / 6 | 0] + h / 2, .08); }); put(g, new T.SphereGeometry(.21, 28, 20), std('#f2c98c', .6), .5, .97, .05); }
  const chair = dn(-9.8, -2.8); { const g = chair, m = std('#c7574b', .9); put(g, soft(1.6, .4, 1.2, .14), m, 0, .42); put(g, soft(1.6, 1.05, .34, .14), m, 0, .85, -.5); for (const x of [-.86, .86]) put(g, soft(.32, .72, 1.25, .13), m, x, .5); put(g, soft(.6, .55, .2, .1), std('#f2c98c', .9), .1, .85, -.2).rotation.x = -.2; }

  // Bed and neighbour
  const bed = dn(0, 0), wood = std('#b06a3d', .6); put(bed, soft(3.850, .34, 2.050, .06), wood, -.15, .34, -1.900); put(bed, soft(.16, 1.350, 2.150, .07), wood, -2.080, .68, -1.900); put(bed, soft(.14, .8, 2.150, .06), wood, 1.800, .42, -1.900); put(bed, soft(3.650, .3, 1.900, .12), std('#fff3e2', .95), -.15, .62, -1.900);
  const pillow = put(bed, soft(.85, .26, 1.350, .13), std('#ffffff', .95), -1.520, .86, -1.800); pillow.rotation.z = .1;
  const quilt = document.createElement('canvas'); quilt.width = quilt.height = 256; { const g = quilt.getContext('2d'); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#f2c98c' : '#e8705a'; g.fillRect(x * 64, y * 64, 64, 64); g.strokeStyle = '#fff3e2aa'; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(x * 64 + 6, y * 64 + 6, 52, 52); } }
  const cover = std('#fff', .95, { map: tex(quilt, .9, .9) }), blanket = put(bed, soft(2.350, .3, 2.080, .14), cover, .55, .78, -1.900), hill = put(bed, new T.CapsuleGeometry(.36, 1.500, 10, 28), cover, .5, .84, -1.750); hill.rotation.z = Math.PI / 2;
  const me = new T.Group(); me.position.set(-.35, 1, -1.700); me.scale.setScalar(.9); bed.add(me); const skin = std('#d99a6c', .7), pj = std('#7f93f2', .9), dark = std('#1b1a40', .5);
  put(me, new T.CapsuleGeometry(.3, .4, 10, 28), pj, 0, .3); put(me, new T.CylinderGeometry(.11, .12, .2, 20), skin, 0, .72);
  const head = new T.Group(); head.position.y = 1.040; me.add(head); put(head, new T.SphereGeometry(.34, 40, 30), skin); put(head, new T.SphereGeometry(.07, 16, 12), std('#cd8659', .7), 0, -.03, .34); for (const s of [-1, 1]) put(head, new T.SphereGeometry(.075, 16, 12), skin, s * .335, -.02, 0);
  put(head, new T.SphereGeometry(.355, 40, 20, 0, 7, 0, 1.150), jade, 0, .035, -.01); put(head, new T.TorusGeometry(.325, .055, 12, 48), cream, 0, .16, -.01).rotation.x = Math.PI / 2; const tip = put(head, new T.ConeGeometry(.24, .42, 28), jade, .1, .43, -.02); tip.rotation.z = -.5; const pom = put(head, new T.SphereGeometry(.09, 18, 14), cream, .26, .6, -.02);
  const shut = new T.Group(), open = new T.Group(); head.add(shut, open); const lids = [], brows = [];
  for (const s of [-1, 1]) { const a = put(shut, new T.TorusGeometry(.06, .013, 8, 20, Math.PI), dark, s * .13, .03, .318, false); a.rotation.z = Math.PI; const e = new T.Group(); e.position.set(s * .13, .03, .29); open.add(e); put(e, new T.SphereGeometry(.078, 20, 16), std('#fff', .3), 0, 0, 0, false); put(e, new T.SphereGeometry(.036, 14, 10), dark, 0, .012, .057, false); lids.push(e); brows.push(put(head, soft(.15, .032, .03, .012), dark, s * .13, .125, .335, false)); }
  const mouth = put(head, new T.SphereGeometry(.05, 18, 14), std('#7a2433', .8), 0, -.17, .29, false);
  const stick = new T.Group(); bed.add(stick); put(stick, new T.CylinderGeometry(.032, .032, 1.250, 12), wood, 0, .5); put(stick, soft(.5, .1, .16, .04), std('#c73a2e', .6), 0, 1.160); put(stick, soft(.46, .2, .14, .03), std('#f2c98c', 1), 0, 1.290);
  const arms = [0, 1].map(() => { const g = new T.Group(); bed.add(g); g.a = put(g, new T.CylinderGeometry(.085, .075, 1, 16), pj, 0, .5); g.h = put(g, new T.SphereGeometry(.095, 18, 14), skin); return g; });
  // Bedside lamp
  const side = dn(-2.780, -2.700); put(side, soft(.75, .78, .8, .05), wood, 0, .4); put(side, new T.SphereGeometry(.15, 24, 18), jade, 0, .92); const shade = std('#fff3e2', .9, { emissive: '#ffb14d', emissiveIntensity: 0 }); put(side, new T.CylinderGeometry(.17, .3, .34, 32), shade, 0, 1.240); const glow = new T.PointLight('#ffb765', 0, 11, 1.300); glow.position.set(-2.500, LOW + 1.700, -1.500); down.add(glow);
  // Sleep letters and sound waves
  const zc = document.createElement('canvas'); zc.width = zc.height = 96; { const g = zc.getContext('2d'); g.fillStyle = '#fff3e2'; g.font = '700 92px RCB,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 48, 44); }
  const zs = [0, 1, 2].map(() => put(down, new T.PlaneGeometry(.3, .3), new T.MeshBasicMaterial({ map: tex(zc), transparent: true, depthTest: false }), 0, 0, -.3, false));
  const waves = [0, 1, 2, 3].map(() => { const m = put(down, new T.TorusGeometry(1, .014, 6, 64, Math.PI), new T.MeshBasicMaterial({ color: '#fff3e2', transparent: true, depthTest: false }), 0, CEIL, -.1, false); m.rotation.z = Math.PI; m.visible = false; m.renderOrder = 5; return m; });

  // State
  const st = { floor: 'plank', mat: false, item: 'ball', m: 0, x: 0 }; let show = { bare: 0, plank: 1, tile: 0, rubber: 0 }, dirty = true, time = 0, shake = 0, wave = null, nb = { mood: 'sleep', at: -9, sit: 0, lift: 0, anger: 0, light: 0, knocks: 0 }, pending = null, queued = -1;
  const loud = () => ({ ball: 1, dumbbell: .96, pan: .76, blocks: .5 })[st.item] * ({ bare: 1, plank: .85, tile: .9, rubber: .48 })[st.floor] * (st.mat ? .5 : 1);
  const mood = () => { const l = loud(); return l > .6 ? 'up' : l > .34 ? 'peek' : 'sleep'; };
  const ground = () => { let h = st.m * MAT; for (const k in floors) h += floors[k].h * (k === st.floor ? ease(show[k]) : 0); return h; };
  function hold() { pending = null; for (const k in items) for (const b of items[k]) { b.o.visible = k === st.item; b.live = false; b.hit = false; b.vx = b.vy = 0; b.fresh = true; b.x = st.x + (k === 'blocks' ? (b.i - 2) * .52 : 0); b.y = HELD + (k === 'blocks' ? (b.i * 3 % 5) * .1 : 0); b.rz = { ball: 0, dumbbell: .22, pan: -.3, blocks: .5 - b.i * .33 }[k]; } }
  function drop() { hold(); for (const b of items[st.item]) { b.live = true; b.vy = -.5; if (st.item === 'blocks') { b.vx = (b.i - 2) * .5; b.wz = (b.i % 2 ? 1 : -1) * (3 + b.i); } if (st.item === 'ball') b.vx = 0; } dirty = true; }
  function first(b) {
    const l = loud(); pending = { at: time + .22, mood: mood() }; wave = { t: 0, x: clamp(b.x, -2.500, 2.500), l }; shake = Math.max(shake, l); on.hit(st.item, st.floor, st.mat, l);
  }
  function step(dt) {
    time += dt;
    for (const k in show) { const to = k === st.floor ? 1 : 0; if (show[k] !== to) { show[k] = to ? Math.min(1, show[k] + dt / .95) : Math.max(0, show[k] - dt / .35); floors[k].set(show[k]); } floors[k].g.position.y = st.m * MAT; }
    const mt = st.mat ? 1 : 0; if (st.m !== mt) { st.m = clamp(st.m + Math.sign(mt - st.m) * dt / .7); matLayer.set(st.m); matLayer.g.scale.y = Math.max(.01, Math.min(1, st.m * 1.500)); }
    const gnd = ground(); lift.position.y = gnd;
    if (queued >= 0 && (queued -= dt) < 0) { queued = -1; drop(); }
    const soften = st.floor === 'rubber' ? 1.250 : 1;
    for (const b of items[st.item]) {
      const low = gnd + b.r;
      if (b.live) {
        b.vy -= 17 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
        if (b.y < low && b.vy < 0) { const v = -b.vy; b.y = low; b.vy = v * b.e * soften; if (!b.hit) { b.hit = true; if (b.kind !== 'blocks' || !items.blocks.some(o => o !== b && o.hit)) first(b); else on.click(st.floor, .5); if (b.kind === 'ball') b.vx = .35; b.wz *= .4; } else if (v > .8) on.click(st.floor, v / 8, b.kind); if (b.vy < .55) b.vy = 0; }
        if (b.kind === 'ball') { if (b.hit) b.vx *= 1 - .9 * dt; b.rz -= b.vx * dt / b.r; }
        else if (b.hit) { b.vx *= 1 - 5 * dt; b.wz += (-b.rz * b.spring - b.wz * 7) * dt; b.rz += b.wz * dt; } else b.rz += b.wz * dt;
      } else { b.y = HELD + (b.kind === 'blocks' ? (b.i * 3 % 5) * .1 : 0) + (still ? 0 : Math.sin(time * 1.800 + (b.i || 0)) * .05); }
      const tilt = b.kind === 'dumbbell' ? Math.abs(Math.sin(b.rz)) * .7 : b.kind === 'pan' ? Math.abs(Math.sin(b.rz)) * .55 : b.kind === 'blocks' ? Math.abs(Math.sin(b.rz * 2)) * .08 : 0;
      b.o.position.set(b.x, b.y + tilt, ZD); b.o.rotation.z = b.rz;
    }
    // Sound going down through the floor
    if (wave) { wave.t += dt; waves.forEach((m, i) => { const t = wave.t * 1.900 - i * .2, reach = .5 + wave.l * 2.300; m.visible = t > 0 && t < 1 && i < 1 + wave.l * 3.300; m.position.x = wave.x; m.scale.set(lerp(.2, reach, ease(clamp(t))), lerp(.2, Math.min(reach, 2.700), ease(clamp(t))), 1); m.material.opacity = (1 - t) * clamp(.35 + wave.l * .7); }); if (wave.t > 1) wave = null; }
    if (pending && time > pending.at) { nb.mood = pending.mood; nb.at = time; nb.knocks = 0; pending = null; on.mood(nb.mood); }
    const since = time - nb.at; if (nb.mood === 'up' && since > 6.500 || nb.mood === 'peek' && since > 4) nb.mood = 'sleep';
    const k = 1 - Math.exp(-dt * 9), isUp = nb.mood === 'up'; nb.sit = lerp(nb.sit, isUp ? 1 : 0, isUp ? k : k * .4); nb.lift = lerp(nb.lift, nb.mood === 'peek' ? 1 : 0, k); nb.light = lerp(nb.light, isUp ? 1 : 0, k * .8); nb.anger = lerp(nb.anger, isUp && since > .35 ? 1 : 0, k * .8);
    let bang = 0; if (isUp && since > .95 && since < 2.700) { const p = (since - .95) / .5; bang = Math.max(0, Math.sin(p * Math.PI * 2 - Math.PI / 2)); const n = Math.floor(p + .5); if (n > nb.knocks && n < 4) { nb.knocks = n; on.knock(); shake = Math.max(shake, .35); for (const b of items[st.item]) if (b.hit && b.vy === 0) { b.vy = 1.100; } } }
    const breath = still ? 0 : Math.sin(time * 1.900) * .02 * (1 - nb.sit); hill.scale.set(1 + breath * 2, 1, 1 + breath * 2); blanket.position.y = .78 + breath * .4;
    me.rotation.z = lerp(Math.PI / 2 - .06, .04, nb.sit) - nb.lift * .22; me.position.y = 1 + breath * .5; me.position.x = lerp(-.35, -.2, nb.sit); head.rotation.z = -.12 * (1 - nb.sit); head.rotation.x = -nb.anger * .28;
    const awake = nb.sit > .25 || nb.lift > .3; shut.visible = !awake; open.visible = awake; lids[0].scale.y = nb.sit > .25 ? 1 : .28; lids[1].scale.y = 1; brows.forEach((b, i) => { b.visible = awake; b.rotation.z = (i ? 1 : -1) * lerp(-.1, .42, nb.sit); b.position.y = lerp(.145, .125, nb.sit); }); mouth.scale.set(.5 + nb.anger * .9, .25 + nb.anger * (.7 + bang * .5), .6);
    const a = nb.anger; stick.position.set(lerp(2.250, .5, a), lerp(.15, 1.330 + bang * .17, a), lerp(-2.900, -1.150, a)); stick.rotation.z = lerp(-.09, .03, a); 
    arms.forEach((g, i) => { g.visible = nb.sit > .4; const sx = me.position.x + (i ? .27 : -.27), sy = 1.500, sz = -1.560, hx = lerp(sx + .1, stick.position.x, a), hy = lerp(1.050, stick.position.y + (i ? .3 : -.02), a), hz = lerp(-1.250, -1.120, a), d = new T.Vector3(hx - sx, hy - sy, hz - sz), L = d.length(); g.position.set(sx, sy, sz); g.a.scale.y = L; g.a.position.y = L / 2; g.h.position.y = L; g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); });
    shade.emissiveIntensity = nb.light * 1.500; glow.intensity = nb.light * 17; dim.intensity = 1.25 + nb.light * .5;
    zs.forEach((m, i) => { const t = still ? .25 + i * .25 : (time * .28 + i / 3) % 1; m.visible = !awake && nb.mood === 'sleep'; m.position.set(-1.150 + t * .75 + Math.sin(t * 7) * .06, LOW + 1.450 + t * 1.050, -.6); m.scale.setScalar(.45 + t * .8); m.material.opacity = Math.sin(t * Math.PI); });
    shake *= Math.exp(-dt * 4.500); if (shake < .004) shake = 0; for (const s of shaky) s.g.rotation.z = Math.sin(time * 34 + s.g.position.x) * .035 * s.amp * shake;
  }

  // Framing: the downstairs floor sits just above the result line, the drop sits just under the title.
  function size() {
    const hero = canvas.parentElement.parentElement, q = s => hero.querySelector(s).getBoundingClientRect(), W = hero.clientWidth, H = Math.round(hero.clientHeight - q('.panel').height), t0 = hero.getBoundingClientRect().top, wide = W > 860;
    const top = (wide ? q('header').bottom : q('.intro').bottom) - t0 + 4, bottom = q('.say').top - t0 + (wide ? 34 : -4), u = Math.max(7.6 / (bottom - top), 6.5 / W, wide ? 6.15 / (bottom - (q('.intro').bottom - t0)) : 0), mid = wide ? .66 : .5;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, H, false); canvas.style.height = H + 'px';   // stop at the controls: Chrome can blank part of a canvas that is covered
    cam.left = -W * mid * u; cam.right = W * (1 - mid) * u; const yb = LOW * C - .03; cam.bottom = yb - (H - bottom) * u; cam.top = cam.bottom + H * u; cam.updateProjectionMatrix(); cam.u = u; chair.visible = W >= 1400; dirty = true;
  }
  function draw() { gl.clear(); gl.render(up, cam); gl.render(down, cam); }
  for (const k in floors) floors[k].set(show[k]); matLayer.set(0); hold(); step(0); size(); new ResizeObserver(size).observe(canvas.parentElement.parentElement); new ResizeObserver(size).observe(canvas.parentElement.parentElement.querySelector('.panel'));

  let seen = true, last = 0; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(canvas);
  function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (!seen || api.paused) return; if (still) { if (dirty) { dirty = false; draw(); } return; } for (let i = 0, n = Math.max(1, Math.round(dt * 120)); i < n; i++) step(dt / n); draw(); }
  const settle = () => { if (still) { for (let i = 0; i < 330; i++) step(1 / 120); nb.sit = nb.light = nb.mood === 'up' ? 1 : 0; dirty = true; } };
  canvas.addEventListener('click', e => { const r = canvas.getBoundingClientRect(), lim = Math.min(2, cam.right - .8); st.x = clamp(cam.left + (e.clientX - r.left) * cam.u, Math.max(-2, cam.left + .8), lim); on.tap(); on.go(); drop(); settle(); });
  const api = { st, mood, step, draw, paused: false,
    drop(item) { if (item) { if (item !== st.item) st.x = 0; st.item = item; } queued = -1; drop(); settle(); },
    floor(f) { if (f !== st.floor) { st.floor = f; if (!still) show[f] = Math.min(show[f], .02); } hold(); queued = f === 'bare' ? .45 : 1; settle(); },
    mat(v) { st.mat = v; hold(); queued = .8; settle(); } };
  requestAnimationFrame(loop);
  return api;
}
