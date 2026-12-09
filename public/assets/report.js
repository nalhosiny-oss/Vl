/* "أبلغ عن خطأ" button for every lab page.
   Sends: page, lab title, active tab, every slider/option value of that tab,
   the student's note and (optionally) a contact; the site stores it and emails
   it to the instructor (see src/worker.js, /api/report). */
(function () {
  if (window.__vlReport) return; window.__vlReport = 1;
  // cross-course links under each lab tab (assets/related.js)
  try { var rs = document.createElement("script"); rs.src = "/assets/related.js"; rs.defer = true; document.head.appendChild(rs); } catch (e) {}
  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = en ? {
    btn: "⚠ Report a problem", title: "Report a problem in this lab",
    hint: "Describe what looks wrong (a value, a graph, a text…). The lab name, the open tab and the current slider values are sent with your note.",
    note: "What is wrong?", contact: "Email or name, if you want a reply (optional)",
    send: "Send", cancel: "Cancel", sending: "Sending…", ok: "Thank you! Your report was sent to the instructor.",
    err: "Could not send. Please try again later.", many: "Too many reports from this device. Try again in an hour.", short: "Please write a short description."
  } : {
    btn: "⚠ أبلغ عن خطأ", title: "الإبلاغ عن خطأ في هذا المعمل",
    hint: "صف ما تراه خطأً (قيمة، رسم، نص…). يُرسل مع ملاحظتك اسمُ المعمل والتبويب المفتوح وقيم المنزلقات الحالية.",
    note: "ما الخطأ؟", contact: "بريدك أو اسمك إن أردت ردًا (اختياري)",
    send: "إرسال", cancel: "إلغاء", sending: "جارٍ الإرسال…", ok: "شكرًا لك! وصل بلاغك إلى أستاذ المقرر.",
    err: "تعذّر الإرسال. حاول مرة أخرى لاحقًا.", many: "أرسلتَ بلاغات كثيرة من هذا الجهاز. حاول بعد ساعة.", short: "اكتب وصفًا قصيرًا للخطأ."
  };
  var css = ".vlr-b{position:fixed;bottom:12px;" + (en ? "right" : "left") + ":12px;z-index:9998;font:600 13px Tahoma,Arial,sans-serif;padding:0;min-width:34px;height:34px;border-radius:999px;border:1px solid rgba(0,0,0,.18);background:#fff;color:#8a3b12;box-shadow:0 2px 8px rgba(0,0,0,.15);cursor:pointer;opacity:.75;display:flex;align-items:center;justify-content:center;gap:6px}" +
    ".vlr-b .vlr-t{display:none}.vlr-b:hover,.vlr-b:focus-visible{opacity:1;padding:0 12px}.vlr-b:hover .vlr-t,.vlr-b:focus-visible .vlr-t{display:inline}body{padding-bottom:52px}.vlr-w{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;padding:14px}" +
    ".vlr-d{background:#fff;color:#222;max-width:460px;width:100%;border-radius:14px;padding:18px;font:14px/1.6 Tahoma,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}" +
    ".vlr-d h3{margin:0 0 6px;font-size:16px}.vlr-d p{margin:0 0 10px;color:#666;font-size:12.5px}.vlr-d textarea,.vlr-d input{width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:8px;padding:8px;font:14px Tahoma,Arial,sans-serif;margin:4px 0 10px}" +
    ".vlr-d textarea{min-height:96px;resize:vertical}.vlr-r{display:flex;gap:8px;justify-content:flex-end}.vlr-r button{font:600 14px Tahoma,Arial,sans-serif;padding:7px 16px;border-radius:8px;border:1px solid #bbb;background:#f3f3f3;cursor:pointer}" +
    ".vlr-r .vlr-s{background:#8a3b12;color:#fff;border-color:#8a3b12}.vlr-m{min-height:1.4em;font-size:13px;margin-bottom:6px}";
  function ready(f) { if (document.readyState !== "loading") f(); else document.addEventListener("DOMContentLoaded", f); }
  function state() {
    var tabBtn = document.querySelector('[data-t][aria-selected="true"]') || document.querySelector("[data-t]");
    var sec = (tabBtn && document.getElementById(tabBtn.getAttribute("data-t"))) || document.querySelector(".lab.on") || document;
    var vals = [];
    sec.querySelectorAll("input,select").forEach(function (e) {
      if (!e.id || e.type === "hidden") return;
      if (e.type === "checkbox" || e.type === "radio") { if (e.type === "radio" && !e.checked) return; vals.push(e.id + "=" + (e.type === "checkbox" ? (e.checked ? "on" : "off") : e.value)); }
      else vals.push(e.id + "=" + e.value);
    });
    var pressed = sec.querySelectorAll('.btn[aria-pressed="true"]');
    pressed.forEach(function (b) { vals.push("[" + b.textContent.trim().slice(0, 40) + "]"); });
    var h = document.querySelector("h1");
    return { page: location.pathname, title: (h ? h.textContent : document.title).trim(), tab: tabBtn ? tabBtn.textContent.trim() + " (" + tabBtn.getAttribute("data-t") + ")" : "", vals: vals.join(", ") };
  }
  // anonymous usage count: which lab tabs are opened (once per tab per visit; no personal data)
  function use(tab) {
    try {
      var k = "vl_u:" + location.pathname + ":" + tab.getAttribute("data-t");
      if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1");
      var body = JSON.stringify({ p: location.pathname, t: tab.getAttribute("data-t"), l: tab.textContent.trim().slice(0, 80) });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/use", new Blob([body], { type: "application/json" }));
      else fetch("/api/use", { method: "POST", body: body, keepalive: true });
    } catch (e) {}
  }
  ready(function () {
    var first = document.querySelector('[data-t][aria-selected="true"]') || document.querySelector("[data-t]");
    if (first) use(first);
    document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-t]"); if (t) use(t); }, true);
  });
  ready(function () {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    var b = document.createElement("button"); b.type = "button"; b.className = "vlr-b"; var lab = T.btn.replace(/^⚠\s*/, ""); b.innerHTML = '<span aria-hidden="true">⚠</span><span class="vlr-t"></span>'; b.lastChild.textContent = lab; b.setAttribute("aria-label", lab); b.title = lab; b.setAttribute("dir", en ? "ltr" : "rtl");
    document.body.appendChild(b);
    b.onclick = function () {
      var w = document.createElement("div"); w.className = "vlr-w";
      w.innerHTML = '<div class="vlr-d" role="dialog" aria-modal="true" dir="' + (en ? "ltr" : "rtl") + '"><h3></h3><p></p><label></label><textarea maxlength="2000"></textarea><label></label><input maxlength="200"><div class="vlr-m" aria-live="polite"></div><div class="vlr-r"><button type="button" class="vlr-c"></button><button type="button" class="vlr-s"></button></div></div>';
      var d = w.firstChild, q = function (s) { return d.querySelector(s); };
      q("h3").textContent = T.title; q("p").textContent = T.hint;
      var L = d.querySelectorAll("label"); L[0].textContent = T.note; L[1].textContent = T.contact;
      q(".vlr-c").textContent = T.cancel; q(".vlr-s").textContent = T.send;
      var close = function () { w.remove(); };
      w.addEventListener("click", function (e) { if (e.target === w) close(); });
      q(".vlr-c").onclick = close;
      q(".vlr-s").onclick = function () {
        var note = q("textarea").value.trim(), m = q(".vlr-m");
        if (note.length < 3) { m.textContent = T.short; return; }
        var s = state(); s.note = note; s.contact = q("input").value.trim();
        q(".vlr-s").disabled = true; m.textContent = T.sending;
        fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(s) })
          .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { j.status = r.status; return j; }); })
          .then(function (j) {
            if (j.ok) { m.textContent = T.ok; q("textarea").disabled = true; q("input").disabled = true; q(".vlr-s").style.display = "none"; q(".vlr-c").textContent = "✓"; setTimeout(close, 2500); }
            else { m.textContent = j.status === 429 ? T.many : T.err; q(".vlr-s").disabled = false; }
          })
          .catch(function () { m.textContent = T.err; q(".vlr-s").disabled = false; });
      };
      document.body.appendChild(w); q("textarea").focus();
    };
  });
})();
