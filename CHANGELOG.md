# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/). Fechas en hora de Chile.

## [0.8.0] — 2026-12-01 · Voz de Cubi y metas más amables

### Agregado
- **Voz grabada de Cubi**: `npm run audio` graba todas las frases del juego con una voz neuronal en español
  (Piper, corre en tu computador), con tono un poco más alto y amigable. Funciona sin internet. Lo que no esté
  grabado (por ejemplo el nombre del niño) usa la voz del dispositivo, ahora con tono más alto.
- Área de padres → Ajustes → Voz: "Cubi (voz grabada)" o "Voz del dispositivo".

### Corregido
- **Llegar a la bandera ya cuenta como ganar** aunque sobren fichas después (antes, en el nivel 3-3 una ficha
  de más chocaba con la piedra y el nivel no se ganaba). Las fichas que sobran solo restan estrellas.
- Nivel 2-9: el error a arreglar ahora es que el repetir se queda corto (con la regla nueva, sobrar ya no falla).

## [0.7.0] — 2026-11-30 · Fase 3: perfiles, mapa, padres y sin conexión

### Agregado
- **Perfiles** (hasta 3): cada niño con su Cubi de color y su propio progreso. En Inicio, "¿Quién juega?".
- **Mapa de mundos** (`/mapa`): la isla como punto de partida, La Pradera, El Bosque y La Mina con estrellas,
  candado en los mundos cerrados y "muy pronto" para los mundos 4–8. Desbloqueo secuencial.
- **Puerta de padres** (candado en Inicio: mantener 2 s + multiplicación) y **área de padres**:
  progreso por mundo y nivel (estrellas, fichas, fecha), Módulo 0 con sus actividades sin pantalla,
  conceptos dominados; ajustes de modo, límite de sesión, voz y velocidad, efectos, silencio, perfiles
  (agregar, renombrar, avatar, omitir Módulo 0, reiniciar, borrar) y respaldo (descargar / cargar JSON);
  guía "Cómo acompañar".
- **Límite de sesión** (10/15/20/30 min): pantalla "¡Cubi necesita recargar batería!" que solo un adulto reabre.
- **Juega sin conexión**: app instalable (manifest e íconos originales) con service worker que guarda todas
  las páginas tras la primera visita.
- Aviso **"Gira la tablet"** en vertical.

### Cambiado
- Todo el guardado pasa a una sola clave versionada; el progreso anterior se migra solo a "Jugador 1".
- "Jugar" va a la isla mientras falte el Módulo 0 y al mapa después. Volver desde un mundo o la isla lleva al mapa.
- El botón de mundo siguiente muestra candado hasta terminar el mundo actual.
- `npm run build` genera primero `public/sw.js`.

## [0.6.0] — 2026-11-30 · Fase 4 completa

### Agregado
- **Mundo 3 "La Mina"** (`/mundo/w3`): fichas **picar** (pico naranja) y **poner tablón** (cubo café);
  10 niveles en túneles de piedra con ríos subterráneos y gemas, incluidos 3 de "arregla el error"
  (falta un paso, orden equivocado, número de repetir equivocado) y un desafío.
- **Minijuegos** (`/minijuego/[id]`), uno por mundo, con el motor del Módulo 0: *Receta* (ordenar: arcoíris,
  huevo frito, lavarse los dientes), *Patrones* (completar filas, ritmo, contar grupos) y *¿Qué falló?*
  (encontrar el paso equivocado). Botón 🎲 en cada mapa, con estrella al completarlo.
- **Modo creativo v1** (`/creativo`, botón 🧱 en los mapas): pintar una cuadrícula de 8×8 (pasto, tierra,
  arena, piedra, árbol, agua, tablón, casa, manzanas, gemas), poner y girar a Cubi, y programarlo con las
  fichas desbloqueadas (repetir tras jugar El Bosque; picar y poner tras jugar La Mina). Se guarda solo.
- Botón para pasar de El Bosque a La Mina.

