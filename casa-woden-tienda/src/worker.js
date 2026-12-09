// Casa Woden en Cloudflare: sirve la página, guarda el catálogo y las fotos en KV
// y protege el panel de administración con la contraseña ADMIN_PASSWORD (secreto del Worker).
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

async function api(req, env, path) {
  if (req.method !== "GET" && req.headers.get("X-CW") !== "1") return json({ code: "forbidden" }, 403);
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
      const { value, metadata } = await env.TIENDA.getWithMetadata("img:" + id, { type: "arrayBuffer" });
      if (!value) return new Response("No encontrado", { status: 404 });
      return new Response(value, {
        headers: { "content-type": (metadata && metadata.type) || "image/webp", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
      });
    }
    if (path.startsWith("/api/")) return api(req, env, path);
    return env.ASSETS.fetch(req);
  },
};
