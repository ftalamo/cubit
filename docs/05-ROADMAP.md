# 05 — Roadmap

Cada fase termina **desplegada en Vercel** y probada con el niño antes de seguir. Copia el "Prompt" de la
fase en Claude Code (en la raíz del repo) para ejecutarla.

Estado: `[ ]` pendiente · `[~]` en curso · `[x]` terminada

---

## [x] Fase 0 — Repositorio, base y primer deploy

> Terminada 2026-11-30. Repo: `ftalamo/cubit` · Producción: https://cubit-iota.vercel.app/ · CI en GitHub Actions.

**Objetivo:** proyecto Next.js vacío pero con toda la tubería lista y publicado en Vercel.

Tareas:
- Crear proyecto Next.js (App Router, TS strict, Tailwind, ESLint, `src/`), Prettier, Vitest, Playwright.
- Scripts `dev`, `build`, `lint`, `typecheck`, `test`, `test:e2e`, `check`.
- Estructura de carpetas de `03-ARCHITECTURE.md` (vacías con `.gitkeep` donde aplique).
- Fuente Nunito con `next/font`, paleta base en Tailwind, componente `BigButton`.
- Página de inicio placeholder con Cubi (SVG simple) y botón "Jugar".
- `CHANGELOG.md`, `docs/DECISIONS.md`, GitHub Actions (`npm run check` en PR).
- Cabeceras de seguridad en `next.config` (CSP estricta sin orígenes externos, `X-Frame-Options`, etc.).
- Repo en GitHub y deploy en Vercel (ver `06-DEPLOY.md`).

Aceptación: URL de Vercel muestra la portada; CI verde; `npm run check` pasa.

> **Prompt:** "Lee CLAUDE.md y todos los docs/. Ejecuta la Fase 0 de docs/05-ROADMAP.md. Al final dame la URL
> de Vercel o los pasos exactos que debo hacer yo si necesitas mi login."

---

## [x] Fase 1 — Núcleo (AST + mundo + intérprete)

> Terminada 2026-11-30. 121 tests; cobertura de `src/core`: 100% líneas, ~98% ramas. Los 11 niveles se
> validan con `npm run validate` y un BFS confirma que `stars.three` es el óptimo real de cada nivel.

**Objetivo:** motor del juego en TypeScript puro, totalmente testeado, sin UI.

Tareas:
- `core/ast.ts`, `core/world.ts` (parser de `tiles`, leyenda, colisiones), `core/interpreter.ts` (generator,
  límite de pasos, errores tipados), `core/goals.ts` (metas y estrellas, conteo de bloques).
- `core/java/generator.ts` (es/en + `lineMap`).
- `content/commands.ts` y `content/worlds/w1-pradera.ts` con los 11 niveles de `02-CURRICULUM.md`.
- `tests/core/*` y `tests/content/levels.test.ts`; `scripts/validate-content.ts`.

Aceptación: cobertura ≥ 90% en `src/core`; los 11 niveles del Mundo 1 se resuelven con su `solution`.

> **Prompt:** "Ejecuta la Fase 1 de docs/05-ROADMAP.md. Prioriza tests del intérprete: bucles infinitos,
> choques, salir del mapa, metas combinadas."

---

## [~] Fase 2A — Módulo 0 "Terraformación" ⭐ (primera prueba con el niño)

> 2026-11-30: implementada (8 estaciones + gran final, 16 tipos de actividad, isla con 10 etapas, Libro de
> Cubi), `npm run check` y e2e en verde. Falta: deploy y **probarla con el niño**; al hacerlo, marcar `[x]`.

**Objetivo:** el niño juega las 8 estaciones + el gran final y entiende los conceptos sin ver código.

Tareas:
- Base visual compartida: sprites SVG originales (Cubi con 4 expresiones, bloques de terreno, árboles, agua,
  casa, gemas) y `lib/audio` (speak con cola + efectos sintetizados). Se reutilizan en la Fase 2B.
- `core/activities` (tipos + evaluadores puros) con tests.
- Componentes de los 16 tipos de actividad (ver `03-ARCHITECTURE.md`), táctiles y narrados.
- `IslandView` con 10 etapas de terraformación animadas; pantalla de estación; Libro de Cubi.
- Contenido completo de las 8 estaciones + gran final (`content/module0`), según `02-CURRICULUM.md`.
- Revelado de respuesta tras 2 intentos; nunca bloquea.
- Smoke e2e: abrir → isla → estación 0.2 → ordenar tarjetas → la isla gana árboles.

Aceptación: las 9 partes se completan con touch en 1024×768 sin leer; `module0.test.ts` pasa; deploy en Vercel.

> **Prompt:** "Ejecuta la Fase 2A de docs/05-ROADMAP.md. Primero muéstrame la lista de los 16 componentes de
> actividad, el boceto ASCII de la isla y de una actividad `order-cards`; luego implementa todo."

---

## [~] Fase 2B — Mundo 1 en modo Íconos ⭐ (probar con el niño)

> 2026-11-30: implementada (mapa del mundo, pantalla de juego, editor de fichas con arrastrar y tocar, ejecutar /
> paso a paso / velocidad, pistas, tutorial, celebración y estrellas). Un e2e juega los 11 niveles solo con
> toques. Falta: deploy y **probarla con el niño**; al hacerlo, marcar `[x]`.

**Objetivo:** el niño puede jugar los 11 niveles de La Pradera en tablet.

Tareas:
- Reutilizar sprites y audio de la Fase 2A; agregar tiles de la cuadrícula, manzana, bandera y `WorldView`
  animado con Motion. Al terminar el Módulo 0, el portal lleva al Mundo 1.
