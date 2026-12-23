// Trees, people, cars: small models used many times.
import { Builder, mat4, THREE, rnd, pick } from './lib.js?v=4';

export const detail = { tree: 1 };
// a leafy crown: a ball whose surface is pushed in and out
const leafy = (b, x, y, z, r, col, sy = 1, d = detail.tree) => {
  const g = new THREE.IcosahedronGeometry(1, d), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .13 * Math.sin(v.x * 5.1 + x * 3) * Math.sin(v.y * 4.3 + r * 9) + .1 * Math.sin(v.z * 7.7 + v.y * 5 + x); n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  return b.add(g, mat4(x, y, z, 0, r, r * sy, r), col);
};
const model = {
  round() { const b = new Builder(); b.cyl(0, 0, 0, .22, 2.6, 0x6b4f38, .16, 5); for (const q of [[0, 4.2, 0, 2, 0x587a3c, .95], [1.2, 3.5, .5, 1.4, 0x4a6b33], [-1, 3.6, -.7, 1.5, 0x66874a], [.2, 5.4, -.3, 1.35, 0x728f52]]) leafy(b, ...q); return b; },
  pine() { const b = new Builder(); b.cyl(0, 0, 0, .2, 1.2, 0x6b4f38, .2, 5); for (let i = 0; i < 4; i++) b.cyl(0, .9 + i * 1.7, 0, 2 - i * .42, 2.6, i % 2 ? 0x42633f : 0x385839, .05, 8); return b; },
  palm() {
    const b = new Builder(); b.cyl(0, 0, 0, .3, 7, 0x8a6f52, .2, 6);
    for (let i = 0; i < 11; i++) {
      const r = i * .571, d = i % 2 ? .25 : -.15, c = Math.cos(r), s = Math.sin(r), q = [], P = [[0, 7, .12], [1.4, 7.9 + d, .42], [2.8, 7.5 + d, .38], [3.8, 6.2 + d, .05]];
      const v = ([u, y, w], k) => [u * c - k * w * s, y - Math.abs(k) * .12, u * s + k * w * c];
      for (let j = 0; j < 3; j++) for (const k of [-1, 1]) { const A = v(P[j], 0), B = v(P[j + 1], 0), C = v(P[j + 1], k), D = v(P[j], k); q.push(k > 0 ? [A, D, C, B] : [A, B, C, D]); }
      b.quads(q, i % 3 ? 0x6a8748 : 0x55743a);
    }
    return b;
  },
  bloom() { const b = new Builder(); b.cyl(0, 0, 0, .16, 2, 0x6b4f38, .12, 5); leafy(b, 0, 3.2, 0, 1.5, 0xc79db4); leafy(b, .9, 2.8, .4, 1, 0xd6b3c4); leafy(b, -.8, 2.9, -.4, 1.1, 0xb98aa4); return b; },
  bush() { const b = new Builder(); leafy(b, 0, .5, 0, 1, 0x5d7c42, .75, 0); leafy(b, .9, .4, .3, .65, 0x9a89ac, .75, 0); leafy(b, -.7, .4, .4, .7, 0x4e6e38, .75, 0); return b; },
  person() { const b = new Builder(); b.cyl(0, 0, 0, .17, .85, 0x3a3f4a, .15, 6).ball(0, 1.62, 0, .14, 0xc99a7a); b.cyl(0, .8, 0, .19, .66, 0xffffff, .23, 6); return b; },
};
export const car = () => {
  const b = new Builder(); b.box(0, .62, 0, 4.4, .62, 1.8, 0xffffff).box(-.15, 1.16, 0, 2.3, .55, 1.56, 0x20262c).box(-.15, 1.46, 0, 1.8, .07, 1.5, 0xffffff);
  for (const x of [-1.4, 1.4]) b.box(x, .33, 0, .66, .66, 1.86, 0x1b1c1e);
  b.box(2.21, .68, .6, .04, .16, .36, 0, 0, 'warm').box(2.21, .68, -.6, .04, .16, .36, 0, 0, 'warm').box(-2.21, .7, 0, .04, .1, 1.5, 0xb3202a);
  return b;
};
export const PAINT = [0xf2f2f0, 0xf2f2f0, 0x24272b, 0x8b9096, 0xa3202a, 0x23509c, 0x6d6a5f];

export class Garden {
  at = {}; shade = {};
  add(kind, x, z, s = 1, y = 0) {
    (this.at[kind] ??= []).push(mat4(x, y, z, rnd(6.28), s * rnd(.85, 1.15), s * rnd(.85, 1.2), s * rnd(.85, 1.15)));
    (this.shade[kind] ??= []).push(kind === 'person' ? pick([0xf4f4f2, 0x2c3440, 0x8a2b34, 0x3c6a8c, 0xc9a24c, 0x5a7a52]) : new THREE.Color().setHSL(0, 0, rnd(.75, 1)).getHex());
    return this;
  }
  build() { const g = new THREE.Group(); for (const k in this.at) g.add(model[k]().instances(this.at[k], this.shade[k])); return g; }
}
