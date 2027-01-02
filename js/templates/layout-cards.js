/* تخطيط "البطاقات": نفس ترتيب الأقسام، والشكل يتغير حسب الـ skin اللي يمرره القالب */
BM.layouts.cards = function (A, skin) {
  if (A.b.kind === 'mats') return BM.layouts.mats(A, skin);
  if (A.b.kind === 'syn') return BM.layouts.syn(A, skin);
  if (A.b.kind === 'domain') return BM.layouts.domain(A);
  if (A.b.kind === 'cons') return BM.layouts.cons(A, skin);
  if (A.b.kind === 'weapon' || A.b.kind === 'arti') return BM.layouts.gear(A, skin);
  BM.layouts.head(A, skin);
  BM.layouts.buildBody(A, skin);
};

/* الجزء العلوي المشترك بين البيلد والتبليد: الخلفية، صورة الشخصية، الاسم، النجوم، الشارات، شعار العنصر */
BM.layouts.head = function (A, skin) {
  const { c, b, t, hexA } = A;
  A.background(skin.bg);
  A.effects('back');

  /* صورة الشخصية */
  A.img('char', { x: 0, y: 0, w: 660, h: 500, fit: 'cover', shape: 'none', fade: { b: .72, r: .78 }, label: 'صورة الشخصية',
    ph: () => {
      c.save(); c.fillStyle = hexA(t.light, .14);
      c.beginPath(); c.arc(300, 170, 78, 0, 7); c.fill();
      c.beginPath(); c.moveTo(150, 390); c.quadraticCurveTo(160, 270, 300, 262); c.quadraticCurveTo(440, 270, 450, 390); c.closePath(); c.fill();
      c.fillStyle = hexA(t.light, .6); A.font(700, 24); A.text('اضغط هنا لرفع صورة الشخصية', 300, 365); c.restore();
    } });

  /* الاسم والنجوم */
  const cx = 780;
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.fillStyle = '#fffaf0';
  const nAr = b.nameAr || 'اسم الشخصية'; A.fit(nAr, 700, 112, 56, 340); A.text(nAr, cx, 150);
  c.fillStyle = t.light; const nEn = b.nameEn || 'Name'; A.fit(nEn, 700, 60, 30, 400, true); A.text(nEn, cx, 218);
  c.restore();
  const n = +b.rarity || 5, sg = 46; for (let i = 0; i < n; i++) A.star(cx - (n - 1) * sg / 2 + i * sg, 264, 19, '#ffd257');

  const pills = (b.kind === 'mats' ? [(b.mats || {}).lv, (b.mats || {}).tl] : b.kind === 'cons' ? ['شرح الكونستليشن'] : [b.role, b.weaponType]).filter(Boolean);
  A.font(700, 24); const pw = pills.map((p, i) => c.measureText(p).width + (i ? 44 : 84)); const gap = 14;
  let px = cx + (pw.reduce((a, v) => a + v, 0) + gap * (pills.length - 1)) / 2;
  pills.forEach((p, i) => {
    const w = pw[i]; skin.pill(A, px - w, 302, w, 48);
    c.fillStyle = '#fff6ea'; c.textBaseline = 'middle'; A.font(700, 24);
    if (i === 0) { A.glyph(px - 30, 326, 13, t.acc); A.text(p, px - 52, 328, 'right'); } else A.text(p, px - w / 2, 328);
    c.textBaseline = 'alphabetic'; px -= w + gap;
  });

  /* شعار العنصر */
  c.save(); c.translate(1012, 124); c.rotate(Math.PI / 4); A.rr(-36, -36, 72, 72, 10);
  /* خلفية غامقة شبه سودا مع ظل خفيف بلون العنصر */
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 4;
  let g = c.createLinearGradient(-36, -36, 36, 36); g.addColorStop(0, '#14181d'); g.addColorStop(1, '#040506'); c.fillStyle = g; c.fill();
  c.shadowColor = 'transparent';
  g = c.createRadialGradient(0, 0, 4, 0, 0, 46); g.addColorStop(0, hexA(t.acc, .22)); g.addColorStop(1, hexA(t.acc, 0)); c.fillStyle = g; c.fill();
  c.strokeStyle = t.acc; c.lineWidth = 3; c.stroke(); A.rr(-27, -27, 54, 54, 6); c.strokeStyle = hexA(t.acc, .45); c.lineWidth = 1.5; c.stroke(); c.restore();
  c.save(); c.shadowColor = hexA(t.acc, .7); c.shadowBlur = 14; A.glyph(1012, 124, 21, '#ffffff'); c.restore();
  [[1012, 62], [1012, 186], [950, 124], [1074, 124]].forEach(([x, y]) => A.spark(x, y, 7, t.acc));
};

