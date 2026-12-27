// The visitor's design: words, pen strokes and a photo, drawn once and reused on every piece.
export const S = 1024;
export const art = { words: '', font: 'Script', ink: '#520b2d', strokes: [], photo: null, heading: '' };
const FONT = { Script: 'Oleo', Bold: 'Corben', Brush: 'Brush' };
const make = () => Object.assign(document.createElement('canvas'), { width: S, height: S });
const ink = make(), white = make(), dark = make(), photo = make(), light = make(), shade = make(), bare = make(), cut = make();

function stroke(g, s) {
  const p = s.p.length > 1 ? s.p : [s.p[0], s.p[0]];
  g.strokeStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...p[0]);
  if (p.length < 3) g.lineTo(p[p.length - 1][0] + .1, p[p.length - 1][1]);
  else {
    for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    g.lineTo(...p[p.length - 1]);
  }
  g.stroke();
}

function wrap(g, text, w, rows) {
  // Try every line count and keep the one that allows the largest letters.
  const words = text.trim().split(/\s+/); let best = { size: 0 };
  for (let n = 1; n <= Math.min(rows, words.length); n++) {
    const target = text.length / n, lines = ['']; 
    for (const x of words) {
      const cur = lines[lines.length - 1];
      if (cur && cur.length + x.length / 2 > target && lines.length < n) lines.push(x); else lines[lines.length - 1] = (cur + ' ' + x).trim();
    }
    const widest = Math.max(...lines.map(l => g.measureText(l).width)) / 100;
    const size = Math.min(w[0] / widest, w[1] / (lines.length * 1.05));
    if (size > best.size) best = { size, lines };
  }
  return best;
}

function words(g, outline = art.photo) {
  const busy = art.photo || art.strokes.length, f = FONT[art.font];
  if (art.heading) { // Memorial pieces carry a small first line above the name.
    g.font = '78px Oleo'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const y = busy ? 610 : 330;
    if (outline) { g.strokeStyle = '#fff'; g.lineWidth = 18; g.strokeText(art.heading, 512, y); }
    g.fillStyle = art.ink; g.fillText(art.heading, 512, y);
  }
  if (!art.words.trim()) return;
  g.font = `100px ${f}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const box = busy ? [640, 190] : [760, art.heading ? 300 : 560], cy = busy ? 752 : art.heading ? 540 : 512;
  const { size, lines } = wrap(g, art.words, box, busy ? 2 : 4), px = Math.min(size, busy ? 190 : 330);
  g.font = `${px}px ${f}`; g.lineJoin = 'round';
  lines.forEach((l, i) => {
    const y = cy + (i - (lines.length - 1) / 2) * px * 1.02;
    if (outline) { g.strokeStyle = art.ink === '#ffffff' ? '#520b2d' : '#fff'; g.lineWidth = px * .2; g.strokeText(l, 512, y); }
    g.fillStyle = art.ink; g.fillText(l, 512, y);
  });
}

const tint = (out, src, c) => { const g = out.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over'; };

export function redraw() {
  const g = ink.getContext('2d'), b = bare.getContext('2d'); g.clearRect(0, 0, S, S); b.clearRect(0, 0, S, S);
  for (const s of art.strokes) stroke(g, s);
  b.drawImage(ink, 0, 0); words(g); words(b, false);
  tint(white, bare, '#fff'); tint(dark, bare, '#1c0710');
}

export function setPhoto(img) {
  art.photo = !!img; if (!img) return;
  const g = photo.getContext('2d', { willReadFrequently: true }), k = Math.max(S / img.width, S / img.height);
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S);
  g.drawImage(img, (S - img.width * k) / 2, (S - img.height * k) / 2, img.width * k, img.height * k);
  const d = g.getImageData(0, 0, S, S), a = new ImageData(S, S), b = new ImageData(S, S);
  for (let i = 0; i < d.data.length; i += 4) {
    let l = (.3 * d.data[i] + .59 * d.data[i + 1] + .11 * d.data[i + 2]) / 255; l = Math.min(1, Math.max(0, (l - .5) * 1.25 + .5));
    a.data[i] = a.data[i + 1] = a.data[i + 2] = 255; a.data[i + 3] = l * 235;
    b.data[i] = 28; b.data[i + 1] = 7; b.data[i + 2] = 16; b.data[i + 3] = (1 - l) * 215;
  }
  light.getContext('2d').putImageData(a, 0, 0); shade.getContext('2d').putImageData(b, 0, 0);
}

// How each piece wears the design: full colour, etched white or engraved dark.
export function wear(g, how, round) {
  const etched = how === 'white' || how === 'dark';
  if (art.photo) {
    let src = how === 'colour' || how === 'slate' ? photo : how === 'white' ? light : shade;
    if (etched) { // Leave a clear gap around the letters, so they read over the etched photo.
      const q = cut.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(src, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(ink, 0, 0); src = cut;
    }
    g.save(); g.beginPath();
    if (round) g.arc(512, 512, 470, 0, 7); else g.roundRect(70, 70, 884, 884, 36);
    if (round !== 'full') g.clip();
    g.drawImage(src, 0, 0); g.restore();
  }
  g.drawImage(how === 'colour' || (how === 'slate' && art.photo) ? ink : how === 'dark' ? dark : white, 0, 0);
}
