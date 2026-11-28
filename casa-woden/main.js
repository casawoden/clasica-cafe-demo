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
      var st = document.getElementById("stage"); var lim = st ? st.offsetTop + st.offsetHeight - 120 : 40;
      nav.classList.toggle("scrolled", y > lim);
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
    var hero = $(".stage-sticky") || $(".hero"), cv = $("#heroDust"), glow = $("#heroGlow"), copy = $("#heroCopy"), film = $(".logo-film");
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
    var pid = (data.products || []).indexOf(p);
    var media = p.foto
      ? '<img src="' + esc(p.foto) + '" alt="' + esc(p.name) + '" loading="lazy">' +
        (p.foto2 ? '<img class="alt" src="' + esc(p.foto2) + '" alt="" loading="lazy">' : "")
      : '<span class="ph"><img src="assets/img/logo-transparente.webp" alt="">Foto próximamente</span>';
    var sizes = (p.talles && p.talles.length) ? '<div class="sizes-mini">' + p.talles.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" : "";
    return '<article class="product" data-pid="' + pid + '" tabindex="0" role="button" aria-label="Ver ficha de ' + esc(p.name) + '">' +
      '<div class="product-media">' + media + (p.ejemplo ? '<span class="tag-ej">Ejemplo</span>' : "") + '</div>' +
      (p.ref ? '<span class="ref">Ref. ' + esc(p.ref) + '</span>' : "") +
      '<h4>' + esc(p.name) + '</h4>' +
      '<p class="detail">' + esc(p.detail) + '</p>' + sizes +
      '<div class="row"><span class="price">' + (p.precio ? money(p.precio) : "") + '</span>' +
      '<span class="more">Ver ficha →</span></div>' +
      '</article>';
  }

  /* ---------- Ficha de producto ---------- */
  function openProduct(pid) {
    var p = (data.products || [])[pid]; if (!p) return;
    var cat = (data.categories || []).filter(function (c) { return c.id === p.cat; })[0] || { name: "" };
    var m = $("#pmodal"), size = null;
    var fotos = [p.foto, p.foto2].concat(p.fotos || []).filter(Boolean);
    var img = $("#pmImg");
    function show(i) {
      if (fotos.length) { img.src = fotos[i]; img.className = ""; img.alt = p.name; }
      else { img.src = "assets/img/logo-transparente.webp"; img.className = "ph"; img.alt = ""; }
      $$("#pmThumbs button").forEach(function (b, k) { b.setAttribute("aria-current", k === i ? "true" : "false"); });
    }
    $("#pmThumbs").innerHTML = fotos.length > 1 ? fotos.map(function (f, i) { return '<button type="button" data-i="' + i + '" aria-label="Foto ' + (i + 1) + '"><img src="' + esc(f) + '" alt=""></button>'; }).join("") : "";
    $$("#pmThumbs button").forEach(function (b) { b.addEventListener("click", function () { show(+b.dataset.i); }); });
    show(0);
    $("#pmCat").textContent = cat.name;
    $("#pmName").textContent = p.name;
    $("#pmRef").textContent = p.ref ? "Ref. " + p.ref : "";
    $("#pmPrice").textContent = p.precio ? money(p.precio) : "Precio a consultar";
    $("#pmDesc").textContent = p.desc || p.detail || "";
    var specs = [["Material", p.material], ["Colores", (p.colores || []).join(", ")], ["Calce", p.calce], ["Cuidados", p.cuidados]];
    if (!p.material && !p.colores) specs.unshift(["Detalle", p.detail]);
    $("#pmSpecs").innerHTML = specs.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    var box = $("#pmSizes");
    if (p.talles && p.talles.length) {
      box.innerHTML = p.talles.map(function (t) { return '<button type="button" aria-pressed="false">' + esc(t) + "</button>"; }).join("");
      $$("button", box).forEach(function (b) {
        b.addEventListener("click", function () {
          $$("button", box).forEach(function (o) { o.setAttribute("aria-pressed", "false"); });
          b.setAttribute("aria-pressed", "true"); size = b.textContent; cta();
        });
      });
      if (p.talles.length === 1) { $("button", box).setAttribute("aria-pressed", "true"); size = p.talles[0]; }
    } else {
      box.innerHTML = '<span class="pm-ask">Consultanos los talles disponibles.</span>';
    }
    function cta() {
      var txt = "Hola Casa Woden, quiero consultar por: " + p.name + (p.ref ? " (Ref. " + p.ref + ")" : "") + (size ? " · talle " + size : "") + ".";
      var a = $("#pmCta"); a.href = waUrl(txt);
      a.textContent = size ? "Consultar talle " + size + " por WhatsApp" : "Consultar por WhatsApp";
    }
    cta();
    m.hidden = false; document.body.style.overflow = "hidden";
    setTimeout(function () { $(".pmodal-x").focus(); }, 30);
  }
  function closeProduct() { var m = $("#pmodal"); if (m && !m.hidden) { m.hidden = true; document.body.style.overflow = ""; } }
  function initProductModal() {
    document.addEventListener("click", function (e) {
      var card = e.target.closest && e.target.closest(".product[data-pid]");
      if (card) { openProduct(+card.dataset.pid); return; }
      if (e.target.closest && e.target.closest("[data-close]")) closeProduct();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeProduct();
      if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".product[data-pid]")) { e.preventDefault(); openProduct(+e.target.dataset.pid); }
    });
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

  /* =========================================================
     INICIO: LOGO 3D DINÁMICO
     El scroll dentro del bloque (300vh) maneja tres momentos:
     A) el logo de frente con CASA WODEN · ARGENTINA
     B) gira 360° mostrando el canto dorado y se corre: "Elegancia clásica / Golf moderno"
     C) se acomoda y aparece quiénes somos
     ========================================================= */
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var span = function (p, a, b) { var t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var stageP = 0;
  function stageProgress() {
    var st = $("#stage"); if (!st) return 0;
    var r = st.getBoundingClientRect();
    return clamp(-r.top / Math.max(st.offsetHeight - window.innerHeight, 1), 0, 1);
  }
  function initStageText() {
    var a = $(".st-a"), b = $(".st-b"), c = $(".st-c"), hint = $(".scroll-hint"), lines = $$(".st-line");
    if (!a) return;
    function update() {
      var p = stageProgress(); stageP = p;
      var aOut = span(p, 0.08, 0.2);
      a.style.opacity = 1 - aOut; a.style.transform = "translateY(" + (-aOut * 40) + "px)";
      if (hint) hint.style.opacity = 1 - span(p, 0.02, 0.08);
      var bIn = span(p, 0.26, 0.36), bOut = span(p, 0.58, 0.65);
      b.style.opacity = bIn * (1 - bOut);
      lines.forEach(function (l, i) {
        var k = span(p, 0.26 + i * 0.05, 0.38 + i * 0.05);
        l.style.transform = "translateY(" + ((1 - k) * 40 - bOut * 30) + "px)"; l.style.opacity = k;
      });
      var cIn = span(p, 0.68, 0.8);
      c.style.opacity = cIn; c.style.transform = "translateY(" + ((1 - cIn) * 36) + "px)";
    }
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
  }

  function initLogo3D() {
    var THREE = window.THREE, host = $("#stageCanvas"), shapesData = window.__LOGO_SHAPES__;
    if (!THREE || !host || !shapesData) return;
    var test = document.createElement("canvas");
    if (!(test.getContext("webgl2") || test.getContext("webgl"))) return;
    var isMobile = window.innerWidth < 760 || /Mobi|Android/i.test(navigator.userAgent);
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.75 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    // estudio oscuro con luces cálidas: el oro brilla sobre el azul de la marca
    var pmrem = new THREE.PMREMGenerator(renderer), env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x0b1426, side: THREE.BackSide })));
    function box(w, h, color, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    }
    box(16, 5, 0xfff0cc, -6, 9, 5); box(3, 14, 0xffe0a0, 6, 1, 9); box(6, 10, 0xb9c8ff, 10, 2, -4); box(4, 4, 0xffffff, -9, 1, -8);
    scene.environment = pmrem.fromScene(env, 0.035).texture;

    var shapes = shapesData.map(function (s) {
      var sh = new THREE.Shape(s.o.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
      s.h.forEach(function (h) { sh.holes.push(new THREE.Path(h.map(function (p) { return new THREE.Vector2(p[0], p[1]); }))); });
      return sh;
    });
    var geo = new THREE.ExtrudeGeometry(shapes, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.003, bevelSegments: 2, curveSegments: 1 });
    geo.computeBoundingBox();
    var bb = geo.boundingBox, w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
    // UV del frente = arte original del logo
    var pos = geo.attributes.position, uv = geo.attributes.uv;
    for (var i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - bb.min.x) / w, (pos.getY(i) - bb.min.y) / h);
    uv.needsUpdate = true;
    geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
    geo.computeVertexNormals();

    var face = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.38 });
    var side = new THREE.MeshStandardMaterial({ color: 0xd8aa4c, metalness: 1, roughness: 0.24 });
    new THREE.TextureLoader().load("assets/img/emblema-cara.webp", function (t) {
      t.encoding = THREE.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      face.map = t; face.needsUpdate = true;
    });
    var logo = new THREE.Mesh(geo, [face, side]);
    var group = new THREE.Group(); group.add(logo); scene.add(group);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    var key = new THREE.DirectionalLight(0xfff1d6, 1.4); key.position.set(-3, 4, 5); scene.add(key);
    var rim = new THREE.DirectionalLight(0x9fb4ff, 0.6); rim.position.set(4, 2, -5); scene.add(rim);

    var L = { x: 1.25, yA: 0.35, yBC: 0.05, s: 1 };
    function resize() {
      var cw = host.clientWidth, ch = host.clientHeight;
      renderer.setSize(cw, ch, false); camera.aspect = cw / ch;
      var portrait = camera.aspect < 0.9;
      camera.fov = portrait ? 40 : 30;
      L.x = portrait ? 0 : Math.min(1.35, 0.9 * camera.aspect);
      L.yA = portrait ? 0.45 : 0.32; L.yBC = portrait ? 0.7 : 0.05; L.s = portrait ? 0.8 : 0.95;
      camera.updateProjectionMatrix();
    }
    resize(); addEventListener("resize", resize);
    var pointer = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
    addEventListener("pointermove", function (e) { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe($("#stage"));
    var t0 = performance.now(), sp = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) return;
      var t = (now - t0) / 1000, intro = 1 - Math.pow(1 - clamp(t / 1.8, 0, 1), 4);
      sp = lerp(sp, stageP, 0.12);
      ptr.x = lerp(ptr.x, pointer.x, 0.06); ptr.y = lerp(ptr.y, pointer.y, 0.06);
      var move = span(sp, 0.18, 0.5), spin = span(sp, 0.2, 0.62), settle = span(sp, 0.62, 0.9);
      group.position.x = L.x * move;
      group.position.y = lerp(L.yA, L.yBC, move) + Math.sin(t * 0.9) * 0.04 + (1 - intro) * -0.4;
      group.position.z = -spin * (1 - spin) * 2.2;
      group.rotation.y = lerp(-0.7, 0, intro) + spin * Math.PI * 2 + Math.sin(t * 0.5) * 0.12 * (1 - spin * (1 - spin) * 4) + ptr.x * 0.22 - settle * 0.28;
      group.rotation.x = ptr.y * 0.1 + Math.sin(t * 0.7) * 0.03;
      group.scale.setScalar(L.s * lerp(0.86, 1, intro) * (1 - settle * 0.12));
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    document.documentElement.classList.add("has-3d");
  }

  function boot() {
    safe(initContact, "initContact");
    safe(initNav, "initNav");
    safe(initBrandVideo, "initBrandVideo");
    safe(initLogoVideo, "initLogoVideo");
    safe(initHeroText, "initHeroText");
    safe(initHeroFx, "initHeroFx");
    safe(initStageText, "initStageText");
    safe(initLogo3D, "initLogo3D");
    safe(initProductModal, "initProductModal");
    safe(initReel, "initReel");
    safe(initReveals, "initReveals");
    safe(initDial, "initDial");
    safe(initCatalog, "initCatalog");
    safe(initCollection, "initCollection");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
