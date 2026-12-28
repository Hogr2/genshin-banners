/* إعدادات الشكل العامة (data/theme.json)، تتعدّل من صفحة الأدوات بدون كود:
   elements: ألوان كل عنصر (acc, light, bg, bg2, petal) وتنطبق على كل البنرات
   defaults: قيم البنر الجديد (channel, designer, template, font, wm, wmOp)
   لو الملف ما موجود أو خربان، يظل الشكل الأصلي. */
BM.theme = { elements: {}, defaults: {} };
BM.themeBase = JSON.parse(JSON.stringify(BM.elements));     // الألوان الأصلية، قبل أي تعديل
BM.THEME_COLORS = ['acc', 'light', 'bg', 'bg2', 'petal'];
BM.applyTheme = function (th) {
  th = th && typeof th === 'object' ? th : {};
  const okColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  Object.keys(BM.themeBase).forEach(k => {
    const base = BM.themeBase[k], over = (th.elements || {})[k] || {};
    BM.THEME_COLORS.forEach(c => { BM.elements[k][c] = okColor(over[c]) ? over[c] : base[c]; });
  });
  BM.theme = { elements: th.elements || {}, defaults: th.defaults && typeof th.defaults === 'object' ? th.defaults : {} };
  if (BM.render) try { BM.render(); } catch (e) {}
};
BM.themeReady = (async () => {
  try {
    const r = await fetch('data/theme.json?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) BM.applyTheme(await r.json());
  } catch (e) {}
})();
