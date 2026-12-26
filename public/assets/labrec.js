/* Anonymous record of the first answer to each pre-lab / predict / post-lab question, kept in the site's
   existing monthly usage counter (/api/use): page, question number, choice number, and "-s" if this device has
   taken part in lecture voting. Never sends what the student writes, a name or a device id.
   The instructor's own devices are not counted. Results: /assets/vote-report. */
window.labrec = function (part, i, v) {
  try {
    if (!/\/assets\/\w+\/pp\/ch\d+/.test(location.pathname)) return;
    var p = location.pathname.replace(/\.html$/, ""), k = "lr:" + p + ":" + part + "-" + i, s = "";
    try {
      if (localStorage.getItem("vl_teacher") === "1" || localStorage.getItem("vote_key") || localStorage.getItem(k)) return;
      s = localStorage.getItem("vote_dev") ? "-s" : "";
    } catch (e) { return; }
    fetch("/api/use", { method: "POST", keepalive: true, headers: { "content-type": "application/json" },
      body: JSON.stringify({ p: p, t: part + "-" + i + "-" + v + s, l: "سؤال " + part + " " + (i + 1) }) })
      .then(function (r) { if (r.ok) try { localStorage.setItem(k, "1"); } catch (e) {} }).catch(function () {});
  } catch (e) {}
};
