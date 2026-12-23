#!/usr/bin/env python3
"""Furnished storeys of Lavender for the world map, made from the catalogue floor plans in rasl/lv.
Writes rasl/m3d/p-lav-{a,b,c}.gz and Lavender's prices, areas and plan names in rasl/m3d/floors.json.
Run from the top of the repository: python3 tools/lavender-floors.py   (needs numpy and pillow)"""
import gzip, io, json, math, struct
import numpy as np
from PIL import Image

PRICE, DOWN, MONTHS, REST = 680, .15, 60, .45
AREA = {'A': {'D': 88, 'E': 129, 'I': 132}, 'B': {'D': 99, 'G': 139, 'I': 143}}   # price list where it differs from the catalogue
BEDS = {'B': {'G': '2+1', 'I': '2+1'}}
UMAP = {'A': dict(A='AA', B='AB', C='AC', D='AC', E='AH', F='AG', G='AG', H='AH', I='AH', J='AJ'),
        'B': dict(A='BA', B='BA', C='BA', D='BA', E='BE', F='BF', H='BH'),
        'C': dict(A='CA', B='CI', C='CG', D='CG', E='CF', F='CF', G='CG', H='CH', I='CI', J='CJ', K='CK')}
SLAB, WALL, FLOOR = (196, 188, 174), (240, 235, 226), (222, 212, 196)
PXM, WH = 38, 2.6
plans = {p['id']: p for p in json.loads(open('rasl/lv/plans.js', encoding='utf8').read().split('=', 1)[1].strip().rstrip(';'))}
floors = json.load(open('rasl/m3d/floors.json', encoding='utf8'))
lav = floors['lavender']


def atlas(ids):
    ims = {}
    for i in ids:
        p = plans[i]; im = Image.open(f'rasl/lv/t/{i}.jpg').convert('RGB'); mk = Image.open(f'rasl/lv/t/{i}_m.png').convert('L').resize(im.size)
        im = Image.composite(im, Image.new('RGB', im.size, SLAB), mk.point(lambda v: 255 if v > 127 else 0))
        ims[i] = im.resize((round(p['w'] * p['mpp'] * PXM), round(p['h'] * p['mpp'] * PXM)), Image.LANCZOS)
    W, x, y, row, pos = 1024, 0, 0, 0, {}
    for i in sorted(ims, key=lambda i: -ims[i].size[1]):
        w, h = ims[i].size
        if x + w > W: x, y, row = 0, y + row + 4, 0
        pos[i] = (x, y, w, h); x += w + 4; row = max(row, h)
    H = 1 << math.ceil(math.log2(y + row)); A = Image.new('RGB', (W, H), SLAB)
    for i, (x, y, w, h) in pos.items(): A.paste(ims[i], (x, y))
    b = io.BytesIO(); A.save(b, 'JPEG', quality=84); return A, b.getvalue(), pos


