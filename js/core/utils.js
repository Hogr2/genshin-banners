/* أدوات عامة */
BM.u = {
  uid: () => Math.random().toString(36).slice(2, 9),
  esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  getP: (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o),
  setP(o, p, v) { const ks = p.split('.'), last = ks.pop(); ks.reduce((a, k) => a[k], o)[last] = v; },
  hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; },
  isAr: s => /[\u0600-\u06FF]/.test(s),
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; },
  okSrc: s => typeof s === 'string' && (s.startsWith('data:image/') || /^assets\/[\w\-./]+\.(webp|png|jpe?g)$/i.test(s))
};

/* كاش الصور: يرجّع الصورة إذا جاهزة، ويعيد الرسم لما تخلص تحميل */
BM.imgCache = new Map();
BM.imgAlias = {}; // مسار صورة لسا ما انرفعت للموقع → نسختها الأصلية
BM.getImg = function (src) {
  if (!BM.u.okSrc(src)) return null;
  let i = BM.imgCache.get(src);
  if (!i) {
    i = new Image(); i.onload = () => BM.render && BM.render();
    /* صور البنرات المشتركة: إذا الموقع لسا ما نشرها (أول دقيقة بعد الحفظ)، تنجاب من المستودع مباشرة */
    if (src.startsWith('assets/b/')) i.onerror = () => { if (i.dataset.raw) return; i.dataset.raw = 1; i.crossOrigin = 'anonymous'; i.src = BM.imgAlias[src] || `https://raw.githubusercontent.com/${BM.config.owner}/${BM.config.repo}/${BM.config.branch}/${src}`; };
    i.src = src; BM.imgCache.set(src, i);
  }
  return i.complete && i.naturalWidth ? i : null;
};

/* تصغير الصورة المرفوعة وتحويلها لنص يُحفظ */
BM.loadFile = function (file, max) {
  return new Promise((res, rej) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u);
      let d = c.toDataURL('image/webp', .9);
      if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png');
      res(d);
    };
    im.onerror = () => { URL.revokeObjectURL(u); rej(); };
    im.src = u;
  });
};
