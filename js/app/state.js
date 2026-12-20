/* البيانات: شكل البنر الافتراضي، التحويل من النسخ القديمة، والحفظ */
(() => {
  const U = BM.u, KEY = 'gi-banner-maker.v2', OLD = 'gi-banner-maker.v1';
  const I = v => typeof v === 'string' ? { src: v, s: 1, x: 0, y: 0 } : Object.assign({ src: '', s: 1, x: 0, y: 0 }, v || {});
  /* خيار آرتيفاكت: type '4' = طقم كامل، '22' = طقمين 2+2 */
  BM.artOpt = type => ({ type, label: type === '22' ? '2 + 2' : '4 قطع', a: { img: I(), name: '' }, b: { img: I(), name: '' } });
  const fxDefaults = () => Object.fromEntries(Object.values(BM.effects).map(e => [e.id, Object.assign({}, e.defaults)]));

  BM.blank = () => ({
    id: U.uid(), creator: '', createdAt: '', template: 'classic', font: 'times', element: 'geo', rarity: 5,
    nameAr: '', nameEn: '', role: '', weaponType: '',
    char: I(), bg: Object.assign(I(), { dim: .7 }),
    weapons: [0, 1, 2, 3].map(i => ({ img: I(), name: '', label: ['Best', 'Alternative', 'Alternative', 'F2P'][i], ref: i == 3 ? 'R5' : 'R1', rarity: i < 2 ? 5 : 4 })),
    art: { opts: [BM.artOpt('4'), BM.artOpt('22')] },
    main: { sands: '', goblet: '', circlet: '' },
    stats: [['Crit Rate', ''], ['Crit DMG', ''], ['ATK', ''], ['Energy Recharge', ''], ['Elemental Mastery', '']],
    teams: [1, 2].map(n => ({ title: 'الفريق ' + n, m: [0, 1, 2, 3].map(() => ({ img: I(), name: '' })) })),
    talents: ['المهارة', 'الانفجار', 'الهجوم العادي'].map(l => ({ img: I(), label: l })),
    fx: fxDefaults(),
    wSize: 1, wBg: true,
    channel: '✧°Genshin Impact°', designer: 'Hogr', wm: true, wmOp: .05
  });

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
    if (!BM.templates[b.template]) b.template = 'classic';
    if (!BM.fonts[b.font]) b.font = 'times';
    if (!b.id) b.id = U.uid();
    return b;
  };

  BM.store = null;
  BM.cur = () => BM.store && BM.store.banners[BM.store.cur];

  BM.load = function (hot) {
    let s = hot && hot.banners ? hot : null;
    if (!s) try { s = JSON.parse(localStorage.getItem(KEY) || 'null') || JSON.parse(localStorage.getItem(OLD) || 'null'); } catch (e) { s = null; }
    if (s && s.banners) {
      Object.keys(s.banners).forEach(k => { s.banners[k] = BM.migrate(s.banners[k]); s.banners[k].id = k; });
      BM.store = s;
    } else {
      BM.store = { cur: null, banners: {} };
    }
  };

  let tm = 0;
  /* clean = حفظ بدون ما ينحسب تعديل (مثل فتح بنر) */
  BM.save = function (clean) {
    if (!clean && BM.store && BM.cur()) BM.cur()._dirty = true;
    clearTimeout(tm);
    tm = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(BM.store)); }
      catch (e) { BM.toast && BM.toast('مساحة المتصفح امتلأت. صدّر البنرات كملف JSON واحذف القديمة.'); }
    }, 400);
  };
  window.claude?.hot?.snapshot?.(() => BM.store);
})();
