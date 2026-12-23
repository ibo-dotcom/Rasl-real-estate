// The apartment block: exterior, a light version for the master plan, and the opened floor with its 10 flats.
import { Builder, THREE, rnd } from './lib.js?v=4';
import { TYPES, flat } from './flat.js?v=4';

const STONE = [0xd6c09d, 0xcfb892, 0xdbc8a8], WHITE = 0xf3eee4, DARK = 0x3f3833, OAK = 0xa87d55;
export const FH = 3.4;
// bays of one quarter: z from, z to, face x, kind
const BAYS = [[30, 25, 13, 'win'], [25, 17.5, 14.2, 'bal'], [17.5, 13, 14.2, 'bal'], [13, 8.6, 14.2, 'win'], [8.6, 4.4, 14.2, 'bal'], [4.4, 0, 12.7, 'bal']];
// building outline, pushed out (or in) by g
const around = g => {
  const r = [[12.7, 4.4], [14.2, 4.4], [14.2, 25], [13, 25], [13, 30], [10.7, 30], [10.7, 32.8]].map(([x, z]) => [x + g, z + (z < 5 ? -g : g)]);
  const back = [...r].reverse();
  return [...r, ...back.map(([x, z]) => [-x, z]), ...r.map(([x, z]) => [-x, -z]), ...back.map(([x, z]) => [x, -z])];
};
const OUT = around(.3), CORE = around(-2);

export function storeys(b, from, to, lite) {
  for (let f = from; f < to; f++) {
    const y = f * FH, st = STONE[f % 3];
    b.poly(OUT, y - .2, .4, WHITE);
    if (!lite) b.poly(CORE, y + .2, FH - .4, 0, 'glass');
    for (const [z0, z1, X, kind] of BAYS) for (const sx of [1, -1]) for (const sz of [1, -1]) {
      const a = z1 * sz, c = z0 * sz, w = Math.abs(c - a), m = (a + c) / 2, mat = rnd() < .45 ? 'lit' : 'glass', y0 = y + .2, y1 = y + FH - .2;
      const bx = (x0, x1, za, zb, ya, yb, col, mt) => b.bx(sx * x0, za, sx * x1, zb, ya, yb, col, mt);
      if (kind === 'win') {
        if (lite) { bx(X - 2.4, X, a, c, y0, y1, st, 'stone'); bx(X - .1, X + .06, m - w * .3, m + w * .3, y0 + .3, y1 - .3, 0, mat); continue; }
        const p = w * .17; bx(X - 1.9, X, a, a + sz * p, y0, y1, st, 'stone'); bx(X - 1.9, X, c - sz * p, c, y0, y1, st, 'stone');
        bx(X - 1.9, X, a, c, y0, y0 + .35, st, 'stone'); bx(X - 1.9, X, a, c, y1 - .3, y1, st, 'stone');
        bx(X - .5, X - .4, a, c, y0, y1, 0, mat);
        for (const k of [.4, .62]) bx(X - .4, X - .3, a + sz * w * k - .04, a + sz * w * k + .04, y0, y1, DARK);
      } else {
        bx(X - 1.75, X - 1.6, a, c, y0, y1, 0, mat);
        bx(X - 2, X, a, a + sz * .55, y0, y1, st, 'stone'); bx(X - 2, X, c - sz * .55, c, y0, y1, st, 'stone'); bx(X - 1.62, X - 1.5, a + sz * .55, a + sz * 1.5, y0, y1, OAK, 'wood'); if (!lite) bx(X - 1.6, X + .2, a, c, y1 - .02, y1 + .02, OAK, 'wood');
        const s = f % 2 ? .52 : .6, k = a + (c - a) * s; // the white parapet swaps sides from floor to floor
        const [p0, p1, g0, g1] = f % 2 ? [a, k, k, c] : [a + (c - a) * (1 - s), c, a, a + (c - a) * (1 - s)];
        bx(X - .15, X + .45, p0, p1, y - .2, y + 1.2, WHITE);
        if (!lite) { bx(X - .02, X + .05, g0, g1, y0, y + 1.1, 0, 'clear'); bx(X - .04, X + .07, g0, g1, y + 1.1, y + 1.16, DARK); for (const v of [.33, .66]) bx(X - 1.6, X - 1.5, a + (c - a) * v - .04, a + (c - a) * v + .04, y0, y1, DARK); }
      }
    }
    for (const sz of [1, -1]) { // short ends
      b.bx(-10.7, sz * 30, 10.7, sz * 32.8, y + .2, y + FH - .2, st, 'stone');
      for (const sx of [1, -1]) { // small balcony at the corner bedroom
        b.bx(sx * 10.7, sz * 29.9, sx * 13, sz * 30.1, y + .2, y + FH - .2, 0, 'glass'); b.bx(sx * 10.7, sz * 32.2, sx * 13, sz * 32.4, y - .2, y + 1.1, WHITE); b.bx(sx * 10.7, sz * 30, sx * 13.1, sz * 32.4, y - .2, y + .1, WHITE);
      }
      for (const x of [-7.6, -2.8, 2.8, 7.6]) if (Math.abs(x) > 3 || !lite) b.bx(x - 1.1, sz * 32.75, x + 1.1, sz * 32.86, y + .8, y + FH - .5, 0, rnd() < .4 ? 'lit' : 'glass');
    }
  }
}
export function crown(b, y, lite) {
  b.poly(OUT, y - .2, .5, WHITE);
  b.bx(-10.5, -28, 10.5, 28, y, y + 3.6, STONE[0], 'stone');
  for (const s of [1, -1]) {
    for (let z = -26; z < 26; z += 5.4) b.bx(s * 10.4, z, s * 10.75, z + 4.9, y + .3, y + 3.3, 0, rnd() < .6 ? 'lit' : 'glass');
    b.bx(s * 13.4, -29, s * 13.6, 29, y + .3, y + 1.2, STONE[1], 'stone');
  }
  const wave = (hx, hz, amp, n) => { // the flowing white roof
    const p = [], N = lite ? 22 : 60;
    for (const s of [1, -1]) for (let i = 0; i <= N; i++) { const t = -1 + 2 * i / N, r = Math.pow(1 - Math.pow(Math.abs(t), 10), .5); p.push([s * (hx * r + amp * Math.sin(t * n + (s > 0 ? 0 : 2)) * r), s * t * hz]); }
    return p;
  };
  b.poly(wave(13.6, 31.5, 1.5, 7), y + 3.6, .9, WHITE);
  b.bx(-6.5, -15, 6.5, 15, y + 4.5, y + 7.4, STONE[2], 'stone');
  b.poly(wave(8.4, 17.5, .7, 5), y + 7.4, .7, WHITE);
}

