// Shared helpers: materials, a geometry builder that merges everything per material, paths and instancing.
import * as THREE from 'three';
export { THREE };

let seed = 7;
export const rnd = (a = 1, b) => {
  seed = (seed * 16807) % 2147483647;
  const r = seed / 2147483647;
  return b === undefined ? r * a : a + r * (b - a);
};
export const pick = a => a[Math.floor(rnd(a.length))];

// ---------- materials ----------
// `matte` holds nearly everything (colour lives in the vertices). `lit` and `glow` change with the time of day.
export const M = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x5f7f92, roughness: .12, metalness: .75 }),
  lit: new THREE.MeshStandardMaterial({ color: 0x6d7f88, roughness: .2, metalness: .5, emissive: 0xffb866, emissiveIntensity: 0 }),
  clear: new THREE.MeshStandardMaterial({ color: 0xbfe0ee, roughness: .06, metalness: .2, transparent: true, opacity: .28, depthWrite: false }),
  neon: new THREE.MeshStandardMaterial({ color: 0xdfe9f2, emissive: 0x3aa2ff, emissiveIntensity: 0, roughness: .5 }),
  warm: new THREE.MeshStandardMaterial({ color: 0xefe6d4, emissive: 0xffc27a, emissiveIntensity: 0, roughness: .5 }),
  water: new THREE.MeshStandardMaterial({ color: 0x1f5f86, roughness: .16, metalness: .55 }),
  castle: new THREE.MeshStandardMaterial({ color: 0xe7c9d8, emissive: 0xff3fa8, emissiveIntensity: 0 }),
  pool: new THREE.MeshStandardMaterial({ color: 0x35b4d8, roughness: .12, metalness: .15, emissive: 0x1290c8, emissiveIntensity: 0 }),
};

// A tileable ripple normal map, drawn from sines so the edges match.
{
  const n = 128, d = new Uint8Array(n * n * 4), T = Math.PI * 2;
  const w = [[3, 1, .5], [-2, 4, .4], [5, 3, .3], [1, -6, .3], [7, -4, .2], [-9, 5, .14]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let dx = 0, dy = 0;
    w.forEach(([a, b, k], i) => { const c = Math.cos(T * (a * x + b * y) / n + i * 1.7) * k; dx += c * a * .22; dy += c * b * .22; });
    const l = Math.hypot(dx, dy, 1), i = (y * n + x) * 4;
    d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255;
  }
  const t = new THREE.DataTexture(d, n, n);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  M.water.normalMap = M.pool.normalMap = t;
  M.water.normalScale.set(.35, .35); M.pool.normalScale.set(.2, .2);
}

