// Answer key of the personal homework (instructor only, never sent to students).
// Conventions follow the chapter's lab (assets/laser/sim/ch4.html): c = 3×10⁸ m/s, N = floor(Δν_gain / Δν) (at least 1),
// stable resonator when 0 ≤ g₁g₂ ≤ 1, τ = 1/(2πΔf).
import { HW } from "../public/assets/hw-core.js";

const C = 3e8;
const sci = (x, d = 3) => {
  if (!isFinite(x)) return String(x);
  if (x === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e <= 3) return (+x.toFixed(Math.max(0, d - 1 - e))).toString();
  const m = x / Math.pow(10, e);
  return m.toFixed(d - 1) + "×10" + String(e).replace(/-/g, "⁻").replace(/\d/g, (k) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[k]);
};

const H = 6.626e-34, E0 = 1.602e-19, KB = 1.381e-23, KEV = 8.617e-5, SIGMA = 5.67e-8, WIEN = 2.898e-3, AMU = 1.661e-27;
const deg = (x) => (x * 180 / Math.PI).toFixed(2) + "°";
const region = (nm) => nm < 380 ? "فوق البنفسجية" : nm > 750 ? "تحت الحمراء" : "مرئي";

const ME = 9.109e-31, R2D = 180 / Math.PI;
const rad = (d) => d * Math.PI / 180;

