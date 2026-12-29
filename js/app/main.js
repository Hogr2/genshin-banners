/* التشغيل: يرسم القالب المختار ثم العلامة المائية */
(() => {
  const cv = document.getElementById('cv'), ov = document.getElementById('ov'), ctx = cv.getContext('2d');

  BM.render = function () {
    if (!BM.store) return;
    const b = BM.cur(); if (!b) return;
    const tpl = BM.templates[b.template] || BM.templates.classic;
    const H = tpl.height ? tpl.height(b) : 1350;
    if (cv.height !== H) { cv.height = H; ov.height = H; const st = document.querySelector('.stage'); st.style.aspectRatio = `1080 / ${H}`; st.style.setProperty('--ar', (1080 / H).toFixed(4)); }
    BM.H = H;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, BM.W, BM.H); ctx.direction = 'ltr'; ctx.textBaseline = 'alphabetic';
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = BM.lowSmooth ? 'low' : 'high'; // تصغير الصور (مثل صور الفريق) يطلع ناعم بدل ما يتكسر
    const A = BM.makeApi(ctx, b);
    tpl.draw(A);
    A.watermark();
    A.draft();
    BM.hits = A.hits;
    BM.drawOverlay && BM.drawOverlay();
  };

  /* نسخة بدقة أعلى للتحميل بس (ضعف الحجم): نفس الرسم على لوحة ثانية مكبرة، فالخطوط والأشكال تطلع حادة
     والصور تنرسم من أصلها الكبير. ما تأثر على اللي ينحفظ في الموقع */
  BM.renderHi = function (scale) {
    const b = BM.cur(); if (!b) return null;
    const tpl = BM.templates[b.template] || BM.templates.classic;
    const H = tpl.height ? tpl.height(b) : 1350, c = document.createElement('canvas');
    c.width = Math.round(BM.W * scale); c.height = Math.round(H * scale);
    const g = c.getContext('2d'), hits = BM.hits;
    g.setTransform(scale, 0, 0, scale, 0, 0); g.direction = 'ltr'; g.textBaseline = 'alphabetic';
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const A = BM.makeApi(g, b); tpl.draw(A); A.watermark(); A.draft();
    BM.hits = hits; return c;
  };

  async function start(hot) {
    await BM.load(hot && hot.banners ? hot : null);
    if (!BM.user) BM.showLogin(); else BM.goHome({ instant: true });
    const loads = Object.values(BM.fonts).flatMap(f => f.load || []).map(f => document.fonts.load(f, 'لينيا Ab').catch(() => {}));
    Promise.all(loads).then(BM.render);
    document.fonts.ready.then(BM.render);
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
})();
