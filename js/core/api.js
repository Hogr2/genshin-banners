/* أدوات الرسم اللي تستخدمها القوالب والتأثيرات.
   A.img() يرسم أي صورة مع التكبير والتحريك، ويسجّلها كخانة تنضغط في المعاينة */
BM.makeApi = function (c, b) {
  const U = BM.u, W = BM.W, H = BM.H; // H يتغير حسب القالب
  /* السلاح والآرتيفاكت ما لهم عنصر: اللون حسب الندرة (أو اللي يختاره المصمم)، والزخرفة نجوم بدل رموز العناصر */
  const GEAR = b.kind === 'weapon' || b.kind === 'arti';
  const gearEl = GEAR ? BM.themeEl(b) : null;
  const t = (b.kind === 'domain' && BM.DOMAIN_THEME) || BM.elements[GEAR ? gearEl : b.element] || BM.elements.geo;
  const F = BM.fonts[b.font] || BM.fonts.times;
  const A = { c, b, t, F, W, H, hits: [], hexA: U.hexA };

  A.font = (w, s, title) => { c.font = `${Math.min(w, F.maxW || 900)} ${s}px ${title ? F.title : F.body}`; };
  A.text = (s, x, y, align = 'center', maxW) => {
    s = String(s ?? ''); c.direction = U.isAr(s) ? 'rtl' : 'ltr'; c.textAlign = align;
    if (maxW && c.measureText(s).width > maxW) { while (s.length > 1 && c.measureText(s + '…').width > maxW) s = s.slice(0, -1); s += '…'; }
    c.fillText(s, x, y);
  };
  A.fit = (s, w, start, min, maxW, title) => { let z = start; for (;;) { A.font(w, z, title); if (z <= min || c.measureText(s).width <= maxW) break; z -= 2; } return z; };
  /* نص طويل: يصغر الخط أول، وإذا ما كفى ينقسم سطرين بخط أصغر. النقاط (…) آخر حل بس */
  A.layout = (s, maxW, size, min, weight = 700, maxLines = 2) => {
    s = String(s ?? '');
    for (let z = size; z >= Math.max(min, size * .8); z--) { A.font(weight, z); if (c.measureText(s).width <= maxW) return { size: z, lines: [s] }; }
    if (maxLines > 1 && /\s/.test(s.trim())) for (let z = Math.round(size * .92); z >= min; z--) {
      A.font(weight, z); const ls = A.wrapAll(s, maxW);
      if (ls.length <= maxLines && ls.every(l => c.measureText(l).width <= maxW)) return { size: z, lines: ls };
    }
    for (let z = Math.round(size * .8); z >= min; z--) { A.font(weight, z); if (c.measureText(s).width <= maxW) return { size: z, lines: [s] }; }
    A.font(weight, min); return { size: min, lines: maxLines > 1 && /\s/.test(s.trim()) ? A.wrap(s, maxW, maxLines) : [s] };
  };
  /* يرسم نتيجة layout. y = مكان السطر الأخير، والأسطر اللي قبله تطلع فوقه */
  A.lines = (L, x, y, align = 'center', maxW, weight = 700) => {
    A.font(weight, L.size); const lh = Math.round(L.size * 1.18);
    L.lines.forEach((l, j) => A.text(l, x, y - (L.lines.length - 1 - j) * lh, align, maxW));
    return (L.lines.length - 1) * lh;
  };
  A.wrapAll = (s, maxW) => {
    const words = String(s || '').split(/\s+/).filter(Boolean), out = []; let line = '';
    for (const w of words) { const tt = line ? line + ' ' + w : w; if (c.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }
    if (line) out.push(line); return out;
  };
  A.wrap = (s, maxW, lines) => {
    const words = String(s || '').split(/\s+/).filter(Boolean), out = []; let line = '';
    for (const w of words) { const tt = line ? line + ' ' + w : w; if (c.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }
    if (line) out.push(line);
    if (out.length > lines) { out.length = lines; out[lines - 1] += '…'; }
    return out;
  };
  A.rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  A.glyph = (x, y, s, col, el) => {
    if (GEAR && !el) { // نجمة رباعية بدل رمز العنصر
      c.save(); const a = /rgba\([^)]*,\s*([\d.]+)\)/.exec(col || ''); if (a) c.globalAlpha *= +a[1]; A.spark(x, y, s * 1.1, a ? '#ffffff' : col); c.globalAlpha *= .6; A.spark(x, y, s * .45, a ? '#ffffff' : col); c.restore(); return;
    }
    BM.glyph(c, el || b.element, x, y, s, col);
  };
  A.star = (x, y, r, col) => { c.save(); c.fillStyle = col; c.shadowColor = U.hexA('#ffcf4a', .6); c.shadowBlur = 12; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); c.restore(); };
  A.spark = (x, y, s, col) => { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s); c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill(); c.restore(); };
  A.plane = (x, y, s, col) => { c.save(); c.fillStyle = col; c.beginPath(); c.moveTo(x - s, y - s * .1); c.lineTo(x + s, y - s * .8); c.lineTo(x + s * .55, y + s * .8); c.lineTo(x + s * .05, y + s * .25); c.closePath(); c.fill(); c.restore(); };
  A.dashed = (x, y, w, h, r) => { c.save(); c.setLineDash([6, 6]); A.rr(x, y, w, h, r ?? 12); c.strokeStyle = U.hexA(t.light, .28); c.lineWidth = 2; c.stroke(); c.restore(); };

  /* box: {x,y,w,h, fit:'contain'|'cover', shape:'rect'|'circle'|'none', r, fade:{b,r}, label, ph(), nohit} */
  A.img = (path, bx) => {
    const ob = U.getP(b, path) || {};
    if (!bx.nohit) { const m = c.getTransform(); A.hits.push({ path, label: bx.label || '', x: bx.x + m.e, y: bx.y + m.f, w: bx.w, h: bx.h, shape: bx.shape || 'rect', r: bx.r ?? 12 }); }
    const im = BM.getImg(ob.src);
    // الميلان (بالدرجات) حول نص الصورة
    const rot = (g, cx, cy) => { const r = +ob.r || 0; if (r) { g.translate(cx, cy); g.rotate(r * Math.PI / 180); g.translate(-cx, -cy); } };
    if (!im) { bx.ph && bx.ph(); return false; }
    const k = (bx.fit === 'cover' ? Math.max : Math.min)(bx.w / im.naturalWidth, bx.h / im.naturalHeight) * (+ob.s || 1);
    const dw = im.naturalWidth * k, dh = im.naturalHeight * k;
    const dx = bx.x + (bx.w - dw) / 2 + (+ob.x || 0), dy = bx.y + (bx.h - dh) / 2 + (+ob.y || 0);
    if (bx.fade) {
      const T = c.getTransform(), sc = Math.max(1, Math.hypot(T.a, T.b)); // بالتحميل عالي الدقة اللوحة المؤقتة تكبر معه
      const oc = document.createElement('canvas'); oc.width = Math.ceil(bx.w * sc); oc.height = Math.ceil(bx.h * sc);
      const g = oc.getContext('2d'); g.imageSmoothingQuality = c.imageSmoothingQuality; g.scale(sc, sc); rot(g, dx - bx.x + dw / 2, dy - bx.y + dh / 2); g.drawImage(im, dx - bx.x, dy - bx.y, dw, dh);
      g.globalCompositeOperation = 'destination-in';
      let m = g.createLinearGradient(0, 0, 0, bx.h); m.addColorStop(0, '#000'); m.addColorStop(bx.fade.b, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, bx.w, bx.h);
      m = g.createLinearGradient(0, 0, bx.w, 0); m.addColorStop(0, '#000'); m.addColorStop(bx.fade.r, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, bx.w, bx.h);
      c.drawImage(oc, bx.x, bx.y, bx.w, bx.h); return true;
    }
    c.save();
    if (bx.shape === 'circle') { c.beginPath(); c.arc(bx.x + bx.w / 2, bx.y + bx.h / 2, bx.w / 2, 0, 7); c.clip(); }
    else if (bx.shape !== 'none') { A.rr(bx.x, bx.y, bx.w, bx.h, bx.r ?? 12); c.clip(); }
    rot(c, dx + dw / 2, dy + dh / 2); c.drawImage(im, dx, dy, dw, dh); c.restore(); return true;
  };

  /* الخلفية: تدرج العنصر + صورة خلفية اختيارية مع تعتيم */
  A.background = (style = 'diag') => {
    let g = style === 'radial' ? c.createRadialGradient(W * .3, H * .2, 50, W * .5, H * .5, H) : c.createLinearGradient(0, 0, W * .3, H);
    g.addColorStop(0, t.bg2); g.addColorStop(.5, t.bg); g.addColorStop(1, t.bg);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (A.img('bg', { x: 0, y: 0, w: W, h: H, fit: 'cover', shape: 'none', label: 'الخلفية', nohit: !BM.bgEdit })) {
      c.fillStyle = U.hexA(t.bg, U.clamp(+b.bg.dim, 0, .95)); c.fillRect(0, 0, W, H);
    }
  };

  /* يرسم كل التأثيرات المفعّلة في طبقة معيّنة: back (ورا الأقسام) أو front (فوقها) */
  A.effects = layer => {
    Object.values(BM.effects).filter(e => e.layer === layer).sort((p, q) => (p.order || 0) - (q.order || 0)).forEach(e => {
      const s = Object.assign({}, e.defaults, (b.fx || {})[e.id]);
      if (!s.on) return;
      const color = s.auto === false && s.color ? s.color : (e.autoColor ? e.autoColor(t) : t.acc);
      c.save(); e.draw(A, { amt: +s.amt, color, rand: U.rng(e.seed || 7) }); c.restore();
    });
  };

  A.watermark = () => {
    const wt = b.channel || b.designer; if (!b.wm || !wt) return;
    c.save(); c.globalAlpha = U.clamp(+b.wmOp || .05, 0, .4); c.fillStyle = t.light; A.font(900, 30);
    c.translate(W / 2, H / 2); c.rotate(-Math.PI / 6);
    const step = c.measureText(wt).width + 140;
    for (let y = -H; y < H; y += 150) for (let x = -W * 1.2 + ((y / 150) % 2 ? step / 2 : 0); x < W * 1.2; x += step) A.text(wt, x, y, 'center');
    c.restore();
  };
  /* مسودة: البنر لسا ما خلص. يتظلل وعليه شريط «لسا ما خلص»، بالمعاينة والتحميل والصورة المصغرة */
  A.draft = () => {
    if (!b.draft) return;
    c.save();
    c.fillStyle = 'rgba(8,6,14,.58)'; c.fillRect(0, 0, W, H);
    c.translate(W / 2, H / 2); c.rotate(-Math.PI / 10);
    const bw = W * 1.7, bh = 168, st = 18;
    c.fillStyle = '#f5c518'; c.fillRect(-bw / 2, -bh / 2, bw, bh);
    c.fillStyle = '#16120a';
    for (let x = -bw / 2; x < bw / 2; x += 56) for (const y of [-bh / 2, bh / 2 - st]) {
      c.beginPath(); c.moveTo(x, y + st); c.lineTo(x + 24, y); c.lineTo(x + 44, y); c.lineTo(x + 20, y + st); c.closePath(); c.fill();
    }
    A.font(900, 76, true); A.text('لسا ما خلص', 0, 28, 'center');
    c.restore();
  };
  return A;
};
