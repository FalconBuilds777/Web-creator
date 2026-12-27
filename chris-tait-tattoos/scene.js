// The two places a drawing can go: a forearm, or a frame on a wall. Drawn to scale.
(() => {
  const TONES = [['#f3cdb3', '#c98d6e'], ['#dfa980', '#ab6f48'], ['#bd8155', '#83502e'], ['#8d5836', '#573018'], ['#5b3724', '#321a10']];
  const W = 400, H = 520;
  const arm = c => { c.beginPath(); c.moveTo(108, -10); c.bezierCurveTo(98, 100, 122, 220, 148, 338); c.bezierCurveTo(148, 376, 128, 398, 112, 426); c.bezierCurveTo(98, 452, 86, 480, 84, 506); c.bezierCurveTo(84, 526, 106, 528, 112, 510); c.bezierCurveTo(118, 492, 128, 476, 142, 466); c.lineTo(146, 540); c.lineTo(278, 540); c.bezierCurveTo(284, 470, 282, 420, 270, 392); c.bezierCurveTo(260, 370, 256, 356, 257, 338); c.bezierCurveTo(286, 220, 304, 100, 292, -10); c.closePath(); };

  function skin(c, art, inches, tone) {
    const [base, dark] = TONES[tone];
    c.fillStyle = '#7d5fe0'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#9379ea'; c.beginPath(); c.arc(300, 150, 215, 0, 7); c.fill();
    c.save(); c.shadowColor = '#2a125866'; c.shadowBlur = 30; c.shadowOffsetX = 14; c.fillStyle = base; arm(c); c.fill(); c.restore();
    c.save(); arm(c); c.clip();
    const g = c.createLinearGradient(100, 0, 300, 24);
    g.addColorStop(0, dark); g.addColorStop(.24, base); g.addColorStop(.62, base); g.addColorStop(1, dark);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.globalAlpha = .28; const l = c.createRadialGradient(178, 150, 5, 178, 150, 130); l.addColorStop(0, '#fff'); l.addColorStop(1, '#fff0'); c.fillStyle = l; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    // Wrap the drawing around the arm one thin column at a time.
    const px = 44, w = inches * px, h = w * art.height / art.width, R = 128, cx = 199, cy = 196, k = 3;
    const half = R * Math.sin(w / 2 / R), wrap = Ink.mk(Math.ceil(half * 2 * k), Math.ceil((h + 16) * k)), o = wrap.getContext('2d');
    o.imageSmoothingQuality = 'high';
    const small = Ink.mk(Math.ceil(w * k), Math.ceil(h * k)), q = small.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(art, 0, 0, small.width, small.height);
    for (let i = 0; i < wrap.width; i++) {
      const x = i / k - half, sx = Math.asin(Math.max(-1, x / R)) * R * k + small.width / 2;
      o.drawImage(small, Math.max(0, Math.min(small.width - 1, Math.floor(sx))), 0, 1, small.height, i, (1 - Math.cos(x / R)) * 14 * k, 1, small.height);
    }
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = .93;
    c.drawImage(wrap, cx - half, cy - h / 2, wrap.width / k, wrap.height / k);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = .45;
    c.strokeStyle = dark; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(142, 466); c.quadraticCurveTo(150, 448, 152, 430);
    for (const [x, y] of [[176, 496], [210, 490], [244, 497]]) { c.moveTo(x, y); c.lineTo(x + 1, 530); } c.stroke(); c.globalAlpha = 1;
    c.restore();
    // sleeve
    c.fillStyle = '#c9e27a'; c.beginPath(); c.moveTo(84, -10); c.lineTo(82, 48); c.quadraticCurveTo(200, 78, 320, 46); c.lineTo(316, -10); c.fill();
    c.fillStyle = '#a9c653'; c.beginPath(); c.moveTo(82, 30); c.quadraticCurveTo(200, 60, 320, 28); c.lineTo(320, 46); c.quadraticCurveTo(200, 78, 82, 48); c.fill();
    // watch
    c.lineCap = 'round'; c.strokeStyle = '#ff7a59'; c.lineWidth = 26; c.beginPath(); c.moveTo(154, 354); c.quadraticCurveTo(202, 370, 252, 354); c.stroke();
    c.fillStyle = '#2a1258'; c.beginPath(); c.arc(203, 360, 31, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(203, 360, 25, 0, 7); c.fill();
    c.strokeStyle = '#2a1258'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(203, 360); c.lineTo(203, 343); c.moveTo(203, 360); c.lineTo(214, 366); c.stroke();
  }

  function wall(c, art, inches) {
    c.fillStyle = '#ffb38f'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffc7ab'; c.beginPath(); c.moveTo(0, 0); c.lineTo(190, 0); c.lineTo(400, 330); c.lineTo(400, 520); c.lineTo(280, 520); c.lineTo(0, 90); c.fill();
    const px = 11.8, w = inches[0] * px, h = inches[1] * px, m = 9, x = 178 - w / 2, y = 222 - h / 2;
    c.save(); c.shadowColor = '#7a2a3a80'; c.shadowBlur = 18; c.shadowOffsetY = 9; c.shadowOffsetX = 5; c.fillStyle = '#2a1258'; c.fillRect(x - m, y - m, w + 2 * m, h + 2 * m); c.restore();
    c.fillStyle = '#fffdf6'; c.fillRect(x, y, w, h);
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const s = Math.min(w * .84 / art.width, h * .8 / art.height);
    c.drawImage(art, x + (w - art.width * s) / 2, y + (h - art.height * s) / 2, art.width * s, art.height * s); c.restore();
    // hook and leash
    c.strokeStyle = '#6a2be0'; c.lineWidth = 7; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(350, 118); c.bezierCurveTo(318, 200, 330, 300, 344, 312); c.bezierCurveTo(362, 318, 376, 200, 352, 118); c.stroke();
    c.beginPath(); c.moveTo(351, 120); c.bezierCurveTo(362, 200, 354, 270, 366, 344); c.stroke();
    c.strokeStyle = '#2a1258'; c.lineWidth = 4; c.beginPath(); c.arc(367, 354, 7, 0, 7); c.stroke();
    c.fillStyle = '#2a1258'; c.beginPath(); c.arc(351, 114, 9, 0, 7); c.fill();
    c.translate(0, 30);
    // shelf, mug, books
    c.fillStyle = '#7a2a3a33'; c.fillRect(24, 424, 300, 14);
    c.fillStyle = '#fff'; c.fillRect(20, 410, 300, 15); c.fillStyle = '#e9d9ff'; c.fillRect(20, 421, 300, 4);
    c.strokeStyle = '#1f9e8f'; c.lineWidth = 7; c.beginPath(); c.arc(107, 387, 11, -1.4, 1.4); c.stroke();
    c.fillStyle = '#1f9e8f'; c.beginPath(); c.roundRect(62, 365, 44, 45, [3, 3, 10, 10]); c.fill();
    [['#6a2be0', 108], ['#c9e27a', 92], ['#ff7a59', 100]].forEach(([k, b], i) => { c.fillStyle = k; c.beginPath(); c.roundRect(196 + (i % 2) * 7, 396 - i * 14, b, 14, 2); c.fill(); });
    c.translate(0, -30);
  }
  window.Scene = { W, H, TONES, skin, wall };
})();
