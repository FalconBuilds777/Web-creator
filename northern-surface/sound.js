// Every sound is made here, so there are no audio files to load.
let ac, out, muted = false;
export const mute = v => { muted = v; };
export function wake() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createDynamicsCompressor(); out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); }
const ready = () => ac && ac.state === 'running' && !muted;
function tone(f0, f1, len, vol, type = 'sine', at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len); }
function noise(cut, len, vol, at = 0) { const t = ac.currentTime + at, n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = cut; g.gain.value = vol; s.connect(f).connect(g).connect(out); s.start(t); }
const bright = { bare: 1, plank: .8, tile: 1, rubber: .16 };
export function hit(item, floor, mat, l) {
  if (!ready()) return; const b = bright[floor];
  tone(item === 'blocks' ? 190 : 120, 38, .16 + l * .32, .2 + l * .75); noise(260 + b * 2600, .12 + l * .1, .12 + b * .4);
  if (item === 'pan') [523, 1187, 1730, 2614].forEach((f, i) => tone(f, f * .995, (.9 - i * .15) * (.25 + b * .75), .1 * (.3 + b)));
  if (item === 'dumbbell') [310, 742, 1490].forEach((f, i) => tone(f, f * .98, .3 - i * .06, .13 * (.2 + b)));
  if (item === 'blocks') tone(880, 700, .06, .2 * b, 'triangle');
}
export function click(floor, v, kind) { if (!ready()) return; const b = bright[floor]; if (kind === 'ball' || kind === 'dumbbell') { tone(95, 40, .18, .5 * v); noise(300 + b * 1200, .07, .2 * v); } else if (kind === 'pan') tone(1187, 1180, .3 * b + .05, .14 * v); else { tone(700 + Math.random() * 400, 600, .05, .18 * b, 'triangle'); noise(500 + b * 3000, .04, .16 * b); } }
export function knock() { if (!ready()) return; tone(170, 80, .13, .5, 'triangle'); noise(700, .06, .3); }
