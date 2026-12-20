/* دوائر ضوء ضبابية */
BM.addEffect({ id: 'bokeh', name: 'أضواء ضبابية', layer: 'back', order: 4, seed: 33, defaults: { on: true, amt: .5 },
  draw(A, { amt, color, rand }) {
    const c = A.c, n = Math.round(22 * amt);
    for (let i = 0; i < n; i++) {
      const x = rand() * A.W, y = rand() * A.H, r = 14 + rand() * 46, a = .08 + rand() * .2;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, A.hexA(color, a)); g.addColorStop(.7, A.hexA(color, a * .4)); g.addColorStop(1, A.hexA(color, 0));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
  } });