const OPTICS = {
  "optics-1": (v) => {
    const lam = v.q1.lam * 1e-9, f = C / lam, E = H * f;
    const phi = v.q2.m[1], Eph = H * C / (v.q2.lam * 1e-9) / E0, K = Eph - phi, f0 = phi * E0 / H;
    const KV = E0 * v.q3.V, p = Math.sqrt(2 * ME * KV);
    const n = v.q4.n, t2 = Math.asin(Math.sin(rad(v.q4.t1)) / n);
    return {
      q1: [["f = c/λ", sci(f) + " Hz"], ["E = hf", sci(E) + " J = " + sci(E / E0) + " eV"], ["عدد الفوتونات = P/E", sci(1e-3 / E) + " فوتون/s"]],
      q2: [["E = hc/λ", sci(Eph) + " eV"], ["K_max = E − φ", K > 0 ? sci(K) + " eV ؛ V₀ = " + sci(K) + " V" : "لا تنبعث إلكترونات (E < φ)"], ["f₀ = φ/h", sci(f0) + " Hz ؛ λ₀ = " + (C / f0 * 1e9).toFixed(0) + " nm"]],
      q3: [["K = eV", sci(KV) + " J"], ["p = √(2mK)", sci(p) + " kg·m/s"], ["λ = h/p", sci(H / p * 1e9) + " nm"]],
      q4: [["θ₂ = sin⁻¹(sinθ₁/n)", deg(t2)], ["v = c/n", sci(C / n) + " m/s"], ["λ' = λ/n", (v.q4.lam / n).toFixed(1) + " nm (يتفق مع هيجنز: الضوء أبطأ في الوسط)"]],
    };
  },
  "optics-2": (v) => {
    const w = 2 * Math.PI * v.q1.f, x = v.q1.A * Math.sin(w * v.q1.t + rad(v.q1.al));
    const k = 2 * Math.PI / v.q2.lam, w2 = 2 * Math.PI * v.q2.f, dphi = k * v.q2.dx;
    const I1 = v.q3.P / (4 * Math.PI * v.q3.r1 ** 2), I2 = v.q3.P / (4 * Math.PI * v.q3.r2 ** 2);
    return {
      q1: [["ω = 2πf", sci(w) + " rad/s"], ["T = 1/f", sci(1 / v.q1.f) + " s"], ["x(t)", x.toFixed(3) + " cm"], ["v_max = Aω", sci(v.q1.A * w) + " cm/s"]],
      q2: [["v = fλ", sci(v.q2.f * v.q2.lam) + " m/s"], ["k = 2π/λ", sci(k) + " rad/m"], ["ω = 2πf", sci(w2) + " rad/s"], ["δ = 2πΔx/λ", sci(dphi) + " rad = " + (dphi * R2D).toFixed(1) + "°"]],
      q3: [["I₁ = P/(4πr₁²)", sci(I1) + " W/m²"], ["I₂", sci(I2) + " W/m²"], ["a₁/a₂ = r₂/r₁", sci(v.q3.r2 / v.q3.r1)]],
      q4: [["I = I₀e^(−βx)", sci(v.q4.I0 * Math.exp(-v.q4.b * v.q4.x)) + " W/m²"], ["x½ = ln2/β", sci(Math.LN2 / v.q4.b) + " cm"]],
    };
  },
  "optics-3": (v) => {
    const { a1, a2 } = v.q1, d = rad(v.q1.d), A = Math.sqrt(a1 * a1 + a2 * a2 + 2 * a1 * a2 * Math.cos(d)), th = Math.atan2(a2 * Math.sin(d), a1 + a2 * Math.cos(d));
    const f2 = v.q2.f1 + v.q2.df, lam = 2 * v.q3.L / v.q3.n;
    const dd = v.q4.d, shape = dd === 0 ? "خط مستقيم ميله +1 (y = x)" : dd === 180 ? "خط مستقيم ميله −1 (y = −x)" : dd === 90 ? "دائرة نصف قطرها a" : "قطع ناقص محوراه على الخطين y = ±x";
    return {
      q1: [["A = √(a₁² + a₂² + 2a₁a₂cosδ)", A.toFixed(3)], ["θ = tan⁻¹[a₂sinδ/(a₁ + a₂cosδ)]", (th * R2D).toFixed(1) + "°"], ["A² مقابل a₁² + a₂²", (A * A).toFixed(2) + " مقابل " + (a1 * a1 + a2 * a2).toFixed(2)]],
      q2: [["f_b = |f₂ − f₁|", v.q2.df + " Hz"], ["f = (f₁ + f₂)/2", ((v.q2.f1 + f2) / 2).toFixed(1) + " Hz"], ["T_b = 1/f_b", sci(1 / v.q2.df) + " s"]],
      q3: [["λ = 2L/n", sci(lam) + " m"], ["f = v/λ", sci(v.q3.v / lam) + " Hz"], ["المسافة بين عقدتين = λ/2", sci(lam / 2) + " m"], ["العقد / البطون", (v.q3.n + 1) + " / " + v.q3.n]],
      q4: [["الشكل", shape], ["المعادلة", "x² + y² − 2xy cos(" + dd + "°) = a² sin²(" + dd + "°)"]],
    };
  },
  "optics-4": (v) => {
    const lam = v.q1.lam * 1e-9, d = v.q1.d * 1e-3, D = v.q1.D, beta = lam * D / d, n = v.q1.n;
    const ref = []; for (let m = 0; m < 20; m++) { const l = 4 * v.q2.n * v.q2.t / (2 * m + 1); if (l >= 380 && l <= 750) ref.push(l.toFixed(0) + " nm (m = " + m + ")"); }
    const r = Math.sqrt(v.q3.n * v.q3.R * v.q3.lam * 1e-9);
    const dn = v.q4.N * v.q4.lam * 1e-9 / (v.q4.L * 1e-2);
    return {
      q1: [["β = λD/d", sci(beta * 1e3) + " mm"], ["y_n = nλD/d", sci(n * beta * 1e3) + " mm"], ["y = (n − ½)λD/d", sci((n - 0.5) * beta * 1e3) + " mm"]],
      q2: [["2nt = (m + ½)λ", ref.length ? ref.join(" ، ") : "لا يوجد طول موجي مرئي"]],
      q3: [["r_n = √(nRλ)", sci(r * 1e3) + " mm"], ["D_n = 2r_n", sci(2 * r * 1e3) + " mm"], ["مع الماء r = r_n/√1.33", sci(r / Math.sqrt(1.33) * 1e3) + " mm"]],
      q4: [["n − 1 = Nλ/L", sci(dn)], ["n", (1 + dn).toFixed(6)]],
    };
  },
  "optics-5": (v) => {
    const b = v.q1.b * 1e-3, lam = v.q1.lam * 1e-9, th = Math.asin(lam / b);
    const k = v.q2.k, miss = [1, 2, 3, 4].map((i) => i * k).join("، ");
    const dg = 1e-3 / v.q3.g, s = v.q3.n * v.q3.lam * 1e-9 / dg;
    const s1 = v.q4.lam / (2 * v.q4.d), s2 = 2 * s1;
    return {
      q1: [["sinθ = λ/b", deg(th)], ["W = 2fλ/b", sci(2 * v.q1.f * lam / b * 1e3) + " mm"]],
      q2: [["d/b", String(k)], ["الرتب المفقودة m = k(d/b)", miss], ["الهدب داخل الغلاف المركزي = 2(d/b) − 1", String(2 * k - 1)]],
      q3: [["d = 1/N", sci(dg * 1e6) + " µm"], ["θ = sin⁻¹(nλ/d)", s <= 1 ? deg(Math.asin(s)) : "غير موجودة"], ["n_max = ⌊d/λ⌋", String(Math.floor(dg / (v.q3.lam * 1e-9)))]],
      q4: [["θ₁ = sin⁻¹(λ/2d)", deg(Math.asin(s1))], ["θ₂", s2 <= 1 ? deg(Math.asin(s2)) : "غير موجودة"], ["n_max = ⌊2d/λ⌋", String(Math.floor(2 * v.q4.d / v.q4.lam))]],
    };
  },
  "optics-6": (v) => {
    const I1 = v.q1.I0 / 2, I2 = I1 * Math.cos(rad(v.q1.a)) ** 2, I3 = I1 * Math.cos(rad(v.q1.a / 2)) ** 4;
    const tb = Math.atan(v.q2.n);
    const dn = v.q3.mat[1], lam = v.q3.lam * 1e-9;
    const th = v.q4.S * v.q4.rho * v.q4.d;
    return {
      q1: [["I₁ = I₀/2", sci(I1) + " W/m²"], ["I₂ = I₁cos²θ", sci(I2) + " W/m²"], ["I₃ = I₁cos⁴(θ/2)", sci(I3) + " W/m²"]],
      q2: [["θ_B = tan⁻¹n", deg(tb)], ["θ_t = 90° − θ_B", deg(Math.PI / 2 - tb)], ["θ_B + θ_t", "90°"]],
      q3: [["d = λ/(4Δn)", sci(lam / (4 * dn) * 1e6) + " µm"], ["d = λ/(2Δn)", sci(lam / (2 * dn) * 1e6) + " µm"], ["النتيجة", "يخرج مستقطبًا دائريًا"]],
      q4: [["θ = Sρd", th.toFixed(2) + "°"], ["ρ = θ/(Sd)", (10 / (v.q4.S * v.q4.d)).toFixed(3) + " g/mL"]],
    };
  },
};

