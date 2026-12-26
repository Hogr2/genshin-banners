/* التصدير: صور البنر وملفات JSON. يشتغل داخل Claude وعلى أي استضافة عادية مثل Netlify */
(() => {
  const $ = id => document.getElementById(id);
  let dl = null;
  window.claude?.use?.('downloads').then(x => { dl = x; }).catch(() => {});
  const inClaude = () => !!window.claude?.use;

  const fname = ext => `${(BM.cur().nameEn || BM.cur().nameAr || 'banner').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'banner'}.${ext}`;

  async function offer(data, name, preview) {
    if (dl) {
      try { await dl.save({ filename: name, data }); BM.toast('تم الحفظ'); return; }
      catch (e) { if (e && e.code === 'declined') return; if (e && e.code === 'rate_limited') { BM.toast('انتظر شوي وجرب مرة ثانية'); return; } }
    }
    if (!inClaude()) {
      const blob = data instanceof Blob ? data : new Blob([data], { type: 'application/json' });
      const u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000); return;
    }
    if (preview) { $('mImg').src = preview; $('modal').classList.add('on'); }
    else BM.toast('التحميل ما يشتغل هنا');
  }

  document.querySelectorAll('[data-exp]').forEach(btn => btn.addEventListener('click', () => {
    const ext = btn.dataset.exp, type = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[ext];
    BM.render();
    /* التحميل بضعف الدقة (2160 عرض). JPG التيليجرام: أطول ضلع 2560 بالكثير، لأن هذا أقصى شي يقبله تيليجرام بوضع HD */
    const H = $('cv').height, k = ext === 'jpg' ? Math.min(2, 2560 / Math.max(BM.W, H)) : 2;
    let cv = null; try { cv = BM.renderHi(k); } catch (e) { cv = null; }
    if (!cv) cv = $('cv');
    cv.toBlob(blob => {
      if (!blob) { if (cv !== $('cv')) { const c0 = $('cv'); return c0.toBlob(b2 => b2 ? offer(b2, fname(ext), c0.toDataURL(type, .9)) : BM.toast('ما قدرت أصدّر الصورة'), type, .92); } return BM.toast('ما قدرت أصدّر الصورة'); }
      offer(blob, fname(ext), inClaude() ? cv.toDataURL(type, .9) : null);
    }, type, ext === 'png' ? undefined : .93);
  }));

  BM.exportJSON = () => { const b = JSON.parse(JSON.stringify(BM.cur())); delete b._dirty; offer(JSON.stringify(b), fname('json'), null); };

  $('impFile').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text()), list = d.banners ? Object.values(d.banners) : [d]; let n = 0;
      for (const b of list) if (b && typeof b === 'object' && 'nameAr' in b) { const nb = BM.migrate(JSON.parse(JSON.stringify(b))); Object.assign(nb, { id: BM.u.uid(), shared: false, rev: '', creator: nb.creator || BM.user }); BM.store.banners[nb.id] = nb; BM.store.cur = nb.id; n++; }
      if (n) BM.openEditor(); BM.toast(n ? `تم استيراد ${n} بنر، وهو على جهازك لين تحفظه للكل` : 'الملف ما فيه بنرات');
    } catch (err) { BM.toast('الملف غير صالح'); }
    e.target.value = '';
  });
  $('mClose').addEventListener('click', () => $('modal').classList.remove('on'));
})();
