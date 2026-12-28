// Flat 6 follows the owner's own drawing of 28 December 2026 (only this one, by his word; for the other 2-bedroom flats set `own` for them too): straight ahead of the entrance is the door of the suite, with its bath behind it;
// the first bath opens to the entrance. Sizes of the rooms are fitted, not measured.
// Floor of Rasan Towers from the printed brochure (15 flats a storey: numbers, types, areas) fitted to the satellite outline.
// Rooms inside the flats are an example: the brochure gives only type and area.
export const PX = 36.5, FW = 48, FD = 47.7; const q = v => Math.round((v * PX + 750) * 10) / 10;
// n, type, printed m2, side, from, to, depth, beds, living at the low end, balconies, bump outwards, side with extra windows
export const UN = [
  [1, '2+1', 115, 'g', 0, 11.2, 7.9, 2, 1, [[.3, 4.2]], 0, 'lo'], [2, '2+1', 115, 's', 0, 11.2, 8.5, 2, 1, [[.3, 4.2]], 0, 'lo'], [3, '3+1', 135, 'g', 18, 30.4, 7.9, 3, 1, [[18.1, 21]], 0, ''],
  [4, '3+1', 150, 's', 18, 31, 8.5, 3, 1, [[19.2, 22.3], [27.9, 30.9]], .6, ''], [5, '2+1', 115, 's', 31, 40.2, 8.5, 2, 0, [[31.2, 34], [37.2, 40.1]], 0, ''], [6, '2+1', 115, 'o', 0, 11.5, 7.8, 2, 1, [[.4, 4.4]], 0, 'lo'],
  [7, '2+1', 110, 'i', 21.1, 31.1, 7.6, 2, 0, [[27.6, 31]], 0, ''], [8, '3+1', 150, 'o', 17.7, 30.1, 7.8, 3, 1, [[17.8, 20.9], [27.2, 30]], .6, ''], [9, '1+1', 74, 'i', 31.1, 37.7, 7.6, 1, 0, [[34.2, 37.6]], 0, ''],
  [10, '2+1', 110, 'o', 37.1, 47.7, 7.8, 2, 1, [[37.9, 41]], 0, 'hi'], [11, '2+1', 110, 'i', 37.7, 47.7, 7.6, 2, 1, [[37.8, 41]], 0, 'hi'], [12, '1+1', 80, 'o', 30.1, 37.1, 7.8, 1, 1, [[30.3, 33.8]], 0, ''],
  [13, '1+1', 75, 'o', 11.5, 17.7, 7.8, 1, 0, [[14.4, 17.5]], 0, ''], [14, '1+1', 75, 's', 11.2, 18, 8.5, 1, 0, [[14.9, 17.9]], 0, ''], [15, '1+1', 75, 'g', 11.2, 18, 7.9, 1, 0, [[14.8, 17.9]], 0, '']];
