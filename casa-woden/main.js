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
     COLECCIÓN — abierta para todos
     ========================================================= */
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
  }

  function initCollection() {
    $$(".cat").forEach(function (b) {
      b.setAttribute("data-initial", b.querySelector(".cat-name").textContent.charAt(0));
      b.setAttribute("role", "tab");
      b.addEventListener("click", function () {
        renderShelf(b.dataset.cat);
        var sh = $("#shelf");
        if (sh && sh.getBoundingClientRect().top > window.innerHeight * 0.8) sh.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    $$(".js-open-polos").forEach(function (a) { a.addEventListener("click", function () { renderShelf("polos"); }); });
    renderShelf("remeras");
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
