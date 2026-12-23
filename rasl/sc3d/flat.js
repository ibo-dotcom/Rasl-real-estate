// The three apartment types, traced from the floor plan and the furnished 205 m² picture.
// Plan numbers are picture pixels; `s` turns them into metres.
import { Builder, mat4, THREE } from './lib.js?v=4';

const W = 0xf3ece0, CAP = 0xfffaf0, WOOD = 0xb08d68, WALNUT = 0x96785a, TERRAZZO = 0xe3dccd, SLATE = 0x6f7272, TERRA = 0xc4aa8b,
  TILE = 0xe2e0d9, WHITE = 0xf7f7f4, GREEN = 0x93a08c, TEAL = 0x74877f, RUST = 0xb48f74, MUSTARD = 0xcdbb98, LEATHER = 0x9b775a, LINEN = 0xece5d8, GREY = 0xbcb6ab, LEAF = 0x557a45;
const H = 2.7;

export const TYPES = {
  A: {
    m2: 205, beds: 3, s: .0162, o: [118, 16], price: 150000, down: [3, 30000], frame: [1.5, 15000], key: [2.5, 25000], month: 700,
    base: [[130, 30, 1050, 700], [235, 690, 1050, 775]],
    floors: [
      [136, 44, 436, 287, WOOD], [436, 60, 618, 184, WOOD], [136, 310, 390, 527, WOOD], [243, 541, 556, 760, WOOD], [390, 541, 480, 545, WOOD],
      [632, 44, 757, 184, GREEN], [451, 198, 618, 300, TERRA], [632, 198, 757, 300, SLATE], [570, 651, 757, 766, SLATE],
      [566, 782, 1058, 850, TERRA], [771, 705, 1045, 782, TERRA], [124, 541, 225, 660, TERRA]],
    walls: [
      [118, 16, 985, 44], [118, 44, 136, 76], [118, 262, 136, 330], [118, 500, 136, 541], [136, 287, 368, 310], [352, 310, 368, 320],
      [436, 44, 451, 88], [436, 140, 451, 308], [451, 184, 770, 198], [618, 44, 632, 90], [618, 140, 632, 308], [757, 44, 780, 310],
      [430, 295, 455, 310], [508, 295, 700, 310], [750, 295, 780, 310], [780, 244, 810, 258], [968, 44, 985, 50],
      [875, 130, 998, 144], [968, 108, 985, 130], [970, 144, 985, 245], [875, 203, 892, 250], [875, 243, 1045, 258], [1042, 115, 1066, 855],
      [352, 378, 368, 400], [368, 387, 405, 400], [390, 400, 405, 527], [118, 527, 412, 541], [466, 527, 570, 541],
      [481, 387, 638, 400], [556, 400, 570, 782], [690, 387, 770, 400], [757, 400, 771, 782], [570, 638, 625, 651], [701, 638, 757, 651],
      [570, 766, 610, 782], [715, 766, 780, 782], [225, 603, 243, 665], [225, 758, 243, 782], [243, 760, 556, 782],
      [771, 692, 820, 707], [1003, 692, 1045, 707]],
    glass: [[122, 76, 132, 262], [122, 330, 132, 500], [229, 665, 239, 758], [610, 769, 715, 779], [820, 695, 1003, 705]],
    rail: [[122, 541, 128, 663], [122, 657, 225, 663], [558, 782, 564, 855], [558, 849, 1045, 855]],
    doors: [[968, 50, 968, 108], [370, 300, 428, 240, 1], [455, 244, 508, 300, 1], [752, 244, 700, 300, 1], [295, 322, 352, 378, 1], [410, 541, 466, 598, 1], [638, 454, 690, 400, 1], [170, 545, 228, 600, 1], [686, 138, 632, 90, 1]],
    items: [
      ['rug', 178, 88, 380, 216, MUSTARD, TEAL], ['bed', 215, 44, 342, 176, 'n', MUSTARD], ['night', 190, 44, 214, 68], ['night', 340, 44, 366, 68],
      ['seat', 222, 204, 258, 242, 's', 0xc79a63], ['seat', 302, 204, 338, 242, 's', 0xc79a63], ['low', 224, 263, 326, 285], ['plant', 160, 270],
      ['robe', 452, 40, 617, 74, 's'], ['robe', 452, 150, 617, 184, 'n'],
      ['basin', 645, 44, 694, 70], ['wc', 648, 152, 672, 184, 's'], ['basin', 700, 154, 756, 184], ['shower', 697, 44, 757, 150],
      ['basin', 452, 198, 508, 230], ['wc', 520, 198, 544, 236, 'n'], ['tub', 562, 199, 618, 295], ['basin', 636, 198, 757, 230], ['wc', 632, 248, 668, 274, 'w'],
      ['shelf', 780, 44, 804, 244, 1.9], ['low', 884, 218, 970, 243, .75], ['seat', 918, 196, 946, 218, 's', LEATHER], ['low', 984, 206, 1043, 243, .9],
      ['rug', 157, 376, 314, 486, RUST, TEAL], ['bed', 185, 404, 285, 524, 's', RUST], ['night', 160, 502, 184, 526], ['night', 287, 502, 311, 526],
      ['low', 196, 312, 276, 334], ['plant', 158, 340], ['robe', 356, 400, 390, 527, 'w'],
      ['rug', 284, 604, 480, 726, MUSTARD, TEAL], ['bed', 297, 632, 364, 760, 's', TEAL], ['bed', 401, 632, 467, 760, 's', RUST],
      ['night', 270, 735, 294, 760], ['night', 370, 735, 394, 760], ['night', 468, 735, 492, 760], ['robe', 520, 542, 556, 765, 'w'], ['low', 306, 542, 390, 567],
      ['desk', 518, 402, 556, 526], ['seat', 494, 456, 518, 486, 'w', LEATHER],
      ['fridge', 570, 402, 615, 458], ['counter', 570, 458, 607, 637, 'sink', 540, 594], ['counter', 720, 402, 757, 637, 'hob', 504, 543],
      ['fridge', 571, 653, 607, 690], ['counter', 570, 692, 607, 765, 'sink', 730, 758], ['counter', 720, 653, 757, 757, 'sink', 690, 724],
      ['shelf', 884, 258, 1043, 280, .9], ['table', 855, 325, 1043, 387], ['chairs', 855, 325, 1043, 387, 4, 'x'], ['seat', 828, 340, 854, 374, 'w', SLATE], ['pendant', 948, 355],
      ['rug', 832, 470, 994, 662, RUST, TEAL], ['sofa', 853, 443, 977, 497, 'n', LEATHER], ['sofa', 776, 502, 830, 627, 'w', GREY],
      ['coffee', 868, 532, 968, 598], ['armchair', 853, 634, 905, 684, 's', TEAL], ['armchair', 925, 634, 977, 684, 's', TEAL],
      ['night', 784, 456, 814, 487], ['night', 784, 644, 814, 673], ['tv', 1012, 494, 1041, 643, 'e'],
      ['armchair', 842, 742, 892, 794, 's', MUSTARD], ['armchair', 928, 742, 980, 794, 's', RUST], ['round', 911, 796, 16], ['plant', 800, 738], ['plant', 1018, 738], ['plant', 1016, 815], ['plant', 594, 816], ['plant', 636, 822], ['plant', 150, 630]],
    rooms: [['ژووری دانیشتن', 905, 570], ['نانخواردن', 948, 355], ['چێشتخانە', 664, 520], ['ژووری سەرەکی', 286, 150], ['ژووری نوستن 2', 240, 430], ['ژووری نوستن 3', 390, 660], ['باڵکۆن', 830, 800]],
    // eye position -> look-at, in plan pixels
    inside: [['دانیشتن', 1005, 330, 850, 640], ['چێشتخانە', 664, 640, 664, 420], ['ژووری سەرەکی', 420, 262, 230, 90], ['باڵکۆن', 1020, 720, 700, 825]],
  },
  B: {
    m2: 137, beds: 2, s: .065, o: [402, 310], price: 105000, down: [2.5, 25000], frame: [1, 10000], key: [1.5, 15000], month: 600,
    base: [[402, 310, 599, 410], [449, 408, 599, 509]],
    floors: [
      [404, 345, 480, 380, TILE], [424, 384, 477, 411, TILE], [452, 414, 477, 459, TILE], [452, 462, 477, 507, WOOD], [517, 384, 596, 446, WOOD], [507, 414, 520, 446, WOOD], [481, 449, 561, 507, WOOD],
      [565, 312, 597, 381, TERRA], [566, 449, 597, 507, TERRA], [404, 313, 432, 341, SLATE]],
    walls: [
      [400, 331, 404, 411], [400, 308, 565, 312], [565, 308, 599, 312], [595, 380, 599, 396], [595, 432, 599, 449], [560, 380, 599, 385], [500, 380, 560, 384], [404, 380, 480, 384],
      [432, 329, 435, 345], [404, 342, 435, 345], [420, 384, 424, 411], [477, 384, 481, 398], [477, 408, 481, 476], [452, 411, 481, 414], [400, 408, 452, 412], [448, 412, 452, 509],
      [452, 459, 466, 462], [477, 494, 481, 507], [448, 506, 599, 510], [513, 384, 517, 414], [503, 411, 517, 414], [503, 414, 507, 418], [503, 431, 507, 448], [481, 446, 484, 449], [499, 446, 599, 449]],
    glass: [[561, 312, 563, 380], [562, 449, 564, 507], [596, 396, 598, 432]],
    rail: [[597, 312, 599, 380], [597, 449, 599, 507]],
    doors: [[402, 313, 402, 331], [485, 464, 499, 448, 1], [521, 431, 505, 418, 1], [479, 398, 479, 408], [466, 460, 477, 460]],
    items: [
      ['shelf', 404, 336, 431, 342, .9], ['counter', 404, 346, 413, 380, 'hob', 352, 366], ['counterx', 413, 371, 476, 380, 'sink', 426, 436], ['table', 458, 331, 474, 368], ['chairs', 458, 331, 474, 368, 3, 'z'], ['pendant', 466, 350],
      ['rug', 500, 324, 552, 366, RUST, TEAL], ['armchair', 500, 329, 512, 341, 'w', TEAL], ['armchair', 500, 349, 512, 361, 'w', TEAL], ['coffee', 521, 334, 536, 354],
      ['sofa', 544, 328, 558, 360, 'e', LEATHER], ['sofa', 514, 366, 544, 379, 's', GREY], ['night', 502, 368, 511, 377], ['night', 546, 368, 555, 377], ['tv', 503, 313, 545, 318, 'n'],
      ['tub', 425, 385, 437, 408], ['wc', 444, 385, 451, 394, 'n'], ['basin', 458, 385, 474, 393], ['shower', 453, 415, 477, 428], ['wc', 452, 434, 461, 441, 'w'], ['basin', 452, 445, 460, 457],
      ['robe', 453, 463, 461, 497, 'e'], ['robe', 453, 498, 477, 506, 'n'], ['shelf', 505, 385, 513, 410, 2],
      ['bed', 533, 385, 550, 420, 'n', TEAL], ['bed', 561, 385, 578, 420, 'n', RUST], ['night', 526, 385, 532, 392], ['night', 579, 385, 585, 392], ['robe', 508, 435, 594, 446, 'n'],
      ['rug', 498, 468, 544, 494, MUSTARD, TEAL], ['bed', 504, 472, 538, 506, 's', MUSTARD], ['night', 497, 499, 503, 506], ['night', 539, 499, 545, 506], ['seat', 506, 457, 515, 466, 'n', 0xc79a63], ['seat', 527, 457, 536, 466, 'n', 0xc79a63], ['round', 521, 457, 4],
      ['armchair', 571, 335, 582, 346, 'w', MUSTARD], ['armchair', 571, 358, 582, 369, 'w', RUST], ['round', 585, 352, 4], ['plant', 592, 317], ['armchair', 576, 457, 588, 468, 'n', MUSTARD], ['round', 589, 476, 4], ['plant', 572, 500]],
    rooms: [['ژووری دانیشتن', 528, 344], ['نانخواردن', 466, 350], ['چێشتخانە', 425, 362], ['ژووری سەرەکی', 520, 480], ['ژووری نوستن 2', 555, 415], ['باڵکۆن', 582, 345]],
    inside: [['دانیشتن', 484, 322, 550, 362], ['چێشتخانە', 470, 322, 412, 374], ['ژووری سەرەکی', 554, 454, 505, 500], ['ژووری نوستن 2', 590, 431, 530, 390]],
  },
  C: {
    m2: 86, beds: 1, s: .065, o: [402, 509], price: 70000, down: [2, 20000], frame: [1, 10000], key: [1.5, 15000], month: 500,
    base: [[402, 509, 580, 601], [452, 598, 580, 642]],
    floors: [
      [406, 513, 450, 542, TILE], [428, 546, 450, 570, TILE], [454, 513, 487, 542, WOOD], [490, 513, 550, 570, WOOD], [553, 513, 577, 570, TERRA], [456, 603, 480, 638, TILE]],
    walls: [
      [402, 513, 406, 574], [402, 592, 406, 600], [402, 598, 455, 603], [451, 603, 456, 640], [451, 638, 580, 643], [402, 508, 580, 513], [576, 572, 580, 586], [576, 624, 580, 638],
      [406, 542, 490, 546], [450, 526, 454, 574], [424, 546, 428, 572], [406, 570, 430, 574], [438, 570, 468, 574], [487, 530, 490, 558], [487, 570, 559, 574], [574, 570, 580, 574], [450, 592, 454, 598]],
    glass: [[550, 513, 552, 570], [577, 586, 579, 624]],
    rail: [[578, 513, 580, 570]],
    doors: [[404, 574, 404, 592], [430, 572, 438, 572], [490, 570, 506, 570, 0], [560, 554, 574, 570, 1]],
    items: [
      ['shower', 407, 514, 421, 541], ['wc', 424, 534, 431, 542, 's'], ['basin', 435, 534, 447, 542], ['wc', 435, 546, 442, 555, 'n'], ['basin', 442, 558, 450, 568], ['robe', 454, 532, 487, 542, 'n'],
      ['desk', 455, 546, 463, 566], ['seat', 464, 552, 471, 560, 'e', LEATHER], ['rug', 500, 526, 542, 554, MUSTARD, TEAL], ['bed', 507, 513, 533, 547, 'n', MUSTARD], ['night', 500, 513, 506, 520], ['night', 534, 513, 540, 520],
      ['seat', 505, 551, 514, 560, 's', 0xc79a63], ['seat', 526, 551, 535, 560, 's', 0xc79a63], ['round', 520, 562, 4], ['shelf', 407, 594, 450, 598, .9],
      ['counter', 456, 603, 466, 638, 'hob', 607, 620], ['counterx', 466, 630, 513, 638, 'sink', 484, 496], ['fridge', 456, 603, 466, 606],
      ['table', 498, 594, 513, 628], ['chairs', 498, 594, 513, 622, 2, 'z'], ['pendant', 505, 610], ['tv', 526, 574, 559, 578, 'n'],
      ['rug', 528, 586, 562, 622, RUST, TEAL], ['coffee', 534, 592, 552, 616], ['sofa', 561, 588, 575, 621, 'e', LEATHER], ['sofa', 527, 624, 559, 637, 's', TEAL], ['night', 565, 627, 574, 636],
      ['plant', 571, 520], ['armchair', 560, 530, 571, 541, 'w', MUSTARD], ['round', 566, 547, 3.5]],
    rooms: [['ژووری دانیشتن', 545, 604], ['نانخواردن', 505, 610], ['چێشتخانە', 474, 615], ['ژووری نوستن', 520, 535], ['حەمام', 428, 526], ['باڵکۆن', 565, 540]],
    inside: [['دانیشتن', 482, 580, 560, 618], ['چێشتخانە', 522, 582, 462, 632], ['ژووری نوستن', 546, 566, 505, 518], ['باڵکۆن', 555, 566, 574, 516]],
  },
};
const size = t => { const X = t.base.flatMap(b => [b[0], b[2]]), Z = t.base.flatMap(b => [b[1], b[3]]); return [(Math.max(...X) - t.o[0]) * t.s, (Math.max(...Z) - t.o[1]) * t.s]; };
for (const k in TYPES) TYPES[k].size = size(TYPES[k]);

