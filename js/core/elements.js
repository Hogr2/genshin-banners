/* العناصر وألوانها. petal = لون البتلات التلقائي */
BM.addElement('pyro',    { ar: 'بايرو',  acc: '#ff7a45', light: '#ffd9c7', bg: '#160b08', bg2: '#33130c', petal: '#ffb08a' });
BM.addElement('hydro',   { ar: 'هيدرو',  acc: '#3fb4ff', light: '#d2ecff', bg: '#081019', bg2: '#0f2740', petal: '#bfe6ff' });
BM.addElement('anemo',   { ar: 'أنيمو',  acc: '#4fe0c0', light: '#d3f8ef', bg: '#081512', bg2: '#10332b', petal: '#c8f5e6' });
BM.addElement('electro', { ar: 'إلكترو', acc: '#b98aff', light: '#ebdcff', bg: '#100b1a', bg2: '#271a45', petal: '#e3c9ff' });
BM.addElement('dendro',  { ar: 'دندرو',  acc: '#9be15d', light: '#e5f7cc', bg: '#0d1408', bg2: '#1f3412', petal: '#d6f0a8' });
BM.addElement('cryo',    { ar: 'كرايو',  acc: '#8fe6ff', light: '#e0f8ff', bg: '#0a1219', bg2: '#142c40', petal: '#e6f9ff' });
BM.addElement('geo',     { ar: 'جيو',    acc: '#f0b94a', light: '#f8e6bd', bg: '#140e08', bg2: '#33220f', petal: '#ffc2d1' });

/* ثيم الدومينات: أزرق غامق نجمي والزخرفة ذهبية. ما ينضاف للعناصر عشان ما يطلع بقائمة عناصر الشخصيات */
BM.DOMAIN_THEME = { ar: 'ليلي', acc: '#f2cf7a', light: '#dde5ff', bg: '#060a22', bg2: '#1a2a6e', petal: '#ffffff' };

