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

const G = 9.8, KE = 8.99e9, MP = 1.673e-27;
const ang = (x, y) => { let a = Math.atan2(y, x) * R2D; if (a < 0) a += 360; return a.toFixed(1) + "°"; };
// mirror / lens: 1/f = 1/u + 1/v (real-is-positive), f < 0 for convex mirror
function image(f, u) {
  if (Math.abs(u - f) < 1e-9) return [["v", "∞ (الجسم في البؤرة: لا تتكون صورة)"]];
  const v = 1 / (1 / f - 1 / u), m = -v / u;
  return [["v = 1/(1/f − 1/u)", v.toFixed(1) + " cm"], ["m = −v/u", m.toFixed(2)],
    ["الصورة", (v > 0 ? "حقيقية" : "تقديرية") + "، " + (m < 0 ? "مقلوبة" : "معتدلة") + "، " + (Math.abs(m) > 1 ? "مكبرة" : "مصغرة")]];
}

const GP1 = {
  "gp1-1": (v) => {
    const t = rad(v.q1.th), ax = rad(v.q2.a), bx = rad(v.q2.b);
    const Rx = v.q2.A * Math.cos(ax) + v.q2.B * Math.cos(bx), Ry = v.q2.A * Math.sin(ax) + v.q2.B * Math.sin(bx);
    return {
      q1: [["A_x = A cosθ", (v.q1.A * Math.cos(t)).toFixed(2)], ["A_y = A sinθ", (v.q1.A * Math.sin(t)).toFixed(2)]],
      q2: [["R_x, R_y", Rx.toFixed(2) + " , " + Ry.toFixed(2) + " m"], ["|R|", Math.hypot(Rx, Ry).toFixed(2) + " m"], ["الاتجاه", ang(Rx, Ry)]],
      q3: [["A·B = AB cosθ", (v.q3.A * v.q3.B * Math.cos(rad(v.q3.th))).toFixed(2)], ["|A×B| = AB sinθ", (v.q3.A * v.q3.B * Math.sin(rad(v.q3.th))).toFixed(2)]],
      q4: [["r = √(x² + y²)", Math.hypot(v.q4.x, v.q4.y).toFixed(2) + " m"], ["θ", ang(v.q4.x, v.q4.y)]],
    };
  },
  "gp1-2": (v) => {
    const a = (v.q1.v - v.q1.v0) / v.q1.t;
    return {
      q1: [["a = (v − v₀)/t", a.toFixed(2) + " m/s²"], ["x = (v₀ + v)t/2", ((v.q1.v0 + v.q1.v) * v.q1.t / 2).toFixed(1) + " m"]],
      q2: [["t = √(2h/g)", Math.sqrt(2 * v.q2.h / G).toFixed(2) + " s"], ["v = √(2gh)", Math.sqrt(2 * G * v.q2.h).toFixed(2) + " m/s"]],
      q3: [["h_max = v₀²/2g", (v.q3.v0 ** 2 / (2 * G)).toFixed(2) + " m"], ["t = 2v₀/g", (2 * v.q3.v0 / G).toFixed(2) + " s"]],
      q4: [["t = v₀/a", (v.q4.v0 / v.q4.a).toFixed(2) + " s"], ["x = v₀²/2a", (v.q4.v0 ** 2 / (2 * v.q4.a)).toFixed(1) + " m"]],
    };
  },
  "gp1-3": (v) => {
    const f = v.q1.mu * v.q1.m * G, a1 = Math.max(0, (v.q1.F - f) / v.q1.m);
    const { m1, m2 } = v.q3, a3 = (m2 - m1) * G / (m1 + m2), T = 2 * m1 * m2 * G / (m1 + m2);
    const W = v.q4.m * (G + (v.q4.up ? 1 : -1) * v.q4.a);
    return {
      q1: [["f = μmg", f.toFixed(1) + " N"], ["a = (F − f)/m", v.q1.F > f ? a1.toFixed(2) + " m/s²" : "F ≤ f: لا يتسارع الصندوق (إن كان ساكنًا يبقى ساكنًا)"]],
      q2: [["N = mg cosθ", (v.q2.m * G * Math.cos(rad(v.q2.th))).toFixed(1) + " N"], ["a = g sinθ", (G * Math.sin(rad(v.q2.th))).toFixed(2) + " m/s²"]],
      q3: [["a = (m₂ − m₁)g/(m₁ + m₂)", a3.toFixed(2) + " m/s²"], ["T = 2m₁m₂g/(m₁ + m₂)", T.toFixed(1) + " N"]],
      q4: [["القراءة = m(g ± a)", W.toFixed(0) + " N"], ["الوزن الحقيقي mg", (v.q4.m * G).toFixed(0) + " N"]],
    };
  },
  "gp1-4": (v) => {
    const U = 0.5 * v.q2.k * v.q2.x ** 2, P = v.q4.m * G * v.q4.h / v.q4.t;
    return {
      q1: [["W = Fd cosθ", (v.q1.F * v.q1.d * Math.cos(rad(v.q1.th))).toFixed(1) + " J"]],
      q2: [["U = ½kx²", U.toFixed(2) + " J"], ["v = √(2U/m)", Math.sqrt(2 * U / v.q2.m).toFixed(2) + " m/s"]],
      q3: [["v = √(2gh)", Math.sqrt(2 * G * v.q3.h).toFixed(2) + " m/s (لا تعتمد على الكتلة)"]],
      q4: [["W = mgh", sci(v.q4.m * G * v.q4.h) + " J"], ["P = W/t", P.toFixed(0) + " W = " + (P / 746).toFixed(2) + " hp"]],
    };
  },
  "gp1-5": (v) => {
    const dL = v.q2.mat[1] * v.q2.L * v.q2.dT;
    const Tf = (v.q3.m1 * v.q3.T1 + v.q3.m2 * v.q3.T2) / (v.q3.m1 + v.q3.m2);
    const Q = v.q4.m * 3.33e5 + v.q4.m * 4186 * v.q4.T;
    return {
      q1: [["F = 9C/5 + 32", (v.q1.C * 9 / 5 + 32).toFixed(1) + " °F"], ["K = C + 273.15", (v.q1.C + 273.15).toFixed(2) + " K"]],
      q2: [["ΔL = αLΔT", sci(dL * 1000) + " mm"], ["L النهائي", (v.q2.L + dL).toFixed(5) + " m"]],
      q3: [["T_f = (m₁T₁ + m₂T₂)/(m₁ + m₂)", Tf.toFixed(1) + " °C"]],
      q4: [["Q = mL_f + mcΔT", sci(Q) + " J"]],
    };
  },
  "gp1-6": (v) => {
    const F = KE * v.q1.q1 * 1e-6 * Math.abs(v.q1.q2) * 1e-6 / (v.q1.r / 100) ** 2;
    const E = KE * v.q2.q * 1e-9 / (v.q2.r / 100) ** 2;
    const k = v.q3.k, x = v.q3.d / (1 + Math.sqrt(k));
    const a = E0 * v.q4.E / ME, t = Math.sqrt(2 * v.q4.d / 100 / a);
    return {
      q1: [["F = k|q₁q₂|/r²", sci(F) + " N"], ["النوع", v.q1.q2 > 0 ? "تنافر" : "تجاذب"]],
      q2: [["E = kq/r²", sci(E) + " N/C"], ["F = eE", sci(E0 * E) + " N"]],
      q3: [["x = d/(1 + √(q₂/q₁)) من q₁", x.toFixed(3) + " m"]],
      q4: [["a = eE/m", sci(a) + " m/s²"], ["t = √(2d/a)", sci(t) + " s"], ["v = at", sci(a * t) + " m/s"]],
    };
  },
  "gp1-7": (v) => {
    const V = KE * (v.q1.q1 * 1e-9 / (v.q1.r1 / 100) + v.q1.q2 * 1e-9 / (v.q1.r2 / 100));
    const W = v.q2.q * 1e-6 * (v.q2.VA - v.q2.VB);
    const E = v.q3.V / (v.q3.d / 100);
    const K = E0 * v.q4.V;
    return {
      q1: [["V = k(q₁/r₁ + q₂/r₂)", sci(V) + " V"]],
      q2: [["W = q(V_A − V_B)", sci(W) + " J"], ["ΔU = −W", sci(-W) + " J"]],
      q3: [["E = V/d", sci(E) + " V/m"], ["F = eE", sci(E0 * E) + " N"], ["a = F/m_p", sci(E0 * E / MP) + " m/s²"]],
      q4: [["K = eV", sci(K) + " J = " + v.q4.V + " eV"], ["v = √(2K/m)", sci(Math.sqrt(2 * K / ME)) + " m/s"]],
    };
  },
  "gp1-8": (v) => {
    const A1 = Math.PI * (v.q1.d * 1e-3 / 2) ** 2, vd = v.q1.I / (8.5e28 * E0 * A1);
    const A2 = Math.PI * (v.q2.d * 1e-3 / 2) ** 2, R = v.q2.mat[1] * v.q2.L / A2;
    const RT = v.q3.R0 * (1 + 3.92e-3 * (v.q3.T - 20));
    const Rp = v.q4.R2 * v.q4.R3 / (v.q4.R2 + v.q4.R3), Req = v.q4.R1 + Rp, I = v.q4.V / Req;
    return {
      q1: [["v_d = I/(neA)", sci(vd * 1000) + " mm/s"]],
      q2: [["R = ρL/A", sci(R) + " Ω"]],
      q3: [["R = R₀[1 + α(T − T₀)]", RT.toFixed(1) + " Ω"]],
      q4: [["R_eq = R₁ + R₂R₃/(R₂ + R₃)", Req.toFixed(2) + " Ω"], ["I = V/R_eq", I.toFixed(3) + " A"], ["P₁ = I²R₁", (I * I * v.q4.R1).toFixed(2) + " W"]],
    };
  },
  "gp1-9": (v) => {
    const n = v.q1.n, f2 = v.q2.cv ? v.q2.f : -v.q2.f;
    return {
      q1: [["θ₂ = sin⁻¹(sinθ₁/n)", deg(Math.asin(Math.sin(rad(v.q1.th)) / n))], ["θ_c = sin⁻¹(1/n)", deg(Math.asin(1 / n))]],
      q2: image(f2, v.q2.u),
      q3: image(v.q3.f, v.q3.u),
      q4: [["d' = d/n", (v.q4.d / v.q4.n).toFixed(2) + " m"]],
    };
  },
};

