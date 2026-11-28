(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); } }
  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, val);
    } catch (_) { return null; }
  }
  function waUrl(text) {
    var c = data.contact || {};
    return "https://wa.me/" + (c.whatsapp || "") + "?text=" + encodeURIComponent(text || c.whatsappText || "");
  }

  /* ---------- SHA-256 (para comparar la clave sin guardarla en texto) ---------- */
  function sha256(str) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(str));
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (var s = 56; s >= 0; s -= 8) bytes.push(s >= 32 ? Math.floor(bitLen / Math.pow(2, s)) & 0xff : (bitLen >>> s) & 0xff);
    var w = new Array(64);
    var rotr = function (x, n) { return (x >>> n) | (x << (32 - n)); };
    for (var i = 0; i < bytes.length; i += 64) {
      for (var t = 0; t < 16; t++) w[t] = (bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3];
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (x) { return ("00000000" + (x >>> 0).toString(16)).slice(-8); }).join("");
  }

  /* ---------- Contacto ---------- */
  function initContact() {
    var c = data.contact || {};
    if (c.whatsapp) $$(".js-wa").forEach(function (a) { a.href = waUrl(); });
    if (c.instagram) $$(".js-ig").forEach(function (a) { a.href = c.instagram; });
    var y = $("#y"); if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Nav + botón flotante ---------- */
  function initNav() {
    var nav = $("#nav"), wa = $(".wa");
    function onScroll() {
      var y = window.scrollY;
      nav.classList.toggle("scrolled", y > 40);
      if (wa) wa.classList.toggle("show", y > window.innerHeight * 0.6);
    }
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Video del logo ---------- */
  function initLogoVideo() {
    var v = $("#logoVideo"), fig = v && v.closest(".logo-film"), btn = $("#replay");
    if (!v) return;
    v.addEventListener("ended", function () { fig.classList.add("ended"); });
    btn.addEventListener("click", function () {
      fig.classList.remove("ended");
      v.currentTime = 0;
      var p = v.play(); if (p && p.catch) p.catch(function () { fig.classList.add("ended"); });
    });
    var p = v.play();
    if (p && p.catch) p.catch(function () { fig.classList.add("ended"); });   // autoplay bloqueado: muestra el botón
  }

  /* ---------- Reveals ---------- */
  function initReveals() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add("in"); }); }, 6000);
  }

  /* ---------- Reloj ---------- */
  function initDial() {
    var dial = $("#dial"); if (!dial || dial.querySelector("i")) return;
    for (var i = 0; i < 12; i++) {
      var t = document.createElement("i");
      t.style.transform = "rotate(" + (i * 30) + "deg) translateY(calc(-1 * min(180px, 38vw) + 14px))";
      dial.appendChild(t);
    }
    function set() {
      var d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
      $("#hh").style.transform = "rotate(" + h * 30 + "deg)";
      $("#mh").style.transform = "rotate(" + m * 6 + "deg)";
      return s;
    }
    $("#sh").style.animationDelay = "-" + set() + "s";
    setInterval(set, 30000);
  }

  /* =========================================================
     COLECCIÓN + ACCESO MIEMBROS
     ========================================================= */
  var KEY = "woden-member";
  var pendingCat = null;
  function isMember() { return !!(data.access && store(KEY) === data.access.hash); }

  function money(n) {
    try { return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n); }
    catch (_) { return "$ " + n; }
  }

  function renderShelf(catId) {
    var cats = data.categories || [], products = data.products || [];
    var cat = cats.filter(function (c) { return c.id === catId; })[0] || cats[0];
    if (!cat) return;
    $$(".cat").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.cat === cat.id ? "true" : "false"); });
    var items = products.filter(function (p) { return p.cat === cat.id; });
    $("#shelfTitle").textContent = cat.name;
    $("#shelfCount").textContent = items.length + (items.length === 1 ? " pieza" : " piezas");
    $("#products").innerHTML = items.length ? items.map(function (p) {
      var media = p.foto
        ? '<img src="' + esc(p.foto) + '" alt="' + esc(p.name) + '" loading="lazy">'
        : '<span class="ph"><img src="assets/img/emblema.webp" alt="">Foto próximamente</span>';
      return '<article class="product">' +
        '<div class="product-media">' + media + (p.ejemplo ? '<span class="tag-ej">Ejemplo</span>' : "") + '</div>' +
        '<h4>' + esc(p.name) + '</h4>' +
        '<p class="detail">' + esc(p.detail) + '</p>' +
        '<div class="row"><span class="price">' + (p.precio ? money(p.precio) : "Consultar") + '</span>' +
        '<a class="ask" target="_blank" rel="noopener" href="' + esc(waUrl("Hola Casa Woden, quiero consultar por: " + p.name + " (" + cat.name + ")")) + '">Consultar</a></div>' +
        '</article>';
    }).join("") : '<p class="empty">Todavía no hay piezas cargadas en ' + esc(cat.name) + '.</p>';
    $("#shelf").hidden = false;
  }

  function applyAuth() {
    var member = isMember();
    document.documentElement.classList.toggle("is-member", member);
    var btn = $("#loginBtn"), who = $("#who");
    btn.textContent = member ? "Salir" : "Ingresar";
    who.hidden = !member;
    who.textContent = member ? "Miembro" : "";
    $("#colLogin").hidden = member;
    $("#colLead").textContent = member
      ? "Bienvenido. Elegí una categoría para ver las piezas disponibles."
      : "Elegí una categoría. Las piezas y precios se ven al ingresar con tu cuenta de miembro.";
    if (!member) { $("#shelf").hidden = true; $$(".cat").forEach(function (b) { b.setAttribute("aria-selected", "false"); }); }
  }

  function openLogin(cat) {
    pendingCat = cat || null;
    $("#lgError").hidden = true;
    $("#loginModal").hidden = false;
    setTimeout(function () { $("#lgUser").focus(); }, 50);
  }
  function closeLogin() { $("#loginModal").hidden = true; }

  function selectCat(id) {
    if (!isMember()) { openLogin(id); return; }
    renderShelf(id);
  }

  function initCollection() {
    // marcas visuales en las categorías (inicial grande y candado)
    $$(".cat").forEach(function (b) {
      var name = b.querySelector(".cat-name").textContent;
      b.setAttribute("data-initial", name.charAt(0));
      b.setAttribute("role", "tab");
      if (!b.querySelector(".lock")) {
        b.insertAdjacentHTML("afterbegin", '<span class="lock"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 9h-1V7a4 4 0 1 0-8 0v2H7a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2Zm-7-2a2 2 0 1 1 4 0v2h-4Z"/></svg>Miembros</span>');
      }
      b.addEventListener("click", function () { selectCat(b.dataset.cat); });
    });
    $$(".js-open-polos").forEach(function (a) { a.addEventListener("click", function () { selectCat("polos"); }); });
    $("#colLogin").addEventListener("click", function () { openLogin("remeras"); });
    $("#loginBtn").addEventListener("click", function () {
      if (isMember()) { store(KEY, null); applyAuth(); } else openLogin(null);
    });
    $$("[data-close]").forEach(function (el) { el.addEventListener("click", closeLogin); });
    addEventListener("keydown", function (e) { if (e.key === "Escape") closeLogin(); });

    $("#loginForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var u = $("#lgUser").value.trim().toLowerCase(), p = $("#lgPass").value;
      var ok = data.access && sha256(u + ":" + p + ":" + data.access.salt) === data.access.hash;
      if (!ok) { $("#lgError").hidden = false; $("#lgPass").select(); return; }
      store(KEY, data.access.hash);
      $("#lgPass").value = "";
      closeLogin();
      applyAuth();
      renderShelf(pendingCat || "remeras");
      $("#coleccion").scrollIntoView({ behavior: "smooth" });
    });

    applyAuth();
    if (isMember()) renderShelf("remeras");
  }

  function boot() {
    safe(initContact, "initContact");
    safe(initNav, "initNav");
    safe(initLogoVideo, "initLogoVideo");
    safe(initReveals, "initReveals");
    safe(initDial, "initDial");
    safe(initCollection, "initCollection");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
