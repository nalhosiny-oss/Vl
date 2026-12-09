// vl.najmalhosiny.com — static site + visitor counter
// Counter = one Durable Object (no setup needed in the Cloudflare dashboard).
// Site totals: visits (one per browser session) and visitors (one per browser).
// Per course (e.g. "laser", "laser/lab"): the same two numbers for that course.
import { DurableObject } from "cloudflare:workers";
import { EmailMessage } from "cloudflare:email";
import { answerKey } from "./hw-answers.js";
import { validId, cleanId } from "../public/assets/hw-core.js";

// Personal homework answer key (instructor only): /admin/homework?key=<REPORT_KEY>
async function handleHomeworkAdmin(request, env, url) {
  const key = url.searchParams.get("key") || "";
  if (!env.REPORT_KEY || key !== env.REPORT_KEY)
    return new Response("<!doctype html><meta charset=utf-8><body dir=rtl style='font-family:Tahoma;padding:2em'>أضف مفتاح الصفحة إلى الرابط: /admin/homework?key=…</body>", { status: 403, headers: { "content-type": "text/html; charset=utf-8" } });
  if (url.searchParams.get("data") === "1") {
    const id = cleanId(url.searchParams.get("id"));
    const k = validId(id) ? answerKey(url.searchParams.get("hw") || "", id) : null;
    if (!k) return new Response("bad request", { status: 400 });
    return Response.json(k, { headers: { "cache-control": "no-store" } });
  }
  const u = new URL(url); u.pathname = "/hw-key"; u.search = "";
  const res = await env.ASSETS.fetch(new Request(u.toString()));
  return new Response(res.body, { status: res.status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}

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

// ---------------------------------------------------------------------------
// Live classroom voting ("التعلّم النشط"): /vote/<course>/<chapter>
//   students:  /vote/laser/2          teacher (projector): /vote/laser/2/teacher
// Questions live in public/vote/data/<course>-<chapter>.json.
// One Durable Object (SQLite) per chapter keeps every vote of every session
// ("run" = one class meeting / section), so results stay for later analysis.
// Teacher actions need the key VOTE_KEY (or REPORT_KEY if VOTE_KEY is not set),
// a secret in the Cloudflare dashboard, never in this repo.
const VOTE_EN = new Set(["phys1", "phys2"]);   // English-language courses get English vote pages
const VOTE_RE = /^\/vote\/([a-z0-9]{1,8})\/([0-9]{1,2})(\/teacher)?\/?$/;
const API_VOTE_RE = /^\/api\/vote\/([a-z0-9]{1,8})\/([0-9]{1,2})\/(state|vote|text|admin)$/;

export class Vote extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS st(k TEXT PRIMARY KEY, v TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS v(run INTEGER, q TEXT, round INTEGER, dev TEXT, ch INTEGER, t INTEGER, PRIMARY KEY(run,q,round,dev))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS tx(run INTEGER, q TEXT, dev TEXT, a1 TEXT, a2 TEXT, t INTEGER, PRIMARY KEY(run,q,dev))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS runs(run INTEGER PRIMARY KEY, label TEXT, t INTEGER)`);
  }
  _get() {
    const st = { run: 1, q: "", round: 1, open: 0, show: 0, reveal: 0 };
    for (const r of this.sql.exec("SELECT k,v FROM st").toArray()) st[r.k] = r.k === "q" ? r.v : +r.v;
    return st;
  }
  _set(o) { for (const [k, v] of Object.entries(o)) this.sql.exec("INSERT OR REPLACE INTO st(k,v) VALUES (?,?)", k, String(v)); }
  _counts(run, q) {
    const out = {};
    for (const r of this.sql.exec("SELECT round, ch, COUNT(*) AS n FROM v WHERE run=? AND q=? GROUP BY round, ch", run, q).toArray())
      (out[r.round] = out[r.round] || {})[r.ch] = r.n;
    return out;
  }
  async state(dev) {
    const st = this._get();
    const out = { ...st };
    if (st.q) {
      if (st.show) out.counts = this._counts(st.run, st.q);
      if (dev) {
        const m = this.sql.exec("SELECT ch FROM v WHERE run=? AND q=? AND round=? AND dev=?", st.run, st.q, st.round, dev).toArray();
        out.mine = m.length ? m[0].ch : null;
        out.sent = this.sql.exec("SELECT COUNT(*) AS n FROM tx WHERE run=? AND q=? AND dev=?", st.run, st.q, dev).one().n > 0;
      }
      out.total = this.sql.exec("SELECT COUNT(*) AS n FROM v WHERE run=? AND q=? AND round=?", st.run, st.q, st.round).one().n;
    }
    return out;
  }
  async vote(dev, q, round, ch) {
    const st = this._get();
    if (!st.open || st.q !== q || st.round !== round) return { ok: false, error: "closed" };
    this.sql.exec("INSERT OR REPLACE INTO v(run,q,round,dev,ch,t) VALUES (?,?,?,?,?,?)", st.run, q, round, dev, ch, Date.now());
    return { ok: true };
  }
  async text(dev, q, a1, a2) {
    const st = this._get();
    if (!st.open || st.q !== q) return { ok: false, error: "closed" };
    this.sql.exec("INSERT OR REPLACE INTO tx(run,q,dev,a1,a2,t) VALUES (?,?,?,?,?,?)", st.run, q, dev, a1, a2, Date.now());
    return { ok: true };
  }
  async admin(a) {
    const st = this._get();
    if (a.action === "set") this._set({ q: a.q || "", round: 1, open: 0, show: 0, reveal: 0 });
    else if (a.action === "open") this._set({ open: 1, show: 0, reveal: 0 });
    else if (a.action === "close") this._set({ open: 0 });
    else if (a.action === "show") this._set({ open: 0, show: 1 });
    else if (a.action === "hide") this._set({ show: 0, reveal: 0 });
    else if (a.action === "reveal") this._set({ open: 0, show: 1, reveal: 1 });
    else if (a.action === "round2") this._set({ round: 2, open: 1, show: 0, reveal: 0 });
    else if (a.action === "newrun") {
      const run = st.run + 1;
      this.sql.exec("INSERT OR REPLACE INTO runs(run,label,t) VALUES (?,?,?)", run, String(a.label || "").slice(0, 80), Date.now());
      this._set({ run, q: "", round: 1, open: 0, show: 0, reveal: 0 });
    }
    return this.report(this._get().run);
  }
  // "_config" instance only: teacher key (stored as SHA-256) + failed-attempt limit
  async cfgCheck(hash, ip, initial) {
    this.sql.exec(`CREATE TABLE IF NOT EXISTS fails(ip TEXT, t INTEGER)`);
    const now = Date.now();
    this.sql.exec("DELETE FROM fails WHERE t < ?", now - 600e3);
    if (this.sql.exec("SELECT COUNT(*) AS n FROM fails WHERE ip = ?", ip).one().n >= 10) return "locked";
    const row = this.sql.exec("SELECT v FROM st WHERE k = 'keyhash'").toArray();
    const saved = row.length ? row[0].v : initial;
    if (saved === hash) return "ok";
    this.sql.exec("INSERT INTO fails(ip,t) VALUES (?,?)", ip, now);
    return "bad";
  }
  async report(run) {
    const st = this._get();
    run = run || st.run;
    const counts = {};
    for (const r of this.sql.exec("SELECT q, round, ch, COUNT(*) AS n FROM v WHERE run=? GROUP BY q, round, ch", run).toArray())
      ((counts[r.q] = counts[r.q] || {})[r.round] = counts[r.q][r.round] || {})[r.ch] = r.n;
    const texts = {};
    for (const r of this.sql.exec("SELECT q, a1, a2, t FROM tx WHERE run=? ORDER BY t", run).toArray())
      (texts[r.q] = texts[r.q] || []).push({ a1: r.a1, a2: r.a2 });
    const runs = this.sql.exec("SELECT run, label, t FROM runs ORDER BY run").toArray();
    return { state: st, run, counts, texts, runs };
  }
}

// Teacher key: VOTE_KEY or REPORT_KEY (Cloudflare secrets), or the board key whose
// SHA-256 is below (10 wrong tries per IP locks for 10 minutes).
const VOTE_KEY_HASH = "d3bc45ae8749003d580205ce4af43a5ddc524b33a1fbdc61a25745b239b524a2";
async function teacherOk(env, request, key) {
  key = typeof key === "string" ? key : "";
  if (!key || key.length > 64) return false;
  if ((env.VOTE_KEY && key === env.VOTE_KEY) || (env.REPORT_KEY && key === env.REPORT_KEY)) return true;
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("vl-vote:" + key));
  const hash = [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
  const cfg = env.VOTE.get(env.VOTE.idFromName("_config"));
  return (await cfg.cfgCheck(hash, request.headers.get("cf-connecting-ip") || "", VOTE_KEY_HASH)) === "ok";
}

async function handleVoteApi(request, env, m) {
  const name = m[1] + "/" + m[2], kind = m[3];
  const stub = env.VOTE.get(env.VOTE.idFromName(name));
  const url = new URL(request.url);
  const nocache = { "cache-control": "no-store" };
  const dev = clip(url.searchParams.get("d"), 40);
  if (kind === "state") return Response.json(await stub.state(dev), { headers: nocache });
  if (request.method !== "POST") return new Response("method not allowed", { status: 405 });
  const b = await request.json().catch(() => ({}));
  const devB = clip(b.d, 40);
  if (kind === "vote") {
    const ch = +b.ch, round = +b.round;
    if (!devB || !(ch >= 0 && ch < 6) || !(round === 1 || round === 2)) return Response.json({ ok: false }, { status: 400 });
    return Response.json(await stub.vote(devB, clip(b.q, 20), round, ch), { headers: nocache });
  }
  if (kind === "text") {
    if (!devB) return Response.json({ ok: false }, { status: 400 });
    return Response.json(await stub.text(devB, clip(b.q, 20), clip(b.a1, 600), clip(b.a2, 600)), { headers: nocache });
  }
  // admin
  if (!(await teacherOk(env, request, b.key))) return Response.json({ ok: false, error: "key" }, { status: 403 });
  if (b.action === "report") return Response.json(await stub.report(+b.run || 0), { headers: nocache });
  return Response.json(await stub.admin({ action: clip(b.action, 20), q: clip(b.q, 20), label: b.label }), { headers: nocache });
}

async function serveVotePage(request, env, m) {
  const u = new URL(request.url);
  const en = VOTE_EN.has(m[1]) ? "-en" : "";
  u.pathname = (m[3] ? "/vote/teacher" : "/vote/student") + en;
  u.search = "";
  let res = await env.ASSETS.fetch(new Request(u.toString(), { headers: request.headers }));
  if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
    res = await env.ASSETS.fetch(new Request(new URL(res.headers.get("location"), u).toString()));
  }
  return new Response(res.body, { status: res.status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

// Script added to every page: counts the visit, then shows a small line in the
// footer (all pages except home) and a "visitors to this course" badge in the
// header of each course's main page.
const SCRIPT = `<script>(function(){try{
var p=location.pathname.replace(/\\/index(\\.html)?$/,"/").replace(/\\.html$/,"");
var seg=p.split("/").filter(Boolean);var home=seg.length===0;
var c=home?"":(seg[1]==="lab"?seg[0]+"/lab":seg[0]);
var isIdx=!home&&c!=="concepts"&&(p===("/"+c+"/")||p===("/"+c));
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

// ---------------------------------------------------------------------------
// Anonymous usage counts (no IP, no cookies, nothing personal), per month:
//  • page views of every course page, counted here when a page is opened;
//  • lab tabs opened inside the simulators, sent by public/assets/report.js.
// Private report for the instructor: /admin/usage?key=<REPORT_KEY>
export class Usage extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS u(m TEXT, p TEXT, t TEXT, n INTEGER, PRIMARY KEY(m,p,t))`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS lbl(p TEXT, t TEXT, l TEXT, PRIMARY KEY(p,t))`);
  }
  async hit(m, p, t, l) {
    this.sql.exec("INSERT INTO u(m,p,t,n) VALUES (?,?,?,1) ON CONFLICT(m,p,t) DO UPDATE SET n = n + 1", m, p, t);
    if (t && l) this.sql.exec("INSERT OR REPLACE INTO lbl(p,t,l) VALUES (?,?,?)", p, t, l);
  }
  async rows(from, to) {
    return {
      rows: this.sql.exec("SELECT p, t, SUM(n) AS n FROM u WHERE m >= ? AND m <= ? GROUP BY p, t", from, to).toArray(),
      labels: this.sql.exec("SELECT p, t, l FROM lbl").toArray(),
      months: this.sql.exec("SELECT DISTINCT m FROM u ORDER BY m").toArray().map((r) => r.m),
    };
  }
}

const BOT_RE = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|headless|lighthouse/i;
const PAGE_RE = /^\/[a-z0-9]{1,8}(\/lab)?\/([a-z0-9_]+)?$/;            // /laser/ , /laser/2 , /laser/lab/3
const SIM_RE = /^\/assets\/[a-z0-9]{1,8}\/(sim|lab|pp)\/[a-z0-9_]+$/;   // pages inside the course pages
const month = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 7);   // Riyadh month
const usageStub = (env) => env.USAGE.get(env.USAGE.idFromName("usage"));

function countPage(request, env, ctx, url) {
  if (!env.USAGE || request.method !== "GET" || request.headers.get("sec-fetch-mode") !== "navigate") return;
  if (BOT_RE.test(request.headers.get("user-agent") || "")) return;
  const p = url.pathname.replace(/\/index(\.html)?$/, "/").replace(/\.html$/, "");
  if (!PAGE_RE.test(p) || p.startsWith("/vote/") || p.startsWith("/admin/") || p.startsWith("/offline/")) return;
  ctx.waitUntil(usageStub(env).hit(month(), p, "", "").catch(() => {}));
}

async function handleUse(request, env) {
  if (request.method !== "POST" || !env.USAGE) return new Response(null, { status: 204 });
  if (BOT_RE.test(request.headers.get("user-agent") || "")) return new Response(null, { status: 204 });
  const b = await request.json().catch(() => null);
  if (!b) return new Response(null, { status: 204 });
  const p = clip(b.p, 120).replace(/\.html$/, ""), t = clip(b.t, 24);
  if (!SIM_RE.test(p) || !/^[A-Za-z0-9_-]{1,24}$/.test(t)) return new Response(null, { status: 204 });
  await usageStub(env).hit(month(), p, t, clip(b.l, 80));
  return new Response(null, { status: 204 });
}

async function handleUsageAdmin(request, env, url) {
  const key = url.searchParams.get("key") || "";
  if (!env.REPORT_KEY || key !== env.REPORT_KEY)
    return new Response("<!doctype html><meta charset=utf-8><body dir=rtl style='font-family:Tahoma;padding:2em'>أضف مفتاح الصفحة إلى الرابط: /admin/usage?key=…</body>", { status: 403, headers: { "content-type": "text/html; charset=utf-8" } });
  if (url.searchParams.get("data") === "1") {
    const from = /^\d{4}-\d{2}$/.test(url.searchParams.get("from") || "") ? url.searchParams.get("from") : "0000-00";
    const to = /^\d{4}-\d{2}$/.test(url.searchParams.get("to") || "") ? url.searchParams.get("to") : "9999-99";
    return Response.json(await usageStub(env).rows(from, to), { headers: { "cache-control": "no-store" } });
  }
  const u = new URL(url); u.pathname = "/usage-report"; u.search = "";
  const res = await env.ASSETS.fetch(new Request(u.toString()));
  return new Response(res.body, { status: res.status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
}

// Offline support: registers /sw.js and adds the «حمّل المقرر» button (public/assets/offline.js).
const OFFLINE = `<script src="/assets/offline.js" defer></script>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/report") return handleReport(request, env, ctx, url);
    if (url.pathname === "/admin/reports") return handleAdmin(request, env, url);
    if (url.pathname === "/admin/usage") return handleUsageAdmin(request, env, url);
    if (url.pathname === "/admin/homework") return handleHomeworkAdmin(request, env, url);
    if (url.pathname === "/hw-key" || url.pathname === "/hw-key.html") return new Response("not found", { status: 404 });
    if (url.pathname === "/api/use") return handleUse(request, env);
    if (url.pathname === "/usage-report" || url.pathname === "/usage-report.html") return new Response("not found", { status: 404 });

    let vm = url.pathname.match(API_VOTE_RE);
    if (vm) return handleVoteApi(request, env, vm);
    vm = url.pathname.match(VOTE_RE);
    if (vm) return serveVotePage(request, env, vm);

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

    countPage(request, env, ctx, url);
    const res = await env.ASSETS.fetch(request);
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/html")) return res;
    try {
      // search engines: every page gets a short description built from its own title (if it has none)
      let title = "", lang = "ar", hasDesc = false;
      return new HTMLRewriter()
        .on("html", { element(el) { lang = el.getAttribute("lang") || "ar"; } })
        .on("title", { text(t) { title += t.text; } })
        .on('meta[name="description"]', { element() { hasDesc = true; } })
        .on("head", { element(el) { el.onEndTag((end) => {
          const tt = title.replace(/\s+/g, " ").trim();
          if (hasDesc || !tt) return;
          const d = lang.startsWith("en")
            ? tt + " — interactive virtual physics lab by Prof. Najm Al-Hosiny, Taif University."
            : tt + " — معمل فيزياء افتراضي تفاعلي من معامل أ.د. نجم الحصيني، جامعة الطائف.";
          end.before(`<meta name="description" content="${esc(d)}">`, { html: true });
        }); } })
        .on("body", { element(el) { el.append(SCRIPT + OFFLINE, { html: true }); } })
        .transform(res);
    } catch (e) {
      return res;
    }
  },
};
