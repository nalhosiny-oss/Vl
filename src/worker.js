// vl.najmalhosiny.com — static site + visitor counter
// Counter = one Durable Object (no setup needed in the Cloudflare dashboard).
// Site totals: visits (one per browser session) and visitors (one per browser).
// Per course (e.g. "laser", "laser/lab"): the same two numbers for that course.
import { DurableObject } from "cloudflare:workers";
import { EmailMessage } from "cloudflare:email";

const COURSE_RE = /^[a-z0-9]{1,8}(\/lab)?$/;

export class Counter extends DurableObject {
  async fetch(request) {
    const s = this.ctx.storage;
    const q = new URL(request.url).searchParams;
    const c = COURSE_RE.test(q.get("c") || "") ? q.get("c") : "";
    const keys = ["visits", "visitors"];
    if (c) keys.push("c:" + c + ":visits", "c:" + c + ":visitors");
    const m = await s.get(keys);
    const v = (k) => m.get(k) || 0;
    const out = { visits: v("visits"), visitors: v("visitors") };
    if (c) out.course = { visits: v("c:" + c + ":visits"), visitors: v("c:" + c + ":visitors") };

    if (request.method === "POST") {
      const b = await request.json().catch(() => ({}));
      const put = {};
      if (b.site) { out.visits++; put.visits = out.visits; if (b.siteNew) { out.visitors++; put.visitors = out.visitors; } }
      if (c && b.course) {
        out.course.visits++; put["c:" + c + ":visits"] = out.course.visits;
        if (b.courseNew) { out.course.visitors++; put["c:" + c + ":visitors"] = out.course.visitors; }
      }
      if (Object.keys(put).length) await s.put(put);
    }
    return Response.json(out);
  }
}


