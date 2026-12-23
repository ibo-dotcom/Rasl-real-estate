// The whole project, laid out on the master-plan photo: 1 plan pixel is about 1 metre, x to the right, z down the picture.
import { Builder, M, mat4, THREE, rnd, pick, path, dress, line, circle, blob, inside } from './lib.js?v=4';
import { Garden, car, PAINT } from './plants.js?v=4';
import { liteTower } from './tower.js?v=4';

const LAWN = 0x7f9558, PARK = 0x6b8549, ROAD = 0x7c7a76, PAVE = 0xd3c8b5, STONE = 0xc3b299, EARTH = 0xaaa47c, WHITE = 0xf1eee7, MARK = 0xf0efe8;
export const RING = [820, 493];

// river centre line
const R0 = path([[-3200, 0], [-1800, -90], [-600, 120], [-60, 306], [0, 329], [100, 367], [200, 409], [300, 451], [400, 481], [500, 487], [600, 477], [700, 479], [760, 488], [820, 493], [890, 497], [1000, 499], [1100, 505], [1200, 518], [1300, 539], [1400, 570], [1500, 590], [1600, 597], [2100, 640], [3300, 760]], 8);
const near = R0.filter(p => p[0] > -70 && p[0] < 1670);
const river = dress(near.slice());
const HW = 22;
// roads swing out around the ring
const swing = p => { const d = 66 * 66 - (p[0] - RING[0]) ** 2; return d > 0 ? Math.max(0, Math.sqrt(d) - 52) : 0; };
const lane = o => dress(river.map((p, i) => river.off(i, o + Math.sign(o) * swing(p))));
const idx = x => river.reduce((b, p, i) => Math.abs(p[0] - x) < Math.abs(river[b][0] - x) ? i : b, 0);

// shop rows on both banks, letters from the project picture (north bank)
const SHOPS = [
  [1, [[60, 260], [150, 306]]], [1, [[167, 316], [271, 357]], 'J'], [1, [[288, 362], [350, 385], [413, 402]], 'I'], [1, [[434, 406], [490, 404], [552, 396]], 'H'], [1, [[571, 391], [672, 381]], 'G'],
  [1, [[690, 377], [747, 383], [788, 411]], 'F'], [1, [[846, 416], [857, 398], [880, 402], [972, 414]], 'E'], [1, [[989, 416], [1060, 418], [1127, 422]], 'D'], [1, [[1143, 424], [1264, 442]], 'C'], [1, [[1280, 446], [1383, 472]], 'B'], [1, [[1400, 477], [1533, 506]], 'A'],
  [-1, [[-10, 414], [118, 478]]], [-1, [[134, 486], [247, 534]]], [-1, [[266, 545], [311, 587], [371, 611]]], [-1, [[411, 614], [474, 599], [524, 572]]], [-1, [[542, 562], [596, 557], [653, 551]]],
  [-1, [[671, 568], [721, 587], [776, 567]]], [-1, [[838, 570], [852, 590], [880, 588], [962, 583]]], [-1, [[979, 582], [1050, 584], [1117, 588]]], [-1, [[1133, 590], [1225, 602]]], [-1, [[1241, 607], [1335, 630]]], [-1, [[1351, 637], [1512, 671]]],
];
// residential blocks: x, z, turn in degrees; and the commercial links between them
const BLOCKS = [[258, 88, -11], [355, 66, -11], [476, 72, 9], [597, 96, 10], [713, 143, 26], [792, 187, 26], [872, 220, 19], [967, 252, 18], [1062, 291, 22], [1138, 329, 27], [1214, 369, 28], [1306, 409, 15], [1391, 431, 15], [447, 974, 14], [532, 1001, 14], [616, 1026, 14]];
const LINKS = [[307, 76, -11], [537, 83, 9], [753, 166, 26], [833, 204, 22], [921, 236, 19], [1017, 271, 20], [1101, 310, 26], [1177, 350, 28], [1258, 392, 20], [1349, 420, 15], [1440, 446, 18], [489, 987, 14], [574, 1013, 14]];
// villa rows: path, homes along it, back-to-back?, big plots?
const VILLAS = [
  [[[546, 654], [620, 684], [694, 706]], 7, 1], [[[508, 702], [590, 740], [696, 764]], 9, 1], [[[464, 772], [568, 819], [682, 842]], 10, 1], [[[424, 822], [526, 877], [682, 910]], 12, 1],
  [[[820, 704], [960, 704]], 6, 1], [[[793, 768], [960, 769]], 7, 1], [[[791, 847], [960, 848]], 7, 1], [[[791, 913], [960, 914]], 7, 1],
  [[[1008, 635], [1008, 776]], 4, 1], [[[1084, 635], [1084, 776]], 4, 1], [[[1008, 850], [1008, 984]], 4, 1], [[[1074, 850], [1074, 984]], 4, 1],
  [[[1128, 712], [1250, 738], [1388, 776]], 10, 1], [[[1126, 776], [1240, 801], [1350, 837]], 9, 1], [[[1122, 854], [1220, 877], [1326, 908]], 8, 1], [[[1120, 918], [1200, 938], [1290, 968]], 7, 1],
  [[[808, 969], [956, 969]], 4, 0, 1], [[[840, 1014], [1022, 1014]], 5, 0, 1], [[[1043, 1011], [1195, 1040]], 4, 0, 1], [[[1108, 976], [1224, 1000]], 3, 0, 1], [[[956, 1060], [1080, 1066], [1184, 1080]], 6, 0, 1], [[[956, 1104], [1070, 1110], [1170, 1122]], 6, 0, 1],
];
const AVENUE = [[1457, 734, 34, 40], [1442, 772, 26, 28], [1427, 810, 26, 30], [1413, 840, 26, 28], [1398, 870, 26, 32], [1376, 908, 28, 32], [1355, 950, 28, 40], [1377, 976, 22, 22], [1530, 726, 26, 26], [1520, 753, 26, 26], [1504, 789, 26, 28], [1491, 815, 26, 24], [1481, 841, 26, 30], [1460, 885, 26, 28], [1445, 911, 26, 24], [1433, 936, 26, 30], [1413, 973, 26, 26], [1400, 996, 26, 24]];

