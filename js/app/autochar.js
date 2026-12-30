/* في المحرر: تكتب اسم الشخصية، والموقع يعبّي الاسم والعنصر والندرة ونوع السلاح،
   ويجيب صورة الشخصية الكبيرة (شفافة) وأيقونات المهارات الثلاث بلون عنصرها */
(() => {
  const U = BM.u, Y = BM.yatta, esc = U.esc, $ = id => document.getElementById(id);
  let results = [], picked = null;

  const KIND = () => (BM.cur() || {}).kind, SK = () => KIND() === 'weapon' ? 'weapon' : KIND() === 'arti' ? 'artifact' : 'character';
  BM.autoCharHTML = () => SK() !== 'character' ? `<div class="card autoc"><h4>تعبئة تلقائية من بيانات اللعبة</h4>
    <label class="f"><span>${SK() === 'weapon' ? 'اسم السلاح' : 'اسم سيت الآرتيفاكت'} (بالإنجليزي)</span><input type="search" id="acq" placeholder="${SK() === 'weapon' ? 'Aqua Simulacra' : 'Noblesse Oblige'}" autocomplete="off"></label>
    <div class="acres" id="acres"></div>
    <div id="acopt" hidden>
      <label class="chk"><input type="checkbox" id="acMeta" checked> الاسم والندرة والصورة${SK() === 'weapon' ? ' ونوع السلاح والستات الثانوي' : ''}</label>
      <label class="chk"><input type="checkbox" id="acText" checked> الشرح (بالإنجليزي، تترجمه بعدين)</label>
      ${SK() === 'weapon' ? '<label class="chk"><input type="checkbox" id="acWMats" checked> موارد تطوير السلاح</label>' : ''}
      <button class="btn pri" id="acGo">عبّي</button> <span class="note" id="acState" role="status"></span>
    </div></div>` : `<div class="card autoc"><h4>تعبئة تلقائية من بيانات اللعبة</h4>
    <label class="f"><span>اسم الشخصية (عربي أو إنجليزي)</span><input type="search" id="acq" placeholder="Nefer أو نيفير" autocomplete="off"></label>
    <div class="acres" id="acres"></div>
    <div id="acopt" hidden>
      <label class="chk"><input type="checkbox" id="acMeta" checked> الاسم والعنصر والندرة ونوع السلاح</label>
      <label class="chk"><input type="checkbox" id="acSplash" checked> صورة الشخصية الكبيرة</label>
      <label class="f" id="acSkinW" hidden><span>السكن</span><select id="acSkin"></select></label>
      ${KIND() === 'cons' ? '<label class="chk"><input type="checkbox" id="acCons" checked> الكونستليشن (الأسماء والأيقونات، والشرح بالإنجليزي)</label>' : KIND() === 'syn' ? '' : BM.cur() && BM.cur().kind === 'mats' ? '<label class="chk"><input type="checkbox" id="acMats" checked> موارد التطوير (90 والتالينت 10/10/10)</label>' : '<label class="chk"><input type="checkbox" id="acTal" checked> أيقونات المهارات</label>'}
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
        results = await Y.search(SK(), q); const ar = await Y.names();
        box.innerHTML = results.length ? results.map((it, i) => `<button class="acit" data-i="${i}"><img src="${esc(Y.iconUrl(it))}" alt=""${Y.altAttr(it)}><span>${esc(Y.trav(it) ? Y.trav(it).label : ar[it.en] || it.en)}</span></button>`).join('') : `<span class="note">ما لقيت ${SK() === 'weapon' ? 'سلاح' : SK() === 'artifact' ? 'سيت' : 'شخصية'} بهالاسم</span>`;
      } catch (err) { box.innerHTML = `<span class="note err">ما قدرت أوصل لبيانات اللعبة: ${esc(err.message)}</span>`; }
    }, 300);
  });
  document.addEventListener('click', async e => {
    const b = e.target.closest('.acit');
    if (b) {
      picked = results[+b.dataset.i]; document.querySelectorAll('.acit').forEach(x => x.classList.toggle('on', x === b)); $('acopt').hidden = false;
      /* إذا الشخصية عندها سكنات، تطلع قائمة تختار منها صورة السكن بدل الصورة الأساسية */
      const w = $('acSkinW');
      if (w && SK() === 'character') {
        const p = picked, list = await Y.costumes(p.id).catch(() => []);
        if (p !== picked) return;
        $('acSkin').innerHTML = '<option value="">الأساسي</option>' + list.map(x => `<option value="${esc(x.splash)}">${esc(x.name)}</option>`).join('');
        w.hidden = !list.length;
      }
      return;
    }
    if (e.target.id !== 'acGo' || !picked) return;
    const go = e.target, st = $('acState'), cur = BM.cur(), it = picked; go.disabled = true; const prevYid = cur.yid;
    try {
      const ar = await Y.names(), done = [];
      if (SK() !== 'character') {
        st.textContent = 'جاري جلب البيانات…';
        const W = SK() === 'weapon', info = W ? await Y.weaponInfo(it) : await Y.artifactInfo(it), g = cur.gear;
        if ($('acMeta').checked) {
          cur.nameEn = info.name || it.en; cur.nameAr = ar[it.en] || cur.nameAr; g.rarity = info.rarity || it.rarity || g.rarity;
          if (info.img) g.img = { src: info.img, s: 1, x: 0, y: 0 };
          if (!W) g.pieces = [0, 1, 2, 3].map(i => ({ img: { src: (info.pieces || [])[i] || '', s: 1, x: 0, y: 0 } }));
          if (W) { g.wtype = Y.WTYPE_AR[it.wtype] || g.wtype; if (info.sub) g.sub = info.sub; if (info.atk) g.atk = info.atk; if (info.subVal) g.subVal = info.subVal; }
          done.push('البيانات');
        }
        if ($('acText').checked) {
          const keep = v => v && /[\u0600-\u06FF]/.test(v); // ما نمسح شرح عربي مكتوب
          const T = await Y.tr(), ta = W ? (T.w || {})[it.id] : (T.a || {})[it.id];
          if (W) { if (!keep(g.text)) g.text = ta || info.text; if (!keep(g.passive)) g.passive = info.passive; g.blue = (info.blue || []).join('، '); }
          else { if (!keep(g.p2)) g.p2 = (ta && ta[0]) || info.p2; if (!keep(g.p4)) g.p4 = (ta && ta[1]) || info.p4; g.one = !!info.one; }
          done.push('الشرح');
        }
        if ($('acWMats') && $('acWMats').checked) {
          let n = 0; const out = [];
          for (const x of info.mats) { st.textContent = `جاري جلب صور الموارد… ${++n}`; out.push(BM.matItem({ id: x.id, name: x.name, rarity: x.rank, n: Math.round(x.n).toLocaleString('en-US'), img: { src: await Y.itemImage(x.icon).catch(() => '') } })); }
          g.mats = out; done.push('الموارد');
        }
        st.textContent = ''; BM.changed(true); BM.toast(done.length ? `تعبّى: ${done.join('، ')} ✓` : 'ما تعبّى شي'); go.disabled = false; return;
      }
      if ($('acMeta').checked) {
        const tv = Y.trav(it);   // الترافلر: اسم لكل عنصر عشان البوت يفرّق بينهم
        Object.assign(cur, { nameEn: tv ? tv.en : it.en, nameAr: tv ? tv.ar : ar[it.en] || cur.nameAr, element: it.element || cur.element, rarity: it.rarity || cur.rarity, weaponType: Y.WTYPE_AR[it.wtype] || cur.weaponType, yid: it.id });
        done.push('البيانات');
      }
      /* كل جزء لحاله: لو جزء فشل (نت ضعيف)، الباقي يتعبّى عادي ونقول وش اللي ما نزل */
      const fail = [];
      const step = async (name, fn) => { try { await fn(); } catch (e) { fail.push(`${name}${e.slow ? ' (النت بطيء)' : ''}`); } };
      if ($('acSplash').checked) await step('الصورة', async () => {
        st.textContent = 'جاري جلب صورة الشخصية…';
        const sk = $('acSkinW') && !$('acSkinW').hidden ? $('acSkin').value : '';
        const s = await Y.splash(it, undefined, sk || undefined);
        /* نفس الشخصية ونفس الصورة (بس دقة أعلى): نخلي التكبير والمكان مثل ما ظبطتهم */
        const same = cur.char && cur.char.src && (cur.char.key ? cur.char.key === (sk || 'base') : !sk) && String(prevYid) === String(it.id);
        if (s) { cur.char = same ? Object.assign({}, cur.char, { src: s, key: sk || 'base' }) : { src: s, s: 1, x: 0, y: 0, key: sk || 'base' }; done.push('الصورة'); } else st.textContent = 'صورة الشخصية مو موجودة';
      });
      if ($('acCons') && $('acCons').checked) await step('الكونستليشن', async () => {
        st.textContent = 'جاري جلب الكونستليشن…';
        const cs = await Y.constellations(it), keep = v => v && /[\u0600-\u06FF]/.test(v), tc = ((await Y.tr()).c || {})[it.id] || [];
        cs.forEach((x, i) => { const o = cur.cons.items[i] || (cur.cons.items[i] = BM.consItem()); if (x.img) o.img = { src: x.img, s: 1, x: 0, y: 0 }; if (!keep(o.name)) o.name = x.name; if (!keep(o.text)) o.text = tc[i] || x.text; });
        done.push('الكونستليشن');
      });
      if ($('acMats') && $('acMats').checked) await step('الموارد', async () => {
        st.textContent = 'جاري حساب الموارد…';
        const r = await Y.materials(it); let n = 0;
        const conv = async list => { const out = []; for (const x of list) { st.textContent = `جاري جلب صور الموارد… ${++n}`; out.push(BM.matItem({ id: x.id, name: x.name, rarity: x.rank, n: Math.round(x.n).toLocaleString('en-US'), img: { src: await Y.itemImage(x.icon).catch(() => '') } })); } return out; };
        const asc = await conv(r.asc), tal = await conv(r.tal);
        cur.mats.asc = asc; cur.mats.tal = tal;
        done.push('الموارد');
      });
      if ($('acTal') && $('acTal').checked) await step('المهارات', async () => {
        st.textContent = 'جاري جلب المهارات…';
        const tl = await Y.talentImages(it);
        // نطابق حسب اسم الخانة، وإذا مو واضح: المهارة ثم الانفجار ثم العادي
        const order = ['skill', 'burst', 'normal'];
        cur.talents.forEach((x, i) => {
          const l = x.label || '', key = /الانفجار|الت|ألت|burst|ult/i.test(l) ? 'burst' : /العادي|نورم|normal/i.test(l) ? 'normal' : /المهارة|سكل|skill/i.test(l) ? 'skill' : order[i];
          if (tl[key]) x.img = { src: tl[key].data, s: 1, x: 0, y: 0 };
        });
        if (Object.keys(tl).length) done.push('المهارات');
      });
      BM.changed(true);
      const st2 = $('acState') || st;      // المحرر ممكن انبنى من جديد بعد التعبئة
      if (fail.length) {
        st2.textContent = `ما نزل: ${fail.join('، ')}. اضغط «عبّي» مرة ثانية (اللي نزل محفوظ، فبتكون أسرع).`;
        BM.toast((done.length ? `تعبّى: ${done.join('، ')} ✓ · ` : '') + `ما نزل: ${fail.join('، ')}`);
      } else { st2.textContent = ''; BM.toast(done.length ? `تعبّى: ${done.join('، ')} ✓` : 'ما تعبّى شي'); }
    } catch (err) { st.textContent = ''; BM.toast('ما قدرت أجيب البيانات: ' + err.message + (err.slow ? '. جرّب مرة ثانية' : '')); }
    go.disabled = false;
  });
})();
