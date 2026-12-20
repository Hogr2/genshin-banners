/* التعديل على المعاينة مباشرة: اضغط خانة فاضية = رفع صورة، اضغط صورة = تحديد، اسحب = تحريك، عجلة أو إصبعين = تكبير */
(() => {
  const U = BM.u, $ = id => document.getElementById(id);
  const ov = $('ov'), oc = ov.getContext('2d'), bar = $('imgbar'), zoom = $('zoom'), picker = $('pickFile');
  let sel = null;
  const obj = p => U.getP(BM.cur(), p);
  const has = p => U.okSrc((obj(p) || {}).src);
  const pt = e => { const r = ov.getBoundingClientRect(); return { x: (e.clientX - r.left) * BM.W / r.width, y: (e.clientY - r.top) * BM.H / r.height }; };
  const inside = (h, p) => h.shape === 'circle' ? Math.hypot(p.x - (h.x + h.w / 2), p.y - (h.y + h.h / 2)) <= h.w / 2 + 4 : p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h;
  const hitAt = p => { const hs = BM.hits || []; for (let i = hs.length - 1; i >= 0; i--) if (inside(hs[i], p)) return hs[i]; return null; };

  BM.drawOverlay = function () {
    oc.clearRect(0, 0, BM.W, BM.H);
    if (!sel) return;
    const h = (BM.hits || []).find(x => x.path === sel.path) || sel;
    oc.save(); oc.lineWidth = 4; oc.setLineDash([12, 8]); oc.strokeStyle = '#fff'; oc.shadowColor = '#000'; oc.shadowBlur = 6;
    oc.beginPath();
    if (h.shape === 'circle') oc.arc(h.x + h.w / 2, h.y + h.h / 2, h.w / 2 + 4, 0, 7); else oc.rect(h.x - 3, h.y - 3, h.w + 6, h.h + 6);
    oc.stroke(); oc.restore();
  };

  BM.select = function (h) {
    sel = h ? { ...h } : null;
    if (!sel && BM.bgEdit) { BM.bgEdit = false; BM.render(); }
    ov.style.touchAction = sel ? 'none' : 'pan-y';
    bar.hidden = !sel;
    if (sel) { $('imgLabel').textContent = sel.label || 'صورة'; zoom.value = Math.log2(+obj(sel.path).s || 1); syncBg(); }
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
    if (!quiet) BM.toast('اسحب الصورة لتحريكها، وكبّرها من الشريط أو بإصبعين');
  };

  BM.openFile = path => { picker.dataset.path = path; picker.click(); };
  BM.openPicker = BM.openFile; // picker.js يستبدلها بنافذة المكتبة
  picker.addEventListener('change', async () => { const f = picker.files[0]; if (f) await BM.setImage(picker.dataset.path, f); picker.value = ''; });

  let raf = 0; const redraw = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; BM.render(); }); };
  const pointers = new Map(); let drag = null, pinch = null;

  ov.addEventListener('pointerdown', e => {
    const p = pt(e); pointers.set(e.pointerId, p);
    try { ov.setPointerCapture(e.pointerId); } catch (_) {}
    if (pointers.size === 2 && sel) {
      const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: +obj(sel.path).s || 1 }; drag = null; return;
    }
    let h = sel && sel.path === 'bg' ? sel : hitAt(p);
    if (sel && sel.path !== 'bg' && inside((BM.hits || []).find(x => x.path === sel.path) || sel, p)) h = sel;
    drag = { p, h, moved: false, ox: 0, oy: 0 };
    if (h && has(h.path)) {
      if (!sel || sel.path !== h.path) BM.select(h);
      const o = obj(h.path); drag.ox = +o.x || 0; drag.oy = +o.y || 0; drag.on = true;
    }
  });
  ov.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const p = pt(e); pointers.set(e.pointerId, p);
    if (pinch && sel && pointers.size >= 2) {
      const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      obj(sel.path).s = U.clamp(pinch.s * d / pinch.d, .2, 6); zoom.value = Math.log2(obj(sel.path).s); redraw(); return;
    }
    if (!drag) return;
    if (Math.hypot(p.x - drag.p.x, p.y - drag.p.y) > 6) drag.moved = true;
    if (drag.on && drag.moved && sel) { const o = obj(sel.path); o.x = Math.round(drag.ox + p.x - drag.p.x); o.y = Math.round(drag.oy + p.y - drag.p.y); redraw(); }
  });
  const up = e => {
    pointers.delete(e.pointerId);
    if (pinch) { if (pointers.size < 2) { pinch = null; BM.save(); } drag = null; return; }
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved) { BM.save(); return; }
    if (d.h && !has(d.h.path)) BM.openPicker(d.h.path);
    else if (!d.h) BM.select(null);
  };
  ov.addEventListener('pointerup', up);
  ov.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); drag = null; pinch = null; });

  ov.addEventListener('wheel', e => {
    if (!sel) return;
    const h = sel.path === 'bg' ? sel : (BM.hits || []).find(x => x.path === sel.path);
    if (!h || !inside(h, pt(e))) return;
    e.preventDefault();
    const o = obj(sel.path); o.s = U.clamp((+o.s || 1) * Math.pow(1.0015, -e.deltaY), .2, 6); zoom.value = Math.log2(o.s); redraw(); BM.save();
  }, { passive: false });

  zoom.addEventListener('input', () => { if (!sel) return; obj(sel.path).s = Math.pow(2, +zoom.value); redraw(); BM.save(); });
  bar.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.bar; if (!a || !sel) return;
    const o = obj(sel.path);
    if (a === 'change') BM.openPicker(sel.path);
    else if (a === 'rmbg') runBg(o, o.tol || 40);
    else if (a === 'orig') { if (o.orig) { o.src = o.orig; delete o.orig; delete o.tol; } syncBg(); BM.changed(true); }
    else if (a === 'reset') { Object.assign(o, { s: 1, x: 0, y: 0 }); zoom.value = 0; BM.changed(false); }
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
