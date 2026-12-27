// Turns a photo into pen strokes that follow the fur. Everything runs in the browser.
(() => {
  const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  function blur(src, w, h, r) {
    const tmp = new Float32Array(src.length), out = new Float32Array(src.length), n = 2 * r + 1;
    for (let y = 0; y < h; y++) {
      let s = 0; const o = y * w;
      for (let i = -r; i <= r; i++) s += src[o + Math.min(w - 1, Math.max(0, i))];
      for (let x = 0; x < w; x++) { tmp[o + x] = s / n; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let i = -r; i <= r; i++) s += tmp[Math.min(h - 1, Math.max(0, i)) * w + x];
      for (let y = 0; y < h; y++) { out[y * w + x] = s / n; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; }
    }
    return out;
  }

  // Small repeatable random, so the same photo always gives the same drawing.
  function rng(a) { return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function strokes(photo) {
    const w = photo.width, h = photo.height, k = Math.max(w, h) / 860, N = w * h;
    const px = photo.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    let L = new Float32Array(N); const A = new Float32Array(N);
    let sum = 0, n = 0;
    for (let i = 0; i < N; i++) {
      A[i] = px[i * 4 + 3] / 255;
      L[i] = (px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11) / 255;
      if (A[i] > .5) { sum += L[i]; n++; }
    }
    const mean = sum / (n || 1);
    for (let i = 0; i < N; i++) L[i] = L[i] * A[i] + mean * (1 - A[i]);
    const fine = blur(L, w, h, 1), wide = blur(blur(L, w, h, Math.round(26 * k)), w, h, Math.round(26 * k));
    const near = blur(L, w, h, Math.max(2, Math.round(7 * k)));
    const T = new Float32Array(N), hist = new Uint32Array(256);
    for (let i = 0; i < N; i++) { T[i] = Math.min(1, Math.max(0, fine[i] + (fine[i] - wide[i]) * .5 + (L[i] - near[i]) * .8)); if (A[i] > .5) hist[T[i] * 255 | 0]++; }
    let lo = 0, hi = 255, c = 0; while (c < n * .02) c += hist[lo++]; c = 0; while (c < n * .02) c += hist[hi--];
    for (let i = 0; i < N; i++) T[i] = Math.min(1, Math.max(0, (T[i] - lo / 255) / Math.max(.08, (hi - lo) / 255)));
    let xx = new Float32Array(N), yy = new Float32Array(N), xy = new Float32Array(N);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x, gx = fine[i + 1] - fine[i - 1], gy = fine[i + w] - fine[i - w];
      xx[i] = gx * gx; yy[i] = gy * gy; xy[i] = gx * gy;
    }
    const r = Math.max(2, Math.round(3 * k)); xx = blur(xx, w, h, r); yy = blur(yy, w, h, r); xy = blur(xy, w, h, r);
    const at = (F, x, y) => F[Math.min(h - 1, Math.max(0, y | 0)) * w + Math.min(w - 1, Math.max(0, x | 0))];
    const dir = (x, y) => .5 * Math.atan2(2 * at(xy, x, y), at(xx, x, y) - at(yy, x, y)) + Math.PI / 2;
    const rand = rng(7), out = [];
    // [spacing, draw where darker than, length, width]; the last pass is the white pencil.
    const passes = [[6.6, .30, 15, 1.15], [5.4, .48, 13, 1.45], [4.4, .64, 11, 1.9], [3.8, .80, 9, 2.5], [6.2, -.76, 13, 1.3]];
    for (const [sp, th, len, wd] of passes) {
      const s = sp * k, white = th < 0;
      for (let gy = 0; gy < h; gy += s) for (let gx = 0; gx < w; gx += s) {
        let x = gx + rand() * s, y = gy + rand() * s;
        if (at(A, x, y) < .45) continue;
        const t = at(T, x, y), d = 1 - t, j = (rand() - .5) * .1;
        if (white ? t + j < -th : d + j < th) continue;
        const steps = 5, l = len * k * (.65 + rand() * .7) / steps, pts = [];
        let a = dir(x, y) + (rand() - .5) * .16, px0 = x, py0 = y;
        for (let q = 0; q < steps / 2; q++) { px0 -= Math.cos(a) * l; py0 -= Math.sin(a) * l; }
        let ox = px0, oy = py0;
        for (let q = 0; q <= steps; q++) {
          pts.push(ox, oy);
          let b = dir(ox, oy); while (b - a > Math.PI / 2) b -= Math.PI; while (a - b > Math.PI / 2) b += Math.PI;
          a += (b - a) * .45; ox += Math.cos(a) * l; oy += Math.sin(a) * l;
        }
        out.push({ x, y, p: pts, w: wd * k * (white ? .8 + rand() * .4 : .55 + d * .7), white });
      }
    }
    // Glints: eyes, wet noses, single bright hairs.
    for (let y = 2; y < h; y += 2.4 * k) for (let x = 2; x < w; x += 2.4 * k) {
      if (at(A, x, y) < .9 || at(fine, x, y) - at(near, x, y) < .085 || at(near, x, y) > .5) continue;
      const a = dir(x, y), l = 2.6 * k, cx = Math.cos(a) * l, cy = Math.sin(a) * l;
      out.push({ x, y, p: [x - cx, y - cy, x, y, x + cx, y + cy], w: 2.1 * k, white: true });
    }
    return out;
  }

  // One tapered stroke.
  function draw(c, s) {
    const p = s.p, n = p.length / 2, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = p[b * 2] - p[a * 2], dy = p[b * 2 + 1] - p[a * 2 + 1], m = Math.hypot(dx, dy) || 1;
      const t = Math.sin(Math.PI * (i / (n - 1) * .86 + .1)) * s.w / 2;
      L.push(p[i * 2] - dy / m * t, p[i * 2 + 1] + dx / m * t); R.push(p[i * 2] + dy / m * t, p[i * 2 + 1] - dx / m * t);
    }
    c.moveTo(L[0], L[1]);
    for (let i = 1; i < n; i++) c.lineTo(L[i * 2], L[i * 2 + 1]);
    for (let i = n - 1; i >= 0; i--) c.lineTo(R[i * 2], R[i * 2 + 1]);
    c.closePath();
  }
  function paint(ctx, list, ink, white) {
    for (const w of [false, true]) {
      const col = w ? white : ink; if (!col) continue;
      ctx.fillStyle = col; ctx.beginPath(); let n = 0;
      for (const s of list) if (s.white === w) { draw(ctx, s); if (++n % 24 === 0) { ctx.fill(); ctx.beginPath(); } }
      ctx.fill();
    }
  }
  function full(set, ink, white) { const c = mk(set.w, set.h); paint(c.getContext('2d'), set.list, ink, white); return c; }
  function silhouette(photo, col) {
    const c = mk(photo.width, photo.height), x = c.getContext('2d');
    x.drawImage(photo, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c;
  }
  function make(photo) { return { photo, w: photo.width, h: photo.height, list: strokes(photo) }; }
  window.Ink = { mk, make, paint, full, silhouette, blur };
})();
