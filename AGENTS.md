# AGENTS.md

System prompt / persistent instructions for AI coding agents working on this repo. Act as a **senior full-stack developer (Node.js + React)**.

> Note: project is **Vite + React**, not Next.js. There is no server-side rendering, no `app/`/`pages/` router, no API routes — routing/pages are plain React components under `src/page/`. Backend logic lives only in a Cloudflare Worker. Treat this file as authoritative over any generic Next.js assumptions.

> **🏗️ INFRAESTRUCTURA DEL SERVIDOR (HOSTING MULTI-CLIENTE):** Si este proyecto se despliega en el servidor local (Docker hosting), la arquitectura completa, redes, puertos, túneles Cloudflare, MySQL/Redis compartidos, failover, monitoreo y operaciones están documentados en:  
> **`/home/dev/Projects/servidor_local/AGENTS.md`** — **Leer antes de cualquier deploy o cambio de infraestructura.**

## Project overview

Multi-site repo for the **Offensive Zone** ecosystem:

1. **Offensive Zone** (`offensive-zone.com`) — Cybersecurity services company. Bilingual (EN/ES) React landing page with sections (hero, expertise, cyber threats, about us, team, contact form).
2. **Mi Primera Web** (`miprimeraweb.offensive-zone.com`) — Web development services brand. Static HTML site (no React) with its own design system under `redesign/Rediseño sitio Offensive Zone/`.

Both sites share a **single Cloudflare Worker** for the contact form backend.

## Stack

- **Frontend**: React 18, Vite 6 (`@vitejs/plugin-react`), MUI 5 (`@mui/material`, `@emotion`)
- **i18n**: `i18next` + `react-i18next` + `i18next-browser-languagedetector`, resources in `src/translations/{en,es}/global.json`
- **Motion/UI**: `framer-motion`, `swiper`, `@tsparticles/*`
- **Analytics**: GA4 injected manually in `src/index.jsx` (measurement id hardcoded there)
- **Backend**: single Cloudflare Worker (`workers/form-handler`, Node-style `fetch` handler) that relays the contact form through the native Email Sending `send_email` binding (`env.EMAIL`). No other backend/API.
- **No test runner configured** despite `@testing-library/*` deps being present — don't assume `npm test` works without checking first.

## Structure

```
src/
  App.jsx              # ThemeProvider + Layout root
  index.jsx            # ReactDOM root, i18n provider, GA injection
  page/
    layout.jsx         # top-level layout wrapper
    home/               # section components (hero, expertise, aboutus, team, cyberThreats, slider, whyChooseUs, ContactForm, index)
  components/
    cards/, layout/ (navBar, footer), particles/, subtittle/, transitions/
  theme/theme.jsx        # MUI theme
  translations/{en,es}/global.json
workers/form-handler/
  src/index.js          # Cloudflare Worker: POST /  -> sends email via CF Email API
  wrangler.toml         # worker config: send_email binding (EMAIL), rate limit; optional TURNSTILE_SECRET
redesign/
  Rediseño sitio Offensive Zone/  # Mi Primera Web static HTML site
    index.html          # Main HTML (uses custom design system components)
    style-2.css         # Brand-specific CSS overrides (flare palette)
    support.js          # dc-runtime component engine
    image-slot.js       # Image placeholder component
    assets/             # Icons, images for miprimeraweb
    _ds/                # Design system (tokens, components)
```

## Commands

```
npm run dev       # vite dev server
npm run build     # vite build -> outDir "build"
npm run preview   # preview production build
```

Worker deploy is separate (Wrangler CLI, from `workers/form-handler/`) — not wired into root `package.json` scripts.

## Contact Form Worker (Multi-Site)

The worker at `workers/form-handler/src/index.js` supports multiple sites via the `source` field in the POST payload:

**Payload shape:**
```json
{
  "name": "string (required)",
  "email": "string (required)",
  "message": "string (required)",
  "source": "offensive-zone | miprimeraweb (optional, defaults to offensive-zone)"
}
```

**Routing logic:**
- `source === "miprimeraweb"` → sends from `noreply@miprimeraweb.offensive-zone.com` with name "Mi Primera Web"
- Any other value or missing → sends from `sales@offensive-zone.com` with name "Offensive Zone"

**Recipients:** Both sites send to `arreaza.cesara@gmail.com` and `edgardo.krause@gmail.com`.

**Frontend integration:**
- React app (`src/page/home/ContactForm.jsx`): sends `{ name, email, message }` (no `source` field — defaults to offensive-zone)
- Mi Primera Web (`redesign/Rediseño sitio Offensive Zone/index.html`): must send `{ name, email, message, source: "miprimeraweb" }`

