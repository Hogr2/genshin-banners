/* السجل العام: كل ملف يسجّل نفسه هنا (قوالب، تأثيرات، عناصر، خطوط) */
window.BM = {
  W: 1080, H: 1350,
  templates: {}, effects: {}, elements: {}, fonts: {}, layouts: {},
  addTemplate(t) { this.templates[t.id] = t; },
  addEffect(e) { this.effects[e.id] = e; },
  addElement(id, e) { this.elements[id] = e; },
  addFont(f) { this.fonts[f.id] = f; }
};
