#!/usr/bin/env python3
"""Stamp every story photo link with a short fingerprint of the file (?v=abc123),
so phones fetch a photo again whenever it changes. Run after adding or editing story photos:
    python3 tools/stamp-story.py"""
import hashlib, json, os, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
p = os.path.join(root, 'story', 'story.json')
d = json.load(open(p, encoding='utf-8'))
def stamp(u):
    if not u: return u
    path = re.sub(r'\?.*$', '', u)
    f = os.path.join(root, path)
    if not os.path.isfile(f): return path
    return path + '?v=' + hashlib.sha1(open(f, 'rb').read()).hexdigest()[:8]
n = 0
for ch in d['chapters']:
    for ph in ch.get('photos', []):
        for k in ('src', 'thumb', 'video'):
            if ph.get(k): ph[k] = stamp(ph[k]); n += 1
json.dump(d, open(p, 'w', encoding='utf-8'), indent=2, ensure_ascii=False); open(p, 'a').write('\n')
print(f'stamped {n} links')
