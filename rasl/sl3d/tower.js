// Salam Residences: the four towers in 3D, coloured by what is free, reserved or sold. Every apartment is one coloured face; its picture comes from a small atlas (state x number).
import * as T from 'three';
import { OrbitControls } from '../sc3d/vendor/OrbitControls.js';
const A = window.APP, box = document.getElementById('b3');
const FH = 3.2, ROWS = ['free', 'held', 'sold', 'dim'], ROW = s => Math.max(0, ROWS.indexOf(s === 'na' || s === 'ask' ? 'dim' : s)), CW = 448, CH = 96;
// x, z, turned, length, depth. Order of the apartments round a floor is schematic: front, end, back, end.
const SITE = { A: [36, 32, 0, 62, 26], B: [-36, 32, 0, 62, 26], C: [-52, -30, 1, 56, 26], D: [52, -30, 1, 56, 26] };
const SIDES = { 9: [4, 1, 3, 1], 7: [3, 1, 2, 1] };

const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2)); box.prepend(ren.domElement);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 1, 1500), ctl = new OrbitControls(cam, ren.domElement);
Object.assign(ctl, { enableDamping: true, enablePan: false, minDistance: 60, maxDistance: 480, maxPolarAngle: 1.5, autoRotateSpeed: .7 });
ctl.autoRotate = !matchMedia('(prefers-reduced-motion:reduce)').matches;
ctl.addEventListener('start', () => { ctl.autoRotate = false; goal = null; });
ren.domElement.style.touchAction = 'pan-y';                       // the page still scrolls under a finger
ren.domElement.addEventListener('wheel', e => { if (!e.ctrlKey) e.stopImmediatePropagation(); }, { capture: true });
scene.add(new T.HemisphereLight(0xffffff, 0xb9c4bf, 2.4)); const sun = new T.DirectionalLight(0xffffff, 1.6); sun.position.set(120, 200, 160); scene.add(sun);

const cv = document.createElement('canvas'); cv.width = CW * 9; cv.height = CH * 4; const tex = new T.CanvasTexture(cv);
tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
function atlas() {
  const g = cv.getContext('2d'), C = { free: ['#2f9e57', '#fff', ''], held: ['#f7b32b', '#3a2700', A.T.mark], sold: ['#c4332a', '#fff', '✕'], dim: ['#c9d2d5', '#8a979c', ''] };
  ROWS.forEach((r, y) => { for (let n = 0; n < 9; n++) {
    const X = n * CW, Y = y * CH, [bg, ink, mark] = C[r];
    g.fillStyle = bg; g.fillRect(X, Y, CW, CH); g.fillStyle = '#ffffff30'; g.fillRect(X + 14, Y + 14, 84, 68); g.fillRect(X + CW - 98, Y + 14, 84, 68);
    g.fillStyle = '#0003'; g.fillRect(X, Y, 5, CH); g.fillRect(X + CW - 5, Y, 5, CH);
    g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = document.documentElement.dir;
    g.font = '800 70px Vazirmatn,"Noto Sans Arabic",sans-serif'; g.fillText(n + 1, X + CW / 2 - (mark ? 62 : 0), Y + 52);
    if (mark) { g.font = '800 ' + (r === 'sold' ? 74 : 60) + 'px Vazirmatn,"Noto Sans Arabic",sans-serif'; g.fillText(mark, X + CW / 2 + 50, Y + (r === 'sold' ? 52 : 46)); }
  } }); tex.needsUpdate = true;
}
atlas(); document.fonts?.load('800 40px Vazirmatn', A.T.mark).then(atlas, () => { });

