// «أدوات المعلم» on the home page — only on the instructor's devices.
// Turn on once with ?teacher in the address (?teacher=0 turns it off). The private-pages key is kept on this device only.
import { HW } from "/assets/hw-core.js";

const q = location.search;
try {
  if (/[?&]teacher=0/.test(q)) localStorage.removeItem("vl_teacher");
  else if (/[?&]teacher\b/.test(q)) localStorage.setItem("vl_teacher", "1");
} catch (e) {}
let on = false, key = "";
try { on = localStorage.getItem("vl_teacher") === "1"; key = localStorage.getItem("vl_key") || ""; } catch (e) {}

const COURSE = { laser: "فيزياء الليزر وتطبيقاته", optics: "البصريات الفيزيائية", gp1: "فيزياء عامة 1", p1: "Physics 1", p2: "Physics 2" };

function render(box) {
  const k = encodeURIComponent(key);
  const byCourse = {};
  Object.keys(HW).forEach((id) => { (byCourse[HW[id].course] = byCourse[HW[id].course] || []).push(id); });
  const hw = Object.keys(byCourse).map((c) => `<div class="tp-c"><b>${COURSE[c] || c}</b>` +
    byCourse[c].sort((a, b) => HW[a].chapter - HW[b].chapter).map((id) =>
      `<a href="/homework?hw=${id}" title="${HW[id].title}">الفصل ${HW[id].chapter}</a>`).join("") + "</div>").join("");
  box.innerHTML = `<div class="tp-h"><b>🧑‍🏫 أدوات المعلم</b><span>تظهر على أجهزتك فقط</span></div>` +
    (key ? `<div class="tp-g">
      <a class="tp-b" href="/admin/homework?key=${k}">🔑 مفتاح إجابات الواجبات</a>
      <a class="tp-b" href="/admin/usage?key=${k}">📊 تقرير الاستخدام</a>
      <a class="tp-b" href="/assets/vote-report.html">🗳 تقرير التقييم</a>
      <a class="tp-b" href="/admin/reports?key=${k}">⚠ بلاغات الأخطاء</a>
      <a class="tp-b" href="/concepts">🔗 فهرس المفاهيم</a></div>`
    : `<div class="tp-k">اكتب مفتاح الصفحات الخاصة مرة واحدة (مفتاح صفحة البلاغات)، ويُحفظ على هذا الجهاز فقط:
      <div><input id="tp-key" type="password" autocomplete="off"><button id="tp-save">حفظ</button></div></div>`) +
    `<div class="tp-s">📝 الواجبات بأرقام خاصة بكل طالب (صفحة الطالب):</div>${hw}` +
    `<div class="tp-f">🔗 زر «رابط بهذه الإعدادات» يظهر لك في كل معمل. ` +
    `<button id="tp-forget">نسيان المفتاح</button> <button id="tp-off">إيقاف وضع المعلم على هذا الجهاز</button></div>`;
  const save = box.querySelector("#tp-save");
  if (save) save.onclick = () => { key = box.querySelector("#tp-key").value.trim(); try { localStorage.setItem("vl_key", key); } catch (e) {} render(box); };
  box.querySelector("#tp-forget").onclick = () => { key = ""; try { localStorage.removeItem("vl_key"); } catch (e) {} render(box); };
  box.querySelector("#tp-off").onclick = () => { try { localStorage.removeItem("vl_teacher"); } catch (e) {} box.remove(); };
}

if (on) {
  const st = document.createElement("style");
  st.textContent = `.tp{background:#fff8e6;border:1px solid #f0d9a0;border-radius:16px;padding:14px 16px;margin:18px 0}
.tp-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px}.tp-h b{font-size:17px}.tp-h span{font-size:12.5px;color:#8a6d1f}
.tp-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px}
.tp-b{display:block;text-align:center;padding:10px;border-radius:12px;background:#0f1c3f;color:#fff!important;font-weight:600;font-size:14.5px}
.tp-k{font-size:14px}.tp-k div{display:flex;gap:6px;margin-top:6px}.tp-k input{flex:1;height:40px;border:1px solid #e0c98a;border-radius:9px;padding:0 10px;font:inherit}
.tp-k button,.tp-f button{font:inherit;font-size:13px;padding:6px 12px;border-radius:9px;border:1px solid #d9c27f;background:#fff;cursor:pointer}
.tp-s{margin:12px 0 4px;font-weight:600;font-size:14px}.tp-c{font-size:14px;margin:4px 0}.tp-c b{margin-left:6px}
.tp-c a{display:inline-block;margin:3px 0 3px 6px;padding:2px 10px;border-radius:999px;border:1px solid #e0c98a;background:#fff;font-size:13px}
.tp-f{margin-top:10px;font-size:12.5px;color:#7a6420}`;
  document.head.appendChild(st);
  const box = document.createElement("section");
  box.className = "tp";
  render(box);
  const main = document.querySelector("main");
  if (main) main.insertBefore(box, main.firstChild);
}
