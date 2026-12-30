/* إضافة تلقائية للمكتبة من قاعدة بيانات اللعبة: بالاسم، أو جماعي بالفلاتر، وتعبئة الأسماء العربية الناقصة */
(() => {
  const U = BM.u, Y = BM.yatta, $ = id => document.getElementById(id), esc = U.esc;
  const TYPE_AR = { character: 'شخصية', weapon: 'سلاح', artifact: 'آرتيفاكت', talent: 'مهارات' };
  const STYLE_DEF = { character: 'card', weapon: 'transparent', artifact: 'transparent', talent: 'talent' };
  const SLOT_AR = { normal: 'الهجوم العادي', skill: 'المهارة', burst: 'الانفجار' };
  const ELEM_AR = { anemo: 'أنيمو', geo: 'جيو', electro: 'إلكترو', dendro: 'دندرو', hydro: 'هيدرو', pyro: 'بايرو', cryo: 'كرايو' };
  const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2800); };
  const say = (html, cls = '') => { $('aStatus').insertAdjacentHTML('beforeend', `<p class="${cls}">${html}</p>`); };
  const slug = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'img';
  const type = () => $('aType').value, style = () => type() === 'talent' ? 'talent' : $('aStyle').value;
  let mode = 'one', picked = null, prepared = [], lib = { items: [] };

  /* ---------- أدوات ---------- */
  async function freshLib() { lib = BM.gh.token ? await BM.gh.readLibrary() : { items: await BM.loadLibrary() }; return lib; }
  const exists = (it, slot) => { const t = slot ? 'talent' : it.kind;
    return (lib.items || []).find(x => x.type === t && ((x.yid && x.yid === it.id && (x.slot || '') === (slot || '')) || (!slot && x.en && x.en.toLowerCase() === it.en.toLowerCase()))); };
  const meta = it => [it.rarity ? it.rarity + '★' : '', ELEM_AR[it.element] || '', Y.REGION_AR[it.region] || it.region || '', Y.WTYPE_AR[it.wtype] || ''].filter(Boolean).join(' · ');

  /* ---------- الواجهة ---------- */
  document.querySelectorAll('[data-am]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.am; document.querySelectorAll('[data-am]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('aOne').hidden = mode !== 'one'; $('aBulk').hidden = mode !== 'bulk';
  }));
  $('aRegion').innerHTML = '<option value="">كل المناطق</option>' + Y.REGIONS.map(r => `<option value="${r}">${Y.REGION_AR[r]}</option>`).join('');
  $('aType').addEventListener('change', () => {
    $('aStyle').value = STYLE_DEF[type()]; $('aStyleW').hidden = type() === 'talent';
    $('aWtypeW').hidden = !['weapon', 'character', 'talent'].includes(type()); $('aRegionW').hidden = type() === 'artifact';
    $('aElem').closest('label').hidden = ['weapon', 'artifact'].includes(type());
    $('aRes').innerHTML = ''; $('aPick').innerHTML = ''; picked = null; $('aList').innerHTML = '';
    if ($('aq').value.trim()) doSearch();
  });
  $('aStyle').addEventListener('change', () => { if (picked) preparePick(picked); });

  /* ---------- بالاسم ---------- */
  let st = 0;
  $('aq').addEventListener('input', () => { clearTimeout(st); st = setTimeout(doSearch, 300); });
  async function doSearch() {
    const q = $('aq').value.trim(); if (!q) { $('aRes').innerHTML = ''; return; }
    $('aRes').innerHTML = '<p class="note">جاري البحث…</p>';
    try {
      const kind = type() === 'talent' ? 'character' : type(), r = await Y.search(kind, q), ar = await Y.names();
      $('aRes').innerHTML = r.length ? r.map((it, i) => `<button class="libit ares" data-i="${i}"><img src="${esc(Y.iconUrl(it))}" alt="" loading="lazy"><span>${esc(kind === 'character' && Y.trav(it) ? Y.trav(it).label : ar[it.en] || it.en)}</span><small>${esc(kind === 'character' && Y.trav(it) ? Y.trav(it).en : it.en)}</small><small>${esc(meta(it))}</small></button>`).join('')
        : '<p class="libempty">ما لقيت شي بهالاسم. جرّب الإنجليزي أو تهجئة ثانية.</p>';
      $('aRes')._r = r;
    } catch (e) { $('aRes').innerHTML = `<p class="libempty err">ما قدرت أوصل لقاعدة بيانات اللعبة: ${esc(e.message)}</p>`; }
  }
  $('aRes').addEventListener('click', e => { const b = e.target.closest('.ares'); if (b) preparePick($('aRes')._r[+b.dataset.i]); });

  /* يجهز المعاينة: صورة وحدة، أو 3 للمهارات */
  async function preparePick(it) {
    picked = it; prepared = []; $('aPick').innerHTML = '<p class="note">جاري تجهيز الصورة…</p>';
    await freshLib().catch(() => {});
    const ar = await Y.names();
    try {
      if (type() === 'talent') {
        const t = await Y.talentImages(it);
        for (const slot of ['normal', 'skill', 'burst']) if (t[slot]) prepared.push({ it, slot, data: t[slot].data, en: t[slot].name, ar: ar[it.en] ? `${ar[it.en]} - ${SLOT_AR[slot]}` : '', ex: exists(it, slot) });
      } else {
        const img = await Y.sourceImage(it);
        if (!img) throw new Error('الصورة مو موجودة في قاعدة البيانات');
        prepared.push({ it, data: Y.render(img, style(), { element: it.element, rarity: it.rarity }), en: it.en, ar: ar[it.en] || '', ex: exists(it) });
      }
      drawPick();
    } catch (e) { $('aPick').innerHTML = `<p class="libempty err">${esc(e.message)}</p>`; }
  }
  function drawPick() {
    const allEx = prepared.every(p => p.ex);
    $('aPick').innerHTML = prepared.map((p, i) => `<div class="rowi auto" data-i="${i}">
      <img class="prevw" src="${esc(p.data)}" alt="">
      <label class="f"><span>الاسم بالعربي${type() === 'talent' ? '' : ' (ينحفظ للمرات الجاية)'}</span><input data-f="ar" value="${esc(p.ar)}" placeholder="مثلاً: نيفير"></label>
      <label class="f"><span>بالإنجليزي</span><input data-f="en" value="${esc(p.en)}"></label>
      <div class="note">${esc(type() === 'talent' ? SLOT_AR[p.slot] : meta(p.it))}${p.ex ? '<br><b class="err">موجودة في المكتبة</b>' : ''}</div></div>`).join('')
      + `<button class="btn pri" id="aSaveOne" ${allEx ? 'disabled' : ''}>${allEx ? 'موجودة في المكتبة من قبل' : 'حفظ في المكتبة'}</button>`;
  }
  $('aPick').addEventListener('input', e => { const f = e.target.dataset.f; if (f) prepared[+e.target.closest('.rowi').dataset.i][f] = e.target.value; });
  $('aPick').addEventListener('click', e => { if (e.target.id === 'aSaveOne') save(prepared.filter(p => !p.ex), e.target); });

  /* ---------- جماعي ---------- */
  let bulk = [];
  $('aShow').addEventListener('click', async () => {
    $('aList').innerHTML = '<p class="note">جاري جلب القائمة…</p>';
    try {
      await freshLib().catch(() => {});
      const kind = type() === 'talent' ? 'character' : type(), ar = await Y.names();
      const tp = type(), R = $('aRarity').value, G = tp === 'artifact' ? '' : $('aRegion').value,
        W = tp === 'artifact' ? '' : $('aWtype').value, E = tp === 'weapon' || tp === 'artifact' ? '' : $('aElem').value;
      bulk = (await Y.list(kind)).filter(it => (!R || it.rarity === +R) && (!G || it.region === G) && (!W || it.wtype === W) && (!E || it.element === E))
        .sort((a, b) => b.rarity - a.rarity || a.en.localeCompare(b.en));
      bulk.forEach(it => { it._ex = type() === 'talent' ? ['normal', 'skill', 'burst'].every(s => exists(it, s)) : !!exists(it); it._on = !it._ex; });
      drawBulk(ar);
    } catch (e) { $('aList').innerHTML = `<p class="libempty err">ما قدرت أوصل لقاعدة بيانات اللعبة: ${esc(e.message)}</p>`; }
  });
  function drawBulk(ar) {
    const n = bulk.filter(x => x._on).length;
    $('aList').innerHTML = bulk.length ? `<div class="acts"><button class="btn sm" id="aAll">تحديد الكل</button><button class="btn sm" id="aNone">إلغاء التحديد</button><span class="note">${bulk.length} نتيجة، الموجود في المكتبة مؤشّر عليه</span></div>
      <div class="libgrid">${bulk.map((it, i) => `<label class="libit bulk ${it._ex ? 'have' : ''}"><input type="checkbox" data-b="${i}" ${it._on ? 'checked' : ''} ${it._ex ? 'disabled' : ''}><img src="${esc(Y.iconUrl(it))}" alt="" loading="lazy"><span>${esc((ar || {})[it.en] || it.en)}</span><small>${it._ex ? 'موجودة ✓' : esc(meta(it))}</small></label>`).join('')}</div>
      <button class="btn pri" id="aImport" ${n ? '' : 'disabled'}>استيراد المختار (${n}${type() === 'talent' ? ' شخصية × 3 مهارات' : ''})</button>`
      : '<p class="libempty">ما فيه نتائج بهالفلاتر.</p>';
  }
  $('aList').addEventListener('change', e => { const i = e.target.dataset.b; if (i === undefined) return; bulk[+i]._on = e.target.checked; const n = bulk.filter(x => x._on).length; const b = $('aImport'); if (b) { b.disabled = !n; b.textContent = `استيراد المختار (${n}${type() === 'talent' ? ' شخصية × 3 مهارات' : ''})`; } });
  $('aList').addEventListener('click', async e => {
    if (e.target.id === 'aAll' || e.target.id === 'aNone') { bulk.forEach(x => { if (!x._ex) x._on = e.target.id === 'aAll'; }); drawBulk(await Y.names()); return; }
    if (e.target.id !== 'aImport') return;
    const sel = bulk.filter(x => x._on), btn = e.target, ar = await Y.names(), fails = [];
    btn.disabled = true; $('aStatus').innerHTML = ''; const bar = $('aBar'); bar.hidden = false; bar.max = sel.length; bar.value = 0;
    say(`جاري تجهيز ${sel.length}${type() === 'talent' ? ' شخصية' : ' صورة'}…`);
    const ready = []; let k = 0;
    await Promise.all(sel.map(async it => {
      try {
        if (type() === 'talent') {
          const t = await Y.talentImages(it);
          for (const s of ['normal', 'skill', 'burst']) if (t[s] && !exists(it, s)) ready.push({ it, slot: s, data: t[s].data, en: t[s].name, ar: ar[it.en] ? `${ar[it.en]} - ${SLOT_AR[s]}` : '' });
          if (!Object.keys(t).length) fails.push(it.en);
        } else {
          const img = await Y.sourceImage(it);
          if (!img) fails.push(it.en);
          else ready.push({ it, data: Y.render(img, style(), { element: it.element, rarity: it.rarity }), en: it.en, ar: ar[it.en] || '' });
        }
      } catch (err) { fails.push(it.en); }
      bar.value = ++k;
    }));
    if (fails.length) say(`ما قدرت أجيب ${fails.length}: ${esc(fails.join('، '))}. كملت الباقي.`, 'err');
    if (ready.length) await save(ready, btn); else say('ما فيه شي ينحفظ.', 'err');
    bar.hidden = true;
  });

  /* ---------- الحفظ: commit واحد للكل ---------- */
  async function save(list, btn) {
    if (!BM.gh.token) return toast('حط مفتاح GitHub فوق أول');
    if (!list.length) return;
    btn.disabled = true; const bar = $('aBar'); bar.hidden = false; bar.max = list.length; bar.value = 0;
    try {
      say(`جاري رفع ${list.length} صورة لـ GitHub…`);
      const cur = await BM.gh.readLibrary(), names = await BM.gh.readJSON('data/names-ar.json', {});
      let namesChanged = false; const files = [], added = [];
      for (const p of list) {
        const t = p.slot ? 'talent' : p.it.kind, ext = p.data.startsWith('data:image/webp') ? 'webp' : 'png';
        const file = `assets/${t}/${slug(p.it.en)}${p.slot ? '-' + p.slot : ''}-${U.uid()}.${ext}`;
        files.push({ path: file, base64: p.data.split(',')[1] });
        const item = { type: t, ar: (p.ar || '').trim(), en: (p.en || p.it.en).trim(), rarity: p.it.rarity || undefined, file, yid: p.it.id, auto: true };
        if (p.it.element) item.element = p.it.element; if (p.it.region) item.region = p.it.region; if (p.it.wtype) item.wtype = p.it.wtype;
        if (p.slot) { item.slot = p.slot; item.char = p.it.en; }
        added.push(Object.assign({}, item, { data: p.data }));
        if (!p.slot && item.ar && names[p.it.en] !== item.ar) { names[p.it.en] = item.ar; namesChanged = true; }
      }
      cur.items = (cur.items || []).concat(added.map(({ data, ...x }) => x));
      files.push({ path: BM.config.libPath, json: cur });
      if (namesChanged) files.push({ path: 'data/names-ar.json', json: names });
      const label = added.length > 3 ? `${added.length} صورة (${TYPE_AR[type()]})` : added.map(a => a.ar || a.en).join('، ');
      files.push(await BM.gh.logFile({ user: BM.user || '؟', action: 'lib-add', name: label + ' (تلقائي)' }));
      const sha = await BM.gh.commit({ files, message: `${BM.user ? BM.user + ': ' : ''}إضافة تلقائية: ${label}`, onProgress: (d) => { bar.value = d; } });
      BM.pending.set(BM.pending.get().concat(added));
      if (namesChanged) Y.names_ = names;
      say(`انحفظت ${added.length} صورة ✓ وتقدر تستخدمها في البنرات من هذا الجهاز على طول.`, 'ok');
      lib = cur; $('aPick').innerHTML = ''; picked = null;
      if (mode === 'bulk') $('aShow').click();
      BM.adminReload && BM.adminReload(); drawMissing(cur);
      BM.adminWatch && BM.adminWatch(sha);
    } catch (e) { say(esc(BM.gh.errMsg(e)), 'err'); }
    bar.hidden = true; btn.disabled = false;
  }

  /* ---------- أسماء عربية ناقصة ---------- */
  let miss = [], mi = 0, edits = {};
  function drawMissing(l) {
    miss = ((l || lib).items || []).filter(x => !x.ar && x.type !== 'talent' && x.type !== 'other');
    $('missN').textContent = miss.length; $('missBox').hidden = !miss.length && !Object.keys(edits).length;
    if (!$('missWalk').hidden) showMiss();
  }
  function showMiss() {
    const pend = new Map(BM.pending.get().map(p => [p.file, p.data]));
    if (mi >= miss.length) { $('missWalk').innerHTML = `<p class="note">خلصت القائمة. ${Object.keys(edits).length ? 'اضغط حفظ.' : ''}</p>`; return; }
    const x = miss[mi];
    $('missWalk').innerHTML = `<div class="rowi auto"><img class="prevw" src="${esc(pend.get(x.file) || x.file)}" alt=""><div><b dir="ltr">${esc(x.en)}</b><br><small class="note">${esc(TYPE_AR[x.type] || '')} · ${mi + 1} من ${miss.length}</small></div>
      <label class="f"><span>الاسم بالعربي</span><input id="missIn" value="${esc(edits[x.file] || '')}" placeholder="اكتب واضغط Enter"></label></div>
      <div class="acts"><button class="btn sm" id="missPrev" ${mi ? '' : 'disabled'}>السابق</button><button class="btn sm" id="missNext">التالي</button></div>`;
    $('missIn').focus();
  }
  $('missStart').addEventListener('click', () => { mi = 0; $('missWalk').hidden = false; showMiss(); $('missSave').hidden = false; });
  $('missWalk').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'missIn') { e.preventDefault(); $('missNext').click(); } });
  $('missWalk').addEventListener('input', e => { if (e.target.id === 'missIn') { const v = e.target.value.trim(); if (v) edits[miss[mi].file] = v; else delete edits[miss[mi].file]; $('missSave').textContent = `حفظ الأسماء (${Object.keys(edits).length})`; } });
  $('missWalk').addEventListener('click', e => { if (e.target.id === 'missNext') { mi++; showMiss(); } if (e.target.id === 'missPrev') { mi = Math.max(0, mi - 1); showMiss(); } });
  $('missSave').addEventListener('click', async () => {
    if (!BM.gh.token) return toast('حط مفتاح GitHub فوق أول');
    const n = Object.keys(edits).length; if (!n) return toast('ما كتبت ولا اسم');
    const btn = $('missSave'); btn.disabled = true;
    try {
      const cur = await BM.gh.readLibrary(), names = await BM.gh.readJSON('data/names-ar.json', {});
      cur.items.forEach(x => { if (edits[x.file]) { x.ar = edits[x.file]; if (x.en) names[x.en] = x.ar; } });
      // المهارات تاخذ اسم شخصيتها تلقائياً
      cur.items.forEach(x => { if (x.type === 'talent' && !x.ar && x.char && names[x.char]) x.ar = `${names[x.char]} - ${SLOT_AR[x.slot] || ''}`; });
      const sha = await BM.gh.commit({ files: [{ path: BM.config.libPath, json: cur }, { path: 'data/names-ar.json', json: names }, await BM.gh.logFile({ user: BM.user || '؟', action: 'lib-names', name: `${n} اسم` })], message: `${BM.user ? BM.user + ': ' : ''}أسماء عربية لـ ${n} صورة` });
      Y.names_ = names; edits = {}; lib = cur; mi = 0; btn.textContent = 'حفظ الأسماء (0)';
      toast(`انحفظت ${n} أسماء ✓`); BM.adminReload && BM.adminReload(); drawMissing(cur); BM.adminWatch && BM.adminWatch(sha);
    } catch (e) { toast(BM.gh.errMsg(e)); }
    btn.disabled = false;
  });

  freshLib().then(drawMissing).catch(() => {});
})();
