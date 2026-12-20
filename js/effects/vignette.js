/* تعتيم الأطراف */
BM.addEffect({ id: 'vignette', name: 'تعتيم الأطراف', layer: 'back', order: 9, defaults: { on: true, amt: .5 },
  autoColor: t => t.bg,
  draw(A, { amt, color }) {
    const c = A.c, g = c.createRadialGradient(A.W / 2, A.H / 2, A.H * .35, A.W / 2, A.H / 2, A.H * .8);
    g.addColorStop(0, A.hexA(color, 0)); g.addColorStop(1, A.hexA(color, .85 * amt));
    c.fillStyle = g; c.fillRect(0, 0, A.W, A.H);
  } });
