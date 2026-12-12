/* Vana Towers — 3D viewer: project → building/amenity → floor → apartment → room → 360° interior */
(function () {
  const box = document.getElementById('m3d');
  const wrap = document.getElementById('v3');
  const tagsEl = document.getElementById('tags');
  const panel = document.getElementById('panel');
  const crumb = document.getElementById('crumb');
  const backBtn = document.getElementById('vBack');
  const fullBtn = document.getElementById('vFull');
  const dnBtn = document.getElementById('dn');
  const ph = box.querySelector('.ph');
  if (!window.THREE) { if (ph) ph.textContent = 'مۆدێلەکە بار نەبوو؛ وێنەکانی کاتالۆگ لە خوارەوەن.'; return; }

  const L = t => '<span class="ltr">' + t + '</span>';
  const money = n => L('$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
  const money2 = n => L('$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const U = window.VU || [];
  const PHONE = '0750 150 0505';
  const TAU = Math.PI * 2;

  /* ================= data from the catalogue ================= */
  const ROOM = { e: 'چوونەژوورەوە', r: 'هۆڵ', b: 'باڵکۆن', n: 'ژووری نوستن', m: 'ژووری نوستنی سەرەکی', d: 'ژووری جلوبەرگ', h: 'حەمام', k: 'چێشتخانە', l: 'ژووری جلشۆردن', w: 'تەوالێت', kr: 'چێشتخانە و هۆڵ' };
  const SHORT = { e: 'دەروازە', r: 'هۆڵ', b: 'باڵکۆن', n: 'نوستن', m: 'نوستنی سەرەکی', d: 'جلوبەرگ', h: 'حەمام', k: 'چێشتخانە', l: 'جلشۆردن', w: 'تەوالێت', kr: 'هۆڵ و چێشتخانە' };
  const PLAN = {
    3: ['جۆری 5', 2, [['e', 10, .12, .88], ['r', 28.31, .25, .45], ['b', 25, .55, .12], ['n', 15.19, .55, .42], ['m', 16.99, .86, .35], ['d', 4.94, .84, .66], ['h', 5.6, .9, .87], ['h', 4.8, .73, .87], ['k', 11.85, .48, .85]]],
    4: ['جۆری 4-1', 3, [['e', 8, .65, .82], ['r', 32, .86, .55], ['b', 9.4, .86, .1], ['k', 16.2, .6, .3], ['n', 18.36, .42, .3], ['n', 13.78, .22, .3], ['b', 5.94, .06, .3], ['m', 21.25, .1, .72], ['h', 4.36, .27, .85], ['h', 4.55, .41, .85], ['l', 1.69, .51, .78], ['w', 3.12, .58, .86]]],
    5: ['جۆری 3-2', 4, [['e', 10, .08, .78], ['r', 32, .22, .4], ['b', 9.4, .2, .07], ['m', 21.06, .47, .2], ['h', 4.69, .45, .43], ['h', 4.32, .45, .58], ['n', 21, .82, .3], ['n', 15.18, .82, .68], ['b', 8.12, .9, .9], ['n', 12.16, .62, .9], ['k', 16.04, .3, .88], ['w', 3.15, .06, .92]]],
    7: ['جۆری 2-3-6-7', 6, [['e', 4.32, .6, .93], ['w', 10.6, .85, .94], ['kr', 31.6, .72, .5], ['b', 8.6, .75, .08], ['n', 20.8, .3, .28], ['h', 4.42, .14, .6], ['l', 1.81, .33, .62]]],
    8: ['جۆری 1-8', 7, [['e', 3.6, .3, .8], ['w', 2.93, .13, .82], ['k', 20.25, .17, .45], ['b', 10, .14, .12], ['r', 30.04, .45, .3], ['n', 20, .73, .3], ['h', 4.37, .72, .55], ['m', 16.42, .72, .85], ['b', 13, .93, .7], ['h', 4.5, .5, .82], ['l', 2.52, .5, .67]]],
    9: ['جۆری 4-5', 8, [['e', 4.32, .66, .85], ['k', 10.6, .87, .82], ['r', 30.2, .84, .3], ['b', 20.1, .35, .1], ['n', 17, .55, .42], ['m', 22.61, .2, .45], ['h', 6.25, .1, .87], ['h', 4.08, .36, .87]]]
  };
  const COL = { '1+1': 0xd9c3a5, '2+1': 0xb48f69, '3+1': 0x8a6a4e, '4+1': 0x5e4532 };
  const HEX = { '1+1': '#d9c3a5', '2+1': '#b48f69', '3+1': '#8a6a4e', '4+1': '#5e4532' };
  const PLATE = {
    A: { w: 64, d: 40, title: 'نەخشەی نهۆمی بلۆکی A', units: [['3', '4+1', 227, 0, 0, 11, 20, 5], ['2', '4+1', 227, 0, 20, 11, 20, 5], ['3', '4+1', 227, 53, 0, 11, 20, 5], ['2', '4+1', 227, 53, 20, 11, 20, 5], ['4', '3+1', 212, 11, 0, 15.5, 13.7, 4], ['5', '2+1', 169, 26.5, 0, 11, 15.4, 3], ['4', '3+1', 212, 37.5, 0, 15.5, 13.7, 4], ['1', '3+1', 212, 11, 26.3, 15.5, 13.7, 4], ['5', '2+1', 169, 26.5, 24.6, 11, 15.4, 3], ['1', '3+1', 212, 37.5, 26.3, 15.5, 13.7, 4]] },
    C: { w: 29, d: 44.4, title: 'نەخشەی نهۆمی باڵی C', units: [['5', '2+1', 167, 0, 0, 12.5, 13.4, 9], ['6', '1+1', 104, 0, 13.4, 12.5, 8.3, 7], ['7', '1+1', 104, 0, 21.7, 12.5, 8.3, 7], ['8', '2+1', 180, 0, 30, 12.5, 14.4, 8], ['4', '2+1', 167, 16.5, 0, 12.5, 13.4, 9], ['3', '1+1', 104, 16.5, 13.4, 12.5, 8.3, 7], ['2', '1+1', 104, 16.5, 21.7, 12.5, 8.3, 7], ['1', '2+1', 180, 16.5, 30, 12.5, 14.4, 8]] },
    D: { w: 29, d: 44.4, title: 'نەخشەی نهۆمی باڵی D', units: [['1', '2+1', 180, 0, 0, 12.5, 14.4, 8], ['2', '1+1', 104, 0, 14.4, 12.5, 8.3, 7], ['3', '1+1', 104, 0, 22.7, 12.5, 8.3, 7], ['4', '2+1', 167, 0, 31, 12.5, 13.4, 9], ['7', '2+1', 180, 16.5, 0, 12.5, 14.4, 8], ['6', '3+1', 207, 16.5, 14.4, 12.5, 16.6, 0], ['5', '2+1', 167, 16.5, 31, 12.5, 13.4, 9]] }
  };
  const BASE = 6, FH = 3.3;
  const TW = {
    A: { x: -28, z: -22, rot: 0, w: 28, d: 22, f: 22, plate: 'A', photo: 'hero.jpg', info: 'نەخشەی نهۆمی بلۆکی A: 10 شوقە لە هەر نهۆمێکدا — ' + L('2+1') + ' (169 م²)، ' + L('3+1') + ' (212 م²)، ' + L('4+1') + ' (227 م²).', price: 'نرخ: ' + money(128440) + ' تا ' + money(170250) },
    B: { x: 4, z: -22, rot: 0, w: 28, d: 22, f: 22, photo: 'hero.jpg', info: 'تاوەری B لە پاڵ تاوەری A دایە. نەخشەی نهۆم و نرخی لە کاتالۆگدا نییە.', price: '' },
    C: { x: 36, z: -22, rot: Math.PI / 2, w: 24, d: 30, f: 19, plate: 'C', photo: 'gallery/g1.jpg', info: 'باڵی C: 8 شوقە لە هەر نهۆمێکدا — ' + L('1+1') + ' (104 م²)، ' + L('2+1') + ' (167 و 180 م²).', price: 'نرخ: ' + money(78520) + ' تا ' + money(136800) },
    D: { x: 8, z: 4, rot: -Math.PI / 2, w: 24, d: 30, f: 22, plate: 'D', photo: 'gallery/g2.jpg', info: 'باڵی D: 7 شوقە لە هەر نهۆمێکدا — ' + L('1+1') + ' (104 م²)، ' + L('2+1') + ' (167 و 180 م²)، ' + L('3+1') + ' (207 م²).', price: 'نرخی شوقەکانی D لە لیستی نرخدا نییە.' },
    E: { x: -26, z: 4, rot: Math.PI / 2, w: 24, d: 30, f: 20, photo: 'hero.jpg', info: 'نەخشەی نهۆم و نرخی تاوەری E لە کاتالۆگدا نییە.', price: '' },
    F: { x: -60, z: -22, rot: 0, w: 28, d: 22, f: 22, photo: 'hero.jpg', info: 'تاوەری F لە پاڵ تاوەری A دایە. نەخشەی نهۆم و نرخی لە کاتالۆگدا نییە.', price: '' }
  };
  const AM = {
    garden: { t: 'باخچەی ناوەڕاست', d: 'باخچەی پلەپلە بە کەناڵی ئاو، ڕێگای پیاسە، کورسی و دار لە نێوان تاوەرەکاندا.', img: 'gallery/g3.jpg', p: [0, 0, 0] },
    padel: { t: 'یاریگای وەرزشی (پادڵ)', d: 'یاریگایەکی پادڵ بە دیواری شووشە لە ناو باخچەکەدا.', img: 'gallery/g4.jpg', p: [30, 0, 30] },
    shops: { t: 'دوکان و چێشتخانە', d: 'نهۆمی خوارەوەی پڕۆژەکە بۆ دوکان، چێشتخانە و کافێیە، ڕووەو باخچە و شەقام.', img: 'gallery/g3.jpg', p: [-30, 3, 60] },
    entrance: { t: 'دەروازەی سەرەکی', d: 'دەروازەی سەرەکی بە ناوی Vana Towers، بە باخچە و دار خورما لە بەردەمیدا.', img: 'lobby.jpg', p: [0, 3, 62] },
    roof: { t: 'باخچەی سەربان', d: 'گوڵ و دار خورما لەسەر سەربانی تاوەرەکان.', img: 'gallery/g2.jpg', p: [0, 85, -48] }
  };
  const priceRow = (t, no) => {
    if (t === 'A') return U.find(u => u[0] === 'A' && u[1] === no);
    if (t === 'C') return U.find(u => u[0] === 'C' && u[1].split('-').includes(no));
    return null;
  };

  /* ================= renderer ================= */
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, box.clientWidth / Math.max(1, box.clientHeight), 0.3, 3000);
  const ren = new THREE.WebGLRenderer({ antialias: true });
  ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  ren.setSize(box.clientWidth, box.clientHeight);
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  if (ph) ph.remove();
  box.insertBefore(ren.domElement, tagsEl);

  const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x7a6448, 0.62); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffd29a, 1.35);
  sun.position.set(-210, 150, 170); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, far: 900 });
  sun.shadow.camera.updateProjectionMatrix(); scene.add(sun);
  const skyTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1f5aa8'); g.addColorStop(.5, '#5f93d0'); g.addColorStop(.85, '#b9d0e6'); g.addColorStop(1, '#f2e2c6'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); return new THREE.CanvasTexture(c); })();
  const nightC = new THREE.Color(0x0f1624), bgSoft = new THREE.Color(0xe9e2d6);
  scene.background = skyTex; scene.fog = new THREE.Fog(0xdfe6ea, 520, 1300);

  const S = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? .85 : r, metalness: m || 0 });
  const add = (g, geo, mat, x, y, z, sh) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (sh) { o.castShadow = true; o.receiveShadow = true; } g.add(o); return o; };
  const cnv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); return t; };
  const rep = (t, a, b) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); return t; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const siteG = new THREE.Group(), floorG = new THREE.Group(), aptG = new THREE.Group();
  scene.add(siteG, floorG, aptG);
  const ground = add(scene, new THREE.PlaneGeometry(2000, 2000), S(0x5f7f3c, .95), 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;

  /* ================= exterior: instanced helpers ================= */
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E3 = new THREE.Euler(0, 0, 0, 'YXZ'), P3 = new THREE.Vector3(), S3 = new THREE.Vector3(), C3 = new THREE.Color();
  const batch = (geo, mat, list, colors, shadow, grp) => {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    list.forEach((o, i) => { E3.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); Q.setFromEuler(E3); P3.set(o.x, o.y, o.z); S3.set(o.sx || 1, o.sy || 1, o.sz || 1); M4.compose(P3, Q, S3); im.setMatrixAt(i, M4); if (colors) { C3.set(o.c); im.setColorAt(i, C3); } });
    im.count = list.length; im.instanceMatrix.needsUpdate = true; if (colors && im.instanceColor) im.instanceColor.needsUpdate = true;
    if (shadow) { im.castShadow = true; im.receiveShadow = true; }
    (grp || siteG).add(im); return im;
  };
  const trunks = [], fronds = [], crowns = [], flowers = [], planters = [], grass = [], slabs = [];
  const palm = (x, z, h, y0) => {
    const y = y0 || 0;
    trunks.push({ x, y: y + h / 2, z, sy: h, rz: (rnd() - .5) * .08 });
    const n = 9, yaw0 = rnd() * TAU;
    for (let i = 0; i < n; i++) fronds.push({ x, y: y + h, z, ry: yaw0 + i * TAU / n, rx: .35 + rnd() * .35, sx: 1, sy: 1, sz: .8 + rnd() * .4, c: rnd() < .5 ? '#4f7a35' : '#5d8a3c' });
  };
  const tree = (x, z, s, col, y0) => { trunks.push({ x, y: (y0 || 0) + 1.6 * s, z, sy: 3.2 * s, sx: .7, sz: .7 }); crowns.push({ x, y: (y0 || 0) + 4.2 * s, z, sx: 2.4 * s, sy: 2.2 * s, sz: 2.4 * s, c: col || (rnd() < .5 ? '#7a9a3c' : '#9cb048') }); };
  const FLW = ['#8a63c9', '#d8433a', '#f1efe9', '#e07aa8', '#e8c547', '#7b5bbf'];
  const bed = (x0, z0, w, d, n, y0) => { for (let i = 0; i < n; i++) flowers.push({ x: x0 + rnd() * w, y: (y0 || 0) + .35, z: z0 + rnd() * d, sx: .35, sy: .35, sz: .35, c: FLW[Math.floor(rnd() * FLW.length)] }); };

  /* ================= facades ================= */
  const pattern = w => { const seq = [['S', 2.4], ['B', 5], ['S', 1.2], ['G', 2.4], ['S', 1.2], ['B', 5]]; const out = []; let x = 0, i = 0; while (x < w - .5) { const s = seq[i % seq.length]; const ww = Math.min(s[1], w - x); out.push([s[0], x, ww]); x += ww; i++; } return out; };
  // facade drawn after the renders: cream travertine panels, bronze-brown window bays with black frames,
  // blue sky reflected in the glass, black balcony railings and a tall glass shop front at street level
  const trav = (x, X, Y, WW, HH, px, py) => {
    x.fillStyle = '#ebe2d1'; x.fillRect(X, Y, WW, HH);
    for (let i = 0; i < WW * HH / 18; i++) { const l = 78 + rnd() * 14; x.fillStyle = 'hsla(' + (34 + rnd() * 8) + ',' + (22 + rnd() * 14) + '%,' + l + '%,.35)'; x.fillRect(X + rnd() * WW, Y + rnd() * HH, 1 + rnd() * 6, 1 + rnd() * 1.5); }
    x.fillStyle = 'rgba(120,100,78,.22)';
    for (let yy = Y + HH; yy > Y; yy -= 1.2 * py) x.fillRect(X, yy, WW, 1);
    for (let xx = X + .75 * px; xx < X + WW; xx += 1.5 * px) x.fillRect(xx, Y, 1, HH);
  };
  const skyGlass = (x, X, Y, WW, HH, night) => {
    const g = x.createLinearGradient(X, Y, X + WW * .4, Y + HH);
    if (night) { g.addColorStop(0, '#1b2638'); g.addColorStop(1, '#2b3c55'); } else { g.addColorStop(0, '#4d6f97'); g.addColorStop(.55, '#7f9fc2'); g.addColorStop(1, '#b7c9da'); }
    x.fillStyle = g; x.fillRect(X, Y, WW, HH);
    if (!night && rnd() < .5) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X + WW * rnd() * .5, Y + HH * .15, WW * .35, HH * .25); }
  };
  const facade = (w, f, night) => cnv(512, 1024, (x, W, H) => {
    const Ht = BASE + f * FH, py = H / Ht, px = W / w;
    trav(x, 0, 0, W, H, px, py);
    pattern(w).forEach(([t, x0, ww]) => {
      const X = x0 * px, WW = ww * px;
      if (t === 'S' && ww > 2.5) { const gx = X + WW * .38, gw = WW * .24; for (let k = 0; k < f; k++) { const y = H - (BASE + (k + 1) * FH) * py, hh = FH * py; if (night && rnd() < .3) { x.fillStyle = 'rgba(255,214,140,.8)'; x.fillRect(gx, y + hh * .08, gw, hh * .84); } else skyGlass(x, gx, y + hh * .08, gw, hh * .84, night); x.fillStyle = '#1d1d20'; x.fillRect(gx - 1, y + hh * .08, 1.5, hh * .84); x.fillRect(gx + gw, y + hh * .08, 1.5, hh * .84); } }
      if (t === 'B') { const top = H - (BASE + f * FH) * py, hgt = f * FH * py; x.fillStyle = '#8f6a4c'; x.fillRect(X, top, WW, hgt); x.fillStyle = 'rgba(60,38,22,.28)'; for (let yy = top + 1.5; yy < top + hgt; yy += 3.2) x.fillRect(X, yy, WW, 1.1); }
      for (let k = 0; k < f; k++) {
        const y = H - (BASE + (k + 1) * FH) * py, hh = FH * py;
        if (t === 'B') {
          const lit = night && rnd() < .55;
          // window and door to the balcony, black frames
          if (lit) { x.fillStyle = '#ffd58a'; x.fillRect(X + WW * .2, y + hh * .1, WW * .6, hh * .78); } else skyGlass(x, X + WW * .2, y + hh * .1, WW * .6, hh * .78, night);
          x.strokeStyle = '#18181a'; x.lineWidth = 2.2; x.strokeRect(X + WW * .2, y + hh * .1, WW * .6, hh * .78);
          x.fillStyle = '#18181a'; x.fillRect(X + WW * .5 - 1, y + hh * .1, 2, hh * .78); x.fillRect(X + WW * .2, y + hh * .42, WW * .6, 1.5);
          // black railing in front of the lower part
          x.fillStyle = 'rgba(25,25,27,.9)'; x.fillRect(X + WW * .06, y + hh * .58, WW * .88, 1.8);
          for (let r = X + WW * .06; r < X + WW * .94; r += 3.2) x.fillRect(r, y + hh * .58, 1, hh * .3);
          // warm soffit light under the balcony above
          x.fillStyle = night ? 'rgba(255,214,150,.9)' : 'rgba(255,226,170,.55)'; x.beginPath(); x.arc(X + WW * .5, y + hh * .14, 1.6, 0, 7); x.fill();
          // cream slab edge
          x.fillStyle = '#ece3d3'; x.fillRect(X, y + hh * .9, WW, hh * .1);
        } else if (t === 'G') {
          if (night && rnd() < .45) { x.fillStyle = 'rgba(255,214,140,.85)'; x.fillRect(X, y, WW, hh); } else skyGlass(x, X, y, WW, hh, night);
          x.fillStyle = '#1d1d20'; x.fillRect(X, y + hh - 2, WW, 2); for (let m = 0; m <= 3; m++) x.fillRect(X + WW * m / 3 - 1, y, 2, hh);
        }
      }
    });
    // street level: tall glass shop fronts between cream piers
    const gy = H - BASE * py;
    skyGlass(x, 0, gy, W, BASE * py, night);
    if (night) { x.fillStyle = 'rgba(255,200,120,.55)'; x.fillRect(0, gy + 6, W, BASE * py - 12); } else { x.fillStyle = 'rgba(30,30,34,.35)'; x.fillRect(0, gy + BASE * py * .35, W, BASE * py * .65); }
    for (let i = 0; i <= 8; i++) trav(x, i * W / 8 - 5, gy, 10, BASE * py, px, py);
    x.fillStyle = '#e9dfcd'; x.fillRect(0, gy - 4, W, 6);
  });
  const letterTex = l => cnv(256, 256, (x, W, H) => { x.fillStyle = '#3f3027'; x.fillRect(0, 0, W, H); x.fillStyle = '#f1e6d4'; x.font = 'bold 190px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, W / 2, H / 2 + 10); });
  const towerMats = [];
  const roofM = S(0xb8ab98), frameM = S(0xece2d0, .6), bronzeM = S(0x3f3026, .5), glassM = new THREE.MeshStandardMaterial({ color: 0x7fa3cc, roughness: .08, metalness: .55, transparent: true, opacity: .88 });
  const toW = (t, lx, lz) => { const c = Math.cos(t.rot), s = Math.sin(t.rot); return [t.x + lx * c + lz * s, t.z - lx * s + lz * c]; };
  const slabM = S(0xeee6d8, .7), slabGeo = new THREE.BoxGeometry(1, 1, 1);
  Object.keys(TW).forEach(id => {
    const t = TW[id], H = BASE + t.f * FH; t.h = H;
    const q = Math.abs(Math.sin(t.rot)) > .5; t.hw = q ? t.d / 2 : t.w / 2; t.hd = q ? t.w / 2 : t.d / 2;
    const g = new THREE.Group(); g.position.set(t.x, 0, t.z); g.rotation.y = t.rot; siteG.add(g); t.g = g;
    const mk = (a, b) => { const m = new THREE.MeshStandardMaterial({ map: a, roughness: .7, emissive: 0xffffff, emissiveMap: b, emissiveIntensity: 0, transparent: true, opacity: 1 }); m.userData = { day: a, night: b }; towerMats.push(m); return m; };
    const front = mk(facade(t.w, t.f, false), facade(t.w, t.f, true)), side = mk(facade(t.d, t.f, false), facade(t.d, t.f, true));
    t.mats = [front, side];
    t.mesh = add(g, new THREE.BoxGeometry(t.w, H, t.d), [side, side, roofM, roofM, front, front], 0, H / 2, 0, true);
    t.mesh.userData.tw = id;
    // balcony slabs on all four faces, in the tower's own frame
    const sl = [];
    pattern(t.w).forEach(([ty, x0, ww]) => {
      if (ty !== 'B') return;
      for (let k = 1; k <= t.f; k++) {
        const y = BASE + k * FH - FH * .95, cx = -t.w / 2 + x0 + ww / 2;
        sl.push({ x: cx, y, z: t.d / 2 + .55, sx: ww - .3, sy: .22, sz: 1.1 });
        sl.push({ x: cx, y, z: -t.d / 2 - .55, sx: ww - .3, sy: .22, sz: 1.1 });
      }
    });
    pattern(t.d).forEach(([ty, z0, ww]) => {
      if (ty !== 'B') return;
      for (let k = 1; k <= t.f; k++) {
        const y = BASE + k * FH - FH * .95, cz = -t.d / 2 + z0 + ww / 2;
        sl.push({ x: t.w / 2 + .55, y, z: cz, sx: 1.1, sy: .22, sz: ww - .3 });
        sl.push({ x: -t.w / 2 - .55, y, z: cz, sx: 1.1, sy: .22, sz: ww - .3 });
      }
    });
    batch(slabGeo, slabM, sl, false, true, g);
    // crown frame
    const top = H + 4.2, fw = t.w + 1.2, fd = t.d + 1.2;
    add(g, new THREE.BoxGeometry(fw, 1, 1), frameM, 0, top, fd / 2, true);
    add(g, new THREE.BoxGeometry(fw, 1, 1), frameM, 0, top, -fd / 2, true);
    add(g, new THREE.BoxGeometry(1, 1, fd), frameM, fw / 2, top, 0, true);
    add(g, new THREE.BoxGeometry(1, 1, fd), frameM, -fw / 2, top, 0, true);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => add(g, new THREE.BoxGeometry(1.2, 4.2, 1.2), frameM, a * fw / 2, H + 2.1, b * fd / 2, true));
    for (let i = 0; i < 9; i++) add(g, new THREE.BoxGeometry(.35, 3.2, .5), bronzeM, -t.w * .32 + i * .9, H + 1.9, t.d / 2 - .3);
    add(g, new THREE.BoxGeometry(t.w - 2, .6, t.d - 2), S(0x58793a), 0, H + .3, 0);
    bed(t.x - t.hw + 1.5, t.z - t.hd + 1.5, t.hw * 2 - 3, t.hd * 2 - 3, 34, H + .3);
    [[-t.w / 4, 0, 3.2], [t.w / 4, -t.d / 5, 3.6], [0, t.d / 4, 2.8]].forEach(([lx, lz, h]) => { const [wx, wz] = toW(t, lx, lz); palm(wx, wz, h, H + .6); });
    const lt = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: letterTex(id) }));
    lt.position.set(t.w * .3, H - 3, t.d / 2 + .06); g.add(lt);
  });
  add(siteG, new THREE.BoxGeometry(2, TW.A.h - 6, 12), glassM, -12, (TW.A.h - 6) / 2 + 6, TW.A.z, true);

  /* ================= podium, shops, entrance ================= */
  const shopTex = night => cnv(1024, 256, (x, W, H) => {
    x.fillStyle = '#e6dac6'; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) {
      const X = i * W / 8 + 8, WW = W / 8 - 16;
      const g = x.createLinearGradient(0, 60, 0, H); g.addColorStop(0, night ? '#f2c27a' : '#6d8fb8'); g.addColorStop(1, night ? '#b8874d' : '#3a4048'); x.fillStyle = g; x.fillRect(X, 62, WW, H - 70);
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X + WW * .5, 62, 2, H - 70);
      x.fillStyle = '#4a382b'; x.fillRect(X + WW * .15, 18, WW * .7, 26);
    }
  });
  const shopDay = shopTex(false), shopNight = shopTex(true);
  const podium = [];
  const shopMat = len => { const a = shopDay.clone(), b = shopNight.clone(); [a, b].forEach(t => { t.needsUpdate = true; rep(t, Math.max(1, Math.round(len / 48)), 1); }); const m = new THREE.MeshStandardMaterial({ map: a, roughness: .6 }); m.userData = { day: a, night: b }; return m; };
  const podRoof = S(0x6d8f45, .95);
  const pod = (x, z, w, d) => {
    const mw = shopMat(w), md = shopMat(d); const m = add(siteG, new THREE.BoxGeometry(w, 6, d), [md, md, podRoof, roofM, mw, mw], x, 3, z, true); m.userData.am = 'shops'; podium.push(m);
    add(siteG, new THREE.BoxGeometry(w, .7, .5), frameM, x, 6.35, z - d / 2 + .25); add(siteG, new THREE.BoxGeometry(w, .7, .5), frameM, x, 6.35, z + d / 2 - .25);
    bed(x - w / 2 + 1, z - d / 2 + 1, w - 2, d - 2, Math.round(w * d / 14), 6);
    return m;
  };
  pod(-56, 58, 88, 12); pod(56, 58, 88, 12); pod(-94, 0, 12, 104); pod(94, 0, 12, 104); pod(-50, -58, 52, 12); pod(50, -58, 52, 12);
  const signTex = cnv(512, 96, (x, W, H) => { x.fillStyle = '#3f3027'; x.fillRect(0, 0, W, H); x.fillStyle = '#efe4d2'; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VANA TOWERS', W / 2, H / 2 + 3); });
  const ent = add(siteG, new THREE.BoxGeometry(24, 1.2, 8), frameM, 0, 7.2, 62, true); ent.userData.am = 'entrance';
  const sg = add(siteG, new THREE.BoxGeometry(14, 2.6, .4), new THREE.MeshBasicMaterial({ map: signTex }), 0, 9, 66); sg.userData.am = 'entrance';
  [[-11, 65.5], [11, 65.5]].forEach(p => add(siteG, new THREE.BoxGeometry(1, 6.6, 1), bronzeM, p[0], 3.3, p[1], true));
  const entGlass = add(siteG, new THREE.BoxGeometry(20, 6, .3), glassM, 0, 3, 58.5); entGlass.userData.am = 'entrance';
  [ent, sg, entGlass].forEach(o => podium.push(o));

  /* ================= courtyard ================= */
  const free = (x, z, m) => { m = m === undefined ? 3 : m; for (const k in TW) { const t = TW[k]; if (Math.abs(x - t.x) < t.hw + m && Math.abs(z - t.z) < t.hd + m) return false; } if (Math.abs(x - 30) < 9 && Math.abs(z - 30) < 14) return false; return true; };
  const paveTex = rep(cnv(256, 256, (x, W, H) => { x.fillStyle = '#c4bcae'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(120,110,100,.25)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, H); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); } }), 40, 26);
  const court = add(siteG, new THREE.PlaneGeometry(176, 104), new THREE.MeshStandardMaterial({ map: paveTex, roughness: .9 }), 0, .06, 0); court.rotation.x = -Math.PI / 2; court.receiveShadow = true; court.userData.am = 'garden';
  const waterM = new THREE.MeshStandardMaterial({ color: 0x3b5866, roughness: .08, metalness: .6 });
  const w1 = add(siteG, new THREE.BoxGeometry(90, .5, 3.5), waterM, -5, .3, 36); w1.userData.am = 'garden';
  const w2 = add(siteG, new THREE.BoxGeometry(3.5, .5, 36), waterM, -40, .3, 28); w2.userData.am = 'garden';
  for (let gx = -78; gx <= 30; gx += 15) for (let gz = -26; gz <= 40; gz += 11) {
    if (Math.abs(gz - 8) < 5 || (gx > -46 && gx < -34 && gz > 8) || !free(gx, gz, 8)) continue;
    const w = 10 + rnd() * 3, d = 6 + rnd() * 2;
    planters.push({ x: gx, y: .5, z: gz, sx: w, sy: 1, sz: d });
    grass.push({ x: gx, y: 1.02, z: gz, sx: w - .6, sy: .05, sz: d - .6, c: rnd() < .3 ? '#86a052' : '#5a8638' });
    if (rnd() < .55) bed(gx - w / 2 + .8, gz - d / 2 + .8, w - 1.6, d - 1.6, 8, 1);
    if (rnd() < .45) palm(gx + (rnd() - .5) * 4, gz, 7 + rnd() * 3, 1); else if (rnd() < .6) tree(gx + (rnd() - .5) * 4, gz, .9 + rnd() * .3, rnd() < .18 ? '#d9822b' : null, 1);
  }
  const pl = batch(new THREE.BoxGeometry(1, 1, 1), S(0x3f3d3a, .7), planters, false, true); pl.userData.am = 'garden';
  const gr = batch(new THREE.BoxGeometry(1, 1, 1), S(0xffffff, .95), grass, true, false); gr.userData.am = 'garden';
  // padel court
  const padTex = cnv(256, 512, (x, W, H) => { x.fillStyle = '#2f6fa8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(10, 10, W - 20, H - 20); x.beginPath(); x.moveTo(10, H / 2); x.lineTo(W - 10, H / 2); x.moveTo(W / 2, H * .22); x.lineTo(W / 2, H * .78); x.moveTo(10, H * .22); x.lineTo(W - 10, H * .22); x.moveTo(10, H * .78); x.lineTo(W - 10, H * .78); x.stroke(); });
  const pad = add(siteG, new THREE.PlaneGeometry(10, 20), new THREE.MeshStandardMaterial({ map: padTex, roughness: .8 }), 30, .12, 30); pad.rotation.x = -Math.PI / 2; pad.userData.am = 'padel';
  const fenceM = new THREE.MeshStandardMaterial({ color: 0xcfe3ee, transparent: true, opacity: .22, roughness: .1 });
  const fence = add(siteG, new THREE.BoxGeometry(10.4, 3.5, 20.4), fenceM, 30, 1.75, 30); fence.userData.am = 'padel';
  [[-5.2, -10.2], [5.2, -10.2], [-5.2, 10.2], [5.2, 10.2], [-5.2, 0], [5.2, 0]].forEach(p => add(siteG, new THREE.BoxGeometry(.18, 3.6, .18), S(0x222222), 30 + p[0], 1.8, 30 + p[1]));
  for (let i = 0; i < 6; i++) if (free(-60 + i * 18, 12, 1)) add(siteG, new THREE.BoxGeometry(2.4, .45, .6), S(0x9a7552), -60 + i * 18, .5, 12, true);
  [[70, 40], [76, -36], [30, -35], [-30, -35], [60, 45], [-40, -46], [40, 46]].forEach(p => { if (free(p[0], p[1])) tree(p[0], p[1], 1.1, null); });
  for (let i = 0; i < 10; i++) if (free(-80 + i * 16, 48)) palm(-80 + i * 16, 48, 8 + rnd() * 3);

  /* ================= streets, meadow, flowers ================= */
  const roadTex = rep(cnv(256, 128, (x, W, H) => { x.fillStyle = '#3d3e40'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8e8e8'; x.fillRect(0, H / 2 - 2, W * .55, 4); }), 30, 1);
  const road = add(siteG, new THREE.PlaneGeometry(700, 22), new THREE.MeshStandardMaterial({ map: roadTex, roughness: .95 }), 0, .08, 94); road.rotation.x = -Math.PI / 2; road.receiveShadow = true;
  const road2 = add(siteG, new THREE.PlaneGeometry(700, 22), new THREE.MeshStandardMaterial({ map: (() => { const t = roadTex.clone(); t.needsUpdate = true; return t; })(), roughness: .95 }), -130, .08, -100); road2.rotation.x = -Math.PI / 2; road2.rotation.z = Math.PI / 2; road2.receiveShadow = true;
  add(siteG, new THREE.BoxGeometry(700, .3, 4), S(0x5a8638), 0, .2, 94);
  add(siteG, new THREE.BoxGeometry(700, .25, 6), S(0xcfc6b6), 0, .15, 80);
  for (let i = 0; i < 26; i++) palm(-320 + i * 26, 94, 9 + rnd() * 3);
  for (let i = 0; i < 14; i++) palm(-104 + i * 16, 72, 7 + rnd() * 2);
  bed(-110, 66, 220, 10, 520, 0);
  bed(-150, 110, 300, 40, 700, 0);
  for (let i = 0; i < 20; i++) { const a = rnd() * TAU, r = 150 + rnd() * 70; rnd() < .5 ? palm(Math.cos(a) * r, Math.sin(a) * r * .8 - 20, 8 + rnd() * 3) : tree(Math.cos(a) * r, Math.sin(a) * r * .8 - 20, 1.2); }
  // distant city
  for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = 380 + rnd() * 160, h = 15 + rnd() * 40; add(siteG, new THREE.BoxGeometry(20 + rnd() * 20, h, 20 + rnd() * 20), S(rnd() < .5 ? 0xcfc2b0 : 0xb9ae9e), Math.cos(a) * r, h / 2, Math.sin(a) * r); }

  // build instanced vegetation last
  const frondGeo = new THREE.BoxGeometry(.9, .06, 4.2); frondGeo.translate(0, 0, 2.1);
  batch(new THREE.CylinderGeometry(.22, .34, 1, 6), S(0x7a6048), trunks, false, true);
  batch(frondGeo, S(0xffffff, .8), fronds, true, true);
  batch(new THREE.SphereGeometry(1, 10, 8), S(0xffffff, .9), crowns, true, true);
  batch(new THREE.SphereGeometry(1, 6, 5), S(0xffffff, .7), flowers, true, false);

  const hl = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xc2a04d, transparent: true, opacity: .7, depthWrite: false }));
  hl.visible = false; siteG.add(hl);

  /* ================= camera ================= */
  const cv = { tx: 0, ty: 30, tz: 0, az: .5, po: 1.1, di: 330 };
  let goal = null, lim = [60, 800];
  const fly = g => { goal = Object.assign({}, cv, g); };
  const upright = () => Math.round(cv.az / TAU) * TAU;
  const place = () => {
    const s = Math.sin(cv.po);
    cam.position.set(cv.tx + cv.di * s * Math.sin(cv.az), cv.ty + cv.di * Math.cos(cv.po), cv.tz + cv.di * s * Math.cos(cv.az));
    cam.lookAt(cv.tx, cv.ty, cv.tz);
  };

  /* ================= tags ================= */
  let tags = [];
  const setTags = list => {
    tagsEl.innerHTML = '';
    tags = list.map(o => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'tag' + (o.cls ? ' ' + o.cls : ''); b.innerHTML = o.html;
      b.addEventListener('click', e => { e.stopPropagation(); o.go(); });
      tagsEl.appendChild(b); return { el: b, p: o.p, key: o.key };
    });
  };
  const vtmp = new THREE.Vector3();
  const drawTags = c => {
    const W = box.clientWidth, H = box.clientHeight;
    for (const t of tags) {
      vtmp.copy(t.p).project(c);
      if (vtmp.z > 1 || vtmp.x < -1.2 || vtmp.x > 1.2 || vtmp.y < -1.2 || vtmp.y > 1.2) { t.el.style.display = 'none'; continue; }
      t.el.style.display = '';
      t.el.style.transform = 'translate(' + ((vtmp.x + 1) / 2 * W).toFixed(1) + 'px,' + ((1 - vtmp.y) / 2 * H).toFixed(1) + 'px) translate(-50%,-50%)';
    }
  };

  /* ================= navigation ================= */
  const clear = g => {
    while (g.children.length) {
      const o = g.children[g.children.length - 1]; g.remove(o);
      o.traverse(n => { if (n.geometry) n.geometry.dispose(); const ms = Array.isArray(n.material) ? n.material : (n.material ? [n.material] : []); ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
    }
  };
  const state = { lv: 'site', t: null, f: null, u: null, r: null, am: null };
  let pick = [];
  const setCrumb = () => {
    const parts = [['site', 'پڕۆژە']];
    if (state.am) parts.push(['am', AM[state.am].t]);
    if (state.t) parts.push(['tower', 'تاوەری ' + state.t]);
    if (state.f) parts.push(['floor', 'نهۆمی ' + state.f]);
    if (state.u) parts.push(['apt', 'شوقەی ' + state.u[0]]);
    if (state.lv === 'in') parts.push(['in', '360°']);
    crumb.innerHTML = parts.map((p, i) => (i ? '<span>›</span>' : '') + (i === parts.length - 1 ? '<b>' + p[1] + '</b>' : '<button type="button" data-go="' + p[0] + '">' + p[1] + '</button>')).join('');
    crumb.scrollLeft = getComputedStyle(crumb).direction === 'rtl' ? -crumb.scrollWidth : crumb.scrollWidth;
    backBtn.disabled = false;
    dnBtn.hidden = state.lv !== 'site' && state.lv !== 'am' && state.lv !== 'tower';
  };
  crumb.addEventListener('click', e => { const b = e.target.closest('button[data-go]'); if (b) goLevel(b.dataset.go); });
  const goLevel = lv => {
    if (lv === 'site') goSite();
    else if (lv === 'am') goAm(state.am);
    else if (lv === 'tower') goTower(state.t);
    else if (lv === 'floor') goFloor(state.f);
    else if (lv === 'apt') goApt(state.u);
  };
  backBtn.addEventListener('click', () => {
    if (state.lv === 'site') { if (wrap.classList.contains('full')) toggleFull(false); else if (window.pageBack) window.pageBack(); return; }
    if (state.lv === 'in') { goApt(state.u, state.r); return; }
    if (state.lv === 'apt' && state.r !== null) { selRoom(null); return; }
    goLevel({ apt: 'floor', floor: 'tower', tower: 'site', am: 'site' }[state.lv] || 'site');
  });
  const fade = id => { Object.keys(TW).forEach(k => TW[k].mats.forEach(m => { m.opacity = !id || k === id ? 1 : .25; m.depthWrite = !id || k === id; })); };
  const showScene = lv => {
    siteG.visible = lv === 'site'; floorG.visible = lv === 'floor'; aptG.visible = lv === 'apt';
    ground.visible = lv === 'site';
    scene.background = lv === 'site' ? (night ? nightC : skyTex) : bgSoft;
  };
  const near = a => a + TAU * Math.round((cv.az - a) / TAU);
  const photo = src => '<img class="vimg" src="' + src + '" alt="" loading="lazy">';

  /* ---------- level: whole project ---------- */
  function siteTags() {
    const t = Object.keys(TW).map(id => ({ p: new THREE.Vector3(TW[id].x, TW[id].h + 12, TW[id].z), html: 'تاوەری ' + id, go: () => goTower(id) }));
    ['garden', 'padel', 'shops', 'entrance'].forEach(k => { const a = AM[k]; t.push({ p: new THREE.Vector3(a.p[0], a.p[1] + 6, a.p[2]), html: a.t.split(' (')[0], cls: 'am', go: () => goAm(k) }); });
    return t;
  }
  function goSite() {
    Object.assign(state, { lv: 'site', t: null, f: null, u: null, r: null, am: null });
    showScene('site'); hl.visible = false; fade(null);
    lim = [60, 800];
    setTags(siteTags());
    pick = Object.keys(TW).map(id => TW[id].mesh).concat(podium, [court, w1, w2, pl, gr, pad, fence]);
    panel.innerHTML = '<h3>ڤانا تاوەرز — هەولێر</h3><p>بە پەنجە بیسوڕێنە. لەسەر هەر بینایەک، باخچەکە، یاریگاکە یان دوکانەکان دابگرە بۆ زانیاری؛ پاشان بچۆ ناو نهۆم، شوقە و ژوورەکان.</p><div class="btns">' +
      Object.keys(TW).map(id => '<button type="button" data-t="' + id + '">تاوەری ' + id + '</button>').join('') +
      ['garden', 'padel', 'shops', 'entrance', 'roof'].map(k => '<button type="button" data-am="' + k + '">' + AM[k].t.split(' (')[0] + '</button>').join('') + '</div>';
    panel.querySelectorAll('[data-t]').forEach(b => b.onclick = () => goTower(b.dataset.t));
    panel.querySelectorAll('[data-am]').forEach(b => b.onclick = () => goAm(b.dataset.am));
    fly({ tx: 0, ty: 28, tz: 0, po: 1.08, az: near(.3), di: box.clientWidth < 560 ? 420 : 330 });
    setCrumb();
  }

  /* ---------- level: amenity ---------- */
  function goAm(k) {
    const a = AM[k]; if (!a) return;
    Object.assign(state, { lv: 'am', am: k, t: null, f: null, u: null, r: null });
    showScene('site'); fade(null); hl.visible = false; lim = [25, 500];
    setTags(siteTags());
    panel.innerHTML = '<h3>' + a.t + '</h3><p>' + a.d + '</p>' + photo(a.img) + '<div class="btns"><button type="button" id="amBack">گەڕانەوە بۆ پڕۆژە</button></div>';
    document.getElementById('amBack').onclick = goSite;
    fly({ tx: a.p[0], ty: a.p[1], tz: a.p[2], po: k === 'roof' ? .9 : 1.0, di: k === 'roof' ? 160 : (k === 'garden' ? 150 : 70) });
    setCrumb();
  }

  /* ---------- level: one tower ---------- */
  function goTower(id) {
    const t = TW[id]; if (!t) return;
    Object.assign(state, { lv: 'tower', t: id, f: null, u: null, r: null, am: null });
    showScene('site'); fade(id); hl.visible = false; lim = [30, 500];
    setTags([{ p: new THREE.Vector3(t.x, t.h + 12, t.z), html: 'تاوەری ' + id, cls: 'on', go: () => {} }]);
    pick = Object.keys(TW).map(k => TW[k].mesh);
    let html = '<h3>تاوەری ' + id + '</h3><p>' + t.info + '</p>' + (t.price ? '<p><b>' + t.price + '</b></p>' : '') + photo(t.photo);
    if (t.plate) {
      let fl = ''; for (let k = t.f; k >= 1; k--) fl += '<button type="button" data-f="' + k + '">' + k + '</button>';
      html += '<p>نهۆمێک هەڵبژێرە، یان لەسەر نهۆمێک لە تاوەرەکە دابگرە:</p><div class="btns floors">' + fl + '</div><p class="small">ژمارەی نهۆمەکان لە مۆدێلدا نموونەیین؛ هەر نهۆمێک نەخشەی نهۆمی نموونەیی کاتالۆگ پیشان دەدات.</p>';
    } else {
      html += '<p>بۆ زانیاری پەیوەندی بکە: ' + L(PHONE) + '</p><div class="btns"><button type="button" data-t="A">تاوەری A</button><button type="button" data-t="C">تاوەری C</button><button type="button" data-t="D">تاوەری D</button></div>';
    }
    panel.innerHTML = html;
    panel.querySelectorAll('[data-f]').forEach(b => { b.onclick = () => pickFloor(+b.dataset.f); b.onmouseenter = b.onfocus = () => showBand(+b.dataset.f); });
    panel.querySelectorAll('[data-t]').forEach(b => b.onclick = () => goTower(b.dataset.t));
    fly({ tx: t.x, ty: t.h * .5, tz: t.z, po: 1.25, az: near(t.rot + .35), di: Math.max(120, t.h * 2.1) });
    setCrumb();
  }
  function showBand(k) {
    const t = TW[state.t]; if (!t || !t.plate) return;
    hl.scale.set(t.w + 3, FH * .92, t.d + 3);
    hl.position.set(t.x, BASE + (k - .5) * FH, t.z); hl.rotation.y = t.rot; hl.visible = true;
  }
  function pickFloor(k) { showBand(k); setTimeout(() => goFloor(k), 380); }

  /* ---------- level: floor ---------- */
  function goFloor(k) {
    const t = TW[state.t], P = PLATE[t.plate];
    Object.assign(state, { lv: 'floor', f: k, u: null, r: null });
    clear(floorG); showScene('floor'); lim = [25, 240];
    const ox = -P.w / 2, oz = -P.d / 2;
    add(floorG, new THREE.BoxGeometry(P.w + 3, .8, P.d + 3), S(0xcfc3b0), 0, .4, 0, true);
    const tg = []; pick = [];
    P.units.forEach(u => {
      const [no, ty, , x, z, w, d] = u;
      const m = add(floorG, new THREE.BoxGeometry(w - .5, 3, d - .5), new THREE.MeshStandardMaterial({ color: COL[ty], roughness: .8 }), ox + x + w / 2, 2.3, oz + z + d / 2, true);
      m.userData.unit = u; pick.push(m);
      tg.push({ p: new THREE.Vector3(ox + x + w / 2, 4.6, oz + z + d / 2), html: L(no) + ' · ' + L(ty), cls: 'sm', go: () => goApt(u) });
    });
    setTags(tg);
    const types = [...new Set(P.units.map(u => u[1]))].sort();
    panel.innerHTML = '<h3>تاوەری ' + state.t + ' · نهۆمی ' + k + '</h3><p>' + P.title + ' (لە کاتالۆگ). لەسەر شوقەیەک دابگرە بۆ بینینی ژوورەکان.</p><div class="legend">' +
      types.map(ty => '<span><i style="background:' + HEX[ty] + '"></i>' + L(ty) + '</span>').join('') + '</div><div class="btns">' +
      P.units.map((u, i) => '<button type="button" data-u="' + i + '">شوقەی ' + L(u[0]) + ' · ' + L(u[1]) + ' · ' + u[2] + ' م²</button>').join('') + '</div>';
    panel.querySelectorAll('[data-u]').forEach(b => b.onclick = () => goApt(P.units[+b.dataset.u]));
    fly({ tx: 0, ty: 0, tz: 0, po: .78, di: Math.max(P.w, P.d) * 1.75, az: upright() });
    setCrumb();
  }

  /* ---------- level: apartment ---------- */
  let WALLS = null, wallsP = null;
  const loadWalls = () => wallsP || (wallsP = fetch('plans/walls.json').then(r => r.json()).then(j => (WALLS = j)).catch(() => (WALLS = {})));
  const texLoader = new THREE.TextureLoader();
  let roomPts = [];
  function goApt(u, keepRoom) {
    if (!u) return;
    const [no, ty, ar, , , , , pid] = u;
    if (!pid) {
      const old = panel.querySelector('.ucard.np'); if (old) old.remove();
      panel.insertAdjacentHTML('beforeend', '<div class="ucard np"><b>شوقەی ' + L(no) + ' · ' + L(ty) + ' · ' + ar + ' م²</b><p>نەخشەی ناوەوەی ئەم شوقەیە لە کاتالۆگدا نییە. بۆ زانیاری پەیوەندی بکە: ' + L(PHONE) + '</p></div>');
      return;
    }
    Object.assign(state, { lv: 'apt', u: u, r: null });
    clear(aptG); showScene('apt'); pick = []; lim = [4, 60];
    setTags([]);
    const plan = PLAN[pid];
    const row = priceRow(state.t, no);
    const price = row ? '<div class="row"><span>نرخ: <b>' + money(row[6]) + '</b></span><span>پێشەکی 25٪: <b>' + money(row[7]) + '</b></span><span>مانگانە دوای کلیل: <b>' + money2(row[11]) + '</b></span><span>ڕوو: ' + row[4] + '</span></div>'
      : '<p>نرخی ئەم شوقەیە لە لیستی نرخدا نییە؛ بۆ نرخ پەیوەندی بکە: ' + L(PHONE) + '</p>';
    panel.innerHTML = '<h3>شوقەی ' + L(no) + ' · ' + L(ty) + ' · ' + ar + ' م²</h3><p>تاوەری ' + state.t + ' · نهۆمی ' + state.f + ' · ' + plan[0] + '</p><div class="ucard">' + price + '</div>' +
      '<div class="btns"><button type="button" class="gold" id="go360">بینینی 360° ی ناوەوە</button></div>' +
      '<p>لەسەر ناوی ژوورێک دابگرە بۆ ئەوەی بچیتە ناوی:</p><div class="btns" id="roomBtns">' +
      plan[2].map((r, i) => '<button type="button" data-r="' + i + '">' + ROOM[r[0]] + ' · ' + r[1].toFixed(2) + ' م²</button>').join('') +
      '</div><div class="btns"><button type="button" id="seePlan">بینینی نەخشەکە لە کاتالۆگ</button></div>';
    panel.querySelectorAll('[data-r]').forEach(b => b.onclick = () => selRoom(+b.dataset.r));
    document.getElementById('go360').onclick = () => goIn(state.r !== null ? state.r : firstLiving(plan));
    document.getElementById('seePlan').onclick = () => { if (window.vOpen) { if (wrap.classList.contains('full')) toggleFull(false); window.vOpen(plan[1]); } };
    setCrumb();
    loadWalls().then(() => {
      if (state.u !== u || state.lv !== 'apt') return;
      const info = WALLS && WALLS[pid];
      const Wm = info ? info.w * info.mpp : 14, Hm = info ? info.h * info.mpp : 14;
      add(aptG, new THREE.BoxGeometry(Wm + .8, .5, Hm + .8), S(0xcbb89c), 0, -.2, 0, true);
      const plane = add(aptG, new THREE.PlaneGeometry(Wm, Hm), new THREE.MeshBasicMaterial({ map: texLoader.load('plans/t' + pid + '.jpg') }), 0, .08, 0);
      plane.rotation.x = -Math.PI / 2;
      if (info && info.r.length) {
        const wh = 1.5, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: 0xf2e9dc }), info.r.length);
        info.r.forEach((r, i) => { P3.set((r[0] + r[2] / 2 - .5) * Wm, .08 + wh / 2, (r[1] + r[3] / 2 - .5) * Hm); S3.set(Math.max(.06, r[2] * Wm), wh, Math.max(.06, r[3] * Hm)); Q.identity(); M4.compose(P3, Q, S3); im.setMatrixAt(i, M4); });
        im.instanceMatrix.needsUpdate = true; im.castShadow = true; aptG.add(im);
      }
      roomPts = plan[2].map(r => new THREE.Vector3((r[2] - .5) * Wm, 1.9, (r[3] - .5) * Hm));
      setTags(plan[2].map((r, i) => ({ p: roomPts[i], html: SHORT[r[0]], cls: 'xs', key: i, go: () => selRoom(i) })));
      state.dims = [Wm, Hm];
      if (keepRoom !== undefined && keepRoom !== null) { cv.az = upright(); selRoom(keepRoom); }
      else fly({ tx: 0, ty: 0, tz: 0, po: .62, di: Math.max(Wm, Hm) * 1.45, az: upright() });
    });
  }
  const firstLiving = plan => { const i = plan[2].findIndex(r => r[0] === 'r' || r[0] === 'kr'); return i < 0 ? 0 : i; };
  function selRoom(i) {
    state.r = i;
    tags.forEach(t => { t.el.classList.toggle('on', t.key === i); t.el.style.opacity = i === null || t.key === i ? '' : '.55'; });
    panel.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', +b.dataset.r === i));
    const g = document.getElementById('go360');
    if (g) g.textContent = i === null ? 'بینینی 360° ی ناوەوە' : 'بینینی 360° ی ' + ROOM[PLAN[state.u[7]][2][i][0]];
    if (i === null || !roomPts[i]) { const d = state.dims || [14, 14]; fly({ tx: 0, ty: 0, tz: 0, po: .62, di: Math.max(d[0], d[1]) * 1.45 }); return; }
    const p = roomPts[i];
    fly({ tx: p.x, ty: 0, tz: p.z, po: .82, di: 7.5 });
  }

  /* ================= 360° interior ================= */
  const inScene = new THREE.Scene();
  const inCam = new THREE.PerspectiveCamera(72, 1, .05, 900); inCam.rotation.order = 'YXZ';
  const look = { yaw: 0, pitch: -.05, fov: 72 };
  let lookGoal = null;
  const woodTex = () => rep(cnv(512, 512, (x, W, H) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 2; c++) { const off = (r % 2) * W / 4; const v = 196 + Math.floor(rnd() * 22); x.fillStyle = 'rgb(' + v + ',' + (v - 18) + ',' + (v - 42) + ')'; x.fillRect(c * W / 2 - off, r * H / 8, W / 2, H / 8); x.fillRect(c * W / 2 - off + W, r * H / 8, W / 2, H / 8); } x.strokeStyle = 'rgba(90,70,50,.25)'; for (let r = 0; r <= 8; r++) { x.beginPath(); x.moveTo(0, r * H / 8); x.lineTo(W, r * H / 8); x.stroke(); } for (let i = 0; i < 60; i++) { x.strokeStyle = 'rgba(120,95,70,.10)'; x.beginPath(); const y = rnd() * H; x.moveTo(0, y); x.bezierCurveTo(W / 3, y + 6, W * 2 / 3, y - 6, W, y); x.stroke(); } }), 1, 1);
  const marbleTex = (base, vein) => cnv(512, 512, (x, W, H) => { x.fillStyle = base; x.fillRect(0, 0, W, H); x.strokeStyle = vein; for (let i = 0; i < 14; i++) { x.lineWidth = .6 + rnd() * 1.6; x.beginPath(); let px = rnd() * W, py = 0; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (rnd() - .4) * 120; py += H / 6; x.lineTo(px, py); } x.stroke(); } });
  const tileTex = (c1, c2, n) => cnv(256, 256, (x, W, H) => { x.fillStyle = c1; x.fillRect(0, 0, W, H); x.strokeStyle = c2; x.lineWidth = 2; for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * W / n, 0); x.lineTo(i * W / n, H); x.stroke(); x.beginPath(); x.moveTo(0, i * H / n); x.lineTo(W, i * H / n); x.stroke(); } });
  const skyIn = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
  inScene.add(skyIn);
  const inLights = [new THREE.HemisphereLight(0xffffff, 0xd9ccb8, .85), new THREE.DirectionalLight(0xfff1dc, .7), new THREE.PointLight(0xffe2b8, .55, 14)];
  inLights[1].position.set(-4, 9, -12); inLights.forEach(l => inScene.add(l));
  const roomG = new THREE.Group(); inScene.add(roomG);
  const outG = new THREE.Group(); inScene.add(outG);
  (function buildOutside() {
    const g = add(outG, new THREE.PlaneGeometry(3000, 3000), S(0x8ea35e), 0, 0, 0); g.rotation.x = -Math.PI / 2;
    const c = add(outG, new THREE.PlaneGeometry(176, 104), new THREE.MeshStandardMaterial({ map: (() => { const t = paveTex.clone(); t.needsUpdate = true; return t; })(), roughness: .9 }), 0, .1, 60); c.rotation.x = -Math.PI / 2;
    add(outG, new THREE.BoxGeometry(110, .5, 3.5), waterM, 0, .4, 70);
    for (let i = 0; i < 40; i++) { const a = rnd() * TAU, r = 30 + rnd() * 140; add(outG, new THREE.SphereGeometry(2.5, 8, 6), S(rnd() < .2 ? 0xd9822b : 0x6f9a45), Math.cos(a) * r, 3, 60 + Math.sin(a) * r * .5); }
    [[-60, 20, 24, 60], [70, 10, 24, 66], [-150, -20, 30, 50], [160, -40, 30, 70], [0, -260, 40, 45]].forEach(b => add(outG, new THREE.BoxGeometry(b[2], b[3], b[2]), S(0xd6c7b0), b[0], b[3] / 2, b[1]));
  })();

  const kindOf = k => ({ r: 'living', kr: 'living', e: 'living', k: 'kitchen', n: 'bed', m: 'bed', d: 'bed', h: 'bath', w: 'bath', l: 'bath', b: 'balcony' })[k] || 'living';
  function buildRoom(key, area, floorNo) {
    clear(roomG);
    const kind = kindOf(key);
    const Hh = 3.0;
    let w = Math.sqrt(area * 1.35), d = area / w;
    w = Math.max(2.2, w); d = Math.max(2.0, d);
    const wallM = S(kind === 'bath' ? 0xffffff : 0xece6dc, .9);
    if (kind === 'bath') wallM.map = rep(marbleTex('#efece7', 'rgba(150,140,130,.35)'), 2, 1);
    const floorM = new THREE.MeshStandardMaterial({ roughness: .7 });
    if (kind === 'bath') floorM.map = rep(tileTex('#cdc6bb', '#b7afa3', 4), w / 1.2, d / 1.2);
    else if (kind === 'balcony') floorM.map = rep(tileTex('#d8d0c2', '#bdb3a4', 3), w / 1.2, d / 1.2);
    else { floorM.map = woodTex(); floorM.map.repeat.set(w / 3, d / 3); }
    const fl = add(roomG, new THREE.PlaneGeometry(w, d), floorM, 0, 0, 0); fl.rotation.x = -Math.PI / 2;
    const ce = add(roomG, new THREE.PlaneGeometry(w, d), S(0xf6f3ee, .95), 0, Hh, 0); ce.rotation.x = Math.PI / 2;
    // cove light frame
    const cove = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe6c0, emissiveIntensity: .8 });
    if (kind !== 'balcony') { add(roomG, new THREE.BoxGeometry(w - .6, .03, .06), cove, 0, Hh - .02, -d / 2 + .3); add(roomG, new THREE.BoxGeometry(w - .6, .03, .06), cove, 0, Hh - .02, d / 2 - .3); add(roomG, new THREE.BoxGeometry(.06, .03, d - .6), cove, -w / 2 + .3, Hh - .02, 0); add(roomG, new THREE.BoxGeometry(.06, .03, d - .6), cove, w / 2 - .3, Hh - .02, 0); }
    // walls: back, left, right solid; front with window
    const wall = (x, z, ww, ry) => { const m = add(roomG, new THREE.BoxGeometry(ww, Hh, .12), wallM, x, Hh / 2, z); m.rotation.y = ry; return m; };
    wall(0, d / 2 + .06, w + .24, 0); wall(-w / 2 - .06, 0, d, Math.PI / 2); wall(w / 2 + .06, 0, d, Math.PI / 2);
    const winW = kind === 'bath' ? Math.min(1.2, w * .4) : w * .72, sill = kind === 'bath' ? 1.6 : (kind === 'balcony' ? 0 : .12), top = kind === 'bath' ? 2.4 : 2.75;
    const z0 = -d / 2 - .06, side = (w - winW) / 2;
    if (kind === 'balcony') {
      add(roomG, new THREE.BoxGeometry(w, 1.1, .05), new THREE.MeshStandardMaterial({ color: 0xcfe3ee, transparent: true, opacity: .3, roughness: .05 }), 0, .55, z0);
      add(roomG, new THREE.BoxGeometry(w, .06, .1), S(0x3a3a3a), 0, 1.12, z0);
      add(roomG, new THREE.BoxGeometry(w + .24, .5, .3), S(0xe2d5c0), 0, Hh - .25, z0);
    } else {
      add(roomG, new THREE.BoxGeometry(side, Hh, .12), wallM, -w / 2 + side / 2, Hh / 2, z0);
      add(roomG, new THREE.BoxGeometry(side, Hh, .12), wallM, w / 2 - side / 2, Hh / 2, z0);
      add(roomG, new THREE.BoxGeometry(winW, Hh - top, .12), wallM, 0, top + (Hh - top) / 2, z0);
      if (sill > 0) add(roomG, new THREE.BoxGeometry(winW, sill, .12), wallM, 0, sill / 2, z0);
      add(roomG, new THREE.BoxGeometry(winW, top - sill, .02), new THREE.MeshStandardMaterial({ color: 0xbcd6e8, transparent: true, opacity: .16, roughness: .05, metalness: .2 }), 0, sill + (top - sill) / 2, z0);
      const fr = S(0x2e2e30, .5);
      add(roomG, new THREE.BoxGeometry(winW, .06, .1), fr, 0, top, z0); add(roomG, new THREE.BoxGeometry(winW, .06, .1), fr, 0, sill + .03, z0);
      for (let i = 0; i <= 3; i++) add(roomG, new THREE.BoxGeometry(.05, top - sill, .1), fr, -winW / 2 + i * winW / 3, sill + (top - sill) / 2, z0);
      if (kind !== 'bath') {
        const cur = new THREE.MeshStandardMaterial({ color: 0xf4f0e8, transparent: true, opacity: .8, roughness: 1, side: THREE.DoubleSide });
        for (let i = 0; i < 7; i++) { add(roomG, new THREE.BoxGeometry(.1, top - .05, .14), cur, -winW / 2 - .15 + (i % 2) * .08 + Math.floor(i / 2) * .02, (top - .05) / 2, z0 + .25 + (i % 2) * .06); add(roomG, new THREE.BoxGeometry(.1, top - .05, .14), cur, winW / 2 + .15 - (i % 2) * .08 - Math.floor(i / 2) * .02, (top - .05) / 2, z0 + .25 + (i % 2) * .06); }
      }
    }
    // wall panel mouldings on the right wall
    if (kind === 'living' || kind === 'bed') {
      const mo = S(0xf3eee6, .8), n = Math.max(1, Math.floor(d / 1.6));
      for (let i = 0; i < n; i++) { const zc = -d / 2 + (i + .5) * d / n, pw = d / n - .4; [[.6, .03, pw], [2.3, .03, pw]].forEach(([y]) => add(roomG, new THREE.BoxGeometry(.03, .03, pw), mo, w / 2 - .01, y, zc)); add(roomG, new THREE.BoxGeometry(.03, 1.7, .03), mo, w / 2 - .01, 1.45, zc - pw / 2); add(roomG, new THREE.BoxGeometry(.03, 1.7, .03), mo, w / 2 - .01, 1.45, zc + pw / 2); }
    }
    const plant = (x, z, s) => { add(roomG, new THREE.CylinderGeometry(.22 * s, .17 * s, .45 * s, 12), S(0xe9e4dc, .6), x, .22 * s, z); for (let i = 0; i < 4; i++) add(roomG, new THREE.SphereGeometry(.28 * s, 8, 6), S(0x5f8a46), x + (rnd() - .5) * .3 * s, (.6 + i * .25) * s, z + (rnd() - .5) * .3 * s); };
    const pendant = (x, z, n) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, px = x + Math.cos(a) * .35, pz = z + Math.sin(a) * .35, h = 2.15 + (i % 3) * .12; add(roomG, new THREE.CylinderGeometry(.006, .006, Hh - h, 4), S(0x222222), px, (Hh + h) / 2, pz); add(roomG, new THREE.SphereGeometry(.14, 14, 10), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2dc, emissiveIntensity: .9 }), px, h, pz); } };
    const marble = new THREE.MeshStandardMaterial({ map: marbleTex('#f4f2ee', 'rgba(160,150,140,.4)'), roughness: .3 });
    if (kind === 'living' || kind === 'kitchen') {
      const kitchen = key === 'kr' || key === 'k';
      // TV wall on left
      const tvz = kitchen && key === 'k' ? -d / 4 : 0;
      add(roomG, new THREE.BoxGeometry(.05, 2.4, Math.min(3.4, d * .6)), new THREE.MeshStandardMaterial({ map: marbleTex('#d9d4cc', 'rgba(120,110,100,.35)'), roughness: .35 }), -w / 2 + .03, 1.3, tvz);
      if (key !== 'k') {
        add(roomG, new THREE.BoxGeometry(.45, .4, Math.min(2.4, d * .5)), S(0x3a342f, .5), -w / 2 + .26, .25, tvz);
        add(roomG, new THREE.BoxGeometry(.05, .85, 1.5), S(0x111111, .3, .2), -w / 2 + .1, 1.45, tvz);
        // sofa facing TV
        const sx = Math.min(w / 2 - .6, -w / 2 + 3.4), sl = Math.min(2.8, d * .6), sofa = S(0xebe6dd, .95);
        add(roomG, new THREE.BoxGeometry(.95, .42, sl), sofa, sx, .21, tvz); add(roomG, new THREE.BoxGeometry(.25, .8, sl), sofa, sx + .45, .4, tvz);
        add(roomG, new THREE.BoxGeometry(1.7, .42, .95), sofa, sx - .4, .21, tvz + sl / 2 - .05);
        for (let i = 0; i < 3; i++) add(roomG, new THREE.BoxGeometry(.18, .4, .5), S(i % 2 ? 0xcfc4b4 : 0xf6f2ea, 1), sx + .28, .62, tvz - sl / 3 + i * sl / 3);
        add(roomG, new THREE.PlaneGeometry(2.4, 2.2), S(0xd6ccbc, 1), (sx - w / 2) / 2 + .2, .012, tvz).rotation.x = -Math.PI / 2;
        add(roomG, new THREE.CylinderGeometry(.45, .45, .06, 28), marble, (sx - w / 2) / 2 + .3, .4, tvz); add(roomG, new THREE.CylinderGeometry(.3, .35, .36, 20), S(0x6f665d, .4), (sx - w / 2) / 2 + .3, .19, tvz);
        pendant((sx - w / 2) / 2 + .3, tvz, 6);
      }
      if (kitchen) {
        const kl = Math.min(w - .4, 4.2), kz = d / 2 - .32, cab = S(0xb9ada0, .55), dark = S(0x3b3631, .4);
        add(roomG, new THREE.BoxGeometry(kl, .88, .6), cab, w / 2 - kl / 2 - .2, .44, kz);
        add(roomG, new THREE.BoxGeometry(kl, .04, .62), marble, w / 2 - kl / 2 - .2, .9, kz);
        add(roomG, new THREE.BoxGeometry(kl, .7, .35), cab, w / 2 - kl / 2 - .2, 2.2, d / 2 - .19);
        add(roomG, new THREE.BoxGeometry(kl, .6, .02), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: .2 }), w / 2 - kl / 2 - .2, 1.25, d / 2 - .01);
        if (w - kl - 1.9 > 0) {
          add(roomG, new THREE.BoxGeometry(.65, 2.4, .62), dark, w / 2 - kl - .55, 1.2, kz);
          add(roomG, new THREE.BoxGeometry(.5, .45, .02), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff9a40, emissiveIntensity: .35 }), w / 2 - kl - .55, 1.3, kz - .32);
          add(roomG, new THREE.BoxGeometry(.9, 2.1, .65), S(0x9fa3a6, .3, .7), w / 2 - kl - 1.35, 1.05, kz);
        } else add(roomG, new THREE.BoxGeometry(.5, .45, .02), new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff9a40, emissiveIntensity: .35 }), w / 2 - kl / 2 - .2, .5, kz - .31);
        // dining
        const dx = key === 'k' ? 0 : w * .25 + .2, dz = key === 'k' ? d / 2 - 1.9 : -d / 2 + 1.4;
        if (d > 3.6) { add(roomG, new THREE.BoxGeometry(1.5, .05, .85), S(0x8a6a50, .5), dx, .75, dz); add(roomG, new THREE.BoxGeometry(.08, .72, .08), S(0x2a2a2a), dx, .37, dz); for (let i = 0; i < 4; i++) { const cx = dx + (i % 2 ? .45 : -.45), cz = dz + (i < 2 ? -.65 : .65); add(roomG, new THREE.BoxGeometry(.45, .06, .45), S(0x9a948c), cx, .46, cz); add(roomG, new THREE.BoxGeometry(.45, .45, .05), S(0x9a948c), cx, .7, cz + (i < 2 ? -.2 : .2)); } pendant(dx, dz, 3); }
      } else if (d > 4) {
        const dz = -d / 2 + 1.4, dx = w * .25 + .2; add(roomG, new THREE.BoxGeometry(1.8, .05, .9), marble, dx, .75, dz); add(roomG, new THREE.CylinderGeometry(.12, .2, .72, 12), S(0x2a2a2a), dx, .37, dz);
        for (let i = 0; i < 4; i++) { const cx = dx + (i % 2 ? .5 : -.5), cz = dz + (i < 2 ? -.7 : .7); add(roomG, new THREE.BoxGeometry(.45, .06, .45), S(0xa8a29a), cx, .46, cz); add(roomG, new THREE.BoxGeometry(.45, .45, .05), S(0xa8a29a), cx, .7, cz + (i < 2 ? -.2 : .2)); }
        pendant(dx, dz, 5);
      }
      plant(-w / 2 + .45, -d / 2 + .6, 1.2); plant(w / 2 - .45, -d / 2 + .6, 1);
      look.yaw = 0;
    } else if (kind === 'bed') {
      const bw = Math.min(1.8, w - 1.4), bz = d / 2 - 1.1, fab = S(0xd9d1c4, 1);
      add(roomG, new THREE.BoxGeometry(bw + .5, 1.3, .12), S(0xcbbfae, 1), 0, .95, d / 2 - .07);
      add(roomG, new THREE.BoxGeometry(bw, .35, 2.1), fab, 0, .18, bz); add(roomG, new THREE.BoxGeometry(bw - .06, .2, 2.0), S(0xf7f5f1, 1), 0, .45, bz);
      add(roomG, new THREE.BoxGeometry(bw - .02, .06, 1.3), S(0xb9ae9f, 1), 0, .58, bz - .35);
      for (let i = 0; i < 2; i++) add(roomG, new THREE.BoxGeometry(bw / 2 - .1, .22, .45), S(0xffffff, 1), (i ? 1 : -1) * bw / 4, .66, d / 2 - .45);
      [-1, 1].forEach(s => { add(roomG, new THREE.BoxGeometry(.5, .5, .42), S(0x6f5a48, .6), s * (bw / 2 + .4), .25, d / 2 - .3); add(roomG, new THREE.SphereGeometry(.12, 12, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe0b0, emissiveIntensity: .9 }), s * (bw / 2 + .4), 1.6, d / 2 - .35); add(roomG, new THREE.CylinderGeometry(.005, .005, 1.4, 4), S(0x222222), s * (bw / 2 + .4), 2.3, d / 2 - .35); });
      add(roomG, new THREE.PlaneGeometry(bw + 1.2, 1.4), S(0xbfb4a4, 1), 0, .012, bz - 1.25).rotation.x = -Math.PI / 2;
      if (w > 3.2) { const ww = Math.min(d - 1, 3); add(roomG, new THREE.BoxGeometry(.6, 2.6, ww), S(0xdcd4c8, .7), w / 2 - .31, 1.3, -d / 2 + ww / 2 + .5); for (let i = 1; i < 4; i++) add(roomG, new THREE.BoxGeometry(.02, 2.4, .02), S(0x8a7a68), w / 2 - .62, 1.3, -d / 2 + .5 + i * ww / 4); }
      add(roomG, new THREE.BoxGeometry(bw * .8, .42, .4), S(0xa89c8c, 1), 0, .21, bz - 1.25);
      plant(-w / 2 + .45, -d / 2 + .5, 1);
      look.yaw = Math.PI;
    } else if (kind === 'bath') {
      const vw = Math.min(1.6, d - .8);
      add(roomG, new THREE.BoxGeometry(.55, .5, vw), S(0x7a5c45, .5), -w / 2 + .3, .6, -d / 4);
      add(roomG, new THREE.BoxGeometry(.58, .04, vw + .02), marble, -w / 2 + .3, .87, -d / 4);
      add(roomG, new THREE.BoxGeometry(.38, .08, .5), S(0xffffff, .2), -w / 2 + .32, .9, -d / 4);
      add(roomG, new THREE.BoxGeometry(.02, 1, vw), new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: .05, metalness: .9 }), -w / 2 + .02, 1.6, -d / 4);
      add(roomG, new THREE.BoxGeometry(.03, 1.04, .04), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe9c8, emissiveIntensity: .8 }), -w / 2 + .03, 1.6, -d / 4 + vw / 2 + .03);
      if (key === 'l') { add(roomG, new THREE.BoxGeometry(.6, .85, .6), S(0xf4f4f4, .3), w / 2 - .35, .43, d / 2 - .4); add(roomG, new THREE.CylinderGeometry(.2, .2, .02, 24), S(0x333333, .2), w / 2 - .35, .5, d / 2 - .09).rotation.x = Math.PI / 2; }
      else {
        add(roomG, new THREE.BoxGeometry(.38, .4, .55), S(0xffffff, .2), w / 2 - .3, .2, 0); add(roomG, new THREE.BoxGeometry(.4, .5, .18), S(0xffffff, .2), w / 2 - .1, .55, 0);
        if (key === 'h') { add(roomG, new THREE.BoxGeometry(.02, 2.1, Math.min(1.2, w - .6)), new THREE.MeshStandardMaterial({ color: 0xdff0f5, transparent: true, opacity: .22, roughness: .05 }), 0, 1.05, d / 2 - .95); add(roomG, new THREE.CylinderGeometry(.12, .12, .02, 20), S(0x999999, .2, .8), w / 4, 2.2, d / 2 - .4); }
      }
      look.yaw = Math.PI / 2;
    } else if (kind === 'balcony') {
      add(roomG, new THREE.CylinderGeometry(.35, .35, .04, 24), S(0x6b5a4a, .5), 0, .7, -d / 4); add(roomG, new THREE.CylinderGeometry(.04, .04, .7, 8), S(0x222222), 0, .35, -d / 4);
      [-1, 1].forEach(s => { add(roomG, new THREE.BoxGeometry(.5, .08, .5), S(0xd8cfc2, 1), s * .7, .42, -d / 4); add(roomG, new THREE.BoxGeometry(.5, .45, .08), S(0xd8cfc2, 1), s * .7, .65, -d / 4 + .22); });
      plant(-w / 2 + .4, -d / 2 + .5, 1.3); plant(w / 2 - .4, -d / 2 + .5, 1.1); plant(w / 2 - .4, d / 2 - .5, .9);
      add(roomG, new THREE.BoxGeometry(Math.min(2.4, w * .6), 2.4, .03), new THREE.MeshStandardMaterial({ color: 0xbcd6e8, transparent: true, opacity: .35, roughness: .05 }), 0, 1.2, d / 2 - .01);
      look.yaw = 0;
    }
    inLights[2].position.set(0, Hh - .3, 0);
    outG.position.set(0, -(BASE + (floorNo - 1) * FH) - 1, -d / 2 - 100);
    inCam.position.set(kind === 'bed' ? w * .15 : 0, 1.6, kind === 'bed' ? -d / 2 + 1.0 : (kind === 'balcony' ? d / 2 - .6 : d * .22));
    look.pitch = -.05; look.fov = w < 3 ? 80 : 72; lookGoal = null;
    return { w, d, kind };
  }
  function goIn(i) {
    const u = state.u; if (!u) return;
    const plan = PLAN[u[7]]; const r = plan[2][i]; if (!r) return;
    state.lv = 'in'; state.r = i;
    const info = buildRoom(r[0], r[1], state.f || 1);
    setTags([]);
    if (!wrap.classList.contains('full')) toggleFull(true);
    panel.innerHTML = '<h3>360° · ' + ROOM[r[0]] + ' · ' + r[1].toFixed(2) + ' م²</h3><p>بە پەنجە بیسوڕێنە بۆ بینینی هەموو لایەکی ژوورەکە؛ بە دوو پەنجە نزیک و دووری بکەرەوە.</p><p class="small">نموونەی دیزاینی ناوەوە بە شێوازی کاتالۆگ (Modern Life Style). قەبارەی ژوورەکە بەپێی ڕووبەری نەخشەیە (' + info.w.toFixed(1) + ' × ' + info.d.toFixed(1) + ' م)؛ کەلوپەلەکان نموونەیین.</p><div class="btns">' +
      plan[2].map((x, j) => '<button type="button" data-in="' + j + '" class="' + (j === i ? 'on' : '') + '">' + ROOM[x[0]] + '</button>').join('') + '</div><div class="btns"><button type="button" id="inBack">گەڕانەوە بۆ نەخشەی شوقەکە</button></div>';
    panel.querySelectorAll('[data-in]').forEach(b => b.onclick = () => goIn(+b.dataset.in));
    document.getElementById('inBack').onclick = () => goApt(state.u, state.r);
    setCrumb();
  }

  /* ================= day / night ================= */
  let night = false;
  dnBtn.addEventListener('click', () => {
    night = !night;
    scene.background = night ? nightC : skyTex; scene.fog.color.set(night ? 0x0f1624 : 0xdfe6ea);
    hemi.intensity = night ? .22 : .8; sun.intensity = night ? .1 : 1.0;
    towerMats.forEach(m => { m.map = night ? m.userData.night : m.userData.day; m.emissiveIntensity = night ? 1 : 0; m.needsUpdate = true; });
    podium.forEach(p => { const ms = Array.isArray(p.material) ? p.material : [p.material]; ms.forEach(m => { if (m.userData && m.userData.night) { m.map = night ? m.userData.night : m.userData.day; m.emissive = m.emissive || new THREE.Color(); m.emissive.set(night ? 0xffffff : 0x000000); m.emissiveMap = night ? m.map : null; m.emissiveIntensity = night ? .6 : 0; m.needsUpdate = true; } }); });
    dnBtn.textContent = night ? 'ڕۆژ' : 'شەو';
  });

  /* ================= full screen ================= */
  function toggleFull(on) {
    const f = on === undefined ? !wrap.classList.contains('full') : on;
    wrap.classList.toggle('full', f); document.body.style.overflow = f ? 'hidden' : '';
    fullBtn.textContent = f ? 'داخستن' : 'پڕ بە شاشە';
  }
  fullBtn.addEventListener('click', () => toggleFull());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wrap.classList.contains('full')) toggleFull(false); });

  /* ================= controls ================= */
  const cvs = ren.domElement, pts = new Map();
  let start = null, moved = 0, lastPinch = 0, idle = 0;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  cvs.addEventListener('pointerdown', e => {
    cvs.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) { start = { t: performance.now() }; moved = 0; }
    if (pts.size === 2) { const [a, b] = [...pts.values()]; lastPinch = Math.hypot(a.x - b.x, a.y - b.y); }
    idle = performance.now();
  });
  cvs.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy); idle = performance.now();
    if (state.lv === 'in') {
      if (pts.size === 1) { lookGoal = null; look.yaw += dx * .005; look.pitch = Math.max(-1.2, Math.min(1.2, look.pitch + dy * .004)); }
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y); if (lastPinch) look.fov = Math.max(35, Math.min(90, look.fov * lastPinch / dd)); lastPinch = dd; moved += 20; }
      return;
    }
    if (pts.size === 1) { goal = null; cv.az -= dx * .006; cv.po = Math.min(1.45, Math.max(.12, cv.po - dy * .005)); }
    else if (pts.size === 2) { const [a, b] = [...pts.values()]; const dd = Math.hypot(a.x - b.x, a.y - b.y); if (lastPinch) { goal = null; cv.di = Math.min(lim[1], Math.max(lim[0], cv.di * lastPinch / dd)); } lastPinch = dd; moved += 20; }
  });
  const up = e => {
    const was = pts.has(e.pointerId); pts.delete(e.pointerId);
    if (pts.size < 2) lastPinch = 0;
    if (was && e.type === 'pointerup' && start && pts.size === 0 && moved < 10 && performance.now() - start.t < 600) tap(e);
  };
  cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up);
  cvs.addEventListener('wheel', e => {
    if (!wrap.classList.contains('full') && !e.ctrlKey) return; e.preventDefault();
    if (state.lv === 'in') { look.fov = Math.max(35, Math.min(90, look.fov * (1 + e.deltaY * .001))); return; }
    goal = null; cv.di = Math.min(lim[1], Math.max(lim[0], cv.di * (1 + e.deltaY * .001)));
  }, { passive: false });
  function tap(e) {
    if (state.lv === 'in') return;
    const r = cvs.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(pick, false)[0]; if (!hit) return;
    const o = hit.object;
    if ((state.lv === 'site' || state.lv === 'am') && o.userData.tw) goTower(o.userData.tw);
    else if ((state.lv === 'site' || state.lv === 'am') && o.userData.am) goAm(o.userData.am);
    else if (state.lv === 'tower' && o.userData.tw) {
      if (o.userData.tw !== state.t) { goTower(o.userData.tw); return; }
      const t = TW[state.t]; if (!t.plate) return;
      pickFloor(Math.min(t.f, Math.max(1, Math.ceil((hit.point.y - BASE) / FH))));
    } else if (state.lv === 'floor' && o.userData.unit) goApt(o.userData.unit);
  }

  /* ================= loop ================= */
  const ro = new ResizeObserver(() => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); inCam.aspect = w / h; inCam.updateProjectionMatrix(); });
  ro.observe(box);
  let vis = true; const io = new IntersectionObserver(es => { vis = es[0].isIntersecting; }); io.observe(box);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const keys = ['tx', 'ty', 'tz', 'az', 'po', 'di'];
  function loop(t) {
    requestAnimationFrame(loop);
    if (!vis && !wrap.classList.contains('full')) return;
    if (state.lv === 'in') {
      if (!pts.size && !still && t - idle > 3000) look.yaw += .0012;
      inCam.rotation.set(look.pitch, look.yaw, 0);
      if (Math.abs(inCam.fov - look.fov) > .01) { inCam.fov = look.fov; inCam.updateProjectionMatrix(); }
      ren.render(inScene, inCam); return;
    }
    if (goal) {
      let done = true;
      keys.forEach(k => { const d = goal[k] - cv[k]; cv[k] += d * (still ? 1 : .1); if (Math.abs(d) > .01) done = false; });
      if (done) goal = null;
    } else if (state.lv === 'site' && !pts.size && !still && t - idle > 2500) cv.az += .0018;
    place(); ren.render(scene, cam); drawTags(cam);
  }
  goSite(); if (goal) cv.di = goal.di; requestAnimationFrame(loop);
})();
