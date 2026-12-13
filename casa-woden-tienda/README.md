# Casa Woden: tienda en Cloudflare

Página de Casa Woden con panel de administración de productos (fotos, precios, colores, talles y stock por color y talle) y compra por WhatsApp.

- `public/`: la página (`index.html`) y sus imágenes y videos.
- `src/worker.js`: servidor (Cloudflare Worker). Guarda el catálogo y las fotos subidas en KV y protege el panel con contraseña.
- `wrangler.jsonc`: configuración (Worker `casa-woden`, KV `casa-woden-tienda`).

## Subirlo

```bash
npm install
npx wrangler deploy
```

Después, en Cloudflare: Workers & Pages → casa-woden → Settings → Variables and Secrets → Add → tipo Secret, nombre `ADMIN_PASSWORD`, con la contraseña del panel.

## Usarlo

- Panel: link "Acceso" al pie de la página (o `/#admin`).
- Número de WhatsApp de ventas: panel → Ajustes.
- Prueba local: crear `.dev.vars` con `ADMIN_PASSWORD="..."` y correr `npx wrangler dev`.

## Publicación

Cloudflare Workers Builds está conectado a este repositorio: cada push a la rama `claude/hopeful-galileo-mkcxrm` publica la tienda (Root directory `casa-woden-tienda`, deploy command `npx wrangler deploy`, sin build command).
