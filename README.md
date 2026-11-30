# CuboCódigo

Plataforma web para que un niño de 5–6 años aprenda a programar jugando con Cubi, un robot-cubo,
hasta llegar a Java básico. Lee `CLAUDE.md` y `docs/` antes de trabajar.

## Empezar

```bash
npm install
npm run dev        # http://localhost:3000
npm run check      # lint + typecheck + formato + tests (obligatorio antes de cada commit)
npx playwright install chromium   # una vez, para los e2e
npm run build && npm run test:e2e
```

Requiere Node.js 22 o superior. Despliegue: ver `docs/06-DEPLOY.md`.