export const ANSWERS = {
  ...OPTICS,
  "laser-1": (v) => {
    const lam = v.q1.lam * 1e-9, f = C / lam, E = H * f;
    const m = 9.11e-31, vv = v.q2.v * 1e6, p = m * vv, dp = p * v.q2.dp / 100;
    const n = v.q3.n, lam4 = v.q4.lam * 1e-9, d = v.q4.d * 1e-6;
    return {
      q1: [["f = c/λ", sci(f) + " Hz"], ["E = hf", sci(E) + " J = " + sci(E / E0) + " eV"], ["p = h/λ", sci(H / lam) + " kg·m/s"]],
      q2: [["λ = h/(mv)", sci(H / p) + " m"], ["Δx ≥ h/(4πΔp)", sci(H / (4 * Math.PI * dp)) + " m"]],
      q3: [["θ_B = tan⁻¹(n) (هواء ← زجاج)", deg(Math.atan(n))], ["θ_B = tan⁻¹(1/n) (زجاج ← هواء)", deg(Math.atan(1 / n))], ["θ_c = sin⁻¹(1/n)", deg(Math.asin(1 / n))]],
      q4: [["m = 2d/λ", sci(2 * d / lam4) + " هدب"], ["d = 1000λ/2", sci(1000 * lam4 / 2 * 1e6) + " µm"]],
    };
  },
  "laser-2": (v) => {
    const f0 = C / (v.q1.lam * 1e-9), df = v.q1.df;
    const th = 1.22 * v.q2.lam * 1e-9 / (v.q2.D * 1e-3), spot = v.q2.D * 1e-3 + 2 * th * v.q2.z;
    const d = (v.q3.F / v.q3.D) * v.q3.lam * 1e-9, I = v.q3.P / (Math.PI * (d / 2) ** 2);
    const B = v.q4.P * 1e-3 / (v.q4.S * 1e-6 * v.q4.O);
    return {
      q1: [["M = Δf/f₀", sci(df / f0)], ["Δt = 1/Δf", sci(1 / df) + " s"], ["L_c = c/Δf", sci(C / df) + " m"]],
      q2: [["θ_d = βλ/D", sci(th) + " rad"], ["D + 2θ_d z", sci(spot) + " m"]],
      q3: [["d = (F/D)λ", sci(d * 1e6) + " µm"], ["I = P/(π(d/2)²)", sci(I) + " W/m²"]],
      q4: [["B = P/(SΩ)", sci(B) + " W/(m²·sr)"]],
    };
  },
  "laser-3": (v) => {
    const f = v.q1.E * E0 / H, lam = C / f * 1e9;
    const ratio = Math.exp(-v.q2.E / (KEV * v.q2.T));
    const x = H * C / (v.q3.lam * 1e-9) / (KB * v.q3.T), R = x > 700 ? Infinity : Math.expm1(x);
    return {
      q1: [["f = ΔE/h", sci(f) + " Hz"], ["λ = c/f", lam.toFixed(0) + " nm (" + region(lam) + ")"]],
      q2: [["N₂/N₁ = e^(−ΔE/kT)", sci(ratio)], ["الانعكاس بالتسخين", "مستحيل: النسبة دائمًا أقل من 1"]],
      q3: [["hν/kT", sci(x)], ["R = e^(hν/kT) − 1", R === Infinity ? "أكبر من 10³⁰⁰" : sci(R)], ["الغالب", R > 1 ? "التلقائي" : "المستحث"]],
      q4: [["λ_max = b/T", sci(WIEN / v.q4.T * 1e9) + " nm"], ["M = σT⁴", sci(SIGMA * v.q4.T ** 4) + " W/m²"]],
    };
  },
  "laser-5": (v) => {
    const G1 = Math.exp(v.q1.g * v.q1.z);
    const { R1, R2, L, g } = v.q2, G = R1 * R2 * Math.exp(2 * g * L), gth = -Math.log(R1 * R2) / (2 * L);
    const W = v.q4.W;
    return {
      q1: [["I = I₀e^(gz)", sci(v.q1.I0 * G1) + " mW/cm²"], ["I/I₀", sci(G1)]],
      q2: [["G = R₁R₂e^(2gL)", G.toFixed(3)], ["g_th = −ln(R₁R₂)/(2L)", sci(gth) + " cm⁻¹"], ["يعمل؟", G > 1 ? "نعم (g > g_th)" : "لا (g < g_th)"]],
      q3: [["ΔN = g/σ", sci(v.q3.g / v.q3.s) + " cm⁻³"]],
      q4: [["ثلاثي: (Wτ − 1)/(Wτ + 1)", ((W - 1) / (W + 1)).toFixed(3) + (W <= 1 ? " (لا يوجد انعكاس)" : "")], ["رباعي: Wτ/(1 + Wτ)", (W / (1 + W)).toFixed(3)]],
    };
  },
  "laser-6": (v) => {
    const L = v.q1.L / 100, T = 2 * L / C, df = C / (2 * L), N = Math.max(1, Math.floor(v.q1.bw * 1e9 / df));
    const fR = Math.sqrt((v.q2.r - 1) / (v.q2.tc * 1e-9 * v.q2.t2 * 1e-6)) / (2 * Math.PI);
    const n0 = v.q3.n0; let eta = 0.9; for (let i = 0; i < 200; i++) eta = 1 - Math.exp(-n0 * eta);
    const nu = C / (v.q4.lam * 1e-9), dN = 1 / (2 * Math.PI * v.q4.tau * 1e-9), dD = 2 * nu / C * Math.sqrt(2 * KB * v.q4.T * Math.LN2 / (v.q4.M * AMU));
    return {
      q1: [["T = 2L/c", sci(T) + " s"], ["N = ⌊Δν_g/(c/2L)⌋", String(N)], ["τ_p = T/N", sci(T / N) + " s"]],
      q2: [["f_R", sci(fR) + " Hz"], ["T_R = 1/f_R", sci(1 / fR) + " s"]],
      q3: [["n₀ − 1 − ln n₀", (n0 - 1 - Math.log(n0)).toFixed(3)], ["η", (eta * 100).toFixed(1) + "%"]],
      q4: [["Δν_N = 1/(2πτ)", sci(dN) + " Hz"], ["Δν_D", sci(dD) + " Hz"], ["الغالب", dD > dN ? "توسّع دوبلر" : "العرض الطبيعي"]],
    };
  },
  "laser-7": (v) => {
    const lam1 = 1240 / v.q1.Eg;
    const lam = v.q2.lam * 1e-9, L = v.q2.L * 1e-6, n = v.q2.n;
    const g = v.q3.E / 0.511, lfel = (v.q3.lu * 1e-2) / (2 * g * g) * (1 + v.q3.K ** 2 / 2);
    const eq = v.q4.lp / v.q4.ll;
    return {
      q1: [["λ = 1240/E_g", lam1.toFixed(0) + " nm (" + region(lam1) + ")"]],
      q2: [["Δλ = λ²/(2nL)", sci(lam * lam / (2 * n * L) * 1e9) + " nm"], ["Δν = c/(2nL)", sci(C / (2 * n * L)) + " Hz"]],
      q3: [["γ = E/0.511 MeV", sci(g)], ["λ = (λ_u/2γ²)(1 + K²/2)", sci(lfel) + " m"]],
      q4: [["η_q = λ_p/λ_l", eq.toFixed(3)], ["P_max = η_q P_p", (eq * v.q4.Pp).toFixed(1) + " W"], ["الحرارة ≥ (1 − η_q)P_p", ((1 - eq) * v.q4.Pp).toFixed(1) + " W"]],
    };
  },
  "laser-8": (v) => {
    const n1 = v.q2.n1, n2 = +(n1 - v.q2.d).toFixed(3), NA = Math.sqrt(n1 * n1 - n2 * n2);
    const s = v.q3.s / 100, W = v.q3.W * Math.PI / 180 / 3600, df = 4 * s * s * W / (632.8e-9 * 4 * s);
    const I = v.q4.P / (Math.PI * (v.q4.d * 1e-6) ** 2 / 4);
    return {
      q1: [["d = ct/2", sci(C * v.q1.t * 1e-6 / 2) + " m"], ["Δd = cτ/2", sci(C * v.q1.tp * 1e-9 / 2) + " m"]],
      q2: [["θ_c = sin⁻¹(n₂/n₁)", deg(Math.asin(n2 / n1))], ["NA = √(n₁² − n₂²)", NA.toFixed(3)], ["θ_a = sin⁻¹(NA)", deg(Math.asin(NA))]],
      q3: [["Δf = 4AΩ/(λP)", sci(df) + " Hz"]],
      q4: [["I = P/(πd²/4)", sci(I) + " W/m² = " + sci(I / 1e4) + " W/cm²"], ["الاستخدام", I > 1e10 ? "تكفي للقطع والحفر" : I > 1e8 ? "تكفي للحام والتسخين" : "أقل من عتبة معالجة المعادن"]],
    };
  },
  "laser-9": (v) => {
    const P = v.q1.P, cls = P < 0.39 ? "1" : P < 1 ? "2" : P <= 5 ? "3R" : P <= 500 ? "3B" : "4";
    const Ic = v.q2.P * 1e-3 / (Math.PI * (v.q2.dp * 1e-3) ** 2 / 4), Ir = v.q2.P * 1e-3 / (Math.PI * (v.q2.ds * 1e-6) ** 2 / 4);
    const OD = Math.log10(v.q3.H / v.q3.M);
    const p4 = v.q4.P * 1e-3, nohd = (Math.sqrt(4 * p4 / (Math.PI * v.q4.M)) - v.q4.a * 1e-3) / (v.q4.phi * 1e-3);
    return {
      q1: [["الفئة", cls]],
      q2: [["I القرنية", sci(Ic) + " W/m²"], ["I الشبكية", sci(Ir) + " W/m²"], ["التضخيم (d_p/d_s)²", sci(Ir / Ic)]],
      q3: [["OD = log₁₀(H/MPE)", OD.toFixed(2)], ["أقل قيمة صحيحة", String(Math.max(0, Math.ceil(OD)))]],
      q4: [["NOHD", nohd > 0 ? sci(nohd) + " m" : "صفر: الشعاع دون MPE منذ خروجه"]],
    };
  },
  "laser-4": (v) => {
    const a = {};
    { // Q1 longitudinal modes
      const L = v.q1.L / 100, lam = v.q1.lam * 1e-9, bw = v.q1.bw * 1e9;
      const dnu = C / (2 * L), N = Math.max(1, Math.floor(bw / dnu)), n = 2 * L / lam;
      a.q1 = [["Δν = c/2L", sci(dnu) + " Hz"], ["N = ⌊Δν_g / Δν⌋", String(N)], ["n = 2L/λ", sci(n)]];
    }
    { // Q2 stability
      const { R1, R2, L } = v.q2, g1 = 1 - L / R1, g2 = 1 - L / R2, p = g1 * g2;
      a.q2 = [["g₁ = 1 − L/R₁", g1.toFixed(3)], ["g₂ = 1 − L/R₂", g2.toFixed(3)], ["g₁g₂", p.toFixed(3)],
        ["الحكم", p >= 0 && p <= 1 ? "مستقر (0 ≤ g₁g₂ ≤ 1)" : "غير مستقر"]];
    }
    { // Q3 Gaussian beam
      const lam = v.q3.lam * 1e-9, w0 = v.q3.w0 * 1e-3, z = v.q3.z;
      const zR = Math.PI * w0 * w0 / lam, th = lam / (Math.PI * w0), wz = w0 * Math.sqrt(1 + (z / zR) ** 2);
      a.q3 = [["z_R = πw₀²/λ", sci(zR) + " m"], ["θ = λ/(πw₀)", sci(th * 1e3) + " mrad"], ["w(z) = w₀√(1+(z/z_R)²)", sci(wz * 1e3) + " mm"]];
    }
    { // Q4 quality factor
      const f = C / (v.q4.lam * 1e-9), df = v.q4.df * 1e6;
      a.q4 = [["f = c/λ", sci(f) + " Hz"], ["Q = f/Δf", sci(f / df)], ["τ = 1/(2πΔf)", sci(1 / (2 * Math.PI * df)) + " s"]];
    }
    return a;
  },
};

export function answerKey(hwId, studentId) {
  const hw = HW[hwId];
  if (!hw || !ANSWERS[hwId]) return null;
  const values = hw.values(studentId);
  return { title: hw.title, values, answers: ANSWERS[hwId](values) };
}
