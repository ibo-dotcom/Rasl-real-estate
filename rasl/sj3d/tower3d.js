// Siraj Towers — interactive 3D model (three.js r128)
// Site → tower → floor → apartment → inside (dollhouse / 360°) + CRM (unit status & leads, owner only)
(function () {
  const box = document.getElementById('m3d');
  const FAIL = k => { try { window.SIRAJ3D_FAIL && window.SIRAJ3D_FAIL(k); } catch (e) { } };
  if (!box || !window.THREE || !THREE.OrbitControls) { FAIL(window.THREE ? 'net' : 'gl'); return; }
  // phones and tablets get a lighter renderer so the model stays smooth and does not run out of memory
  const LOW = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || Math.min(screen.width, screen.height) < 820;
  const T = THREE;
  const FLOOR = 3.2, COM = 4.5;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = v => '$' + Math.round(v).toLocaleString('en-US');

  // ---------------- data ----------------
  // price list (A2): code -> [type, area m², price, down, after 1 yr, handover, monthly, plan image]
  const P = {
    '0+1': ['0+1', 90, 79000, 16000, 12000, 16000, 400, 'p_0plus1'],
    '1+1 A': ['1+1', 122, 102000, 20000, 16000, 20000, 550, 'p_a_1plus1'],
    '1+1 B': ['1+1', 98, 82000, 17000, 13000, 17000, 400, 'p_b_1plus1'],
    '2+1 A': ['2+1', 169, 149000, 30000, 22500, 30500, 800, 'p_a_2plus1'],
    '2+1 B': ['2+1', 158, 139000, 28000, 21000, 28000, 700, 'p_b_2plus1'],
    '2+1 C': ['2+1', 162, 143000, 29000, 21000, 29000, 750, 'p_c_2plus1'],
    '2+1 D': ['2+1', 134, 118000, 24000, 18000, 24000, 600, 'p_d_2plus1'],
    '2+1 E': ['2+1', 161, 142000, 29000, 21000, 29000, 750, 'p_e_2plus1'],
    '3+1 A': ['3+1', 214, 188000, 38000, 28000, 38000, 1000, 'p_a_3plus1'],
    '3+1 B1': ['3+1', 222, 195000, 39000, 30000, 39500, 1000, 'p_b1_3plus1'],
    '3+1 B2': ['3+1', 217, 191000, 38000, 29500, 38500, 1000, 'p_b2_3plus1'],
    '3+1 C': ['3+1', 201, 177000, 35000, 27500, 35500, 950, 'p_c_3plus1'],
    '3+1 D1': ['3+1', 208, 183000, 37000, 27500, 37500, 950, 'p_d1_3plus1'],
    '3+1 D2': ['3+1', 209, 184000, 37000, 28500, 37500, 950, 'p_d2_3plus1'],
    '4+1': ['4+1', 254, 224000, 44000, 33500, 44500, 1200, 'p_4plus1']
  };
  const ROOMS = { '0+1': 'ستۆدیۆ', '1+1': '1 ژووری نووستن', '2+1': '2 ژووری نووستن', '3+1': '3 ژووری نووستن', '4+1': '4 ژووری نووستن' };
  // typical floor (site-plan drawing): slot -> [code, x0, z0, x1, z1] in tower-local metres (−z = north)
  const LAY = {
    AD: { w: 32, d: 44, core: [-7, -7, 7, 7], u: [
      ['3+1 C', -16, -22, -3.5, -7], ['2+1 D', -3.5, -22, 4.5, -7], ['2+1 A', 4.5, -22, 16, -7], ['2+1 C', 7, -7, 16, 8],
      ['3+1 D2', 3.5, 8, 16, 22], ['1+1 B', -3.5, 8, 3.5, 22], ['3+1 D1', -16, 8, -3.5, 22], ['2+1 E', -16, -7, -7, 8]] },
    BC: { w: 58, d: 28, core: [-6, -2, 6, 2], u: [
      ['4+1', -29, 2, -11, 14], ['3+1 A', -29, -14, -12, -2], ['1+1 A', -12, -14, -2, -2], ['2+1 B', -2, -14, 11, -2],
      ['3+1 B2', 11, -14, 29, -2], ['3+1 B1', 11, 2, 29, 14], ['2+1 B', -2, 2, 11, 14], ['0+1', -11, 2, -2, 14]] }
  };
  const TOWERS = [
    { id: 'D', x: -51, z: -27, lay: 'AD', mir: false, com: 1, res: 30 },
    { id: 'A', x: 51, z: -27, lay: 'AD', mir: true, com: 2, res: 28 },
    { id: 'C', x: -36, z: 29, lay: 'BC', mir: false, com: 2, res: 28 },
    { id: 'B', x: 36, z: 29, lay: 'BC', mir: true, com: 2, res: 28 }
  ];
  TOWERS.forEach(t => { const L = LAY[t.lay]; t.w = L.w; t.d = L.d; t.podH = t.com * COM; t.top = t.podH + t.res * FLOOR; });
  const TBY = Object.fromEntries(TOWERS.map(t => [t.id, t]));
  const unitOf = (t, slot) => { const u = LAY[t.lay].u[slot - 1]; return { code: u[0], p: P[u[0]] }; };
  const uid = (t, f, s) => t + '-' + f + '-' + s;

  // ---------------- status (CRM) ----------------
  const ST = { available: ['بەردەستە', '#2e9b5f'], reserved: ['حجزکراوە', '#e0a526'], sold: ['فرۆشراوە', '#c4473a'], na: ['بۆ فرۆشتن نییە', '#8a8478'] };
  // inside Rasl Real Estate Global: statuses come from Rasl's sales records and a flat opens Rasl's own unit card
  const RASL = !!window.SIRAJ_RASL;
  const pad2 = n => String(n).padStart(2, '0');
  // picture paths: the copy inside Rasl Real Estate Global maps names to its own files
  const IMG = n => (window.SJ_IMG && window.SJ_IMG[n]) || ('img/' + n);
  const raslCode = (t, f, s) => t + '-' + pad2(f) + '-' + pad2(s);
  const status = {};          // uid -> available|reserved|sold
  let statusKnown = false, statusFrom = '', db = null, isAdmin = false, leads = [];
  const stOf = id => statusKnown ? (status[id] || 'available') : null;

  // ---------------- renderer / scene ----------------
  let W = box.clientWidth || innerWidth, H = box.clientHeight || innerHeight;
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { FAIL('gl'); return; }
  if (!renderer.getContext()) { FAIL('gl'); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LOW ? 1.5 : 2));
  renderer.setSize(W, H);
  renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); FAIL('lost'); }, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.93;
  renderer.localClippingEnabled = true;
  box.prepend(renderer.domElement);
  const pmrem = new T.PMREMGenerator(renderer);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(40, W / H, 1.5, 4000);   // near plane 1.5 m outside: no flicker between ground layers
  const HOME = new T.Vector3(150, 175, 255), HOMET = new T.Vector3(0, 30, -4);
  camera.position.copy(HOME);
  const controls = new T.OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOMET);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.autoRotate = false; controls.autoRotateSpeed = 0.5;
  controls.minDistance = 12; controls.maxDistance = 950;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.update();

  const hemi = new T.HemisphereLight(0xe6f0ff, 0x6b6a55, 0.55); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffefd2, 1.25);
  sun.position.set(-160, 240, 150); sun.castShadow = true; sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, near: 50, far: 700 });
  sun.shadow.bias = -0.0005; scene.add(sun);

  function skyTex(night) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 512;
    const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512);
    if (night) { gr.addColorStop(0, '#050a16'); gr.addColorStop(0.42, '#0f1d36'); gr.addColorStop(0.5, '#3a3040'); gr.addColorStop(0.53, '#1a1a1f'); gr.addColorStop(1, '#0c0c10'); }
    else { gr.addColorStop(0, '#6f9cc9'); gr.addColorStop(0.42, '#b9d3e8'); gr.addColorStop(0.5, '#eef0ea'); gr.addColorStop(0.53, '#a8a99b'); gr.addColorStop(1, '#6b6c60'); }
    g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
    const t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; t.encoding = T.sRGBEncoding; return t;
  }
  const SKY = { day: skyTex(false), night: skyTex(true) };
  const ENV = { day: pmrem.fromEquirectangular(SKY.day).texture, night: pmrem.fromEquirectangular(SKY.night).texture };

  const glowList = [];                                   // {m, day, nite}
  const glow = (m, day, nite) => { glowList.push({ m, day, nite }); return m; };

  // ---------------- facade textures ----------------
  function facadeCanvas(lit) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d'), cw = 64, ch = 64;
    if (!lit) { g.fillStyle = '#9a9b99'; g.fillRect(0, 0, 512, 512); }
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const x = k * cw, y = r * ch, stone = (k % 4 === 3);
      const wx = x + 4, wy = y + 4, ww = cw - 8, wh = ch - 14;          // glass: slab edge hides the bottom 8 px
      if (lit) {
        g.fillStyle = '#000'; g.fillRect(x, y, cw, ch);
        if (!stone && Math.random() < 0.55) {
          const t = Math.random();
          g.fillStyle = t < 0.75 ? '#ffcf8a' : (t < 0.93 ? '#fff0d2' : '#c4dcff');
          g.globalAlpha = 0.45 + Math.random() * 0.55; g.fillRect(wx, wy, ww, wh); g.globalAlpha = 1;
        }
      } else if (stone) {
        // light grey porcelain panel with fine joints
        g.fillStyle = '#b4b1aa'; g.fillRect(x + 1, y, cw - 2, ch);
        g.fillStyle = '#9f9c95'; g.fillRect(x + 1, y + ch / 2 - 1, cw - 2, 2); g.fillRect(x + cw / 2 - 1, y, 2, ch);
        g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 1, y, 2, ch);
      } else {
        // floor-to-ceiling tinted glass with a soft sky reflection
        const gr = g.createLinearGradient(wx, wy, wx + ww * 0.6, wy + wh);
        gr.addColorStop(0, '#3e5163'); gr.addColorStop(0.45, '#243341'); gr.addColorStop(1, '#121b24');
        g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
        g.fillStyle = 'rgba(200,220,235,.08)'; g.beginPath(); g.moveTo(wx, wy + wh * 0.55); g.lineTo(wx + ww * 0.45, wy); g.lineTo(wx + ww * 0.7, wy); g.lineTo(wx, wy + wh * 0.95); g.fill();
        g.strokeStyle = '#2a2e33'; g.lineWidth = 2; g.strokeRect(wx, wy, ww, wh);
        g.fillStyle = '#2a2e33'; g.fillRect(x + cw / 2 - 1, wy, 2, wh); g.fillRect(wx, wy + wh * 0.82, ww, 1.5);
      }
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    if (!lit) t.encoding = T.sRGBEncoding;
    t.repeat.set(1 / 24, 1 / (8 * FLOOR));
    return t;
  }
  const FAC = facadeCanvas(false), LIT = facadeCanvas(true);
  // dark glass curtain wall of the vertical spine: 2 bays wide, 8 floors per tile
  function spineCanvas(lit) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 512;
    const g = c.getContext('2d');
    if (!lit) {
      const gr = g.createLinearGradient(0, 0, 128, 512); gr.addColorStop(0, '#1f2b37'); gr.addColorStop(1, '#0b1117');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
      g.fillStyle = 'rgba(190,210,225,.07)'; for (let i = 0; i < 6; i++) g.fillRect(0, i * 90 + 20, 128, 22);
      g.fillStyle = '#4a525a'; for (let r = 0; r <= 8; r++) g.fillRect(0, r * 64 - 1, 128, 3);
      g.fillStyle = '#353c43'; g.fillRect(63, 0, 2, 512); g.fillRect(0, 0, 2, 512); g.fillRect(126, 0, 2, 512);
    } else {
      g.fillStyle = '#000'; g.fillRect(0, 0, 128, 512);
      for (let r = 0; r < 8; r++) for (let k = 0; k < 2; k++) if (Math.random() < 0.35) {
        g.fillStyle = Math.random() < 0.8 ? '#ffcf8a' : '#fff0d2'; g.globalAlpha = 0.35 + Math.random() * 0.5;
        g.fillRect(k * 64 + 4, r * 64 + 6, 56, 50); g.globalAlpha = 1;
      }
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4;
    if (!lit) t.encoding = T.sRGBEncoding;
    return t;
  }
  const SPN = spineCanvas(false), SPL = spineCanvas(true);

  function rrShape(w, d, r) {
    const s = new T.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2, d / 2);
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  }
  function slabGeo(w, d, r, h, hole) {
    const s = rrShape(w, d, r);
    if (hole) s.holes.push(rrShape(hole[0], hole[1], hole[2]));
    const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); return g;
  }
  function instanced(geo, mat, ys, g) {
    const m = new T.InstancedMesh(geo, mat, ys.length), mx = new T.Matrix4();
    ys.forEach((y, i) => { mx.makeTranslation(0, y, 0); m.setMatrixAt(i, mx); });
    g.add(m); return m;
  }

  // ---------------- towers ----------------
  const pickTowers = [];
  TOWERS.forEach(t => {
    const g = new T.Group(); g.position.set(t.x, 0, t.z); scene.add(g); t.g = g;
    t.clip = new T.Plane(new T.Vector3(0, -1, 0), 1e5);
    const cp = [t.clip];
    const M = t.mats = {
      fac: glow(new T.MeshStandardMaterial({ map: FAC.clone(), emissiveMap: LIT.clone(), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.45, metalness: 0.05, envMapIntensity: 0.35, clippingPlanes: cp }), 0, 1),
      white: new T.MeshStandardMaterial({ color: 0xe9e8e4, roughness: 0.65, envMapIntensity: 0.45, clippingPlanes: cp }),
      glass: new T.MeshStandardMaterial({ color: 0x5f7c8a, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.4, depthWrite: false, envMapIntensity: 0.7, clippingPlanes: cp }),
      deck: new T.MeshStandardMaterial({ color: 0x9d9a93, roughness: 0.85, envMapIntensity: 0.5, clippingPlanes: cp }),
      rail: new T.MeshStandardMaterial({ color: 0xc9cccc, roughness: 0.35, metalness: 0.6, clippingPlanes: cp }),
      led: glow(new T.MeshStandardMaterial({ color: 0xd9b26a, emissive: 0xffc46b, emissiveIntensity: 0.6, roughness: 0.5, clippingPlanes: cp }), 0.6, 2.2),
      gold: glow(new T.MeshStandardMaterial({ color: 0xcfa862, roughness: 0.32, metalness: 0.55, emissive: 0xffc46b, emissiveIntensity: 0.08, envMapIntensity: 0.7, clippingPlanes: cp }), 0.08, 1.1),
      spine: glow(new T.MeshStandardMaterial({ map: SPN.clone(), roughness: 0.2, metalness: 0.3, envMapIntensity: 0.18, emissiveMap: SPL.clone(), emissive: 0xffffff, emissiveIntensity: 0, clippingPlanes: cp }), 0, 0.8),
      shop: glow(new T.MeshStandardMaterial({ color: 0x3d4d5a, roughness: 0.12, metalness: 0.6, emissive: 0xffd49a, emissiveIntensity: 0.06, clippingPlanes: cp }), 0.06, 0.75),
      hedge: new T.MeshStandardMaterial({ color: 0x4f7d3a, roughness: 0.95, clippingPlanes: cp })
    };
    [M.fac.map, M.fac.emissiveMap].forEach(tx => { tx.needsUpdate = true; tx.repeat.copy(FAC.repeat); tx.offset.set(Math.random(), 0); });
    [M.spine.map, M.spine.emissiveMap].forEach(tx => { tx.needsUpdate = true; tx.repeat.set(1, (t.res * FLOOR + 2.5) / (8 * FLOOR)); });
    // podium (commercial floors) with shopfront and canopies
    const pod = new T.Mesh(slabGeo(t.w + 6, t.d + 6, 4, t.podH), M.shop); pod.castShadow = pod.receiveShadow = true; g.add(pod);
    for (let i = 1; i <= t.com; i++) { const c = new T.Mesh(slabGeo(t.w + 7.5, t.d + 7.5, 4.5, 0.6), M.white); c.position.y = i * COM - 0.6; g.add(c); }
    const pl = new T.Mesh(slabGeo(t.w + 7, t.d + 7, 4.5, 1.1, [t.w + 4, t.d + 4, 3]), M.hedge); pl.position.y = t.podH; g.add(pl);
    // tower body (rounded), facade texture in world-metre UVs
    const bodyH = t.res * FLOOR;
    const body = new T.Mesh(slabGeo(t.w - 2.6, t.d - 2.6, 4, bodyH), [M.white, M.fac]);
    body.position.y = t.podH; body.castShadow = body.receiveShadow = true; body.userData.t = t; g.add(body); pickTowers.push(body); t.body = body;
    // balconies: white slab + gold LED line + glass railing, every floor
    const ys = [], ysr = [];
    for (let i = 0; i <= t.res; i++) { ys.push(t.podH + i * FLOOR); if (i < t.res) ysr.push(t.podH + i * FLOOR + 0.42); }
    const sl = instanced(slabGeo(t.w + 1.2, t.d + 1.2, 6, 0.42), [M.deck, M.white], ys, g); sl.castShadow = sl.receiveShadow = true;
    instanced(slabGeo(t.w + 1.26, t.d + 1.26, 6.03, 0.14, [t.w + 0.95, t.d + 0.95, 5.85]), M.led, ys.map(y => y - 0.04), g);
    instanced(slabGeo(t.w + 1.0, t.d + 1.0, 5.9, 1.05, [t.w + 0.88, t.d + 0.88, 5.84]), M.glass, ysr, g);
    instanced(slabGeo(t.w + 1.04, t.d + 1.04, 5.92, 0.07, [t.w + 0.84, t.d + 0.84, 5.82]), M.rail, ysr.map(y => y + 1.05), g);
    // dark glass spine on both long facades, framed in gold
    const long = t.w >= t.d ? 'x' : 'z', sw = 7, sd = 2.2;
    [-1, 1].forEach(s => {
      const sp = new T.Mesh(long === 'x' ? new T.BoxGeometry(sw, bodyH + 2.5, sd) : new T.BoxGeometry(sd, bodyH + 2.5, sw), M.spine);
      if (long === 'x') sp.position.set(0, t.podH + bodyH / 2 + 1.2, s * (t.d / 2 - 0.4)); else sp.position.set(s * (t.w / 2 - 0.4), t.podH + bodyH / 2 + 1.2, 0);
      sp.castShadow = true; g.add(sp);
      [-1, 1].forEach(e => {
        const f = new T.Mesh(new T.BoxGeometry(0.35, bodyH + 2.5, 0.35), M.gold);
        if (long === 'x') f.position.set(e * sw / 2, sp.position.y, s * (t.d / 2 + 0.75)); else f.position.set(s * (t.w / 2 + 0.75), sp.position.y, e * sw / 2);
        g.add(f);
      });
    });
    // gold vertical lines at the corners of the short facades
    [-1, 1].forEach(a => [-1, 1].forEach(b => {
      const f = new T.Mesh(new T.BoxGeometry(0.3, bodyH, 0.3), M.gold);
      if (long === 'x') f.position.set(a * (t.w / 2 - 6), t.podH + bodyH / 2, b * (t.d / 2 + 0.62)); else f.position.set(a * (t.w / 2 + 0.62), t.podH + bodyH / 2, b * (t.d / 2 - 6));
      g.add(f);
    }));
    // crown: roof garden + white pergola with glowing gold ring
    const roof = new T.Mesh(slabGeo(t.w - 2.6, t.d - 2.6, 4, 1.2), M.hedge); roof.position.y = t.top; g.add(roof);
    const ring = new T.Mesh(slabGeo(t.w + 1.6, t.d + 1.6, 6.5, 1.4, [t.w - 0.6, t.d - 0.6, 5.5]), M.white); ring.position.y = t.top + 7.2; ring.castShadow = true; g.add(ring);
    const ringL = new T.Mesh(slabGeo(t.w + 1.66, t.d + 1.66, 6.53, 0.22, [t.w - 0.7, t.d - 0.7, 5.45]), M.led); ringL.position.y = t.top + 7.0; g.add(ringL);
    const per = 2 * (t.w + t.d), n = Math.round(per / 4.2), postG = new T.BoxGeometry(0.7, 7.2, 0.7);
    const posts = new T.InstancedMesh(postG, M.white, n), mx = new T.Matrix4();
    for (let i = 0; i < n; i++) {
      let s = (i / n) * per, px, pz; const hw = t.w / 2 + 0.2, hd = t.d / 2 + 0.2;
      if (s < 2 * hw) { px = -hw + s; pz = -hd; } else if ((s -= 2 * hw) < 2 * hd) { px = hw; pz = -hd + s; }
      else if ((s -= 2 * hd) < 2 * hw) { px = hw - s; pz = hd; } else { s -= 2 * hw; px = -hw; pz = hd - s; }
      mx.makeTranslation(px, t.top + 3.6, pz); posts.setMatrixAt(i, mx);
    }
    posts.castShadow = true; g.add(posts);
    // label
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#715a26'; x.beginPath(); x.arc(64, 64, 58, 0, 7); x.fill(); x.strokeStyle = '#f1d9a0'; x.lineWidth = 6; x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 70px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.id, 64, 68);
    t.label = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false }));
    t.label.scale.set(12, 12, 1); t.label.position.y = t.top + 17; g.add(t.label);
    t.allMats = Object.values(M);
  });
  // gold sign on the street-facing podium
  {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
    const g = c.getContext('2d'); g.fillStyle = '#e9c983'; g.font = 'bold 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SIRAJ TOWERS', 512, 70);
    const m = glow(new T.MeshStandardMaterial({ map: new T.CanvasTexture(c), transparent: true, emissive: 0xffd28a, emissiveMap: new T.CanvasTexture(c), emissiveIntensity: 0.2 }), 0.2, 1.4);
    const s = new T.Mesh(new T.PlaneGeometry(26, 3.2), m); s.position.set(36, 6.4, 29 + 17.1); scene.add(s);
  }

  // ---------------- ground, courtyard garden and surroundings ----------------
  const rnd = (a, b) => a + Math.random() * (b - a);
  const add = (geo, mat, x, y, z, rs) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); if (rs) m.receiveShadow = true; scene.add(m); return m; };
  const flat = (w, d) => { const g = new T.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); return g; };
  const flatShape = (sh) => { const g = new T.ShapeGeometry(sh, 24); g.rotateX(-Math.PI / 2); return g; };
  const disc = (r, n = 40) => { const g = new T.CircleGeometry(r, n); g.rotateX(-Math.PI / 2); return g; };
  const ring = (r0, r1, n = 48) => { const g = new T.RingGeometry(r0, r1, n); g.rotateX(-Math.PI / 2); return g; };
  const noiseTex = (base, dots, size, rep) => {
    const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, size, size);
    for (let i = 0; i < size * size / 9; i++) { g.fillStyle = dots[(Math.random() * dots.length) | 0]; g.globalAlpha = 0.25 + Math.random() * 0.45; g.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    g.globalAlpha = 1;
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  };
  // instanced helper: list of [x, y, z, sx, sy, sz, rotY?] and optional per-instance colours
  const MX = new T.Matrix4(), QY = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
  function many(geo, mat, list, cols, shadow) {
    if (!list.length) return null;
    const m = new T.InstancedMesh(geo, mat, list.length);
    list.forEach((p, i) => { QY.setFromAxisAngle(UP, p[6] || 0); MX.compose(new T.Vector3(p[0], p[1], p[2]), QY, new T.Vector3(p[3], p[4], p[5])); m.setMatrixAt(i, MX); if (cols) m.setColorAt(i, new T.Color(cols[i % cols.length])); });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    if (shadow) m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
  }

  // ground: soft grass texture everywhere, the site on warm stone paving
  const groundM = new T.MeshStandardMaterial({ map: noiseTex('#6c8a48', ['#5c7b3c', '#7d9a58', '#536f36', '#8aa463'], 256, 70), roughness: 1, envMapIntensity: 0.35 });
  add(flat(2600, 2600), groundM, 0, -0.3, 0, true);
  const asphalt = new T.MeshStandardMaterial({ color: 0x3b3e43, roughness: 0.95 });
  const walk = new T.MeshStandardMaterial({ color: 0xc3bdb0, roughness: 0.95 });
  const paving = new T.MeshStandardMaterial({ map: noiseTex('#d2cab9', ['#c3baa7', '#ddd6c8', '#bfb6a3'], 128, 18), roughness: 0.92 });
  const lawnM = new T.MeshStandardMaterial({ map: noiseTex('#4f9334', ['#43852c', '#5ea23e', '#4a8c31', '#68aa45'], 128, 10), roughness: 1, envMapIntensity: 0.35 });
  const parkM = new T.MeshStandardMaterial({ map: noiseTex('#5c9a3c', ['#4f8c33', '#6aa747', '#57933a'], 128, 30), roughness: 1, envMapIntensity: 0.35 });
  add(flat(230, 150), paving, 0, 0.02, 0, true);

  // streets with sidewalks and lane marks
  add(flat(1500, 26), asphalt, 0, 0.03, 88, true); add(flat(1500, 3), lawnM, 0, 0.14, 88, true);
  add(flat(1500, 4), walk, 0, 0.12, 73, true); add(flat(1500, 4), walk, 0, 0.12, 103, true);
  add(flat(16, 1500), asphalt, -128, 0.06, 0, true); add(flat(16, 1500), asphalt, 128, 0.06, 0, true);
  add(flat(3, 1500), walk, -138, 0.12, 0, true); add(flat(3, 1500), walk, 138, 0.12, 0, true);
  add(flat(1500, 14), asphalt, 0, 0.09, -84, true); add(flat(1500, 3), walk, 0, 0.12, -93, true);
  add(flat(210, 12), asphalt, 0, 0.1, 66, true);
  const markM = new T.MeshStandardMaterial({ color: 0xe8e6df, roughness: 0.8 });
  const marks = []; for (let x = -700; x <= 700; x += 9) { marks.push([x, 0.12, 81.5, 4, 1, 0.25]); marks.push([x, 0.12, 94.5, 4, 1, 0.25]); }
  many(new T.BoxGeometry(1, 0.02, 1), markM, marks);

  // parks around the block (green lawns like the project renders)
  add(flat(330, 260), parkM, 300, -0.15, 260, true);
  add(flat(300, 220), parkM, -310, -0.15, 250, true);
  add(flat(240, 200), parkM, -300, -0.15, -230, true);

  // ---- the courtyard garden between the towers ----
  const GZ = -24;                                   // garden centre (between towers A and D)
  const rr = (w, d, r) => rrShape(w, d, r);
  const trackM = new T.MeshStandardMaterial({ color: 0xb4503f, roughness: 0.9 });
  const trk = new T.Mesh(slabGeo(60, 52, 12, 0.08, [54, 46, 9]), trackM); trk.position.set(0, 0.06, GZ); trk.receiveShadow = true; scene.add(trk);
  const lane = new T.Mesh(slabGeo(57.2, 49.2, 10.6, 0.02, [56.8, 48.8, 10.4]), markM); lane.position.set(0, 0.15, GZ); scene.add(lane);
  const lawn = new T.Mesh(flatShape(rr(54, 46, 9)), lawnM); lawn.position.set(0, 0.09, GZ); lawn.receiveShadow = true; scene.add(lawn);
  const lightPave = new T.MeshStandardMaterial({ color: 0xe6dfd1, roughness: 0.85 });
  add(flat(54, 3.2), lightPave, 0, 0.12, GZ, true); add(flat(3.2, 46), lightPave, 0, 0.12, GZ, true);
  add(disc(11.5, 48), lightPave, 0, 0.13, GZ, true);
  // fountain: stone rim, glowing water, ring of jets and a tall centre jet
  const stone = new T.MeshStandardMaterial({ color: 0xf1ede4, roughness: 0.6 });
  add(new T.CylinderGeometry(7.2, 7.4, 0.7, 48, 1, true), stone, 0, 0.35, GZ).material.side = T.DoubleSide;
  add(ring(6.6, 7.4, 48), stone, 0, 0.71, GZ);
  const water = glow(new T.MeshStandardMaterial({ color: 0x3aa6cc, roughness: 0.06, metalness: 0.25, emissive: 0x3fd0ff, emissiveIntensity: 0.18 }), 0.18, 1.0);
  add(disc(6.7, 48), water, 0, 0.5, GZ);
  const jetM = glow(new T.MeshStandardMaterial({ color: 0xd8f6ff, transparent: true, opacity: 0.55, emissive: 0x9feeff, emissiveIntensity: 0.25, depthWrite: false }), 0.25, 1.4);
  const jets = []; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; jets.push([Math.cos(a) * 4.6, 1.8, GZ + Math.sin(a) * 4.6, 1, 2.6 + (i % 2) * 0.8, 1]); }
  jets.push([0, 3.4, GZ, 1.8, 6, 1.8]);
  many(new T.CylinderGeometry(0.07, 0.17, 1, 8), jetM, jets);
  // wooden "mushroom" canopies with a lattice top, as in the courtyard render
  const latC = document.createElement('canvas'); latC.width = latC.height = 256;
  { const g = latC.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 7; g.translate(128, 128);
    for (let r = 30; r <= 122; r += 23) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); g.lineTo(Math.cos(a) * 124, Math.sin(a) * 124); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fillStyle = '#fff'; g.fill(); }
  const latT = new T.CanvasTexture(latC);
  const wood = glow(new T.MeshStandardMaterial({ color: 0xb07d48, roughness: 0.6, emissive: 0xffc27a, emissiveIntensity: 0.04, side: T.DoubleSide }), 0.04, 0.8);
  const woodTop = glow(new T.MeshStandardMaterial({ color: 0xbf8f55, roughness: 0.6, alphaMap: latT, alphaTest: 0.5, side: T.DoubleSide, emissive: 0xffc27a, emissiveIntensity: 0.04 }), 0.04, 0.6);
  const shrooms = [];
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3, r = 15.5, h = 6.5 + (i % 3) * 1.3, s = 3.4 + (i % 2) * 0.9; shrooms.push([Math.cos(a) * r, h, GZ + Math.sin(a) * r * 0.82, s, h]); }
  many(new T.CylinderGeometry(0.42, 0.6, 1, 12), wood, shrooms.map(p => [p[0], p[1] / 2, p[2], 1, p[1], 1]), null, true);
  const funnel = new T.CylinderGeometry(1, 0.16, 0.5, 28, 1, true); funnel.translate(0, -0.25, 0);
  many(funnel, wood, shrooms.map(p => [p[0], p[1] + 1.1, p[2], p[3], 2.6, p[3]]), null, true);
  const topG = new T.CircleGeometry(1, 36); topG.rotateX(-Math.PI / 2);
  many(topG, woodTop, shrooms.map(p => [p[0], p[1] + 1.12, p[2], p[3], 1, p[3]]), null, true);
  // trees: rounded crowns in several greens; garden, streets and parks share two instanced meshes
  const trees = [];
  const treeOK = (x, z) => Math.hypot(x, (z - GZ) / 0.82) > 19 && Math.abs(x) > 2.6 && Math.abs(z - GZ) > 2.6;
  for (let i = 0; i < 80 && trees.length < 22; i++) { const x = rnd(-24, 24), z = rnd(GZ - 20, GZ + 20); if (treeOK(x, z) && !trees.some(t => Math.hypot(t[0] - x, t[1] - z) < 6)) trees.push([x, z, rnd(0.8, 1.15)]); }
  for (let x = -60; x <= 60; x += 11) trees.push([x, 106.5, 1.1]);
  for (let x = -330; x <= 330; x += (LOW ? 16 : 12)) { if (Math.abs(x) > 70) trees.push([x, 106.5, rnd(0.9, 1.2)]); trees.push([x, 69.5, rnd(0.85, 1.1)]); }
  for (let z = -320; z <= 320; z += (LOW ? 18 : 13)) { if (Math.abs(z - 88) > 20) { trees.push([-141, z, rnd(0.9, 1.2)]); trees.push([141, z, rnd(0.9, 1.2)]); } }
  [[300, 260, 150, 120], [-310, 250, 140, 100], [-300, -230, 110, 90]].forEach(([cx, cz, rx, rz]) => {
    for (let i = 0; i < (LOW ? 26 : 55); i++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()); trees.push([cx + Math.cos(a) * r * rx, cz + Math.sin(a) * r * rz, rnd(1, 1.6)]); }
  });
  const trunkM = new T.MeshStandardMaterial({ color: 0x7b5a3c, roughness: 0.9 });
  const crownM = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true, envMapIntensity: 0.35 });
  many(new T.CylinderGeometry(0.22, 0.32, 1, 6), trunkM, trees.map(t => [t[0], 1.6 * t[2], t[1], t[2], 3.2 * t[2], t[2]]), null, true);
  const crownG = new T.IcosahedronGeometry(1, 1);
  many(crownG, crownM, trees.map(t => [t[0], 4.6 * t[2], t[1], 2.7 * t[2], 2.4 * t[2], 2.7 * t[2], Math.random() * 6]), ['#3a7428', '#468431', '#326523', '#54933a', '#2c5c20', '#5f9c3e'], true);
  // clipped hedges along the paths and the lawn edge
  const hedges = [];
  [-1, 1].forEach(s => {
    for (let x = 5; x <= 24; x += 4.6) { hedges.push([s * x, 0.55, GZ - 2.6, 3.8, 1.1, 1.1]); hedges.push([s * x, 0.55, GZ + 2.6, 3.8, 1.1, 1.1]); }
    for (let z = 5; z <= 20; z += 4.6) { hedges.push([-2.6, 0.55, GZ + s * z, 1.1, 1.1, 3.8]); hedges.push([2.6, 0.55, GZ + s * z, 1.1, 1.1, 3.8]); }
  });
  const hedgeM = new T.MeshStandardMaterial({ color: 0x2f6a24, roughness: 0.95, envMapIntensity: 0.35 });
  many(new T.BoxGeometry(1, 1, 1), hedgeM, hedges, null, true);
  // flower beds around the fountain plaza and along the hedges
  const flowers = [];
  for (let i = 0; i < (LOW ? 110 : 190); i++) { const a = Math.random() * 6.28, r = rnd(11.8, 13.4); flowers.push([Math.cos(a) * r, 0.35, GZ + Math.sin(a) * r * 0.82, 0.45, 0.4, 0.45]); }
  hedges.forEach(h => { for (let k = 0; k < 3; k++) flowers.push([h[0] + rnd(-1.6, 1.6) + (h[3] < 2 ? (h[0] > 0 ? 1 : -1) : 0), 0.3, h[2] + rnd(-1.6, 1.6) + (h[5] < 2 ? (h[2] > GZ ? 1 : -1) : 0), 0.38, 0.34, 0.38]); });
  many(new T.IcosahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, flatShading: true }), flowers, ['#e85d8a', '#f2c230', '#b06ad8', '#ffffff', '#f08a3e', '#e2446a']);
  // benches facing the fountain and the play area
  const benches = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; benches.push([Math.cos(a) * 9.6, 0.45, GZ + Math.sin(a) * 9.6, 2.4, 0.5, 0.7, -a + Math.PI / 2]); }
  many(new T.BoxGeometry(1, 1, 1), wood, benches, null, true);
  // children's play area: soft coloured floor and play pieces
  add(disc(5.2, 32), new T.MeshStandardMaterial({ color: 0x3e8fd0, roughness: 0.9 }), 19, 0.14, GZ + 15, true);
  add(disc(3.2, 32), new T.MeshStandardMaterial({ color: 0xf08a3e, roughness: 0.9 }), 19, 0.16, GZ + 15, true);
  many(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), [[18, 1.2, GZ + 14, 1.6, 2.4, 1.6], [20.6, 0.6, GZ + 16.4, 0.9, 1.2, 3.4, 0.6], [16.6, 0.8, GZ + 17, 2.2, 0.25, 0.9]], ['#f2c230', '#e2446a', '#3e8fd0'], true);
  // garden lamps around the track (glow at night)
  const lampM = glow(new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c0, emissiveIntensity: 0 }), 0, 1.2);
  const poleM = new T.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.5, metalness: 0.4 });
  const lamps = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; lamps.push([Math.cos(a) * 31.5, 0, GZ + Math.sin(a) * 27.5]); }
  for (let x = -120; x <= 120; x += 20) lamps.push([x, 0, 75]);
  many(new T.CylinderGeometry(0.09, 0.12, 1, 6), poleM, lamps.map(p => [p[0], 1.9, p[2], 1, 3.8, 1]));
  many(new T.SphereGeometry(0.32, 10, 8), lampM, lamps.map(p => [p[0], 3.95, p[2], 1, 1, 1]));
  // entrance walk between towers B and C, from the street to the garden
  add(flat(7, 60), lightPave, 0, 0.11, 32, true);
  add(flat(1.4, 52), water, -4.6, 0.12, 34, true); add(flat(1.4, 52), water, 4.6, 0.12, 34, true);
  // palms along the front and side edges of the plot
  const palms = [];
  for (let x = -100; x <= 100; x += 9) if (Math.abs(x) > 6) palms.push([x, 59, 1]);
  for (let z = -60; z <= 60; z += 10) { palms.push([-112, z, 0.9]); palms.push([112, z, 0.9]); }
  many(new T.CylinderGeometry(0.18, 0.28, 1, 6), trunkM, palms.map(p => [p[0], 3 * p[2], p[1], p[2], 6 * p[2], p[2]]), null, true);
  const frond = new T.ConeGeometry(2.6, 1.6, 7, 1, true); frond.rotateX(Math.PI);
  many(frond, new T.MeshStandardMaterial({ color: 0x3d7a2a, roughness: 0.9, side: T.DoubleSide, flatShading: true }), palms.map(p => [p[0], 6.4 * p[2], p[1], p[2], p[2], p[2], Math.random() * 6]), null, true);

  // parked and moving cars on the street
  const carCols = [0xffffff, 0x1f1f1f, 0x8c949c, 0x2b3f5c, 0xb8b2a4], carG = new T.BoxGeometry(4.4, 1.5, 2);
  const parked = []; for (let x = -96; x <= 96; x += 6) if (Math.random() < 0.7) parked.push([x, 0.8, 66, 1, 1, 1, Math.PI / 2]);
  many(carG, new T.MeshStandardMaterial({ color: 0xffffff, metalness: 0.5, roughness: 0.4 }), parked, carCols.map(c => '#' + c.toString(16).padStart(6, '0')));
  const headM = glow(new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0c0, emissiveIntensity: 0 }), 0, 1);
  const movers = [];
  for (let i = 0; i < 16; i++) {
    const laneZ = i % 2 ? 82 : 94, dir = i % 2 ? 1 : -1;
    const m = add(carG, new T.MeshStandardMaterial({ color: carCols[i % 5], metalness: 0.5, roughness: 0.4 }), -650 + i * 85, 0.8, laneZ);
    const hl = new T.Mesh(new T.BoxGeometry(0.2, 0.4, 1.6), headM); hl.position.x = 2.25 * dir; m.add(hl); movers.push({ m, dir, v: 18 + Math.random() * 10 });
  }

  // city around: buildings in the warm stone, white and glass tones of Erbil
  const ctxM = glow(new T.MeshStandardMaterial({ color: 0xbdb8ae, roughness: 0.9, emissive: 0x6b5a3a, emissiveIntensity: 0 }), 0, 0.35);
  const cityM = glow(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, envMapIntensity: 0.4, emissive: 0x6b5a3a, emissiveIntensity: 0 }), 0, 0.35);
  const city = [], cityCols = [];
  for (let i = 0; i < (LOW ? 60 : 120); i++) {
    const a = Math.random() * Math.PI * 2, r = rnd(190, 760), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(z - 88) < 26 || Math.abs(Math.abs(x) - 128) < 20 || Math.abs(z + 84) < 18) continue;
    if ((x > 130 && x < 470 && z > 150 && z < 390) || (x < -160 && x > -460 && z > 140 && z < 360) || (x < -190 && x > -410 && z < -130 && z > -330)) continue;
    const tall = Math.random() < 0.14, h = tall ? rnd(32, 80) : rnd(7, 18);
    city.push([x, h / 2, z, rnd(14, 32), h, rnd(14, 32), Math.random() < 0.5 ? 0 : Math.PI / 2]);
    cityCols.push(tall ? ['#7f93a3', '#a9b4ba', '#c7c2b6'][(Math.random() * 3) | 0] : ['#c9b99c', '#b9a57f', '#d3cdc0', '#aeaaa2', '#cbbfa8'][(Math.random() * 5) | 0]);
  }
  many(new T.BoxGeometry(1, 1, 1), cityM, city, cityCols, true);

  // ---------------- interior scene (built per apartment) ----------------
  const inScene = new T.Scene();
  const inHemi = new T.HemisphereLight(0xffffff, 0x8a8170, 0.75); inScene.add(inHemi);
  const inSun = new T.DirectionalLight(0xfff1dc, 0.9); inSun.position.set(12, 30, 8); inSun.castShadow = true; inSun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  Object.assign(inSun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 }); inScene.add(inSun);
  inScene.add(new T.AmbientLight(0xffffff, 0.18));
  const inGround = new T.Mesh(flat(3000, 3000), new T.MeshStandardMaterial({ color: 0x7a8466, roughness: 1 })); inGround.position.y = -45; inScene.add(inGround);
  for (let i = 0; i < (LOW ? 35 : 70); i++) { const a = Math.random() * 6.28, r = rnd(60, 600), h = rnd(8, 50); const m = new T.Mesh(new T.BoxGeometry(rnd(15, 40), h, rnd(15, 40)), ctxM); m.position.set(Math.cos(a) * r, -45 + h / 2, Math.sin(a) * r); inScene.add(m); }
  let inGroup = null, inData = null, inMode = 'doll', PLANS = null, maskCtx = null;
  const texLoader = new T.TextureLoader();
  async function loadPlans() { if (PLANS) return PLANS; if (window.SJ_PLANS) return (PLANS = window.SJ_PLANS); const r = await fetch('plans.json'); PLANS = await r.json(); return PLANS; }

  // ---------------- state & navigation ----------------
  const S = { level: 0, tower: null, floor: 0, slot: 0, view: 'site' };
  let floorGroup = null, pickUnits = [];
  const panel = document.getElementById('m3dPanel'), crumbs = document.getElementById('m3dCrumbs');
  let tween = null;
  function fitK(ref) {
    const sh = (sheet && sheet.offsetHeight) || 0, sw = (sheet && sheet.offsetWidth) || 0, bottom = sw >= W * 0.7;
    const Hv = bottom ? Math.max(140, H - sh) : H, Wv = bottom ? W : Math.max(220, W - sw);
    return Math.min(2.6, Math.max(1, H / Hv, ref ? ref * H / Wv : 0));
  }
  const homePos = () => HOMET.clone().add(HOME.clone().sub(HOMET).multiplyScalar(fitK(1.0)));
  function flyTo(p, q, d = 1.1) { tween = { p0: camera.position.clone(), q0: controls.target.clone(), p1: p.clone(), q1: q.clone(), t0: performance.now(), d: d * 1000 }; }
  const outward = t => new T.Vector3(t.x, 0, t.z + 40).normalize();

  function fadeOthers(sel) {
    TOWERS.forEach(t => {
      const on = !sel || t === sel;
      t.allMats.forEach(m => {
        if (m === t.mats.glass) { m.opacity = on ? 0.38 : 0.08; return; }
        m.transparent = !on; m.opacity = on ? 1 : 0.16; m.depthWrite = on; m.needsUpdate = true;
      });
      t.label.visible = !sel || (t === sel && S.level < 2);
    });
  }
  function setCut(t, y) { TOWERS.forEach(o => { o.clip.constant = (o === t && y != null) ? y : 1e5; }); }

  function goSite() {
    S.level = 0; S.tower = null; S.floor = 0; S.slot = 0; leaveInside();
    clearFloor(); setCut(null); fadeOthers(null);
    controls.maxPolarAngle = Math.PI * 0.49; controls.minDistance = 12;
    syncRot(); render(); flyTo(homePos(), HOMET, 1.2); save();
  }
  function goTower(id, fly = true) {
    const t = TBY[id]; S.level = 1; S.tower = id; S.floor = 0; S.slot = 0; leaveInside();
    clearFloor(); setCut(null); fadeOthers(t); controls.autoRotate = false; syncRot();
    render();
    if (fly) { const o = outward(t), c = new T.Vector3(t.x, t.top * 0.5, t.z); flyTo(c.clone().add(o.multiplyScalar(235).add(new T.Vector3(0, 55, 0)).multiplyScalar(fitK(0))), c); }
    save();
  }
  function goFloor(f, fly = true) {
    const t = TBY[S.tower]; S.level = 2; S.floor = f; S.slot = 0; leaveInside();
    const y0 = t.podH + (f - 1) * FLOOR;
    setCut(t, y0 + 2.9); fadeOthers(t); buildFloor(t, f); controls.autoRotate = false; syncRot();
    render();
    if (fly) { const o = outward(t), c = new T.Vector3(t.x, y0 + 1, t.z); flyTo(c.clone().add(o.multiplyScalar(70).add(new T.Vector3(0, 78, 0)).multiplyScalar(fitK(0.9))), c); }
    save();
  }
  function goUnit(s, fly = true) {
    const t = TBY[S.tower]; S.level = 3; S.slot = s; leaveInside();
    if (!floorGroup) { setCut(t, t.podH + (S.floor - 1) * FLOOR + 2.9); buildFloor(t, S.floor); }
    paintFloor(); render();
    if (fly) {
      const u = LAY[t.lay].u[s - 1], cx = ((u[1] + u[3]) / 2) * (t.mir ? -1 : 1), cz = (u[2] + u[4]) / 2;
      const c = new T.Vector3(t.x + cx, t.podH + (S.floor - 1) * FLOOR + 1, t.z + cz);
      const o = new T.Vector3(cx, 0, cz).normalize(); if (!isFinite(o.x)) o.set(0, 0, 1);
      flyTo(c.clone().add(o.multiplyScalar(52).add(new T.Vector3(0, 62, 0)).multiplyScalar(fitK(0.9))), c, 0.9);
    }
    save();
  }

  function goBack() {
    if (S.level >= 4) goUnit(S.slot);
    else if (S.level === 3) goFloor(S.floor);
    else if (S.level === 2) goTower(S.tower);
    else goSite();
  }
  function clearFloor() { if (floorGroup) { floorGroup.parent.remove(floorGroup); floorGroup = null; } pickUnits = []; }
  function textSprite(lines, bg) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = bg; g.beginPath(); g.moveTo(16, 8); g.arcTo(248, 8, 248, 120, 16); g.arcTo(248, 120, 8, 120, 16); g.arcTo(8, 120, 8, 8, 16); g.arcTo(8, 8, 248, 8, 16); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 46px sans-serif'; g.fillText(lines[0], 128, 58); g.font = '32px sans-serif'; g.fillText(lines[1], 128, 100);
    const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthTest: false })); s.scale.set(6, 3, 1); return s;
  }
  function buildFloor(t, f) {
    clearFloor();
    const L = LAY[t.lay], g = new T.Group(), y0 = t.podH + (f - 1) * FLOOR + 0.43, sx = t.mir ? -1 : 1;
    g.position.y = y0; t.g.add(g); floorGroup = g;
    const plate = new T.Mesh(slabGeo(t.w - 2.6, t.d - 2.6, 4, 0.05), new T.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.8 })); g.add(plate);
    const core = new T.Mesh(new T.BoxGeometry(L.core[2] - L.core[0], 2.6, L.core[3] - L.core[1]), new T.MeshStandardMaterial({ color: 0x8d8a83 }));
    core.position.set(sx * (L.core[0] + L.core[2]) / 2, 1.3, (L.core[1] + L.core[3]) / 2); g.add(core);
    L.u.forEach((u, i) => {
      const w = Math.abs(u[3] - u[1]) - 0.4, d = Math.abs(u[4] - u[2]) - 0.4, cx = sx * (u[1] + u[3]) / 2, cz = (u[2] + u[4]) / 2;
      const m = new T.Mesh(new T.BoxGeometry(w, 2.4, d), new T.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.6, transparent: true, opacity: 0.92 }));
      m.position.set(cx, 1.25, cz); m.userData.slot = i + 1; m.castShadow = true; g.add(m); pickUnits.push(m);
      const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: 0x1f180f })); e.position.copy(m.position); g.add(e);
      const sp = textSprite([String(i + 1), u[0]], 'rgba(31,24,15,.85)'); sp.position.set(cx, 4.6, cz); g.add(sp);
    });
    paintFloor();
  }
  function paintFloor() {
    if (!floorGroup) return;
    pickUnits.forEach(m => {
      const s = m.userData.slot, st = stOf(uid(S.tower, S.floor, s));
      const col = s === S.slot ? '#e2b13c' : (st ? ST[st][1] : '#d8d2c4');
      m.material.color.set(col); m.material.opacity = s === S.slot ? 1 : 0.92;
      m.material.emissive.set(s === S.slot ? 0xffd27a : 0x000000); m.material.emissiveIntensity = s === S.slot ? 0.55 : 0;
      m.scale.y = s === S.slot ? 1.6 : 1;
    });
  }

  // ---------------- inside an apartment ----------------
  async function goInside(mode) {
    const t = TBY[S.tower], u = unitOf(t, S.slot), img = u.p[7];
    S.level = 4; save();
    panel.innerHTML = '<div class="mp-h"><b>ناوەوەی شوقەکە ئامادە دەکرێت…</b></div>';
    let pl; try { pl = (await loadPlans())[img]; } catch (e) { pl = null; }
    if (!pl) { panel.innerHTML = '<p>نەتوانرا پلانی ناوەوە بکرێتەوە.</p>'; return; }
    if (inGroup) inScene.remove(inGroup);
    const g = new T.Group(); inGroup = g; inScene.add(g);
    const Wm = pl.w * pl.mpp, Hm = pl.h * pl.mpp, WALL = 2.9;
    const map = texLoader.load(IMG(img + '.jpg')); map.encoding = T.sRGBEncoding; map.anisotropy = 8;
    const alpha = texLoader.load(IMG('m_' + img + '.png'));
    const fl = new T.Mesh(flat(Wm, Hm), new T.MeshStandardMaterial({ map, alphaMap: alpha, alphaTest: 0.5, roughness: 0.75 }));
    fl.receiveShadow = true; g.add(fl);
    const under = new T.Mesh(flat(Wm, Hm), new T.MeshStandardMaterial({ color: 0xe9e4d8, alphaMap: alpha, alphaTest: 0.5, side: T.BackSide })); under.position.y = -0.3; g.add(under);
    const wallM = new T.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.85 });
    const wg = new T.BoxGeometry(1, 1, 1), wi = new T.InstancedMesh(wg, wallM, pl.walls.length), mx = new T.Matrix4(), q = new T.Quaternion();
    pl.walls.forEach((r, i) => {
      const x = (r[0] + r[2] / 2 - pl.w / 2) * pl.mpp, z = (r[1] + r[3] / 2 - pl.h / 2) * pl.mpp;
      mx.compose(new T.Vector3(x, WALL / 2, z), q, new T.Vector3(r[2] * pl.mpp, WALL, r[3] * pl.mpp)); wi.setMatrixAt(i, mx);
    });
    wi.castShadow = wi.receiveShadow = true; g.add(wi);
    const ceil = new T.Mesh(flat(Wm, Hm), new T.MeshStandardMaterial({ color: 0xfaf8f3, alphaMap: alpha, alphaTest: 0.5, side: T.DoubleSide })); ceil.position.y = WALL; ceil.visible = false; g.add(ceil);
    inData = { pl, Wm, Hm, ceil, floorMesh: fl, eye: new T.Vector3((pl.eye[0] - pl.w / 2) * pl.mpp, 1.6, (pl.eye[1] - pl.h / 2) * pl.mpp) };
    maskCtx = null;
    const mi = new Image(); mi.onload = () => { const c = document.createElement('canvas'); c.width = mi.width; c.height = mi.height; const x = c.getContext('2d'); x.drawImage(mi, 0, 0); try { maskCtx = x.getImageData(0, 0, c.width, c.height); } catch (e) { } }; mi.src = IMG('m_' + img + '.png');
    S.view = 'inside'; inMode = mode || 'doll';
    render();
    setInsideMode(inMode);
    applyMode();
  }
  function setInsideMode(m) {
    inMode = m; const d = inData; if (!d) return;
    d.ceil.visible = m === '360';
    tween = null;
    if (m === '360') {
      controls.enableZoom = false; controls.enablePan = false; controls.rotateSpeed = -0.35;
      controls.minDistance = 0; controls.maxDistance = 1; controls.minPolarAngle = 0.35; controls.maxPolarAngle = 2.75;
      controls.autoRotate = false; camera.fov = 70; camera.near = 0.05; updateOffset();
      const look = new T.Vector3(-d.eye.x, 0, -d.eye.z); if (look.length() < 1) look.set(0, 0, -1); look.normalize().multiplyScalar(0.1);
      camera.position.copy(d.eye); controls.target.copy(d.eye).add(look);
    } else {
      controls.enableZoom = true; controls.enablePan = true; controls.rotateSpeed = 1; controls.minPolarAngle = 0;
      controls.minDistance = 4; controls.maxDistance = 60; controls.maxPolarAngle = Math.PI * 0.47;
      camera.fov = 40; camera.near = 0.05; updateOffset();
      const s = Math.max(d.Wm, d.Hm);
      const k = fitK(1.3); camera.position.set(s * 0.55 * k, s * 1.25 * k, s * 0.95 * k); controls.target.set(0, 0, 0);
    }
    controls.update(); syncRot(); render();
  }
  function leaveInside() {
    if (S.view !== 'inside') return;
    S.view = 'site'; camera.fov = 40; camera.near = 1.5; updateOffset();
    controls.enableZoom = true; controls.enablePan = true; controls.rotateSpeed = 1; controls.minPolarAngle = 0;
    controls.minDistance = 12; controls.maxDistance = 700; controls.maxPolarAngle = Math.PI * 0.49;
    applyMode();
  }
  function walkTo(p) {
    const d = inData; if (!d) return;
    const px = Math.round(p.x / d.pl.mpp + d.pl.w / 2), py = Math.round(p.z / d.pl.mpp + d.pl.h / 2);
    if (px < 0 || py < 0 || px >= d.pl.w || py >= d.pl.h) return;
    if (d.pl.walls.some(r => px >= r[0] - 8 && px <= r[0] + r[2] + 8 && py >= r[1] - 8 && py <= r[1] + r[3] + 8)) return;
    if (maskCtx) { const i = (py * maskCtx.width + px) * 4; if (maskCtx.data[i] < 128) return; }
    const to = new T.Vector3(p.x, 1.6, p.z), dir = controls.target.clone().sub(camera.position);
    tween = { p0: camera.position.clone(), q0: controls.target.clone(), p1: to, q1: to.clone().add(dir), t0: performance.now(), d: 700 };
  }

  // ---------------- panel UI ----------------
  const chip = st => st ? '<span class="chip" style="--c:' + ST[st][1] + '">' + ST[st][0] + '</span>' : '';
  function counts(t, f) { let a = 0; for (let s = 1; s <= 8; s++) if (stOf(uid(t, f, s)) === 'available') a++; return a; }
  function towerCounts(t) { const o = { available: 0, reserved: 0, sold: 0, na: 0 }; const tw = TBY[t]; for (let f = 1; f <= tw.res; f++) for (let s = 1; s <= 8; s++) o[stOf(uid(t, f, s))]++; return o; }
  const head = (st, title, sub) => '<div class="mp-h"><em class="st">' + st + '</em><div><b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '') + '</div></div>';
  function render() {
    if (!panel) return;
    const t = S.tower && TBY[S.tower];
    let c = '';
    if (S.level === 0) c = '<span>سیراج تاوەرز <small>· هەموو پڕۆژە</small></span>';
    else {
      const parts = ['تاوەری <bdi>' + t.id + '</bdi>'];
      if (S.level >= 2) parts.push('نهۆمی <bdi>' + S.floor + '</bdi>');
      if (S.level >= 3) parts.push('شوقەی <bdi>' + S.slot + '</bdi>');
      if (S.level >= 4) parts.push('ناوەوە');
      c = '<button type="button" class="bk" data-back="1" aria-label="گەڕانەوە بۆ هەنگاوی پێشوو"><svg class="i" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><span>' + parts.join(' <small>›</small> ') + '</span>';
    }
    crumbs.innerHTML = c;
    let h = '';
    const legend = statusKnown ? '<div class="legend">' + Object.keys(ST).map(k => chip(k)).join('') + '</div>'
      : '<p class="mp-n">بۆ زانینی شوقەی بەردەست: <a href="tel:+9647501500505"><bdi>0750 150 0505</bdi></a></p>';
    if (S.level === 0) {
      h = head('<bdi>1/4</bdi>', 'تاوەرێک هەڵبژێرە', 'یان لە مۆدێلەکەدا لە تاوەرێک بدە') + '<div class="tgrid">' +
        TOWERS.slice().sort((a, b) => a.id.localeCompare(b.id)).map(x => {
          const k = statusKnown ? towerCounts(x.id) : null;
          return '<button type="button" data-tower="' + x.id + '"><b><bdi>' + x.id + '</bdi></b><span><bdi>' + x.res + '</bdi> نهۆم</span>' +
            (k ? '<span class="ok"><bdi>' + k.available + '</bdi> بەردەست</span>' : '') + '</button>';
        }).join('') + '</div>' + (statusKnown ? legend : '');
    } else if (S.level === 1) {
      let fl = ''; for (let f = t.res; f >= 1; f--) { const a = statusKnown ? counts(t.id, f) : null; fl += '<button type="button" data-floor="' + f + '"><bdi>' + f + '</bdi>' + (a != null ? '<small style="color:' + (a ? '#2e9b5f' : '#c4473a') + '"><bdi>' + a + '/8</bdi></small>' : '') + '</button>'; }
      h = head('<bdi>2/4</bdi>', 'تاوەری <bdi>' + t.id + '</bdi> — نهۆمێک هەڵبژێرە', '<bdi>' + t.res + '</bdi> نهۆمی نیشتەجێبوون · <bdi>8</bdi> شوقە لە هەر نهۆمێک') + '<div class="fgrid">' + fl + '</div>';
    } else if (S.level === 2) {
      h = head('<bdi>3/4</bdi>', 'نهۆمی <bdi>' + S.floor + '</bdi> — شوقەیەک هەڵبژێرە', S.floor === 1 ? 'نهۆمی یەکەم شوقەی باخچەداری گەورەتری تێدایە؛ نرخی لە ئۆفیس بپرسە.' : '') + '<div class="ulist">' +
        LAY[t.lay].u.map((u, i) => { const p = P[u[0]], st = stOf(uid(t.id, S.floor, i + 1)); return '<button type="button" data-unit="' + (i + 1) + '"><b><bdi>' + (i + 1) + '</bdi></b><span><bdi>' + u[0] + '</bdi> · <bdi>' + p[1] + ' m²</bdi></span><span class="pr">' + (S.floor === 1 ? 'بە پەیوەندی' : '<bdi>' + fmt(p[2]) + '</bdi>') + '</span>' + (st ? chip(st) : '') + '</button>'; }).join('') + '</div>' + legend;
    } else if (S.level >= 3) {
      const u = unitOf(t, S.slot), p = u.p, id = uid(t.id, S.floor, S.slot), st = stOf(id), rest = p[2] - p[3] - p[4] - p[5];
      const wa = 'https://wa.me/9647501500505?text=' + encodeURIComponent('سڵاو، زانیاری دەربارەی شوقەی سیراج تاوەرز: تاوەری ' + t.id + '، نهۆمی ' + S.floor + '، شوقەی ' + S.slot + ' (' + u.code + '، ' + p[1] + ' m²)');
      const sub = 'تاوەری <bdi>' + t.id + '</bdi> · نهۆمی <bdi>' + S.floor + '</bdi> · ' + ROOMS[p[0]] + ' ' + chip(st);
      if (S.level === 4) {
        h = head('<bdi>4/4</bdi>', 'ناوەوەی شوقەی <bdi>' + u.code + '</bdi>', sub) +
          '<div class="seg"><button type="button" data-in="doll" aria-pressed="' + (inMode === 'doll') + '">3D لە سەرەوە</button><button type="button" data-in="360" aria-pressed="' + (inMode === '360') + '">360° لە ناوەوە</button></div>' +
          '<p class="mp-n">' + (inMode === '360' ? 'پەنجە ڕابکێشە بۆ سەیرکردنی دەوروبەر. دوو جار لە زەوی بدە بۆ ڕۆیشتن بۆ ئەوێ.' : 'بیسووڕێنە و نزیکی بکەرەوە؛ دیوارەکان لە پلانی ڕاستەقینەی شوقەکەن.') + '</p>' +
          '<div class="istrip">' + ['int3', 'int1', 'int5', 'int12'].map(n => '<button type="button" class="zoom" data-full="' + IMG(n + '.jpg') + '"><img src="' + IMG(n + '.jpg') + '" alt="نموونەی ناوەوەی شوقە" loading="lazy"></button>').join('') + '</div>' +
          '<div class="acts"><button type="button" class="sec" data-go="unit">گەڕانەوە بۆ تاوەر</button><a class="sec" href="' + wa + '" target="_blank" rel="noopener">واتسئاپ</a></div>';
      } else {
        h = head('<bdi>3/4</bdi>', 'شوقەی <bdi>' + u.code + '</bdi> · <bdi>' + p[1] + ' m²</bdi>', sub) +
          (S.floor === 1 ? '<div class="ucard"><p class="mp-n">شوقەی باخچەداری نهۆمی یەکەم گەورەترە لەم پلانە. ڕووبەر و نرخی ڕاستی بە پەیوەندی: <bdi>0750 150 0505</bdi></p></div>' : '<div class="ucard"><dl>' +
          '<div><dt>نرخ</dt><dd class="pr"><bdi>' + fmt(p[2]) + '</bdi></dd></div><div><dt>قیستی مانگانە</dt><dd class="pr"><bdi>' + fmt(p[6]) + '</bdi></dd></div>' +
          '<div><dt>پێشەکی</dt><dd><bdi>' + fmt(p[3]) + '</bdi></dd></div><div><dt>دوای ساڵێک</dt><dd><bdi>' + fmt(p[4]) + '</bdi></dd></div>' +
          '<div><dt>وەرگرتنی کلیل</dt><dd><bdi>' + fmt(p[5]) + '</bdi></dd></div><div><dt>باقی بە قیست</dt><dd><bdi>' + fmt(rest) + '</bdi></dd></div>' +
          '<div><dt>نرخی مەتر</dt><dd><bdi>' + fmt(p[2] / p[1]) + '</bdi></dd></div><div><dt>ماوەی قیست</dt><dd><bdi>≈ ' + Math.ceil(rest / p[6]) + '</bdi> مانگ</dd></div></dl></div>') +
          (RASL ? '<div class="acts"><button type="button" class="pri rasl" data-rasl="' + raslCode(t.id, S.floor, S.slot) + '">کڕین، حجز و پلانی پارەدان</button></div>' : '') +
          '<div class="acts"><button type="button" class="' + (RASL ? 'sec' : 'pri') + '" data-inside="doll">چوونە ژوورەوە 3D</button><button type="button" class="' + (RASL ? 'sec' : 'pri') + '" data-inside="360">360° لە ناوەوە</button></div>' +
          '<div class="acts"><a class="sec" href="tel:+9647501500505">پەیوەندی</a><a class="sec" href="' + wa + '" target="_blank" rel="noopener">واتسئاپ</a></div>' +
          '<button type="button" class="zoom uplan" data-full="' + IMG(p[7] + '.jpg') + '" aria-label="گەورەکردنی پلانی شوقە"><img src="' + IMG(p[7] + '.jpg') + '" alt="پلانی شوقەی ' + u.code + '" loading="lazy"></button>';
        if (isAdmin) h += crmUnit(id, st);
      }
    }
    panel.innerHTML = h; panel.scrollTop = 0;
    if (window.SIRAJ3D_SHEET && S.level !== prevLevel) window.SIRAJ3D_SHEET(false);
    prevLevel = S.level;
    const vr = document.getElementById('m3dVR'); if (vr) vr.hidden = !xrOK;
  }
  function crmUnit(id, st) {
    const my = leads.filter(l => l.unit === id);
    return '<div class="crm"><b>CRM — تەنیا بۆ تۆ و تیمەکەت دیارە</b>' +
      '<label>بارودۆخی شوقە<select id="crmSt">' + Object.keys(ST).map(k => '<option value="' + k + '"' + (k === (st || 'available') ? ' selected' : '') + '>' + ST[k][0] + '</option>').join('') + '</select></label>' +
      '<div class="crm2"><label>ناوی کڕیار<input id="crmName" autocomplete="off" value="' + esc(draft.name) + '"></label><label>ژمارەی تەلەفۆن<input id="crmPhone" inputmode="tel" autocomplete="off" value="' + esc(draft.phone) + '"></label></div>' +
      '<label>تێبینی<input id="crmNote" autocomplete="off" value="' + esc(draft.note) + '"></label>' +
      '<button type="button" class="pri" id="crmSave">پاشەکەوتکردن</button><span id="crmMsg" class="mp-n"></span>' +
      (my.length ? '<ul class="leads">' + my.map(l => '<li><b>' + esc(l.name) + '</b> <bdi>' + esc(l.phone) + '</bdi> — ' + esc(l.note) + ' <small>' + esc(new Date(l.at).toLocaleDateString('en-GB')) + '</small></li>').join('') + '</ul>' : '') + '</div>';
  }
  function crmAll() {
    const tot = { available: 0, reserved: 0, sold: 0 };
    const rows = TOWERS.map(t => { const k = towerCounts(t.id); Object.keys(tot).forEach(s => tot[s] += k[s]); return '<tr><td><bdi>' + t.id + '</bdi></td><td>' + k.available + '</td><td>' + k.reserved + '</td><td>' + k.sold + '</td></tr>'; }).join('');
    panel.innerHTML = '<div class="mp-h"><b>CRM — کورتەی فرۆشتن</b><span>تەنیا بۆ خاوەن و ئێدیتەرەکان دیارە.</span></div>' +
      '<table class="crmt"><thead><tr><th>تاوەر</th><th>بەردەست</th><th>حجز</th><th>فرۆشراو</th></tr></thead><tbody>' + rows + '<tr><td>کۆ</td><td>' + tot.available + '</td><td>' + tot.reserved + '</td><td>' + tot.sold + '</td></tr></tbody></table>' +
      '<b>داواکارییەکان (<bdi>' + leads.length + '</bdi>)</b>' +
      (leads.length ? '<ul class="leads">' + leads.slice().sort((a, b) => b.at - a.at).map(l => '<li><button type="button" class="lk" data-lead="' + esc(l.unit) + '"><bdi>' + esc(l.unit) + '</bdi></button> <b>' + esc(l.name) + '</b> <bdi>' + esc(l.phone) + '</bdi> — ' + esc(l.note) + '</li>').join('') + '</ul>' : '<p class="mp-n">هێشتا هیچ داواکارییەک تۆمار نەکراوە. لە کارتی هەر شوقەیەک ناوی کڕیار بنووسە.</p>') +
      '<div class="acts"><button type="button" class="pri" id="crmCopy">کۆپی وەک خشتە (CSV)</button><button type="button" class="sec" data-go="site">داخستن</button></div><span id="crmMsg" class="mp-n"></span>';
  }
  const draft = { name: '', phone: '', note: '' };
  let prevLevel = -1;

  const sheet = document.getElementById('m3dSheet') || panel;
  panel && panel.addEventListener('input', e => { if (e.target.id === 'crmName') draft.name = e.target.value; if (e.target.id === 'crmPhone') draft.phone = e.target.value; if (e.target.id === 'crmNote') draft.note = e.target.value; save(); });
  box.addEventListener('click', async e => {
    const b = e.target.closest('button,a'); if (!b || !box.contains(b)) return;
    const d = b.dataset;
    if (d.back) goBack();
    else if (d.go === 'site') goSite();
    else if (d.go === 'tower') goTower(S.tower);
    else if (d.go === 'floor') goFloor(S.floor);
    else if (d.go === 'unit') goUnit(S.slot);
    else if (d.tower) goTower(d.tower);
    else if (d.floor) goFloor(+d.floor);
    else if (d.unit) goUnit(+d.unit);
    else if (d.inside) goInside(d.inside);
    else if (d.in) { setInsideMode(d.in); }
    else if (d.lead) { const [tt, ff, ss] = d.lead.split('-'); goTower(tt, false); goFloor(+ff, false); goUnit(+ss); }
    else if (d.rasl) { try { parent.postMessage({ type: 'rasl-unit', code: d.rasl }, location.origin); } catch (err) { } }
    else if (b.id === 'crmSave') saveLead(b);
    else if (b.id === 'crmCopy') {
      const csv = 'unit,name,phone,note,date\n' + leads.map(l => [l.unit, l.name, l.phone, l.note, new Date(l.at).toISOString().slice(0, 10)].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(',')).join('\n');
      try { await navigator.clipboard.writeText(csv); document.getElementById('crmMsg').textContent = 'کۆپی کرا'; } catch (err) { document.getElementById('crmMsg').textContent = 'کۆپیکردن ڕێگەی پێنەدرا'; }
    }
  });
  async function saveLead(btn) {
    const msg = document.getElementById('crmMsg'), id = uid(S.tower, S.floor, S.slot);
    if (!db || !isAdmin) { msg.textContent = 'CRM لێرە بەردەست نییە'; return; }
    btn.disabled = true; msg.textContent = 'پاشەکەوت دەکرێت…';
    try {
      const s = document.getElementById('crmSt').value;
      if (s !== (status[id] || 'available')) await db.doc('units/' + id).set({ s, at: Date.now() });
      if (draft.name.trim() || draft.phone.trim()) {
        await db.doc('crm/' + id + '_' + Date.now().toString(36)).set({ unit: id, name: draft.name.trim(), phone: draft.phone.trim(), note: draft.note.trim(), s, at: Date.now() });
        draft.name = draft.phone = draft.note = '';
      }
      msg.textContent = 'پاشەکەوت کرا ✓';
    } catch (err) { msg.textContent = 'پاشەکەوت نەکرا، دووبارە هەوڵ بدەرەوە'; }
    btn.disabled = false; save();
  }

  // ---------------- picking ----------------
  const ray = new T.Raycaster(), ptr = new T.Vector2();
  let down = null, lastTap = 0;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    if (S.view === 'inside') {
      const now = performance.now();
      if (inMode === '360' && now - lastTap < 350) { const h = ray.intersectObject(inData.floorMesh)[0]; if (h) walkTo(h.point); }
      lastTap = now; return;
    }
    if (S.level >= 2) { const h = ray.intersectObjects(pickUnits)[0]; if (h) { goUnit(h.object.userData.slot); return; } }
    const h = ray.intersectObjects(pickTowers)[0];
    if (!h) return;
    const t = h.object.userData.t;
    if (S.tower !== t.id || S.level === 0) goTower(t.id);
    else { const f = Math.min(t.res, Math.max(1, Math.floor((h.point.y - t.podH) / FLOOR) + 1)); goFloor(f); }
  });

  // ---------------- day / night ----------------
  let isNight = false;
  function applyMode() {
    const n = isNight, inside = S.view === 'inside', sc = inside ? inScene : scene;
    sc.background = n ? SKY.night : SKY.day; sc.environment = n ? ENV.night : ENV.day;
    scene.fog = new T.Fog(n ? 0x0c1424 : 0xc9dbe9, 950, 3200);
    hemi.intensity = n ? 0.18 : 0.55; sun.intensity = n ? 0.1 : 1.25; sun.color.set(n ? 0x8fa6d6 : 0xffefd2);
    inHemi.intensity = n ? 0.35 : 0.75; inSun.intensity = n ? 0.15 : 0.9;
    groundM.color.set(n ? 0x3a4230 : 0xffffff);
    glowList.forEach(o => { o.m.emissiveIntensity = n ? o.nite : o.day; });
    const b = document.querySelector('#m3dNight span'); if (b) b.textContent = n ? 'دۆخی ڕۆژ' : 'دۆخی شەو';
  }
  applyMode();
  const syncRot = () => { const b = document.getElementById('m3dRot'); if (b) b.setAttribute('aria-pressed', String(controls.autoRotate)); };
  const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
  on('m3dNight', () => { isNight = !isNight; applyMode(); });
  on('m3dRot', () => { controls.autoRotate = !controls.autoRotate; syncRot(); });
  on('m3dReset', () => goSite());
  on('m3dCRM', () => { if (isAdmin) crmAll(); });

  // ---------------- VR (only where the browser allows it) ----------------
  let xrOK = false;
  if (navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(ok => { xrOK = !!ok; render(); }).catch(() => { });
  on('m3dVR', async () => {
    try {
      renderer.xr.enabled = true;
      const ses = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
      renderer.xr.setSession(ses);
      ses.addEventListener('end', () => { renderer.xr.enabled = false; });
    } catch (err) { renderer.xr.enabled = false; }
  });

  // ---------------- CRM data (claude db) + published snapshot fallback ----------------
  const HS = { held: 'reserved', res: 'reserved', sold: 'sold', na: 'na' };
  function take(u) {
    Object.keys(status).forEach(k => delete status[k]);
    Object.entries(u || {}).forEach(([code, st]) => { const m = String(code).match(/^([A-D])-(\d+)-(\d+)$/); if (m && HS[st]) status[uid(m[1], +m[2], +m[3])] = HS[st]; });
    statusKnown = true; statusFrom = 'rasl'; refresh();
  }
  if (RASL) {
    window.addEventListener('message', e => {
      if (e.source !== window.parent || e.origin !== location.origin) return;
      const d = e.data || {};
      if (d.type !== 'rasl-st') return;
      take(d.units);
    });
  } else if (window.raslLive) window.raslLive('mxsiraj01').then(d => take(d.units)).catch(() => { });
  function refresh() { paintFloor(); if (S.view !== 'inside') render(); }

  // ---------------- start ----------------
  function save() { }
  render();
  camera.position.copy(homePos()); controls.update();
  const deep = window.SIRAJ3D_DEEP;
  if (deep && TBY[deep[0]] && deep[1] >= 1 && deep[1] <= TBY[deep[0]].res && deep[2] >= 1 && deep[2] <= 8) { goTower(deep[0], false); goFloor(deep[1], false); goUnit(deep[2], !deep[3]); if (deep[3]) goInside(deep[3]); }
  if (RASL) try { parent.postMessage({ type: 'rasl-ready' }, location.origin); } catch (e) { }

  // ---------------- loop ----------------
  function updateOffset() {
    if (!sheet || !W || !H) return;
    const pw = sheet.offsetWidth, ph = sheet.offsetHeight, side = pw < W * 0.7;
    const ox = side ? Math.round(pw / 2) : 0, oy = side ? 0 : Math.round(ph / 2);
    if (ox || oy) camera.setViewOffset(W, H, ox, oy, W, H); else camera.clearViewOffset();
    camera.aspect = W / H; camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => {
    const w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    if (w !== W || h !== H) { W = w; H = h; renderer.setSize(W, H); }
    updateOffset();
  });
  ro.observe(box); if (sheet) ro.observe(sheet);
  let visible = true;
  const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.01 }); io.observe(box);
  const clock = new T.Clock();
  function tick(dt) {
    movers.forEach(o => { o.m.position.x += o.dir * o.v * dt; if (o.m.position.x > 700) o.m.position.x = -700; if (o.m.position.x < -700) o.m.position.x = 700; });
    if (tween) {
      const k = Math.min(1, (performance.now() - tween.t0) / tween.d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(tween.p0, tween.p1, e); controls.target.lerpVectors(tween.q0, tween.q1, e);
      if (k >= 1) tween = null;
    }
    controls.update();
    renderer.render(S.view === 'inside' ? inScene : scene, camera);
  }
  window.SIRAJ3D = { renderer, scene, camera, controls, step: dt => tick(dt), go: { site: goSite, tower: goTower, floor: goFloor, unit: goUnit, inside: goInside }, night: v => { isNight = v; applyMode(); } };
  // phones draw at 30 fps: smooth enough for a model, half the heat and battery
  let skip = 0, dragging = false;
  renderer.domElement.addEventListener('pointerdown', () => { dragging = true; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointercancel', () => { dragging = false; });
  renderer.setAnimationLoop(() => {
    if (box.hidden || !(visible || renderer.xr.isPresenting) || window.SIRAJ3D_PAUSE) { clock.getDelta(); return; }
    if (LOW && !renderer.xr.isPresenting && !tween && !dragging && (skip++ & 1)) return;
    tick(Math.min(clock.getDelta(), 0.1));
  });
  updateOffset();
  try { window.SIRAJ3D_READY && window.SIRAJ3D_READY(); } catch (e) { }
})();
