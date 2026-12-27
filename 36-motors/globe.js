import {geoOrthographic, geoPath, land, borders, countries} from './lib/globe.min.js';
import {DECOR} from './decor.js';

const {PI, sin, cos, atan2, asin, acos, hypot, max, min} = Math, D = PI / 180;
export const HOME = [-97.13, 49.88];
const TILT = 57 * D; // how far the car stands from the point facing you

// vectors
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const mix = (a, m, b, n) => [a[0]*m+b[0]*n, a[1]*m+b[1]*n, a[2]*m+b[2]*n];
const unit = a => { const l = hypot(...a) || 1; return a.map(v => v / l); };
const vec = ([lo, la]) => [cos(la*D)*cos(lo*D), cos(la*D)*sin(lo*D), sin(la*D)];
const lonlat = v => [atan2(v[1], v[0]) / D, asin(max(-1, min(1, v[2]))) / D];
const eastAt = p => unit(cross([0, 0, 1], p));
const spots = Object.entries(DECOR).flatMap(([kind, list]) => list.map((q, i) => ({kind, i, v: vec(q)})));

/** The route from a place to Winnipeg: distance in km and the view at any point t from 0 to 1. */
export function route(from) {
  const a = vec(from), b = vec(HOME), w = acos(dot(a, b));
  const side = unit(cross(a, b));                       // travel direction at p is side x p
  const start = eastAt(a), ahead = cross(side, a), dir = dot(ahead, start) < 0 ? -1 : 1;
  return {km: w * 6371, dir, a, b, w, view(t) {
    const p = unit(mix(a, sin((1-t)*w)/sin(w), b, sin(t*w)/sin(w)));
    const along = cross(side, p).map(v => v * dir), east = eastAt(p);
    const k = min(1, min(t, 1 - t) / .16), s = k*k*(3-2*k); // north up at both ends, along the road between
    return frame(p, unit(mix(east, 1 - s, along, s)));
  }};
}
function frame(p, x) {
  const q = cross(p, x);
  return {p, x, y: mix(p, sin(TILT), q, cos(TILT)), z: mix(p, cos(TILT), q, -sin(TILT))};
}
export function blend(f, g, k) { // turn one view into another
  let p = mix(f.p, 1 - k, g.p, k);
  if (hypot(...p) < .2) p = mix(p, 1, [0, 0, 1], .5);
  p = unit(p);
  let x = mix(f.x, 1 - k, g.x, k);
  x = mix(x, 1, p, -dot(x, p));
  return frame(p, hypot(...x) < .05 ? eastAt(p) : unit(x));
}
export const TOP = sin(TILT);

