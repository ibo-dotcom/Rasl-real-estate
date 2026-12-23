/* Lavender's towers and garden for the world map: takes the shapes from the project's own 3D page (rasl/lv/engine.js)
   and writes rasl/m3d/lavender.gz. Run from the top of the repository: node tools/lavender-model.js   (needs playwright) */
const { chromium } = require('playwright'), fs = require('fs'), zlib = require('zlib'), http = require('http'), path = require('path');
(async () => {
  const srv = http.createServer((q, a) => { const f = path.join('rasl', decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { a.statusCode = e ? 404 : 200; if (f.endsWith('.html')) a.setHeader('content-type', 'text/html; charset=utf-8'); a.end(d); }); }).listen(8798);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] }), p = await b.newPage();
  await p.goto('http://localhost:8798/lv/index.html', { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.LV3D && LV3D.exportModel && LV3D.view());
  const m = await p.evaluate(() => LV3D.exportModel());
  const jpg = Buffer.from(await p.evaluate(async bx => { const im = new Image(); im.src = 'site.jpg'; await im.decode(); const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 1024, 1024); g.fillStyle = '#b9b0a0'; for (const q of bx.boxes) g.fillRect(((q.cx - q.w / 2 - 1) / bx.w + .5) * 1024, ((q.cz - q.d / 2 - 1) / bx.d + .5) * 1024, (q.w + 2) / bx.w * 1024, (q.d + 2) / bx.d * 1024); return c.toDataURL('image/jpeg', .82).split(',')[1]; }, { boxes: m.boxes, w: m.w, d: m.d }), 'base64');
  await b.close(); srv.close();
  const V = [], key = new Map(), I = { '0': [], '-3': [], '-1': [] };
  const add = (k, q) => { const s = q.map(x => x.toFixed(3)).join(); let i = key.get(s); if (i == null) { i = V.length; key.set(s, i); V.push(q); } I[k].push(i); };
  const W = m.w / 2, D = m.d / 2, sq = [[-W, -D, 0, 1], [W, -D, 1, 1], [W, D, 1, 0], [-W, D, 0, 0]]; for (const i of [0, 1, 2, 0, 2, 3]) add('0', [sq[i][0], .1, sq[i][1], 0, 1, 0, 255, 255, 255, sq[i][2], sq[i][3]]);
  for (let i = 0; i < m.v.length; i += 11) { const v = m.v.slice(i, i + 11), md = v[10], glass = md === 1 && Math.abs(v[4]) < .5, f = md === 7 ? [.76, .74, .70] : [1, 1, 1];
    add(glass ? '-3' : '-1', [v[0], v[1], v[2], v[3], v[4], v[5], ...[0, 1, 2].map(j => Math.min(255, Math.round(v[6 + j] * f[j] * 255))), glass ? (Math.abs(v[3]) > .5 ? v[2] : v[0]) / 1.6 : 0, glass ? (v[1] - 6.4) / 3.2 : 0]); }
  let R = 0; for (const v of V) R = Math.max(R, Math.abs(v[0]), Math.abs(v[1]), Math.abs(v[2])); R *= 1.0001;
  const half = x => { if (!x) return 0; const s = x < 0 ? 32768 : 0; x = Math.abs(x); let e = Math.floor(Math.log2(x)); if (e < -14) return s | Math.round(x * 16777216); let f = Math.round((x / 2 ** e - 1) * 1024); if (f === 1024) { f = 0; e++; } return s | (e + 15) << 10 | f; };
  const vb = Buffer.alloc(V.length * 20); V.forEach((v, i) => { const o = i * 20; for (let j = 0; j < 3; j++) { vb.writeInt16LE(Math.round(v[j] / R * 32767), o + j * 2); vb.writeInt8(Math.round(v[3 + j] * 127), o + 8 + j); vb.writeUInt8(v[6 + j], o + 12 + j); } vb.writeUInt8(255, o + 15); vb.writeUInt16LE(half(v[9]), o + 16); vb.writeUInt16LE(half(v[10]), o + 18); });
  const g = [], ix = []; for (const k of ['0', '-3', '-1']) { g.push({ k: +k, i: ix.length, n: I[k].length }); for (const i of I[k]) ix.push(i); }
  let h = JSON.stringify({ R, nv: V.length, ni: ix.length, g, t: [[0, jpg.length]] }); while (h.length % 4) h += ' ';
  const hd = Buffer.alloc(8); hd.write('RM3D'); hd.writeUInt32LE(h.length, 4);
  const out = zlib.gzipSync(Buffer.concat([hd, Buffer.from(h), vb, Buffer.from(new Uint32Array(ix).buffer), jpg]), { level: 9 }); fs.writeFileSync('rasl/m3d/lavender.gz', out);
  console.log('points', V.length, 'triangles', ix.length / 3, 'file', out.length, 'R', R);
})();
