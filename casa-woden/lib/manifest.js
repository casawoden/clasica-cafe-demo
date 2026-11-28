(function () {
  "use strict";
  /* ==========================================================
     DATOS DE CASA WODEN — editá acá, la página se actualiza sola.
     - contact: WhatsApp e Instagram.
     - categories: las secciones de la colección.
     - products: tus piezas. Las que dicen "ejemplo: true" son de muestra:
       reemplazalas por las reales (nombre, detalle, precio, foto).
       precio: número en pesos, o null para mostrar "Consultar".
       foto: ruta a la imagen, ej. "assets/img/polo-azul.webp", o null.
     ========================================================== */
  window.__BRAND__ = {
    name: "Casa Woden",
    tagline: "Presencia, curada para vos.",
    contact: {
      whatsapp: "549XXXXXXXXXX",            // formato internacional, sin + ni espacios
      whatsappText: "Hola Casa Woden, quiero agendar una sesión privada.",
      instagram: "https://instagram.com/",
      city: "Bahía Blanca, Argentina"
    },
    categories: [
      { id: "remeras",     name: "Remeras",     note: "Algodón peinado, cortes limpios" },
      { id: "polos",       name: "Polos",       note: "Piqué y Línea Golf" },
      { id: "camisas",     name: "Camisas",     note: "Oxford, lino y poplin" },
      { id: "mallas",      name: "Mallas",      note: "Secado rápido, corte sastrero" },
      { id: "pantalones",  name: "Pantalones",  note: "Chinos y sastreros" },
      { id: "jeans",       name: "Jeans",       note: "Denim rígido y stretch" },
      { id: "camperas",    name: "Camperas",    note: "Abrigo y entretiempo" },
      { id: "liquidacion", name: "Liquidación", note: "Últimas piezas por talle" }
    ],

    products: [
      { cat: "remeras",     name: "Remera básica", destacado: true,           detail: "Cuello redondo · Gris perla",             precio: null, foto: "assets/img/remera-basica.webp", ejemplo: false },
      { cat: "remeras",     name: "Remera de punto fino",    detail: "Algodón pima · Gris melange",             precio: null, foto: null, ejemplo: true },
      { cat: "polos",       name: "Polo de piqué", destacado: true,           detail: "Arena, gris, blanco, azul marino, grafito", precio: null, foto: "assets/img/polos-percha.webp", foto2: "assets/img/lookbook-polo.webp", ejemplo: false },
      { cat: "polos",       name: "Polo de punto", destacado: true,           detail: "Tejido texturado · Crudo, marfil",        precio: null, foto: "assets/img/showroom-rack.webp", ejemplo: false },
      { cat: "camisas",     name: "Camisa de lino cuello Mao", destacado: true, detail: "Rayada · Azul y blanco",              precio: null, foto: "assets/img/camisa-mao.webp", ejemplo: false },
      { cat: "camisas",     name: "Camisa Oxford",           detail: "Cuello abotonado · Celeste, blanco",      precio: null, foto: null, ejemplo: true },
      { cat: "mallas",      name: "Malla corte sastrero",    detail: "Secado rápido · Azul marino",             precio: null, foto: null, ejemplo: true },
      { cat: "pantalones",  name: "Chino stretch", destacado: true, detail: "Beige · Calce slim",                      precio: null, foto: "assets/img/chino-beige.webp", foto2: "assets/img/chino-detalle.webp", ejemplo: false },
      { cat: "pantalones",  name: "Chino stretch", destacado: true, detail: "Azul marino · Calce slim",                precio: null, foto: "assets/img/chino-azul.webp", ejemplo: false },
      { cat: "jeans",       name: "Jean rígido",             detail: "Denim 14 oz · Índigo",                    precio: null, foto: null, ejemplo: true },
      { cat: "jeans",       name: "Jean slim stretch",       detail: "Denim elastizado · Azul lavado",          precio: null, foto: null, ejemplo: true },
      { cat: "camperas",    name: "Campera de gamuza",       detail: "Gamuza · Tabaco",                         precio: null, foto: null, ejemplo: true },
      { cat: "camperas",    name: "Chaleco acolchado",       detail: "Liviano · Azul marino",                   precio: null, foto: null, ejemplo: true },
      { cat: "liquidacion", name: "Camisa Oxford",           detail: "Talles M y L",                            precio: null, foto: null, ejemplo: true },
      { cat: "liquidacion", name: "Polo piqué",              detail: "Talle XL",                                precio: null, foto: null, ejemplo: true }
    ]
  };
})();