BM.layouts.buildBody = function (A, skin) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2'; let g;
  /* الأسلحة */
  const G = BM.layouts.weaponGeom(b), dy = G.dy, colW = 235, S = G.S;
  skin.panel(A, 40, 390, 1000, G.panelH, 'الأسلحة', 'Weapons');
  b.weapons.forEach((wp, i) => {
    const row = Math.floor(i / 4), col = i % 4, inRow = Math.min(4, b.weapons.length - row * 4);
    const cxw = 1040 - 30 - colW / 2 - col * colW - (4 - inRow) * colW / 2, x = cxw - S / 2, y = 462 + row * G.rowH;
    if (b.wBg !== false) {
      const cols = skin.rarity[wp.rarity] || skin.rarity[5];
      A.rr(x, y, S, S, 14); g = c.createLinearGradient(x, y, x, y + S); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); c.fillStyle = g; c.fill();
    }
    A.img(`weapons.${i}.img`, { x, y, w: S, h: S, r: 14, label: 'السلاح ' + (i + 1), ph: () => { if (b.wBg === false) A.dashed(x, y, S, S, 14); A.glyph(cxw, y + S / 2 - 8, S * .16, 'rgba(255,255,255,.3)'); } });
    A.rr(x, y, S, S, 14); c.strokeStyle = hexA(t.light, .35); c.lineWidth = 1.5; c.stroke();
    if (wp.label) { A.font(700, 18); const lw = Math.min(colW - 12, Math.max(110, c.measureText(wp.label).width + 30)); A.rr(cxw - lw / 2, y + S - 15, lw, 30, 15); c.fillStyle = 'rgba(12,9,6,.9)'; c.fill(); c.fillStyle = '#fff'; c.textBaseline = 'middle'; A.text(wp.label, cxw, y + S + 1, 'center', lw - 16); c.textBaseline = 'alphabetic'; }
    if (wp.ref) { A.font(700, 17); A.rr(cxw - 36, y + S + 20, 72, 26, 13); c.fillStyle = t.light; c.fill(); c.fillStyle = t.bg; c.textBaseline = 'middle'; A.text(wp.ref, cxw, y + S + 34); c.textBaseline = 'alphabetic'; }
    c.fillStyle = LIGHT; const WL = A.layout(wp.name || '—', colW - 10, 19, 13); A.lines(WL, cxw, y + S + 66 + (WL.lines.length > 1 ? G.extra : 0), 'center', colW - 6);
  });

  /* كل اللي تحت الأسلحة ينزل حسب عدد صفوف الأسلحة */
  c.save(); c.translate(0, dy);

  /* الآرتيفاكت */
  skin.panel(A, 40, 656, 490, 212, 'الآرتيفاكت', 'Artifacts');
  /* حتى 3 خيارات، كل خيار عمود: طقم كامل (أيقونة وحدة) أو 2+2 (أيقونتين) */
  const opts = b.art.opts || [], nO = Math.max(1, opts.length), colA = 490 / nO;
  opts.forEach((op, i) => {
    const cx = 530 - colA * (i + .5), wmax = colA - 18;
    if (i) { c.fillStyle = hexA(t.acc, .35); c.fillRect(530 - colA * i - 1, 718, 2, 136); }
    g = c.createRadialGradient(cx, 760, 5, cx, 760, 60); g.addColorStop(0, hexA(t.acc, op.type === '22' ? .18 : .35)); g.addColorStop(1, hexA(t.acc, 0)); c.fillStyle = g; c.fillRect(cx - 70, 700, 140, 120);
    if (op.type === '22') {
      const S2 = nO === 3 ? 50 : 64, off = S2 / 2 + 12;
      [['a', cx + off], ['b', cx - off]].forEach(([k, x], j) => A.img(`art.opts.${i}.${k}.img`, { x: x - S2 / 2, y: 760 - S2 / 2, w: S2, h: S2, label: `آرتيفاكت ${i + 1} - الطقم ${j + 1}`, ph: () => A.dashed(x - S2 / 2 + 4, 760 - S2 / 2 + 4, S2 - 8, S2 - 8) }));
      c.fillStyle = t.acc; A.font(700, nO === 3 ? 24 : 30); A.text('+', cx, 770);
    } else {
      const S1 = nO === 1 ? 96 : nO === 2 ? 88 : 74;
      A.img(`art.opts.${i}.a.img`, { x: cx - S1 / 2, y: 762 - S1 / 2, w: S1, h: S1, label: `آرتيفاكت ${i + 1}`, ph: () => A.dashed(cx - S1 / 2 + 6, 762 - S1 / 2 + 6, S1 - 12, S1 - 12) });
    }
    const nm = op.type === '22' ? [op.a.name, op.b.name].filter(Boolean).join(' + ') : op.a.name;
    const base = nO === 3 ? 15 : nO === 2 ? 17 : 18, NL = A.layout(nm || '—', wmax, base, 11, 700, 2), up = NL.lines.length > 1 ? 7 : 0;
    c.fillStyle = t.acc; A.font(700, nO === 3 ? 18 : 21); A.text(op.label || '', cx, 832 - up * 2, 'center', wmax);
    c.fillStyle = LIGHT; A.lines(NL, cx, 857 + (up ? 4 : 0), 'center', wmax);
  });

  /* الستاتس الرئيسية */
  skin.panel(A, 550, 656, 490, 212, 'الستاتس الرئيسية', 'Main Stats');
  [['sands', 'الساعة', 'Sands'], ['goblet', 'الكأس', 'Goblet'], ['circlet', 'التاج', 'Circlet']].forEach(([k, ar, en], i) => {
    const x = 1040 - 82 - i * 163;
    if (i) { c.fillStyle = hexA(t.acc, .3); c.fillRect(x + 80, 720, 2, 134); }
    BM.layouts.statIcon(c, k, x, 742, t.light);
    c.fillStyle = LIGHT; A.font(700, 21); A.text(ar, x, 793);
    c.fillStyle = hexA(t.light, .55); A.font(400, 15); A.text(en, x, 811);
    c.fillStyle = t.acc; const ML = A.layout(b.main[k] || '—', 150, 18, 11, 700, 2); A.lines(ML, x, ML.lines.length > 1 ? 856 : 840, 'center', 154);
  });

  /* الستاتس المستهدفة */
  const T2 = BM.layouts.teamsExtra(b); // كل فريق زيادة عن 2 يطوّل الصف 88
  skin.panel(A, 40, 884, 490, 240 + T2, 'الستاتس المستهدفة', 'Target Stats');
  const st = b.stats.filter(r => r[0] || r[1]).slice(0, 7), rh = Math.min(34, 164 / Math.max(st.length, 1));
  st.forEach(([k, v], i) => {
    const y = 956 + i * rh;
    if (i) { c.fillStyle = hexA(t.light, .12); c.fillRect(66, y - rh + 8, 448, 1); }
    c.fillStyle = '#f6ecdd'; A.lines(A.layout(k, 250, 21, 12, 700, 1), 68, y + 6, 'left', 260);
    c.fillStyle = '#fff'; A.lines(A.layout(v || '—', 180, 21, 12, 700, 1), 512, y + 6, 'right', 186);
  });

  /* الفرق */
  skin.panel(A, 550, 884, 490, 240 + T2, 'الفرق', 'Teams');
  b.teams.forEach((tm, r) => {
    const y = 946 + r * 88;
    A.rr(566, y, 458, 80, 16); c.fillStyle = hexA(t.acc, .08); c.fill(); c.strokeStyle = hexA(t.acc, .25); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = t.acc; const TL = A.layout(tm.title || '', 86, 17, 11, 700, 2); A.lines(TL, 975, y + 46 + (TL.lines.length - 1) * Math.round(TL.size * 1.18) / 2, 'center', 90);
    c.fillStyle = hexA(t.acc, .3); c.fillRect(926, y + 12, 2, 56);
    tm.m.forEach((mm, i) => {
      const x = 880 - i * 88, cy = y + 34;
      c.beginPath(); c.arc(x, cy, 27, 0, 7); c.fillStyle = hexA(t.light, .12); c.fill();
      A.img(`teams.${r}.m.${i}.img`, { x: x - 27, y: cy - 27, w: 54, h: 54, fit: 'cover', shape: 'circle', label: `الفريق ${r + 1} - الشخصية ${i + 1}`,
        ph: () => { c.save(); c.beginPath(); c.arc(x, cy, 27, 0, 7); c.clip(); c.fillStyle = hexA(t.light, .28); c.beginPath(); c.arc(x, cy - 6, 9, 0, 7); c.fill(); c.beginPath(); c.arc(x, cy + 20, 17, Math.PI, 0); c.fill(); c.restore(); } });
      c.beginPath(); c.arc(x, cy, 28, 0, 7); c.strokeStyle = t.acc; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#f6ecdd'; A.lines(A.layout(mm.name || '', 84, 14, 9, 700, 1), x, y + 77, 'center', 86);
    });
  });

  /* أولوية التالنت */
  c.translate(0, T2);
  skin.panel(A, 40, 1140, 1000, 132, 'أولوية التالنت', 'Talent Priority');
  A.font(700, 23); const tw = b.talents.map(x => 66 + 12 + c.measureText(x.label || '').width), ag = 56;
  let tx = 540 + (tw.reduce((a, v) => a + v, 0) + ag * (tw.length - 1)) / 2;
  b.talents.forEach((tl, i) => {
    const cy = 1234, ix = tx - 33;
    c.beginPath(); c.arc(ix, cy, 30, 0, 7); c.fillStyle = t.bg2; c.fill(); c.strokeStyle = t.acc; c.lineWidth = 2.5; c.stroke();
    A.img(`talents.${i}.img`, { x: ix - 26, y: cy - 26, w: 52, h: 52, shape: 'circle', label: 'التالنت ' + (i + 1),
      ph: () => { c.fillStyle = t.light; A.font(700, 26); c.textBaseline = 'middle'; A.text(String(i + 1), ix, cy + 2); c.textBaseline = 'alphabetic'; } });
    if (tl.skip) { // ما يحتاج تطوير: نغمّق الأيقونة ونحط عليها X حمرا
      c.save(); c.beginPath(); c.arc(ix, cy, 28.5, 0, 7); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill();
      c.lineCap = 'round'; const d = 17;
      [['rgba(0,0,0,.55)', 11], ['#e5383b', 6.5]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ix - d, cy - d); c.lineTo(ix + d, cy + d); c.moveTo(ix + d, cy - d); c.lineTo(ix - d, cy + d); c.stroke(); });
      c.restore();
    }
    const lv = String(tl.lv == null ? '' : tl.lv).trim().slice(0, 3);
    if (lv && !tl.skip) { // اللفل الموصى به: دائرة صغيرة بزاوية الأيقونة (فاضي = مثل قبل)
      const bx = ix - 23, by = cy + 21, r = lv.length > 2 ? 16 : 14;
      c.beginPath(); c.arc(bx, by, r + 2.5, 0, 7); c.fillStyle = t.bg2; c.fill();
      c.beginPath(); c.arc(bx, by, r, 0, 7); c.fillStyle = t.acc; c.fill();
      c.fillStyle = t.bg2; A.font(800, lv.length > 2 ? 15 : 18); c.textBaseline = 'middle'; A.text(lv, bx, by + 1); c.textBaseline = 'alphabetic';
    }
    c.fillStyle = tl.skip ? hexA(LIGHT, .55) : LIGHT; A.font(700, 23); c.textBaseline = 'middle'; A.text(tl.label || '', tx - 78, cy + 2, 'right');
    tx -= tw[i];
    if (i < b.talents.length - 1) { c.fillStyle = t.acc; A.font(700, 36); A.text('‹', tx - ag / 2, cy + 2); tx -= ag; }
    c.textBaseline = 'alphabetic';
  });

  c.restore();
  A.effects('front');
  BM.layouts.footer(A, dy + BM.layouts.teamsExtra(b));
};

