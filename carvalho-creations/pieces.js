// The five pieces, built from plain geometry. Each has paint(), called when the design changes.
import * as T from './lib/three.min.js';
import { S, wear } from './art.js';

const canvas = (w = S, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const texture = (c, colour = true) => { const t = new T.CanvasTexture(c); if (colour) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const flat = (geo, w, h, cx = 0, cy = 0) => { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - cx) / w + .5, (p.getY(i) - cy) / h + .5); return geo; };
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const dark = c => ['#520b2d', '#1f56d8', '#e5203f', '#137a55'].includes(c);

function pin() {
  const g = new T.Group(), c = canvas(), map = texture(c), x = c.getContext('2d');
  const R = 2.35, a = Math.asin(1 / R), dome = new T.SphereGeometry(R, 72, 28, 0, Math.PI * 2, 0, a);
  dome.rotateX(Math.PI / 2); dome.translate(0, 0, -R * Math.cos(a)); flat(dome, 2, 2);
  const front = new T.Mesh(dome, new T.MeshPhysicalMaterial({ map, roughness: .38, clearcoat: 1, clearcoatRoughness: .06 }));
  const metal = new T.MeshStandardMaterial({ color: '#d9dbe2', metalness: 1, roughness: .25 });
  const edge = new T.MeshPhysicalMaterial({ roughness: .38, clearcoat: 1, clearcoatRoughness: .06 });
  const side = new T.Mesh(new T.LatheGeometry([[.97, -.12], [1.02, -.08], [1.022, -.03], [1, 0]].map(p => new T.Vector2(...p)), 72), edge); side.rotation.x = Math.PI / 2;
  const back = new T.Mesh(new T.CylinderGeometry(.97, .97, .02, 60), metal); back.rotation.x = Math.PI / 2; back.position.z = -.12;
  const clasp = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.6, .1, -.14], [-.5, .12, -.22], [.5, .12, -.22], [.62, .05, -.17], [.5, 0, -.15], [-.5, .02, -.15]].map(p => new T.Vector3(...p))), 60, .022, 8), metal);
  g.add(front, side, back, clasp); g.position.y = 1.08;
  const colours = ['#ffffff', '#ffd23f', '#8fd3ff', '#e5203f', '#520b2d'];
  return { g, target: front, colours, lean: -.12, paint(k) { x.fillStyle = colours[k]; x.fillRect(0, 0, S, S); wear(x, dark(colours[k]) ? 'slate' : 'colour', 'full'); map.needsUpdate = true; edge.color.set(colours[k]); } };
}

