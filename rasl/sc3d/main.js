// Scene, light, camera moves and the page around the 3D model.
import { THREE, M, rnd } from './lib.js?v=4';
import { OrbitControls } from './vendor/OrbitControls.js';
import { Garden, car, PAINT, detail } from './plants.js?v=4';
import { buildSite, PLACES, LETTERS, HOMES } from './site.js?v=4';
import { towerScene, OFFSET, POD, FH, TINT } from './tower.js?v=4';
import { TYPES, flat } from './flat.js?v=4';
import { FLOORS, villaFloor, garden, RISE } from './villa.js?v=4';
import { stock, STATES, cell, priceOf, tally, saveFlats, saveFloor, openStock } from './stock.js';

const $ = id => document.getElementById(id), phone = matchMedia('(max-width:720px)').matches, low = phone || (navigator.deviceMemory || 8) < 4;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

detail.tree = low ? 0 : 1;
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('say').textContent = 'ئەم ئامێرە پشتگیری 3D ناکات. تکایە بە وێبگەڕێکی نوێ بیکەرەوە.'; throw e; }
renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1.6 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.NeutralToneMapping;
document.body.prepend(renderer.domElement);
renderer.domElement.tabIndex = 0; renderer.domElement.setAttribute('aria-label', 'مۆدێلی 3D ی پڕۆژەکە');

const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, 1, 1, 6000);
scene.fog = new THREE.Fog(0xffffff, 900, 4200);
const sun = new THREE.DirectionalLight(0xffffff, 3), hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a60, 1);
sun.castShadow = true; sun.shadow.mapSize.setScalar(low ? 2048 : 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .4;
scene.add(sun, sun.target, hemi);

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: V(0, 1, 0) }, glow: { value: new THREE.Color() }, star: { value: 0 } },
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 top,mid,low,sun,glow;uniform float star;
    float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,1.)),h(vec3(i+vec2(1,0),1.)),f.x),mix(h(vec3(i+vec2(0,1),1.)),h(vec3(i+1.,1.)),f.x),f.y);}
    void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.16,.75,y));
      float s=max(dot(v,normalize(sun)),0.);c+=glow*(pow(s,6.)*.35+pow(s,90.)*.8+pow(s,1400.)*6.);
      vec2 p=v.xz/(v.y+.18)*2.2;float k=n(p)*.5+n(p*2.3)*.3+n(p*5.)*.2;c=mix(c,mix(low,vec3(1.),.35)*(1.-star*.93),smoothstep(.52,.85,k)*smoothstep(.02,.2,v.y)*.5);
      vec3 g=floor(v*190.);c+=star*step(.9965,h(g))*smoothstep(.1,.4,v.y)*.7;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(4600, 32, 20), skyMat); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
const pmrem = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), skyMat));
let env;

const TIMES = {
  day: { sun: [.5, .8, .42], c: 0xffefd8, i: 2.8, h: [0xdcecff, 0xb5a888, 1.3], top: 0x3f7fb5, mid: 0x93bfda, low: 0xe3eaea, glow: 0xfff0d0, fog: 0xcfe0e9, exp: .95, lamp: 0, star: 0, env: .55 },
  dusk: { sun: [-.7, .42, .5], c: 0xffc58a, i: 2.9, h: [0xcfd8ee, 0xc09a7c, 1.5], top: 0x35608f, mid: 0xb4b9c6, low: 0xf6b98a, glow: 0xff9a4a, fog: 0xeec0a0, exp: 1, lamp: .3, star: 0, env: .6 },
  night: { sun: [-.4, .7, .35], c: 0x9db8ea, i: .8, h: [0x6f8cc4, 0x3a3644, 1.1], top: 0x060d1e, mid: 0x10203a, low: 0x2c3f5e, glow: 0x000000, fog: 0x1b2a42, exp: 1.05, lamp: 1, star: 1, env: .5 },
};
let time = 'dusk', dir = V(0, 1, 0);
function setTime(t) {
  time = t; const T = TIMES[t], u = skyMat.uniforms; dir.set(...T.sun).normalize();
  sun.color.set(T.c); sun.intensity = T.i; hemi.color.set(T.h[0]); hemi.groundColor.set(T.h[1]); hemi.intensity = T.h[2];
  u.top.value.set(T.top); u.mid.value.set(T.mid); u.low.value.set(T.low); u.glow.value.set(T.glow); u.sun.value.copy(dir); u.star.value = T.star;
  scene.fog.color.set(T.fog); renderer.toneMappingExposure = T.exp;
  M.lit.emissiveIntensity = T.lamp ** 2 * .95; M.warm.emissiveIntensity = T.lamp * 2.2; M.neon.emissiveIntensity = T.lamp > .9 ? 2.4 : T.lamp * .5; M.pool.emissiveIntensity = T.lamp > .9 ? .5 : 0; M.castle.emissiveIntensity = T.lamp > .9 ? 2 : T.lamp * .4;
  M.water.color.set(t === 'night' ? 0x16343f : t === 'dusk' ? 0x3d6a74 : 0x40808a);
  env?.dispose(); env = pmrem.fromScene(envScene, 0, .1, 100); scene.environment = env.texture; scene.environmentIntensity = T.env;
  for (const b of $('time').children) b.setAttribute('aria-pressed', b.dataset.t === t);
  lastShadow = null;
}
// the shadow map follows what the camera looks at
let lastShadow = null;
const inner = () => view === 'flat' || view === 'villa';
function shadows() {
  const d = camera.position.distanceTo(controls.target), r = view === 'flat' ? 14 : view === 'villa' ? 24 : view === 'tower' ? 105 : THREE.MathUtils.clamp(d * .85, 130, 900), c = view === 'tower' ? V(0, 8, 0) : inner() ? V(0, 0, 0) : controls.target;
  if (lastShadow && lastShadow.v === view && Math.abs(lastShadow.r / r - 1) < .16 && lastShadow.c.distanceTo(c) < r * .16) return;
  lastShadow = { r, c: c.clone(), v: view }; const s = sun.shadow.camera;
  s.left = s.bottom = -r; s.right = s.top = r; s.near = 1; s.far = r * 5 + 200; s.updateProjectionMatrix();
  const T = TIMES[time], inFlat = inner(), ray = inFlat ? V(dir.x * .7, 1.1, dir.z * .8).normalize() : dir;
  sun.intensity = T.i * (inFlat && time !== 'night' ? .62 : 1); hemi.intensity = T.h[2] * (inFlat ? 1.35 : 1);
  const plain = inFlat && time !== 'night'; sun.color.set(plain ? 0xfff0df : T.c); hemi.color.set(plain ? 0xf4f6fa : T.h[0]); hemi.groundColor.set(plain ? 0xc9c0b4 : T.h[1]);
  sun.shadow.normalBias = r / 1100; sun.target.position.copy(c); sun.position.copy(c).addScaledVector(ray, r * 2.4 + 80); renderer.shadowMap.needsUpdate = true;
}