/* الفوتر: اسم القناة والمصمم. off = كم ينزل عن مكانه الأصلي (1311) */
BM.layouts.footer = function (A, off) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2';
  c.save(); c.translate(0, off);
  /* الفوتر */
  A.font(700, 20); const ft = b.channel || '', dt = b.designer ? 'تصميم: ' + b.designer : '';
  const fw = c.measureText(ft).width + (dt ? c.measureText(dt).width + 36 : 0) + 80, fx = 540 - fw / 2;
  c.strokeStyle = hexA(t.acc, .5); c.lineWidth = 1.5; c.beginPath(); c.moveTo(90, 1311); c.lineTo(fx - 20, 1311); c.moveTo(fx + fw + 20, 1311); c.lineTo(990, 1311); c.stroke();
  A.spark(fx - 26, 1311, 8, t.acc); A.spark(fx + fw + 26, 1311, 8, t.acc);
  A.rr(fx, 1288, fw, 46, 23); c.fillStyle = hexA(t.bg, .9); c.fill(); c.strokeStyle = hexA(t.acc, .7); c.stroke();
  c.textBaseline = 'middle'; let f2 = fx + fw - 24;
  A.plane(f2 - 12, 1311, 12, t.acc); f2 -= 36;
  c.fillStyle = LIGHT; A.font(700, 20); A.text(ft, f2, 1313, 'right'); f2 -= c.measureText(ft).width;
  if (dt) { f2 -= 18; c.fillStyle = hexA(t.acc, .6); c.fillRect(f2, 1298, 2, 26); f2 -= 18; c.fillStyle = hexA(t.light, .75); A.text(dt, f2, 1313, 'right'); }
  c.textBaseline = 'alphabetic';
  c.restore();
};

/* مقاسات قسم الأسلحة: 4 في كل صف، والحجم من تبويب التصميم. dy = كم ينزل الباقي */
BM.layouts.weaponGeom = b => {
  const S = Math.round(120 * BM.u.clamp(+b.wSize || 1, .7, 1.3));
  // إذا فيه اسم سلاح طويل ينقسم سطرين، الصف يطول شوي عشان ما يدخل على اللي تحته
  const mc = BM.layouts._mc || (BM.layouts._mc = document.createElement('canvas').getContext('2d'));
  const F = BM.fonts[b.font] || BM.fonts.times;
  const two = b.weapons.some(w => { mc.font = `${Math.min(700, F.maxW || 900)} ${Math.ceil(19 * .8)}px ${F.body}`; return mc.measureText(w.name || '').width > 225; /* نفس أصغر حجم يجربه layout قبل ما يقسم السطر */ });
  const extra = two ? 22 : 0, rowH = S + 74 + extra;
  const rows = Math.max(1, Math.ceil(b.weapons.length / 4)), panelH = 54 + 18 + rows * rowH;
  return { S, rowH, rows, panelH, dy: panelH - 250, extra };
};
BM.layouts.teamsExtra = b => Math.max(0, (b.teams || []).length - 2) * 88;
BM.layouts.cardsHeight = b => b.kind === 'domain' ? BM.layouts.domGeom(b).H : b.kind === 'mats' ? BM.layouts.matsGeom(b).H : b.kind === 'syn' ? BM.layouts.synGeom(b).H : b.kind === 'cons' ? BM.layouts.consGeom(b).H : (b.kind === 'weapon' || b.kind === 'arti') ? BM.layouts.gearGeom(b).H : 1350 + BM.layouts.weaponGeom(b).dy + BM.layouts.teamsExtra(b);

/* ---------- التبليد: موارد التلفيل + موارد التالينت ---------- */
BM.layouts.MATS_COLS = 6;
BM.layouts.matsGeom = b => {
  const m = b.mats || {}, S = 104, rowH = S + 62, cols = BM.layouts.MATS_COLS;
  const ph = n => 54 + 26 + Math.max(1, Math.ceil(n / cols)) * rowH;
  const y1 = 390, h1 = ph((m.asc || []).length), y2 = y1 + h1 + 20, h2 = ph((m.tal || []).length), end = y2 + h2;
  return { S, rowH, cols, y1, h1, y2, h2, H: end + 100, footOff: end + 61 - 1311 };
};
BM.layouts.mats = function (A, skin) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2', m = b.mats || { asc: [], tal: [] }, G = BM.layouts.matsGeom(b);
  BM.layouts.head(A, skin);
  const RANK = Object.assign({ 1: ['#5b5f66', '#8d929a'], 2: ['#3f6b4e', '#6aa27a'] }, skin.rarity);
  const sec = (key, y, h, ar, en) => {
    skin.panel(A, 40, y, 1000, h, ar, en);
    const list = m[key] || [], cols = G.cols, colW = 960 / cols, S = G.S;
    if (!list.length) { c.fillStyle = hexA(t.light, .5); A.font(700, 22); A.text('ما فيه موارد. اختار الشخصية من تبويب البيانات', 540, y + 54 + 26 + G.rowH / 2); return; }
    list.forEach((it, i) => {
      const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, list.length - row * cols);
      const cx = 1020 - colW / 2 - col * colW - (cols - inRow) * colW / 2, x = cx - S / 2, yy = y + 54 + 26 + row * G.rowH;
      const rc = RANK[it.rarity] || RANK[1];
      A.rr(x, yy, S, S, 16); const g = c.createLinearGradient(x, yy, x, yy + S); g.addColorStop(0, rc[0]); g.addColorStop(1, rc[1]); c.fillStyle = g; c.fill();
      A.img(`mats.${key}.${i}.img`, { x: x + 6, y: yy + 6, w: S - 12, h: S - 12, label: it.name || 'مادة ' + (i + 1), ph: () => A.glyph(cx, yy + S / 2, S * .16, 'rgba(255,255,255,.3)') });
      A.rr(x, yy, S, S, 16); c.strokeStyle = hexA(t.light, .35); c.lineWidth = 1.5; c.stroke();
      c.fillStyle = LIGHT; const NL = A.layout(it.n || '—', colW - 8, 26, 14, 700, 1); A.lines(NL, cx, yy + S + 38, 'center', colW - 6);
    });
  };
  sec('asc', G.y1, G.h1, 'موارد التلفيل', 'Leveling');
  sec('tal', G.y2, G.h2, 'موارد التالينت', 'Talents');
  A.effects('front');
  BM.layouts.footer(A, G.footOff);
};