function shirt() {
  // The shirt is a height map: thick in the middle, closing to nothing at its outline.
  const g = new T.Group(), M = 512, N = 150, W = 2.9;
  const outline = (x, neck) => {
    x.beginPath(); x.moveTo(196, 62); x.quadraticCurveTo(256, neck, 316, 62);
    x.lineTo(366, 80); x.quadraticCurveTo(396, 94, 414, 124); x.lineTo(482, 232); x.quadraticCurveTo(452, 262, 412, 270); x.lineTo(376, 214);
    x.quadraticCurveTo(372, 340, 380, 474); x.quadraticCurveTo(256, 492, 132, 474); x.quadraticCurveTo(140, 340, 136, 214); x.lineTo(100, 270); x.quadraticCurveTo(60, 262, 30, 232); x.lineTo(98, 124); x.quadraticCurveTo(116, 94, 146, 80); x.closePath();
  };
  const c = canvas(), map = texture(c), x = c.getContext('2d'), group = [];
  const mat = [];
  for (const [neck, dir] of [[142, 1], [84, -1]]) {
    const m = canvas(M), q = m.getContext('2d'); q.fillStyle = '#fff'; outline(q, neck); q.fill();
    const d = q.getImageData(0, 0, M, M).data; let h = new Float32Array(M * M); for (let i = 0; i < h.length; i++) h[i] = d[i * 4 + 3] / 255;
    for (let pass = 0; pass < 3; pass++) for (const [s, t] of [[1, M], [M, 1]]) {
      const o = new Float32Array(M * M), r = 9;
      for (let j = 0; j < M; j++) { let sum = 0; for (let i = -r; i < M; i++) { if (i + r < M) sum += h[(i + r) * s + j * t]; if (i - r - 1 >= 0) sum -= h[(i - r - 1) * s + j * t]; if (i >= 0) o[i * s + j * t] = sum / (2 * r + 1); } }
      h = o;
    }
    const geo = new T.PlaneGeometry(W, W, N, N), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / W + .5, v = .5 - p.getY(i) / W, X = Math.min(M - 1, u * M | 0), Y = Math.min(M - 1, v * M | 0);
      const e = Math.max(0, h[Y * M + X] * 2 - .92), puff = Math.pow(Math.min(1, e), .55) * .17;
      const s = u - .5, low = Math.max(0, v - .45), side = Math.min(1, Math.abs(s) * 5);
      const fold = Math.sin(s * 34 + v * 5) * low * .055 + Math.sin((v * 26 - Math.abs(s) * 38)) * .02 * side * Math.exp(-Math.pow((v - .47) * 6, 2));
      p.setZ(i, dir * (puff + fold * Math.min(1, e * 2)));
    }
    geo.computeVertexNormals(); if (dir < 0) { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); }
    const k = canvas(), kg = k.getContext('2d'); kg.fillStyle = '#000'; kg.fillRect(0, 0, S, S); kg.scale(2, 2); kg.fillStyle = '#fff'; outline(kg, neck); kg.fill();
    const material = new T.MeshStandardMaterial({ roughness: .92, side: T.DoubleSide, alphaMap: texture(k, false), alphaTest: .5, map: dir > 0 ? map : null, envMapIntensity: .75 });
    mat.push(material); const mesh = new T.Mesh(geo, material); group.push(mesh); g.add(mesh);
  }
  const at = (X, Y, z) => new T.Vector3((X / M - .5) * W, (.5 - Y / M) * W, z), rib = new T.MeshStandardMaterial({ roughness: .95 });
  const collar = (neck, z) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return at(u * u * 196 + 2 * u * t * 256 + t * t * 316, u * u * 62 + 2 * u * t * neck + t * t * 62, z * Math.sin(t * Math.PI)); })), 40, .032, 8), rib);
  g.add(collar(142, .07), collar(84, -.05));
  const wood = new T.MeshStandardMaterial({ color: '#c98a4b', roughness: .5 }), steel = new T.MeshStandardMaterial({ color: '#dfe1e8', metalness: 1, roughness: .2 });
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([at(150, 98, 0), at(210, 66, 0), at(256, 54, 0), at(302, 66, 0), at(362, 98, 0)]), 40, .045, 10), wood));
  g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([at(256, 54, 0), at(256, 34, 0), at(268, 24, 0), at(276, 8, 0), at(262, -8, 0), at(244, -2, 0), at(241, 8, 0)]), 40, .018, 8), steel));
  g.position.y = 1.32; const colours = ['#ffffff', '#ffd23f', '#520b2d', '#1f56d8', '#e5203f'];
  return { g, target: group[0], colours, box: [.31, .30, .38], paint(k) {
    x.globalCompositeOperation = 'copy'; x.fillStyle = colours[k]; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'source-over';
    x.save(); x.translate(.31 * S, .30 * S); x.scale(.38, .38); wear(x, dark(colours[k]) ? 'slate' : 'colour'); x.restore();
    map.needsUpdate = true; mat[1].color.set(colours[k]); rib.color.set(colours[k]);
  } };
}

