/* توهج خلف الشخصية وفي الزاوية */
BM.addEffect({ id: 'glow', name: 'توهج', layer: 'back', order: 1, defaults: { on: true, amt: .8 },
  draw(A, { amt, color }) {
    const c = A.c;
    [[300, 230, 560, .5], [1000, A.H - 100, 500, .2]].forEach(([x, y, r, a]) => {
      const g = c.createRadialGradient(x, y, 10, x, y, r);
      g.addColorStop(0, A.hexA(color, a * amt)); g.addColorStop(1, A.hexA(color, 0));
      c.fillStyle = g; c.fillRect(0, 0, A.W, A.H);
    });
  } });
