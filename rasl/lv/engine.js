/* Lavender Skyline Towers — self-contained WebGL engine (no external libraries).
   Exterior: towers A, B, C on the catalogue's site plan; tower → floor → unit selection.
   Interior: every apartment type extruded from the catalogue floor plans; 3D, plan, 360°, walk, VR. */
(function () {
'use strict';
const S = 0.16, SW = 861, SH = 679, POD = 6.4, FH = 3.2, NF = 31, CROWN = 6, CEIL = 2.95, EYE = 1.6;
const site = (px, py) => [(px - SW / 2) * S, (py - SH / 2) * S];
const th = (x, y) => site(x * 861 / 700, y * 861 / 700);
const TW = {
  A: { x0: 102, x1: 417, y0: 370, y1: 529, long: 'x', frame: 'w', faces: { n: 'ABCDEF', s: 'JIHG' } },
  B: { x0: 443, x1: 759, y0: 370, y1: 530, long: 'x', frame: 'e', faces: { n: 'ABCD_E', s: 'IHGF' } },
  C: { x0: 602, x1: 761, y0: 25, y1: 370, long: 'z', frame: 'n', faces: { w: 'ABCDE', e: 'KJIHGF' } }
};
const UMAP = {
  A: { A: 'AA', B: 'AB', C: 'AC', D: 'AC', E: 'AH', F: 'AG', G: 'AG', H: 'AH', I: 'AH', J: 'AJ' },
  B: { A: 'BA', B: 'BA', C: 'BA', D: 'BA', E: 'BE', F: 'BF', G: null, H: 'BH', I: null },
  C: { A: 'CA', B: 'CI', C: 'CG', D: 'CG', E: 'CF', F: 'CF', G: 'CG', H: 'CH', I: 'CI', J: 'CJ', K: 'CK' }
};
const E = { NF, UMAP, TW };
window.LV3D = E;

/* ---------- math ---------- */
const V = {
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sc: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cr: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  nz: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};
function effFov(fy, asp) { return asp >= 1 ? fy : Math.min(1.6, Math.max(fy, 2 * Math.atan(Math.tan(fy * .4) / asp))); }
function persp(fy, asp, n, f) { const t = 1 / Math.tan(fy / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
function look(e, t, u) {
  const z = V.nz(V.sub(e, t)), x = V.nz(V.cr(u, z)), y = V.cr(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1];
}
function mul(a, b) { const r = new Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + i] * b[c * 4 + k]; r[c * 4 + i] = s; } return r; }
function inv(m) {
  const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
  const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
  const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
  let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return null; d = 1 / d;
  return [(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d,
    (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d,
    (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d,
    (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d];
}
function xf(m, p) { const x = m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], y = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], z = m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14], w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [x / w, y / w, z / w, w]; }
function rnd(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* ---------- geometry builder ---------- */
function Geo() { this.v = []; }
Geo.prototype.vt = function (p, n, c, m) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], c.length > 3 ? c[3] : 1, m || 0); };
Geo.prototype.quad = function (a, b, c, d, n, col, m) { this.vt(a, n, col, m); this.vt(b, n, col, m); this.vt(c, n, col, m); this.vt(a, n, col, m); this.vt(c, n, col, m); this.vt(d, n, col, m); };
Geo.prototype.box = function (x0, y0, z0, x1, y1, z1, col, m, T) {
  const P = (x, y, z) => T ? T(x, y, z) : [x, y, z], N = (x, y, z) => T ? T.n(x, y, z) : [x, y, z];
  const A = P(x0, y0, z0), B = P(x1, y0, z0), C = P(x1, y1, z0), D = P(x0, y1, z0), E2 = P(x0, y0, z1), F = P(x1, y0, z1), G = P(x1, y1, z1), H = P(x0, y1, z1);
  this.quad(B, C, G, F, N(1, 0, 0), col, m); this.quad(A, E2, H, D, N(-1, 0, 0), col, m);
  this.quad(D, H, G, C, N(0, 1, 0), col, m); this.quad(A, B, F, E2, N(0, -1, 0), col, m);
  this.quad(E2, F, G, H, N(0, 0, 1), col, m); this.quad(A, D, C, B, N(0, 0, -1), col, m);
};
Geo.prototype.prism = function (pts, y0, y1, col, m, cx, cz, bottom) {
  const n = pts.length; let ox = 0, oz = 0; pts.forEach(p => { ox += p[0]; oz += p[1]; }); ox /= n; oz /= n;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]; let nx = b[1] - a[1], nz = -(b[0] - a[0]); const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    if (nx * ((a[0] + b[0]) / 2 - ox) + nz * ((a[1] + b[1]) / 2 - oz) < 0) { nx = -nx; nz = -nz; }
    this.quad([cx + a[0], y0, cz + a[1]], [cx + b[0], y0, cz + b[1]], [cx + b[0], y1, cz + b[1]], [cx + a[0], y1, cz + a[1]], [nx, 0, nz], col, m);
    this.vt([cx + ox, y1, cz + oz], [0, 1, 0], col, m); this.vt([cx + a[0], y1, cz + a[1]], [0, 1, 0], col, m); this.vt([cx + b[0], y1, cz + b[1]], [0, 1, 0], col, m);
    if (bottom) { this.vt([cx + ox, y0, cz + oz], [0, -1, 0], col, m); this.vt([cx + a[0], y0, cz + a[1]], [0, -1, 0], col, m); this.vt([cx + b[0], y0, cz + b[1]], [0, -1, 0], col, m); }
  }
};
Geo.prototype.cyl = function (cx, cz, r0, r1, y0, y1, seg, col, m) {
  for (let i = 0; i < seg; i++) {
    const a0 = i / seg * Math.PI * 2, a1 = (i + 1) / seg * Math.PI * 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    const sl = (r0 - r1) / (y1 - y0), n0 = V.nz([c0, sl, s0]), n1 = V.nz([c1, sl, s1]);
    const A = [cx + c0 * r0, y0, cz + s0 * r0], B = [cx + c1 * r0, y0, cz + s1 * r0], C = [cx + c1 * r1, y1, cz + s1 * r1], D = [cx + c0 * r1, y1, cz + s0 * r1];
    this.vt(A, n0, col, m); this.vt(B, n1, col, m); this.vt(C, n1, col, m); this.vt(A, n0, col, m); this.vt(C, n1, col, m); this.vt(D, n0, col, m);
    if (r1 > 0) { this.vt([cx, y1, cz], [0, 1, 0], col, m); this.vt(D, [0, 1, 0], col, m); this.vt(C, [0, 1, 0], col, m); }
  }
};
Geo.prototype.ball = function (cx, cy, cz, rx, ry, col, m) {
  const st = 6, sl = 8;
  for (let i = 0; i < st; i++) for (let j = 0; j < sl; j++) {
    const p = (a, b) => { const t = a / st * Math.PI, f = b / sl * Math.PI * 2; return [Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f)]; };
    const q = [p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)].map(v => [[cx + v[0] * rx, cy + v[1] * ry, cz + v[2] * rx], v]);
    this.vt(q[0][0], q[0][1], col, m); this.vt(q[1][0], q[1][1], col, m); this.vt(q[2][0], q[2][1], col, m);
    this.vt(q[0][0], q[0][1], col, m); this.vt(q[2][0], q[2][1], col, m); this.vt(q[3][0], q[3][1], col, m);
  }
};
function rrect(w, d, r, seg) {
  const pts = [], hw = w / 2, hd = d / 2, cs = [[hw - r, hd - r, 0], [-hw + r, hd - r, 90], [-hw + r, -hd + r, 180], [hw - r, -hd + r, 270]];
  for (const [x, z, a0] of cs) for (let i = 0; i <= seg; i++) { const a = (a0 + i / seg * 90) * Math.PI / 180; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); }
  return pts;
}