export function buildSite(low) {
  const b = new Builder(), g = new Garden(), root = new THREE.Group(), move = [];
  const bank = o => R0.map((_, i) => R0.off(i, o));

  // ---- land, water, quays ----
  b.poly([...bank(-HW), [3300, -3200], [-3200, -3200]], -.6, 0, EARTH);
  b.poly([...bank(HW), [3300, 3400], [-3200, 3400]], -.6, 0, EARTH);
  b.poly([...line(river, -HW), [1660, 455], [1520, 455], [1430, 414], [1350, 376], [1280, 366], [1200, 324], [1100, 275], [1000, 218], [900, 178], [780, 148], [690, 95], [630, 60], [520, 44], [400, 50], [240, 62], [195, 80], [185, 200], [215, 260], [60, 230], [-60, 250]], -.3, 0, LAWN);
  b.poly([...line(river, HW), [1660, 680], [1560, 720], [1500, 890], [1430, 1050], [1330, 1180], [1000, 1158], [800, 1108], [600, 1058], [400, 1000], [325, 980], [350, 870], [345, 770], [290, 690], [190, 605], [120, 540], [0, 480], [-60, 440]], -.3, 0, LAWN);
  b.ribbon(R0, -HW, HW, -3.6, 0, 'water');
  for (const s of [-1, 1]) {
    b.bar(R0, s * HW, s * (HW + .8), -5, .5, STONE);
    b.ribbon(river, s * (HW + .8), s * 28, .1, PAVE);           // promenade
    b.bar(river, s * (HW + .3), s * (HW + .5), 1.35, 1.5, 0, 'warm'); // lit handrail
    b.ribbon(river, s * 28, s * 31, .06, 0xa2342f);             // running track
    b.ribbon(river, s * 31, s * 38, .0, 0x9b9384);              // tram bed
    for (const o of [33.4, 34.9]) b.bar(river, s * o, s * (o + .15), .1, .3, 0x4c4d50);
    b.ribbon(river, s * 38.6, s * 41, .06, 0x2c5fc4);           // cycle lane
    const L = lane(s * 52); b.ribbon(L, -9.5, 9.5, .02, ROAD); b.ribbon(L, s * 9.5, s * 12.5, .1, PAVE);
    for (const o of [-4.6, 0, 4.6]) dashes(b, L, o, o ? 3 : 4, MARK);
    b.ribbon(L, s * 6.9, s * 7.1, .1, 0xe5b53a);
    for (let i = 2; i < river.length - 2; i += 2) {
      const x = river[i][0]; if (Math.abs(x - 820) < 84) continue;
      g.add('bush', ...river.off(i, s * 42), .8); g.add(i % 4 ? 'palm' : pick(['round', 'bloom']), ...river.off(i, s * 64), i % 4 ? .9 : .8);
      if (i % 6 === 0) { // promenade shades with light arcs, and lamps
        const [a, c] = river.off(i, s * 26.5), r = river.dir(i);
        b.box(a, 2, c, .16, 4, .16, 0x4b4d50, r, 'matte').box(a, 4.1, c, 4.4, .1, 2.6, 0xe9e7e1, r + .3).box(a, 4.25, c, 4.2, .08, .16, 0, r + .3, 'warm');
      }
      if (i % 5 === 0) { const [a, c] = river.off(i, s * 42.6), r = river.dir(i); b.box(a, 4, c, .14, 8, .14, 0x3b3f44).box(a, 8, c, .25, .12, 3, 0x3b3f44, r).box(a, 7.92, c, .3, .06, 1.6, 0, r, 'warm'); }
    }
    for (let i = 0; i < 150; i++) { const k = Math.floor(rnd(2, river.length - 3)); g.add('person', ...river.off(k, s * rnd(23.6, 27.6))); }
  }

  // ---- the circular bridge, plazas and the torch ----
  const ringPts = (r, n = 72) => circle(...RING, r, n);
  b.poly(ringPts(76), -.75, .8, ROAD, 'matte', [ringPts(58).reverse()]);
  b.poly(ringPts(58.6), -.6, .85, PAVE, 'matte', [ringPts(55).reverse()]); b.poly(ringPts(77.2), -.6, .75, PAVE, 'matte', [ringPts(75.4).reverse()]);
  { const c = dress(ringPts(67).concat(ringPts(67).slice(0, 2))); dashes(b, c, 0, 3, MARK, .16); }
  for (const s of [1, -1]) for (const t of [1, -1]) { // four garden quarters
    b.poly(blob([[820 + s * 9, 493 + t * 49], [820 + s * 31, 493 + t * 43], [820 + s * 44, 493 + t * 27], [820 + s * 26, 493 + t * 26], [820 + s * 10, 493 + t * 28]]), .05, .3, PARK);
    for (let i = 0; i < 9; i++) g.add(pick(['bloom', 'bush', 'round', 'bush', 'pine']), 820 + s * rnd(12, 36), 493 + t * rnd(28, 41), .8);
    b.poly(circle(820 + t * 4, 493 + t * 20, 7.5, 24), -1, 1.15, PAVE); // look-outs
  }
  b.poly([...circle(782, 493, 8.6, 30)], -1, 1.3, PAVE); b.box(770, -.3, 493, 16, 1.1, 5, PAVE); b.poly([...circle(858, 493, 7, 26)], -1, 1.3, PAVE); b.box(870, -.3, 493, 16, 1.1, 5, PAVE);
  for (const [x, r] of [[782, 8.4], [858, 6.8]]) { const c = dress(circle(x, 493, r, 30)); b.bar(c, -.1, .1, 1.3, 1.5, 0, 'warm'); }
  b.cyl(782, .3, 493, 2.2, 1, 0x8d8272, 1.8, 20).cyl(782, 1.3, 493, .9, 16, 0xa3352b, 1.7, 7).cyl(782, 14, 493, 1.5, 4, 0xb8432f, 2.2, 7).cyl(782, 18, 493, 2.1, .5, 0x5a1f1a, 2.4, 12);
  const flame = new Builder(); flame.cyl(0, 0, 0, 1.5, 4.6, 0, .05, 7, 'warm').cyl(.6, 0, .3, .9, 3, 0, .05, 6, 'warm').cyl(-.6, 0, -.4, .8, 3.4, 0, .05, 6, 'warm');
  const fl = flame.build(); fl.children[0].material = new THREE.MeshBasicMaterial({ color: 0xff8a2b }); fl.position.set(782, 18.4, 493); root.add(fl);
  move.push(t => fl.scale.set(1 + Math.sin(t * 9) * .08, 1 + Math.sin(t * 7) * .14, 1 + Math.cos(t * 8) * .08));

  // ---- footbridges with an eye in the middle; the wide pedestrian bridge ----
  for (const x of [280, 565, 1130, 1365]) {
    const i = idx(x), [cx, cz] = river[i], r = river.dir(i), co = Math.cos(r), si = Math.sin(r), w = (u, v) => [cx + u * co + v * si, cz - u * si + v * co];
    const side = s => Array.from({ length: 25 }, (_, k) => { const v = -24 + 2 * k, q = Math.exp(-((v / 8) ** 2)); return w(s * (2.4 + 6.5 * q), v); });
    const hole = Array.from({ length: 20 }, (_, k) => { const a = k / 20 * 6.283; return w(Math.cos(a) * 3.4, Math.sin(a) * 5.4); });
    b.poly([...side(1), ...side(-1).reverse()], .2, .55, PAVE, 'matte', [hole.reverse()]);
    for (const s of [1, -1]) { const e = dress(side(s)); b.bar(e, -.1, .1, .75, 1.8, 0, 'clear'); b.bar(e, -.12, .12, 1.75, 1.95, 0, 'warm'); b.ribbon(e, s * .8 * (s > 0 ? 1 : 1), s * 1.9, .8, 0xa2342f); }
    for (const v of [-9, 9]) { const p = w(0, v); g.add('bush', p[0], p[1], .7, .75); g.add('person', p[0] + 1, p[1], 1, .75); }
  }
  { const i = idx(1548), r = river.dir(i), [x, z] = river[i]; b.box(x, .5, z, 9, .8, 150, 0xb98a68, r).box(x, 6, z, 7, .3, 150, WHITE, r); for (let k = -70; k <= 70; k += 14) { const p = river.off(i, k); b.box(p[0], 3, p[1], 7, 6, .5, 0xb98a68, r).box(p[0], 5.8, p[1], 7.2, .2, .7, 0, r, 'warm'); } }

  // ---- water steps ----
  const foamT = foam();
  for (const x of [245, 630, 915, 1335]) {
    const i = idx(x), [cx, cz] = river[i], r = river.dir(i), n = 40, P = [], U = [], I = [];
    for (let k = 0; k <= n; k++) { const v = -HW + 2 * HW * k / n, u = Math.sin(k / n * 12.6) * 4.2; for (const [du, y, t] of [[0, -1.5, 0], [1.5, -1.6, .25], [2.4, -3.5, .7], [7, -3.45, 1.3]]) { P.push(u + du, y, v); U.push(v / 7, t); } if (k < n) for (let j = 0; j < 3; j++) { const a = k * 4 + j; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals();
    const m = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: foamT, alphaMap: foamT, transparent: true, side: THREE.DoubleSide, emissive: 0x5a7f95, emissiveIntensity: .25, depthWrite: false }));
    m.position.set(cx, 0, cz); m.rotation.y = r; root.add(m);
  }
  move.push(t => { foamT.offset.y = -t * .35; });

  // ---- shops ----
  for (const [s, pts, letter] of SHOPS) shopRow(b, g, path(pts, 7.6), s);
  for (const [x, z] of [[738, 398], [886, 420], [738, 561], [878, 570]]) fountain(b, x, z, 7, 1);
  for (const o of [97]) for (const s of [-1, 1]) { // service road behind the shops
    for (const [a, c] of s < 0 ? [[80, 770], [880, 1540]] : [[60, 250], [545, 775], [880, 1530]]) { const p = dress(river.slice(idx(a), idx(c)).map((_, i) => river.off(i + idx(a), s * o))); b.ribbon(p, -6, 6, 0, ROAD); dashes(b, p, 0, 3, MARK); }
  }
  road(b, [[232, 528], [280, 578], [330, 622], [395, 640], [460, 630], [520, 600], [560, 585]], 13);

  // ---- roads ----
  road(b, [[60, 26], [240, 42], [400, 34], [520, 24], [640, 42], [700, 82], [780, 127], [900, 158], [1000, 196], [1100, 255], [1160, 274], [1210, 312], [1280, 348], [1350, 360], [1430, 398], [1520, 440], [1700, 446]], 24, 1, 1);
  road(b, [[-160, 850], [0, 906], [120, 943], [245, 985], [400, 1022], [600, 1078], [800, 1128], [1000, 1178], [1180, 1214], [1320, 1230]], 30, 1, 1);
  road(b, [[1800, 540], [1680, 640], [1600, 745], [1545, 930], [1490, 1030], [1390, 1150], [1300, 1240], [1180, 1360]], 36, 1, 1);
  road(b, [[66, -20], [46, 60], [30, 160], [8, 240], [-20, 300]], 16, 1);
  const N = [[200, 112], [300, 106], [408, 88], [480, 92], [600, 112], [680, 148], [780, 208], [901, 248], [1001, 287], [1075, 324], [1201, 398], [1296, 425], [1464, 471], [1530, 490]];
  road(b, N, 13);
  road(b, [[402, 40], [404, 88], [410, 150], [440, 230], [455, 320], [448, 372]], 13);
  road(b, [[640, 56], [636, 120], [650, 190], [690, 270], [740, 320], [790, 370], [812, 420]], 20, 1);
  road(b, [[210, 120], [214, 180], [225, 240], [214, 300], [240, 322], [330, 352], [446, 374], [560, 362], [660, 350], [720, 340], [760, 360]], 13);
  road(b, [[700, 205], [735, 260], [790, 325], [860, 372], [960, 388], [1080, 392], [1200, 400]], 14);
  road(b, [[820, 566], [800, 612], [774, 650], [750, 700], [731, 760], [728, 805], [732, 860], [748, 920], [776, 985], [812, 1052], [850, 1138]], 22, 1);
  road(b, [[128, 500], [120, 540], [170, 606], [250, 670], [318, 730], [345, 800], [346, 860], [326, 920], [318, 1000]], 13);
  b.cyl(728, 0, 805, 15, .12, ROAD, 15, 32).cyl(728, .1, 805, 8, .5, PARK, 8, 28); g.add('palm', 728, 805).add('bush', 732, 805).add('bush', 724, 803);
  b.cyl(408, 0, 88, 13, .1, ROAD, 13, 28).cyl(408, .1, 88, 5, .5, PARK, 5, 20);

  // ---- villa quarters: streets as a paved field, plots on top ----
  b.poly(blob([[520, 632], [600, 634], [700, 668], [722, 710], [714, 800], [716, 880], [700, 950], [600, 930], [470, 880], [390, 826], [440, 770], [486, 690]], 90), -.05, 0, ROAD);
  b.poly([[985, 606], [1112, 606], [1124, 668], [1250, 690], [1396, 734], [1412, 760], [1370, 850], [1300, 985], [1226, 1096], [1190, 1142], [940, 1130], [905, 1080], [850, 1048], [800, 990], [764, 910], [752, 800], [774, 712], [830, 674], [968, 672]], -.05, 0, ROAD);
  const small = [], big = [], tones = [], tonesB = [], villas = [];
  for (const [pts, n, dbl, large] of VILLAS) {
    const p = path(pts, 4), L = pts.length < 3 ? pts : p, len = p.length - 1, hw = large ? 17 : dbl ? 21 : 12;
    b.ribbon(p, -hw - 3, hw + 3, .0, 0xb9ac90); b.ribbon(p, -hw, hw, .06, LAWN);
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n * len, a = Math.floor(t), [x, z] = p.off(a, 0), r = p.dir(a), step = Math.hypot(p[len][0] - p[0][0], p[len][1] - p[0][1]) / n;
      for (const s of dbl ? [-1, 1] : [1]) {
        const k = large ? 1.55 : Math.min(1, step / 20.5), d = large ? 0 : 10.4;
        const m = mat4(x + Math.sin(r) * d * s, .06, z + Math.cos(r) * d * s, r + (s < 0 ? Math.PI : 0), large ? step / 21 : k, large ? 1.18 : 1, large ? 1.5 : 1);
        villas.push({ n: villas.length + 1, large: !!large, at: (large ? big : small).length, x: m.elements[12], z: m.elements[14] }); (large ? big : small).push(m); (large ? tonesB : tones).push(pick([0xffffff, 0xf4ece2, 0xfff6ea]));
      }
      if (i % 2) g.add('round', ...p.off(Math.min(len, a + 2), hw + 1.5), .55), g.add('pine', ...p.off(Math.min(len, a + 2), -hw - 1.5), .5);
    }
  }
  const homes = [villa().instances(small, tones), villa(true).instances(big, tonesB)]; root.add(...homes);
  b.box(1046, .3, 700, 4, .7, 160, PARK); for (let z = 630; z < 780; z += 14) g.add('palm', 1046, z, .8);
  b.cyl(1040, -.02, 812, 14, .1, ROAD, 14, 28).cyl(1040, .05, 812, 8, .5, PARK, 8, 24); fountain(b, 1040, 812, 4);
  b.box(1010, 3, 613, 40, 6, 9, WHITE).box(1086, 3, 613, 40, 6, 9, WHITE).box(1048, 6.5, 613, 30, 1.2, 6, 0xb23a2e);
  for (const [x, z, r] of [[366, 838, .7], [708, 806, 1.5], [750, 806, 1.5], [404, 978, .3], [650, 1046, .3]]) b.box(x, 4, z, 16, .9, 5, 0xc8502f, -r).box(x, 2, z, .8, 4, 4, WHITE, -r);

  // ---- residential blocks ----
  const tower = liteTower(); const tm = BLOCKS.map(([x, z, d]) => mat4(x, 0, z, Math.PI / 2 - d * Math.PI / 180, .92, 1, .92));
  const blocks = tower.instances(tm); root.add(blocks);
  for (const [x, z, d] of LINKS) { const r = -d * Math.PI / 180; b.box(x, 3, z, 26, 6, 25, 0xb79a76, r).box(x, 6.2, z, 28, .7, 27, WHITE, r).box(x, 2.6, z, 24, 4, 25.4, 0, r, 'lit').box(x, 5.7, z, 26, .25, 27.2, 0, r, 'warm'); }

  // ---- parks and landmarks ----
  waterPark(b, g); flowerGarden(b, g); castle(b, g); golf(b, g); sports(b); civic(b, g);
  // cabins on the garden terraces
  for (const [x0, z0, x1, z1] of [[224, 142, 334, 114], [238, 170, 366, 144], [250, 198, 384, 170]]) {
    road(b, [[x0 - 8, z0 + 9], [x1 + 30, z1 + 6]], 6); for (let i = 0; i < 6; i++) { const x = x0 + (x1 - x0) * i / 5, z = z0 + (z1 - z0) * i / 5; b.box(x, 2, z, 9, 4, 8, 0xdccfb8, .2).box(x, 4.2, z, 10.5, .5, 9.5, 0x5a4636, .2).box(x, 1.8, z + 4.1, 5, 2.6, .2, 0, .2, 'lit'); g.add('round', x + 10, z - 2, .7); }
  }
  // lens-shaped park with a pond
  const lens = blob([[782, 236], [840, 236], [930, 262], [1010, 296], [1082, 334], [1000, 334], [910, 318], [830, 282]]); b.poly(lens, 0, .2, PARK); scatter(g, lens, 120, ['round', 'pine', 'round', 'bloom']);
  b.poly(circle(912, 292, 19, 30), .1, .2, 0, 'pool'); b.box(912, .5, 292, 42, .3, 3, PAVE, -.45).box(912, .5, 292, 3, .3, 42, PAVE, -.45);
  // boutique pavilions
  for (const [x, z, d, n] of [[728, 226, 52, 6], [796, 276, 42, 4], [863, 339, 27, 6], [938, 361, 9, 6], [1021, 366, 2, 4], [1103, 368, 4, 6]]) { const r = -d * Math.PI / 180; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 11; b.box(x + Math.cos(r) * u, 3.2, z - Math.sin(r) * u, 9.6, 6.4, 22, 0xd9b98e, r).box(x + Math.cos(r) * u, 6.7, z - Math.sin(r) * u, 10.6, .8, 24, WHITE, r).box(x + Math.cos(r) * u, 2.8, z - Math.sin(r) * u, 7, 4.2, 22.4, 0, r, 'lit'); } }
  // crescent garden
  b.poly([...path([[282, 536], [330, 552], [400, 562], [470, 557], [512, 562]], 8), ...path([[512, 564], [470, 586], [400, 598], [330, 580], [282, 538]], 8)], 0, .15, PARK); b.poly(circle(397, 575, 14, 28), .1, .2, PAVE); fountain(b, 397, 575, 8, 1);
  for (const x of [345, 447]) b.box(x, .25, 571, 20, .3, 15, 0, x < 400 ? -.1 : .1, 'pool'); scatter(g, [[290, 542], [330, 556], [330, 576], [300, 556]], 9, ['round', 'bloom']); scatter(g, [[462, 562], [505, 562], [470, 580]], 9, ['round', 'bloom']);
  // open greens
  scatter(g, [[440, 890], [560, 930], [670, 955], [660, 1000], [440, 940]], 90, ['round', 'round', 'pine', 'bloom']);
  scatter(g, [[1130, 624], [1240, 650], [1380, 690], [1400, 725], [1250, 682], [1130, 660]], 70, ['round', 'palm', 'pine']); scatter(g, [[830, 625], [960, 620], [960, 660], [840, 662], [800, 690]], 45, ['round', 'pine', 'bloom']);
  scatter(g, [[660, 1040], [700, 960], [720, 1000], [690, 1040]], 8, ['round']);
  for (const [pts, o, st, k] of [[N, 9, 3, 'round'], [[[820, 566], [774, 650], [731, 760], [732, 860], [776, 985], [850, 1138]], 13, 2, 'palm'], [[[400, 1002], [600, 1056], [800, 1106]], 0, 2, 'round'], [[[1500, 960], [1440, 1050], [1360, 1140]], -26, 2, 'round'], [[[1560, 700], [1520, 860], [1480, 980]], 0, 2, 'round']]) { const p = path(pts, 6); for (let i = 1; i < p.length; i += st) for (const s of o ? [-1, 1] : [1]) g.add(k, ...p.off(i, s * o), .8); }
  for (let i = 0; i < (low ? 200 : 520); i++) { const a = rnd(6.28), r = rnd(900, 1900), x = 800 + Math.cos(a) * r, z = 560 + Math.sin(a) * r * .8; if (!(x > -80 && x < 1700 && z > 20 && z < 1240) && Math.min(...R0.filter((_, j) => j % 12 === 0).map(p => Math.hypot(p[0] - x, p[1] - z))) > 90) g.add(pick(['round', 'round', 'pine', 'bush']), x, z, rnd(1, 1.7), -.5); }

  root.add(b.build(), g.build());
  life(root, move, low);
  return { root, move, blocks, villas, homes };
}

