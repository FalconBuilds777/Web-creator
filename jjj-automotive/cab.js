/* The driver's view: prairie road, dashboard, gauges and a steering wheel you can turn. */
const TAU = Math.PI * 2, INK = '#0c3326';
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export function makeCab({ canvas, box, gauges, lamps, calm, hour }) {
  const c = canvas.getContext('2d'), still = document.createElement('canvas'), s = still.getContext('2d');
  let W, H, D, G, hz, phone;
  const st = { v: 80, want: 80, temp: .45, wantT: .45, volt: .62, wantV: .62, dist: 0, steer: 0, hand: 0, side: 0, wantSide: 0, id: null, t: 0, shake: 0, sweep: calm ? 9 : 0, dim: 0 };
  const steam = [];
  const trees = Array.from({ length: 46 }, (_, i) => ({ z: i * 5.2 + rnd() * 3, x: (rnd() < .5 ? -1 : 1) * (15 + rnd() * 34), h: 3 + rnd() * 4 }));
  const RUN = 46 * 5.2;

  function layout() {
    const b = box.getBoundingClientRect(), g = gauges.getBoundingClientRect(), l = lamps.getBoundingClientRect();
    W = b.width; H = b.height; D = Math.min(devicePixelRatio || 1, 2); phone = innerWidth <= 860;
    for (const k of [canvas, still]) { k.width = W * D; k.height = H * D; }
    const hw = g.width / 2, cx = g.left - b.left + hw, top = g.top - b.top, R = hw * (phone ? 1.42 : 1.3);
    G = { cx, hw, top: top - (phone ? 14 : 22), gh: g.height, gy: top, bot: l.bottom - b.top, R, w: phone ? 17 : 25 };
    G.cy = G.top + R; G.rim = R + (phone ? 21 : 32);
    G.dash = G.top + (phone ? 28 : 84);
    hz = phone ? G.top - 96 : Math.min(G.top - 78, H * .5);
    dash(); draw();
  }

  /* ---------- gauges ---------- */
  const A0 = Math.PI * .75, A1 = Math.PI * 2.25;
  function spots() {
    const r = Math.min(G.gh / 2 - 4, G.hw * .4), q = phone ? r * .66 : r * .66, y = G.gy + G.gh - q - 4;
    return { speed: [G.cx, G.gy + r + 2, r], temp: [G.cx - r - q - (phone ? 9 : 20), y, q], volt: [G.cx + r + q + (phone ? 9 : 20), y, q] };
  }
  function face(g, [x, y, r], kind) {
    let k = g.createLinearGradient(x, y - r, x, y + r);
    k.addColorStop(0, '#fffdf4'); k.addColorStop(.45, '#c9bd9c'); k.addColorStop(.55, '#6e6752'); k.addColorStop(1, '#efe5c8');
    g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = '#1b2a23'; g.beginPath(); g.arc(x, y, r * .945, 0, TAU); g.fill();
    k = g.createRadialGradient(x, y - r * .2, r * .1, x, y, r);
    k.addColorStop(0, '#fff8e4'); k.addColorStop(.75, '#fdebc3'); k.addColorStop(1, '#e6c98f');
    g.fillStyle = k; g.beginPath(); g.arc(x, y, r * .915, 0, TAU); g.fill();
    g.lineCap = 'butt'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.strokeStyle = INK;
    const n = kind === 'speed' ? 32 : 8;
    if (kind !== 'speed') {
      g.lineWidth = r * .1; g.strokeStyle = '#d8330f'; g.beginPath();
      kind === 'temp' ? g.arc(x, y, r * .8, lerp(A0, A1, .86), A1) : g.arc(x, y, r * .8, A0, lerp(A0, A1, .24)); g.stroke(); g.strokeStyle = INK;
    }
    for (let i = 0; i <= n; i++) {
      const a = lerp(A0, A1, i / n), big = i % 4 === 0;
      g.lineWidth = r * (big ? .035 : .015); g.beginPath();
      g.moveTo(x + Math.cos(a) * r * .86, y + Math.sin(a) * r * .86); g.lineTo(x + Math.cos(a) * r * (big ? .72 : .78), y + Math.sin(a) * r * (big ? .72 : .78)); g.stroke();
      if (big && kind === 'speed') { g.font = `800 ${r * .165}px Overpass`; g.fillText(i * 5, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55 + r * .02); }
    }
    g.font = `800 ${r * (kind === 'speed' ? .13 : .27)}px Overpass`;
    if (kind === 'speed') g.fillText('km/h', x, y + r * .66);
    else { const [a, b] = kind === 'temp' ? ['C', 'H'] : ['–', '+']; g.fillText(a, x - r * .36, y + r * .62); g.fillText(b, x + r * .36, y + r * .62); }
  }
  function needle([x, y, r], t) {
    const a = lerp(A0, A1, t);
    c.save(); c.translate(x, y + r * .035); c.rotate(a); c.fillStyle = '#0c33262e'; c.beginPath(); c.moveTo(-r * .2, -r * .05); c.lineTo(r * .78, 0); c.lineTo(-r * .2, r * .05); c.fill(); c.restore();
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#f2540f'; c.beginPath(); c.moveTo(-r * .2, -r * .045); c.lineTo(r * .8, -r * .008); c.lineTo(r * .8, r * .008); c.lineTo(-r * .2, r * .045); c.fill(); c.restore();
    const k = c.createRadialGradient(x - r * .04, y - r * .05, 0, x, y, r * .15); k.addColorStop(0, '#5d7267'); k.addColorStop(1, '#0b1f17');
    c.fillStyle = k; c.beginPath(); c.arc(x, y, r * .13, 0, TAU); c.fill();
  }

  /* ---------- everything on the dashboard that never moves ---------- */
  function dashTop(g, o = 0) {
    const y = G.dash + o;
    g.beginPath(); g.moveTo(-5, y + 16); g.quadraticCurveTo(W * .5, y - 16, W + 5, y + 22);
  }
  function hood(g, o) { // the arched cover over the gauges, same centre as the wheel
    const r = G.R + o, w = G.hw + o, a = Math.acos(clamp(w / r, 0, 1));
    g.beginPath(); g.moveTo(G.cx - w, H + 20); g.lineTo(G.cx - w, G.cy - Math.sin(a) * r);
    g.arc(G.cx, G.cy, r, Math.PI + a, -a); g.lineTo(G.cx + w, H + 20); g.closePath();
  }
  function dash() {
    s.setTransform(D, 0, 0, D, 0, 0); s.clearRect(0, 0, W, H);
    let k = s.createLinearGradient(0, G.dash - 10, 0, H);
    k.addColorStop(0, '#5f9c77'); k.addColorStop(.07, '#2f7355'); k.addColorStop(.3, '#1d5a44'); k.addColorStop(.62, '#134434'); k.addColorStop(1, '#0a2c21');
    dashTop(s); s.lineTo(W + 5, H + 5); s.lineTo(-5, H + 5); s.closePath(); s.fillStyle = k; s.fill();
    // padded roll and stitching
    s.save(); s.clip();
    const roll = G.dash + (H - G.dash) * .34;
    k = s.createLinearGradient(0, roll - 26, 0, roll + 18); k.addColorStop(0, '#0000'); k.addColorStop(.6, '#04140e73'); k.addColorStop(.62, '#7fc19a4d'); k.addColorStop(1, '#0000');
    s.fillStyle = k; s.fillRect(0, roll - 26, W, 44);
    s.strokeStyle = '#ffe3a8b0'; s.lineWidth = 2; s.setLineDash([9, 6]); s.lineCap = 'round'; dashTop(s, 20); s.stroke(); s.setLineDash([]);
    if (!phone) right(roll);
    // leather grain
    for (let i = 0; i < W * (H - G.dash) / 90; i++) { s.fillStyle = rnd() < .5 ? '#ffffff0a' : '#00000014'; s.fillRect(rnd() * W, G.dash + rnd() * (H - G.dash), 1.6, 1.2); }
    s.restore();
    // gauge cover
    const lip = phone ? 9 : 14;
    s.save(); s.shadowColor = '#03130dbb'; s.shadowBlur = 30 * D; s.shadowOffsetY = 8 * D;
    k = s.createLinearGradient(0, G.top - lip, 0, G.top + 130); k.addColorStop(0, '#8fc79e'); k.addColorStop(.09, '#3c8262'); k.addColorStop(1, '#174b39');
    hood(s, lip); s.fillStyle = k; s.fill(); s.restore();
    k = s.createLinearGradient(0, G.top, 0, H); k.addColorStop(0, '#020c08'); k.addColorStop(.3, '#0a2219'); k.addColorStop(1, '#0c2a1f');
    hood(s, 0); s.fillStyle = k; s.fill();
    const p = spots(); face(s, p.speed, 'speed'); face(s, p.temp, 'temp'); face(s, p.volt, 'volt');
  }
  function right(roll) { // passenger side: vents, a clock, the glovebox
    const x0 = G.cx + G.rim + 60, room = W - x0 - 40; if (room < 260) return;
    const y = roll + 30, h = Math.min(H - y - 26, 170), vw = Math.min(210, room * .3);
    const rr = (x, y, w, h, r) => { s.beginPath(); s.roundRect(x, y, w, h, r); };
    const vent = x => {
      rr(x - 4, y - 4, vw + 8, h * .8 + 8, 18); s.fillStyle = '#d9cda9'; s.fill();
      rr(x, y, vw, h * .8, 15); s.fillStyle = '#04140e'; s.fill(); s.save(); s.clip();
      const n = 6, sh = h * .8 / n;
      for (let i = 0; i < n; i++) { const g = s.createLinearGradient(0, y + i * sh, 0, y + i * sh + sh); g.addColorStop(0, '#3b8064'); g.addColorStop(.3, '#174b39'); g.addColorStop(.62, '#071d15'); g.addColorStop(1, '#030e0a'); s.fillStyle = g; s.fillRect(x, y + i * sh, vw, sh); }
      s.fillStyle = '#e4d8b4'; s.beginPath(); s.roundRect(x + vw / 2 - 5, y + h * .24, 10, h * .32, 5); s.fill(); s.restore();
    };
    vent(x0);
    const r = h * .42, X = x0 + vw + 34 + r, Y = y + h * .4;
    let k = s.createLinearGradient(0, Y - r, 0, Y + r); k.addColorStop(0, '#fffdf4'); k.addColorStop(.5, '#8d8468'); k.addColorStop(1, '#efe5c8');
    s.fillStyle = k; s.beginPath(); s.arc(X, Y, r, 0, TAU); s.fill();
    s.fillStyle = '#fdebc3'; s.beginPath(); s.arc(X, Y, r * .9, 0, TAU); s.fill();
    s.strokeStyle = INK; s.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 3 ? .78 : .7; s.lineWidth = i % 3 ? 2 : 4; s.beginPath(); s.moveTo(X + Math.cos(a) * r * .82, Y + Math.sin(a) * r * .82); s.lineTo(X + Math.cos(a) * r * q, Y + Math.sin(a) * r * q); s.stroke(); }
    G.clock = [X, Y, r];
    const gx = X + r + 34, gw = W - gx - 40;
    if (gw > 150) {
      rr(gx, y - 4, gw, h + 60, 18); s.fillStyle = '#0002'; s.fill(); s.strokeStyle = '#04140e8c'; s.lineWidth = 4; s.stroke(); rr(gx + 2, y - 1, gw - 4, h + 60, 16); s.strokeStyle = '#8fd0a52e'; s.lineWidth = 2; s.stroke();
      s.fillStyle = '#e4d8b4'; s.beginPath(); s.roundRect(gx + gw / 2 - 32, y + 16, 64, 15, 7.5); s.fill(); s.fillStyle = '#8d8468'; s.fillRect(gx + gw / 2 - 26, y + 23, 52, 3);
    }
  }

  /* ---------- outside ---------- */
  const F = () => Math.max(W * .42, 330), EYE = 1.5;
  function at(X, z) { // road space to screen; the road bends a little and follows the wheel
    const f = F(), bend = Math.sin(st.dist * .004) * .0016;
    return [G.cx + ((X - st.side) + bend * z * z) * f / z - st.steer * 190, hz + EYE * f / z, f / z];
  }
  function strip(x0, x1, z0, z1, col) {
    c.fillStyle = col; c.beginPath(); const n = 14;
    for (let i = 0; i <= n; i++) { const z = z0 * Math.pow(z1 / z0, i / n), p = at(x0, z); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
    for (let i = n; i >= 0; i--) { const z = z0 * Math.pow(z1 / z0, i / n), p = at(x1, z); c.lineTo(p[0], p[1]); } c.fill();
  }
  function world() {
    const pan = -st.steer * 190 + Math.sin(st.dist * .004) * -30;
    let k = c.createLinearGradient(0, 0, 0, hz); k.addColorStop(0, '#ffd27d'); k.addColorStop(.5, '#ffdf9f'); k.addColorStop(.82, '#ffc391'); k.addColorStop(1, '#ff9f7c');
    c.fillStyle = k; c.fillRect(0, 0, W, hz + 2);
    const sx = G.cx + pan * .6 - (phone ? W * .26 : W * .17), sy = hz - (phone ? 12 : 34), sr = phone ? 24 : 44;
    k = c.createRadialGradient(sx, sy, sr * .5, sx, sy, sr * 6); k.addColorStop(0, '#fffbe6'); k.addColorStop(.2, '#fff2bf99'); k.addColorStop(1, '#fff2bf00'); c.fillStyle = k; c.fillRect(0, 0, W, hz);
    c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
    // far tree line and a grain elevator
    const wave = (h, sp, col, o) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, hz + 2); for (let x = 0; x <= W + 8; x += 8) { const u = (x - pan * sp + o) * .013; c.lineTo(x, hz - h * (.55 + .28 * Math.sin(u) + .17 * Math.sin(u * 3.7) + .1 * Math.sin(u * 9.1))); } c.lineTo(W, hz + 2); c.fill(); };
    wave(phone ? 13 : 20, .8, '#f0a088', 90); 
    const ex = G.cx + pan + (phone ? W * .3 : W * .1), e = phone ? .5 : .95;
    c.fillStyle = '#a8584f'; c.beginPath(); c.moveTo(ex, hz + 2); c.lineTo(ex, hz - 62 * e); c.lineTo(ex + 8 * e, hz - 76 * e); c.lineTo(ex + 8 * e, hz - 96 * e); c.lineTo(ex + 18 * e, hz - 104 * e); c.lineTo(ex + 28 * e, hz - 96 * e); c.lineTo(ex + 28 * e, hz - 76 * e); c.lineTo(ex + 36 * e, hz - 62 * e); c.lineTo(ex + 36 * e, hz - 18 * e); c.lineTo(ex + 70 * e, hz - 18 * e); c.lineTo(ex + 70 * e, hz + 2); c.fill();
    c.fillStyle = '#ffd9a45c'; c.fillRect(ex, hz - 62 * e, 7 * e, 64 * e);
    wave(phone ? 8 : 10, 1, '#d98a78', 0);
    // snow
    k = c.createLinearGradient(0, hz, 0, G.dash + 30); k.addColorStop(0, '#ffdcc0'); k.addColorStop(.25, '#fff0de'); k.addColorStop(1, '#e9e6ee'); c.fillStyle = k; c.fillRect(0, hz, W, H - hz);
    const near = 2.2, far = 260;
    strip(-7.4, 9, near, far, '#dfd3dc'); strip(-5.6, 5.6 + 1.6, near, far, '#8b7d8e');
    strip(-3.3, -2.5, near, far, '#a294a2'); strip(.9 + .1, 1.8, near, far, '#a294a2');
    for (let z = 12 - st.dist % 12; z < 150; z += 12) if (z > near) strip(-2.02, -1.8, z, z + 5, '#ffd25e');
    // things beside the road
    const list = [];
    for (const t of trees) { const z = ((t.z - st.dist) % RUN + RUN) % RUN; if (z > 4 && (phone || t.x < 0 || z > 90)) list.push([z, t]); }
    for (let z = 34 - st.dist % 34; z < 240; z += 34) if (z > 4) list.push([z, null]);
    list.sort((a, b) => b[0] - a[0]);
    for (const [z, t] of list) {
      const q0 = at(0, z)[2], fade = clamp((RUN - z) / 60, 0, 1) * (phone ? clamp((105 - (t ? t.h : 7.5) * q0) / 40, 0, 1) : 1);
      if (t) {
        const [x, y, q] = at(t.x, z), h = t.h * q, w = h * .42; if (x < -w || x > W + w) continue;
        c.globalAlpha = fade; c.fillStyle = '#c8bccb'; c.beginPath(); c.ellipse(x + w * .5, y, w * 1.1, h * .05, 0, 0, TAU); c.fill();
        for (let i = 0; i < 4; i++) { const a = y - h * (.08 + i * .22), ww = w * (1 - i * .22); c.fillStyle = z > 60 ? '#4f7466' : '#235443'; c.beginPath(); c.moveTo(x - ww, a); c.lineTo(x, a - h * .36); c.lineTo(x + ww, a); c.fill(); c.fillStyle = '#fff6e8'; c.beginPath(); c.moveTo(x - ww * .62, a - h * .135); c.lineTo(x, a - h * .36); c.lineTo(x + ww * .3, a - h * .25); c.lineTo(x - ww * .1, a - h * .17); c.fill(); }
      } else {
        const [x, y, q] = at(-11, z), h = 7.5 * q; if (x < -60) continue;
        c.globalAlpha = fade; c.fillStyle = '#6d4a4c'; c.fillRect(x - q * .11, y - h, q * .22, h); c.fillRect(x - q * .95, y - h * .93, q * 1.9, q * .16);
        const n = at(-11, z + 34); c.strokeStyle = '#6d4a4c88'; c.lineWidth = 1.2;
        for (const o of [-.9, .9]) { c.beginPath(); c.moveTo(x + o * q, y - h * .93); c.quadraticCurveTo((x + n[0]) / 2, Math.min(y - h * .93, n[1] - 7 * n[2]) * .5 + (y - h * .93 + n[1] - 7 * n[2]) * .25 + q * .5, n[0] + o * n[2], n[1] - 7 * n[2]); c.stroke(); }
      }
      c.globalAlpha = 1;
    }
    // bonnet
    const bw = phone ? W * .92 : Math.min(W * .56, G.rim * 2.1), by = G.dash - (phone ? 30 : 40), bx = G.cx + (phone ? W * .05 : bw * .16), jy = st.shake * Math.sin(st.t * 61) * 1.6;
    k = c.createLinearGradient(0, by, 0, by + 90); k.addColorStop(0, '#fffdf2'); k.addColorStop(.25, '#ffe9c4'); k.addColorStop(1, '#c08f6d');
    c.fillStyle = k; c.beginPath(); c.moveTo(bx - bw * .62, H); c.lineTo(bx - bw * .56, by + 80 + jy); c.quadraticCurveTo(bx - bw * .4, by + jy, bx, by + jy); c.quadraticCurveTo(bx + bw * .4, by + jy, bx + bw * .56, by + 80 + jy); c.lineTo(bx + bw * .62, H); c.fill();
    for (const p of steam) { const r = p.r * (1 + p.a * 2.2), al = Math.sin(clamp(p.a / 1.8, 0, 1) * Math.PI) * .5; k = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); k.addColorStop(0, `rgba(255,255,255,${al})`); k.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = k; c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); }
    G.bonnet = [bx, by, bw];
  }

  function wheel() {
    const a = st.steer * 1.5 + (st.id === 'tire' && !calm ? Math.sin(st.t * 13) * .012 : 0), w = G.w, { cx, cy, rim: r } = G;
    c.save(); c.translate(cx, cy);
    c.lineCap = 'butt';
    c.strokeStyle = '#03130d55'; c.lineWidth = w; c.beginPath(); c.arc(0, w * .55, r, 0, TAU); c.stroke();
    for (const [q, col, o] of [[1, '#8a5f33', 0], [.84, '#c99a5c', .5], [.6, '#efd09a', 1.6], [.3, '#fff0cc', 3], [.1, '#fffdf3', 3.6]]) { c.strokeStyle = col; c.lineWidth = w * q; c.beginPath(); c.arc(0, 0, r + o * w / 25, 0, TAU); c.stroke(); }
    c.rotate(a);
    for (let i = 0; i < 90; i++) { const t = i / 90 * TAU; if (Math.abs(((t + Math.PI / 2 + Math.PI) % TAU) - Math.PI) < .13) continue; c.strokeStyle = '#7a502a4d'; c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(t) * (r - w * .5), Math.sin(t) * (r - w * .5)); c.lineTo(Math.cos(t) * (r + w * .2), Math.sin(t) * (r + w * .2)); c.stroke(); }
    c.strokeStyle = '#f2540f'; c.lineWidth = w * .96; c.beginPath(); c.arc(0, 0, r, -Math.PI / 2 - .05, -Math.PI / 2 + .05); c.stroke();
    c.strokeStyle = '#ffb98a99'; c.lineWidth = w * .2; c.beginPath(); c.arc(0, 0, r + w * .16, -Math.PI / 2 - .05, -Math.PI / 2 + .05); c.stroke();
    c.restore();
  }

  function draw() {
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H);
    world();
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(still, 0, 0); c.setTransform(D, 0, 0, D, 0, 0);
    const p = spots(), up = st.sweep < 1.3 ? Math.sin(clamp(st.sweep / 1.3, 0, 1) * Math.PI) : 0, j = st.shake * Math.sin(st.t * 47) * .006;
    needle(p.speed, clamp(lerp(st.v / 160, 1, up) + j, 0, 1)); needle(p.temp, lerp(st.temp, 1, up) + j); needle(p.volt, lerp(st.volt, 1, up) + j);
    if (st.dim > .01) { c.fillStyle = `rgba(4,16,11,${st.dim * (.42 + (calm ? 0 : .1 * Math.sin(st.t * 9) * Math.sin(st.t * 23)))})`; hood(c, 0); c.fill(); }
    if (G.clock && !phone) { const [x, y, r] = G.clock, h = hour(); c.strokeStyle = INK; c.lineCap = 'round'; for (const [a, l, w] of [[h / 12 * TAU, .46, 6], [h % 1 * TAU, .68, 4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l); c.stroke(); } c.fillStyle = '#f2540f'; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); }
    wheel();
  }

  /* ---------- time ---------- */
  function step(d) {
    const e = 1 - Math.exp(-d * 1.8), q = 1 - Math.exp(-d * 5);
    st.t += d; st.sweep += d;
    st.v = lerp(st.v, st.want, e); if (st.want === 0 && st.v < 1) st.v = 0;
    st.temp = lerp(st.temp, st.wantT, e); st.volt = lerp(st.volt, st.wantV, e);
    st.side = lerp(st.side, clamp(st.wantSide + st.hand * 3, -3, 4.4), 1 - Math.exp(-d * 1.4));
    st.dist += st.v / 3.6 * d;
    const drift = (st.wantSide - st.side) * .05;
    st.steer = lerp(st.steer, held ? st.hand : clamp(drift, -.3, .3), q);
    if (!held) st.hand = lerp(st.hand, 0, q);
    st.shake = lerp(st.shake, st.id === 'flash' || st.id === 'oil' ? (st.v > 4 ? 1 : 0) : 0, q);
    st.dim = lerp(st.dim, st.id === 'battery' ? 1 : 0, q);
    if (st.id === 'temp' && st.temp > .7 && steam.length < 46) steam.push({ x: G.bonnet[0] + (Math.random() - .5) * G.bonnet[2] * .7, y: G.bonnet[1] + 16, r: phone ? 11 : 20, a: 0, v: 26 + Math.random() * 30 });
    for (let i = steam.length; i--;) { const p = steam[i]; p.a += d; p.y -= p.v * d; p.x += Math.sin(st.t * 2 + i) * 9 * d + 7 * d; if (p.a > 1.8) steam.splice(i, 1); }
  }
  let last = 0, seen = true, held = false, from = 0, base = 0;
  function loop(now) {
    if (!seen || document.hidden) { last = 0; return; }
    const d = Math.min((now - (last || now)) / 1000, .05); last = now;
    step(d); draw(); requestAnimationFrame(loop);
  }
  const wake = () => { if (!calm && !last) requestAnimationFrame(loop); };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);

  canvas.addEventListener('pointerdown', e => { held = true; from = e.clientX; base = st.steer; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!held) return; st.hand = clamp(base + (e.clientX - from) / (G.hw * 2.2), -.6, .6); if (calm) { st.steer = st.hand; draw(); } });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { held = false; if (calm) { st.steer = st.hand = 0; draw(); } });

  new ResizeObserver(layout).observe(box);
  document.fonts.load('800 20px Overpass').then(layout);
  layout();

  return {
    mode(id) {
      const stop = ['oil', 'temp', 'brake'].includes(id);
      st.id = id; st.want = stop ? 0 : id === 'flash' ? 40 : id ? 60 : 80; st.wantSide = stop ? 3.6 : 0;
      st.wantT = id === 'temp' ? .97 : .45; st.wantV = id === 'battery' ? .14 : .62;
      if (id !== 'temp') steam.length = Math.min(steam.length, 12);
      if (calm) { for (let i = 0; i < 90; i++) step(.05); draw(); }
    },
  };
}
