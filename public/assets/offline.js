// Offline support for vl.najmalhosiny.com (added to every page by src/worker.js).
// 1) registers /sw.js, which keeps every opened page on the device;
// 2) on each course's main page, adds a «حمّل المقرر» button that saves the
//    whole course (theory + practical labs) for use without internet.
(function () {
  if (!("serviceWorker" in navigator) || !window.caches || !window.fetch) return;
  navigator.serviceWorker.register("/sw.js").catch(function () {});

  var CACHE = "vl-cache-v1";
  var p = location.pathname.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "");
  var seg = p.split("/").filter(Boolean);
  if (!seg.length) return;
  var c = seg[0];
  var isIdx = p === "/" + c + "/" || p === "/" + c || p === "/" + c + "/lab/" || p === "/" + c + "/lab";
  var hero = document.querySelector("header.hero");
  if (!isIdx || !hero || c === "concepts") return;

  var en = (document.documentElement.lang || "").indexOf("en") === 0;
  var T = en ? {
    get: "⬇ Save this course for offline use", upd: "⟳ Update the saved copy", ok: "✓ Saved on this device — works without internet",
    busy: "Saving… ", fail: "Some files could not be saved — tap to try again", net: "Connect to the internet first, then try again",
    tip: "Saves all labs of this course (theory and practical) on this device, so they open in class without internet. Setup videos are not included."
  } : {
    get: "⬇ حمّل المقرر للعمل دون إنترنت", upd: "⟳ حدّث النسخة المحفوظة", ok: "✓ المقرر محفوظ على جهازك ويعمل دون إنترنت",
    busy: "جارٍ الحفظ… ", fail: "تعذّر حفظ بعض الملفات — اضغط للمحاولة مرة أخرى", net: "اتصل بالإنترنت أولًا ثم أعد المحاولة",
    tip: "يحفظ كل معامل المقرر (النظري والعملي) على جهازك لتفتح في القاعة دون إنترنت. لا تشمل فيديوهات تجهيز التجارب."
  };
  var LS = "vl_off_" + c;
  var saved = null;
  try { saved = localStorage.getItem(LS); } catch (e) {}

  var b = document.createElement("button");
  b.type = "button";
  b.className = "vl-off";
  b.title = T.tip;
  b.style.cssText = "margin:10px 8px 0;display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:999px;" +
    "border:1px solid rgba(255,255,255,.55);background:rgba(0,0,0,.38);color:#fff;font:inherit;font-size:clamp(.8rem,1.2vw,.95rem);" +
    "cursor:pointer;backdrop-filter:blur(2px)";
  b.textContent = saved ? T.ok : T.get;
  hero.appendChild(b);

  var list = null;
  function getList() {
    return fetch("/offline/" + c + ".json", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  // if a saved copy exists, check quietly whether the course changed since
  if (saved && navigator.onLine !== false) {
    getList().then(function (d) { list = d; if (d.v !== saved) b.textContent = T.upd; }).catch(function () {});
  }

  var busy = false;
  b.addEventListener("click", function () {
    if (busy) return;
    if (navigator.onLine === false) { b.textContent = T.net; return; }
    busy = true;
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
    b.textContent = T.busy + "0%";
    (list ? Promise.resolve(list) : getList()).then(function (d) {
      list = d;
      return caches.open(CACHE).then(function (cache) {
        var jobs = d.files.map(function (u) { return { u: u, x: false }; })
          .concat((d.fonts || []).map(function (u) { return { u: u, x: true }; }));
        var done = 0, bad = 0, i = 0;
        function one(j) {
          var req = j.x ? fetch(j.u, { mode: "no-cors" }) : fetch(j.u, { cache: "no-cache" });
          return req.then(function (r) {
            if (j.x) return cache.put(j.u, r);
            if (!r.ok) throw 0;
            return r.blob().then(function (blob) {
              return cache.put(location.origin + j.u, new Response(blob, { status: 200, headers: r.headers }));
            });
          }).catch(function () { if (!j.x) bad++; }).then(function () {
            done++;
            b.textContent = T.busy + Math.round(100 * done / jobs.length) + "%";
          });
        }
        function worker() { return i < jobs.length ? one(jobs[i++]).then(worker) : null; }
        return Promise.all([worker(), worker(), worker(), worker()]).then(function () { return bad; });
      });
    }).then(function (bad) {
      busy = false;
      if (bad) { b.textContent = T.fail; return; }
      try { localStorage.setItem(LS, list.v); } catch (e) {}
      b.textContent = T.ok;
    }).catch(function () { busy = false; b.textContent = T.net; });
  });
})();