// ---------- pieces ----------
function dashes(b, p, o, every, color, y = .1) {
  const q = [];
  for (let i = 0; i < p.length - 1; i += every > 3 ? 1 : 2) { const A = p.off(i, o - .12), B = p.off(i + 1, o - .12), C = p.off(i + 1, o + .12), D = p.off(i, o + .12); const f = (P, Q, t) => [P[0] + (Q[0] - P[0]) * t, y, P[1] + (Q[1] - P[1]) * t]; q.push([f(A, B, 0), f(D, C, 0), f(D, C, .55), f(A, B, .55)]); }
  b.quads(q, color);
}
function road(b, pts, w, median, major) {
  const p = path(pts, 6), h = w / 2; b.ribbon(p, -h - 1.6, h + 1.6, -.02, PAVE); b.ribbon(p, -h, h, .04, ROAD);
  if (median) { b.bar(p, -1.4, 1.4, 0, .3, PARK); for (const s of [-1, 1]) for (let o = 1.4 + (h - 1.4) / (major ? 3 : 2); o < h - 1; o += (h - 1.4) / (major ? 3 : 2)) dashes(b, p, s * o, 3, MARK); } else dashes(b, p, 0, 3, MARK);
}
function scatter(g, poly, n, kinds) {
  const X = poly.map(p => p[0]), Z = poly.map(p => p[1]);
  for (let i = 0, t = 0; i < n && t < n * 12; t++) { const p = [rnd(Math.min(...X), Math.max(...X)), rnd(Math.min(...Z), Math.max(...Z))]; if (inside(p, poly)) { g.add(pick(kinds), ...p, rnd(.7, 1.1)); i++; } }
}
function fountain(b, x, z, r, flame) {
  b.cyl(x, 0, z, r, .7, WHITE, r, 28).cyl(x, .6, z, r * .88, .14, 0, r * .88, 28, 'pool');
  if (flame) for (let i = 0; i < 7; i++) { const a = i * .9; b.cyl(x + Math.cos(a) * 1.3, .7, z + Math.sin(a) * 1.3, .7, 3.6 + (i % 3) * 1.3, i % 2 ? 0xd9622b : 0xe98a3a, .08, 5); }
  else b.cyl(x, .6, z, .5, 2.2, WHITE, .3, 10).cyl(x, 2.4, z, .4, .3, WHITE, 1.5, 16);
}
function shopRow(b, g, p, s) {
  const F = s * 9, K = -s * 10, n = p.length - 1; // front faces the river
  b.ribbon(p, F, F + s * 9, .14, PAVE);
  b.bar(p, F - s * 1.4, K, 0, 5.6, 0xbfa684, 'stone'); b.bar(p, F + s * 2.4, K - s * 1, 5.6, 6.5, WHITE); b.bar(p, F + s * 2.42, F + s * 2.6, 5.85, 6.1, 0, 'neon');
  b.bar(p, F + s * 1.9, F + s * 2, 6.5, 7.5, 0, 'clear');
  b.bar(p, F - s * 9, K + s * .6, 6.5, 10.2, 0xcbb491, 'stone'); b.bar(p, F - s * 8.9, F - s * 9.05, 6.9, 9.6, 0, 'lit'); b.bar(p, F - s * 5.5, K - s * .4, 10.2, 10.8, WHITE); b.bar(p, F - s * 5.45, F - s * 5.3, 10.35, 10.6, 0, 'neon');
  for (let i = 0; i <= n; i++) {
    const r = p.dir(i), [x, z] = p.off(i, F - s * .5); b.box(x, 2.8, z, 1.1, 5.6, 1.7, 0xd6c3a2, r, 'stone');
    if (i === n) break;
    const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2], q = dress([p[i], p[i + 1]]), rr = q.dir(0), at = o => [m[0] + q.n[0][0] * o, m[1] + q.n[0][1] * o], w = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) - 1;
    let c = at(F - s * 1.3); b.box(c[0], 2.2, c[1], w, 3.9, .3, 0, rr, 'lit').box(c[0], 4.8, c[1], w, 1.4, .5, 0x8a6546, rr, 'wood'); c = at(F - s); b.box(c[0], 4.8, c[1], w * .45, .5, .1, 0, rr, 'warm');
    c = at(K - s * .1); b.box(c[0], 2.4, c[1], w * .8, 3.8, .3, 0, rr, 'glass');
    if (i % 2) { c = at(F + s * 5.6); b.cyl(c[0], 0, c[1], .06, 2.7, 0x55504a, .06, 5).cyl(c[0], 2.4, c[1], 1.9, .8, i % 4 === 1 ? 0x8f2236 : 0x1f7068, .05, 8); g.add('person', c[0] + 1.6, c[1] + 1); } else { c = at(F + s * 8.3); g.add('bush', ...c, .7); }
    if (i % 3 === 1) { c = at(F - s * 3); b.cyl(c[0], 6.5, c[1], .06, 2.4, 0x55504a, .06, 5).cyl(c[0], 8.6, c[1], 1.8, .6, 0xf4efe4, .05, 8); }
    c = at(K + s * 5); b.box(c[0], 11, c[1], 3, .5, 2.4, 0x6d6d6e, rr);
  }
}
function villa(large) { // front at +z, plot 20 x 20
  const b = new Builder(), W = 0xefe7d9, S = 0xd3bd9b, O = 0xa87d55, D = 0x3b3632;
  // garden: lawn, stone path and drive, low stone wall with a hedge behind it
  b.box(0, .05, 0, 19.6, .12, 19.6, 0x7f9558).box(.9, .1, 7.6, 2.2, .14, 4.2, 0xd8ccb6, 0, 'stone').box(5.9, .1, 7.4, 5.6, .13, 4.6, 0xb8ab97, 0, 'stone').box(0, .09, -8.4, 17, .1, 2.2, 0xd8ccb6, 0, 'stone');
  b.box(-9.7, .8, 0, .25, 1.6, 19.6, S, 0, 'stone').box(9.7, .8, 0, .25, 1.6, 19.6, S, 0, 'stone').box(-5.1, .5, 9.7, 9, 1, .25, S, 0, 'stone').box(-5.1, .85, 9.25, 8.8, 1.3, .55, 0x4e6e38).box(-9.2, 1.1, 1.4, .5, 1.8, 15, 0x587a3c).box(9.35, .7, 9.6, .8, 1.4, .5, S, 0, 'stone');
  // body: warm render, a stone bay on the left, oak around the entrance
  b.box(0, 1.7, -1, 16, 3.4, 13, W).box(-1, 4.9, -1.4, 14, 3.1, 12, W).box(-3.9, 3.3, 4.9, 8.2, 6.4, 1.1, S, 0, 'stone').box(5.6, 1.75, 5.56, 4.6, 3.3, .14, O, 0, 'wood').box(3.8, 4.95, 4.66, 2.6, 3, .12, O, 0, 'wood');
  b.box(3.4, 3.5, 6.2, 9.2, .26, 3.4, 0xf4efe5).box(3.4, 3.34, 6.2, 8.9, .08, 3.2, O, 0, 'wood').box(7.7, 1.7, 7.6, .32, 3.4, .32, S, 0, 'stone'); // canopy over door and drive
  // windows in dark frames
  const win = (x, y, z, w, h, side, m = 'lit') => { side ? b.box(x, y, z, .16, h + .24, w + .24, D).box(x + Math.sign(x) * .04, y, z, .16, h, w, 0, 0, m): b.box(x, y, z, w + .24, h + .24, .16, D).box(x, y, z + Math.sign(z) * .04, w, h, .16, 0, 0, m); if (!side && z > 0 && w > 3) for (const k of [-1, 1]) b.box(x + k * w / 6, y, z + .08, .08, h, .12, D); };
  win(-3.9, 1.75, 5.44, 5.8, 2.6); win(-3.9, 4.9, 5.44, 5.8, 2.1); win(3.8, 4.95, 4.7, 1.7, 2.2); win(6.9, 1.8, 5.62, 1.5, 2.2);
  b.box(4.3, 1.4, 5.64, 1.5, 2.7, .12, 0x6b4a32, 0, 'grain').box(4.85, 1.35, 5.74, .06, 1, .08, 0xc8b48a);
  win(8, 2, -2, 5, 1.9, 1, 'glass'); win(-8, 2, -2, 5, 1.9, 1, 'glass'); win(6, 5, -2, 4, 1.7, 1, 'glass'); win(-8, 5, -2, 4, 1.7, 1, 'glass'); win(0, 2, -7.5, 8.6, 2.2); win(-1, 5, -7.4, 7.6, 1.7, 0, 'glass');
  b.box(-3.9, 3.82, 5.95, 6.4, .14, 1, 0xf4efe5).box(-3.9, 4.35, 6.42, 6.3, .95, .05, 0, 0, 'clear').box(-3.9, 4.86, 6.42, 6.4, .07, .09, D); // small balcony
  if (large) {
    b.box(-1, 6.7, -1, 15.4, .45, 13.6, 0xf4efe5).box(-1, 6.45, -1, 15, .08, 13.2, O, 0, 'wood').box(1.5, 8, -2.4, 8, 2.4, 8, S, 0, 'stone').box(1.5, 9.35, -2.4, 9.2, .35, 9.2, 0xf4efe5); win(1.5, 8, 1.62, 6, 1.6);
    for (let x = -7.4; x < -3; x += .55) b.box(x, 9, -1.6, .14, .18, 6.4, O, 0, 'grain'); for (const x of [-7.4, -3.4]) for (const z of [-4.4, 1.2]) b.box(x, 7.9, z, .18, 2.2, .18, O, 0, 'grain'); // roof pergola
    b.box(-5.2, .15, 7.6, 7.4, .14, 3.9, 0xb08d68, 0, 'wood').box(-5.2, .24, 7.5, 6, .1, 2.6, 0, 0, 'pool');
  } else { // hipped roof in clay tiles, oak soffit
    const x = 8.1, z = 7.3, y = 6.55, h = 2.7, r = 2.4, o = [-1, -1.2], v = (a, c, d) => [a + o[0], c, d + o[1]];
    b.quads([[v(-x, y, z), v(x, y, z), v(r, y + h, 0), v(-r, y + h, 0)], [v(x, y, -z), v(-x, y, -z), v(-r, y + h, 0), v(r, y + h, 0)], [v(x, y, z), v(x, y, -z), v(r, y + h, 0), v(r, y + h, 0)], [v(-x, y, -z), v(-x, y, z), v(-r, y + h, 0), v(-r, y + h, 0)]], 0xa08c80, 'tile').box(-1, 6.46, -1.2, 16.3, .2, 14.7, O, 0, 'grain');
    b.box(-4.6, 7.9, -3, 1.1, 1.9, 1.1, S, 0, 'stone').box(-4.6, 8.9, -3, 1.4, .16, 1.4, 0x6d625a);
  }
  // planting
  b.cyl(-7.2, 0, 7.2, .14, 2.4, 0x6b4f38, .1, 5); for (const [a, y, c, r, k] of [[-7.2, 3, 7.2, 1.35, 0x587a3c], [-6.4, 2.6, 7.6, .9, 0x4a6b33], [-7.7, 2.7, 6.5, .9, 0x66874a]]) b.ball(a, y, c, r, k, 1.05, r > 1 ? 1 : 0);
  b.ball(-1.2, .55, 7.9, .65, 0x5d7c42, .9, 0).ball(-2.4, .5, 7.3, .5, 0x9a89ac, .9, 0).ball(-3.4, .5, 7.6, .55, 0x5d7c42, .9, 0).ball(8.6, .8, 3.8, .6, 0x5d7c42, 1.5, 0).ball(8.6, 1.2, -7.6, 1.1, 0x587a3c, 1.3, 0);
  return b;
}

