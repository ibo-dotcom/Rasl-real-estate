/* Lavender Skyline Towers — self-contained WebGL engine (no external libraries).
   Exterior: towers A, B, C on the catalogue's site plan; tower → floor → unit selection.
   Interior: every apartment type extruded from the catalogue floor plans; 3D, plan, 360°, walk, VR. */
(function () {
'use strict';
const S = 0.16, SW = 861, SH = 679, POD = 6.4, FH = 3.2, NF = 31, CROWN = 9.5, CEIL = 2.95, EYE = 1.6;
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
const FSM = `#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 vP;varying vec3 vN;varying vec4 vC;varying float vM;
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
  float px=clamp(fwidth(fu)*1.5,0.0,1.0),fm=mix(step(fc,.045),.06,px);
  float fr2=pow(1.0-max(dot(n,vd),0.0),3.0);
  vec3 g=mix(vec3(.10,.145,.20),vec3(.27,.36,.46),clamp(.12+vP.y/150.0+.34*h2(vec2(c*.37,r))*(1.0-px*.6),0.0,1.0));
  g+=vec3(.20,.16,.10)*step(.82,h2(vec2(c*1.7,r*3.1)))*(1.0-px)*(1.0-uN);
  g=mix(g,vec3(.62,.73,.84),clamp(fr2*.75,0.0,.6)*(1.0-uN*.85));
  col=mix(g*(sky*.95+sun*dif*.5+.2),vec3(.16,.17,.19)*(sky+.2),fm)*mix(.5,1.0,smoothstep(1.0,.5,fr));
  float lit=step(.48,h2(vec2(c,r)+floor(vP.x/40.0)+floor(vP.z/40.0)*7.0));
  em=uN*lit*(1.0-fm)*mix(vec3(1.0,.74,.42),vec3(1.0,.9,.75),h2(vec2(r,c)))*.95;
 }else if(vM>1.5&&vM<2.5){em=b*(.15+uN*1.4);}
 else if(vM>2.5&&vM<3.5){float u=abs(n.x)>.5?vP.z:vP.x;float lit=step(.6,h2(vec2(floor(u/3.5),floor(vP.y/3.1))));if(abs(n.y)<.5)em=uN*lit*vec3(1.0,.78,.5)*.75;col=1.0-exp(-col*1.35);col=mix(col,col*.45,uN);}
 else if(vM>3.5&&vM<4.5){float u=abs(n.x)>.5?vP.z:vP.x;float fm=step(fract(u/3.0),.05);float hh=clamp(vP.y/4.4,0.0,1.0);col=mix(mix(vec3(.62,.47,.30),vec3(.95,.78,.52),hh)*(.72+.35*h2(vec2(floor(u/3.0),2.0))),vec3(.20,.19,.18),fm);em=(1.0-fm)*vec3(1.0,.80,.52)*mix(.10,.75,uN);}
 else if(vM>5.5&&vM<6.5){col*=.90+.16*h2(floor(vP.xz*2.0)+floor(vP.y*2.0));}
 else if(vM>6.5){float cr=smoothstep(100.0,107.0,vP.y);col=1.0-exp(-col*vec3(1.06,1.0,.92)*(1.72+.05*h2(floor(vP.xz*1.3)+floor(vP.y*1.3))));em=uN*b*vec3(1.0,.80,.58)*(.17+.42*cr+.30*smoothstep(16.0,3.0,vP.y));}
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
const C = { white: [.93, .905, .86], cream: [.9, .88, .84], ground: [.55, .52, .42], grass: [.34, .44, .22], asph: [.22, .22, .23], line: [.9, .9, .88] };
function towerBox(k) { const t = TW[k], [ax, az] = site(t.x0, t.y0), [bx, bz] = site(t.x1, t.y1); return { cx: (ax + bx) / 2, cz: (az + bz) / 2, w: bx - ax, d: bz - az }; }
const SUN = V.nz([-.55, .72, .42]), GW = 760, STREET = -96;
const river = x => -205 + Math.sin(x / 105) * 20 + Math.sin(x / 41) * 5;
/* everything built around the project, in order: blocks of houses with streets between them, none on the green, the river or a road */
function cityPlan() {
  const r = rnd(7), H = [], [, z0] = site(0, 572), [, z1] = site(0, 664), pal = [[.88, .82, .71], [.83, .76, .65], [.91, .87, .79], [.78, .71, .6], [.86, .8, .74], [.93, .9, .84]];
  for (let bx = -1180; bx < 1180; bx += 64) for (let bz = -1100; bz < 1100; bz += 46) {
    const cx = bx + 32, cz = bz + 23, skip = () => (H.green = H.green || []).push([bx, bz]), west = cx < STREET - 26, south = cz > z1 + 34, north = cz < -290, east = cx > 330;
    if (!(west || south || north || east) || (cz > z0 - 26 && cz < z1 + 26) || Math.abs(cx - STREET) < 40 || Math.abs(cz - river(cx)) < 62) { skip(); continue; }
    const far = Math.hypot(cx, cz); if (far > 1150) continue;
    const mid = r() < .07 && far > 260;
    if (mid) { const h = 22 + r() * 26; H.push([cx - 11, cz - 9, 22, 18, h, pal[(r() * 6) | 0]]); H.push([cx + 14, cz - 7, 14, 14, h * .7, pal[(r() * 6) | 0]]); continue; }
    if (r() < .06) { skip(); continue; }
    const n = far > 620 ? 2 : 4, w = 52 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) H.push([bx + 6 + i * w + .5, bz + 5 + j * 18.5, w - 1.4, 16.5, 5.5 + ((r() * 3) | 0) * 2.6, pal[(r() * 6) | 0]]);
  }
  return H;
}
function treePlan() {
  const r = rnd(42), T = [], [, z0] = site(0, 572), [, z1] = site(0, 664), put = (x, z, q) => T.push([x, z, q]);
  [[160, 118], [196, 112], [232, 108], [268, 100], [302, 96], [338, 92], [372, 90], [406, 86], [150, 160], [152, 205], [150, 232], [420, 140], [422, 190], [420, 232],
   [205, 135], [228, 215], [262, 212], [300, 214], [332, 198], [350, 222], [392, 205], [244, 160], [318, 120], [176, 228]].forEach(([x, y]) => put(...th(x, y), .72 + r() * .25));
  for (let x = -330; x <= 330; x += 12) { if (Math.abs(x - STREET) < 16) continue; if (Math.abs(x) > 74) put(x, z0 - 5, .95 + r() * .2); put(x, z1 + 5, .95 + r() * .2); }
  for (let z = -330; z <= 330; z += 13) { if (z > z0 - 14 && z < z1 + 14 || Math.abs(z - river(STREET)) < 24) continue; put(STREET - 13, z, .95 + r() * .2); put(STREET + 13, z, .95 + r() * .2); }
  for (let x = -330; x <= 330; x += 11) { if (Math.abs(x - STREET) < 20) continue; for (const o of [-29, 29]) put(x, river(x) + o, .9 + r() * .3); }
  for (let z = -48; z <= 40; z += 11) put(88, z, 1 + r() * .2);
  for (let x = -62; x <= 84; x += 12) put(x, -72 - Math.max(0, x) * .1, 1 + r() * .25);
  for (const [cx, cz, n, R] of [[-20, -118, 7, 17], [48, -128, 8, 19], [150, -96, 9, 22], [214, -34, 9, 22], [146, 12, 8, 18], [262, -118, 8, 20], [286, 20, 7, 18]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(), d = R * (.45 + r() * .55); put(cx + Math.cos(a) * d, cz + Math.sin(a) * d, 1 + r() * .55); }
  return T;
}
function mipTex(c) {
  const t = gl.createTexture(), an = gl.getExtension('EXT_texture_filter_anisotropic'); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); texParams();
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t;
}
/* shadows on the ground, one soft layer for everything: drawn small and stretched, so the edge is soft */
function shade(c, w, h, X, Z, houses, trees, a) {
  const q = document.createElement('canvas'); q.width = w >> 1; q.height = h >> 1; const g = q.getContext('2d'); g.scale(.5, .5); g.fillStyle = '#0a1020'; g.strokeStyle = '#0a1020';
  const cast = (x, z, W2, D, H) => { const dx = -SUN[0] / SUN[1] * H, dz = -SUN[2] / SUN[1] * H, P = [[x, z], [x + W2, z], [x + W2, z + D], [x, z + D]]; for (let i = 0; i < 4; i++) { const p = P[i], n = P[(i + 1) % 4]; g.beginPath(); [[p[0], p[1]], [n[0], n[1]], [n[0] + dx, n[1] + dz], [p[0] + dx, p[1] + dz]].forEach((v, j) => g[j ? 'lineTo' : 'moveTo'](X(v[0]), Z(v[1]))); g.closePath(); g.fill(); g.stroke(); } g.fillRect(X(x + dx), Z(z + dz), X(W2) - X(0), Z(D) - Z(0)); g.fillRect(X(x), Z(z), X(W2) - X(0), Z(D) - Z(0)); };
  for (const [x, z, W2, D, H] of houses) if (Math.abs(x) < GW / 2 + 40 && Math.abs(z) < GW / 2 + 40) cast(x, z, W2, D, H);
  for (const k in TW) { const b = towerBox(k); cast(b.cx - b.w / 2, b.cz - b.d / 2, b.w, b.d, POD + NF * FH + CROWN); }
  for (const [x, z, s] of trees) { const H = 4 * s; g.beginPath(); g.ellipse(X(x - SUN[0] / SUN[1] * H), Z(z - SUN[2] / SUN[1] * H), (X(2.5 * s) - X(0)) * 1.25, X(2 * s) - X(0), -.65, 0, 7); g.fill(); }
  c.save(); c.globalAlpha = a; c.imageSmoothingEnabled = true; c.drawImage(q, 0, 0, w, h); c.restore();
}
function groundTex(houses, trees) {
  const N = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)), k = N / GW, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), X = x => (x + GW / 2) * k, r = rnd(3), [, z0] = site(0, 572), [, z1] = site(0, 664), h = GW / 2;
  const poly = (P, col) => { g.fillStyle = col; g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), X(p[1]))); g.closePath(); g.fill(); };
  const line = (P, w, col, dash) => { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = dash ? 'butt' : 'round'; g.lineJoin = 'round'; g.setLineDash(dash ? dash.map(d => d * k) : []); g.beginPath(); P.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[0]), X(p[1]))); g.stroke(); g.setLineDash([]); };
  g.fillStyle = '#b7aa8f'; g.fillRect(0, 0, N, N);
  for (let bx = -1180; bx < 1180; bx += 64) line([[bx + 1, -h], [bx + 1, h]], 7, '#8d8a84');
  for (let bz = -1100; bz < 1100; bz += 46) line([[-h, bz + 1], [h, bz + 1]], 6, '#8d8a84');
  const xs = []; for (let x = -h - 10; x <= h + 10; x += 8) xs.push(x);
  const gs = new Set(houses.green.map(String)), has = (x, z) => gs.has(x + ',' + z); for (const [x, z] of houses.green) { const l = has(x - 64, z) ? -3 : 4.6, t = has(x, z - 46) ? -3 : 4.2, R = has(x + 64, z) ? 69 : 61.4, B = has(x, z + 46) ? 50 : 43.8; poly([[x + l, z + t], [x + R, z + t], [x + R, z + B], [x + l, z + B]], '#5c7337'); }
  poly([[STREET, -290], [330, -290], [330, z1 + 32], [STREET, z1 + 32]], '#5c7337'); poly([[-h, z0 - 14], [h, z0 - 14], [h, z1 + 14], [-h, z1 + 14]], '#5c7337'); poly([[STREET - 24, -h], [STREET + 24, -h], [STREET + 24, h], [STREET - 24, h]], '#5c7337');
  line(xs.map(x => [x, river(x)]), 92, '#5c7337');
  for (let i = 0; i < 5200; i++) { const x = r() * N, y = r() * N, d = g.getImageData ? 1 : 1; g.globalAlpha = .05 * d; g.fillStyle = r() < .5 ? '#33491a' : '#8fa35a'; g.beginPath(); g.arc(x, y, (1 + r() * 6) * k, 0, 7); g.fill(); } g.globalAlpha = 1;
  // corniche: water between two promenades
  line(xs.map(x => [x, river(x)]), 46, '#cfc4ae'); line(xs.map(x => [x, river(x)]), 38, '#a99c82'); line(xs.map(x => [x, river(x)]), 34, '#3f7f93'); line(xs.map(x => [x, river(x) - 3]), 20, '#4b90a3'); line(xs.map(x => [x, river(x) - 8]), 3, 'rgba(220,240,245,.35)');
  // paths of the park, with round squares
  const path = (P, w) => { line(P, w + 1, '#efe6d3'); line(P, w, '#d9ccb2'); }, arc = (a, b, bend) => Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [a[0] + (b[0] - a[0]) * t + bend[0] * Math.sin(t * Math.PI), a[1] + (b[1] - a[1]) * t + bend[1] * Math.sin(t * Math.PI)]; });
  path(arc([98, z0 - 18], [180, -62], [26, 6]), 4); path(arc([180, -62], [310, -60], [0, -34]), 4); path(arc([180, -62], [60, -165], [-10, 24]), 4); path(arc([310, -60], [300, z0 - 18], [-34, 0]), 4); path(arc([60, -165], [-70, -100], [-20, 26]), 4); path(arc([180, -62], [212, z0 - 18], [22, 0]), 4); path(arc([310, -60], [262, -165], [22, -10]), 4);
  for (const [x, z, R] of [[180, -62, 13], [310, -60, 10], [60, -165, 9]]) { g.fillStyle = '#e6dac2'; g.beginPath(); g.arc(X(x), X(z), R * k, 0, 7); g.fill(); g.fillStyle = '#6f8b43'; g.beginPath(); g.arc(X(x), X(z), R * .55 * k, 0, 7); g.fill(); g.fillStyle = '#5aa3b8'; g.beginPath(); g.arc(X(x), X(z), R * .34 * k, 0, 7); g.fill(); }
  // main roads
  const road = (a, b, w, v) => { const P = v ? [[a, -h - 5], [a, h + 5]] : [[-h - 5, a], [h + 5, a]], o = d => v ? P.map(p => [p[0] + d, p[1]]) : P.map(p => [p[0], p[1] + d]); line(P, w + 5, '#d6ccba'); line(P, w, '#3a3c40'); for (const d of [-w * .27, w * .27]) line(o(d), .28, 'rgba(240,238,230,.85)', [5, 7]); for (const d of [-w * .47, w * .47]) line(o(d), .22, 'rgba(240,238,230,.8)'); line(P, 1.8, '#d6ccba'); line(P, 1.2, '#64803c'); };
  road(STREET, 0, 17, true); road((z0 + z1) / 2, 0, z1 - z0, false);
  g.fillStyle = '#3a3c40'; g.fillRect(X(STREET - 8.4), X(z0 + .3), 16.8 * k, (z1 - z0 - .6) * k);
  for (const zz of [z0 - 5, z1 + 1.5]) for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(245,243,236,.9)'; g.fillRect(X(STREET - 7.8 + i * 2), X(zz), 1.1 * k, 3.5 * k); }
  shade(g, N, N, X, X, houses, trees, .42);
  // to the plain colour of the far ground at the edge
  for (const [x0, y0, x1, y1] of [[0, 0, N * .06, 0], [N, 0, N * .94, 0], [0, 0, 0, N * .06], [0, N, 0, N * .94]]) { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, 'rgba(168,157,134,1)'); q.addColorStop(1, 'rgba(168,157,134,0)'); g.fillStyle = q; g.fillRect(0, 0, N, N); }
  return mipTex(c);
}
function carShape(g, x, z, col, along) {
  const b = (l0, y0, w0, l1, y1, w1, c) => along ? g.box(x + l0, y0, z + w0, x + l1, y1, z + w1, c, 5) : g.box(x + w0, y0, z + l0, x + w1, y1, z + l1, c, 5);
  b(-2.1, .3, -.9, 2.1, .95, .9, col); b(-1.2, .95, -.78, 1, 1.5, .78, [.1, .13, .17]); b(-1.05, 1.5, -.7, .8, 1.56, .7, col); for (const l of [-1.35, 1.35]) b(l - .33, 0, -.92, l + .33, .62, .92, [.07, .07, .08]);
}
function treeShape(g, x, z, s, r) {
  g.cyl(x, z, .2 * s, .13 * s, 0, 2.6 * s, 5, [.33, .26, .19], 0); const t = r();
  for (const [dx, y, dz, R, l] of [[0, 4.1, 0, 2, 0], [.95, 3.3, .5, 1.35, -.03], [-.85, 3.5, -.6, 1.4, .02], [.1, 5.3, -.2, 1.25, .06]]) g.ball(x + dx * s, y * s, z + dz * s, R * s, R * .92 * s, [.23 + t * .09 + l, .36 + t * .08 + l, .14 + t * .04 + l * .5], 6);
}
E.siteThings = g => { // garden, lamps and cars inside the fence: also part of the model on the world map
  const [, z0] = site(0, 572), [fx, fz] = th(275, 145), [ux, uz] = th(378, 135), [px, pz] = th(97, 140), pc = [[.86, .33, .25], [.2, .47, .8], [.93, .75, .32], [.2, .6, .38]];
  g.cyl(fx, fz, 4.8, 4.6, 0, .6, 28, [.93, .91, .86], 0); g.cyl(fx, fz, 4.2, 4.2, .6, .64, 28, [.27, .6, .74], 5);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, rr = i === 6 ? 0 : 1.8; g.cyl(fx + Math.cos(a) * rr, fz + Math.sin(a) * rr, .14, 0, .6, i === 6 ? 3.6 : 2.2, 6, [.88, .95, 1, .55], 0); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .8, x = ux + Math.cos(a) * 4.2, z = uz + Math.sin(a) * 4.2; g.cyl(x, z, .06, .06, 0, 2.6, 5, [.85, .85, .85], 0); g.cyl(x, z, 1.9, 0, 2.4, 3.2, 12, [.88, .64, .3], 0); }
  for (let i = 0; i < 5; i++) { const x = px + (i % 3) * 2.4 - 2.4, z = pz + (i > 2 ? 2.4 : -1), h = 1 + (i % 3) * .6; g.box(x - .8, 0, z - .8, x + .8, h, z + .8, pc[i % 4], 0); }
  const cc = [[.12, .12, .13], [.93, .93, .93], [.5, .12, .12], [.17, .3, .45], [.66, .68, .7], [.26, .26, .27], [.82, .79, .73]];
  [160, 195, 232, 268, 305, 340, 392].forEach((x, i) => { const [cx, cz] = th(x, 272); carShape(g, cx, cz, cc[i], false); });
  const L = []; for (let x = -60; x <= 60; x += 15) L.push([x, z0 - 1.2]); [[140, 100], [430, 100], [140, 245], [430, 245], [285, 245], [285, 90]].forEach(([x, y]) => L.push(th(x, y)));
  for (const [x, z] of L) { g.cyl(x, z, .09, .07, 0, 5, 5, [.17, .17, .17], 0); g.ball(x, 5.15, z, .3, .3, [1, .86, .62], 2); }
  return cc;
};
function buildWorld() {
  const g = new Geo(), r = rnd(5), [, z0] = site(0, 572), [, z1] = site(0, 664), houses = cityPlan(), trees = treePlan(), h = GW / 2; W.road = [z0, z1];
  g.quad([-3000, -.4, -3000], [3000, -.4, -3000], [3000, -.4, 3000], [-3000, -.4, 3000], [0, 1, 0], [.66, .615, .525], 0);
  for (const sd of [-1, 1]) g.quad([sd * h, -.05, z0], [sd * 1600, -.05, z0], [sd * 1600, -.05, z1], [sd * h, -.05, z1], [0, 1, 0], [.25, .26, .27], 0);
  for (const [x, z, w, d, H, c] of houses) {
    g.box(x, 0, z, x + w, H, z + d, c, 3); if (Math.hypot(x, z) > 520) continue;
    const e = .35, y = H + .7, q = c.map(v => v * 1.04); g.box(x, H, z, x + w, y, z + e, q, 0); g.box(x, H, z + d - e, x + w, y, z + d, q, 0); g.box(x, H, z, x + e, y, z + d, q, 0); g.box(x + w - e, H, z, x + w, y, z + d, q, 0);
    g.box(x + w * .6, H, z + d * .2, x + w * .85, H + 2.1, z + d * .45, c, 0);
  }
  for (const [x, z, s] of trees) treeShape(g, x, z, s, r);
  const cc = E.siteThings(g);
  for (let i = 0; i < 16; i++) { const lane = i % 4; carShape(g, -330 + i * 43 + lane * 9, z0 + (z1 - z0) * [.13, .36, .64, .87][lane], cc[i % 7], true); }
  for (let i = 0; i < 12; i++) carShape(g, STREET + [-6.2, -2.7, 2.7, 6.2][i % 4], -320 + i * 54 + (i * 54 > 330 && i * 54 < 420 ? 90 : 0), cc[(i + 2) % 7], false);
  W.world = upload(g);
  W.tq.push({ b: texQuad([[-h, 0, -h], [h, 0, -h], [h, 0, h], [-h, 0, h]], [[0, 0], [1, 0], [1, 1], [0, 1]]), t: groundTex(houses, trees), world: true });
  // the project's own site, from the catalogue, with the shadows of today's sun and plain paving under the towers
  const im = new Image(), q = { b: texQuad([[-SW * S / 2, .1, -SH * S / 2], [SW * S / 2, .1, -SH * S / 2], [SW * S / 2, .1, SH * S / 2], [-SW * S / 2, .1, SH * S / 2]], [[0, 0], [1, 0], [1, 1], [0, 1]]), t: null, world: true };
  im.onload = () => { const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d'), X = v => (v / (SW * S) + .5) * 2048, Z = v => (v / (SH * S) + .5) * 1024; x.drawImage(im, 0, 0, 2048, 1024); x.fillStyle = '#b9b0a0'; for (const k in TW) { const b = towerBox(k); x.fillRect(X(b.cx - b.w / 2 - 1), Z(b.cz - b.d / 2 - 1), X(b.w + 2) - X(0), Z(b.d + 2) - Z(0)); } shade(x, 2048, 1024, X, Z, [], trees, .36); q.t = mipTex(c); W.tq.push(q); dirty = true; };
  im.src = 'site.jpg';
}
E.towerGeo = function (k, lite) {
  const t = TW[k], q0 = towerBox(k), cut = k === 'C' ? 0 : 2.4, w = q0.w - cut, d = q0.d, cx = q0.cx + (k === 'A' ? -cut / 2 : cut / 2), cz = q0.cz, g = new Geo(), top = POD + NF * FH, X = t.long === 'x', W2 = X ? w : d, D2 = X ? d : w, seg = lite ? 3 : 5, ST = C.white, dark = [.13, .15, .18];
  // box given along the tower: a = length, b = depth, both from its middle
  const B = (a0, y0, b0, a1, y1, b1, col, m) => X ? g.box(cx + a0, y0, cz + b0, cx + a1, y1, cz + b1, col, m) : g.box(cx + b0, y0, cz + a0, cx + b1, y1, cz + a1, col, m);
  const o = t.frame === 'e' ? 1 : -1, H2 = W2 / 2, K2 = D2 / 2;   // o: the end that stands free
  // shops under a deep canopy
  B(-H2 + 1.6, 0, -K2 + 1.6, H2 - 1.6, 4.5, K2 - 1.6, [.8, .7, .5], 4); B(-H2 + 1.3, 4.5, -K2 + 1.3, H2 - 1.3, 5.3, K2 - 1.3, [.12, .12, .13], 0);
  for (let i = 0; i <= 8; i++) for (const e of [-1, 1]) { const q = -H2 + .9 + (W2 - 1.8) * i / 8; B(q - .45, 0, e * (K2 - .6) - .45, q + .45, 5.3, e * (K2 - .6) + .45, ST, 7); }
  g.prism(rrect(w + 3, d + 3, 3, seg), 5.3, POD - .1, ST, 7, cx, cz, true);
  // dark glass, and a rounded stone band at every storey
  g.box(cx - w / 2 + .1, POD - .2, cz - d / 2 + .1, cx + w / 2 - .1, top + 1, cz + d / 2 - .1, [1, 1, 1], 1);
  const ring = rrect(w + 1.7, d + 1.7, 3, seg);
  for (let i = 0; i <= NF; i++) g.prism(ring, POD + i * FH - .24, POD + i * FH + .74, ST, 7, cx, cz, true);
  // crown
  const c1 = top + CROWN; g.prism(rrect(w + 1.9, d + 1.9, 3, seg), top + .3, c1 - 1, ST, 7, cx, cz); g.prism(rrect(w + 3.6, d + 3.6, 3.4, seg), c1 - 1.3, c1, [.95, .93, .89], 7, cx, cz, true);
  g.prism(rrect(w + .6, d + .6, 2.4, seg), c1, c1 + .06, [.6, .58, .54], 0, cx, cz); B(-6, c1, -3, 5, c1 + 2.6, 3, [.78, .76, .72], 0); for (let i = 0; i < 4; i++) B(o * -8 - 1 - i * 2.6 * -o - 1, c1, -4, o * -8 - 1 - i * 2.6 * -o + .9, c1 + 1.3, -1.6, [.66, .67, .68], 0);
  // tall fins, with a strip of dark glass between two of them, up through the crown
  const fin = (q, e, wd) => B(q - wd / 2, 0, e > 0 ? K2 - .4 : -K2 - 1.75, q + wd / 2, c1 - .1, e > 0 ? K2 + 1.75 : -K2 + .4, [.95, .93, .89], 7);
  for (const e of [-1, 1]) { const q = o * H2 * .56; B(q - 2.1, POD, e > 0 ? K2 : -K2 - 1.08, q + 2.1, c1 - 1.3, e > 0 ? K2 + 1.08 : -K2, dark, 1); fin(q - 2.4, e, .95); fin(q + 2.4, e, .95); fin(-o * (H2 + .1), e, 1.1); }
  const E1 = o * (H2 + .2); B(Math.min(E1, E1 + o * 1.5), 0, -K2 + 2.2, Math.max(E1, E1 + o * 1.5), c1 - .1, -K2 + 3.4, [.95, .93, .89], 7);
  // the low glass link between A and B
  if (k === 'B') { const a = towerBox('A'), x0 = a.cx + a.w / 2 - cut, x1 = cx - w / 2, z0 = cz - d / 2 + 3.6, z1 = cz + d / 2 - 3.6; g.box(x0 - .6, 0, z0, x1 + .6, top + 1.2, z1, dark, 1); for (let i = 0; i <= NF; i++) g.box(x0 - .6, POD + i * FH - .12, z0 - .18, x1 + .6, POD + i * FH + .22, z1 + .18, [.34, .36, .39], 0); }
  return g;
};
function buildTower(k) {
  const t = TW[k], { cx, cz, w, d } = towerBox(k), yc = POD + NF * FH + CROWN / 2 - .6, L = 5.6, Hh = 2.8, Q = [], uv = [[0, 1], [1, 1], [1, 0], [0, 0]], e = 1.02;
  const face = (nx, nz, off) => { const ax = nz, az = -nx, px = cx + nx * (w / 2 + e) + ax * off, pz = cz + nz * (d / 2 + e) + az * off; Q.push(texQuad([[px - ax * L, yc - Hh, pz - az * L], [px + ax * L, yc - Hh, pz + az * L], [px + ax * L, yc + Hh, pz + az * L], [px - ax * L, yc + Hh, pz - az * L]], uv)); };
  if (t.frame === 'w') { face(-1, 0, 0); face(0, 1, 4); } else if (t.frame === 'e') { face(1, 0, 0); face(0, 1, -4); } else { face(0, -1, 0); face(1, 0, -6); }
  W.towers[k] = { buf: upload(E.towerGeo(k)), cx, cz, w, d, hidden: false, logos: Q };
}
function logoTexture(mask) {
  return canvasTex(1024, 512, (c, w, h) => {
    c.fillStyle = mask ? '#000' : '#2a2224'; c.fillRect(0, 0, w, h); c.strokeStyle = c.fillStyle = mask ? '#fff' : '#2a2224'; c.lineWidth = 12;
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
    const [r, j] = await Promise.all([fetch('../m3d/p-lav-' + k.toLowerCase() + '.gz?v=4'), fetch('../m3d/floors.json?v=4').then(r => r.json())]);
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
const cam = { o: { tgt: [6, 54, 0], yaw: .75, pitch: .3, dist: 290 }, a: { yaw: .6, pitch: .95, dist: 18 }, pl: { dist: 26 }, fp: { pos: [0, EYE, 0], yaw: 0, pitch: 0, fov: 1.25 }, auto: true, idle: 0 };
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
  if (m === 'street') { const [x, z] = th(283, 188); cam.fp.pos = [x, 1.7, z]; cam.fp.yaw = Math.atan2(x, -(18 - z)); cam.fp.pitch = .25; cam.fp.fov = 1.2; }
  mode = m; anim = from ? { from, t0: performance.now(), dur: opt.instant ? 1 : 750 } : null; walkTo = null; dirty = true;
  if (m !== 'orbit') cam.auto = false;
  buildHighlight(); cb.onMode && cb.onMode(mode);
}
function focusTower(k) {
  if (!k) { cam.o.tgt = [6, 54, 0]; cam.o.dist = 290; cam.o.pitch = .3; }
  else { const b = towerBox(k), y = sel.floor ? POD + (sel.floor - .5) * FH : 55; cam.o.tgt = [b.cx, y, b.cz]; cam.o.dist = sel.floor ? 125 : 185; cam.o.pitch = sel.floor ? .22 : .3;
    if (cutaway()) { const tall = cv.clientHeight > cv.clientWidth, lx = TW[k].long === 'x'; cam.auto = false; cam.o.tgt[1] = floorY() - (tall ? 6 : 0); cam.o.dist = tall ? 98 : 76; cam.o.pitch = tall ? 1.12 : .95; cam.o.yaw = (lx ? 0 : Math.PI / 2) + (tall ? Math.PI / 2 - .12 : .2); const from = cur ? { ...cur } : null; anim = from ? { from, t0: performance.now(), dur: 700 } : null; dirty = true; return; }
    const facing = sel.unit ? unitSpans(k)[sel.unit].face : (TW[k].long === 'x' ? 'n' : 'w'); cam.o.yaw = { n: Math.PI, s: 0, w: -Math.PI / 2, e: Math.PI / 2 }[facing] + .35; }
  const from = cur ? { ...cur } : null; if (mode !== 'orbit') go('orbit'); else anim = from ? { from, t0: performance.now(), dur: 900 } : null; dirty = true;
}

/* ---------- render ---------- */
function setU(P, v) {
  gl.useProgram(P.p); gl.uniformMatrix4fv(P.U.uVP, false, new Float32Array(v.VP));
  const ext2 = mode === 'orbit' || mode === 'street', fog = mode === 'orbit' ? .0011 : mode === 'street' ? .0016 : (mode === 'pano' || mode === 'walk') ? .0009 : .0006;
  const fc = night ? [.08, .1, .17] : [.84, .86, .86];
  if (P.U.uL) { gl.uniform3fv(P.U.uL, SUN); gl.uniform1f(P.U.uN, night ? 1 : 0); gl.uniform1f(P.U.uIn, inApt() && (mode === 'pano' || mode === 'walk') ? 1 : 0); }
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
  for (const k in W.towers) { const t = W.towers[k]; if (t.hidden || ghost(k) || cf) continue; gl.bindTexture(gl.TEXTURE_2D, W.logoTex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, W.logoMask); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(PT.U.uUK, 1); for (const b of t.logos) drawT({ b }); gl.uniform1f(PT.U.uUK, 0); }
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
  if (gs.length) { gl.uniform1f(PM.U.uGh, .05); gl.depthMask(true); gs.forEach(k => drawM(W.towers[k].buf.op)); gl.depthMask(false); gl.uniform1f(PM.U.uGh, .05); gs.forEach(k => drawM(W.towers[k].buf.tr)); gl.uniform1f(PM.U.uGh, 1); }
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
  gl.getExtension('OES_standard_derivatives');
  PM = prog(VSM, FSM, ['aP', 'aN', 'aC', 'aM']); PT = prog(VST, FST, ['aP', 'aU']);
  W.logoTex = logoTexture(); W.logoMask = logoTexture(true); buildWorld(); Object.keys(TW).forEach(buildTower); bindInput();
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
/* everything that stands on the plot, for the world map (tools/lavender-model.js) */
E.exportModel = () => { const g = new Geo(), r = rnd(5); for (const k in TW) g.v.push(...E.towerGeo(k, true).v); E.siteThings(g); for (const [x, z, s] of treePlan()) if (Math.abs(x) < 66 && Math.abs(z) < 52) treeShape(g, x, z, s, r); return { v: g.v, w: SW * S, d: SH * S, boxes: Object.keys(TW).map(towerBox) }; };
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
E.spin = () => { cam.auto = true; cam.idle = 9; dirty = true; };
E.view = () => cur;
})();
