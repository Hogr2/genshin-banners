/* خطوط منحنية ناعمة تقطع الخلفية */
BM.addEffect({ id: 'ribbons', name: 'خطوط منحنية', layer: 'back', order: 3, defaults: { on: true, amt: .7 },
  draw(A, { amt, color }) {
    const c = A.c; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { c.strokeStyle = A.hexA(color, (.3 - i * .08) * amt); c.lineWidth = 4 - i; c.beginPath(); c.moveTo(-40, 330 + i * 46); c.bezierCurveTo(380, 150 + i * 30, 700, 620, 1130, 300 + i * 50); c.stroke(); }
    for (let i = 0; i < 2; i++) { c.strokeStyle = A.hexA(color, (.24 - i * .08) * amt); c.lineWidth = 3 - i; c.beginPath(); const B = A.H - 1350; c.moveTo(-40, B + 1300 - i * 40); c.bezierCurveTo(300, B + 1150, 760, B + 1380, 1130, B + 1180 + i * 40); c.stroke(); }
  } });
