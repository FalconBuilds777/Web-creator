// Everything that stands on the lawn. Forward is +z, up is +y.
import * as T from './lib/three.min.js';

const mats = {};
export const mat = (color, rough = .5, metal = 0) => mats[color + rough + metal] ??= new T.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
const RED = '#f2442b', BLUE = '#2463e0', DARK = '#22282b', STEEL = '#c3ccd0', CREAM = '#fff4dc', TYRE = '#2a2d2e';

const box = (w, h, d, r, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.RoundedBoxGeometry(w, h, d, 4, r), m); o.position.set(x, y, z); return o; };
const cyl = (r, h, m, x = 0, y = 0, z = 0, r2 = r) => { const o = new T.Mesh(new T.CylinderGeometry(r, r2, h, 24), m); o.position.set(x, y, z); return o; };
const tube = (pts, r, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal'), 40, r, 10), m);
const shadows = g => { g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); return g; };

function wheel(r, w, hub, x, y, z) {
  const g = new T.Group(), spin = new T.Group();
  const tyre = new T.Mesh(new T.TorusGeometry(r - w * .36, w * .42, 12, 32), mat(TYRE, .9));
  tyre.rotation.y = Math.PI / 2; tyre.scale.z = 1.25; spin.add(tyre);
  const h = cyl(r * .62, w * .7, mat(hub, .45)); h.rotation.z = Math.PI / 2; spin.add(h);
  const cap = cyl(r * .2, w * .95, mat(DARK, .5)); cap.rotation.z = Math.PI / 2; spin.add(cap);
  const n = Math.round(r * 90);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, l = box(w * .9, .022, .03, .008, mat(TYRE, .9), 0, Math.cos(a) * (r + .005), Math.sin(a) * (r + .005)); l.rotation.x = a; l.rotation.y = i % 2 ? .4 : -.4; spin.add(l); }
  g.add(spin); g.position.set(x, y, z); g.spin = spin; g.r = r; return g;
}

export function tractor() {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const red = mat(RED, .32), dark = mat(DARK, .55);
  // hood, narrowing to the nose
  const s = new T.Shape(); s.moveTo(-.2, 0); s.lineTo(.2, 0); s.lineTo(.2, .16); s.quadraticCurveTo(.2, .27, .08, .27); s.lineTo(-.08, .27); s.quadraticCurveTo(-.2, .27, -.2, .16);
  const hg = new T.ExtrudeGeometry(s, { depth: .6, bevelEnabled: true, bevelSize: .025, bevelThickness: .05, bevelSegments: 4, steps: 8, curveSegments: 10 });
  const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const k = p.getZ(i) / .6; p.setX(i, p.getX(i) * (1 - .2 * k)); if (p.getY(i) > .05) p.setY(i, p.getY(i) - .07 * k * k); } hg.computeVertexNormals();
  const hood = new T.Mesh(hg, red); hood.position.set(0, .27, .1); body.add(hood);
  body.add(box(.1, .012, .5, .005, mat(CREAM, .5), 0, .563, .3));
  body.children.at(-1).rotation.x = .075;
  body.add(box(.24, .13, .05, .02, dark, 0, .36, .74));
  for (const x of [-.095, .095]) { const l = cyl(.032, .03, mat('#fff7c9', .2), x, .45, .765); l.rotation.x = Math.PI / 2; body.add(l); }
  body.add(box(.34, .1, 1.1, .03, dark, 0, .24, .1));
  body.add(box(.74, .04, .3, .015, dark, 0, .235, -.06));
  // deck
  body.add(box(.78, .1, .5, .05, red, 0, .13, .1));
  const chute = box(.16, .06, .26, .02, dark, .43, .13, .1); chute.rotation.z = -.35; body.add(chute);
  // fenders and seat
  for (const x of [-.31, .31]) body.add(box(.2, .06, .5, .03, red, x, .5, -.42));
  body.add(box(.5, .2, .46, .05, red, 0, .4, -.42));
  body.add(box(.32, .09, .3, .04, mat(CREAM, .6), 0, .55, -.37));
  const back = box(.32, .3, .09, .04, mat(CREAM, .6), 0, .68, -.55); back.rotation.x = -.18; body.add(back);
  const col = cyl(.02, .26, dark, 0, .62, .03); col.rotation.x = -.5; body.add(col);
  const sw = new T.Mesh(new T.TorusGeometry(.115, .018, 10, 32), dark); sw.position.set(0, .735, -.035); sw.rotation.x = Math.PI / 2 - .5; body.add(sw);
  const spoke = box(.21, .016, .024, .006, dark, 0, .735, -.035); spoke.rotation.x = -.5; body.add(spoke);
  const pipe = cyl(.022, .1, mat(STEEL, .3, .6), .16, .57, .42); body.add(pipe);
  g.wheels = [wheel(.24, .19, CREAM, -.36, .24, -.42), wheel(.24, .19, CREAM, .36, .24, -.42), wheel(.155, .13, CREAM, -.29, .155, .55), wheel(.155, .13, CREAM, .29, .155, .55)];
  g.steer = g.wheels.slice(2); g.wheels.forEach(w => g.add(w));
  g.body = body; g.deck = .43; g.speed = 4.2; g.turn = 4.6; g.radius = .52;
  return shadows(g);
}