/* ---------- GL ---------- */
let gl, cv, PM, PT, ext = {};
const VSM = `attribute vec3 aP;attribute vec3 aN;attribute vec4 aC;attribute float aM;uniform mat4 uVP;uniform vec3 uO;varying vec3 vP;varying vec3 vN;varying vec4 vC;varying float vM;
void main(){vP=aP+uO;vN=aN;vC=aC;vM=aM;gl_Position=uVP*vec4(vP,1.0);}`;
const FSM = `precision highp float;varying vec3 vP;varying vec3 vN;varying vec4 vC;varying float vM;
uniform vec3 uL;uniform vec3 uE;uniform float uN;uniform float uFog;uniform vec3 uFogC;uniform float uCut;uniform float uIn;uniform float uGh;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 if(vP.y>uCut)discard;
 vec3 n=normalize(vN);vec3 vd=normalize(uE-vP);bool bk=dot(n,vd)<0.0;if(bk)n=-n;if(bk&&uCut<1000.0&&vM<.5&&vP.y>uCut-0.6){gl_FragColor=vec4(.16,.14,.15,1.0);return;}
 vec3 sky=mix(vec3(.58,.60,.64),vec3(.10,.12,.21),uN);vec3 sun=mix(vec3(1.0,.95,.86),vec3(.22,.27,.42),uN);
 float dif=max(dot(n,uL),0.0);float hem=.55+.45*n.y;
 vec3 b=vC.rgb;vec3 col=b*(sky*hem*(1.0+uIn*.35)+sun*dif*.8+.10+uIn*.18);vec3 em=vec3(0.0);float a=vC.a;
 if(vM>.5&&vM<1.5){
  float u=abs(n.x)>.5?vP.z:vP.x;float fy=(vP.y-6.4)/3.2;float r=floor(fy);float fr=fract(fy);float fu=u/1.6;float c=floor(fu);float fc=fract(fu);
  float fm=clamp(step(fc,.05)+step(fr,.07)+step(.93,fr),0.0,1.0);
  vec3 g=mix(vec3(.13,.18,.23),vec3(.38,.48,.57),clamp(.25+vP.y/170.0+.3*h2(vec2(c*.37,r)),0.0,1.0));
  col=mix(g*(sky*.85+sun*dif*.45+.18),vec3(.86,.85,.82)*(sky*hem+sun*dif*.7+.1),fm);
  float lit=step(.48,h2(vec2(c,r)+floor(vP.x/40.0)+floor(vP.z/40.0)*7.0));
  em=uN*lit*(1.0-fm)*mix(vec3(1.0,.74,.42),vec3(1.0,.9,.75),h2(vec2(r,c)))*.95;
 }else if(vM>1.5&&vM<2.5){em=b*(.15+uN*1.4);}
 else if(vM>2.5&&vM<3.5){float u=abs(n.x)>.5?vP.z:vP.x;float lit=step(.6,h2(vec2(floor(u/3.5),floor(vP.y/3.1))));if(abs(n.y)<.5)em=uN*lit*vec3(1.0,.78,.5)*.75;col=mix(col,col*.45,uN);}
 else if(vM>3.5&&vM<4.5){float u=abs(n.x)>.5?vP.z:vP.x;float fm=step(fract(u/3.0),.05);col=mix(vec3(.42,.52,.58)*(sky+sun*dif*.5+.2),vec3(.85),fm);em=uN*(1.0-fm)*vec3(1.0,.82,.55)*.9;}
 if((vM>.5&&vM<1.5)||(vM>4.5&&vM<5.5)){vec3 hv=normalize(uL+vd);col+=sun*pow(max(dot(n,hv),0.0),48.0)*.45;}
 col+=em;float d=length(uE-vP);col=mix(col,uFogC,clamp(1.0-exp(-uFog*d),0.0,1.0));
 gl_FragColor=vec4(col,a*uGh);}`;
const VST = `attribute vec3 aP;attribute vec2 aU;uniform mat4 uVP;uniform vec3 uO;varying vec2 vU;varying vec3 vP;void main(){vU=aU;vP=aP+uO;gl_Position=uVP*vec4(vP,1.0);}`;
const FST = `precision mediump float;varying vec2 vU;varying vec3 vP;uniform sampler2D uT;uniform sampler2D uK;uniform float uUT;uniform float uUK;uniform vec3 uTint;uniform vec3 uE;uniform float uFog;uniform vec3 uFogC;uniform float uCut;
void main(){if(vP.y>uCut)discard;if(uUK>.5&&texture2D(uK,vU).g<.5)discard;vec3 c=(uUT>.5?texture2D(uT,vU).rgb:vec3(1.0))*uTint;float d=length(uE-vP);c=mix(c,uFogC,clamp(1.0-exp(-uFog*d),0.0,1.0));gl_FragColor=vec4(c,1.0);}`;
function prog(vs, fs, attrs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); }
  attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(p, i); U[u.name] = gl.getUniformLocation(p, u.name); }
  return { p, U };
}
function upload(geo) {
  const op = [], tr = [];
  for (let i = 0; i < geo.v.length; i += 11) (geo.v[i + 9] < 0.99 ? tr : op).push(...geo.v.slice(i, i + 11));
  const mk = (arr) => { if (!arr.length) return null; const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW); return { b, n: arr.length / 11 }; };
  return { op: mk(op), tr: mk(tr), free() { [this.op, this.tr].forEach(x => x && gl.deleteBuffer(x.b)); } };
}
function drawM(buf) { if (!buf) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf.b); const s = 44; gl.vertexAttribPointer(0, 3, gl.FLOAT, false, s, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, s, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, s, 24); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, s, 40); gl.drawArrays(gl.TRIANGLES, 0, buf.n); }
function texQuad(corners, uvs) { const a = []; [0, 1, 2, 0, 2, 3].forEach(i => a.push(...corners[i], ...uvs[i])); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return b; }
function drawT(q, n) { gl.bindBuffer(gl.ARRAY_BUFFER, q.b); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.drawArrays(gl.TRIANGLES, 0, n || 6); }
function loadTex(src, cb, nearest) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([230, 226, 218, 255]));
  const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); texParams(nearest); dirty = true; cb && cb(); };
  im.src = src; texParams(nearest); return t;
}
function texParams(nearest) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, nearest ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, nearest ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); texParams(); return t; }

