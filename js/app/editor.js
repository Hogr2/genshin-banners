/* الفورم: تبويب البيانات، التصميم، الملفات */
(() => {
  const U = BM.u, esc = U.esc, $ = id => document.getElementById(id);
  const val = k => U.getP(BM.cur(), k);

  const F = (label, k, ph = '') => `<label class="f"><span>${label}</span><input data-k="${k}" value="${esc(val(k))}" placeholder="${esc(ph)}"></label>`;
  const S = (label, k, opts) => `<label class="f"><span>${label}</span><select data-k="${k}">${opts.map(([v, tx]) => `<option value="${esc(v)}" ${String(val(k)) === String(v) ? 'selected' : ''}>${esc(tx)}</option>`).join('')}</select></label>`;
  const R = (label, k, min, max, step) => `<label class="f"><span>${label}</span><input type="range" data-k="${k}" data-num min="${min}" max="${max}" step="${step}" value="${esc(val(k))}"></label>`;
  const T = (label, k, ph = '', rows = 4) => `<label class="f"><span>${label}</span><textarea data-k="${k}" rows="${rows}" placeholder="${esc(ph)}" dir="auto">${esc(val(k))}</textarea></label>`;
  const C = (label, k) => `<label class="chk"><input type="checkbox" data-k="${k}" ${val(k) ? 'checked' : ''}> ${label}</label>`;
  const IMG = (label, path) => {
    const src = (val(path) || {}).src || '', ok = U.okSrc(src);
    return `<div class="imgf"><div class="thumb" style="${ok ? `background-image:url('${esc(src)}')` : ''}"></div><span class="grow">${label}</span>
      ${/^(char|weapons\.|art\.|teams\.|talents\.|syn\.|gear\.img|dom\.sticker|dom\.groups\.\d+\.items)/.test(path) ? `<button class="btn sm" data-album="${path}">الألبوم</button>` : ''}
      <label class="btn sm">${ok ? 'من الجهاز' : 'من الجهاز'}<input type="file" accept="image/*" data-img="${path}" hidden></label>
      ${ok ? `<button class="btn sm" data-adjust="${path}">ضبط</button><button class="btn sm del" data-clear="${path}" aria-label="حذف ${esc(label)}">✕</button>` : ''}</div>`;
  };
  /* أزرار تقديم وتأخير: list = اسم القائمة (talents أو weapons) */
  const MV = (list, i, n) => `<span class="mv"><button class="btn sm ico" data-mv="${list}" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''} aria-label="تقديم" title="تقديم">▲</button><button class="btn sm ico" data-mv="${list}" data-i="${i}" data-d="1" ${i === n - 1 ? 'disabled' : ''} aria-label="تأخير" title="تأخير">▼</button></span>`;
  const SEC = (title, body, open) => `<details ${open ? 'open' : ''}><summary>${title}</summary>${body}</details>`;

  /* التبليد: الشخصية + قائمتين مواد */
  function matsPane(b) {
    const list = (key, title) => SEC(`${title} (${b.mats[key].length})`, (b.mats[key].length ? '' : '<p class="note">فاضية. اختار الشخصية فوق واضغط "عبّي"، أو أضف مادة بنفسك.</p>')
      + b.mats[key].map((it, i) => `<div class="card"><div class="fxh"><h4>${esc(it.name || 'مادة ' + (i + 1))}</h4><span class="mv">${MV('mats.' + key, i, b.mats[key].length)}<button class="btn sm del" data-delmat="${key}" data-i="${i}">حذف</button></span></div>
        ${IMG('الصورة', `mats.${key}.${i}.img`)}
        <div class="g3">${F('العدد', `mats.${key}.${i}.n`)}${F('الاسم', `mats.${key}.${i}.name`)}${S('الندرة', `mats.${key}.${i}.rarity`, [[1, '1★'], [2, '2★'], [3, '3★'], [4, '4★'], [5, '5★']])}</div></div>`).join('')
      + `<button class="btn" data-addmat="${key}" style="margin-top:10px;width:100%">+ إضافة مادة</button>`, true);
    return SEC('الشخصية', `${BM.autoCharHTML ? BM.autoCharHTML() : ''}
      <div class="g2">${F('الاسم بالعربي', 'nameAr')}${F('الاسم بالإنجليزي', 'nameEn')}</div>
      <div class="g2">${S('العنصر', 'element', Object.entries(BM.elements).map(([k, v]) => [k, v.ar]))}${S('الندرة', 'rarity', [[5, '5 نجوم'], [4, '4 نجوم']])}</div>
      <div class="card">${IMG('صورة الشخصية', 'char')}</div>`, true)
      + SEC('الشارات تحت الاسم', `<div class="g2">${F('الأولى', 'mats.lv', 'المستوى 90')}${F('الثانية', 'mats.tl', 'التالينت 10/10/10')}</div>`)
      + list('asc', 'موارد التلفيل') + list('tal', 'موارد التالينت');
  }

  /* ش: الشخصية + أقسام الشخصيات المناسبة */
  function synPane(b) {
    const G = b.syn.groups, TAGS = ['', 'S', 'A', 'B', 'الأفضل', 'F2P', 'بديل'];
    return SEC('الشخصية', `${BM.autoCharHTML ? BM.autoCharHTML() : ''}
      <div class="g2">${F('الاسم بالعربي', 'nameAr')}${F('الاسم بالإنجليزي', 'nameEn')}</div>
      <div class="g2">${S('العنصر', 'element', Object.entries(BM.elements).map(([k, v]) => [k, v.ar]))}${S('الندرة', 'rarity', [[5, '5 نجوم'], [4, '4 نجوم']])}</div>
      <div class="g2">${F('الدور (DPS، سبورت…)', 'role')}${F('نوع السلاح', 'weaponType')}</div>
      <div class="card">${IMG('صورة الشخصية', 'char')}</div>`, true)
      + G.map((g, gi) => SEC(`${esc(g.title || 'قسم ' + (gi + 1))} (${g.items.length})`, `
        <div class="fxh"><span class="note">ترتيب القسم</span><span class="mv">${MV('syn.groups', gi, G.length)}<button class="btn sm del" data-delgrp="${gi}">حذف القسم</button></span></div>
        <div class="g2">${F('عنوان القسم', `syn.groups.${gi}.title`)}${F('بالإنجليزي', `syn.groups.${gi}.en`)}</div>`
        + g.items.map((it, i) => `<div class="card"><div class="fxh"><h4>${esc(it.name || 'شخصية ' + (i + 1))}</h4><span class="mv">${MV(`syn.groups.${gi}.items`, i, g.items.length)}<button class="btn sm del" data-delsyn="${gi}" data-i="${i}">حذف</button></span></div>
          ${IMG('الصورة', `syn.groups.${gi}.items.${i}.img`)}
          <div class="g2">${F('الاسم', `syn.groups.${gi}.items.${i}.name`)}${S('الشارة', `syn.groups.${gi}.items.${i}.tag`, TAGS.map(t => [t, t || 'بدون']))}</div></div>`).join('')
        + `<button class="btn" data-addsyn="${gi}" style="margin-top:10px;width:100%">+ إضافة شخصية</button>`, gi === 0)).join('')
      + `<button class="btn" data-addgrp style="margin-top:12px;width:100%">+ إضافة قسم</button>`;
  }

  const charSec = (b, extra = '') => SEC('الشخصية', `${BM.autoCharHTML ? BM.autoCharHTML() : ''}
      <div class="g2">${F('الاسم بالعربي', 'nameAr')}${F('الاسم بالإنجليزي', 'nameEn')}</div>
      <div class="g2">${S('العنصر', 'element', Object.entries(BM.elements).map(([k, v]) => [k, v.ar]))}${S('الندرة', 'rarity', [[5, '5 نجوم'], [4, '4 نجوم']])}</div>
      ${extra}<div class="card">${IMG('صورة الشخصية', 'char')}</div>`, true);
  /* الكونستليشن */
  function consPane(b) {
    return charSec(b, '')
      + SEC('الكونستليشن', '<p class="note">الشرح يجي بالعربي إذا مترجم، وإذا لا بالإنجليزي وتكتب العربي مكانه. علّم "يستاهل" على الكونسات المهمة وتنحط لها شارة.</p>'
        + `${C('C3 و C5 كل واحد بصف لحاله', 'cons.split')}<p class="note">إذا C3 و C5 بس زيادة مستوى المهارة، ينضمون تلقائياً بصف واحد صغير. علّم هذا إذا تبيهم منفصلين.</p>`
        + b.cons.items.map((it, i) => `<div class="card"><div class="fxh"><h4>C${i + 1}${it.name ? ' · ' + esc(it.name) : ''}</h4></div>
          ${IMG('الأيقونة', `cons.items.${i}.img`)}
          ${F('الاسم', `cons.items.${i}.name`)}${T('الشرح', `cons.items.${i}.text`, 'اكتب شرح الكونس…', 4)}
          ${C('يستاهل (شارة ★)', `cons.items.${i}.star`)}</div>`).join(''), true);
  }
  /* السلاح والآرتيفاكت */
  function gearPane(b) {
    const W = b.kind === 'weapon', g = b.gear;
    let h = SEC(W ? 'السلاح' : 'سيت الآرتيفاكت', `${BM.autoCharHTML ? BM.autoCharHTML() : ''}
      <div class="g2">${F('الاسم بالعربي (اختياري)', 'nameAr')}${F('الاسم بالإنجليزي', 'nameEn')}</div>
      <div class="g2">${S('الندرة', 'gear.rarity', [[5, '5 نجوم'], [4, '4 نجوم'], [3, '3 نجوم'], [2, '2 نجوم'], [1, '1 نجمة']])}${S('لون التصميم', 'gear.color', [['', 'تلقائي حسب الندرة'], ...Object.entries(BM.elements).map(([k, v]) => [k, 'لون ' + v.ar])])}</div>
      <div class="card">${IMG(W ? 'صورة السلاح' : 'الصورة الكبيرة (الوردة)', 'gear.img')}</div>
      ${W ? '' : `<div class="card"><h4>باقي القطع (تنزل يمين ويسار تحت الوردة)</h4>${g.pieces.map((p, i) => IMG('القطعة ' + (i + 2), `gear.pieces.${i}.img`)).join('')}</div>`}`, true);
    if (W) h += SEC('الستات', `<div class="g3">${F('نوع السلاح', 'gear.wtype', 'قوس')}${F('المستوى', 'gear.lv', 'Lv.90')}${F('الريفاين', 'gear.ref', 'R1')}</div>
        <div class="g3">${F('Base ATK', 'gear.atk', '542')}${F('الستات الثانوي', 'gear.sub', 'CRIT DMG')}${F('قيمته', 'gear.subVal', '88.2%')}</div>`, true)
      + SEC('التأثير', `${F('اسم التأثير', 'gear.passive')}${T('الشرح', 'gear.text', 'اكتب شرح تأثير السلاح…', 5)}${F('الأرقام الزرقاء (اللي تزيد مع الريفاين)', 'gear.blue', '24%، 40%')}<p class="note">أي رقم من هذول يطلع بالأزرق بالشرح، حتى بالعربي. وتقدر تلوّن أي كلمة بنفسك لو حطيتها بين نجمتين: *مثل كذا*</p>`, true)
      + SEC(`موارد التطوير (${g.mats.length})`, g.mats.map((it, i) => `<div class="card"><div class="fxh"><h4>${esc(it.name || 'مادة ' + (i + 1))}</h4><span class="mv">${MV('gear.mats', i, g.mats.length)}<button class="btn sm del" data-delgm="${i}">حذف</button></span></div>
          ${IMG('الصورة', `gear.mats.${i}.img`)}<div class="g2">${F('العدد', `gear.mats.${i}.n`)}${S('الندرة', `gear.mats.${i}.rarity`, [[1, '1★'], [2, '2★'], [3, '3★'], [4, '4★'], [5, '5★']])}</div></div>`).join('')
        + '<button class="btn" data-addgm style="margin-top:10px;width:100%">+ إضافة مادة</button>');
    else h += SEC('البونص', `${C('سيت قطعة وحدة بس', 'gear.one')}${T(g.one ? 'بونص القطعة' : 'بونص القطعتين', 'gear.p2', 'اكتب الشرح…', 3)}${g.one ? '' : T('بونص الأربع قطع', 'gear.p4', 'اكتب الشرح…', 5)}`, true);
    return h;
  }

  /* الدومينات: التعبئة التلقائية + العنوان والستيكر + الأقسام */
  function domPane(b) {
    const d = b.dom, G = d.groups, W = d.mode === 'weapons', SUN = d.mode === 'sunday';
    const MODES = [['books', 'كتب التالنت'], ['weapons', 'مواد الأسلحة'], ['sunday', 'الأحد (كل الدومينات)']];
    if (SUN) return SEC('تعبئة تلقائية من بيانات اللعبة', `<div class="card autoc">${S('النوع', 'dom.mode', MODES)}
        <button class="btn pri" data-domfill>عبّي</button> <span class="note" id="domState" role="status"></span>
        <p class="note">يختار مواد عشوائية (كتب ومواد أسلحة) ويحطها على شكل دائرة. كل مرة تضغط «عبّي» تطلع مواد ثانية.</p></div>`, true)
      + SEC('النص', `${F('النص بالوسط', 'dom.title', 'كل الدومينات مفتوحة')}${F('الشارة تحته', 'dom.days', 'يوم الأحد')}${F('بالإنجليزي (اختياري)', 'dom.en')}
        <div class="g2">${F('اسم البنر بالموقع', 'nameAr')}${F('بالإنجليزي', 'nameEn')}</div>${C('نجوم بالخلفية', 'dom.stars')}
        <div class="card">${IMG('الستيكر بالزاوية (اختياري)', 'dom.sticker')}</div>`, true)
      + SEC(`المواد (${d.ring.length})`, d.ring.map((it, i) => `<div class="card"><div class="fxh"><h4>${esc(it.name || 'مادة ' + (i + 1))}</h4><span class="mv">${MV('dom.ring', i, d.ring.length)}<button class="btn sm del" data-delri="${i}">حذف</button></span></div>
          ${IMG('الصورة', `dom.ring.${i}.img`)}</div>`).join('') + '<button class="btn" data-addri style="margin-top:10px;width:100%">+ إضافة مادة</button>');
    return SEC('تعبئة تلقائية من بيانات اللعبة', `<div class="card autoc">
        <div class="g2">${S('النوع', 'dom.mode', MODES)}${S('اليوم', 'dom.day', BM.DOM_DAYS.map((x, i) => [i, x.join(' و')]))}</div>
        ${W ? C('مع أسلحة الثري ستار', 'dom.w3') : ''}
        <button class="btn pri" data-domfill>عبّي</button> <span class="note" id="domState" role="status"></span>
        <p class="note">يجيب كل المناطق اللي مفتوحة هاليوم ${W ? 'والأسلحة' : 'والشخصيات'} اللي تستفيد منها، ويغيّر العنوان والأيام. الأحد كل الدومينات مفتوحة فما يحتاج له صورة.</p></div>`, true)
      + SEC('العنوان', `<div class="g2">${F('العنوان بالعربي', 'dom.title')}${F('بالإنجليزي', 'dom.en')}</div>
        ${F('الأيام (افصل بينها بفاصلة)', 'dom.days', 'الأربعاء، السبت')}
        <div class="g2">${F('اسم البنر بالموقع', 'nameAr')}${F('بالإنجليزي', 'nameEn')}</div>
        ${C('نجوم بالخلفية', 'dom.stars')}
        <div class="card">${IMG('الستيكر بالزاوية (اختياري)', 'dom.sticker')}<p class="note">من «الألبوم» اضغط «ستيكر» وتختار من ستيكرات التشيبي. «ضبط» يكبّره ويحرّكه.</p></div>`, true)
      + G.map((g, gi) => SEC(`${esc(g.title || 'قسم ' + (gi + 1))}${g.region ? ' · ' + esc(g.region) : ''} (${g.items.length})`, `
        <div class="fxh"><span class="note">ترتيب القسم</span><span class="mv">${MV('dom.groups', gi, G.length)}<button class="btn sm del" data-deldg="${gi}">حذف القسم</button></span></div>
        <div class="g2">${F('اسم المادة', `dom.groups.${gi}.title`)}${F('المنطقة', `dom.groups.${gi}.region`)}</div>
        <div class="card">${IMG('أيقونة المادة', `dom.groups.${gi}.icon`)}</div>`
        + g.items.map((it, i) => `<div class="card"><div class="fxh"><h4>${esc(it.name || (W ? 'سلاح ' : 'شخصية ') + (i + 1))}</h4><span class="mv">${MV(`dom.groups.${gi}.items`, i, g.items.length)}<button class="btn sm del" data-deldi="${gi}" data-i="${i}">حذف</button></span></div>
          ${IMG('الصورة', `dom.groups.${gi}.items.${i}.img`)}
          <div class="g2">${F('الاسم', `dom.groups.${gi}.items.${i}.name`)}${S('الندرة', `dom.groups.${gi}.items.${i}.rarity`, [[5, '5★'], [4, '4★'], [3, '3★']])}</div></div>`).join('')
        + `<button class="btn" data-adddi="${gi}" style="margin-top:10px;width:100%">+ إضافة ${W ? 'سلاح' : 'شخصية'}</button>`)).join('')
      + `<button class="btn" data-adddg style="margin-top:12px;width:100%">+ إضافة قسم</button>`;
  }

  function dataPane(b) {
    if (b.kind === 'domain') return domPane(b);
    if (b.kind === 'cons') return consPane(b);
    if (b.kind === 'weapon' || b.kind === 'arti') return gearPane(b);
    if (b.kind === 'mats') return matsPane(b);
    if (b.kind === 'syn') return synPane(b);
    return SEC('الشخصية', `${BM.autoCharHTML ? BM.autoCharHTML() : ''}
      <div class="g2">${F('الاسم بالعربي', 'nameAr')}${F('الاسم بالإنجليزي', 'nameEn')}</div>
      <div class="g2">${S('العنصر', 'element', Object.entries(BM.elements).map(([k, v]) => [k, v.ar]))}${S('الندرة', 'rarity', [[5, '5 نجوم'], [4, '4 نجوم']])}</div>
      <div class="g2">${F('الدور', 'role', 'الدعم / الشفاء')}${F('نوع السلاح', 'weaponType', 'قوس')}</div>
      <div class="card">${IMG('صورة الشخصية', 'char')}</div>`, true)
    + SEC(`الأسلحة (${b.weapons.length})`, b.weapons.map((w, i) => `<div class="card"><div class="fxh"><h4>السلاح ${i + 1}</h4><span class="mv">${MV('weapons', i, b.weapons.length)}${b.weapons.length > 1 ? `<button class="btn sm del" data-delweapon="${i}">حذف</button>` : ''}</span></div>${IMG('صورة السلاح', `weapons.${i}.img`)}
        ${F('اسم السلاح', `weapons.${i}.name`)}
        <div class="g3">${F('التصنيف', `weapons.${i}.label`)}${F('الريفاين', `weapons.${i}.ref`)}${S('الندرة', `weapons.${i}.rarity`, [[5, '5★'], [4, '4★'], [3, '3★']])}</div></div>`).join('')
      + (b.weapons.length < 8 ? '<button class="btn" data-addweapon style="margin-top:10px;width:100%">+ إضافة سلاح</button>' : '<p class="note">وصلت للحد الأقصى (8 أسلحة).</p>'))
    + SEC(`الآرتيفاكت (${b.art.opts.length})`, b.art.opts.map((op, i) => `<div class="card">
        <div class="fxh"><h4>${i === 0 ? 'الخيار الأفضل' : 'الخيار ' + (i + 1)}</h4>${b.art.opts.length > 1 ? `<button class="btn sm del" data-delart="${i}">حذف الخيار</button>` : ''}</div>
        <div class="g2">${S('النوع', `art.opts.${i}.type`, [['4', 'طقم كامل (4 قطع)'], ['22', 'طقمين (2+2)']])}${F('العنوان', `art.opts.${i}.label`)}</div>
        ${IMG(op.type === '22' ? 'الطقم الأول' : 'أيقونة الطقم', `art.opts.${i}.a.img`)}${F(op.type === '22' ? 'اسم الطقم الأول' : 'اسم الطقم', `art.opts.${i}.a.name`)}
        ${op.type === '22' ? IMG('الطقم الثاني', `art.opts.${i}.b.img`) + F('اسم الطقم الثاني', `art.opts.${i}.b.name`) : ''}</div>`).join('')
      + (b.art.opts.length < 3 ? '<div class="acts" style="margin-top:10px"><button class="btn sm" data-addart="4">+ طقم كامل</button><button class="btn sm" data-addart="22">+ طقمين 2+2</button></div>' : '<p class="note">وصلت للحد الأقصى (3 خيارات).</p>'))
    + SEC('الستاتس', `
      <div class="g3">${F('الساعة', 'main.sands', 'ATK% / ER')}${F('الكأس', 'main.goblet')}${F('التاج', 'main.circlet')}</div>
      <div class="card"><h4>الستاتس المستهدفة (حتى 7)</h4>
      ${b.stats.map((r, i) => `<div class="row">${F('الستات', `stats.${i}.0`)}${F('القيمة', `stats.${i}.1`)}<button class="btn sm del" data-delstat="${i}" aria-label="حذف الصف">✕</button></div>`).join('')}
      ${b.stats.length < 7 ? '<button class="btn sm" data-addstat>+ صف جديد</button>' : ''}</div>`)
    + SEC(`الفرق (${b.teams.length})`, b.teams.map((tm, r) => `<div class="card"><div class="fxh"><h4>${esc(tm.title || 'الفريق ' + (r + 1))}</h4><span class="mv">${MV('teams', r, b.teams.length)}${b.teams.length > 1 ? `<button class="btn sm del" data-delteam="${r}">حذف</button>` : ''}</span></div>${F('اسم الفريق', `teams.${r}.title`)}
        ${tm.m.map((m, i) => `<div class="sub">${IMG('الشخصية ' + (i + 1), `teams.${r}.m.${i}.img`)}${F('الاسم', `teams.${r}.m.${i}.name`)}</div>`).join('')}</div>`).join('')
      + (b.teams.length < 4 ? '<button class="btn" data-addteam style="margin-top:10px;width:100%">+ إضافة فريق</button>' : '<p class="note">وصلت للحد الأقصى (4 فرق).</p>'))
    + SEC('أولوية التالنت', `<p class="note">الأول هو الأهم، ويطلع على اليمين.</p>` + b.talents.map((x, i) => `<div class="card"><div class="fxh"><h4>${i + 1}. ${esc(x.label || '')}</h4>${MV('talents', i, b.talents.length)}</div>${IMG('الأيقونة', `talents.${i}.img`)}${F('الاسم', `talents.${i}.label`)}${F('اللفل الموصى به (رقم على الأيقونة)', `talents.${i}.lv`, 'مثلاً 10، أو خلّه فاضي')}${C('ما يحتاج تطوير (علامة ✕ حمراء)', `talents.${i}.skip`)}</div>`).join(''));
  }

  function designPane(b) {
    const fx = Object.values(BM.effects).sort((p, q) => (p.layer > q.layer ? 1 : p.layer < q.layer ? -1 : (p.order || 0) - (q.order || 0)));
    return (b.kind === 'domain' ? '' : SEC('القالب', `<div class="tpls">${Object.values(BM.templates).map(tp => `<button class="tpl ${b.template === tp.id ? 'on' : ''}" data-set="template" data-val="${esc(tp.id)}"><b>${esc(tp.name)}</b><small>${esc(tp.desc || '')}</small></button>`).join('')}</div>`, true))
    + (b.kind !== 'build' ? '' : SEC('الأسلحة', `${R('حجم صور الأسلحة', 'wSize', .7, 1.3, .02)}${C('خلفية الندرة ورا السلاح (طفّها إذا الصور فيها خلفية جاهزة)', 'wBg')}`, true))
    + SEC('الخط', S('خط البنر', 'font', Object.values(BM.fonts).map(f => [f.id, f.name])), true)
    + SEC('الخلفية', `<div class="card">${IMG('صورة خلفية (اختياري)', 'bg')}${R('تعتيم الخلفية', 'bg.dim', 0, .95, .01)}</div>`)
    + SEC('التأثيرات', fx.map(e => `<div class="card fx"><div class="fxh">${C(esc(e.name), `fx.${e.id}.on`)}<small>${e.layer === 'front' ? 'فوق الأقسام' : 'ورا الأقسام'}</small></div>
        ${R('القوة', `fx.${e.id}.amt`, 0, 1, .02)}
        ${e.colorable ? `<div class="g2">${C('لون حسب العنصر', `fx.${e.id}.auto`)}<label class="f"><span>لون مخصص</span><input type="color" data-k="fx.${e.id}.color" value="${esc(val(`fx.${e.id}.color`) || '#ffb3c7')}"></label></div>` : ''}</div>`).join(''), true)
    + SEC('الحقوق والفوتر', `<div class="g2">${F('اسم القناة', 'channel')}${F('اسم المصمم', 'designer')}</div>${C('علامة مائية على البنر كامل', 'wm')}${R('وضوح العلامة المائية', 'wmOp', .02, .25, .01)}`);
  }

  function filesPane() {
    const b = BM.cur(), shared = BM.sync && BM.sync.entry(b.id);
    return SEC('هذا البنر', `<p class="note">${shared ? 'هذا البنر مشترك. أي تعديل تسويه يبقى عندك لين تضغط "حفظ للكل" فوق.' : 'هذا البنر على جهازك بس. اضغط "حفظ للكل" فوق عشان يظهر عند الكل.'}</p>
      <div class="acts"><button class="btn sm" data-act="dup">نسخة جديدة منه</button><button class="btn sm del" data-act="del">حذف البنر</button></div>`, true)
    + SEC('نسخ احتياطي', `<p class="note">تصدير البنر الحالي كملف JSON، أو استيراد بنر من ملف.</p>
      <div class="acts"><button class="btn sm" data-act="expjson">تصدير JSON</button><button class="btn sm" data-act="impjson">استيراد JSON</button></div>`, true)
    + SEC('مكتبة الصور', `<p class="note">الصور الجاهزة اللي تظهر لما تضغط على خانة في البنر. الأدمنز يضيفون لها من صفحة الإدارة، وتظهر عند الكل.</p>
      <div class="acts"><a class="btn sm" href="admin.html">إدارة المكتبة</a></div>`);
  }

  BM.renderForm = function () {
    const b = BM.cur(), open = {};
    document.querySelectorAll('.pane details').forEach((d, i) => open[d.closest('.pane').id + i] = d.open);
    document.documentElement.style.setProperty('--acc', (BM.elements[BM.themeEl(b)] || BM.elements.geo).acc);
    /* مسودة: فوق كل الأنواع */
    const draft = `<div class="draftbox${b.draft ? ' on' : ''}">${C('🚧 مسودة: البنر لسا ما خلص', 'draft')}<p class="note">يطلع مظلل وعليه «لسا ما خلص»، بالموقع وبالبوت بعد. لما يخلص شيل العلامة واحفظ للكل، والبوت يتحدث لحاله.</p></div>`;
    $('p-data').innerHTML = draft + dataPane(b); $('p-design').innerHTML = designPane(b); $('p-files').innerHTML = filesPane();
    document.querySelectorAll('.pane details').forEach((d, i) => { const k = d.closest('.pane').id + i; if (k in open) d.open = open[k]; });
  };

  BM.changed = function (structural, clean) { if (structural) BM.renderForm(); BM.render(); BM.save(clean); BM.refreshMeta && BM.refreshMeta(); };

  /* تعديل الحقول */
  const side = $('side');
  side.addEventListener('input', e => {
    const el = e.target, k = el.dataset.k; if (!k) return;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (el.dataset.num !== undefined || k === 'rarity' || k.endsWith('.rarity') || k === 'dom.day') v = +v;
    U.setP(BM.cur(), k, v);
    if (k.endsWith('.color')) {
      const ak = k.replace(/color$/, 'auto'); U.setP(BM.cur(), ak, false);
      const box = side.querySelector(`[data-k="${ak}"]`); if (box) box.checked = false;
    }
    if (k === 'dom.mode' || k === 'dom.day' || k === 'dom.w3') return BM.changed(true);
    if (k === 'draft' || k === 'element' || k === 'cons.split' || k === 'gear.one' || k === 'gear.color' || k === 'gear.rarity') return BM.changed(true);
    if (/^art\.opts\.\d+\.type$/.test(k)) { const op = U.getP(BM.cur(), k.replace(/\.type$/, '')); op.label = v === '22' ? '2 + 2' : '4 قطع'; return BM.changed(true); }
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
    else if (d.album) BM.openPicker(d.album);
    else if (d.delstat !== undefined) { b.stats.splice(+d.delstat, 1); BM.changed(true); }
    else if (d.domfill !== undefined) BM.domFill(t);
    else if (d.addri !== undefined) { if (b.dom.ring.length >= 24) return BM.toast('أقصى شي 24 مادة'); b.dom.ring.push(BM.domItem()); BM.select(null); BM.changed(true); }
    else if (d.delri !== undefined) { b.dom.ring.splice(+d.delri, 1); BM.select(null); BM.changed(true); }
    else if (d.adddi !== undefined) { b.dom.groups[+d.adddi].items.push(BM.domItem({ rarity: 4 })); BM.select(null); BM.changed(true); }
    else if (d.deldi !== undefined) { b.dom.groups[+d.deldi].items.splice(+d.i, 1); BM.select(null); BM.changed(true); }
    else if (d.adddg !== undefined) { if (b.dom.groups.length >= 10) return BM.toast('أقصى شي 10 أقسام'); b.dom.groups.push(BM.domGroup({ title: 'مادة جديدة', items: [{}] })); BM.select(null); BM.changed(true); }
    else if (d.deldg !== undefined) { BM.confirm('تحذف هالقسم بكل اللي فيه؟', 'احذف').then(ok => { if (!ok) return; b.dom.groups.splice(+d.deldg, 1); BM.select(null); BM.changed(true); }); }
    else if (d.addgm !== undefined) { b.gear.mats.push(BM.matItem({ rarity: 2 })); BM.select(null); BM.changed(true); }
    else if (d.delgm !== undefined) { b.gear.mats.splice(+d.delgm, 1); BM.select(null); BM.changed(true); }
    else if (d.addsyn !== undefined) { b.syn.groups[+d.addsyn].items.push(BM.synItem()); BM.select(null); BM.changed(true); }
    else if (d.delsyn !== undefined) { b.syn.groups[+d.delsyn].items.splice(+d.i, 1); BM.select(null); BM.changed(true); }
    else if (d.addgrp !== undefined) { if (b.syn.groups.length >= 6) return BM.toast('أقصى شي 6 أقسام'); b.syn.groups.push(BM.synGroup({ title: 'قسم جديد', items: [{}] })); BM.select(null); BM.changed(true); }
    else if (d.delgrp !== undefined) { BM.confirm('تحذف هالقسم بكل شخصياته؟', 'احذف').then(ok => { if (!ok) return; b.syn.groups.splice(+d.delgrp, 1); BM.select(null); BM.changed(true); }); }
    else if (d.addmat) { b.mats[d.addmat].push(BM.matItem({ rarity: 2 })); BM.select(null); BM.changed(true); }
    else if (d.delmat) { b.mats[d.delmat].splice(+d.i, 1); BM.select(null); BM.changed(true); }
    else if (d.mv) { const L = U.getP(b, d.mv), i = +d.i, j = i + +d.d; if (L && L[j]) { [L[i], L[j]] = [L[j], L[i]]; BM.select(null); BM.changed(true); } }
    else if (d.addteam !== undefined && b.teams.length < 4) { b.teams.push({ title: 'الفريق ' + (b.teams.length + 1), m: [0, 1, 2, 3].map(() => ({ img: { src: '', s: 1, x: 0, y: 0 }, name: '' })) }); BM.select(null); BM.changed(true); }
    else if (d.delteam !== undefined && b.teams.length > 1) { b.teams.splice(+d.delteam, 1); BM.select(null); BM.changed(true); }
    else if (d.addart && b.art.opts.length < 3) { b.art.opts.push(BM.artOpt(d.addart)); BM.select(null); BM.changed(true); }
    else if (d.delart !== undefined) { b.art.opts.splice(+d.delart, 1); BM.select(null); BM.changed(true); }
    else if (d.addweapon !== undefined && b.weapons.length < 8) { b.weapons.push({ img: { src: '', s: 1, x: 0, y: 0 }, name: '', label: 'Alternative', ref: 'R1', rarity: 4 }); BM.select(null); BM.changed(true); }
    else if (d.delweapon !== undefined) { b.weapons.splice(+d.delweapon, 1); BM.select(null); BM.changed(true); }
    else if (d.addstat !== undefined) { b.stats.push(['', '']); BM.changed(true); }
    else if (d.set) { b[d.set] = d.val; BM.changed(true); }
    else if (d.act) BM.action(d.act);
  });

  /* الدومينات: «عبّي» يجيب أقسام اليوم من بيانات اللعبة، وإذا ما فيه ستيكر يحط بايمون */
  BM.domFill = async function (btn) {
    const b = BM.cur(), d = b.dom, W = d.mode === 'weapons', st = () => $('domState') || {};
    const days = BM.DOM_DAYS[+d.day] || BM.DOM_DAYS[0];
    const sticker = async file => {
      if (U.okSrc(d.sticker.src)) return;
      try {
        const r = await fetch(file); const im = await createImageBitmap(await r.blob());
        const cv = document.createElement('canvas'), s = Math.min(1, 400 / Math.max(im.width, im.height)); cv.width = Math.round(im.width * s); cv.height = Math.round(im.height * s);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); let u = cv.toDataURL('image/webp', .92); if (!u.startsWith('data:image/webp')) u = cv.toDataURL('image/png');
        d.sticker = { src: u, s: 1, x: 0, y: 0 };
      } catch (e) {}
    };
    if (d.mode === 'sunday') {
      btn.disabled = true;
      try {
        const list = await BM.yatta.domainSunday(16, s => { st().textContent = s; });
        if (list.length < 4) throw new Error('ما نزلت صور المواد');
        d.ring = list.map(x => BM.domItem({ img: { src: x.icon }, name: x.name, rarity: x.rarity }));
        if (!d.title || d.title === 'كتب التالنت' || d.title === 'مواد الأسلحة') d.title = 'كل الدومينات مفتوحة';
        if (!d.days || /،|,/.test(d.days)) d.days = 'يوم الأحد';
        if (d.en === 'Talent Books' || d.en === 'Weapon Materials') d.en = 'All domains are open on Sunday';
        b.nameAr = 'الدومينات · الأحد'; b.nameEn = 'All Domains (Sun)';
        await sticker('stickers/01_Paimon_2.webp');
        st().textContent = ''; BM.select(null); BM.changed(true); BM.toast(`تعبّى ✓ ${d.ring.length} مادة`);
      } catch (err) { st().textContent = ''; BM.toast('ما قدرت أجيب المواد: ' + err.message + (err.slow ? '. جرّب مرة ثانية' : '')); }
      btn.disabled = false; return;
    }
    if (d.groups.length && !(await BM.confirm(`بيتبدّل كل اللي بالأقسام بـ${W ? 'مواد الأسلحة' : 'كتب التالنت'} ليوم ${days.join(' و')}. تكمّل؟`, 'عبّي', 'لا'))) return;
    btn.disabled = true;
    try {
      const gs = await BM.yatta.domain(d.mode, +d.day, { w3: !!d.w3 }, s => { st().textContent = s; });
      if (!gs.length) throw new Error('ما لقيت دومينات لهاليوم');
      let n = 0; const total = gs.reduce((a, g) => a + g.items.length, 0), fail = [];
      const groups = [];
      for (const g of gs) {
        const items = [];
        for (const x of g.items) {
          st().textContent = `جاري جلب الصور… ${++n}/${total}`;
          let src = ''; try { src = await BM.yatta.domIcon(x.it); } catch (e) { fail.push(x.name); }
          items.push(BM.domItem({ img: { src }, name: x.name, rarity: x.rarity }));
        }
        groups.push(BM.domGroup({ title: g.title, region: g.region, icon: { src: g.icon }, items }));
      }
      d.groups = groups;
      d.title = W ? 'مواد الأسلحة' : 'كتب التالنت'; d.en = W ? 'Weapon Materials' : 'Talent Books'; d.days = days.join('، ');
      const shortEn = [['Mon', 'Thu'], ['Tue', 'Fri'], ['Wed', 'Sat']][+d.day].join('/');
      b.nameAr = `${d.title} · ${days.join(' و')}`; b.nameEn = `${d.en} (${shortEn})`;
      await sticker(W ? 'stickers/01_Paimon_5.webp' : 'stickers/01_Paimon_3.webp');
      st().textContent = ''; BM.select(null); BM.changed(true);
      BM.toast(fail.length ? `تعبّى ✓ بس ما نزلت صور: ${fail.slice(0, 4).join('، ')}${fail.length > 4 ? '…' : ''}` : `تعبّى ✓ ${groups.length} مناطق`);
    } catch (err) { st().textContent = ''; BM.toast('ما قدرت أجيب الدومينات: ' + err.message + (err.slow ? '. جرّب مرة ثانية' : '')); }
    btn.disabled = false;
  };

  /* رفع صورة لأي خانة */
  BM.setImage = async function (path, file) {
    try {
      const big = path === 'char' || path === 'bg';
      const src = await BM.loadFile(file, big ? 1280 : 500);
      const o = U.getP(BM.cur(), path); Object.assign(o, { src, s: 1, x: 0, y: 0 });
      BM.changed(true);
      if (path !== 'bg') BM.adjust(path, true);
    } catch (err) { BM.toast('ما قدرت أقرأ الصورة'); }
  };

  /* البنرات */

  BM.action = async function (a) {
    const S = BM.store;
    if (a === 'dup') {
      const b = JSON.parse(JSON.stringify(BM.cur())); Object.assign(b, { id: U.uid(), nameAr: (b.nameAr || '') + ' (نسخة)', creator: BM.user, createdAt: new Date().toISOString(), shared: false, rev: '' });
      S.banners[b.id] = b; S.cur = b.id; BM.select(null); BM.changed(true); BM.toast('سويت نسخة جديدة على جهازك');
    }
    else if (a === 'del') {
      const b = BM.cur(), shared = BM.sync.entry(b.id);
      if (!(await BM.confirm(shared ? `تنقل بنر "${b.nameAr || b.nameEn || 'بدون اسم'}" لسلة المحذوفات؟ تقدر ترجّعه بعدين.` : `تحذف المسودة "${b.nameAr || b.nameEn || 'بدون اسم'}" من جهازك؟`, shared ? 'انقل للسلة' : 'احذف', 'لا'))) return;
      try { if (shared) await BM.sync.remove(b.id); else { delete S.banners[b.id]; BM.save(true); } BM.toast(shared ? 'انتقل البنر لسلة المحذوفات' : 'انحذفت المسودة'); BM.goHome(); }
      catch (err) { BM.toast(BM.gh.errMsg(err)); }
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
