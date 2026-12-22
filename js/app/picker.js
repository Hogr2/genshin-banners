/* نافذة اختيار الصورة (الألبوم): فيها كل الشخصيات والأسلحة والآرتيفاكت من بيانات اللعبة،
   والصور اللي انضافت للمكتبة يدوياً، مع فلاتر وبحث. ولو تبي صورة من برا: رفع من الجهاز */
(() => {
  const U = BM.u, esc = U.esc, $ = id => document.getElementById(id), Y = () => BM.yatta;
  const modal = $('libModal'), grid = $('libGrid'), q = $('libQ'), chips = $('libChips');
  const ELEM = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo'];
  const WT = [['sword', 'سيف'], ['claymore', 'سيف ثقيل'], ['polearm', 'رمح'], ['bow', 'قوس'], ['catalyst', 'كتاب']];
  const STYLE = { character: 'card', weapon: 'transparent', artifact: 'transparent' };
  const SLOT_AR = { normal: 'نورمال', skill: 'سكل', burst: 'الت' };
  let path = null, type = null, catalog = [], names = {}, filt = {}, step = null, token = 0, openedAt = 0, sticker = false;
  /* اللمسة اللي فتحت الألبوم ممكن توصل لصورة تحت الإصبع وتختارها بالغلط، فنتجاهل أي ضغطة بأول جزء من الثانية */
  modal.addEventListener('click', e => { if (Date.now() - openedAt < 450) { e.stopPropagation(); e.preventDefault(); } }, true);

  // نوع الخانة: صورة الشخصية الكبيرة = splash
  const kindOf = p => p === 'char' ? 'splash' : BM.slotType(p);
  const listKind = t => t === 'weapon' ? 'weapon' : t === 'artifact' ? 'artifact' : 'character';
  const TITLE = { weapon: 'اختر سلاح', artifact: 'اختر آرتيفاكت', character: 'اختر شخصية', talent: 'اختر شخصية لمهاراتها', splash: 'اختر صورة الشخصية' };

  /* ---------- ستيكرات تشيبي الرسمية (Paimon's Paintings) من ويكي قنشن على Fandom ---------- */
  const WIKI = 'https://genshin-impact.fandom.com/api.php';
  const stkCache = {};
  async function stickers(term) {
    let en = term;
    if (/[\u0600-\u06FF]/.test(term)) { const r = await Y().search('character', term).catch(() => []); if (!r.length) return []; en = r[0].en; }
    const key = en.toLowerCase(); if (stkCache[key]) return stkCache[key];
    const words = en.toLowerCase().split(/\s+/).filter(w => w.length > 2);
    const url = `${WIKI}?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=60&gsrsearch=${encodeURIComponent(`Paimon's Paintings ${en}`)}&prop=imageinfo&iiprop=url&iiurlwidth=360`;
    const r = await fetch(url); if (!r.ok) throw new Error('الويكي ردّ ' + r.status);
    const pages = Object.values(((await r.json()).query || {}).pages || {})
      .map(p => ({ title: p.title || '', thumb: (p.imageinfo || [])[0] && (p.imageinfo[0].thumburl || p.imageinfo[0].url), idx: p.index || 0 }))
      .filter(p => p.thumb && /\.(png|webp|gif)$/i.test(p.title));
    let out = pages.filter(p => /paint|emoji|sticker/i.test(p.title) && words.some(w => p.title.toLowerCase().includes(w)));
    if (!out.length) out = pages.filter(p => words.some(w => p.title.toLowerCase().includes(w)));
    out.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
    return (stkCache[key] = out);
  }
  async function drawStickers() {
    chips.innerHTML = '<button class="chipf" data-nostk>→ رجوع لصور الشخصيات</button>';
    const term = q.value.trim(), my = ++token;
    if (!term) { grid.innerHTML = '<p class="libempty">اكتب اسم الشخصية فوق (عربي أو إنجليزي) وتطلع لك ستيكراتها الرسمية.</p>'; return; }
    grid.innerHTML = '<p class="libempty">جاري البحث عن الستيكرات…</p>';
    try {
      const list = await stickers(term); if (my !== token) return;
      grid._stk = list;
      grid.innerHTML = list.map((s, i) => `<button class="libit pick" data-s="${i}"><img src="${esc(s.thumb)}" alt="" loading="lazy" referrerpolicy="no-referrer"></button>`).join('') || '<p class="libempty">ما لقيت ستيكرات لهالشخصية. الشخصيات الجديدة مرة أحياناً ما لها ستيكرات للحين.</p>';
      grid.scrollTop = 0;
    } catch (e) { if (my === token) grid.innerHTML = `<p class="libempty">ما قدرت أوصل لموقع الستيكرات (${esc(e.message)}).</p>`; }
  }
  /* نحمّل الستيكر ونحوله لصورة داخل البنر (أقصى 600 بكسل) */
  async function stickerData(url) {
    const r = await fetch(url, { mode: 'cors', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(String(r.status));
    const im = await createImageBitmap(await r.blob()), s = Math.min(1, 600 / Math.max(im.width, im.height));
    const c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
    let d = c.toDataURL('image/webp', .92); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png'); return d;
  }
  $('libSticker').addEventListener('click', () => {
    sticker = !sticker; $('libSticker').classList.toggle('on', sticker);
    $('libTitle').textContent = sticker ? 'ستيكر تشيبي' : TITLE[type];
    q.placeholder = sticker ? 'اسم الشخصية (Venti أو فنتي)…' : 'ابحث بالاسم (عربي أو إنجليزي)…';
    if (sticker) { const b = BM.cur(); q.value = (b && (b.nameEn || b.nameAr)) || q.value; }
    draw();
  });

  function chipRow() {
    const R = type === 'artifact' ? [5, 4] : [5, 4, 3].slice(0, type === 'weapon' ? 3 : 2);
    let h = R.map(r => `<button class="chipf ${filt.r === r ? 'on' : ''}" data-f="r" data-v="${r}">${r}★</button>`).join('');
    if (type === 'weapon') h += WT.map(([k, a]) => `<button class="chipf ${filt.w === k ? 'on' : ''}" data-f="w" data-v="${k}">${a}</button>`).join('');
    if (type !== 'weapon' && type !== 'artifact') h += ELEM.map(e => `<button class="chipf el ${filt.e === e ? 'on' : ''}" data-f="e" data-v="${e}" style="--c:${BM.elements[e].acc}">${BM.elements[e].ar}</button>`).join('');
    chips.innerHTML = step ? `<button class="chipf" data-back>→ رجوع للشخصيات</button>` : h;
  }

  async function draw() {
    if (sticker) return drawStickers();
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
    path = p; type = t; q.value = ''; filt = {}; step = null; catalog = []; sticker = false;
    $('libTitle').textContent = TITLE[t]; $('libSticker').hidden = t !== 'splash'; $('libSticker').classList.remove('on');
    q.placeholder = 'ابحث بالاسم (عربي أو إنجليزي)…';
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
    if (b.dataset.nostk !== undefined) { $('libSticker').click(); return; }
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
    if (d.s !== undefined) {
      busy(true);
      try { const data = await stickerData(grid._stk[+d.s].thumb); busy(false); return apply(data); }
      catch (err) { busy(false); return BM.toast('ما قدرت أحمّل الستيكر (' + err.message + '). جرب واحد ثاني أو ارفعه من جهازك'); }
    }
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