function waterPark(b, g) {
  b.poly(blob([[424, 116], [480, 110], [562, 126], [590, 200], [600, 300], [560, 346], [476, 350], [464, 290], [446, 200]]), 0, .15, 0xd8c79f);
  b.poly([[455, 112], [440, 124], [468, 178], [498, 154]], .1, .4, 0, 'pool');
  b.poly(blob([[518, 190], [524, 164], [544, 168], [546, 188], [566, 200], [562, 222], [548, 232], [556, 248], [536, 250], [528, 238], [508, 246], [506, 220], [520, 210]]), .1, .4, 0, 'pool');
  b.poly(circle(485, 240, 11, 20), .1, .4, 0, 'pool'); b.poly(circle(506, 262, 8, 18), .1, .4, 0, 'pool');
  const tubes = [[0xe8b52c, [[520, 14, 130], [505, 12, 142], [522, 9, 156], [502, 6, 160], [490, 1.2, 160]]], [0xd8402f, [[522, 15, 128], [542, 12, 140], [528, 8, 152], [545, 4, 162], [536, 1.2, 174]]], [0x2f8fd0, [[470, 13, 214], [455, 10, 224], [474, 7, 232], [462, 4, 240], [482, 1.2, 240]]], [0x37a86b, [[572, 14, 262], [560, 11, 250], [576, 8, 240], [562, 4, 232], [552, 1.2, 226]]], [0xe06aa0, [[572, 14, 264], [556, 10, 270], [566, 7, 280], [540, 4, 276], [516, 1.2, 264]]]];
  for (const [c, p] of tubes) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(v => new THREE.Vector3(...v))), 40, 1.3, 7), null, c);
  for (const [x, z] of [[521, 128], [470, 212], [573, 264]]) { b.box(x, 7, z, 5, 14, 5, 0xb98a5c).box(x, 14.4, z, 7, .5, 7, WHITE).cyl(x, 14.6, z, 4.6, 4, 0xd8402f, .1, 4); }
  for (let i = 0; i < 42; i++) { const a = rnd(6.28), r = rnd(34, 46), x = 535 + Math.cos(a) * r, z = 208 + Math.sin(a) * r * 1.2; b.cyl(x, 0, z, .08, 2.4, WHITE, .08, 5).cyl(x, 2.2, z, 1.8, .7, pick([0xd8402f, 0x2f6fc0, 0xe06aa0, 0xf0c33c]), .05, 7); }
  scatter(g, [[560, 150], [585, 250], [590, 330], [540, 330], [555, 260], [575, 200]], 26, ['palm']); scatter(g, [[480, 290], [540, 285], [580, 330], [480, 342]], 24, ['palm', 'round']);
  // hotel, a gentle arc
  const h = path([[600, 146], [610, 205], [650, 280]], 7); b.bar(h, -14, 14, 0, 30, 0xd8c3a2); b.bar(h, -15, 15, 30, 31.2, WHITE); b.bar(h, -8, 8, 31.2, 34.5, 0xc8a67c); b.bar(h, -9, 9, 34.5, 35.2, WHITE); b.bar(h, 15, 15.2, 30.3, 30.8, 0, 'neon'); b.bar(h, -15.2, -15, 30.3, 30.8, 0, 'neon');
  for (let f = 0; f < 8; f++) for (let i = 0; i < h.length - 1; i++) for (const s of [-1, 1]) { const q = dress([h[i], h[i + 1]]), x = (h[i][0] + h[i + 1][0]) / 2, z = (h[i][1] + h[i + 1][1]) / 2; b.box(x + q.n[0][0] * 14 * s, 2 + f * 3.6, z + q.n[0][1] * 14 * s, 5, 2.3, .3, 0, q.dir(0), rnd() < .5 ? 'lit' : 'glass').box(x + q.n[0][0] * 14.6 * s, .8 + f * 3.6, z + q.n[0][1] * 14.6 * s, 6.4, .5, 1.4, WHITE, q.dir(0)); }
  // olympic pool
  b.box(655, .3, 324, 86, .5, 38, WHITE, .12).box(655, .6, 324, 56, .3, 26, 0, .12, 'pool'); for (let i = -3; i <= 3; i++) b.box(655 + i * .4, .78, 324 + i * 3.4, 55, .02, .25, i % 2 ? 0xd8402f : WHITE, .12); b.box(691, 3, 318, 9, 6, 30, 0xc8a67c, .12).box(691, 6.3, 318, 12, .6, 34, WHITE, .12);
}
function flowerGarden(b, g) {
  const c = [330, 303], P = blob([[238, 244], [300, 205], [370, 198], [424, 206], [438, 260], [444, 330], [430, 350], [340, 330], [240, 300]]);
  b.poly(P, 0, .15, PARK);
  const cols = [0xd9622b, 0xe0a03a, 0x4c62b8, 0xb84a9c, 0xd8402f, 0xf0c33c];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { // beds fan out from the round plaza
    const a0 = Math.PI * 1.04 + i * .335, R = 24 + r * 15, pts = [...circle(...c, R, 5, a0, a0 + .29), ...circle(...c, R + 12, 5, a0, a0 + .29).reverse()];
    if (pts.every(p => inside(p, P))) { b.poly(pts, .1, .5, cols[(i * 2 + r) % 6]); }
  }
  b.poly(circle(...c, 20, 36), .1, .2, PAVE).poly(circle(...c, 13, 30), .2, .3, 0, 'pool').cyl(c[0], .3, c[1], 6, 1, 0xc93a4a, 5, 24).cyl(c[0], 1.3, c[1], 1, 5, WHITE, .3, 12);
  b.poly(circle(256, 266, 14, 26), .1, .4, 0xb84a9c).poly(circle(256, 266, 9, 22), .3, .4, 0x86a253).poly(circle(256, 266, 4, 18), .5, .4, 0x4c62b8);
  scatter(g, P, 60, ['bloom', 'round', 'bush', 'palm']);
}
function castle(b, g) {
  const x = 400, z = 706, C = [0x8fd0c4, 0xb9a7a0], tw = (X, Z, r, h, k) => b.cyl(X, 1, Z, r, h, C[1], r * .94, 10).cyl(X, h * .7, Z, r * 1.08, .5, 0, r * 1.08, 10, 'castle').cyl(X, 1 + h, Z, r * 1.25, .8, WHITE, r * 1.25, 10).cyl(X, 1.6 + h, Z, r * 1.2, r * 2.6 * k, 0x2f4f48, .05, 10);
  b.poly(circle(x, z, 48, 48), 0, .15, PAVE).poly(circle(x, z, 36, 8, .39), .1, 1, 0xd8cfbf);
  b.poly(blob([[330, 640], [360, 648], [400, 652], [440, 648], [474, 634], [456, 660], [416, 666], [384, 666], [346, 660]]), .05, .3, 0, 'pool');
  b.poly(circle(x, z, 20, 8, .39), 1, 13, 0xcabdb0); b.poly(circle(x, z, 21, 8, .39), 13.4, 1.2, WHITE); b.poly(circle(x, z, 13, 8, .39), 14, 12, 0xc4b5a8); b.poly(circle(x, z, 14, 8, .39), 25.6, 1, WHITE);
  b.poly(circle(x, z, 20.2, 8, .39), 11.6, .7, 0, 'castle'); b.poly(circle(x, z, 13.2, 8, .39), 24, .7, 0, 'castle');
  tw(x, z, 6, 46, 1.4); for (let i = 0; i < 8; i++) { const a = i * .785 + .39; tw(x + Math.cos(a) * 20, z + Math.sin(a) * 20, 2.7, 20, 1.3); if (i % 2) tw(x + Math.cos(a) * 12, z + Math.sin(a) * 12, 2.2, 32, 1.4); }
  for (let i = 0; i < 8; i++) { const a = i * .785 + .785; b.box(x + Math.cos(a) * 18.6, 5, z + Math.sin(a) * 18.6, .5, 7, 4, 0, -a, 'lit'); }
  b.box(x, .5, 662, 8, .5, 40, PAVE);
  for (let i = 0; i < 40; i++) { const a = rnd(6.28), r = rnd(42, 56); if (Math.abs(a - 4.71) > .3) g.add(pick(['round', 'pine', 'bloom', 'bush']), x + Math.cos(a) * r, z + Math.sin(a) * r, .8); }
}
function golf(b, g) {
  const P = blob([[584, 606], [604, 588], [640, 584], [662, 604], [694, 612], [720, 632], [716, 660], [690, 668], [664, 648], [628, 642], [592, 632]]); b.poly(P, 0, .25, 0x7fb04a);
  for (const q of [[[600, 604], [622, 598], [630, 612], [610, 622]], [[640, 600], [654, 612], [644, 628], [634, 616]], [[676, 630], [700, 634], [698, 652], [680, 646]]]) b.poly(blob(q, 24), .2, .12, 0xe6d6ae);
  b.poly(blob([[655, 618], [668, 622], [672, 634], [660, 630]], 20), .2, .14, 0, 'pool');
  for (const [x, z] of [[618, 628], [660, 598], [706, 644]]) b.poly(circle(x, z, 6, 20), .22, .1, 0x9ccc5f).cyl(x, .3, z, .06, 4, WHITE, .06, 5).box(x + .8, 3.9, z, 1.6, .9, .06, 0xd8402f);
  for (let i = 0; i < 34; i++) { const p = P[Math.floor(rnd(P.length))]; g.add(pick(['round', 'pine']), p[0] + rnd(-3, 3), p[1] + rnd(-3, 3), .8); }
}
function court(b, x, z, w, d, r, c1, c2) { b.box(x, .15, z, w, .2, d, c1, r).box(x, .2, z, w * .86, .2, d * .8, WHITE, r).box(x, .21, z, w * .86 - .6, .2, d * .8 - .6, c2, r).box(x, .32, z, .3, .02, d * .8, WHITE, r).cyl(x, .3, z, 2.6, .03, WHITE, 2.6, 20).cyl(x, .3, z, 2.3, .04, c2, 2.3, 20); }
function sports(b) {
  b.poly(blob([[162, 540], [190, 540], [214, 562], [250, 574], [292, 616], [286, 640], [262, 636], [232, 612], [200, 584], [166, 566]]), 0, .1, PAVE);
  court(b, 178, 554, 20, 26, -.7, 0x2f8f86, 0x3bb0a4); court(b, 236, 594, 44, 26, -.75, 0x3f8f4a, 0x57ad5c); court(b, 276, 626, 20, 24, -.7, 0x2f6fc0, 0x4b8bdc);
  // padel and sport hall plot
  const r = -.885; for (const [u, v, c] of [[-30, -16, 0x2f6fc0], [-6, -16, 0x2f6fc0], [18, -16, 0x3b9a6a], [38, -16, 0x3b9a6a], [-30, 14, 0xc8603a]]) { const x = 1316 + u * Math.cos(-r) * -1 + v * Math.sin(-r), z = 1032 + u * Math.sin(-r) + v * Math.cos(-r); court(b, x, z, 18, 22, -r + Math.PI / 2, 0x8a8d90, c); for (const s of [-1, 1]) b.box(x + s * 8, 2, z, .1, 3.6, 18, 0, -r + Math.PI / 2, 'clear'); }
  b.box(1312, 5, 1058, 34, 10, 26, 0xcdb594, -.885).box(1312, 10.4, 1058, 37, .8, 29, WHITE, -.885);
}
function civic(b, g) {
  const block = (x, z, w, d, h, c, deg, roof = WHITE) => { const r = -deg * Math.PI / 180; b.box(x, h / 2, z, w, h, d, c, r).box(x, h + .3, z, w + 1.2, .7, d + 1.2, roof, r); for (let y = 1.9; y < h - 1; y += 3.8) b.box(x, y, z, w - 2, 1.9, d + .3, 0, r, y % 2 < 1 ? 'lit' : 'glass').box(x, y, z, w + .3, 1.9, d - 2, 0, r, 'glass'); };
  block(350, 944, 24, 64, 19, 0xe6e4e0, 15); block(384, 938, 22, 84, 23, 0xdcd9d3, 13); block(366, 938, 22, 12, 12, 0xe6e4e0, 15); b.box(384, 25, 938, 3, .8, 12, 0xd8302f, -.2).box(384, 25, 938, 12, .8, 3, 0xd8302f, -.2);
  for (const [x, z, d] of [[738, 1062, 14], [872, 1072, 58]]) { block(x, z, 50, 18, 11, 0xe8d6b4, d); const r = -d * Math.PI / 180, q = (u, v) => [x + u * Math.cos(r) + v * Math.sin(r), z - u * Math.sin(r) + v * Math.cos(r)]; const l = q(-16, 14), m = q(16, 14); block(...l, 16, 18, 11, 0xe8d6b4, d); block(...m, 16, 18, 8, 0xd99a5a, d); }
  court(b, 776, 1082, 22, 15, -.3, 0x3f8f4a, 0x57ad5c); court(b, 912, 1096, 22, 15, -1, 0x2f6fc0, 0x4b8bdc);
  // Suli Avenue
  b.poly(blob([[1452, 706], [1540, 706], [1552, 724], [1500, 860], [1440, 990], [1404, 1010], [1350, 966], [1342, 946], [1400, 830], [1438, 730]], 70), -.02, .15, PAVE);
  for (const [i, [x, z, w, d]] of AVENUE.entries()) { const r = -.36, h = 9 + (i % 3) * 2; b.box(x, h / 2, z, w, h, d, i % 2 ? 0xd9c4a4 : 0xc7a47e, r).box(x, h + .4, z, w + 3, .9, d + 3, WHITE, r).box(x, 2.6, z, w + .4, 3.8, d - 3, 0, r, 'lit').box(x, h - .2, z, w + 3.1, .25, d + 3.1, 0, r, 'neon'); }
  const ax = path([[1488, 752], [1396, 940]], 9); b.bar(ax, -5, 5, .1, .5, PARK); for (let i = 0; i < ax.length; i++) g.add(i % 2 ? 'palm' : 'bloom', ...ax[i], .8, .4); for (let i = 0; i < 40; i++) g.add('person', ...ax.off(Math.floor(rnd(ax.length)), rnd(-14, 14)), 1, .1);
  // petrol station, market
  b.box(1360, .1, 1060, 62, .2, 40, 0x6b6c70, .885).box(1354, 5.6, 1056, 40, 1, 20, 0xc93a2e, .885).box(1354, 5, 1056, 38, .3, 18, 0, .885, 'warm'); for (const u of [-14, 0, 14]) b.box(1354 + u * .63, 2.6, 1056 - u * .77, .8, 5.4, .8, WHITE);
  block(1236, 1110, 60, 62, 12, 0xcfc6d8, -41); b.box(1236, 9, 1110, 61, 1, 63, 0, .715, 'neon');
}
function foam() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#6f7f88'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${rnd(.2, .8)})`; const a = rnd(128), y = rnd(128), h = rnd(10, 44), w = rnd(1, 4); for (const o of [-128, 0]) x.fillRect(a, y + o, w, h); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- everything that moves ----------
function life(root, move, low) {
  const at = (p, u, y, m, turn = 0, k = 1) => { // position at u (0..1) along p
    const f = u * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), t = f - i, a = p[i], c = p[i + 1];
    return m.compose(V.set(a[0] + (c[0] - a[0]) * t, y, a[1] + (c[1] - a[1]) * t), Q.setFromAxisAngle(UP, Math.atan2(-(c[1] - a[1]), c[0] - a[0]) + turn), S.setScalar(k));
  }, V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), m = new THREE.Matrix4();
  // cars
  const cars = []; for (const s of [-1, 1]) for (const [o, v] of [[-7, 13], [-2.3, 16], [2.3, 11]]) { const p = lane(s * 52), q = dress(line(p, s * o)); const n = low ? 14 : 24; for (let i = 0; i < n; i++) cars.push([q, (i + rnd(.8)) / n, v / 1740 * s, s > 0 ? 0 : Math.PI]); }
  const cg = car().instances(cars.map(() => m.identity().clone()), cars.map(() => pick(PAINT))); cg.children.forEach(c => { c.castShadow = false; }); root.add(cg);
  move.push(t => { cars.forEach(([p, u, v, r], i) => { at(p, ((u + v * t) % 1 + 1) % 1, .1, m, r); cg.children.forEach(c => c.setMatrixAt(i, m)); }); cg.children.forEach(c => c.instanceMatrix.needsUpdate = true); });
  // parked cars
  const park = []; for (const s of [-1, 1]) for (let i = 4; i < river.length - 4; i++) if (rnd() < .5 && Math.abs(river[i][0] - 820) > 90) { const p = river.off(i, s * 60.2); park.push(mat4(p[0], .1, p[1], river.dir(i))); } root.add(car().instances(park, park.map(() => pick(PAINT))));
  // trams
  for (const s of [-1, 1]) for (const [u0, col] of [[.1, 0x2458b8], [.6, 0xb8323a]]) {
    const b = new Builder(); for (const x of [-11, 0, 11]) b.box(x, 1.9, 0, 10.4, 3, 2.6, WHITE).box(x, 1, 0, 10.45, 1, 2.65, col).box(x, 2.4, 0, 9.4, 1.1, 2.7, 0, 0, 'lit').box(x, 3.5, 0, 9.6, .25, 2.2, 0x6d7276);
    const g = b.build(); g.matrixAutoUpdate = false; g.children.forEach(c => c.castShadow = false); root.add(g); const p = dress(line(river, s * 34.2)); move.push(t => at(p, ((u0 + s * t * .0055) % 1 + 1) % 1, .1, g.matrix));
  }
  // boats and a gondola
  const boat = c => { const b = new Builder(); b.poly([[-3, -1], [1.4, -1.1], [3.6, 0], [1.4, 1.1], [-3, 1]], 0, .8, c).box(-.4, 1, 0, 2.4, .5, 1.3, 0x2a3138); return b.build(); };
  for (const [a, c, col, sp] of [[300, 545, 0xf4f4f2, .02], [660, 745, 0xc93a2e, .05], [935, 1110, 0x5a3420, .02], [1150, 1310, 0xf4f4f2, .026], [80, 225, 0x2458b8, .028]]) { const g = boat(col), p = dress(river.slice(idx(a), idx(c)).map((_, i) => river.off(i + idx(a), rnd(-1, 1) * 2))), sm = path([...p.filter((_, i) => i % 4 === 0)], 6); g.matrixAutoUpdate = false; root.add(g); const ph = rnd(2); move.push(t => { const w = (t * sp + ph) % 2, u = w < 1 ? w : 2 - w; at(sm, Math.min(.999, u), -3.5 + Math.sin(t * 1.5 + ph) * .08, g.matrix, w < 1 ? 0 : Math.PI, 1.3); }); }
  // hot-air balloons
  for (const [x, y, z, r, cs] of [[760, 78, 430, 11, [0xf0efe9, 0x3a62b8, 0xc93a4a]], [980, 105, 560, 9, [0x2f7a4a, 0xf0c33c, 0x24588c]], [560, 92, 560, 8, [0xf0a52c, 0xd8402f]]]) {
    const b = new Builder(), n = 16; for (let i = 0; i < n; i++) b.add(new THREE.LatheGeometry([[.1, -1.5], [.36, -1.2], [.8, -.55], [1, .1], [.92, .5], [.6, .85], [.01, 1]].map(p => new THREE.Vector2(p[0] * r, p[1] * r)), 1, i / n * 6.2832, 6.2832 / n), null, cs[i % cs.length]);
    b.box(0, -1.85 * r, 0, 2.6, 2, 2.6, 0x8a5a34); for (const i of [-1, 1]) for (const j of [-1, 1]) b.box(i * 1.1, -1.66 * r, j * 1.1, .1, 4, .1, 0x5a4636);
    const g = b.build(); root.add(g); const ph = rnd(6); move.push(t => g.position.set(x + Math.sin(t * .05 + ph) * 26, y + Math.sin(t * .24 + ph) * 4, z + Math.cos(t * .04 + ph) * 18));
  }
}

