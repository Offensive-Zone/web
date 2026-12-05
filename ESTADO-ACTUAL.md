# Estado del proyecto — 17 Ago 2026

## Trabajo completado hoy

### 1. Documentación AGENTS.md
- Sección "Contact Form Worker (Multi-Site)" documentada
- Sección "Deployment — Mi Primera Web" agregada
- Worker soporta `source: "miprimeraweb"` vs default (offensive-zone)

### 2. Formulario miprimeraweb
- Form en `site/index.html` (rama `miprimeraweb`) conectado al worker
- Envía `{ name, email, message, source: "miprimeraweb" }`
- Feedback visual (loading, éxito, error)

### 3. Deploy
- Worker de assets estáticos `miprimeraweb` con custom domain `miprimeraweb.offensive-zone.com` (cuenta edgardo-krause)
- Se despliega desde la rama `miprimeraweb` (`npx wrangler deploy`) (`deploy-miprimeraweb.sh` eliminado el 2026-11-29)

## Pendiente para retomar

Nada pendiente de miprimeraweb (2026-11-29): desplegado en `miprimeraweb.offensive-zone.com` desde la rama `miprimeraweb`, y el worker recibe `source` y envía correctamente.

## Archivos modificados

- `AGENTS.md` — documentación multi-sitio
- `CHANGELOG.md` — entrada nueva
- `PLAN.md` — estado actualizado
- `redesign/Rediseño sitio Offensive Zone/index.html` — formulario conectado
- `deploy-miprimeraweb.sh` — script nuevo

## No se tocó

- `src/` (React app de offensive-zone.com) — intacto
- `workers/form-handler/src/index.js` — ya tenía el código multi-sitio