/* أيقونات الساعة والكأس والتاج */
BM.layouts.statIcon = function (c, kind, x, y, col) {
  c.save(); c.strokeStyle = col; c.lineWidth = 3.2; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath();
  if (kind === 'sands') { c.moveTo(x - 14, y - 20); c.lineTo(x + 14, y - 20); c.moveTo(x - 14, y + 20); c.lineTo(x + 14, y + 20); c.moveTo(x - 11, y - 20); c.lineTo(x + 11, y + 20); c.moveTo(x + 11, y - 20); c.lineTo(x - 11, y + 20); c.stroke(); c.fillStyle = col; c.beginPath(); c.moveTo(x - 6, y + 16); c.lineTo(x + 6, y + 16); c.lineTo(x, y + 7); c.fill(); }
  else if (kind === 'goblet') { c.moveTo(x - 16, y - 20); c.lineTo(x + 16, y - 20); c.quadraticCurveTo(x + 15, y + 2, x, y + 4); c.quadraticCurveTo(x - 15, y + 2, x - 16, y - 20); c.moveTo(x, y + 4); c.lineTo(x, y + 18); c.moveTo(x - 10, y + 20); c.lineTo(x + 10, y + 20); c.stroke(); }
  else { c.moveTo(x - 20, y + 14); c.lineTo(x - 20, y - 12); c.lineTo(x - 9, y - 1); c.lineTo(x, y - 18); c.lineTo(x + 9, y - 1); c.lineTo(x + 20, y - 12); c.lineTo(x + 20, y + 14); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(x - 20, y + 20); c.lineTo(x + 20, y + 20); c.stroke(); }
  c.restore();
};


/* ---------- ش: الشخصيات المناسبة، أقسام حسب الدور ---------- */
BM.layouts.synGeom = b => {
  const S = 132, rowH = S + 74, cols = 5, groups = ((b.syn || {}).groups || []);
  let y = 390; const ys = groups.map(g => { const h = 54 + 24 + Math.max(1, Math.ceil(g.items.length / cols)) * rowH; const r = { y, h }; y += h + 18; return r; });
  const end = groups.length ? y - 18 : 390 + 120;
  return { S, rowH, cols, ys, H: end + 100, footOff: end + 61 - 1311 };
};
BM.layouts.TAG_COL = { S: ['#f6c552', '#2a1a00'], A: ['#b98cf0', '#1d0f33'], B: ['#5aa9e6', '#06192b'], 'الأفضل': ['#f6c552', '#2a1a00'], F2P: ['#6cc070', '#0b2210'], 'بديل': ['#9aa1ab', '#15181c'] };
BM.layouts.syn = function (A, skin) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2', G = BM.layouts.synGeom(b), groups = (b.syn || {}).groups || [];
  BM.layouts.head(A, skin);
  if (!groups.length) { c.fillStyle = hexA(t.light, .6); A.font(700, 26); A.text('ضيف قسم من تبويب البيانات', 540, 460); }
  groups.forEach((g, gi) => {
    const { y, h } = G.ys[gi], colW = 960 / G.cols, S = G.S;
    skin.panel(A, 40, y, 1000, h, g.title || 'قسم ' + (gi + 1), g.en || '');
    g.items.forEach((it, i) => {
      const row = Math.floor(i / G.cols), col = i % G.cols, inRow = Math.min(G.cols, g.items.length - row * G.cols);
      const cx = 1020 - colW / 2 - col * colW - (G.cols - inRow) * colW / 2, x = cx - S / 2, yy = y + 54 + 24 + row * G.rowH;
      A.rr(x, yy, S, S, 18); c.fillStyle = hexA(t.bg2, .9); c.fill();
      A.img(`syn.groups.${gi}.items.${i}.img`, { x, y: yy, w: S, h: S, fit: 'cover', r: 18, label: it.name || 'شخصية ' + (i + 1), ph: () => A.glyph(cx, yy + S / 2, S * .16, 'rgba(255,255,255,.3)') });
      A.rr(x, yy, S, S, 18); c.strokeStyle = hexA(t.acc, .75); c.lineWidth = 2.5; c.stroke();
      if (it.tag) { // شارة التقييم فوق البطاقة
        const [bg, fg] = BM.layouts.TAG_COL[it.tag] || [t.acc, '#111']; A.font(800, 22); const tw = Math.max(40, c.measureText(it.tag).width + 22);
        A.rr(x + S - tw + 8, yy - 10, tw, 34, 17); c.fillStyle = bg; c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.stroke();
        c.fillStyle = fg; c.textBaseline = 'middle'; A.text(it.tag, x + S - tw / 2 + 8, yy + 8); c.textBaseline = 'alphabetic';
      }
      c.fillStyle = LIGHT; const NL = A.layout(it.name || '', colW - 10, 24, 15, 700, 2); A.lines(NL, cx, yy + S + 32, 'center', colW - 8);
    });
  });
  A.effects('front');
  BM.layouts.footer(A, G.footOff);
};