const MU0 = 4 * Math.PI * 1e-7, EPS0 = 8.85e-12;
function imageEn(f, u) {
  if (Math.abs(u - f) < 1e-9) return [["v", "∞ (object at the focal point: no image)"]];
  const v = 1 / (1 / f - 1 / u), m = -v / u;
  return [["v = 1/(1/f − 1/u)", v.toFixed(1) + " cm"], ["m = −v/u", m.toFixed(2)],
    ["image", (v > 0 ? "real" : "virtual") + ", " + (m < 0 ? "inverted" : "upright") + ", " + (Math.abs(m) > 1 ? "enlarged" : "diminished")]];
}

const P1 = {
  "p1-1": (v) => {
    const t = rad(v.q1.th), Rx = v.q1.d1 + v.q1.d2 * Math.cos(t), Ry = v.q1.d2 * Math.sin(t);
    const Cx = v.q3.Ax - v.q3.Bx, Cy = v.q3.Ay - v.q3.By, A = Math.hypot(v.q4.x, v.q4.y);
    return {
      q1: [["R_x, R_y", Rx.toFixed(1) + " , " + Ry.toFixed(1) + " m"], ["|R|", Math.hypot(Rx, Ry).toFixed(1) + " m"], ["direction", (Math.atan2(Ry, Rx) * R2D).toFixed(1) + "° N of E"]],
      q2: [["v", (v.q2.v / 3.6).toFixed(2) + " m/s"], ["area", sci(v.q2.A * 1e4) + " cm² = " + sci(v.q2.A * 1e6) + " mm²"]],
      q3: [["C", Cx + " i + " + Cy + " j"], ["|C|", Math.hypot(Cx, Cy).toFixed(2)], ["direction", ang(Cx, Cy)]],
      q4: [["cA", (v.q4.c * v.q4.x) + " i + " + (v.q4.c * v.q4.y) + " j"], ["|cA|", (Math.abs(v.q4.c) * A).toFixed(2)], ["Â = A/|A|", (v.q4.x / A).toFixed(3) + " i + " + (v.q4.y / A).toFixed(3) + " j"]],
    };
  },
  "p1-2": (v) => {
    const t1 = v.q1.d / v.q1.v1, t2 = v.q1.d / v.q1.v2, t = v.q2.D / (v.q2.va + v.q2.vb);
    const a = G / 2, b = v.q3.v0, c = -v.q3.h, tf = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
    const vm = v.q4.a * v.q4.t1;
    return {
      q1: [["average speed = 2d/(t₁ + t₂)", (2 * v.q1.d / (t1 + t2)).toFixed(1) + " km/h"], ["average velocity", "0 (displacement is zero)"]],
      q2: [["t = D/(v_a + v_b)", t.toFixed(2) + " s"], ["x = v_a t", (v.q2.va * t).toFixed(1) + " m"]],
      q3: [["h = v₀t + ½gt²", tf.toFixed(2) + " s"], ["v = v₀ + gt", (v.q3.v0 + G * tf).toFixed(2) + " m/s"]],
      q4: [["v_max = at₁", vm.toFixed(1) + " m/s"], ["x = ½at₁² + v_max t₂", (0.5 * v.q4.a * v.q4.t1 ** 2 + vm * v.q4.t2).toFixed(1) + " m"]],
    };
  },
  "p1-3": (v) => {
    const { m1, m2, F, mu } = v.q1, fr = mu * (m1 + m2) * G, a = (F - fr) / (m1 + m2), T = m1 * a + mu * m1 * G;
    const th = rad(v.q3.th), slides = Math.tan(th) > v.q3.mus, a3 = G * (Math.sin(th) - v.q3.muk * Math.cos(th));
    const al = rad(v.q4.a), be = rad(v.q4.b), T1 = v.q4.W * Math.cos(be) / Math.sin(al + be), T2 = v.q4.W * Math.cos(al) / Math.sin(al + be);
    return {
      q1: [["a = (F − μ(m₁+m₂)g)/(m₁+m₂)", a > 0 ? a.toFixed(2) + " m/s²" : "F too small: no motion"], ["T = m₁a + μm₁g", a > 0 ? T.toFixed(1) + " N" : "—"]],
      q2: [["W_Earth", (v.q2.m * G).toFixed(1) + " N"], ["W_Moon", (v.q2.m * 1.62).toFixed(1) + " N"], ["mass", "unchanged"]],
      q3: [["slides if tanθ > μ_s", "tanθ = " + Math.tan(th).toFixed(3) + " → " + (slides ? "slides" : "stays at rest")], ["a = g(sinθ − μ_k cosθ)", slides ? a3.toFixed(2) + " m/s²" : "—"]],
      q4: [["T₁ (cable at " + v.q4.a + "°)", T1.toFixed(1) + " N"], ["T₂ (cable at " + v.q4.b + "°)", T2.toFixed(1) + " N"]],
    };
  },
  "p1-4": (v) => {
    const { m, F, mu, d } = v.q1, W = (F - mu * m * G) * d;
    const Ws = 0.5 * v.q2.k * (v.q2.x2 ** 2 - v.q2.x1 ** 2);
    const vB = Math.sqrt(v.q3.v0 ** 2 + 2 * G * (v.q3.h1 - v.q3.h2)), P = v.q4.F * v.q4.v;
    return {
      q1: [["W_net = (F − μmg)d", W.toFixed(1) + " J"], ["v = √(2W_net/m)", W > 0 ? Math.sqrt(2 * W / m).toFixed(2) + " m/s" : "does not move"]],
      q2: [["W = ½k(x₂² − x₁²)", Ws.toFixed(2) + " J"]],
      q3: [["v_B = √(v_A² + 2g(h_A − h_B))", vB.toFixed(2) + " m/s"]],
      q4: [["P = Fv", (P / 1000).toFixed(2) + " kW = " + (P / 746).toFixed(1) + " hp"]],
    };
  },
  "p1-5": (v) => {
    const dV = (1.1e-3 - 2.7e-5) * v.q2.V * v.q2.dT;
    const Tf = v.q3.Tw + 4, c = v.q3.mw * 4186 * (Tf - v.q3.Tw) / (v.q3.mm * (v.q3.Tm - Tf));
    const Q = v.q4.m * 4186 * (100 - v.q4.T) + v.q4.m * 2.26e6;
    return {
      q1: [["C = 5(F − 32)/9", ((v.q1.F - 32) * 5 / 9).toFixed(1) + " °C"], ["K", ((v.q1.F - 32) * 5 / 9 + 273.15).toFixed(1) + " K"], ["C = F at", "−40°"]],
      q2: [["ΔV = (β_eth − β_glass)V ΔT", sci(dV * 1000) + " mL"]],
      q3: [["c = m_w c_w ΔT_w / (m_m ΔT_m)", c.toFixed(0) + " J/kg·°C"]],
      q4: [["Q = mcΔT + mL_v", sci(Q) + " J"]],
    };
  },
  "p1-6": (v) => {
    const a = v.q1.a / 100, b = v.q1.b / 100, q2 = v.q1.q2 * 1e-6;
    const Fx = KE * q2 * (v.q1.q1 * 1e-6 / (a * a) - v.q1.q3 * 1e-6 / (b * b));
    const r = Math.hypot(v.q2.x, v.q2.y) / 100, E = KE * v.q2.q * 1e-9 / (r * r);
    const Fp = E0 * v.q3.E * 1e4;
    const t = v.q4.L / 100 / (v.q4.v * 1e6), ay = E0 * v.q4.E / ME;
    return {
      q1: [["F_x on q₂", sci(Math.abs(Fx)) + " N, toward " + (Fx > 0 ? "+x" : "−x")]],
      q2: [["E = kq/r²", sci(E) + " N/C"], ["direction", ang(v.q2.x, v.q2.y) + " (away from q)"]],
      q3: [["F = eE", sci(Fp) + " N"], ["a = F/m_p", sci(Fp / MP) + " m/s²"], ["F/(m_p g)", sci(Fp / (MP * G))]],
      q4: [["t = L/v", sci(t) + " s"], ["y = ½(eE/m)t²", sci(0.5 * ay * t * t * 1000) + " mm (downward)"]],
    };
  },
  "p1-7": (v) => {
    const U = KE * v.q1.q1 * 1e-6 * v.q1.q2 * 1e-6 / (v.q1.r / 100);
    const dV = -v.q2.E * v.q2.d / 100;
    const K = E0 * v.q3.V, r = v.q4.a / 100 / Math.SQRT2;
    return {
      q1: [["U = kq₁q₂/r", sci(U) + " J"], ["W_external = U", sci(U) + " J"]],
      q2: [["V_B − V_A = −Ed", sci(dV) + " V"], ["ΔU (electron) = −e ΔV", sci(-E0 * dV) + " J"]],
      q3: [["K = eV", sci(K) + " J = " + v.q3.V + " eV"], ["v = √(2K/m_p)", sci(Math.sqrt(2 * K / MP)) + " m/s"]],
      q4: [["V = 4kq/(a/√2)", sci(4 * KE * v.q4.q * 1e-9 / r) + " V"], ["E", "0 (by symmetry)"]],
    };
  },
  "p1-8": (v) => {
    const I = v.q1.Q / v.q1.t, R = v.q2.V / v.q2.I, A = Math.PI * (v.q2.d * 1e-3 / 2) ** 2;
    const I3 = v.q3.P / v.q3.V, cost = v.q3.P / 1000 * v.q3.h * 30 * v.q3.c;
    const Rs = v.q4.R1 + v.q4.R2, Req = Rs * v.q4.R3 / (Rs + v.q4.R3);
    return {
      q1: [["I = Q/t", I.toFixed(3) + " A"], ["electrons per second = I/e", sci(I / E0)]],
      q2: [["R = V/I", R.toFixed(2) + " Ω"], ["ρ = RA/L", sci(R * A / v.q2.L) + " Ω·m"]],
      q3: [["I = P/V", I3.toFixed(2) + " A"], ["R = V²/P", (v.q3.V ** 2 / v.q3.P).toFixed(1) + " Ω"], ["cost (30 days)", cost.toFixed(1) + " SAR"]],
      q4: [["R_eq", Req.toFixed(2) + " Ω"], ["I = V/R_eq", (v.q4.V / Req).toFixed(3) + " A"], ["I₃ = V/R₃", (v.q4.V / v.q4.R3).toFixed(3) + " A"]],
    };
  },
  "p1-9": (v) => {
    const n = v.q4.n, s45 = Math.sin(rad(45));
    return {
      q1: [["distance to image", (2 * v.q1.d).toFixed(1) + " m"], ["minimum mirror height = H/2", (v.q1.h / 2).toFixed(3) + " m"]],
      q2: imageEn(v.q2.f, v.q2.u),
      q3: imageEn(-v.q3.f, v.q3.u),
      q4: [["θ_c = sin⁻¹(1/n)", deg(Math.asin(1 / n))], ["45°", 45 > Math.asin(1 / n) * R2D ? "totally reflected" : "partly refracted out"], ["in water θ_c = sin⁻¹(1.33/n)", 1.33 < n ? deg(Math.asin(1.33 / n)) : "none"]],
    };
  },
};

