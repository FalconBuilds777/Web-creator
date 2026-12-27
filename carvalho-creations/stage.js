// A row of pieces on one counter. The camera slides to the chosen one.
import * as T from './lib/three.min.js';
import { PIECES } from './pieces.js';
import { redraw } from './art.js';

const GAP = 3.35, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function stage(box, canvas, on) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.outputColorSpace = T.SRGBColorSpace; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.02;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60);

  // Studio light: a pink room with white softboxes, for the reflections.
  const room = new T.Scene(), wallColour = c => new T.MeshBasicMaterial({ color: c, side: T.BackSide });
  room.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), wallColour('#fff1f6')));
  for (const [x, y, z, w, h, k] of [[-9, 7, 7, 7, 9, 4.5], [10, 4, 5, 3, 10, 3.2], [0, 14, 0, 12, 12, 3], [0, -12, 0, 30, 30, .55], [2, 2, -14, 12, 5, 1.6]]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(k, k, k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  }
  scene.environment = new T.PMREMGenerator(gl).fromScene(room, .03).texture; scene.environmentIntensity = .9;
  const sun = new T.DirectionalLight('#fffaf4', 1.7); sun.position.set(-4, 7, 8); scene.add(sun);

  const s = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), sg = s.getContext('2d'), gr = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(122,14,66,.62)'); gr.addColorStop(.45, 'rgba(122,14,66,.28)'); gr.addColorStop(1, 'rgba(122,14,66,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 256, 256);
  const shadowMap = new T.CanvasTexture(s); shadowMap.colorSpace = T.SRGBColorSpace;

  const items = PIECES.map((p, i) => {
    const it = p.make(), hold = new T.Group(); hold.position.x = i * GAP; hold.add(it.g); scene.add(hold);
    const sh = new T.Mesh(new T.PlaneGeometry(3, 1.1), new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(i * GAP, .005, 0); scene.add(sh);
    return Object.assign(it, { hold, sh, k: 0, yaw: 0, vy: 0, pop: 1, vp: 0, base: it.g.position.y });
  });

  let now = 0, x = 0, vx = 0, dirty = true, others = 0, pen = false, running = true, seen = true, W = 0, H = 0, asked = 1, last = 0, reveal = Infinity;
  const size = () => {
    W = box.clientWidth; H = box.clientHeight; gl.setPixelRatio(Math.min(devicePixelRatio, 2)); gl.setSize(W, H, false);
    frame(W / H); asked = 2;
  };
  const frame = a => {
    cam.aspect = a; const tall = 3.35 / 2 / Math.tan(cam.fov * Math.PI / 360), wide = 3.1 / 2 / Math.tan(cam.fov * Math.PI / 360) / a;
    cam.z = Math.max(tall, wide); cam.updateProjectionMatrix();
  };
  const place = at => { cam.position.set(at, 2.0, cam.z); cam.lookAt(at, 1.27, 0); };

  function step(t) {
    requestAnimationFrame(step); if (!running || !seen || document.hidden) return;
    const dt = Math.min(.033, (t - last) / 1000 || .016); last = t;
    if (reveal < 1e5) { reveal += dt * 120; redraw(reveal); dirty = true; if (reveal > 260) { reveal = Infinity; redraw(); on.shown && on.shown(); } }
    if (dirty) { items[now].paint(items[now].k); dirty = false; others = 1; asked = 2; }
    else if (others && !pointer.drawing) { const i = others - 1; if (i !== now) items[i].paint(items[i].k); others = others === items.length ? 0 : others + 1; asked = 2; }
    const to = now * GAP; vx += ((to - x) * 95 - vx * 17) * dt; x += vx * dt; if (still) x = to;
    items.forEach((it, i) => {
      const sway = still || pen ? 0 : Math.sin(t / 1500 + i * 1.7) * .16;
      if (!pointer.turning || i !== now) { it.vy += ((sway - it.yaw) * 26 - it.vy * 5) * dt; it.yaw += it.vy * dt; }
      it.vp += ((1 - it.pop) * 240 - it.vp * 13) * dt; it.pop += it.vp * dt;
      it.g.rotation.y = it.yaw; it.g.rotation.x = it.lean || 0; if (it.swing) it.g.rotation.z = still || pen ? 0 : Math.sin(t / 1100) * .05 - vx * .025;
      it.g.scale.setScalar(it.pop); it.g.position.y = it.base + (it.pop - 1) * .6;
    });
    if (!still || asked > 0) { place(x); gl.render(scene, cam); asked--; }
  }

  const ray = new T.Raycaster(), v = new T.Vector2(), pointer = { drawing: false, turning: false };
  const cast = (e, list) => { const r = canvas.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v, cam); return ray.intersectObjects(list, true)[0]; };
  const spot = e => { const h = cast(e, [items[now].target]); if (!h || !h.uv) return; const b = items[now].box; let u = h.uv.x, w = 1 - h.uv.y; if (b) { u = (u - b[0]) / b[2]; w = (w - b[1]) / b[2]; } return u < 0 || u > 1 || w < 0 || w > 1 ? null : [u * 1024, w * 1024]; };
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return; pointer.x0 = pointer.x = e.clientX; pointer.y0 = e.clientY; pointer.t = performance.now(); pointer.moved = 0;
    if (pen) { const p = spot(e); if (p) { pointer.drawing = true; canvas.setPointerCapture(e.pointerId); on.penDown(p); } return; }
    pointer.turning = true; items[now].vy = 0; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (pointer.drawing) { for (const q of (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e])) { const p = spot(q); p ? on.penMove(p) : on.penUp(true); } return; }
    if (!pointer.turning) return; const d = e.clientX - pointer.x; pointer.x = e.clientX; pointer.moved += Math.abs(d); items[now].yaw += d * .011; items[now].vy = d * .5; asked = 2;
  });
  const up = e => {
    if (pointer.drawing) { pointer.drawing = false; on.penUp(); return; }
    if (!pointer.turning) return; pointer.turning = false; const it = items[now]; it.yaw -= Math.round(it.yaw / 6.283) * 6.283;
    if (e.type === 'pointerup' && pointer.moved < 7 && performance.now() - pointer.t < 400) { const i = items.findIndex(q => { const h = cast(e, [q.hold]); return !!h; }); if (i >= 0) i === now ? on.tap() : on.pick(i); }
  };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  new IntersectionObserver(l => { seen = l[0].isIntersecting; }).observe(box); new ResizeObserver(size).observe(box); size();

  const api = {
    items, go(i) { now = i; items[i].pop = .9; asked = 90; }, dirty() { dirty = true; }, set pen(b) { pen = b; asked = 90; if (b) items[now].vy = 0; },
    tint() { const it = items[now]; it.k = (it.k + 1) % it.colours.length; it.pop = .92; it.vp = 0; dirty = true; asked = 60; },
    colours: () => items[now].colours.length, reveal() { if (still) { on.shown && on.shown(); return; } reveal = 0; },
    picture(w = 1200, h = 900) {
      // Render the chosen piece alone, facing the viewer, then put the stage back in the same tick.
      items[now].paint(items[now].k);
      const it = items[now], keep = [it.g.rotation.y, it.g.rotation.z, it.g.scale.x], out = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = out.getContext('2d');
      items.forEach(q => { q.hold.visible = q.sh.visible = q === it; }); it.g.rotation.y = -.16; it.g.rotation.z = 0; it.g.scale.setScalar(1);
      gl.setPixelRatio(1); gl.setSize(w, h, false); frame(w / h); place(now * GAP); gl.render(scene, cam);
      g.fillStyle = '#ff9fc6'; g.fillRect(0, 0, w, h); g.drawImage(canvas, 0, 0);
      items.forEach(q => { q.hold.visible = q.sh.visible = true; }); it.g.rotation.y = keep[0]; it.g.rotation.z = keep[1]; it.g.scale.setScalar(keep[2]); size(); place(x); gl.render(scene, cam); return out;
    },
    test: { stop() { running = false; }, render(i) { now = i; x = i * GAP; items.forEach(q => q.paint(q.k)); size(); place(x); gl.render(scene, cam); } },
  };
  requestAnimationFrame(step); return api;
}
