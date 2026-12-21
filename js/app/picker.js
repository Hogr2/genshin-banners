/* نافذة اختيار الصورة (الألبوم): فيها كل الشخصيات والأسلحة والآرتيفاكت من بيانات اللعبة،
   والصور اللي انضافت للمكتبة يدوياً، مع فلاتر وبحث. ولو تبي صورة من برا: رفع من الجهاز */
(() => {
  const U = BM.u, esc = U.esc, $ = id => document.getElementById(id), Y = () => BM.yatta;
  const modal = $('libModal'), grid = $('libGrid'), q = $('libQ'), chips = $('libChips');
  const ELEM = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo'];
  const WT = [['sword', 'سيف'], ['claymore', 'سيف ثقيل'], ['polearm', 'رمح'], ['bow', 'قوس'], ['catalyst', 'كتاب']];
  const STYLE = { character: 'card', weapon: 'transparent', artifact: 'transparent' };
  const SLOT_AR = { normal: 'الهجوم العادي', skill: 'المهارة', burst: 'الانفجار' };
  let path = null, type = null, catalog = [], names = {}, filt = {}, step = null, token = 0, openedAt = 0;
  /* اللمسة اللي فتحت الألبوم ممكن توصل لصورة تحت الإصبع وتختارها بالغلط، فنتجاهل أي ضغطة بأول جزء من الثانية */
  modal.addEventListener('click', e => { if (Date.now() - openedAt < 450) { e.stopPropagation(); e.preventDefault(); } }, true);

  // نوع الخانة: صورة الشخصية الكبيرة = splash
  const kindOf = p => p === 'char' ? 'splash' : BM.slotType(p);
  const listKind = t => t === 'weapon' ? 'weapon' : t === 'artifact' ? 'artifact' : 'character';
  const TITLE = { weapon: 'اختر سلاح', artifact: 'اختر آرتيفاكت', character: 'اختر شخصية', talent: 'اختر شخصية لمهاراتها', splash: 'اختر صورة الشخصية' };

  function chipRow() {
    const R = type === 'artifact' ? [5, 4] : [5, 4, 3].slice(0, type === 'weapon' ? 3 : 2);
    let h = R.map(r => `<button class="chipf ${filt.r === r ? 'on' : ''}" data-f="r" data-v="${r}">${r}★</button>`).join('');
    if (type === 'weapon') h += WT.map(([k, a]) => `<button class="chipf ${filt.w === k ? 'on' : ''}" data-f="w" data-v="${k}">${a}</button>`).join('');
    if (type !== 'weapon' && type !== 'artifact') h += ELEM.map(e => `<button class="chipf el ${filt.e === e ? 'on' : ''}" data-f="e" data-v="${e}" style="--c:${BM.elements[e].acc}">${BM.elements[e].ar}</button>`).join('');
    chips.innerHTML = step ? `<button class="chipf" data-back>→ رجوع للشخصيات</button>` : h;
  }

  async function draw() {
    chipRow();
    if (step) { // المهارات الثلاث للشخصية المختارة
      grid.innerHTML = step.list.map((t, i) => `<button class="libit pick" data-t="${i}"><img src="${esc(t.data)}" alt=""><span>${esc(SLOT_AR[t.slot])}</span><small>${esc(t.name)}</small></button>`).join('') || '<p class="libempty">ما لقيت مهارات لهالشخصية.</p>';
      return;
    }
    const term = q.value.trim(), my = ++token;
    // صور المكتبة اليدوية (اللي ما لها مقابل في بيانات اللعبة)
    const libT = type === 'splash' ? null : type;
    let lib = (BM.library || []).filter(it => it.type === libT && !it.yid);
    let cat = catalog;
    if (term) {
      const lt = term.toLowerCase();
      lib = lib.filter(it => (it.ar || '').toLowerCase().includes(lt) || (it.en || '').toLowerCase().includes(lt));
      try { cat = await Y().search(listKind(type), term); } catch (e) { cat = []; }
      if (my !== token) return;
    }
    cat = cat.filter(it => (!filt.r || it.rarity === filt.r) && (!filt.w || it.wtype === filt.w) && (!filt.e || it.element === filt.e));
    const libHTML = lib.map((it, i) => `<button class="libit pick" data-l="${i}"><img src="${esc(BM.libSrc(it))}" alt="" loading="lazy"><span>${esc(it.ar || it.en || '')}</span><small>من المكتبة</small></button>`).join('');
    const catHTML = cat.map((it, i) => `<button class="libit pick" data-c="${i}" style="${it.element ? `--c:${BM.elements[it.element].acc}` : ''}"><img src="${esc(Y().iconUrl(it))}" alt="" loading="lazy" class="${type === 'weapon' || type === 'artifact' ? 'r' + it.rarity : 'card'}"><span>${esc(names[it.en] || it.en)}</span>${names[it.en] ? `<small>${esc(it.en)}</small>` : ''}</button>`).join('');
    grid.innerHTML = libHTML + catHTML || `<p class="libempty">${catalog.length ? 'ما فيه نتائج.' : 'جاري تحميل الألبوم…'}</p>`;
    grid._lib = lib; grid._cat = cat; grid.scrollTop = 0;
  }

  BM.openPicker = async function (p) {
    const t = kindOf(p);
    if (!t) return BM.openFile(p);
    path = p; type = t; q.value = ''; filt = {}; step = null; catalog = [];
    $('libTitle').textContent = TITLE[t];
    openedAt = Date.now(); modal.classList.add('on'); draw();
    try {
      [catalog, names] = await Promise.all([Y().list(listKind(t)), Y().names()]);
      catalog = catalog.slice().sort((a, b) => b.rarity - a.rarity || (names[a.en] || a.en).localeCompare(names[b.en] || b.en));
    } catch (e) { grid.innerHTML = `<p class="libempty">ما قدرت أحمّل الألبوم من بيانات اللعبة (${esc(e.message)}). تقدر ترفع صورة من جهازك.</p>`; return; }
    if (type === t && modal.classList.contains('on')) draw();
    if (!matchMedia('(pointer: coarse)').matches) q.focus();
  };
  const close = () => { modal.classList.remove('on'); step = null; };

  let qt = 0;
  q.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(draw, 200); });
  chips.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.back !== undefined) { step = null; return draw(); }
    const f = b.dataset.f, v = f === 'r' ? +b.dataset.v : b.dataset.v;
    filt[f] = filt[f] === v ? undefined : v; draw();
  });
  $('libClose').addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  $('libUpload').addEventListener('click', () => { close(); BM.openFile(path); });

  /* يحط الصورة في الخانة ويعبّي الاسم والندرة */
  function apply(src, nm, rarity) {
    const b = BM.cur(), o = U.getP(b, path);
    Object.assign(o, { src, s: 1, x: 0, y: 0 }); delete o.orig;
    const holder = U.getP(b, path.replace(/\.img$/, ''));
    if (holder && nm && path !== 'char') {
      if (path.startsWith('weapons.')) { holder.name = nm; if (rarity) holder.rarity = +rarity; }
      else if (path.startsWith('art.') || path.startsWith('teams.')) holder.name = nm;
    }
    close(); BM.select(null); BM.changed(true); BM.adjust(path, true);
  }
  const busy = on => modal.classList.toggle('busy', on);

  grid.addEventListener('click', async e => {
    const btn = e.target.closest('.pick'); if (!btn || modal.classList.contains('busy')) return;
    const d = btn.dataset;
    if (d.l !== undefined) { const it = grid._lib[+d.l]; return apply(BM.libSrc(it), it.ar || it.en, it.rarity); }
    if (d.t !== undefined) { const t = step.list[+d.t]; return apply(t.data); }
    const it = grid._cat[+d.c], nm = names[it.en] || it.en;
    busy(true);
    try {
      if (type === 'talent') {
        const tl = await Y().talentImages(it);
        step = { list: ['normal', 'skill', 'burst'].filter(k => tl[k]).map(k => ({ slot: k, name: tl[k].name, data: tl[k].data })) };
        busy(false); return draw();
      }
      if (type === 'splash') { const s = await Y().splash(it); busy(false); if (!s) return BM.toast('صورة الشخصية مو موجودة'); return apply(s); }
      const img = await Y().sourceImage(it);
      busy(false);
      if (!img) return BM.toast('الصورة مو موجودة في بيانات اللعبة');
      apply(Y().render(img, STYLE[type], { element: it.element, rarity: it.rarity }), nm, it.rarity);
    } catch (err) { busy(false); BM.toast('ما قدرت أجيب الصورة: ' + err.message); }
  });

  BM.loadLibrary();
})();