function glass() {
  const g = new T.Group(), r = y => .6 + y * .07, c = canvas(), x = c.getContext('2d'), map = texture(c);
  const clear = new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: .2, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false });
  const wall = new T.Mesh(new T.LatheGeometry([[0, 0], [r(0) - .03, 0], [r(0), .04], [r(2), 1.98], [r(2) - .025, 2.01], [r(2) - .055, 1.98], [r(.2) - .06, .2], [0, .16]].map(p => new T.Vector2(...p)), 72), clear); wall.renderOrder = 3;
  const drink = new T.MeshPhysicalMaterial({ roughness: .12, transparent: true, opacity: .93, envMapIntensity: .8 });
  const body = new T.Mesh(new T.LatheGeometry([[0, .2], [r(.2) - .075, .2], [r(1.6) - .065, 1.6], [0, 1.6]].map(p => new T.Vector2(...p)), 64), drink); body.renderOrder = 1;
  g.add(body, wall);
  const ice = new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .1, transparent: true, opacity: .72 });
  for (const [X, Y, Z, a] of [[-.22, 1.6, .12, .4], [.2, 1.63, -.12, 1.1]]) { const i = new T.Mesh(new T.BoxGeometry(.32, .3, .32), ice); i.position.set(X, Y, Z); i.rotation.set(a, a * 2, .3); i.renderOrder = 2; g.add(i); }
  const s = canvas(64), sg = s.getContext('2d'); sg.fillStyle = '#fff'; sg.fillRect(0, 0, 64, 64); sg.fillStyle = '#e5203f'; for (let i = -64; i < 128; i += 32) { sg.beginPath(); sg.moveTo(i, 0); sg.lineTo(i + 16, 0); sg.lineTo(i + 80, 64); sg.lineTo(i + 64, 64); sg.fill(); }
  const st = texture(s); st.wrapS = st.wrapT = 1000; st.repeat.set(2, 9); const straw = new T.Mesh(new T.CylinderGeometry(.055, .055, 1.9, 16), new T.MeshStandardMaterial({ map: st, roughness: .4 })); straw.position.set(.3, 1.85, -.12); straw.rotation.z = -.2; g.add(straw);
  const arc = 1.95, etch = new T.Mesh(new T.CylinderGeometry(r(1.6) + .006, r(.36) + .006, 1.24, 48, 1, true, -arc / 2, arc), new T.MeshStandardMaterial({ map, transparent: true, roughness: .8, color: '#ffffff', emissive: '#ffffff', emissiveIntensity: .25, emissiveMap: map, depthWrite: false })); etch.position.y = .98; etch.renderOrder = 4; g.add(etch);
  const colours = ['#d3164a', '#1f7fd1', '#0d8a63', '#e8590c', '#5b1a7a'];
  return { g, target: etch, colours, paint(k) { x.clearRect(0, 0, S, S); wear(x, 'white'); map.needsUpdate = true; drink.color.set(colours[k]); } };
}

function pendant() {
  const g = new T.Group(), c = canvas(), x = c.getContext('2d'), map = texture(c);
  const mat = new T.MeshPhysicalMaterial({ map, metalness: .55, roughness: .34, clearcoat: .6, clearcoatRoughness: .15 }), plain = new T.MeshStandardMaterial({ metalness: 1, roughness: .2 });
  const face = flat(new T.CylinderGeometry(.9, .9, .02, 72).rotateX(Math.PI / 2), 1.8, 1.8), disc = new T.Mesh(face, mat); disc.position.z = .05;
  const body = new T.Mesh(new T.LatheGeometry([[0, -.06], [.93, -.06], [.97, -.02], [.97, .05], [.94, .09], [.9, .085], [.89, .05]].map(p => new T.Vector2(...p)), 80), plain); body.rotation.x = Math.PI / 2;
  const loop = new T.Mesh(new T.TorusGeometry(.11, .035, 12, 30), plain); loop.position.y = 1.05;
  const bail = new T.Mesh(new T.TorusGeometry(.12, .035, 12, 30), plain); bail.position.y = 1.23; bail.rotation.y = Math.PI / 2;
  g.add(body, disc, loop, bail);
  const n = 56, links = new T.InstancedMesh(new T.TorusGeometry(.062, .019, 8, 18), plain, n * 2), o = new T.Object3D();
  for (const s of [0, 1]) for (let i = 0; i < n; i++) { const t = i * .088, d = s ? 1 : -1; o.position.set(d * (.03 + t * .42), 1.3 + t * .9, 0); o.rotation.set(0, 0, 0); o.rotateZ(-d * .437); if (i % 2) o.rotateY(1.4); o.scale.set(.82, 1.12, 1); o.updateMatrix(); links.setMatrixAt(s * n + i, o.matrix); }
  g.add(links); g.position.y = 1.12; const colours = ['#f6c667', '#e4e7ee', '#f2ab93'];
  return { g, target: disc, colours, swing: true, paint(k) { x.fillStyle = colours[k]; x.fillRect(0, 0, S, S);
    // Brushed metal: a soft sheen across the face and fine circular lines.
    const sheen = x.createLinearGradient(0, 0, S, S); [[0, .05], [.3, .5], [.45, .1], [.7, .38], [1, 0]].forEach(([t, a]) => sheen.addColorStop(t, `rgba(255,255,255,${a})`)); x.fillStyle = sheen; x.fillRect(0, 0, S, S);
    x.lineWidth = 1; for (let r = 6; r < 520; r += 5) { x.strokeStyle = `rgba(80,30,0,${.03 + (r % 7) * .008})`; x.beginPath(); x.arc(512, 512, r, 0, 7); x.stroke(); }
    wear(x, 'dark', true); map.needsUpdate = true; plain.color.set(colours[k]); } };
}

