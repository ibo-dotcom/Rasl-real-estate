#!/usr/bin/env python3
"""Rewrite rasl/naxsha-projects.json from a dump of the CRM's `projects` collection.

usage: python3 -I tools/naxsha-projects.py DUMP_FILE
DUMP_FILE: JSON object {id: data}, or a list / JSON lines of {"id":..., "data":{...}}.
Only the public fields below are ever written. Exits 0 and prints "changed" or "same".
"""
import json, re, sys, pathlib
OUT = pathlib.Path(__file__).resolve().parent.parent / 'rasl' / 'naxsha-projects.json'
TEXT = {'k': 120, 'e': 120, 'dev': 120, 'area': 40, 'note': 400}

def docs(text):
    rows, empty = None, re.search(r'"docs"\s*:\s*\[\s*\]|"count"\s*:\s*0\b', text)
    try:
        d = json.loads(text); rows = d.get('docs') if isinstance(d, dict) and 'docs' in d else [d] if isinstance(d, dict) and 'data' in d else d
        if isinstance(rows, dict): rows = [{'id': k, 'data': v} for k, v in rows.items()]
    except ValueError:
        rows = [json.loads(l) for l in map(str.strip, text.splitlines()) if l.startswith('{') and l.endswith('}') and '"id"' in l and '"data"' in l]
    rows = [r for r in rows or [] if isinstance(r, dict) and 'id' in r and isinstance(r.get('data'), dict)]
    if not rows and not empty: sys.exit('no projects found in the dump and it does not say that there are none: nothing written')
    return {r['id']: r['data'] for r in rows}

def clean(d):
    o = {}
    for f, n in TEXT.items():
        if isinstance(d.get(f), str) and d[f].strip(): o[f] = d[f].strip()[:n]
    if d.get('t') in ('t', 'a', 'v'): o['t'] = d['t']
    if d.get('s') in ('r', 'c'): o['s'] = d['s']
    if isinstance(d.get('price'), (int, float)) and d['price'] > 0: o['price'] = d['price']
    la, lo = d.get('la'), d.get('lo')
    if isinstance(la, (int, float)) and isinstance(lo, (int, float)) and 28.9 < la < 37.6 and 38.6 < lo < 48.9: o['la'], o['lo'] = la, lo
    if isinstance(d.get('u'), str) and re.match(r'https://\S+$', d['u']): o['u'] = d['u'][:400]
    if d.get('hide') is True: o['hide'] = True
    return o

new = {i: clean(d) for i, d in sorted(docs(pathlib.Path(sys.argv[1]).read_text('utf-8')).items()) if re.fullmatch(r'[\w\-]{1,80}', i)}
old = json.loads(OUT.read_text('utf-8')) if OUT.exists() else None
if new == old: print('same')
else:
    OUT.write_text(json.dumps(new, ensure_ascii=False, indent=1) + '\n', 'utf-8'); print('changed', len(new), 'projects')