// ---------- mountains around the city ----------
const far = new THREE.Group(); scene.add(far);
for (const [R, H, col, seed] of [[3000, 420, 0x7b7a86, 1], [2350, 210, 0x8d8468, 5]]) {
  const n = 420, m = 12, P = [], I = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const a = i / n * 6.2832, t = j / m, f = k => Math.sin(a * k + seed * k), h = (.55 + .22 * f(5) + .16 * f(11) + .1 * f(23) + .08 * f(47)) * H, q = R + t * 700;
    P.push(Math.cos(a) * q, Math.sin(t * Math.PI) * h * (1 + .1 * Math.sin(a * 90 + j * 2) + .07 * Math.sin(a * 171 + j * 3.3)) - 6, Math.sin(a) * q);
    if (i < n && j < m) { const k = i * (m + 1) + j; I.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  g.computeVertexNormals(); far.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: col, roughness: 1, side: THREE.DoubleSide })));
}

// ---------- the three views ----------
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = .07; controls.zoomToCursor = false; controls.maxPolarAngle = 1.5;
const C = [820, 560], P = (x, y, z) => V(x - C[0], y, z - C[1]);
const made = {}; let view = '', type = 'A', cut = -1, block = 1, flatNo = 0, lifts = Array(7).fill(0), opened = 0, atHome = null, atVilla = null, vfloor = 0, tour = -1, tourAt = 0;

const make = {
  plan() { const s = buildSite(low); s.root.position.set(-C[0], 0, -C[1]); return s; },
  tower() {
    const g = new Garden();
    for (let z = -120; z <= 120; z += 17) { g.add('palm', 33, z, 1.15).add('round', 64, z + 7, 1); }
    for (let i = 0; i < 90; i++) { g.add('round', rnd(75, 200), rnd(-240, 240), rnd(1, 1.6)); g.add(i % 3 ? 'round' : 'pine', rnd(-200, -46), rnd(-240, 240), rnd(1, 1.6)); }
    for (let i = 0; i < 46; i++) g.add('person', rnd(26, 36), rnd(-95, 95));
    for (let z = -80; z <= 80; z += 5) g.add('bush', 25.5, z, .7);
    for (let i = 0; i < 24; i++) g.add('round', rnd(-14, 14), rnd(-9, 9), .75, POD);
    const t = towerScene(g.build()), at = [];
    for (let z = -100; z < 100; z += 6.8) if (rnd() < .6) at.push(new THREE.Matrix4().makeRotationY(Math.PI / 2 * 0).setPosition(40.6, 0, z + .3).scale(V(1, 1, 1)));
    for (let i = 0; i < 9; i++) at.push(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(i % 2 ? 46.4 : 54, 0, -120 + i * 27));
    t.root.add(car().instances(at, at.map(() => PAINT[Math.floor(rnd(PAINT.length))]))); return t;
  },
  flat() { return { root: new THREE.Group(), kinds: {} }; },
  villa() { return { root: new THREE.Group(), floors: [], land: {} }; },
};
const SPOT = {
  plan: () => aim(P(phone ? 860 : 930, 0, 550), phone ? 1450 : 960, .32, .92),
  tower: () => cut >= 0 ? aim(V(0, POD + cut * FH, -OFFSET), phone ? 100 : 66, 1.25, .62) : aim(V(0, 15, 0), phone ? 235 : 142, 1.18, 1.36),
  flat: () => { const [w, d] = TYPES[type].size; return aim(V(0, 0, .3), Math.max(w, d) * (phone ? 3.3 : 1.55), .25, phone ? .4 : .56); },
  villa: () => aim(V(0, 0, 1), phone ? 48 : 29, .3, phone ? .42 : .6),
};
// a camera position from target, distance, turn and tilt
const aim = (t, d, turn, tilt) => ({ t, p: V(Math.sin(turn) * Math.sin(tilt), Math.cos(tilt), Math.cos(turn) * Math.sin(tilt)).multiplyScalar(d).add(t) });
let fly = null;
function go(to, ms = 1500) {
  if (still || !ms) { camera.position.copy(to.p); controls.target.copy(to.t); fly = null; return; }
  fly = { a: camera.position.clone(), b: controls.target.clone(), to, t0: performance.now(), ms, up: Math.min(160, camera.position.distanceTo(to.p) * .12) * (view === 'plan') };
}
controls.addEventListener('start', () => { fly = null; stopTour(); $('hint').hidden = true; });

