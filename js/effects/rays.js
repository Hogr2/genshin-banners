/* أشعة ضوء نازلة من فوق */
BM.addEffect({ id: 'rays', name: 'أشعة ضوء', layer: 'back', order: 2, seed: 21, defaults: { on: false, amt: .5 },
  autoColor: t => t.light,
  draw(A, { amt, color, rand }) {
    const c = A.c; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const x = 80 + rand() * 600, w = 40 + rand() * 90, a = (.05 + rand() * .07) * amt;
      const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, A.hexA(color, a)); g.addColorStop(1, A.hexA(color, 0));
      c.fillStyle = g; c.beginPath(); c.moveTo(x, -10); c.lineTo(x + w, -10); c.lineTo(x + w + 380, 900); c.lineTo(x + 380 - w * .3, 900); c.closePath(); c.fill();
    }
  } });
