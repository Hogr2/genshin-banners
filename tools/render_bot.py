#!/usr/bin/env python3
"""يرسم كل بنر كصورة JPG (نفس زر «JPG للتيليجرام») ويكتب bot/bot.json للبوت.

يشتغل داخل نشر الموقع. الصور ما تنحفظ في المستودع، تنحط في الموقع المنشور بس:
  bot/bot.json          قائمة البنرات: الرقم، النوع، الاسم، ورقم نسخة الصورة (ver)
  bot/r/<id>.jpg        الصورة

البنر اللي ما تغيّر ما ينرسم من جديد (الكاش). ولو انرسم من جديد بسبب تعديل في كود الرسم
وطلع نفس الشكل تقريباً، يبقى رقم النسخة القديم، عشان البوت ما يعيد رفع كل الصور على الفاضي.

الاستخدام: python3 tools/render_bot.py --cache DIR [--live URL] [--only id1,id2]
"""
import argparse
import asyncio
import functools
import hashlib
import http.server
import io
import json
import os
import shutil
import sys
import threading
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "bot"
# الملفات اللي تأثر على شكل البنر. تغييرها = نعيد الرسم (والفحص بالصورة يمنع رقم نسخة جديد على الفاضي)
RENDER_FILES = ["js/templates", "js/effects", "js/core/api.js", "js/core/elements.js", "js/core/fonts.js",
                "js/core/registry.js", "js/core/utils.js", "js/core/theme.js", "data/theme.json", "js/app/main.js", "js/app/state.js", "css/app.css"]
RENDER_EPOCH = "3"        # زيده لو تبي كل البنرات تنرسم من جديد
SAME_DIFF = 1.2      # متوسط الفرق (من 255) بصورة مصغّرة: أقل من كذا = نفس الشكل
KIND_DEFAULT = "build"


def sha1(b):
    return hashlib.sha1(b).hexdigest()


def render_salt():
    h = hashlib.sha1(RENDER_EPOCH.encode())
    for rel in RENDER_FILES:
        p = ROOT / rel
        files = sorted(p.rglob("*.js")) if p.is_dir() else [p]
        for f in files:
            if f.exists():
                h.update(f.relative_to(ROOT).as_posix().encode())
                h.update(f.read_bytes())
    return h.hexdigest()[:16]


def same_look(a, b):
    try:
        from PIL import Image, ImageChops, ImageStat
        x, y = Image.open(io.BytesIO(a)).convert("RGB"), Image.open(io.BytesIO(b)).convert("RGB")
        if x.size != y.size:
            return False
        w = 270
        h = max(1, round(x.height * w / x.width))
        x, y = x.resize((w, h), Image.BILINEAR), y.resize((w, h), Image.BILINEAR)
        return sum(ImageStat.Stat(ImageChops.difference(x, y)).mean) / 3 < SAME_DIFF
    except Exception:
        return False


def jpeg_size(b):
    try:
        from PIL import Image
        return list(Image.open(io.BytesIO(b)).size)
    except Exception:
        return [0, 0]


def fetch(url, timeout=30):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "render-bot"}), timeout=timeout) as r:
        return r.read()


def serve(root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=str(root))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def chrome_path():
    for p in ("/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"):
        if os.path.exists(p):
            return p
    return None


JS_RENDER = """async (id) => {
  if (BM.themeReady) await BM.themeReady;
  if (BM.imgCache.clear) BM.imgCache.clear();
  await BM.sync.open(id, true);
  if (BM.openEditor) BM.openEditor();
  BM.render();
  const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    const imgs = [...BM.imgCache.values()];
    if (imgs.every(i => i.complete)) break;
    await new Promise(r => setTimeout(r, 120));
  }
  if (document.fonts) await document.fonts.ready;
  await new Promise(r => setTimeout(r, 150));
  BM.render();
  // صور البوت: ١.٥ ضعف وأطول جهة ٢٠٤٨، عشان تفتح بسرعة حتى لو النت ضعيف (الجودة الكاملة من الموقع)
  const H = document.getElementById('cv').height, k = Math.min(1.5, 2048 / Math.max(BM.W || 1080, H));
  let cv; try { cv = BM.renderHi(k); } catch (e) { cv = document.getElementById('cv'); }
  const bad = [...BM.imgCache.values()].filter(i => i.complete && !i.naturalWidth).length;
  return { d: cv.toDataURL('image/jpeg', .86), bad };
}"""


