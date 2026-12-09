// vl.najmalhosiny.com — offline support (service worker).
// Every page and file a visitor opens is kept on the device, so the labs still
// open in class when the network is weak or gone. When online, the network is
// always tried first, so visitors get the newest version of every page.
// The «حمّل المقرر» button (assets/offline.js) fills the same cache with a whole
// course in one go, from the list in /offline/<course>.json.
const CACHE = "vl-cache-v1";
const SKIP = /^\/(api|admin|vote)\//;
const WAIT = 5000; // ms to wait for the network before falling back to the saved copy

// one key per page: /laser/2.html, /laser/2 and /laser/2?x=1 are the same page
const key = (url) => {
  const u = new URL(url);
  return u.origin + u.pathname.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "");
};

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("vl-cache-") && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

async function save(k, res) {
  try {
    const c = await caches.open(CACHE);
    if (res.type === "opaque") return c.put(k, res);
    const body = await res.blob();   // a fresh Response drops the "redirected" flag
    await c.put(k, new Response(body, { status: 200, headers: res.headers }));
  } catch (e) { /* storage full or blocked: the page still works online */ }
}

async function networkFirst(req) {
  const k = key(req.url);
  const net = fetch(req).then((res) => {
    if (res.ok && res.type === "basic") save(k, res.clone());
    return res;
  });
  net.catch(() => {});
  const timer = new Promise((r) => setTimeout(r, WAIT, "timeout"));
  try {
    const first = await Promise.race([net, timer]);
    if (first !== "timeout") return first;
    const saved = await caches.match(k);
    return saved || await net;          // slow network and nothing saved: keep waiting
  } catch (e) {
    const saved = await caches.match(k);
    if (saved) return saved;
    if (req.mode === "navigate") return offlinePage();
    return Response.error();
  }
}

async function cacheFirst(req) {                // Google Fonts files never change
  const saved = await caches.match(req);
  if (saved) return saved;
  const res = await fetch(req);
  if (res.ok || res.type === "opaque") save(req.url, res.clone());
  return res;
}

function offlinePage() {
  const html = `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>غير متصل</title>
<body style="font-family:Tahoma,Arial,sans-serif;background:#f6f7fb;color:#14213d;margin:0;display:grid;place-items:center;min-height:100vh;text-align:center;padding:20px">
<div><div style="font-size:48px">📡</div><h1 style="font-size:1.3rem">لا يوجد اتصال بالإنترنت</h1>
<p>هذه الصفحة لم تُحفظ على جهازك بعد. افتح صفحة المقرر واضغط «حمّل المقرر» عند توفر الاتصال، لتعمل معامله كلها دون إنترنت.</p>
<p dir="ltr" style="color:#7a8197">You are offline and this page is not saved on your device yet.</p>
<p><a href="/" style="color:#b4532a">الصفحة الرئيسية</a></p></div></body></html>`;
  return new Response(html, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (u.origin === location.origin) {
    if (SKIP.test(u.pathname) || u.pathname === "/sw.js" || /\.mp4$/i.test(u.pathname) || req.headers.has("range")) return;
    e.respondWith(networkFirst(req));
  } else if (u.hostname === "fonts.googleapis.com" || u.hostname === "fonts.gstatic.com") {
    e.respondWith(cacheFirst(req));
  }
});