/* ---------- world ---------- */
const W = { towers: {}, tq: [] };
let plans = [], PL = {}, dirty = true, night = false;
const C = { white: [.94, .93, .9], cream: [.9, .88, .84], ground: [.55, .52, .42], grass: [.34, .44, .22], asph: [.22, .22, .23], line: [.9, .9, .88] };
function towerBox(k) { const t = TW[k], [ax, az] = site(t.x0, t.y0), [bx, bz] = site(t.x1, t.y1); return { cx: (ax + bx) / 2, cz: (az + bz) / 2, w: bx - ax, d: bz - az }; }
function buildWorld() {
  const g = new Geo(), r = rnd(42);
  g.quad([-3000, 0, -3000], [3000, 0, -3000], [3000, 0, 3000], [-3000, 0, 3000], [0, 1, 0], C.ground, 0);
  const gw = SW * S / 2 + 80, gd0 = -SH * S / 2 - 80, gd1 = SH * S / 2 + 40;
  g.quad([-gw, .03, gd0], [gw, .03, gd0], [gw, .03, gd1], [-gw, .03, gd1], [0, 1, 0], C.grass, 0);
  const [, z0] = site(0, 572), [, z1] = site(0, 664); W.road = [z0, z1];
  for (const sd of [-1, 1]) {
    const xa = sd * SW * S / 2, xb = sd * 1600;
    g.quad([xa, .06, z0], [xb, .06, z0], [xb, .06, z1], [xa, .06, z1], [0, 1, 0], C.asph, 0);
    g.quad([xa, .07, (z0 + z1) / 2 - .25], [xb, .07, (z0 + z1) / 2 - .25], [xb, .07, (z0 + z1) / 2 + .25], [xa, .07, (z0 + z1) / 2 + .25], [0, 1, 0], [.78, .75, .66], 0);
    for (let x = Math.abs(xa); x < 900; x += 12) for (const f of [.27, .73]) { const zz = z0 + (z1 - z0) * f, xx = sd * x; g.quad([xx, .08, zz - .12], [xx + sd * 5, .08, zz - .12], [xx + sd * 5, .08, zz + .12], [xx, .08, zz + .12], [0, 1, 0], C.line, 0); }
  }
  // city
  const pal = [[.91, .89, .84], [.85, .82, .75], [.81, .79, .75], [.74, .71, .65], [.94, .92, .88], [.66, .64, .6], [.78, .75, .68]];
  let n = 0;
  while (n < 460) {
    const a = r() * Math.PI * 2, dd = 150 + Math.pow(r(), .8) * 1250, x = Math.cos(a) * dd, z = Math.sin(a) * dd;
    if (z > z0 - 16 && z < z1 + 16) continue;
    const tall = r() < .06, h = tall ? 45 + r() * 85 : 6 + r() * r() * 30, w = 12 + r() * 28, d = 12 + r() * 28;
    g.box(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, pal[(r() * pal.length) | 0], 3); n++;
  }
  // garden
  const trees = [];
  [[160, 118], [196, 112], [232, 108], [268, 100], [302, 96], [338, 92], [372, 90], [406, 86], [150, 160], [152, 205], [150, 232], [420, 140], [422, 190], [420, 232],
   [205, 135], [228, 215], [262, 212], [300, 214], [332, 198], [350, 222], [392, 205], [244, 160], [318, 120], [176, 228], [30, 410], [60, 412], [640, 410], [690, 410]].forEach(([x, y]) => trees.push([...th(x, y), .8 + r() * .35]));
  for (let x = -320; x <= 320; x += 13) for (const sd of [-1, 1]) { const z = sd < 0 ? z0 - 3 : z1 + 3; if (Math.abs(x) < 72 && sd < 0) continue; trees.push([x + r() * 3, z, .9 + r() * .4]); }
  for (let i = 0; i < 60; i++) { const p = th(r() * 60, 60 + r() * 330); trees.push([p[0] - r() * 40, p[1], 1 + r() * .6]); }
  for (let i = 0; i < 50; i++) { const p = th(80 + r() * 560, r() * 60); trees.push([p[0], p[1] - r() * 30, 1 + r() * .6]); }
  for (const [x, z, s] of trees) {
    g.cyl(x, z, .2 * s, .14 * s, 0, 2.4 * s, 5, [.36, .28, .21], 0);
    const gc = [.26 + r() * .08, .4 + r() * .1, .18 + r() * .05];
    g.ball(x, 3.9 * s, z, 1.9 * s, 2.1 * s, gc, 0);
  }
  const [fx, fz] = th(275, 145);
  g.cyl(fx, fz, 4.8, 4.6, 0, .6, 28, [.92, .91, .88], 0); g.cyl(fx, fz, 4.2, 4.2, .6, .64, 28, [.27, .6, .82], 5);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, rr = i === 6 ? 0 : 1.8; g.cyl(fx + Math.cos(a) * rr, fz + Math.sin(a) * rr, .14, 0, .6, i === 6 ? 3.6 : 2.2, 6, [.88, .95, 1, .55], 0); }
  const [ux, uz] = th(378, 135);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .8, x = ux + Math.cos(a) * 4.2, z = uz + Math.sin(a) * 4.2; g.cyl(x, z, .06, .06, 0, 2.6, 5, [.85, .85, .85], 0); g.cyl(x, z, 1.9, 0, 2.4, 3.2, 12, [.88, .64, .23], 0); }
  const [px, pz] = th(97, 140), pc = [[.91, .31, .22], [.18, .5, .93], [.95, .79, .3], [.15, .68, .38]];
  for (let i = 0; i < 5; i++) { const x = px + (i % 3) * 2.4 - 2.4, z = pz + (i > 2 ? 2.4 : -1), h = 1 + (i % 3) * .6; g.box(x - .8, 0, z - .8, x + .8, h, z + .8, pc[i % 4], 0); }
  const lamps = []; for (let x = -60; x <= 60; x += 15) lamps.push([x, z0 - 1.2]); [[140, 100], [430, 100], [140, 245], [430, 245], [285, 245], [285, 90]].forEach(([x, y]) => lamps.push(th(x, y)));
  for (const [x, z] of lamps) { g.cyl(x, z, .09, .07, 0, 5, 5, [.17, .17, .17], 0); g.ball(x, 5.15, z, .3, .3, [1, .86, .62], 2); }
  const cc = [[.11, .11, .12], [.95, .95, .95], [.54, .11, .11], [.16, .31, .48], [.66, .68, .7], [.24, .24, .24], [.85, .82, .77]];
  [160, 195, 232, 268, 305, 340, 392].forEach((x, i) => { const [cx, cz] = th(x, 272); g.box(cx - .9, 0, cz - 2.1, cx + .9, 1.25, cz + 2.1, cc[i], 5); g.box(cx - .8, 1.25, cz - 1.1, cx + .8, 1.8, cz + .9, [.1, .14, .18], 5); });
  for (let i = 0; i < 12; i++) { const lane = i % 4, z = z0 + (z1 - z0) * [.15, .36, .64, .85][lane], x = -500 + i * 85 + (lane * 23); g.box(x - 2.1, 0, z - .9, x + 2.1, 1.25, z + .9, cc[i % 7], 5); g.box(x - 1.1, 1.25, z - .8, x + .9, 1.8, z + .8, [.1, .14, .18], 5); }
  W.world = upload(g);
  const sTex = loadTex('site.jpg');
  W.tq.push({ b: texQuad([[-SW * S / 2, .1, -SH * S / 2], [SW * S / 2, .1, -SH * S / 2], [SW * S / 2, .1, SH * S / 2], [-SW * S / 2, .1, SH * S / 2]], [[0, 0], [1, 0], [1, 1], [0, 1]]), t: sTex, world: true });
}
function buildTower(k) {
  const t = TW[k], { cx, cz, w, d } = towerBox(k), g = new Geo(), H = NF * FH, top = POD + H;
  g.box(cx - w / 2 + .3, 0, cz - d / 2 + .3, cx + w / 2 - .3, POD - .4, cz + d / 2 - .3, [.5, .58, .62], 4);
  g.box(cx - w / 2 + .2, 4.4, cz - d / 2 + .2, cx + w / 2 - .2, 5.4, cz + d / 2 - .2, [.15, .27, .22], 0);
  g.prism(rrect(w + 1.6, d + 1.6, 2.8, 5), POD - .4, POD, C.white, 0, cx, cz, true);
  g.box(cx - w / 2 + 1.1, POD, cz - d / 2 + 1.1, cx + w / 2 - 1.1, top, cz + d / 2 - 1.1, [1, 1, 1], 1);
  const ring = rrect(w + 1.0, d + 1.0, 2.6, 5);
  for (let i = 1; i <= NF; i++) g.prism(ring, POD + i * FH - .17, POD + i * FH + .17, C.white, 0, cx, cz, true);
  for (let i = 0; i < NF; i++) { const y = POD + i * FH + .17; g.prism(rrect(w + .9, d + .9, 2.55, 5), y, y + 1.05, [.7, .8, .86, .28], 5, cx, cz); }
  const fw = 1.5, fd = 1.6;
  if (t.frame === 'w' || t.frame === 'e') { const x = t.frame === 'w' ? cx - w / 2 - .7 : cx + w / 2 + .7; g.box(x - fd / 2, 0, cz - d / 2 - .6, x + fd / 2, top + CROWN + 1, cz - d / 2 - .6 + fw, C.white, 0); g.box(x - fd / 2, 0, cz + d / 2 + .6 - fw, x + fd / 2, top + CROWN + 1, cz + d / 2 + .6, C.white, 0); g.box(x - fd / 2, top + CROWN - .5, cz - d / 2 - .6, x + fd / 2, top + CROWN + 1, cz + d / 2 + .6, C.white, 0); }
  else { const z = cz - d / 2 - .7; g.box(cx - w / 2 - .6, 0, z - fd / 2, cx - w / 2 - .6 + fw, top + CROWN + 1, z + fd / 2, C.white, 0); g.box(cx + w / 2 + .6 - fw, 0, z - fd / 2, cx + w / 2 + .6, top + CROWN + 1, z + fd / 2, C.white, 0); g.box(cx - w / 2 - .6, top + CROWN - .5, z - fd / 2, cx + w / 2 + .6, top + CROWN + 1, z + fd / 2, C.white, 0); }
  g.prism(rrect(w + 1.0, d + 1.0, 2.6, 5), top, top + CROWN, [.88, .87, .84], 0, cx, cz);
  g.prism(rrect(w + 1.3, d + 1.3, 2.8, 5), top + CROWN - .1, top + CROWN + .2, [1, .97, .9], 2, cx, cz);
  const L = 14 * .78, Hh = 7 * .78, yc = top + CROWN / 2;
  let q;
  if (t.frame === 'w') { const x = cx - w / 2 - .53, s = Math.min(1, (d - 4) / 14); q = [[x, yc - Hh / 2, cz - 7 * s], [x, yc - Hh / 2, cz + 7 * s], [x, yc + Hh / 2, cz + 7 * s], [x, yc + Hh / 2, cz - 7 * s]]; }
  else if (t.frame === 'e') { const x = cx + w / 2 + .53, s = Math.min(1, (d - 4) / 14); q = [[x, yc - Hh / 2, cz + 7 * s], [x, yc - Hh / 2, cz - 7 * s], [x, yc + Hh / 2, cz - 7 * s], [x, yc + Hh / 2, cz + 7 * s]]; }
  else { const z = cz - d / 2 - .53; q = [[cx + 7, yc - Hh / 2, z], [cx - 7, yc - Hh / 2, z], [cx - 7, yc + Hh / 2, z], [cx + 7, yc + Hh / 2, z]]; }
  void L;
  W.towers[k] = { buf: upload(g), cx, cz, w, d, hidden: false, logo: { b: texQuad(q, [[0, 1], [1, 1], [1, 0], [0, 0]]), t: W.logoTex, tower: k } };
}
function logoTexture() {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = '#efebe4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a2224'; c.fillStyle = '#2a2224'; c.lineWidth = 8;
    const lf = (a, l, wd) => { c.save(); c.translate(w / 2, 210); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wd, -l * .5, 0, -l); c.quadraticCurveTo(-wd, -l * .5, 0, 0); c.stroke(); c.restore(); };
    lf(0, 130, 36); lf(-.5, 112, 32); lf(.5, 112, 32); lf(-1.05, 90, 28); lf(1.05, 90, 28);
    c.textAlign = 'center'; c.font = '500 92px Georgia, serif'; c.fillText('LAVENDER SKYLINE', w / 2, 350); c.font = '400 46px Georgia, serif'; c.fillText('T O W E R S', w / 2, 420);
  });
}

