/* الاتصال بـ GitHub: يحفظ عدة ملفات في commit واحد، ويتابع حالة النشر */
BM.gh = (() => {
  const API = 'https://api.github.com';
  const C = BM.config;
  let token = '';
  try { token = localStorage.getItem('gi-gh-token') || ''; } catch (e) {}

  async function call(method, url, body) {
    const r = await fetch(API + url, {
      method, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
    if (!r.ok) {
      let m = ''; try { m = (await r.json()).message; } catch (e) {}
      const err = new Error(m || ('HTTP ' + r.status)); err.status = r.status; throw err;
    }
    return r.status === 204 ? null : r.json();
  }
  const repo = `/repos/${C.owner}/${C.repo}`;
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));

  return {
    get token() { return token; },
    setToken(t) { token = t.trim(); try { t ? localStorage.setItem('gi-gh-token', token) : localStorage.removeItem('gi-gh-token'); } catch (e) {} },
    async check() { const r = await call('GET', repo); return !!(r.permissions && r.permissions.push); },

    /* يقرأ library.json من المستودع مباشرة (أحدث من نسخة الموقع المنشورة) */
    async readLibrary() {
      try { const f = await call('GET', `${repo}/contents/${C.libPath}?ref=${C.branch}`); return JSON.parse(unb64(f.content)); }
      catch (e) { if (e.status === 404) return { items: [] }; throw e; }
    },

    /* files: [{path, base64}] للإضافة، remove: [path] للحذف. يرجّع sha حق الـ commit */
    async commit({ files = [], remove = [], library, message }) {
      let base = null, tree = null;
      try { const ref = await call('GET', `${repo}/git/ref/heads/${C.branch}`); base = ref.object.sha; tree = (await call('GET', `${repo}/git/commits/${base}`)).tree.sha; }
      catch (e) { if (e.status !== 404 && e.status !== 409) throw e; }
      if (!base) {
        // مستودع فاضي: أول ملف ينحفظ بطريقة مختلفة
        await call('PUT', `${repo}/contents/${C.libPath}`, { message: 'إنشاء المكتبة', content: b64(JSON.stringify({ items: [] }, null, 1)), branch: C.branch });
        return this.commit({ files, remove, library, message });
      }
      const entries = [];
      for (const f of files) {
        const blob = await call('POST', `${repo}/git/blobs`, { content: f.base64, encoding: 'base64' });
        entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
      }
      for (const p of remove) entries.push({ path: p, mode: '100644', type: 'blob', sha: null });
      entries.push({ path: C.libPath, mode: '100644', type: 'blob', content: JSON.stringify(library, null, 1) + '\n' });
      const nt = await call('POST', `${repo}/git/trees`, { base_tree: tree, tree: entries });
      const cm = await call('POST', `${repo}/git/commits`, { message, tree: nt.sha, parents: [base] });
      await call('PATCH', `${repo}/git/refs/heads/${C.branch}`, { sha: cm.sha });
      return cm.sha;
    },

    /* حالة نشر الموقع لهذا الـ commit */
    async deployState(sha) {
      const r = await call('GET', `${repo}/actions/runs?head_sha=${sha}&per_page=5`);
      const run = (r.workflow_runs || [])[0];
      return run ? { status: run.status, conclusion: run.conclusion, url: run.html_url } : null;
    }
  };
})();
