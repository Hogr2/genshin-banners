/* صفحة الإدارة: رفع صور للمكتبة وحذفها */
(() => {
  const U = BM.u, $ = id => document.getElementById(id), esc = U.esc;
  try { BM.user = localStorage.getItem('gi-user') || ''; } catch (e) { BM.user = ''; }
  const typeOpts = Object.entries(BM.LIB_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('type').innerHTML = typeOpts; $('ftype').innerHTML = '<option value="">الكل</option>' + typeOpts;
  let rows = [], lib = { items: [] };

  const toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
  const say = (el, html, cls = '') => { $(el).insertAdjacentHTML('beforeend', `<p class="${cls}">${html}</p>`); if (el === 'status') toast($(el).lastElementChild.textContent); };
  const clear = el => { $(el).innerHTML = ''; };
  const errMsg = e => esc(BM.gh.errMsg(e));

  /* ---------- المفتاح ---------- */
  $('token').value = BM.gh.token;
  $('saveTok').addEventListener('click', async () => {
    BM.gh.setToken($('token').value); clear('tokStatus');
    if (!BM.gh.token) return say('tokStatus', 'اكتب المفتاح أول.', 'err');
    try { (await BM.gh.check()) ? say('tokStatus', 'تمام، المفتاح شغال ويقدر يحفظ في المستودع ✓', 'ok') : say('tokStatus', 'المفتاح يقرأ بس، ما يقدر يكتب. فعّل صلاحية Contents: Read and write.', 'err'); loadLib(); }
    catch (e) { say('tokStatus', errMsg(e), 'err'); }
  });
  $('clearTok').addEventListener('click', () => { BM.gh.setToken(''); $('token').value = ''; clear('tokStatus'); say('tokStatus', 'تم مسح المفتاح من هذا الجهاز.'); });

  /* ---------- اختيار الصور ---------- */
  $('rmbg').addEventListener('change', () => { $('tolw').hidden = !$('rmbg').checked; reprocess(); });
  $('tol').addEventListener('change', reprocess);
  $('files').addEventListener('change', async e => {
    for (const f of e.target.files) {
      const orig = await BM.loadFile(f, 256);
      const base = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      rows.push({ id: U.uid(), orig, data: orig, ar: '', en: /[a-z]/i.test(base) ? base : '', rarity: $('type').value === 'weapon' ? 5 : '' });
    }
    e.target.value = ''; await reprocess();
  });
  async function reprocess() {
    for (const r of rows) r.data = $('rmbg').checked ? await BM.removeBg(r.orig, +$('tol').value) : r.orig;
    drawRows();
  }
  function drawRows() {
    $('rows').innerHTML = rows.map(r => `<div class="rowi" data-id="${r.id}">
      <img class="prevw" src="${esc(r.data)}" alt="">
      <label class="f"><span>الاسم بالعربي</span><input data-f="ar" value="${esc(r.ar)}"></label>
      <label class="f"><span>بالإنجليزي</span><input data-f="en" value="${esc(r.en)}"></label>
      <label class="f"><span>الندرة</span><select data-f="rarity"><option value="">—</option>${[5, 4, 3].map(n => `<option ${+r.rarity === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <button class="btn sm del" data-del aria-label="إزالة">✕</button></div>`).join('');
    $('save').disabled = !rows.length;
    $('save').textContent = rows.length ? `حفظ ${rows.length} صورة في المكتبة` : 'حفظ في المكتبة';
  }
  $('rows').addEventListener('input', e => { const f = e.target.dataset.f; if (!f) return; rows.find(r => r.id === e.target.closest('.rowi').dataset.id)[f] = e.target.value; });
  $('rows').addEventListener('click', e => { if (!e.target.closest('[data-del]')) return; const id = e.target.closest('.rowi').dataset.id; rows = rows.filter(r => r.id !== id); drawRows(); });

  /* ---------- الحفظ ---------- */
  const slug = s => (s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  $('save').addEventListener('click', async () => {
    if (!BM.gh.token) return toast('حط مفتاح GitHub أول');
    const missing = rows.find(r => !r.ar && !r.en); if (missing) return toast('كل صورة تحتاج اسم بالعربي أو بالإنجليزي');
    const type = $('type').value, btn = $('save'); btn.disabled = true; clear('status');
    try {
      say('status', 'جاري الحفظ في GitHub…');
      const cur = await BM.gh.readLibrary(), files = [], added = [];
      for (const r of rows) {
        const ext = r.data.startsWith('data:image/webp') ? 'webp' : 'png';
        const file = `assets/${type}/${slug(r.en) || 'img'}-${U.uid()}.${ext}`;
        files.push({ path: file, base64: r.data.split(',')[1] });
        added.push({ type, ar: r.ar.trim(), en: r.en.trim(), rarity: r.rarity ? +r.rarity : undefined, file, data: r.data });
      }
      cur.items = (cur.items || []).concat(added.map(({ data, ...it }) => it));
      files.push({ path: BM.config.libPath, json: cur });
      files.push(await BM.gh.logFile({ user: BM.user || '؟', action: 'lib-add', name: added.map(a => a.ar || a.en).join('، ') }));
      const sha = await BM.gh.commit({ files, message: `${BM.user ? BM.user + ': ' : ''}إضافة ${added.length} صورة (${BM.LIB_TYPES[type]})` });
      BM.pending.set(BM.pending.get().concat(added));
      say('status', `انحفظت ${added.length} صورة ✓ وتقدر تستخدمها في البنرات من هذا الجهاز على طول.`, 'ok');
      rows = []; drawRows(); lib = cur; drawLib();
      watch(sha);
    } catch (e) { say('status', errMsg(e), 'err'); }
    btn.disabled = !rows.length;
  });

  /* يتابع نشر الموقع لين تظهر الصور عند الكل */
  async function watch(sha) {
    const line = document.createElement('p'); $('status').appendChild(line);
    line.textContent = 'جاري نشر التحديث للكل…';
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, 5000));
      let st = null; try { st = await BM.gh.deployState(sha); } catch (e) {}
      if (!st) continue;
      if (st.status !== 'completed') { line.textContent = `جاري نشر التحديث للكل… (${st.status === 'queued' ? 'بالانتظار' : 'شغّال'})`; continue; }
      if (st.conclusion === 'success') { line.className = 'ok'; line.textContent = 'تم ✓ الصور صارت تظهر عند الكل (يمكن يحتاجون يحدّثون الصفحة).'; }
      else { line.className = 'err'; line.innerHTML = `فشل النشر (${esc(st.conclusion)}). الصور محفوظة في المستودع، بس الموقع ما تحدّث. <a href="${esc(st.url)}" target="_blank" rel="noopener">التفاصيل</a>`; }
      return;
    }
    line.textContent = 'النشر طوّل أكثر من العادة. شيّك على تبويب Actions في المستودع.';
  }

  /* ---------- المكتبة الحالية ---------- */
  async function loadLib() {
    try { lib = BM.gh.token ? await BM.gh.readLibrary() : { items: await BM.loadLibrary() }; }
    catch (e) { lib = { items: await BM.loadLibrary() }; }
    drawLib();
  }
  let armed = null, busy = false;
  function drawLib() {
    drawTrash();
    const term = $('q').value.trim().toLowerCase(), ft = $('ftype').value;
    const pend = new Map(BM.pending.get().map(p => [p.file, p.data]));
    const items = (lib.items || []).map((it, i) => ({ ...it, i })).filter(it => (!ft || it.type === ft) && (!term || (it.ar || '').toLowerCase().includes(term) || (it.en || '').toLowerCase().includes(term)));
    $('count').textContent = `(${(lib.items || []).length})`;
    $('lib').innerHTML = items.length ? items.map(it => `<div class="libit"><img src="${esc(pend.get(it.file) || it.file)}" alt="" loading="lazy"><span>${esc(it.ar || it.en)}</span><small>${esc(BM.LIB_TYPES[it.type] || '')}${it.rarity ? ' · ' + it.rarity + '★' : ''}</small>
      ${BM.gh.token ? `<button class="btn sm del x" data-rm="${it.i}" aria-label="حذف ${esc(it.ar || it.en)}">${armed === it.i ? '؟' : '✕'}</button>` : ''}</div>`).join('')
      : '<p class="libempty">ما فيه صور للحين.</p>';
  }
  $('q').addEventListener('input', drawLib); $('ftype').addEventListener('change', drawLib);
  /* حذف صورة = نقلها لسلة المكتبة (الملف يبقى) */
  $('lib').addEventListener('click', async e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const i = +b.dataset.rm;
    if (busy) return;
    if (armed !== i) { armed = i; drawLib(); toast('اضغط ؟ مرة ثانية لنقلها للسلة'); return; }
    armed = null; busy = true;
    // تختفي البطاقة على طول، وترجع إذا صار خطأ
    const card = b.closest('.libit'); card.classList.add('going');
    clear('status'); say('status', 'جاري النقل للسلة…');
    try {
      const cur = await BM.gh.readLibrary(), it = lib.items[i];
      cur.items = cur.items.filter(x => x.file !== it.file);
      cur.trash = [Object.assign({}, it, { i: undefined, deletedBy: BM.user || '؟', deletedAt: new Date().toISOString() })].concat((cur.trash || []).filter(x => x.file !== it.file));
      const sha = await BM.gh.commit({ files: [{ path: BM.config.libPath, json: cur }, await BM.gh.logFile({ user: BM.user || '؟', action: 'lib-trash', name: it.ar || it.en })], message: `${BM.user ? BM.user + ': ' : ''}نقل ${it.ar || it.en} لسلة المكتبة` });
      lib = cur; drawLib(); clear('status'); say('status', `انتقلت "${esc(it.ar || it.en)}" للسلة ✓ وتقدر ترجّعها من تحت.`, 'ok'); watch(sha);
    } catch (e2) { clear('status'); say('status', 'ما قدرت أحذف: ' + esc(BM.gh.errMsg(e2)), 'err'); drawLib(); }
    busy = false;
  });

  /* سلة المكتبة: استرجاع أو حذف نهائي */
  function drawTrash() {
    const tr = lib.trash || [];
    $('trashN').textContent = tr.length;
    $('ltrash').innerHTML = tr.length ? tr.map((it, i) => `<div class="libit"><img src="${esc(it.file)}" alt="" loading="lazy"><span>${esc(it.ar || it.en)}</span><small>حذفها ${esc(it.deletedBy || '؟')}</small>
      ${BM.gh.token ? `<div class="acts" style="justify-content:center"><button class="btn sm" data-res="${i}">استرجاع</button><button class="btn sm del" data-pur="${i}">نهائي</button></div>` : ''}</div>`).join('')
      : '<p class="libempty">السلة فاضية.</p>';
  }
  $('ltrash').addEventListener('click', async e => {
    const r = e.target.closest('[data-res]'), p = e.target.closest('[data-pur]'); if (!r && !p) return;
    const it = (lib.trash || [])[r ? +r.dataset.res : +p.dataset.pur];
    if (!it || busy) return;
    if (p && !confirmTyped(it)) return;
    busy = true; (r || p).closest('.libit').classList.add('going');
    clear('status'); say('status', r ? 'جاري الاسترجاع…' : 'جاري الحذف…');
    try {
      const cur = await BM.gh.readLibrary();
      cur.trash = (cur.trash || []).filter(x => x.file !== it.file);
      const files = [{ path: BM.config.libPath, json: cur }];
      let remove = [], msg, act;
      if (r) { const back = Object.assign({}, it); delete back.deletedBy; delete back.deletedAt; delete back.i; cur.items = (cur.items || []).concat(back); msg = `رجّع ${it.ar || it.en} للمكتبة`; act = 'lib-restore'; }
      else { remove = [it.file]; msg = `حذف ${it.ar || it.en} من المكتبة نهائياً`; act = 'lib-del'; }
      files.push(await BM.gh.logFile({ user: BM.user || '؟', action: act, name: it.ar || it.en }));
      const sha = await BM.gh.commit({ files, remove, message: `${BM.user ? BM.user + ': ' : ''}${msg}` });
      lib = cur; drawLib(); clear('status'); say('status', r ? `رجعت "${esc(it.ar || it.en)}" ✓` : `انحذفت "${esc(it.ar || it.en)}" نهائياً`, 'ok'); watch(sha);
    } catch (e2) { clear('status'); say('status', esc(BM.gh.errMsg(e2)), 'err'); drawLib(); }
    busy = false;
  });
  /* الحذف النهائي يحتاج كتابة اسم الصورة */
  let pendingPurge = null;
  function confirmTyped(it) {
    const name = it.ar || it.en;
    if (pendingPurge === it.file && $('purgeIn').value.trim() === name) { pendingPurge = null; $('purgeBox').hidden = true; return true; }
    pendingPurge = it.file; $('purgeBox').hidden = false; $('purgeLbl').textContent = `اكتب "${name}" ثم اضغط "نهائي" مرة ثانية`; $('purgeIn').value = ''; $('purgeIn').focus();
    return false;
  }

  BM.adminReload = loadLib; BM.adminWatch = watch;
  loadLib();
})();