export function mower() {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const blue = mat(BLUE, .35), dark = mat(DARK, .55);
  body.add(box(.54, .12, .56, .055, blue, 0, .15, .08));
  body.add(box(.4, .06, .42, .03, blue, 0, .225, .08));
  body.add(cyl(.145, .12, dark, 0, .3, .1));
  body.add(cyl(.125, .05, mat(CREAM, .4), 0, .385, .1, .145));
  body.add(cyl(.03, .04, dark, 0, .425, .1));
  body.add(box(.1, .09, .14, .025, mat(RED, .4), .13, .3, -.03));
  const bag = box(.36, .24, .32, .08, mat('#3c4447', .95), 0, .27, -.32); bag.rotation.x = .25; body.add(bag);
  body.add(tube([[-.2, .16, -.12], [-.2, .42, -.5], [-.2, .68, -.86], [-.15, .74, -.93], [.15, .74, -.93], [.2, .68, -.86], [.2, .42, -.5], [.2, .16, -.12]], .017, mat(STEEL, .35, .5)));
  const grip = cyl(.027, .28, dark, 0, .74, -.935); grip.rotation.z = Math.PI / 2; body.add(grip);
  g.wheels = [[-.29, -.13], [.29, -.13], [-.29, .3], [.29, .3]].map(([x, z]) => wheel(.105, .085, CREAM, x, .105, z));
  g.wheels.forEach(w => g.add(w)); g.steer = [];
  g.body = body; g.deck = .31; g.speed = 3.7; g.turn = 8; g.radius = .36;
  return shadows(g);
}

export function saw() {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const red = mat(RED, .35), dark = mat(DARK, .55);
  body.add(box(.22, .24, .4, .06, red, 0, 0, 0));
  body.add(box(.24, .12, .22, .04, dark, 0, .06, -.02));
  body.add(box(.1, .1, .1, .03, mat(CREAM, .5), .1, -.02, .1));
  body.add(tube([[0, .06, -.16], [0, .1, -.36], [0, 0, -.44], [0, -.1, -.34], [0, -.09, -.17]], .034, dark));
  body.add(tube([[-.13, -.02, .1], [-.14, .2, .1], [-.06, .26, .08], [.06, .26, .08], [.14, .2, .1], [.13, -.02, .1]], .024, dark));
  const guard = box(.26, .15, .03, .012, dark, 0, .23, .22); guard.rotation.x = .3; body.add(guard);
  const b = new T.Shape(); b.moveTo(0, -.065); b.lineTo(.72, -.055); b.absarc(.72, 0, .055, -Math.PI / 2, Math.PI / 2); b.lineTo(0, .065);
  const bar = new T.Mesh(new T.ExtrudeGeometry(b, { depth: .016, bevelEnabled: false, curveSegments: 12 }), mat(STEEL, .3, .5));
  bar.rotation.y = -Math.PI / 2; bar.position.set(.06, -.02, .19); body.add(bar);
  g.teeth = [];
  for (let i = 0; i < 34; i++) { const t = box(.03, .022, .034, .006, dark); body.add(t); g.teeth.push(t); }
  g.run = k => g.teeth.forEach((t, i) => {
    let u = ((i / 34 + k) % 1 + 1) % 1; const L = .74;
    if (u < .46) t.position.set(.052, .055, .19 + u / .46 * L);
    else if (u < .5) { const a = (u - .46) / .04 * Math.PI; t.position.set(.052, -.02 + Math.cos(a) * .072, .93 + Math.sin(a) * .06); }
    else if (u < .96) t.position.set(.052, -.092, .19 + (1 - (u - .5) / .46) * L);
    else t.position.set(.052, 0, .16);
  });
  g.run(0); g.body = body; return shadows(g);
}

export function bag() {
  const g = new T.Group(), paper = mat('#f3cf8c', .9);
  g.add(box(.44, .6, .24, .06, paper));
  g.add(box(.46, .05, .1, .02, mat('#d9a95a', .9), 0, .32, 0));
  g.add(box(.36, .3, .02, .01, mat('#fffaf0', .8), 0, -.02, .118));
  for (const [x, r, h] of [[-.07, .45, .17], [0, 0, .24], [.07, -.45, .17]]) { const b = cyl(.004, h, mat('#3f9428', .8), x, -.1 + h / 2, .135, .02); b.rotation.z = r; g.add(b); }
  return shadows(g);
}

