// Every noise is made here with Web Audio, so there are no recordings to load.
let ctx, out, meter, live = [], buf, noiseBuf;
export const LENGTH = 3.4;

function init() {
  if (navigator.audioSession) navigator.audioSession.type = 'playback'; // iPhone: play even with the silent switch on
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  meter = ctx.createAnalyser(); meter.fftSize = 512; buf = new Uint8Array(512);
  const limit = ctx.createDynamicsCompressor();
  meter.connect(limit); limit.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
const keep = n => (live.push(n), n);
function gain(v, to) { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; }
function filt(type, f, q, to) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(to); return b; }
function osc(type, f, to, t, end) { const o = keep(ctx.createOscillator()); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end); return o; }
function hiss(to, t, end) { const s = keep(ctx.createBufferSource()); s.buffer = noiseBuf; s.loop = true; s.connect(to); s.start(t, Math.random()); s.stop(end); return s; }
function hit(to, t, peak, len) { const g = gain(0, to); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + .003); g.gain.exponentialRampToValueAtTime(.0008, t + len); return g; }
function drive(to, k) { const w = ctx.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * k); w.curve = c; w.connect(to); return w; }

const recipes = {
  squeal(t, e) {
    const g = gain(0, out);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .5); g.gain.setValueAtTime(.16, e - .7); g.gain.linearRampToValueAtTime(0, e);
    for (const [f, v] of [[2620, 1], [2655, .8], [5240, .25]]) {
      const o = osc('triangle', f, gain(v, g), t, e);
      o.frequency.setValueAtTime(f * .97, t); o.frequency.linearRampToValueAtTime(f, t + .6); o.frequency.linearRampToValueAtTime(f * .9, e);
      osc('sine', 7, gain(f * .006, o.frequency), t, e);
    }
  },
  grind(t, e) {
    const g = gain(0, out);
    let x = t, step = .06;
    while (x < e - .1) { g.gain.setValueAtTime(.75, x); g.gain.linearRampToValueAtTime(.2, x + step * .8); x += step; step *= 1.045; }
    g.gain.linearRampToValueAtTime(0, e);
    hiss(filt('bandpass', 780, 1.4, g), t, e); hiss(filt('bandpass', 2300, 3, gain(.6, g)), t, e);
    osc('sawtooth', 190, filt('bandpass', 640, 2, gain(.35, g)), t, e);
  },
  chirp(t, e) {
    let n = 0;
    for (let x = t; x < e - .1; x += .145) {
      const g = hit(out, x, .3, .085), o = osc('triangle', 3300, g, x, x + .1);
      o.frequency.setValueAtTime(3400 - (n % 3) * 130, x); o.frequency.exponentialRampToValueAtTime(2300, x + .085);
      hiss(filt('bandpass', 3000, 5, gain(.5, g)), x, x + .1); n++;
    }
  },
  hum(t, e) {
    const g = gain(0, out); g.gain.linearRampToValueAtTime(.55, t + 1.4); g.gain.setValueAtTime(.55, e - .6); g.gain.linearRampToValueAtTime(0, e);
    const am = gain(.65, g), lp = filt('lowpass', 520, 1, am);
    for (const [ty, f] of [['sawtooth', 92], ['sawtooth', 93.5], ['triangle', 185]]) {
      const o = osc(ty, f, gain(.4, lp), t, e); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.7, e - .5);
    }
    const l = osc('sine', 7, gain(.35, am.gain), t, e); l.frequency.setValueAtTime(6, t); l.frequency.linearRampToValueAtTime(14, e - .5);
  },
  click(t, e) {
    for (let x = t; x < e - .1; x += .2) {
      hiss(filt('bandpass', 1900, 2, hit(out, x, 1.6, .035)), x, x + .05);
      osc('triangle', 820, hit(out, x, .35, .05), x, x + .06);
    }
  },
  clunk(t) {
    for (const [d, v] of [[.1, 1], [.27, .6], [1.25, .95], [1.4, .7], [2.4, 1], [2.58, .5]]) {
      const x = t + d, o = osc('triangle', 210, hit(drive(out, 3), x, .7 * v, .2), x, x + .25);
      o.frequency.setValueAtTime(230, x); o.frequency.exponentialRampToValueAtTime(75, x + .14);
      hiss(filt('lowpass', 900, 1, hit(out, x, .8 * v, .07)), x, x + .1);
      osc('sine', 560, hit(out, x, .16 * v, .12), x, x + .15);
    }
  },
  roar(t, e) {
    const g = gain(0, out); g.gain.linearRampToValueAtTime(.5, t + .25); g.gain.setValueAtTime(.5, e - .5); g.gain.linearRampToValueAtTime(0, e);
    const dr = drive(g, 5), mix = gain(.5, dr);
    const o = osc('sawtooth', 42, mix, t, e), p = osc('square', 63, gain(.5, mix), t, e);
    for (const [q, b] of [[o, 42], [p, 63]]) { q.frequency.setValueAtTime(b, t); q.frequency.linearRampToValueAtTime(b * 2.1, t + 1.5); q.frequency.linearRampToValueAtTime(b * 1.15, e); }
    hiss(filt('bandpass', 420, .7, gain(.55, mix)), t, e);
  },
  tick(t, e) {
    let v = 1;
    for (let x = t; x < e - .5; x += .062) { hiss(filt('bandpass', 2600, 3, hit(out, x, 1.5 * v, .02)), x, x + .03); osc('square', 340, hit(out, x, .16 * v, .025), x, x + .03); v *= .985; }
  },
  horn(t) {
    const e = t + .42, g = gain(0, out); g.gain.linearRampToValueAtTime(.22, t + .02); g.gain.setValueAtTime(.22, e - .06); g.gain.linearRampToValueAtTime(0, e);
    const lp = filt('lowpass', 2600, 1, g); osc('sawtooth', 415, lp, t, e); osc('sawtooth', 523, lp, t, e);
  }
};

export function stop() {
  if (!out) return;
  const o = out; out = null;
  o.gain.setTargetAtTime(0, ctx.currentTime, .015);
  for (const n of live) try { n.stop(ctx.currentTime + .08); } catch {}
  live = [];
}
export function play(name) {
  if (!ctx) init();
  stop();
  if (ctx.state !== 'running') ctx.resume();
  out = ctx.createGain(); out.gain.value = .8; out.connect(meter);
  const t = ctx.currentTime + .05;
  recipes[name](t, t + LENGTH);
}
// Loudness right now, 0 to 1. Drives the big word and the glow on the car.
export function level() {
  if (!meter) return 0;
  meter.getByteTimeDomainData(buf);
  let s = 0; for (const v of buf) s += ((v - 128) / 128) ** 2;
  return Math.min(1, Math.sqrt(s / buf.length) * 5);
}
