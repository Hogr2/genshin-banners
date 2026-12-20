/* نافذة اختيار الصورة: من المكتبة الجاهزة، أو رفع من الجهاز */
(() => {
  const U = BM.u, $ = id => document.getElementById(id);
  const modal = $('libModal'), grid = $('libGrid'), q = $('libQ');
  let path = null, type = null;

  function draw() {
    const term = q.value.trim().toLowerCase();
    const items = BM.library.filter(it => it.type === type && (!term || (it.ar || '').toLowerCase().includes(term) || (it.en || '').toLowerCase().includes(term)));
    grid.innerHTML = items.length
      ? items.map((it, i) => `<button class="libit" style="--i:${i}" data-i="${i}"><img src="${U.esc(BM.libSrc(it))}" alt="" loading="lazy"><span>${U.esc(it.ar || it.en || '')}</span>${it.en && it.ar ? `<small>${U.esc(it.en)}</small>` : ''}</button>`).join('')
      : `<p class="libempty">${BM.library.some(it => it.type === type) ? 'ما فيه نتائج بهالاسم.' : 'المكتبة فاضية لهالنوع للحين. ارفع صورة من جهازك، أو أضفها للمكتبة من صفحة الإدارة.'}</p>`;
    grid._items = items;
  }

  BM.openPicker = function (p) {
    const t = BM.slotType(p);
    if (!t) return BM.openFile(p);
    path = p; type = t; q.value = '';
    $('libTitle').textContent = 'اختر ' + BM.LIB_TYPES[t];
    draw(); modal.classList.add('on');
    if (!matchMedia('(pointer: coarse)').matches) q.focus();
  };
  const close = () => modal.classList.remove('on');

  q.addEventListener('input', draw);
  $('libClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('libUpload').addEventListener('click', () => { close(); BM.openFile(path); });

  grid.addEventListener('click', e => {
    const btn = e.target.closest('.libit'); if (!btn) return;
    const it = grid._items[+btn.dataset.i], b = BM.cur();
    Object.assign(U.getP(b, path), { src: BM.libSrc(it), s: 1, x: 0, y: 0 });
    delete U.getP(b, path).orig;
    // تعبئة الاسم والندرة تلقائياً
    const parent = path.replace(/\.img$/, ''), holder = U.getP(b, parent), nm = it.ar || it.en || '';
    if (holder && nm) {
      if (path.startsWith('weapons.')) { holder.name = nm; if (it.rarity) holder.rarity = +it.rarity; }
      else if (path.startsWith('art.') || path.startsWith('teams.')) holder.name = nm;
    }
    close(); BM.select(null); BM.changed(true);
    BM.adjust(path, true);
  });

  BM.loadLibrary();
})();
