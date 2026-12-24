/* الأسماء العربية: نافذة من الرئيسية تعرض كل الشخصيات والأسلحة والآرتيفاكت اللي ما لها اسم عربي،
   تكتب الأسماء وتحفظها مرة وحدة في data/names-ar.json */
(() => {
  const esc = BM.u.esc, $ = id => document.getElementById(id), Y = () => BM.yatta;
  const KINDS = [['character', 'شخصيات'], ['weapon', 'أسلحة'], ['artifact', 'آرتيفاكت']];
  let kind = 'character', lists = {}, names = {}, edits = {}, onlyMissing = true;

  async function counts() {
    try {
      [names] = await Promise.all([Y().names()]);
      for (const [k] of KINDS) if (!lists[k]) lists[k] = await Y().list(k);
      return KINDS.reduce((n, [k]) => n + lists[k].filter(it => !names[it.en]).length, 0);
    } catch (e) { return 0; }
  }
  BM.refreshNamesBadge = async () => {
    const b = $('btnNames'); if (!b) return;
    b.hidden = document.body.dataset.view !== 'home';
    if (b.hidden) return;
    const n = await counts(); b.dataset.n = n || ''; b.title = n ? `${n} بدون اسم عربي` : '';
  };

  function draw() {
    $('nmTabs').innerHTML = KINDS.map(([k, a]) => `<button class="chipf ${k === kind ? 'on' : ''}" data-k="${k}">${a} (${(lists[k] || []).filter(it => !names[it.en] && !edits[it.en]).length})</button>`).join('')
      + `<label class="chk" style="min-height:36px"><input type="checkbox" id="nmOnly" ${onlyMissing ? 'checked' : ''}> الناقصة بس</label>`;
    const term = $('nmQ').value.trim().toLowerCase();
    const items = (lists[kind] || []).filter(it => (!onlyMissing || !names[it.en]) && (!term || it.en.toLowerCase().includes(term) || (names[it.en] || '').includes(term)))
      .sort((a, b) => b.rarity - a.rarity || a.en.localeCompare(b.en));
    $('nmList').innerHTML = items.map(it => `<label class="nmrow"><img src="${esc(Y().iconUrl(it))}"${Y().altAttr(it)} alt="" loading="lazy"><span dir="ltr">${esc(it.en)}<small>${it.rarity ? it.rarity + '★' : ''}</small></span>
      <input data-en="${esc(it.en)}" value="${esc(edits[it.en] ?? names[it.en] ?? '')}" placeholder="الاسم بالعربي"></label>`).join('') || '<p class="libempty">كلها لها أسماء عربية ✓</p>';
    const n = Object.keys(edits).length; $('nmSave').textContent = n ? `حفظ (${n})` : 'حفظ'; $('nmSave').disabled = !n;
  }

  $('btnNames').addEventListener('click', async () => {
    if (!BM.gh.token) { if (await BM.confirm('حفظ الأسماء يحتاج مفتاح الحفظ (للأدمنز).', 'أضيف المفتاح', 'لاحقاً')) BM.showLogin(); return; }
    $('namesModal').classList.add('on'); $('nmList').innerHTML = '<p class="libempty">جاري التحميل…</p>';
    names = await Y().names(); await counts(); draw();
  });
  $('nmClose').addEventListener('click', () => $('namesModal').classList.remove('on'));
  $('nmTabs').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { kind = b.dataset.k; draw(); } });
  $('nmTabs').addEventListener('change', e => { if (e.target.id === 'nmOnly') { onlyMissing = e.target.checked; draw(); } });
  $('nmQ').addEventListener('input', draw);
  $('nmList').addEventListener('input', e => {
    const en = e.target.dataset.en; if (!en) return;
    const v = e.target.value.trim();
    if (v && v !== names[en]) edits[en] = v; else delete edits[en];
    const n = Object.keys(edits).length; $('nmSave').textContent = n ? `حفظ (${n})` : 'حفظ'; $('nmSave').disabled = !n;
  });
  $('nmList').addEventListener('keydown', e => { // Enter ينقلك للخانة اللي بعدها
    if (e.key !== 'Enter' || !e.target.dataset.en) return;
    e.preventDefault(); const all = [...$('nmList').querySelectorAll('input')], i = all.indexOf(e.target); if (all[i + 1]) all[i + 1].focus();
  });
  $('nmSave').addEventListener('click', async () => {
    const n = Object.keys(edits).length; if (!n) return;
    const btn = $('nmSave'); btn.disabled = true; btn.textContent = 'جاري الحفظ…';
    try {
      const fresh = await BM.gh.readJSON('data/names-ar.json', {});
      Object.assign(fresh, edits);
      const sha = await BM.gh.commit({ files: [{ path: 'data/names-ar.json', json: fresh }, await BM.gh.logFile({ user: BM.user, action: 'lib-names', name: `${n} اسم` })], message: `${BM.user}: أسماء عربية لـ ${n}` });
      Y().names_ = fresh; names = fresh; edits = {}; BM.toast(`انحفظت ${n} أسماء ✓`); draw(); BM.refreshNamesBadge();
    } catch (e) { BM.toast(BM.gh.errMsg(e)); btn.disabled = false; btn.textContent = `حفظ (${n})`; }
  });
})();
