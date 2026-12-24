// The real surroundings of the plot: roads, buildings and parks from OpenStreetMap, satellite ground from Esri.
import * as T from 'three';
import { ring, cap, buf, toGeo, strip, inPoly, rnd, tex, Mix, M, col } from './geo.js';
export const LA0 = 36.200813, LO0 = 43.981437, KX = 111320 * Math.cos(LA0 * Math.PI / 180), KY = 110950;
export const toXZ = (la, lo) => { const E = (lo - LO0) * KX - 16, N = (la - LA0) * KY - 13.4; return [E * -.415 + N * -.91, E * -.91 + N * .415]; };
const pairs = (a, s = 1) => { const o = []; for (let i = s; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const TALL = [[561, 206, 74, 60], [267, 189, 17, 70]]; // Divan hotel, Saad Abdullah hall: heights are not in the map, estimated by eye
export const PLACES = [
  ['park', 420, -330, 12], ['saad', 267, 189, 26], ['divan', 561, 206, 84], ['marriott', 340, 402, 130], ['london', -360, 3, 164], ['dream', -190, 420, 20], ['empire', 235, 740, 40], ['gulan', -150, 55, 6], ['airport', 128, 330, 6], ['airport2', 122, -260, 6], ['school', -535, -123, 18], ['royal', 483, 900, 16]];
export function city(D, R) {
  const g = new T.Group(), flat = new T.Group(), sat = new T.Group(); g.add(flat, sat); sat.visible = false;
  const F = (geo, c, o, extra) => { const m = new T.Mesh(geo, new T.MeshLambertMaterial({ color: c, depthWrite: false, ...extra })); m.renderOrder = o; m.receiveShadow = true; return m; };
  const gr = new T.CircleGeometry(3200, 48); gr.rotateX(-Math.PI / 2); const ground = F(gr, 0xb9ab90, -20); g.add(ground);
  const walk = new T.PlaneGeometry(2300, 2300); walk.rotateX(-Math.PI / 2); flat.add(F(walk, 0xc3b69d, -19));
  const P1 = buf(), P2 = buf(), P3 = buf(); const parks = [];
  for (const a of D.k) { const p = pairs(a); parks.push([a[0], p]); try { cap(p, 0, a[0] == 3 ? P3 : a[0] == 2 ? P2 : P1); } catch (e) { } }
  flat.add(F(toGeo(P1), 0x86a05c, -18), F(toGeo(P2), 0x5f7f45, -17), F(toGeo(P3), 0xb4603c, -16));
  const kerb = buf(), road = buf(), path = buf(), mark = buf(), main = [];
  for (const a of D.r) { const p = pairs(a), w = a[0]; if (w < 4) { strip(p, w, 0, path); continue; } strip(p, w + 3, 0, kerb); strip(p, w, 0, road); if (w >= 9) { strip(p, .22, 0, mark); main.push({ p, w }); } }
  const dash = tex(4, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h * .45); }); dash.repeat.set(1, 1 / 9);
  flat.add(F(toGeo(kerb), 0xcfc6b6, -15), F(toGeo(path), 0xd8cfbd, -14), F(toGeo(road), 0x57565a, -13)); const mk = F(toGeo(mark), 0xffffff, -12, { map: dash, transparent: true }); flat.add(mk);
  // buildings: one mesh for walls, one for roofs
  const W = buf(), Rf = buf(), r = rnd(7), cs = ['#e2d6c1', '#d8c7ab', '#efe8db', '#cdbb9f', '#c8b7a4', '#e9dcc6', '#dcd6cc'].map(col), rf = ['#cfc8ba', '#bdb5a6', '#d8d2c6', '#b9a893'].map(col), glass = col('#9fb4c4');
  for (const a of D.b) { const p = pairs(a); let h = a[0]; const c = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]); for (const t of TALL) if (Math.hypot(c[0] - t[0], c[1] - t[1]) < t[3] * .5) h = t[2]; if (h < 12) h *= .85 + r() * .4; const k = h > 40 ? glass : cs[r() * cs.length | 0]; ring(p, 0, h, W, k, 1 / 3.4, 1 / 4.2); try { cap(p, h, Rf, rf[r() * rf.length | 0]); } catch (e) { } }
  const win = tex(64, 64, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#6d7680'; x.fillRect(16, 16, 30, 32); x.fillStyle = '#8d98a3'; x.fillRect(16, 16, 30, 7); }), lit = tex(256, 256, (x) => { x.fillStyle = '#000'; x.fillRect(0, 0, 256, 256); const q = rnd(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (q() < .42) { x.fillStyle = q() < .7 ? '#ffc979' : '#fff0d0'; x.fillRect(i * 64 + 16, j * 64 + 16, 30, 32); } }); lit.repeat.set(.25, .25);
  const wm = new T.MeshLambertMaterial({ vertexColors: true, map: win, emissiveMap: lit, emissive: 0x000000 }), walls = new T.Mesh(toGeo(W), wm), roofs = new T.Mesh(toGeo(Rf), new T.MeshLambertMaterial({ vertexColors: true })); g.add(walls, roofs);
  // trees: thick in the woods, thin on the lawns
  const pts = [], q = rnd(21); const area = p => { let A = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; }); return Math.abs(A / 2); };
  for (const [k, p] of parks) { if (k == 3) continue; const xs = p.map(a => a[0]), zs = p.map(a => a[1]), x0 = Math.max(-900, Math.min(...xs)), x1 = Math.min(1100, Math.max(...xs)), z0 = Math.max(-1000, Math.min(...zs)), z1 = Math.min(1000, Math.max(...zs)); if (x1 < x0 || z1 < z0) continue; const n = Math.min(k == 2 ? 900 : 620, area(p) / (k == 2 ? 70 : 330)); const bb = (x1 - x0) * (z1 - z0), tries = Math.min(4000, n * bb / Math.max(1, area(p))); for (let i = 0; i < tries; i++) { const x = x0 + q() * (x1 - x0), z = z0 + q() * (z1 - z0); if (inPoly(x, z, p)) pts.push([x, z, 3.2 + q() * 3.6]); } }
  for (const a of D.t) { const p = pairs(a, 0); for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let d = 0; d < l; d += 8) { const t = d / l; pts.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t, 3 + q() * 1.6]); } } }
  const tg = new Mix(); tg.cyl(0, 0, 0, .07, .9, '#6d5338'); tg.add(new T.IcosahedronGeometry(.62, 1), M(0, 1.15, 0, 1, .95, 1), '#4c7038'); tg.add(new T.IcosahedronGeometry(.42, 1), M(.35, .9, .2), '#5d8444'); tg.add(new T.IcosahedronGeometry(.4, 1), M(-.32, .95, -.22), '#426431');
  const trees = new T.InstancedMesh(tg.geo(), new T.MeshLambertMaterial({ vertexColors: true }), pts.length); const mm = new T.Matrix4(); pts.forEach((p, i) => trees.setMatrixAt(i, M(p[0], 0, p[1], p[2] * 1.15, p[2], p[2] * 1.15, p[0]).clone())); trees.frustumCulled = false; g.add(trees);
  // cars on the wide roads
  const cm = new Mix(); cm.box(0, .35, 0, 1.8, .6, 4.3, '#ffffff'); cm.box(0, .9, -.2, 1.55, .55, 2.2, '#30363d'); const NC = 110, cars = new T.InstancedMesh(cm.geo(), new T.MeshLambertMaterial({ vertexColors: true }), NC), cc = ['#f4f4f2', '#d9dadc', '#2a2c30', '#8d1f22', '#30507c', '#b8bcc2'].map(col); const CS = [];
  for (const m of main) { m.s = [0]; for (let i = 1; i < m.p.length; i++) m.s.push(m.s[i - 1] + Math.hypot(m.p[i][0] - m.p[i - 1][0], m.p[i][1] - m.p[i - 1][1])); m.L = m.s.at(-1); }
  const big = main.filter(m => m.L > 60 && m.p.some(a => Math.hypot(a[0], a[1]) < 650)).sort((a, b) => b.w * b.L - a.w * a.L).slice(0, 26); for (let i = 0; i < NC && big.length; i++) { const m = big[i % big.length]; CS.push({ m, d: q() * m.L, v: 9 + q() * 7, o: (q() < .5 ? -1 : 1) * m.w * .25 }); cars.setColorAt(i, cc[i % cc.length]); }
  const move = dt => { CS.forEach((c, i) => { const { m } = c; c.d = (c.d + c.v * dt) % m.L; let k = 1; while (k < m.s.length - 1 && m.s[k] < c.d) k++; const a = m.p[k - 1], b = m.p[k], l = m.s[k] - m.s[k - 1] || 1, t = (c.d - m.s[k - 1]) / l, dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; cars.setMatrixAt(i, M(a[0] + (b[0] - a[0]) * t - dz * c.o, 0, a[1] + (b[1] - a[1]) * t + dx * c.o, 1, 1, 1, Math.atan2(dx, dz))); }); cars.instanceMatrix.needsUpdate = true; }; move(0); cars.frustumCulled = false; g.add(cars);
  // satellite tiles, placed by their true corners
  let satState = 0; const loadSat = done => { if (satState) return; satState = 1; const L = new T.TextureLoader(); L.setCrossOrigin('anonymous'); let ok = 0;
    const t2 = (x, y, z) => { const n = Math.PI - 2 * Math.PI * y / 2 ** z; return [180 / Math.PI * Math.atan(.5 * (Math.exp(n) - Math.exp(-n))), x / 2 ** z * 360 - 180]; }, idx = (la, lo, z) => [Math.floor((lo + 180) / 360 * 2 ** z), Math.floor((1 - Math.log(Math.tan(la * Math.PI / 180) + 1 / Math.cos(la * Math.PI / 180)) / Math.PI) / 2 * 2 ** z)];
    for (const [z, rad, ord] of [[15, 2, -11], [17, 3, -10], [18, 2, -9]]) { const [cx, cy] = idx(LA0, LO0, z); for (let x = cx - rad; x <= cx + rad; x++) for (let y = cy - rad; y <= cy + rad; y++) L.load(`https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const c = [t2(x, y, z), t2(x + 1, y, z), t2(x + 1, y + 1, z), t2(x, y + 1, z)].map(a => toXZ(...a)), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(c.flatMap(a => [a[0], 0, a[1]]), 3)); geo.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); geo.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); geo.setIndex([0, 3, 2, 0, 2, 1]); const m = new T.Mesh(geo, new T.MeshLambertMaterial({ map: t, depthWrite: false })); m.receiveShadow = true; m.renderOrder = ord; sat.add(m); if (!ok++) done(true); R.dirty(); }, undefined, () => { if (!ok && satState == 1) { satState = 2; done(false); } }); }
  };
  const setSat = v => { sat.visible = v; flat.visible = !v; };
  const night = v => { wm.emissive.set(v ? 0xffffff : 0); wm.emissiveIntensity = v ? 1.1 : 0; };
  return { g, move, loadSat, setSat, night, trees, cars, walls };
}