const TURN = { n: 0, w: Math.PI / 2, s: Math.PI, e: -Math.PI / 2 };

export function flat(type, wallH = H, t = TYPES[type]) {
  const b = new Builder(), s = t.s, X = x => (x - t.o[0]) * s, Z = z => (z - t.o[1]) * s;
  const box = (r, y0, y1, col, mat) => b.bx(X(r[0]), Z(r[1]), X(r[2]), Z(r[3]), y0, y1, col, mat);
  t.base.forEach(r => box(r, -.25, 0, TERRAZZO));
  t.floors.forEach((r, i) => {
    box(r, -.1, .015 + i * .001, r[4], r[4] === WOOD ? 'wood' : undefined);
    if (r[4] !== WOOD && r[4] !== TERRAZZO) { // tile joints
      const w = (r[2] - r[0]) * s, d = (r[3] - r[1]) * s, c = new THREE.Color(r[4]).multiplyScalar(.78).getHex();
      for (let k = .5; k < w; k += .5) b.bx(X(r[0]) + k - .008, Z(r[1]), X(r[0]) + k + .008, Z(r[3]), 0, .03, c);
      for (let k = .5; k < d; k += .5) b.bx(X(r[0]), Z(r[1]) + k - .008, X(r[2]), Z(r[1]) + k + .008, 0, .03, c);
    }
  });
  t.walls.forEach((r, i) => { box(r, -.25, wallH + i * .0006, W); box(r, wallH, wallH + .02 + i * .0006, CAP); });
  t.glass.forEach(r => {
    box(r, .02, wallH - .15, 0xffffff, 'clear'); box(r, 0, .1, 0x3b3f42); box(r, wallH - .15, wallH, 0x3b3f42);
    const long = r[2] - r[0] > r[3] - r[1], n = 4;
    for (let k = 0; k <= n; k++) {
      const x = X(long ? r[0] + (r[2] - r[0]) * k / n : (r[0] + r[2]) / 2), z = Z(long ? (r[1] + r[3]) / 2 : r[1] + (r[3] - r[1]) * k / n);
      b.box(x, wallH / 2, z, .07, wallH, .07, 0x3b3f42);
    }
  });
  const mx = t.size[0] / 2, mz = t.size[1] / 2; // linen curtains drawn to the sides of the wide windows
  t.glass.forEach(r => {
    const x0 = X(r[0]), z0 = Z(r[1]), x1 = X(r[2]), z1 = Z(r[3]), long = x1 - x0 > z1 - z0, len = long ? x1 - x0 : z1 - z0; if (len < 1.5) return;
    const off = long ? Math.sign(mz - z0) * .2 : Math.sign(mx - x0) * .2;
    for (const e of [0, 1]) for (let i = 0; i < 6; i++) { const q = .1 + i * .085, p = e ? len - q : q; b.cyl(long ? x0 + p : (x0 + x1) / 2 + off, .04, long ? (z0 + z1) / 2 + off : z0 + p, .055, wallH - .24, i % 2 ? 0xe9e1d2 : 0xf3ede1, .045, 6); }
  });
  t.rail.forEach(r => { box(r, -.25, .12, W); box(r, .12, 1.05, 0, 'clear'); box(r, 1.05, 1.1, 0x3b3f42); });
  t.doors.forEach(([x0, z0, x1, z1, open]) => { // an open leaf hangs on the wall line and swings to the first point
    const ax = X(x0), az = Z(z0), bx = open ? ax : X(x1), bz = Z(z1);
    b.box((ax + bx) / 2, Math.min(1.05, wallH / 2), (az + bz) / 2, Math.max(.05, Math.abs(ax - bx)), Math.min(2.1, wallH), Math.max(.05, Math.abs(az - bz)), WALNUT, 0, 'grain');
  });
  for (const [kind, ...a] of t.items) put(b, kind, a, X, Z, s);
  const g = b.build(), c = new Builder(); // the ceiling is only there while someone looks from inside
  t.base.forEach(r => c.bx(X(r[0]), Z(r[1]), X(r[2]), Z(r[3]), wallH + .03, wallH + .13, 0xf6f3ec));
  const top = c.build(); top.name = 'ceiling'; top.visible = false; top.traverse(o => { o.castShadow = false; }); g.add(top);
  return g;
}