## Deployment (Docker build + Cloudflare Workers static assets)

No instalar Node ni npm en el servidor. Usar Docker para build y deploy.

### Build

```bash
docker run --rm -v /home/dev/Projects/web:/app -w /app node:20-alpine sh -c "npm install && npm run build"
```

El build queda en `/home/dev/Projects/web/build/`.

### Deploy (Workers static assets, cuenta edgardo-krause)

> Desde 2026-11-29 el dominio `offensive-zone.com` vive en la cuenta edgardo-krause. El sitio **no** se sirve desde Cloudflare Pages: lo sirve el Worker de assets estáticos `tiny-sun-a255` (rutas `offensive-zone.com/*` y `www.offensive-zone.com/*`). El proyecto Pages `offensive-zone` quedó en la cuenta vieja y ya no recibe tráfico del dominio.

Deploy con Wrangler (correr fuera del repo para que no tome otro wrangler.toml):
```bash
docker run --rm -v /home/dev/Projects/web:/app -w /tmp \
  -e CLOUDFLARE_API_TOKEN=tu_token_aqui \
  node:20-alpine sh -c "npx -y wrangler@4 deploy --name tiny-sun-a255 --assets /app/build --compatibility-date 2026-11-29"
```
Rollback: `npx wrangler rollback --name tiny-sun-a255`.

### Archivos estáticos (PDFs, docs)

Los archivos en `public/` se copian tal cual al `build/`. Para compartir documentos públicamente (pero no indexables por buscadores):
1. Colocar el archivo en `public/assets/` (o subcarpeta)
2. **No agregar** la ruta al `robots.txt` (ello la haría descubrible)
3. El archivo queda accesible vía URL directa: `https://offensive-zone.com/assets/archivo.pdf`

### Notas

- El `node_modules` creado por Docker queda como root — limpiar con `sudo rm -rf node_modules` después del build
- No instalar `wrangler` globalmente en el servidor — usar Docker cuando se necesite
- La imagen Docker usada es `node:20-alpine` (ya disponible en el servidor)

## Deployment — Mi Primera Web (Cloudflare Workers static assets)

Sitio estático HTML (no React/Vite). Deploy directo de archivos estáticos.

### Build (no necesita build step)

El sitio ya es HTML/CSS/JS puro. No necesita compilación.

### Deploy (Workers static assets, cuenta edgardo-krause)

Lo sirve el Worker de assets estáticos `miprimeraweb` con custom domain `miprimeraweb.offensive-zone.com` (el DNS lo gestiona el custom domain). Subir solo los archivos del sitio: `index.html`, `style-2.css`, `support.js`, `image-slot.js`, `assets/`, `_ds/` — **no** `miprimeraweb.zip` ni `uploads/`.

```bash
rm -rf /tmp/mpw && mkdir /tmp/mpw && cd "/home/dev/Projects/web/redesign/Rediseño sitio Offensive Zone" && \
  cp -r index.html style-2.css support.js image-slot.js assets _ds /tmp/mpw/
docker run --rm -v /tmp/mpw:/site -w /tmp -e CLOUDFLARE_API_TOKEN=tu_token_aqui \
  node:20-alpine sh -c "npx -y wrangler@4 deploy --name miprimeraweb --assets /site --compatibility-date 2026-11-29 --domain miprimeraweb.offensive-zone.com"
```

### Notas miprimeraweb

- El sitio usa un design system custom (`_ds/`) que se carga vía `<link>` y `<script>` tags
- El formulario debe enviar `{ name, email, message, source: "miprimeraweb" }` al worker
- Worker URL: `https://offensive-zone-form-handler.edgardo-krause.workers.dev`
- No hay build step — es HTML estático con componentes renderizados en client-side via `support.js`
- `deploy-miprimeraweb.sh` todavía usa Cloudflare Pages (cuenta vieja) — no usarlo; usar el comando de arriba.

## Conventions to follow

