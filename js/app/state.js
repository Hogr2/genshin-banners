/* البيانات: شكل البنر الافتراضي، التحويل من النسخ القديمة، والحفظ */
(() => {
  const U = BM.u, KEY = 'gi-banner-maker.v2', OLD = 'gi-banner-maker.v1';
  const I = v => typeof v === 'string' ? { src: v, s: 1, x: 0, y: 0 } : Object.assign({ src: '', s: 1, x: 0, y: 0 }, v || {});
  /* خيار آرتيفاكت: type '4' = طقم كامل، '22' = طقمين 2+2 */
  BM.artOpt = type => ({ type, label: type === '22' ? '2 + 2' : '4 قطع', a: { img: I(), name: '' }, b: { img: I(), name: '' } });
  const fxDefaults = () => Object.fromEntries(Object.values(BM.effects).map(e => [e.id, Object.assign({}, e.defaults)]));

  /* مادة في التبليد: صورة + اسم + عدد + ندرة (للون الخلفية) */
  BM.matItem = (o = {}) => ({ img: I(o.img), name: o.name || '', n: o.n == null ? '' : String(o.n), rarity: +o.rarity || 1, id: o.id || '' });
  /* ش (الشخصيات المناسبة): أقسام حسب الدور، وكل قسم فيه بطاقات شخصيات */
  BM.synItem = (o = {}) => ({ img: I(o.img), name: o.name || '', tag: o.tag || '' });
  BM.synGroup = (o = {}) => ({ title: o.title || '', en: o.en || '', items: (o.items || []).map(BM.synItem) });
  BM.blankSyn = () => ({ groups: [['دي بي اس / سب دي بي اس', 'DPS'], ['سبورت / بفر', 'Support'], ['هيلر / شيلدر', 'Healer / Shield']].map(([title, en]) => BM.synGroup({ title, en, items: [{}, {}, {}] })) });
  /* الكونستليشن: ست خانات (صورة + اسم + شرح + "يستاهل") */
  BM.consItem = (o = {}) => ({ img: I(o.img), name: o.name || '', text: o.text || '', star: !!o.star });
  BM.blankCons = () => ({ items: [0, 1, 2, 3, 4, 5].map(() => BM.consItem()) });
  /* السلاح والآرتيفاكت يتشاركون نفس الخانات */
  BM.blankGear = () => ({ img: I(), rarity: 5, wtype: '', lv: 'Lv.90', ref: 'R1', atk: '', sub: '', subVal: '', passive: '', text: '', p2: '', p4: '', one: false, color: '', blue: '', mats: [], pieces: [0, 1, 2, 3].map(() => ({ img: I() })) });
  /* عنصر الثيم: للسلاح والآرتيفاكت حسب الندرة أو اللون اللي اختاره المصمم */
  /* الدومينات: mode = books (كتب التالنت) أو weapons (مواد الأسلحة)، day = 0 الاثنين والخميس، 1 الثلاثاء والجمعة، 2 الأربعاء والسبت.
     كل قسم = منطقة: اسم المادة، المنطقة، أيقونة المادة، والشخصيات أو الأسلحة اللي تستخدمها */
  BM.domItem = (o = {}) => ({ img: I(o.img), name: o.name || '', rarity: +o.rarity || 4 });
  BM.domGroup = (o = {}) => ({ title: o.title || '', region: o.region || '', icon: I(o.icon), items: (o.items || []).map(BM.domItem) });
  BM.DOM_DAYS = [['الاثنين', 'الخميس'], ['الثلاثاء', 'الجمعة'], ['الأربعاء', 'السبت']];
  BM.blankDom = () => ({ mode: 'books', day: 0, w3: false, title: 'كتب التالنت', en: 'Talent Books', days: 'الاثنين، الخميس', stars: true, sticker: I(), groups: [], ring: [], shape: 'scatter' });
  BM.themeEl = b => b.kind === 'domain' ? 'geo' : (b.kind === 'weapon' || b.kind === 'arti') ? ((b.gear || {}).color || ({ 5: 'geo', 4: 'electro', 3: 'hydro' }[+(b.gear || {}).rarity] || 'anemo')) : b.element;
  BM.KINDS = ['build', 'syn', 'mats', 'cons', 'weapon', 'arti', 'domain'];
  BM.blankMats = () => ({ lv: 'المستوى 90', tl: 'التالينت 10/10/10', asc: [], tal: [] });
  /* kind: build = بنر البيلد، mats = التبليد (مواد التطوير)، syn = ش (الشخصيات المناسبة) */
  BM.blank = (kind = 'build') => domFx({
    kind, dom: BM.blankDom(), mats: BM.blankMats(), syn: BM.blankSyn(), cons: BM.blankCons(), gear: BM.blankGear(),
    id: U.uid(), creator: '', createdAt: '', template: 'classic', font: 'times', element: 'geo', rarity: 5,
    nameAr: '', nameEn: '', role: '', weaponType: '',
    char: I(), bg: Object.assign(I(), { dim: .7 }),
    weapons: [0, 1, 2, 3].map(i => ({ img: I(), name: '', label: ['Best', 'Alternative', 'Alternative', 'F2P'][i], ref: i == 3 ? 'R5' : 'R1', rarity: i < 2 ? 5 : 4 })),
    art: { opts: [BM.artOpt('4'), BM.artOpt('22')] },
    main: { sands: '', goblet: '', circlet: '' },
    stats: [['Crit Rate', ''], ['Crit DMG', ''], ['ATK', ''], ['Energy Recharge', ''], ['Elemental Mastery', '']],
    teams: [1, 2].map(n => ({ title: 'الفريق ' + n, m: [0, 1, 2, 3].map(() => ({ img: I(), name: '' })) })),
    talents: ['سكل', 'الت', 'نورمال'].map(l => ({ img: I(), label: l })),
    fx: fxDefaults(),
    wSize: 1, wBg: true,
    channel: 'Asteria Genshin', designer: 'Hogr', wm: true, wmOp: .05,
    ...themeDefaults()
  });
  /* الدومينات: نجوم ولمعات بدل البتلات ورموز العناصر */
  function domFx(b) {
    if (b.kind !== 'domain') return b;
    Object.assign(b.fx.glyphs, { on: false }); Object.assign(b.fx.petals, { on: false }); Object.assign(b.fx.flowers, { on: false });
    Object.assign(b.fx.sparkles, { on: true, amt: .9 }); Object.assign(b.fx.glow, { on: true, amt: .9 }); Object.assign(b.fx.ribbons, { on: true, amt: .6 });
    b.template = 'glass'; b.nameAr = 'كتب التالنت · الاثنين والخميس'; b.nameEn = 'Talent Books (Mon/Thu)';
    return b;
  }
  /* قيم البنر الجديد من إعدادات الشكل (data/theme.json)، والغلط منها ينتجاهل */
  function themeDefaults() {
    const d = (BM.theme && BM.theme.defaults) || {}, o = {};
    if (typeof d.channel === 'string') o.channel = d.channel;
    if (typeof d.designer === 'string' && d.designer.trim()) o.designer = d.designer;
    if (BM.templates && BM.templates[d.template]) o.template = d.template;
    if (BM.fonts && BM.fonts[d.font]) o.font = d.font;
    if (typeof d.wm === 'boolean') o.wm = d.wm;
    if (typeof d.wmOp === 'number' && d.wmOp >= 0 && d.wmOp <= .3) o.wmOp = d.wmOp;
    return o;
  }

  /* يكمّل أي بنر قديم أو ناقص، عشان الملفات القديمة تفتح بعد أي تحديث */
  BM.migrate = function (o) {
    const d = BM.blank(), b = Object.assign(d, o);
    if (o.charImg !== undefined && !o.char) b.char = { src: o.charImg || '', s: +o.charScale || 1, x: +o.charX || 0, y: +o.charY || 0 };
    if (o.bgImg !== undefined && !o.bg) b.bg = { src: o.bgImg || '', s: 1, x: 0, y: 0, dim: .7 };
    ['charImg', 'charScale', 'charX', 'charY', 'bgImg'].forEach(k => delete b[k]);
    b.char = I(b.char); b.bg = Object.assign({ dim: .7 }, I(b.bg));
    b.weapons.forEach(w => w.img = I(w.img));
    /* الآرتيفاكت: النسخ القديمة (طقم أساسي + بديل 2+2) تتحول لقائمة خيارات */
    if (!b.art || !Array.isArray(b.art.opts)) {
      const o = b.art || {}, opts = [];
      if (o.main) opts.push(Object.assign(BM.artOpt('4'), { label: o.main.pieces ?? '4 قطع', a: { img: I(o.main.img), name: o.main.name || '' } }));
      if (o.showAlt !== false && (o.a1 || o.a2)) opts.push(Object.assign(BM.artOpt('22'), { label: o.altLabel ?? '2 + 2', a: { img: I((o.a1 || {}).img), name: (o.a1 || {}).name || '' }, b: { img: I((o.a2 || {}).img), name: (o.a2 || {}).name || '' } }));
      b.art = { opts: opts.length ? opts : [BM.artOpt('4')] };
    }
    b.art.opts = b.art.opts.slice(0, 3).map(op => { const n = Object.assign(BM.artOpt(op.type === '22' ? '22' : '4'), op); ['a', 'b'].forEach(k => { n[k] = Object.assign({ name: '' }, n[k]); n[k].img = I(n[k].img); }); return n; });
    b.teams.forEach(tm => tm.m.forEach(m => m.img = I(m.img)));
    b.talents.forEach(x => x.img = I(x.img));
    const fd = fxDefaults(); b.fx = Object.assign(fd, b.fx); Object.keys(fd).forEach(k => b.fx[k] = Object.assign({}, BM.effects[k].defaults, b.fx[k]));
    if (!BM.KINDS.includes(b.kind)) b.kind = 'build';
    b.cons = { items: (b.cons && b.cons.items || BM.blankCons().items).map(BM.consItem) };
    b.gear = Object.assign(BM.blankGear(), b.gear); b.gear.img = I(b.gear.img); b.gear.pieces = [0, 1, 2, 3].map(i => ({ img: I(((b.gear.pieces || [])[i] || {}).img) })); b.gear.mats = (b.gear.mats || []).map(BM.matItem);
    b.syn = b.syn && b.syn.groups ? { groups: b.syn.groups.map(BM.synGroup) } : BM.blankSyn();
    b.dom = Object.assign(BM.blankDom(), b.dom); b.dom.sticker = I(b.dom.sticker); b.dom.groups = (b.dom.groups || []).map(BM.domGroup); b.dom.ring = (b.dom.ring || []).map(BM.domItem);
    b.mats = Object.assign(BM.blankMats(), b.mats); ['asc', 'tal'].forEach(k => b.mats[k] = (b.mats[k] || []).map(BM.matItem));
    if (!BM.templates[b.template]) b.template = 'classic';
    if (!BM.fonts[b.font]) b.font = 'times';
    if (!b.id) b.id = U.uid();
    return b;
  };

  BM.store = null;
  BM.cur = () => BM.store && BM.store.banners[BM.store.cur];

  /* التخزين المحلي في IndexedDB: مساحته أكبر بكثير من localStorage (اللي كان يمتلي من الصور) */
  const idb = (() => {
    let dbp = null;
    const open = () => dbp || (dbp = new Promise((res, rej) => {
      const r = indexedDB.open('gi-banner-maker', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    }));
    const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
    return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)) };
  })();

  BM.load = async function (hot) {
    let s = hot && hot.banners ? hot : null;
    if (!s) try { s = await idb.get('store'); } catch (e) { s = null; }
    if (!s) {
      // نقل البيانات القديمة من localStorage مرة وحدة
      try { s = JSON.parse(localStorage.getItem(KEY) || 'null') || JSON.parse(localStorage.getItem(OLD) || 'null'); } catch (e) { s = null; }
      if (s) try { await idb.set('store', persistable(s)); localStorage.removeItem(KEY); localStorage.removeItem(OLD); } catch (e) {}
    }
    if (s && s.banners) {
      Object.keys(s.banners).forEach(k => { s.banners[k] = BM.migrate(s.banners[k]); s.banners[k].id = k; });
      BM.store = s;
    } else {
      BM.store = { cur: null, banners: {} };
    }
  };

  /* نحفظ محلياً بس المسودات والبنرات اللي فيها تعديلات ما انحفظت للكل.
     البنرات المشتركة بدون تعديلات تنجاب من GitHub وقت الفتح */
  function persistable(s) {
    const banners = {};
    Object.values(s.banners || {}).forEach(b => { if (!b.shared || b._dirty || b.id === s.cur) banners[b.id] = b; });
    return { cur: s.cur, banners };
  }

  let tm = 0;
  /* clean = حفظ بدون ما ينحسب تعديل (مثل فتح بنر) */
  BM.save = function (clean) {
    if (!clean && BM.store && BM.cur()) { BM.cur()._dirty = true; BM.onEdit && BM.onEdit(); }
    clearTimeout(tm);
    tm = setTimeout(async () => {
      const data = persistable(BM.store);
      try { await idb.set('store', data); }
      catch (e) {
        try { localStorage.setItem(KEY, JSON.stringify(data)); }
        catch (e2) { BM.toast && BM.toast('ما قدرت أحفظ على هذا الجهاز. اضغط "حفظ للكل" أو صدّر البنر كملف JSON.'); }
      }
    }, 400);
  };
  window.claude?.hot?.snapshot?.(() => BM.store);
})();
