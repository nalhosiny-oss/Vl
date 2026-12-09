/* «هذا المفهوم في مقررات أخرى» — cross-course links under every lab tab.
   Loaded by report.js in every lab. Data: /offline/concepts.json (built by tools/concepts.py).
   Also opens a given tab when the lab is reached with #tN or #expN in its address. */
(function () {
  if (window.__vlRelated) return; window.__vlRelated = 1;
  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var MY = ["laser", "optics", "gp1", "p1", "p2"];          // the instructor's own courses come first
  var MAX = 6;
  var path = location.pathname.replace(/\.html$/, "");
  var course = (path.split("/")[2] || "");

  function ready(f) { if (document.readyState !== "loading") f(); else document.addEventListener("DOMContentLoaded", f); }
  var TWIN = { gp1: "p1", p1: "gp1" };
  function words(s) {
    return String(s || "").toLowerCase().replace(/[^؀-ۿa-z0-9 ]/g, " ").split(/\s+/)
      .filter(function (x) { return x.length > 2 && ["the", "and", "of", "في", "على", "من"].indexOf(x) < 0; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // open the tab named in the address: #t3 or #exp3, then apply saved settings: #t3~L=50;lam=633
  function openFromHash() {
    var h = (location.hash || "").slice(1), b = null;
    if (!h) return;
    var parts = h.split("~"), t = parts[0];
    if (t) {
      b = document.querySelector('[data-t="' + t.replace(/[^A-Za-z0-9_-]/g, "") + '"]');
      var m = !b && t.match(/^exp(\d+)$/);
      if (m) b = document.querySelector('[data-t="t' + m[1] + '"]');
      if (b && b.getAttribute("aria-selected") !== "true") b.click();
    }
    if (parts[1]) setTimeout(function () { applyState(parts[1]); }, 250);
  }
  function applyState(s) {
    s.split(";").forEach(function (kv) {
      var i = kv.indexOf("="); if (i < 1) return;
      var id = decodeURIComponent(kv.slice(0, i)), v = decodeURIComponent(kv.slice(i + 1));
      var e = document.getElementById(id);
      if (!e || !/^(INPUT|SELECT)$/.test(e.tagName)) return;
      if (e.type === "checkbox") e.checked = v === "1";
      else if (e.type === "radio") { if (v === "1") e.checked = true; else return; }
      else e.value = v;
      e.dispatchEvent(new Event("input", { bubbles: true }));
      e.dispatchEvent(new Event("change", { bubbles: true }));
    });
  }

  // ---- teacher only: «🔗 رابط بهذه الإعدادات» (turn on once with ?teacher in any page address, off with ?teacher=0)
  var teacher = false;
  try {
    var q = location.search + (window.top !== window ? window.top.location.search : "");
    if (/[?&]teacher=0/.test(q)) localStorage.removeItem("vl_teacher");
    else if (/[?&]teacher\b/.test(q)) localStorage.setItem("vl_teacher", "1");
    teacher = localStorage.getItem("vl_teacher") === "1";
  } catch (e) {}

  function currentState(sec) {
    var out = [];
    sec.querySelectorAll("input,select").forEach(function (e) {
      if (!e.id || e.type === "hidden" || e.type === "button" || e.closest(".vlx,.vls")) return;
      var v = e.type === "checkbox" || e.type === "radio" ? (e.checked ? "1" : "0") : e.value;
      if (e.type === "radio" && v === "0") return;
      out.push(encodeURIComponent(e.id) + "=" + encodeURIComponent(v));
    });
    return out.join(";");
  }
  function shareLink(tab, sec) {
    var st = currentState(sec), file = path.split("/").pop(), base;
    try {
      if (window.top !== window && window.top.location.pathname) base = window.top.location.origin + window.top.location.pathname + "#lab-" + (tab || "x") + "@" + file;
    } catch (e) {}
    if (!base) base = location.origin + location.pathname + "#" + (tab || "");
    return base + (st ? "~" + st : "");
  }
  function showShare(url) {
    // show the dialog in the whole page, not inside the (very tall) lab frame
    var D = document;
    try { if (window.top !== window && window.top.document.body) D = window.top.document; } catch (e) {}
    if (!D.getElementById("vls-css")) { var k = D.createElement("style"); k.id = "vls-css"; k.textContent = css; D.head.appendChild(k); }
    var w = D.createElement("div");
    w.className = "vls";
    w.innerHTML = '<div class="vls-d" dir="' + (en ? "ltr" : "rtl") + '"><h3>' + (en ? "Link to these settings" : "رابط بهذه الإعدادات") + "</h3>" +
      "<p>" + (en ? "Anyone who opens it gets this lab, this tab and these values." : "من يفتحه يصل إلى هذا المعمل وهذا التبويب بهذه القيم نفسها.") + "</p>" +
      '<input readonly dir="ltr" value="' + esc(url) + '"><div class="vls-q"></div>' +
      '<div class="vls-r"><button class="vls-c">' + (en ? "Copy link" : "نسخ الرابط") + '</button><button class="vls-p">' + (en ? "Download QR" : "تنزيل الباركود") + '</button><button class="vls-x">' + (en ? "Close" : "إغلاق") + "</button></div></div>";
    D.body.appendChild(w);
    var box = w.querySelector(".vls-q"), canvas = null;
    function draw() {
      try {
        var qr = window.qrcode(0, "M"); qr.addData(url); qr.make();
        var n = qr.getModuleCount(), cell = Math.max(4, Math.floor(232 / (n + 8))), size = (n + 8) * cell;
        canvas = D.createElement("canvas"); canvas.width = canvas.height = size;
        var g = canvas.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, size, size); g.fillStyle = "#000";
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + 4) * cell, (r + 4) * cell, cell, cell);
        box.appendChild(canvas);
      } catch (e) { box.textContent = en ? "The link is too long for a QR code." : "الرابط أطول من أن يُحوَّل إلى باركود."; }
    }
    if (window.qrcode) draw();
    else { var s = document.createElement("script"); s.src = "/assets/qrcode.js"; s.onload = draw; document.head.appendChild(s); }
    w.querySelector(".vls-c").onclick = function () {
      var i = w.querySelector("input"); i.select();
      try { (D.defaultView || window).navigator.clipboard.writeText(url).catch(function () { D.execCommand("copy"); }); } catch (e) { D.execCommand("copy"); }
      this.textContent = en ? "Copied ✓" : "نُسخ ✓";
    };
    w.querySelector(".vls-p").onclick = function () {
      if (!canvas) return;
      var a = D.createElement("a"); a.download = "lab-qr.png"; a.href = canvas.toDataURL("image/png"); a.click();
    };
    w.querySelector(".vls-x").onclick = function () { w.remove(); };
    w.addEventListener("click", function (e) { if (e.target === w) w.remove(); });
  }
  function addShareButtons() {
    var secs = document.querySelectorAll("[data-t]").length ? document.querySelectorAll("section[role=tabpanel], .lab[id]") : [document.querySelector("main") || document.body];
    [].forEach.call(secs, function (sec) {
      if (sec.querySelector(":scope > .vls-b")) return;
      var b = document.createElement("button");
      b.type = "button"; b.className = "vls-b";
      b.textContent = en ? "🔗 Link to these settings" : "🔗 رابط بهذه الإعدادات";
      b.onclick = function () { showShare(shareLink(sec.id || "", sec)); };
      sec.insertBefore(b, sec.firstChild);
    });
  }

  var css = ".vlx{margin:18px 0 4px;padding:10px 12px;border:1px dashed rgba(128,128,128,.55);border-radius:12px;font-size:.92em;line-height:1.7}" +
    ".vlx h4{margin:0 0 4px;font-size:1em}.vlx .c{margin:4px 0}.vlx .c b{font-weight:600;opacity:.85}" +
    ".vlx a{display:inline-block;margin:3px 0 3px 6px;padding:2px 10px;border:1px solid rgba(128,128,128,.45);border-radius:999px;color:inherit;text-decoration:none;background:rgba(128,128,128,.08)}" +
    ".vlx a:hover{background:rgba(128,128,128,.2)}.vlx a small{opacity:.7}.vlx .more{border-style:dashed}" +
    "[dir=ltr] .vlx a,.vlx[dir=ltr] a{margin:3px 6px 3px 0}" +
    ".vls-b{display:block;margin:0 0 10px auto;font:600 12.5px Tahoma,Arial,sans-serif;padding:4px 12px;border-radius:999px;border:1px solid #c9a227;background:#fff8e1;color:#6b5300;cursor:pointer}" +
    ".vls{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:14px}" +
    ".vls-d{background:#fff;color:#222;max-width:420px;width:100%;border-radius:14px;padding:16px;font:14px/1.6 Tahoma,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3);text-align:center}" +
    ".vls-d h3{margin:0 0 4px;font-size:16px}.vls-d p{margin:0 0 10px;color:#666;font-size:12.5px}.vls-d input{width:100%;box-sizing:border-box;border:1px solid #ccc;border-radius:8px;padding:7px;font:12px monospace}" +
    ".vls-q{margin:10px auto}.vls-q canvas{display:block;margin:0 auto;width:200px;height:200px;image-rendering:pixelated}" +
    ".vls-r{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.vls-r button{font:600 13px Tahoma,Arial,sans-serif;padding:6px 14px;border-radius:8px;border:1px solid #bbb;background:#f3f3f3;cursor:pointer}";

  function link(sim, tab, data) {
    var host = data.host[sim] || "";
    var c = sim.split("/")[2];
    var file = sim.split("/").pop();
    var href = host + "#lab-" + tab + "@" + file;
    var label = data.lab[sim + "|" + tab] || data.chapter[sim] || "";
    return '<a target="_top" href="' + esc(href) + '">' + esc(data.course[c] || c) + ' <small>— ' + esc(label) + "</small></a>";
  }

  function build(data) {
    var byTab = {};
    data.concepts.forEach(function (cpt) {
      cpt[3].forEach(function (m) { if (m[0] === path) (byTab[m[1]] = byTab[m[1]] || []).push(cpt); });
    });
    Object.keys(byTab).forEach(function (tab) {
      var sec = document.getElementById(tab);
      if (!sec) return;
      var rows = [];
      var mine = words(data.lab[path + "|" + tab]);
      var file = path.split("/").pop();
      byTab[tab].forEach(function (cpt) {
        var best = {}, list = [];
        // one link per course: the tab whose title is closest to this one
        // (the twin courses gp1/p1 share chapters, so the same tab of the same chapter wins there)
        cpt[3].forEach(function (m) {
          var c = m[0].split("/")[2];
          if (c === course || !data.host[m[0]]) return;
          var sc = 0, w = words(data.lab[m[0] + "|" + m[1]]);
          w.forEach(function (x) { if (mine.indexOf(x) >= 0) sc++; });
          if (TWIN[course] === c && m[0].split("/").pop() === file && m[1] === tab) sc += 10;
          if (!best[c] || sc > best[c].sc) best[c] = { m: m, sc: sc };
        });
        Object.keys(best).forEach(function (c) { list.push(best[c].m); });
        if (!list.length) return;
        list.sort(function (a, b) {
          var ca = a[0].split("/")[2], cb = b[0].split("/")[2], ia = MY.indexOf(ca), ib = MY.indexOf(cb);
          return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (ca < cb ? -1 : 1);
        });
        var more = list.length > MAX;
        var html = list.slice(0, MAX).map(function (m) { return link(m[0], m[1], data); }).join("");
        if (more) html += '<a class="more" target="_top" href="/concepts#' + cpt[0] + '">' + (en ? "+ " + (list.length - MAX) + " more" : "+ " + (list.length - MAX) + " أخرى") + "</a>";
        rows.push('<div class="c"><b>' + esc(en ? cpt[2] : cpt[1]) + ":</b> " + html + "</div>");
      });
      if (!rows.length) return;
      var box = document.createElement("aside");
      box.className = "vlx";
      box.setAttribute("dir", en ? "ltr" : "rtl");
      box.innerHTML = "<h4>🔗 " + (en ? "This idea in other courses" : "هذا المفهوم في مقررات أخرى") + "</h4>" + rows.join("") +
        '<div class="c" style="opacity:.75;font-size:.9em"><a target="_top" href="/concepts" style="border:0;background:none;padding:0;margin:0">' +
        (en ? "Concept index of all courses →" : "فهرس المفاهيم في كل المقررات ←") + "</a></div>";
      sec.appendChild(box);
    });
  }

  ready(function () {
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    setTimeout(openFromHash, 150);          // after the lab has drawn itself once
    window.addEventListener("hashchange", openFromHash);
    if (teacher) addShareButtons();
    if (!document.querySelector("[data-t]")) return;
    fetch("/offline/concepts.json").then(function (r) { return r.json(); }).then(build).catch(function () {});
  });
})();
