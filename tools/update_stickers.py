"""يحدّث ستيكرات التشيبي (Paimon's Paintings) لحاله.
يشتغل من GitHub Actions كل أسبوع:
  1) يجيب الستيكرات من ويكي قنشن (Fandom)
  2) ويجيب من مجموعة cxuan7701-rgb/genshin-stickers على GitHub
ويضيف بس الستيكرات الجديدة (يتجاهل المكرر حتى لو اسم الملف مختلف)، ويحدّث stickers/index.json.
تشغيله يدوياً: python tools/update_stickers.py [مسار نسخة cxuan إذا موجودة]
"""
import io, json, os, re, subprocess, sys, tempfile, urllib.parse, urllib.request
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIR = os.path.join(ROOT, 'stickers')
INDEX = os.path.join(DIR, 'index.json')
UA = {'User-Agent': 'genshin-banners sticker updater (github.com/Hogr2/genshin-banners)'}

# الأسماء المختصرة في مجموعة cxuan → الاسم الكامل
ALIAS = {'ayaka': 'Kamisato Ayaka', 'ayato': 'Kamisato Ayato', 'kazuha': 'Kaedehara Kazuha', 'itto': 'Arataki Itto',
         'kokomi': 'Sangonomiya Kokomi', 'raiden': 'Raiden Shogun', 'sara': 'Kujou Sara', 'kuki': 'Kuki Shinobu',
         'heizou': 'Shikanoin Heizou', 'yaemiko': 'Yae Miko', 'hutao': 'Hu Tao', 'yunjin': 'Yun Jin', 'childe': 'Tartaglia',
         'bennet': 'Bennett', 'yoimiyia': 'Yoimiya', 'lanyan': 'Lan Yan', 'bakedanuki': 'Bake-Danuki',
         'firesprite': 'Firstborn Firesprite', 'iktomisaur': 'Iktomisaurus Chick', 'qucusaur': 'Qucusaurus Chick',
         'littleone': 'Little One', 'minidurin': 'Mini Durin', 'shikitaishou': 'Shiki Taishou',
         'lepinepauline': 'Lepine Pauline', 'yumekuibaku': 'Yumekui Baku', 'lumi': 'Lumine'}


def ahash(im):
    g = im.convert('RGBA')
    bg = Image.new('RGBA', g.size, (255, 255, 255, 255))
    bg.alpha_composite(g)
    s = bg.convert('L').resize((16, 16))
    px = list((getattr(s, 'get_flattened_data', None) or s.getdata)())
    m = sum(px) / len(px)
    return sum(1 << i for i, p in enumerate(px) if p > m)


def load():
    idx = json.load(open(INDEX, encoding='utf-8')) if os.path.exists(INDEX) else {}
    hashes = []
    for files in idx.values():
        for f in files:
            try:
                hashes.append(ahash(Image.open(os.path.join(DIR, f))))
            except Exception:
                pass
    return idx, hashes


def add(idx, hashes, im, name, fname):
    """يضيف الستيكر إذا مو مكرر. يرجّع True لو انضاف"""
    h = ahash(im)
    if any(bin(h ^ x).count('1') <= 10 for x in hashes):
        return False
    im = im.convert('RGBA')
    im.thumbnail((512, 512), Image.LANCZOS)
    fname = re.sub(r'[^A-Za-z0-9_]', '', fname)[:80] + '.webp'
    if os.path.exists(os.path.join(DIR, fname)):
        return False
    im.save(os.path.join(DIR, fname), 'WEBP', quality=86, method=4)
    hashes.append(h)
    idx.setdefault(name, []).append(fname)
    return True


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        return r.read()


def from_wiki(idx, hashes):
    api = 'https://genshin-impact.fandom.com/api.php'
    n, cont = 0, {}
    while True:
        q = {'action': 'query', 'format': 'json', 'list': 'allimages', 'aiprefix': "Icon Emoji Paimon's Paintings",
             'aiprop': 'url', 'ailimit': '500'}
        q.update(cont)
        d = json.loads(get(api + '?' + urllib.parse.urlencode(q)))
        for img in d.get('query', {}).get('allimages', []):
            m = re.match(r"Icon[ _]Emoji[ _]Paimon's[ _]Paintings[ _](\d+)[ _](.+?)(?:[ _](\d+))?\.(png|webp|gif)$", img['name'].replace('_', ' '), re.I)
            if not m:
                continue
            st, name, num = m.group(1), m.group(2).strip(), m.group(3) or '1'
            try:
                im = Image.open(io.BytesIO(get(img['url'])))
                im.seek(0)
            except Exception as e:
                print('  ✗', img['name'], e)
                continue
            if add(idx, hashes, im, name, f'w{st}_{name.replace(" ", "_")}_{num}'):
                n += 1
                print('  + wiki', name, st, num)
        if 'continue' not in d:
            break
        cont = d['continue']
    return n


def from_cxuan(idx, hashes, path=None):
    tmp = None
    if not path:
        tmp = tempfile.mkdtemp()
        path = os.path.join(tmp, 'gs')
        subprocess.run(['git', 'clone', '-q', '--depth', '1', 'https://github.com/cxuan7701-rgb/genshin-stickers', path], check=True)
    n = 0
    cats = os.path.join(path, 'categories')
    for d in sorted(os.listdir(cats)):
        st = re.sub(r'\D', '', d.split('_')[0])[:3] or '0'
        for f in sorted(os.listdir(os.path.join(cats, d))):
            if not f.lower().endswith(('.png', '.webp')):
                continue
            base = f.rsplit('.', 1)[0]
            pre = base.split('_')[0].lower()
            name = ALIAS.get(pre, pre.capitalize())
            try:
                im = Image.open(os.path.join(cats, d, f))
            except Exception:
                continue
            if add(idx, hashes, im, name, f'n{st}_{base}'):
                n += 1
                print('  + cxuan', name, f)
    return n


def main():
    os.makedirs(DIR, exist_ok=True)
    idx, hashes = load()
    total = 0
    for label, fn in [('wiki', lambda: from_wiki(idx, hashes)),
                      ('cxuan', lambda: from_cxuan(idx, hashes, sys.argv[1] if len(sys.argv) > 1 else None))]:
        try:
            k = fn()
            print(f'{label}: {k} جديد')
            total += k
        except Exception as e:  # لو مصدر واحد خرب، الثاني يكمل
            print(f'{label}: فشل ({e})')
    json.dump(dict(sorted(idx.items())), open(INDEX, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('المجموع الجديد:', total)
    gh = os.environ.get('GITHUB_OUTPUT')
    if gh:
        open(gh, 'a').write(f'added={total}\n')


if __name__ == '__main__':
    main()
