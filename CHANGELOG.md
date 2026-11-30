# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Fechas en hora de Chile.

## [0.1.0] — 2026-11-30 · Fase 0

### Agregado
- Proyecto Next.js 16 (App Router, TypeScript strict, Tailwind CSS 4, ESLint, carpeta `src/`).
- Prettier, Vitest (con umbral de cobertura 90% para `src/core`) y Playwright (viewport tablet 1024×768 táctil).
- Scripts `dev`, `build`, `lint`, `typecheck`, `format`, `test`, `test:e2e` y `check`.
- Estructura de carpetas de `docs/03-ARCHITECTURE.md`.
- Fuente Nunito autohospedada, paleta base (cielo, pasto, tierra, Cubi y colores de fichas de comando).
- Componente `BigButton` (objetivo táctil ≥ 64 px, ícono primero).
- Sprite SVG original de Cubi (16×16) con expresiones "feliz" y "celebrando"; favicon de Cubi.
- Portada provisional: Cubi saluda al tocarlo y celebra con el botón "Jugar" (narración con `speechSynthesis`).
- Textos centralizados en `src/content/strings.es-CL.ts` con id y narración.
- Cabeceras de seguridad: CSP sin orígenes externos, `X-Frame-Options: DENY`, `nosniff`, `no-referrer`,
  `Permissions-Policy` restrictiva.
- GitHub Actions: `check`, build y e2e en cada PR y push a `main`.
- Tests: textos narrables, selección de voz en español y smoke e2e de la portada (incluye "cero requests externos").
