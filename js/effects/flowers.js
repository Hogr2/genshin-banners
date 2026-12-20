/* زهور في الزوايا */
BM.flower = function (c, x, y, r, rot, col) {
  for (let i = 0; i < 5; i++) { const a = rot + i * Math.PI * 2 / 5; BM.petal(c, x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .55, a + Math.PI / 2, col); }
  c.save(); c.fillStyle = '#ffe08a'; for (let i = 0; i < 6; i++) { const a = i * 1.05; c.beginPath(); c.arc(x + Math.cos(a) * r * .15, y + Math.sin(a) * r * .15, r * .06, 0, 7); c.fill(); }
  c.fillStyle = '#e88aa4'; c.beginPath(); c.arc(x, y, r * .1, 0, 7); c.fill(); c.restore();
};
BM.addEffect({ id: 'flowers', name: 'زهور في الزوايا', layer: 'front', order: 2, colorable: true, defaults: { on: true, amt: .7, auto: true, color: '#ffb3c7' },
  autoColor: t => t.petal,
  draw(A, { amt, color }) {
    const c = A.c, k = .6 + amt * .6;
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 10;
    [[1040, 30, 46, .3], [985, 72, 26, 1.1], [50, A.H - 60, 50, .8], [108, A.H - 20, 28, .2], [1030, A.H - 120, 34, 1.4], [20, 380, 22, .5]]
      .forEach(([x, y, r, rot], i) => { if (i < 2 + Math.round(amt * 4)) BM.flower(c, x, y, r * k, rot, color); });
  } });
