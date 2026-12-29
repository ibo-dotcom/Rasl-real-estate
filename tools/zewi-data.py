#!/usr/bin/env python3
"""Rewrite rasl/zewi-data.json, the base of the Erbil land map (rasl/zewi.html).

usage: python3 -I tools/zewi-data.py            read both sources from the internet
       python3 -I tools/zewi-data.py ZONES ROADS   read saved answers instead
Sources: proposed land use of Erbil (public ArcGIS layer), roads and neighbourhoods (OpenStreetMap, ODbL).
A source that fails or comes back much smaller than expected keeps its saved part. The projects are not
here: the page reads naxsha-projects.json itself.
"""
import json, math, pathlib, sys, urllib.parse, urllib.request
OUT = pathlib.Path(__file__).resolve().parent.parent / 'rasl' / 'zewi-data.json'
ZONES = 'https://services5.arcgis.com/GD6hGjAKyVysp5tr/arcgis/rest/services/_Erbil_MP__Proposed_Landuse_Map_WFL1/FeatureServer/0/query?where=1%3D1&outFields=FID,Landuse&outSR=4326&geometryPrecision=5&maxAllowableOffset=0.0001&f=geojson'
BOX = '(36.0,43.75,36.42,44.3)'
QUERY = '[out:json][timeout:90];(node["place"~"^(city|town|village|suburb|neighbourhood|quarter)$"]%s;way["highway"~"^(motorway|trunk|primary)$"]%s;);out geom;' % (BOX, BOX)
LEVEL = {'city': 3, 'town': 2, 'suburb': 1, 'quarter': 1, 'neighbourhood': 1, 'village': 0}
K = math.cos(math.radians(36.2))

def get(url, data=None):
    r = urllib.request.Request(url, data, {'User-Agent': 'rasl-real-estate-map/1.0 (github.com/ibo-dotcom/rasl-real-estate)'})
    with urllib.request.urlopen(r, timeout=120) as f: return json.load(f)

def km2(rings):
    def a(r): return abs(sum((x1 * y2 - x2 * y1) * K for (x1, y1), (x2, y2) in zip(r, r[1:] + r[:1]))) / 2 * 111.32 ** 2
    return a(rings[0]) - sum(map(a, rings[1:]))

def zones(d):
    out = []
    for f in d['features']:
        g, name = f['geometry'], (f['properties']['Landuse'] or '').strip()
        if name == 'Security' or not g: continue
        ps = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        out.append([f['properties']['FID'], name, round(sum(map(km2, ps)), 2), ps])
    return out

def thin(p, t=.00008):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]; n = math.hypot(x2 - x1, y2 - y1)
    d = [abs((x2 - x1) * (y1 - y) - (x1 - x) * (y2 - y1)) / n if n > 1e-8 else math.hypot(x - x1, y - y1) for x, y in p[1:-1]]
    m = max(d)
    if m < t: return [p[0], p[-1]]
    i = d.index(m) + 1
    return thin(p[:i + 1], t)[:-1] + thin(p[i:], t)

def roads(d):
    R, P = [], []
    for x in sorted(d['elements'], key=lambda e: (e['type'], e['id'])):
        t = x.get('tags', {})
        if x['type'] == 'way':
            R.append([2 if t['highway'] == 'primary' else 3, [[round(a, 5), round(b, 5)] for a, b in thin([(q['lon'], q['lat']) for q in x['geometry']])]])
        else:
            ku = t.get('name:ckb') or t.get('name') or t.get('name:ku') or t.get('name:en') or t.get('name:ar')
            if ku: P.append([ku, t.get('name:en', ''), t.get('name:ar', ''), LEVEL[t['place']], round(x['lon'], 5), round(x['lat'], 5)])
    return R, P

def main():
    old = json.loads(OUT.read_text('utf-8')) if OUT.exists() else {}
    new = {k: old.get(k, []) for k in 'ZRP'}
    a = sys.argv[1:]
    load = lambda i, *net: json.loads(pathlib.Path(a[i]).read_text('utf-8')) if len(a) == 2 else get(*net)
    try:
        z = zones(load(0, ZONES))
        if len(z) >= 100: new['Z'] = z
        else: print('zones: too few, kept the saved ones')
    except Exception as e: print('zones kept:', e)
    try:
        R, P = roads(load(1, 'https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': QUERY}).encode()))
        if len(R) >= 800 and len(P) >= 300: new['R'], new['P'] = R, P
        else: print('roads and places: too few, kept the saved ones')
    except Exception as e: print('roads and places kept:', e)
    if not all(new.values()): sys.exit('nothing to write')
    if new == old: print('same'); return
    OUT.write_text('{' + ',\n'.join('"%s":[\n%s\n]' % (k, ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in v)) for k, v in new.items()) + '}\n', 'utf-8')
    print('changed', {k: len(v) for k, v in new.items()})
main()
