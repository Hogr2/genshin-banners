/* رموز العنصر متناثرة */
BM.addEffect({ id: 'glyphs', name: 'رموز العنصر', layer: 'back', order: 5, seed: 11, defaults: { on: true, amt: .6 },
  draw(A, { amt, color, rand }) {
    const n = Math.round(50 * amt);
    for (let i = 0; i < n; i++) { const x = rand() * A.W, y = rand() * A.H, s = 6 + rand() * 18; A.c.globalAlpha = .12 + rand() * .35; A.glyph(x, y, s, color); }
  } });
