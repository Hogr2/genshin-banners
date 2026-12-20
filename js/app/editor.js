/* الفورم: تبويب البيانات، التصميم، الملفات */
(() => {
  const U = BM.u, esc = U.esc, $ = id => document.getElementById(id);
  const val = k => U.getP(BM.cur(), k);

  const F = (label, k, ph = '') => `<label class="f"><span>${label}</span><input data-k="${k}" value="${esc(val(k))}" placeholder="${esc(ph)}"></label>`;
  const S = (label, k, opts) => `<label class="f"><span>${label}</span><select data-k="${k}">${opts.map(([v, tx]) => `<option value="${esc(v)}" ${String(val(k)) === String(v) ? 'selected' : ''}>${esc(tx)}</option>`).join('')}</select></label>`;
  const R = (label, k, min, max, step) => `<label class="f"><span>${label}</span><input type="range" data-k="${k}" data-num min="${min}" max="${max}" step="${step}" value="${esc(val(k))}"></label>`;
  const C = (label, k) => `<label class="chk"><input type="checkbox" data-k="${k}" ${val(k) ? 'checked' : ''}> ${label}</label>`;
  const IMG = (label, path) => {
    const src = (val(path) || {}).src || '', ok = U.okSrc(src);
    return `<div class="imgf"><div class="thumb" style="${ok ? `background-image:url('${esc(src)}')` : ''}"></div><span class="grow">${label}</span>
      <label class="btn sm">${ok ? 'تغيير' : 'رفع'}<input type="file" accept="image/*" data-img="${path}" hidden></label>
      ${ok ? `<button class="btn sm" data-adjust="${path}">ضبط</button><button class="btn sm del" data-clear="${path}" aria-label="حذف ${esc(label)}">✕</button>` : ''}</div>`;
  };
  const SEC = (title, body, open) => `<details ${open ? 'open' : ''}><summary>${title}</summary>${body}</details>`;

  function dataPane(b) {
    return SEC('الشخصية', `
      <div class="g2">${F('الاسم بالعربي', 'nameAr')}${F('الاسم بالإنجليزي', 'nameEn')}</div>
      <div class="g2">${S('العنصر', 'element', Object.entries(BM.elements).map(([k, v]) => [k, v.ar]))}${S('الندرة', 'rarity', [[5, '5 نجوم'], [4, '4 نجوم']])}</div>
      <div class="g2">${F('الدور', 'role', 'الدعم / الشفاء')}${F('نوع السلاح', 'weaponType', 'قوس')}</div>
      <div class="card">${IMG('صورة الشخصية', 'char')}</div>`, true)
    + SEC(`الأسلحة (${b.weapons.length})`, b.weapons.map((w, i) => `<div class="card"><div class="fxh"><h4>السلاح ${i + 1}</h4>${b.weapons.length > 1 ? `<button class="btn sm del" data-delweapon="${i}">حذف السلاح</button>` : ''}</div>${IMG('صورة السلاح', `weapons.${i}.img`)}
        ${F('اسم السلاح', `weapons.${i}.name`)}
        <div class="g3">${F('التصنيف', `weapons.${i}.label`)}${F('الريفاين', `weapons.${i}.ref`)}${S('الندرة', `weapons.${i}.rarity`, [[5, '5★'], [4, '4★'], [3, '3★']])}</div></div>`).join('')
      + (b.weapons.length < 8 ? '<button class="btn" data-addweapon style="margin-top:10px;width:100%">+ إضافة سلاح</button>' : '<p class="note">وصلت للحد الأقصى (8 أسلحة).</p>'))
    + SEC('الآرتيفاكت', `
      <div class="card"><h4>الطقم الأساسي</h4>${IMG('أيقونة الطقم', 'art.main.img')}<div class="g2">${F('اسم الطقم', 'art.main.name')}${F('عدد القطع', 'art.main.pieces')}</div></div>
      <div class="card"><h4>البديل</h4>${C('إظهار البديل في البنر', 'art.showAlt')}
        ${IMG('الطقم الأول', 'art.a1.img')}${F('اسم الطقم الأول', 'art.a1.name')}${IMG('الطقم الثاني', 'art.a2.img')}${F('اسم الطقم الثاني', 'art.a2.name')}${F('العنوان', 'art.altLabel')}</div>`)
    + SEC('الستاتس', `
      <div class="g3">${F('الساعة', 'main.sands', 'ATK% / ER')}${F('الكأس', 'main.goblet')}${F('التاج', 'main.circlet')}</div>
      <div class="card"><h4>الستاتس المستهدفة (حتى 7)</h4>
      ${b.stats.map((r, i) => `<div class="row">${F('الستات', `stats.${i}.0`)}${F('القيمة', `stats.${i}.1`)}<button class="btn sm del" data-delstat="${i}" aria-label="حذف الصف">✕</button></div>`).join('')}
      ${b.stats.length < 7 ? '<button class="btn sm" data-addstat>+ صف جديد</button>' : ''}</div>`)
    + SEC('الفرق', b.teams.map((tm, r) => `<div class="card">${F('اسم الفريق', `teams.${r}.title`)}
        ${tm.m.map((m, i) => `<div class="sub">${IMG('الشخصية ' + (i + 1), `teams.${r}.m.${i}.img`)}${F('الاسم', `teams.${r}.m.${i}.name`)}</div>`).join('')}</div>`).join(''))
    + SEC('أولوية التالنت', `<p class="note">الأول هو الأهم، ويطلع على اليمين.</p>` + b.talents.map((x, i) => `<div class="card">${IMG('أيقونة ' + (i + 1), `talents.${i}.img`)}${F('الاسم', `talents.${i}.label`)}</div>`).join(''));
  }

  function designPane(b) {
    const fx = Object.values(BM.effects).sort((p, q) => (p.layer > q.layer ? 1 : p.layer < q.layer ? -1 : (p.order || 0) - (q.order || 0)));
    return SEC('القالب', `<div class="tpls">${Object.values(BM.templates).map(tp => `<button class="tpl ${b.template === tp.id ? 'on' : ''}" data-set="template" data-val="${esc(tp.id)}"><b>${esc(tp.name)}</b><small>${esc(tp.desc || '')}</small></button>`).join('')}</div>`, true)
    + SEC('الأسلحة', `${R('حجم صور الأسلحة', 'wSize', .7, 1.3, .02)}${C('خلفية الندرة ورا السلاح (طفّها إذا الصور فيها خلفية جاهزة)', 'wBg')}`, true)
    + SEC('الخط', S('خط البنر', 'font', Object.values(BM.fonts).map(f => [f.id, f.name])), true)
    + SEC('الخلفية', `<div class="card">${IMG('صورة خلفية (اختياري)', 'bg')}${R('تعتيم الخلفية', 'bg.dim', 0, .95, .01)}</div>`)
    + SEC('التأثيرات', fx.map(e => `<div class="card fx"><div class="fxh">${C(esc(e.name), `fx.${e.id}.on`)}<small>${e.layer === 'front' ? 'فوق الأقسام' : 'ورا الأقسام'}</small></div>
        ${R('القوة', `fx.${e.id}.amt`, 0, 1, .02)}
        ${e.colorable ? `<div class="g2">${C('لون حسب العنصر', `fx.${e.id}.auto`)}<label class="f"><span>لون مخصص</span><input type="color" data-k="fx.${e.id}.color" value="${esc(val(`fx.${e.id}.color`) || '#ffb3c7')}"></label></div>` : ''}</div>`).join(''), true)
    + SEC('الحقوق والفوتر', `<div class="g2">${F('اسم القناة', 'channel')}${F('اسم المصمم', 'designer')}</div>${C('علامة مائية على البنر كامل', 'wm')}${R('وضوح العلامة المائية', 'wmOp', .02, .25, .01)}`);
  }

  function filesPane() {
    const list = Object.values(BM.store.banners);
    return SEC('البنرات', `<div class="blist">${list.map(x => `<button class="bitem ${x.id === BM.store.cur ? 'on' : ''}" data-pick="${esc(x.id)}"><i style="background:${(BM.elements[x.element] || BM.elements.geo).acc}"></i>${esc(x.nameAr || x.nameEn || 'بنر بدون اسم')}</button>`).join('')}</div>
      <div class="acts"><button class="btn sm" data-act="new">+ بنر جديد</button><button class="btn sm" data-act="dup">نسخ الحالي</button><button class="btn sm del" data-act="del">حذف الحالي</button></div>`, true)
    + SEC('مشاركة ونسخ احتياطي', `<p class="note">الحفظ تلقائي في هذا المتصفح بس. صدّر ملف JSON كل فترة، وأرسله للأدمنز عشان يستوردونه عندهم.</p>
      <div class="acts"><button class="btn sm" data-act="expjson">تصدير كل البنرات (JSON)</button><button class="btn sm" data-act="impjson">استيراد JSON</button></div>`, true)
    + SEC('مكتبة الصور', `<p class="note">الصور الجاهزة اللي تظهر لما تضغط على خانة في البنر. الأدمنز يضيفون لها من صفحة الإدارة، وتظهر عند الكل.</p>
      <div class="acts"><a class="btn sm" href="admin.html">إدارة المكتبة</a></div>`);
  }

  BM.renderForm = function () {
    const b = BM.cur(), open = {};
    document.querySelectorAll('.pane details').forEach((d, i) => open[d.closest('.pane').id + i] = d.open);
    document.documentElement.style.setProperty('--acc', (BM.elements[b.element] || BM.elements.geo).acc);
    $('p-data').innerHTML = dataPane(b); $('p-design').innerHTML = designPane(b); $('p-files').innerHTML = filesPane();
    document.querySelectorAll('.pane details').forEach((d, i) => { const k = d.closest('.pane').id + i; if (k in open) d.open = open[k]; });
    $('pick').innerHTML = Object.values(BM.store.banners).map(x => `<option value="${esc(x.id)}" ${x.id === BM.store.cur ? 'selected' : ''}>${esc(x.nameAr || x.nameEn || 'بنر بدون اسم')}</option>`).join('');
  };

  BM.changed = function (structural) { if (structural) BM.renderForm(); BM.render(); BM.save(); };

  /* تعديل الحقول */
  const side = $('side');
  side.addEventListener('input', e => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.num !== undefined || k === 'rarity' || k.endsWith('.rarity')) v = +v;
    U.setP(BM.cur(), k, v);
    if (k.endsWith('.color')) {
      const ak = k.replace(/color$/, 'auto'); U.setP(BM.cur(), ak, false);
      const box = side.querySelector(`[data-k="${ak}"]`); if (box) box.checked = false;
    }
    if (k === 'element') return BM.changed(true);
    if (k === 'nameAr' || k === 'nameEn') {
      const nm = BM.cur().nameAr || BM.cur().nameEn || 'بنر بدون اسم';
      const o = $('pick').querySelector(`option[value="${BM.store.cur}"]`); if (o) o.textContent = nm;
      $('p-files').innerHTML = filesPane();
    }
    BM.changed(false);
  });
  side.addEventListener('change', async e => {
    const k = e.target.dataset.img; if (!k || !e.target.files[0]) return;
    await BM.setImage(k, e.target.files[0]); e.target.value = '';
  });
  side.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    const b = BM.cur(), d = t.dataset;
    if (d.clear) { U.getP(b, d.clear).src = ''; BM.select(null); BM.changed(true); }
    else if (d.adjust) BM.adjust(d.adjust);
    else if (d.delstat !== undefined) { b.stats.splice(+d.delstat, 1); BM.changed(true); }
    else if (d.addweapon !== undefined && b.weapons.length < 8) { b.weapons.push({ img: { src: '', s: 1, x: 0, y: 0 }, name: '', label: 'Alternative', ref: 'R1', rarity: 4 }); BM.select(null); BM.changed(true); }
    else if (d.delweapon !== undefined) { b.weapons.splice(+d.delweapon, 1); BM.select(null); BM.changed(true); }
    else if (d.addstat !== undefined) { b.stats.push(['', '']); BM.changed(true); }
    else if (d.set) { b[d.set] = d.val; BM.changed(true); }
    else if (d.pick) BM.pickBanner(d.pick);
    else if (d.act) BM.action(d.act, t);
  });
  $('pick').addEventListener('change', e => BM.pickBanner(e.target.value));

  /* رفع صورة لأي خانة */
  BM.setImage = async function (path, file) {
    try {
      const big = path === 'char' || path === 'bg';
      const src = await BM.loadFile(file, big ? 1600 : 500);
      const o = U.getP(BM.cur(), path); Object.assign(o, { src, s: 1, x: 0, y: 0 });
      BM.changed(true);
      if (path !== 'bg') BM.adjust(path, true);
    } catch (err) { BM.toast('ما قدرت أقرأ الصورة'); }
  };

  /* البنرات */
  BM.pickBanner = id => { if (!BM.store.banners[id]) return; BM.store.cur = id; BM.select(null); BM.changed(true); };
  let delArm = 0;
  BM.action = function (a, btn) {
    const S = BM.store;
    if (a === 'new') { const b = BM.blank(); S.banners[b.id] = b; S.cur = b.id; BM.select(null); BM.changed(true); BM.toast('بنر جديد'); }
    else if (a === 'dup') { const b = JSON.parse(JSON.stringify(BM.cur())); b.id = U.uid(); b.nameAr = (b.nameAr || '') + ' (نسخة)'; S.banners[b.id] = b; S.cur = b.id; BM.changed(true); BM.toast('تم النسخ'); }
    else if (a === 'del') {
      if (!delArm) { delArm = 1; btn.textContent = 'اضغط مرة ثانية للتأكيد'; setTimeout(() => { delArm = 0; btn.textContent = 'حذف الحالي'; }, 3000); return; }
      delArm = 0; delete S.banners[S.cur];
      if (!Object.keys(S.banners).length) { const b = BM.blank(); S.banners[b.id] = b; }
      S.cur = Object.keys(S.banners)[0]; BM.select(null); BM.changed(true); BM.toast('تم الحذف');
    }
    else if (a === 'expjson') BM.exportJSON();
    else if (a === 'impjson') $('impFile').click();
  };

  /* التبويبات */
  BM.setTab = function (tab) {
    document.body.dataset.tab = tab;
    document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
  };
  document.querySelectorAll('nav.tabs [data-tab]').forEach(b => b.addEventListener('click', () => { BM.setTab(b.dataset.tab); if (b.dataset.tab === 'preview') scrollTo(0, 0); }));

  let tt = 0;
  BM.toast = m => { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); };
})();
