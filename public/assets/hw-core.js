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

// 1.5e9 → "1.5×10<sup>9</sup>", 1e6 → "10<sup>6</sup>"
export function ex(x) {
  const e = Math.floor(Math.log10(Math.abs(x))), m = +(x / Math.pow(10, e)).toPrecision(3);
  return (m === 1 ? "" : m + "×") + "10<sup>" + String(e).replace("-", "−") + "</sup>";
}
export function cleanId(id) { return String(id || "").replace(/[^0-9]/g, ""); }
export function validId(id) { return /^\d{6,12}$/.test(cleanId(id)); }

// ---- homework definitions: values for each question
export const HW = {
  "laser-1": {
    course: "laser", chapter: 1, title: "واجب الفصل الأول: الضوء ومقاييس التداخل",
    values(id) {
      const r = rng(hash("laser-1|" + cleanId(id)));
      return {
        q1: { lam: pick(r, [405, 488, 532, 632.8, 694.3, 1064, 1550]) },                                   // nm
        q2: { v: step(r, 1, 9, 0.5), dp: pick(r, [1, 2, 5, 10]) },                                         // ×10⁶ m/s, %
        q3: { n: step(r, 1.40, 1.80, 0.02) },
        q4: { lam: pick(r, [532, 632.8, 1064]), d: step(r, 5, 100, 0.5) },                                 // nm, µm
      };
    },
    questions: [
      { tab: "t1", title: "الفوتون", text: (v) => `فوتون طوله الموجي λ = ${v.q1.lam} nm. احسب:<ol class="ab"><li>(أ) تردده f.</li><li>(ب) طاقته E بالجول وبالإلكترون فولت.</li><li>(ج) زخمه p.</li></ol>` },
      { tab: "t2", title: "طول موجة دي برولي واللايقينية", text: (v) => `إلكترون (m = 9.11×10<sup>−31</sup> kg) يتحرك بسرعة v = ${v.q2.v}×10<sup>6</sup> m/s.<ol class="ab"><li>(أ) احسب طول موجة دي برولي المصاحبة له.</li><li>(ب) إذا كانت اللايقينية في زخمه ${v.q2.dp}% من قيمة زخمه، فما أقل لايقينية ممكنة في موضعه Δx؟</li></ol>` },
      { tab: "t3", title: "زاوية بروستر والزاوية الحرجة", text: (v) => `لوح زجاجي معامل انكساره n = ${v.q3.n}.<ol class="ab"><li>(أ) احسب زاوية بروستر لضوء ساقط من الهواء على الزجاج.</li><li>(ب) احسب زاوية بروستر لضوء ساقط من داخل الزجاج على سطحه مع الهواء.</li><li>(ج) احسب الزاوية الحرجة للانعكاس الكلي داخل الزجاج.</li></ol>` },
      { tab: "t4", title: "مقياس ميكلسون", text: (v) => `في مقياس تداخل ميكلسون يُستخدم ضوء طوله الموجي λ = ${v.q4.lam} nm.<ol class="ab"><li>(أ) كم هدبًا يمر أمام الراصد إذا تحركت المرآة المتحركة مسافة d = ${v.q4.d} µm؟</li><li>(ب) كم يجب أن تتحرك المرآة ليمر 1000 هدب؟</li></ol>` },
    ],
  },
  "laser-2": {
    course: "laser", chapter: 2, title: "واجب الفصل الثاني: خواص شعاع الليزر",
    values(id) {
      const r = rng(hash("laser-2|" + cleanId(id)));
      return {
        q1: { lam: pick(r, [532, 632.8, 1064, 1550]), df: pick(r, [1e3, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9, 1.5e9]) },   // nm, Hz
        q2: { lam: pick(r, [532, 632.8, 1064]), D: step(r, 1, 10, 0.5), z: pick(r, [100, 500, 1000, 5000, 10000]) }, // nm, mm, m
        q3: { F: step(r, 5, 50, 1), D: step(r, 0.5, 5, 0.1), lam: pick(r, [532, 1064, 10600]), P: step(r, 1, 100, 1) }, // cm, cm, nm, W
        q4: { P: step(r, 1, 10, 0.5), S: step(r, 0.5, 5, 0.1), O: pick(r, [1e-7, 2e-7, 5e-7, 1e-6, 2e-6, 5e-6]) },      // mW, mm², sr
      };
    },
    questions: [
      { tab: "t2", title: "الأحادية والترابط", text: (v) => `ليزر طوله الموجي λ = ${v.q1.lam} nm وعرض خطه الطيفي Δf = ${ex(v.q1.df)} Hz. احسب:<ol class="ab"><li>(أ) معامل الأحادية M = Δf/f<sub>0</sub>.</li><li>(ب) زمن الترابط Δt.</li><li>(ج) طول الترابط L<sub>c</sub>.</li></ol>` },
      { tab: "t3", title: "الاتجاهية", text: (v) => `شعاع ليزر طوله الموجي λ = ${v.q2.lam} nm وقطر فتحة خروجه D = ${v.q2.D} mm. باعتبار المعامل β = 1.22، احسب:<ol class="ab"><li>(أ) زاوية التباعد θ<sub>d</sub> = βλ/D.</li><li>(ب) قطر بقعة الشعاع على بعد z = ${v.q2.z} m.</li></ol>` },
      { tab: "t5", title: "القابلية للتجميع", text: (v) => `عدسة بعدها البؤري F = ${v.q3.F} cm تجمّع شعاع ليزر قطره D = ${v.q3.D} cm وطوله الموجي λ = ${v.q3.lam} nm وقدرته P = ${v.q3.P} W. احسب:<ol class="ab"><li>(أ) قطر البقعة في البؤرة d = (F/D)λ.</li><li>(ب) شدة الإشعاع في البؤرة.</li></ol>` },
      { tab: "t4", title: "السطوع", text: (v) => `ليزر قدرته P = ${v.q4.P} mW ومساحة مقطع شعاعه S = ${v.q4.S} mm² والزاوية المجسمة لانتشاره Ω = ${ex(v.q4.O)} sr. احسب سطوعه B بوحدة W/(m²·sr).` },
    ],
  },
  "laser-3": {
    course: "laser", chapter: 3, title: "واجب الفصل الثالث: مستويات الطاقة والانتقالات",
    values(id) {
      const r = rng(hash("laser-3|" + cleanId(id)));
      return {
        q1: { E: step(r, 1.17, 3.10, 0.01) },                                                             // eV
        q2: { E: step(r, 0.5, 3, 0.1), T: pick(r, [300, 1000, 3000, 6000]) },                           // eV, K
        q3: { lam: pick(r, [500, 632.8, 1064, 10600]), T: pick(r, [300, 1000, 3000, 6000]) },             // nm, K
        q4: { T: step(r, 1000, 10000, 100) },                                                             // K
      };
    },
    questions: [
      { tab: "t1", title: "الفوتون والانتقالات", text: (v) => `ينتقل إلكترون بين مستويين فرق الطاقة بينهما ΔE = ${v.q1.E} eV. احسب تردد الفوتون المنبعث وطوله الموجي، وحدد منطقته في الطيف.` },
      { tab: "t2", title: "توزيع بولتزمان", text: (v) => `مستويان للطاقة الفرق بينهما ΔE = ${v.q2.E} eV في حالة اتزان حراري عند T = ${v.q2.T} K. احسب النسبة N<sub>2</sub>/N<sub>1</sub> بين إسكان المستوى الأعلى والأدنى، وعلّق على إمكانية حدوث انعكاس سكاني بالتسخين.` },
      { tab: "t5", title: "الانبعاث التلقائي مقابل المستحث", text: (v) => `احسب النسبة بين معدل الانبعاث التلقائي ومعدل الانبعاث المستحث R = e<sup>hν/kT</sup> − 1 لإشعاع طوله الموجي λ = ${v.q3.lam} nm في مصدر حراري درجة حرارته T = ${v.q3.T} K. أيهما يغلب؟` },
      { tab: "t4", title: "إشعاع الجسم الأسود", text: (v) => `جسم أسود درجة حرارته T = ${v.q4.T} K. احسب:<ol class="ab"><li>(أ) الطول الموجي الذي تكون عنده الشدة عظمى (قانون فين).</li><li>(ب) القدرة الكلية المنبعثة من وحدة المساحة (قانون ستيفان–بولتزمان).</li></ol>` },
    ],
  },
  "laser-5": {
    course: "laser", chapter: 5, title: "واجب الفصل الخامس: توليد الليزر",
    values(id) {
      const r = rng(hash("laser-5|" + cleanId(id)));
      return {
        q1: { g: step(r, 0.01, 0.2, 0.01), z: step(r, 5, 50, 1), I0: step(r, 1, 10, 0.5) },               // cm⁻¹, cm, mW/cm²
        q2: { R1: pick(r, [0.99, 0.995, 0.999]), R2: step(r, 0.80, 0.98, 0.01), L: step(r, 10, 50, 1), g: step(r, 0.002, 0.02, 0.001) }, // cm, cm⁻¹
        q3: { g: step(r, 0.01, 0.5, 0.01), s: pick(r, [2.8e-19, 6.5e-20, 3e-18, 1e-16, 3e-13]) },        // cm⁻¹, cm²
        q4: { W: step(r, 0.5, 5, 0.1) },                                                                  // Wτ
      };
    },
    questions: [
      { tab: "t2", title: "الكسب", text: (v) => `وسط فعّال معامل كسبه g = ${v.q1.g} cm<sup>−1</sup> وطوله z = ${v.q1.z} cm، تدخله حزمة شدتها I<sub>0</sub> = ${v.q1.I0} mW/cm². احسب شدة الحزمة عند خروجها ونسبة التضخيم I/I<sub>0</sub>.` },
      { tab: "t4", title: "الكسب الكلي والعتبة", text: (v) => `مرنان ليزر طوله L = ${v.q2.L} cm، انعكاسية مرآتيه R<sub>1</sub> = ${v.q2.R1} و R<sub>2</sub> = ${v.q2.R2}، ومعامل كسب الوسط g = ${v.q2.g} cm<sup>−1</sup>.<ol class="ab"><li>(أ) احسب الكسب في دورة كاملة G = R<sub>1</sub>R<sub>2</sub>e<sup>2gL</sup>.</li><li>(ب) احسب معامل كسب العتبة g<sub>th</sub>.</li><li>(ج) هل يعمل هذا الليزر؟ علّل.</li></ol>` },
      { tab: "t3", title: "الانعكاس السكاني", text: (v) => `وسط فعّال معامل كسبه g = ${v.q3.g} cm<sup>−1</sup> والمقطع العرضي للانبعاث المستحث فيه σ = ${ex(v.q3.s)} cm². احسب كثافة الانعكاس السكاني ΔN اللازمة.` },
      { tab: "t1", title: "الليزر ثلاثي ورباعي المستويات", text: (v) => `معدل الضخ مضروبًا في زمن حياة المستوى الأعلى Wτ = ${v.q4.W}. احسب النسبة ΔN/N في:<ol class="ab"><li>(أ) ليزر ثلاثي المستويات.</li><li>(ب) ليزر رباعي المستويات.</li><li>(ج) قارن بينهما وفسّر الفرق.</li></ol>` },
    ],
  },
  "laser-6": {
    course: "laser", chapter: 6, title: "واجب الفصل السادس: سلوكيات الليزر اللحظية",
    values(id) {
      const r = rng(hash("laser-6|" + cleanId(id)));
      return {
        q1: { L: step(r, 10, 200, 5), bw: pick(r, [1.5, 5, 30, 100, 300]) },                             // cm, GHz
        q2: { r: step(r, 1.2, 5, 0.1), tc: step(r, 1, 20, 1), t2: pick(r, [50, 100, 230, 500, 1000]) },  // ns, µs
        q3: { n0: step(r, 1.5, 5, 0.1) },
        q4: { lam: pick(r, [632.8, 488, 514.5, 10600]), T: step(r, 300, 1000, 50), M: pick(r, [20, 40, 44]), tau: step(r, 5, 100, 5) }, // nm, K, amu, ns
      };
    },
    questions: [
      { tab: "t5", title: "تثبيت الأنماط", text: (v) => `ليزر طول مرنانه L = ${v.q1.L} cm وعرض منحنى كسبه ${v.q1.bw} GHz يعمل بتثبيت الأنماط. احسب:<ol class="ab"><li>(أ) زمن الدورة T = 2L/c (الفترة بين النبضات).</li><li>(ب) عدد الأنماط المثبّتة N.</li><li>(ج) عرض النبضة التقريبي τ<sub>p</sub> = T/N.</li></ol>` },
      { tab: "t2", title: "ذبذبة الاسترخاء", text: (v) => `ليزر يُضخ بنسبة r = ${v.q2.r} من العتبة، وعمر الفوتون في مرنانه τ<sub>c</sub> = ${v.q2.tc} ns وعمر المستوى الأعلى τ<sub>2</sub> = ${v.q2.t2} µs. احسب تردد ذبذبة الاسترخاء f<sub>R</sub> = (1/2π)√[(r − 1)/(τ<sub>c</sub>τ<sub>2</sub>)] وزمنها الدوري.` },
      { tab: "t4", title: "ضبط عامل النوعية", text: (v) => `في ليزر يعمل بضبط عامل النوعية، كان الانعكاس السكاني الابتدائي n<sub>0</sub> = ${v.q3.n0} ضعف انعكاس العتبة. احسب:<ol class="ab"><li>(أ) قدرة الذروة النسبية n<sub>0</sub> − 1 − ln n<sub>0</sub>.</li><li>(ب) جزء الطاقة المستخرجة η، حيث (1 − η) = e<sup>−n<sub>0</sub>η</sup>.</li></ol>` },
      { tab: "t7", title: "توسّع الخط الطيفي", text: (v) => `ذرات كتلتها ${v.q4.M} amu تبعث عند λ = ${v.q4.lam} nm في وسط درجة حرارته T = ${v.q4.T} K، وزمن حياة المستوى الأعلى τ = ${v.q4.tau} ns. احسب:<ol class="ab"><li>(أ) العرض الطبيعي للخط Δν<sub>N</sub> = 1/(2πτ).</li><li>(ب) عرض دوبلر Δν<sub>D</sub> = (2ν<sub>0</sub>/c)√(2kT ln2/M).</li><li>(ج) أيهما يغلب؟</li></ol>` },
    ],
  },
  "laser-7": {
    course: "laser", chapter: 7, title: "واجب الفصل السابع: أنظمة الليزر الشائعة",
    values(id) {
      const r = rng(hash("laser-7|" + cleanId(id)));
      return {
        q1: { Eg: step(r, 0.75, 3.40, 0.01) },                                                            // eV
        q2: { lam: pick(r, [780, 808, 850, 980, 1310, 1550]), L: step(r, 200, 800, 50), n: pick(r, [3.5, 3.6]) }, // nm, µm
        q3: { E: pick(r, [50, 100, 250, 500, 1000, 2000]), lu: step(r, 2, 6, 0.5), K: step(r, 0.5, 2.5, 0.1) },  // MeV, cm
        q4: { lp: pick(r, [808, 880, 532]), ll: pick(r, [1064, 946, 1319]), Pp: step(r, 5, 50, 1) },     // nm, nm, W
      };
    },
    questions: [
      { tab: "t4", title: "ليزر أشباه الموصلات", text: (v) => `شبه موصل فجوة طاقته E<sub>g</sub> = ${v.q1.Eg} eV. احسب الطول الموجي لليزر المصنوع منه، وحدد منطقته في الطيف.` },
      { tab: "t4", title: "أنماط الليزر الثنائي", text: (v) => `ليزر ثنائي يعمل عند λ = ${v.q2.lam} nm، طول مرنانه L = ${v.q2.L} µm ومعامل انكسار مادته n = ${v.q2.n}. احسب المسافة الطولية بين نمطين متجاورين Δλ = λ²/(2nL) والمسافة الترددية Δν = c/(2nL).` },
      { tab: "t5", title: "ليزر الإلكترون الحر", text: (v) => `ليزر إلكترون حر طاقة إلكتروناته E = ${v.q3.E} MeV، ودورة مغناطيس التموّج λ<sub>u</sub> = ${v.q3.lu} cm، ومعامله K = ${v.q3.K}. احسب γ = E/(0.511 MeV) ثم الطول الموجي المنبعث λ = (λ<sub>u</sub>/2γ²)(1 + K²/2).` },
      { tab: "t3", title: "ليزرات الحالة الصلبة", text: (v) => `ليزر حالة صلبة يُضخ بطول موجي λ<sub>p</sub> = ${v.q4.lp} nm ويبعث عند λ<sub>l</sub> = ${v.q4.ll} nm، وقدرة الضخ الممتصة ${v.q4.Pp} W. احسب:<ol class="ab"><li>(أ) الكفاءة الكمية η<sub>q</sub> = λ<sub>p</sub>/λ<sub>l</sub>.</li><li>(ب) أقصى قدرة خرج ممكنة نظريًا.</li><li>(ج) الحرارة المتولدة على الأقل في البلورة.</li></ol>` },
    ],
  },
  "laser-8": {
    course: "laser", chapter: 8, title: "واجب الفصل الثامن: تطبيقات الليزر",
    values(id) {
      const r = rng(hash("laser-8|" + cleanId(id)));
      return {
        q1: { t: step(r, 1, 100, 0.5), tp: pick(r, [1, 2, 5, 10, 20]) },                                   // µs, ns
        q2: { n1: step(r, 1.46, 1.50, 0.005), d: pick(r, [0.005, 0.008, 0.01, 0.015, 0.02]) },
        q3: { s: step(r, 10, 50, 1), W: step(r, 1, 100, 1) },                                              // cm, arcsec/s
        q4: { P: step(r, 100, 3000, 100), d: step(r, 50, 300, 10) },                                       // W, µm
      };
    },
    questions: [
      { tab: "t1", title: "تحديد المدى", text: (v) => `أُرسلت نبضة ليزر نحو هدف فعادت بعد t = ${v.q1.t} µs.<ol class="ab"><li>(أ) احسب بعد الهدف.</li><li>(ب) إذا كان عرض النبضة ${v.q1.tp} ns، فما أفضل دقة ممكنة في تحديد المسافة؟</li></ol>` },
      { tab: "t5", title: "الألياف البصرية", text: (v) => `ليف بصري معامل انكسار قلبه n<sub>1</sub> = ${v.q2.n1} وغلافه n<sub>2</sub> = ${(v.q2.n1 - v.q2.d).toFixed(3)}. احسب:<ol class="ab"><li>(أ) الزاوية الحرجة عند سطح القلب مع الغلاف.</li><li>(ب) الفتحة العددية NA.</li><li>(ج) زاوية القبول القصوى في الهواء.</li></ol>` },
      { tab: "t2", title: "الجيروسكوب الحلقي", text: (v) => `جيروسكوب ليزري حلقي مربع طول ضلعه ${v.q3.s} cm يعمل بليزر هيليوم–نيون (λ = 632.8 nm)، ويدور بسرعة زاوية Ω = ${v.q3.W} ثانية قوسية لكل ثانية. احسب فرق التردد Δf = 4AΩ/(λP) بين الشعاعين.` },
      { tab: "t3", title: "القطع بالليزر", text: (v) => `ليزر قدرته P = ${v.q4.P} W يُبأر على بقعة قطرها d = ${v.q4.d} µm. احسب شدة الإشعاع على البقعة بوحدتي W/m² و W/cm²، وبيّن هل تكفي للقطع (أكثر من 10<sup>10</sup> W/m²) أم للحام والتسخين (10<sup>8</sup>–10<sup>10</sup> W/m²).` },
    ],
  },
  "laser-9": {
    course: "laser", chapter: 9, title: "واجب الفصل التاسع: السلامة من الليزر",
    values(id) {
      const r = rng(hash("laser-9|" + cleanId(id)));
      return {
        q1: { P: pick(r, [0.2, 0.5, 0.9, 3, 5, 20, 100, 400, 1000, 5000]) },                               // mW
        q2: { P: step(r, 0.5, 5, 0.5), dp: step(r, 2, 7, 0.5), ds: step(r, 10, 30, 1) },                  // mW, mm, µm
        q3: { H: pick(r, [1e3, 5e3, 1e4, 5e4, 1e5, 1e6]), M: pick(r, [10, 25.4, 50, 100]) },             // W/m²
        q4: { P: step(r, 5, 500, 5), phi: step(r, 0.5, 3, 0.1), a: step(r, 1, 5, 0.5), M: 25.4 },          // mW, mrad, mm, W/m²
      };
    },
    questions: [
      { tab: "t2", title: "تصنيف الليزر", text: (v) => `ليزر مرئي مستمر قدرته ${v.q1.P} mW. إلى أي فئة سلامة ينتمي (1، 2، 3R، 3B، 4)؟ وما الاحتياطات اللازمة له؟` },
      { tab: "t1", title: "تركيز العين", text: (v) => `شعاع ليزر قدرته ${v.q2.P} mW يدخل بؤبؤ عين قطره ${v.q2.dp} mm فتركّزه العين على بقعة قطرها ${v.q2.ds} µm على الشبكية. احسب الشدة عند القرنية، والشدة على الشبكية، ومعامل التضخيم بينهما.` },
      { tab: "t4", title: "النظارات الواقية", text: (v) => `شدة الإشعاع المتوقعة على العين H = ${ex(v.q3.H)} W/m²، والحد الأقصى المسموح به MPE = ${v.q3.M} W/m². احسب الكثافة البصرية OD المطلوبة للنظارة الواقية، وأقل قيمة صحيحة تختارها.` },
      { tab: "t3", title: "مسافة الخطر", text: (v) => `ليزر مستمر قدرته P = ${v.q4.P} mW، قطر شعاعه عند الخروج a = ${v.q4.a} mm وزاوية تباعده φ = ${v.q4.phi} mrad. إذا كان MPE = ${v.q4.M} W/m²، فاحسب مسافة الخطر البصري الاسمية NOHD = [√(4P/πMPE) − a]/φ.` },
    ],
  },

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
