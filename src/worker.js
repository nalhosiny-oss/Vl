// vl.najmalhosiny.com — static site + visitor counter
// Counter = one Durable Object (no setup needed in the Cloudflare dashboard).
import { DurableObject } from "cloudflare:workers";

export class Counter extends DurableObject {
  async fetch(request) {
    const s = this.ctx.storage;
    let visits = (await s.get("visits")) || 0;
    let visitors = (await s.get("visitors")) || 0;
    if (request.method === "POST") {
      const nv = (await request.text()) === "1";
      visits += 1;
      if (nv) visitors += 1;
      await s.put({ visits, visitors });
    }
    return Response.json({ visits, visitors });
  }
}

// Tiny script added to every page: one visit per browser session,
// one visitor per browser (kept on the device).
const PING = `<script>(function(){try{if(sessionStorage.getItem("vl_s"))return;sessionStorage.setItem("vl_s","1");var nv=!localStorage.getItem("vl_v");if(nv)localStorage.setItem("vl_v","1");fetch("/api/hit",{method:"POST",body:nv?"1":"0",keepalive:true}).catch(function(){})}catch(e){}})();</script>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/hit" || url.pathname === "/api/stats") {
      try {
        const stub = env.COUNTER.get(env.COUNTER.idFromName("site"));
        const method = url.pathname === "/api/hit" && request.method === "POST" ? "POST" : "GET";
        const r = await stub.fetch("https://counter/", { method, body: method === "POST" ? await request.text() : undefined });
        return new Response(r.body, { headers: { "content-type": "application/json", "cache-control": "no-store" } });
      } catch (e) {
        return Response.json({ error: "unavailable" }, { status: 503 });
      }
    }

    const res = await env.ASSETS.fetch(request);
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/html")) return res;
    try {
      return new HTMLRewriter().on("body", { element(el) { el.append(PING, { html: true }); } }).transform(res);
    } catch (e) {
      return res;
    }
  },
};
