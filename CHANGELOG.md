# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Fechas en hora de Chile.

## [0.3.0] — 2026-11-30 · Fase 2A

### Agregado
- **Módulo 0 "Terraformación"** jugable en `/isla`: isla flotante con 9 puntos (8 estaciones + gran final) que
  se terraforma por capas (pasto, árboles, camino, río y cascada, molino y faroles, casa, aldea, cofre y portal).
- `/isla/[estación]`: intro de la estación → actividades → frase-concepto de Cubi (página nueva del libro).
- `/isla/libro`: "El Libro de Cubi" con las 8 frases-concepto (tocar para escucharlas).
- `src/core/activities`: tipos y evaluadores puros de los 16 tipos de actividad + validación de contenido.
- 16 componentes de actividad táctiles y narrados; tras 2 intentos fallidos se ilumina la respuesta para que
  el niño la repita (nunca bloquea).
- Contenido completo (`src/content/module0`): 25 actividades en 8 estaciones + 5 en el gran final, con
  narraciones, dibujos y actividad desenchufada para padres por estación.
- Audio: narración en cola (`speak`, `speakAll`) y efectos sintetizados con Web Audio; botón de silencio.
- Progreso del Módulo 0 y silencio guardados en el dispositivo (localStorage).
- Cubi con 4 expresiones (feliz, pensando, mareado, celebrando); bloques, gemas y cofres en SVG propio.
- Tests: evaluadores (16 tipos), contenido del Módulo 0 y e2e "inicio → isla → estación 0.2 → la isla gana
  árboles", revelado tras 2 errores y progreso que sobrevive a recargar.

### Cambiado
- El botón "Jugar" de la portada lleva a la isla.

## [0.2.0] — 2026-11-30 · Fase 1

### Agregado
- `src/core/ast.ts`: tipos del programa (AST único para íconos, bloques y Java), `program()` con ids estables
  y atajos `cmd.*` para escribir soluciones.
- `src/core/world.ts`: mundo inmutable (cuadrícula con leyenda de tiles, Cubi, ítems, inventario, variables).
- `src/core/interpreter.ts`: ejecución paso a paso con *generator*, límite de 500 pasos y errores tipados
  (`bumpedIntoBlock`, `fellInWater`, `outOfBounds`, `nothingToCollect`, `nothingToMine`, `cannotPlace`,
  `unknownFunction`, `stepLimit`) que nunca se lanzan a la UI.
- `src/core/goals.ts`: metas (llegar, recoger, construir), conteo de bloques, estrellas y `playLevel`.
- `src/core/java/generator.ts`: AST → Java en español o inglés, con o sin clase envolvente y mapa de líneas.
- `src/core/validate.ts` + `npm run validate`: validación de niveles.
- `src/content/commands.ts` (comandos del Mundo 1 con narración y Java) y `src/content/worlds/w1-pradera.ts`
  (11 niveles con narraciones y solución de referencia).
- Tests del núcleo y de contenido; `npm run check` ahora exige cobertura ≥ 90% en `src/core`.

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
- Repo `ftalamo/cubit` y deploy en Vercel: https://cubit-iota.vercel.app/ (Node fijado en 22.x).
- Tests: textos narrables, selección de voz en español y smoke e2e de la portada (incluye "cero requests externos").