/* أيقونات العناصر الأصلية من اللعبة (assets/elements). لو ما تحمّلت، نرسم رمز بسيط بداله */
BM.elemImg = {};
Object.keys(BM.elements).forEach(k => {
  const im = new Image(); im.onload = () => { BM.render && BM.render(); }; im.src = `assets/elements/${k}.png`; BM.elemImg[k] = im;
});
BM.glyph = function (c, el, x, y, s, col) {
  const im = BM.elemImg[el] || BM.elemImg.cryo;
  if (im && im.complete && im.naturalWidth) {
    const a = /rgba\([^)]*,\s*([\d.]+)\)/.exec(col || ''), d = s * 2.2;
    c.save(); if (a) c.globalAlpha *= +a[1]; c.drawImage(im, x - d / 2, y - d / 2, d, d); c.restore(); return;
  }
  BM.glyphLine(c, el, x, y, s, col);
};
BM.glyphLine = function (c, el, x, y, s, col) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(1.2, s * .14);
  const L = (pts) => { c.beginPath(); pts.forEach(([a, b], i) => i ? c.lineTo(x + a * s, y + b * s) : c.moveTo(x + a * s, y + b * s)); };
  const dot = (a, b, r) => { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, 7); c.fill(); };
  if (el === 'geo') { // كريستالة: معين بداخله معين وخطوط الأوجه
    L([[0, -1], [.78, 0], [0, 1], [-.78, 0]]); c.closePath(); c.stroke();
    L([[0, -.46], [.36, 0], [0, .46], [-.36, 0]]); c.closePath(); c.stroke();
    c.lineWidth *= .7; L([[0, -1], [0, -.46]]); c.stroke(); L([[0, 1], [0, .46]]); c.stroke(); L([[.78, 0], [.36, 0]]); c.stroke(); L([[-.78, 0], [-.36, 0]]); c.stroke();
  } else if (el === 'pyro') { // شعلة: إطار خارجي وشعلة صغيرة داخلها
    c.beginPath(); c.moveTo(x, y - s); c.bezierCurveTo(x + s * .25, y - s * .55, x + s * .82, y - s * .3, x + s * .72, y + s * .32);
    c.bezierCurveTo(x + s * .64, y + s * .8, x + s * .3, y + s, x, y + s); c.bezierCurveTo(x - s * .3, y + s, x - s * .64, y + s * .8, x - s * .72, y + s * .32);
    c.bezierCurveTo(x - s * .8, y - s * .12, x - s * .45, y - s * .3, x - s * .32, y - s * .62); c.bezierCurveTo(x - s * .2, y - s * .3, x - s * .1, y - s * .5, x, y - s); c.stroke();
    c.beginPath(); c.moveTo(x, y - s * .05); c.bezierCurveTo(x + s * .38, y + s * .25, x + s * .3, y + s * .72, x, y + s * .72); c.bezierCurveTo(x - s * .3, y + s * .72, x - s * .38, y + s * .25, x, y - s * .05); c.stroke();
  } else if (el === 'hydro') { // قطرة مع لمعة وموجة
    c.beginPath(); c.moveTo(x, y - s); c.bezierCurveTo(x + s * .3, y - s * .5, x + s * .75, y - s * .05, x + s * .75, y + s * .3); c.arc(x, y + s * .3, s * .75, 0, Math.PI); c.bezierCurveTo(x - s * .75, y - s * .05, x - s * .3, y - s * .5, x, y - s); c.stroke();
    c.beginPath(); c.arc(x, y + s * .3, s * .45, Math.PI * .95, Math.PI * 1.35); c.stroke();
    c.lineWidth *= .8; c.beginPath(); c.moveTo(x - s * .42, y + s * .52); c.quadraticCurveTo(x - s * .2, y + s * .36, x, y + s * .52); c.quadraticCurveTo(x + s * .2, y + s * .68, x + s * .42, y + s * .52); c.stroke();
  } else if (el === 'anemo') { // دوامة هوا: ثلاث لفات
    for (let k = 0; k < 3; k++) {
      const a = k * Math.PI * 2 / 3 - Math.PI / 2; c.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24, r = s * (.22 + .78 * u), t = a + u * 2.4; i ? c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r) : c.moveTo(x + Math.cos(t) * r, y + Math.sin(t) * r); }
      c.stroke();
    }
    dot(0, 0, .1);
  } else if (el === 'electro') { // برق مع شرارتين
    L([[.22, -1], [-.5, .1], [-.02, .1], [-.26, 1], [.55, -.16], [.06, -.16]]); c.closePath(); c.stroke();
    c.lineWidth *= .75; L([[.62, -.72], [.82, -.92]]); c.stroke(); L([[-.62, .7], [-.82, .9]]); c.stroke();
  } else if (el === 'dendro') { // ورقة مع عرق وعروق جانبية
    c.beginPath(); c.moveTo(x, y - s); c.quadraticCurveTo(x + s * .95, y - s * .1, x, y + s * .8); c.quadraticCurveTo(x - s * .95, y - s * .1, x, y - s); c.stroke();
    L([[0, -.72], [0, 1]]); c.stroke(); c.lineWidth *= .75;
    [[-.32, .3], [-.05, .45]].forEach(([y0, len]) => { L([[0, y0 + .22], [len * .9, y0]]); c.stroke(); L([[0, y0 + .22], [-len * .9, y0]]); c.stroke(); });
  } else { // ندفة جليد
    c.lineWidth = Math.max(1.2, s * .15); c.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3, dx = Math.cos(a), dy = Math.sin(a), bx = x + dx * s * .6, by = y + dy * s * .6;
      c.moveTo(x, y); c.lineTo(x + dx * s, y + dy * s);
      c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + .7) * s * .28, by + Math.sin(a + .7) * s * .28);
      c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - .7) * s * .28, by + Math.sin(a - .7) * s * .28);
    }
    c.stroke();
  }
  c.restore();
};