/* ---------- units on the facade ---------- */
function unitSpans(k) {
  const t = TW[k], b = towerBox(k), len = t.long === 'x' ? b.w : b.d, out = {};
  for (const face in t.faces) {
    const letters = [...t.faces[face]], ar = letters.map(u => u === '_' ? 60 : (UMAP[k][u] && PL[UMAP[k][u]] ? PL[UMAP[k][u]].gross : 120)), tot = ar.reduce((a, c) => a + c, 0);
    let s = 0; letters.forEach((u, i) => { const L = ar[i] / tot * len; if (u !== '_') out[u] = { face, s0: s, s1: s + L }; s += L; });
  }
  return out;
}
function unitBox(k, f, u) {
  const b = towerBox(k), sp = unitSpans(k)[u]; if (!sp) return null;
  const y0 = POD + (f - 1) * FH + .2, y1 = y0 + FH - .4, o = .55;
  if (sp.face === 'n') return [b.cx - b.w / 2 + sp.s0, y0, b.cz - b.d / 2 - o, b.cx - b.w / 2 + sp.s1, y1, b.cz - 1.2];
  if (sp.face === 's') return [b.cx - b.w / 2 + sp.s0, y0, b.cz + 1.2, b.cx - b.w / 2 + sp.s1, y1, b.cz + b.d / 2 + o];
  if (sp.face === 'w') return [b.cx - b.w / 2 - o, y0, b.cz - b.d / 2 + sp.s0, b.cx - 1.2, y1, b.cz - b.d / 2 + sp.s1];
  return [b.cx + 1.2, y0, b.cz - b.d / 2 + sp.s0, b.cx + b.w / 2 + o, y1, b.cz - b.d / 2 + sp.s1];
}
let HL = null;
function buildHighlight() {
  if (HL) { HL.free(); HL = null; }
  if (!sel.tower || inApt()) return;
  const g = new Geo(), b = towerBox(sel.tower);
  if (sel.floor && FP[sel.tower] && FP[sel.tower].op) {
    const s = FP[sel.tower].S.find(x => x.n === sel.unit);
    if (s) { const y = floorY(), [x0, z0] = s.b[0], [x1, z1] = s.b[2], e = .3;
      for (const q of [[x0 - e, z0 - e, x1 + e, z0 + e], [x0 - e, z1 - e, x1 + e, z1 + e], [x0 - e, z0, x0 + e, z1], [x1 - e, z0, x1 + e, z1]]) g.box(b.cx + q[0], y + 2.3, b.cz + q[1], b.cx + q[2], y + 3.3, b.cz + q[3], [1, .77, .2], 2); }
  } else if (sel.floor) {
    const y0 = POD + (sel.floor - 1) * FH + .18;
    g.prism(rrect(b.w + 1.7, b.d + 1.7, 3, 5), y0, y0 + FH - .36, [.98, .74, .32, .62], 2, b.cx, b.cz);
    g.prism(rrect(b.w + 2.3, b.d + 2.3, 3.3, 5), y0 - .25, y0 + .05, [1, .9, .6, .95], 2, b.cx, b.cz); g.prism(rrect(b.w + 2.3, b.d + 2.3, 3.3, 5), y0 + FH - .41, y0 + FH - .11, [1, .9, .6, .95], 2, b.cx, b.cz);
    if (sel.unit) { const ub = unitBox(sel.tower, sel.floor, sel.unit); if (ub) g.box(ub[0] - .3, ub[1] - .1, ub[2] - .3, ub[3] + .3, ub[4] + .1, ub[5] + .3, [1, .84, .4, .85], 2); }
  } else {
    g.prism(rrect(b.w + 1.8, b.d + 1.8, 3, 5), .3, POD + NF * FH + CROWN + .8, [.79, .66, .43, .12], 0, b.cx, b.cz);
  }
  HL = upload(g);
}

/* ---------- one storey, furnished: the same model as on the world map (../m3d/p-lav-*.gz, made by tools/lavender-floors.py) ---------- */
const FP = {};
const floorY = () => POD + (sel.floor - 1) * FH;
const cutaway = () => mode === 'orbit' && sel.tower && sel.floor && FP[sel.tower] && FP[sel.tower].op ? FP[sel.tower] : null;
async function loadFloor(k) {
  if (FP[k] || !window.DecompressionStream) return;
  FP[k] = {};
  try {
    const [r, j] = await Promise.all([fetch('../m3d/p-lav-' + k.toLowerCase() + '.gz?v=2'), fetch('../m3d/floors.json?v=2').then(r => r.json())]);
    if (!r.ok) throw Error(r.status);
    let b = await r.arrayBuffer();
    if (new Uint8Array(b, 0, 2)[0] === 31) b = await new Response(new Response(b).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    const d = new DataView(b), n = d.getUint32(4, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))), v0 = 8 + n, i0 = v0 + h.nv * 20, t0 = i0 + h.ni * 4, q = h.R / 32767;
    const half = o => { const x = d.getUint16(o, true), e = x >> 10 & 31, m = x & 1023; return (x >> 15 ? -1 : 1) * (e ? 2 ** (e - 15) * (1 + m / 1024) : m / 16777216); };
    const op = [], tx = [];
    for (const g of h.g) for (let i = 0; i < g.n; i++) {
      const o = v0 + d.getUint32(i0 + (g.i + i) * 4, true) * 20, p = [d.getInt16(o, true) * q, d.getInt16(o + 2, true) * q, d.getInt16(o + 4, true) * q];
      if (g.k >= 0) tx.push(...p, half(o + 16), 1 - half(o + 18));
      else op.push(...p, d.getInt8(o + 8) / 127, d.getInt8(o + 9) / 127, d.getInt8(o + 10) / 127, d.getUint8(o + 12) / 255, d.getUint8(o + 13) / 255, d.getUint8(o + 14) / 255, 1, 0);
    }
    const mk = (a, s) => { const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return { b: buf, n: a.length / s }; };
    const url = URL.createObjectURL(new Blob([new Uint8Array(b, t0 + h.t[0][0], h.t[0][1])], { type: 'image/jpeg' }));
    Object.assign(FP[k], { S: j.lavender.S[k], tex: loadTex(url, () => URL.revokeObjectURL(url)), tx: mk(tx, 5), op: mk(op, 11) });
    buildHighlight(); if (sel.tower === k && mode === 'orbit') focusTower(k);
    dirty = true; cb.onFloor && cb.onFloor();
  } catch (e) { console.error(e); FP[k] = null; }
}

