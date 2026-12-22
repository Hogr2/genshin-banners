/* قالب زجاجي: أقسام شفافة وعناوين بخط مضيء، بدون شريط فاتح */
BM.addTemplate({
  id: 'glass', name: 'زجاجي', desc: 'أقسام شفافة وأخف',
  height: b => BM.layouts.cardsHeight(b),
  draw(A) {
    const { c, t, hexA } = A;
    BM.layouts.cards(A, {
      bg: 'radial',
      rarity: { 5: [hexA('#e0a04a', .35), hexA('#e0a04a', .7)], 4: [hexA('#9a78d4', .3), hexA('#9a78d4', .65)], 3: [hexA('#5d8fc4', .3), hexA('#5d8fc4', .65)] },
      panel(A, x, y, w, h, ar, en) {
        c.save();
        A.rr(x, y, w, h, 26); c.fillStyle = hexA(t.bg, .5); c.fill();
        const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, hexA(t.light, .1)); g.addColorStop(1, hexA(t.light, .02)); c.fillStyle = g; c.fill();
        c.strokeStyle = hexA(t.light, .25); c.lineWidth = 1.5; c.stroke();
        const lg = c.createLinearGradient(x + 30, 0, x + w - 30, 0); lg.addColorStop(0, hexA(t.acc, 0)); lg.addColorStop(.5, hexA(t.acc, .9)); lg.addColorStop(1, hexA(t.acc, 0));
        c.fillStyle = lg; c.fillRect(x + 30, y + 52, w - 60, 2);
        A.font(700, 28); const aw = c.measureText(ar).width; A.font(400, 19); const ew = c.measureText(en).width;
        const sx = x + w / 2 + (aw + (en ? ew + 24 : 0)) / 2;
        c.textBaseline = 'middle'; c.shadowColor = hexA(t.acc, .7); c.shadowBlur = 14;
        c.fillStyle = '#fff'; A.font(700, 28); A.text(ar, sx, y + 28, 'right');
        c.shadowBlur = 0; c.fillStyle = t.acc; A.font(400, 19); A.text(en, sx - aw - 24, y + 30, 'right');
        c.textBaseline = 'alphabetic'; c.restore();
      },
      pill(A, x, y, w, h) { A.rr(x, y, w, h, h / 2); c.fillStyle = hexA(t.light, .1); c.fill(); c.strokeStyle = hexA(t.light, .45); c.lineWidth = 1.5; c.stroke(); }
    });
  }
});