// ---------- builder ----------
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
export const mat4 = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(e.set(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

const unitBox = new THREE.BoxGeometry(1, 1, 1);
export class Builder {
  parts = {};
  add(geo, matrix, color = 0xffffff, mat = 'matte') {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (matrix) g.applyMatrix4(matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    (this.parts[mat] ??= []).push([g.attributes.position.array, g.attributes.normal.array, c.set(color).toArray()]);
    return this;
  }
  // box by centre + size, rotated about y
  box(x, y, z, w, h, d, color, ry = 0, mat) { return this.add(unitBox, mat4(x, y, z, ry, w, h, d), color, mat); }
  // box by corners
  bx(x0, z0, x1, z1, y0, y1, color, mat) {
    return this.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0), color, 0, mat);
  }
  cyl(x, y, z, r, h, color, r2 = r, seg = 12, mat) {
    return this.add(new THREE.CylinderGeometry(r2, r, h, seg), mat4(x, y + h / 2, z), color, mat);
  }
  ball(x, y, z, r, color, sy = 1, det = 1, mat) {
    return this.add(new THREE.IcosahedronGeometry(1, det), mat4(x, y, z, 0, r, r * sy, r), color, mat);
  }
  // flat polygon (h = 0) or a prism from y to y + h; pts are [x, z]
  poly(pts, y, h, color, mat, holes = []) {
    const s = shape(pts); holes.forEach(o => s.holes.push(shape(o)));
    const g = h ? new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }) : new THREE.ShapeGeometry(s);
    g.rotateX(-Math.PI / 2);
    return this.add(g, mat4(0, y, 0), color, mat);
  }
  quads(list, color, mat) {
    const p = [];
    for (const [a, b, d, f] of list) p.push(...a, ...b, ...d, ...a, ...d, ...f);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return this.add(g, null, color, mat);
  }
  // flat strip between two offsets of a path
  ribbon(path, a, b, y, color, mat) {
    if (a > b) [a, b] = [b, a];
    const o = path.off, l = [];
    for (let i = 0; i < path.length - 1; i++) {
      const A = o(i, a), B = o(i + 1, a), C = o(i + 1, b), D = o(i, b);
      l.push([[A[0], y, A[1]], [D[0], y, D[1]], [C[0], y, C[1]], [B[0], y, B[1]]]);
    }
    return this.quads(l, color, mat);
  }
  // closed bar between two offsets, y0..y1
  bar(path, a, b, y0, y1, color, mat) {
    if (a > b) [a, b] = [b, a];
    const o = path.off, l = [], n = path.length - 1, v = (p, y) => [p[0], y, p[1]];
    for (let i = 0; i < n; i++) {
      const A = o(i, a), B = o(i + 1, a), C = o(i + 1, b), D = o(i, b);
      l.push([v(A, y1), v(D, y1), v(C, y1), v(B, y1)], [v(A, y0), v(B, y0), v(C, y0), v(D, y0)],
        [v(A, y0), v(A, y1), v(B, y1), v(B, y0)], [v(D, y0), v(C, y0), v(C, y1), v(D, y1)]);
    }
    for (const [i, f] of [[0, 1], [n, 0]]) {
      const A = o(i, a), D = o(i, b), k = [v(A, y0), v(D, y0), v(D, y1), v(A, y1)];
      l.push(f ? k : k.reverse());
    }
    return this.quads(l, color, mat);
  }
  geometry(mat) {
    const ps = this.parts[mat]; let n = 0; ps.forEach(p => n += p[0].length);
    const P = new Float32Array(n), N = new Float32Array(n), C = new Float32Array(n); let o = 0;
    for (const [p, nn, col] of ps) {
      P.set(p, o); N.set(nn, o);
      for (let i = 0; i < p.length; i += 3) C.set(col, o + i);
      o += p.length;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    if (mat === 'water' || mat === 'pool') {
      const u = new Float32Array(n / 3 * 2);
      for (let i = 0; i < n / 3; i++) { u[i * 2] = P[i * 3] / 34; u[i * 2 + 1] = P[i * 3 + 2] / 34; }
      g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
    }
    return g;
  }
  build() {
    const g = new THREE.Group();
    for (const k in this.parts) g.add(flags(new THREE.Mesh(this.geometry(k), M[k]), k));
    return g;
  }
  // the same model many times: one InstancedMesh per material
  instances(mats, colors) {
    const g = new THREE.Group();
    if (!mats.length) return g;
    for (const k in this.parts) {
      const i = flags(new THREE.InstancedMesh(this.geometry(k), M[k], mats.length), k);
      mats.forEach((m, j) => { i.setMatrixAt(j, m); if (colors && k === 'matte') i.setColorAt(j, c.set(colors[j])); });
      i.frustumCulled = false; g.add(i);
    }
    return g;
  }
}
const flags = (m, k) => { m.castShadow = !/water|pool|clear|neon|warm/.test(k); m.receiveShadow = k !== 'clear'; return m; };
const shape = p => new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)));

// ---------- paths ----------
// Smooth path through points: an array of [x, z] with .off(i, distance) and .dir(i)
export function path(pts, step = 6, smooth = true) {
  let p;
  if (smooth && pts.length > 2) {
    const cu = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
    p = cu.getSpacedPoints(Math.max(2, Math.round(cu.getLength() / step))).map(v => [v.x, v.z]);
  } else {
    p = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = pts[i - 1], [x, z] = pts[i], n = Math.max(1, Math.round(Math.hypot(x - a, z - b) / step));
      for (let j = 1; j <= n; j++) p.push([a + (x - a) * j / n, b + (z - b) * j / n]);
    }
  }
  return dress(p);
}
export function dress(p) {
  const N = p.map((_, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  p.n = N;
  p.off = (i, d) => [p[i][0] + N[i][0] * d, p[i][1] + N[i][1] * d];
  p.dir = i => Math.atan2(N[i][0], N[i][1]); // y-rotation that turns +x along the path
  return p;
}
export const line = (p, d) => p.map((_, i) => p.off(i, d));
export const circle = (x, z, r, n = 40, a0 = 0, a1 = Math.PI * 2) =>
  Array.from({ length: n + (a1 - a0 < 6.28 ? 1 : 0) }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });
export const blob = (pts, n = 60) => {
  const cu = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  return cu.getSpacedPoints(n).slice(0, n).map(v => [v.x, v.z]);
};
export const inside = ([x, z], p) => {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [d, f] = p[j];
    if ((b > z) !== (f > z) && x < (d - a) * (z - b) / (f - b) + a) r = !r;
  }
  return r;
};