export function painter(canvas) {
  const c = canvas.getContext('2d'), proj = geoOrthographic().clipAngle(90).precision(.6), path = geoPath(proj, c);
  const sphere = {type: 'Sphere'};
  return function paint(f, {W, H, cx, cy, R, origin, trail, time, shadow}) {
    c.clearRect(0, 0, W, H);
    // d3 wants the centre of the view and a roll
    const [lo, la] = lonlat(f.z), n = unit(mix([0, 0, 1], 1, f.z, -f.z[2]));
    proj.scale(R).translate([cx, cy]).rotate([-lo, -la, atan2(dot(n, f.x), dot(n, f.y)) / D * -1]);
    const at = (v, h = 1) => ({x: cx + dot(v, f.x)*R*h, y: cy - dot(v, f.y)*R*h, d: dot(v, f.z)});
    const shape = (o, fill) => { c.beginPath(); path(o); c.fillStyle = fill; c.fill(); };

    c.beginPath(); c.arc(cx, cy, R * 1.035, 0, 7); c.fillStyle = '#fff3'; c.fill();
    let g = c.createLinearGradient(cx - R, cy - R, cx + R*.4, cy + R*.5);
    g.addColorStop(0, '#4d95f2'); g.addColorStop(1, '#1f5fd0');
    shape(sphere, g);
    c.save(); c.translate(0, R * .012); shape(land, '#174da8'); c.restore();
    shape(land, '#ffe9c4');
    if (origin) shape(origin, '#f0386f');
    c.beginPath(); path(borders); c.strokeStyle = '#d9a86c88'; c.lineWidth = 1; c.stroke();

    if (trail) {
      c.beginPath(); path(trail.line); c.setLineDash([2, 11]); c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = '#0c2c3d'; c.stroke(); c.setLineDash([]);
    }
    // soft night side
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
    g = c.createRadialGradient(cx - R*.3, cy - R*.35, R*.75, cx - R*.3, cy - R*.35, R*1.5);
    g.addColorStop(0, '#0c2c3d00'); g.addColorStop(1, '#0c2c3d66'); c.fillStyle = g; c.fillRect(cx-R, cy-R, 2*R, 2*R);
    c.restore();

    // things standing on the planet
    const list = [];
    for (const s of spots) {
      const high = s.kind === 'cloud' ? 1.1 : 1, v = high > 1 ? drift(s.v, time * .006) : s.v, b = at(v, high);
      if (b.d < -.05 || b.x < -80 || b.x > W + 80 || b.y > H + 80) continue;
      if (high === 1 && hypot(b.x - cx, b.y - (cy - TOP*R)) < R * .1) continue; // keep the road clear
      list.push({...b, kind: s.kind, i: s.i, v});
    }
    list.sort((a, b) => a.d - b.d);
    for (const s of list) {
      const t = at(s.v, 1.2), z = R * .034;
      c.save(); c.translate(s.x, s.y);
      c.globalAlpha = max(0, min(1, (s.d + .05) * 9));
      const up = atan2(t.x - s.x, s.y - t.y);
      c.rotate(up); c.scale(z, z * max(.55, hypot(t.x - s.x, t.y - s.y) / (R*.2)));
      DRAW[s.kind](c, s.i, time);
      c.restore();
    }
    // shadow under the car
    c.save(); c.translate(cx, cy - TOP*R); c.scale(1, .1); c.beginPath(); c.arc(0, 0, shadow, 0, 7); c.fillStyle = '#0c2c3d55'; c.fill(); c.restore();
    // flag at 36 St Mary's Rd
    const h = at(vec(HOME)), h2 = at(vec(HOME), 1.52);
    if (h.d > -.02) {
      c.lineCap = 'round'; c.strokeStyle = '#0c2c3d'; c.lineWidth = R*.012; c.beginPath(); c.moveTo(h.x, h.y); c.lineTo(h2.x, h2.y); c.stroke();
      const k = R * .15, wv = sin(time * 2.4) * k * .06;
      c.save(); c.translate(h2.x, h2.y);
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(k*.6, -k*.12 + wv, k*1.25, wv); c.lineTo(k*1.25, k*.78 + wv); c.quadraticCurveTo(k*.6, k*.66 + wv, 0, k*.78); c.closePath(); c.fillStyle = '#c9164f'; c.fill();
      c.fillStyle = '#fff'; c.font = `${k*.66}px Lilita, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('36', k*.62, k*.37 + wv*.5);
      c.restore();
    }
  };
}
const drift = (v, a) => [v[0]*cos(a) - v[1]*sin(a), v[0]*sin(a) + v[1]*cos(a), v[2]];
const poly = (c, fill, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); };
const DRAW = {
  pine(c, i) { const s = .8 + i % 4 * .12; c.scale(s, s);
    poly(c, '#7a4a34', [-.12, 0], [.12, 0], [.12, -.5], [-.12, -.5]);
    for (const [y, w] of [[-.35, .75], [-.9, .6], [-1.4, .42]]) { poly(c, '#1f8a6b', [-w, y], [w, y], [0, y - .95]); poly(c, '#14695a', [0, y], [w, y], [0, y - .95]); } },
  peak(c, i) { const s = 1.1 + i % 3 * .25; c.scale(s, s);
    poly(c, '#b98a8f', [-1.2, 0], [1.2, 0], [.1, -1.7]); poly(c, '#8c6275', [.1, 0], [1.2, 0], [.1, -1.7]);
    poly(c, '#fff', [-.33, -1.13], [-.1, -.95], [.1, -1.15], [.3, -.95], [.46, -1.13], [.1, -1.7]); },
  palm(c) { c.strokeStyle = '#8a5638'; c.lineWidth = .2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.25, -.8, .05, -1.5); c.stroke();
    c.strokeStyle = '#1f8a6b'; c.lineWidth = .26; c.lineCap = 'round';
    for (const x of [-1, -.65, .65, 1]) { c.beginPath(); c.moveTo(.05, -1.5); c.quadraticCurveTo(x*.6, -2.1, x*.95, -1.5 + Math.abs(x)*.25); c.stroke(); } },
  boat(c, i, t) { c.rotate(sin(t*1.6 + i) * .09); poly(c, '#fff', [.08, -.4], [.08, -1.8], [.95, -.4]); poly(c, '#ffd3b0', [-.05, -.4], [-.05, -1.5], [-.7, -.4]); poly(c, '#c9164f', [-.95, -.3], [1.1, -.3], [.7, .15], [-.6, .15]); },
  cloud(c, i) { const s = 1.3 + i % 3 * .4; c.scale(s, s); c.fillStyle = '#fff'; c.beginPath();
    for (const [x, y, r] of [[-.9, 0, .5], [-.25, -.35, .7], [.5, -.12, .58], [1.05, .1, .36]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
    c.fill(); c.beginPath(); c.roundRect(-1.35, .02, 2.7, .48, .24); c.fill(); }
};
export const shapeOf = name => countries.find(f => f.properties.name === name);
