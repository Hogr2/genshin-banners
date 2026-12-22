/* القالب الكلاسيكي: أقسام بعناوين فاتحة (مثل التصميم اللي اعتمدتوه) */
BM.addTemplate({
  id: 'classic', name: 'كلاسيكي', desc: 'عناوين فاتحة وأقسام واضحة',
  height: b => BM.layouts.cardsHeight(b),
  draw(A) {
    const { c, t, hexA } = A;
    BM.layouts.cards(A, {
      bg: 'diag',
      rarity: { 5: ['#9a5a24', '#e0a04a'], 4: ['#5b4291', '#9a78d4'], 3: ['#355b8a', '#5d8fc4'] },
      panel(A, x, y, w, h, ar, en) {
        c.save();
        A.rr(x, y, w, h, 22); c.fillStyle = hexA(t.bg, .86); c.fill();
        c.save(); c.clip();
        const g = c.createLinearGradient(0, y, 0, y + 54); g.addColorStop(0, t.light); g.addColorStop(1, hexA(t.light, .82));
        c.fillStyle = g; c.fillRect(x, y, w, 54); c.fillStyle = hexA(t.acc, .9); c.fillRect(x, y + 54, w, 2);
        c.restore();
        A.rr(x, y, w, h, 22); c.strokeStyle = hexA(t.acc, .6); c.lineWidth = 2; c.stroke();
        A.font(700, 28); const aw = c.measureText(ar).width; A.font(400, 20); const ew = c.measureText(en).width;
        const sx = x + w / 2 + (aw + (en ? ew + 70 : 30)) / 2;
        A.spark(sx - 11, y + 28, 11, t.bg);
        c.fillStyle = t.bg; c.textBaseline = 'middle';
        A.font(700, 28); A.text(ar, sx - 30, y + 30, 'right');
        if (en) { c.fillStyle = hexA(t.bg, .45); c.fillRect(sx - 30 - aw - 15, y + 16, 2, 24); }
        c.fillStyle = t.bg; A.font(400, 20); A.text(en, sx - 30 - aw - 30, y + 29, 'right');
        c.textBaseline = 'alphabetic'; c.restore();
      },
      pill(A, x, y, w, h) { A.rr(x, y, w, h, h / 2); c.fillStyle = hexA(t.acc, .2); c.fill(); c.strokeStyle = hexA(t.acc, .85); c.lineWidth = 2; c.stroke(); }
    });
  }
});