export const BAL = 1.35, IN = 29.2, GZ = 19.5; // inner wing wall, garden wall of the bar
export const OUT = [[0, 0], [18, 0], [18, -.6], [31, -.6], [31, 0], [48, 0], [48, 17.7], [48.6, 17.7], [48.6, 30.1], [48, 30.1], [48, FD], [IN, FD], [IN, GZ], [0, GZ]];
const DIR = { s: [[1, 0], [0, 1]], g: [[1, 0], [0, -1]], o: [[0, 1], [-1, 0]], i: [[0, 1], [1, 0]] }, ORG = { s: [0, 0], g: [0, GZ], o: [FW, 0], i: [IN, 0] };
function build(mir) {
  const X = x => (mir ? 24 - x : x - 24), Z = z => z - 24, P = (x, z) => [q(X(x)), q(Z(z))];
  const rect = (x0, z0, x1, z1) => { const a = P(x0, z0), b = P(x1, z1); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]; };
  const code = (dx, dz) => dx * (mir ? -1 : 1) > .5 ? 0 : dx * (mir ? -1 : 1) < -.5 ? 2 : dz > 0 ? 1 : 3;
  const us = UN.map(([n, t, a, side, u0, u1, D0, nb, lo, bal, off, sg]) => {
    const [U, V] = DIR[side], O = ORG[side], D = D0 + off, W = u1 - u0, T = (s, v) => { const u = lo ? u0 + s : u1 - s, k = v - off; return [O[0] + U[0] * u + V[0] * k, O[1] + U[1] * u + V[1] * k]; };
    const w = [], g = [], r = [], f = [], s = [], fl = [], wl = (a, b, c, d) => w.push(rect(...T(a, b), ...T(c, d))), gl = (a, b, c, d) => { const p = P(...T(a, b)), e = P(...T(c, d)); g.push([Math.min(p[0], e[0]), Math.min(p[1], e[1]), Math.max(p[0], e[0]), Math.max(p[1], e[1])]); };
    const S = lo ? 1 : -1, face = k => { const d = { in: V, out: [-V[0], -V[1]], up: [U[0] * S, U[1] * S], dn: [-U[0] * S, -U[1] * S] }[k]; return code(...d); }, put = (k, a, b, d, ...x) => { const p = P(...T(a, b)); f.push([k, p[0], p[1], ...(d ? [face(d)] : x)]); }, boxf = (k, a, b, ds, dv) => { const p = P(...T(a, b)), along = U[0] != 0; f.push([k, p[0], p[1], (along ? ds : dv) * PX, (along ? dv : ds) * PX]); }, spot = (k, a, b) => s.push([k, ...P(...T(a, b))]), room = (k, a, b, c, d) => fl.push([k, ...rect(...T(a, b), ...T(c, d))]);
    const Lw = nb == 1 ? W * .535 : nb == 2 ? Math.max(3.7, W * .385) : W * .34, R = W - Lw, bk = D * .3, hl = D * .15, Bd = D - bk - hl, mw = nb == 1 ? R : nb == 2 ? R * .54 : R * .38, ow = nb > 1 ? (R - mw) / (nb - 1) : 0, sB = bal.map(b => (lo ? [b[0] - u0, b[1] - u0] : [u1 - b[1], u1 - b[0]])).sort((a, b) => a[0] - b[0]);
    // facade: glass in every room, wall between
    const cuts = [[0, Lw]]; for (let k = 0; k < nb - 1; k++) cuts.push([Lw + ow * k, Lw + ow * (k + 1)]); cuts.push([W - mw, W]); let at = 0;
    cuts.forEach(([a, b], k) => { let A = a + .4, B = b - .4; if (!k) { A = Math.max(.3, sB[0][0] + .15); B = Math.min(Lw - .2, sB[0][1] - .1); } else if (k == cuts.length - 1 && sB[1]) { A = Math.max(A, sB[1][0] + .1); } wl(at, 0, A, .2); gl(A, .1, B, .1); at = B; }); wl(at, 0, W, .2);
    // sides and the corridor wall with the entrance
    const side1 = (x, on, len) => { const a = x ? W - .1 : 0, b = x ? W : .1; if (on) { const A = .8, B = len - .5; wl(a, 0, b, A); gl((a + b) / 2, A, (a + b) / 2, B); wl(a, B, b, D); } else wl(a, 0, b, D); };
    side1(0, sg == 'lo' && !!lo || sg == 'hi' && !lo, D * .5); side1(1, sg == 'hi' && !!lo || sg == 'lo' && !lo, Bd);
    const own = n == 6, s1 = Lw + ow, sN = n == 6 ? W - 3.14 : s1 - .22, sE = sN + 1.5, dx = n == 6 ? (sN + sE) / 2 : (s1 + sE) / 2 - .1, thin = W - sE < 1.95, wx = Math.min(1.6, (sN - Lw) * .56), leaf = (a, b, c, d) => { const p = P(...T(a, b)), e = P(...T(c, d)); f.push(['leaf', p[0], p[1], Math.atan2(e[1] - p[1], e[0] - p[0])]); };
    const dr = own ? dx : Lw - .75; wl(0, D - .14, dr - .47, D); wl(dr + .47, D - .14, W, D); put('door', dr, D - .07, 'out');
    // partitions
    const dw = .45, gap = (v, a, b, c) => { wl(a, v - .06, c - dw, v + .06); wl(c + dw, v - .06, b, v + .06); }; wl(Lw - .06, 0, Lw + .06, Bd); wl(Lw - .06, D - bk, Lw + .06, D);
    cuts.slice(1).forEach(([a, b], k) => { const last = k == nb - 1; if (k) wl(a - .06, 0, a + .06, Bd); if (own) { if (!last) { gap(Bd, a, b, a + .6); leaf(a + .16, Bd, a + .3, Bd - .84); } } else gap(Bd, a, b, last && nb > 1 ? a + .62 : b - .62); spot(last ? 'M' : k ? 'C' : 'B', (a + b) / 2 + (last ? -.3 : .3), Bd - .75); room('w', a, 0, b, Bd);
      const hd = sg == 'hi' && last || nb == 1 ? 0 : 1, wd = b - a;
      if (last) { const sx = hd ? b - 1.17 : a + 1.17; put('bed2', sx, Bd * .42, hd ? 'dn' : 'up'); boxf('ward', hd ? a + .36 : b - .36, Bd * .3, .55, Math.min(1.7, Bd * .4)); } else if (own) { put('bed1', b - .74, Bd - 1.2, 'out'); put('desk', a + .8, .72, 'in'); boxf('ward', a + .34, Bd * .5, .52, 1.3); } else { put('bed1', a + .72, Bd - 1.2, 'out'); put('desk', b - .72, .62 + .1, 'in'); boxf('ward', b - .34, Bd * .52, .52, 1.3); } });
    const nw = own ? 0 : nb == 1 ? 1 : 2; if (!own) room('t', Lw, D - bk, W, D); else { const v = D - bk, side = (s, a, b, c) => { wl(s - .06, a, s + .06, c - dw); wl(s - .06, c + dw, s + .06, b); };
      room('t', Lw, v, sN, D); room('w', sN, v, sE, D); room('t', sE, v, W, D);
      wl(Lw, v - .06, sN + .06, v + .06); side(sN, v, D, v + bk * .5); leaf(sN, v + bk * .5 + .42, sN - .84, v + bk * .5 + .36); // the first bath opens to the entrance
      gap(Bd, s1, sE + .06, dx); leaf(dx - .42, Bd, dx - .3, Bd - .84); // straight ahead of the entrance: the door of the suite
      wl(sE - .06, Bd, sE + .06, D); gap(v, sE, W, W - .75); leaf(W - .33, v, W - .27, v + .84); // its own bath, narrower
      put('basin', Lw + .66, D - .42, 'out'); put('wc', Lw + wx, D - .42, 'out'); put('shower', Lw + .6, v + .6, 'out'); put('basin', sE + .66, D - .42, 'out'); if (thin) { put('wc', sE + .4, v + .75, 'up'); put('shower', W - .4, D - .5, 'out'); } else { put('wc', sE + 1.6, D - .42, 'out'); put('shower', sE + .55, v + .6, 'out'); } }
    for (let k = 0; k < nw; k++) { const a = Lw + R * k / nw, b = Lw + R * (k + 1) / nw; if (k) wl(a - .06, D - bk, a + .06, D); gap(D - bk, a, b, (a + b) / 2); put('basin', a + .65, D - .42, 'out'); put('wc', a + (b - a) * .56, D - .42, 'out'); put('shower', b - .5, D - .6, 'out'); }
    // living room, dining place, kitchen on the corridor wall
    room('w', 0, 0, Lw, D); room('w', Lw, Bd, W, D - bk); spot('L', Lw * .52, Bd * .78); spot('K', Lw * .84, D - bk + .35); const sv = Math.min(2.1, Bd * .46); put('tv', Lw - .3, sv, 'dn'); put(Lw > 3.6 ? 'sofa3' : 'sofa2', .62, sv, 'up'); put('rtable', Lw * .5, sv, 'in'); put('plant', .4, .5, 'in'); put('din6', Lw * .47, D - bk - .35, '', U[0] ? 1 : 0);
    if (own) { boxf('hob', (.82 + Lw - .08) / 2, D - .45, Lw - .9, .6); boxf('sink', Lw - .38, D - bk + .9, .6, 1.68); put('fridge', .46, D - .47, 'out'); } else { const kc = Lw - 1.4; boxf('hob', .12 + kc * .25, D - .44, kc * .5, .6); boxf('sink', .12 + kc * .75, D - .44, kc * .5, .6); put('fridge', .4, D - bk - .05 + .55, 'up'); }
    // balconies
    const pg = [[0, D]]; let ptx = [[0, 0]]; sB.forEach(([a, b], k) => { ptx.push([a, 0], [a, -BAL], [b, -BAL], [b, 0]); r.push([[a, 0], [a, -BAL + .06], [b, -BAL + .06], [b, 0]].map(c => P(...T(...c)))); room('b', a, -BAL, b, 0); if (!k) spot('T', (a + b) / 2, -.6); put('ochair', a + .55, -.62, 'in'); if (b - a > 2.6) put('ochair', b - .55, -.62, 'in'); });
    pg.push(...ptx, [W, 0], [W, D]); const pp = pg.map(c => P(...T(...c))).filter((c, i, A) => { const d = A[(i + A.length - 1) % A.length]; return Math.hypot(c[0] - d[0], c[1] - d[1]) > 1; });
    return { t, n, a, p: pp, w, g, r, f, s, fl };
  });
  // corridor, lifts and stairs
  const w = [rect(30.4, 11.6, 36.8, 11.75), rect(30.4, 20.95, 36.8, 21.1), rect(30.4, 11.6, 30.55, 21.1), rect(IN, GZ, IN + .15, 21.1), rect(36.65, 11.6, 36.8, 13), rect(36.65, 14.2, 36.8, 15.2), rect(36.65, 16.4, 36.8, 17.4), rect(36.65, 18.6, 36.8, 21.1), rect(30.4, 14.05, 36.8, 14.2), rect(30.4, 16.4, 36.8, 16.55), rect(0, 8.5, .1, 9.1), rect(0, 11, .1, 11.6), rect(36.8, FD - .1, 37.4, FD), rect(39.6, FD - .1, 40.2, FD)];
  return { o: OUT.map(a => P(...a)), w, u: us };
}
const B = build(0); export const PL = { tA: build(1), tB: B, tC: B };