/* ---------- apartment ---------- */
let APT = null;
function decodeOcc(o) { const a = new Uint8Array(o.w * o.h); let p = 0, v = 0; for (const r of o.rle) { if (v) a.fill(1, p, p + r); p += r; v ^= 1; } return a; }
function buildApt(k, f, u) {
  freeApt();
  const id = UMAP[k][u], p = PL[id]; if (!p) return null;
  const m = p.mpp, Wd = p.w * m, Hd = p.h * m, b = towerBox(k), sp = unitSpans(k)[u];
  let fx = 0, fz = 0, tot = 0;
  for (const [x, y, w, h] of p.glass) { const L = Math.max(w, h); fx += ((x + w / 2) * m - Wd / 2) * L; fz += ((y + h / 2) * m - Hd / 2) * L; tot += L; }
  if (!tot) { fx = 0; fz = -1; } const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
  const out = { n: [0, -1], s: [0, 1], w: [-1, 0], e: [1, 0] }[sp.face];
  const rot = Math.atan2(out[0], out[1]) - Math.atan2(fx, fz), cs = Math.cos(rot), sn = Math.sin(rot);
  const ext = Math.abs(fx) * Wd / 2 + Math.abs(fz) * Hd / 2;
  const mid = (sp.s0 + sp.s1) / 2, y0 = POD + (f - 1) * FH + .17;
  let ax, az;
  if (sp.face === 'n') { ax = b.cx - b.w / 2 + mid; az = b.cz - b.d / 2 + .3 + ext; }
  else if (sp.face === 's') { ax = b.cx - b.w / 2 + mid; az = b.cz + b.d / 2 - .3 - ext; }
  else if (sp.face === 'w') { az = b.cz - b.d / 2 + mid; ax = b.cx - b.w / 2 + .3 + ext; }
  else { az = b.cz - b.d / 2 + mid; ax = b.cx + b.w / 2 - .3 - ext; }
  const T = (x, y, z) => [ax + x * cs + z * sn, y0 + y, az - x * sn + z * cs]; T.n = (x, y, z) => [x * cs + z * sn, y, -x * sn + z * cs];
  const X = (px) => px * m - Wd / 2, Z = (py) => py * m - Hd / 2;
  const g = new Geo();
  for (const [x, y, w, h] of p.walls) g.box(X(x), 0, Z(y), X(x + w), CEIL, Z(y + h), [.92, .9, .86], 0, T);
  for (const [x, y, w, h] of p.glass) { g.box(X(x), .1, Z(y), X(x + w), CEIL - .1, Z(y + h), [.74, .84, .9, .2], 5, T); g.box(X(x), 0, Z(y), X(x + w), .1, Z(y + h), [.17, .17, .17], 0, T); g.box(X(x), CEIL - .1, Z(y), X(x + w), CEIL, Z(y + h), [.17, .17, .17], 0, T); g.box(X(x), 1.04, Z(y), X(x + w), 1.1, Z(y + h), [.2, .2, .2], 0, T); }
  for (const [x, y, w, h, L] of p.furn) {
    const a = w * h * m * m, mn = Math.min(w, h) * m, mx = Math.max(w, h) * m, x0 = X(x), x1 = X(x + w), z0 = Z(y), z1 = Z(y + h);
    if (a > 1.6 && mn > 1.1) { g.box(x0, 0, z0, x1, .32, z1, [.42, .33, .27], 0, T); g.box(x0 + .05, .32, z0 + .05, x1 - .05, .55, z1 - .05, [.88, .85, .8], 0, T); }
    else if (mx / Math.max(mn, .05) > 2.6 && mx > 1.1) { g.box(x0, 0, z0, x1, .86, z1, [.25, .23, .22], 0, T); g.box(x0 - .01, .86, z0 - .01, x1 + .01, .9, z1 + .01, [.88, .85, .78], 0, T); }
    else if (L < 42) g.box(x0, 0, z0, x1, .55, z1, [.15, .14, .14], 0, T);
    else g.box(x0, 0, z0, x1, .46, z1, [.45, .36, .29], 0, T);
  }
  const occ = decodeOcc(p.occ), gs = p.occ.g, step = Math.max(1, Math.round(1.7 / (gs * m)));
  for (let j = 1; j < p.occ.h - 1; j += step) for (let i = 1; i < p.occ.w - 1; i += step) if (!occ[j * p.occ.w + i]) { const x = X((i + .5) * gs), z = Z((j + .5) * gs); g.box(x - .06, CEIL - .02, z - .06, x + .06, CEIL - .005, z + .06, [1, .96, .86], 2, T); }
  const pl = rrect(b.w + 1.0, b.d + 1.0, 2.6, 5); g.prism(pl, y0 - .35, y0 - .01, [.84, .82, .78], 0, b.cx, b.cz, true); g.prism(pl, y0 + CEIL + .02, y0 + CEIL + .36, [.9, .88, .85], 0, b.cx, b.cz, true);
  const corners = [T(-Wd / 2, .015, -Hd / 2), T(Wd / 2, .015, -Hd / 2), T(Wd / 2, .015, Hd / 2), T(-Wd / 2, .015, Hd / 2)];
  const ceilC = [T(-Wd / 2, CEIL, -Hd / 2), T(Wd / 2, CEIL, -Hd / 2), T(Wd / 2, CEIL, Hd / 2), T(-Wd / 2, CEIL, Hd / 2)];
  const uv = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const pts = (p.pts || []).map(([ex, ey, ang], i) => { const w = T(X(ex), 0, Z(ey)), dl = T.n(Math.cos(ang), 0, Math.sin(ang)); return { i, pos: [w[0], y0 + EYE, w[2]], yaw: Math.atan2(-dl[0], -dl[2]) }; });
  APT = { k, f, u, id, p, buf: upload(g), floorQ: texQuad(corners, uv), ceilQ: texQuad(ceilC, uv), tex: loadTex('t/' + id + '.jpg'), mask: loadTex('t/' + id + '_m.png'),
    T, rot, ax, az, y0, m, Wd, Hd, occ, pts, center: T(0, 0, 0), span: Math.max(Wd, Hd) };
  const o = p.occ, free = (x, z) => { const [, , i, j] = toCell(x, z); if (i < 0 || j < 0 || i >= o.w || j >= o.h) return 0; return occ[j * o.w + i] === 1 ? -1 : 1; };
  const N = 48, reach = (pt, y) => { const dx = -Math.sin(y), dz = -Math.cos(y); let d = .35; for (; d < 14; d += .15) { const f = free(pt.pos[0] + dx * d, pt.pos[2] + dz * d); if (f === 0) return d + 4; if (f < 0) return d; } return d; };
  for (const pt of pts) {
    const sc = []; for (let i = 0; i < N; i++) sc.push(reach(pt, i / N * Math.PI * 2));
    const sm = sc.map((_, i) => { let t = 0; for (let k = -4; k <= 4; k++) t += sc[(i + k + N) % N] * (5 - Math.abs(k)); return t; });
    let bi = 0; sm.forEach((v, i) => { if (v > sm[bi]) bi = i; });
    const gi = Math.round((((pt.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * N) % N;
    if (sm[gi] < sm[bi] * .75) pt.yaw = bi / N * Math.PI * 2;
  }
  return APT;
}
function freeApt() { if (!APT) return; APT.buf.free(); [APT.floorQ, APT.ceilQ].forEach(b => gl.deleteBuffer(b)); gl.deleteTexture(APT.tex); gl.deleteTexture(APT.mask); APT = null; }
function toLocal(x, z) { const dx = x - APT.ax, dz = z - APT.az, c = Math.cos(-APT.rot), s = Math.sin(-APT.rot); return [dx * c + dz * s, -dx * s + dz * c]; }
function toCell(x, z) { const [lx, lz] = toLocal(x, z), px = (lx + APT.Wd / 2) / APT.m, py = (lz + APT.Hd / 2) / APT.m; return [px, py, Math.floor(px / APT.p.occ.g), Math.floor(py / APT.p.occ.g)]; }
function blocked(x, z) {
  if (mode === 'walk' && APT) { const [, , i, j] = toCell(x, z), o = APT.p.occ; if (i < 0 || j < 0 || i >= o.w || j >= o.h) return true; return APT.occ[j * o.w + i] === 1; }
  if (mode === 'street') { for (const k in TW) { const b = towerBox(k); if (Math.abs(x - b.cx) < b.w / 2 + 1.6 && Math.abs(z - b.cz) < b.d / 2 + 1.6) return true; } return Math.abs(x) > 600 || Math.abs(z) > 600; }
  return false;
}

/* ---------- state, camera ---------- */
let mode = 'orbit', sel = { tower: null, floor: null, unit: null }, lowWalls = true, stereo = false, xr = null;
const cam = { o: { tgt: [0, 40, -6], yaw: .75, pitch: .42, dist: 260 }, a: { yaw: .6, pitch: .95, dist: 18 }, pl: { dist: 26 }, fp: { pos: [0, EYE, 0], yaw: 0, pitch: 0, fov: 1.25 }, auto: true, idle: 0 };
let cur = null, anim = null, VP = null, iVP = null, cb = {}, joy = [0, 0], keys = {}, walkTo = null, hold = false;
const inApt = () => !!APT && (mode === 'a3d' || mode === 'plan' || mode === 'pano' || mode === 'walk');
function dir(yaw, pitch) { const cp = Math.cos(pitch); return [-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp]; }
function view() {
  if (mode === 'orbit') { const o = cam.o, cp = Math.cos(o.pitch); return { eye: [o.tgt[0] + o.dist * cp * Math.sin(o.yaw), o.tgt[1] + o.dist * Math.sin(o.pitch), o.tgt[2] + o.dist * cp * Math.cos(o.yaw)], tgt: o.tgt.slice(), up: [0, 1, 0], fov: .78, cut: 1e4 }; }
  if (mode === 'a3d') { const o = cam.a, c = APT.center, t = [c[0], APT.y0 + .6, c[2]], cp = Math.cos(o.pitch); return { eye: [t[0] + o.dist * cp * Math.sin(o.yaw), t[1] + o.dist * Math.sin(o.pitch), t[2] + o.dist * cp * Math.cos(o.yaw)], tgt: t, up: [0, 1, 0], fov: .78, cut: APT.y0 + (lowWalls ? 1.3 : CEIL - .02) }; }
  if (mode === 'plan') { const c = APT.center, up = [-Math.sin(APT.rot), 0, -Math.cos(APT.rot)]; return { eye: [c[0], APT.y0 + cam.pl.dist, c[2]], tgt: [c[0] + up[0] * .001, APT.y0, c[2] + up[2] * .001], up, fov: .78, cut: APT.y0 + 1.3 }; }
  const f = cam.fp, d = dir(f.yaw, f.pitch); return { eye: f.pos.slice(), tgt: V.add(f.pos, d), up: [0, 1, 0], fov: f.fov, cut: 1e4 };
}
function go(m, opt) {
  const from = cur ? { ...cur } : null; opt = opt || {};
  if (m === 'orbit' && APT && !opt.keepApt) { freeApt(); for (const k in W.towers) W.towers[k].hidden = false; }
  if ((m === 'pano' || m === 'walk') && APT && opt.point != null) { const pt = APT.pts[opt.point]; if (pt) { cam.fp.pos = pt.pos.slice(); cam.fp.yaw = pt.yaw; cam.fp.pitch = -.04; } }
  if (m === 'street') { const [x, z] = th(275, 205); cam.fp.pos = [x, 1.7, z]; cam.fp.yaw = Math.atan2(x, -(18 - z)); cam.fp.pitch = .25; cam.fp.fov = 1.2; }
  mode = m; anim = from ? { from, t0: performance.now(), dur: opt.instant ? 1 : 750 } : null; walkTo = null; dirty = true;
  if (m !== 'orbit') cam.auto = false;
  buildHighlight(); cb.onMode && cb.onMode(mode);
}
function focusTower(k) {
  if (!k) { cam.o.tgt = [0, 40, -6]; cam.o.dist = 260; cam.o.pitch = .42; }
  else { const b = towerBox(k), y = sel.floor ? POD + (sel.floor - .5) * FH : 55; cam.o.tgt = [b.cx, y, b.cz]; cam.o.dist = sel.floor ? 125 : 185; cam.o.pitch = sel.floor ? .22 : .3;
    if (cutaway()) { const tall = cv.clientHeight > cv.clientWidth, lx = TW[k].long === 'x'; cam.auto = false; cam.o.tgt[1] = floorY() - (tall ? 6 : 0); cam.o.dist = tall ? 118 : 84; cam.o.pitch = tall ? 1.12 : .95; cam.o.yaw = (lx ? 0 : Math.PI / 2) + (tall ? Math.PI / 2 - .12 : .2); const from = cur ? { ...cur } : null; anim = from ? { from, t0: performance.now(), dur: 700 } : null; dirty = true; return; }
    const facing = sel.unit ? unitSpans(k)[sel.unit].face : (TW[k].long === 'x' ? 'n' : 'w'); cam.o.yaw = { n: Math.PI, s: 0, w: -Math.PI / 2, e: Math.PI / 2 }[facing] + .35; }
  const from = cur ? { ...cur } : null; if (mode !== 'orbit') go('orbit'); else anim = from ? { from, t0: performance.now(), dur: 900 } : null; dirty = true;
}

/* ---------- render ---------- */
function setU(P, v) {
  gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, new Float32Array(v.VP));
  const ext2 = mode === 'orbit' || mode === 'street', fog = mode === 'orbit' ? .0011 : mode === 'street' ? .0016 : (mode === 'pano' || mode === 'walk') ? .0009 : .0006;
  const fc = night ? [.08, .1, .17] : [.84, .86, .86];
  if (P.U.uL) { gl.uniform3fv(P.U.uL, V.nz([-.55, .72, .42])); gl.uniform1f(P.U.uN, night ? 1 : 0); gl.uniform1f(P.U.uIn, inApt() && (mode === 'pano' || mode === 'walk') ? 1 : 0); }
  if (P.U.uGh) gl.uniform1f(P.U.uGh, 1);
  gl.uniform3fv(P.U.uE, v.eye); gl.uniform1f(P.U.uFog, fog); gl.uniform3fv(P.U.uFogC, fc); gl.uniform1f(P.U.uCut, v.cut); void ext2;
}
const ghost = k => mode === 'orbit' && !!sel.tower && k !== sel.tower;
function renderView(v, vx, vy, vw, vh) {
  gl.viewport(vx, vy, vw, vh);
  const pano = mode === 'pano' || mode === 'walk' || mode === 'street';
  const near = pano ? .05 : mode === 'orbit' ? 1 : .2, far = mode === 'orbit' || pano ? 3500 : 600;
  v.VP = v.VPx || mul(persp(effFov(v.fov, vw / vh), vw / vh, near, far), look(v.eye, v.tgt, v.up));
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
  setU(PM, v); [0, 1, 2, 3].forEach(i => gl.enableVertexAttribArray(i));
  const showWorld = true;
  if (showWorld) drawM(W.world.op);
  gl.uniform1f(PM.U.uGh, 1);
  const cf = cutaway(), at = cf && [W.towers[sel.tower].cx, floorY(), W.towers[sel.tower].cz];
  if (cf) gl.uniform1f(PM.U.uCut, at[1] - .2);
  for (const k in W.towers) if (!W.towers[k].hidden && !ghost(k)) drawM(W.towers[k].buf.op);
  if (cf) { gl.uniform1f(PM.U.uCut, v.cut); gl.uniform3fv(PM.U.uO, at); drawM(cf.op); gl.uniform3f(PM.U.uO, 0, 0, 0); }
  if (APT && inApt()) drawM(APT.buf.op);
  gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3);
  setU(PT, v); gl.uniform1i(PT.U.uT, 0); gl.uniform1i(PT.U.uK, 1);
  for (const q of W.tq) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q.t); gl.uniform1f(PT.U.uUT, 1); gl.uniform1f(PT.U.uUK, 0); gl.uniform3fv(PT.U.uTint, night ? [.42, .45, .55] : [1, 1, 1]); drawT(q); }
  for (const k in W.towers) { const t = W.towers[k]; if (t.hidden || ghost(k) || cf) continue; gl.bindTexture(gl.TEXTURE_2D, W.logoTex); gl.uniform1f(PT.U.uUK, 0); gl.uniform3fv(PT.U.uTint, night ? [1.1, 1.08, 1.0] : [1, 1, 1]); drawT(t.logo); }
  if (cf) { gl.bindTexture(gl.TEXTURE_2D, cf.tex); gl.uniform3fv(PT.U.uTint, night ? [.85, .8, .72] : [1, 1, 1]); gl.uniform3fv(PT.U.uO, at); drawT(cf.tx, cf.tx.n); gl.uniform3f(PT.U.uO, 0, 0, 0); }
  if (APT && inApt()) {
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, APT.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, APT.mask);
    gl.uniform1f(PT.U.uUT, 1); gl.uniform1f(PT.U.uUK, 1); gl.uniform3fv(PT.U.uTint, night ? [.85, .8, .72] : [1, 1, 1]); drawT({ b: APT.floorQ });
    if (mode === 'pano' || mode === 'walk') { gl.uniform1f(PT.U.uUT, 0); gl.uniform3fv(PT.U.uTint, night ? [.75, .72, .66] : [.97, .96, .94]); drawT({ b: APT.ceilQ }); }
    gl.activeTexture(gl.TEXTURE0);
  }
  gl.enableVertexAttribArray(2); gl.enableVertexAttribArray(3);
  setU(PM, v); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  drawM(W.world.tr);
  gl.uniform1f(PM.U.uGh, 1);
  if (cf) gl.uniform1f(PM.U.uCut, at[1] - .2);
  for (const k in W.towers) if (!W.towers[k].hidden && !ghost(k)) drawM(W.towers[k].buf.tr);
  gl.uniform1f(PM.U.uCut, v.cut);
  if (APT && inApt()) drawM(APT.buf.tr);
  if (HL) { drawM(HL.op); drawM(HL.tr); }
  const gs = Object.keys(W.towers).filter(k => !W.towers[k].hidden && !cf && ghost(k));
  if (gs.length) { gl.uniform1f(PM.U.uGh, .1); gl.depthMask(true); gs.forEach(k => drawM(W.towers[k].buf.op)); gl.depthMask(false); gl.uniform1f(PM.U.uGh, .05); gs.forEach(k => drawM(W.towers[k].buf.tr)); gl.uniform1f(PM.U.uGh, 1); }
  gl.depthMask(true); gl.disable(gl.BLEND);
}
function stepMove(dt) {
  const f = cam.fp; let mx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy[0], mz = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - joy[1];
  if (hold) mz += 1;
  const sp = (keys.run ? 4.2 : mode === 'street' ? 3.2 : 1.9) * dt;
  if (walkTo && !mx && !mz) { const dx = walkTo[0] - f.pos[0], dz = walkTo[1] - f.pos[2], L = Math.hypot(dx, dz); if (L < .2) walkTo = null; else { const s = Math.min(L, 2.4 * dt), nx = f.pos[0] + dx / L * s, nz = f.pos[2] + dz / L * s; if (blocked(nx, nz)) walkTo = null; else { f.pos[0] = nx; f.pos[2] = nz; } } return true; }
  if (!mx && !mz) return false;
  walkTo = null; const yaw = f.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  const vx = (fx * mz + rx * mx) * sp, vz = (fz * mz + rz * mx) * sp;
  if (!blocked(f.pos[0] + vx, f.pos[2])) f.pos[0] += vx; if (!blocked(f.pos[0], f.pos[2] + vz)) f.pos[2] += vz;
  return true;
}
let last = 0;
function frame(now) {
  if (xr) return;
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  resize();
  if (mode === 'orbit') { cam.idle += dt; if (cam.idle > 8 && !sel.tower) cam.auto = true; if (cam.auto) { cam.o.yaw += dt * .08; dirty = true; } }
  if ((mode === 'walk' || mode === 'street') && stepMove(dt)) dirty = true;
  if (oriQ && (mode === 'pano' || mode === 'walk')) dirty = true;
  if (anim || dirty) {
    let v = view();
    if (anim) { let t = Math.min(1, (now - anim.t0) / anim.dur); t = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; const f = anim.from;
      v = { eye: V.lerp(f.eye, v.eye, t), tgt: V.lerp(f.tgt, v.tgt, t), up: V.nz(V.add(V.lerp(f.up, v.up, t), [0, 1e-3, 0])), fov: f.fov + (v.fov - f.fov) * t, cut: t < .5 ? Math.max(f.cut, v.cut) : v.cut };
      if (t >= 1) anim = null; }
    if (oriQ && !anim && (mode === 'pano' || mode === 'walk')) { const d = oriDir(); v.tgt = V.add(v.eye, d.f); v.up = d.u; }
    cur = v;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (stereo) {
      const w = cv.width / 2, h = cv.height, fw = V.nz(V.sub(v.tgt, v.eye)), rt = V.nz(V.cr(fw, v.up));
      for (const [s, x] of [[-1, 0], [1, w]]) { const off = V.sc(rt, s * .032), vv = { ...v, eye: V.add(v.eye, off), tgt: V.add(v.tgt, off), fov: 1.45 }; renderView(vv, x, 0, w, h); }
      VP = mul(persp(effFov(v.fov, cv.width / cv.height), cv.width / cv.height, .2, 3500), look(v.eye, v.tgt, v.up));
    } else { renderView(v, 0, 0, cv.width, cv.height); VP = v.VP; }
    iVP = inv(VP); cb.onFrame && cb.onFrame(); dirty = false;
  }
  requestAnimationFrame(frame);
}
function resize() { const d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); dirty = true; } }

