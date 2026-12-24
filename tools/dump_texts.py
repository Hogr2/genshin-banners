"""يسحب كل النصوص الإنجليزية (تأثيرات الأسلحة، بونصات الآرتيفاكت، الكونستليشن) من Project Amber
ويحفظها في data/game-en.json عشان تنترجم. يشتغل من GitHub Actions (تبويب Actions ← "سحب نصوص اللعبة")."""
import json, os, re, time, urllib.request
API = 'https://gi.yatta.moe/api/v2/en'
UA = {'User-Agent': 'genshin-banners text dump (github.com/Hogr2/genshin-banners)'}
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'game-en.json')

def get(path):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + path, headers=UA), timeout=60) as r:
                return json.loads(r.read())['data']
        except Exception as e:
            if i == 3: raise
            time.sleep(2 + i * 3)

def clean(t):
    t = str(t or '').replace('\\n', '\n')
    t = re.sub(r'</?[a-z][^>]*>', '', t, flags=re.I)
    t = re.sub(r'\{LINK#[^}]*\}|\{/LINK\}', '', t)
    t = re.sub(r'\{[A-Z_]+#([^}]*)\}', r'\1', t)
    return re.sub(r'[ \t]+', ' ', t).strip()

def vals(d):
    items = d.get('items', d) if isinstance(d, dict) else d
    return list(items.values()) if isinstance(items, dict) else items

def ordered(x):
    if isinstance(x, list): return x
    return [x[k] for k in sorted(x, key=lambda k: (len(str(k)), str(k)))]

old = {}
if os.path.exists(OUT):
    try: old = json.load(open(OUT, encoding='utf-8'))
    except Exception: pass
out = {'weapons': old.get('weapons', {}), 'artifacts': old.get('artifacts', {}), 'cons': old.get('cons', {})}

for w in vals(get('/weapon')):
    wid = str(w['id'])
    if (w.get('rank') or 0) < 3 or wid in out['weapons']: continue
    try:
        d = get(f'/weapon/{wid}'); aff = list((d.get('affix') or {}).values())
        if not aff: continue
        up = ordered(aff[0].get('upgrade') or {})
        out['weapons'][wid] = {'name': d.get('name'), 'passive': aff[0].get('name', ''), 'text': clean(up[0] if up else '')}
        time.sleep(.15)
    except Exception as e: print('weapon', wid, e)

for a in vals(get('/reliquary')):
    aid = str(a['id'])
    if aid in out['artifacts']: continue
    try:
        d = get(f'/reliquary/{aid}')
        out['artifacts'][aid] = {'name': d.get('name'), 'bonus': [clean(x) for x in ordered(d.get('affixList') or {})]}
        time.sleep(.15)
    except Exception as e: print('artifact', aid, e)

for c in vals(get('/avatar')):
    cid = str(c['id'])
    if c.get('beta') or (cid in out['cons'] and 'tal' in out['cons'][cid]): continue
    try:
        d = get(f'/avatar/{cid}'); cs = ordered(d.get('constellation') or {})[:6]
        t = d.get('talent') or {}; burst = next((k for k in t if (t[k] or {}).get('type') == 1), '3')
        tal = {'normal': (t.get('0') or {}).get('name', ''), 'skill': (t.get('1') or {}).get('name', ''), 'burst': (t.get(burst) or {}).get('name', '')}
        if cs: out['cons'][cid] = {'name': d.get('name'), 'tal': tal, 'c': [{'name': x.get('name', ''), 'text': clean(x.get('description'))} for x in cs]}
        time.sleep(.15)
    except Exception as e: print('avatar', cid, e)

json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out['weapons']), 'weapons,', len(out['artifacts']), 'artifacts,', len(out['cons']), 'characters')
