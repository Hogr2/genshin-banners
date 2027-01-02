/* قاعدة بيانات قنشن من Project Amber (gi.yatta.moe): قوائم الشخصيات والأسلحة والآرتيفاكت،
   البحث بالاسم (عربي أو إنجليزي، ويتحمّل الغلط)، ورسم الصور بالستايلات (بطاقة، شفاف، دائرة مهارة) */
BM.yatta = (() => {
  const API = 'https://gi.yatta.moe/api/v2/en', UI = 'https://gi.yatta.moe/assets/UI';
  const ELEMENT = { Wind: 'anemo', Rock: 'geo', Electric: 'electro', Grass: 'dendro', Water: 'hydro', Fire: 'pyro', Ice: 'cryo' };
  const REGION = { MONDSTADT: 'Mondstadt', LIYUE: 'Liyue', INAZUMA: 'Inazuma', SUMERU: 'Sumeru', FONTAINE: 'Fontaine', NATLAN: 'Natlan',
    NODKRAI: 'Nod-Krai', NODKRAI_ZIBAI: 'Nod-Krai', SNEZHNAYA: 'Snezhnaya', SNEZHNAYA_STAR: 'Snezhnaya', FATUI: 'Snezhnaya' };
  const REGIONS = ['Mondstadt', 'Liyue', 'Inazuma', 'Sumeru', 'Fontaine', 'Natlan', 'Nod-Krai', 'Snezhnaya'];
  const REGION_AR = { Mondstadt: 'موندستات', Liyue: 'ليوي', Inazuma: 'إنازوما', Sumeru: 'سوميرو', Fontaine: 'فونتين', Natlan: 'ناتلان', 'Nod-Krai': 'نود-كراي', Snezhnaya: 'سنيجنايا' };
  const WTYPE = { WEAPON_SWORD_ONE_HAND: 'sword', WEAPON_CLAYMORE: 'claymore', WEAPON_POLE: 'polearm', WEAPON_BOW: 'bow', WEAPON_CATALYST: 'catalyst' };
  const WTYPE_AR = { sword: 'سيف', claymore: 'سيف ثقيل', polearm: 'رمح', bow: 'قوس', catalyst: 'كتاب' };
  const ELEM_CARD = { anemo: [[14, 186, 124], [6, 242, 160]], pyro: [[196, 88, 94], [250, 128, 118]], electro: [[160, 82, 188], [226, 108, 222]],
    hydro: [[38, 118, 218], [92, 186, 250]], cryo: [[78, 168, 210], [150, 228, 248]], geo: [[204, 142, 38], [250, 200, 86]], dendro: [[84, 168, 40], [156, 216, 76]] };
  const RANK_CARD = { 5: [[124, 90, 80], [212, 170, 104]], 4: [[92, 84, 142], [164, 130, 200]], 3: [[76, 104, 140], [94, 152, 190]] };
  const TALENT_GRAD = { dendro: [[80, 188, 28], [89, 120, 25]], anemo: [[52, 196, 150], [32, 122, 100]], geo: [[236, 172, 44], [158, 104, 22]],
    electro: [[168, 112, 228], [100, 60, 150]], hydro: [[44, 164, 240], [24, 92, 160]], pyro: [[240, 104, 44], [160, 52, 22]], cryo: [[112, 202, 230], [58, 126, 158]] };
  const PIECES = [4, 2, 5, 1, 3]; // Flower أول، وإذا ناقصة نجرب الباقي

  /* ---------- الشبكة: كاش + 6 طلبات بالكثير مع بعض ---------- */
  /* طابورين: طلبات «عبّي» (٦ مع بعض)، وطلبات الخلفية مثل مناطق الأسلحة (٢ بس) عشان ما تسد الطريق على «عبّي» لو النت ضعيف */
  const lane = n => { let active = 0; const q = [];
    return { slot: () => new Promise(r => { if (active < n) { active++; r(); } else q.push(r); }), free: () => { const x = q.shift(); if (x) x(); else active--; } }; };
  const MAIN = lane(6), BG = lane(2);
  const slot = () => MAIN.slot(), free = () => MAIN.free();
  /* طلب بحد وقت: لو علق (نت ضعيف أو الموقع بطيء) نوقفه بعد ms ونعيد مرة وحدة، بدل ما يظل «جاري…» للأبد.
     read يقرا الرد داخل نفس الوقت. خطأ من الموقع نفسه (مثل 404) ما نعيده */
  async function fetchT(url, read, ms) {
    let last;
    for (let i = 0; i < 2; i++) {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
      try { return await read(await fetch(url, { signal: ac.signal })); }
      catch (e) {
        if (e.status) throw e;
        last = Object.assign(new Error(ac.signal.aborted ? 'النت بطيء' : 'ما قدرت أوصل لقاعدة البيانات'), { slow: true });
      } finally { clearTimeout(t); }
    }
    throw last;
  }
  async function getJSON(path, ttlH, bg) {
    const key = 'yatta:' + path, L = bg ? BG : MAIN;
    try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < ttlH * 3600e3) return c.d; } catch (e) {}
    await L.slot();
    try {
      const d = await fetchT(/^https?:/.test(path) ? path : API + path, async r => {
        if (!r.ok) throw Object.assign(new Error(`قاعدة البيانات ردّت ${r.status} على ${path}`), { status: r.status });
        return (await r.json()).data;
      }, 20000);
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
      return d;
    } finally { L.free(); }
  }
  /* يجيب صورة ويتأكد إنها صورة فعلاً. 404 = null (نتخطاها) */
  async function getImage(url) {
    await slot();
    try {
      const blob = await fetchT(url, async r => {
        if (r.status === 404) return null;
        if (!r.ok) throw Object.assign(new Error(`تحميل الصورة فشل (${r.status})`), { status: r.status });
        return r.blob();
      }, 40000);
      if (!blob) return null;
      const head = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
      const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4E && head[3] === 0x47;
      if (!png && !/^image\//.test(blob.type)) return null;
      return await createImageBitmap(blob);
    } finally { free(); }
  }

  /* ---------- القوائم ---------- */
  const vals = d => Object.values((d && d.items) || {});
  async function characters() {
    const seen = new Set();
    return vals(await getJSON('/avatar', 6)).map(a => ({
      kind: 'character', id: String(a.id), en: a.name, rarity: +a.rank || 0, element: ELEMENT[a.element] || null,
      region: REGION[a.region] || '', wtype: WTYPE[a.weaponType] || '', icon: a.icon, beta: !!a.beta
    })).filter(a => { if (!a.element) return false; const k = (a.icon || a.en) + '|' + a.element; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  /* الترافلر: كل عنصر لحاله (إيثر 10000005 ولومين 10000007، نفس الأيقونة لكل العناصر) */
  const ELEM_AR = { anemo: 'أنيمو', geo: 'جيو', electro: 'إلكترو', dendro: 'دندرو', hydro: 'هيدرو', pyro: 'بايرو', cryo: 'كرايو' };
  const isTrav = it => /^1000000[57](-|$)/.test(String(it.id || '')) || /traveler/i.test(it.en || '');
  function trav(it) {
    if (!isTrav(it)) return null;
    const el = it.element || '', twin = String(it.id).startsWith('10000005') ? 'إيثر' : 'لومين';
    return { label: twin + (el ? ' · ' + (ELEM_AR[el] || el) : ''),
      en: 'Traveler' + (el ? ` (${el[0].toUpperCase()}${el.slice(1)})` : ''), ar: 'الترافلر' + (el ? ' ' + (ELEM_AR[el] || '') : '') };
  }
  async function weapons() {
    const reg = await weaponRegions();
    return vals(await getJSON('/weapon', 6)).map(w => ({ kind: 'weapon', id: String(w.id), en: w.name, rarity: +w.rank || 0, wtype: WTYPE[w.type] || '', region: reg[w.id] || '', icon: w.icon, beta: !!w.beta }));
  }
  async function artifacts() {
    return vals(await getJSON('/reliquary', 6)).map(s => ({ kind: 'artifact', id: String(s.id), en: s.name, rarity: Math.max(...(s.levelList || [4])), icon: s.icon }));
  }
  /* منطقة السلاح من مواد الأسنشن: 8 مناطق × 3 عائلات، أول درجة من كل عائلة. تنحفظ يوم */
  async function weaponRegions() {
    const key = 'yatta:weaponRegions';
    try { const c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.t < 24 * 3600e3) return c.d; } catch (e) {}
    const out = {};
    await Promise.all(Array.from({ length: 24 }, (_, i) => getJSON(`/material/${114001 + 4 * i}`, 24, true).then(m => {
      const by = (m && m.additions && m.additions.requiredBy && m.additions.requiredBy.weapon) || [];
      (Array.isArray(by) ? by : Object.keys(by)).forEach(w => { out[typeof w === 'object' ? w.id : w] = REGIONS[Math.floor(i / 3)]; });
    }).catch(() => {})));
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: out })); } catch (e) {}
    return out;
  }
  async function avatarDetail(id) { return getJSON(`/avatar/${id}`, 24); }
  /* المهارات الثلاث: العادي = المفتاح 0، المهارة = 1، الانفجار = النوع 1 */
  async function talents(id) {
    const d = await avatarDetail(id), t = d.talent || {};
    const pick = k => t[k] ? { name: t[k].name, icon: t[k].icon } : null;
    const burstKey = Object.keys(t).find(k => t[k] && t[k].type === 1) || '3';
    return { normal: pick('0'), skill: pick('1'), burst: pick(burstKey) };
  }
  async function list(kind) { return kind === 'character' || kind === 'talent' ? characters() : kind === 'weapon' ? weapons() : artifacts(); }

  /* ---------- الأسماء العربية ---------- */
  let namesAr = null;
  async function names() {
    if (namesAr) return namesAr;
    try { const r = await fetch('data/names-ar.json?t=' + Date.now(), { cache: 'no-store' }); namesAr = r.ok ? await r.json() : {}; } catch (e) { namesAr = {}; }
    return namesAr;
  }
  const normAr = s => String(s || '').normalize('NFKC')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u200B-\u200F]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ـ/g, '')
    .replace(/ڤ/g, 'ف').replace(/گ/g, 'ك').replace(/پ/g, 'ب').replace(/چ/g, 'ج')
    .toLowerCase().replace(/\s+/g, ' ').trim();
  const k = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m || !n) return Math.max(m, n);
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) { const q = [i]; for (let j = 1; j <= n; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
    return p[n];
  }
  const ratio = (a, b) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);

  /* البحث: تطابق كامل ← كل الكلمات موجودة ← تقريبي (≥ 0.6). يقبل العربي من names-ar.json */
  async function search(kind, q) {
    const items = await list(kind), ar = await names();
    q = String(q || '').trim(); if (!q) return [];
    if (/[\u0600-\u06FF]/.test(q)) {
      const nq = normAr(q), hits = items.map(it => { const t = trav(it); return { it, s: t ? normAr(`${t.ar} ${t.label}`) : ar[it.en] ? normAr(ar[it.en]) : '' }; }).filter(x => x.s);
      let r = hits.filter(x => x.s === nq); if (!r.length) r = hits.filter(x => x.s.includes(nq) || nq.includes(x.s));
      if (!r.length) r = hits.map(x => Object.assign(x, { sc: ratio(x.s, nq) })).filter(x => x.sc >= .6).sort((a, b) => b.sc - a.sc);
      return r.map(x => x.it).slice(0, 20);
    }
    const kq = k(q), words = q.toLowerCase().split(/\s+/).map(k).filter(Boolean);
    let r = items.filter(it => k(it.en) === kq || k(it.en + (it.element || '')) === kq);
    if (!r.length) r = items.filter(it => { const n = k(it.en) + k(it.element || '') + k(it.wtype || '') + (trav(it) ? (String(it.id).startsWith('10000005') ? 'aether' : 'lumine') : ''); return words.every(w => n.includes(w)); });
    if (!r.length) r = items.map(it => ({ it, sc: Math.max(ratio(k(it.en), kq), ...it.en.split(/\s+/).map(w => ratio(k(w), kq))) })).filter(x => x.sc >= .6).sort((a, b) => b.sc - a.sc).map(x => x.it);
    return r.slice(0, 20);
  }

  /* ---------- الصور والستايلات ---------- */
  const rgb = c => `rgb(${c[0]},${c[1]},${c[2]})`;
  function iconUrl(it, piece) {
    if (it.kind === 'artifact') return !piece && /^UI_RelicIcon_/.test(it.icon || '') ? `${UI}/reliquary/${it.icon}.png` : `${UI}/reliquary/UI_RelicIcon_${it.id}_${piece || 4}.png`;
    return `${UI}/${it.icon}.png`;
  }
  const xName = it => String(it.icon || '').replace(/^UI_AvatarIcon_/, '');
  const splashUrl = it => `${UI}/UI_Gacha_AvatarImg_${xName(it)}.png`;
  const talentUrl = icon => `${UI}/${icon}.png`;

  async function sourceImage(it) {
    if (it.kind === 'artifact') {
      // سيتات القطعة الوحدة (مثل Prayers) ما عندها وردة، فنجرب أيقونة السيت أول وبعدها كل القطع، وأي خطأ بقطعة نكمل للي بعدها
      const urls = [...new Set([iconUrl(it), ...PIECES.map(p => iconUrl(it, p))])];
      for (const u of urls) { try { const im = await getImage(u); if (im) return im; } catch (e) {} }
      return null;
    }
    return getImage(iconUrl(it));
  }
  /* style: transparent | card | talent. يرجّع dataURL مربع 256 */
  function render(img, style, opts = {}) {
    const N = opts.size || 256, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const fit = (pad) => { const s = Math.min((N - pad * 2) / img.width, (N - pad * 2) / img.height); const w = img.width * s, h = img.height * s; g.drawImage(img, (N - w) / 2, (N - h) / 2, w, h); };
    if (style === 'card') {
      const cols = opts.element ? ELEM_CARD[opts.element] : RANK_CARD[opts.rarity] || RANK_CARD[4];
      const r = N * .2; g.beginPath(); g.moveTo(r, 0); g.arcTo(N, 0, N, N, r); g.arcTo(N, N, 0, N, r); g.arcTo(0, N, 0, 0, r); g.arcTo(0, 0, N, 0, r); g.closePath();
      const gr = opts.element ? g.createLinearGradient(0, N, N, 0) : g.createLinearGradient(0, 0, 0, N);
      gr.addColorStop(0, rgb(cols[0])); gr.addColorStop(1, rgb(cols[1])); g.fillStyle = gr; g.fill(); g.clip(); fit(0);
    } else if (style === 'talent') {
      const cols = TALENT_GRAD[opts.element] || TALENT_GRAD.anemo;
      const gr = g.createLinearGradient(0, 0, 0, N); gr.addColorStop(0, rgb(cols[0])); gr.addColorStop(1, rgb(cols[1]));
      g.fillStyle = gr; g.beginPath(); g.arc(N / 2, N / 2, N / 2, 0, 7); g.fill();
      g.globalAlpha = .82; fit(N * .14); g.globalAlpha = 1;
    } else fit(0);
    let d = c.toDataURL('image/webp', .92); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png');
    return d;
  }
  /* صورة الشخصية الكبيرة: تتصغر وتنحفظ داخل البنر، ما تنحفظ في المستودع */
  /* 2048 = الحجم الأصلي لصور اللعبة، عشان التحميل بضعف الدقة يطلع حاد */
  async function splash(it, maxW = 2048, url) {
    const img = await getImage(url || splashUrl(it)); if (!img) return null;
    const s = Math.min(1, maxW / img.width), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, c.width, c.height);
    let d = c.toDataURL('image/webp', .9); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/png');
    return d;
  }
  async function talentImages(it) {
    const t = await talents(it.id), out = {};
    for (const key of ['normal', 'skill', 'burst']) {
      if (!t[key] || !t[key].icon) continue;
      const im = await getImage(talentUrl(t[key].icon));
      if (im) out[key] = { name: t[key].name, data: render(im, 'talent', { element: it.element }) };
    }
    return out;
  }

  /* ---------- مواد التطوير (التبليد): من 1 إلى 90 والمواهب الثلاث 10/10/10 ---------- */
  const EXP_TO_90 = 8362650, WIT_EXP = 20000; // مجموع الخبرة من مستوى 1 إلى 90، وكتاب Hero's Wit = 20000
  const ids = x => !x ? [] : Array.isArray(x) ? x.map(o => [String(o.id ?? o.itemId), +(o.count ?? o.num ?? 0)]) : Object.entries(x).map(([k, v]) => [String(k), +(typeof v === 'object' ? (v.count ?? v.num) : v) || 0]);
  const add = (m, list) => list.forEach(([id, n]) => { if (id && id !== 'undefined' && n) m[id] = (m[id] || 0) + n; });
  const coin = o => +(o.coinCost ?? o.cost ?? o.mora ?? 0) || 0;
  async function itemMeta(id, d) {
    const local = d && d.items && d.items[id];
    if (local && local.icon) return { name: local.name, rank: +local.rank || 1, icon: local.icon };
    try { const m = await getJSON(`/material/${id}`, 24 * 7); return { name: m.name, rank: +m.rank || 1, icon: m.icon || `UI_ItemIcon_${id}` }; }
    catch (e) { return { name: '', rank: 1, icon: `UI_ItemIcon_${id}` }; }
  }
  /* ترتيب المواد: الصعود = أحجار، بوس، محلية، عادية، كتب الخبرة، مورا. المواهب = كتب، عادية، بوس أسبوعي، تاج، مورا */
  const grpAsc = id => id.startsWith('1041') ? 0 : id.startsWith('113') ? 1 : id.startsWith('112') ? 3 : 2;
  const grpTal = id => id === '104319' ? 3 : id.startsWith('112') ? 1 : id.startsWith('113') ? 2 : 0;
  async function materials(it) {
    const d = await avatarDetail(it.id);
    const asc = {}; let ascMora = 0;
    const promo = (d.upgrade && d.upgrade.promote) || d.promote || [];
    (Array.isArray(promo) ? promo : Object.values(promo)).forEach(p => { if (!p) return; add(asc, ids(p.costItems)); ascMora += coin(p); });
    const tal = {}; let talMora = 0;
    const t = d.talent || {}, burstKey = Object.keys(t).find(k => t[k] && t[k].type === 1) || '3';
    ['0', '1', burstKey].forEach(k => {
      const pr = t[k] && t[k].promote; if (!pr) return;
      (Array.isArray(pr) ? pr : Object.values(pr)).forEach(p => { if (!p || +p.level < 2 || +p.level > 10) return; add(tal, ids(p.costItems)); talMora += coin(p); });
    });
    if (!Object.keys(asc).length && !Object.keys(tal).length) throw new Error('ما لقيت مواد لهالشخصية في قاعدة البيانات');
    const wit = Math.ceil(EXP_TO_90 / WIT_EXP);
    ascMora += EXP_TO_90 / 5; // كل 5 خبرة تكلف 1 مورا
    const build = async (m, grp, extra) => {
      const rows = await Promise.all(Object.entries(m).map(async ([id, n]) => Object.assign({ id, n }, await itemMeta(id, d))));
      rows.sort((a, b) => grp(a.id) - grp(b.id) || a.rank - b.rank || a.id.localeCompare(b.id));
      for (const [id, n] of extra) rows.push(Object.assign({ id, n }, await itemMeta(id, d)));
      return rows;
    };
    return {
      asc: await build(asc, grpAsc, [['104003', wit], ['202', ascMora]]),
      tal: await build(tal, grpTal, talMora ? [['202', talMora]] : [])
    };
  }
  /* أيقونة مادة: شفافة، 192 بكسل عشان حجم البنر يبقى خفيف */
  async function itemImage(icon) {
    const im = await getImage(`${UI}/${icon}.png`); if (!im) return '';
    const N = 192, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    const s = Math.min(N / im.width, N / im.height), w = im.width * s, h = im.height * s; g.drawImage(im, (N - w) / 2, (N - h) / 2, w, h);
    let out = c.toDataURL('image/webp', .9); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/png');
    return out;
  }

  /* ---------- نصوص اللعبة: نشيل رموز التلوين والروابط ---------- */
  const clean = t => String(t || '').replace(/\\n/g, '\n').replace(/<\/?[a-z][^>]*>/gi, '').replace(/\{LINK#[^}]*\}|\{\/LINK\}/g, '')
    .replace(/\{[A-Z_]+#([^}]*)\}/g, '$1').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  /* الكونستليشن: الست بأسمائها وشرحها الإنجليزي وأيقوناتها */
  async function constellations(it) {
    const d = await avatarDetail(it.id), cs = d.constellation || d.constellations || {};
    const list = (Array.isArray(cs) ? cs : Object.keys(cs).sort().map(k => cs[k])).filter(Boolean).slice(0, 6);
    if (!list.length) throw new Error('ما لقيت كونستليشن لهالشخصية');
    return Promise.all(list.map(async x => {
      let img = ''; try { const im = x.icon && await getImage(talentUrl(x.icon)); if (im) img = render(im, 'talent', { element: it.element }); } catch (e) {}
      return { name: x.name || '', text: clean(x.description), img };
    }));
  }
  const PROP = { FIGHT_PROP_CRITICAL_HURT: 'CRIT DMG', FIGHT_PROP_CRITICAL: 'CRIT Rate', FIGHT_PROP_ATTACK_PERCENT: 'ATK%', FIGHT_PROP_HP_PERCENT: 'HP%',
    FIGHT_PROP_DEFENSE_PERCENT: 'DEF%', FIGHT_PROP_CHARGE_EFFICIENCY: 'Energy Recharge', FIGHT_PROP_ELEMENT_MASTERY: 'Elemental Mastery', FIGHT_PROP_PHYSICAL_ADD_HURT: 'Physical DMG' };
  /* السلاح: التأثير، الستات الثانوي، وموارد الصعود */
  /* منحنيات نمو الأسلحة: قيمة الستات عند مستوى 90 = القيمة الأولى × المنحنى + زيادة آخر أسنشن */
  async function weaponCurve90() {
    let d; try { d = await getJSON('https://gi.yatta.moe/api/v2/static/weaponCurve', 24 * 7); } catch (e) { d = await getJSON('/static/weaponCurve', 24 * 7); }
    const L = d['90'] || d[90] || (Array.isArray(d) ? d[89] : null);
    if (!L) throw new Error('no curve'); const info = L.curveInfos || L.curveInfo || L;
    return type => { if (Array.isArray(info)) { const x = info.find(v => v.type === type || v.curveType === type); return x ? +(x.value ?? x.arith) : NaN; } const v = info[type]; return typeof v === 'object' ? +(v.value ?? v.arith) : +v; };
  }
  const PCT = p => !/ELEMENT_MASTERY|BASE_ATTACK/.test(p);
  const fmtStat = (p, v) => PCT(p) ? (Math.round(v * 1000) / 10).toFixed(1).replace(/\.0$/, '') + '%' : String(Math.round(v));
  async function weaponInfo(it) {
    const d = await getJSON(`/weapon/${it.id}`, 24);
    const aff = d.affix ? Object.values(d.affix)[0] : null;
    const up = aff && aff.upgrade ? (Array.isArray(aff.upgrade) ? aff.upgrade : Object.keys(aff.upgrade).sort().map(k => aff.upgrade[k])) : [];
    const props = (d.upgrade && d.upgrade.prop) || [];
    // الأرقام اللي تتغير مع الريفاين: اللي اللعبة ملونتها، وإذا ما فيه نقارن R1 مع R5
    const nums = t => (String(t || '').match(/\d+(?:\.\d+)?%?/g) || []);
    let blue = [...String(up[0] || '').matchAll(/<color=[^>]*>([^<]*)<\/color>/gi)].map(m => m[1].trim()).filter(v => /\d/.test(v));
    if (!blue.length && up.length > 1) { const a = nums(up[0]), z = nums(up[up.length - 1]); blue = a.filter((v, i) => z[i] !== undefined && z[i] !== v); }
    blue = [...new Set(blue)];
    let atk = '', subVal = '';
    try {
      const cur = await weaponCurve90(), promo2 = (d.upgrade && d.upgrade.promote) || [], last = (Array.isArray(promo2) ? promo2 : Object.values(promo2)).filter(Boolean).slice(-1)[0] || {};
      const base = props.find(p => p && p.propType === 'FIGHT_PROP_BASE_ATTACK'), s2 = props.find(p => p && p.propType && p.propType !== 'FIGHT_PROP_BASE_ATTACK');
      if (base) { const v = +base.initValue * cur(base.type) + (+((last.addProps || {}).FIGHT_PROP_BASE_ATTACK) || 0); if (isFinite(v) && v > 0) atk = String(Math.round(v)); }
      if (s2) { const v = +s2.initValue * cur(s2.type); if (isFinite(v) && v > 0) subVal = fmtStat(s2.propType, v); }
    } catch (e) {}
    const sub = props.find(p => p && p.propType && p.propType !== 'FIGHT_PROP_BASE_ATTACK');
    const m = {}; const promo = (d.upgrade && d.upgrade.promote) || [];
    (Array.isArray(promo) ? promo : Object.values(promo)).forEach(p => p && add(m, ids(p.costItems)));
    const rows = await Promise.all(Object.entries(m).map(async ([id, n]) => Object.assign({ id, n }, await itemMeta(id, d))));
    // ترتيب: مواد السلاح، بعدها مواد الأعداء، كل وحدة من الأقل ندرة
    rows.sort((a, b) => (a.id.startsWith('114') ? 0 : 1) - (b.id.startsWith('114') ? 0 : 1) || (+a.id) - (+b.id));
    // صورة السلاح الكبيرة (صورة البنر من الأمنيات) أوضح بكثير من أيقونة الحقيبة الصغيرة، وإذا ما لقيناها نرجع للأيقونة
    let img = null; const gi = String(it.icon || d.icon || '').replace(/^UI_EquipIcon_/, 'UI_Gacha_EquipIcon_');
    for (const u of [`${UI}/${gi}.png`, `${UI}/gacha/${gi}.png`]) { if (img || !/Gacha/.test(gi)) break; try { img = await getImage(u); } catch (e) {} }
    if (!img) img = await sourceImage(it);
    return { atk, subVal, blue, name: d.name || it.en, rarity: +d.rank || it.rarity, passive: aff ? aff.name || '' : '', text: clean(up[0] || ''), sub: sub ? (PROP[sub.propType] || sub.propType.replace('FIGHT_PROP_', '')) : '',
      img: img ? render(img, 'transparent', { size: Math.min(720, Math.max(256, img.width, img.height)) }) : '', mats: rows };
  }
  /* سيت الآرتيفاكت: بونص القطعتين والأربع */
  async function artifactInfo(it) {
    const d = await getJSON(`/reliquary/${it.id}`, 24);
    const af = d.affixList ? (Array.isArray(d.affixList) ? d.affixList : Object.keys(d.affixList).sort().map(k => d.affixList[k])) : [];
    // كل قطع السيت: الأولى (الوردة عادة) كبيرة، والباقي صغار
    const imgs = [];
    for (const p of PIECES) { try { const im = await getImage(iconUrl(it, p)); if (im) imgs.push(im); } catch (e) {} }
    if (!imgs.length) { const im = await sourceImage(it); if (im) imgs.push(im); }
    const img = imgs[0], pieces = imgs.slice(1).map(im => render(im, 'transparent'));
    return { pieces, name: d.name || it.en, rarity: Math.max(...(d.levelList || [it.rarity || 5])), p2: clean(af[0] || ''), p4: clean(af[1] || ''), one: af.length === 1, img: img ? render(img, 'transparent', { size: Math.min(512, Math.max(256, img.width)) }) : '' };
  }

  /* لو أيقونة الآرتيفاكت ما طلعت، نجرب قطعة التاج (سيتات القطعة الوحدة) */
  const altAttr = it => it.kind === 'artifact' ? ` onerror="this.onerror=null;this.src='${UI}/reliquary/UI_RelicIcon_${it.id}_3.png'"` : '';
  /* الترجمة العربية الجاهزة (data/tr-ar.json): w = أسلحة، a = آرتيفاكت، c = كونسات */
  /* السكنات: قائمة تنسحب من اللعبة كل أسبوع (data/costumes.json) فيها رابط صورة كل سكن */
  let cos = null;
  async function costumes(id) {
    if (!cos) { try { const r = await fetch('data/costumes.json', { cache: 'no-cache' }); cos = r.ok ? await r.json() : {}; } catch (e) { cos = {}; } }
    return ((cos[String(id)] || {}).items || []).filter(x => x.splash);
  }
  /* ---------- الدومينات: كتب التالنت ومواد الأسلحة لكل يوم ----------
     أرقام المواد ثابتة: كل منطقة فيها 3 عائلات بالترتيب (الاثنين، الثلاثاء، الأربعاء).
     الكتب: أول كتاب بكل منطقة، وكل عائلة 3 درجات (104319 تاج المعرفة فنتخطاه). الأسلحة: 114001 وكل عائلة 4 درجات */
  const BOOK_BASE = [104301, 104310, 104320, 104329, 104338, 104347, 104356, 104365];
  const requiredBy = (m, key) => {
    const by = (m && m.additions && m.additions.requiredBy) || {}, keys = key === 'weapon' ? ['weapon', 'weapons'] : ['avatar', 'avatars', 'character', 'characters'];
    for (const k of keys) { const v = by[k]; if (v) return (Array.isArray(v) ? v : Object.keys(v)).map(x => String(typeof x === 'object' ? x.id : x)); }
    return null;
  };
  /* أسماء عائلات مواد الأسلحة المختصرة (منطقة × يوم). منطقة جديدة ما هي هنا: ناخذ الكلمات المشتركة بين درجاتها */
  const WFAM = [['Decarabian', 'Boreal Wolf', 'Dandelion Gladiator'], ['Guyun', 'Mist Veiled Elixir', 'Aerosiderite'], ['Distant Sea', 'Narukami', 'Mask'],
    ['Forest Dew', 'Oasis Garden', 'Scorching Might'], ['Ancient Chord', 'Pure Sacred Dewdrop', 'Pristine Sea'], ['Sacrificial Heart', 'Sacred Lord', 'Night-Wind'],
    ['Artful Device', 'Long Night Flint', 'Far-North Scions'], ['Pale Star Army', 'Spiritual Nectar', 'Frost Emperor']];
  /* اسم العائلة المختصر: الكلمات المشتركة بين درجاتها (Dandelion Gladiator، Pristine Sea، Mask…) */
  function famName(names) {
    const n0 = names[0] || '';
    if (n0.includes(' of the ')) { const tail = n0.split(' of the ')[1]; if (names.every(n => n.includes(tail))) return tail; }
    const sets = names.map(n => new Set(n.replace(/'s\b/g, '').split(/\s+/)));
    const common = n0.split(/\s+/).filter(w => { const x = w.replace(/'s\b/g, ''); return sets.every(s => s.has(x)) && !/^(of|the|a|an|from)$/i.test(x); });
    return common.join(' ') || n0;
  }
  /* يرجّع أقسام اليوم: { title, region, regionEn, icon (dataURL), items: [{ it, name, rarity }] }.
     o.w3 = الأسلحة الثري ستار معها. onProg(نص) للحالة */
  async function domain(mode, day, o = {}, onProg = () => {}) {
    const W = mode === 'weapons', ar = await names(), out = [];
    const pool = W ? await weapons() : await characters(), byId = new Map(pool.map(x => [String(x.id), x]));
    let scan = null;   // احتياط: لو قاعدة البيانات ما فيها «مين يستخدمها» للكتب، نشيّك مواد كل شخصية
    for (let r = 0; r < 8; r++) {
      const first = W ? 114001 + 12 * r + 4 * day : BOOK_BASE[r] + 3 * day, top = first + (W ? 3 : 2);
      onProg(`جاري جلب ${REGION_AR[REGIONS[r]]}…`);
      let m; try { m = await getJSON(`/material/${first}`, 24); } catch (e) { continue; }   // المنطقة لسا ما نزلت
      if (!m || !m.name) continue;
      let ids = requiredBy(m, W ? 'weapon' : 'avatar');
      if (!ids && !W) {
        if (!scan) {
          scan = {}; let i = 0;
          const cs = pool.filter(c => !c.beta && !isTrav(c));
          await Promise.all(cs.map(async c => { try {
            const d = await avatarDetail(c.id), t = d.talent || {};
            Object.values(t).forEach(x => { const pr = x && x.promote; (pr ? (Array.isArray(pr) ? pr : Object.values(pr)) : []).forEach(p => p && ids_(p.costItems).forEach(([id]) => { (scan[id] = scan[id] || new Set()).add(String(c.id)); })); });
          } catch (e) {} onProg(`جاري فحص الشخصيات… ${++i}/${cs.length}`); }));
        }
        ids = [...(scan[String(first)] || [])];
      }
      let items = (ids || []).map(id => byId.get(id)).filter(x => x && !x.beta && !isTrav(x) && !/manekin/i.test(x.en));
      if (W && !o.w3) items = items.filter(x => (x.rarity || 0) >= 4);
      items = [...new Map(items.map(x => [x.id, x])).values()].sort((a, b) => (b.rarity || 0) - (a.rarity || 0) || a.en.localeCompare(b.en));
      if (!items.length) continue;
      let title = m.name.replace(/^Teachings of /, '');
      if (W) {
        title = (WFAM[r] || [])[day];
        if (!title) { const tiers = [m.name]; for (let k = 1; k < 4; k++) { try { tiers.push((await getJSON(`/material/${first + k}`, 24 * 7)).name); } catch (e) {} } title = famName(tiers); }
      }
      let icon = ''; try { const tm = await getJSON(`/material/${top}`, 24 * 7); icon = await itemImage(tm.icon || `UI_ItemIcon_${top}`); } catch (e) {}
      out.push({ title, region: REGION_AR[REGIONS[r]], regionEn: REGIONS[r], icon, items: items.map(it => ({ it, name: W ? it.en : ar[it.en] || it.en, rarity: it.rarity })) });
    }
    return out;
  }
  const ids_ = x => ids(x);
  /* الأحد: مواد عشوائية (نص كتب ونص مواد أسلحة، أعلى درجة) لحلقة الصورة */
  async function domainSunday(n = 16, onProg = () => {}) {
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const books = [], wps = [];
    for (let r = 0; r < 8; r++) for (let d = 0; d < 3; d++) { books.push(BOOK_BASE[r] + 3 * d + 2); wps.push(114001 + 12 * r + 4 * d + 3); }
    const pick = mix([...mix(books).slice(0, Math.ceil(n / 2) + 2), ...mix(wps).slice(0, Math.floor(n / 2) + 2)]), out = [];
    for (const id of pick) {
      if (out.length >= n) break;
      onProg(`جاري جلب المواد… ${out.length + 1}/${n}`);
      try { const m = await getJSON(`/material/${id}`, 24 * 7); const icon = await itemImage(m.icon || `UI_ItemIcon_${id}`); if (icon) out.push({ name: m.name, icon, rarity: +m.rank || 4 }); } catch (e) {}
    }
    return out;
  }
  /* أيقونة شخصية أو سلاح للدومينات: شفافة ومربعة 192 */
  async function domIcon(it) {
    const im = await sourceImage(it); if (!im) return '';
    return render(im, 'transparent', { size: 192 });
  }

  let trAr = null;
  async function tr() {
    if (trAr) return trAr;
    try { const r = await fetch('data/tr-ar.json', { cache: 'no-cache' }); trAr = r.ok ? await r.json() : {}; } catch (e) { trAr = {}; }
    return trAr;
  }
  return { domain, domainSunday, domIcon, trav, tr, costumes, altAttr, constellations, weaponInfo, artifactInfo, clean, materials, itemImage, list, search, names, normAr, sourceImage, render, splash, talents, talentImages, iconUrl, splashUrl,
    ELEMENT, REGIONS, REGION_AR, WTYPE_AR, set names_(v) { namesAr = v; } };
})();
