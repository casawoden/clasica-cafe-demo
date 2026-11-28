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
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  // 0→1 entre a y b, con curva suave
  var span = function (p, a, b) { var t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function safe(fn, name) { try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); } }
  function waUrl(text) {
    var c = data.contact || {};
    return "https://wa.me/" + (c.whatsapp || "") + "?text=" + encodeURIComponent(text || c.whatsappText || "");
  }

  /* ---------- Contacto ---------- */
  function initContact() {
    var c = data.contact || {};
    $$(".js-wa").forEach(function (a) { a.href = waUrl(); });
    $$(".js-wa-text").forEach(function (a) { a.href = waUrl(a.dataset.text); });
    if (c.instagram) $$(".js-ig").forEach(function (a) { a.href = c.instagram; });
    var y = $("#y"); if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- Nav + botón flotante ---------- */
  function initNav() {
    var nav = $("#nav"), wa = $(".wa");
    function onScroll() {
      var y = window.scrollY;
      nav.classList.toggle("scrolled", y > 30);
      if (wa) wa.classList.toggle("show", y > window.innerHeight * 1.2);
    }
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Logo animado del menú (WebM transparente; Safari usa la imagen fija) ---------- */
  function initBrandVideo() {
    var link = $(".brand-logo"), v = $(".brand-video"); if (!link || !v) return;
    var ua = navigator.userAgent;
    var webkitOnly = /iPhone|iPad|iPod/.test(ua) || (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|Android/.test(ua));
    if (webkitOnly || !v.canPlayType('video/webm; codecs="vp9"')) { v.remove(); return; }
    v.addEventListener("playing", function () { link.classList.add("has-video"); });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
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

  /* =========================================================
     ESCENA DEL LOGO 3D
     El scroll dentro de la escena (330vh) maneja tres momentos:
     A) el logo de frente con "Casa Woden"
     B) gira 360° mostrando su espesor y se corre a un costado: "Elegancia clásica / Golf moderno"
     C) se acomoda y aparece quiénes somos
     ========================================================= */
  var stageState = { p: 0 };
  function stageProgress() {
    var st = $(".stage"); if (!st) return 0;
    var r = st.getBoundingClientRect();
    return clamp(-r.top / Math.max(st.offsetHeight - window.innerHeight, 1), 0, 1);
  }

  function initStageText() {
    var a = $(".st-a"), b = $(".st-b"), c = $(".st-c"), hint = $(".scroll-hint"), niche = $(".niche");
    var lines = $$(".st-line");
    function update() {
      var p = stageProgress(); stageState.p = p;
      var aOut = span(p, 0.08, 0.2);
      if (a) { a.style.opacity = 1 - aOut; a.style.transform = "translateY(" + (-aOut * 40) + "px)"; }
      if (niche) { var nOut = span(p, 0.14, 0.34); niche.style.opacity = 1 - nOut * 0.85; niche.style.transform = "scale(" + (1 + nOut * 0.08) + ")"; }
      if (hint) hint.style.opacity = 1 - span(p, 0.02, 0.08);
      var bIn = span(p, 0.26, 0.36), bOut = span(p, 0.56, 0.63);
      if (b) b.style.opacity = bIn * (1 - bOut);
      lines.forEach(function (l, i) {
        var k = span(p, 0.26 + i * 0.05, 0.38 + i * 0.05);
        l.style.transform = "translateY(" + ((1 - k) * 40 - bOut * 30) + "px)";
        l.style.opacity = k;
      });
      var cIn = span(p, 0.66, 0.78);
      if (c) { c.style.opacity = cIn; c.style.transform = "translateY(" + ((1 - cIn) * 36) + "px)"; c.style.pointerEvents = cIn > 0.5 ? "auto" : "none"; }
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
    renderer.toneMappingExposure = 1.15;
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.2);

    /* Entorno de estudio para los reflejos del oro: fondo crema, softboxes y una franja verde oscura que da contraste */
    var pmrem = new THREE.PMREMGenerator(renderer);
    var env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x3e3220, side: THREE.BackSide })));
    function box(w, h, color, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    }
    box(18, 6, 0xfff3dc, -6, 9, 6);
    box(4, 16, 0xfff8ea, 8, 1, 7);
    box(16, 5, 0x0f2016, 0, -6, 6);
    box(5, 12, 0x2a2216, -9, 0, 4);
    box(10, 10, 0xffffff, -10, 0, -6);
    box(3, 3, 0xffe2a8, 2, 3, 12);
    scene.environment = pmrem.fromScene(env, 0.035).texture;

    /* Geometría: el contorno vectorizado del logo, extruido con bisel */
    var shapes = shapesData.map(function (s) {
      var sh = new THREE.Shape(s.o.map(function (p) { return new THREE.Vector2(p[0], p[1]); }));
      s.h.forEach(function (h) { sh.holes.push(new THREE.Path(h.map(function (p) { return new THREE.Vector2(p[0], p[1]); }))); });
      return sh;
    });
    var geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 0.14, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.004, bevelSegments: 2, curveSegments: 1
    });
    geo.computeBoundingBox();
    var bb = geo.boundingBox;
    geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
    geo.computeVertexNormals();
    var face = new THREE.MeshStandardMaterial({ color: 0xd9a948, metalness: 1, roughness: 0.3 });
    var side = new THREE.MeshStandardMaterial({ color: 0x9c722c, metalness: 1, roughness: 0.42 });
    var logo = new THREE.Mesh(geo, [face, side]);
    var group = new THREE.Group(); group.add(logo); scene.add(group);

    /* Sombra suave debajo */
    var sc = document.createElement("canvas"); sc.width = sc.height = 256;
    var g = sc.getContext("2d"), grd = g.createRadialGradient(128, 128, 4, 128, 128, 128);
    grd.addColorStop(0, "rgba(60,48,26,0.42)"); grd.addColorStop(1, "rgba(60,48,26,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    shadow.position.y = -1.32; scene.add(shadow);

    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    var key = new THREE.DirectionalLight(0xfff1d6, 1.6); key.position.set(-3, 4, 5); scene.add(key);

    var layout = { x: 1.25, yA: 0.42, yBC: 0.1, s: 1 };
    function resize() {
      var w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var portrait = camera.aspect < 0.9;
      camera.fov = portrait ? 40 : 30;
      layout.x = portrait ? 0 : Math.min(1.35, 0.9 * camera.aspect);
      layout.yA = portrait ? 0.5 : 0.22;
      layout.yBC = portrait ? 0.75 : 0.05;
      layout.s = portrait ? 0.8 : 0.92;
      camera.updateProjectionMatrix();
    }
    resize(); addEventListener("resize", resize);

    var pointer = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
    addEventListener("pointermove", function (e) {
      pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });

    var visible = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe($(".stage"));

    var t0 = performance.now(), sp = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) return;
      var t = (now - t0) / 1000;
      var intro = 1 - Math.pow(1 - clamp(t / 1.8, 0, 1), 4);
      sp = lerp(sp, stageState.p, 0.12);           // scroll suavizado
      ptr.x = lerp(ptr.x, pointer.x, 0.06); ptr.y = lerp(ptr.y, pointer.y, 0.06);

      var move = span(sp, 0.18, 0.5);                // se corre al costado
      var spin = span(sp, 0.2, 0.62);                // giro completo mostrando el espesor
      var settle = span(sp, 0.62, 0.9);

      group.position.x = layout.x * move;
      group.position.y = lerp(layout.yA, layout.yBC, move) + Math.sin(t * 0.9) * 0.04 + (1 - intro) * -0.4;
      group.position.z = -spin * (1 - spin) * 2.2;  // se aleja un poco a mitad del giro
      group.rotation.y = lerp(-0.7, 0, intro) + spin * Math.PI * 2 + Math.sin(t * 0.5) * 0.12 * (1 - spin * (1 - spin) * 4) + ptr.x * 0.22 - settle * 0.28;
      group.rotation.x = ptr.y * 0.1 + Math.sin(t * 0.7) * 0.03;
      group.scale.setScalar(layout.s * lerp(0.86, 1, intro) * (1 - settle * 0.12));

      shadow.position.x = group.position.x;
      shadow.position.y = group.position.y - 1.32 * group.scale.x;
      shadow.material.opacity = 0.9 - Math.abs(Math.sin(group.rotation.y)) * 0.35;

      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    document.documentElement.classList.add("has-3d");
  }

  /* =========================================================
     CARRUSEL CURVO (interior de un cilindro)
     ========================================================= */
  function initReel() {
    var reel = $("#reel"); if (!reel) return;
    var cards = $$(".card", reel); if (!cards.length) return;
    reel.classList.add("is-live");
    var PITCH = 196, N = cards.length, LOOP = N * PITCH, AUTO = 45;
    var FW, C, R, u, W, off = 0, vel = 0, dragging = false, lastX = 0, lastT = 0, moved = 0, visible = true;

    function measure() {
      W = reel.clientWidth; FW = W <= 820 ? 640 : 1440; C = FW / 2; R = C - 14; u = W / FW;
      reel.style.setProperty("--u", u + "px");
    }
    function corner(p, a, b, r) {
      var ax = a[0] - p[0], ay = a[1] - p[1], bx = b[0] - p[0], by = b[1] - p[1];
      var la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
      return [[p[0] + ax / la * r, p[1] + ay / la * r], [p[0] + bx / lb * r, p[1] + by / lb * r]];
    }
    function quadPath(pts, r) {
      var d = "";
      for (var k = 0; k < 4; k++) {
        var c = corner(pts[k], pts[(k + 3) % 4], pts[(k + 1) % 4], r);
        d += (k ? "L" : "M") + c[0][0].toFixed(1) + " " + c[0][1].toFixed(1) + "Q" + pts[k][0].toFixed(1) + " " + pts[k][1].toFixed(1) + " " + c[1][0].toFixed(1) + " " + c[1][1].toFixed(1);
      }
      return "path('" + d + "Z')";
    }
    function layout() {
      for (var i = 0; i < N; i++) {
        var el = cards[i];
        var t = ((i * PITCH + off) % LOOP + LOOP) % LOOP - LOOP / 2;
        var x = C + t * (1 + 0.083 * Math.pow(t / R, 2));
        var d = Math.abs(x - C) / R, w = 170 + 48 * d * d, xl = x - w / 2, xr = x + w / 2;
        if (xr < -40 || xl > FW + 40) { el.style.visibility = "hidden"; continue; }
        el.style.visibility = "visible";
        var hl = 280 + 92 * Math.pow(Math.abs(xl - C) / R, 2.6), hr = 280 + 92 * Math.pow(Math.abs(xr - C) / R, 2.6);
        var H = Math.max(hl, hr), yc = 220 - 12 * d * d, wp = w * u;
        el.style.width = wp + "px"; el.style.height = H * u + "px";
        el.style.transform = "translate(" + (xl * u).toFixed(1) + "px," + ((yc - H / 2) * u).toFixed(1) + "px)";
        el.style.clipPath = quadPath([[0, (H - hl) / 2 * u], [wp, (H - hr) / 2 * u], [wp, (H + hr) / 2 * u], [0, (H + hl) / 2 * u]], 15 * u);
      }
    }
    reel.addEventListener("pointerdown", function (e) {
      dragging = true; moved = 0; vel = 0; lastX = e.clientX; lastT = performance.now();
      reel.classList.add("dragging"); try { reel.setPointerCapture(e.pointerId); } catch (_) {}
    });
    reel.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var now = performance.now(), dx = (e.clientX - lastX) / u, dt = Math.max((now - lastT) / 1000, 0.001);
      off += dx; moved += Math.abs(dx); vel = 0.8 * vel + 0.2 * (dx / dt); lastX = e.clientX; lastT = now;
    });
    function release() { if (!dragging) return; dragging = false; reel.classList.remove("dragging"); }
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { reel.addEventListener(ev, release); });
    reel.addEventListener("dragstart", function (e) { e.preventDefault(); });
    cards.forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (moved > 6) { e.preventDefault(); return; }
        if (el.dataset.cat) showCat(el.dataset.cat);
      });
    });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(reel);
    addEventListener("resize", function () { measure(); layout(); });
    measure(); layout();
    var clock = document.documentElement.animate ? document.documentElement.animate([], { duration: 1e9 }) : null;
    var prev = clock ? clock.currentTime : performance.now();
    function tick() {
      requestAnimationFrame(tick);
      var now = clock ? clock.currentTime : performance.now();
      var dt = Math.min(Math.max((now - prev) / 1000, 0), 0.05); prev = now;
      if (!visible) return;
      if (!dragging) { off += vel * dt; vel *= Math.pow(0.05, dt); off -= AUTO * dt; }
      layout();
    }
    requestAnimationFrame(tick);
  }

  /* =========================================================
     CATÁLOGO
     ========================================================= */
  function money(n) {
    try { return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n); }
    catch (_) { return "$ " + n; }
  }
  function catById(id) { return (data.categories || []).filter(function (c) { return c.id === id; })[0]; }
  function productCard(p, showCat) {
    var cat = catById(p.cat) || { name: "" };
    var media = p.foto
      ? '<img src="' + esc(p.foto) + '" alt="' + esc(p.name) + '" loading="lazy">' + (p.foto2 ? '<img class="alt" src="' + esc(p.foto2) + '" alt="" loading="lazy">' : "")
      : '<span class="ph"><img src="assets/img/logo-transparente.webp" alt="">Foto próximamente</span>';
    return '<article class="product">' +
      '<div class="product-media">' + media + (p.ejemplo ? '<span class="tag-ej">Ejemplo</span>' : "") + '</div>' +
      (showCat ? '<span class="p-cat">' + esc(cat.name) + '</span>' : "") +
      '<h4>' + esc(p.name) + '</h4><p class="detail">' + esc(p.detail) + '</p>' +
      '<div class="row"><span class="price">' + (p.precio ? money(p.precio) : "") + '</span>' +
      '<a class="ask" target="_blank" rel="noopener" href="' + esc(waUrl("Hola Casa Woden, quiero consultar por: " + p.name + " · " + p.detail + " (" + cat.name + ")")) + '">' + (p.precio ? "Comprar" : "Consultar precio") + ' →</a></div>' +
      '</article>';
  }
  function showCat(id) {
    var products = data.products || [], items, title, note;
    if (id === "destacados") {
      items = products.filter(function (p) { return p.destacado; });
      title = "Destacados"; note = "Selección de la temporada";
    } else {
      var c = catById(id) || { name: id, note: "" };
      items = products.filter(function (p) { return p.cat === id; });
      title = c.name; note = c.note || "";
    }
    $$(".cat-tab").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.cat === id ? "true" : "false"); });
    $("#shelfTitle").textContent = title;
    $("#shelfNote").textContent = items.length + (items.length === 1 ? " pieza" : " piezas") + (note ? " · " + note : "");
    $("#products").innerHTML = items.length
      ? items.map(function (p) { return productCard(p, id === "destacados"); }).join("")
      : '<p class="empty">Pronto vas a encontrar ' + esc(title.toLowerCase()) + ' acá.</p>';
  }
  function initCatalog() {
    $$(".cat-tab").forEach(function (b) {
      b.setAttribute("role", "tab");
      b.addEventListener("click", function () { showCat(b.dataset.cat); });
    });
    // enlaces con data-cat en toda la página (fuera del carrusel) abren esa sección
    $$("a[data-cat]").forEach(function (a) {
      if (a.closest(".reel")) return;
      a.addEventListener("click", function () { if (a.dataset.cat) showCat(a.dataset.cat); });
    });
    showCat("destacados");
  }

  function boot() {
    safe(initContact, "initContact");
    safe(initNav, "initNav");
    safe(initBrandVideo, "initBrandVideo");
    safe(initStageText, "initStageText");
    safe(initLogo3D, "initLogo3D");
    safe(initReveals, "initReveals");
    safe(initReel, "initReel");
    safe(initCatalog, "initCatalog");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
