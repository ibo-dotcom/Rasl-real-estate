// Geometry helpers: everything here is plain numbers, metres, Y up.
import * as T from 'three';
export const col = c => new T.Color(c);
/* Collects many small shapes into one mesh with vertex colours (one draw call). */
export class Mix {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; }
  add(g, m, c) {
    c = c.isColor ? c : col(c); const P = g.attributes.position, N = g.attributes.normal, b = this.p.length / 3, v = new T.Vector3(), nm = new T.Matrix3().getNormalMatrix(m);
    for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(m); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, k).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); }
    if (g.index) for (let k = 0; k < g.index.count; k++) this.i.push(b + g.index.getX(k)); else for (let k = 0; k < P.count; k++) this.i.push(b + k);
    return this;
  }
  // box by centre x,z and base y
  box(x, y, z, w, h, d, c, ry = 0) { return this.add(BOX, M(x, y + h / 2, z, w, h, d, ry), c); }
  cyl(x, y, z, r, h, c, r2) { return this.add(r2 ? CONE(r2 / r) : CYL, M(x, y + h / 2, z, r, h, r), c); }
  ball(x, y, z, rx, ry, rz, c) { return this.add(BALL, M(x, y, z, rx, ry, rz), c); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
  mesh(mat) { return new T.Mesh(this.geo(), mat || VC); }
}
const Q = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
export const M = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), Q.setFromAxisAngle(UP, ry).clone(), new T.Vector3(sx, sy, sz));
export const BOX = new T.BoxGeometry(1, 1, 1), CYL = new T.CylinderGeometry(1, 1, 1, 20), BALL = new T.SphereGeometry(1, 12, 8);
const cones = {}; const CONE = r => cones[r] || (cones[r] = new T.CylinderGeometry(r, 1, 1, 16));
export const VC = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
/* soft box: rounded edges, for beds and sofas */
const softs = {};
export function soft(w, h, d, r = .05) {
  const k = [w, h, d, r].map(v => v.toFixed(2)).join(); if (softs[k]) return softs[k];
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); const s = new T.Shape(), a = w / 2 - r, b = d / 2 - r, q = r;
  s.moveTo(-a, -b - q + r); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: h - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 3 }); g.rotateX(-Math.PI / 2); g.translate(0, r, 0); return softs[k] = g;
}
/* walls of a polygon with uv in metres; pts [[x,z]..] */
export function ring(pts, y0, y1, out = { p: [], n: [], u: [], i: [], c: [] }, c, vs = 1, us = 1) {
  let A = 0; const N = pts.length; for (let k = 0; k < N; k++) { const a = pts[k], b = pts[(k + 1) % N]; A += a[0] * b[1] - b[0] * a[1]; }
  let L = 0; for (let k = 0; k < N; k++) {
    const a = pts[k], b = pts[(k + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < .01) continue; const s = A > 0 ? 1 : -1, nx = dz / l * s, nz = -dx / l * s, o = out.p.length / 3;
    out.p.push(a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]); for (let q = 0; q < 4; q++) { out.n.push(nx, 0, nz); if (c) out.c.push(c.r, c.g, c.b); }
    out.u.push(L * us, y0 * vs, (L + l) * us, y0 * vs, (L + l) * us, y1 * vs, L * us, y1 * vs); s > 0 ? out.i.push(o, o + 2, o + 1, o, o + 3, o + 2) : out.i.push(o, o + 1, o + 2, o, o + 2, o + 3); L += l;
  } return out;
}
export function cap(pts, y, out, c, down, uv) {
  const v = pts.map(a => new T.Vector2(a[0], a[1])); if (T.ShapeUtils.isClockWise(v)) v.reverse(); const f = T.ShapeUtils.triangulateShape(v, []), o = out.p.length / 3;
  for (const a of v) { out.p.push(a.x, y, a.y); out.n.push(0, down ? -1 : 1, 0); const t = uv ? uv(a.x, a.y) : [a.x, a.y]; out.u.push(t[0], t[1]); if (c) out.c.push(c.r, c.g, c.b); }
  for (const t of f) down ? out.i.push(o + t[0], o + t[1], o + t[2]) : out.i.push(o + t[0], o + t[2], o + t[1]);
  return out;
}
export const buf = () => ({ p: [], n: [], u: [], i: [], c: [] });
export function toGeo(o) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2)); if (o.c.length) g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); g.setIndex(o.i); return g; }
export function strip(p, w, y, out) { // flat ribbon along a line, p [[x,z]..]
  const L = []; for (let k = 0; k < p.length; k++) { const a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; L.push([-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]); }
  const o = out.p.length / 3; let d = 0; p.forEach((a, k) => { if (k) d += Math.hypot(a[0] - p[k - 1][0], a[1] - p[k - 1][1]); out.p.push(a[0] + L[k][0], y, a[1] + L[k][1], a[0] - L[k][0], y, a[1] - L[k][1]); out.n.push(0, 1, 0, 0, 1, 0); out.u.push(0, d, 1, d); if (k) { const q = o + k * 2; out.i.push(q - 2, q, q - 1, q - 1, q, q + 1); } }); return out;
}
export const inPoly = (x, y, p) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
export function rnd(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function tex(w, h, f, rep = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