// One piece of furniture. Rect pieces are drawn in their own frame with the back (or head) at -z, then turned.
function put(b, kind, a, X, Z, s) {
  if (kind === 'plant' || kind === 'pendant' || kind === 'round') {
    const x = X(a[0]), z = Z(a[1]);
    if (kind === 'round') return void b.cyl(x, .42, z, a[2] * s, .05, WALNUT, a[2] * s, 20).cyl(x, 0, z, .06, .42, WALNUT);
    if (kind === 'pendant') {
      b.box(x, 2.35, z, .02, .7, .02, 0xc9a24c);
      for (let i = 0; i < 6; i++) { const r = i * Math.PI / 3; b.box(x + Math.cos(r) * .2, 2, z + Math.sin(r) * .2, .4, .02, .02, 0xc9a24c, -r); b.ball(x + Math.cos(r) * .42, 2, z + Math.sin(r) * .42, .07, 0xffffff, 1, 1, 'warm'); }
      return;
    }
    b.cyl(x, 0, z, .14, .35, 0xd9d2c4, .19);
    for (let i = 0; i < 9; i++) { const r = i * 2.4; b.add(new THREE.ConeGeometry(.09, .7, 4), mat4(x + Math.cos(r) * .16, .65 + (i % 3) * .08, z + Math.sin(r) * .16, -r, 1, 1, .35, 0, -.6), i % 2 ? LEAF : 0x2f6430); }
    return;
  }
  const [x0, z0, x1, z1] = a, w = (x1 - x0) * s, d = (z1 - z0) * s, cx = X((x0 + x1) / 2), cz = Z((z0 + z1) / 2);
  const face = typeof a[4] === 'string' && TURN[a[4]] !== undefined ? a[4] : 'n', side = face === 'w' || face === 'e';
  const w2 = side ? d : w, d2 = side ? w : d, R = TURN[face], co = Math.cos(R), si = Math.sin(R), L = -w2 / 2, B = -d2 / 2;
  // local corner box: u across, v from the back
  const k = (u0, v0, u1, v1, y0, y1, col, mat) => {
    const u = L + (u0 + u1) / 2, v = B + (v0 + v1) / 2;
    b.box(cx + u * co + v * si, (y0 + y1) / 2, cz - u * si + v * co, u1 - u0, y1 - y0, v1 - v0, col, R, mat ?? (col === WALNUT ? 'grain' : undefined));
  };
  const col = a[5];
  switch (kind) {
    case 'rug': {
      k(0, 0, w2, d2, 0, .03, a[4]); k(.07, .07, w2 - .07, d2 - .07, 0, .034, LINEN); k(.16, .16, w2 - .16, d2 - .16, 0, .037, 0xd9cdb8);
      for (let v = .34, i = 0; v < d2 - .3; v += .3, i++) k(.24, v, w2 - .24, v + (i % 2 ? .02 : .05), 0, .04, i % 3 ? 0xc3b397 : a[5]);
      break;
    }
    case 'bed': {
      k(0, 0, w2, .08, 0, 1, WALNUT); k(.02, .06, w2 - .02, d2, .08, .3, WALNUT); k(.04, .08, w2 - .04, d2 - .03, .3, .5, LINEN);
      k(.01, d2 * .38, w2 - .01, d2 - .01, .3, .56, col); k(.01, d2 * .3, w2 - .01, d2 * .42, .4, .58, WHITE);
      const n = w2 > 1.4 ? 2 : 1;
      for (let i = 0; i < n; i++) k(w2 * (i / n) + .1, .14, w2 * ((i + 1) / n) - .1, .5, .5, .66, col);
      break;
    }
    case 'night': k(0, 0, w2, d2, 0, .48, WALNUT); b.cyl(cx, .48, cz, .03, .18, 0xc9a24c).cyl(cx, .64, cz, .13, .18, 0xffffff, .09, 12, 'warm'); break;
    case 'robe': k(0, 0, w2, .04, 0, 2.3, WALNUT); k(0, 0, .04, d2, 0, 2.3, WALNUT); k(w2 - .04, 0, w2, d2, 0, 2.3, WALNUT); k(0, 0, w2, d2, 0, .12, WALNUT); k(0, 0, w2, d2, 1.9, 1.94, WALNUT);
      for (let u = .1, i = 0; u < w2 - .1; u += .11, i++) k(u, .06, u + .05, d2 - .06, .75 + (i % 3) * .12, 1.78, [LINEN, 0x34414f, RUST, GREY, TEAL, WHITE][i * 5 % 6]);
      break;
    case 'low': k(0, 0, w2, d2, .1, a[4] ?? .55, WALNUT); k(w2 * .2, d2 * .3, w2 * .4, d2 * .7, a[4] ?? .55, (a[4] ?? .55) + .06, LINEN); break;
    case 'desk': k(0, 0, w2, d2, .7, .75, WALNUT); k(0, 0, w2, .05, 0, .7, WALNUT); k(0, d2 - .05, w2, d2, 0, .7, WALNUT); k(w2 * .3, d2 * .4, w2 * .6, d2 * .6, .75, .78, WHITE); break;
    case 'shelf': k(0, 0, w2, d2, 0, a[4], WALNUT); break;
    case 'tv': k(0, 0, w2, d2, .1, .5, WALNUT); k(w2 * .12, d2 * .15, w2 * .88, d2 * .15 + .05, .65, 1.5, 0x15181b); break;
    case 'sofa': case 'armchair': {
      const n = kind === 'sofa' ? Math.max(2, Math.round(w2 / .95)) : 1, q = Math.min(.18, w2 * .14);
      k(0, 0, w2, d2, .12, .4, col); k(0, 0, w2, d2 * .28, .4, .82, col); k(0, 0, q, d2, .4, .62, col); k(w2 - q, 0, w2, d2, .4, .62, col);
      const c2 = new THREE.Color(col).multiplyScalar(1.25).getHex(), iw = (w2 - 2 * q) / n;
      for (let i = 0; i < n; i++) k(q + iw * i + .02, d2 * .27, q + iw * (i + 1) - .02, d2 - .02, .4, .52, c2);
      if (n > 1) { k(q + .08, d2 * .26, q + .5, d2 * .42, .5, .84, MUSTARD); k(w2 - q - .5, d2 * .26, w2 - q - .08, d2 * .42, .5, .84, RUST); }
      break;
    }
    case 'seat': k(0, .03, w2, d2, .4, .48, col); k(0, 0, w2, .06, .45, .88, col); for (const u of [.03, w2 - .07]) for (const v of [.03, d2 - .07]) k(u, v, u + .04, v + .04, 0, .4, WALNUT); break;
    case 'table': k(0, 0, w2, d2, .71, .77, WALNUT); k(w2 * .42, .1, w2 * .58, d2 - .1, .77, .778, LINEN); k(w2 * .3, d2 * .3, w2 * .7, d2 * .7, 0, .71, WALNUT); break;
    case 'chairs': { // both long sides of a table
      const n = a[4], along = a[5] === 'x', q = .46;
      for (let i = 0; i < n; i++) for (const sd of [-1, 1]) {
        const p = ((i + .5) / n - .5) * (along ? w : d), o = sd * ((along ? d : w) / 2 + .16);
        const px = cx + (along ? p : o), pz = cz + (along ? o : p), dx = along ? 0 : sd, dz = along ? sd : 0;
        b.box(px, .45, pz, q, .07, q, LEATHER).box(px, .22, pz, .06, .42, .06, WALNUT).box(px + dx * .21, .7, pz + dz * .21, dx ? .05 : q, .42, dz ? .05 : q, LEATHER);
      }
      break;
    }
    case 'coffee': k(w2 * .05, d2 * .1, w2 * .95, d2 * .9, .34, .39, WALNUT); k(w2 * .4, d2 * .3, w2 * .6, d2 * .7, 0, .34, WALNUT); b.ball(cx, .5, cz, .1, LEAF); break;
    case 'fridge': k(0, 0, w2, d2, 0, 1.85, 0xb7bcbf); k(w2 * .1, d2 - .01, w2 * .14, d2 + .02, .8, 1.5, 0x5a6064); break;
    case 'counter': case 'counterx': {
      const x = kind === 'counterx', y0 = x ? X(a[5]) - cx + w / 2 : Z(a[5]) - cz + d / 2, y1 = x ? X(a[6]) - cx + w / 2 : Z(a[6]) - cz + d / 2;
      b.box(cx, .43, cz, w - .02, .86, d - .02, 0xb79a78, 0, 'grain').box(cx, .89, cz, w, .06, d, 0xe9e5dc);
      const p = (y0 + y1) / 2, l = Math.abs(y1 - y0), px = x ? cx - w / 2 + p : cx, pz = x ? cz : cz - d / 2 + p, sw = x ? l : w * .7, sd = x ? d * .7 : l;
      b.box(px, .925, pz, sw, .012, sd, a[4] === 'sink' ? 0xc6cccf : 0x101315);
      if (a[4] === 'sink') b.box(px, .93, pz, sw * .8, .01, sd * .8, 0x8d9699).box(px, 1.06, pz, .03, .26, .03, 0xc6cccf);
      else for (const i of [-1, 1]) for (const j of [-1, 1]) b.cyl(px + i * sw * .24, .93, pz + j * sd * .24, .085, .01, 0x4b5257, .085, 16);
      break;
    }
    case 'basin': k(0, 0, w2, d2, .5, .82, WALNUT); k(0, 0, w2, d2, .82, .86, 0x3d4448); b.cyl(cx, .86, cz, .15, .1, WHITE, .2, 18).cyl(cx, .955, cz, .17, .006, 0xb9d4dd, .17, 18); break;
    case 'wc': k(w2 * .05, 0, w2 * .95, d2 * .3, 0, .8, WHITE); k(w2 * .12, d2 * .28, w2 * .88, d2, 0, .42, WHITE); k(w2 * .22, d2 * .4, w2 * .78, d2 * .9, .42, .425, 0xc9dde3); break;
    case 'tub': k(0, 0, w2, d2, 0, .55, WHITE); k(.1, .12, w2 - .1, d2 - .12, .55, .556, 0xa9d5e2); break;
    case 'shower': k(0, 0, w2, d2, 0, .05, 0xcfd8da); (w2 > d2 ? k(0, d2 - .03, w2 * .6, d2, .05, 1.9, 0, 'clear') : k(w2 - .03, 0, w2, d2 * .6, .05, 1.9, 0, 'clear')); k(w2 * .4, .05, w2 * .6, .3, 2.05, 2.08, 0xc6cccf); break;
  }
}
