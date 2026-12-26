"""مرة وحدة: يبدّل صورة الشخصية الكبيرة (1280) في البنرات المشتركة بنفس الصورة بحجمها الأصلي (2048).
ما يغير أي شي ثاني في البنر: بس رابط صورة الشخصية. والتكبير والمكان يبقون نفسهم لأنهم نسبة لحجم الصورة.
قبل ما يبدّل، يصغّر الصورة الجديدة ويقارنها بالقديمة، وإذا مو نفس الصورة (مرفوعة باليد، خلفية مشالة، سكن ثاني) يتركها."""
import json, os, re, io, glob, time, hashlib, base64, urllib.request
from PIL import Image, ImageChops, ImageStat
API = 'https://gi.yatta.moe/api/v2/en'; UI = 'https://gi.yatta.moe/assets/UI'
UA = {'User-Agent': 'genshin-banners splash upgrade (github.com/Hogr2/genshin-banners)'}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def fetch(url, js=False):
    for i in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                b = r.read(); return json.loads(b)['data'] if js else b
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            time.sleep(2 + i * 3)
        except Exception:
            if i == 3: return None
            time.sleep(2 + i * 3)

def load(src):
    if src.startswith('data:'): return Image.open(io.BytesIO(base64.b64decode(src.split(',', 1)[1])))
    p = os.path.join(ROOT, src)
    return Image.open(p) if os.path.exists(p) else None

avs = fetch(API + '/avatar', True); avs = avs.get('items', avs)
byname = {}
for aid, a in avs.items(): byname.setdefault(str(a.get('name', '')).lower(), []).append((aid, a.get('icon', '')))
cos = json.load(open(os.path.join(ROOT, 'data', 'costumes.json'), encoding='utf-8'))
cache = {}
def big(url):
    if url not in cache:
        b = fetch(url); cache[url] = Image.open(io.BytesIO(b)).convert('RGBA') if b else None
    return cache[url]

def diff(old, new):
    small = new.resize(old.size, Image.LANCZOS)
    o, n = old.convert('RGBA'), small
    mask = o.getchannel('A').point(lambda v: 255 if v > 16 else 0)
    rgb = ImageStat.Stat(ImageChops.difference(o.convert('RGB'), n.convert('RGB')), mask).mean
    a = ImageStat.Stat(ImageChops.difference(o.getchannel('A'), n.getchannel('A'))).mean[0]
    return sum(rgb) / 3, a

done = skipped = 0
for f in sorted(glob.glob(os.path.join(ROOT, 'banners', '*.json'))):
    if f.endswith(('index.json', 'log.json')): continue
    raw = open(f, encoding='utf-8').read(); d = json.loads(raw)
    src = ((d.get('char') or {}).get('src') or '')
    if not src or d.get('kind') in ('weapon', 'arti'): continue
    old = load(src)
    if old is None or old.width >= 2048 or abs(old.width / old.height - 2) > .02: continue
    ids = [(str(d['yid']), None)] if d.get('yid') and str(d['yid']) in avs else byname.get(str(d.get('nameEn', '')).lower(), [])
    urls = []
    for aid, icon in ids:
        icon = icon or avs.get(aid, {}).get('icon', '')
        x = str(icon).replace('UI_AvatarIcon_', '')
        if x: urls.append(f'{UI}/UI_Gacha_AvatarImg_{x}.png')
        urls += [c['splash'] for c in (cos.get(aid) or {}).get('items', []) if c.get('splash')]
    best = None
    for u in dict.fromkeys(urls):
        im = big(u)
        if im is None or im.width < 2048: continue
        dr, da = diff(old, im)
        if best is None or dr < best[1]: best = (u, dr, da, im)
    name = d.get('nameEn') or os.path.basename(f)
    if not best or best[1] > 12 or best[2] > 4:  # نفس الصورة تطلع تقريباً 1-8، والصورة المختلفة 60+
        print('SKIP', name, os.path.basename(f), 'best', best and (best[0].rsplit('/', 1)[1], round(best[1], 2), round(best[2], 2))); skipped += 1; continue
    out = io.BytesIO(); best[3].save(out, 'WEBP', quality=90, method=6); data = out.getvalue()
    path = f'assets/b/{hashlib.sha1(data).hexdigest()[:20]}.webp'
    open(os.path.join(ROOT, path), 'wb').write(data)
    needle = json.dumps(src)  # "src" بنفس كتابة الملف
    if raw.count(needle) != 1: print('SKIP (src repeated)', name); skipped += 1; continue
    open(f, 'w', encoding='utf-8').write(raw.replace(needle, json.dumps(path)))
    print('OK', name, os.path.basename(f), best[0].rsplit('/', 1)[1], 'diff', round(best[1], 2), round(best[2], 2), len(data) // 1024, 'KB'); done += 1
print('upgraded', done, 'skipped', skipped)