/* ---------- أدوات النصوص الطويلة (شرح الكونسات والأسلحة والآرتيفاكت) ---------- */
BM.layouts._mc = null;
/* يقسم الفقرة لأسطر حسب العرض. نستخدم كانفس مخفي عشان نحسب الطول قبل الرسم */
BM.layouts.para = (b, text, maxW, size, weight = 400) => {
  const F = BM.fonts[b.font] || BM.fonts.times, c = BM.layouts._mc || (BM.layouts._mc = document.createElement('canvas').getContext('2d'));
  c.font = `${Math.min(weight, F.maxW || 900)} ${size}px ${F.body}`;
  const out = [];
  String(text || '').split('\n').forEach(par => {
    const words = par.split(/\s+/).filter(Boolean); let line = '';
    if (!words.length) { if (out.length) out.push(''); return; }
    for (const w of words) { const tt = line ? line + ' ' + w : w; if (c.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; }
    if (line) out.push(line);
  });
  while (out.length && !out[out.length - 1]) out.pop();
  return out;
};
/* نص فيه كلمات ملونة: *كلمة* أو أي رقم موجود في قائمة الأرقام الزرقاء. يرجّع أسطر، كل سطر كلمات {w, hl} */
BM.layouts.rich = (b, text, maxW, size, blueList) => {
  const F = BM.fonts[b.font] || BM.fonts.times, c = BM.layouts._mc || (BM.layouts._mc = document.createElement('canvas').getContext('2d'));
  c.font = `400 ${size}px ${F.body}`;
  const blue = new Set(String(blueList || '').split(/[,،\s]+/).map(v => (v.match(/\d+(?:\.\d+)?/) || [''])[0]).filter(Boolean));
  const out = [], sp = c.measureText(' ').width; let on = false;
  String(text || '').split('\n').forEach(par => {
    let line = [], lw = 0;
    par.split(/\s+/).filter(Boolean).forEach(raw => {
      let w = raw, hl = on; const n = (w.match(/\*/g) || []).length;
      if (n) { hl = true; if (n % 2) on = !on; w = w.replace(/\*/g, ''); } // *كلمة* حتى لو قبلها حرف مثل "و*كذا*"
      if (!w) return;
      const num = (w.match(/\d+(?:\.\d+)?/) || [''])[0]; if (num && blue.has(num)) hl = true;
      const ww = c.measureText(w).width;
      if (line.length && lw + sp + ww > maxW) { out.push(line); line = []; lw = 0; }
      lw += (line.length ? sp : 0) + ww; line.push({ w, hl, ww });
    });
    if (line.length) out.push(line);
  });
  return out;
};
BM.layouts.drawRich = (A, lines, xR, xL, y, size, lh, col, blueCol) => {
  const { c } = A, U = BM.u; A.font(400, size); const sp = c.measureText(' ').width;
  const ar = lines.some(l => l.some(t => U.isAr(t.w)));
  lines.forEach((l, i) => {
    let x = ar ? xR : xL; const yy = y + i * lh;
    l.forEach(t => {
      A.font(t.hl ? 700 : 400, size); const ww = c.measureText(t.w).width; c.fillStyle = t.hl ? blueCol : col;
      c.direction = U.isAr(t.w) ? 'rtl' : 'ltr'; c.textAlign = ar ? 'right' : 'left'; c.fillText(t.w, x, yy);
      A.font(400, size);
      x += (ar ? -1 : 1) * (ww + sp);
    });
  });
};
/* يرسم الأسطر من اليمين (أو من اليسار لو النص إنجليزي) */
BM.layouts.drawPara = (A, lines, xR, xL, y, size, lh, col, weight = 400) => {
  const { c } = A; c.fillStyle = col; A.font(weight, size);
  const ar = lines.some(l => BM.u.isAr(l));
  lines.forEach((l, i) => A.text(l, ar ? xR : xL, y + i * lh, ar ? 'right' : 'left'));
};

/* ---------- الكونستليشن: الشخصية فوق، وتحت الست كونسات بشرحها ---------- */
BM.layouts.CONS = { icon: 92, tw: 780, fs: 23, lh: 34 };
/* C3 وC5 غالباً بس "يزيد مستوى المهارة 3"، فينضمون بصف واحد صغير (إلا إذا اخترت تفصلهم) */
BM.layouts.consLvl = t => { const m = /^\s*يزيد مستوى (.+?) بمقدار 3/.exec(t || ''); return m ? m[1].trim() : null; };
BM.layouts.consRows = b => {
  const items = ((b.cons || {}).items || []), L = BM.layouts.consLvl;
  const merge = items.length === 6 && !(b.cons || {}).split && L(items[2].text) && L(items[4].text);
  return merge ? [[0], [1], [2, 4], [3], [5]] : items.map((_, i) => [i]);
};
BM.layouts.consText = (b, ids) => {
  const it = (b.cons || {}).items || [];
  if (ids.length === 1) return it[ids[0]].text || '';
  const L = BM.layouts.consLvl, a = L(it[2].text), c = L(it[4].text);
  return `يزيد مستوى ${a} (C3) و${c} (C5) بمقدار 3.\nأقصى مستوى 15.`;
};
BM.layouts.consGeom = b => {
  const K = BM.layouts.CONS;
  let y = 390 + 54 + 18;
  const rows = BM.layouts.consRows(b).map(ids => {
    if (ids.length > 1) { const r = { y, h: 108, lines: [], ids }; y += r.h; return r; } // صف C3/C5 المختصر: سطرين بس
    const lines = BM.layouts.para(b, BM.layouts.consText(b, ids), K.tw, K.fs);
    const h = Math.max(K.icon + 48, 46 + Math.max(1, lines.length) * K.lh + 14); const r = { y, h, lines, ids }; y += h; return r;
  });
  const end = y + 10;
  return { rows, panelH: end - 390, H: end + 100, footOff: end + 61 - 1311 };
};
BM.layouts.cons = function (A, skin) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2', K = BM.layouts.CONS, G = BM.layouts.consGeom(b), items = (b.cons || {}).items || [];
  BM.layouts.head(A, skin);
  skin.panel(A, 40, 390, 1000, G.panelH, 'الكونستليشن', 'Constellations');
  const icon = (i, x, y, d) => {
    c.save(); c.beginPath(); c.arc(x, y, d / 2 + 4, 0, 7); c.fillStyle = hexA(t.bg, .9); c.fill(); c.strokeStyle = t.acc; c.lineWidth = 3; c.stroke(); c.restore();
    A.img(`cons.items.${i}.img`, { x: x - d / 2, y: y - d / 2, w: d, h: d, fit: 'contain', shape: 'circle', label: 'C' + (i + 1), ph: () => A.glyph(x, y, d / 4.6, hexA(t.light, .35)) });
  };
  const badge = (txt, x, y) => { /* رقم الكونس: شارة كبيرة وواضحة تحت الأيقونة */
    A.font(900, 28); const w = Math.max(74, c.measureText(txt).width + 30);
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; A.rr(x - w / 2, y - 19, w, 38, 19); c.fillStyle = t.acc; c.fill(); c.restore();
    c.fillStyle = '#111'; c.textBaseline = 'middle'; A.text(txt, x, y + 2); c.textBaseline = 'alphabetic';
  };
  G.rows.forEach((row, ri) => {
    const { y, h, lines, ids } = row, ix = 960, two = ids.length > 1, star = ids.some(i => items[i].star);
    if (star) { A.rr(56, y + 2, 968, h - 4, 18); c.fillStyle = hexA(t.acc, .12); c.fill(); c.strokeStyle = hexA(t.acc, .5); c.lineWidth = 1.5; c.stroke(); }
    else if (ri) { c.fillStyle = hexA(t.light, .12); c.fillRect(80, y, 920, 1.5); }
    if (two) {
      const d = 54, iy = y + 56; icon(ids[0], 989, iy, d); icon(ids[1], 927, iy, d); // الرقم مكتوب جنب كل سطر، فما نحتاج شارة
      /* C3: يزيد تالنت السكل 3 مستويات / C5: نفس الشي للبيرست */
      const short = k => /سكل/.test(k) ? 'السكل' : /بيرست/.test(k) ? 'البيرست' : /نورمل/.test(k) ? 'النورمل أتاك' : k;
      const xR = ix - K.icon / 2 - 34, L = BM.layouts.consLvl;
      [[2, y + 46], [4, y + 86]].forEach(([i, ly]) => {
        c.fillStyle = items[i].star ? t.acc : t.light; A.font(900, 27); const lab = 'C' + (i + 1); A.text(lab, xR, ly, 'right'); const lw = c.measureText(lab).width;
        c.fillStyle = hexA(LIGHT, .92); A.font(600, 26); A.text(`يزيد تالنت ${short(L(items[i].text))} 3 مستويات`, xR - lw - 16, ly, 'right');
      });
      return;
    }
    else { const iy = y + 8 + K.icon / 2; icon(ids[0], ix, iy, K.icon); badge('C' + (ids[0] + 1), ix, iy + K.icon / 2 + 8); }
    // الاسم + شارة "يستاهل"
    const xR = ix - K.icon / 2 - 34;
    const nm = two ? [items[2].name, items[4].name].filter(Boolean).join(' / ') || 'C3 / C5' : items[ids[0]].name || 'C' + (ids[0] + 1);
    c.fillStyle = star ? t.acc : LIGHT; A.font(800, two ? 24 : 27); A.text(nm, xR, y + 38, 'right', 600);
    if (star) { A.font(800, two ? 24 : 27); const nw = Math.min(600, c.measureText(nm).width), bx = xR - nw - 16; A.font(800, 18); const bw = c.measureText('يستاهل ★').width + 24;
      A.rr(bx - bw, y + 16, bw, 30, 15); c.fillStyle = t.acc; c.fill(); c.fillStyle = '#111'; c.textBaseline = 'middle'; A.text('يستاهل ★', bx - bw / 2, y + 32); c.textBaseline = 'alphabetic'; }
    BM.layouts.drawPara(A, lines.length ? lines : ['—'], xR, xR - K.tw, y + 46 + K.lh - 8, K.fs, K.lh, hexA(LIGHT, .88));
  });
  A.effects('front');
  BM.layouts.footer(A, G.footOff);
};