/* ---------- picking ---------- */
function ray(cx, cy) { const r = cv.getBoundingClientRect(), x = (cx - r.left) / r.width * 2 - 1, y = -((cy - r.top) / r.height * 2 - 1); const a = xf(iVP, [x, y, -1]), b = xf(iVP, [x, y, 1]); return { o: a.slice(0, 3), d: V.nz(V.sub(b.slice(0, 3), a.slice(0, 3))) }; }
function hitBox(R, b) { let t0 = -1e9, t1 = 1e9; for (let i = 0; i < 3; i++) { const inv2 = 1 / (R.d[i] || 1e-9); let ta = (b[i] - R.o[i]) * inv2, tb = (b[i + 3] - R.o[i]) * inv2; if (ta > tb) [ta, tb] = [tb, ta]; t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); } return t1 >= t0 && t1 > 0 ? Math.max(t0, 0) : null; }
function tap(cx, cy) {
  if (!iVP) return;
  const R = ray(cx, cy);
  if (mode === 'orbit') {
    let best = null;
    for (const k in TW) { const b = towerBox(k), bb = [b.cx - b.w / 2 - .6, 0, b.cz - b.d / 2 - .6, b.cx + b.w / 2 + .6, POD + NF * FH + CROWN, b.cz + b.d / 2 + .6], t = hitBox(R, bb); if (t != null && (!best || (k === sel.tower) || (best.k !== sel.tower && t < best.t))) best = { k, t, b, bb }; }
    if (!best) { cb.onPick && cb.onPick(null); return; }
    const c = cutaway();
    if (c) { const b = towerBox(sel.tower), t = (floorY() + 1.4 - R.o[1]) / R.d[1], x = R.o[0] + R.d[0] * t - b.cx, z = R.o[2] + R.d[2] * t - b.cz, u = t > 0 && c.S.find(s => x >= s.b[0][0] && x <= s.b[2][0] && z >= s.b[0][1] && z <= s.b[2][1]); if (u) { cb.onPick && cb.onPick({ tower: sel.tower, floor: sel.floor, unit: u.n }); return; } }
    const p = V.add(R.o, V.sc(R.d, best.t)), k = best.k, b = best.b;
    if (sel.tower !== k) { cb.onPick && cb.onPick({ tower: k }); return; }
    const f = Math.max(1, Math.min(NF, Math.floor((p[1] - POD) / FH) + 1));
    if (p[1] < POD) { cb.onPick && cb.onPick({ tower: k }); return; }
    const t = TW[k], spans = unitSpans(k); let face;
    const ex = [Math.abs(p[0] - (b.cx - b.w / 2)), Math.abs(p[0] - (b.cx + b.w / 2)), Math.abs(p[2] - (b.cz - b.d / 2)), Math.abs(p[2] - (b.cz + b.d / 2))];
    if (t.long === 'x') face = p[2] < b.cz ? 'n' : 's'; else face = p[0] < b.cx ? 'w' : 'e'; void ex;
    const along = t.long === 'x' ? p[0] - (b.cx - b.w / 2) : p[2] - (b.cz - b.d / 2);
    let unit = null; for (const u in spans) { const s = spans[u]; if (s.face === face && along >= s.s0 && along <= s.s1) unit = u; }
    cb.onPick && cb.onPick({ tower: k, floor: f, unit });
    return;
  }
  if ((mode === 'walk' || mode === 'street') && R.d[1] < -.01) {
    const y = mode === 'walk' ? APT.y0 : 0, t = (y - R.o[1]) / R.d[1]; if (t > 0) { const p = V.add(R.o, V.sc(R.d, t)); if (!blocked(p[0], p[2])) walkTo = [p[0], p[2]]; }
  }
}

