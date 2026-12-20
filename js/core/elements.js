/* العناصر وألوانها. petal = لون البتلات التلقائي */
BM.addElement('pyro',    { ar: 'بايرو',  acc: '#ff7a45', light: '#ffd9c7', bg: '#160b08', bg2: '#33130c', petal: '#ffb08a' });
BM.addElement('hydro',   { ar: 'هيدرو',  acc: '#3fb4ff', light: '#d2ecff', bg: '#081019', bg2: '#0f2740', petal: '#bfe6ff' });
BM.addElement('anemo',   { ar: 'أنيمو',  acc: '#4fe0c0', light: '#d3f8ef', bg: '#081512', bg2: '#10332b', petal: '#c8f5e6' });
BM.addElement('electro', { ar: 'إلكترو', acc: '#b98aff', light: '#ebdcff', bg: '#100b1a', bg2: '#271a45', petal: '#e3c9ff' });
BM.addElement('dendro',  { ar: 'دندرو',  acc: '#9be15d', light: '#e5f7cc', bg: '#0d1408', bg2: '#1f3412', petal: '#d6f0a8' });
BM.addElement('cryo',    { ar: 'كرايو',  acc: '#8fe6ff', light: '#e0f8ff', bg: '#0a1219', bg2: '#142c40', petal: '#e6f9ff' });
BM.addElement('geo',     { ar: 'جيو',    acc: '#f0b94a', light: '#f8e6bd', bg: '#140e08', bg2: '#33220f', petal: '#ffc2d1' });

/* رموز العناصر: أشكال بسيطة مرسومة، مو أيقونات اللعبة */
BM.glyph = function (c, el, x, y, s, col) {
  c.save(); c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
  if (el === 'geo') {
    c.moveTo(x, y - s); c.lineTo(x + s * .8, y); c.lineTo(x, y + s); c.lineTo(x - s * .8, y); c.closePath(); c.fill();
    c.beginPath(); c.fillStyle = 'rgba(0,0,0,.35)'; c.moveTo(x, y - s * .45); c.lineTo(x + s * .36, y); c.lineTo(x, y + s * .45); c.lineTo(x - s * .36, y); c.closePath(); c.fill();
  } else if (el === 'pyro') {
    c.moveTo(x, y - s); c.bezierCurveTo(x + s * .95, y - s * .15, x + s * .75, y + s, x, y + s); c.bezierCurveTo(x - s * .75, y + s, x - s * .95, y - s * .15, x, y - s); c.fill();
    c.beginPath(); c.fillStyle = 'rgba(0,0,0,.3)'; c.moveTo(x, y); c.bezierCurveTo(x + s * .4, y + s * .35, x + s * .3, y + s * .8, x, y + s * .8); c.bezierCurveTo(x - s * .3, y + s * .8, x - s * .4, y + s * .35, x, y); c.fill();
  } else if (el === 'hydro') {
    c.moveTo(x, y - s); c.bezierCurveTo(x + s * .25, y - s * .45, x + s * .72, y - s * .05, x + s * .72, y + s * .3); c.arc(x, y + s * .3, s * .72, 0, Math.PI); c.bezierCurveTo(x - s * .72, y - s * .05, x - s * .25, y - s * .45, x, y - s); c.fill();
  } else if (el === 'anemo') {
    c.lineWidth = s * .24; for (let k = 0; k < 3; k++) { const a = k * 2.094; c.beginPath(); c.arc(x, y, s * .62, a, a + 1.5); c.stroke(); }
    c.beginPath(); c.arc(x, y, s * .18, 0, 7); c.fill();
  } else if (el === 'electro') {
    [[.25, -1], [-.55, .12], [-.05, .12], [-.28, 1], [.58, -.18], [.08, -.18]].forEach(([a, b], i) => i ? c.lineTo(x + a * s, y + b * s) : c.moveTo(x + a * s, y + b * s)); c.closePath(); c.fill();
  } else if (el === 'dendro') {
    c.moveTo(x, y - s); c.quadraticCurveTo(x + s * .95, y, x, y + s); c.quadraticCurveTo(x - s * .95, y, x, y - s); c.fill();
    c.beginPath(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = s * .1; c.moveTo(x, y - s * .75); c.lineTo(x, y + s * .75); c.stroke();
  } else {
    c.lineWidth = s * .15;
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