/* ---------- السلاح والآرتيفاكت: صورة كبيرة بالنص، الاسم، وتحت الشرح ---------- */
BM.layouts.GEAR = { tw: 900, fs: 24, lh: 36 };
BM.layouts.gearGeom = b => {
  const K = BM.layouts.GEAR, g = b.gear || {}, W = b.kind === 'weapon';
  const panels = [];
  const txt = (title, en, text, blue) => { const lines = blue != null ? BM.layouts.rich(b, text || '', K.tw, K.fs, blue) : BM.layouts.para(b, text || '', K.tw, K.fs); panels.push({ title, en, lines, rich: blue != null, h: 54 + 26 + Math.max(1, lines.length) * K.lh + 16 }); };
  if (W) txt(g.passive || 'التأثير', 'Passive', g.text, g.blue || '');
  else if (g.one) txt('قطعة واحدة', '1-Piece', g.p2);
  else { txt('عند وضع قطعتين', '2-Piece', g.p2); txt('عند وضع 4 قطع', '4-Piece', g.p4); }
  let y = W ? (b.nameAr ? 840 : 790) : (b.nameAr ? 690 : 640);
  panels.forEach(p => { p.y = y; y += p.h + 18; });
  let mats = null;
  if (W && (g.mats || []).length) { const rows = Math.ceil(g.mats.length / 6); mats = { y, h: 54 + 26 + rows * 166 }; y += mats.h + 18; }
  const end = y - 18;
  return { panels, mats, H: end + 100, footOff: end + 61 - 1311 };
};
BM.layouts.gear = function (A, skin) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2', g = b.gear || {}, W = b.kind === 'weapon', G = BM.layouts.gearGeom(b), K = BM.layouts.GEAR;
  A.background(skin.bg); A.effects('back');
  const RANK = Object.assign({ 1: ['#5b5f66', '#8d929a'], 2: ['#3f6b4e', '#6aa27a'] }, skin.rarity), rc = RANK[+g.rarity || 5] || RANK[5];
  // إطار دائري كبير: الخلفية نفس لون الثيم بس أغمق، وتوهج حول الصورة
  const cx = 540, cy = 250, R = 190;
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 30;
  c.beginPath(); c.arc(cx, cy, R, 0, 7); let gr = c.createRadialGradient(cx, cy, 10, cx, cy, R); gr.addColorStop(0, t.bg2); gr.addColorStop(1, t.bg); c.fillStyle = gr; c.fill(); c.restore();
  c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip();
  gr = c.createRadialGradient(cx, cy, 0, cx, cy, R * .85); gr.addColorStop(0, hexA(t.acc, .7)); gr.addColorStop(.4, hexA(t.acc, .32)); gr.addColorStop(.8, hexA(t.acc, .08)); gr.addColorStop(1, hexA(t.acc, 0)); c.fillStyle = gr; c.fillRect(cx - R, cy - R, R * 2, R * 2); c.restore();
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.strokeStyle = t.acc; c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(cx, cy, R - 14, 0, 7); c.strokeStyle = hexA(t.acc, .4); c.lineWidth = 1.5; c.setLineDash([3, 9]); c.stroke(); c.setLineDash([]);
  [0, 2].forEach(k => { const a = k * Math.PI / 2 - Math.PI / 2; A.spark(cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 9, t.acc); });
  // الآرتيفاكت: هرمي. الوردة أكبر شي فوق بالنص، بعدها قطعة يمين ويسار نازلين شوي، وبعدها الثنتين الباقيات أنزل
  const PC = !W && (g.pieces || []).some(p => p.img && p.img.src);
  if (PC) g.pieces.forEach((p, i) => {
    const side = i < 2 ? 1 : -1, outer = i === 0 || i === 3, S = outer ? 80 : 108, px = cx + side * (outer ? 415 : 278), py = cy + (outer ? 125 : 60); // شكل هرمي: الوردة فوق، والقطع تنزل كل ما بعدت
    c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 14;
    c.beginPath(); c.arc(px, py, S / 2 + 8, 0, 7); gr = c.createRadialGradient(px, py, 4, px, py, S / 2 + 8); gr.addColorStop(0, t.bg2); gr.addColorStop(1, t.bg); c.fillStyle = gr; c.fill(); c.restore();
    c.save(); c.beginPath(); c.arc(px, py, S / 2 + 8, 0, 7); c.clip(); gr = c.createRadialGradient(px, py, 0, px, py, S / 2 + 8); gr.addColorStop(0, hexA(t.acc, .55)); gr.addColorStop(1, hexA(t.acc, .05)); c.fillStyle = gr; c.fill(); c.restore();
    c.beginPath(); c.arc(px, py, S / 2 + 8, 0, 7); c.strokeStyle = hexA(t.acc, .85); c.lineWidth = 2.5; c.stroke();
    A.img(`gear.pieces.${i}.img`, { x: px - S / 2, y: py - S / 2, w: S, h: S, fit: 'contain', shape: 'none', label: 'القطعة ' + (i + 2), ph: () => A.spark(px, py, 12, hexA(t.light, .3)) });
  });
  if (!PC) [1, 3].forEach(k => { const a = k * Math.PI / 2 - Math.PI / 2; A.spark(cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 9, t.acc); });
  const MS = 300;
  A.img('gear.img', { x: cx - MS / 2, y: cy - MS / 2, w: MS, h: MS, fit: 'contain', shape: 'none', label: W ? 'صورة السلاح' : 'صورة الآرتيفاكت',
    ph: () => { c.fillStyle = hexA(t.light, .55); A.font(700, 24); A.text('اضغط هنا للصورة', cx, cy + 8); } });
  // الاسم
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 16;
  const nAr = b.nameAr, nEn = b.nameEn || (W ? 'Weapon' : 'Artifact Set');
  let ny = 512;
  if (nAr) { c.fillStyle = '#fffaf0'; A.fit(nAr, 700, 58, 32, 960); A.text(nAr, 540, ny); ny += 50; }
  c.fillStyle = nAr ? t.light : '#fffaf0'; A.fit(nEn, 700, nAr ? 38 : 56, 26, 960, true); A.text(nEn, 540, ny); c.restore();
  const n = +g.rarity || 5, sg = 40; for (let i = 0; i < n; i++) A.star(540 - (n - 1) * sg / 2 + i * sg, ny + 40, 16, '#ffd257');
  const pills = W ? [g.wtype, g.lv, g.ref].filter(Boolean) : [];
  if (pills.length) {
    A.font(700, 22); const pw = pills.map(p => c.measureText(p).width + 40), gap = 12, tot = pw.reduce((a, v) => a + v, 0) + gap * (pills.length - 1);
    let px = 540 + tot / 2; pills.forEach((p, i) => { skin.pill(A, px - pw[i], ny + 66, pw[i], 42); c.fillStyle = '#fff6ea'; c.textBaseline = 'middle'; A.font(700, 22); A.text(p, px - pw[i] / 2, ny + 88); c.textBaseline = 'alphabetic'; px -= pw[i] + gap; });
  }
  // شريط الستات (السلاح)
  if (W) {
    const sy = b.nameAr ? 750 : 700; c.save(); c.translate(0, sy - 700);
    A.rr(40, 700, 1000, 70, 16); c.fillStyle = hexA(t.bg, .8); c.fill(); c.strokeStyle = hexA(t.acc, .6); c.lineWidth = 2; c.stroke();
    c.fillStyle = t.acc; c.fillRect(60, 700, 960, 3);
    c.textBaseline = 'middle';
    c.fillStyle = hexA(LIGHT, .7); A.font(700, 22); A.text('Base ATK', 1010, 736, 'right'); A.font(700, 22); const bw = c.measureText('Base ATK').width;
    c.fillStyle = LIGHT; A.font(800, 34); A.text(g.atk || '—', 1010 - bw - 16, 737, 'right');
    const sl = g.sub || 'Sub Stat'; c.fillStyle = hexA(LIGHT, .7); A.font(700, 22); A.text(sl, 70, 736, 'left'); const sw = c.measureText(sl).width;
    c.fillStyle = LIGHT; A.font(800, 34); A.text(g.subVal || '—', 70 + sw + 16, 737, 'left');
    c.textBaseline = 'alphabetic'; c.restore();
  }
  // الشرح
  G.panels.forEach(p => {
    skin.panel(A, 40, p.y, 1000, p.h, p.title, p.en);
    if (p.rich && p.lines.length) BM.layouts.drawRich(A, p.lines, 1000, 80, p.y + 54 + 26 + K.lh - 10, K.fs, K.lh, hexA(LIGHT, .92), '#6fc8ff');
    else BM.layouts.drawPara(A, p.lines.length ? p.lines : ['اكتب الشرح من تبويب البيانات'], 1000, 80, p.y + 54 + 26 + K.lh - 10, K.fs, K.lh, hexA(LIGHT, p.lines.length ? .92 : .5));
  });
  // موارد التطوير (السلاح)
  if (G.mats) {
    skin.panel(A, 40, G.mats.y, 1000, G.mats.h, 'الموارد المطلوبة لتطوير السلاح', 'Ascension');
    const list = g.mats, cols = 6, colW = 160, S = 104;
    list.forEach((it, i) => {
      const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, list.length - row * cols);
      const mx = 1020 - colW / 2 - col * colW - (cols - inRow) * colW / 2, x = mx - S / 2, yy = G.mats.y + 54 + 26 + row * 166;
      const r2 = RANK[it.rarity] || RANK[1];
      A.rr(x, yy, S, S, 16); const g2 = c.createLinearGradient(x, yy, x, yy + S); g2.addColorStop(0, r2[0]); g2.addColorStop(1, r2[1]); c.fillStyle = g2; c.fill();
      A.img(`gear.mats.${i}.img`, { x: x + 6, y: yy + 6, w: S - 12, h: S - 12, label: it.name || 'مادة', ph: () => A.glyph(mx, yy + S / 2, S * .16, 'rgba(255,255,255,.3)') });
      A.rr(x, yy, S, S, 16); c.strokeStyle = hexA(t.light, .35); c.lineWidth = 1.5; c.stroke();
      c.fillStyle = LIGHT; A.font(700, 26); A.text(it.n || '—', mx, yy + S + 38, 'center', colW - 8);
    });
  }
  A.effects('front');
  BM.layouts.footer(A, G.footOff);
};


