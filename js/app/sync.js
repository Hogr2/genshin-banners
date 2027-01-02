/* البنرات المشتركة: تنحفظ في المستودع (banners/) وتظهر عند الكل.
   كل بنر: banners/<id>.json + صورة مصغرة banners/thumbs/<id>.webp + سطر في banners/index.json + حركة في banners/log.json */
(() => {
  const U = BM.u, C = BM.config;
  BM.thumbCache = {};
  /* يحوّل صورة لـ WebP: أول يجرب المتصفح نفسه، وإذا ما يقدر (سفاري) يستخدم مشفّر صغير ينحمّل مرة وحدة */
  let enc = null;
  async function toWebp(src) {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    if (!BM.forceWasmWebp) { const d = c.toDataURL('image/webp', .92); if (d.startsWith('data:image/webp')) return d.slice(d.indexOf(',') + 1); }
    if (!enc) enc = import(new URL('js/vendor/webp/encode.js', location.href).href).then(m => m.default);
    const buf = new Uint8Array(await (await enc)(g.getImageData(0, 0, c.width, c.height), { quality: 92 }));
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  BM.sync = {
    index: [], trash: [], log: [], loaded: false,

    async load() {
      const [idx, log] = await Promise.all([BM.gh.readJSON(C.indexPath, { items: [] }), BM.gh.readJSON(C.logPath, { items: [] })]);
      this.index = idx.items || []; this.trash = idx.trash || []; this.log = log.items || []; this.loaded = true;
      return this;
    },
    entry(id) { return this.index.find(x => x.id === id); },

    /* يفتح بنر مشترك: إذا عندك تعديلات محلية ما انحفظت للكل، يفتح نسختك المحلية */
    async open(id, fresh) {
      if (fresh) delete BM.store.banners[id];
      const local = BM.store.banners[id];
      if (local && local._dirty) {
        await this.load().catch(() => {}); // أحدث قائمة، عشان نعرف إذا أحد عدّل بعدنا
        const e = this.entry(id);
        if (e && local.rev && e.updatedAt !== local.rev) return { conflict: e };
        BM.store.cur = id; return { local: true };
      }
      const data = await BM.gh.readJSON(`${C.bannersDir}/${id}.json`, null);
      if (!data) { if (local) { BM.store.cur = id; return { local: true }; } throw new Error('ما لقيت البنر. يمكن انحذف.'); }
      const b = BM.migrate(data); b.id = id;
      const e = this.entry(id); b.rev = e ? e.updatedAt : b.rev; b._dirty = false; b.shared = true;
      BM.store.banners[id] = b; BM.store.cur = id; BM.save(true);
      return { local: false };
    },

    /* صورة مصغرة للصفحة الرئيسية */
    thumb() {
      BM.render();
      const cv = document.getElementById('cv'), w = 270, h = Math.round(cv.height * w / cv.width);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h);
      let d = c.toDataURL('image/webp', .82); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', .85);
      return d;
    },

    /* الصور: بدل ما تنحفظ داخل ملف البنر (كانت تخليه 1 لين 6 ميغا وتنرفع كلها كل مرة)،
       كل صورة تنحفظ مرة وحدة كملف في assets/b باسم بصمتها، والبنر يشيل المسار بس.
       الصورة اللي موجودة من قبل ما تنرفع مرة ثانية. يرجّع الملفات الجديدة بس */
    imgDone: null,
    async pullImages(data, live) {
      const found = [];
      (function walk(o, p) {
        if (!o || typeof o !== 'object') return;
        for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'string' && k === 'src' && v.startsWith('data:image/')) found.push(p + k); else walk(v, p + k + '.'); }
      })(data, '');
      if (!found.length) return [];
      if (!this.imgDone) {
        const names = await BM.gh.listDir('assets/b'); this.imgDone = new Set(); this.imgExt = {};
        for (const n of names) { const [h, e] = n.split('.'); this.imgDone.add(h); this.imgExt[h] = e; }
      }
      const U = BM.u, out = [], dir = new Map(), map = [];
      for (const p of found) {
        const src = U.getP(data, p);
        const buf = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(src));
        const h = [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 20);
        const m = /^data:image\/(\w+);base64,/.exec(src), ext = m && m[1] === 'webp' ? 'webp' : m && /jpe?g/.test(m[1]) ? 'jpg' : 'png';
        let path = dir.get(h);
        if (!path) {
          const have = this.imgDone.has(h);
          path = `assets/b/${h}.${have ? (this.imgExt && this.imgExt[h]) || 'webp' : ext}`;
          if (!have) {
            /* PNG يتحول لـ WebP بجودة 92 قبل الرفع (أصغر بـ 3 أضعاف تقريباً، والفرق ما ينشاف). إذا فشل التحويل ينرفع مثل ما هو */
            let b64 = null; if (ext === 'png') { b64 = await toWebp(src).catch(() => null); if (b64) path = `assets/b/${h}.webp`; }
            out.push({ path, base64: b64 || src.slice(src.indexOf(',') + 1) });
          }
          dir.set(h, path);
        }
        U.setP(data, p, path); map.push([p, path, src]);
        /* الصورة نفسها جاهزة في الذاكرة، فالمسار الجديد يرسم على طول بدون ما ينتظر النشر */
        const im = BM.imgCache.get(src); if (im) BM.imgCache.set(path, im);
        BM.imgAlias[path] = src;
      }
      this.pendingImgs = { live, map };
      return out;
    },

    /* حفظ للكل */
    async share(force) {
      const b = BM.cur(), user = BM.user;
      if (!BM.gh.token) throw Object.assign(new Error('تحتاج مفتاح الحفظ عشان تشارك البنرات.'), { needToken: true });
      await this.load();
      const old = this.entry(b.id);
      if (!force && old && b.rev && old.updatedAt !== b.rev) {
        const ok = await BM.confirm(`${old.updatedBy || 'أحد'} عدّل على هذا البنر ${BM.ago(old.updatedAt)} بعد ما فتحته. لو حفظت الحين، بتكتب فوق تعديله.`, 'احفظ نسختي', 'إلغاء');
        if (!ok) return null;
      }
      const now = new Date().toISOString(), name = b.nameAr || b.nameEn || 'بدون اسم';
      const thumb = this.thumb(), ext = thumb.startsWith('data:image/webp') ? 'webp' : 'jpg';
      const data = JSON.parse(JSON.stringify(b));
      delete data._dirty; delete data.shared;
      (function strip(o) { if (o && typeof o === 'object') { delete o.orig; delete o.tol; Object.values(o).forEach(strip); } })(data);
      const prog = this.onProg || (() => {});
      prog(.05);
      const imgs = await this.pullImages(data, b);
      prog(.12);
      data.creator = (old && old.creator) || b.creator || user; data.createdAt = (old && old.createdAt) || b.createdAt || now;
      const entry = { id: b.id, kind: BM.KINDS.includes(b.kind) ? b.kind : 'build', nameAr: b.nameAr, nameEn: b.nameEn, element: BM.themeEl(b), template: b.template,
        creator: data.creator, createdAt: data.createdAt, updatedBy: user, updatedAt: now, thumb: `${C.bannersDir}/thumbs/${b.id}.${ext}`, ...(b.draft ? { draft: true } : {}),
        ...(b.kind === 'domain' ? { dom: { mode: b.dom.mode, day: +b.dom.day || 0 } } : {}) };
      const index = { items: [entry].concat(this.index.filter(x => x.id !== b.id)), trash: this.trash.filter(x => x.id !== b.id) };
      const files = [
        { path: `${C.bannersDir}/${b.id}.json`, json: data, compact: true },
        { path: entry.thumb, base64: thumb.split(',')[1] },
        { path: C.indexPath, json: index },
        await BM.gh.logFile({ user, action: old ? 'edit' : 'create', id: b.id, name }, this.log),
        ...imgs
      ];
      const remove = old && old.thumb && old.thumb !== entry.thumb ? [old.thumb] : [];
      let sha;
      try { sha = await BM.gh.commit({ files, remove, message: `${user}: ${old ? 'عدّل' : 'أضاف'} بنر ${name}`, onProgress: (d, n) => prog(.12 + .2 * d / n) }); }
      catch (e) { if (e.status === 409 && !this._retry) { this._retry = 1; try { return await this.share(true); } finally { this._retry = 0; } } throw e; }
      if (this.pendingImgs && this.pendingImgs.live === b) {
        /* نسختك على الجهاز تصير تشيل المسارات بعد، عشان الحفظ الجاي ما يعيد شي ويكون أخف على الجهاز */
        for (const [p, path, src] of this.pendingImgs.map) { try { if (BM.u.getP(b, p) === src) BM.u.setP(b, p, path); } catch (e) {} }
        for (const [, path] of this.pendingImgs.map) { const [h, e] = path.slice(9).split('.'); this.imgDone.add(h); this.imgExt[h] = e; }
        this.pendingImgs = null;
      }
      Object.assign(b, { rev: now, creator: data.creator, createdAt: data.createdAt, shared: true, _dirty: false });
      BM.thumbCache[b.id] = thumb; this.index = index.items; this.trash = index.trash; BM.save(true);
      return sha;
    },

    /* حذف = نقل لسلة المحذوفات. الملفات تبقى، والبنر يرجع بضغطة */
    async remove(id) {
      if (!BM.gh.token) throw Object.assign(new Error('تحتاج مفتاح الحفظ.'), { needToken: true });
      await this.load();
      const e = this.entry(id); if (!e) return null;
      const name = e.nameAr || e.nameEn || '';
      const index = { items: this.index.filter(x => x.id !== id), trash: [Object.assign({}, e, { deletedBy: BM.user, deletedAt: new Date().toISOString() })].concat(this.trash.filter(x => x.id !== id)) };
      const sha = await BM.gh.commit({ files: [{ path: C.indexPath, json: index }, await BM.gh.logFile({ user: BM.user, action: 'trash', id, name }, this.log)], message: `${BM.user}: نقل بنر ${name} لسلة المحذوفات` });
      this.index = index.items; this.trash = index.trash; delete BM.store.banners[id]; BM.save(true);
      return sha;
    },

    /* استرجاع من السلة */
    async restore(id) {
      if (!BM.gh.token) throw Object.assign(new Error('تحتاج مفتاح الحفظ.'), { needToken: true });
      await this.load();
      const t = this.trash.find(x => x.id === id); if (!t) return null;
      const e = Object.assign({}, t); delete e.deletedBy; delete e.deletedAt;
      const index = { items: [e].concat(this.index.filter(x => x.id !== id)), trash: this.trash.filter(x => x.id !== id) };
      const sha = await BM.gh.commit({ files: [{ path: C.indexPath, json: index }, await BM.gh.logFile({ user: BM.user, action: 'restore', id, name: e.nameAr || e.nameEn }, this.log)], message: `${BM.user}: رجّع بنر ${e.nameAr || e.nameEn} من السلة` });
      this.index = index.items; this.trash = index.trash;
      return sha;
    },

    /* حذف نهائي من السلة (يمسح الملفات، بس تبقى نسخه في تاريخ GitHub) */
    async purge(id) {
      if (!BM.gh.token) throw Object.assign(new Error('تحتاج مفتاح الحفظ.'), { needToken: true });
      await this.load();
      const t = this.trash.find(x => x.id === id); if (!t) return null;
      const index = { items: this.index, trash: this.trash.filter(x => x.id !== id) };
      const sha = await BM.gh.commit({
        files: [{ path: C.indexPath, json: index }, await BM.gh.logFile({ user: BM.user, action: 'delete', id, name: t.nameAr || t.nameEn }, this.log)],
        remove: [`${C.bannersDir}/${id}.json`].concat(t.thumb ? [t.thumb] : []),
        message: `${BM.user}: حذف بنر ${t.nameAr || t.nameEn} نهائياً`
      });
      this.trash = index.trash;
      return sha;
    }
  };

  /* "قبل 5 دقائق" */
  const rtf = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });
  BM.ago = iso => {
    if (!iso) return '';
    const s = (new Date(iso) - Date.now()) / 1000, a = Math.abs(s);
    return a < 60 ? 'الحين' : a < 3600 ? rtf.format(Math.round(s / 60), 'minute') : a < 86400 ? rtf.format(Math.round(s / 3600), 'hour') : a < 2592000 ? rtf.format(Math.round(s / 86400), 'day') : new Date(iso).toLocaleDateString('ar');
  };

  /* نافذة تأكيد داخل الصفحة */
  /* typeToConfirm: لازم يكتب هالنص عشان يتفعل زر التأكيد */
  BM.confirm = (msg, ok = 'تأكيد', cancel = 'إلغاء', typeToConfirm) => new Promise(res => {
    const m = document.getElementById('confirm'), inp = document.getElementById('cfType');
    document.getElementById('cfMsg').textContent = msg;
    const bo = document.getElementById('cfOk'), bc = document.getElementById('cfNo');
    bo.textContent = ok; bc.textContent = cancel; m.classList.add('on');
    inp.hidden = !typeToConfirm; inp.value = ''; inp.placeholder = typeToConfirm ? `اكتب: ${typeToConfirm}` : '';
    bo.disabled = !!typeToConfirm; inp.oninput = () => { bo.disabled = inp.value.trim() !== typeToConfirm; };
    if (typeToConfirm) setTimeout(() => inp.focus(), 50);
    const done = v => { m.classList.remove('on'); bo.onclick = bc.onclick = inp.oninput = null; res(v); };
    bo.onclick = () => done(true); bc.onclick = () => done(false);
  });

  /* متابعة النشر بعد الحفظ */
  /* onState(الحالة, الرابط, النسبة): النسبة من 0 لـ 1 حسب خطوات النشر اللي خلصت */
  BM.watchDeploy = async (sha, onState) => {
    for (let i = 0; i < 60; i++) {
      await new Promise(r => setTimeout(r, i ? 5000 : 3000));
      let st = null; try { st = await BM.gh.deployState(sha); } catch (e) {}
      if (!st) { onState('wait', null, 0); continue; }
      if (st.status !== 'completed') {
        let f = 0;
        if (st.status === 'in_progress') { try { const s = await BM.gh.deploySteps(st.id); f = s.total ? s.done / s.total : 0; } catch (e) {} }
        onState('run', st.url, f); continue;
      }
      onState(st.conclusion === 'success' ? 'done' : 'fail', st.url, 1); return;
    }
    onState('slow');
  };
})();
