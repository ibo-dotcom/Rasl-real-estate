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
    A: { x: -38, z: 24, rot: 0, az: -1.15, w: 30, d: 22, f: 19, end: 'x-', sty: ['none', 'end', 'sideAB', 'sideAB~'], plate: 'A', photo: 'hero.jpg', info: 'نەخشەی نهۆمی بلۆکی A: 10 شوقە لە هەر نهۆمێکدا — ' + L('2+1') + ' (169 م²)، ' + L('3+1') + ' (212 م²)، ' + L('4+1') + ' (227 م²).', price: 'نرخ: ' + money(128440) + ' تا ' + money(170250) },
    B: { x: 38, z: 24, rot: 0, az: 1.15, w: 30, d: 22, f: 19, end: 'x+', sty: ['end', 'none', 'sideAB~', 'sideAB'], photo: 'hero.jpg', info: 'تاوەری B لە پاڵ تاوەری A دایە، هەردووکیان یەک باڵەخانەن بەرەو شەقامی سەرەکی. نەخشەی نهۆم و نرخی لە کاتالۆگدا نییە.', price: '' },
    C: { x: -82, z: 20, rot: 0, az: -.45, w: 28, d: 30, f: 19, end: 'z+', sty: ['sideW', 'sideW~', 'end', 'none'], plate: 'C', photo: 'gallery/g1.jpg', info: 'باڵی C: 8 شوقە لە هەر نهۆمێکدا — ' + L('1+1') + ' (104 م²)، ' + L('2+1') + ' (167 و 180 م²).', price: 'نرخ: ' + money(78520) + ' تا ' + money(136800) },
    D: { x: -82, z: -56, rot: 0, az: -2.5, w: 28, d: 30, f: 19, end: 'z-', sty: ['sideW~', 'sideW', 'none', 'end'], plate: 'D', photo: 'gallery/g2.jpg', info: 'باڵی D: 7 شوقە لە هەر نهۆمێکدا — ' + L('1+1') + ' (104 م²)، ' + L('2+1') + ' (167 و 180 م²)، ' + L('3+1') + ' (207 م²).', price: 'نرخی شوقەکانی D لە لیستی نرخدا نییە.' },
    E: { x: 82, z: 20, rot: 0, az: .45, w: 28, d: 30, f: 19, end: 'z+', sty: ['sideW', 'sideW~', 'end', 'none'], photo: 'hero.jpg', info: 'نەخشەی نهۆم و نرخی تاوەری E لە کاتالۆگدا نییە.', price: '' },
    F: { x: 82, z: -56, rot: 0, az: 2.5, w: 28, d: 30, f: 19, end: 'z-', sty: ['sideW~', 'sideW', 'none', 'end'], photo: 'hero.jpg', info: 'تاوەری F لە کۆتایی باڵی E–F دایە، لکاوە بە تاوەری E. نەخشەی نهۆم و نرخی لە کاتالۆگدا نییە.', price: '' }
  };
  const AM = {
    garden: { t: 'باخچەی ناوەڕاست', d: 'باخچەی پلەپلە بە کەناڵی ئاو، ڕێگای پیاسە، کورسی و دار لە نێوان تاوەرەکاندا.', img: 'gallery/g3.jpg', p: [0, 0, -30] },
    padel: { t: 'یاریگای وەرزشی (پادڵ)', d: 'یاریگایەکی پادڵ بە دیواری شووشە لە ناو باخچەکەدا.', img: 'gallery/g4.jpg', p: [12, 0, -62] },
    shops: { t: 'دوکان و چێشتخانە', d: 'نهۆمی خوارەوەی پڕۆژەکە بۆ دوکان، چێشتخانە و کافێیە، ڕووەو باخچە و شەقام.', img: 'gallery/g3.jpg', p: [0, 3, 37] },
    entrance: { t: 'دەروازەی سەرەکی', d: 'دەروازەی سەرەکی بە ناوی Vana Towers، بە باخچە و دار خورما لە بەردەمیدا.', img: 'lobby.jpg', p: [60.5, 5, 30] },
    roof: { t: 'باخچەی سەربان', d: 'گوڵ و دار خورما لەسەر سەربانی تاوەرەکان.', img: 'gallery/g2.jpg', p: [-82, 72, 20] }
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

  const hemi = new THREE.HemisphereLight(0xf1e9de, 0x8a7a64, 0.68); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffe0bc, 1.36);
  sun.position.set(-230, 135, 190); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, far: 900 });
  sun.shadow.camera.updateProjectionMatrix(); scene.add(sun);
  const skyTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#7d9fc4'); g.addColorStop(.45, '#b3c6d6'); g.addColorStop(.8, '#e6dac6'); g.addColorStop(1, '#f4d6aa'); x.fillStyle = g; x.fillRect(0, 0, 4, 256); return new THREE.CanvasTexture(c); })();
  const nightC = new THREE.Color(0x0f1624), bgSoft = new THREE.Color(0xe9e2d6);
  scene.background = skyTex; scene.fog = new THREE.Fog(0xe7dcc8, 320, 1000);

  const S = (c, r, m) => new THREE.MeshStandardMaterial({ color: c, roughness: r === undefined ? .85 : r, metalness: m || 0 });
  const add = (g, geo, mat, x, y, z, sh) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); if (sh) { o.castShadow = true; o.receiveShadow = true; } g.add(o); return o; };
  const cnv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); return t; };
  const rep = (t, a, b) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(a, b); return t; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const siteG = new THREE.Group(), floorG = new THREE.Group(), aptG = new THREE.Group();
  scene.add(siteG, floorG, aptG);
  const ground = add(scene, new THREE.PlaneGeometry(2000, 2000), S(0x7b8552, .95), 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;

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

  /* ================= facades, after the physical scale model ================= */
  // T = cream tile panel, clad in bronze with corner balconies on the top floors; R = central spine of wooden slats with stacked balconies;
  // F = thick cream frame around a bronze grid of recessed balconies; D = dark glass strip with a cream line at every floor; p = cream pilaster
  const STY = {
    end: [['T', 9.5], ['p', 1.1], ['R', 7], ['p', 1.1], ['T', 9.5]],
    bay: [['p', .9], ['F', 11], ['D', 5.5], ['F', 11], ['p', .9]],
    sideAB: [['F', 16], ['D', 14]],
    sideW: [['K', 3.5], ['F', 12], ['D', 14.5]],
    mid: [['D', 10], ['p', 1.2], ['G', 23.6], ['p', 1.2], ['D', 10]],
    none: [['D', 10]]
  };
  const TOPN = 6;
  const layout = (sty, w) => {
    if (sty.endsWith('~')) return layout(sty.slice(0, -1), w).map(([t, x0, ww]) => [t, w - x0 - ww, ww]).reverse();
    const seq = STY[sty], sum = seq.reduce((a, q) => a + q[1], 0), n = Math.max(1, Math.round(w / sum)), k = w / (n * sum), out = [];
    let x = 0; for (let r = 0; r < n; r++) seq.forEach(q => { out.push([q[0], x, q[1] * k]); x += q[1] * k; });
    return out;
  };
  const PAL = {
    day: { cr: '#eee9e0', tile: 'rgba(140,125,105,.30)', br: '#8a6c50', brD: '#6a4e37', brL: '#a08061', g0: '#2a303b', g1: '#12151b', rec: '#f4f0e8', rail: 'rgba(214,232,240,.5)', lit: 0 },
    night: { cr: '#3d3933', tile: 'rgba(0,0,0,.25)', br: '#3b2a1c', brD: '#2a1d13', brL: '#4b3725', g0: '#151b25', g1: '#0a0d12', rec: '#2d2a25', rail: 'rgba(110,130,150,.3)', lit: .55 }
  };
  const win = (x, X, Y, WW, HH, P) => {
    const lit = rnd() < P.lit, g = x.createLinearGradient(X, Y, X + WW * .4, Y + HH);
    if (lit) { g.addColorStop(0, P.lit > .3 ? '#ffd796' : '#8e806c'); g.addColorStop(1, P.lit > .3 ? '#d9954a' : '#4d463d'); } else { g.addColorStop(0, P.g0); g.addColorStop(1, P.g1); }
    x.fillStyle = g; x.fillRect(X, Y, WW, HH);
  };
  const facadeTex = (sty, w, f, night) => cnv(512, 1024, (x, W, H) => {
    const P = night ? PAL.night : PAL.day, py = H / (BASE + f * FH), px = W / w, hh = FH * py;
    const fy = k => H - (BASE + (k + 1) * FH) * py; // top edge of floor k (0 = the first floor above the shops)
    x.fillStyle = P.cr; x.fillRect(0, 0, W, H);
    layout(sty, w).forEach(([t, x0, ww]) => {
      const X = x0 * px, WW = ww * px, top = fy(f - 1), tall = f * hh;
      if (t === 'p') {
        x.fillStyle = P.cr; x.fillRect(X, top, WW, tall);
        x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(X, top, 1.5, tall); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(X + WW - 1.5, top, 1.5, tall);
      } else if (t === 'T') {
        const outerL = x0 < w / 2, lowTop = fy(f - TOPN - 1), lowH = (f - TOPN) * hh;
        // lower floors: plain cream tiles
        x.fillStyle = P.cr; x.fillRect(X, lowTop, WW, lowH);
        x.fillStyle = P.tile; for (let xx = X + 1.2 * px; xx < X + WW - 1; xx += 1.2 * px) x.fillRect(xx, lowTop, 1, lowH);
        for (let yy = lowTop; yy < lowTop + lowH; yy += hh / 3) x.fillRect(X, yy, WW, 1);
        // top floors: bronze cladding with a tall corner window and balcony lines
        const upTop = fy(f - 1), upH = TOPN * hh;
        x.fillStyle = P.br; x.fillRect(X, upTop, WW, upH);
        x.fillStyle = 'rgba(60,40,20,.25)'; for (let xx = X + 1.5 * px; xx < X + WW; xx += 1.5 * px) x.fillRect(xx, upTop, 1, upH);
        for (let k = f - TOPN; k < f; k++) {
          const y = fy(k), wx = outerL ? X + WW * .05 : X + WW * .67;
          win(x, wx, y + hh * .06, WW * .28, hh * .88, P);
          win(x, outerL ? X + WW * .55 : X + WW * .17, y + hh * .2, WW * .14, hh * .6, P);
          x.fillStyle = 'rgba(40,25,12,.35)'; x.fillRect(X, y + hh - 2, WW, 2);
        }
        x.fillStyle = P.brD; x.fillRect(X, lowTop - 4, WW, 5);
      } else if (t === 'R') {
        x.fillStyle = P.brD; x.fillRect(X, top, WW, tall);
        x.fillStyle = P.brL; for (let xx = X + 1; xx < X + WW; xx += 4) x.fillRect(xx, top, 1.6, tall);
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          win(x, X + WW * .08, y + hh * .1, WW * .26, hh * .78, P); win(x, X + WW * .66, y + hh * .1, WW * .26, hh * .78, P);
          x.fillStyle = P.rail; x.fillRect(X + 2, y + hh * .55, WW - 4, hh * .33);
          x.fillStyle = P.br; x.fillRect(X, y + hh - 5, WW, 5);
        }
      } else if (t === 'F') {
        const bw = Math.max(6, WW * .1), ix = X + bw, iw = WW - 2 * bw, col = iw / 3, mw = Math.max(3, iw * .05);
        x.fillStyle = P.cr; x.fillRect(X, top - 2, WW, tall + 2);
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          x.fillStyle = P.rec; x.fillRect(ix, y, iw, hh);
          for (let c = 0; c < 3; c++) {
            const cx = ix + c * col;
            win(x, cx + mw, y + hh * .1, col - 2 * mw, hh * .62, P);
            x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(cx + mw, y + hh * .1, col - 2 * mw, 3);
            x.fillStyle = P.rail; x.fillRect(cx + mw, y + hh * .54, col - 2 * mw, hh * .3);
          }
          x.fillStyle = P.br; x.fillRect(ix, y + hh * .86, iw, hh * .14);
          x.fillStyle = 'rgba(255,240,220,.25)'; x.fillRect(ix, y + hh * .86, iw, 1.2);
          x.fillStyle = P.br; for (let c = 0; c <= 3; c++) x.fillRect(ix + c * col - mw / 2, y, mw, hh);
          x.fillStyle = 'rgba(50,30,15,.35)'; for (let c = 0; c <= 3; c++) x.fillRect(ix + c * col - .6, y, 1.2, hh);
        }
        x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(X + WW - bw, top, 1.5, tall); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X + bw - 1.5, top, 1.5, tall);
      } else if (t === 'G') {
        const nc = Math.max(3, Math.round(ww / 4.2)), col = WW / nc, mw = Math.max(3, col * .1);
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          x.fillStyle = P.rec; x.fillRect(X, y, WW, hh);
          for (let c = 0; c < nc; c++) { const cx = X + c * col; win(x, cx + mw, y + hh * .1, col - 2 * mw, hh * .62, P); x.fillStyle = P.rail; x.fillRect(cx + mw, y + hh * .54, col - 2 * mw, hh * .3); }
          x.fillStyle = P.br; x.fillRect(X, y + hh * .86, WW, hh * .14); for (let c = 0; c <= nc; c++) x.fillRect(X + c * col - mw / 2, y, mw, hh);
          x.fillStyle = 'rgba(50,30,15,.35)'; for (let c = 0; c <= nc; c++) x.fillRect(X + c * col - .6, y, 1.2, hh);
          x.fillStyle = 'rgba(255,240,220,.22)'; x.fillRect(X, y + hh * .86, WW, 1.2);
        }
      } else if (t === 'K') {
        const lowTop = fy(f - TOPN - 1), lowH = (f - TOPN) * hh, g = x.createLinearGradient(X, lowTop, X + WW, lowTop + lowH);
        g.addColorStop(0, night ? '#18202c' : '#2c3442'); g.addColorStop(1, P.g1); x.fillStyle = g; x.fillRect(X, lowTop, WW, lowH);
        for (let k = 0; k < f - TOPN; k++) { const y = fy(k); if (night && rnd() < P.lit * .8) { x.fillStyle = 'rgba(250,196,120,.65)'; x.fillRect(X + 2, y + 2, WW - 4, hh - 5); } x.fillStyle = P.cr; x.fillRect(X, y + hh - 2, WW, 2); }
        x.fillStyle = P.br; x.fillRect(X, fy(f - 1), WW, TOPN * hh);
        for (let k = f - TOPN; k < f; k++) { const y = fy(k); win(x, X + WW * .15, y + hh * .08, WW * .7, hh * .84, P); x.fillStyle = 'rgba(40,25,12,.35)'; x.fillRect(X, y + hh - 2, WW, 2); }
        x.fillStyle = P.brD; x.fillRect(X, lowTop - 4, WW, 5);
      } else if (t === 'D') {
        const g = x.createLinearGradient(X, top, X + WW, top + tall);
        g.addColorStop(0, night ? '#18202c' : '#2c3442'); g.addColorStop(.5, P.g0); g.addColorStop(1, P.g1);
        x.fillStyle = g; x.fillRect(X, top, WW, tall);
        if (!night) for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(200,215,230,' + (.04 + rnd() * .06) + ')'; x.beginPath(); const yy = top + rnd() * tall; x.moveTo(X, yy); x.lineTo(X + WW, yy - WW * .8); x.lineTo(X + WW, yy - WW * .8 + 14); x.lineTo(X, yy + 14); x.fill(); }
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          if (night && rnd() < P.lit * .8) { x.fillStyle = 'rgba(250,196,120,.65)'; x.fillRect(X + 3, y + 2, WW - 6, hh - 5); }
          x.fillStyle = P.cr; x.fillRect(X, y + hh - 2.5, WW, 2.5);
          x.fillStyle = 'rgba(0,0,0,.35)'; for (let v = X + WW / 3; v < X + WW - 2; v += WW / 3) x.fillRect(v, y, 1, hh);
        }
        x.fillStyle = P.cr; x.fillRect(X, top, 3, tall); x.fillRect(X + WW - 3, top, 3, tall);
      }
    });
    x.fillStyle = P.cr; x.fillRect(0, 0, W, fy(f - 1) + 1);
    // the two-storey shop front: cream frames, bronze fascia, dark glass
    const gy = H - BASE * py, gh = BASE * py, nb = Math.max(2, Math.round(w / 6)), bwid = W / nb;
    x.fillStyle = P.cr; x.fillRect(0, gy, W, gh);
    for (let i = 0; i < nb; i++) for (let s = 0; s < 2; s++) {
      const bx = i * bwid + 5, sy = gy + s * gh / 2 + 4, bh = gh / 2 - 8;
      x.fillStyle = P.br; x.fillRect(bx, sy, bwid - 10, bh * .22);
      const g = x.createLinearGradient(0, sy, 0, sy + bh);
      if (night) { g.addColorStop(0, '#ffd08a'); g.addColorStop(1, '#c8884a'); } else { g.addColorStop(0, '#30363f'); g.addColorStop(1, '#16191e'); }
      x.fillStyle = g; x.fillRect(bx, sy + bh * .24, bwid - 10, bh * .76);
      x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(bx + (bwid - 10) / 2, sy + bh * .24, 1.5, bh * .76);
    }
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, gy + 1, W, 3);
  });
  const texCache = {}, aniso = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const ftex = (sty, w, f, night) => { const k = sty + w + '|' + f + (night ? 'n' : ''); if (!texCache[k]) { texCache[k] = facadeTex(sty, w, f, night); texCache[k].anisotropy = aniso; } return texCache[k]; };
  const letterTex = l => cnv(256, 256, (x, W, H) => { x.fillStyle = '#8c6745'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(55,35,20,.45)'; for (let i = 8; i < W; i += 20) x.fillRect(i, 0, 7, H); x.fillStyle = '#f7f2ea'; x.font = 'bold 170px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, W / 2, H / 2 + 10); });
  const towerMats = [], midMats = [];
  const roofM = S(0xcfcdc8), frameM = S(0xf3eee5, .55), creamM = S(0xeee7db, .65), bronzeM = S(0x86694e, .6, .1), brownM = S(0x7a5638, .7);
  const railM = new THREE.MeshStandardMaterial({ color: 0xd6e8f0, roughness: .05, metalness: .2, transparent: true, opacity: .35, depthWrite: false });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x1d232c, roughness: .08, metalness: .5, transparent: true, opacity: .9 });
  const lawnM = S(0x5f9a3c, .95), pathM = S(0x5a3a2a, .9), slabGeo = new THREE.BoxGeometry(1, 1, 1);
  const toW = (t, lx, lz) => [t.x + lx, t.z + lz];
  // a point on face i (0 = +x, 1 = −x, 2 = +z, 3 = −z), u metres from the left as seen from outside, `out` metres in front of it
  const onFace = (t, i, u, out) => [[t.w / 2 + out, t.d / 2 - u], [-t.w / 2 - out, -t.d / 2 + u], [-t.w / 2 + u, t.d / 2 + out], [t.w / 2 - u, -t.d / 2 - out]][i];
  const slats = [], cyp = [], cars = [], lamps = [], podium = [];
  function buildMass(o, sty, store, id) {
    const H = BASE + o.f * FH; o.h = H; o.hw = o.w / 2; o.hd = o.d / 2;
    const g = new THREE.Group(); g.position.set(o.x, 0, o.z); siteG.add(g); o.g = g;
    const lens = [o.d, o.d, o.w, o.w];
    const mk = i => { const m = new THREE.MeshStandardMaterial({ map: ftex(sty[i], lens[i], o.f, false), roughness: .7, emissive: 0xffffff, emissiveIntensity: 0, transparent: true, opacity: 1 }); m.userData = { day: m.map, night: null, mkN: () => ftex(sty[i], lens[i], o.f, true) }; towerMats.push(m); store.push(m); return m; };
    const fm = [0, 1, 2, 3].map(mk); o.mats = fm;
    o.mesh = add(g, new THREE.BoxGeometry(o.w, H, o.d), [fm[0], fm[1], roofM, roofM, fm[2], fm[3]], 0, H / 2, 0, true);
    if (id) o.mesh.userData.tw = id;
    const br = [], rl = [], cr = [];
    sty.forEach((s, i) => {
      if (s === 'none') return;
      const nx = i < 2;
      const put = (arr, u, out, y, along, sy, depth) => { const [lx, lz] = onFace(o, i, u, out); arr.push(nx ? { x: lx, y, z: lz, sx: depth, sy, sz: along } : { x: lx, y, z: lz, sx: along, sy, sz: depth }); };
      layout(s, lens[i]).forEach(([ty, u0, ww]) => {
        if (ty === 'p') put(cr, u0 + ww / 2, .5, (BASE + H + 3) / 2, ww, H + 3 - BASE, 1);
        else if (ty === 'F') {
          [u0 + .35, u0 + ww - .35].forEach(u => put(cr, u, .4, (BASE + H + .6) / 2, .7, H + .6 - BASE, .8));
          put(cr, u0 + ww / 2, .4, H + .3, ww, .6, .8);
          for (let k = 1; k <= o.f; k++) put(br, u0 + ww / 2, .22, BASE + k * FH - .25, ww - 1.4, .4, .44);
        } else if (ty === 'R') {
          for (let k = 0; k < o.f; k++) { const y = BASE + k * FH + .15; put(br, u0 + ww / 2, .9, y, ww - .3, .3, 1.8); put(rl, u0 + ww / 2, 1.75, y + .7, ww - .5, 1.05, .06); }
        } else if (ty === 'G') {
          for (let k = 1; k <= o.f; k++) put(br, u0 + ww / 2, .2, BASE + k * FH - .25, ww, .4, .4);
        } else if (ty === 'K') {
          for (let k = o.f - TOPN; k < o.f; k++) { const y = BASE + k * FH + .15; put(br, u0 + ww / 2, .9, y, ww + .6, .3, 1.8); put(br, u0 + ww / 2, 1.75, y + .55, ww + .6, .8, .12); }
          put(br, u0 + ww / 2, .3, BASE + (o.f - TOPN) * FH, ww, .5, .6);
        } else if (ty === 'T') {
          const outer = u0 < lens[i] / 2 ? u0 + 2.2 : u0 + ww - 2.2;
          for (let k = o.f - TOPN; k < o.f; k++) { const y = BASE + k * FH + .15; put(br, outer, .9, y, 4, .3, 1.8); put(br, outer, 1.75, y + .55, 4, .8, .12); }
          put(br, u0 + ww / 2, .3, BASE + (o.f - TOPN) * FH, ww, .5, .6);
        }
      });
    });
    batch(slabGeo, bronzeM, br, false, true, g); batch(slabGeo, railM, rl, false, false, g); batch(slabGeo, creamM, cr, false, true, g);
    return o;
  }
  // three buildings: A–B on the main street, C–D and E–F as the two wings, each a pair of towers joined by a middle block
  const BLD = [{ t: ['A', 'B'], mid: { x: 0, z: 24, w: 46, d: 22, f: 19 }, axis: 'x' }, { t: ['C', 'D'], mid: { x: -82, z: -18, w: 28, d: 46, f: 19 }, axis: 'z' }, { t: ['E', 'F'], mid: { x: 82, z: -18, w: 28, d: 46, f: 19 }, axis: 'z' }];
  BLD.forEach(b => buildMass(b.mid, b.axis === 'x' ? ['none', 'none', 'mid', 'mid'] : ['mid', 'mid', 'none', 'none'], midMats));
  Object.keys(TW).forEach(id => buildMass(TW[id], TW[id].sty, [], id));
  // canopy over the shops along each building
  BLD.forEach(b => {
    const ms = [TW[b.t[0]], TW[b.t[1]], b.mid], x0 = Math.min(...ms.map(m => m.x - m.w / 2)), x1 = Math.max(...ms.map(m => m.x + m.w / 2)), z0 = Math.min(...ms.map(m => m.z - m.d / 2)), z1 = Math.max(...ms.map(m => m.z + m.d / 2));
    add(siteG, new THREE.BoxGeometry(x1 - x0 + 3, .7, z1 - z0 + 3), frameM, (x0 + x1) / 2, BASE + .35, (z0 + z1) / 2, true);
    add(siteG, new THREE.BoxGeometry(x1 - x0 + 3.1, .18, z1 - z0 + 3.1), bronzeM, (x0 + x1) / 2, BASE + .05, (z0 + z1) / 2);
    b.box = [x0, x1, z0, z1];
  });
  // roofs: the thick white frame over each tower, a roof garden with palms and pergolas
  const pergola = (cx, cz, y, len, wid, alongX, n) => { for (let i = 0; i < n; i++) { const u = -len / 2 + len * (i + .5) / n; slats.push(alongX ? { x: cx + u, y, z: cz, sx: .22, sy: .3, sz: wid } : { x: cx, y, z: cz + u, sx: wid, sy: .3, sz: .22 }); } };
  Object.keys(TW).forEach(id => {
    const t = TW[id], g = t.g, H = t.h, w = t.w, d = t.d, ex = t.end === 'x+' ? 1 : t.end === 'x-' ? -1 : 0, ez = t.end === 'z+' ? 1 : t.end === 'z-' ? -1 : 0;
    add(g, new THREE.BoxGeometry(w - .4, .5, d - .4), S(0xc8c6c1, .9), 0, H + .25, 0);
    add(g, new THREE.BoxGeometry(w, 1.2, .5), bronzeM, 0, H + .6, d / 2 - .25, true); add(g, new THREE.BoxGeometry(w, 1.2, .5), bronzeM, 0, H + .6, -d / 2 + .25, true);
    add(g, new THREE.BoxGeometry(.5, 1.2, d), bronzeM, w / 2 - .25, H + .6, 0, true); add(g, new THREE.BoxGeometry(.5, 1.2, d), bronzeM, -w / 2 + .25, H + .6, 0, true);
    const fw = w + 1.4, fd = d + 1.4, top = H + 4.4, rb = 2.3;
    add(g, new THREE.BoxGeometry(fw, 1.5, rb), frameM, 0, top, fd / 2 - rb / 2, true); add(g, new THREE.BoxGeometry(fw, 1.5, rb), frameM, 0, top, -fd / 2 + rb / 2, true);
    add(g, new THREE.BoxGeometry(rb, 1.5, fd - 2 * rb), frameM, fw / 2 - rb / 2, top, 0, true); add(g, new THREE.BoxGeometry(rb, 1.5, fd - 2 * rb), frameM, -fw / 2 + rb / 2, top, 0, true);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => add(g, new THREE.BoxGeometry(1.2, 4.4, 1.2), frameM, a * (fw / 2 - 1.2), H + 2.2, b * (fd / 2 - 1.2), true));
    // garden: lawn strips along two sides, a dark path, palms, a pergola and two roof houses
    const along = w >= d, L1 = (along ? w : d) - 5, L2 = (along ? d : w) - 5;
    [-1, 1].forEach(s => {
      add(g, along ? new THREE.BoxGeometry(L1, .2, 2.6) : new THREE.BoxGeometry(2.6, .2, L1), lawnM, along ? 0 : s * (L2 / 2 - 1.3), H + .6, along ? s * (L2 / 2 - 1.3) : 0);
      add(g, along ? new THREE.BoxGeometry(L1, .15, 1.2) : new THREE.BoxGeometry(1.2, .15, L1), pathM, along ? 0 : s * (L2 / 2 - 3.3), H + .58, along ? s * (L2 / 2 - 3.3) : 0);
      for (let k = 0; k < 3; k++) { const u = -L1 / 2 + 3 + k * (L1 - 6) / 2, [wx, wz] = toW(t, along ? u : s * (L2 / 2 - 1.3), along ? s * (L2 / 2 - 1.3) : u); k === 1 ? tree(wx, wz, .5, null, H + .7) : palm(wx, wz, 3.2, H + .7); }
    });
    const [px, pz] = toW(t, 0, 0); pergola(px, pz, H + 3.4, along ? L1 * .45 : 3.6, along ? 3.6 : L1 * .45, along, 16);
    [-1, 1].forEach(s => add(g, new THREE.BoxGeometry(3.6, 2.6, 3.2), brownM, (along ? s * L1 * .32 : 0) - ex * 2, H + 1.8, (along ? 0 : s * L1 * .32) - ez * 2, true));
    for (let k = -1; k <= 1; k++) add(g, new THREE.BoxGeometry(.12, 3, .12), brownM, along ? k * L1 * .2 : 1.8, H + 1.9, along ? 1.8 : k * L1 * .2);
    // the tower letter on a bronze slatted panel at the roof edge
    const lt = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3), new THREE.MeshBasicMaterial({ map: letterTex(id) }));
    if (ex) { lt.position.set(ex * (w / 2 + .3), H + 2.2, d / 2 - 4); lt.rotation.y = ex * Math.PI / 2; }
    else { lt.position.set(w / 2 - 4, H + 2.2, ez * (d / 2 + .3)); lt.rotation.y = ez > 0 ? 0 : Math.PI; }
    g.add(lt);
    bed(t.x - w / 2 + 3, t.z - d / 2 + 3, w - 6, d - 6, 18, H + .7);
  });
  BLD.forEach(b => {
    const m = b.mid, g = m.g, H = m.h, alongX = b.axis === 'x';
    add(g, new THREE.BoxGeometry(m.w - .4, .5, m.d - .4), S(0xc8c6c1, .9), 0, H + .25, 0);
    add(g, alongX ? new THREE.BoxGeometry(m.w, 1.1, .5) : new THREE.BoxGeometry(.5, 1.1, m.d), bronzeM, alongX ? 0 : m.w / 2 - .25, H + .55, alongX ? m.d / 2 - .25 : 0);
    add(g, alongX ? new THREE.BoxGeometry(m.w, 1.1, .5) : new THREE.BoxGeometry(.5, 1.1, m.d), bronzeM, alongX ? 0 : -m.w / 2 + .25, H + .55, alongX ? -m.d / 2 + .25 : 0);
    [-1, 1].forEach(s => { pergola(m.x + (alongX ? s * m.w * .22 : 0), m.z + (alongX ? 0 : s * m.d * .22), H + 3, 9, 5, alongX, 14); add(g, new THREE.BoxGeometry(alongX ? 9 : 5, .2, alongX ? 5 : 9), lawnM, alongX ? s * m.w * .22 : 0, H + .6, alongX ? 0 : s * m.d * .22); });
    for (let k = 0; k < 6; k++) { const u = -.4 + k * .16; tree(m.x + (alongX ? u * m.w : 0), m.z + (alongX ? 0 : u * m.d), .55, null, H + .5); }
  });

  /* ================= the Vana Towers gates between the buildings ================= */
  const signTex = cnv(512, 96, (x, W, H) => { x.fillStyle = '#6e5a4a'; x.fillRect(0, 0, W, H); x.fillStyle = '#f4ede2'; x.font = 'bold 50px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VANA TOWERS', W / 2, H / 2 + 3); });
  const gate = (gx) => {
    const z0 = 13, z1 = 35, gz = (z0 + z1) / 2, gw = 12, gd = z1 - z0, h = 9.5;
    const pave = add(siteG, new THREE.BoxGeometry(15.5, .12, gd + 10), S(0xc9c6c0, .9), gx, .08, gz + 3); pave.receiveShadow = true;
    [-1, 1].forEach(s => { add(siteG, new THREE.BoxGeometry(2.6, .15, gd - 3), lawnM, gx + s * 3.6, .2, gz - 1); });
    [[-1, z1], [1, z1], [-1, z0], [1, z0]].forEach(([s, z]) => podium.push(add(siteG, new THREE.BoxGeometry(1.3, h, 1.3), frameM, gx + s * (gw / 2 - .65), h / 2, z - Math.sign(z - gz) * .65, true)));
    [z1 - 1.1, z0 + 1.1].forEach(z => podium.push(add(siteG, new THREE.BoxGeometry(gw, 1.5, 2.2), frameM, gx, h + .2, z, true)));
    [-1, 1].forEach(s => podium.push(add(siteG, new THREE.BoxGeometry(2.2, 1.5, gd - 4.4), frameM, gx + s * (gw / 2 - 1.1), h + .2, gz, true)));
    // inner frame, the sign band and the curved slatted roof
    [-1, 1].forEach(s => add(siteG, new THREE.BoxGeometry(.6, h - 1.6, .6), frameM, gx + s * (gw / 2 - 1.8), (h - 1.6) / 2, z1 - 1.4, true));
    add(siteG, new THREE.BoxGeometry(gw - 3, .6, .6), frameM, gx, h - 1.6, z1 - 1.4, true);
    const sg = add(siteG, new THREE.BoxGeometry(gw - 3.6, 1.8, .25), new THREE.MeshBasicMaterial({ map: signTex }), gx, h - 2.7, z1 - 1.3); sg.userData.am = 'entrance'; podium.push(sg);
    for (let i = 0; i < 24; i++) { const u = i / 23, z = z0 + 2.2 + u * (gd - 4.4); slats.push({ x: gx, y: h - .2 + Math.sin(u * Math.PI) * .9, z, sx: 4.6, sy: .2, sz: .3 }); }
    const lob = add(siteG, new THREE.BoxGeometry(6.5, 4, 6), glassM, gx, 2, z0 + 6); lob.userData.am = 'entrance'; podium.push(lob);
    podium.forEach(o => { if (!o.userData.am) o.userData.am = 'entrance'; });
    palm(gx - 7.2, z1 + 3, 6); palm(gx + 7.2, z1 + 3, 6);
  };
  gate(-60.5); gate(60.5);

  /* ================= courtyard: water channel, tree planters, padel, football and a playground ================= */
  const CX0 = -68, CX1 = 68, CZ0 = -74, CZ1 = 13;
  const paveTex = rep(cnv(256, 256, (x, W, H) => { x.fillStyle = '#c9c7c2'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(110,108,104,.28)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, H); x.stroke(); } for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); } }), 34, 22);
  const court = add(siteG, new THREE.PlaneGeometry(CX1 - CX0, CZ1 - CZ0), new THREE.MeshStandardMaterial({ map: paveTex, roughness: .9 }), 0, .06, (CZ0 + CZ1) / 2); court.rotation.x = -Math.PI / 2; court.receiveShadow = true; court.userData.am = 'garden';
  const waterM = new THREE.MeshStandardMaterial({ color: 0x6d8fe0, roughness: .05, metalness: .2 });
  const kerbM = S(0x6b6862, .8);
  // the long stepped channel with wider basins, as on the model
  const CH = [[0, -38, 84, 3.4], [-36, -38, 9, 8], [-12, -38, 7, 6], [14, -38, 7, 6], [37, -38, 10, 8], [0, -34.5, 5, 4]];
  const chans = CH.map(([x, z, w, d]) => { add(siteG, new THREE.BoxGeometry(w + 1.2, .45, d + 1.2), kerbM, x, .22, z, true); const m = add(siteG, new THREE.BoxGeometry(w, .5, d), waterM, x, .28, z); m.userData.am = 'garden'; return m; });
  const w1 = chans[0], w2 = chans[1];
  const inChan = (x, z, m) => CH.some(([cx, cz, w, d]) => Math.abs(x - cx) < w / 2 + m && Math.abs(z - cz) < d / 2 + m);
  const plot = (x, z, w, d, kind) => {
    planters.push({ x, y: .3, z, sx: w + .6, sy: .6, sz: d + .6 });
    grass.push({ x, y: .62, z, sx: w, sy: .05, sz: d, c: rnd() < .3 ? '#6f9a45' : '#5b8a3a' });
    const n = Math.max(1, Math.round(w * d / 22));
    for (let i = 0; i < n; i++) {
      const tx = x + (rnd() - .5) * (w - 1.5), tz = z + (rnd() - .5) * (d - 1.5), r = rnd();
      if (kind === 'cyp' || r < .18) cyp.push({ x: tx, y: .6 + 3, z: tz, sx: .7, sy: 6, sz: .7 });
      else tree(tx, tz, .8 + rnd() * .3, r < .42 ? (rnd() < .5 ? '#d9806a' : '#e09a86') : (rnd() < .5 ? '#4f6e33' : '#62803d'), .6);
    }
    if (rnd() < .5) bed(x - w / 2 + .5, z - d / 2 + .5, w - 1, d - 1, Math.round(w * d / 6), .6);
  };
  // a grid of planters near the A–B building and around the channel
  for (let gx = -54; gx <= 54; gx += 13.5) for (let gz = -24; gz <= 4; gz += 9.5) if (!(Math.abs(gx) < 6 && gz > -6)) plot(gx, gz, 8, 5);
  [[-50, -44, 10, 5], [-24, -44, 9, 4], [24, -44, 9, 4], [50, -44, 10, 5], [-50, -31, 10, 5], [-24, -31, 9, 4], [24, -31, 9, 4], [50, -31, 10, 5]].forEach(p => plot(p[0], p[1], p[2], p[3]));
  // sports at the open side of the courtyard
  const pitchTex = cnv(512, 256, (x, W, H) => { x.fillStyle = '#4f9a42'; x.fillRect(0, 0, W, H); x.fillStyle = '#5aa84c'; for (let i = 0; i < 8; i += 2) x.fillRect(i * W / 8, 0, W / 8, H); x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(8, 8, W - 16, H - 16); x.beginPath(); x.moveTo(W / 2, 8); x.lineTo(W / 2, H - 8); x.stroke(); x.beginPath(); x.arc(W / 2, H / 2, 34, 0, 7); x.stroke(); x.strokeRect(8, H / 2 - 50, 50, 100); x.strokeRect(W - 58, H / 2 - 50, 50, 100); });
  const padTex = cnv(512, 256, (x, W, H) => { x.fillStyle = '#5a6fc0'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(8, 8, W - 16, H - 16); x.beginPath(); x.moveTo(W / 2, 8); x.lineTo(W / 2, H - 8); x.moveTo(W * .22, 8); x.lineTo(W * .22, H - 8); x.moveTo(W * .78, 8); x.lineTo(W * .78, H - 8); x.moveTo(W * .22, H / 2); x.lineTo(W * .78, H / 2); x.stroke(); });
  const fenceM = new THREE.MeshStandardMaterial({ color: 0x9aa0a6, transparent: true, opacity: .35, roughness: .4 }), postM = S(0x3c3f44, .5);
  const cage = (x, z, w, d, tex, am) => {
    const f = add(siteG, new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: tex, roughness: .85 }), x, .14, z); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; f.userData.am = am;
    const cg = add(siteG, new THREE.BoxGeometry(w + .4, 3.6, d + .4), fenceM, x, 1.8, z); cg.userData.am = am;
    for (let u = 0; u <= 1.001; u += 1 / 8) [-1, 1].forEach(s => { add(siteG, new THREE.BoxGeometry(.16, 3.7, .16), postM, x - w / 2 + u * w, 1.85, z + s * (d / 2 + .2)); });
    [-1, 1].forEach(s => add(siteG, new THREE.BoxGeometry(.16, 3.7, .16), postM, x + s * (w / 2 + .2), 1.85, z));
    [-1, 1].forEach(s => add(siteG, new THREE.BoxGeometry(w + .4, .14, .14), postM, x, 3.65, z + s * (d / 2 + .2)));
    return [f, cg];
  };
  const [fb] = cage(36, -62, 22, 12, pitchTex, 'padel');
  const [pad, fence] = cage(-10, -62, 20, 10, padTex, 'padel');
  { const pg = add(siteG, new THREE.PlaneGeometry(13, 9), S(0x7a4a3c, .95), 13, .13, -62); pg.rotation.x = -Math.PI / 2;
    add(siteG, new THREE.CylinderGeometry(2.2, 2.2, .3, 20), S(0xd9cfb8, .8), 9.5, .3, -60);
    add(siteG, new THREE.BoxGeometry(.8, 3.2, .8), S(0x3c8c4c, .6), 17, 1.6, -64); add(siteG, new THREE.BoxGeometry(1, .15, 5), S(0x3c8c4c, .6), 17, 1.6, -61.5).rotation.x = .55;
    [11.5, 14].forEach(z0 => { add(siteG, new THREE.BoxGeometry(.12, 2.4, .12), S(0x2f5d8a), 11, 1.2, z0 - 64.5); add(siteG, new THREE.BoxGeometry(.12, 2.4, .12), S(0x2f5d8a), 15, 1.2, z0 - 64.5); add(siteG, new THREE.BoxGeometry(4, .12, .12), S(0x2f5d8a), 13, 2.4, z0 - 64.5); }); }
  [[-48, -62, 26, 8], [56, -62, 10, 8]].forEach(p => plot(p[0], p[1], p[2], p[3]));
  // the lawn along the open side
  const lawnBack = add(siteG, new THREE.PlaneGeometry(220, 18), S(0x6f9a45, .95), 0, .05, -83); lawnBack.rotation.x = -Math.PI / 2; lawnBack.receiveShadow = true;
  const pl = batch(new THREE.BoxGeometry(1, 1, 1), S(0x55524d, .7), planters, false, true); pl.userData.am = 'garden';
  const gr = batch(new THREE.BoxGeometry(1, 1, 1), S(0xffffff, .95), grass, true, false); gr.userData.am = 'garden';
  for (let i = 0; i < 10; i++) lamps.push({ x: CX0 + 8 + i * 13.3, z: -50 });

  /* ================= streets, parking and green strips around the block ================= */
  const roadTex = rep(cnv(256, 128, (x, W, H) => { x.fillStyle = '#3a3b3e'; x.fillRect(0, 0, W, H); x.fillStyle = '#ececec'; x.fillRect(0, H / 2 - 2, W * .5, 4); }), 30, 1);
  const roadM = (len, off) => { const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set(len / 14, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: .95, polygonOffset: off > 0, polygonOffsetFactor: -off, polygonOffsetUnits: -4 * off }); };
  const roadAt = (x, z, len, wd, alongZ, off) => { const r = add(siteG, new THREE.PlaneGeometry(len, wd), roadM(len, off), x, .08, z); r.rotation.x = -Math.PI / 2; if (alongZ) r.rotation.z = Math.PI / 2; r.receiveShadow = true; return r; };
  const sideM = S(0xcac7c0, .9), kerb = S(0xe2ddd4);
  const strip = (x, z, w, d, m, y) => { const s = add(siteG, new THREE.BoxGeometry(w, y || .2, d), m, x, (y || .2) / 2, z); s.receiveShadow = true; return s; };
  // pavement around the buildings
  strip(0, 39.5, 216, 9, sideM); strip(-102, -18, 12, 106, sideM, .2); strip(102, -18, 12, 106, sideM, .2);
  // front: planting strip with a small pool, the parking lane, the main road, a park strip and a second road
  strip(0, 45, 216, 2.4, lawnM, .3);
  add(siteG, new THREE.BoxGeometry(12, .4, 2.2), waterM, 0, .35, 41.2); strip(0, 41.2, 13.2, 3.2, kerbM, .25);
  roadAt(0, 50.5, 216, 8, false, 1); strip(0, 55.5, 232, 2, lawnM, .3);
  roadAt(0, 64, 400, 15, false, 2); strip(0, 72.5, 400, 2, kerb, .25);
  const park = add(siteG, new THREE.PlaneGeometry(400, 20), S(0x6f9a45, .95), 0, .05, 83.5); park.rotation.x = -Math.PI / 2; park.receiveShadow = true;
  roadAt(0, 99, 400, 11, false, 2);
  // sides: parking lane and the side roads
  [-1, 1].forEach(s => { roadAt(s * 111.5, -27.5, 125, 7, true, 1); strip(s * 116, -20, 2, 150, lawnM, .3); roadAt(s * 124, -20, 300, 14, true, 3); strip(s * 132, -20, 2, 300, lawnM, .3); });
  roadAt(0, -97, 400, 12, false, 1);
  // a roundabout at the front corner
  { add(siteG, new THREE.CylinderGeometry(7, 7, .5, 32), kerb, 124, .25, 64); add(siteG, new THREE.CylinderGeometry(6.2, 6.2, .6, 32), lawnM, 124, .3, 64); bed(119, 59, 10, 10, 50, .6); tree(124, 64, 1.1, '#5d7d3a'); }
  // trees along the streets (round crowns, some in blossom), cypresses and lamps
  const blossom = () => rnd() < .2 ? (rnd() < .5 ? '#d9806a' : '#e3a07f') : (rnd() < .5 ? '#5a7a37' : '#6b8a42');
  for (let x = -110; x <= 110; x += 9) { tree(x, 45, .95, blossom()); tree(x + 4.5, 55.5, 1, blossom()); }
  for (let x = -190; x <= 190; x += 11) tree(x, 73.5 + 2, 1, blossom());
  for (let i = 0; i < 40; i++) { const x = -190 + rnd() * 380, z = 76 + rnd() * 15; rnd() < .3 ? cyp.push({ x, y: 3, z, sx: .7, sy: 6, sz: .7 }) : tree(x, z, .9 + rnd() * .3, blossom()); if (rnd() < .4) bed(x - 2, z - 1.5, 4, 3, 10, 0); }
  [-1, 1].forEach(s => { for (let z = -88; z <= 34; z += 8) { tree(s * 116, z, .95, blossom()); tree(s * 132, z + 4, 1, blossom()); } });
  for (let x = -110; x <= 110; x += 22) lamps.push({ x, z: 47 }), lamps.push({ x: x + 11, z: 54 });
  [-1, 1].forEach(s => { for (let z = -80; z <= 30; z += 22) lamps.push({ x: s * 108, z }); });
  // parked and moving cars
  const CARC = ['#f2f2f0', '#f2f2f0', '#1b1c20', '#8e9399', '#a8261f', '#e9e6df', '#50545a'];
  for (let x = -106; x <= 106; x += 5.6) if (rnd() < .45) cars.push({ x, z: rnd() < .5 ? 48.5 : 52.5, ry: 0, c: CARC[Math.floor(rnd() * CARC.length)] });
  for (let x = -190; x <= 190; x += 12) if (rnd() < .4) cars.push({ x, z: 64 + (rnd() < .5 ? -3.5 : 3.5), ry: 0, c: CARC[Math.floor(rnd() * CARC.length)] });
  [-1, 1].forEach(s => { for (let z = -86; z <= 32; z += 5.6) if (rnd() < .45) cars.push({ x: s * 111.5, z, ry: Math.PI / 2, c: CARC[Math.floor(rnd() * CARC.length)] }); for (let z = -150; z <= 100; z += 14) if (rnd() < .4) cars.push({ x: s * 124 + (rnd() < .5 ? -3.5 : 3.5), z, ry: Math.PI / 2, c: CARC[Math.floor(rnd() * CARC.length)] }); });
  {
    const body = new THREE.BoxGeometry(4.4, 1.1, 1.9); body.translate(0, .75, 0); const cab = new THREE.BoxGeometry(2.3, .75, 1.7); cab.translate(-.2, 1.65, 0);
    const bl = cars.map(c => Object.assign({}, c, { y: 0 })), cl = cars.map(c => ({ x: c.x, y: 0, z: c.z, ry: c.ry, c: '#20252c' }));
    batch(body, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3, metalness: .4 }), bl, true, true);
    batch(cab, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .1, metalness: .6 }), cl, true, false);
    batch(new THREE.CylinderGeometry(.09, .12, 7, 6), S(0x8d9196, .4, .5), lamps.map(l => ({ x: l.x, y: 3.5, z: l.z })), false, true);
    batch(new THREE.BoxGeometry(1.2, .2, .45), S(0x8d9196, .4, .5), lamps.map(l => ({ x: l.x + .4, y: 7, z: l.z })), false, false);
  }
  bed(CX0 + 2, -73, CX1 - CX0 - 4, 2, 120, 0);

  // build instanced vegetation last
  const frondGeo = new THREE.BoxGeometry(.9, .06, 4.2); frondGeo.translate(0, 0, 2.1);
  batch(new THREE.CylinderGeometry(.22, .34, 1, 6), S(0x7a6048), trunks, false, true);
  batch(frondGeo, S(0xffffff, .8), fronds, true, true);
  batch(new THREE.SphereGeometry(1, 10, 8), S(0xffffff, .9), crowns, true, true);
  batch(new THREE.SphereGeometry(1, 6, 5), S(0xffffff, .7), flowers, true, false);
  batch(new THREE.ConeGeometry(.5, 1, 8), S(0x3f6a35, .9), cyp, false, true);
  batch(new THREE.BoxGeometry(1, 1, 1), brownM, slats, false, true);

  const hl = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xc2a04d, transparent: true, opacity: .7, depthWrite: false }));
  hl.visible = false; siteG.add(hl);

  /* ================= camera ================= */
  const cv = { tx: 0, ty: 24, tz: -18, az: .5, po: 1.08, di: 330 };
  let goal = null, lim = [60, 800];
  const fly = g => { goal = Object.assign({}, cv, g); };
  const upright = () => Math.round(cv.az / TAU) * TAU;
  window.__vcam = (az, po, di, tx, ty, tz) => { goal = null; Object.assign(cv, { az, po, di, tx, ty, tz }); };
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
  const fade = id => { Object.keys(TW).forEach(k => TW[k].mats.forEach(m => { m.opacity = !id || k === id ? 1 : .25; m.depthWrite = !id || k === id; })); midMats.forEach(m => { m.opacity = id ? .25 : 1; m.depthWrite = !id; }); };
  const showScene = lv => {
    siteG.visible = lv === 'site'; floorG.visible = lv === 'floor'; aptG.visible = lv === 'apt';
    ground.visible = lv === 'site';
    scene.background = lv === 'site' ? (night ? nightC : skyTex) : bgSoft;
  };
  const near = a => a + TAU * Math.round((cv.az - a) / TAU);
  const photo = src => '<img class="vimg" src="' + src + '" alt="" loading="lazy">';

  /* ---------- level: whole project ---------- */
  function siteTags() {
    const t = Object.keys(TW).map(id => ({ p: new THREE.Vector3(TW[id].x, TW[id].h + 10, TW[id].z), html: 'تاوەری ' + id, go: () => goTower(id) }));
    (box.clientWidth < 560 ? [] : ['garden', 'padel', 'shops', 'entrance']).forEach(k => { const a = AM[k]; t.push({ p: new THREE.Vector3(a.p[0], a.p[1] + 6, a.p[2]), html: a.t.split(' (')[0], cls: 'am', go: () => goAm(k) }); });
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
    fly({ tx: 0, ty: 24, tz: -18, po: 1.08, az: near(.5), di: box.clientWidth < 560 ? 640 : 330 });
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
    fly({ tx: t.x, ty: t.h * .5, tz: t.z, po: 1.25, az: near(t.az !== undefined ? t.az : t.rot + .35), di: Math.max(120, t.h * 2.1) });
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
    scene.background = night ? nightC : skyTex; scene.fog.color.set(night ? 0x0f1624 : 0xe7dcc8);
    hemi.intensity = night ? .22 : .68; sun.intensity = night ? .1 : 1.36;
    towerMats.forEach(m => { if (night && !m.userData.night) m.userData.night = m.userData.mkN(); m.map = night ? m.userData.night : m.userData.day; m.emissiveMap = night ? m.userData.night : null; m.emissiveIntensity = night ? 1 : 0; m.needsUpdate = true; });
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