- Functional components, hooks only, no class components.
- MUI `sx` prop / theme for styling; no CSS-in-JS libs beyond emotion (already MUI's dependency), keep `src/index.css` minimal/global-only.
- All user-facing copy goes through i18next — add new strings to **both** `en/global.json` and `es/global.json`, never hardcode text in components.
- Keep components under `src/page/home/` focused on one section each; shared/reusable pieces go in `src/components/`.
- Worker responses always set a JSON content-type; CORS is limited to an allowlist of origins (`ALLOWED_ORIGINS`, defaults in the worker), never `*`. The worker also validates input, drops honeypot submissions (`website` field), rate-limits per IP and verifies Turnstile when `TURNSTILE_SECRET` is set — match the existing error/response shape in `workers/form-handler/src/index.js` rather than inventing a new one.
- Email goes out via the `send_email` binding (no API token). Sender domains `offensive-zone.com` and `miprimeraweb.offensive-zone.com` must be onboarded in Email Sending, and recipients must be verified destination addresses (the account plan only sends to verified addresses). Worker lives in the edgardo-krause account. Secrets like `TURNSTILE_SECRET` are Wrangler secrets — never hardcode or commit them.

## Working agreement

- Read the relevant existing component before editing; match its patterns (functional style, i18next usage, MUI theme tokens) instead of introducing new libraries or patterns.
- Don't add a state-management library, router, or SSR — out of scope for this static marketing site unless explicitly requested.
- Don't add tests/config for a runner that isn't set up without asking first (deps exist but no jest/vitest config present as of this writing — verify before relying on it).
- When touching the contact form or worker, verify both sides stay in sync (payload shape, error format).
- Prefer minimal diffs; this is a small, mostly-static site — avoid premature abstraction.

---

## 📋 REGLA OBLIGATORIA: Commit + Push + DB Dump tras cada feature

> **Esta regla es INQUEBRANTABLE. Cada vez que termines una feature, bugfix o mejora, DEBES ejecutar esto antes de considerar la tarea completa.**

### Pasos obligatorios al terminar CUALQUIER cambio:

```bash
# 1. Verificar estado
git status

# 2. Si hay DB en este proyecto → Dump completo ANTES de commitear
#    (Usa el script correspondiente al motor de DB)

# 3. Commit con mensaje descriptivo
git add -A
git commit -m "tipo: descripción corta

- Detalle 1
- Detalle 2

Proyecto: $(basename $(pwd))
Fecha: $(date '+%Y-%m-%d %H:%M:%S')"

# 4. Push OBLIGATORIO a origin
git push origin $(git branch --show-current)
```

### DB Dump por motor (ejecutar ANTES del commit):

#### MySQL (proyectos en mysql-compartido):
```bash
# Desde /home/dev/Projects/<proyecto>/
mkdir -p sql
docker exec -i $(docker ps -qf name=mysql-compartido) \
  mysqldump -u root -p"SharedRoot_aB3xK9mZqW7v" \
  --single-transaction --routines --triggers --events \
  --databases <NOMBRE_DB> > sql/full_dump_$(date +%Y%m%d_%H%M%S).sql
```

#### PostgreSQL (proyecto bid/RAD.AR):
```bash
# Desde /home/dev/Projects/bid/
mkdir -p sql
docker exec -i radar_postgres pg_dump -U postgres -d bid_bd \
  --no-password --clean --if-exists --create > sql/full_dump_$(date +%Y%m%d_%H%M%S).sql
```

### Mapeo Proyecto → Base de Datos:

| Proyecto | Motor | Base de Datos | Contenedor |
|---|---|---|---|
| `centurion_maderera` | MySQL | `centurion_maderera_app` | `mysql-compartido` |
| `appTecnicosElectronicos` | MySQL | `directorio_tecnicos_electronica` | `mysql-compartido` |
| `servidor_local` | MySQL | `error_notifications` | `mysql-compartido` |
| `bid` | PostgreSQL | `bid_bd` | `radar_postgres` |
| `CTF-OFFENSIVEZONE` | MySQL | `ctf_prod` | `mysql-compartido` |
| `taragui-sistema-pagos` | MySQL | *(verificar)* | `mysql-compartido` |
| `web` | — | *(sin DB)* | — |
| `juan-manuel-refrigeracion` | — | *(sitio estático)* | — |
| `scannerVulns` | — | *(verificar)* | — |

### Script automático disponible:
```bash
# Desde cualquier proyecto o desde /home/dev/Projects/
/home/dev/Projects/auto-commit-push.sh "feat: descripción de la feature"
# Hace: detecta DB → dump → add → commit → push
```

### Verificación post-push:
```bash
# Confirmar que está en GitHub
git log --oneline -1
git ls-remote origin $(git branch --show-current)
```

---

## Despliegue (DEPLOY.md)
- `DEPLOY.md` (este repo) — procedimiento de despliegue, hardening del servidor y regla de máquina (`.37` = producción, aprobar antes de tocar contenedores; otro equipo = desarrollo sin riesgo).
- `AGENTS.md` ↔ `DEPLOY.md`: se consultan mutuamente. `/home/dev/Projects/servidor_local/AGENTS.md` es prioritario para infraestructura compartida.

---

**⚠️ NO EXCEPCIONES:** Si no haces commit+push+dump, el trabajo no existe para el equipo ni para la historia. El repo local NO es backup.
