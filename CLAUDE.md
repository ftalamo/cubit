# CLAUDE.md — CuboCódigo

> Instrucciones permanentes para Claude Code. Léelas completas antes de cada sesión de trabajo.
> "CuboCódigo" es un nombre provisional; si el dueño lo cambia, actualízalo en todo el repo.

## Qué es este proyecto

Plataforma web educativa que enseña programación a un niño de **5–6 años** fanático de los juegos de bloques
tipo sandbox (estilo Minecraft), y que lo lleva gradualmente desde secuencias con íconos hasta escribir
**Java básico pero funcional**. Empieza por un **Módulo 0 "Terraformación"** que enseña los conceptos de
programación sin código ni lenguaje (ver `docs/02-CURRICULUM.md`). Se juega en tablet o PC, en español de Chile, y se despliega en **Vercel**.

Documentos de referencia (leer en este orden la primera vez):

1. `docs/01-VISION.md` — para quién es, principios pedagógicos y no negociables.
2. `docs/02-CURRICULUM.md` — mundos, conceptos, niveles y el puente hacia Java.
3. `docs/03-ARCHITECTURE.md` — stack, estructura de carpetas, modelo de programa (AST), motor, esquemas.
4. `docs/04-UX-DESIGN.md` — diseño para pre-lectores, audio, arte original, recompensas, área de padres.
5. `docs/05-ROADMAP.md` — fases con tareas, criterios de aceptación y el prompt de cada fase.
6. `docs/06-DEPLOY.md` — repositorio, CI y despliegue en Vercel.

## Cómo trabajar

- **Trabaja por fases** según `docs/05-ROADMAP.md`. No adelantes features de fases futuras.
- Al iniciar una fase: resume en 5–10 líneas qué vas a hacer y qué archivos tocarás; luego ejecuta.
- Al cerrar una fase: corre `npm run check` (lint + typecheck + tests), actualiza la casilla de la fase en
  `docs/05-ROADMAP.md`, agrega una entrada en `CHANGELOG.md` y haz commit con mensaje convencional
  (`feat:`, `fix:`, `content:`, `chore:`, `docs:`, `test:`).
- Si una decisión no está cubierta por los docs, elige la opción **más simple** que respete los principios,
  regístrala en `docs/DECISIONS.md` (fecha, decisión, motivo) y sigue.
- Si algo de los docs es contradictorio o imposible, detente y pregunta.

## No negociables

1. **Sin propiedad intelectual de Minecraft/Mojang/Microsoft.** Nada de su nombre, logo, personajes
   (Steve, Alex, creepers, endermen…), texturas, sonidos ni fuentes. Estética de bloques/voxel genérica y
   **100% original**. Los sprites se dibujan en código (SVG). Ver `docs/04-UX-DESIGN.md`.
2. **Privacidad infantil:** cero cuentas, cero analítica, cero cookies de terceros, cero anuncios, cero
   llamadas a APIs externas desde la app del niño. Todo el progreso vive en el dispositivo (localStorage).
3. **Sin enlaces externos ni compras** en la zona del niño. Todo lo de adultos va detrás de la "puerta de padres".
4. **Pensado para pre-lectores:** cada instrucción del niño tiene audio y un ícono; el texto es apoyo, nunca
   requisito, en los modos Íconos y Bloques.
5. **El niño nunca "pierde".** Los errores se muestran como "¡ups, probemos de nuevo!", con pistas progresivas.
6. **El núcleo (`src/core`) es TypeScript puro**: sin React, sin DOM, 100% testeado.
7. **Cada nivel incluye su solución de referencia** y un test automático verifica que se puede resolver.

## Stack (resumen; detalle en `docs/03-ARCHITECTURE.md`)

Next.js (App Router, última versión estable) · TypeScript estricto · Tailwind CSS · Zustand (persistencia
local) · dnd-kit (editor de íconos) · Blockly (modo bloques) · CodeMirror 6 (modo Java) · Motion (animaciones) ·
Web Speech API + Web Audio API (voz y efectos) · Serwist (PWA offline) · Vitest + Playwright · Vercel.

## Comandos

```bash
npm run dev         # desarrollo en http://localhost:3000
npm run build       # build de producción
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm run test        # Vitest (núcleo + validación de niveles)
npm run test:e2e    # Playwright (smoke tests)
npm run check       # lint + typecheck + test  ← obligatorio antes de cada commit
```

## Convenciones

- Código, identificadores y comentarios técnicos en **inglés**; todo texto visible para el niño o los
  padres en **español de Chile**, centralizado en `src/content/` (nunca strings sueltos en componentes).
- Componentes en `PascalCase.tsx`, utilidades en `camelCase.ts`, un componente por archivo.
- Sin `any`. Tipos discriminados para el AST. Funciones puras en el núcleo.
- Contenido (niveles, narraciones, minijuegos) es **data** (`src/content/**`), no lógica.
- Accesibilidad: objetivos táctiles ≥ 64 px, contraste AA, nada que dependa solo del color.
- Rendimiento: debe correr fluido en una tablet de gama media; LCP < 2,5 s en Vercel.

## Definición de "terminado" (para cualquier tarea)

- [ ] `npm run check` pasa sin errores ni warnings nuevos.
- [ ] Funciona con touch en viewport de tablet horizontal (1024×768) y en desktop.
- [ ] Todo texto nuevo del niño tiene su narración de audio.
- [ ] Si se agregaron niveles o actividades: tienen solución/`answer` y pasan la validación automática.
- [ ] Sin dependencias nuevas que hagan llamadas de red en runtime.
- [ ] Roadmap, CHANGELOG y (si aplica) DECISIONS actualizados.