export function liteTower() { // stands on a one-storey base
  const b = new Builder(); b.bx(-15, -33.5, 15, 33.5, 0, 4.6, 0xcbb491, 'stone'); b.bx(-15.15, -32, 15.15, 32, .4, 3.6, 0, 'lit'); b.bx(-16, -34.5, 16, 34.5, 4.4, 5, WHITE);
  const up = new Builder(); storeys(up, 0, 6, true); crown(up, 6 * FH, true);
  for (const k in up.parts) for (const [p] of up.parts[k]) for (let i = 1; i < p.length; i += 3) p[i] += 5;
  for (const k in up.parts) (b.parts[k] ??= []).push(...up.parts[k]);
  return b;
}

function sign(w, h) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .8 }));
  m.userData.write = text => { x.clearRect(0, 0, 256, 128); x.fillStyle = '#4a4038'; x.font = '800 104px "Noto Kufi Arabic", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 68); t.needsUpdate = true; };
  return m;
}

export const POD = 7, OFFSET = 46; // podium height, half the gap between the blocks
const A_FIT = 14 / TYPES.A.size[1], A_LEN = 15.3 / TYPES.A.size[0];

// where each flat sits on the floor: number, type, matrix
export function units() {
  const L = [], put = (n, type, sx, sz) => {
    const m = new THREE.Matrix4();
    if (type === 'A') m.set(0, 0, sx * A_FIT, 0, 0, 1, 0, 0, -sz * A_LEN, 0, 0, sz * 32.8, 0, 0, 0, 1);
    else if (type === 'B') m.set(sx, 0, 0, sx * 1.6, 0, 1, 0, 0, 0, 0, -sz, sz * 17.45, 0, 0, 0, 1);
    else m.set(sx, 0, 0, sx * 1.6, 0, 1, 0, 0, 0, 0, sz, -sz * 4.35, 0, 0, 0, 1);
    L.push({ n, type, sx, sz, m });
  };
  put(5, 'A', 1, -1); put(4, 'B', 1, -1); put(3, 'C', 1, 1); put(2, 'B', 1, 1); put(1, 'A', 1, 1);
  put(6, 'A', -1, -1); put(7, 'B', -1, -1); put(8, 'C', -1, -1); put(9, 'B', -1, 1); put(10, 'A', -1, 1);
  return L;
}
export const TINT = { A: 0x159a5c, B: 0xe0523f, C: 0xc2186a };