/* ---------- الدومينات: كل منطقة بقسم (عمودين)، اسم المادة كبير والمنطقة صغيرة جنبه ---------- */
BM.layouts.domGeom = b => {
  const d = b.dom || {}, W = d.mode === 'weapons', groups = d.mode === 'sunday' ? [] : d.groups || [];
  if (d.mode === 'sunday') return { W, ys: [], H: 1350, footOff: 0, TOP: 420, sunday: true };
  const COL = 4, CS = W ? 70 : 66, CW = 81, RH = W ? 80 : 100, TOP = 420;
  const rowsOf = g => Math.max(1, Math.ceil(((g && g.items) || []).length / COL));
  const hs = [];
  for (let i = 0; i < groups.length; i += 2) hs.push(54 + 26 + Math.max(rowsOf(groups[i]), rowsOf(groups[i + 1] || groups[i])) * RH + 4);
  let y = TOP; const ys = groups.map((g, i) => { if (i % 2 === 0 && i) y += hs[(i >> 1) - 1] + 18; return { y, h: hs[i >> 1] }; });
  const end = groups.length ? y + hs[hs.length - 1] : TOP + 160;
  return { W, COL, CS, CW, RH, TOP, rowsOf, ys, H: end + 100, footOff: end + 61 - 1311 };
};
BM.layouts.domain = function (A) {
  const { c, b, t, hexA } = A, LIGHT = '#fff3e2', d = b.dom || {}, G = BM.layouts.domGeom(b), groups = d.groups || [];
  A.background('radial');
  if (d.stars !== false) {   // سماء نجوم: نقاط صغيرة بأحجام وشفافية مختلفة، ولمعة بنفسجية فوق
    const R = BM.u.rng(11);
    for (let i = 0; i < Math.round(A.H * .32); i++) {
      const x = R() * A.W, yy = R() * A.H, r = R() < .9 ? R() * 1.1 + .3 : R() * 1.8 + 1;
      c.fillStyle = `rgba(255,255,255,${(.25 + R() * .6).toFixed(2)})`; c.beginPath(); c.arc(x, yy, r, 0, 7); c.fill();
    }
    const neb = c.createRadialGradient(820, 260, 20, 820, 260, 520); neb.addColorStop(0, 'rgba(120,90,220,.22)'); neb.addColorStop(1, 'rgba(120,90,220,0)');
    c.fillStyle = neb; c.fillRect(0, 0, A.W, A.H);
  }
  A.effects('back');
  if (G.sunday) return BM.layouts.domSunday(A);

  /* العنوان وشارات الأيام */
  const cx = 540;
  c.save(); c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.fillStyle = '#fffaf0';
  const tt = d.title || 'الدومينات'; A.fit(tt, 700, 104, 60, 620); A.text(tt, cx, 150);
  if (d.en) { c.fillStyle = t.light; A.fit(d.en, 700, 54, 30, 620, true); A.text(d.en, cx, 222); }
  c.restore();
  [[cx - 290, 112], [cx + 290, 112]].forEach(([x, y]) => A.spark(x, y, 10, t.acc));
  const days = String(d.days || '').split(/[،,]/).map(s => s.trim()).filter(Boolean);
  A.font(700, 26); const pw = days.map(s => c.measureText(s).width + 64), gap = 14;
  let px = cx + (pw.reduce((a, v) => a + v, 0) + gap * (pw.length - 1)) / 2;
  days.forEach((s, i) => {
    const w = pw[i]; A.rr(px - w, 262, w, 50, 25); c.fillStyle = hexA(t.light, .1); c.fill(); c.strokeStyle = hexA(t.light, .45); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#fff6ea'; c.textBaseline = 'middle'; A.text(s, px - w / 2, 289); c.textBaseline = 'alphabetic'; px -= w + gap;
  });

  /* ستيكر بالزاوية (اختياري) */
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16;
  A.img('dom.sticker', { x: 14, y: 30, w: 220, h: 220, shape: 'none', label: 'الستيكر', ph: () => {} });
  c.restore();

  if (!groups.length) { c.fillStyle = hexA(t.light, .6); A.font(700, 26); A.text('اختار اليوم من تبويب البيانات واضغط «عبّي»', 540, G.TOP + 80); }
  const RAR = { 5: ['#e0a04a', '#7a4f23'], 4: ['#9a78d4', '#4a3672'], 3: ['#5d8fc4', '#2f4f73'] };
  groups.forEach((g, gi) => {
    const { y, h } = G.ys[gi], x = gi % 2 ? 40 : 550, w = 490;
    /* القسم الزجاجي: اسم المادة كبير أبيض، والمنطقة صغيرة ذهبية */
    c.save();
    A.rr(x, y, w, h, 26); c.fillStyle = hexA(t.bg, .5); c.fill();
    let gr = c.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, hexA(t.light, .1)); gr.addColorStop(1, hexA(t.light, .02)); c.fillStyle = gr; c.fill();
    c.strokeStyle = hexA(t.light, .25); c.lineWidth = 1.5; c.stroke();
    gr = c.createLinearGradient(x + 30, 0, x + w - 30, 0); gr.addColorStop(0, hexA(t.acc, 0)); gr.addColorStop(.5, hexA(t.acc, .9)); gr.addColorStop(1, hexA(t.acc, 0));
    c.fillStyle = gr; c.fillRect(x + 30, y + 52, w - 60, 2);
    const big = g.title || 'المادة', small = g.region || '';
    const bs = A.fit(big, 700, 28, 18, w - 90 - (small ? 110 : 0)); const aw = c.measureText(big).width; A.font(400, 20); const ew = small ? c.measureText(small).width : 0;
    const sx = x + w / 2 + (aw + (small ? ew + 22 : 0)) / 2;
    c.textBaseline = 'middle'; c.shadowColor = hexA(t.acc, .7); c.shadowBlur = 14;
    c.fillStyle = '#fff'; A.font(700, bs); A.text(big, sx, y + 28, 'right');
    c.shadowBlur = 0; if (small) { c.fillStyle = t.acc; A.font(400, 20); A.text(small, sx - aw - 22, y + 30, 'right'); }
    c.textBaseline = 'alphabetic'; c.restore();
    /* أيقونة المادة يمين */
    const bx = x + w - 70, by = y + 54 + (h - 54) / 2;
    c.save(); const rg = c.createRadialGradient(bx, by, 4, bx, by, 60); rg.addColorStop(0, hexA(t.acc, .28)); rg.addColorStop(1, hexA(t.acc, 0));
    c.fillStyle = rg; c.beginPath(); c.arc(bx, by, 60, 0, 7); c.fill();
    c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12;
    A.img(`dom.groups.${gi}.icon`, { x: bx - 48, y: by - 48, w: 96, h: 96, shape: 'none', label: 'أيقونة ' + big, ph: () => A.glyph(bx, by, 18, 'rgba(255,255,255,.3)') });
    c.restore();
    c.fillStyle = hexA(t.acc, .35); c.fillRect(x + w - 140, y + 76, 1.5, h - 96);
    /* الشخصيات أو الأسلحة: من اليمين، ٤ بكل صف */
    const n = g.items.length, rows = G.rowsOf(g), areaR = x + w - 150, areaL = x + 12, top0 = y + 54 + (h - 54 - rows * G.RH) / 2 + 8, CS = G.CS, CW = G.CW;
    g.items.forEach((it, j) => {
      const r = Math.floor(j / G.COL), inRow = Math.min(G.COL, n - r * G.COL), k = j % G.COL;
      const ccx = (areaR + areaL) / 2 + inRow * CW / 2 - CW / 2 - k * CW, ccy = top0 + r * G.RH + CS / 2;
      const rc = RAR[it.rarity] || RAR[4], x0 = ccx - CS / 2, y0 = ccy - CS / 2, path = `dom.groups.${gi}.items.${j}.img`;
      if (G.W) {   // الأسلحة: مربع بخلفية حسب الندرة، مثل كروت الأسلحة
        A.rr(x0, y0, CS, CS, 12); let g2 = c.createLinearGradient(0, y0, 0, y0 + CS); g2.addColorStop(0, rc[1]); g2.addColorStop(1, rc[0]); c.fillStyle = g2; c.fill();
        A.img(path, { x: x0 + 2, y: y0 + 2, w: CS - 4, h: CS - 4, r: 11, label: it.name || 'سلاح ' + (j + 1), ph: () => A.glyph(ccx, ccy, CS * .16, 'rgba(255,255,255,.3)') });
        A.rr(x0, y0, CS, CS, 12); c.strokeStyle = hexA(t.light, .55); c.lineWidth = 1.5; c.stroke();
        return;
      }
      c.beginPath(); c.arc(ccx, ccy, CS / 2, 0, 7); let g2 = c.createLinearGradient(0, y0, 0, y0 + CS); g2.addColorStop(0, rc[0]); g2.addColorStop(1, rc[1]); c.fillStyle = g2; c.fill();
      A.img(path, { x: x0, y: y0, w: CS, h: CS, fit: 'cover', shape: 'circle', label: it.name || 'شخصية ' + (j + 1), ph: () => A.glyph(ccx, ccy, CS * .16, 'rgba(255,255,255,.3)') });
      c.beginPath(); c.arc(ccx, ccy, CS / 2, 0, 7); c.strokeStyle = hexA(t.light, .85); c.lineWidth = 2.5; c.stroke();
      if (it.name) { c.fillStyle = LIGHT; A.fit(it.name, 700, 16, 12, CW - 4); A.text(it.name, ccx, ccy + CS / 2 + 21, 'center', CW - 4); }
    });
  });
  A.effects('front');
  BM.layouts.footer(A, G.footOff);
};

