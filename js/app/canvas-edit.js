/* التعديل على المعاينة مباشرة: اضغط خانة فاضية = رفع صورة، اضغط صورة = تحديد، اسحب = تحريك، عجلة أو الشريط = تكبير الصورة، إصبعين = تكبير المعاينة */
(() => {
  const U = BM.u, $ = id => document.getElementById(id);
  const ov = $('ov'), oc = ov.getContext('2d'), bar = $('imgbar'), zoom = $('zoom'), picker = $('pickFile');
  let sel = null;
  const obj = p => U.getP(BM.cur(), p);
  const has = p => U.okSrc((obj(p) || {}).src);
  const pt = e => { const r = ov.getBoundingClientRect(); return { x: (e.clientX - r.left) * BM.W / r.width, y: (e.clientY - r.top) * BM.H / r.height }; };
  const inside = (h, p) => h.shape === 'circle' ? Math.hypot(p.x - (h.x + h.w / 2), p.y - (h.y + h.h / 2)) <= h.w / 2 + 4 : p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h;
  const hitAt = p => { const hs = BM.hits || []; for (let i = hs.length - 1; i >= 0; i--) if (inside(hs[i], p)) return hs[i]; return null; };

  /* grab: مربع شفاف فوق الصورة المحددة يمسك اللمس (للسحب). برا المربع إصبع واحد ينزّل الصفحة عادي */
  const grab = $('grab'), zoomV = $('zoomV');
  const showZ = () => { if (sel) zoomV.textContent = Math.round((+(obj(sel.path) || {}).s || 1) * 100) + '%'; };
  BM.drawOverlay = function () {
    oc.clearRect(0, 0, BM.W, BM.H);
    grab.hidden = !sel || sel.path === 'bg';
    if (!sel) return;
    const h = (BM.hits || []).find(x => x.path === sel.path) || sel;
    if (!grab.hidden) Object.assign(grab.style, { left: h.x / BM.W * 100 + '%', top: h.y / BM.H * 100 + '%', width: h.w / BM.W * 100 + '%', height: h.h / BM.H * 100 + '%' });
    showZ();
    oc.save(); oc.lineWidth = 4; oc.setLineDash([12, 8]); oc.strokeStyle = '#fff'; oc.shadowColor = '#000'; oc.shadowBlur = 6;
    oc.beginPath();
    if (h.shape === 'circle') oc.arc(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 + 4, 0, 7); else oc.rect(h.x - 3, h.y - 3, h.w + 6, h.h + 6);
    oc.stroke(); oc.restore();
  };

  BM.select = function (h) {
    sel = h ? { ...h } : null;
    if (!sel && BM.bgEdit) { BM.bgEdit = false; BM.render(); }
    setTA();
    bar.hidden = !sel;
    if (sel) { $('imgLabel').textContent = sel.label || 'صورة'; zoom.value = Math.log2(+obj(sel.path).s || 1); syncTilt(); syncBg(); }
    BM.drawOverlay();
  };

  /* زر "ضبط" من الفورم: يحدد الخانة ويفتح المعاينة */
  BM.adjust = function (path, quiet) {
    if (path === 'bg') BM.bgEdit = true;
    BM.render();
    const h = path === 'bg' ? { path: 'bg', label: 'الخلفية', x: 0, y: 0, w: BM.W, h: BM.H, shape: 'rect' } : (BM.hits || []).find(x => x.path === path);
    if (!h) return;
    BM.select(h);
    if (matchMedia('(max-width: 899px)').matches) { BM.setTab('preview'); scrollTo(0, 0); }
    if (!quiet) BM.toast('اسحب الصورة لتحريكها، وكبّرها من الشريط');
  };

  BM.openFile = path => { picker.dataset.path = path; picker.click(); };
  BM.openPicker = BM.openFile; // picker.js يستبدلها بنافذة المكتبة
  picker.addEventListener('change', async () => { const f = picker.files[0]; if (f) await BM.setImage(picker.dataset.path, f); picker.value = ''; });

  /* ---------- تكبير المعاينة نفسها (مو الصورة): إصبعين في الجوال، Ctrl + عجلة الماوس في الكمبيوتر ---------- */
  const zm = $('zoomer'), stage = zm.parentElement, vzBtn = $('vzReset');
  const vz = { s: 1, x: 0, y: 0 };
  function setTA() { ov.style.touchAction = (sel && sel.path === 'bg') || vz.s > 1.01 ? 'none' : 'pan-y'; }
  function applyVZ() {
    const w = stage.clientWidth, h = stage.clientHeight;
    vz.s = U.clamp(vz.s, 1, 5); vz.x = U.clamp(vz.x, w * (1 - vz.s), 0); vz.y = U.clamp(vz.y, h * (1 - vz.s), 0);
    zm.style.transform = vz.s > 1.001 ? `translate(${vz.x}px,${vz.y}px) scale(${vz.s})` : '';
    vzBtn.hidden = vz.s <= 1.01; setTA();
  }
  BM.resetView = () => { vz.s = 1; vz.x = vz.y = 0; applyVZ(); };
  vzBtn.addEventListener('click', BM.resetView);
  const local = (cx, cy) => { const r = stage.getBoundingClientRect(); return { x: cx - r.left, y: cy - r.top }; };
  function zoomAt(m, s) { const k = s / vz.s; vz.x = m.x - (m.x - vz.x) * k; vz.y = m.y - (m.y - vz.y) * k; vz.s = s; applyVZ(); }
  let vp = null;
  stage.addEventListener('touchstart', e => {
    if (e.touches.length !== 2) return;
    const [a, b] = e.touches, m = local((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    vp = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: vz.s, x: vz.x, y: vz.y, m };
  }, { passive: true });
  stage.addEventListener('touchmove', e => {
    if (!vp || e.touches.length !== 2) return;
    e.preventDefault();
    const [a, b] = e.touches, m = local((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2);
    const s = U.clamp(vp.s * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / vp.d, 1, 5);
    vz.x = m.x - (vp.m.x - vp.x) / vp.s * s; vz.y = m.y - (vp.m.y - vp.y) / vp.s * s; vz.s = s; applyVZ();
  }, { passive: false });
  stage.addEventListener('touchend', e => { if (e.touches.length < 2) vp = null; });
  addEventListener('resize', applyVZ);

  let raf = 0; const redraw = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; BM.render(); }); };
  const pointers = new Map(); let drag = null, pinch = null, multi = false;

  const onDown = e => {
    const p = pt(e); pointers.set(e.pointerId, p);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (_) {}
    if (pointers.size >= 2) { multi = true; drag = null; return; } // إصبعين = تكبير المعاينة دائماً (حجم الصورة من الشريط بس)
    const onSel = sel && (sel.path === 'bg' || inside((BM.hits || []).find(x => x.path === sel.path) || sel, p));
    if (vz.s > 1.01 && !onSel) { // المعاينة مكبرة: السحب برا الصورة المحددة يحرّك المعاينة، واللمسة العادية تختار
      drag = { p, h: hitAt(p), moved: false, pan: { cx: e.clientX, cy: e.clientY, x: vz.x, y: vz.y } }; return;
    }
    let h = sel && sel.path === 'bg' ? sel : hitAt(p);
    if (sel && sel.path !== 'bg' && inside((BM.hits || []).find(x => x.path === sel.path) || sel, p)) h = sel;
    drag = { p, h, moved: false, ox: 0, oy: 0 };
    /* لمس بالإصبع برا المربع المحدد = تنزيل الصفحة أو ضغطة اختيار بس، ما يحرك أي صورة (عشان ما تتحرك صورة وأنت تنزّل) */
    if (e.pointerType === 'touch' && e.currentTarget === ov && !(sel && sel.path === 'bg')) { drag.tapOnly = true; return; }
    if (h && has(h.path)) {
      if (!sel || sel.path !== h.path) BM.select(h);
      const o = obj(h.path); drag.ox = +o.x || 0; drag.oy = +o.y || 0; drag.on = true;
    }
  };
  const onMove = e => {
    if (!pointers.has(e.pointerId)) return;
    const p = pt(e); pointers.set(e.pointerId, p);
    if (pinch && sel && pointers.size >= 2) {
      const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      obj(sel.path).s = U.clamp(pinch.s * d / pinch.d, .2, 6); zoom.value = Math.log2(obj(sel.path).s); redraw(); return;
    }
    if (!drag || multi) return;
    if (Math.hypot(p.x - drag.p.x, p.y - drag.p.y) > 6) drag.moved = true;
    if (drag.pan) { if (drag.moved) { vz.x = drag.pan.x + e.clientX - drag.pan.cx; vz.y = drag.pan.y + e.clientY - drag.pan.cy; applyVZ(); } return; }
    if (drag.on && drag.moved && sel) { const o = obj(sel.path); o.x = Math.round(drag.ox + p.x - drag.p.x); o.y = Math.round(drag.oy + p.y - drag.p.y); redraw(); }
  };
  const up = e => {
    pointers.delete(e.pointerId);
    if (pinch) { if (pointers.size < 2) { pinch = null; BM.save(); } drag = null; return; }
    if (multi) { if (!pointers.size) multi = false; drag = null; return; }
    if (!drag) return;
    const d = drag; drag = null;
    if (d.pan) { if (d.moved) return; if (d.h && has(d.h.path)) return BM.select(d.h); }
    else if (d.moved) { if (!d.tapOnly) BM.save(); return; }
    if (d.tapOnly && d.h && has(d.h.path)) return BM.select(d.h);
    if (d.h && !has(d.h.path)) BM.openPicker(d.h.path);
    else if (!d.h) BM.select(null);
  };
  const cancel = e => { pointers.delete(e.pointerId); if (drag && drag.on && drag.moved && sel) { const o = obj(sel.path); o.x = drag.ox; o.y = drag.oy; redraw(); } drag = null; pinch = null; if (!pointers.size) multi = false; };
  for (const el of [ov, grab]) {
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', cancel);
  }

  stage.addEventListener('wheel', e => {
    if (e.ctrlKey && !sel) { e.preventDefault(); zoomAt(local(e.clientX, e.clientY), vz.s * Math.pow(1.004, -e.deltaY)); return; }
    if (!sel) return;
    const h = sel.path === 'bg' ? sel : (BM.hits || []).find(x => x.path === sel.path);
    if (!h || !inside(h, pt(e))) return;
    e.preventDefault();
    const o = obj(sel.path); o.s = U.clamp((+o.s || 1) * Math.pow(1.0015, -e.deltaY), .2, 6); zoom.value = Math.log2(o.s); redraw(); BM.save();
  }, { passive: false });

  /* الميلان: الشريط مو خطي، قرب النص يتحرك ببطء (للتعديل الدقيق) وعلى الأطراف يوصل ±180.
     يلصق على 0 و±45 و±90 لو قريب منهم، وأزرار − + تحرك درجة وحدة */
  const tilt = $('tilt'), tiltV = $('tiltV');
  const t2a = t => Math.sign(t) * 180 * Math.pow(Math.abs(t) / 100, 2);
  const a2t = a => Math.sign(a) * 100 * Math.sqrt(Math.min(180, Math.abs(a)) / 180);
  function syncTilt() { const r = +obj(sel.path).r || 0; tilt.value = a2t(r); tiltV.textContent = r + '°'; }
  function setTilt(r, fromSlider) {
    r = Math.round(Math.max(-180, Math.min(180, r)));
    obj(sel.path).r = r; tiltV.textContent = r + '°'; if (!fromSlider) tilt.value = a2t(r); redraw(); BM.save();
  }
  tilt.addEventListener('input', () => {
    if (!sel) return; let r = t2a(+tilt.value); const snap = [0, 45, -45, 90, -90, 180, -180].find(v => Math.abs(v - r) <= 1.5); if (snap !== undefined) r = snap;
    setTilt(r, true);
  });
  zoom.addEventListener('input', () => { if (!sel) return; obj(sel.path).s = Math.pow(2, +zoom.value); showZ(); redraw(); BM.save(); });
  function nudgeZoom(k) { const o = obj(sel.path); o.s = U.clamp((+o.s || 1) * k, .2, 6); zoom.value = Math.log2(o.s); showZ(); redraw(); BM.save(); }
  bar.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.bar; if (!a || !sel) return;
    const o = obj(sel.path);
    if (a === 'change') BM.openPicker(sel.path);
    else if (a === 'rmbg') runBg(o, o.tol || 40);
    else if (a === 'orig') { if (o.orig) { o.src = o.orig; delete o.orig; delete o.tol; } syncBg(); BM.changed(true); }
    else if (a === 'reset') { Object.assign(o, { s: 1, x: 0, y: 0 }); zoom.value = 0; BM.changed(false); }
    else if (a === 'tilt0') { o.r = 0; syncTilt(); BM.changed(false); }
    else if (a === 'tminus') setTilt((+o.r || 0) - 1);
    else if (a === 'tplus') setTilt((+o.r || 0) + 1);
    else if (a === 'zout') nudgeZoom(1 / 1.03);
    else if (a === 'zin') nudgeZoom(1.03);
    else if (a === 'z1') nudgeZoom(1 / (+o.s || 1));
    else if (a === 'remove') { o.src = ''; BM.select(null); BM.changed(true); }
    else if (a === 'done') BM.select(null);
    else { const st = 4, m = { up: [0, -st], down: [0, st], left: [-st, 0], right: [st, 0] }[a]; if (m) { o.x = (+o.x || 0) + m[0]; o.y = (+o.y || 0) + m[1]; BM.changed(false); } }
  });
  /* إزالة الخلفية للصورة المحددة، والأصل يبقى محفوظ في orig */
  const tolEl = $('tol');
  function syncBg() { const o = sel && obj(sel.path); $('bgrow').hidden = !(o && o.orig); if (o && o.tol) tolEl.value = o.tol; }
  async function runBg(o, tol) {
    if (!o.src) return;
    const base = o.orig || o.src;
    try { BM.toast('جاري إزالة الخلفية…'); o.src = await BM.removeBg(base, tol); o.orig = base; o.tol = tol; syncBg(); BM.changed(true); }
    catch (e) { BM.toast('ما قدرت أعالج الصورة'); }
  }
  tolEl.addEventListener('change', () => { if (sel) runBg(obj(sel.path), +tolEl.value); });

  addEventListener('keydown', e => { if (e.key === 'Escape' && sel) BM.select(null); });
})();
