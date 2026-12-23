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
  glass: new THREE.MeshStandardMaterial({ color: 0x7d9298, roughness: .1, metalness: .7 }),
  lit: new THREE.MeshStandardMaterial({ color: 0x88979a, roughness: .16, metalness: .55, emissive: 0xffb866, emissiveIntensity: 0 }),
  clear: new THREE.MeshStandardMaterial({ color: 0xbfe0ee, roughness: .06, metalness: .2, transparent: true, opacity: .28, depthWrite: false }),
  neon: new THREE.MeshStandardMaterial({ color: 0xdfe9f2, emissive: 0x3aa2ff, emissiveIntensity: 0, roughness: .5 }),
  warm: new THREE.MeshStandardMaterial({ color: 0xefe6d4, emissive: 0xffc27a, emissiveIntensity: 0, roughness: .5 }),
  water: new THREE.MeshStandardMaterial({ color: 0x1f5f86, roughness: .16, metalness: .55 }),
  castle: new THREE.MeshStandardMaterial({ color: 0xe7c9d8, emissive: 0xff3fa8, emissiveIntensity: 0 }),
  pool: new THREE.MeshStandardMaterial({ color: 0x35b4d8, roughness: .12, metalness: .15, emissive: 0x1290c8, emissiveIntensity: 0 }),
};

// Natural surfaces, drawn in the shader from the place in the world, so no pictures have to load.
// matte: grass and leaves get patches and blades, everything else a faint grain. stone: cladding in courses. wood: planks. grain: wood without joints. tile: roof tiles.
const SURFACE = {
  matte: `float gr = smoothstep(.0, .05, diffuseColor.g - max(diffuseColor.r, diffuseColor.b));
    float big = nz(P.xz * .035) * .6 + nz(P.xz * .16) * .4, mid = nz(P.xz * 1.1 + P.y), fine = mix(.5, nz(vec2(P.x * 9. + P.y * 4., P.z * 9. - P.y * 5.)), fade(9.));
    vec3 lawn = diffuseColor.rgb * (.62 + .34 * big + .22 * mid + .3 * fine); lawn = mix(lawn, lawn * vec3(1.22, 1.04, .82), smoothstep(.45, .8, big) * .55);
    lawn = mix(lawn, vec3(dot(lawn, vec3(.3, .6, .1))), .2);
    diffuseColor.rgb = mix(diffuseColor.rgb * (.93 + .08 * mid + .06 * fine), lawn, gr);`,
  stone: `float hor = abs(N.y) > .6 ? P.z : P.y; float along = abs(N.y) > .6 ? P.x : (abs(N.x) > abs(N.z) ? P.z : P.x);
    float row = floor(hor / .42), u = along / .95 + .5 * mod(row, 2.); vec2 cell = vec2(floor(u), row); float k = fade(2.6);
    vec2 e = vec2(fract(u) * .95, fract(hor / .42) * .42); float j = min(min(e.x, .95 - e.x), min(e.y, .42 - e.y));
    float vein = nz(vec2(along * 1.6, hor * 17.)) * .6 + nz(vec2(along * 5., hor * 40.)) * .4;
    diffuseColor.rgb *= mix(1., (.87 + .2 * hs(cell)) * (.9 + .2 * vein) * mix(.62, 1., smoothstep(.004, .016, j)), k) * (.95 + .1 * nz(P.xz * .4 + P.y * .3));`,
  wood: `float across = abs(N.y) > .6 ? P.z : (abs(N.x) > abs(N.z) ? P.z : P.x), len = abs(N.y) > .6 ? P.x : P.y; float pw = abs(N.y) > .6 ? .2 : .14;
    float pl = floor(across / pw), f = fract(across / pw) * pw, k = fade(5.); float g = nz(vec2(len * 1.3 + pl * 7.3, across * 38.)) * .6 + nz(vec2(len * 5. + pl * 3.1, across * 90.)) * .4;
    float ends = abs(fract(len / 1.9 + hs(vec2(pl, 3.))) - .5) * 1.9, cut = abs(N.y) > .6 ? mix(.5, 1., smoothstep(.0, .006, ends)) : 1.;
    diffuseColor.rgb *= mix(1., (.84 + .28 * hs(vec2(pl, 1.))) * (.8 + .36 * g) * mix(.45, 1., smoothstep(.0, .007, min(f, pw - f))) * cut, k);`,
  grain: `vec2 q = abs(N.y) > .6 ? P.xz : vec2(P.y, P.x + P.z); float g = nz(vec2(q.x * 2.2, q.y * 34.)) * .6 + nz(vec2(q.x * 7., q.y * 80.)) * .4; diffuseColor.rgb *= mix(1., .78 + .42 * g, fade(8.));`,
  tile: `float along = abs(N.x) > abs(N.z) ? P.z : P.x, r = P.y / .135, k = fade(5.), c = fract(along / .3 + .5 * mod(floor(r), 2.));
    diffuseColor.rgb *= mix(.92, (.8 + .3 * hs(vec2(floor(along / .3 + .5 * mod(floor(r), 2.)), floor(r)))) * (.72 + .4 * sin(c * 3.1416)) * mix(.6, 1.05, smoothstep(0., .35, fract(r))), k) * (.9 + .2 * nz(P.xz * .5));`,
};
export function natural(mat, kind) {
  mat.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vWn;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq = vec4(transformed, 1.); vec3 wn = normal;
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;
      #endif
      vWp = (modelMatrix * wq).xyz; vWn = mat3(modelMatrix) * wn;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp, vWn;
      float hs(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      float nz(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + 1.), f.x), f.y); }
      float fade(float freq) { return 1. - smoothstep(.35, 1.1, length(fwidth(vWp)) * freq); } // no shimmer when the detail is smaller than a pixel`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec3 P = vWp, N = normalize(vWn); ${SURFACE[kind]} }`);
  };
  mat.customProgramCacheKey = () => 'natural-' + kind;
  return mat;
}
for (const k in SURFACE) natural(M[k] ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: k === 'stone' ? .8 : k === 'tile' ? .85 : .62, metalness: 0 }), k);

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
const ROOFS = [0xf2cdb9, 0xe2d3c6, 0xbfc3c6, 0xeec4aa, 0xa5abb0, 0xd8c2b2];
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
      mats.forEach((m, j) => { i.setMatrixAt(j, m); if (colors && k === 'matte') i.setColorAt(j, c.set(colors[j])); else if (k === 'tile') i.setColorAt(j, c.set(ROOFS[(j * 7 + (j >> 2)) % ROOFS.length])); });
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
