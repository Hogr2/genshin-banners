/* مشفّر WebP (من @jsquash/webp 1.5.0، رخصة Apache-2.0). نسخة مختصرة بدون كشف SIMD:
   تنحمّل بس لما المتصفح ما يقدر يحوّل لـ WebP بنفسه (مثل سفاري في الآيفون) */
import { defaultOptions } from './meta.js';
import { initEmscriptenModule } from './utils.js';
let mod;
export default async function encode(data, options = {}) {
  if (!mod) mod = import('./codec/enc/webp_enc.js').then(m => initEmscriptenModule(m.default));
  const module = await mod;
  const r = module.encode(data.data, data.width, data.height, { ...defaultOptions, ...options });
  if (!r) throw new Error('Encoding error.');
  return r.buffer;
}
