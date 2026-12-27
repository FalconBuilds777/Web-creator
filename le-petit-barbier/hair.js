// Draws thousands of separate hairs with WebGL2. Each hair is one instance of a thin ribbon,
// stored at its full length and shown up to `len`, so cutting it is just a shorter `len`.
const FLOATS = 10, SEG = 7;

const VERT = `#version 300 es
in vec2 v;                 // x: side of the ribbon, y: position along it, 0 to 1
in vec4 a;                 // root x, root y, angle, full length
in vec4 b;                 // width, shade, seed, curl
in vec2 c;                 // drop, sway
in float len;
uniform vec2 size; uniform vec3 view; uniform float time; uniform vec3 ptr;
uniform vec3 dark, mid, light;
out vec3 col;
vec2 at(float s){
  vec2 d = vec2(cos(a.z), sin(a.z));
  vec2 p = a.xy + a.w * (d * s + vec2(0., c.x * s * s));
  p += vec2(-d.y, d.x) * sin(s * 7. + b.z * 6.283) * b.w * a.w * s;
  p.x += sin(time * 1.4 + a.x * .013 + a.y * .008 + b.z) * a.w * c.y * s * s;
  vec2 q = p - ptr.xy; float r = length(q) + .001;
  p += q / r * pow(max(0., 1. - r / 80.), 2.) * 26. * s * ptr.z;
  return p;
}
void main(){
  float s = v.y * len / a.w;
  vec2 p = at(s), n = normalize(at(s + .02) - at(max(0., s - .02)) + vec2(1e-5, 0.));
  p += vec2(-n.y, n.x) * v.x * b.x * (1. - .75 * s * s);
  float k = min(1., max(s * 1.7 + .12, v.y * .8)); // a freshly cut end still catches light
  col = mix(dark, mid, smoothstep(0., .45, k));
  col = mix(col, light, smoothstep(.35, 1., k) * b.y);
  col *= .82 + .3 * b.y;
  vec2 q = (p * view.z + view.xy) / size * 2. - 1.;
  gl_Position = vec4(q.x, -q.y, 0., len > .3 ? 1. : 0.);
}`;
const FRAG = `#version 300 es
precision mediump float; in vec3 col; out vec4 o; void main(){ o = vec4(col, 1.); }`;

const COLOURS = {
  ginger: { en: 'Ginger', fr: 'Roux', chip: '#e8792b', dark: '#7c2b0c', mid: '#d9601a', light: '#ffb765' },
  brown: { en: 'Brown', fr: 'Brun', chip: '#6b3a22', dark: '#24100a', mid: '#65351f', light: '#b87c50' },
  blond: { en: 'Blond', fr: 'Blond', chip: '#f2cf7a', dark: '#8a5f24', mid: '#e3b557', light: '#fff0bd' },
  silver: { en: 'Silver', fr: 'Argent', chip: '#cfd6e6', dark: '#59627f', mid: '#b4bdd3', light: '#ffffff' }
};
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

class Hair {
  constructor(canvas) {
    this.canvas = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    if (!gl) throw new Error('no webgl2');
    const p = this.p = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
    }
    ['v', 'a', 'b', 'c', 'len'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link failed');
    gl.useProgram(p);
    this.u = {};
    for (const n of ['size', 'view', 'time', 'ptr', 'dark', 'mid', 'light']) this.u[n] = gl.getUniformLocation(p, n);
    const strip = [];
    for (let i = 0; i <= SEG; i++) strip.push(-.5, i / SEG, .5, i / SEG);
    this.strip = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.strip);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
    this.view = [0, 0, 1]; this.ptr = [0, 0, 0];
    this.colour('ginger');
  }
  colour(name) { this.c = ['dark', 'mid', 'light'].map(k => rgb(COLOURS[name][k])); }
  // rows: [x, y, angle, full, width, shade, seed, curl, drop, sway]
  layer(rows) {
    const gl = this.gl, l = { n: rows.length, data: new Float32Array(rows.length * FLOATS), len: new Float32Array(rows.length), vao: gl.createVertexArray(), db: gl.createBuffer(), lb: gl.createBuffer() };
    rows.forEach((r, i) => l.data.set(r, i * FLOATS));
    gl.bindVertexArray(l.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.strip);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, l.db);
    gl.bufferData(gl.ARRAY_BUFFER, l.data, gl.DYNAMIC_DRAW);
    [[1, 4, 0], [2, 4, 16], [3, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, FLOATS * 4, o); gl.vertexAttribDivisor(i, 1); });
    gl.bindBuffer(gl.ARRAY_BUFFER, l.lb);
    gl.bufferData(gl.ARRAY_BUFFER, l.len, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(4); gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(4, 1);
    return l;
  }
  drop(l) { const gl = this.gl; if (!l) return; gl.deleteVertexArray(l.vao); gl.deleteBuffer(l.db); gl.deleteBuffer(l.lb); }
  push(l, moved) {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, l.lb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, l.len);
    if (moved) { gl.bindBuffer(gl.ARRAY_BUFFER, l.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, l.data); }
  }
  resize() {
    const r = this.canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    this.w = r.width; this.h = r.height;
    this.canvas.width = Math.round(r.width * d); this.canvas.height = Math.round(r.height * d);
  }
  draw(time, layers) {
    const gl = this.gl, u = this.u;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.size, this.w, this.h); gl.uniform3fv(u.view, this.view); gl.uniform3fv(u.ptr, this.ptr); gl.uniform1f(u.time, time);
    gl.uniform3fv(u.dark, this.c[0]); gl.uniform3fv(u.mid, this.c[1]); gl.uniform3fv(u.light, this.c[2]);
    for (const l of layers) if (l) { gl.bindVertexArray(l.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, SEG * 2 + 2, l.n); }
  }
}