function show(v, opt = {}) {
  const first = view === '', change = view !== v; view = v; stopTour();
  made[v] ??= make[v](); if (!made[v].root.parent) scene.add(made[v].root);
  for (const k in made) made[k].root.visible = k === v;
  far.visible = !inner();
  camera.fov = inner() ? 45 : 42;
  Object.assign(controls, v === 'plan' ? { minDistance: 45, maxDistance: 1700, maxPolarAngle: 1.47 } : v === 'tower' ? { minDistance: 14, maxDistance: 330, maxPolarAngle: 1.52 } : { minDistance: .5, maxDistance: 70, maxPolarAngle: 1.62 });
  if (v === 'flat') { flatNo = opt.no || 0; setFlat(opt.type || type); }
  if (v === 'villa') setVilla(opt.floor ?? 0);
  if (v === 'tower') { setBlock(opt.block ?? block); setCut(opt.cut ?? -1); }
  if (change) go(SPOT[v](), 0);
  if (v === 'plan') { overview(); if (first && !still) { const s = SPOT.plan(); camera.position.copy(s.p).multiplyScalar(1.5); go(s, 2600); } }
  for (const k of ['plan', 'tower', 'flat', 'villa']) $('p-' + k).hidden = k !== v;
  for (const b of $('views').children) b.setAttribute('aria-pressed', b.dataset.v === v);
  labels(); message(); lastShadow = null; resize();
  try { history.replaceState(null, '', '#' + (v === 'flat' ? 'flat-' + TYPES[type].m2 : v)); } catch { /* sandboxed */ }
}

// plan
const overview = () => { $('name').textContent = 'ماستەرپلانی پڕۆژە'; $('text').textContent = 'دەست لە هەر ناوێک یان هەر ڤێلایەک بدە بۆ ئەوەی لێی نزیک ببیتەوە.'; $('enter').hidden = true; $('find').value = ''; atHome = atVilla = null; if (made.plan) labels(); message(); };
function visit(i) {
  const [n, x, z, y, d, text] = PLACES[i]; $('name').textContent = n; $('text').textContent = text; $('enter').hidden = true; $('find').value = 'p' + i; atHome = atVilla = null; if (n === 'ڤێلاکان') { $('text').textContent = text + ' دەست لە هەر ڤێلایەک بدە بۆ بینینی زانیاری و چوونە ناوی.'; $('enter').textContent = 'چوونە ناو ڤێلا'; $('enter').hidden = false; } labels(); message();
  const a = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z); go(aim(P(x, y * .3, z), d * (phone ? 1.35 : 1), a + .35, 1.02), 1900);
}
function stopTour() { tour = -1; $('tour').setAttribute('aria-pressed', 'false'); $('tour').textContent = 'گەشتی خۆکار'; }
const STOPS = [0, 1, 2, 7, 8, 12, 4, 14, 6];
$('tour').onclick = () => { if (tour >= 0) return stopTour(); stopTour(); tour = 0; tourAt = 0; $('tour').setAttribute('aria-pressed', 'true'); $('tour').textContent = 'وەستاندنی گەشت'; };
$('home').onclick = () => { stopTour(); overview(); go(SPOT.plan()); };
$('enter').onclick = () => atHome ? show('tower', { block: atHome }) : show('villa');
const VPRICE = [[300, 370000], [450, 570000], [600, 680000]]; // plot m² -> price from; the 1000 m² plots have no price yet
const kind = v => v.large ? 'ڤێلای گەورە، زەوی 1000 م²' : 'ڤێلای ئاسایی';
function pickVilla(v) { // a villa on the plan
  stopTour(); atHome = null; atVilla = v; $('find').value = '';
  $('name').textContent = 'ڤێلای V' + v.n; $('text').textContent = kind(v) + '، 2 نهۆم و باخچە' + (v.large ? ' و مەلەوانگە' : '') + (v.large ? '. نرخ: پەیوەندی بکە.' : `. نرخ لە ${usd(VPRICE[0][1])}، بەپێی ڕووبەری زەوی.`); $('enter').textContent = 'چوونە ناو ڤێلا'; $('enter').hidden = false; message(); labels();
  const a = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z); go(aim(P(v.x, 3, v.z), phone ? 95 : 66, a + .2, .95), 1500);
}
function pickHome(n) { // a residential block on the plan
  const h = HOMES.find(o => o.n === n); stopTour(); atHome = n; block = n; atVilla = null; labels(); $('enter').textContent = 'چوونە ناو باڵەخانە';
  $('name').textContent = 'باڵەخانەی B' + n; $('text').textContent = '6 نهۆم، لە هەر نهۆمێکدا 10 شوقە.'; $('enter').hidden = false; $('find').value = 'b' + n; message();
  const a = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z); go(aim(P(h.x, 10, h.z), phone ? 190 : 135, a + .25, 1.05), 1700);
}
$('find').innerHTML = '<option value="">هەموو پڕۆژە</option><optgroup label="باڵەخانەکان">' + [...HOMES].sort((a, b) => a.n - b.n).map(h => `<option value="b${h.n}">باڵەخانەی B${h.n}</option>`).join('') + '</optgroup><optgroup label="شوێنەکان">' + PLACES.map((p, i) => PLACES.findIndex(q => q[0] === p[0]) === i ? `<option value="p${i}">${p[0]}</option>` : '').join('') + '</optgroup>';
$('find').onchange = e => { const v = e.target.value; stopTour(); if (!v) { overview(); go(SPOT.plan()); } else if (v[0] === 'b') pickHome(+v.slice(1)); else visit(+v.slice(1)); };

