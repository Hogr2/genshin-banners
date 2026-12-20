/* البيانات: شكل البنر الافتراضي، التحويل من النسخ القديمة، والحفظ */
(() => {
  const U = BM.u, KEY = 'gi-banner-maker.v2', OLD = 'gi-banner-maker.v1';
  const I = v => typeof v === 'string' ? { src: v, s: 1, x: 0, y: 0 } : Object.assign({ src: '', s: 1, x: 0, y: 0 }, v || {});
  const fxDefaults = () => Object.fromEntries(Object.values(BM.effects).map(e => [e.id, Object.assign({}, e.defaults)]));

  BM.blank = () => ({
    id: U.uid(), template: 'classic', font: 'times', element: 'geo', rarity: 5,
    nameAr: '', nameEn: '', role: '', weaponType: '',
    char: I(), bg: Object.assign(I(), { dim: .7 }),
    weapons: [0, 1, 2, 3].map(i => ({ img: I(), name: '', label: ['Best', 'Alternative', 'Alternative', 'F2P'][i], ref: i == 3 ? 'R5' : 'R1', rarity: i < 2 ? 5 : 4 })),
    art: { main: { img: I(), name: '', pieces: '4 قطع' }, a1: { img: I(), name: '' }, a2: { img: I(), name: '' }, altLabel: '2 + 2', showAlt: true },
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
    ['main', 'a1', 'a2'].forEach(k => { b.art[k] = Object.assign({ name: '' }, b.art[k]); b.art[k].img = I(b.art[k].img); });
    if (b.art.showAlt === undefined) b.art.showAlt = true;
    b.teams.forEach(tm => tm.m.forEach(m => m.img = I(m.img)));
    b.talents.forEach(x => x.img = I(x.img));
    const fd = fxDefaults(); b.fx = Object.assign(fd, b.fx); Object.keys(fd).forEach(k => b.fx[k] = Object.assign({}, BM.effects[k].defaults, b.fx[k]));
    if (!BM.templates[b.template]) b.template = 'classic';
    if (!BM.fonts[b.font]) b.font = 'times';
    if (!b.id) b.id = U.uid();
    return b;
  };

  BM.store = null;
  BM.cur = () => BM.store.banners[BM.store.cur];

  BM.load = function (hot) {
    let s = hot && hot.banners ? hot : null;
    if (!s) try { s = JSON.parse(localStorage.getItem(KEY) || 'null') || JSON.parse(localStorage.getItem(OLD) || 'null'); } catch (e) { s = null; }
    if (s && s.banners && Object.keys(s.banners).length) {
      Object.keys(s.banners).forEach(k => { s.banners[k] = BM.migrate(s.banners[k]); s.banners[k].id = k; });
      if (!s.banners[s.cur]) s.cur = Object.keys(s.banners)[0];
      BM.store = s;
    } else {
      const b = Object.assign(BM.blank(), { nameAr: 'لينيا', nameEn: 'Linnea', role: 'الدعم / الشفاء', weaponType: 'قوس' });
      BM.store = { cur: b.id, banners: { [b.id]: b } };
    }
  };

  let tm = 0;
  BM.save = function () {
    clearTimeout(tm);
    tm = setTimeout(() => {
      try { localStorage.setItem(KEY, JSON.stringify(BM.store)); }
      catch (e) { BM.toast && BM.toast('مساحة المتصفح امتلأت. صدّر البنرات كملف JSON واحذف القديمة.'); }
    }, 400);
  };
  window.claude?.hot?.snapshot?.(() => BM.store);
})();
