/* مكتبة الصور الجاهزة: تنقرأ من assets/library.json اللي في المستودع.
   الصور اللي رفعها الأدمن للتو تظهر عنده فوراً (pending) لين يخلص نشر الموقع */
BM.config = { owner: 'Hogr2', repo: 'genshin-banners', branch: 'main', libPath: 'assets/library.json', bannersDir: 'banners', indexPath: 'banners/index.json', logPath: 'banners/log.json' };
BM.LIB_TYPES = { weapon: 'سلاح', artifact: 'آرتيفاكت', character: 'شخصية', talent: 'تالنت', other: 'أخرى' };
BM.library = [];
BM.PENDING_KEY = 'gi-lib-pending';

BM.pending = {
  get() { try { return JSON.parse(localStorage.getItem(BM.PENDING_KEY) || '[]'); } catch (e) { return []; } },
  set(v) { try { localStorage.setItem(BM.PENDING_KEY, JSON.stringify(v)); } catch (e) {} }
};

BM.loadLibrary = async function () {
  let items = [];
  try { const r = await fetch(BM.config.libPath + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) items = (await r.json()).items || []; } catch (e) {}
  const have = new Set(items.map(i => i.file));
  const pend = BM.pending.get().filter(p => !have.has(p.file));
  BM.pending.set(pend);
  BM.library = items.concat(pend.map(p => Object.assign({}, p, { pending: true })));
  return BM.library;
};

/* نوع الخانة حسب مكانها في البنر */
BM.slotType = path => /^dom\.groups\.\d+\.items\.\d+\.img$/.test(path) ? (BM.cur && BM.cur() && BM.cur().dom && BM.cur().dom.mode === 'weapons' ? 'weapon' : 'character') : path === 'dom.sticker' ? 'character' : path.startsWith('weapons.') ? 'weapon' : path.startsWith('art.') ? 'artifact' : (path.startsWith('teams.') || path.startsWith('syn.')) ? 'character' : path === 'gear.img' ? (BM.cur && BM.cur() && BM.cur().kind === 'arti' ? 'artifact' : 'weapon') : path.startsWith('talents.') ? 'talent' : null;
/* مصدر الصورة: النسخة المحلية للعناصر اللي لسا ما انتشرت */
BM.libSrc = it => it.pending && it.data ? it.data : it.file;
