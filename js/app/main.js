/* التشغيل: يرسم القالب المختار ثم العلامة المائية */
(() => {
  const cv = document.getElementById('cv'), ov = document.getElementById('ov'), ctx = cv.getContext('2d');

  BM.render = function () {
    if (!BM.store) return;
    const b = BM.cur(), tpl = BM.templates[b.template] || BM.templates.classic;
    const H = tpl.height ? tpl.height(b) : 1350;
    if (cv.height !== H) { cv.height = H; ov.height = H; const st = document.querySelector('.stage'); st.style.aspectRatio = `1080 / ${H}`; st.style.setProperty('--ar', (1080 / H).toFixed(4)); }
    BM.H = H;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, BM.W, BM.H); ctx.direction = 'ltr'; ctx.textBaseline = 'alphabetic';
    const A = BM.makeApi(ctx, b);
    tpl.draw(A);
    A.watermark();
    BM.hits = A.hits;
    BM.drawOverlay && BM.drawOverlay();
  };

  function start(hot) {
    BM.load(hot && hot.banners ? hot : null);
    BM.setTab(matchMedia('(max-width: 899px)').matches ? 'preview' : 'data');
    BM.renderForm(); BM.render();
    const loads = Object.values(BM.fonts).flatMap(f => f.load || []).map(f => document.fonts.load(f, 'لينيا Ab').catch(() => {}));
    Promise.all(loads).then(BM.render);
    document.fonts.ready.then(BM.render);
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
})();
