/* رجوع وإعادة للتعديلات (↶ ↷ و Ctrl+Z)، وتجاهل التعديلات المحلية والرجوع لنسخة الكل */
(() => {
  const $ = id => document.getElementById(id);
  let stack = [], idx = -1, timer = 0, restoring = false;
  // نسخة خفيفة: الكائنات تنسخ، والنصوص (مثل الصور) تتشارك بدون ما تتكرر في الذاكرة
  const clone = v => Array.isArray(v) ? v.map(clone) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clone(x)])) : v;
  const snap = () => { const b = BM.cur(); if (!b) return null; const c = clone(b); delete c._dirty; return c; };

  function ui() {
    $('btnUndo').disabled = idx <= 0; $('btnRedo').disabled = idx >= stack.length - 1;
    const b = BM.cur(), shared = b && BM.sync && BM.sync.entry(b.id);
    $('btnDiscard').hidden = !(b && b._dirty && shared);
  }
  BM.histReset = () => { clearTimeout(timer); const s = snap(); stack = s ? [s] : []; idx = stack.length - 1; ui(); };
  BM.onEdit = () => {
    if (restoring) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const s = snap(); if (!s) return;
      stack = stack.slice(0, idx + 1); stack.push(s);
      if (stack.length > 40) stack.shift();
      idx = stack.length - 1; ui();
    }, 350);
    ui();
  };
  function go(d) {
    clearTimeout(timer);
    const n = idx + d; if (n < 0 || n >= stack.length) return;
    idx = n; restoring = true;
    const b = BM.cur(), s = clone(stack[idx]); s.id = b.id;
    BM.store.banners[b.id] = s; BM.select && BM.select(null);
    BM.changed(true); restoring = false; ui();
  }
  $('btnUndo').addEventListener('click', () => go(-1));
  $('btnRedo').addEventListener('click', () => go(1));
  addEventListener('keydown', e => {
    if (document.body.dataset.view !== 'editor' || !(e.ctrlKey || e.metaKey)) return;
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; // داخل حقل نص: الرجوع حق المتصفح
    const k = e.key.toLowerCase();
    if (k === 'z' && !e.shiftKey) { e.preventDefault(); go(-1); }
    else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); go(1); }
  });

  /* تجاهل تعديلاتي: يمسح النسخة المحلية ويجيب آخر نسخة محفوظة للكل */
  BM.discardLocal = async (ask = true) => {
    const b = BM.cur(); if (!b) return;
    if (ask && !(await BM.confirm('تجاهل كل تعديلاتك على هذا البنر، وترجع لآخر نسخة محفوظة للكل؟', 'تجاهل تعديلاتي', 'لا'))) return;
    const id = b.id; delete BM.store.banners[id];
    try { await BM.sync.load(); await BM.sync.open(id); BM.select && BM.select(null); BM.renderForm(); BM.render(); BM.histReset(); BM.refreshMeta(); BM.toast('رجع البنر لآخر نسخة محفوظة للكل ✓'); }
    catch (e) { BM.toast(e.message); }
  };
  $('btnDiscard').addEventListener('click', () => BM.discardLocal());
})();
