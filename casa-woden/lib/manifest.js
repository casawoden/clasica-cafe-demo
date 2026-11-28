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
      // ---- Productos de referencia (con ficha completa) ----
      { cat: "polos", ref: "CW-PO-001", name: "Polo Wotan", destacado: true,
        detail: "Piqué · Azul marino · Emblema bordado",
        desc: "El polo insignia de Casa Woden. Piqué de algodón con nuestro emblema de golf bordado en hilo dorado sobre el pecho, cuello de punto y botones de nácar. Pensado para jugar 18 hoyos y quedarse en el club house.",
        material: "Piqué de algodón", colores: ["Azul marino"], calce: "Regular", talles: ["S"],
        cuidados: "Lavar del revés en agua fría. No usar secarropas.",
        precio: null, foto: "assets/img/linea-golf.webp", foto2: "assets/img/polos-percha.webp", ejemplo: false },
      { cat: "polos", ref: "CW-PO-002", name: "Polo de piqué", destacado: true,
        detail: "Arena, gris, blanco, azul marino, grafito",
        desc: "Polo clásico de piqué en cinco colores base. Cuello firme que mantiene la forma durante todo el día.",
        material: "Piqué de algodón", colores: ["Arena", "Gris", "Blanco", "Azul marino", "Grafito"], calce: "Regular",
        precio: null, foto: "assets/img/polos-percha.webp", foto2: "assets/img/lookbook-polo.webp", ejemplo: false },
      { cat: "polos", ref: "CW-PO-003", name: "Polo de punto", destacado: true,
        detail: "Tejido texturado · Crudo, marfil",
        desc: "Polo de punto con textura waffle. Fresco, con caída suave; queda bien con chino o sastrero.",
        material: "Punto de algodón texturado", colores: ["Crudo", "Marfil"], calce: "Relajado",
        precio: null, foto: "assets/img/showroom-rack.webp", ejemplo: false },
      { cat: "remeras", ref: "CW-RE-001", name: "Remera básica", destacado: true,
        detail: "Cuello redondo · Gris perla",
        desc: "La remera de todos los días: cuello redondo reforzado, costuras limpias y un gris perla que combina con todo.",
        material: "Jersey de algodón", colores: ["Gris perla"], calce: "Regular",
        precio: null, foto: "assets/img/remera-basica.webp", ejemplo: false },
      { cat: "camisas", ref: "CW-CA-001", name: "Camisa de lino cuello Mao", destacado: true,
        detail: "Rayada · Azul y blanco",
        desc: "Camisa de lino a rayas finas con cuello Mao. Liviana y fresca para el verano, elegante sin corbata.",
        material: "Lino", colores: ["Azul y blanco a rayas"], calce: "Regular",
        precio: null, foto: "assets/img/camisa-mao.webp", ejemplo: false },
      { cat: "pantalones", ref: "CW-PA-001", name: "Chino stretch", destacado: true,
        detail: "Beige · Calce slim",
        desc: "Chino de gabardina con un toque de elastano: se mueve con vos. Bolsillos traseros con ojal y botón.",
        material: "Gabardina de algodón con elastano", colores: ["Beige"], calce: "Slim",
        precio: null, foto: "assets/img/chino-beige.webp", foto2: "assets/img/chino-detalle.webp", ejemplo: false },
      { cat: "pantalones", ref: "CW-PA-002", name: "Chino stretch", destacado: true,
        detail: "Azul marino · Calce slim",
        desc: "El mismo chino stretch en azul marino: el comodín para la oficina y el fin de semana.",
        material: "Gabardina de algodón con elastano", colores: ["Azul marino"], calce: "Slim",
        precio: null, foto: "assets/img/chino-azul.webp", ejemplo: false },

      // ---- De muestra (reemplazar por tus piezas reales) ----
      { cat: "remeras",     name: "Remera de punto fino",    detail: "Algodón pima · Gris melange",             precio: null, foto: null, ejemplo: true },
      { cat: "camisas",     name: "Camisa Oxford",           detail: "Cuello abotonado · Celeste, blanco",      precio: null, foto: null, ejemplo: true },
      { cat: "mallas",      name: "Malla corte sastrero",    detail: "Secado rápido · Azul marino",             precio: null, foto: null, ejemplo: true },
      { cat: "jeans",       name: "Jean rígido",             detail: "Denim 14 oz · Índigo",                    precio: null, foto: null, ejemplo: true },
      { cat: "jeans",       name: "Jean slim stretch",       detail: "Denim elastizado · Azul lavado",          precio: null, foto: null, ejemplo: true },
      { cat: "camperas",    name: "Campera de gamuza",       detail: "Gamuza · Tabaco",                         precio: null, foto: null, ejemplo: true },
      { cat: "camperas",    name: "Chaleco acolchado",       detail: "Liviano · Azul marino",                   precio: null, foto: null, ejemplo: true },
      { cat: "liquidacion", name: "Camisa Oxford",           detail: "Talles M y L",                            precio: null, foto: null, ejemplo: true },
      { cat: "liquidacion", name: "Polo piqué",              detail: "Talle XL",                                precio: null, foto: null, ejemplo: true }
    ]
  };
})();