- `IconEditor` con dnd-kit: arrastrar desde toolbox, reordenar, borrar arrastrando a la papelera, máx. de fichas.
- Controles: Ejecutar, Paso a paso, Reiniciar, velocidad. Resaltado de ficha activa.
- Audio: `lib/audio` (speak con cola + efectos sintetizados). Narración de intro automática al entrar.
- Pistas en 3 niveles; tutorial con mano animada en nivel 1-1; nivel 1-10 con `starterProgram` con error.
- Celebración y estrellas; navegación al siguiente nivel. Pantalla de mundo con los niveles.
- Smoke e2e de Playwright.

Aceptación: se juegan los 11 niveles con touch en 1024×768 sin leer; deploy en Vercel.

> **Prompt:** "Ejecuta la Fase 2B. Antes de construir la UI, muéstrame un boceto ASCII de la pantalla de juego
> y la lista de sprites. Luego impleméntala completa."

---

## [~] Fase 3 — Progreso, mapa, padres y offline

> 2026-11-30: **implementada**: `SaveData` versionado con hasta 3 perfiles (Cubi de colores) y migración del
> progreso anterior; mapa de mundos `/mapa` con desbloqueo secuencial; puerta de padres (mantener 2 s +
> multiplicación) y área de padres (`/padres`, `/padres/ajustes`, `/padres/guia`); límite de sesión con
> pantalla "Cubi necesita recargar batería"; PWA instalable que funciona sin conexión (service worker propio,
> ver DECISIONS) y aviso "gira la tablet". 2026-12-01: voz grabada de Cubi con `npm run audio` (Piper local,
> MP3 en `public/audio`). Pendiente: probar en la tablet real el modo avión, la instalación y la voz; luego `[x]`.

Tareas:
- Stores Zustand con persistencia versionada (`SaveData`), perfiles (hasta 3) con avatar.
- Mapa de mundos (mundos bloqueados visibles pero con candado), desbloqueo secuencial; la isla del
  Módulo 0 aparece como "punto de partida" en el mapa.
- En el área de padres: progreso del Módulo 0, opción "omitir Módulo 0" y guía de actividades desenchufadas.
- Puerta de padres + área de padres completa (ver `04-UX-DESIGN.md`), temporizador de sesión.
- PWA con Serwist (manifest, íconos originales, precache, funciona offline), aviso "gira la tablet".
- Minijuego *Receta* (Mundo 1): reutiliza el componente `order-cards` del Módulo 0.
- Script de desarrollo para pregenerar narración MP3 en `public/audio` (opcional, se ejecuta local);
  la app usa MP3 si existe y si no cae a `speechSynthesis`.

Aceptación: cerrar y abrir el navegador conserva el progreso; modo avión funciona; puerta de padres no es
trivial para un niño.

---

## [~] Fase 4 — Mundos 2 y 3 (bucles y depuración)

> 2026-11-30: **implementada completa**: Mundo 2 "El Bosque" (repetir ×N anidable), Mundo 3 "La Mina"
> (picar / poner tablón, niveles "arregla el error"), minijuegos *Receta*, *Patrones* y *¿Qué falló?*, y modo
> creativo v1 (`/creativo`). Falta: probar con el niño que anidar repetir con touch no frustra; luego `[x]`.

Tareas: ficha "repetir ×N" anidable en modo Íconos, comandos picar/poner, niveles de los mundos 2 y 3,
minijuegos *Patrones* y *¿Qué falló?*, modo creativo v1 (construir a mano + programa con comandos desbloqueados).

Aceptación: todos los niveles validados; anidar repetir funciona con touch sin frustración.

---

## [ ] Fase 5 — Modo Bloques (Blockly) + Mundos 4 y 5

Tareas: integración Blockly con tema propio (colores/íconos de `04-UX-DESIGN.md`, bloques grandes, zoom
táctil), `core/blockly/convert.ts` (Blockly ⇄ AST, con tests de ida y vuelta), condicionales y funciones
("mi bloque" con ícono elegido), mundos 4 y 5 con minijuegos.

Aceptación: el mismo nivel se resuelve igual en Íconos y en Bloques; conversión ida-vuelta sin pérdida.

---

## [ ] Fase 6 — Modo Puente (Java en vivo) + Mundos 6 y 7

Tareas: `JavaPanel` de solo lectura sincronizado con resaltado de línea en ejecución, toque en una línea
→ resalta el bloque y narra qué hace; variables/contadores; `while` y condiciones combinadas; mundos 6 y 7.

Aceptación: cada cambio en bloques actualiza el Java al instante; la línea activa coincide con el paso animado.

---

## [ ] Fase 7 — Modo Java + Mundo 8 + "Mi primer mod"

Tareas: lexer/parser del subconjunto Java con errores amigables (tests exhaustivos), `JavaEditor` en
CodeMirror con autocompletado de `cubi.` y snippets, interruptor es/en, Mundo 8 (clases intro) y el
editor "Mi primer mod" (definir un bloque/criatura con propiedades y usarlo en creativo).

Aceptación: todo programa generado desde bloques se puede volver a parsear al mismo AST (round-trip);
errores comunes (`;`, llaves, mayúsculas) producen mensajes comprensibles.

---

## Backlog / ideas futuras (no implementar sin decisión)

- Sincronizar progreso entre dispositivos (requeriría backend y revisión de privacidad).
- Exportar el "mod" como pseudocódigo comentado para usarlo de referencia en un mod real (con adulto).
- Más idiomas. Modo dos jugadores (turnos).