const P2 = {
  "p2-1": (v) => {
    const Q = v.q1.Q * 1e-9, a = v.q1.a / 100, x = v.q1.x / 100, E1 = KE * Q * x / (a * a + x * x) ** 1.5;
    const Q2 = v.q2.Q * 1e-9, L = v.q2.L / 100, d = v.q2.d / 100;
    const s = v.q3.s * 1e-6, R = v.q3.R / 100, x3 = v.q3.x / 100, E3 = s / (2 * EPS0) * (1 - x3 / Math.sqrt(x3 * x3 + R * R));
    const vv = v.q4.v * 1e6, acc = E0 * v.q4.E / ME;
    return {
      q1: [["E = kQx/(x² + a²)^{3/2}", sci(E1) + " N/C"], ["E_max at x = a/√2", (v.q1.a / Math.SQRT2).toFixed(2) + " cm"]],
      q2: [["E = kQ/[d(L + d)]", sci(KE * Q2 / (d * (L + d))) + " N/C"]],
      q3: [["E = (σ/2ε₀)[1 − x/√(x² + R²)]", sci(E3) + " N/C"], ["σ/2ε₀", sci(s / (2 * EPS0)) + " N/C"]],
      q4: [["d = v²/(2a)", sci(vv * vv / (2 * acc) * 100) + " cm"], ["t = v/a", sci(vv / acc) + " s"]],
    };
  },
  "p2-2": (v) => {
    const Phi = v.q1.E * 1e3 * v.q1.A * Math.cos(rad(v.q1.th)), q = v.q2.q * 1e-9;
    const Q = v.q3.Q * 1e-9, R = v.q3.R / 100, Eout = (r) => KE * Q / (r * r), Ein = (r) => KE * Q * r / R ** 3;
    return {
      q1: [["Φ = EA cosθ", sci(Phi) + " N·m²/C"]],
      q2: [["Φ = q/ε₀", sci(q / EPS0) + " N·m²/C"], ["one face = q/6ε₀", sci(q / (6 * EPS0)) + " N·m²/C"]],
      q3: [["r = R/2: E = kQr/R³", sci(Ein(R / 2)) + " N/C"], ["r = R", sci(Eout(R)) + " N/C"], ["r = 2R: E = kQ/r²", sci(Eout(2 * R)) + " N/C"]],
      q4: [["E = λ/(2πε₀r)", sci(v.q4.lam * 1e-9 / (2 * Math.PI * EPS0 * v.q4.r / 100)) + " N/C"]],
    };
  },
  "p2-3": (v) => {
    const F1 = E0 * v.q1.v * 1e6 * v.q1.B * Math.sin(rad(v.q1.th));
    const F2 = v.q2.I * v.q2.L * v.q2.B * Math.sin(rad(v.q2.th));
    const mu = v.q3.N * v.q3.I * (v.q3.a / 100) * (v.q3.b / 100);
    const vp = Math.sqrt(2 * E0 * v.q4.V / MP), r = MP * vp / (E0 * v.q4.B);
    return {
      q1: [["F = qvB sinθ", sci(F1) + " N"], ["a = F/m_p", sci(F1 / MP) + " m/s²"]],
      q2: [["F = ILB sinθ", sci(F2) + " N"]],
      q3: [["μ = NIA", sci(mu) + " A·m²"], ["τ_max = μB", sci(mu * v.q3.B) + " N·m"]],
      q4: [["v = √(2eV/m)", sci(vp) + " m/s"], ["r = mv/(eB)", sci(r * 100) + " cm"], ["T = 2πm/(eB)", sci(2 * Math.PI * MP / (E0 * v.q4.B)) + " s"]],
    };
  },
  "p2-4": (v) => {
    const B1 = MU0 * v.q1.I / (2 * Math.PI * v.q1.r / 100);
    const B2 = v.q2.N * MU0 * v.q2.I / (2 * v.q2.R / 100);
    const F = MU0 * v.q3.I1 * v.q3.I2 / (2 * Math.PI * v.q3.d / 100);
    const B4 = MU0 * (v.q4.n / (v.q4.L / 100)) * v.q4.I;
    return {
      q1: [["B = μ₀I/(2πr)", sci(B1) + " T"], ["B/B_Earth", sci(B1 / 5e-5)]],
      q2: [["B = Nμ₀I/(2R)", sci(B2) + " T"]],
      q3: [["F/L = μ₀I₁I₂/(2πd)", sci(F) + " N/m"], ["type", v.q3.same ? "attractive" : "repulsive"]],
      q4: [["B = μ₀nI", sci(B4) + " T"], ["Φ = BA", sci(B4 * Math.PI * 0.015 ** 2) + " Wb"]],
    };
  },
  "p2-5": (v) => {
    const emf1 = v.q1.N * v.q1.A * 1e-4 * (v.q1.B2 - v.q1.B1) / v.q1.t;
    const e2 = v.q2.B * v.q2.L * v.q2.v, I2 = e2 / v.q2.R;
    const em = v.q3.N * v.q3.A * 1e-4 * v.q3.B * 2 * Math.PI * v.q3.f;
    return {
      q1: [["ε = NAΔB/Δt", sci(emf1) + " V"]],
      q2: [["ε = BLv", sci(e2) + " V"], ["I = ε/R", sci(I2) + " A"], ["F = ILB", sci(I2 * v.q2.L * v.q2.B) + " N"], ["P = Fv", sci(I2 * v.q2.L * v.q2.B * v.q2.v) + " W"]],
      q3: [["ε_max = NABω", sci(em) + " V"], ["ε_rms = ε_max/√2", sci(em / Math.SQRT2) + " V"]],
      q4: [["Φ = BA cosθ", sci(v.q4.B * v.q4.A * 1e-4 * Math.cos(rad(v.q4.th))) + " Wb"], ["max / zero", "θ = 0° / θ = 90°"]],
    };
  },
  "p2-6": (v) => {
    const w1 = 2 * Math.PI * v.q1.f;
    const w = 2 * Math.PI * v.q2.f, XL = w * v.q2.L * 1e-3, XC = 1 / (w * v.q2.C * 1e-6);
    const Z = Math.hypot(v.q2.R, XL - XC), I = v.q2.V / Z, ph = Math.atan2(XL - XC, v.q2.R) * R2D;
    const Z3 = Math.hypot(v.q3.R, XL - XC), I3 = v.q2.V / Z3;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(v.q4.L * 1e-3 * v.q4.C * 1e-6));
    return {
      q1: [["X_L = 2πfL", sci(w1 * v.q1.L * 1e-3) + " Ω"], ["X_C = 1/(2πfC)", sci(1 / (w1 * v.q1.C * 1e-6)) + " Ω"]],
      q2: [["X_L, X_C", XL.toFixed(1) + " Ω , " + XC.toFixed(1) + " Ω"], ["Z", Z.toFixed(1) + " Ω"], ["I_rms = V/Z", I.toFixed(3) + " A"], ["φ", ph.toFixed(1) + "°"]],
      q3: [["cosφ = R/Z", (v.q3.R / Z3).toFixed(3)], ["P_avg = I²R", (I3 * I3 * v.q3.R).toFixed(1) + " W"]],
      q4: [["f₀ = 1/(2π√LC)", sci(f0) + " Hz"], ["I = V/R", (v.q4.V / v.q4.R).toFixed(2) + " A"]],
    };
  },
};

export const ANSWERS = {
  ...OPTICS,
  ...GP1,
  ...P1,
  ...P2,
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