// contact: the message carries whatever is on screen
function summary() {
  const t = TYPES[type];
  if (view === 'flat') {
    const p = cost(), s = flatNo ? cell(block, opened + 1, flatNo).s : '';
    return `سولی کۆڕنیش\n${flatNo ? place() + '\n' : ''}${s ? 'دۆخ: ' + STATES[s] + '\n' : ''}شوقەی ${t.m2} م²، ${t.beds} ژووری نوستن\nکۆی نرخ: ${usd(p)}` + (p === t.price ? `\nپێشەکی: ${usd(t.down[1])}\nلە کاتی هەیکەل: ${usd(t.frame[1])}\nوەرگرتنی کلیل: ${usd(t.key[1])}\nقیستی مانگانە: ${usd(t.month)} (پێش وەرگرتنی کلیل)` : '');
  }
  if (view === 'villa' || atVilla) return 'سولی کۆڕنیش\n' + (atVilla ? `ڤێلای V${atVilla.n} · ${kind(atVilla)}` : 'ڤێلا') + (atVilla?.large ? '' : '\n' + VPRICE.map(([m, p]) => `زەوی ${m} م²: لە ${usd(p)}`).join('\n')) + '\nنرخی کۆتایی و پلانی پارەدان';
  if (view === 'tower') return `سولی کۆڕنیش\nباڵەخانەی B${block}${cut >= 0 ? '، نهۆمی ' + (cut + 1) : ''}`;
  return 'سولی کۆڕنیش' + ($('find').value ? '\n' + $('name').textContent : '');
}
const place = () => `باڵەخانەی B${block} · نهۆمی ${opened + 1} · شوقەی ${flatNo}`;
function message() { $('wa').href = 'https://wa.me/9647501500505?text=' + encodeURIComponent('سڵاو، زانیاریم دەوێت دەربارەی:\n' + summary()); $('copy').textContent = 'کۆپی'; }
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(summary() + '\n\nپەیوەندی: 0750 150 0505'); $('copy').textContent = 'کۆپی کرا'; } catch { $('copy').textContent = 'کۆپی نەکرا'; } };

