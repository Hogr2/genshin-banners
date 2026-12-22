/* ملء الشاشة: في الجوال يتفعل مع أول ضغطة (المتصفحات ما تسمح فيه بدون ضغطة)،
   وفيه زر فوق للتبديل. ولو انضاف الموقع للشاشة الرئيسية، يفتح كتطبيق بدون شريط المتصفح */
(() => {
  const d = document, btn = d.getElementById('btnFull');
  const can = !!(d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen);
  const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const isFull = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const enter = () => { const el = d.documentElement; const p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); };
  const exit = () => { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => {}); };

  // نعلّم الصفحة لما تكون ملء الشاشة عشان نضيف مسافة تحت شريط الساعة
  const mark = () => d.documentElement.classList.toggle('fs', isFull() || standalone);
  mark(); d.addEventListener('fullscreenchange', mark); d.addEventListener('webkitfullscreenchange', mark);

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!can || standalone) return;

  btn.hidden = false;
  btn.addEventListener('click', () => { isFull() ? exit() : enter(); });

  // أول ضغطة في الجوال تفتح ملء الشاشة، مرة وحدة بكل جلسة (لو طلع منها الشخص ما نرجعه غصب)
  if (matchMedia('(pointer: coarse)').matches) {
    let done = false; try { done = sessionStorage.getItem('gi-fs') === '1'; } catch (e) {}
    if (!done) d.addEventListener('click', function once() {
      d.removeEventListener('click', once, true);
      try { sessionStorage.setItem('gi-fs', '1'); } catch (e) {}
      if (!isFull()) enter();
    }, true);
  }
})();
