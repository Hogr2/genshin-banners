/* بتلات متطايرة على الأطراف */
BM.petal = function (c, x, y, s, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#fff'); g.addColorStop(.35, col); g.addColorStop(1, col);
  c.fillStyle = g; c.beginPath();
  c.moveTo(0, s); c.bezierCurveTo(s * .9, s * .4, s * .75, -s * .7, s * .18, -s);
  c.lineTo(0, -s * .72); c.lineTo(-s * .18, -s);
  c.bezierCurveTo(-s * .75, -s * .7, -s * .9, s * .4, 0, s); c.fill(); c.restore();
};
BM.addEffect({ id: 'petals', name: 'بتلات متطايرة', layer: 'front', order: 1, seed: 47, colorable: true, defaults: { on: true, amt: .6, auto: true, color: '#ffb3c7' },
  autoColor: t => t.petal,
  draw(A, { amt, color, rand }) {
    const n = Math.round(30 * amt);
    for (let i = 0; i < n; i++) {
      const side = rand(); let x, y;
      if (side < .3) { x = rand() * 70; y = rand() * A.H; }
      else if (side < .6) { x = A.W - rand() * 70; y = rand() * A.H; }
      else if (side < .8) { x = rand() * A.W; y = A.H - rand() * 90; }
      else { x = 560 + rand() * 480; y = rand() * 46; }
      A.c.globalAlpha = .55 + rand() * .45;
      BM.petal(A.c, x, y, 8 + rand() * 12, rand() * 6.3, color);
    }
  } });
