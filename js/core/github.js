/* الاتصال بـ GitHub: قراءة الملفات، حفظ عدة ملفات في commit واحد، ومتابعة حالة النشر.
   بدون مفتاح: القراءة تكون من نسخة الموقع المنشورة (تتأخر دقيقة تقريباً) */
BM.gh = (() => {
  const API = 'https://api.github.com';
  const C = BM.config;
  const KEY = 'gi-gh-token';
  let token = '';
  try { token = localStorage.getItem(KEY) || ''; } catch (e) {}

  async function call(method, url, body, accept) {
    const r = await fetch(API + url, {
      method, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: accept || 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!r.ok) {
      let m = ''; try { m = (await r.json()).message; } catch (e) {}
      const err = new Error(m || ('HTTP ' + r.status)); err.status = r.status; throw err;
    }
    if (r.status === 204) return null;
    return accept === 'raw' ? r.text() : r.json();
  }
  const repo = `/repos/${C.owner}/${C.repo}`;
  const b64 = s => btoa(unescape(encodeURIComponent(s)));

  return {
    get token() { return token; },
    setToken(t) { token = (t || '').trim(); try { token ? localStorage.setItem(KEY, token) : localStorage.removeItem(KEY); } catch (e) {} },
    async check() { const r = await call('GET', repo); return !!(r.permissions && r.permissions.push); },

    /* يقرأ ملف JSON: من المستودع مباشرة إذا فيه مفتاح، وإلا من الموقع المنشور. fallback إذا ما موجود */
    async readJSON(path, fallback) {
      try {
        if (token) {
          const txt = await fetch(`${API}${repo}/contents/${path}?ref=${C.branch}&t=${Date.now()}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github.raw+json' } });
          if (txt.status === 404) return fallback;
          if (!txt.ok) throw new Error('HTTP ' + txt.status);
          return JSON.parse(await txt.text());
        }
        const r = await fetch(path + '?t=' + Date.now(), { cache: 'no-store' });
        return r.ok ? await r.json() : fallback;
      } catch (e) { return fallback; }
    },
    readLibrary() { return this.readJSON(C.libPath, { items: [] }); },

    /* files: [{path, base64} أو {path, json}] ، remove: [path]. يرجّع sha حق الـ commit */
    /* الصور تنرفع أول (4 مع بعض)، وبعدين ناخذ آخر نسخة ونسوي commit واحد. onProgress(خلص، الكل) */
    async commit({ files = [], remove = [], message, onProgress }) {
      const entries = [], bin = files.filter(f => f.json === undefined);
      let done = 0, i = 0;
      const worker = async () => {
        while (i < bin.length) {
          const f = bin[i++];
          const blob = await call('POST', `${repo}/git/blobs`, { content: f.base64, encoding: 'base64' });
          entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
          onProgress && onProgress(++done, bin.length);
        }
      };
      await Promise.all(Array.from({ length: Math.min(4, bin.length) }, worker));
      for (const f of files) if (f.json !== undefined) entries.push({ path: f.path, mode: '100644', type: 'blob', content: JSON.stringify(f.json, null, f.compact ? 0 : 1) + '\n' });
      for (const p of remove) entries.push({ path: p, mode: '100644', type: 'blob', sha: null });
      let base = null, tree = null;
      try { const ref = await call('GET', `${repo}/git/ref/heads/${C.branch}`); base = ref.object.sha; tree = (await call('GET', `${repo}/git/commits/${base}`)).tree.sha; }
      catch (e) { if (e.status !== 404 && e.status !== 409) throw e; }
      if (!base) {
        await call('PUT', `${repo}/contents/${C.libPath}`, { message: 'إنشاء المكتبة', content: b64(JSON.stringify({ items: [] }, null, 1)), branch: C.branch });
        return this.commit({ files, remove, message, onProgress });
      }
      const nt = await call('POST', `${repo}/git/trees`, { base_tree: tree, tree: entries });
      const cm = await call('POST', `${repo}/git/commits`, { message, tree: nt.sha, parents: [base] });
      try { await call('PATCH', `${repo}/git/refs/heads/${C.branch}`, { sha: cm.sha }); }
      catch (e) { if (e.status === 422 || e.status === 409) { e.status = 409; } throw e; }
      return cm.sha;
    },

    /* سجل النشاط: يضيف حركة جديدة لأول القائمة ويرجّعها كملف جاهز للحفظ */
    async logFile(entry, items) {
      const log = items ? { items: items.slice() } : await this.readJSON(C.logPath, { items: [] });
      log.items = [Object.assign({ at: new Date().toISOString() }, entry)].concat(log.items || []).slice(0, 500);
      return { path: C.logPath, json: log };
    },

    /* أسماء الملفات الموجودة في مجلد بالمستودع (بدون تحميلها) */
    async listDir(path) {
      try { const r = await call('GET', `${repo}/git/trees/${C.branch}:${path}`); return (r.tree || []).map(x => x.path); }
      catch (e) { if (e.status === 404) return []; throw e; }
    },

    /* حالة نشر الموقع لهذا الـ commit */
    async deployState(sha) {
      const r = await call('GET', `${repo}/actions/runs?head_sha=${sha}&per_page=5`);
      const run = (r.workflow_runs || [])[0];
      return run ? { id: run.id, status: run.status, conclusion: run.conclusion, url: run.html_url } : null;
    },
    /* كم خطوة خلصت من النشر (لشريط التقدّم) */
    async deploySteps(runId) {
      const r = await call('GET', `${repo}/actions/runs/${runId}/jobs?per_page=5`);
      const steps = (r.jobs || []).flatMap(j => j.steps || []);
      return { done: steps.filter(s => s.status === 'completed').length, total: steps.length };
    },

    errMsg(e) {
      const s = e && e.status;
      return s === 401 ? 'مفتاح الحفظ غير صحيح أو منتهي.' : s === 403 || s === 404 ? 'مفتاح الحفظ ما عنده صلاحية على المستودع.' : s === 409 ? 'أحد ثاني حفظ بنفس اللحظة. جرّب مرة ثانية.' : (e && e.message) || 'خطأ غير معروف';
    }
  };
})();
