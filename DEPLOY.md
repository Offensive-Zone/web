# DEPLOY.md — web (Offensive Zone ecosystem)

## Referencia cruzada (obligatoria)
- `AGENTS.md` (este repo) — fuente de verdad. Leer antes de deploy.
- `/home/dev/Projects/servidor_local/AGENTS.md` — **prioritario** para servidor, red, túnel, despliegue.

## Máquina de despliegue
- **server-01 (`.37`)** = producción (si se despliega en el servidor local). Antes de bajar o modificar cualquier contenedor **pedir aprobación**.
- **Otro equipo** = desarrollo. Contenedores se pueden crear/modificar sin riesgo.

## Stack y puertos
| Recurso | Valor |
|---|---|
| Sitio 1 | `offensive-zone.com` — React 18 + Vite 6 + MUI 5 (bilingual EN/ES) |
| Sitio 2 | `miprimeraweb.offensive-zone.com` — HTML estático (rama `miprimeraweb`) |
| Backend | Cloudflare Worker (`workers/form-handler`) — contacto por email |
| Build | `npm run build` → `outDir "build"` (Docker `node:20-alpine`, no instalar Node en servidor) |
| Deploy | Cloudflare Pages (Wrangler o subida manual de `build/`) |

## Hardening del servidor (obligatorio en .37)
- nginx (si proxy local): `server_tokens off;`. Sin versión expuesta.
- Security headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Strict-Transport-Security` (HTTPS).
- **Cada contenedor nuevo en `docker-compose.yml`: `security_opt: [no-new-privileges]`.**
- Nunca secretos en el repo (`env.ACCOUNT_ID` / `env.CF_TOKEN` como secretos de Cloudflare).

## Despliegue (resumen)
```bash
# Build (local o servidor con Docker)
docker run --rm -v /home/dev/Projects/web:/app -w /app node:20-alpine sh -c "npm install && npm run build"

# Deploy a Cloudflare Pages (opción B, requiere token)
docker run --rm -v /home/dev/Projects/web:/app -w /app \
  -e CLOUDFLARE_API_TOKEN=tu_token node:20-alpine sh -c "npm install -g wrangler && wrangler pages deploy build --project-name=offensive-zone"
```

## Verificación post-deploy
- Build en `build/` sin errores.
- Sitio responde 200 (Cloudflare Pages).
- Header `Server:` sin versión (si hay proxy local).