const mat = new T.MeshBasicMaterial({ map: tex }), white = new T.MeshLambertMaterial({ color: 0xf6f4ef }), stone = new T.MeshLambertMaterial({ color: 0xc7ac82 });
// floor numbers run up the start of every side
const fc = document.createElement('canvas'); fc.width = 128; fc.height = 32 * 64; const fg = fc.getContext('2d'); fg.fillStyle = '#12303d'; fg.fillRect(0, 0, 128, 2048); fg.fillStyle = '#fff'; fg.font = '800 50px sans-serif'; fg.textAlign = 'center'; fg.textBaseline = 'middle';
for (let f = 1; f <= 32; f++) fg.fillText(f, 64, 2048 - f * 64 + 34);
const ft = new T.CanvasTexture(fc); ft.colorSpace = T.SRGBColorSpace; ft.anisotropy = 8; const fm = new T.MeshBasicMaterial({ map: ft });
const tw = {}, pickers = [];
const cube = (g, m, w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); g.add(o); return o; };
for (const [t, [x, z, turn, L, W]] of Object.entries(SITE)) {
  const g = new T.Group(), N = A.cols(t), S = SIDES[N], pos = [], keys = [], H = 32 * FH, y0 = 6;
  g.position.set(x, 0, z); if (turn) g.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2;
  const c = [[-L / 2, W / 2], [L / 2, W / 2], [L / 2, -W / 2], [-L / 2, -W / 2]];
  for (let f = 1; f <= 32; f++) { let n = 1, y = y0 + (f - 1) * FH + .35, h = FH - .35; S.forEach((k, s) => { const p = c[s], q = c[(s + 1) % 4]; for (let i = 0; i < k; i++) {
    const a = i / k, b = (i + 1) / k, ax = p[0] + (q[0] - p[0]) * a, az = p[1] + (q[1] - p[1]) * a, bx = p[0] + (q[0] - p[0]) * b, bz = p[1] + (q[1] - p[1]) * b;
    pos.push(ax, y, az, bx, y, bz, bx, y + h, bz, ax, y, az, bx, y + h, bz, ax, y + h, az); keys.push(t + '-' + f + '-' + n++); } }); }
  c.forEach((p, s) => { const q = c[(s + 1) % 4], len = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / len, dz = (q[1] - p[1]) / len, o = new T.Mesh(new T.PlaneGeometry(5, H), fm);
    o.position.set(p[0] - dx * 3.4 - dz * .82, y0 + H / 2, p[1] - dz * 3.4 + dx * .82); o.rotation.y = Math.atan2(-dz, dx); g.add(o); });
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(keys.length * 12), 2));
  const m = new T.Mesh(geo, mat); m.userData = { keys, t }; g.add(m); pickers.push(m);
  const slabs = new T.InstancedMesh(new T.BoxGeometry(L + 1.6, .35, W + 1.6), white, 33), M = new T.Matrix4(); for (let i = 0; i < 33; i++) slabs.setMatrixAt(i, M.makeTranslation(0, y0 + i * FH + .17, 0)); g.add(slabs);
  cube(g, stone, L, y0, W, 0, y0 / 2, 0); cube(g, white, L + 1, 3, W + 1, 0, y0 + H + 1.8, 0); cube(g, white, 14, 6, 12, 0, y0 + H + 5, 0);
  const lc = document.createElement('canvas'); lc.width = 512; lc.height = 224; const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: lt, depthTest: false })); sp.scale.set(34, 14.9, 1); sp.position.set(0, y0 + H + (turn ? 30 : 19), 0); g.add(sp);
  scene.add(g); tw[t] = { g, m, lc, lt, sp };
}
const ground = new T.Mesh(new T.CircleGeometry(135, 64), new T.MeshLambertMaterial({ color: 0xa9bf9a })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
const yard = new T.Mesh(new T.PlaneGeometry(150, 130), new T.MeshLambertMaterial({ color: 0xe4e0d6 })); yard.rotation.x = -Math.PI / 2; yard.position.y = .1; scene.add(yard);
const ring = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0x0b1c24, depthTest: false })); ring.renderOrder = 5; ring.visible = false; scene.add(ring);

