(function () {
  "use strict";

  var data = window.__BRAND__ || {};
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[" + name + "] failed:", e); }
  }

  /* ---------- Contacto desde manifest ---------- */
  function initContact() {
    var c = data.contact || {};
    if (c.whatsapp) {
      var url = "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent(c.whatsappText || "");
      $$(".js-wa").forEach(function (a) { a.href = url; });
    }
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

  /* ---------- Reveals (threshold bajo + red de seguridad) ---------- */
  function initReveals() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
    setTimeout(function () { els.forEach(function (e) { e.classList.add("in"); }); }, 6000);
  }

  /* ---------- Reloj de la sección relojes ---------- */
  function initDial() {
    var dial = $("#dial"); if (!dial || dial.querySelector("i")) return;
    for (var i = 0; i < 12; i++) {
      var t = document.createElement("i");
      t.style.transform = "rotate(" + (i * 30) + "deg) translateY(calc(-1 * min(190px, 39vw) + 14px))";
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

  /* ---------- Intro con el video del logo ---------- */
  var introDone = false;
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    var el = $("#intro");
    document.documentElement.classList.remove("intro-playing");
    if (el) {
      el.classList.add("is-out");
      setTimeout(function () { el.classList.add("is-gone"); }, 1000);
    }
    try { sessionStorage.setItem("woden-intro", "1"); } catch (_) {}
    window.dispatchEvent(new Event("woden:intro-done"));
  }
  function initIntro() {
    var el = $("#intro"), v = $("#introVideo");
    var seen = false;
    try { seen = sessionStorage.getItem("woden-intro") === "1"; } catch (_) {}
    if (!el || !v || seen) {
      document.documentElement.classList.add("no-intro");
      introDone = true;
      return;
    }
    document.documentElement.classList.add("intro-playing");
    v.addEventListener("ended", finishIntro);
    v.addEventListener("error", finishIntro);
    $("#introSkip").addEventListener("click", finishIntro);
    var p = v.play();
    if (p && p.catch) p.catch(finishIntro);     // si el navegador bloquea el autoplay, vamos directo al sitio
    setTimeout(finishIntro, 6500);               // red de seguridad JS
  }

  /* =========================================================
     HERO 3D — monograma W dorado sobre un green, bandera y bola
     ========================================================= */
  function initHero3D() {
    var THREE = window.THREE, stage = $("#stage");
    if (!THREE || !stage) return;
    var test = document.createElement("canvas");
    if (!(test.getContext("webgl2") || test.getContext("webgl"))) return;

    var isMobile = window.innerWidth < 900 || /Mobi|Android/i.test(navigator.userAgent);
    var renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    stage.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x070e1c, 14, 30);
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

    /* --- Entorno para reflejos del oro (softboxes de estudio) --- */
    var pmrem = new THREE.PMREMGenerator(renderer);
    var envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16),
      new THREE.MeshBasicMaterial({ color: 0x0e1730, side: THREE.BackSide })));
    function softbox(w, h, color, x, y, z) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: color, side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m);
    }
    softbox(16, 5, 0xffe7bf, -6, 9, 4);   // luz cálida principal
    softbox(6, 10, 0xb9c8ff, 10, 2, -4);  // borde frío
    softbox(3, 14, 0xffe0a0, 4, 1, 10);   // franja vertical: da el brillo que recorre la W  // relleno bajo
    softbox(4, 4, 0xffffff, -9, 1, -8);
    scene.environment = pmrem.fromScene(envScene, 0.03).texture;

    /* --- Materiales --- */
    var gold = new THREE.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.2, clearcoat: 0.5, clearcoatRoughness: 0.15 });
    var goldSatin = new THREE.MeshStandardMaterial({ color: 0xd9b25a, metalness: 1, roughness: 0.32 });

    /* --- Logo Casa Woden en relieve dorado (W + Odín + cuervo) ---
       Se apilan capas del emblema para darle espesor; la del frente lleva relieve (bump). */
    var wGroup = new THREE.Group();
    wGroup.scale.setScalar(0.62);
    wGroup.position.set(0, 2.05, -0.2);
    wGroup.visible = false;
    scene.add(wGroup);
    new THREE.TextureLoader().load("assets/img/emblema-3d.webp", function (tex) {
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      var aspect = tex.image.width / tex.image.height;
      var H = 4.3, Wd = H * aspect;
      var geo = new THREE.PlaneGeometry(Wd, H);
      var LAYERS = isMobile ? 8 : 14, DEPTH = 0.16;
      for (var i = LAYERS - 1; i >= 0; i--) {
        var front = i === 0;
        var mat = new THREE.MeshStandardMaterial({
          map: tex, alphaTest: 0.5, side: THREE.DoubleSide,
          color: front ? 0xffe6b0 : 0x8a6a2c,
          metalness: 1, roughness: front ? 0.26 : 0.45,
          bumpMap: front ? tex : null, bumpScale: 0.018
        });
        var m = new THREE.Mesh(geo, mat);
        m.position.z = -i * (DEPTH / LAYERS);
        if (front || i === LAYERS - 1) {
          m.castShadow = true;
          m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 });
        }
        wGroup.add(m);
      }
      wGroup.visible = true;
    });

    /* --- Green: textura radial con franjas de corte muy sutiles --- */
    function greenTexture() {
      var c = document.createElement("canvas"); c.width = c.height = 1024;
      var g = c.getContext("2d");
      var rad = g.createRadialGradient(512, 512, 40, 512, 512, 512);
      rad.addColorStop(0, "#1d4a39"); rad.addColorStop(0.35, "#133528");
      rad.addColorStop(0.7, "#0b1d22"); rad.addColorStop(0.9, "#070e1c"); rad.addColorStop(1, "#070e1c");
      g.fillStyle = rad; g.fillRect(0, 0, 1024, 1024);
      g.globalAlpha = 0.05;
      for (var i = 0; i < 1024; i += 40) { g.fillStyle = (i / 40) % 2 ? "#ffffff" : "#000000"; g.fillRect(i, 0, 40, 1024); }
      g.globalAlpha = 1;
      var t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
      return t;
    }
    var green = new THREE.Mesh(new THREE.CircleGeometry(16, 128),
      new THREE.MeshStandardMaterial({ map: greenTexture(), roughness: 0.92, metalness: 0 }));
    green.rotation.x = -Math.PI / 2;
    green.rotation.z = 0.5;
    green.receiveShadow = true;
    scene.add(green);

    /* --- Hoyo con labio dorado --- */
    var HOLE = new THREE.Vector3(1.75, 0, 0.9);
    var cup = new THREE.Mesh(new THREE.CircleGeometry(0.17, 48), new THREE.MeshBasicMaterial({ color: 0x020408 }));
    cup.rotation.x = -Math.PI / 2; cup.position.copy(HOLE).setY(0.003); scene.add(cup);
    var lip = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.19, 48), goldSatin);
    lip.rotation.x = -Math.PI / 2; lip.position.copy(HOLE).setY(0.004); scene.add(lip);

    /* --- Bandera --- */
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.3, 12), goldSatin);
    pole.position.copy(HOLE).setY(1.15); pole.castShadow = true; scene.add(pole);
    var topBall = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), gold);
    topBall.position.copy(HOLE).setY(2.31); scene.add(topBall);
    var flagGeo = new THREE.PlaneGeometry(0.62, 0.38, 24, 8);
    flagGeo.translate(0.31, 0, 0);
    var flagBase = flagGeo.attributes.position.array.slice();
    var flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({
      color: 0xcf9f45, metalness: 1, roughness: 0.34, side: THREE.DoubleSide
    }));
    flag.position.copy(HOLE).setY(2.08); flag.position.x += 0.012;
    flag.castShadow = true; scene.add(flag);
    // ribete dorado en la bandera
    var trim = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.62, 0.38)),
      new THREE.LineBasicMaterial({ color: 0xf1dc9e }));
    trim.position.x = 0.31; flag.add(trim);

    /* --- Bola de golf con hoyuelos (bump map procedural) --- */
    function dimpleTexture() {
      var c = document.createElement("canvas"); c.width = 1024; c.height = 512;
      var g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, 1024, 512);
      for (var row = 0; row < 22; row++) {
        var y = (row + 0.5) * (512 / 22);
        var lat = Math.abs((y / 512) - 0.5) * Math.PI;           // compensa polos
        var count = Math.max(6, Math.round(44 * Math.cos(lat)));
        var r = 9;
        for (var i = 0; i < count; i++) {
          var x = (i + (row % 2) * 0.5) * (1024 / count);
          var grd = g.createRadialGradient(x, y, 1, x, y, r);
          grd.addColorStop(0, "#7a7a7a"); grd.addColorStop(1, "#ffffff");
          g.fillStyle = grd;
          g.beginPath(); g.ellipse(x, y, r / Math.max(0.25, Math.cos(lat)), r, 0, 0, Math.PI * 2); g.fill();
        }
      }
      return new THREE.CanvasTexture(c);
    }
    var BALL_R = 0.13;
    var ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 64, 48), new THREE.MeshPhysicalMaterial({
      color: 0xffffff, roughness: 0.32, emissive: 0x1c1c1c, clearcoat: 0.7, clearcoatRoughness: 0.25,
      bumpMap: dimpleTexture(), bumpScale: 0.012
    }));
    ball.castShadow = true;
    var BALL_START = new THREE.Vector3(-1.35, BALL_R, 2.05);
    ball.position.copy(BALL_START);
    scene.add(ball);

    /* --- Polvo dorado sutil (se omite con reduced-motion) --- */
    var dust = null;
    if (!reduced) {
      var N = isMobile ? 40 : 90, pos = new Float32Array(N * 3);
      for (var i = 0; i < N; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 1] = Math.random() * 5;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
      var dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xe2c77f, size: 0.022, transparent: true, opacity: 0.55, depthWrite: false }));
      scene.add(dust);
    }

    /* --- Luces --- */
    scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x0b1a14, 0.35));
    var key = new THREE.SpotLight(0xfff0d6, 2.4, 30, Math.PI / 6.5, 0.6, 1.2);
    key.position.set(-4.5, 8, 5);
    key.target.position.set(0.3, 0.5, 0.6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0004;
    key.shadow.radius = 6;
    scene.add(key, key.target);
    var rim = new THREE.DirectionalLight(0x8fa8ff, 0.9);
    rim.position.set(4, 3, -6);
    var fill = new THREE.DirectionalLight(0xfff3e0, 0.55);
    fill.position.set(1, 2.5, 9);
    scene.add(rim, fill);

    /* --- Cámara responsiva --- */
    var base = { y: 2.1, z: 8.6, look: 1.35, wy: 2.05 };
    function placeHole(x, z) {
      HOLE.set(x, 0, z);
      cup.position.set(x, 0.003, z); lip.position.set(x, 0.004, z);
      pole.position.set(x, 1.15, z); topBall.position.set(x, 2.31, z);
      flag.position.set(x + 0.012, 2.08, z);
    }
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      var portrait = camera.aspect < 0.9;
      // En vertical: monograma más chico, bandera más cerca del centro, lente más abierta
      camera.fov = portrait ? 46 : 34;
      wGroup.scale.setScalar(portrait ? 0.46 : 0.62);
      placeHole(portrait ? 0.8 : 1.75, portrait ? 1.5 : 0.9);
      BALL_START.set(portrait ? -0.6 : -1.35, BALL_R, portrait ? 2.9 : 2.05);
      base.z = portrait ? 9.2 : 8.6;
      base.y = portrait ? 2.5 : 2.1;
      base.look = portrait ? 1.0 : 1.35;
      base.wy = portrait ? 2.5 : 2.05;
      camera.updateProjectionMatrix();
    }
    resize();
    addEventListener("resize", resize);

    /* --- Interacción --- */
    var pointer = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
    addEventListener("pointermove", function (e) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(stage);
    }

    /* --- Animación (un solo rAF) --- */
    var clock = new THREE.Clock(), t0 = introDone ? performance.now() : Infinity;
    window.addEventListener("woden:intro-done", function () { t0 = performance.now(); });
    var easeOut = function (x) { return 1 - Math.pow(1 - x, 4); };
    var lerp = function (a, b, k) { return a + (b - a) * k; };

    function frame() {
      requestAnimationFrame(frame);
      if (!visible) return;
      var t = clock.getElapsedTime();
      var intro = easeOut(Math.min(Math.max((performance.now() - t0) / 2200, 0), 1));
      var p = Math.min(Math.max(window.scrollY / (window.innerHeight * 0.8), 0), 1);   // progreso de scroll del hero

      ptr.x = lerp(ptr.x, pointer.x, 0.05);
      ptr.y = lerp(ptr.y, pointer.y, 0.05);

      // Monograma: entra desde abajo girando, luego flota
      wGroup.position.y = lerp(base.wy - 1.4, base.wy, intro) + Math.sin(t * 0.9) * 0.05 + p * 0.6;
      wGroup.rotation.y = lerp(-1.4, 0, intro) + Math.sin(t * 0.35) * 0.22 + ptr.x * 0.25;
      wGroup.rotation.x = ptr.y * 0.08;

      // Bandera ondeando
      var a = flagGeo.attributes.position.array;
      for (var i = 0; i < a.length; i += 3) {
        var x = flagBase[i];
        a[i + 2] = Math.sin(x * 7 - t * 3.2) * 0.035 * (x / 0.62) + Math.sin(flagBase[i + 1] * 6 + t * 2) * 0.008 * (x / 0.62);
      }
      flagGeo.attributes.position.needsUpdate = true;
      flagGeo.computeVertexNormals();

      // Bola: al hacer scroll rueda hacia el hoyo y cae adentro
      var k = Math.min(p / 0.8, 1), ke = 1 - Math.pow(1 - k, 2);
      var target = HOLE.clone();
      var prevX = ball.position.x, prevZ = ball.position.z;
      ball.position.x = lerp(BALL_START.x, target.x, ke);
      ball.position.z = lerp(BALL_START.z, target.z, ke) + Math.sin(ke * Math.PI) * 0.25;   // leve quiebre del green
      ball.position.y = BALL_R - (p > 0.8 ? Math.min((p - 0.8) / 0.2, 1) * 0.3 : 0);
      var dx = ball.position.x - prevX, dz = ball.position.z - prevZ;
      ball.rotation.z -= dx / BALL_R;
      ball.rotation.x += dz / BALL_R;

      if (dust) { dust.rotation.y = t * 0.02; dust.position.y = Math.sin(t * 0.3) * 0.1; }

      // Cámara: leve paralaje con el mouse y descenso hacia el hoyo con el scroll
      camera.position.x = ptr.x * 0.45 + p * 0.6;
      camera.position.y = base.y - ptr.y * 0.2 - p * 0.9 + (1 - intro) * 0.6;
      camera.position.z = base.z - p * 2.2 + (1 - intro) * 1.4;
      camera.lookAt(p * 0.8, base.look - p * 0.6, 0.3 * p);

      renderer.render(scene, camera);
    }
    frame();
    document.documentElement.classList.add("has-3d");
  }

  function boot() {
    document.documentElement.classList.add("js");
    safe(initIntro, "initIntro");
    safe(initContact, "initContact");
    safe(initNav, "initNav");
    safe(initReveals, "initReveals");
    safe(initDial, "initDial");
    safe(initHero3D, "initHero3D");
    document.documentElement.classList.add("is-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
