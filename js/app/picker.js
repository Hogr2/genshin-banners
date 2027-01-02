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

  /* ---------- ستيكرات تشيبي الرسمية (Paimon's Paintings) محفوظة داخل الموقع في مجلد stickers ---------- */
  let stkIndex = null;
  /* مقارنة بالنطق: نحوّل العربي لحروف إنجليزية ونقارن الحروف الساكنة بس (فاريسا ≈ Varesa) */
  const AR = { 'ا': '', 'أ': '', 'إ': '', 'آ': '', 'ء': '', 'ئ': '', 'ؤ': '', 'ب': 'b', 'پ': 'b', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'j', 'ح': 'h', 'خ': 'k', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'S', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': '', 'غ': 'g', 'ف': 'f', 'ڤ': 'f', 'ق': 'k', 'ك': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': '', 'و': '', 'ي': '', 'ى': '', ' ': ' ' };
  const skelAr = t => [...t.trim().replace(/تش/g, 'ش')].map(ch => AR[ch] ?? '').join('').replace(/\s+/g, ' ');
  const skelEn = t => t.toLowerCase().replace(/sh/g, 'S').replace(/ch/g, 'S').replace(/kh/g, 'k').replace(/th/g, 't').replace(/ph/g, 'f').replace(/[^a-zS ]/g, '')
    .replace(/[aeiouyw]/g, '').replace(/v/g, 'f').replace(/p/g, 'b').replace(/[cq]/g, 'k').replace(/x/g, 'ks').replace(/(.)\1+/g, '$1');
  const lev = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
  const ALIAS = { Tartaglia: ['Childe'], Wanderer: ['Scaramouche'], Aether: ['Traveler'], Lumine: ['Traveler'], 'Raiden Shogun': ['Ei'] };
  function soundMatch(term, keys) {
    const sk = skelAr(term).replace(/(.)\1+/g, '$1').replace(/ /g, ''); if (sk.length < 2) return [];
    const scored = keys.map(k => {
      const parts = [k, ...k.split(' '), ...(ALIAS[k] || [])].map(x => skelEn(x).replace(/ /g, ''));
      let best = 0;
      parts.forEach(e => { if (!e) return; if (e === sk) best = Math.max(best, 3); else if (e.startsWith(sk)) best = Math.max(best, 2); else if (1 - lev(e, sk) / Math.max(e.length, sk.length) >= .7) best = Math.max(best, 1); });
      return { k, best };
    }).filter(x => x.best);
    const top = Math.max(0, ...scored.map(x => x.best));
    return scored.filter(x => x.best === top).map(x => x.k).slice(0, 6);
  }
  async function stickers(term) {
    if (!stkIndex) { const r = await fetch('stickers/index.json', { cache: 'no-cache' }); if (!r.ok) throw new Error('فهرس الستيكرات ' + r.status); stkIndex = await r.json(); }
    let names = [term], extra = [];
    if (/[\u0600-\u06FF]/.test(term)) {
      const r = await Y().search('character', term).catch(() => []); names = r.slice(0, 3).map(x => x.en);
      extra = soundMatch(term, Object.keys(stkIndex)); // لو الاسم العربي مو مسجّل، نقارن بالنطق
      if (!names.length && !extra.length) return [];
    }
    const k = x => x.toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();
    const keys = Object.keys(stkIndex), hit = new Set();
    names.forEach(n => {
      const nn = k(n); if (!nn) return;
      if (/traveler|aether|lumine/.test(nn)) { hit.add('Aether'); hit.add('Lumine'); }
      keys.forEach(key => {
        const kk = k(key);
        if (kk === nn || kk.includes(nn) || (nn.length > 3 && nn.split(' ').some(w => w.length > 3 && kk.split(' ').includes(w)))) hit.add(key);
      });
      if (nn === 'childe') hit.add('Tartaglia');
      if (/scaramouche|kunikuzushi/.test(nn)) hit.add('Wanderer');
    });
    extra.forEach(x => hit.add(x));
    return [...hit].flatMap(key => stkIndex[key].map(f => ({ thumb: 'stickers/' + f, name: key })));
  }
  async function drawStickers() {
    chips.innerHTML = '<button class="chipf" data-nostk>→ رجوع لصور الشخصيات</button>';
    const term = q.value.trim(), my = ++token;
    if (!term) { grid.innerHTML = '<p class="libempty">اكتب اسم الشخصية فوق (عربي أو إنجليزي) وتطلع لك ستيكراتها الرسمية.</p>'; return; }
    grid.innerHTML = '<p class="libempty">جاري البحث عن الستيكرات…</p>';
    try {
      const list = await stickers(term); if (my !== token) return;
      grid._stk = list;
      grid.innerHTML = list.map((s, i) => `<button class="libit pick" data-s="${i}"><img src="${esc(s.thumb)}" alt="" loading="lazy"><small>${esc(s.name)}</small></button>`).join('') || '<p class="libempty">ما لقيت ستيكرات لهالشخصية. المجموعة فيها الستيكرات الرسمية لين ناتلان، والشخصيات الأحدث لسا ما انضافت.</p>';
      grid.scrollTop = 0;
    } catch (e) { if (my === token) grid.innerHTML = `<p class="libempty">ما قدرت أحمّل الستيكرات (${esc(e.message)}).</p>`; }
  }
  /* نحمّل الستيكر ونحوله لصورة داخل البنر (أقصى 600 بكسل) */
  async function stickerData(url) {
    const r = await fetch(url); if (!r.ok) throw new Error(String(r.status));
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
    const catHTML = cat.map((it, i) => `<button class="libit pick" data-c="${i}" style="${it.element ? `--c:${BM.elements[it.element].acc}` : ''}"><img src="${esc(Y().iconUrl(it))}"${Y().altAttr(it)} alt="" loading="lazy" class="${type === 'weapon' || type === 'artifact' ? 'r' + it.rarity : 'card'}"><span>${esc(names[it.en] || it.en)}</span>${names[it.en] ? `<small>${esc(it.en)}</small>` : ''}</button>`).join('');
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
      else if (path.startsWith('art.') || path.startsWith('teams.') || path.startsWith('syn.')) holder.name = nm;
      else if (path.startsWith('dom.groups.')) { holder.name = nm; if (rarity) holder.rarity = +rarity; }
      else if (path === 'gear.img') { if (/[\u0600-\u06FF]/.test(nm)) b.nameAr = b.nameAr || nm; else b.nameEn = b.nameEn || nm; if (rarity) b.gear.rarity = +rarity; }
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
      // الدومينات: أيقونة شفافة، والخلفية حسب الندرة يرسمها البنر
      apply(Y().render(img, path.startsWith('dom.') ? 'transparent' : STYLE[type], { element: it.element, rarity: it.rarity, size: path.startsWith('dom.') ? 192 : undefined }), path.startsWith('dom.') && type === 'weapon' ? it.en : nm, it.rarity);
    } catch (err) { busy(false); BM.toast('ما قدرت أجيب الصورة: ' + err.message); }
  });

  BM.loadLibrary();
})();