export function stone(w, h, seed = 7, base = 66, band = 1) {
  // Layered slate: long soft bands, pits and a few pale scratches.
  const c = canvas(w, h), g = c.getContext('2d'), R = mulberry(seed); g.fillStyle = `rgb(${base},${base + 4},${base + 14})`; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 420; i++) { const l = R() > .5 ? 255 : 0; g.fillStyle = `rgba(${l},${l},${l},${(.012 + R() * .025) * band})`; g.beginPath(); g.ellipse(R() * w, R() * h, w * (.04 + R() * .3), h * (.01 + R() * .05), -.25 + R() * .3, 0, 7); g.fill(); }
  for (let i = 0; i < 9000; i++) { const l = R() > .55 ? 255 : 0; g.fillStyle = `rgba(${l},${l},${l},${R() * .11})`; g.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 1.6); }
  return c;
}

function slate() {
  const g = new T.Group(), c = canvas(), x = c.getContext('2d'), map = texture(c), rock = stone(S, S), R = mulberry(4), pts = [];
  const H = 1.02; for (const [ax, ay, dx, dy] of [[-H, -H, 1, 0], [H, -H, 0, 1], [H, H, -1, 0], [-H, H, 0, -1]]) for (let i = 0; i < 26; i++) { const t = i / 26 * 2 * H, j = i ? (R() - .5) * (R() > .75 ? .04 : .012) + Math.sin(i * .7 + ax * 2) * .008 : -.02; pts.push(new T.Vector2(ax + dx * t - dy * -j, ay + dy * t + dx * -j)); }
  const geo = flat(new T.ExtrudeGeometry(new T.Shape(pts), { depth: .1, bevelThickness: .035, bevelSize: .03, bevelSegments: 2, steps: 1 }), 2.1, 2.1);
  const mat = new T.MeshStandardMaterial({ map, bumpMap: texture(rock, false), bumpScale: 2.2, roughness: .72 }), mesh = new T.Mesh(geo, mat); g.add(mesh);
  const feet = new T.MeshStandardMaterial({ color: '#2a1520', roughness: .5 });
  for (const s of [-.6, .6]) { const f = new T.Mesh(new T.ExtrudeGeometry(new T.Shape([[-.35, 0], [.42, 0], [.42, .16], [.3, .16], [.27, .07], [.1, .07], [-.1, .75], [-.2, .75]].map(p => new T.Vector2(...p))), { depth: .07, bevelSize: .01, bevelThickness: .01, bevelSegments: 1 }), feet); f.rotation.y = -Math.PI / 2; f.position.set(s, -1.13, .02); g.add(f); }
  mesh.rotation.x = -.13; mesh.position.z = .06; g.position.y = 1.13;
  return { g, target: mesh, colours: ['#444'], paint() { x.drawImage(rock, 0, 0); wear(x, 'slate'); map.needsUpdate = true; } };
}

export const PIECES = [
  { id: 'shirt', tab: 'Shirt', say: 'a shirt', many: 'shirts', make: shirt, icon: '<path d="M10 5 4 8.500l2.500 5L9 12.500V23h10V12.500l2.500 1L24 8.500 18 5c-1 3-7 3-8 0z"/>' },
  { id: 'pin', tab: 'Pin', say: 'a button pin', many: 'button pins', make: pin, icon: '<circle cx="14" cy="14" r="10"/><path d="M9 11c1-2 3-3.500 5-3.500"/>' },
  { id: 'glass', tab: 'Glass', say: 'a glass', many: 'glasses', make: glass, icon: '<path d="M7 6h14l-1.800 18H8.800zM7.600 12h12.800M16 12l3-9"/>' },
  { id: 'pendant', tab: 'Jewelry', say: 'a pendant', many: 'pendants', make: pendant, icon: '<circle cx="14" cy="18" r="6.500"/><path d="M5 3l9 8.500L23 3"/>' },
  { id: 'slate', tab: 'Slate', say: 'a photo slate', many: 'photo slates', make: slate, icon: '<path d="M5 5h18v15H5zM8 24l2-4M20 24l-2-4M5 16l5-4 4 3 3-2 6 4"/>' },
];