export function towerScene(plants) {
  const root = new THREE.Group(), b = new Builder();
  // street, pavement, lawn
  b.bx(-2600, -2600, 2600, 2600, -1, -.05, 0x8b9563); b.bx(26, -300, 38, 300, -.1, .12, 0xd6cab5); b.bx(38, -300, 60, 300, -.1, .02, 0x55565a); b.bx(60, -300, 68, 300, -.1, .12, 0xd6cab5);
  b.bx(-40, -300, -22, 300, -.1, .02, 0x55565a);
  for (let z = -296; z < 296; z += 9) { b.bx(48.8, z, 49.1, z + 4, 0, .05, 0xf2f2ee); b.bx(-31.1, z, -30.9, z + 4, 0, .05, 0xf2f2ee); }
  for (let z = -118; z < 118; z += 3.4) b.bx(38.2, z, 43, z + .12, 0, .05, 0xe9b63c);
  // podium with shops
  const L = 92; b.bx(-20, -L, 21, L, 0, POD - .6, 0xbfa684, 'stone'); b.bx(-21.5, -L - 1.5, 24.5, L + 1.5, POD - .9, POD, WHITE); b.bx(-19, -L + 1, 22.6, L - 1, POD, POD + .12, 0x7f9558);
  for (let z = -L + 1, i = 0; z < L - 6; z += 7.55, i++) {
    b.bx(20.9, z + .7, 21.25, z + 6.9, .2, 4.5, 0, 'lit'); b.bx(20.9, z + .7, 21.4, z + 6.9, 4.5, 5.9, 0x8a6546, 'wood'); b.bx(20.9, z - .3, 22, z + .7, 0, POD - .9, 0xd6c3a2, 'stone');
    b.bx(21.4, z + 2.2, 21.5, z + 5.4, 4.9, 5.5, 0, 'warm'); for (const k of [2.2, 3.8, 5.4]) b.bx(21.2, z + k - .05, 21.35, z + k + .05, .2, 4.5, 0x2e2925);
    b.bx(-20.3, z + .7, -20, z + 6.9, .2, 4.5, 0, 'glass');
    if (i % 2) { b.cyl(29, 0, z + 3.6, .05, 2.6, 0x55504a).cyl(29, 2.4, z + 3.6, 1.7, .7, i % 4 === 1 ? 0x8f2236 : 0x1f7068, .05, 8).cyl(29, .7, z + 3.6, .55, .06, 0x8a5a34).box(27.9, .45, z + 3.6, .5, .5, .5, 0xd8c7a8).box(30.1, .45, z + 3.6, .5, .5, .5, 0xd8c7a8); }
  }
  for (let z = -L; z < L; z += 2.6) b.ball(23.4, POD + .3, z, 1.15, z % 2 ? 0x4e6e38 : 0x5d7c42, .8);
  for (let z = -110; z <= 110; z += 26) { b.cyl(37.2, 0, z, .09, 8, 0x3b3f44).box(38.6, 8, z, 3, .1, .22, 0x3b3f44).box(39.4, 7.93, z, 1.2, .06, .24, 0, 0, 'warm'); }
  root.add(b.build());

  const far = new Builder(); storeys(far, 0, 6); crown(far, 6 * FH);
  const B2 = far.build(); B2.position.set(0, POD, OFFSET); root.add(B2);
  // the block that opens: six storeys and the penthouse, each its own group so any floor can be lifted off
  const pieces = [];
  for (let f = 0; f <= 6; f++) {
    const p = new Builder(); if (f < 6) storeys(p, f, f + 1); else crown(p, 6 * FH);
    const g = p.build(); g.position.set(0, POD, -OFFSET); g.traverse(o => { o.userData.floor = f; }); root.add(g); pieces.push(g);
  }
  const tags = [];
  for (const [g, s] of [[pieces[5], 1], [B2, -1]]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(.1, FH - .4, 4.4), new THREE.MeshStandardMaterial({ color: STONE[2], roughness: .9 })); w.position.set(14.22, 5 * FH + 1.7, s * 10.8); g.add(w);
    const p = sign(6, 3); p.position.set(0, 5 * FH + 1.7, s * 33); p.rotation.y = s > 0 ? 0 : Math.PI;
    const q = sign(4.4, 2.2); q.position.set(14.32, 5 * FH + 1.7, s * 10.8); q.rotation.y = Math.PI / 2; g.add(p, q); tags.push([p, q]);
  }
  const name = (a, b) => [a, b].forEach((t, i) => tags[i].forEach(m => m.userData.write(t)));

  // the opened floor
  const open = new THREE.Group(); open.position.set(0, POD, -OFFSET); root.add(open);
  const c = new Builder(); c.poly(OUT, -.62, .35, WHITE); c.bx(-1.6, -19.8, 1.6, 19.8, -.2, .02, 0xd9d3c6);
  for (let z = -19; z < 19.5; z += 1.5) c.bx(-1.6, z, 1.6, z + .03, 0, .03, 0xbdb6a8);
  for (const sx of [1, -1]) for (const sz of [1, -1]) {
    const z0 = 4.5, z1 = 10.9, k = (x0, za, x1, zb, y0, y1, col) => c.bx(sx * x0, sz * za, sx * x1, sz * zb, y0, y1, col);
    k(1.6, z0, 4.7, z1, -.2, .02, 0xa9a59d); k(4.5, z0, 4.7, z1, 0, 2.7, 0x3a3a3c); k(1.6, z0, 4.7, z0 + .2, 0, 2.7, 0x3a3a3c); k(1.6, z1 - .2, 4.7, z1, 0, 2.7, 0x3a3a3c); k(1.6, z0, 1.8, z0 + 1.2, 0, 2.7, 0x3a3a3c); k(1.6, z1 - 1.2, 1.8, z1, 0, 2.7, 0x3a3a3c);
    if (sx * sz > 0) for (let i = 0; i < 11; i++) { k(1.9, z0 + 1.2 + i * .38, 3.1, z0 + 1.58 + i * .38, 0, .14 * (i + 1), 0xc9c4ba); k(3.2, z0 + 1.2 + i * .38, 4.4, z0 + 1.58 + i * .38, 0, 1.54 + .1 * (11 - i), 0xb9b4aa); }
    else { k(2, z0 + .6, 4.3, z0 + 3, 0, 2.3, 0x9aa2a8); k(2, z0 + 3.4, 4.3, z0 + 5.8, 0, 2.3, 0x9aa2a8); k(1.9, z0 + .9, 2, z0 + 2.7, 0, 2.1, 0xc7cdd1); k(1.9, z0 + 3.7, 2, z0 + 5.5, 0, 2.1, 0xc7cdd1); }
  }
  open.add(c.build());
  const model = { A: flat('A'), B: flat('B'), C: flat('C') }, hit = [];
  for (const u of units()) {
    const g = model[u.type].clone(); g.matrixAutoUpdate = false; g.matrix.copy(u.m); open.add(g);
    const [w, d] = TYPES[u.type].size, plate = new THREE.Mesh(new THREE.BoxGeometry(w, 2.76, d), new THREE.MeshBasicMaterial({ color: TINT[u.type], transparent: true, opacity: .13, depthWrite: false }));
    const o = new THREE.Vector3(w / 2, 1.42, d / 2).applyMatrix4(u.m);
    if (u.type === 'A') plate.rotation.y = Math.PI / 2;
    plate.position.copy(o); plate.scale.set(.985, 1, .985); plate.userData = u; plate.renderOrder = 3; open.add(plate); hit.push(plate);
    u.at = o.clone().add(new THREE.Vector3(0, 2.2, 0)); // relative to the opened floor
  }
  root.add(plants);
  return { root, pieces, open, hit, name };
}
