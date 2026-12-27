// The floor pulled apart. Each layer lines up with its row in the list beside it.
import * as T from './lib/three.min.js';
import * as S from './surfaces.js';
import { tex, std, still } from './room.js';

export function layers(canvas, pick) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }), scene = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 60);
  gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
  const P = .62; cam.position.set(0, Math.sin(P) * 25, Math.cos(P) * 25); cam.lookAt(0, 0, 0);
  const sun = new T.DirectionalLight('#fff6e8', 2.600); sun.position.set(-7, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 11, bottom: -11, near: 1, far: 50 }); sun.shadow.radius = 6; sun.shadow.normalBias = .03; scene.add(sun, new T.HemisphereLight('#ffffff', '#6fc3a9', 1.700));
  const A = 3.500, D = 2.600, add = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const list = Array.from({ length: 5 }, () => { const g = new T.Group(); g.rotation.y = -.62; scene.add(g); return { g, out: 0 }; });
  for (let r = 0; r < 5; r++) for (let c = 0; c < 2; c++) { const l = (r % 2 ? [.62, .38] : [.36, .64])[c] * A, x = c ? A / 2 - l / 2 : -A / 2 + l / 2; const t = tex(S.plank(r * 2 + c + 1), l / 3, 1); add(list[0].g, l - .02, .12, D / 5 - .02, std('#fff', .5, { map: t }), x, 0, (r - 2) * D / 5); }
  { const m = std('#f4ead2', .35); add(list[1].g, A, .04, D, std('#e6d8b4', .5)); for (let i = 0; i < 30; i++) add(list[1].g, .045, .06, D, m, -A / 2 + (i + .5) * A / 30, .04); }
  add(list[2].g, A, .26, D, std('#fff', .95, { map: tex(S.mat(), 2, 1.500) }));
  add(list[3].g, A, .09, D, std('#fff', .8, { map: tex(S.slab(), 1.200, 1) }));
  { const e = std('#fff', .9, { map: tex(S.plyEdge(), 2, 1) }), t = std('#fff', .85, { map: tex(S.plywood(), 1, 1) }), o = add(list[4].g, A, .26, D, e); o.material = [e, e, t, t, e, e]; for (const x of [-1.250, 0, 1.250]) add(list[4].g, .2, .42, D, std('#d79a5b', .85), x, -.34); }
  let W = 1, H = 1, U = 1, sel = 0, run = false;
  function place(dt) { let busy = false; const s = Math.cos(P); list.forEach((l, i) => { const to = i === sel ? 1 : 0; l.out += (to - l.out) * (still ? 1 : Math.min(1, dt * 9)); if (Math.abs(to - l.out) > .002) busy = true; else l.out = to; l.g.position.set(-l.out * .34, (2 - i) * ((H - 140) * U / 5) / s, 0); l.g.position.y += l.out * .16; l.g.position.z = l.out * .5; l.g.scale.setScalar(1 + l.out * .09); }); return busy; }
  let last = 0; function frame(t) { const busy = place(Math.min(.05, (t - last) / 1000)); last = t; gl.render(scene, cam); if (busy) requestAnimationFrame(frame); else run = false; }
  const kick = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(frame); } };
  new ResizeObserver(() => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, H, false); const u = U = Math.max(5 / W, 9.6 / H); cam.left = -W * u / 2; cam.right = W * u / 2; cam.top = H * u / 2; cam.bottom = -cam.top; cam.updateProjectionMatrix(); kick(); }).observe(canvas);
  canvas.addEventListener('click', e => { const r = canvas.getBoundingClientRect(); pick(Math.min(4, Math.max(0, Math.floor((e.clientY - r.top - 70) / (r.height - 140) * 5)))); });
  return i => { sel = i; kick(); };
}
