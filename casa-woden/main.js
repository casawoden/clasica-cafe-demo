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
  // Loop con fundido: el logo se arma, queda quieto un momento, se funde y vuelve a empezar.
  function initLogoVideo() {
    var v = $("#logoVideo");
    if (!v) return;
    var HOLD = 2600, FADE = 700;
    v.addEventListener("ended", function () {
      setTimeout(function () {
        v.classList.add("is-fading");
        setTimeout(function () {
          v.currentTime = 0;
          var p = v.play(); if (p && p.catch) p.catch(function () {});
          v.classList.remove("is-fading");
        }, FADE);
      }, HOLD);
    });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  /* ---------- Texto del hero: entra palabra por palabra ---------- */
  function initHeroText() {
    var h = $(".split-words"); if (!h || h.dataset.done) return;
    h.dataset.done = "1";
    var i = 0;
    function wrap(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var s = document.createElement("span");
            s.className = "w"; s.textContent = part; s.style.animationDelay = (0.25 + i++ * 0.12) + "s";
            frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    }
    wrap(h);
    document.documentElement.classList.add("hero-anim");
  }

  /* ---------- Partículas doradas + luz que sigue al mouse + parallax ---------- */
  function initHeroFx() {
    var hero = $(".hero"), cv = $("#heroDust"), glow = $("#heroGlow"), copy = $("#heroCopy"), film = $(".logo-film");
    if (!hero || !cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, parts = [], mouse = { x: -9999, y: -9999, on: false }, visible = true;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var speed = reduced ? 0.35 : 1;

    function size() {
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(140, (W * H) / 9000));
      while (parts.length < n) parts.push(spawn(true));
      parts.length = n;
    }
    function spawn(anywhere) {
      return {
        x: Math.random() * W, y: anywhere ? Math.random() * H : H + 10,
        r: Math.random() * 1.6 + 0.4, vy: -(Math.random() * 0.35 + 0.08), vx: (Math.random() - 0.5) * 0.12,
        a: Math.random() * 0.6 + 0.2, tw: Math.random() * Math.PI * 2, dx: 0, dy: 0
      };
    }
    function onMove(e) {
      var r = hero.getBoundingClientRect(), pt = e.touches ? e.touches[0] : e;
      mouse.x = pt.clientX - r.left; mouse.y = pt.clientY - r.top; mouse.on = true;
      glow.style.setProperty("--gx", mouse.x + "px");
      glow.style.setProperty("--gy", mouse.y + "px");
      glow.classList.add("on");
    }
    function onLeave() { mouse.on = false; glow.classList.remove("on"); }
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("touchmove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(hero);
    addEventListener("resize", size);
    size();

    function frame(t) {
      requestAnimationFrame(frame);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += (p.vx + p.dx) * speed; p.y += (p.vy + p.dy) * speed;
        p.dx *= 0.94; p.dy *= 0.94;
        var glowBoost = 0;
        if (mouse.on) {
          var ddx = p.x - mouse.x, ddy = p.y - mouse.y, d2 = ddx * ddx + ddy * ddy, R = 140;
          if (d2 < R * R) {
            var d = Math.sqrt(d2) || 1, f = (1 - d / R);
            p.dx += (ddx / d) * f * 0.6; p.dy += (ddy / d) * f * 0.6;
            glowBoost = f;
          }
        }
        if (p.y < -10 || p.x < -10 || p.x > W + 10) parts[i] = p = spawn(false);
        var alpha = p.a * (0.6 + 0.4 * Math.sin(t / 600 + p.tw)) + glowBoost * 0.6;
        ctx.beginPath();
        ctx.fillStyle = "rgba(226,196,122," + Math.min(alpha, 1).toFixed(3) + ")";
        ctx.shadowColor = "rgba(214,180,106,.9)"; ctx.shadowBlur = 6 + glowBoost * 14;
        ctx.arc(p.x, p.y, p.r + glowBoost * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // parallax suave al hacer scroll
      var s = Math.min(window.scrollY / H, 1);
      if (film) { film.style.transform = "translateY(" + (s * 60) + "px) scale(" + (1 + s * 0.06) + ")"; film.style.opacity = 1 - s * 0.7; }
      if (copy) copy.style.transform = "translateY(" + (s * -30) + "px)";
    }
    requestAnimationFrame(frame);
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

  function productCard(p, catName) {
    var media = p.foto
      ? '<img src="' + esc(p.foto) + '" alt="' + esc(p.name) + '" loading="lazy">' +
        (p.foto2 ? '<img class="alt" src="' + esc(p.foto2) + '" alt="" loading="lazy">' : "")
      : '<span class="ph"><img src="assets/img/logo-transparente.webp" alt="">Foto próximamente</span>';
    return '<article class="product">' +
      '<div class="product-media">' + media + (p.ejemplo ? '<span class="tag-ej">Ejemplo</span>' : "") + '</div>' +
      '<h4>' + esc(p.name) + '</h4>' +
      '<p class="detail">' + esc(p.detail) + '</p>' +
      '<div class="row"><span class="price">' + (p.precio ? money(p.precio) : "") + '</span>' +
      '<a class="ask" target="_blank" rel="noopener" href="' + esc(waUrl("Hola Casa Woden, quiero consultar por: " + p.name + " · " + p.detail + " (" + catName + ")")) + '">' + (p.precio ? "Comprar" : "Consultar precio") + ' →</a></div>' +
      '</article>';
  }

  // Destacados: catálogo agrupado por sección, en el orden de las categorías
  function initCatalog() {
    var box = $("#catalog"); if (!box || box.children.length) return;
    var cats = data.categories || [], products = data.products || [];
    box.innerHTML = cats.map(function (c) {
      var items = products.filter(function (p) { return p.cat === c.id && p.destacado; });
      if (!items.length) return "";
      return '<div class="cat-row">' +
        '<div class="cat-row-head"><span class="cat-row-n">' + items.length + (items.length === 1 ? " pieza" : " piezas") + '</span>' +
        '<h3>' + esc(c.name) + '</h3><p>' + esc(c.note) + '</p>' +
        '<a class="see-all" href="#coleccion" data-cat="' + esc(c.id) + '">Ver todo →</a></div>' +
        '<div class="cat-row-items">' + items.map(function (p) { return productCard(p, c.name); }).join("") + '</div>' +
        '</div>';
    }).join("");
    $$(".see-all", box).forEach(function (a) {
      a.addEventListener("click", function () { var b = $('.cat[data-cat="' + a.dataset.cat + '"]'); if (b) b.click(); });
    });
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
      return productCard(p, cat.name);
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
    // Cualquier enlace con data-cat (lookbook, puntos de la foto) abre esa categoría
    $$("a[data-cat]").forEach(function (a) {
      if (a.closest(".reel")) return;
      a.addEventListener("click", function () { if (a.dataset.cat) renderShelf(a.dataset.cat); });
    });
    $$(".js-wa-text").forEach(function (a) { a.href = waUrl(a.dataset.text); });
    renderShelf("remeras");
  }

  /* =========================================================
     CARRUSEL CURVO 3D (interior de un cilindro)
     Unidades: 1440 de ancho en escritorio, 640 en celular.
     ========================================================= */
  function initReel() {
    var reel = $("#reel"); if (!reel) return;
    var cards = $$(".card", reel); if (!cards.length) return;
    var hero = $(".hero");
    reel.classList.add("is-live");

    var PITCH = 196, N = cards.length, LOOP = N * PITCH, AUTO = 50;   // 50 unidades por segundo
    var FW, C, R, u, W;
    var off = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, moved = 0, visible = true;

    function measure() {
      W = reel.clientWidth;
      FW = W <= 820 ? 640 : 1440;
      C = FW / 2; R = C - 14;
      u = W / FW;
      hero.style.setProperty("--u", u + "px");
    }
    function corner(p, a, b, r) {
      var ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1];
      var la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
      return [[p[0] + ax / la * r, p[1] + ay / la * r], [p[0] + bx / lb * r, p[1] + by / lb * r]];
    }
    function quadPath(pts, r) {
      var d = "";
      for (var k = 0; k < 4; k++) {
        var p = pts[k], prev = pts[(k + 3) % 4], next = pts[(k + 1) % 4];
        var c = corner(p, prev, next, r);
        d += (k === 0 ? "M" : "L") + c[0][0].toFixed(1) + " " + c[0][1].toFixed(1) +
             "Q" + p[0].toFixed(1) + " " + p[1].toFixed(1) + " " + c[1][0].toFixed(1) + " " + c[1][1].toFixed(1);
      }
      return "path('" + d + "Z')";
    }
    function layout() {
      for (var i = 0; i < N; i++) {
        var el = cards[i];
        var t = ((i * PITCH + off) % LOOP + LOOP) % LOOP - LOOP / 2;
        var x = C + t * (1 + 0.083 * Math.pow(t / R, 2));
        var d = Math.abs(x - C) / R;
        var w = 170 + 48 * d * d;
        var xl = x - w / 2, xr = x + w / 2;
        if (xr < -40 || xl > FW + 40) { el.style.visibility = "hidden"; continue; }
        el.style.visibility = "visible";
        var hl = 280 + 92 * Math.pow(Math.abs(xl - C) / R, 2.6);
        var hr = 280 + 92 * Math.pow(Math.abs(xr - C) / R, 2.6);
        var H = Math.max(hl, hr), yc = 220 - 12 * d * d;
        var wp = w * u, Hp = H * u;
        el.style.width = wp + "px";
        el.style.height = Hp + "px";
        el.style.transform = "translate(" + (xl * u).toFixed(1) + "px," + ((yc - H / 2) * u).toFixed(1) + "px)";
        el.style.clipPath = quadPath([
          [0, (H - hl) / 2 * u], [wp, (H - hr) / 2 * u], [wp, (H + hr) / 2 * u], [0, (H + hl) / 2 * u]
        ], 15 * u);
      }
    }

    // Arrastre con inercia
    reel.addEventListener("pointerdown", function (e) {
      dragging = true; moved = 0; vel = 0; lastX = e.clientX; lastT = performance.now();
      reel.classList.add("dragging");
      try { reel.setPointerCapture(e.pointerId); } catch (_) {}
    });
    reel.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var now = performance.now(), dx = (e.clientX - lastX) / u, dt = Math.max((now - lastT) / 1000, 0.001);
      off += dx; moved += Math.abs(dx);
      vel = 0.8 * vel + 0.2 * (dx / dt);
      lastX = e.clientX; lastT = now;
    });
    function release() { if (!dragging) return; dragging = false; reel.classList.remove("dragging"); }
    reel.addEventListener("pointerup", release);
    reel.addEventListener("pointercancel", release);
    reel.addEventListener("lostpointercapture", release);
    reel.addEventListener("dragstart", function (e) { e.preventDefault(); });

    // Un toque (sin arrastre) abre la categoría
    cards.forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (moved > 6) { e.preventDefault(); return; }
        var cat = el.dataset.cat;
        if (cat) { var b = $('.cat[data-cat="' + cat + '"]'); if (b) b.click(); }
      });
    });

    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(reel);
    addEventListener("resize", function () { measure(); layout(); });
    measure(); layout();

    // Reloj basado en tiempo (Web Animations si existe, si no performance.now)
    var clock = document.documentElement.animate ? document.documentElement.animate([], { duration: 1e9 }) : null;
    var prev = clock ? clock.currentTime : performance.now();
    function tick() {
      requestAnimationFrame(tick);
      var now = clock ? clock.currentTime : performance.now();
      var dt = Math.min(Math.max((now - prev) / 1000, 0), 0.05); prev = now;
      if (!visible) return;
      if (!dragging) {
        off += vel * dt;
        vel *= Math.pow(0.05, dt);          // la inercia decae ~95% por segundo
        off -= AUTO * dt;                    // deriva lenta de derecha a izquierda
      }
      layout();
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Logo animado del menú ----------
     El video tiene fondo transparente (WebM con canal alfa). Safari no lo soporta:
     ahí queda la imagen fija del emblema. */
  function initBrandVideo() {
    var link = $(".brand-logo"), v = $(".brand-video"); if (!link || !v) return;
    var ua = navigator.userAgent;
    var webkitOnly = /iPhone|iPad|iPod/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|Android/.test(ua));
    if (webkitOnly || !v.canPlayType('video/webm; codecs="vp9"')) { v.remove(); return; }
    v.addEventListener("playing", function () { link.classList.add("has-video"); });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  function boot() {
    safe(initContact, "initContact");
    safe(initNav, "initNav");
    safe(initBrandVideo, "initBrandVideo");
    safe(initLogoVideo, "initLogoVideo");
    safe(initHeroText, "initHeroText");
    safe(initHeroFx, "initHeroFx");
    safe(initReel, "initReel");
    safe(initReveals, "initReveals");
    safe(initDial, "initDial");
    safe(initCatalog, "initCatalog");
    safe(initCollection, "initCollection");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