// ---------------------------------------------------------------------------
// Problem reports from the labs ("أبلغ عن خطأ" button, public/assets/report.js).
// Each report is stored in one Durable Object (SQLite) and emailed at once to
// the site owner through Cloudflare Email Routing (binding MAIL in wrangler.jsonc).
// The list is at /admin/reports?key=<REPORT_KEY>; REPORT_KEY is a secret set in
// the Cloudflare dashboard (Settings → Variables and Secrets), never in this repo.
export class Reports extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS r(id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, page TEXT, title TEXT, tab TEXT, vals TEXT, note TEXT, contact TEXT, ip TEXT, done INTEGER DEFAULT 0)`);
  }
  async add(rep, ip) {
    const now = Date.now();
    const recent = this.sql.exec("SELECT COUNT(*) AS n FROM r WHERE ip = ? AND t > ?", ip, now - 3600e3).one().n;
    if (recent >= 10) return { ok: false, error: "too_many" };
    const id = this.sql.exec("INSERT INTO r(t,page,title,tab,vals,note,contact,ip) VALUES (?,?,?,?,?,?,?,?) RETURNING id",
      now, rep.page, rep.title, rep.tab, rep.vals, rep.note, rep.contact, ip).one().id;
    return { ok: true, id, t: now };
  }
  async list() { return this.sql.exec("SELECT id,t,page,title,tab,vals,note,contact,done FROM r ORDER BY id DESC LIMIT 500").toArray(); }
  async setDone(id, done) { this.sql.exec("UPDATE r SET done = ? WHERE id = ?", done ? 1 : 0, id); }
}

const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").slice(0, n);
const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const b64 = (str) => { const b = new TextEncoder().encode(str); let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
const riyadh = (t) => new Date(t).toLocaleString("en-GB", { timeZone: "Asia/Riyadh" });

async function mailReport(env, rep, id, t, origin) {
  if (!env.MAIL) return;
  const from = env.REPORT_FROM || "reports@najmalhosiny.com", to = env.REPORT_TO || "nalhosiny@gmail.com";
  const body = [
    "بلاغ جديد رقم " + id + " من المعامل الافتراضية",
    "",
    "الصفحة: " + origin + rep.page,
    "المعمل: " + rep.title,
    "التبويب: " + rep.tab,
    "قيم المنزلقات والخيارات: " + (rep.vals || "—"),
    "",
    "ملاحظة الطالب:",
    rep.note,
    "",
    "للرد على الطالب: " + (rep.contact || "لم يترك وسيلة تواصل"),
    "الوقت (الرياض): " + riyadh(t),
    "",
    "كل البلاغات: " + origin + "/admin/reports",
  ].join("\r\n");
  const raw = [
    "From: =?UTF-8?B?" + b64("المعامل الافتراضية") + "?= <" + from + ">",
    "To: <" + to + ">",
    "Subject: =?UTF-8?B?" + b64("بلاغ خطأ: " + rep.title + " — " + rep.tab) + "?=",
    "Message-ID: <report-" + id + "-" + t + "@najmalhosiny.com>",
    "Date: " + new Date(t).toUTCString(),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(body).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
  await env.MAIL.send(new EmailMessage(from, to, raw));
}

async function handleReport(request, env, ctx, url) {
  if (request.method !== "POST") return new Response("method not allowed", { status: 405 });
  const b = await request.json().catch(() => null);
  if (!b || typeof b.note !== "string" || b.note.trim().length < 3) return Response.json({ ok: false, error: "empty" }, { status: 400 });
  const page = clip(b.page, 200);
  if (!/^\/assets\/[a-z0-9_]+\/[a-z0-9_]+\/[A-Za-z0-9_.-]+$/.test(page)) return Response.json({ ok: false, error: "page" }, { status: 400 });
  const rep = { page, title: clip(b.title, 200), tab: clip(b.tab, 200), vals: clip(b.vals, 1500), note: clip(b.note.trim(), 2000), contact: clip(b.contact, 200) };
  const ip = request.headers.get("cf-connecting-ip") || "";
  const stub = env.REPORTS.get(env.REPORTS.idFromName("reports"));
  const r = await stub.add(rep, ip);
  if (!r.ok) return Response.json(r, { status: 429 });
  ctx.waitUntil(mailReport(env, rep, r.id, r.t, url.origin).catch((e) => console.log("mail failed: " + e)));
  return Response.json({ ok: true, id: r.id });
}

async function handleAdmin(request, env, url) {
  const key = url.searchParams.get("key") || "";
  if (!env.REPORT_KEY || key !== env.REPORT_KEY)
    return new Response("<!doctype html><meta charset=utf-8><body dir=rtl style='font-family:Tahoma;padding:2em'>أضف مفتاح الصفحة إلى الرابط: /admin/reports?key=…</body>", { status: 403, headers: { "content-type": "text/html; charset=utf-8" } });
  const stub = env.REPORTS.get(env.REPORTS.idFromName("reports"));
  if (request.method === "POST") {
    const f = await request.formData();
    await stub.setDone(+f.get("id"), f.get("done") === "1");
    return Response.redirect(url.origin + "/admin/reports?key=" + encodeURIComponent(key), 303);
  }
  const rows = await stub.list();
  const open = rows.filter((r) => !r.done).length;
  const tr = rows.map((r) => `<tr class="${r.done ? "done" : ""}"><td>${r.id}</td><td>${esc(riyadh(r.t))}</td><td><a href="${esc(r.page)}" target="_blank">${esc(r.title || r.page)}</a><div class=m>${esc(r.page)}</div></td><td>${esc(r.tab)}</td><td class=m>${esc(r.vals)}</td><td>${esc(r.note).replace(/\n/g, "<br>")}</td><td>${esc(r.contact)}</td><td><form method=post><input type=hidden name=id value=${r.id}><input type=hidden name=done value=${r.done ? 0 : 1}><button>${r.done ? "إعادة فتح" : "تمّت المعالجة ✓"}</button></form></td></tr>`).join("");
  const html = `<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>بلاغات المعامل</title>
