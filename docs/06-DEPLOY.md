# 06 — Repositorio y despliegue en Vercel

## Requisitos (una vez, en el equipo del desarrollador)

- Node.js LTS, Git, GitHub CLI (`gh auth login`), Vercel CLI (`npm i -g vercel`, luego `vercel login`).
- Cuenta de Vercel enlazada a GitHub (plan Hobby basta para uso familiar).

## Crear el repositorio

```bash
git init -b main
git add . && git commit -m "chore: initial scaffold"
gh repo create cubocodigo --private --source=. --push
```

## Conectar a Vercel

Opción A (recomendada, deploy automático por push):
1. vercel.com → *Add New → Project* → importar el repo `cubocodigo`.
2. Framework: Next.js (autodetectado). Sin variables de entorno.
3. Deploy. Cada push a `main` = producción; cada PR = preview URL.

Opción B (CLI):
```bash
vercel link        # asociar carpeta al proyecto
vercel             # preview
vercel --prod      # producción
```

Si Claude Code no tiene sesión iniciada en Vercel, debe **pedirle al dueño** que ejecute `vercel login`
o haga la importación web, y no intentar otras vías.

## Configuración del proyecto en Vercel

- **Desactivar** Vercel Analytics y Speed Insights (privacidad infantil; no agregar sus paquetes).
- Proteger previews con *Vercel Authentication* (Deployment Protection) para que solo la familia los vea.
- Dominio propio opcional (p.ej. `cubocodigo.cl`) en *Settings → Domains*.

## CI (GitHub Actions)

`.github/workflows/ci.yml`: en cada PR y push a `main` → `npm ci`, `npm run check`, `npx playwright install
--with-deps chromium`, `npm run build`, `npm run test:e2e`. Vercel despliega en paralelo; no mezclar
secretos de Vercel en Actions mientras no haga falta.

## Flujo de trabajo por fase

1. `git switch -c fase-N-descripcion`
2. Claude Code ejecuta la fase y hace commits pequeños.
3. `gh pr create` → revisar preview URL en la tablet con el niño.
4. Merge a `main` → producción.

## Checklist antes de producción

- [ ] `npm run check` y e2e verdes.
- [ ] Lighthouse móvil: Performance ≥ 85, Accessibility ≥ 95, PWA instalable.
- [ ] Sin requests a dominios externos en DevTools → Network (salvo el propio dominio).
- [ ] Probado offline (modo avión) y en tablet horizontal.