class Mesh:
    def __init__(s): s.v = []; s.i = {0: [], -1: []}
    def quad(s, k, P, n, col, uv=((0, 0),) * 4):
        a, b, c = (np.array(P[j], float) for j in range(3))
        if np.dot(np.cross(b - a, c - a), n) < 0: P, uv = P[::-1], uv[::-1]
        o = len(s.v); s.v += [(*p, *n, *col, *t) for p, t in zip(P, uv)]; s.i[k] += [o, o + 1, o + 2, o, o + 2, o + 3]
    def box(s, x0, y0, z0, x1, y1, z1, col, T, top=None):
        """top: function giving the texture position of a corner, for furniture seen from above"""
        sh = tuple(int(c * .9) for c in col)
        for (a, b, n) in (((x0, z0), (x1, z0), (0, 0, -1)), ((x1, z0), (x1, z1), (1, 0, 0)), ((x1, z1), (x0, z1), (0, 0, 1)), ((x0, z1), (x0, z0), (-1, 0, 0))):
            s.quad(-1, [T(a[0], y0, a[1]), T(b[0], y0, b[1]), T(b[0], y1, b[1]), T(a[0], y1, a[1])], T.n(*n), sh)
        c = [(x0, z0), (x1, z0), (x1, z1), (x0, z1)]; P = [T(x, y1, z) for x, z in c]
        s.quad(0 if top else -1, P, (0, 1, 0), (255, 255, 255) if top else col, tuple(top(x, z) for x, z in c) if top else ((0, 0),) * 4)
    def write(s, f, jpg):
        R = max(max(abs(c) for c in v[:3]) for v in s.v) * 1.0001; g, idx = [], []
        for k in (0, -1):
            if s.i[k]: g.append({'k': k, 'i': len(idx), 'n': len(s.i[k])}); idx += s.i[k]
        a = np.zeros(len(s.v), np.dtype([('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('u', '<f2', 2)])); v = np.array(s.v, float)
        a['p'][:, :3] = np.round(v[:, :3] / R * 32767); a['n'][:, :3] = np.round(v[:, 3:6] * 127); a['c'][:, :3] = v[:, 6:9]; a['c'][:, 3] = 255; a['u'] = v[:, 9:11]
        stride = a.tobytes(); raw = np.zeros((len(s.v), 20), 'u1'); raw[:] = np.frombuffer(stride, 'u1').reshape(len(s.v), 20)
        h = json.dumps({'R': R, 'nv': len(s.v), 'ni': len(idx), 'g': g, 't': [[0, len(jpg)]]}).encode(); h += b' ' * (-len(h) % 4)
        with open(f, 'wb') as o: o.write(gzip.compress(b'RM3D' + struct.pack('<I', len(h)) + h + raw.tobytes() + np.array(idx, '<u4').tobytes() + jpg, 9, mtime=0))
        return len(s.v)


def place(p, b, fw, ends):
    """turn the plan so that its windows look out of the tower, then fit it against the outer wall"""
    m, g = p['mpp'], [0., 0.]
    for x, y, w, h in p['glass']:
        l = max(w, h); g[0] += (x + w / 2 - p['w'] / 2) * l; g[1] += (y + h / 2 - p['h'] / 2) * l
    l = math.hypot(*g); g = (g[0] / l, g[1] / l); want = (fw[0] + .7 * ends[0], fw[1] + .7 * ends[1])
    rot = max(range(4), key=lambda r: sum(a * c for a, c in zip(turn(g, r), want)))
    W, D = p['w'] * m, p['h'] * m
    if rot % 2: W, D = D, W
    bw, bd = b[2][0] - b[0][0], b[2][1] - b[0][1]; k = [bw / W, bd / D]
    if not ends[0] and fw[1] or ends[0]: k[0] = min(k[0], 1.12)
    j = 1 if fw[1] else 0                                     # depth: from the outer wall inwards
    k[j] = min(k[j], max(1., k[1 - j]) * 1.15); k[1 - j] = min(k[1 - j], k[j] * 1.2)
    out = [fw[i] or ends[i] for i in (0, 1)]; c = []
    for i, (s, L) in enumerate(((k[0] * W, bw), (k[1] * D, bd))): c.append((b[0][i] + b[2][i]) / 2 + out[i] * (L - s) / 2)
    return rot, k, c


def turn(v, r):
    x, z = v
    for _ in range(r): x, z = -z, x
    return x, z


for t in lav['T']:
    k = t['i']; units = lav['S'][k]; w, d = t['w'][0] - 1.2, t['w'][1] - 1.2; ms = Mesh()
    I = lambda x, y, z: (x, y, z); I.n = lambda x, y, z: (x, y, z)
    ms.box(-w, -.3, -d, w, 0, d, SLAB, I)
    A, jpg, pos = atlas({UMAP[k][u['n']] for u in units if u['n'] in UMAP[k]})
    ex = max(p[0] for u in units for p in u['b']), max(p[1] for u in units for p in u['b'])
    for u in units:
        n, b = u['n'], u['b']; p = plans.get(UMAP[k].get(n))
        u['a'] = AREA.get(k, {}).get(n) or p['gross']; u['r'] = p['beds'] if p else BEDS[k][n]
        u['p'] = u['a'] * PRICE; u['d'] = round(u['p'] * DOWN); u['m'] = int(u['p'] * REST / MONTHS)
        if not p:                                            # not in the catalogue: an empty flat, nothing invented
            x0, z0, x1, z1 = *b[0], *b[2]; ms.box(x0, 0, z0, x1, .02, z1, FLOOR, I)
            for q in ((x0, z0, x1, z0 + .2), (x0, z1 - .2, x1, z1), (x0, z0, x0 + .2, z1), (x1 - .2, z0, x1, z1)): ms.box(q[0], 0, q[1], q[2], WH, q[3], WALL, I)
            continue
        cx, cz = (b[0][0] + b[2][0]) / 2, (b[0][1] + b[2][1]) / 2; long = w > d
        side = lambda i: -1 if abs(b[0][i] + ex[i]) < .3 else 1 if abs(b[2][i] - ex[i]) < .3 else 0
        fw = (0, math.copysign(1, cz)) if long else (math.copysign(1, cx), 0); ends = (side(0), 0) if long else (0, side(1))
        rot, s, c = place(p, b, fw, ends); m = p['mpp']; ax, ay, aw, ah = pos[p['id']]
        def T(x, y, z, rot=rot, s=s, c=c, p=p, m=m):
            q = turn(((x - p['w'] / 2) * m, (z - p['h'] / 2) * m), rot); return (c[0] + q[0] * s[0], y, c[1] + q[1] * s[1])
        def N(x, y, z, rot=rot): q = turn((x, z), rot); return (q[0], y, q[1])
        T.n = N
        uv = lambda x, z: ((ax + .5 + x / p['w'] * (aw - 1)) / A.size[0], 1 - (ay + .5 + z / p['h'] * (ah - 1)) / A.size[1])
        c4 = [(0, 0), (p['w'], 0), (p['w'], p['h']), (0, p['h'])]
        ms.quad(0, [T(x, .03, z) for x, z in c4], (0, 1, 0), (255,) * 3, tuple(uv(*q) for q in c4))
        for x, z, a, h in p['walls']:
            if a * h * m * m >= .012: ms.box(x, 0, z, x + a, WH, z + h, WALL, T)
        for x, z, a, h in p['glass']: ms.box(x, 0, z, x + a, 1.0, z + h, (150, 180, 196), T)
        for x, z, a, h, L in p['furn']:
            S, mn, mx = a * h * m * m, min(a, h) * m, max(a, h) * m
            if S < .05: continue
            H = .5 if S > 1.6 and mn > 1.1 else .88 if mx / max(mn, .05) > 2.6 and mx > 1.1 else .46
            px = A.crop((int(ax + x / p['w'] * aw), int(ay + z / p['h'] * ah), int(ax + (x + a) / p['w'] * aw) + 1, int(ay + (z + h) / p['h'] * ah) + 1)).resize((1, 1), Image.BOX).getpixel((0, 0))
            ms.box(x, 0, z, x + a, H, z + h, px, T, uv)
        print(k, n, p['id'], 'turn', rot * 90, 'scale %.2f %.2f' % tuple(s), u['a'], u['p'])
    t['pl'] = [[t['f'][0], t['f'][1], 'lav-' + k.lower()]]
    print(k, 'points', ms.write(f'rasl/m3d/p-lav-{k.lower()}.gz', jpg), 'atlas', A.size, len(jpg))
json.dump(floors, open('rasl/m3d/floors.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
