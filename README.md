# صانع بنرات قنشن

موقع ثابت (HTML + CSS + JavaScript) بدون أي سيرفر أو مكتبات. تفتحه بالمتصفح أو ترفعه على Netlify كما هو.

## هيكل الملفات

```
index.html              الصفحة، وفيها ترتيب تحميل كل الملفات
css/app.css             شكل الموقع (الجوال والكمبيوتر)
js/core/                الأساس
  registry.js           السجل العام BM اللي كل ملف يسجّل نفسه فيه
  utils.js              أدوات عامة + تحميل الصور
  elements.js           العناصر وألوانها ورموزها
  fonts.js              الخطوط المتاحة للبنر
  api.js                أدوات الرسم (نصوص، صور مع تكبير وتحريك، خلفية، تأثيرات، علامة مائية)
  removebg.js           إزالة الخلفية من أطراف الصورة
  library.js            مكتبة الصور الجاهزة وإعدادات المستودع
js/admin/               صفحة إدارة المكتبة (admin.html)
js/effects/             التأثيرات (كل تأثير ملف)
js/templates/           القوالب (كل قالب ملف)
  layout-cards.js       ترتيب الأقسام المشترك بين "كلاسيكي" و"زجاجي"
js/app/                 التطبيق نفسه
  state.js              شكل بيانات البنر، والحفظ، والتحويل من النسخ القديمة
  editor.js             الفورم والتبويبات
  canvas-edit.js        الضغط والسحب والتكبير على المعاينة
  export.js             التصدير (JPG / PNG / WebP / JSON)
  main.js               التشغيل والرسم
```

## إضافة تأثير جديد

1. سوِّ ملف في `js/effects/`، مثلاً `snow.js`:

```js
BM.addEffect({
  id: 'snow', name: 'ثلج', layer: 'front',   // front = فوق الأقسام، back = ورا الأقسام
  order: 4, seed: 5,
  colorable: true,                            // يظهر اختيار اللون في الفورم
  defaults: { on: false, amt: .5, auto: true, color: '#ffffff' },
  autoColor: t => t.light,                    // اللون التلقائي حسب العنصر
  draw(A, { amt, color, rand }) {
    const c = A.c;
    for (let i = 0; i < 40 * amt; i++) {
      c.fillStyle = color; c.globalAlpha = rand();
      c.beginPath(); c.arc(rand() * A.W, rand() * A.H, 2 + rand() * 4, 0, 7); c.fill();
    }
  }
});
```

2. أضف سطر في `index.html` تحت تعليق التأثيرات:
`<script src="js/effects/snow.js"></script>`

يظهر التأثير تلقائياً في تبويب "التصميم".

## إضافة قالب جديد

القالب ملف في `js/templates/` فيه دالة `draw(A)` ترسم البنر كامل. أسهل طريقة إنك تنسخ `glass.js` وتغيّر شكل `panel` و`pill` والألوان. ولو تبي ترتيب أقسام مختلف كلياً، سوِّ تخطيط جديد بنفس فكرة `layout-cards.js`.

```js
BM.addTemplate({ id: 'mine', name: 'قالبي', desc: 'وصف قصير', draw(A) { /* ... */ } });
```

ترتيب الرسم المقترح داخل القالب:
`A.background()` ثم `A.effects('back')` ثم صورة الشخصية والأقسام، ثم `A.effects('front')` ثم الفوتر. العلامة المائية تنضاف تلقائياً بعد القالب.

أي صورة ترسمها بـ `A.img('المسار', {x, y, w, h, ...})` تصير خانة تنضغط في المعاينة، وتقبل الرفع والتحريك والتكبير تلقائياً.

## إضافة خط

في `js/core/fonts.js`، وأضف رابط الخط من Google Fonts في `index.html`:

```js
BM.addFont({ id: 'tajawal', name: 'Tajawal', maxW: 800, body: 'Tajawal, sans-serif', title: 'Tajawal, sans-serif', load: ['700 20px Tajawal'] });
```

## إضافة حقل جديد للبيانات

1. أضف القيمة الافتراضية في `BM.blank()` داخل `js/app/state.js`.
2. أضف الحقل في الفورم داخل `js/app/editor.js`.
3. استخدمه في القالب: `A.b.اسم_الحقل`.

البنرات القديمة تكمل نفسها بالقيم الافتراضية تلقائياً من `BM.migrate`، فما تخرب.

## النشر

الموقع ينشر نفسه على GitHub Pages تلقائياً مع كل تعديل في المستودع، عن طريق `.github/workflows/pages.yml`.

## مكتبة الصور

- الصور في `assets/` وقائمتها في `assets/library.json`.
- الأدمنز يضيفون ويحذفون من `admin.html` باستخدام مفتاح GitHub (Fine-grained token) خاص بهذا المستودع، بصلاحية Contents: Read and write، وActions: Read عشان تظهر حالة النشر.
- إعدادات المستودع في `js/core/library.js` داخل `BM.config`.

## البنرات المشتركة والسجل

- أول ما يدخل الشخص يكتب اسمه (`gi-user` في المتصفح). الاسم للتعريف بس، مو حماية.
- الحفظ للكل يحتاج مفتاح GitHub (نفس مفتاح صفحة الإدارة). بدون مفتاح: تصفح وتعديل محلي وتحميل صور.
- كل بنر: `banners/<id>.json` وصورة مصغرة في `banners/thumbs/`، والقائمة في `banners/index.json`.
- السجل في `banners/log.json` (آخر 500 حركة)، وكل حفظ له commit باسم الشخص في GitHub.
- الآرتيفاكت: حتى 3 خيارات في `art.opts`، كل خيار طقم كامل (`type: "4"`) أو طقمين (`type: "22"`).
- الحذف ينقل البنر لسلة المحذوفات (`trash` في `banners/index.json`)، ومنها يرجع أو ينحذف نهائياً بعد كتابة اسمه.
- لو شخصين عدّلوا نفس البنر، الموقع ينبّه قبل ما يكتب واحد فوق الثاني.
- الكود في `js/app/sync.js` و`js/app/home.js` و`js/core/github.js`.
