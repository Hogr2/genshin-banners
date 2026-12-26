"""يسحب سكنات الشخصيات (الأزياء) من Project Amber ويتأكد من روابط صورها الكبيرة،
ويحفظها في data/costumes.json. يشتغل من GitHub Actions (تبويب Actions ← "سحب السكنات")."""
import json, os, re, time, urllib.request
API = 'https://gi.yatta.moe/api/v2/en'; UI = 'https://gi.yatta.moe/assets/UI'
UA = {'User-Agent': 'genshin-banners costume dump (github.com/Hogr2/genshin-banners)'}
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'costumes.json')

def get(path):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(API + path, headers=UA), timeout=60) as r:
                return json.loads(r.read())['data']
        except Exception:
            if i == 3: raise
            time.sleep(2 + i * 3)

def ok(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
            return r.status == 200 and int(r.headers.get('Content-Length') or 1) > 0
    except Exception:
        return False

def costumes(o, out):
    """أي قاموس فيه أيقونة سكن (UI_AvatarIcon_...Costume...)"""
    if isinstance(o, dict):
        ic = str(o.get('icon') or '')
        if ic.startswith('UI_AvatarIcon_') and 'Costume' in ic: out.append(o)
        for v in o.values(): costumes(v, out)
    elif isinstance(o, list):
        for v in o: costumes(v, out)

avs = get('/avatar'); items = avs.get('items', avs)
res, shown = {}, False
for aid, a in items.items():
    try: d = get(f'/avatar/{aid}')
    except Exception as e: print('skip', aid, e); continue
    found = []; costumes(d, found)
    seen = set(); lst = []
    for c in found:
        x = c['icon'].replace('UI_AvatarIcon_', '')
        if x in seen: continue
        seen.add(x)
        if not shown: print('SAMPLE', json.dumps(c, ensure_ascii=False)[:600]); shown = True
        cand = [f'{UI}/UI_Gacha_AvatarImg_{x}.png', f'{UI}/UI_Costume_{x}.png', f'{UI}/UI_AvatarImg_{x}.png', f'{UI}/costume/UI_Costume_{x}.png']
        hit = [u for u in cand if ok(u)]
        print(a.get('name'), '|', c.get('name'), '|', x, '->', [h.rsplit('/', 1)[1] for h in hit])
        lst.append({'id': c.get('id'), 'name': c.get('name'), 'icon': c['icon'], 'splash': hit[0] if hit else None, 'all': hit})
    if lst: res[str(aid)] = {'name': a.get('name'), 'items': lst}
json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('characters with costumes:', len(res), 'costumes:', sum(len(v['items']) for v in res.values()))