let focus = '', goal = null;
const face = k => { const t = k[0], m = tw[t].m, i = m.userData.keys.indexOf(k) * 6, p = m.geometry.attributes.position; return [0, 1, 2, 5].map(j => m.localToWorld(new T.Vector3().fromBufferAttribute(p, i + j))); };
function update() {
  const f = A.S.f, all = A.count;
  for (const [t, o] of Object.entries(tw)) {
    const uv = o.m.geometry.attributes.uv; o.m.userData.keys.forEach((k, i) => {
      const s = A.st(k), r = ROW(f && s !== f ? 'dim' : s), n = +k.split('-')[2] - 1, u0 = n / 9, u1 = (n + 1) / 9, v1 = 1 - r / 4, v0 = 1 - (r + 1) / 4;
      [u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1].forEach((v, j) => { uv.array[i * 12 + j] = v; }); }); uv.needsUpdate = true;
    const g = o.lc.getContext('2d'); g.clearRect(0, 0, 512, 224); g.fillStyle = '#12303d'; g.beginPath(); g.roundRect(6, 6, 500, 212, 36); g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.direction = document.documentElement.dir;
    g.font = '800 84px Vazirmatn,"Noto Sans Arabic",sans-serif'; g.fillText(A.T.tower + ' ' + t, 256, 96); g.font = '600 58px Vazirmatn,"Noto Sans Arabic",sans-serif'; g.fillText(A.ready ? all(A.all(t)).free + ' ' + A.T.left : A.T.wait, 256, 182); o.lt.needsUpdate = true;
  }
  const k = A.S.sel; ring.visible = !!k && (!focus || focus === k[0]);
  if (k) { const q = face(k), pts = []; for (let i = 0; i < 4; i++) pts.push(q[i], q[(i + 1) % 4]); ring.geometry.dispose(); ring.geometry = new T.BufferGeometry().setFromPoints(pts); }
}
function view(t, snap) {
  focus = t; for (const [x, o] of Object.entries(tw)) { o.g.visible = !t || x === t; o.sp.visible = !t; }
  document.querySelectorAll('#vw [data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === t));
  const narrow = Math.max(1, 1.25 / cam.aspect), s = t && SITE[t], tar = new T.Vector3(s ? s[0] : 0, s ? 64 : 70, s ? s[1] : 0);
  const dir = !s ? new T.Vector3(.42, .42, 1) : s[2] ? new T.Vector3(s[0] < 0 ? -1 : 1, .16, .5) : new T.Vector3(s[0] < 0 ? -.45 : .45, .16, 1);
  goal = { tar, pos: tar.clone().add(dir.normalize().multiplyScalar(s ? 212 * Math.max(1, .8 / cam.aspect) : 292 * narrow)) };
  if (snap) { cam.position.copy(goal.pos); ctl.target.copy(tar); goal = null; } else ctl.autoRotate = false;
  update();
}
const spin = a => { ctl.autoRotate = false; const o = cam.position.clone().sub(ctl.target).applyAxisAngle(new T.Vector3(0, 1, 0), a); goal = { tar: ctl.target.clone(), pos: ctl.target.clone().add(o), a, left: a }; };
const zoom = z => { ctl.autoRotate = false; goal = null; const o = cam.position.clone().sub(ctl.target); o.setLength(Math.min(480, Math.max(60, o.length() * z))); cam.position.copy(ctl.target).add(o); };
document.getElementById('vw').addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.v != null) view(d.v); else if (d.spin) spin(Math.PI / 2); else if (d.z) zoom(+d.z); });

const ray = new T.Raycaster(), at = e => { const r = ren.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); const h = ray.intersectObjects(pickers.filter(m => m.parent.visible))[0]; return h && h.object.userData.keys[Math.floor(h.faceIndex / 2)]; };
let down = null; ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
ren.domElement.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) return; const k = at(e); if (k) A.pick(k); });
ren.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) ren.domElement.style.cursor = at(e) ? 'pointer' : 'grab'; });

const size = () => { const w = box.clientWidth, h = box.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
size(); view('', true); let lastW = box.clientWidth; const ro = new ResizeObserver(() => { size(); if (Math.abs(box.clientWidth - lastW) > 60) { lastW = box.clientWidth; view(focus, true); } }); ro.observe(box);
let on = true; new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(box);
ren.setAnimationLoop(() => {
  if (!on) return;
  if (goal && goal.left != null) { const s = goal.left * .14; goal.left -= s; cam.position.sub(ctl.target).applyAxisAngle(cam.up, s).add(ctl.target); if (Math.abs(goal.left) < .003) goal = null; }
  else if (goal) { cam.position.lerp(goal.pos, .12); ctl.target.lerp(goal.tar, .12); if (cam.position.distanceTo(goal.pos) < .3) goal = null; }
  ctl.update(); ren.render(scene, cam);
});
A.onDraw = update; A.view = view;
// turn to the side where this apartment is
A.show = k => { view(k[0]); const q = face(k), n = q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize(), d = goal.pos.distanceTo(goal.tar); n.applyAxisAngle(cam.up, .42); n.y = .16; if (cam.aspect < .9 && +k.split('-')[1] < 18) goal.tar.y = 22; goal.pos = goal.tar.clone().add(n.normalize().multiplyScalar(d)); A.pick(k); }; A.at = k => { const v = face(k).reduce((a, b) => a.add(b), new T.Vector3()).divideScalar(4).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
document.getElementById('load').remove();
