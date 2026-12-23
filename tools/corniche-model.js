/* Suli Corniche for the world map: takes the master plan from the project's own 3D page (rasl/sc3d)
   and writes rasl/m3d/suli-corniche.gz. Run from the top of the repository: node tools/corniche-model.js   (needs playwright)
   The ground is one picture, drawn from above; everything taller than a metre stays 3D. */
const { chromium } = require('playwright'), fs = require('fs'), zlib = require('zlib'), http = require('http'), path = require('path');
// light trees, no people: the map shows them from far away
const PLANTS = `const model = {
  round() { const b = new Builder(); b.ball(0, 3.6, 0, 2.5, 0x5c8a3a, 1.05, 0); return b; },
  pine() { const b = new Builder(); b.cyl(0, .4, 0, 1.9, 7.2, 0x3a653a, .05, 5); return b; },
  palm() { const b = new Builder(); b.cyl(0, 0, 0, .3, 6.6, 0x8a6f52, .2, 3); b.ball(0, 7, 0, 2.7, 0x63893a, .34, 0); return b; },
  bloom() { const b = new Builder(); b.ball(0, 2.6, 0, 1.9, 0xb076a4, 1, 0); return b; },
  bush() { const b = new Builder(); return b; },
  person() { return new Builder(); },
};
export const car =`;
(async () => {
  const srv = http.createServer((q, a) => {
    const u = decodeURIComponent(q.url.split('?')[0]), f = path.join('rasl/sc3d', u);
    if (u === '/blank.html') { a.setHeader('content-type', 'text/html'); return a.end('<!doctype html><script type="importmap">{"imports":{"three":"./vendor/three.module.min.js"}}</script>'); }
    fs.readFile(f, 'utf8', (e, d) => { a.statusCode = e ? 404 : 200; a.setHeader('content-type', 'text/javascript');
      if (u === '/plants.js') { const n = d.replace(/const model = \{[\s\S]*?\nexport const car =/, () => PLANTS); if (n === d) throw Error('plants.js changed'); d = n; }
      if (u === '/site.js') { const n = d.replace('  life(root, move, low);\n', '').replace("const LAWN =", 'export const LAWN ='); if (n.length > d.length - 10) throw Error('site.js changed'); d = n.replace(/b\.poly\((\[\.\.\.line\(river, -HW\)[\s\S]*?\]), -\.3, 0, LAWN\);/, 'root.userData.top = $1; b.poly(root.userData.top, -.3, 0, LAWN);').replace(/b\.poly\((\[\.\.\.line\(river, HW\)[\s\S]*?\]), -\.3, 0, LAWN\);/, 'root.userData.low = $1; b.poly(root.userData.low, -.3, 0, LAWN);'); }
      a.end(d); });
  }).listen(8797);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => { throw e; });
  await p.goto('http://localhost:8797/blank.html');
  const m = await p.evaluate(async () => {
    const { THREE, M, natural } = await import('./lib.js?v=4'), { buildSite } = await import('./site.js?v=4');
    const { root } = buildSite(true), { top, low } = root.userData, C = [820, 560];
    // the site's edge: upper half, across the river, lower half
    const k = top.findIndex(q => q[0] === 1660 && q[1] === 455), j = low.findIndex(q => q[0] === 1660 && q[1] === 680), edge = [...top.slice(k), ...low.slice(j).reverse()];
    const inside = (x, z) => { let c = false; for (let i = 0, n = edge.length - 1; i < edge.length; n = i++) { const [a, d] = edge[i], [e, f] = edge[n]; if ((d > z) !== (f > z) && x < (e - a) * (z - d) / (f - d) + a) c = !c; } return c; };
    const X = edge.map(q => q[0]), Z = edge.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), W = 2048, H = Math.round(W * (z1 - z0) / (x1 - x0) / 2) * 2;
    // --- picture of the ground
    const flat = { matte: new THREE.MeshBasicMaterial({ vertexColors: true }), water: 0x3b86a6, pool: 0x45bcd8, warm: 0xe9dcc0, lit: 0x74858e, glass: 0x5f7f92, neon: 0xdfe9f2, castle: 0xe7c9d8, clear: 0xbfe0ee }, back = new Map();
    natural(flat.matte, 'matte'); for (const n of ['stone', 'wood', 'grain', 'tile']) flat[n] = flat.matte; for (const n in M) back.set(M[n], n);
    root.updateMatrixWorld(true); const sc = new THREE.Scene(); sc.background = new THREE.Color(0x86a253); sc.add(root); const keep = [];
    root.traverse(o => { if (!o.isMesh) return; const n = back.get(o.material); o.userData.n = n || 'warm'; o.userData.m = o.material; if (n === undefined && o.material.transparent) { o.visible = false; return; } keep.push(o); o.frustumCulled = false; const f = flat[o.userData.n]; o.material = f.isMaterial ? f : (flat[o.userData.n] = new THREE.MeshBasicMaterial({ color: f })); });
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); r.outputColorSpace = THREE.SRGBColorSpace;
    const cam = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 0, 12); cam.position.set(0, 1.05, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(true); r.render(sc, cam);
    const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const g2 = c2.getContext('2d'); g2.drawImage(r.domElement, 0, 0);
    const jpg = c2.toDataURL('image/jpeg', .84).split(',')[1];
    // --- ground, cut in squares so that it can follow the slope
    const ground = [], clip = (P, ax, v, s) => { const O = []; for (let i = 0; i < P.length; i++) { const a = P[i], d = P[(i + 1) % P.length], A = (a[ax] - v) * s >= 0, D = (d[ax] - v) * s >= 0; if (A) O.push(a); if (A !== D) { const t = (v - a[ax]) / (d[ax] - a[ax]), q = [a[0] + (d[0] - a[0]) * t, a[1] + (d[1] - a[1]) * t]; q[ax] = v; O.push(q); } } return O; };
    for (let x = Math.floor(x0 / 60) * 60; x < x1; x += 60) { let S = clip(clip(edge, 0, x, 1), 0, x + 60, -1); if (S.length > 2) for (let z = Math.floor(z0 / 60) * 60; z < z1; z += 60) { const P = clip(clip(S, 1, z, 1), 1, z + 60, -1); if (P.length < 3) continue; for (const t of THREE.ShapeUtils.triangulateShape(P.map(q => new THREE.Vector2(q[0], q[1])), [])) for (const i of t) ground.push(P[i][0] - C[0], P[i][1] - C[1], (P[i][0] - x0) / (x1 - x0), 1 - (P[i][1] - z0) / (z1 - z0)); } }
    // --- everything standing on it
    const tint = { water: [.2, .45, .58], pool: [.27, .72, .84], warm: [.86, .8, .68], lit: [.40, .50, .57], glass: [.34, .44, .52], neon: [.8, .85, .9], castle: [.9, .76, .84] }, srgb = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
    const out = [], mask = new Set(), A = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], nn = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), mt = new THREE.Matrix4(), ic = new THREE.Color(); let top3 = 0; const by = {};
    for (const o of keep) {
      const n = o.userData.n; if (n === 'clear' || n === 'water') continue; const pa = o.geometry.attributes.position, ca = o.geometry.attributes.color, ix = o.geometry.index, N = ix ? ix.count : pa.count;
      for (let k = 0; k < (o.isInstancedMesh ? o.count : 1); k++) {
        mt.copy(o.matrixWorld); if (o.isInstancedMesh) { const q = new THREE.Matrix4(); o.getMatrixAt(k, q); mt.multiply(q); if (!inside(mt.elements[12], mt.elements[14])) continue; }
        if (o.instanceColor) o.getColorAt(k, ic); else ic.setRGB(1, 1, 1);
        for (let i = 0; i < N; i += 3) {
          let hi = -9; for (let j = 0; j < 3; j++) { A[j].fromBufferAttribute(pa, ix ? ix.getX(i + j) : i + j).applyMatrix4(mt); hi = Math.max(hi, A[j].y); }
          if (hi < 1.02) continue; const cx = (A[0].x + A[1].x + A[2].x) / 3, cz = (A[0].z + A[1].z + A[2].z) / 3; if (!inside(cx, cz)) continue;
          nn.crossVectors(e1.subVectors(A[1], A[0]), e2.subVectors(A[2], A[0])); if (nn.lengthSq() < 1.3) continue; /* too small to see from the map */ nn.normalize(); if (nn.y < -.9 && hi < 9) continue;
          const q0 = ix ? ix.getX(i) : i, col = tint[n] || (ca ? [ca.getX(q0) * ic.r, ca.getY(q0) * ic.g, ca.getZ(q0) * ic.b].map(srgb) : [.8, .8, .8]);
          for (const v of A) out.push(v.x - C[0], Math.max(0, v.y), v.z - C[1], nn.x, nn.y, nn.z, ...col); top3 = Math.max(top3, hi); by[n] = (by[n] || 0) + 1;
        }
      }
    }
    const cs = 20, gx = Math.floor((x0 - C[0]) / cs), gz = Math.floor((z0 - C[1]) / cs), gw = Math.ceil((x1 - C[0]) / cs) - gx, gh = Math.ceil((z1 - C[1]) / cs) - gz, bits = new Uint8Array(Math.ceil(gw * gh / 8));
    for (let z = 0; z < gh; z++) for (let x = 0; x < gw; x++) if (inside((gx + x + .5) * cs + C[0], (gz + z + .5) * cs + C[1])) { const i = z * gw + x; bits[i >> 3] |= 128 >> (i & 7); }
    let s = ''; for (const v of out) s += v.toFixed(3) + ' '; // plain text crosses the bridge fastest
    return { jpg, ground, s, h: top3, by, g: [cs, gx, gz, gw, gh, btoa(String.fromCharCode(...bits))], size: [W, H], mid: [(x0 + x1) / 2 - C[0], (z0 + z1) / 2 - C[1]] };
  });
  await b.close(); srv.close();
  const jpg = Buffer.from(m.jpg, 'base64'), V = [], key = new Map(), I = { '0': [], '-1': [] };
  const add = (k, q) => { const s = k + q.map(x => x.toFixed(2)).join(); let i = key.get(s); if (i == null) { i = V.length; key.set(s, i); V.push(q); } I[k].push(i); };
  for (let i = 0; i < m.ground.length; i += 12) { const t = [0, 4, 8].map(j => m.ground.slice(i + j, i + j + 4)); if ((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) > 0) t.reverse(); for (const [x, z, u, v] of t) add('0', [x, .1, z, 0, 1, 0, 215, 215, 210, u, v]); }
  const F = m.s.trim().split(' ').map(Number); for (let i = 0; i < F.length; i += 9) add('-1', [...F.slice(i, i + 6), ...F.slice(i + 6, i + 9).map(c => Math.min(255, Math.round(c * 182))), 0, 0]);
  let R = 0; for (const v of V) R = Math.max(R, Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])); R *= 1.0001;
  const half = x => { if (!x) return 0; const s = x < 0 ? 32768 : 0; x = Math.abs(x); let e = Math.floor(Math.log2(x)); if (e < -14) return s | Math.round(x * 16777216); let f = Math.round((x / 2 ** e - 1) * 1024); if (f === 1024) { f = 0; e++; } return s | (e + 15) << 10 | f; };
  const vb = Buffer.alloc(V.length * 20); V.forEach((v, i) => { const o = i * 20; for (let j = 0; j < 3; j++) { vb.writeInt16LE(Math.round(v[j] / R * 32767), o + j * 2); vb.writeInt8(Math.round(v[3 + j] * 127), o + 8 + j); vb.writeUInt8(v[6 + j], o + 12 + j); } vb.writeUInt8(255, o + 15); vb.writeUInt16LE(half(v[9]), o + 16); vb.writeUInt16LE(half(v[10]), o + 18); });
  const g = [], ix = []; for (const k of ['0', '-1']) { g.push({ k: +k, i: ix.length, n: I[k].length }); for (const i of I[k]) ix.push(i); }
  let h = JSON.stringify({ R, nv: V.length, ni: ix.length, g, t: [[0, jpg.length]] }); while (h.length % 4) h += ' ';
  const hd = Buffer.alloc(8); hd.write('RM3D'); hd.writeUInt32LE(h.length, 4);
  const out = zlib.gzipSync(Buffer.concat([hd, Buffer.from(h), vb, Buffer.from(new Uint32Array(ix).buffer), jpg]), { level: 9 }); fs.writeFileSync('rasl/m3d/suli-corniche.gz', out);
  const S = process.argv[2]; if (S) { fs.writeFileSync(S + '/sc-ground.jpg', jpg); fs.writeFileSync(S + '/sc-meta.json', JSON.stringify({ g: m.g, h: m.h, R, mid: m.mid })); }
  console.log('points', V.length, 'triangles', ix.length / 3, 'file', out.length, 'R', R, 'height', m.h, 'picture', m.size, jpg.length, JSON.stringify(m.by));
})();
