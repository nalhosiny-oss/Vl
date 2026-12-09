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

  // open the tab named in the address: #t3 or #exp3
  function openFromHash() {
    var h = (location.hash || "").slice(1), b = null;
    if (!h) return;
    b = document.querySelector('[data-t="' + h.replace(/[^A-Za-z0-9_-]/g, "") + '"]');
    var m = !b && h.match(/^exp(\d+)$/);
    if (m) b = document.querySelector('[data-t="t' + m[1] + '"]');
    if (b && b.getAttribute("aria-selected") !== "true") b.click();
  }

  var css = ".vlx{margin:18px 0 4px;padding:10px 12px;border:1px dashed rgba(128,128,128,.55);border-radius:12px;font-size:.92em;line-height:1.7}" +
    ".vlx h4{margin:0 0 4px;font-size:1em}.vlx .c{margin:4px 0}.vlx .c b{font-weight:600;opacity:.85}" +
    ".vlx a{display:inline-block;margin:3px 0 3px 6px;padding:2px 10px;border:1px solid rgba(128,128,128,.45);border-radius:999px;color:inherit;text-decoration:none;background:rgba(128,128,128,.08)}" +
    ".vlx a:hover{background:rgba(128,128,128,.2)}.vlx a small{opacity:.7}.vlx .more{border-style:dashed}" +
    "[dir=ltr] .vlx a,.vlx[dir=ltr] a{margin:3px 6px 3px 0}";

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
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    if (!document.querySelector("[data-t]")) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    fetch("/offline/concepts.json").then(function (r) { return r.json(); }).then(build).catch(function () {});
  });
})();
