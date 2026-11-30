// vl.najmalhosiny.com — static site + visitor counter
// Counter = one Durable Object (no setup needed in the Cloudflare dashboard).
// Site totals: visits (one per browser session) and visitors (one per browser).
// Per course (e.g. "laser", "laser/lab"): the same two numbers for that course.
import { DurableObject } from "cloudflare:workers";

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
  async fetch(request, env) {
    const url = new URL(request.url);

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
