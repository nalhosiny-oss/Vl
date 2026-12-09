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

export const ANSWERS = {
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