// Flowers are three instanced parts that share one set of matrices.
export function flowerParts() {
  const stem = new T.CylinderGeometry(.012, .016, .62, 6); stem.translate(0, .31, 0);
  const leaf = (s, y) => { const l = new T.SphereGeometry(.09, 10, 6); l.scale(.42, .1, 1); l.rotateX(-.6); l.translate(0, y, .08 * s); if (s < 0) l.rotateX(0); return l; };
  const l1 = leaf(1, .24), l2 = leaf(1, .34); l2.rotateY(2.6);
  const petals = [];
  for (let k = 0; k < 9; k++) { const p = new T.SphereGeometry(.1, 10, 7); p.scale(.48, .16, 1); p.translate(0, 0, .12); p.rotateX(-.22); p.rotateY(k / 9 * 6.283); p.translate(0, .63, 0); petals.push(p); }
  const mid = new T.SphereGeometry(.062, 14, 10); mid.scale(1, .6, 1); mid.translate(0, .65, 0);
  return [T.mergeGeometries([stem, l1, l2]), T.mergeGeometries(petals), mid];
}

export function shrubGeometry(rand) {
  const parts = [], lobes = [[0, .42, 0, .44], [.26, .34, .12, .32], [-.27, .32, .08, .32], [.05, .3, .29, .3], [-.06, .34, -.27, .32], [.08, .62, -.04, .26]];
  const quad = new T.BufferGeometry();
  quad.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .5, .16, .45, -.5, .16, .45, 0, 0, 1], 3));
  quad.setIndex([0, 1, 3, 0, 3, 2]);
  const pos = [], col = [], nor = [], idx = [], m = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), n = new T.Vector3(), up = new T.Vector3(0, 0, 1), c = new T.Color();
  for (const [x, y, z, r] of lobes) for (let i = 0; i < 230 * r / .35; i++) {
    n.set(rand() * 2 - 1, rand() * 1.6 - .5, rand() * 2 - 1).normalize();
    const px = x + n.x * r * (.86 + rand() * .16), py = Math.max(.03, y + n.y * r * (.86 + rand() * .16)), pz = z + n.z * r * (.86 + rand() * .16);
    v.set(n.x + rand() - .5, n.y + rand() * .8 - .1, n.z + rand() - .5).normalize();
    q.setFromUnitVectors(up, v); m.compose(new T.Vector3(px, py, pz), q, new T.Vector3(.09, .09, .11 + rand() * .06));
    const b = pos.length / 3; c.setHSL(.29 + rand() * .06 - py * .04, .62, .12 + py * .2 + rand() * .07);
    for (const p of [[0, 0, 0], [.5, .16, .45], [-.5, .16, .45], [0, 0, 1]]) { v.set(...p).applyMatrix4(m); pos.push(v.x, v.y, v.z); nor.push(n.x, n.y + .35, n.z); col.push(c.r, c.g, c.b); }
    idx.push(b, b + 1, b + 3, b, b + 3, b + 2);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  const core = new T.SphereGeometry(.4, 16, 12); core.scale(1.15, .95, 1.05); core.translate(0, .38, 0); core.deleteAttribute('uv');
  core.setAttribute('color', new T.Float32BufferAttribute(new Array(core.attributes.position.count).fill([.012, .06, .012]).flat(), 3));
  return T.mergeGeometries([g, core]);
}

function canvasTexture(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
let bark, rings;
export function logPiece(len, r) {
  bark ??= new T.MeshStandardMaterial({ roughness: .95, map: canvasTexture(256, 256, (x, w, h) => {
    x.fillStyle = '#86583a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { x.fillStyle = ['#5d3822', '#9d6c49', '#6f452b', '#b07d57'][i % 4]; x.globalAlpha = .55; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 4, 12 + Math.random() * 40); }
  }) });
  rings ??= new T.MeshStandardMaterial({ roughness: .8, map: canvasTexture(256, 256, (x, w) => {
    x.fillStyle = '#6b4128'; x.fillRect(0, 0, w, w); x.fillStyle = '#f6cf93'; x.beginPath(); x.arc(128, 128, 116, 0, 7); x.fill();
    for (let i = 1; i < 11; i++) { x.strokeStyle = i % 3 ? '#e0a865' : '#c98a4a'; x.lineWidth = 2.6; x.beginPath(); for (let a = 0; a <= 6.4; a += .2) x.lineTo(128 + Math.cos(a) * (i * 10.6 + Math.sin(a * 3 + i) * 1.6) - 6 * (1 - i / 11), 128 + Math.sin(a) * (i * 10.4 + Math.cos(a * 2) * 2)); x.stroke(); }
    x.strokeStyle = '#a9672f'; x.lineWidth = 2; x.beginPath(); x.moveTo(122, 128); x.lineTo(196, 90); x.stroke();
  }) });
  const o = new T.Mesh(new T.CylinderGeometry(r, r, len, 40, 1), [bark, rings, rings]);
  o.rotation.z = Math.PI / 2; const g = new T.Group(); g.add(o); return shadows(g);
}