// B1..B16: working numbers from the right end of the plan to the left, then the lower street
export const HOMES = BLOCKS.map(([x, z], i) => ({ i, x, z, n: i < 13 ? 13 - i : i + 1 }));

// places people can tap: name, x, z, height, camera distance, text
export const PLACES = [
  ['پردی بازنەیی و مەشخەڵ', 782, 493, 26, 190, 'پردێکی بازنەیی لەسەر ڕووباری قلیاسان، بە مەشخەڵ و باخچە لە ناوەڕاستدا.', 1],
  ['ڕووباری قلیاسان', 480, 487, 4, 260, 'کۆڕنیش بە درێژایی ڕووبارەکە: پیاسە، ڕێگای پاسکیل، ترام، تاڤگە و بەلەم.', 1],
  ['دوکانە بازرگانییەکان', 1060, 420, 14, 170, 'دوکان و کافێ لە هەردوو بەری ڕووبار، بە تەراسی سەربان.', 1],
  ['دوکانی نیشانکراو', 556, 560, 14, 130, 'ئەو دوکانەی لەسەر نەخشەکە بە بازنەی سەوز نیشان کراوە (شوێنەکە نزیکەییە).', 2, 'mark'],
  ['ڤێلاکان', 1230, 800, 14, 330, 'گەڕەکی ڤێلا بە شەقامی ناوخۆیی و باخچەی تایبەت.', 1],
  ['ڤێلای 1000 م²', 1040, 1062, 16, 260, 'ئەو بەشەی لەسەر نەخشەکە بە شین نیشان کراوە: زەوی 1000 مەتری.', 1, 'mark'],
  ['تاون هاوس', 1040, 285, 36, 250, 'باڵەخانەی نیشتەجێبوون. دەست لە هەر باڵەخانەیەک بدە بۆ هەڵبژاردنی.', 1, 'tower'],
  ['قەڵای یاری', 400, 706, 66, 210, 'شاری یاری و قەڵا، لەگەڵ حەوزی ئاو لە پێشیدا.', 1],
  ['پارکی ئاوی', 520, 215, 22, 220, 'مەلەوانگە و خلیسکێنەی ئاوی بۆ خێزان.', 1],
  ['هۆتێلی 4 ئەستێرە', 615, 205, 40, 210, 'هۆتێلێک لەنێوان پارکی ئاوی و شەقامی سەرەکیدا.', 2],
  ['مەلەوانگەی ئۆڵۆمپی', 655, 324, 10, 150, 'مەلەوانگەی پێوانەی ئۆڵۆمپی.', 3],
  ['باخچەی گوڵ', 330, 290, 10, 190, 'باخچەیەکی بازنەیی بە گوڵی ڕەنگاوڕەنگ.', 2],
  ['گۆڵف', 655, 622, 8, 160, 'یاریگای گۆڵف لەپێش ڤێلاکان.', 2],
  ['یاریگا وەرزشییەکان', 232, 590, 8, 160, 'یاریگای تۆپی پێ، باسکە و تێنس.', 2],
  ['سولی ئەڤینیو', 1450, 850, 18, 270, 'شەقامێکی بازاڕ بۆ پیادە، بە دوکان لە هەردوو لا.', 1],
  ['پادڵ و وەرزش', 1312, 1036, 14, 180, 'یاریگای پادڵ و چالاکی وەرزشی.', 2],
  ['نەخۆشخانە', 368, 940, 30, 190, 'نەخۆشخانە لەسەر شەقامی سەرەکی.', 2],
  ['قوتابخانە', 738, 1062, 16, 160, 'دوو قوتابخانە لە نەخشەکەدا دیاری کراون.', 2], ['قوتابخانە', 872, 1074, 16, 160, 'دوو قوتابخانە لە نەخشەکەدا دیاری کراون.', 3],
  ['مارکێت', 1236, 1110, 18, 180, 'مارکێتێکی گەورە.', 3], ['بەنزینخانە', 1358, 1058, 12, 150, 'بەنزینخانە لە دەروازەی پڕۆژە.', 3],
];
export const LETTERS = SHOPS.filter(s => s[2]).map(([, p, l]) => { const q = path(p, 8), m = q[Math.floor(q.length / 2)]; return [l, m[0], m[1]]; });