/* ---------- input ---------- */
const ptr = new Map(); let pinch0 = 0, val0 = 0, drag = null;
function bindInput() {
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture && cv.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); drag = { x: e.clientX, y: e.clientY, t: performance.now(), mv: false }; cam.auto = false; cam.idle = 0;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); val0 = mode === 'orbit' ? cam.o.dist : mode === 'a3d' ? cam.a.dist : mode === 'plan' ? cam.pl.dist : cam.fp.fov; }
    if (stereo) hold = true; });
  cv.addEventListener('pointermove', e => {
    if (!ptr.has(e.pointerId)) return; const p = ptr.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (drag && Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 7) { drag.mv = true; hold = false; }
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0 > 0) zoom(val0 * pinch0 / d); return; }
    const k = 1 / Math.min(cv.clientWidth, cv.clientHeight);
    if (mode === 'orbit') { cam.o.yaw -= dx * k * 4; cam.o.pitch = Math.max(.05, Math.min(1.45, cam.o.pitch + dy * k * 3)); }
    else if (mode === 'a3d') { cam.a.yaw -= dx * k * 4; cam.a.pitch = Math.max(.2, Math.min(1.5, cam.a.pitch + dy * k * 3)); }
    else if (mode === 'plan') { }
    else if (!oriQ) { const s = cam.fp.fov * k * 1.1; cam.fp.yaw += dx * s; cam.fp.pitch = Math.max(-1.25, Math.min(1.25, cam.fp.pitch + dy * s)); }
    anim = null; dirty = true;
  });
  const up = e => { ptr.delete(e.pointerId); if (ptr.size < 2) pinch0 = 0; if (stereo) hold = false; if (drag && !drag.mv && performance.now() - drag.t < 400 && ptr.size === 0) tap(e.clientX, e.clientY); if (!ptr.size) drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); const v = mode === 'orbit' ? cam.o.dist : mode === 'a3d' ? cam.a.dist : mode === 'plan' ? cam.pl.dist : cam.fp.fov; zoom(v * Math.exp(e.deltaY * .0015)); }, { passive: false });
  const map = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r', shift: 'run' };
  addEventListener('keydown', e => { const a = map[(e.key || '').toLowerCase()]; if (!a || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return; if (mode === 'walk' || mode === 'street') { keys[a] = true; e.preventDefault(); } });
  addEventListener('keyup', e => { const a = map[(e.key || '').toLowerCase()]; if (a) keys[a] = false; });
  addEventListener('resize', () => dirty = true);
}
function zoom(v) {
  if (mode === 'orbit') cam.o.dist = Math.max(30, Math.min(900, v));
  else if (mode === 'a3d') cam.a.dist = Math.max(6, Math.min(60, v));
  else if (mode === 'plan') cam.pl.dist = Math.max(8, Math.min(70, v));
  else cam.fp.fov = Math.max(.55, Math.min(1.7, v));
  anim = null; dirty = true;
}

