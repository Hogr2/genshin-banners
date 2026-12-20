/* الخطوط. body للنصوص، title للاسم الإنجليزي. maxW = أثقل وزن متوفر.
   Tinos نسخة مطابقة لـ Times New Roman وتشتغل على كل الأجهزة، والعربي بخط نسخ */
BM.addFont({ id: 'times', name: 'Times New Roman', maxW: 700,
  body: 'Tinos, "Times New Roman", "Noto Naskh Arabic", serif',
  title: 'Tinos, "Times New Roman", "Noto Naskh Arabic", serif',
  load: ['700 20px Tinos', '400 20px Tinos', '700 20px "Noto Naskh Arabic"', '400 20px "Noto Naskh Arabic"'] });
BM.addFont({ id: 'amiri', name: 'Amiri (نسخ كلاسيكي)', maxW: 700,
  body: 'Amiri, serif', title: 'Amiri, serif',
  load: ['700 20px Amiri', '400 20px Amiri'] });
BM.addFont({ id: 'cairo', name: 'Cairo (حديث)', maxW: 900,
  body: 'Cairo, sans-serif', title: 'Cairo, sans-serif',
  load: ['900 20px Cairo', '700 20px Cairo'] });
