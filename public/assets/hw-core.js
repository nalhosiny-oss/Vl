// Personal homework: the same questions for everyone, values that depend on the student's university ID.
// Used by /homework (student page, in the browser) and by src/worker.js (answer key for the instructor).
// The answers themselves are computed only in src/hw-answers.js, never sent to students.

// ---- deterministic random numbers from (homework id, student id)
function hash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  return h1 >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];
const step = (r, lo, hi, d) => +(lo + d * Math.floor(r() * (Math.round((hi - lo) / d) + 1))).toFixed(6);

export function cleanId(id) { return String(id || "").replace(/[^0-9]/g, ""); }
export function validId(id) { return /^\d{6,12}$/.test(cleanId(id)); }

// ---- homework definitions: values for each question
export const HW = {
  "laser-4": {
    course: "laser", chapter: 4,
    title: "واجب الفصل الرابع: مكونات الليزر",
    values(id) {
      const r = rng(hash("laser-4|" + cleanId(id)));
      return {
        q1: { L: step(r, 20, 90, 1), lam: pick(r, [632.8, 543.5, 1152.3]), bw: pick(r, [1.2, 1.4, 1.5, 1.7, 2.0]) },      // cm, nm, GHz
        q2: { R1: step(r, 50, 400, 25), R2: step(r, 50, 400, 25), L: step(r, 20, 300, 5) },                             // cm
        q3: { lam: pick(r, [532, 632.8, 1064]), w0: step(r, 0.2, 1.0, 0.05), z: step(r, 1, 10, 0.5) },                   // nm, mm, m
        q4: { lam: pick(r, [488, 532, 632.8, 694.3, 1064]), df: pick(r, [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500]) },  // nm, MHz
      };
    },
    // question texts (Arabic) and the lab tab each question belongs to
    questions: [
      { tab: "t2", title: "الأنماط الطولية", text: (v) =>
        `ليزر هيليوم–نيون طول مرنانه L = ${v.q1.L} cm، ويعمل عند الطول الموجي λ = ${v.q1.lam} nm، وعرض منحنى الكسب له Δν<sub>g</sub> = ${v.q1.bw} GHz. احسب:` +
        `<ol class="ab"><li>(أ) المسافة الترددية Δν بين نمطين طوليين متجاورين.</li><li>(ب) عدد الأنماط الطولية N التي تقع تحت منحنى الكسب.</li><li>(ج) رقم النمط n عند هذا الطول الموجي.</li></ol>` },
      { tab: "t3", title: "استقرارية المرنان", text: (v) =>
        `مرنان ليزر من مرآتين مقعرتين، نصف قطر تكوّر الأولى R<sub>1</sub> = ${v.q2.R1} cm والثانية R<sub>2</sub> = ${v.q2.R2} cm، والمسافة بينهما L = ${v.q2.L} cm.` +
        `<ol class="ab"><li>(أ) احسب g<sub>1</sub> و g<sub>2</sub> وحاصل ضربهما g<sub>1</sub>g<sub>2</sub>.</li><li>(ب) هل المرنان مستقر؟ علّل إجابتك بشرط الاستقرار.</li></ol>` },
      { tab: "t5", title: "الحزمة الغاوسية", text: (v) =>
        `حزمة ليزر غاوسية طولها الموجي λ = ${v.q3.lam} nm ونصف قطر خصرها w<sub>0</sub> = ${v.q3.w0} mm. احسب:` +
        `<ol class="ab"><li>(أ) مدى رايلي z<sub>R</sub>.</li><li>(ب) نصف زاوية التباعد θ في المجال البعيد.</li><li>(ج) نصف قطر الحزمة w(z) على بُعد z = ${v.q3.z} m من الخصر.</li></ol>` },
      { tab: "t7", title: "عامل النوعية", text: (v) =>
        `نمط ليزر طوله الموجي λ = ${v.q4.lam} nm وعرض نطاقه الترددي Δf = ${v.q4.df} MHz. احسب:` +
        `<ol class="ab"><li>(أ) تردد النمط f.</li><li>(ب) عامل النوعية Q.</li><li>(ج) زمن الترابط τ.</li></ol>` },
    ],
  },
};
