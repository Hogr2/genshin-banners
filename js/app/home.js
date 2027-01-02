/* تسجيل الدخول (الاسم بس) والصفحة الرئيسية وشريط الحفظ */
(() => {
  const U = BM.u, esc = U.esc, $ = id => document.getElementById(id);
  try { BM.user = localStorage.getItem('gi-user') || ''; } catch (e) { BM.user = ''; }

  /* تبديل الشاشات مع انتقال متحرك (View Transitions).
     kind: reveal = دائرة تنفتح من مكان الضغطة، hero = البطاقة تكبر وتصير المحرر، back = المحرر يصغر ويرجع لبطاقته */
  const root = document.documentElement;
  addEventListener('pointerdown', e => { root.style.setProperty('--vx', e.clientX + 'px'); root.style.setProperty('--vy', e.clientY + 'px'); }, true);
  const heroName = (el, on) => { if (el) el.style.viewTransitionName = on ? 'hero' : ''; };
  BM.view = (v, o = {}) => {
    const stage = document.querySelector('.stage');
    const apply = () => {
      document.body.dataset.view = v; scrollTo(0, 0);
      $('btnHome').hidden = v !== 'editor'; $('shareBox').hidden = v !== 'editor';
      $('userChip').hidden = v === 'login'; $('userChip').textContent = BM.user || '';
      $('btnLib').hidden = v !== 'home'; $('btnNames').hidden = v !== 'home';
      o.before && o.before();
      if (v === 'editor') BM.refreshMeta();
      if (o.kind === 'hero') { heroName(o.from, false); heroName(stage, true); }
      if (o.kind === 'back') { heroName(stage, false); heroName(document.querySelector(`.bcard[data-open="${CSS.escape(o.id || '')}"] .bth`), true); }
    };
    // زر الرجوع في الجوال: المحرر وصفحة الدخول ياخذون خطوة في تاريخ المتصفح
    if ((v === 'editor' || (v === 'login' && BM.user)) && !o.fromPop && !(history.state && history.state.v === v)) history.pushState({ v }, '');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce || o.instant) return apply();
    if (o.kind === 'hero') heroName(o.from, true);
    if (o.kind === 'back') heroName(stage, true);
    root.dataset.vt = o.kind || 'reveal';
    const t = document.startViewTransition(apply);
    t.finished.finally(() => { delete root.dataset.vt; document.querySelectorAll('.stage,.bth').forEach(el => heroName(el, false)); });
  };

  /* ---------- الدخول ---------- */
  BM.showLogin = () => {
    $('lgName').value = BM.user; $('lgToken').value = BM.gh.token; $('lgMsg').textContent = '';
    $('lgCancel').hidden = !BM.user;
    BM.view('login', { kind: 'reveal' }); if (!BM.user) $('lgName').focus();
  };
  $('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const name = $('lgName').value.trim().slice(0, 30), tok = $('lgToken').value.trim();
    if (!name) { $('lgMsg').textContent = 'اكتب اسمك.'; return; }
    BM.user = name; try { localStorage.setItem('gi-user', name); } catch (err) {}
    if (tok !== BM.gh.token) {
      BM.gh.setToken(tok);
      if (tok) { $('lgMsg').textContent = 'جاري التحقق من المفتاح…'; try { if (!(await BM.gh.check())) { $('lgMsg').textContent = 'المفتاح يقرأ بس وما يقدر يحفظ. شيّك على صلاحية Contents.'; return; } } catch (err) { $('lgMsg').textContent = BM.gh.errMsg(err); return; } }
    }
    BM.goHome({ kind: 'reveal' });
  });
  $('lgCancel').addEventListener('click', () => BM.goHome({ kind: 'reveal' }));
  $('userChip').addEventListener('click', BM.showLogin);

  /* ---------- الرئيسية ---------- */
  BM.goHome = async (o = {}) => {
    // إذا جينا من خطوة محفوظة في التاريخ، نرجع فيها عشان زر الرجوع يبقى مرتب
    BM.select && BM.select(null); // قبل الرجوع، عشان زر الرجوع ما ينصرف على إلغاء التحديد
    ['libModal', 'namesModal', 'confirm', 'modal'].forEach(id => { const m = $(id); if (m) m.classList.remove('on'); });
    if (!o.fromPop && history.state && history.state.v) { history.back(); return; }
    const from = document.body.dataset.view, id = BM.store && BM.store.cur;
    BM.view('home', Object.assign(from === 'editor' ? { kind: 'back', id } : { kind: 'reveal' }, o, { before: drawHome }));
    $('homeState').textContent = 'جاري تحميل البنرات…';
    await Promise.all([BM.sync.load(), BM.loadLibrary().catch(() => {})]); $('homeState').textContent = ''; drawHome();
  };
  $('btnHome').addEventListener('click', () => BM.goHome());

  /* زر الرجوع: يسكّر النوافذ أول، وبعدها يرجع من المحرر أو الدخول للرئيسية */
  addEventListener('popstate', ev => {
    const v = document.body.dataset.view, keep = () => history.pushState({ v }, '');
    const lib = $('libModal'), cf = $('confirm'), md = $('modal');
    if (lib && lib.classList.contains('on')) { lib.classList.remove('on'); return keep(); }
    if (cf && cf.classList.contains('on')) { $('cfNo').click(); return keep(); }
    if (md && md.classList.contains('on')) { md.classList.remove('on'); return keep(); }
    const nm = $('namesModal'); if (nm && nm.classList.contains('on')) { nm.classList.remove('on'); return keep(); }
    if (v === 'editor' && !$('imgbar').hidden) { BM.select(null); return keep(); }
    if (v === 'login' && BM.user && ev.state && ev.state.v === 'editor' && BM.cur()) return BM.openEditor({ fromPop: true });
    if (v === 'editor' || (v === 'login' && BM.user)) BM.goHome({ fromPop: true });
  });
  $('hq').addEventListener('input', drawHome);

  /* التبديل بين البنرات والتبليد. ينحفظ آخر اختيار */
  try { const hk = localStorage.getItem('gi-home-kind'); BM.homeKind = BM.KINDS.includes(hk) ? hk : 'build'; } catch (e) { BM.homeKind = 'build'; }
  const kindOf = it => (it && BM.KINDS.includes(it.kind)) ? it.kind : 'build';
  /* زرّين: فوق الشخصيات/العتاد، وتحت الأقسام حسب الاختيار */
  const GROUPS = { char: [['build', 'البنرات'], ['syn', 'ش.م'], ['mats', 'التبليد'], ['cons', 'الكونستليشن']], gear: [['weapon', 'الأسلحة'], ['arti', 'الآرتيفاكت']], dom: [['domain', 'الدومينات']] };
  const groupOf = k => GROUPS.gear.some(([x]) => x === k) ? 'gear' : GROUPS.dom.some(([x]) => x === k) ? 'dom' : 'char';
  const NEWL = { domain: 'دومين جديد', build: 'بنر جديد', syn: 'ش.م جديد', mats: 'تبليد جديد', cons: 'كونستليشن جديد', weapon: 'سلاح جديد', arti: 'آرتيفاكت جديد' };
  const lastIn = {}; try { Object.assign(lastIn, JSON.parse(localStorage.getItem('gi-home-last') || '{}')); } catch (e) {}
  function drawSeg() {
    const G = groupOf(BM.homeKind);
    document.querySelectorAll('[data-hg]').forEach(x => x.setAttribute('aria-selected', x.dataset.hg === G));
    $('ksub').hidden = GROUPS[G].length < 2;
    $('ksub').innerHTML = GROUPS[G].map(([k, l]) => `<button role="tab" data-hk="${k}" aria-selected="${k === BM.homeKind}"${k === 'syn' ? ' title="شخصيات مناسبة"' : ''}>${l}</button>`).join('');
  }
  function setKind(k) {
    if (BM.homeKind === k) return;
    BM.homeKind = k; lastIn[groupOf(k)] = k;
    try { localStorage.setItem('gi-home-kind', k); localStorage.setItem('gi-home-last', JSON.stringify(lastIn)); } catch (e) {}
    const g = $('grid'); g.classList.remove('swap'); void g.offsetWidth; g.classList.add('swap');
    drawHome();
  }
  document.querySelector('.kgrp').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.hg) setKind(lastIn[b.dataset.hg] || GROUPS[b.dataset.hg][0][0]);
    else if (b.dataset.hk) setKind(b.dataset.hk);
  });

  const acc = el => (BM.elements[el] || BM.elements.geo).acc;
  function card(it, local, i = 0) {
    const src = BM.thumbCache[it.id] || (it.thumb ? `${it.thumb}?v=${encodeURIComponent(it.updatedAt || '')}` : '');
    const dirty = BM.store.banners[it.id] && BM.store.banners[it.id]._dirty;
    return `<div class="bcard" style="--i:${i}" data-open="${esc(it.id)}" tabindex="0" role="button" aria-label="فتح ${esc(it.nameAr || it.nameEn)}">
      <div class="bth" style="--c:${acc(it.element)}">${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : '<span>بدون صورة</span>'}</div>
      <b><i style="background:${acc(it.element)}"></i>${esc(it.nameAr || it.nameEn || 'بدون اسم')}${it.draft ? ' <span class="draftb">🚧 مسودة</span>' : ''}</b>
      <small>${local ? 'على جهازك بس، ما انشارك' : `صممه ${esc(it.creator || '؟')}${it.updatedBy && it.updatedBy !== it.creator ? ` · عدّله ${esc(it.updatedBy)}` : ''} · ${esc(BM.ago(it.updatedAt))}`}</small>
      ${dirty && !local ? '<em>عندك تعديلات ما انحفظت للكل</em>' : ''}
      ${(BM.gh.token && !local) || local ? `<button class="btn sm del x" data-del="${esc(it.id)}" data-local="${local ? 1 : ''}" aria-label="حذف">✕</button>` : ''}
    </div>`;
  }
  const ACT = { create: 'أضاف بنر', edit: 'عدّل بنر', trash: 'نقل للسلة بنر', restore: 'رجّع من السلة بنر', delete: 'حذف نهائياً بنر', 'lib-add': 'أضاف للمكتبة', 'lib-trash': 'نقل لسلة المكتبة', 'lib-restore': 'رجّع للمكتبة', 'lib-del': 'حذف نهائياً من المكتبة', 'lib-names': 'أضاف أسماء عربية لـ', tools: 'عدّل بصفحة الأدوات:' };
  /* العدّاد: كم شخصية سوينا لها من كل الشخصيات اللي باللعبة (من قائمة Project Amber) */
  const normEn = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
  const TRAV = { has: n => /^(aether|lumine|traveler|traveller)/.test(n) };   // «Traveler (Anemo)» وغيره: الترافلر يتحسب وحدة
  async function drawCount(K) {
    if (K === 'domain') { $('hcount').hidden = true; return; }   // الدومينات ما لها عدّاد
    const LK = K === 'weapon' ? 'weapon' : K === 'arti' ? 'artifact' : 'character', isChar = LK === 'character';
    let chars; try { chars = await BM.yatta.list(LK); } catch (e) { $('hcount').hidden = true; return; }
    if (K !== BM.homeKind) return;
    if (LK === 'weapon') chars = chars.filter(w => (w.rarity || 0) >= 3); // أسلحة 1 و2 نجوم ما نحسبها
    // الترافلر يتحسب شخصية وحدة
    const all = new Map(); chars.filter(c => !c.beta && !/manekin/i.test(c.en)).forEach(c => { /* مانيكن ومانيكينا شخصيات ميلياسترا، ما نسوي لها بنرات */ const k = TRAV.has(normEn(c.en)) ? 'traveler' : normEn(c.en); if (k && !all.has(k)) all.set(k, c); });
    const done = new Set(BM.sync.index.filter(it => kindOf(it) === K).map(it => TRAV.has(normEn(it.nameEn)) ? 'traveler' : normEn(it.nameEn)).filter(k => all.has(k)));
    const word = isChar ? ({ mats: 'تبليد', syn: 'ش.م', cons: 'كونستليشن' }[K] || 'بنر') + ' ' : '', of = isChar ? 'شخصية' : LK === 'weapon' ? 'سلاح' : 'سيت آرتيفاكت';
    const beta = chars.filter(c => c.beta).length;
    $('hcount').title = beta ? `ما حسبنا ${beta} شخصية لسا ما نزلت (بيتا)` : '';
    $('hcTxt').innerHTML = `سوينا <b>${done.size}</b> ${word}من أصل <b>${all.size}</b> ${of}`;
    $('hcBar').style.width = (all.size ? done.size / all.size * 100 : 0).toFixed(1) + '%';
    const names = await BM.yatta.names().catch(() => ({})), miss = [...all].filter(([k]) => !done.has(k)).map(([, c]) => c);
    miss.sort((a, b) => (b.rarity || 0) - (a.rarity || 0) || a.en.localeCompare(b.en));
    $('hcMiss').innerHTML = miss.length ? `<p class="note">الباقي (${miss.length}):</p>` + miss.map(c => `<span class="chipf">${esc(TRAV.has(normEn(c.en)) ? 'الترافلر' : names[c.en] || c.en)}</span>`).join('') : `<p class="note">خلصنا ${isChar ? 'كل الشخصيات' : 'الكل'} 🎉</p>`;
    $('hcount').hidden = false;
  }
  function drawHome() {
    drawSeg();
    const K = BM.homeKind, q = $('hq').value.trim().toLowerCase(), m = it => kindOf(it) === K && (!q || (it.nameAr || '').toLowerCase().includes(q) || (it.nameEn || '').toLowerCase().includes(q) || (it.creator || '').toLowerCase().includes(q));
    const shared = BM.sync.index.filter(m).sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    const ids = new Set(BM.sync.index.map(x => x.id));
    const drafts = BM.sync.loaded ? Object.values(BM.store.banners).filter(b => !ids.has(b.id) && !b.shared && m(b)) : [];
    $('grid').innerHTML = `<button class="bcard add" id="addNew"><span>+</span><b>${NEWL[K] || 'بنر جديد'}</b></button>` + shared.map((it, i) => card(it, false, i + 1)).join('');
    $('drafts').hidden = !drafts.length;
    $('dgrid').innerHTML = drafts.map((b, i) => card(b, true, i)).join('');
    $('log').innerHTML = BM.sync.log.slice(0, 40).map((l, i) => `<li style="--i:${i}"><b>${esc(l.user || '؟')}</b> ${ACT[l.action] || esc(l.action)} <span>${esc(l.name || '')}</span> <small>${esc(BM.ago(l.at))}</small></li>`).join('') || '<li class="note">ما فيه حركات للحين.</li>';
    $('noKey').hidden = !!BM.gh.token;
    drawCount(K);
    // تنبيه على زر المكتبة إذا فيه صور بدون اسم عربي
    const miss = (BM.library || []).filter(x => !x.ar && x.type !== 'talent' && x.type !== 'other' && !x.pending).length;
    $('btnLib').dataset.n = miss || ''; $('btnLib').title = miss ? `${miss} صورة بدون اسم عربي` : '';
    BM.refreshNamesBadge && BM.refreshNamesBadge();
    const tr = BM.sync.trash.filter(it => kindOf(it) === K);
    $('trash').hidden = !BM.sync.loaded; $('trashN').textContent = tr.length;
    $('tgrid').innerHTML = tr.map((it, i) => `<div class="bcard trashed" style="--i:${i}">
      <div class="bth" style="--c:${acc(it.element)}">${BM.thumbCache[it.id] || it.thumb ? `<img src="${esc(BM.thumbCache[it.id] || `${it.thumb}?v=${encodeURIComponent(it.updatedAt || '')}`)}" alt="" loading="lazy">` : ''}</div>
      <b><i style="background:${acc(it.element)}"></i>${esc(it.nameAr || it.nameEn || 'بدون اسم')}</b>
      <small>حذفه ${esc(it.deletedBy || '؟')} ${esc(BM.ago(it.deletedAt))}</small>
      ${BM.gh.token ? `<div class="acts"><button class="btn sm" data-restore="${esc(it.id)}">استرجاع</button><button class="btn sm del" data-purge="${esc(it.id)}">حذف نهائي</button></div>` : ''}</div>`).join('') || '<p class="note">السلة فاضية. البنرات اللي تنحذف تجي هنا، وتقدر ترجّعها.</p>';
  }

  document.addEventListener('click', async e => {
    if (e.target.closest('#addNew')) {
      const b = BM.blank(BM.homeKind); Object.assign(b, { creator: BM.user, designer: BM.user, createdAt: new Date().toISOString() });
      BM.store.banners[b.id] = b; BM.store.cur = b.id; BM.save(); BM.openEditor({ kind: 'reveal' }); return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation();
      const id = del.dataset.del, it = BM.sync.entry(id) || BM.store.banners[id] || {};
      if (!(await BM.confirm(del.dataset.local ? `تحذف المسودة "${it.nameAr || it.nameEn || 'بدون اسم'}" من جهازك؟` : `تنقل بنر "${it.nameAr || it.nameEn || 'بدون اسم'}" لسلة المحذوفات؟ تقدر ترجّعه بعدين.`, del.dataset.local ? 'احذف' : 'انقل للسلة', 'لا'))) return;
      if (del.dataset.local) { delete BM.store.banners[id]; BM.save(true); drawHome(); return; }
      try { $('homeState').textContent = 'جاري النقل للسلة…'; await BM.sync.remove(id); $('homeState').textContent = ''; BM.toast('انتقل البنر لسلة المحذوفات'); await BM.sync.load(); drawHome(); }
      catch (err) { $('homeState').textContent = ''; BM.toast(BM.gh.errMsg(err)); }
      return;
    }
    const rs = e.target.closest('[data-restore]'), pg = e.target.closest('[data-purge]');
    if (rs || pg) {
      const id = (rs || pg).dataset.restore || (rs || pg).dataset.purge, it = BM.sync.trash.find(x => x.id === id) || {}, nm = it.nameAr || it.nameEn || 'بدون اسم';
      if (pg && !(await BM.confirm(`حذف "${nm}" نهائياً؟ ما بيرجع من الموقع (بس تبقى نسخته في تاريخ GitHub).`, 'احذف نهائياً', 'لا', nm))) return;
      try { $('homeState').textContent = rs ? 'جاري الاسترجاع…' : 'جاري الحذف…'; rs ? await BM.sync.restore(id) : await BM.sync.purge(id); $('homeState').textContent = ''; BM.toast(rs ? 'رجع البنر ✓' : 'انحذف نهائياً'); await BM.sync.load(); drawHome(); }
      catch (err) { $('homeState').textContent = ''; BM.toast(BM.gh.errMsg(err)); }
      return;
    }
    const c = e.target.closest('[data-open]');
    if (c) {
      const id = c.dataset.open, from = c.querySelector('.bth');
      try { $('homeState').textContent = 'جاري الفتح…'; let r = await BM.sync.open(id);
        if (r.conflict) {
          $('homeState').textContent = '';
          const fresh = await BM.confirm(`${r.conflict.updatedBy || 'أحد'} عدّل هذا البنر ${BM.ago(r.conflict.updatedAt)}، وعندك تعديلات قديمة عليه ما انحفظت. تفتح النسخة الجديدة؟ (تعديلاتك القديمة بتروح)`, 'افتح الجديدة', 'كمّل على نسختي');
          if (fresh) r = await BM.sync.open(id, true); else { BM.store.cur = id; r = { local: true }; }
        } $('homeState').textContent = ''; BM.openEditor({ kind: 'hero', from }); if (r.local && BM.cur()._dirty) BM.toast('فتحت نسختك المحلية اللي فيها تعديلات ما انحفظت للكل'); }
      catch (err) { $('homeState').textContent = ''; BM.toast(err.message); }
    }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('.bcard[data-open]')) e.target.click(); });

  BM.openEditor = (o = {}) => {
    BM.view('editor', Object.assign({ kind: 'reveal' }, o, { before: () => {
      BM.setTab(matchMedia('(max-width: 899px)').matches ? 'preview' : 'data');
      BM.renderForm(); BM.render(); BM.histReset && BM.histReset(); BM.resetView && BM.resetView();
    } }));
  };

  /* ---------- شريط الحفظ في المحرر ---------- */
  BM.refreshMeta = () => {
    const b = BM.cur(); if (!b) return;
    const e = BM.sync.entry(b.id);
    $('bmeta').textContent = e ? `صممه ${e.creator || '؟'} · آخر تعديل: ${e.updatedBy || '؟'} ${BM.ago(e.updatedAt)}` : `صممه ${b.creator || BM.user} · لسا ما انشارك`;
    const st = $('shareState');
    if (!st.dataset.busy) st.textContent = b._dirty ? 'تعديلات ما انحفظت للكل' : (e ? 'محفوظ للكل ✓' : '');
    $('btnShare').disabled = false;
    const dc = $('btnDiscard'); if (dc) dc.hidden = !(b._dirty && e);
  };
  /* شريط التقدّم: الحفظ لين ٣٥٪، والنشر من ٣٥ لين ١٠٠ حسب خطواته. بين التحديثات يمشي شوي شوي لحاله */
  const bar = $('saveProg'), barI = bar && bar.querySelector('i');
  let barTimer = null;
  const setBar = (p, cls, quick) => {
    if (!bar) return;
    clearTimeout(barTimer); bar.hidden = false;
    bar.className = 'saveprog' + (cls ? ' ' + cls : '') + (quick ? ' quick' : '');
    const v = Math.max(0, Math.min(100, Math.round(p * 100)));
    barI.style.width = v + '%'; bar.setAttribute('aria-valuenow', v);
    if (cls) barTimer = setTimeout(() => { bar.hidden = true; barI.style.width = '0'; }, cls === 'ok' ? 2500 : 8000);
  };
  const pct = p => ' ' + Math.round(p * 100) + '%';
  $('btnShare').addEventListener('click', async () => {
    if (!BM.gh.token) { if (await BM.confirm('الحفظ للكل يحتاج مفتاح الحفظ (للأدمنز). تقدر تحمّل البنر كصورة بدون مفتاح.', 'أضيف المفتاح', 'لاحقاً')) BM.showLogin(); return; }
    const st = $('shareState'), btn = $('btnShare');
    btn.disabled = true; btn.classList.add('loading'); st.classList.add('busy'); st.dataset.busy = 1; st.textContent = 'جاري الحفظ…';
    setBar(.02, '', true);
    BM.sync.onProg = p => { setBar(p, '', true); st.textContent = 'جاري الحفظ…' + pct(p); };
    try {
      const sha = await BM.sync.share();
      BM.sync.onProg = null;
      if (!sha) { setBar(0); bar && (bar.hidden = true); st.textContent = ''; delete st.dataset.busy; st.classList.remove('busy'); btn.classList.remove('loading'); btn.disabled = false; BM.refreshMeta(); return; }
      setBar(.38); st.textContent = 'انحفظ ✓ جاري النشر للكل…' + pct(.35); BM.refreshMeta();
      let last = .35;
      BM.watchDeploy(sha, (s, url, f) => {
        if (s === 'wait' || s === 'run') {
          /* ٣٥٪ + خطوات النشر، ودايماً شوي قدام عشان الشريط يتحرك بين التحديثات */
          /* لسا بالانتظار (GitHub ما بدأ)؟ نزحف شوي لين ٤٥٪ عشان يبين إنه شغّال */
          const p = f ? Math.max(last, .35 + .6 * f) : Math.min(.45, last + .01); last = p;
          setBar(Math.min(.97, p + .04)); st.textContent = 'انحفظ ✓ جاري النشر للكل…' + pct(p);
          return;
        }
        st.textContent = s === 'done' ? 'محفوظ للكل ✓' : s === 'fail' ? 'انحفظ، بس النشر فشل' : 'النشر طوّل';
        setBar(1, s === 'done' ? 'ok' : 'bad', true);
        delete st.dataset.busy; st.classList.remove('busy');
      });
    } catch (err) { BM.sync.onProg = null; setBar(1, 'bad', true); st.textContent = BM.gh.errMsg(err); delete st.dataset.busy; st.classList.remove('busy'); }
    btn.disabled = false; btn.classList.remove('loading');
  });
})();