/* الأحد: المواد منثورة عشوائي (أو على نص دائرة)، وبالنص «كل الدومينات مفتوحة» */
BM.layouts.domSunday = function (A) {
  const { c, b, t, hexA } = A, d = b.dom || {}, ring = d.ring || [], cx = 540, n = ring.length, ARC = d.shape === 'arc';
  const cy = ARC ? 1080 : 700;   // بنص الدائرة: مركز القوس تحت، والنص داخله
  /* هالة خفيفة ورا النص */
  let g = c.createRadialGradient(cx, cy - (ARC ? 120 : 0), 40, cx, cy - (ARC ? 120 : 0), 520); g.addColorStop(0, hexA(t.acc, .16)); g.addColorStop(.6, hexA('#7a5ad8', .1)); g.addColorStop(1, hexA(t.acc, 0));
  c.fillStyle = g; c.fillRect(0, 0, A.W, A.H);
  /* أماكن المواد: ثابتة لكل بنر (نفس العدد = نفس الشكل) عشان ما يتغير كل مرة ينرسم */
  const rnd = BM.u.rng(31 + n * 7), spots = [];
  if (ARC) {
    /* قوس بيضاوي (أعرض من فوق) عشان يوسع النص تحته وما يطلع برا الصورة */
    const RX = 450, RY = 540, A0 = Math.PI + .12, A1 = Math.PI * 2 - .12;
    c.save(); c.strokeStyle = hexA(t.acc, .4); c.lineWidth = 1.5; c.beginPath(); c.ellipse(cx, cy, RX, RY, 0, A0, A1); c.stroke(); c.restore();
    for (let i = 0; i < n; i++) {
      const a = A0 + (i + .5) / Math.max(n, 1) * (A1 - A0) + (rnd() - .5) * .03, k = 1 + (rnd() - .5) * .06;
      spots.push([cx + Math.cos(a) * RX * k, cy + Math.sin(a) * RY * k, 84 + rnd() * 16]);
    }
  } else {
    /* منثورة: بعيد عن النص بالوسط وعن الستيكر. كل مرة نجرب ٤٠ مكان وناخذ الأبعد عن الباقي، عشان تتوزع بالتساوي بدون تكدس */
    const ok = (x, y, s) => !(x + s / 2 > 230 && x - s / 2 < 850 && y + s / 2 > 500 && y - s / 2 < 920) && !(x - s / 2 < 250 && y - s / 2 < 270);
    for (let i = 0; i < n; i++) {
      let best = null;
      for (let k = 0; k < 40; k++) {
        const s = 92 + rnd() * 36, x = 70 + rnd() * 940, y = 240 + rnd() * 1000;
        if (!ok(x, y, s)) continue;
        const dmin = Math.min(1e9, ...spots.map(([a, b2, s2]) => Math.hypot(a - x, b2 - y) - (s + s2) / 2));
        if (!best || dmin > best[3]) best = [x, y, s, dmin];
      }
      if (best) spots.push(best.slice(0, 3));
    }
  }
  ring.forEach((it, i) => {
    const sp = spots[i]; if (!sp) return;
    const [x, y, s] = sp;
    const gl = c.createRadialGradient(x, y, 4, x, y, s * .75); gl.addColorStop(0, hexA(t.acc, .32)); gl.addColorStop(1, hexA(t.acc, 0));
    c.fillStyle = gl; c.beginPath(); c.arc(x, y, s * .75, 0, 7); c.fill();
    c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14;
    c.translate(x, y); c.rotate((rnd() - .5) * .6); c.translate(-x, -y);
    A.img(`dom.ring.${i}.img`, { x: x - s / 2, y: y - s / 2, w: s, h: s, shape: 'none', label: it.name || 'مادة ' + (i + 1), ph: () => A.glyph(x, y, 16, 'rgba(255,255,255,.3)') });
    c.restore();
  });
  /* النص بالوسط (وبنص الدائرة: تحت القوس) */
  const ty = ARC ? cy - 270 : cy - 60;
  c.save(); c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 18; c.fillStyle = '#fffaf0';
  const l1 = d.title || 'كل الدومينات مفتوحة', words = l1.trim().split(/\s+/), mid = Math.ceil(words.length / 2);
  const lines = words.length > 2 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [l1];
  lines.forEach((ln, i) => { A.fit(ln, 700, ARC ? 84 : 96, 48, ARC ? 440 : 540); A.text(ln, cx, ty + i * 104 - (lines.length - 1) * 52); });
  c.restore();
  const pill = String(d.days || '').trim();
  if (pill) { A.font(700, 34); const w = c.measureText(pill).width + 76, py = ty + (lines.length - 1) * 52 + 78; A.rr(cx - w / 2, py, w, 62, 31); c.fillStyle = hexA(t.acc, .16); c.fill(); c.strokeStyle = hexA(t.acc, .8); c.lineWidth = 2; c.stroke();
    c.fillStyle = t.acc; c.textBaseline = 'middle'; A.text(pill, cx, py + 33); c.textBaseline = 'alphabetic'; }
  c.save(); c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 16;
  A.img('dom.sticker', { x: 14, y: 30, w: 220, h: 220, shape: 'none', label: 'الستيكر', ph: () => {} });
  c.restore();
  A.effects('front');
  BM.layouts.footer(A, 0);
};
