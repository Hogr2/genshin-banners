/* في المحرر: تكتب اسم الشخصية، والموقع يعبّي الاسم والعنصر والندرة ونوع السلاح،
   ويجيب صورة الشخصية الكبيرة (شفافة) وأيقونات المهارات الثلاث بلون عنصرها */
(() => {
  const U = BM.u, Y = BM.yatta, esc = U.esc, $ = id => document.getElementById(id);
  let results = [], picked = null;

  BM.autoCharHTML = () => `<div class="card autoc"><h4>تعبئة تلقائية من بيانات اللعبة</h4>
    <label class="f"><span>اسم الشخصية (عربي أو إنجليزي)</span><input type="search" id="acq" placeholder="Nefer أو نيفير" autocomplete="off"></label>
    <div class="acres" id="acres"></div>
    <div id="acopt" hidden>
      <label class="chk"><input type="checkbox" id="acMeta" checked> الاسم والعنصر والندرة ونوع السلاح</label>
      <label class="chk"><input type="checkbox" id="acSplash" checked> صورة الشخصية الكبيرة</label>
      ${BM.cur() && BM.cur().kind === 'mats' ? '<label class="chk"><input type="checkbox" id="acMats" checked> موارد التطوير (90 والتالينت 10/10/10)</label>' : '<label class="chk"><input type="checkbox" id="acTal" checked> أيقونات المهارات</label>'}
      <button class="btn pri" id="acGo">عبّي</button> <span class="note" id="acState" role="status"></span>
    </div></div>`;

  let t = 0;
  document.addEventListener('input', e => {
    if (e.target.id !== 'acq') return;
    clearTimeout(t); t = setTimeout(async () => {
      const q = e.target.value.trim(), box = $('acres'); $('acopt').hidden = true; picked = null;
      if (!q) { box.innerHTML = ''; return; }
      box.innerHTML = '<span class="note">جاري البحث…</span>';
      try {
        results = await Y.search('character', q); const ar = await Y.names();
        box.innerHTML = results.length ? results.map((it, i) => `<button class="acit" data-i="${i}"><img src="${esc(Y.iconUrl(it))}" alt=""><span>${esc(ar[it.en] || it.en)}${/traveler/i.test(it.en) ? ' · ' + esc((BM.elements[it.element] || {}).ar || '') : ''}</span></button>`).join('') : '<span class="note">ما لقيت شخصية بهالاسم</span>';
      } catch (err) { box.innerHTML = `<span class="note err">ما قدرت أوصل لبيانات اللعبة: ${esc(err.message)}</span>`; }
    }, 300);
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('.acit');
    if (b) { picked = results[+b.dataset.i]; document.querySelectorAll('.acit').forEach(x => x.classList.toggle('on', x === b)); $('acopt').hidden = false; return; }
    if (e.target.id !== 'acGo' || !picked) return;
    const go = e.target, st = $('acState'), cur = BM.cur(), it = picked; go.disabled = true;
    try {
      const ar = await Y.names(), done = [];
      if ($('acMeta').checked) {
        Object.assign(cur, { nameEn: it.en, nameAr: ar[it.en] || cur.nameAr, element: it.element || cur.element, rarity: it.rarity || cur.rarity, weaponType: Y.WTYPE_AR[it.wtype] || cur.weaponType, yid: it.id });
        done.push('البيانات');
      }
      if ($('acSplash').checked) {
        st.textContent = 'جاري جلب صورة الشخصية…';
        const s = await Y.splash(it);
        if (s) { cur.char = { src: s, s: 1, x: 0, y: 0 }; done.push('الصورة'); } else st.textContent = 'صورة الشخصية مو موجودة';
      }
      if ($('acMats') && $('acMats').checked) {
        st.textContent = 'جاري حساب الموارد…';
        const r = await Y.materials(it); let n = 0;
        const conv = async list => { const out = []; for (const x of list) { st.textContent = `جاري جلب صور الموارد… ${++n}`; out.push(BM.matItem({ id: x.id, name: x.name, rarity: x.rank, n: Math.round(x.n).toLocaleString('en-US'), img: { src: await Y.itemImage(x.icon).catch(() => '') } })); } return out; };
        cur.mats.asc = await conv(r.asc); cur.mats.tal = await conv(r.tal);
        done.push('الموارد');
      }
      if ($('acTal') && $('acTal').checked) {
        st.textContent = 'جاري جلب المهارات…';
        const tl = await Y.talentImages(it);
        // نطابق حسب اسم الخانة، وإذا مو واضح: المهارة ثم الانفجار ثم العادي
        const order = ['skill', 'burst', 'normal'];
        cur.talents.forEach((x, i) => {
          const l = x.label || '', key = /الانفجار|الت|ألت|burst|ult/i.test(l) ? 'burst' : /العادي|نورم|normal/i.test(l) ? 'normal' : /المهارة|سكل|skill/i.test(l) ? 'skill' : order[i];
          if (tl[key]) x.img = { src: tl[key].data, s: 1, x: 0, y: 0 };
        });
        if (Object.keys(tl).length) done.push('المهارات');
      }
      BM.changed(true); BM.toast(done.length ? `تعبّى: ${done.join('، ')} ✓` : 'ما تعبّى شي');
    } catch (err) { BM.toast('ما قدرت أجيب البيانات: ' + err.message); }
    go.disabled = false;
  });
})();