/* ---------- VR ---------- */
let oriQ = null, oriOff = 0;
function onOri(e) { if (e.alpha == null) return; const first = !oriQ; oriQ = [e.alpha, e.beta, e.gamma]; if (first) oriOff = cam.fp.yaw - e.alpha * Math.PI / 180; }
function oriDir() {
  const a = oriQ[0] * Math.PI / 180 + oriOff, b = oriQ[1] * Math.PI / 180, g = oriQ[2] * Math.PI / 180, so = ((screen.orientation && screen.orientation.angle) || 0) * Math.PI / 180;
  const q = qEuler(b, a, -g); const q1 = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]; let r = qMul(q, q1); r = qMul(r, [0, 0, Math.sin(-so / 2), Math.cos(-so / 2)]);
  return { f: qRot(r, [0, 0, -1]), u: qRot(r, [0, 1, 0]) };
}
function qEuler(x, y, z) { const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2), s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2); return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3]; }
function qMul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; }
function qRot(q, v) { const [x, y, z, w] = q, ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2]; return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x]; }
async function vr(on) {
  if (on === false) { stereo = false; oriQ = null; removeEventListener('deviceorientation', onOri); dirty = true; cb.onVR && cb.onVR(false); return; }
  if (mode === 'orbit' || mode === 'a3d' || mode === 'plan') { if (APT) go('pano', { point: 0, instant: true }); else go('street', { instant: true }); }
  let ok = false; try { ok = !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-vr')); } catch (e) { ok = false; }
  if (ok) { try { await startXR(); return; } catch (e) { /* fall back */ } }
  stereo = true; try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) DeviceOrientationEvent.requestPermission().catch(() => {}); } catch (e) {}
  addEventListener('deviceorientation', onOri); dirty = true; cb.onVR && cb.onVR(true);
}
async function startXR() {
  const s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
  if (gl.makeXRCompatible) await gl.makeXRCompatible();
  s.updateRenderState({ baseLayer: new XRWebGLLayer(s, gl) });
  let ref0; try { ref0 = await s.requestReferenceSpace('local-floor'); } catch (e) { ref0 = await s.requestReferenceSpace('local'); }
  const f = cam.fp;
  xr = { s, ref0, base: [f.pos[0], mode === 'street' ? 0 : APT.y0, f.pos[2]], yaw: f.yaw };
  const mkRef = () => { const a = -xr.yaw, c = Math.cos(a), sn = Math.sin(a), px = -xr.base[0], pz = -xr.base[2];
    return xr.ref0.getOffsetReferenceSpace(new XRRigidTransform({ x: px * c + pz * sn, y: -xr.base[1], z: -px * sn + pz * c }, { x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) })); };
  xr.ref = mkRef(); cb.onVR && cb.onVR(true);
  s.addEventListener('select', () => { xr.step = true; });
  s.addEventListener('squeeze', () => { xr.yaw += Math.PI / 4; xr.ref = mkRef(); });
  s.addEventListener('end', () => { xr = null; cb.onVR && cb.onVR(false); dirty = true; requestAnimationFrame(frame); });
  const loopXR = (t, fr) => {
    if (!xr) return; s.requestAnimationFrame(loopXR);
    const pose = fr.getViewerPose(xr.ref); if (!pose) return;
    if (xr.step) { xr.step = false; const m = pose.transform.matrix, dx = -m[8], dz = -m[10], L = Math.hypot(dx, dz) || 1, p = pose.transform.position;
      if (!blocked(p.x + dx / L * 1.2, p.z + dz / L * 1.2)) { xr.base[0] += dx / L * 1.2; xr.base[2] += dz / L * 1.2; xr.ref = mkRef(); } }
    const L = s.renderState.baseLayer; gl.bindFramebuffer(gl.FRAMEBUFFER, L.framebuffer);
    gl.clearColor(night ? .05 : .62, night ? .07 : .76, night ? .14 : .9, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const vw of pose.views) { const vp = L.getViewport(vw), P = Array.from(vw.projectionMatrix), Vm = Array.from(vw.transform.inverse.matrix), p = vw.transform.position;
      renderView({ eye: [p.x, p.y, p.z], tgt: [0, 0, 0], up: [0, 1, 0], fov: 1, cut: 1e4, VPx: mul(P, Vm) }, vp.x, vp.y, vp.width, vp.height); }
  };
  s.requestAnimationFrame(loopXR);
}

/* ---------- public API ---------- */
E.init = function (canvas, opts) {
  cv = canvas; plans = opts.plans || []; plans.forEach(p => PL[p.id] = p); cb = opts;
  gl = cv.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: false, xrCompatible: true }) || cv.getContext('experimental-webgl');
  if (!gl) throw new Error('no-webgl');
  PM = prog(VSM, FSM, ['aP', 'aN', 'aC', 'aM']); PT = prog(VST, FST, ['aP', 'aU']);
  W.logoTex = logoTexture(); buildWorld(); Object.keys(TW).forEach(buildTower); bindInput();
  requestAnimationFrame(frame); return E;
};
E.select = function (s) {
  Object.assign(sel, s); if (s.tower === null) { sel.floor = null; sel.unit = null; }
  const only = 'unit' in s && Object.keys(s).length === 1 && cutaway();
  buildHighlight(); if (!only) focusTower(sel.tower); if (sel.tower) loadFloor(sel.tower); dirty = true;
};
E.enter = function (k, f, u) {
  const a = buildApt(k, f, u); if (!a) return false;
  for (const t in W.towers) W.towers[t].hidden = t === k;
  cam.a.yaw = a.rot + Math.PI * .85; cam.a.dist = a.span * 1.25; cam.a.pitch = .95; cam.pl.dist = a.span * 1.45;
  go('a3d'); return true;
};
E.exit = function () { go('orbit'); focusTower(sel.tower); };
E.mode = function (m, opt) { if ((m === 'pano' || m === 'walk') && opt == null) opt = { point: 0 }; go(m, opt); };
E.setNight = function (n) { night = n; dirty = true; };
E.toggleWalls = function () { lowWalls = !lowWalls; dirty = true; return lowWalls; };
E.joy = function (x, y) { joy = [x, y]; };
E.vr = vr;
E.state = () => ({ mode, sel: { ...sel }, apt: APT ? { k: APT.k, f: APT.f, u: APT.u, id: APT.id, pts: APT.pts.length } : null, night, lowWalls, stereo, xr: !!xr });
E.project = function (p) { if (!VP) return null; const q = xf(VP, p); if (q[3] <= 0) return null; return [(q[0] * .5 + .5) * cv.clientWidth, (1 - (q[1] * .5 + .5)) * cv.clientHeight]; };
E.towerTop = k => { const b = towerBox(k); return [b.cx, POD + NF * FH + CROWN + 4, b.cz]; };
E.unitPos = () => { const c = cutaway(); if (!c) return []; const b = towerBox(sel.tower); return c.S.map(s => ({ u: s.n, p: [b.cx + (s.b[0][0] + s.b[2][0]) / 2, floorY() + 3, b.cz + (s.b[0][1] + s.b[2][1]) / 2] })); };
E.pointPos = i => APT && APT.pts[i] ? [APT.pts[i].pos[0], APT.y0 + 1.1, APT.pts[i].pos[2]] : null;
E.mini = function (c, img) {
  if (!APT || !c) return; const g = c.getContext('2d'), p = APT.p, s = Math.min(c.width / p.w, c.height / p.h), ox = (c.width - p.w * s) / 2, oy = (c.height - p.h * s) / 2;
  g.clearRect(0, 0, c.width, c.height); g.fillStyle = 'rgba(255,255,255,.94)'; g.fillRect(0, 0, c.width, c.height);
  if (img && img.complete && img.naturalWidth) g.drawImage(img, ox, oy, p.w * s, p.h * s);
  g.font = '700 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  APT.pts.forEach((pt, i) => { const [px, py] = toCell(pt.pos[0], pt.pos[2]); g.fillStyle = 'rgba(42,34,36,.85)'; g.beginPath(); g.arc(ox + px * s, oy + py * s, 9, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(String(i + 1), ox + px * s, oy + py * s + .5); });
  if (mode === 'pano' || mode === 'walk') {
    const [px, py] = toCell(cam.fp.pos[0], cam.fp.pos[2]), x = ox + px * s, y = oy + py * s, yaw = (oriQ ? Math.atan2(-cur.tgt[0] + cur.eye[0], -cur.tgt[2] + cur.eye[2]) : cam.fp.yaw) - APT.rot;
    g.fillStyle = 'rgba(160,140,120,.45)'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 34, -Math.PI / 2 - yaw - .55, -Math.PI / 2 - yaw + .55); g.closePath(); g.fill();
    g.fillStyle = '#a08c78'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  }
};
E.dirty = () => { dirty = true; };
E.view = () => cur;
})();
