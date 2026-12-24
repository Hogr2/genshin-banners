/* إزالة الخلفية: يبدأ من حواف الصورة ويمسح اللون المتصل بالحافة بس،
   فالألوان اللي داخل الشكل (حتى لو بيضاء) ما تنمسح لأنها مو متصلة بالخلفية */
BM.removeBg = function (src, tol = 40) {
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas');
      c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, w, h), p = d.data;
      // لون الخلفية = متوسط ألوان الزوايا الأربع
      const corners = [0, w - 1, (h - 1) * w, h * w - 1];
      const ref = [0, 1, 2].map(k => corners.reduce((a, i) => a + p[i * 4 + k], 0) / 4);
      const dist = i => (Math.abs(p[i * 4] - ref[0]) + Math.abs(p[i * 4 + 1] - ref[1]) + Math.abs(p[i * 4 + 2] - ref[2])) / 3;
      const bgLike = i => p[i * 4 + 3] < 12 || dist(i) <= tol;
      const seen = new Uint8Array(w * h), q = new Int32Array(w * h); let qh = 0, qt = 0;
      const push = i => { if (!seen[i] && bgLike(i)) { seen[i] = 1; q[qt++] = i; } };
      for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
      while (qh < qt) {
        const i = q[qh++], x = i % w;
        p[i * 4 + 3] = 0;
        if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w);
      }
      // تنعيم الحواف: البكسلات اللي جنب الخلفية وقريبة من لونها تصير شبه شفافة
      for (let i = 0; i < w * h; i++) {
        if (seen[i]) continue; const x = i % w;
        const nb = (x > 0 && seen[i - 1]) || (x < w - 1 && seen[i + 1]) || (i >= w && seen[i - w]) || (i < w * (h - 1) && seen[i + w]);
        if (nb) { const k = Math.min(1, Math.max(0, (dist(i) - tol) / 30)); p[i * 4 + 3] = Math.round(p[i * 4 + 3] * (.35 + .65 * k)); }
      }
      g.putImageData(d, 0, 0);
      let out = c.toDataURL('image/webp', .92); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/png');
      res(out);
    };
    im.onerror = rej; im.src = (BM.imgAlias && BM.imgAlias[src]) || src;
  });
};
