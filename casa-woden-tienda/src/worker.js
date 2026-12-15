// Casa Woden en Cloudflare: sirve la página, guarda el catálogo y las fotos en KV
// y protege el panel de administración con la contraseña ADMIN_PASSWORD (secreto del Worker).
import { PRECIOS } from "./precios.js";
const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
const WEEK = 7 * 86400;
const sessionKey = (env) => hmac(env.ADMIN_PASSWORD, "casa-woden-session-v1"); // cambiar la contraseña cierra todas las sesiones
async function newSession(env) {
  const exp = Date.now() + WEEK * 1000;
  return `cw_s=${exp}.${await hmac(await sessionKey(env), String(exp))}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${WEEK}`;
}
async function authed(req, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = (req.headers.get("Cookie") || "").match(/(?:^|;\s*)cw_s=(\d+)\.([0-9a-f]{64})/);
  if (!m || +m[1] < Date.now()) return false;
  return same(m[2], await hmac(await sessionKey(env), m[1]));
}
const json = (o, status = 200, extra = {}) =>
  new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });


/* ---------- Mercado Pago Checkout Pro ----------
   El token va como secreto MP_ACCESS_TOKEN del Worker. Los precios salen del servidor, nunca del navegador. */
const CUPONES = { OLDMONEYWODEN: 10 };
const PROMO_HASTA = Date.parse("2026-12-26T03:00:00Z"); // Promo Navidad 20% OFF en toda la tienda
const LOOKS_NAVIDAD = {
  "Nochebuena": ["camisa-italia", "pantalon-vestir-ostara-corte-sastre-tvfsz"],
  "Brindis": ["polo-beige-jc5te", "pantalon-chino-de-lino"],
  "Año Nuevo": ["camisa-venecia", "bermuda-de-lino-vison"],
};
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
async function precios(env) {
  try {
    const v = await env.TIENDA.get("catalog");
    if (v) {
      const c = JSON.parse(v), m = {};
      (c.products || []).forEach((p) => { if (p && p.id && p.precio > 0 && p.estado !== "oculto") m[p.id] = { name: p.name, precio: +p.precio, foto: (p.fotos || [])[0] || "" }; });
      if (Object.keys(m).length) return m;
    }
  } catch {}
  return PRECIOS;
}
async function checkout(req, env) {
  if (!env.MP_ACCESS_TOKEN) return json({ code: "not_configured" }, 503);
  let b = {};
  try { b = await req.json(); } catch {}
  const list = Array.isArray(b.items) ? b.items.slice(0, 6) : [];
  if (!list.length) return json({ code: "empty" }, 400);
  const cat = await precios(env), origin = new URL(req.url).origin;
  const ids = list.map((i) => String(i.id || ""));
  if (ids.some((id) => !cat[id])) return json({ code: "unknown_product" }, 400);
  const look = clean(b.look, 40), xmas = LOOKS_NAVIDAD[look] && LOOKS_NAVIDAD[look].length === ids.length && LOOKS_NAVIDAD[look].every((id) => ids.includes(id));
  const cupon = clean(b.cupon, 30).toUpperCase(), promo = Date.now() < PROMO_HASTA && !xmas, off = promo || xmas ? 20 : CUPONES[cupon] || 0; // en la promo cada prenda va con 20% redondeado a $100, igual que la web
  const items = list.map((i) => {
    const p = cat[i.id], extra = [i.talle && "Talle " + clean(i.talle, 12), i.color && clean(i.color, 24)].filter(Boolean).join(" · ");
    return {
      id: i.id, title: clean(p.name + (extra ? " — " + extra : ""), 250), quantity: 1, currency_id: "ARS",
      unit_price: promo ? Math.round(p.precio * 0.8 / 100) * 100 : off ? Math.round(p.precio * (100 - off) / 100) : p.precio,
      ...(p.foto ? { picture_url: p.foto.startsWith("http") ? p.foto : origin + "/" + p.foto.replace(/^\//, "") } : {}),
    };
  });
  if (off && !promo) { // mismo redondeo que la web: total a $100, la diferencia va en la última prenda
    const tot = list.reduce((a, i) => a + cat[i.id].precio, 0), want = Math.round(tot * (100 - off) / 100 / 100) * 100;
    items[items.length - 1].unit_price += want - items.reduce((a, i) => a + i.unit_price, 0);
  }
  const ref = "CW-" + Date.now().toString(36).toUpperCase() + "-" + crypto.randomUUID().slice(0, 4).toUpperCase();
  const pref = {
    items, external_reference: ref, statement_descriptor: "CASA WODEN",
    back_urls: { success: origin + "/?pago=ok&ref=" + ref, failure: origin + "/?pago=error", pending: origin + "/?pago=pendiente&ref=" + ref },
    auto_return: "approved",
    metadata: { look: look || null, descuento: off ? (xmas ? "Navidad 20%" : cupon + " " + off + "%") : null },
  };
  const r = await fetch("https://api.mercadopago.com/checkout/preferences", {
    method: "POST", headers: { Authorization: "Bearer " + env.MP_ACCESS_TOKEN, "Content-Type": "application/json", "X-Idempotency-Key": ref },
    body: JSON.stringify(pref),
  });
  if (!r.ok) return json({ code: "mp_error", status: r.status }, 502);
  const d = await r.json();
  if (!d.init_point || !/^https:\/\/[a-z.]*mercadopago\.com/.test(d.init_point)) return json({ code: "mp_error" }, 502);
  return json({ url: d.init_point, ref });
}

async function api(req, env, path) {
  if (req.method !== "GET" && req.headers.get("X-CW") !== "1") return json({ code: "forbidden" }, 403);
  if (path === "/api/pago") return json({ mp: !!env.MP_ACCESS_TOKEN });
  if (path === "/api/checkout" && req.method === "POST") return checkout(req, env);
  if (path === "/api/me") return json({ ok: await authed(req, env), configured: !!env.ADMIN_PASSWORD });
  if (path === "/api/login" && req.method === "POST") {
    if (!env.ADMIN_PASSWORD) return json({ code: "not_configured" }, 503);
    const key = "fail:" + (req.headers.get("CF-Connecting-IP") || "x");
    const fails = +((await env.TIENDA.get(key)) || 0);
    if (fails >= 8) return json({ code: "rate_limited" }, 429);
    let body = {};
    try { body = await req.json(); } catch {}
    const ok = same(await hmac("cmp", String(body.password || "")), await hmac("cmp", env.ADMIN_PASSWORD));
    if (!ok) {
      await env.TIENDA.put(key, String(fails + 1), { expirationTtl: 900 });
      return json({ code: "bad_password" }, 401);
    }
    await env.TIENDA.delete(key);
    return json({ ok: true }, 200, { "set-cookie": await newSession(env) });
  }
  if (path === "/api/logout" && req.method === "POST")
    return json({ ok: true }, 200, { "set-cookie": "cw_s=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });

  if (!(await authed(req, env))) return json({ code: "not_writer" }, 401);

  if (path === "/api/catalog" && req.method === "PUT") {
    const text = await req.text();
    if (text.length > 5_000_000) return json({ code: "too_large" }, 413);
    let c;
    try { c = JSON.parse(text); } catch { return json({ code: "invalid_content" }, 400); }
    if (!c || !Array.isArray(c.products) || !Array.isArray(c.categories)) return json({ code: "invalid_content" }, 400);
    const prev = await env.TIENDA.get("catalog");
    if (prev) await env.TIENDA.put("catalog:anterior", prev); // copia de la versión anterior, por las dudas
    await env.TIENDA.put("catalog", JSON.stringify(c));
    return json({ ok: true });
  }
  if (path === "/api/upload" && req.method === "POST") {
    const type = (req.headers.get("content-type") || "").split(";")[0].trim();
    if (!/^image\/(webp|jpeg|png|gif|avif)$/.test(type)) return json({ code: "invalid_content" }, 415);
    const buf = await req.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > 10 * 1024 * 1024) return json({ code: "too_large" }, 413);
    const id = crypto.randomUUID();
    await env.TIENDA.put("img:" + id, buf, { metadata: { type } });
    return json({ id, url: "/img/" + id });
  }
  return json({ code: "not_found" }, 404);
}

export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    if (path === "/data/catalogo.json") {
      const v = await env.TIENDA.get("catalog");
      return v
        ? new Response(v, { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } })
        : json({ code: "not_found" }, 404);
    }
    if (path.startsWith("/img/")) {
      const id = path.slice(5);
      if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("No encontrado", { status: 404 });
      // Versión liviana (webp) si existe en public/img-opt
      const opt = await env.ASSETS.fetch(new Request(new URL("/img-opt/" + id + ".webp", req.url)));
      if (opt.ok) return new Response(opt.body, { headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" } });
      const { value, metadata } = await env.TIENDA.getWithMetadata("img:" + id, { type: "arrayBuffer" });
      if (!value) return new Response("No encontrado", { status: 404 });
      return new Response(value, {
        headers: { "content-type": (metadata && metadata.type) || "image/webp", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
      });
    }
    if (path.startsWith("/api/")) return api(req, env, path);
    if (path === "/admin" || path === "/admin/") return Response.redirect(new URL("/#admin", req.url).toString(), 302);
    return env.ASSETS.fetch(req);
  },
};
