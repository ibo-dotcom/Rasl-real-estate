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
    A: { x: -80, z: -37.5, rot: 0, w: 30, d: 49, f: 19, fr: 'z-', sty: ['side', 'rear', 'rear', 'front'], plate: 'A', photo: 'hero.jpg', info: 'نەخشەی نهۆمی بلۆکی A: 10 شوقە لە هەر نهۆمێکدا — ' + L('2+1') + ' (169 م²)، ' + L('3+1') + ' (212 م²)، ' + L('4+1') + ' (227 م²).', price: 'نرخ: ' + money(128440) + ' تا ' + money(170250) },
    B: { x: 80, z: -37.5, rot: 0, w: 30, d: 49, f: 19, fr: 'z-', sty: ['rear', 'side', 'rear', 'front'], photo: 'hero.jpg', info: 'تاوەری B لە پاڵ تاوەری A دایە. نەخشەی نهۆم و نرخی لە کاتالۆگدا نییە.', price: '' },
    C: { x: -80, z: 11.5, rot: 0, w: 30, d: 49, f: 19, fr: 'z+', sty: ['side', 'rear', 'front', 'rear'], plate: 'C', photo: 'gallery/g1.jpg', info: 'باڵی C: 8 شوقە لە هەر نهۆمێکدا — ' + L('1+1') + ' (104 م²)، ' + L('2+1') + ' (167 و 180 م²).', price: 'نرخ: ' + money(78520) + ' تا ' + money(136800) },
    D: { x: 80, z: 11.5, rot: 0, w: 30, d: 49, f: 19, fr: 'z+', sty: ['rear', 'side', 'front', 'rear'], plate: 'D', photo: 'gallery/g2.jpg', info: 'باڵی D: 7 شوقە لە هەر نهۆمێکدا — ' + L('1+1') + ' (104 م²)، ' + L('2+1') + ' (167 و 180 م²)، ' + L('3+1') + ' (207 م²).', price: 'نرخی شوقەکانی D لە لیستی نرخدا نییە.' },
    E: { x: -25, z: -46, rot: 0, w: 50, d: 38, f: 19, fr: 'x-', sty: ['rear', 'side', 'slab', 'rear'], photo: 'hero.jpg', info: 'نەخشەی نهۆم و نرخی تاوەری E لە کاتالۆگدا نییە.', price: '' },
    F: { x: 25, z: -46, rot: 0, w: 50, d: 38, f: 19, fr: 'x+', sty: ['side', 'rear', 'slab', 'rear'], photo: 'hero.jpg', info: 'تاوەری F لە باڵەخانەی پشتەوەیە، لکاوە بە تاوەری E. نەخشەی نهۆم و نرخی لە کاتالۆگدا نییە.', price: '' }
  };
  const AM = {
    garden: { t: 'باخچەی ناوەڕاست', d: 'باخچەی پلەپلە بە کەناڵی ئاو، ڕێگای پیاسە، کورسی و دار لە نێوان تاوەرەکاندا.', img: 'gallery/g3.jpg', p: [0, 0, -8] },
    padel: { t: 'یاریگای وەرزشی (پادڵ)', d: 'یاریگایەکی پادڵ بە دیواری شووشە لە ناو باخچەکەدا.', img: 'gallery/g4.jpg', p: [-12, 0, 24] },
    shops: { t: 'دوکان و چێشتخانە', d: 'نهۆمی خوارەوەی پڕۆژەکە بۆ دوکان، چێشتخانە و کافێیە، ڕووەو باخچە و شەقام.', img: 'gallery/g3.jpg', p: [80, 3, 40] },
    entrance: { t: 'دەروازەی سەرەکی', d: 'دەروازەی سەرەکی بە ناوی Vana Towers، بە باخچە و دار خورما لە بەردەمیدا.', img: 'lobby.jpg', p: [40, 3, 36] },
    roof: { t: 'باخچەی سەربان', d: 'گوڵ و دار خورما لەسەر سەربانی تاوەرەکان.', img: 'gallery/g2.jpg', p: [-80, 70, -50] }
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

  /* ================= facades ================= */
  // the facade vocabulary of the renders: f = cream fin, L = cream window frame, G = dark glass strip,
  // K = brown masonry with windows, W = large cream panel on the lower floors and brown above, B = recessed balcony bay
  // C = blue glass curtain wall, P = cream stone frame around a grid of brown balconies with plants, S = dark slot between masses
  const STY = {
    front: [['S', 1.2], ['P', 6.4], ['C', 6.4], ['S', 1.2], ['P', 6], ['S', 1.2], ['C', 6.4], ['P', 6.4], ['S', 1.2]],
    side: [['P', 6.4], ['C', 6.4], ['S', 1.2]],
    slab: [['S', 1.2], ['P', 6.4], ['C', 6.4], ['S', 1.2], ['P', 6], ['S', 1.2], ['C', 6.4], ['P', 6.4], ['S', 1.2]],
    rear: [['C', 6.4], ['P', 6.4], ['S', 1.2]]
  };
  const layout = (sty, w) => {
    const seq = STY[sty], sum = seq.reduce((a, q) => a + q[1], 0), n = Math.max(1, Math.round(w / sum)), k = w / (n * sum), out = [];
    let x = 0; for (let r = 0; r < n; r++) seq.forEach(q => { out.push([q[0], x, q[1] * k]); x += q[1] * k; });
    return out;
  };
  const PAL = {
    day: { cr: '#ebe1cf', fin: '#f4ede1', br: '#664131', brD: '#4a2f20', g0: '#5c6069', g1: '#2a2f37', rail: '#1c1b1b', rec: '#2c2824', lit: .035 },
    night: { cr: '#3b3732', fin: '#433e38', br: '#291e16', brD: '#1e1610', g0: '#18202c', g1: '#0e141e', rail: '#0a0a0a', rec: '#13110f', lit: .55 }
  };
  const glassRect = (x, X, Y, WW, HH, P) => {
    const lit = rnd() < P.lit, g = x.createLinearGradient(X, Y, X + WW * .3, Y + HH);
    if (lit) { g.addColorStop(0, P.lit > .3 ? '#f7c983' : '#c9a57a'); g.addColorStop(1, P.lit > .3 ? '#c98844' : '#8a6a4c'); } else { g.addColorStop(0, P.g0); g.addColorStop(1, P.g1); }
    x.fillStyle = g; x.fillRect(X, Y, WW, HH);
  };
  const facadeTex = (sty, w, f, night) => cnv(512, 1024, (x, W, H) => {
    const P = night ? PAL.night : PAL.day, py = H / (BASE + f * FH), px = W / w, hh = FH * py;
    const fy = k => H - (BASE + (k + 1) * FH) * py; // top edge of floor k (0 = the first floor above the shops)
    x.fillStyle = P.cr; x.fillRect(0, 0, W, H);
    layout(sty, w).forEach(([t, x0, ww]) => {
      const X = x0 * px, WW = ww * px, top = fy(f - 1), tall = f * hh;
      if (t === 'S') {
        x.fillStyle = night ? '#0d1016' : '#2b3038'; x.fillRect(X, top, WW, tall);
        for (let k = 0; k < f; k++) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(X, fy(k) + hh - 1, WW, 1); }
        return;
      }
      if (t === 'C') {
        const g = x.createLinearGradient(X, top, X + WW, top + tall);
        if (night) { g.addColorStop(0, '#1a2a40'); g.addColorStop(1, '#0c1522'); } else { g.addColorStop(0, '#c9dcec'); g.addColorStop(.35, '#8fb2d4'); g.addColorStop(.7, '#5f88b4'); g.addColorStop(1, '#486f9a'); }
        x.fillStyle = g; x.fillRect(X, top, WW, tall);
        if (!night) for (let i = 0; i < 7; i++) { x.fillStyle = 'rgba(255,255,255,' + (.08 + rnd() * .12) + ')'; x.beginPath(); x.ellipse(X + rnd() * WW, top + rnd() * tall * .6, WW * (.2 + rnd() * .3), hh * (1 + rnd() * 2), 0, 0, 7); x.fill(); }
        for (let k = 0; k < f; k++) { const y = fy(k); if (night && rnd() < .5) { x.fillStyle = 'rgba(255,205,130,.55)'; x.fillRect(X, y + 2, WW, hh - 4); } x.fillStyle = night ? 'rgba(120,140,170,.35)' : 'rgba(230,236,242,.55)'; x.fillRect(X, y + hh - 1.5, WW, 1.5); }
        x.fillStyle = night ? 'rgba(120,140,170,.25)' : 'rgba(230,236,242,.4)'; for (let v = X + WW / 4; v < X + WW - 2; v += WW / 4) x.fillRect(v, top, 1, tall);
        x.fillStyle = P.fin; x.fillRect(X, top, 3, tall); x.fillRect(X + WW - 3, top, 3, tall);
        return;
      }
      if (t === 'P') {
        const bw = Math.max(5, WW * .09); x.fillStyle = P.fin; x.fillRect(X, top, WW, tall);
        const ix = X + bw, iw = WW - 2 * bw, col = iw / 3;
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          for (let c = 0; c < 3; c++) {
            const cx = ix + c * col;
            glassRect(x, cx + 2, y + 2, col - 4, hh - 5, P);
            if (!night) { x.fillStyle = 'rgba(150,180,210,.35)'; x.fillRect(cx + 2, y + 2, col - 4, (hh - 5) * .4); }
            if (rnd() < .65) { x.fillStyle = rnd() < .5 ? '#4f7a34' : '#6a9443'; x.beginPath(); x.arc(cx + col * (.3 + rnd() * .4), y + hh * .62, hh * (.14 + rnd() * .08), 0, 7); x.fill(); }
            x.fillStyle = 'rgba(210,225,235,.45)'; x.fillRect(cx + 2, y + hh * .55, col - 4, hh * .32);
          }
          x.fillStyle = P.br; x.fillRect(ix, y + hh - 6, iw, 6); for (let c = 0; c <= 3; c++) x.fillRect(ix + c * col - 3, y, 6, hh);
        }
        x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(X + WW - 2, top, 2, tall);
        return;
      }
      if (t === 'f') {
        x.fillStyle = P.fin; x.fillRect(X, top, WW, tall);
        x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(X, top, 1.5, tall);
        x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(X + WW - 1.5, top, 1.5, tall);
      } else if (t === 'G') {
        const g = x.createLinearGradient(0, top, 0, top + tall);
        g.addColorStop(0, night ? '#1d2735' : '#757984'); g.addColorStop(.45, P.g0); g.addColorStop(1, P.g1);
        x.fillStyle = g; x.fillRect(X, top, WW, tall);
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          if (rnd() < P.lit * .8) { x.fillStyle = 'rgba(246,190,110,.7)'; x.fillRect(X + 3, y + 2, WW - 6, hh - 4); }
          x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(X, y + hh - 1.5, WW, 1.5);
        }
        x.fillStyle = P.fin; x.fillRect(X, top, 2.5, tall); x.fillRect(X + WW - 2.5, top, 2.5, tall);
        x.fillStyle = 'rgba(20,20,22,.7)'; x.fillRect(X + WW / 2 - .7, top, 1.4, tall);
      } else if (t === 'L') {
        x.fillStyle = P.fin; x.fillRect(X, top, WW, tall);
        for (let k = 0; k < f; k++) {
          const y = fy(k), ix = X + WW * .2, iw = WW * .6;
          glassRect(x, ix, y + hh * .1, iw, hh * .72, P);
          x.strokeStyle = P.rail; x.lineWidth = 1.2; x.strokeRect(ix, y + hh * .1, iw, hh * .72);
          x.fillStyle = P.rail; x.fillRect(ix + iw / 2 - .6, y + hh * .1, 1.2, hh * .72);
          x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(ix, y + hh * .82, iw, 2);
        }
        x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(X + WW - 1.5, top, 1.5, tall);
      } else if (t === 'K' || t === 'W') {
        x.fillStyle = P.br; x.fillRect(X, top, WW, tall);
        for (let i = 0; i < WW * tall / 40; i++) { x.fillStyle = rnd() < .5 ? 'rgba(255,220,190,.07)' : 'rgba(40,20,10,.07)'; x.fillRect(X + rnd() * WW, top + rnd() * tall, 2 + rnd() * 5, 1); }
        const split = t === 'W' ? Math.round(f * .48) : 0;
        for (let k = split; k < f; k++) {
          const y = fy(k), ix = X + WW * .16, iw = WW * .68;
          x.fillStyle = P.rec; x.fillRect(ix, y + hh * .08, iw, hh * .78);
          glassRect(x, ix + 2, y + hh * .12, iw - 4, hh * .7, P);
          x.fillStyle = P.rail; x.fillRect(ix + iw * .5 - .6, y + hh * .12, 1.2, hh * .7);
          x.fillRect(ix, y + hh * .5, iw, 1.4); for (let r = ix; r < ix + iw; r += 3) x.fillRect(r, y + hh * .5, .9, hh * .36);
          x.fillStyle = P.fin; x.fillRect(X + WW * .08, y + hh * .86, WW * .84, hh * .09);
        }
        if (split) { // the tall plain cream panel on the lower floors
          const y0 = fy(split - 1), ph = split * hh;
          x.fillStyle = P.cr; x.fillRect(X, y0, WW, ph);
          const g = x.createLinearGradient(X, 0, X + WW, 0); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(0,0,0,.07)');
          x.fillStyle = g; x.fillRect(X, y0, WW, ph);
          x.fillStyle = 'rgba(120,100,80,.16)'; for (let xx = X + WW / 4; xx < X + WW - 2; xx += WW / 4) x.fillRect(xx, y0, 1, ph);
          for (let yy = y0 + hh * 3; yy < y0 + ph; yy += hh * 3) x.fillRect(X, yy, WW, 1);
          x.fillStyle = P.brD; x.fillRect(X, y0 - 3, WW, 3);
        }
      } else if (t === 'B') {
        x.fillStyle = P.br; x.fillRect(X, top, WW, tall);
        for (let k = 0; k < f; k++) {
          const y = fy(k);
          glassRect(x, X + WW * .12, y + hh * .14, WW * .42, hh * .72, P); glassRect(x, X + WW * .6, y + hh * .14, WW * .28, hh * .5, P);
          x.fillStyle = P.rail; x.fillRect(X + WW * .33 - .6, y + hh * .14, 1.2, hh * .72);
          x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X, y, WW, hh * .14);
          x.fillStyle = night ? 'rgba(255,214,150,.9)' : 'rgba(255,222,170,.6)'; x.beginPath(); x.arc(X + WW * .5, y + hh * .07, 1.5, 0, 7); x.fill();
          x.fillStyle = P.rail; x.fillRect(X + 2, y + hh * .52, WW - 4, 1.6); for (let r = X + 2; r < X + WW - 2; r += 3) x.fillRect(r, y + hh * .52, .9, hh * .36);
          x.fillStyle = P.fin; x.fillRect(X, y + hh * .88, WW, hh * .12);
        }
      }
    });
    // top floor: dark brown band with vertical wooden slats and a terrace railing
    { const y0 = fy(f - 1); x.fillStyle = P.brD; x.fillRect(0, y0, W, hh);
      x.fillStyle = night ? 'rgba(255,200,140,.25)' : 'rgba(150,100,60,.55)'; for (let i = 2; i < W; i += 5) x.fillRect(i, y0 + hh * .1, 2, hh * .8);
      x.fillStyle = P.rail; x.fillRect(0, y0 + hh * .55, W, 1.5); x.fillStyle = P.fin; x.fillRect(0, y0 + hh - 3, W, 3); }
    // parapet line and the two-storey shop front
    x.fillStyle = P.fin; x.fillRect(0, 0, W, 3);
    const gy = H - BASE * py, gh = BASE * py, g = x.createLinearGradient(0, gy, 0, H);
    g.addColorStop(0, night ? '#f2c27a' : '#7a6a5a'); g.addColorStop(.5, night ? '#d99a52' : '#4a3f37'); g.addColorStop(1, night ? '#a8733c' : '#2c2622');
    x.fillStyle = g; x.fillRect(0, gy, W, gh);
    for (let i = 0; i < W; i += 6 * px) if (rnd() < (night ? .9 : .6)) { x.fillStyle = night ? 'rgba(255,196,120,.6)' : 'rgba(240,172,96,.38)'; x.fillRect(i + 3, gy + gh * .3, 6 * px - 6, gh * .66); }
    const np = Math.max(2, Math.round(w / 6)); x.fillStyle = P.fin;
    for (let i = 0; i <= np; i++) x.fillRect(i * W / np - 4, gy, 8, gh);
    x.fillRect(0, gy + gh * .24, W, 3);
    x.fillStyle = P.cr; x.fillRect(0, gy - 6, W, 8); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, gy + 2, W, 3);
  });
  const texCache = {}, aniso = Math.min(8, ren.capabilities.getMaxAnisotropy());
  const ftex = (sty, w, f, night) => { const k = sty + w + '|' + f + (night ? 'n' : ''); if (!texCache[k]) { texCache[k] = facadeTex(sty, w, f, night); texCache[k].anisotropy = aniso; } return texCache[k]; };
  const letterTex = l => cnv(256, 256, (x, W, H) => { x.fillStyle = '#3f3027'; x.fillRect(0, 0, W, H); x.fillStyle = '#f1e6d4'; x.font = 'bold 190px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(l, W / 2, H / 2 + 10); });
  const towerMats = [];
  const roofM = S(0xc9bba6), frameM = S(0xf2ece2, .55), bronzeM = S(0x3f3026, .5), brownM = S(0x6a4430, .8), glassM = new THREE.MeshStandardMaterial({ color: 0x5d6b7a, roughness: .08, metalness: .55, transparent: true, opacity: .9 });
  const toW = (t, lx, lz) => { const c = Math.cos(t.rot), s = Math.sin(t.rot); return [t.x + lx * c + lz * s, t.z - lx * s + lz * c]; };
  const slabM = S(0xefe8dc, .7), slabGeo = new THREE.BoxGeometry(1, 1, 1);
  const signM = new THREE.MeshStandardMaterial({ map: cnv(128, 32, (x, W, H) => { x.fillStyle = '#3a2a20'; x.fillRect(0, 0, W, H); x.fillStyle = '#f1e6d4'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('vana', W / 2, H / 2 + 1); }), roughness: .6, emissive: 0xffe2b0, emissiveIntensity: .25 });
  const roofWood = S(0x7a5236, .8), sofaM = S(0xe2ddd4, .9), lights = [], signs = [];
  // a point on face i (0 = +x, 1 = −x, 2 = +z, 3 = −z), u metres from the left as seen from outside, `out` metres in front of it
  const onFace = (t, i, u, out) => [[t.w / 2 + out, t.d / 2 - u], [-t.w / 2 - out, -t.d / 2 + u], [-t.w / 2 + u, t.d / 2 + out], [t.w / 2 - u, -t.d / 2 - out]][i];
  Object.keys(TW).forEach(id => {
    const t = TW[id], H = BASE + t.f * FH; t.h = H;
    const q = Math.abs(Math.sin(t.rot)) > .5; t.hw = q ? t.d / 2 : t.w / 2; t.hd = q ? t.w / 2 : t.d / 2;
    const g = new THREE.Group(); g.position.set(t.x, 0, t.z); g.rotation.y = t.rot; siteG.add(g); t.g = g;
    const lens = [t.d, t.d, t.w, t.w];
    const mk = i => { const m = new THREE.MeshStandardMaterial({ map: ftex(t.sty[i], lens[i], t.f, false), roughness: .72, emissive: 0xffffff, emissiveIntensity: 0, transparent: true, opacity: 1 }); m.userData = { day: m.map, night: null, mkN: () => ftex(t.sty[i], lens[i], t.f, true) }; towerMats.push(m); return m; };
    const fm = [0, 1, 2, 3].map(mk); t.mats = fm;
    t.mesh = add(g, new THREE.BoxGeometry(t.w, H, t.d), [fm[0], fm[1], roofM, roofM, fm[2], fm[3]], 0, H / 2, 0, true);
    t.mesh.userData.tw = id;
    // relief: the cream frames stand out of the wall, balcony slabs, a canopy over the shops
    const sl = [], fins = [], fh = H - BASE, fy = BASE + fh / 2;
    t.sty.forEach((sty, i) => layout(sty, lens[i]).forEach(([ty, u0, ww]) => {
      const nx = i < 2;
      if (ty === 'L' || ty === 'f' || ty === 'P') (ty === 'f' ? [[u0 + ww / 2, ww]] : [[u0 + .3, .6], [u0 + ww - .3, .6]]).forEach(([u, fw]) => {
        const [lx, lz] = onFace(t, i, u, .6); fins.push(nx ? { x: lx, y: fy, z: lz, sx: 1.2, sy: fh, sz: fw } : { x: lx, y: fy, z: lz, sx: fw, sy: fh, sz: 1.2 });
      });
      if (ty === 'B' || ty === 'P') for (let k = 1; k <= t.f; k++) {
        const [lx, lz] = onFace(t, i, u0 + ww / 2, .7), y = BASE + k * FH - FH * .95;
        sl.push(nx ? { x: lx, y, z: lz, sx: 1.4, sy: .3, sz: ww } : { x: lx, y, z: lz, sx: ww, sy: .3, sz: 1.4 });
      }
    }));
    batch(slabGeo, slabM, sl, false, true, g);
    [0, 1, 2, 3].forEach(i => { for (let u = 4; u < lens[i] - 3; u += 7) { const [lx, lz] = onFace(t, i, u, .45); signs.push(i < 2 ? { x: lx, y: BASE - 1.1, z: lz, sx: .2, sy: .8, sz: 3.4 } : { x: lx, y: BASE - 1.1, z: lz, sx: 3.4, sy: .8, sz: .2 }); } });
    const sgn = batch(slabGeo, signM, signs.splice(0), false, false, g);
    batch(slabGeo, frameM, fins, false, true, g);
    add(g, new THREE.BoxGeometry(t.w + 2.6, .7, t.d + 2.6), frameM, 0, BASE + .35, 0, true);
    // roof: garden, a brown roof house and the thick white frame
    add(g, new THREE.BoxGeometry(t.w - 2, .6, t.d - 2), S(0xcfc6b6, .9), 0, H + .3, 0);
    { const sq0 = Math.min(t.w, t.d), cx = t.fr === 'x+' ? (t.w - sq0) / 2 : t.fr === 'x-' ? -(t.w - sq0) / 2 : 0, cz = t.fr === 'z+' ? (t.d - sq0) / 2 : t.fr === 'z-' ? -(t.d - sq0) / 2 : 0, h0 = H + .6, r = sq0 / 2 - 3;
      [[-1, -1], [1, 1]].forEach(([a, b]) => add(g, new THREE.BoxGeometry(r * .8, .1, r * .7), S(0x5f8a3c, .95), cx + a * r * .5, h0 + .05, cz + b * r * .55));
      [[-r * .7, r * .1], [r * .1, -r * .7], [r * .75, -r * .2], [-r * .2, r * .75]].forEach(([px, pz]) => { add(g, new THREE.BoxGeometry(2.6, 1, 1.4), roofWood, cx + px, h0 + .5, cz + pz, true); const [wx, wz] = toW(t, cx + px, cz + pz); tree(wx, wz, .55, null, h0 + .4); });
      [[-1, 0], [0, 1]].forEach(([a, b]) => { const sx = cx + a * r * .45 + b * r * .1, sz = cz + b * r * .45 - .5; add(g, new THREE.BoxGeometry(3.4, .7, 1.1), sofaM, sx, h0 + .35, sz, true); add(g, new THREE.BoxGeometry(3.4, .6, .3), sofaM, sx, h0 + .9, sz - .55); add(g, new THREE.BoxGeometry(1.4, .45, .9), roofWood, sx, h0 + .25, sz + 1.6); });
      add(g, new THREE.BoxGeometry(3.2, 1.2, 2.2), S(0x4a4440, .6), cx + r * .55, h0 + .6, cz + r * .55, true);
      [-.7, .7].forEach(o => add(g, new THREE.CylinderGeometry(.5, .5, .08, 12), S(0x151515, .5), cx + r * .55 + o, h0 + 1.24, cz + r * .55));
      for (let k = 0; k < 3; k++) for (let i = 0; i <= 22; i++) { const u = i / 22, a = -r + 2 * r * u; lights.push({ x: cx + (k === 1 ? a : -r + k * r), y: H + 3.4 - Math.sin(u * Math.PI) * .7, z: cz + (k === 1 ? -r * .2 : a), sx: .14, sy: .14, sz: .14 }); }
      lights.forEach(o => { if (!o.tw) { const [wx, wz] = toW(t, o.x, o.z); o.x = wx; o.z = wz; o.tw = 1; } }); }
    const sq = Math.min(t.w, t.d), ex = t.fr === 'x+' ? (t.w - sq) / 2 : t.fr === 'x-' ? -(t.w - sq) / 2 : 0, ez = t.fr === 'z+' ? (t.d - sq) / 2 : t.fr === 'z-' ? -(t.d - sq) / 2 : 0;
    t.fx = ex; t.fz = ez;
    add(g, new THREE.BoxGeometry(sq * .42, 3.8, sq * .34), brownM, ex - sq * .14, H + 1.9, ez - sq * .12, true);
    const top = H + 5.2, fw = sq + 1.6, fd = sq + 1.6;
    add(g, new THREE.BoxGeometry(fw + 1.6, 1.5, 1.6), frameM, ex, top, ez + fd / 2, true);
    add(g, new THREE.BoxGeometry(fw + 1.6, 1.5, 1.6), frameM, ex, top, ez - fd / 2, true);
    add(g, new THREE.BoxGeometry(1.6, 1.5, fd), frameM, ex + fw / 2, top, ez, true);
    add(g, new THREE.BoxGeometry(1.6, 1.5, fd), frameM, ex - fw / 2, top, ez, true);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => add(g, new THREE.BoxGeometry(1.4, 5.2, 1.4), frameM, ex + a * fw / 2, H + 2.6, ez + b * fd / 2, true));
    // pergolas and solar panels on the rest of the roof
    if (ex || ez) { const ox = -Math.sign(ex) * (t.w - sq) / 2, oz = -Math.sign(ez) * (t.d - sq) / 2, lw = ex ? t.w - sq : t.w, ld = ez ? t.d - sq : t.d;
      [-1, 1].forEach(sd => add(g, new THREE.BoxGeometry(ex ? lw * .3 : lw * .28, 3.4, ez ? ld * .3 : ld * .28), brownM, ox + (ex ? 0 : sd * lw * .28), H + 1.7, oz + (ez ? 0 : sd * ld * .28) + (ex ? sd * ld * .26 : 0), true));
      add(g, new THREE.BoxGeometry(ex ? lw * .6 : 2.4, .3, ez ? ld * .6 : 2.4), S(0x2c4f8f, .3, .5), ox, H + 1, oz); }
    bed(t.x - t.hw + 1.5, t.z - t.hd + 1.5, t.hw * 2 - 3, t.hd * 2 - 3, 34, H + .3);
    [[-t.w / 4, t.d / 4, 3.2], [t.w / 4, -t.d / 5, 3.6], [t.w * .3, t.d * .3, 2.8]].forEach(([lx, lz, h]) => { const [wx, wz] = toW(t, lx, lz); palm(wx, wz, h, H + .6); });
    const lt = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: letterTex(id) }));
    if (t.fr === 'z-') { lt.position.set(0, H - 2.6, -t.d / 2 - .8); lt.rotation.y = Math.PI; } else lt.position.set(t.fr === 'z+' ? 0 : t.fx, H - 2.6, t.d / 2 + .8); g.add(lt);
  });

  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffd78a });
  const bulbs = batch(new THREE.SphereGeometry(1, 6, 4), bulbM, lights, false, false);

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
  // the shop podium joins the towers at street level
  [].forEach(([l, r]) => {
    if (l === TW.C || l === TW.E && r === TW.F) { pod(r.x, (r.z - r.hd + l.z + l.hd) / 2, r.w - 4, Math.max(1, (r.z - r.hd) - (l.z + l.hd))); return; }
    const x0 = l.x + l.hw, x1 = r.x - r.hw, z0 = Math.max(l.z - l.hd, r.z - r.hd), z1 = Math.min(l.z + l.hd, r.z + r.hd);
    if (x1 - x0 > .5) pod((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0 - 4);
  });
  const signTex = cnv(512, 96, (x, W, H) => { x.fillStyle = '#3f3027'; x.fillRect(0, 0, W, H); x.fillStyle = '#efe4d2'; x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VANA TOWERS', W / 2, H / 2 + 3); });
  const ent = add(siteG, new THREE.BoxGeometry(24, 1.2, 6), frameM, 40, 7.2, 35, true); ent.userData.am = 'entrance';
  const sg = add(siteG, new THREE.BoxGeometry(14, 2.6, .4), new THREE.MeshBasicMaterial({ map: signTex }), 40, 9.1, 38.2); sg.userData.am = 'entrance';
  [[29, 37], [51, 37]].forEach(p => add(siteG, new THREE.BoxGeometry(1, 6.6, 1), bronzeM, p[0], 3.3, p[1], true));
  const entGlass = add(siteG, new THREE.BoxGeometry(20, .3, 5), glassM, 40, 7.95, 35); entGlass.userData.am = 'entrance';
  [ent, sg, entGlass].forEach(o => podium.push(o));
  // gatehouses fill the two openings between the back building and the wings
  const gateM = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: .5, metalness: .4, transparent: true, opacity: .85 });
  [[TW.A, TW.E], [TW.F, TW.B]].forEach(([l, r]) => {
    const x0 = l.x + l.hw, x1 = r.x - r.hw, gx = (x0 + x1) / 2, gw = x1 - x0, gz = TW.E.z;
    add(siteG, new THREE.BoxGeometry(gw, .12, TW.E.d + 20), S(0xd6ccbb, .9), gx, .1, gz + 6);
    const hse = add(siteG, new THREE.BoxGeometry(gw - 4, 7, 14), frameM, gx, 3.5, gz - 8, true); hse.userData.am = 'entrance'; podium.push(hse);
    add(siteG, new THREE.BoxGeometry(gw - 6, 3.5, 12), glassM, gx, 1.8, gz - 8);
    for (let i = 0; i < 8; i++) add(siteG, new THREE.BoxGeometry(gw - 3, .35, .5), brownM, gx, 7.4, gz - 14 + i * 1.7);
    [-1, 1].forEach(sd => add(siteG, new THREE.BoxGeometry(1.2, 7, 1.2), frameM, gx + sd * (gw / 2 - 1.2), 3.5, gz + 10, true));
    add(siteG, new THREE.BoxGeometry(gw - 1, 1.2, 1.6), frameM, gx, 7, gz + 10, true);
    add(siteG, new THREE.BoxGeometry(gw - 3.6, 4, .15), gateM, gx, 2.1, gz + 10);
  });

  /* ================= courtyard garden ================= */
  // a long garden between the back row and the front street, with stepped pools, lawns and a sports court
  const GX0 = -63, GX1 = 63, GZ0 = -26, GZ1 = 34, PAD = [8, 24];
  const POOLS = [[-22, 6, 20, 7], [-2, 6, 12, 7], [17, 6, 18, 7]];
  const inPool = (x, z, m) => POOLS.some(p => Math.abs(x - p[0]) < p[2] / 2 + m && Math.abs(z - p[1]) < p[3] / 2 + m);
  const free = (x, z, m) => { m = m === undefined ? 3 : m; for (const k in TW) { const t = TW[k]; if (Math.abs(x - t.x) < t.hw + m && Math.abs(z - t.z) < t.hd + m) return false; } if (z > 17 && x > -45 && x < 15) return false; return !inPool(x, z, 2); };
  const paveTex = rep(cnv(256, 256, (x, W, H) => { x.fillStyle = '#c4bcae'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(120,110,100,.25)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, H); x.stroke(); x.beginPath(); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); } }), 40, 26);
  const court = add(siteG, new THREE.PlaneGeometry(GX1 - GX0, GZ1 - GZ0), new THREE.MeshStandardMaterial({ map: paveTex, roughness: .9 }), (GX0 + GX1) / 2, .06, (GZ0 + GZ1) / 2); court.rotation.x = -Math.PI / 2; court.receiveShadow = true; court.userData.am = 'garden';
  const waterM = new THREE.MeshStandardMaterial({ color: 0x4e9ccc, roughness: .05, metalness: .25 });
  const pools = POOLS.map(([x, z, w, d]) => { add(siteG, new THREE.BoxGeometry(w + 2, .4, d + 2), frameM, x, .2, z, true); const m = add(siteG, new THREE.BoxGeometry(w, .5, d), waterM, x, .3, z); m.userData.am = 'garden'; return m; });
  const w1 = pools[0], w2 = pools[1];
  for (let gx = GX0 + 8; gx <= GX1 - 7; gx += 11) for (let gz = GZ0 + 5; gz <= GZ1 - 8; gz += 10) {
    if (!free(gx, gz, 5) || inPool(gx, gz, 6)) continue;
    const w = 8 + rnd() * 3, d = 5 + rnd() * 1.5;
    planters.push({ x: gx, y: .5, z: gz, sx: w, sy: 1, sz: d });
    grass.push({ x: gx, y: 1.02, z: gz, sx: w - .6, sy: .05, sz: d - .6, c: rnd() < .3 ? '#86a052' : '#5a8638' });
    if (rnd() < .6) bed(gx - w / 2 + .8, gz - d / 2 + .8, w - 1.6, d - 1.6, 8, 1);
    const r = rnd(); if (r < .35) palm(gx + (rnd() - .5) * 3, gz, 7 + rnd() * 3, 1); else tree(gx + (rnd() - .5) * 3, gz, .9 + rnd() * .3, r < .6 ? (rnd() < .5 ? '#d77fa1' : '#c8553d') : null, 1);
  }
  const pl = batch(new THREE.BoxGeometry(1, 1, 1), S(0x3f3d3a, .7), planters, false, true); pl.userData.am = 'garden';
  const gr = batch(new THREE.BoxGeometry(1, 1, 1), S(0xffffff, .95), grass, true, false); gr.userData.am = 'garden';
  const padTex = cnv(256, 512, (x, W, H) => { x.fillStyle = '#2f6fa8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineWidth = 5; x.strokeRect(10, 10, W - 20, H - 20); x.beginPath(); x.moveTo(10, H / 2); x.lineTo(W - 10, H / 2); x.moveTo(W / 2, H * .22); x.lineTo(W / 2, H * .78); x.moveTo(10, H * .22); x.lineTo(W - 10, H * .22); x.moveTo(10, H * .78); x.lineTo(W - 10, H * .78); x.stroke(); });
  const pad = add(siteG, new THREE.PlaneGeometry(10, 20), new THREE.MeshStandardMaterial({ map: padTex, roughness: .8 }), PAD[0], .12, PAD[1]); pad.rotation.x = -Math.PI / 2; pad.rotation.z = Math.PI / 2; pad.userData.am = 'padel';
  { const fb = add(siteG, new THREE.PlaneGeometry(18, 10), S(0x4f9a45, .9), -34, .12, 24); fb.rotation.x = -Math.PI / 2; fb.userData.am = 'padel'; const rc = add(siteG, new THREE.PlaneGeometry(12, 10), S(0x9a3a2a, .9), -15, .12, 24); rc.rotation.x = -Math.PI / 2;  }
  const fenceM = new THREE.MeshStandardMaterial({ color: 0xcfe3ee, transparent: true, opacity: .22, roughness: .1 });
  add(siteG, new THREE.BoxGeometry(18.4, 3.5, 10.4), fenceM, -34, 1.75, 24);
  const fence = add(siteG, new THREE.BoxGeometry(20.4, 3.5, 10.4), fenceM, PAD[0], 1.75, PAD[1]); fence.userData.am = 'padel';
  [[-10.2, -5.2], [-10.2, 5.2], [10.2, -5.2], [10.2, 5.2], [0, -5.2], [0, 5.2]].forEach(p => add(siteG, new THREE.BoxGeometry(.18, 3.6, .18), S(0x222222), PAD[0] + p[0], 1.8, PAD[1] + p[1]));
  for (let i = 0; i < 8; i++) { const bx = GX0 + 10 + i * 15; if (free(bx, 27, 1)) add(siteG, new THREE.BoxGeometry(2.4, .45, .6), S(0x9a7552), bx, .5, 27, true); }
  for (let i = 0; i < 12; i++) { const px = GX0 + 4 + i * 10.5; if (free(px, 31, 1)) palm(px, 31, 8 + rnd() * 3); }
  

  /* ================= streets, villas, park ================= */
  const roadTex = rep(cnv(256, 128, (x, W, H) => { x.fillStyle = '#3d3e40'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8e8e8'; x.fillRect(0, H / 2 - 2, W * .55, 4); }), 30, 1);
  const roadM = (len, off) => { const t = roadTex.clone(); t.needsUpdate = true; t.repeat.set(len / 24, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: .95, polygonOffset: off > 0, polygonOffsetFactor: -off, polygonOffsetUnits: -4 * off }); };
  const roadAt = (x, z, len, wd, alongZ, off) => { const r = add(siteG, new THREE.PlaneGeometry(len, wd), roadM(len, off), x, .08, z); r.rotation.x = -Math.PI / 2; if (alongZ) r.rotation.z = Math.PI / 2; r.receiveShadow = true; return r; };
  // the front street (left in the render) and the right-hand boulevard meet at tower D
  const road = roadAt(-60, 52, 800, 24, false, 0), road2 = roadAt(112, -60, 800, 24, true, 1);
  roadAt(-6, -78, 220, 14, false, 1); roadAt(-112, 0, 600, 16, true, 2);
  const kerb = S(0xd8cfbf), medM = S(0x5a8638);
  [[-152, 38, 496, 4], [-152, 66, 496, 4], [280, 38, 312, 4], [280, 66, 312, 4]].forEach(([x, z, l, w]) => add(siteG, new THREE.BoxGeometry(l, .25, w), kerb, x, .15, z));
  [[97.5, -180, 5, 440], [126, -180, 4, 440], [97.5, 233, 5, 334], [126, 233, 4, 334]].forEach(([x, z, w, l]) => add(siteG, new THREE.BoxGeometry(w, .25, l), kerb, x, .15, z));
  add(siteG, new THREE.BoxGeometry(496, .35, 2.4), medM, -152, .2, 52); add(siteG, new THREE.BoxGeometry(310, .35, 2.4), medM, 280, .2, 52);
  add(siteG, new THREE.BoxGeometry(2.4, .35, 438), medM, 112, .2, -181); add(siteG, new THREE.BoxGeometry(2.4, .35, 334), medM, 112, .2, 233);
  for (let x = -390; x < 96; x += 22) palm(x, 52, 9 + rnd() * 3);
  for (let z = -380; z < 36; z += 20) (rnd() < .5 ? palm(112, z, 9 + rnd() * 2) : tree(112, z, 1.1, null));
  for (let z = -60; z < 34; z += 14) tree(98, z, 1.15, rnd() < .2 ? '#d77fa1' : null);
  // café umbrellas at the corner of tower D
  const cafe = (x, z) => { add(siteG, new THREE.CylinderGeometry(.06, .06, 2.6, 5), S(0x333333), x, 1.3, z); add(siteG, new THREE.ConeGeometry(1.7, .8, 10), S(0xf1ece2, .8), x, 2.8, z, true); add(siteG, new THREE.CylinderGeometry(.6, .6, .08, 10), roofWood, x, .8, z); [-1, 1].forEach(s2 => add(siteG, new THREE.BoxGeometry(.5, .5, .5), roofWood, x + s2 * 1, .3, z)); };
  for (let i = 0; i < 6; i++) cafe(-92 + i * 4.6, 38.5);
  for (let i = 0; i < 5; i++) { cafe(61, -6 + i * 5); cafe(-61, -6 + i * 5); }
  for (let i = 0; i < 6; i++) { const ux = 68 + i * 4.6; add(siteG, new THREE.CylinderGeometry(.6, .6, .08, 10), roofWood, ux, .8, 38.5); add(siteG, new THREE.CylinderGeometry(.06, .06, 2.6, 5), S(0x333333), ux, 1.3, 38.5); add(siteG, new THREE.ConeGeometry(1.7, .8, 10), S(0xf1ece2, .8), ux, 2.8, 38.5, true); }
  // low villas around the project, as in the render
  const villaTex = cnv(128, 64, (x, W, H) => { x.fillStyle = '#e8dfce'; x.fillRect(0, 0, W, H); x.fillStyle = '#4a4744'; [[12, 10], [52, 10], [92, 10], [12, 38], [92, 38]].forEach(([a, b]) => x.fillRect(a, b, 22, 16)); x.fillStyle = '#7a5a40'; x.fillRect(56, 36, 16, 28); x.fillStyle = 'rgba(0,0,0,.15)'; x.fillRect(0, 30, W, 3); });
  const vSide = new THREE.MeshStandardMaterial({ map: villaTex, roughness: .85 }), vRoof = S(0xd9cfbd, .9), villas = [], vtops = [];
  const villaArea = (x0, x1, z0, z1) => { for (let x = x0; x <= x1; x += 19) for (let z = z0; z <= z1; z += 17) { if (rnd() < .1) continue; villas.push({ x, y: 3.6, z, sx: 13, sy: 7.2, sz: 11 }); vtops.push({ x: x + 3, y: 8.4, z: z - 2, sx: 5, sy: 2.4, sz: 5 }); if (rnd() < .5) tree(x - 8, z + 6, .9, null); } };
  villaArea(138, 290, -200, 30); villaArea(138, 290, 76, 190); villaArea(-300, 100, -250, -92); villaArea(-300, -130, -80, 30);
  batch(new THREE.BoxGeometry(1, 1, 1), [vSide, vSide, vRoof, vRoof, vSide, vSide], villas, false, true);
  batch(new THREE.BoxGeometry(1, 1, 1), [vSide, vSide, vRoof, vRoof, vSide, vSide], vtops, false, true);
  // the park across the front street
  const park = add(siteG, new THREE.PlaneGeometry(300, 120), S(0x6f9a45, .95), -110, .05, 130); park.rotation.x = -Math.PI / 2; park.receiveShadow = true;
  const plaza = add(siteG, new THREE.CircleGeometry(16, 32), S(0xd9cdb8, .9), -90, .1, 112); plaza.rotation.x = -Math.PI / 2;
  add(siteG, new THREE.BoxGeometry(300, .12, 4), S(0xd9cdb8, .9), -110, .1, 112); add(siteG, new THREE.BoxGeometry(4, .12, 120), S(0xd9cdb8, .9), -90, .1, 130);
  for (let i = 0; i < 46; i++) { const x = -255 + rnd() * 290, z = 74 + rnd() * 110; if (Math.abs(z - 112) < 4 || Math.abs(x + 90) < 4 || Math.hypot(x + 90, z - 112) < 18) continue; rnd() < .35 ? palm(x, z, 8 + rnd() * 3) : tree(x, z, 1 + rnd() * .4, rnd() < .2 ? '#d77fa1' : null); }
  for (let i = 0; i < 10; i++) bed(-250 + rnd() * 270, 78 + rnd() * 96, 10, 6, 40, 0);
  bed(GX0 + 2, 32, GX1 - GX0 - 4, 3, 260, 0);

  // build instanced vegetation last
  const frondGeo = new THREE.BoxGeometry(.9, .06, 4.2); frondGeo.translate(0, 0, 2.1);
  batch(new THREE.CylinderGeometry(.22, .34, 1, 6), S(0x7a6048), trunks, false, true);
  batch(frondGeo, S(0xffffff, .8), fronds, true, true);
  batch(new THREE.SphereGeometry(1, 10, 8), S(0xffffff, .9), crowns, true, true);
  batch(new THREE.SphereGeometry(1, 6, 5), S(0xffffff, .7), flowers, true, false);

  const hl = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xc2a04d, transparent: true, opacity: .7, depthWrite: false }));
  hl.visible = false; siteG.add(hl);

  /* ================= camera ================= */
  const cv = { tx: 0, ty: 26, tz: -10, az: .62, po: 1.1, di: 320 };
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
    fly({ tx: 0, ty: 26, tz: -10, po: 1.1, az: near(.62), di: box.clientWidth < 560 ? 520 : 320 });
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
