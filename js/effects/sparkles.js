/* لمعات صغيرة */
BM.addEffect({ id: 'sparkles', name: 'لمعات', layer: 'front', order: 3, seed: 61, defaults: { on: true, amt: .6 },
  autoColor: t => t.light,
  draw(A, { amt, color, rand }) {
    const n = Math.round(26 * amt);
    for (let i = 0; i < n; i++) {
      const x = rand() < .5 ? rand() * 90 : A.W - rand() * 90, y = rand() * A.H, s = 3 + rand() * 9;
      A.c.globalAlpha = .4 + rand() * .6; A.c.shadowColor = color; A.c.shadowBlur = 8; A.spark(x, y, s, color);
    }
  } });