// tower
function setBlock(n) { block = n; $('tname').textContent = 'باڵەخانەی B' + n; made.tower.name('B' + n, 'B' + (n < 16 ? n + 1 : n - 1)); }
// ---------- sold, reserved, free ----------
function counts(floor) { const n = tally(block, floor); const t = Object.keys(STATES).filter(k => n[k]).map(k => `${n[k]} ${STATES[k]}`).join('، '); return t ? ` (${t})` : ''; }
function paint() { // colour the opened floor by state
  for (const p of made.tower?.hit || []) { const { s } = cell(block, opened + 1, p.userData.n); p.material.color.set(s === 'sold' ? 0x2c343c : s === 'held' ? 0xffc23d : TINT[p.userData.type]); p.material.opacity = s === 'sold' ? .72 : s === 'held' ? .4 : .13; }
}
let brush = '';
const say = (t, box) => { $(box).querySelector('.said').textContent = t; };
async function keep(job, box) { say('پاشەکەوت دەکرێت…', box); try { await job(); say('پاشەکەوت کرا', box); return true; } catch { say('پاشەکەوت نەکرا. ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.', box); return false; } }
const buttons = Object.entries(STATES).map(([k, t]) => `<button data-s="${k}" aria-pressed="false">${t}</button>`).join('');
$('brush').innerHTML = buttons + '<button data-s="none" aria-pressed="false">سڕینەوەی نیشان</button>'; $('states').innerHTML = buttons;
$('brush').onclick = e => { const b = e.target.closest('button'); if (!b) return; brush = brush === b.dataset.s ? '' : b.dataset.s; for (const c of $('brush').children) c.setAttribute('aria-pressed', c.dataset.s === brush); $('allfloor').disabled = !brush || cut < 0; say(brush && cut < 0 ? 'نهۆمێک هەڵبژێرە.' : '', 'mark'); };
$('mark').ontoggle = () => { if (!$('mark').open && brush) { brush = ''; for (const c of $('brush').children) c.setAttribute('aria-pressed', 'false'); $('allfloor').disabled = true; } };
const markFlats = nos => { const s = brush === 'none' ? '' : brush, f = opened + 1; keep(() => saveFlats(block, nos.map(n => [f, n, { s }])), 'mark'); };
$('allfloor').onclick = () => markFlats([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
$('states').onclick = e => { const b = e.target.closest('button'); if (!b) return; const s = cell(block, opened + 1, flatNo).s === b.dataset.s ? '' : b.dataset.s, n = flatNo; keep(() => saveFlats(block, [[opened + 1, n, { s }]]), 'edit'); };
const digits = v => v.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776).replace(/[$,،٬\s]/g, '');
$('save').onclick = async () => {
  const v = digits($('cost').value), p = +v, f = opened + 1, n = flatNo, k = type, whole = $('scope').value === 'floor';
  if (!/^\d+$/.test(v) || p < 1000 || p > 1e8) return say('نرخەکە بە ژمارە بنووسە، بۆ نموونە 105000.', 'edit');
  await keep(async () => { if (whole) { await saveFloor(k, f, p); await saveFlats(block, [[f, n, { p: 0 }]]); } else await saveFlats(block, [[f, n, { p }]]); }, 'edit');
};
$('reset').onclick = () => { const f = opened + 1, n = flatNo, k = type, whole = $('scope').value === 'floor'; keep(async () => { await saveFlats(block, [[f, n, { p: whole ? 0 : TYPES[k].price }]]); if (whole) await saveFloor(k, f, 0); }, 'edit').then(ok => { if (ok) $('cost').value = cost(); }); };
const cost = () => (flatNo && priceOf(block, opened + 1, flatNo, type)) || TYPES[type].price;
function status(fresh) { // state and price on the flat card
  const p = cost(), s = flatNo ? cell(block, opened + 1, flatNo).s : '', own = p === TYPES[type].price;
  $('price').textContent = usd(p); $('plan').hidden = !own; $('other').hidden = own;
  $('state').className = s; $('state').textContent = s ? STATES[s] : stock.failed ? 'بۆ زانینی بەردەستبوون پەیوەندی بکە' : ''; $('state').hidden = !flatNo || !$('state').textContent;
  $('edit').hidden = !(stock.owner && stock.ready && flatNo); for (const b of $('states').children) b.setAttribute('aria-pressed', b.dataset.s === s);
  if (fresh) { $('cost').value = p; $('scope').value = 'one'; say('', 'edit'); }
}
function stockChanged() {
  $('mark').hidden = !(stock.owner && stock.ready);
  if (view === 'tower') { $('ttext').textContent = $('ttext').textContent.replace(/ \([^)]*\)$/, '') + counts(cut >= 0 ? cut + 1 : 0); paint(); labels(); }
  if (view === 'flat') { status(document.activeElement !== $('cost') && !$('edit').open); message(); }
}