<style>body{font-family:Tahoma,Arial,sans-serif;margin:0;padding:20px;background:#f6f4ef;color:#222}h1{font-size:1.3rem}table{border-collapse:collapse;width:100%;background:#fff;font-size:.9rem}td,th{border:1px solid #ddd;padding:6px;vertical-align:top;text-align:right}th{background:#eee}.m{color:#777;font-size:.8rem;direction:ltr;text-align:left}tr.done{opacity:.45}button{cursor:pointer}</style>
<h1>بلاغات المعامل الافتراضية — ${open} مفتوح من ${rows.length}</h1>
<table><tr><th>#</th><th>الوقت (الرياض)</th><th>المعمل</th><th>التبويب</th><th>القيم</th><th>الملاحظة</th><th>التواصل</th><th></th></tr>${tr || "<tr><td colspan=8>لا توجد بلاغات بعد.</td></tr>"}</table></html>`;
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

// Script added to every page: counts the visit, then shows a small line in the
// footer (all pages except home) and a "visitors to this course" badge in the
// header of each course's main page.
const SCRIPT = `<script>(function(){try{
var p=location.pathname.replace(/\\/index(\\.html)?$/,"/").replace(/\\.html$/,"");
var seg=p.split("/").filter(Boolean);var home=seg.length===0;
var c=home?"":(seg[1]==="lab"?seg[0]+"/lab":seg[0]);
var isIdx=!home&&(p===("/"+c+"/")||p===("/"+c));
var en=(document.documentElement.lang||"").indexOf("en")===0;
var ss=sessionStorage,ls=localStorage,b={};
if(!ss.getItem("vl_s")){ss.setItem("vl_s","1");b.site=1;if(!ls.getItem("vl_v")){ls.setItem("vl_v","1");b.siteNew=1}}
if(c&&!ss.getItem("vl_s_"+c)){ss.setItem("vl_s_"+c,"1");b.course=1;if(!ls.getItem("vl_c_"+c)){ls.setItem("vl_c_"+c,"1");b.courseNew=1}}
var u="/api/stats"+(c?"?c="+encodeURIComponent(c):"");
var r=(b.site||b.course)?fetch(u,{method:"POST",body:JSON.stringify(b),keepalive:true}):fetch(u,{cache:"no-store"});
if(home)return;
r.then(function(x){return x.ok?x.json():null}).then(function(d){if(!d)return;
var f=function(n){return Number(n).toLocaleString("en-US")};
var ft=document.querySelector("footer");
if(ft){var e=document.createElement("div");e.className="vl-cnt";e.style.cssText="margin-top:6px;opacity:.85;direction:"+(en?"ltr":"rtl");
e.textContent=en?("👁 Site visits: "+f(d.visits)+" · Visitors: "+f(d.visitors)):("👁 زيارات الموقع: "+f(d.visits)+" · الزوار: "+f(d.visitors));ft.appendChild(e)}
var h=document.querySelector("header.hero");
if(isIdx&&h&&d.course){var k=document.createElement("div");k.className="vl-ccnt";
k.style.cssText="margin-top:10px;display:inline-flex;align-items:center;gap:6px;padding:3px 12px;border-radius:999px;background:rgba(0,0,0,.38);color:#fff;font-size:clamp(.78rem,1.2vw,.92rem);backdrop-filter:blur(2px)";
k.textContent=en?("👥 Visitors to this course: "+f(d.course.visitors)):("👥 زوار هذا المقرر: "+f(d.course.visitors));h.appendChild(k)}
}).catch(function(){});
}catch(e){}})();</script>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/report") return handleReport(request, env, ctx, url);
    if (url.pathname === "/admin/reports") return handleAdmin(request, env, url);

    if (url.pathname === "/api/hit" || url.pathname === "/api/stats") {
      try {
        const stub = env.COUNTER.get(env.COUNTER.idFromName("site"));
        let body, method = "GET";
        if (request.method === "POST") {
          method = "POST";
          body = await request.text();
          // old-style ping ("1"/"0") from pages cached before this update
          if (body === "1" || body === "0") body = JSON.stringify({ site: 1, siteNew: body === "1" ? 1 : 0 });
        }
        const r = await stub.fetch("https://counter/" + url.search, { method, body });
        return new Response(r.body, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
      } catch (e) {
        return Response.json({ error: "unavailable" }, { status: 503 });
      }
    }

    const res = await env.ASSETS.fetch(request);
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/html")) return res;
    try {
      return new HTMLRewriter().on("body", { element(el) { el.append(SCRIPT, { html: true }); } }).transform(res);
    } catch (e) {
      return res;
    }
  },
};
