# Mi Primera Web

Sitio estático (HTML/CSS/JS, sin build) de **miprimeraweb.offensive-zone.com**.
Rama independiente: no comparte historial ni archivos con el sitio de offensive-zone.com (rama `main`).

## Estructura

```
site/            # lo que se publica
  index.html     # página (componentes renderizados en el cliente vía support.js)
  style-2.css    # overrides de marca
  support.js     # runtime de componentes
  image-slot.js  # placeholder de imágenes
  assets/        # íconos e imágenes
  _ds/           # design system (tokens, componentes)
wrangler.jsonc   # Worker de assets "miprimeraweb" + custom domain
```

## Deploy

```bash
CLOUDFLARE_API_TOKEN=<token> npx -y wrangler@4 deploy
```

Publica `site/` en el Worker `miprimeraweb` con el custom domain `miprimeraweb.offensive-zone.com`.
Rollback: `npx wrangler rollback`.

## Formulario de contacto

Envía `{ name, email, message, source: "miprimeraweb", turnstileToken }` a
`https://offensive-zone-form-handler.edgardo-krause.workers.dev`.
Ese worker es compartido con offensive-zone.com y vive en la rama `main` (`workers/form-handler/`).
Los mails salen desde `noreply@miprimeraweb.offensive-zone.com`.

El formulario usa Cloudflare Turnstile (widget `offensive-zone contact form`, site key pública en `site/index.html`). El worker verifica el token cuando tiene cargado el secreto `TURNSTILE_SECRET`.