function setCut(f) { // f: storey to open, or -1 for the closed building
  cut = f; if (f >= 0) { opened = f; made.tower.open.position.y = POD + f * FH + .42; }
  $('cut').hidden = f < 0; $('allfloor').disabled = f < 0 || !brush; [...$('floors').children].forEach((b, i) => b.setAttribute('aria-pressed', i === f));
  $('ttext').textContent = f >= 0 ? `نهۆمی ${f + 1}: دەست لە شوقەیەک بدە بۆ چوونە ناوی.${counts(f + 1)}` : 'نهۆمێک هەڵبژێرە، یان دەست لە خودی نهۆمەکە بدە لەسەر باڵەخانەکە.' + counts();
  paint();
  if (still) lifts = lifts.map((_, k) => f >= 0 && k >= f ? 1 : 0);
  labels(); message(); renderer.shadowMap.needsUpdate = true;
}
$('floors').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<button aria-label="نهۆمی ${n}" aria-pressed="false">${n}</button>`).join('');
const openFloor = f => { setCut(f); go(SPOT.tower(), 1500); };
$('floors').onclick = e => { const b = e.target.closest('button'); if (b) openFloor([...$('floors').children].indexOf(b)); };
$('cut').onclick = () => openFloor(-1);
$('toplan').onclick = () => { show('plan'); pickHome(block); };

// flats
const usd = n => '$' + n.toLocaleString('en-US');
$('types').innerHTML = ['C', 'B', 'A'].map(k => `<button data-k="${k}"><b>${TYPES[k].m2} م²</b>${TYPES[k].beds} نوستن</button>`).join('');
function setFlat(k) {
  type = k; const t = TYPES[k], f = made.flat;
  if (!f.kinds[k]) { const g = flat(k); g.position.set(-t.size[0] / 2, 0, -t.size[1] / 2); f.kinds[k] = g; f.root.add(g); }
  if (!f.floor) { f.floor = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshStandardMaterial({ color: 0xd8cdbb, roughness: 1 })); f.floor.rotation.x = -Math.PI / 2; f.floor.position.y = -.26; f.floor.receiveShadow = true; f.root.add(f.floor); }
  for (const i in f.kinds) f.kinds[i].visible = i === k;
  $('fname').textContent = `شوقەی ${t.m2} م²`; $('where').textContent = flatNo ? place() : ''; $('where').hidden = $('tofloor').hidden = !flatNo; status(true); message();
  const row = (a, [n, v]) => `<div><dt>${a}</dt><dd>${n} دەفتەر · <bdi>${usd(v)}</bdi></dd></div>`;
  $('plan').innerHTML = row('پێشەکی', t.down) + row('لە کاتی هەیکەل', t.frame) + row('وەرگرتنی کلیل', t.key) + `<div><dt>قیستی مانگانە</dt><dd><bdi>${usd(t.month)}</bdi></dd></div>`;
  $('eyes').innerHTML = '<button data-i="-1" aria-pressed="true">لە سەرەوە</button>' + t.inside.map((r, i) => `<button data-i="${i}" aria-pressed="false">${r[0]}</button>`).join('');
  for (const b of $('types').children) b.setAttribute('aria-pressed', b.dataset.k === k);
  lastShadow = null;
}
$('types').onclick = e => { const b = e.target.closest('button'); if (b) { if (b.dataset.k !== type) flatNo = 0; indoors = false; setFlat(b.dataset.k); go(SPOT.flat(), 900); labels(); try { history.replaceState(null, '', '#flat-' + TYPES[type].m2); } catch { /* sandboxed */ } } };
let indoors = false;
// villas
const floorOf = () => FLOORS[vfloor], inV = (x, z, y) => V(x - 8, y, z - 6.5);
function setVilla(i) {
  const f = made.villa, big = !!atVilla?.large; vfloor = i; indoors = false;
  if (!f.floors[i]) { const g = villaFloor(i); g.position.set(-8, 0, -6.5); f.floors[i] = g; f.root.add(g); }
  if (!f.land[big]) { const g = garden(big); g.position.set(-8, 0, -6.5); f.land[big] = g; f.root.add(g); }
  if (!f.disc) { f.disc = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshStandardMaterial({ color: 0xd8cdbb, roughness: 1 })); f.disc.rotation.x = -Math.PI / 2; f.disc.receiveShadow = true; f.root.add(f.disc); }
  f.floors.forEach((g, k) => { g.visible = k === i; }); for (const k in f.land) { f.land[k].visible = k === String(big); f.land[k].position.y = -i * RISE; } f.disc.position.y = -.41 - i * RISE;
  $('vname').textContent = atVilla ? 'ڤێلای V' + atVilla.n : 'ناوەوەی ڤێلا'; $('vkind').textContent = (atVilla ? kind(atVilla) : 'لە ماستەرپلانەوە ڤێلایەک هەڵبژێرە') + '. ناوەوەکەی نموونەییە.';
  $('vlist').innerHTML = [['نهۆم', '2'], ['ژووری نوستن', '4 + ژووری میوان'], ['دانیشتن', 'هۆڵ، دیوانخانە، هۆڵی خێزان'], ['حەمام', '3'], ['دەرەوە', big ? 'باخچە، مەلەوانگە، پارکینگ' : 'باخچە و پارکینگ']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('vprice').innerHTML = (big ? [['زەوی 1000 م²', 'پەیوەندی بکە']] : VPRICE.map(([m, p]) => [`زەوی ${m} م²`, `لە <bdi>${usd(p)}</bdi>`]).concat(atVilla ? [] : [['زەوی 1000 م²', 'پەیوەندی بکە']])).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  [...$('vfloors').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('veyes').innerHTML = '<button data-i="-1" aria-pressed="true">لە سەرەوە</button>' + floorOf().inside.map((r, k) => `<button data-i="${k}" aria-pressed="false">${r[0]}</button>`).join('');
  lastShadow = null; message();
}
$('vfloors').onclick = e => { const b = e.target.closest('button'); if (!b) return; setVilla([...$('vfloors').children].indexOf(b)); labels(); go(SPOT.villa(), 900); };
$('veyes').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; for (const c of $('veyes').children) c.setAttribute('aria-pressed', c === b);
  const i = +b.dataset.i; indoors = i >= 0; labels(); if (i < 0) return go(SPOT.villa());
  const [, ex, ez, lx, lz] = floorOf().inside[i], eye = inV(ex, ez, 1.62), look = inV(lx, lz, 1.05);
  go({ p: eye, t: eye.clone().lerp(look, Math.min(1, 1.1 / eye.distanceTo(look))) }, 1800); if (phone) $('card').classList.add('shut'), foldText();
};
$('vback').onclick = () => { const v = atVilla; indoors = false; show('plan'); v ? pickVilla(v) : visit(PLACES.findIndex(p => p[0] === 'ڤێلاکان')); };
$('tofloor').onclick = () => { indoors = false; show('tower', { cut: opened }); };
$('eyes').onclick = e => {
  const b = e.target.closest('button'); if (!b) return; for (const c of $('eyes').children) c.setAttribute('aria-pressed', c === b);
  const i = +b.dataset.i, t = TYPES[type]; indoors = i >= 0; labels(); if (i < 0) return go(SPOT.flat());
  const [, ex, ez, lx, lz] = t.inside[i], w = (x, z, y) => V((x - t.o[0]) * t.s - t.size[0] / 2, y, (z - t.o[1]) * t.s - t.size[1] / 2), eye = w(ex, ez, 1.62), look = w(lx, lz, 1.05);
  go({ p: eye, t: eye.clone().lerp(look, Math.min(1, 1.1 / eye.distanceTo(look))) }, 1800); if (phone) $('card').classList.add('shut'), foldText();
};

// ---------- labels over the model ----------
let L = [];
function labels() {
  for (const k of ['flat', 'villa']) made[k]?.root.traverse(o => { if (o.name === 'ceiling') o.visible = indoors; });
  const box = $('labels'); box.textContent = ''; L = [];
  const add = (text, at, cls, act, rank = 1) => { const b = document.createElement('button'); b.textContent = text; b.className = cls; if (act) b.onclick = act; else b.tabIndex = -1; box.append(b); L.push({ b, at, rank, w: 0 }); };
  if (view === 'plan') {
    PLACES.forEach((p, i) => add(p[0], P(p[1], p[3], p[2]), p.includes('mark') ? 'mark' : '', () => { stopTour(); visit(i); }, p.includes('mark') ? 1.5 : p[6]));
    LETTERS.forEach(([l, x, z]) => add(l, P(x, 16, z), 'letter', () => { stopTour(); $('name').textContent = 'بلۆکی دوکان ' + l; $('text').textContent = 'بلۆکی بازرگانی لە بەری سەرەوەی ڕووبار، بەپێی پیتەکانی سەر نەخشە.'; $('enter').hidden = true; go(aim(P(x, 5, z + 14), phone ? 130 : 95, .3, 1.1), 1700); }, 2.5));
    HOMES.forEach(h => add('B' + h.n, P(h.x, 31, h.z), 'home', () => pickHome(h.n), 1.8));
    if (atVilla) add('V' + atVilla.n, P(atVilla.x, 9, atVilla.z), 'mark', () => show('villa'), 0);
  } else if (view === 'villa') { if (!indoors) floorOf().rooms.forEach(([n, x, z]) => add(n, inV(x, z, 1.2), 'room', null, 1)); }
  else if (view === 'tower' && cut >= 0) made.tower.hit.forEach(({ userData: u }) => { const s = cell(block, opened + 1, u.n).s, off = s === 'sold' || s === 'held'; add(`${u.n} · ${off ? STATES[s] : TYPES[u.type].m2 + ' م²'}`, u.at.clone().add(made.tower.open.position), off ? s : u.type, () => enterFlat(u), 1); });
  else if (view === 'flat' && !indoors) { const t = TYPES[type]; t.rooms.forEach(([n, x, z]) => add(n, V((x - t.o[0]) * t.s - t.size[0] / 2, 1.2, (z - t.o[1]) * t.s - t.size[1] / 2), 'room', null, 1)); }
}
const enterFlat = u => { if (brush) return markFlats([u.n]); indoors = false; show('flat', { type: u.type, no: u.n }); };
const v3 = new THREE.Vector3();
function placeLabels(W, H) {
  const taken = [], hide = !$('card').hidden && $('card').getBoundingClientRect();
  if (hide) taken.push([hide.left, hide.top, hide.right, hide.bottom]);
  for (const id of ['views', 'time']) { const r = $(id).getBoundingClientRect(); taken.push([r.left, r.top, r.right, r.bottom]); }
  const list = L.map(l => { v3.copy(l.at).project(camera); l.x = (v3.x + 1) / 2 * W; l.y = (1 - v3.y) / 2 * H; l.z = v3.z; return l; }).sort((a, b) => a.rank - b.rank || a.z - b.z);
  for (const l of list) {
    l.w ||= l.b.offsetWidth; l.h ||= l.b.offsetHeight; const x = l.x - l.w / 2, y = l.y - l.h - 14, r = [x - 4, y - 3, x + l.w + 4, y + l.h + 3];
    const ok = l.z < 1 && r[0] > 0 && r[2] < W && r[1] > 0 && r[3] < H && !taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
    l.b.style.visibility = ok ? 'visible' : 'hidden'; if (ok) { taken.push(r); l.b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  }
}

// tap a flat on the opened floor
const ray = new THREE.Raycaster(); let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7 || inner()) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  if (view === 'plan') {
    const s = made.plan, h = ray.intersectObject(s.blocks)[0], v = s.homes.map((g, k) => { const q = ray.intersectObject(g.children[0])[0]; return q && { d: q.distance, v: s.villas.find(o => o.large === !!k && o.at === q.instanceId) }; }).filter(Boolean).sort((a, b) => a.d - b.d)[0];
    if (h && !(v && v.d < h.distance)) pickHome(HOMES[h.instanceId].n); else if (v) pickVilla(v.v); return;
  }
  const flats = cut >= 0 && ray.intersectObjects(made.tower.hit)[0], wall = ray.intersectObjects(made.tower.pieces.filter(p => p.visible))[0];
  if (flats && !(wall && wall.distance < flats.distance)) enterFlat(flats.object.userData);
  else if (wall && wall.object.userData.floor < 6) openFloor(wall.object.userData.floor);
});
$('time').onclick = e => { const b = e.target.closest('button'); if (b) setTime(b.dataset.t); };
$('views').onclick = e => { const b = e.target.closest('button'); if (b) { indoors = false; show(b.dataset.v); } };
const foldText = () => { $('fold').textContent = $('card').classList.contains('shut') ? 'کردنەوە' : 'بچووک'; };
$('fold').onclick = () => { $('card').classList.toggle('shut'); foldText(); }; foldText();
// keep the model centred in the part of the screen the card leaves free
function resize() { const w = innerWidth, h = innerHeight, wide = w > 720; camera.aspect = w / h; camera.setViewOffset(w, h, wide ? 160 : 0, wide ? 0 : view === 'plan' ? h * .1 : h * .22, w, h); camera.updateProjectionMatrix(); renderer.setSize(w, h, false); }
addEventListener('resize', resize);

// ---------- loop ----------
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
let clock = 0, prev = 0;
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now; if (!still) clock += dt;
  if (fly) {
    const t = Math.min(1, (now - fly.t0) / fly.ms), k = ease(t); camera.position.lerpVectors(fly.a, fly.to.p, k); camera.position.y += Math.sin(k * Math.PI) * fly.up; controls.target.lerpVectors(fly.b, fly.to.t, k); if (t === 1) fly = null;
  }
  if (tour >= 0 && view === 'plan') { tourAt -= dt; if (tourAt <= 0) { visit(STOPS[tour % STOPS.length]); tour++; tourAt = 6.5; } }
  controls.autoRotate = tour >= 0 && !fly; controls.autoRotateSpeed = .7; controls.update(dt);
  if (!inner()) camera.position.y = Math.max(camera.position.y, 2);
  const d = camera.position.distanceTo(controls.target), near = inner() ? .05 : THREE.MathUtils.clamp(d * .03, .4, 18); if (Math.abs(near / camera.near - 1) > .05) { camera.near = near; camera.updateProjectionMatrix(); }
  sky.position.copy(camera.position);
  if (view === 'plan') made.plan.move.forEach(f => f(clock));
  M.water.normalMap.offset.set(clock * .012, clock * .02);
  if (view === 'tower') {
    const t = made.tower; let moving = false;
    t.pieces.forEach((p, k) => {
      const to = cut >= 0 && k >= cut ? 1 : 0; if (Math.abs(to - lifts[k]) > .002) { lifts[k] += (to - lifts[k]) * Math.min(1, dt * 3.4); moving = true; } else lifts[k] = to;
      p.position.y = POD + lifts[k] * 70; p.visible = lifts[k] < .93;
    });
    t.open.visible = cut >= 0 || lifts[opened] > .05; if (moving) renderer.shadowMap.needsUpdate = true;
  }
  shadows(); renderer.render(scene, camera); placeLabels(innerWidth, innerHeight);
}
function start() {
  setTime('day'); const h = location.hash.slice(1), f = Object.keys(TYPES).find(k => h === 'flat-' + TYPES[k].m2);
  show(f ? 'flat' : h === 'tower' || h === 'villa' ? h : 'plan', { type: f }); renderer.setAnimationLoop(frame); $('load').remove();
  openStock(stockChanged);
  setTimeout(() => { $('hint').hidden = true; }, 7000);
  window.viewer = { show, setTime, setCut, openFloor, pickHome, pickVilla, made, visit, go, aim, P, V, camera, controls, renderer, SPOT };
}
// let the title paint before the heavy work
requestAnimationFrame(() => setTimeout(() => { try { start(); } catch (e) { $('say').textContent = 'مۆدێلەکە نەکرایەوە. تکایە پەڕەکە نوێ بکەرەوە.'; throw e; } }, 60));