### Cambiado
- Picar una piedra deja tierra (antes pasto).
- La lógica de ejecución se comparte entre niveles y modo creativo (`useProgramRunner`).

## [0.5.0] — 2026-11-30 · Mundo 2 "El Bosque" (adelanto de la Fase 4)

### Agregado
- **Mundo 2 "El Bosque"** (`/mundo/w2`): 10 niveles de bucles por senderos entre árboles — caminos largos,
  filas de manzanas, escaleras, vueltas a un cuadrado, un repetir dentro de otro, un nivel "arregla el
  número" y un desafío de 16 manzanas con 5 fichas.
- Ficha **repetir ×N** (morada): se toca el número para cambiarlo de 2 a 5 (con puntitos para contar);
  las fichas van adentro tocando (el bloque destacado las recibe, ✓ para salir) o arrastrando; se puede
  anidar un repetir dentro de otro. Durante la ejecución muestra la vuelta actual ("2/4").
- Botón para pasar de La Pradera a El Bosque en el mapa, y para volver.
- La mano del tutorial apunta a la ficha nueva de cada mundo.
- Tamaño de casilla adaptado a cuadrículas grandes (7×7, 6×8).
- Tests: árbol de fichas (insertar, mover, anidar, contar), contenido del Bosque (repetir es necesario para
  3 estrellas: verificado con búsqueda exhaustiva), y e2e: los 10 niveles resueltos tocando, arrastrar
  dentro del bloque, número de vueltas y contador en ejecución.

## [0.4.1] — 2026-11-30 · Correcciones del Módulo 0

### Corregido
- Estación 7 "La Receta": una receta con pasos de más se rechaza al guardarla (antes igual plantaba árboles y
  fallaba al final); el botón mágico se usa una vez por hoyo y "¡Listo!" aparece al llenar todos.
- Gran final y El Cofre "contador": los toques a "+1" ya no se borran cuando empieza la animación; el botón
  se activa cuando Cubi empieza a recoger.
- El Cofre: una gema guardada en la caja equivocada se puede volver a sacar.

### Agregado
- e2e que completa las 9 estaciones tocando, y pruebas de errores naturales (receta, contador, cofre).

## [0.4.0] — 2026-11-30 · Fase 2B

### Agregado
- **Mundo 1 "La Pradera"** jugable: `/mundo/w1` (mapa con los 11 niveles en un camino, estrellas ganadas y el
  siguiente nivel destacado) y `/nivel/[id]` (pantalla de juego).
- Mundo en cuadrícula con casillas SVG propias (pasto, árbol, agua, piedra…), manzanas, bandera y Cubi que
  se desliza paso a paso; una flecha amarilla muestra hacia dónde mira.
- Editor de íconos con dnd-kit: arrastrar fichas desde la caja (o tocarlas para agregarlas), reordenar
  arrastrando, borrar soltando en la papelera; máximo de fichas por nivel.
- Controles: Ejecutar/Detener, Paso a paso, Reiniciar, velocidad (🐢 🚶 🐇) y borrar todo (🧹). La ficha en
  ejecución se ilumina.
- Errores con reacción de Cubi y voz amable (choque, agua, borde del mapa, nada que recoger, mareo).
- Pistas en 3 niveles (voz → resaltar la ficha útil → poner el primer paso), mano animada en el nivel 1-1,
  nivel 1-10 con programa pre-armado con un error, y recordatorio de la frase-concepto del Módulo 0.
- Celebración con confeti de cubitos y estrellas; botones Otra vez / Niveles / Siguiente nivel.
- Resultados por nivel guardados en el dispositivo (mejores estrellas y fichas).
- El portal de la isla (al completar el Módulo 0) lleva a La Pradera.
- Tests: conversión fichas ⇄ programa y e2e: arrastrar y soltar, papelera, reordenar, error sin bloqueo,
  pistas, paso a paso, estrellas en el mapa y los 11 niveles resueltos tocando.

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