async def render_all(ids, base):
    from playwright.async_api import async_playwright
    import base64
    out, errs = {}, []
    async with async_playwright() as p:
        exe = chrome_path()
        browser = await p.chromium.launch(**({"executable_path": exe} if exe else {}))
        page = await browser.new_page(viewport={"width": 390, "height": 844})
        page.on("pageerror", lambda e: errs.append(str(e)[:160]))
        await page.goto(base + "/index.html")
        await page.evaluate("localStorage.setItem('gi-user','bot')")
        await page.reload()
        for _ in range(120):
            if await page.evaluate("typeof BM !== 'undefined' && !!(BM.sync && BM.render && BM.renderHi)"):
                break
            await page.wait_for_timeout(500)
        else:
            raise RuntimeError("الموقع ما اشتغل داخل المتصفح")
        await page.wait_for_timeout(1500)
        await page.evaluate("BM.sync.load()")
        for i, bid in enumerate(ids, 1):
            t = time.time()
            try:
                r = await page.evaluate(JS_RENDER, bid)
                out[bid] = (base64.b64decode(r["d"].split(",", 1)[1]), r["bad"])
                print(f"  [{i}/{len(ids)}] {bid} {len(out[bid][0]) // 1024}KB {time.time() - t:.1f}s"
                      + (f" ⚠️ {r['bad']} صورة ما نزلت" if r["bad"] else ""), flush=True)
            except Exception as e:
                print(f"  [{i}/{len(ids)}] {bid} فشل: {str(e)[:160]}", flush=True)
        await browser.close()
    if errs:
        print("أخطاء الصفحة:", errs[:5])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cache", required=True)
    ap.add_argument("--live", default="")
    ap.add_argument("--only", default="")
    a = ap.parse_args()
    cache = Path(a.cache)
    (cache / "r").mkdir(parents=True, exist_ok=True)
    try:
        meta = json.loads((cache / "meta.json").read_text(encoding="utf-8"))
    except Exception:
        meta = {}
    live = {}
    if a.live and not meta:                  # الكاش ضاع: ناخذ أرقام النسخ من الموقع المنشور
        try:
            live = {x["id"]: x for x in json.loads(fetch(a.live.rstrip("/") + "/bot/bot.json"))["items"]}
            print(f"الكاش فاضي، أخذت {len(live)} من الموقع المنشور")
        except Exception as e:
            print("ما قدرت أقرا bot.json المنشور:", e)

    idx = json.loads((ROOT / "banners/index.json").read_text(encoding="utf-8"))["items"]
    salt = render_salt()
    want, keys, jhs, drafts = [], {}, {}, 0
    for e in idx:
        bid = e["id"]
        f = ROOT / "banners" / f"{bid}.json"
        if not f.exists():
            continue
        raw = f.read_bytes()
        try:
            if json.loads(raw).get("draft"):   # مسودة: تروح للبوت عادي، وعليها شريط «لسا ما خلص»
                drafts += 1
        except Exception:
            pass
        jhs[bid] = sha1(raw)[:16]             # البنر نفسه
        keys[bid] = sha1(raw + salt.encode())[:16]
        m = meta.get(bid)
        if m and m.get("key") == keys[bid] and (cache / "r" / f"{bid}.jpg").exists():
            continue
        lv = live.get(bid)
        if lv and lv.get("key") == keys[bid]:
            try:
                (cache / "r" / f"{bid}.jpg").write_bytes(fetch(a.live.rstrip("/") + f"/bot/r/{bid}.jpg?v={lv['ver']}"))
                meta[bid] = {"key": keys[bid], "jh": jhs[bid], "ver": lv["ver"], "size": lv.get("size", [0, 0])}
                continue
            except Exception:
                pass
        want.append(bid)
    if a.only:
        want = [x for x in want if x in set(a.only.split(","))]
    print(f"بنرات: {len(keys)} · مسودات: {drafts} · أرسم: {len(want)} · مفتاح الرسم: {salt}")

    if want:
        srv = serve(ROOT)
        try:
            got = asyncio.run(render_all(want, f"http://127.0.0.1:{srv.server_address[1]}"))
        finally:
            srv.shutdown()
        kept = new = 0
        for bid, (data, bad) in got.items():
            p = cache / "r" / f"{bid}.jpg"
            old = p.read_bytes() if p.exists() else None
            if bad and old and meta.get(bid, {}).get("ver"):
                continue                             # صور ناقصة (موقع الصور طايح؟): نخلي القديمة ونعيد المرة الجاية
            # «نفس الشكل» بس لما البنر نفسه ما تغيّر (تعديل بكود الرسم). البنر المتعدّل دايماً صورة جديدة،
            # حتى لو التعديل صغير (مثل الحقوق تحت).
            if old and meta.get(bid, {}).get("ver") and meta[bid].get("jh") == jhs[bid] and same_look(old, data):
                meta[bid]["key"] = keys[bid]         # نفس الشكل: نخلي الصورة ورقمها
                kept += 1
                continue
            p.write_bytes(data)
            meta[bid] = {"key": "retry" if bad else keys[bid], "jh": jhs[bid], "ver": sha1(data)[:12], "size": jpeg_size(data)}
            new += 1
        print(f"انرسم: {len(got)} · صور جديدة: {new} · نفس الشكل: {kept} · فشل: {len(want) - len(got)}")

    # الإخراج
    for bid in [b for b in meta if b not in keys]:
        meta.pop(bid, None)
        (cache / "r" / f"{bid}.jpg").unlink(missing_ok=True)
    (cache / "meta.json").write_text(json.dumps(meta, ensure_ascii=False), encoding="utf-8")
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "r").mkdir(parents=True)
    try:
        std = json.loads((ROOT / "data/names-ar.json").read_text(encoding="utf-8"))
    except Exception:
        std = {}
    others = {}                              # الاسم العربي الرسمي → الشخصية (عشان «نيلو» ما تنحط على نويل)
    for en, a in std.items():
        others.setdefault(a.strip(), en)
    items = []
    for e in idx:
        bid, m = e["id"], meta.get(e["id"])
        src = cache / "r" / f"{bid}.jpg"
        if not m or not m.get("ver") or not src.exists():
            continue
        shutil.copyfile(src, OUT / "r" / f"{bid}.jpg")
        en, ar = (e.get("nameEn") or "").strip(), (e.get("nameAr") or "").strip()
        names = []
        for n in (ar, std.get(en, ""), en):
            n = n.strip()
            if n and n not in names and not (n == ar and others.get(n, en) != en):
                names.append(n)
        items.append({"names": names, "id": bid, "kind": e.get("kind") or KIND_DEFAULT, "nameAr": (e.get("nameAr") or "").strip(),
                      "nameEn": (e.get("nameEn") or "").strip(), "element": e.get("element") or "",
                      "creator": e.get("creator") or "", "updatedBy": e.get("updatedBy") or e.get("creator") or "",
                      "updatedAt": e.get("updatedAt") or "", "ver": m["ver"], "key": m.get("key", ""),
                      "size": m.get("size", [0, 0]), "url": f"bot/r/{bid}.jpg",
                      **({"dom": e["dom"]} if isinstance(e.get("dom"), dict) else {})})
    (OUT / "bot.json").write_text(json.dumps({"v": 1, "generated": int(time.time()), "items": items},
                                             ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"bot.json: {len(items)} بنر")
    return 0 if items or not keys else 1


if __name__ == "__main__":
    sys.exit(main())
