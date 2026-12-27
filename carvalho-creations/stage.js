// The preview: one still piece, redrawn only when the design changes.
import * as T from './lib/three.min.js';
import { PIECES } from './pieces.js';

export function studio(canvas) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60), room = new T.Scene();
  // White room with softboxes, for the reflections.
  room.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: '#fff1f6', side: T.BackSide })));
  for (const [x, y, z, w, h, k] of [[-9, 7, 7, 7, 9, 4.5], [10, 4, 5, 3, 10, 3.2], [0, 14, 0, 12, 12, 3], [0, -12, 0, 30, 30, .55], [2, 2, -14, 12, 5, 1.6]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  }
  scene.environment = new T.PMREMGenerator(gl).fromScene(room, .03).texture; scene.environmentIntensity = .9;
  const sun = new T.DirectionalLight('#fffaf4', 1.7); sun.position.set(-4, 7, 8); scene.add(sun);
  const s = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), g = s.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(122,14,66,.62)'); r.addColorStop(.45, 'rgba(122,14,66,.28)'); r.addColorStop(1, 'rgba(122,14,66,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const map = new T.CanvasTexture(s); map.colorSpace = T.SRGBColorSpace;
  const shadow = () => { const m = new T.Mesh(new T.PlaneGeometry(3, 1.1), new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .005; return m; };
  const frame = a => { const f = 2 * Math.tan(cam.fov * Math.PI / 360); cam.aspect = a; cam.position.set(0, 2, Math.max(3.35 / f, 3.1 / f / a)); cam.lookAt(0, 1.27, 0); cam.updateProjectionMatrix(); };
  return { gl, scene, cam, shadow, frame };
}

export function preview(box, canvas, on) {
  const { gl, scene, cam, shadow, frame } = studio(canvas), made = {}; let now = null, drawing = false, pen = false, queued = false;
  scene.add(shadow());
  const draw = () => { queued = false; if (!now) return; now.paint(now.k); gl.render(scene, cam); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(w, h, false); frame(w / h); draw(); };
  const ray = new T.Raycaster(), v = new T.Vector2();
  // Where on the design a touch lands, or null if it misses the printable area.
  const spot = e => {
    const r = canvas.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v, cam);
    const h = ray.intersectObject(now.target)[0]; if (!h?.uv) return null; const b = now.box || [0, 0, 1], x = (h.uv.x - b[0]) / b[2], y = (1 - h.uv.y - b[1]) / b[2];
    return x < 0 || x > 1 || y < 0 || y > 1 ? null : [x * 1024, y * 1024];
  };
  canvas.addEventListener('pointerdown', e => { const p = pen && !e.button && spot(e); if (!p) return; drawing = true; canvas.setPointerCapture(e.pointerId); on.down(p); });
  canvas.addEventListener('pointermove', e => { if (!drawing) return; const l = e.getCoalescedEvents?.() || []; for (const q of l.length ? l : [e]) { const p = spot(q); p ? on.move(p) : on.up(); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drawing = false; on.up(); });
  new ResizeObserver(size).observe(box); size();
  return {
    show(id) { if (now) now.g.visible = false; if (!made[id]) { made[id] = Object.assign(PIECES[id](), { k: 0 }); made[id].g.rotation.x = made[id].lean || 0; scene.add(made[id].g); } now = made[id]; now.g.visible = true; ask(); },
    ask, set pen(b) { pen = b; }, colours: () => now.colours, get colour() { return now.k; }, set colour(k) { now.k = k; ask(); },
    picture(w = 1600, h = 1200) {
      const out = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = out.getContext('2d');
      now.paint(now.k); gl.setPixelRatio(1); gl.setSize(w, h, false); frame(w / h); gl.render(scene, cam); g.fillStyle = '#ffd3e4'; g.fillRect(0, 0, w, h); g.drawImage(canvas, 0, 0); size(); return out;
    },
  };
}
